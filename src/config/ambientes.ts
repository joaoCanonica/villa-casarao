import type { Campo } from '../lib/campo.ts';

export type Ambiente = {
  nome: string;
  /** Dentro de src/assets. Alt e autor vêm do media.manifest.json. */
  foto: string;
  /** Parte da foto que o corte preserva, em object-position. Sem isso, o centro. */
  corte?: string;
  /** Dois por ambiente. */
  fatos: readonly [Campo<string>, Campo<string>];
};

/** Fato que qualquer pessoa confere na foto. Uso, medida e capacidade só com resposta da Villa. */
const visto = (v: string, foto: string): Campo<string> => ({ v, s: 'confirmado', fonte: `Visível em src/assets/${foto}` });

const ambiente = (nome: string, foto: string, a: string, b: string): Ambiente => ({
  nome,
  foto,
  fatos: [visto(a, foto), visto(b, foto)],
});

/** Na ordem da página. */
export const ambientes = {
  capela: ambiente(
    'A capela',
    'porta/capela.webp',
    'Parede de pedra e porta de madeira verde, em arco.',
    'Com a porta aberta, a vista passa pelos bancos e pelo jardim e chega à baía.',
  ),
  casarao: ambiente(
    'O casarão',
    'lugar/casarao.webp',
    'Parede branca, quina laranja e porta azul.',
    'O caminho até ele passa embaixo das árvores.',
  ),
  varanda: ambiente(
    'A varanda',
    'lugar/varanda.webp',
    'Piso de pedra, ao longo das janelas do casarão.',
    'Uma parte tem cobertura. A outra é a céu aberto.',
  ),
  coreto: ambiente(
    'O coreto',
    'lugar/coreto.webp',
    'Fica no alto de uma escadaria de pedra. Quem vai de salto, sobe com calma.',
    'A água aparece no horizonte, à esquerda de quem sobe.',
  ),
  lago: {
    ...ambiente(
      'O lago',
      'lugar/lago.webp',
      'Fica na parte de baixo do gramado, de frente para o casarão.',
      'A beira é de plantas. Com criança pequena, fiquem por perto.',
    ),
    // A água está no pé da foto.
    corte: 'bottom',
  },
  ponte: ambiente(
    'A ponte',
    'lugar/ponte.webp',
    'Piso de tijolo e balaústres brancos dos dois lados.',
    'Passa entre as árvores, com um poste de luz de cada lado na entrada.',
  ),
} as const satisfies Record<string, Ambiente>;

export type IdAmbiente = keyof typeof ambientes;
export const idsDosAmbientes = Object.keys(ambientes) as IdAmbiente[];
