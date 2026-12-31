import type { IdAmbiente } from '../config/ambientes.ts';
import type { Dicionario } from './pt.ts';

/** O que uma tradução tem além dos textos: os dados que em português moram em src/config. */
export type Traducao = {
  textos: Dicionario;
  ambientes: Record<IdAmbiente, { nome: string; alt: string; fatos: readonly [string, string] }>;
  /** Textos da Villa. null = sem tradução: não aparece neste idioma. */
  daVilla: { atendimento: string | null; hospedagem: string | null; historia: string | null; incluso: string[] | null };
};
