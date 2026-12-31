import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** Peças de montagem usadas por todos os módulos da cena. */
export type Terno = [number, number, number];
export type Texturas = { pedra: string; lajota: string; grama: string; porta: string };
export type Contexto = {
  cena: T.Scene;
  celular: boolean;
  textura: (nome: keyof Texturas, rx?: number, ry?: number) => T.Texture;
  /** Relógio e força do vento (0 a 1), lidos pelos shaders. */
  tempo: T.IUniform<number>;
  brisa: T.IUniform<number>;
};

/** Sorteio com semente: a cena sai igual para todo mundo. */
export const sorteio = (semente: number) => {
  let s = semente;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return { rnd, entre: (a: number, b: number) => a + (b - a) * rnd() };
};

export const fosco = (color: string, o: T.MeshStandardMaterialParameters = {}) =>
  new T.MeshStandardMaterial({ color, roughness: 0.85, ...o });

export const desenho = (w: number, h: number, f: (x: CanvasRenderingContext2D, w: number, h: number) => void) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d')!, w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

export type Lugar = {
  p: Terno;
  s?: number | Terno;
  r?: Terno;
  ordem?: T.EulerOrder;
  /** Direção para onde a peça olha. Usada pelas flores. */
  n?: Terno;
  c?: string;
};
const O = new T.Object3D();
const K = new T.Color();
export const instancias = (
  g: T.BufferGeometry, m: T.Material, lugares: Lugar[], pai: T.Object3D, { sombra = true, recebe = true } = {},
) => {
  const malha = new T.InstancedMesh(g, m, lugares.length);
  lugares.forEach((l, i) => {
    const s = l.s ?? 1;
    O.position.set(...l.p);
    if (l.n) {
      O.lookAt(l.p[0] + l.n[0], l.p[1] + l.n[1], l.p[2] + l.n[2]);
      O.rotateZ(i * 2.4);
    } else {
      O.rotation.order = l.ordem ?? 'XYZ';
      O.rotation.set(...(l.r ?? [0, 0, 0]));
    }
    if (typeof s === 'number') O.scale.setScalar(s);
    else O.scale.set(...s);
    O.updateMatrix();
    malha.setMatrixAt(i, O.matrix);
    if (l.c) malha.setColorAt(i, K.set(l.c));
  });
  malha.castShadow = sombra;
  malha.receiveShadow = recebe;
  malha.frustumCulled = false;
  pai.add(malha);
  return malha;
};

export const malha = (g: T.BufferGeometry, m: T.Material, pai: T.Object3D, sombra = true) => {
  const a = new T.Mesh(g, m);
  a.castShadow = a.receiveShadow = sombra;
  pai.add(a);
  return a;
};

/** Peça já no lugar e com cor no vértice, para juntar tudo do mesmo material em um só desenho. */
export const peca = (
  g: T.BufferGeometry, p: Terno = [0, 0, 0], { r = [0, 0, 0] as Terno, cor = '', uv = [1, 1] as [number, number] } = {},
) => {
  const n = g.index ? g.toNonIndexed() : g;
  O.position.set(...p);
  O.rotation.order = 'XYZ';
  O.rotation.set(...r);
  O.scale.setScalar(1);
  O.updateMatrix();
  n.applyMatrix4(O.matrix);
  const u = n.getAttribute('uv') as T.BufferAttribute;
  for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * uv[0], u.getY(i) * uv[1]);
  if (cor) {
    K.set(cor);
    const c = new Float32Array(u.count * 3);
    for (let i = 0; i < u.count; i++) K.toArray(c, i * 3);
    n.setAttribute('color', new T.BufferAttribute(c, 3));
  }
  return n;
};
export const juntar = (partes: T.BufferGeometry[]) => {
  const g = mergeGeometries(partes);
  if (!g) throw new Error('Peças com atributos diferentes');
  return g;
};
export const caixa = (w: number, h: number, d: number, p: Terno, cor = '', r: Terno = [0, 0, 0]) =>
  peca(new T.BoxGeometry(w, h, d), p, { cor, r });

/** Encaixa um trecho nosso no shader padrão do three. */
export const ajustarShader = (
  m: T.Material, chave: string, uniforms: Record<string, T.IUniform>, trocas: [alvo: string, por: string, fragmento?: 'f'][],
) => {
  m.customProgramCacheKey = () => chave;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    for (const [alvo, por, onde] of trocas) {
      const qual = onde === 'f' ? 'fragmentShader' : 'vertexShader';
      if (!s[qual].includes(alvo)) throw new Error(`Shader sem ${alvo}`);
      s[qual] = s[qual].replace(alvo, por);
    }
  };
};

/** Folhagem em cartão: um punhado de folhas ou flores pintado em um quadrado. */
export const cartao = (cores: string[], n: number, tam: number, semente: number, flor?: { miolo: string }, risco = '') => {
  const { rnd } = sorteio(semente);
  // Folha é fosca: a conta simples de luz dá o mesmo resultado, e são centenas de folhas umas sobre as outras.
  return new T.MeshLambertMaterial({
    alphaTest: 0.45, side: T.DoubleSide,
    map: desenho(256, 256, (x, w, h) => {
      for (let i = 0; i < n; i++) {
        const a = rnd() * 6.28;
        const d = Math.sqrt(rnd()) * w * 0.43;
        x.save();
        x.translate(w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d);
        x.rotate(rnd() * 6.28);
        x.fillStyle = cores[Math.floor(rnd() * cores.length)]!;
        if (flor) {
          for (let k = 0; k < 3; k++) {
            x.rotate(2.09);
            x.beginPath();
            x.ellipse(0, -tam * 0.5, tam * 0.42, tam * 0.62, 0, 0, 6.3);
            x.fill();
          }
          x.fillStyle = flor.miolo;
          x.beginPath();
          x.arc(0, 0, tam * 0.12, 0, 6.3);
          x.fill();
        } else {
          x.beginPath();
          x.ellipse(0, 0, tam * 0.36, tam, 0, 0, 6.3);
          x.fill();
          if (risco) {
            x.strokeStyle = risco;
            x.beginPath();
            x.moveTo(0, -tam);
            x.lineTo(0, tam);
            x.stroke();
          }
        }
        x.restore();
      }
    }),
  });
};
