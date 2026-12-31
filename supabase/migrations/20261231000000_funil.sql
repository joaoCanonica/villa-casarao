-- Funil do site. Sem pessoa, sem IP, sem hora: só o dia e valores de uma lista fechada.
-- A lista é a mesma de src/lib/funil.ts, e um teste confere que as duas não se separem.

create schema if not exists funil;
revoke all on schema funil from public;

create table funil.eventos (
  id bigint generated always as identity primary key,
  dia date not null default (now() at time zone 'America/Sao_Paulo')::date,
  tipo text not null,
  dados jsonb not null default '{}'
);
create index eventos_dia on funil.eventos (dia);
alter table funil.eventos enable row level security;

-- Código do painel, guardado só como hash.
create table funil.acesso (
  hash bytea primary key,
  criado_em timestamptz not null default now()
);
alter table funil.acesso enable row level security;

create function funil.permitido(campo text, valor text) returns boolean
language sql immutable set search_path = '' as $$
  select coalesce(case campo
    when 'tipo' then valor in ('porta_aberta', 'montador_iniciado', 'montador_mudou', 'convite_baixado', 'whatsapp')
    when 'pagina' then valor in ('inicio', 'a-casa', 'festas', 'fornecedores', 'privacidade')
    when 'origem' then valor in ('montador', 'visita', 'duvidas', 'topo', 'rodape', 'outra')
    when 'forma' then valor in ('baixar', 'compartilhar')
    when 'opcao' then valor in ('nomes', 'mes', 'hora', 'flor', 'caminho', 'gente', 'arco', 'tecido', 'luzes', 'chuva')
    when 'mes' then valor in ('1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12')
    when 'hora' then valor in ('manha', 'tarde', 'ocaso')
    when 'flor' then valor in ('coral', 'branco', 'rosa', 'azulejo')
    when 'caminho' then valor in ('arranjos', 'petalas', 'tudo')
    when 'gente' then valor in ('ate-50', '51-100', '101-150', 'mais-de-150')
  end, false)
$$;

-- Chamada pelo site. Um campo ou valor desconhecido recusa o evento inteiro.
create function public.registrar_evento(evento jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  hoje date := (now() at time zone 'America/Sao_Paulo')::date;
begin
  if evento is null or jsonb_typeof(evento) <> 'object' or not evento ? 'tipo' then
    raise exception 'evento inválido' using errcode = '22023';
  end if;
  if exists (
    select 1 from jsonb_each(evento) e
    where jsonb_typeof(e.value) <> 'string' or not funil.permitido(e.key, e.value #>> '{}')
  ) then
    raise exception 'evento inválido' using errcode = '22023';
  end if;
  -- O endereço é público e alguém pode abusar: o teto protege o banco.
  if (select count(*) from funil.eventos where dia = hoje) >= 5000 then
    return;
  end if;
  insert into funil.eventos (dia, tipo, dados) values (hoje, evento ->> 'tipo', evento - 'tipo');
  -- Prazo prometido em /privacidade.
  delete from funil.eventos where dia < hoje - 395;
end
$$;

create function funil.contagem(desde date, qual text, campo text) returns jsonb
language sql stable set search_path = '' as $$
  select coalesce(jsonb_object_agg(valor, n), '{}')
  from (
    select dados ->> campo as valor, count(*) as n
    from funil.eventos
    where dia >= desde and tipo = qual and dados ? campo
    group by 1
  ) t
$$;

-- Chamada pelo painel. Só devolve somas.
create function public.painel_do_funil(codigo text, dias integer default 90) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  hoje date := (now() at time zone 'America/Sao_Paulo')::date;
  desde date := hoje - (least(greatest(coalesce(dias, 90), 1), 395) - 1);
begin
  if codigo is null or not exists (select 1 from funil.acesso where hash = sha256(convert_to(codigo, 'UTF8'))) then
    raise exception 'código inválido' using errcode = '28000';
  end if;
  return jsonb_build_object(
    'desde', desde,
    'ate', hoje,
    'etapas', (select coalesce(jsonb_object_agg(tipo, n), '{}') from (
      select tipo, count(*) as n from funil.eventos where dia >= desde group by 1) t),
    'origem', funil.contagem(desde, 'whatsapp', 'origem'),
    'mes', funil.contagem(desde, 'whatsapp', 'mes'),
    'hora', funil.contagem(desde, 'whatsapp', 'hora'),
    'flor', funil.contagem(desde, 'whatsapp', 'flor'),
    'gente', funil.contagem(desde, 'whatsapp', 'gente')
  );
end
$$;

-- Rodar à mão no editor SQL: mostra o código uma vez e guarda só o hash.
create function funil.novo_codigo() returns text
language plpgsql set search_path = '' as $$
declare
  codigo text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
begin
  insert into funil.acesso (hash) values (sha256(convert_to(codigo, 'UTF8')));
  return codigo;
end
$$;

revoke all on all functions in schema funil from public;
revoke all on function public.registrar_evento(jsonb), public.painel_do_funil(text, integer) from public;
grant execute on function public.registrar_evento(jsonb), public.painel_do_funil(text, integer) to anon;
