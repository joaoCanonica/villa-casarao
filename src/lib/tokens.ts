import css from '../styles/tokens.css?raw';

/** Cores de tokens.css, para onde var() não chega (meta theme-color, canvas, 3D). */
export const cores: ReadonlyMap<string, string> = new Map(
  [...css.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6});/gi)].map((m) => [m[1]!, m[2]!]),
);

export function cor(nome: string): string {
  const hex = cores.get(nome);
  if (!hex) throw new Error(`Cor fora de tokens.css: ${nome}`);
  return hex;
}
