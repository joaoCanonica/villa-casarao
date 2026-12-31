import { ambientes, idsDosAmbientes, type Ambiente, type IdAmbiente } from '../config/ambientes.ts';
import { villa } from '../config/villa.ts';
import { publico } from '../lib/campo.ts';
import { exibir } from '../lib/exibir.ts';
import { en } from './en.ts';
import { es } from './es.ts';
import { pt, type Dicionario } from './pt.ts';
import type { Traducao } from './traducao.ts';

export type Idioma = 'pt' | 'en' | 'es';
type Revisao = { por: string; em: string };

/** Tradução só é publicada com `revisao`: quem revisou, uma pessoa, e a data. Vale também para a prévia. */
export const idiomas: Record<Idioma, { lang: string; og: string; nome: string; revisao: Revisao | null }> = {
  pt: { lang: 'pt-BR', og: 'pt_BR', nome: 'Português', revisao: null },
  en: { lang: 'en', og: 'en_US', nome: 'English', revisao: null },
  es: { lang: 'es', og: 'es_ES', nome: 'Español', revisao: null },
};

const traducoes: Record<Exclude<Idioma, 'pt'>, Traducao> = { en, es };

/** No `pnpm dev` os rascunhos abrem, para quem for revisar. */
export function idiomasNoAr(dev: boolean, lista: Record<Idioma, { revisao: Revisao | null }> = idiomas): Idioma[] {
  return (Object.keys(lista) as Idioma[]).filter((i) => {
    const r = lista[i].revisao;
    return i === 'pt' || dev || Boolean(r?.por.trim() && r.em.trim());
  });
}

/** O idioma é o primeiro trecho do endereço. Sem ele, português. */
export function idiomaDe(url: URL): Idioma {
  const trecho = url.pathname.split('/')[1];
  return trecho === 'en' || trecho === 'es' ? trecho : 'pt';
}

export const caminho = (idioma: Idioma, resto: string) => (idioma === 'pt' ? resto : `/${idioma}${resto}`);

export const textos = (idioma: Idioma): Dicionario => (idioma === 'pt' ? pt : traducoes[idioma].textos);

export type AmbientePublico = { id: IdAmbiente; nome: string; foto: string; corte: string | undefined; alt: string | null; fatos: string[] };

/** Só fatos confirmados, em qualquer idioma: a tradução não abre caminho para dado pendente. */
export function ambientesEm(idioma: Idioma, fonte: Record<IdAmbiente, Ambiente> = ambientes): AmbientePublico[] {
  return idsDosAmbientes.map((id) => {
    const a = fonte[id];
    const t = idioma === 'pt' ? null : traducoes[idioma].ambientes[id];
    const fatos = a.fatos.flatMap((f, i) => {
      const v = publico(f);
      return v === null ? [] : [t ? t.fatos[i]! : v];
    });
    return { id, nome: t?.nome ?? a.nome, foto: a.foto, corte: a.corte, alt: t?.alt ?? null, fatos };
  });
}

/** Textos livres da Villa, só confirmados (na apresentação, também os marcados "a confirmar") e, fora do português, só traduzidos. */
export function daVillaEm(idioma: Idioma) {
  const t = idioma === 'pt' ? null : traducoes[idioma].daVilla;
  const em = <T, R>(valor: T | null, original: (v: T) => R, traduzido: R | null | undefined): R | null =>
    valor === null ? null : t ? (traduzido ?? null) : original(valor);
  return {
    atendimento: em(exibir(villa.atendimento), (v) => v, t?.atendimento),
    hospedagem: em(exibir(villa.hospedagem), (v) => v.descricao, t?.hospedagem),
    historia: em(exibir(villa.historia), (v) => v.texto, t?.historia),
    incluso: em(exibir(villa.incluso), (v) => v, t?.incluso),
  };
}
