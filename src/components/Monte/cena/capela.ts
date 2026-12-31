import * as T from 'three';
import { COR, FOLHA } from './paleta';
import { caixa, cartao, fosco, instancias, juntar, malha, peca, sorteio, type Contexto, type Lugar } from './oficina';
import { chao } from './terreno';

/** Meia largura da capela. */
const L = 3.1;

function fachada() {
  const f = new T.Shape();
  f.moveTo(-L, 0);
  for (const [x, y] of [[-L, 3.7], [-1.25, 5], [-1.25, 5.45], [-0.95, 5.45], [-0.95, 6.35]] as const) f.lineTo(x, y);
  f.absellipse(0, 6.35, 0.95, 0.7, Math.PI, 0, true);
  for (const [x, y] of [[0.95, 5.45], [1.25, 5.45], [1.25, 5], [L, 3.7], [L, 0], [-L, 0]] as const) f.lineTo(x, y);
  const porta = new T.Path();
  porta.moveTo(-1.32, 0);
  porta.lineTo(-1.32, 2.3);
  porta.absellipse(0, 2.3, 1.32, 0.75, Math.PI, 0, true);
  porta.lineTo(1.32, 0);
  porta.lineTo(-1.32, 0);
  const sino = new T.Path();
  sino.moveTo(-0.42, 5.7);
  sino.lineTo(-0.42, 6.3);
  sino.absellipse(0, 6.3, 0.42, 0.38, Math.PI, 0, true);
  sino.lineTo(0.42, 5.7);
  sino.lineTo(-0.42, 5.7);
  f.holes.push(porta, sino);
  return new T.ExtrudeGeometry(f, { depth: 0.55, bevelEnabled: false, curveSegments: 20 });
}

function folhaDaPorta(s: number) {
  const f = new T.Shape();
  f.moveTo(0, 0);
  f.lineTo(-s * 1.3, 0);
  f.lineTo(-s * 1.3, 3.02);
  f.quadraticCurveTo(-s * 0.6, 2.98, 0, 2.32);
  f.lineTo(0, 0);
  const g = new T.ExtrudeGeometry(f, { depth: 0.07, bevelEnabled: false });
  g.translate(0, 0, -0.035);
  const u = g.getAttribute('uv') as T.BufferAttribute;
  const p = g.getAttribute('position') as T.BufferAttribute;
  for (let i = 0; i < u.count; i++) u.setXY(i, 0.05 + (Math.abs(p.getX(i)) / 1.3) * 0.92, 0.005 + (p.getY(i) / 3.02) * 0.93);
  return peca(g, [s * 1.32, 0, -0.52], { r: [0, s * 1.42, 0] });
}

