/**
 * O que o site conta. Tudo aqui é lista fechada: não há campo de texto livre, então nome, data completa e endereço
 * não têm por onde passar. O banco repete a mesma lista (supabase/migrations) e recusa o resto.
 */
export const VALORES = {
  pagina: ['inicio', 'a-casa', 'festas', 'fornecedores', 'privacidade'],
  origem: ['montador', 'visita', 'duvidas', 'topo', 'rodape', 'outra'],
  forma: ['baixar', 'compartilhar'],
  opcao: ['nomes', 'mes', 'hora', 'flor', 'caminho', 'gente', 'arco', 'tecido', 'luzes', 'chuva'],
  mes: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'],
  hora: ['manha', 'tarde', 'ocaso'],
  flor: ['coral', 'branco', 'rosa', 'azulejo'],
  caminho: ['arranjos', 'petalas', 'tudo'],
  gente: ['ate-50', '51-100', '101-150', 'mais-de-150'],
} as const;

type Campo = keyof typeof VALORES;
type Valor<C extends Campo> = (typeof VALORES)[C][number];
export type Escolhas = { mes?: Valor<'mes'>; hora?: Valor<'hora'>; flor?: Valor<'flor'>; caminho?: Valor<'caminho'>; gente?: Valor<'gente'> };

export type Evento =
  | { tipo: 'porta_aberta' }
  | { tipo: 'montador_iniciado' }
  | ({ tipo: 'montador_mudou'; opcao: Valor<'opcao'> } & Escolhas)
  | { tipo: 'convite_baixado'; forma: Valor<'forma'> }
  | ({ tipo: 'whatsapp'; origem: Valor<'origem'> } & Escolhas);

export const TIPOS = ['porta_aberta', 'montador_iniciado', 'montador_mudou', 'convite_baixado', 'whatsapp'] as const satisfies Evento['tipo'][];

/** Segunda barreira, na hora de enviar: copia só chave conhecida com valor conhecido. */
export function limpar(evento: Record<string, unknown>): Record<string, string> | null {
  if (!(TIPOS as readonly unknown[]).includes(evento.tipo)) return null;
  const limpo: Record<string, string> = { tipo: evento.tipo as string };
  for (const [campo, valores] of Object.entries(VALORES)) {
    const v = evento[campo];
    if ((valores as readonly unknown[]).includes(v)) limpo[campo] = v as string;
  }
  return limpo;
}

/** Só o mês: 2027-10-09 vira 10. Dia e ano ficam no aparelho. */
export const mesDe = (dia: string) => (dia ? (String(Number(dia.slice(5, 7))) as Valor<'mes'>) : undefined);

export const faixaDe = (gente: number): Valor<'gente'> =>
  gente <= 50 ? 'ate-50' : gente <= 100 ? '51-100' : gente <= 150 ? '101-150' : 'mais-de-150';

type Montado = { dia: string; hora: Valor<'hora'>; flor: Valor<'flor'>; caminho: Valor<'caminho'>; gente: number };

/** A cerimônia montada, sem nomes e com a data reduzida ao mês. */
export function escolhasDe({ dia, hora, flor, caminho, gente }: Montado): Escolhas {
  const mes = mesDe(dia);
  return { ...(mes ? { mes } : {}), hora, flor, caminho, gente: faixaDe(gente) };
}

/** Do endereço sai só qual das páginas conhecidas é. Página fora da lista não é contada. */
export function paginaDe(caminho: string): Valor<'pagina'> | null {
  const partes = caminho.split('/').filter((p) => p && p !== 'en' && p !== 'es');
  const nome = partes[0] ?? 'inicio';
  return VALORES.pagina.find((p) => p === nome) ?? null;
}
