import * as T from 'three';
import { COR, FOLHA } from './paleta';
import { cartao, desenho, fosco, instancias, peca, juntar, malha, sorteio, type Contexto, type Lugar } from './oficina';
import { chao } from './terreno';

/** Árvores soltas no gramado: x, z e raio da copa. */
const SOLTAS = [[-19, 4, 3.2], [-22, 12, 3.6], [-18.5, -3, 3.4], [20, -2, 3.6], [-24, 20, 3.2], [25, 4, 3.4], [27, 27, 3], [-26, 28, 3]] as const;
const PALMEIRAS = [[-15, 29], [-11.5, 33], [15.5, 31], [19, 26], [-21, 34], [12.5, 37], [-31, 30]] as const;

export function criarVegetacao({ cena, celular }: Contexto) {
  const { rnd, entre } = sorteio(11);
  const nucleos: Lugar[] = [];
  const claras: Lugar[] = [];
  const escuras: Lugar[] = [];
  const arvore = (x: number, y: number, z: number, r: number, escura: boolean) => {
    for (let i = 0; i < (escura ? 5 : 6); i++) {
      const a = rnd() * 6.28;
      const d = r * 0.55 * Math.sqrt(rnd());
      const [px, pz] = [x + Math.cos(a) * d, z + Math.sin(a) * d];
      const py = y + entre(-0.2, 0.45) * r;
      const q = r * entre(0.42, 0.66);
      nucleos.push({ p: [px, py, pz], s: [q * 0.7, q * 0.54, q * 0.7], c: escura ? COR.copaEscura : COR.copa });
      for (let k = 0; k < 38; k++) {
        const t = rnd() * 6.28;
        const f = Math.acos(entre(-0.75, 1));
        const [sx, sy, sz] = [Math.sin(f) * Math.cos(t), Math.cos(f), Math.sin(f) * Math.sin(t)];
        const l: Lugar = { p: [px + sx * q * 0.92, py + sy * q * 0.74, pz + sz * q * 0.92], r: [rnd() * 3, rnd() * 6, rnd() * 3], s: q * entre(0.9, 1.4), c: COR.cartoes[i % 4] };
        // No celular, metade das folhas, um pouco maiores para a copa não abrir.
        if (celular && k % 2) continue;
        if (celular) l.s = (l.s as number) * 1.18;
        (escura ? escuras : claras).push(l);
      }
    }
  };
  for (let i = 0; i < 46; i++) {
    const [x, z] = [entre(-62, 62), entre(34, 66)];
    if (Math.abs(x) < 9 && z < 50) continue;
    arvore(x, chao(z) + entre(0.4, 1.6), z, entre(2.2, 4), rnd() < 0.3);
  }
  for (let i = 0; i < 16; i++) arvore(entre(-14, 14), chao(56) + entre(-1.5, 0.4), entre(48, 64), entre(2, 3.2), rnd() < 0.35);
  for (let i = 0; i < 34; i++) {
    const [x, z] = [entre(-46, 46), entre(-30, -10.5)];
    arvore(x, Math.pow(-z - 7, 1.12) * 0.2 + entre(1, 2.6), z, entre(2.4, 4.4), rnd() < 0.55);
  }
  for (const [x, z, r] of SOLTAS) arvore(x, 3.1, z, r, rnd() < 0.4);

  const quadrado = new T.PlaneGeometry(1, 1);
  const sombra = { sombra: !celular, recebe: false };
  instancias(new T.IcosahedronGeometry(1, 2), fosco(COR.branco, { roughness: 1 }), nucleos, cena);
  instancias(quadrado, cartao(FOLHA.clara, 170, 15, 21, undefined, FOLHA.risco), claras, cena, sombra);
  instancias(quadrado, cartao(FOLHA.escura, 180, 14, 22, undefined, FOLHA.risco), escuras, cena, sombra);

  const troncos = SOLTAS.map(([x, z]) => peca(new T.CylinderGeometry(0.16, 0.26, 4, 7), [x, 1.2, z], { cor: COR.tronco }));
  const frondes: Lugar[] = [];
  PALMEIRAS.forEach(([x, z], i) => {
    const h = entre(8.5, 11);
    const y = chao(z) - 0.4;
    troncos.push(peca(new T.CylinderGeometry(0.17, 0.27, h, 10), [x, y + h / 2, z], { cor: COR.palmeira }));
    for (let k = 0; k < 15; k++) frondes.push({ p: [x, y + h, z], r: [entre(-0.35, 0.3), k * 2.39996 + i, 0], ordem: 'YXZ', s: entre(0.85, 1.15) });
  });
  malha(juntar(troncos), fosco(COR.branco, { vertexColors: true }), cena);

  const fronde = new T.PlaneGeometry(1.25, 3.6, 2, 8);
  const p = fronde.getAttribute('position') as T.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const [x, y] = [p.getX(i), p.getY(i) + 1.8];
    p.setXYZ(i, x, y * 1.05 - y ** 2 * 0.36 - Math.abs(x) * 0.5, y * 0.86 - y ** 3 * 0.006);
  }
  fronde.computeVertexNormals();
  const mFronde = new T.MeshStandardMaterial({
    alphaTest: 0.3, side: T.DoubleSide, roughness: 0.9,
    map: desenho(128, 512, (x, w, h) => {
      x.strokeStyle = FOLHA.nervura;
      x.lineWidth = 5;
      x.beginPath();
      x.moveTo(w / 2, h);
      x.lineTo(w / 2, 6);
      x.stroke();
      x.lineWidth = 3.6;
      for (let y = 14; y < h - 26; y += 5) {
        const l = w * 0.47 * Math.sin(Math.min(1, (y + 20) / 170) * 1.57);
        x.strokeStyle = FOLHA.palma[y % 3]!;
        for (const s of [-1, 1]) {
          x.beginPath();
          x.moveTo(w / 2, y);
          x.quadraticCurveTo(w / 2 + s * l * 0.6, y + 6, w / 2 + s * l, y + 26);
          x.stroke();
        }
      }
    }),
  });
  instancias(fronde, mFronde, frondes, cena);
}
