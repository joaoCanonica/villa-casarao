import * as T from 'three';
import { COR, reflexoDoSol } from './paleta';
import { ajustarShader, desenho, fosco, instancias, malha, sorteio, type Contexto, type Lugar } from './oficina';
import { CEU_GLSL, type Ceu } from './luz';

/** Altura do chão ao longo do corredor. */
export const chao = (z: number) => (z < 26 ? -0.02 * Math.max(0, z - 3) : -0.46 - Math.pow((z - 26) / 64, 1.25) * 22);

function gramado({ cena, textura }: Contexto) {
  const g = new T.PlaneGeometry(260, 190, 90, 90);
  g.rotateX(-Math.PI / 2);
  const p = g.getAttribute('position') as T.BufferAttribute;
  const cor = new Float32Array(p.count * 3);
  const [tom, claro, mata] = [new T.Color(), new T.Color(COR.grama), new T.Color(COR.mata)];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i) + 40;
    const lado = Math.max(0, Math.abs(x) - 13);
    let y = chao(z);
    if (z < 30) y -= lado * 0.05 * Math.min(1, (z + 8) / 18);
    if (z < -7) y += Math.pow(-z - 7, 1.12) * 0.2;
    y += Math.sin(x * 0.21) * Math.cos(z * 0.17) * 0.12 * Math.min(1, lado / 6);
    p.setZ(i, z);
    p.setY(i, y);
    // Longe do gramado o morro é mata, mais escuro e irregular.
    const longe = T.MathUtils.smoothstep(Math.max(-z - 8, lado - 9, z - 34), 0, 9);
    tom.copy(claro).lerp(mata, longe).multiplyScalar(1 - longe * 0.35 * (0.5 + 0.5 * Math.sin(x * 1.7 + z * 2.3)));
    tom.toArray(cor, i * 3);
  }
  g.setAttribute('color', new T.BufferAttribute(cor, 3));
  g.computeVertexNormals();
  malha(g, fosco(COR.branco, { vertexColors: true, map: textura('grama', 46, 34), roughness: 1 }), cena).castShadow = false;
}

/** Fios de grama só onde a câmera chega perto. */
function fios({ cena, celular, tempo, brisa }: Contexto) {
  const { rnd, entre } = sorteio(77);
  const pos: number[] = [];
  const cor: number[] = [];
  for (let k = 0; k < 6; k++) {
    const a = k * 1.05 + rnd();
    const [x, z] = [entre(-0.05, 0.05), entre(-0.05, 0.05)];
    const h = entre(0.06, 0.13);
    const l = 0.011;
    pos.push(x - Math.cos(a) * l, 0, z - Math.sin(a) * l, x + Math.cos(a) * l, 0, z + Math.sin(a) * l, x + entre(-0.045, 0.045), h, z + entre(-0.045, 0.045));
    cor.push(0.5, 0.5, 0.45, 0.5, 0.5, 0.45, 1.15, 1.15, 1);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(cor, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  const m = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 1 });
  ajustarShader(m, 'fios', { uTempo: tempo, uBrisa: brisa }, [
    ['#include <common>', '#include <common>\nuniform float uTempo, uBrisa;'],
    [
      '#include <begin_vertex>',
      `#include <begin_vertex>
      vec2 lugar = instanceMatrix[3].xz;
      transformed.xz += position.y * position.y * 2.6 * uBrisa * vec2(sin(uTempo * 1.7 + lugar.x * .9 + lugar.y * .6), cos(uTempo * 1.3 + lugar.y * .8));`,
    ],
    // A luz do fio é a do chão, dos dois lados.
    ['#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal);\nvec3 nonPerturbedNormal = normal;', 'f'],
  ]);
  const lugares: Lugar[] = [];
  const total = celular ? 3600 : 9000;
  while (lugares.length < total) {
    // Mais denso na beira das pedras e no fim do corredor, onde ficam as câmeras.
    const x = (1.34 + 6 * Math.pow(rnd(), 1.7)) * (rnd() < 0.5 ? -1 : 1);
    const z = 25.5 - 19 * Math.pow(rnd(), 1.35);
    lugares.push({ p: [x, chao(z) - 0.005, z], r: [0, rnd() * 6.28, 0], s: entre(0.7, 1.25), c: COR.fio[Math.floor(rnd() * COR.fio.length)] });
  }
  instancias(g, m, lugares, cena, { sombra: false });
}

