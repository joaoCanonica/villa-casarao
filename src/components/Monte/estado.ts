import type { Montagem } from '../../lib/mensagem.ts';

/** O que o casal escolheu. É a mesma coisa no formulário, na URL e na cena. */
export type Estado = Omit<Montagem, 'data'> & {
  /** AAAA-MM-DD ou vazio. */
  dia: string;
  chuva: boolean;
};
export type Limites = { min: number; max: number; hoje: string };

export const GENTE_MIN = 30;
/** Teto provisório, usado só enquanto a Villa não confirma a capacidade. */
export const GENTE_MAX_PENDENTE = 150;
export const NOME_MAX = 20;

const DETALHES = ['arco', 'tecido', 'luzes', 'chuva'] as const;
const PADRAO = { h: 'tarde', f: 'coral', c: 'arranjos', x: ['tecido', 'luzes'], g: 100 } as const;

const um = <T extends string>(v: string | null, opcoes: readonly T[], padrao: T): T =>
  opcoes.includes(v as T) ? (v as T) : padrao;

/** O nome vem da URL, que qualquer pessoa pode editar: sem quebra de linha nem caractere invisível. */
const nome = (v: string | null) =>
  [...(v ?? '').replace(/[\p{C}\p{Z}]+/gu, ' ').trim()].slice(0, NOME_MAX).join('').trim();

const data = (v: string | null, hoje: string) => {
  if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v) || v < hoje) return '';
  const d = new Date(`${v}T12:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v) ? v : '';
};

/** Lê a URL ou o FormData do formulário, que usam os mesmos nomes de campo. */
export function lerEstado(p: URLSearchParams, { min, max, hoje }: Limites): Estado {
  const x: readonly string[] = p.has('x') ? p.getAll('x') : PADRAO.x;
  const g = Number(p.get('g') ?? PADRAO.g);
  const gente = Math.round((Number.isFinite(g) ? g : PADRAO.g) / 5) * 5;
  return {
    a: nome(p.get('a')),
    b: nome(p.get('b')),
    dia: data(p.get('d'), hoje),
    hora: um(p.get('h'), ['manha', 'tarde', 'ocaso'], PADRAO.h),
    flor: um(p.get('f'), ['coral', 'branco', 'rosa', 'azulejo'], PADRAO.f),
    caminho: um(p.get('c'), ['arranjos', 'petalas', 'tudo'], PADRAO.c),
    arco: x.includes('arco'),
    tecido: x.includes('tecido'),
    luzes: x.includes('luzes'),
    chuva: x.includes('chuva'),
    gente: Math.min(max, Math.max(min, gente)),
  };
}

export function escreverEstado(e: Estado): URLSearchParams {
  const p = new URLSearchParams();
  if (e.a) p.set('a', e.a);
  if (e.b) p.set('b', e.b);
  if (e.dia) p.set('d', e.dia);
  p.set('h', e.hora);
  p.set('f', e.flor);
  p.set('c', e.caminho);
  const x = DETALHES.filter((k) => e[k]);
  // "x" vazio quer dizer "sem detalhes". Ausente quer dizer "o padrão".
  if (x.length) for (const k of x) p.append('x', k);
  else p.set('x', '');
  p.set('g', String(e.gente));
  return p;
}

export function dataPorExtenso(dia: string): string {
  if (!dia) return '';
  return new Date(`${dia}T12:00:00Z`).toLocaleDateString('pt-BR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  });
}

/** Endereço para analytics: sem os nomes do casal. */
export function semNomes(endereco: string): string {
  const u = new URL(endereco);
  u.searchParams.delete('a');
  u.searchParams.delete('b');
  return u.href;
}
