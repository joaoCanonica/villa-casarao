/** Contas da abertura, sem DOM. Medidas em px da foto original, de 1440 x 1440. */
export const ANGULO = 83;
/** Como a porta recebe quem chega: entreaberta, com a baía à mostra. */
export const ENTREABERTA = 0.58;
/** Quanto ela cede a mais quando o ponteiro encosta no botão. */
export const ESPIA = 0.65;
/** Ponto da rolagem em que a porta já abriu e a câmera ainda não andou. */
export const PARADA = 0.46;

export type Cena = {
  camera: { x: number; y: number; escala: number };
  /** Graus. A esquerda usa o negativo. */
  angulo: number;
  sombraFolha: number;
  sombraInterior: number;
  fotoAberta: number;
  folhas: number;
  fresta: number;
  chamada: number;
  dentro: number;
  clarao: number;
  poeira: number;
  /** 1 quando a foto acaba antes da tela, e o piso precisa sumir na penumbra. */
  fim: number;
};

export const limitar = (x: number, a = 0, b = 1): number => Math.min(b, Math.max(a, x));
export const trecho = (x: number, a: number, b: number): number => limitar((x - a) / (b - a));
export const suave = (x: number): number => x * x * (3 - 2 * x);

/** Quanto a rolagem, sozinha, abre a porta. Parte da entreaberta. */
export const aberturaPelaRolagem = (p: number): number => (p > 0.01 ? ENTREABERTA + (1 - ENTREABERTA) * trecho(p, 0.01, 0.36) : 0);

/** Tela em pé: o arco inteiro na largura, a foto encostada no alto e o texto embaixo. O mesmo 4/5 está no CSS. */
export const emPe = (largura: number, altura: number): boolean => largura / altura <= 0.8;

/**
 * @param ab abertura da porta, de 0 a 1
 * @param p progresso da rolagem na seção, de 0 a 1
 */
export function calcularCena(ab: number, p: number, largura: number, altura: number): Cena {
  const a = suave(ab);
  // A câmera só anda com a porta aberta: rolagem rápida nunca atravessa madeira.
  const travessia = suave(trecho(p, 0.5, 0.96)) * trecho(ab, 0.7, 1);
  // 1410 e não 1440: o centro da porta está em x 735, e a foto precisa cobrir a borda direita.
  const alta = emPe(largura, altura);
  const base = alta ? largura / 960 : Math.max(largura / 1410, altura / 1010);
  const escala = base * (1 + a * 0.03 + travessia ** 1.6 * (alta ? 2.9 : 2.2));
  const foco = alta ? altura / 2 / base : Math.max(525, (0.5 * altura) / base + 85);
  const y = foco + (612 - foco) * travessia;

  return {
    camera: { x: largura / 2 - 735 * escala, y: altura / 2 - y * escala, escala },
    angulo: ANGULO * a,
    sombraFolha: 0.5 * (1 - a),
    sombraInterior: 0.8 * (1 - a),
    fotoAberta: trecho(a, 0.93, 1),
    folhas: 1 - trecho(a, 0.965, 1),
    fresta: 1 - trecho(a, 0, 0.3),
    chamada: 1 - trecho(ab, 0.69, 0.85),
    dentro: trecho(ab, 0.86, 1) * (1 - trecho(p, 0.52, 0.62)),
    poeira: 1 - trecho(ab, 0.7, 0.95),
    fim: alta ? 1 : 0,
    clarao: suave(trecho(p, 0.8, 0.985)) * trecho(ab, 0.7, 1),
  };
}