function piso({ cena, textura, tempo }: Contexto, ceu: Ceu) {
  const s = new T.Shape();
  s.moveTo(-1.35, 24);
  s.lineTo(-1.35, 6.2);
  s.bezierCurveTo(-1.6, 5, -4.6, 4.6, -4.9, 2.4);
  s.lineTo(-4.9, -0.2);
  s.lineTo(4.9, -0.2);
  s.lineTo(4.9, 2.4);
  s.bezierCurveTo(4.6, 4.6, 1.6, 5, 1.35, 6.2);
  s.lineTo(1.35, 24);
  const g = new T.ShapeGeometry(s, 18);
  const p = g.getAttribute('position') as T.BufferAttribute;
  const u = g.getAttribute('uv') as T.BufferAttribute;
  const n = g.getAttribute('normal') as T.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const [x, z] = [p.getX(i), p.getY(i)];
    u.setXY(i, x / 3.6, z / 3.6);
    p.setXYZ(i, x, chao(z) + 0.035, z);
    n.setXYZ(i, 0, 1, 0);
  }
  const ix = g.index!;
  for (let i = 0; i < ix.count; i += 3) {
    const a = ix.getX(i);
    ix.setX(i, ix.getX(i + 2));
    ix.setX(i + 2, a);
  }
  const m = fosco(COR.branco, { map: textura('lajota'), roughness: 0.86 });
  // Com chuva a pedra escurece e as poças devolvem o céu de verdade da cena, sem um segundo desenho.
  ajustarShader(m, 'piso', { ...ceu.uniforms, uTempo: tempo }, [
    ['#include <common>', '#include <common>\nvarying vec3 vMundo;'],
    ['#include <begin_vertex>', '#include <begin_vertex>\nvMundo = (modelMatrix * vec4(position, 1.)).xyz;'],
    ['#include <common>', `#include <common>\nvarying vec3 vMundo;\nuniform float uTempo;\n${CEU_GLSL}`, 'f'],
    [
      '#include <opaque_fragment>',
      `if (uNublado > .01) {
        vec3 olhar = normalize(vMundo - cameraPosition);
        vec2 q = vMundo.xz;
        vec2 onda = vec2(ruido(q * 9. + uTempo * 2.3), ruido(q * 9. - uTempo * 1.9 + 7.)) - .5;
        vec3 n = normalize(vec3(onda.x * .09, 1., onda.y * .09));
        float poca = smoothstep(.42, .62, nuvem(q * .85));
        float rasante = .05 + .95 * pow(1. - max(dot(-olhar, n), 0.), 4.);
        outgoingLight = mix(outgoingLight, corDoCeu(reflect(olhar, n)) * .85, uNublado * min(.8, (.22 + .78 * poca) * rasante * 1.7 + poca * .1));
      }
      #include <opaque_fragment>`,
      'f',
    ],
  ]);
  malha(g, m, cena).castShadow = false;
  return m;
}

function serra(cena: T.Scene, n: number, f: (u: number) => number, z: number, x0: number, x1: number, h: number, cor: string) {
  const s = new T.Shape();
  s.moveTo(x0, -24);
  for (let i = 0; i <= n; i++) s.lineTo(x0 + (x1 - x0) * (i / n), -20 + f(i / n) * h);
  s.lineTo(x1, -24);
  const m = new T.MeshBasicMaterial({ color: cor, fog: false, side: T.DoubleSide });
  malha(new T.ShapeGeometry(s), m, cena, false).position.z = z;
  return { m, base: new T.Color(cor) };
}

export function criarTerreno(cx: Contexto, ceu: Ceu) {
  const { cena } = cx;
  gramado(cx);
  fios(cx);
  const mPiso = piso(cx, ceu);

  const mMar = new T.MeshStandardMaterial({ roughness: 0.42, metalness: 0.05 });
  const mar = malha(new T.PlaneGeometry(2600, 1500), mMar, cena, false);
  mar.position.set(0, -19, 820);
  mar.rotation.x = -Math.PI / 2;

  const bossa = (u: number, c: number, l: number) => Math.exp(-(((u - c) / l) ** 2));
  const serras = [
    serra(cena, 70, (u) => 0.18 + 0.1 * Math.sin(u * 17) + 0.07 * Math.sin(u * 31 + 1) + 0.04 * Math.sin(u * 67), 900, -900, 900, 120, COR.serraLonge),
    serra(cena, 80, (u) => bossa(u, 0.62, 0.16) + bossa(u, 0.4, 0.12) * 0.42 + 0.03 * Math.sin(u * 60) + 0.02 * Math.sin(u * 133), 780, -120, 760, 190, COR.serra),
  ];

  const { rnd } = sorteio(5);
  const mBrilho = new T.MeshBasicMaterial({
    transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false,
    map: desenho(128, 512, (x, w, h) => {
      for (let y = 0; y < h; y += 2) {
        const l = w * 0.5 * (0.16 + 0.8 * Math.pow(y / h, 0.8));
        for (let k = 0; k < 5; k++) {
          x.fillStyle = reflexoDoSol(0.16 + rnd() * 0.4 * (1 - (y / h) * 0.55));
          x.fillRect(w / 2 + (rnd() - 0.5) * l * 1.5 - l * 0.14, y, l * 0.28 * rnd() + 2, 1.6);
        }
      }
    }),
  });
  const brilho = malha(new T.PlaneGeometry(260, 640), mBrilho, cena, false);
  brilho.position.set(0, -18.6, 440);
  brilho.rotation.x = -Math.PI / 2;

  return { mPiso, mMar, serras, brilho, mBrilho };
}
export type Terreno = ReturnType<typeof criarTerreno>;
