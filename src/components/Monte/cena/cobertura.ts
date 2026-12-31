import * as T from 'three';
import { COR } from './paleta';
import { ajustarShader, fosco, instancias, juntar, malha, peca, type Contexto, type Lugar, type Terno } from './oficina';
import { chao } from './terreno';

/** Cobertura transparente: meia largura, começo e fim, altura do beiral e da cumeeira. */
export const TENDA = { l: 7.4, z0: 0.9, z1: 22.5, beiral: 4.1, cume: 8.2 };
const { l: L, z0, z1, beiral, cume } = TENDA;
export const alturaDaTenda = (x: number) => cume - ((cume - beiral) * Math.abs(x)) / L;

export function criarCobertura({ cena, celular, tempo, brisa }: Contexto) {
  const barras: T.BufferGeometry[] = [];
  const barra = (a: T.Vector3, b: T.Vector3, e = 0.035) => {
    const d = a.distanceTo(b);
    const g = new T.CylinderGeometry(e, e, d, 6, 1, true);
    g.translate(0, d / 2, 0);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize()));
    barras.push(peca(g, a.toArray() as Terno));
  };
  const trelica = (a: T.Vector3, b: T.Vector3, n: number, w: number) => {
    const o = b.clone().sub(a).cross(new T.Vector3(0, 0, 1)).normalize().multiplyScalar(w);
    const [a2, b2] = [a.clone().add(o), b.clone().add(o)];
    barra(a, b);
    barra(a2, b2);
    for (let i = 0; i < n; i++) {
      barra(a.clone().lerp(b, i / n), a2.clone().lerp(b2, (i + 1) / n), 0.016);
      barra(a2.clone().lerp(b2, i / n), a.clone().lerp(b, (i + 1) / n), 0.016);
    }
  };
  const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
  for (let i = 0; i < 4; i++) {
    const z = z0 + ((z1 - z0) * i) / 3;
    for (const s of [-1, 1]) {
      trelica(V(s * L, chao(z) - 0.1, z), V(s * L, beiral, z), 9, 0.24 * s);
      trelica(V(s * L, beiral, z), V(0, cume, z), 14, 0.24 * s);
    }
  }
  for (const x of [-L, L, 0, -L / 2, L / 2]) barra(V(x, alturaDaTenda(x), z0), V(x, alturaDaTenda(x), z1), 0.045);
  malha(juntar(barras), fosco(COR.ferro, { roughness: 0.5, metalness: 0.3 }), cena);

  // Um telhado só: duas águas de vidro.
  const y = 0.04;
  const agua = new T.BufferGeometry();
  agua.setAttribute('position', new T.Float32BufferAttribute([-L, beiral + y, z0, -L, beiral + y, z1, 0, cume + y, z0, 0, cume + y, z1, L, beiral + y, z0, L, beiral + y, z1], 3));
  agua.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5]);
  const vidro = agua.toNonIndexed();
  vidro.computeVertexNormals();
  malha(vidro, new T.MeshStandardMaterial({ color: COR.vidro, transparent: true, opacity: 0.13, roughness: 0.12, side: T.DoubleSide, depthWrite: false }), cena, false);

  const mTecido = new T.MeshStandardMaterial({
    color: COR.tecido, side: T.DoubleSide, roughness: 1, transparent: true, opacity: 0.93, emissive: COR.branco, emissiveIntensity: 0.22,
  });
  ajustarShader(mTecido, 'tecido', { uTempo: tempo, uBrisa: brisa }, [
    ['#include <common>', '#include <common>\nuniform float uTempo, uBrisa;'],
    [
      '#include <begin_vertex>',
      `#include <begin_vertex>
      float folga = abs(sin(abs(position.x) / ${L.toFixed(2)} * PI)) * uBrisa;
      transformed.y += folga * (.075 * sin(uTempo * 1.25 + position.x * 1.1 + position.z * .8) + .03 * sin(uTempo * 2.7 - position.x * 2.3));
      transformed.z += folga * .09 * sin(uTempo * .9 + position.x * .7 + position.z);`,
    ],
  ]);
  const faixas: T.BufferGeometry[] = [];
  for (let i = 0; i < 6; i++) {
    const g = new T.PlaneGeometry(L * 2 - 1, 1.5, 40, 6);
    const p = g.getAttribute('position') as T.BufferAttribute;
    for (let k = 0; k < p.count; k++) {
      const [x, v] = [p.getX(k), p.getY(k)];
      const folga = Math.abs(Math.sin((Math.abs(x) / L) * Math.PI));
      p.setXYZ(k, x, alturaDaTenda(x) - 0.35 - folga * 0.85 - Math.cos(v * 5) * 0.07 * folga, z0 + 1.9 + i * 3.65 + v * (0.35 + 0.65 * folga));
    }
    g.computeVertexNormals();
    faixas.push(g);
  }
  const tecidos = malha(juntar(faixas), mTecido, cena);

  const pontos: Lugar[] = [];
  for (let i = 0; i < 7; i++)
    for (let k = 0; k <= 22; k++) {
      const u = k / 11 - 1;
      pontos.push({ p: [u * L * 0.98, cume - 0.55 - (cume - beiral) * Math.abs(u) - Math.sin(Math.abs(u) * Math.PI) * 0.35, z0 + 1 + i * 3.4], s: 0.045 });
    }
  const mLampada = new T.MeshStandardMaterial({ color: COR.lampada, emissive: COR.brilho, emissiveIntensity: 0 });
  const lampadas = instancias(new T.SphereGeometry(1, 8, 6), mLampada, pontos, cena, { sombra: false });
  // Cada luz pesa em todos os pixels. No celular uma só, de alcance maior, faz o papel das três.
  const luzes = (celular ? [[0, 5.3, 12]] : [[0, 5.4, 6], [0, 5.2, 13], [0, 5, 19]]).map((p) => {
    const l = new T.PointLight(COR.luzTenda, 0, celular ? 26 : 16, celular ? 1.15 : 1.5);
    l.position.set(...(p as Terno));
    cena.add(l);
    return l;
  });
  return { tecidos, lampadas, mLampada, luzes };
}
export type Cobertura = ReturnType<typeof criarCobertura>;
