export type Fontes = { titulo: string; texto: string };

/** Escreve no maior tamanho que couber na largura. */
export function escreverAjustado(x: CanvasRenderingContext2D, texto: string, fonte: string, tamanho: number, largura: number, px: number, py: number) {
  let s = tamanho;
  do x.font = `${s}px ${fonte}`;
  while (x.measureText(texto).width > largura && (s -= 4) > 24);
  x.fillText(texto, px, py);
}
