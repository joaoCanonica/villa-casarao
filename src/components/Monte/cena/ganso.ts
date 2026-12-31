import * as T from 'three';
import { COR } from './paleta';
import { fosco, juntar, malha, peca, type Contexto } from './oficina';
import type { Vista } from './camera';
import { chao } from './terreno';

/** Por onde ele passa em cada vista: z, começo e fim em x, e de que lado (em z) está a câmera. */
const TRILHA: Record<Vista, [z: number, x0: number, x1: number, camera: 1 | -1]> = {
  convidados: [15.76, -7, 7, 1],
  altar: [5.1, 7, -7, -1],
  alto: [24.8, -8, 8, -1],
  nomes: [22.4, 6, -6, 1],
};
const PASSO = 0.95;
const PAUSA = 2.2;

/** O ganso da casa. De vez em quando atravessa, para no meio, confere os noivos e segue. */
export function criarGanso({ cena }: Contexto) {
  const bola = (r: number, e: [number, number, number], p: [number, number, number], cor: string, r3: [number, number, number] = [0, 0, 0]) => {
    const g = new T.SphereGeometry(r, 14, 10);
    g.scale(...e);
    return peca(g, p, { cor, r: r3 });
  };
  const pescoco = new T.CatmullRomCurve3([new T.Vector3(0.17, 0.4, 0), new T.Vector3(0.27, 0.52, 0), new T.Vector3(0.26, 0.68, 0), new T.Vector3(0.3, 0.8, 0)]);
  const corpo = malha(
    juntar([
      bola(0.2, [1.35, 0.85, 0.85], [0, 0.36, 0], COR.ganso),
      bola(0.17, [1.35, 0.6, 0.35], [-0.04, 0.4, 0.12], COR.gansoAsa),
      bola(0.17, [1.35, 0.6, 0.35], [-0.04, 0.4, -0.12], COR.gansoAsa),
      peca(new T.ConeGeometry(0.09, 0.24, 8), [-0.31, 0.43, 0], { r: [0, 0, 1.15], cor: COR.ganso }),
      peca(new T.TubeGeometry(pescoco, 10, 0.05, 8), [0, 0, 0], { cor: COR.ganso }),
      bola(0.068, [1.2, 1, 0.9], [0.32, 0.83, 0], COR.ganso),
      peca(new T.ConeGeometry(0.032, 0.12, 8), [0.44, 0.815, 0], { r: [0, 0, -Math.PI / 2], cor: COR.bico }),
      bola(0.011, [1, 1, 1], [0.355, 0.85, 0.055], COR.olho),
      bola(0.011, [1, 1, 1], [0.355, 0.85, -0.055], COR.olho),
    ]),
    fosco(COR.branco, { vertexColors: true, roughness: 0.95 }),
    cena, false,
  );
  const perna = juntar([
    peca(new T.CylinderGeometry(0.013, 0.013, 0.22, 6), [0, -0.11, 0], { cor: COR.bico }),
    peca(new T.BoxGeometry(0.11, 0.012, 0.08), [0.035, -0.215, 0], { cor: COR.bico }),
  ]);
  const mPerna = fosco(COR.branco, { vertexColors: true });
  const pernas = [-1, 1].map((s) => {
    const p = malha(perna, mPerna, corpo, false);
    p.position.set(0, 0.22, s * 0.075);
    return p;
  });
  // A sombra do sol não é refeita a cada passo dele, então ele leva a sua.
  const g = new T.CircleGeometry(0.3, 18);
  g.scale(1, 0.55, 1);
  g.rotateX(-Math.PI / 2);
  const sombra = malha(g, new T.MeshBasicMaterial({ color: COR.sombra, transparent: true, opacity: 0.32, depthWrite: false }), corpo, false);
  corpo.visible = false;

  let t = 0;
  let trilha = TRILHA.altar;
  return {
    get andando() {
      return corpo.visible;
    },
    sair(vista: Vista) {
      if (corpo.visible) return;
      trilha = TRILHA[vista];
      t = 0;
      corpo.visible = true;
    },
    recolher() {
      corpo.visible = false;
    },
    passo(dt: number) {
      if (!corpo.visible) return;
      t += dt;
      const [z, x0, x1, camera] = trilha;
      const lado = Math.sign(x1 - x0);
      const meio = (Math.abs(x1 - x0) * 0.41) / PASSO;
      const parado = t > meio && t < meio + PAUSA;
      const andado = (t < meio ? t : parado ? meio : t - PAUSA) * PASSO;
      const x = x0 + lado * andado;
      if (andado >= Math.abs(x1 - x0)) {
        corpo.visible = false;
        return;
      }
      const f = parado ? 0 : Math.sin(andado * 13);
      const espia = parado ? Math.sin(((t - meio) / PAUSA) * Math.PI) ** 0.6 : 0;
      corpo.position.set(x, chao(z) + 0.035 + Math.abs(f) * 0.012, z);
      // Na pausa vira para quem está olhando.
      corpo.rotation.set(f * 0.07, (lado > 0 ? 0 : Math.PI) - camera * lado * espia * 1.1, 0);
      pernas[0]!.rotation.z = f * 0.55;
      pernas[1]!.rotation.z = -f * 0.55;
      sombra.position.y = 0.004 - Math.abs(f) * 0.012;
    },
  };
}