/** Capela, mesa do altar e coreto. Tudo que não muda vira três desenhos: pedra, porta e o resto. */
export function criarCapela({ cena, celular, textura }: Contexto) {
  const pedra = [
    peca(fachada(), [0, -0.05, -0.55], { uv: [0.61, 0.61] }),
    ...[-1, 1].map((s) => peca(new T.BoxGeometry(0.4, 3.75, 6), [s * (L - 0.2), 1.83, -3.5], { uv: [3.74, 2.38] })),
    peca(new T.BoxGeometry(L * 2, 4.6, 0.4), [0, 2.2, -6.5], { uv: [3.74, 2.72] }),
    peca(new T.CylinderGeometry(2.3, 2.5, 1.2, 8), [-15.5, 0, 20.5], { uv: [5.1, 0.85] }),
  ];
  malha(juntar(pedra), fosco(COR.branco, { map: textura('pedra'), roughness: 0.95 }), cena);
  malha(juntar([folhaDaPorta(-1), folhaDaPorta(1)]), fosco(COR.porta, { map: textura('porta'), roughness: 0.7 }), cena);

  const resto = [
    ...[-1, 1].map((s) => caixa(3.75, 0.14, 6.3, [s * 1.68, 4.27, -3.7], COR.telha, [0, 0, -s * 0.61])),
    caixa(6, 0.05, 6, [0, 0.02, -3.4], COR.chao),
    caixa(0.09, 0.85, 0.09, [0, 7.42, -0.28], COR.cruz),
    caixa(0.48, 0.09, 0.09, [0, 7.55, -0.28], COR.cruz),
    peca(new T.CylinderGeometry(0.1, 0.24, 0.36, 16), [0, 6, -0.28], { cor: COR.bronze }),
    // Mesa do altar.
    caixa(1.6, 0.09, 0.62, [0, 0.9, 2.2], COR.mesa),
    caixa(1.44, 0.14, 0.5, [0, 0.79, 2.2], COR.mesa),
    ...[-0.66, 0.66].flatMap((x) => [-0.2, 0.2].map((z) => peca(new T.CylinderGeometry(0.045, 0.025, 0.8, 8), [x, 0.45, 2.2 + z], { cor: COR.mesa }))),
    ...[-1, 1].flatMap((s) => [
      peca(new T.CylinderGeometry(0.05, 0.09, 2.6, 7), [s * 2.2, 1.2, 0.35], { r: [0, 0, s * 0.12], cor: COR.galho }),
      peca(new T.CylinderGeometry(0.05, 0.09, 2.6, 7), [s * 2.6, 1.2, 0.3], { r: [0.05, 0, -s * 0.1], cor: COR.galho }),
    ]),
  ];
  for (let i = 0; i < 4; i++)
    for (const s of [-1, 1]) {
      const z = -1.7 - i * 1.05;
      resto.push(caixa(1.25, 0.06, 0.38, [s * 1.75, 0.48, z], COR.bancoCapela), caixa(1.25, 0.5, 0.05, [s * 1.75, 0.78, z + 0.2], COR.bancoCapela));
    }
  // Coreto.
  const [cx, cy, cz] = [-15.5, 0.2, 20.5];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + Math.PI / 8;
    resto.push(peca(new T.CylinderGeometry(0.075, 0.075, 2.5, 8), [cx + Math.cos(a) * 2, cy + 1.65, cz + Math.sin(a) * 2], { cor: COR.coreto }));
    if (i === 6) continue;
    for (let k = 1; k < 6; k++) {
      const b = a + (k * Math.PI) / 24;
      resto.push(peca(new T.CylinderGeometry(0.05, 0.05, 0.7, 5), [cx + Math.cos(b) * 1.93, cy + 0.82, cz + Math.sin(b) * 1.93], { cor: COR.coreto }));
    }
  }
  resto.push(
    peca(new T.TorusGeometry(1.96, 0.06, 6, 8), [cx, cy + 1.18, cz], { r: [Math.PI / 2, 0, Math.PI / 8], cor: COR.coreto }),
    peca(new T.ConeGeometry(2.7, 1.15, 8), [cx, cy + 3.45, cz], { r: [0, Math.PI / 8, 0], cor: COR.telhadoCoreto }),
  );
  malha(juntar(resto), fosco(COR.branco, { vertexColors: true, roughness: 0.8 }), cena);

  // Buganvília na fachada, sem tapar o vão da porta.
  const { rnd, entre } = sorteio(31);
  const folhas: Lugar[] = [];
  const flores: Lugar[] = [];
  for (let i = 0; i < (celular ? 850 : 1700); i++) {
    const lado = rnd() < 0.5 ? -1 : 1;
    let x: number, y: number;
    if (rnd() < 0.62) {
      x = entre(-3.6, 3.6);
      y = 3.05 + entre(-0.25, 1.35) * (1 - Math.abs(x) / 6) - (Math.abs(x) < 1.3 ? 0 : 0.25);
    } else {
      x = lado * entre(1.75, 3.7);
      y = entre(0.7, 3.7);
    }
    if (Math.abs(x) < 1.28 && y < 2.85) continue;
    const z = entre(0.02, 0.62) * (y > 4 ? 0.7 : 1);
    const flor = rnd() < 0.42 * (y > 2.3 ? 1 : 0.55);
    const s = (flor ? entre(0.3, 0.52) : entre(0.42, 0.72)) * (celular ? 1.25 : 1);
    (flor ? flores : folhas).push({ p: [x, y, z + (flor ? 0.12 : 0)], r: [entre(-0.6, 0.6), entre(-0.7, 0.7), rnd() * 6.28], s });
  }
  const quadrado = new T.PlaneGeometry(1, 1);
  instancias(quadrado, cartao(FOLHA.arranjo, 150, 16, 32, undefined, FOLHA.risco), folhas, cena);
  instancias(quadrado, cartao(FOLHA.buganvilia, 95, 17, 33, { miolo: FOLHA.miolo }), flores, cena);

  const lampada = new T.PointLight(COR.luzCapela, 0, 9, 1.6);
  lampada.position.set(0, 2.7, -3.4);
  cena.add(lampada);
  return { lampada };
}

/** Bancos do gramado. O número visível segue os convidados, do altar para trás. */
export function criarBancos({ cena }: Contexto) {
  const partes: T.BufferGeometry[] = [];
  for (const [w, h, d, y, z] of [[2.6, 0.035, 0.11, 0.46, -0.16], [2.6, 0.035, 0.11, 0.46, -0.02], [2.6, 0.035, 0.11, 0.46, 0.12], [2.6, 0.12, 0.035, 0.72, 0.24], [2.6, 0.12, 0.035, 0.9, 0.27]] as const)
    partes.push(caixa(w, h, d, [0, y, z], COR.madeira));
  for (const x of [-1.2, 1.2]) {
    partes.push(
      caixa(0.04, 0.46, 0.04, [x, 0.23, -0.18], COR.ferroBanco),
      caixa(0.04, 0.98, 0.04, [x, 0.49, 0.25], COR.ferroBanco),
      caixa(0.04, 0.04, 0.46, [x, 0.44, 0.03], COR.ferroBanco),
      peca(new T.TorusGeometry(0.1, 0.017, 5, 12), [x, 0.62, 0.12], { r: [0, Math.PI / 2, 0], cor: COR.ferroBanco }),
    );
  }
  const lugares: Lugar[] = [];
  for (let f = 0; f < 9; f++)
    for (const c of [2.95, 5.85])
      for (const s of [-1, 1]) {
        const z = 6.3 + f * 1.72;
        lugares.push({ p: [s * c, chao(z) + 0.02, z] });
      }
  const longe = ({ p }: Lugar) => p[2] + Math.abs(p[0]) * 1.6;
  lugares.sort((a, b) => longe(a) - longe(b));
  const bancos = instancias(juntar(partes), fosco(COR.branco, { vertexColors: true, roughness: 0.6 }), lugares, cena);
  return { sentar: (gente: number) => (bancos.count = Math.min(lugares.length, Math.ceil(gente / 5))) };
}
