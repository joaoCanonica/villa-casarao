import * as T from 'three';
import type { Estado } from '../estado';
import { COR, FLORES, FOLHA, ROSA } from './paleta';
import { ajustarShader, cartao, desenho, instancias, sorteio, type Contexto, type Lugar } from './oficina';
import { chao } from './terreno';

type Grupo = 'corredor' | 'altar' | 'arco' | 'chao' | 'queda';

function rosa() {
  return desenho(256, 256, (x, w) => {
    const c = w / 2;
    const petala = (a: number, y: number, rx: number, ry: number, tons: string[], g: CanvasGradient, risco: boolean) => {
      tons.forEach((t, i) => g.addColorStop([0, risco ? 0.55 : 0.75, 1][i]!, t));
      x.save();
      x.translate(c, c);
      x.rotate(a);
      x.fillStyle = g;
      x.beginPath();
      x.ellipse(0, y, rx, ry, 0, 0, 6.3);
      x.fill();
      if (risco) x.stroke();
      x.restore();
    };
    x.strokeStyle = ROSA.risco;
    x.lineWidth = 2;
    for (let k = 0; k < 5; k++) petala(k * 1.2566, -60, 62, 58, ROSA.fora, x.createRadialGradient(0, -60, 6, 0, -52, 66), false);
    for (let n = 5; n > 0; n--)
      for (let k = 0; k < 5; k++) {
        const q = n * 15;
        petala(k * 1.2566 + n * 0.7, -q * 0.62, q * 0.72 + 7, q * 0.62 + 7, ROSA.dentro, x.createLinearGradient(0, 0, 0, -q - 16), true);
      }
    x.fillStyle = ROSA.miolo;
    x.beginPath();
    x.arc(c, c, 9, 0, 6.3);
    x.fill();
  });
}

export function criarFlores({ cena, celular, tempo, brisa }: Contexto) {
  const { rnd, entre } = sorteio(41);
  const flor: Record<Grupo, Lugar[]> = { corredor: [], altar: [], arco: [], chao: [], queda: [] };
  const folha: Record<Grupo, Lugar[]> = { corredor: [], altar: [], arco: [], chao: [], queda: [] };
  const buque = (tag: Grupo, x: number, y: number, z: number, r: number, total: number) => {
    const n = celular ? Math.ceil(total / 2) : total;
    const k = celular ? 1.3 : 1;
    for (let i = 0; i < n; i++) {
      const a = rnd() * 6.28;
      const f = Math.acos(entre(-0.25, 1));
      const q = r * entre(0.82, 1.08);
      const [nx, ny, nz] = [Math.sin(f) * Math.cos(a), Math.cos(f), Math.sin(f) * Math.sin(a)];
      flor[tag].push({ p: [x + nx * q, y + ny * q * 0.86, z + nz * q], n: [nx, ny, nz], s: r * entre(0.2, 0.36) * k });
    }
    for (let i = 0; i < n * 0.6; i++) {
      const a = rnd() * 6.28;
      const f = Math.acos(entre(-0.5, 1));
      folha[tag].push({
        p: [x + Math.sin(f) * Math.cos(a) * r * 0.94, y + Math.cos(f) * r * 0.8, z + Math.sin(f) * Math.sin(a) * r * 0.94],
        r: [rnd() * 3, rnd() * 6, rnd() * 3], s: r * entre(0.6, 0.95),
      });
    }
  };
  for (let i = 0; i < 6; i++)
    for (const s of [-1, 1]) {
      const z = 6 + i * 2.9;
      buque('corredor', s * 1.62, chao(z) + 0.36, z, 0.42, 105);
    }
  buque('altar', -0.35, 1.12, 2.2, 0.3, 80);
  buque('altar', 0.4, 1.08, 2.2, 0.26, 64);
  buque('altar', 0, 1.16, 2.3, 0.28, 64);
  for (const s of [-1, 1]) {
    buque('altar', s * 2, 0.55, 1.7, 0.55, 130);
    buque('altar', s * 2.05, 1.2, 1.55, 0.36, 70);
    for (let i = 0; i < 7; i++) buque('arco', s * 1.9, 0.25 + i * 0.27, 3.4, 0.25, 20);
  }
  for (let i = 0; i <= 26; i++) {
    const a = (Math.PI * i) / 26;
    buque('arco', -Math.cos(a) * 1.9, 1.9 + Math.sin(a) * 1.75, 3.4, 0.27, 22);
  }

  const cheia = new T.PlaneGeometry(2, 2, 4, 4);
  const p = cheia.getAttribute('position') as T.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setZ(i, 0.42 - Math.hypot(p.getX(i), p.getY(i)) ** 2 * 0.42);
  cheia.computeVertexNormals();
  const mFlor = new T.MeshStandardMaterial({ map: rosa(), alphaTest: 0.5, side: T.DoubleSide, roughness: 0.85 });
  const mFolha = cartao(FOLHA.arranjo, 150, 16, 42, undefined, FOLHA.risco);
  const quadrado = new T.PlaneGeometry(1, 1);

  const grupos = {} as Record<Grupo, { raiz: T.Group; malha: T.InstancedMesh; tom: number[] }>;
  const registrar = (tag: Grupo, criar: (raiz: T.Group) => T.InstancedMesh) => {
    const raiz = new T.Group();
    cena.add(raiz);
    const m = criar(raiz);
    grupos[tag] = { raiz, malha: m, tom: Array.from({ length: m.count }, rnd) };
  };
  const brancas = (l: Lugar[]) => l.map((f) => ({ ...f, c: COR.branco }));
  for (const tag of ['corredor', 'altar', 'arco'] as const)
    registrar(tag, (raiz) => {
      instancias(quadrado, mFolha, folha[tag], raiz);
      return instancias(cheia, mFlor, brancas(flor[tag]), raiz);
    });

  const mPetala = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.9 });
  registrar('chao', (raiz) => {
    const l: Lugar[] = [];
    for (let i = 0; i < (celular ? 900 : 1700); i++) {
      const z = entre(3.8, 23.4);
      l.push({ p: [entre(-1.15, 1.15) * (rnd() < 0.6 ? 1 : 0.7), chao(z) + 0.05, z], r: [-1.57 + entre(-0.3, 0.3), 0, rnd() * 6], s: entre(0.024, 0.05) });
    }
    return instancias(new T.CircleGeometry(1, 6), mPetala, brancas(l), raiz, { sombra: false });
  });

  // Pétalas no ar: a queda inteira acontece no shader. Somem junto com a brisa.
  const mQueda = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.9 });
  ajustarShader(mQueda, 'queda', { uTempo: tempo, uBrisa: brisa }, [
    ['#include <common>', '#include <common>\nuniform float uTempo, uBrisa;\nattribute float fase;'],
    [
      '#include <begin_vertex>',
      `float cai = mod(uTempo * (.45 + fract(fase * 7.) * .3) + fase * 5., 5.);
      float g = uTempo * 2.2 + fase * 40.;
      vec3 transformed = position * uBrisa * smoothstep(0., .4, cai) * smoothstep(5., 4.7, cai);
      transformed.yz = mat2(cos(g), sin(g), -sin(g), cos(g)) * transformed.yz;
      transformed += vec3(sin(g * .6) * .22, 5. - cai, cos(g * .45) * .22);`,
    ],
  ]);
  registrar('queda', (raiz) => {
    const n = celular ? 90 : 180;
    const g = new T.CircleGeometry(0.042, 6);
    g.scale(1, 0.72, 1);
    g.setAttribute('fase', new T.InstancedBufferAttribute(Float32Array.from({ length: n }, rnd), 1));
    const l = Array.from({ length: n }, (): Lugar => {
      const z = entre(4, 22.5);
      return { p: [entre(-1.5, 1.5), chao(z) + 0.03, z], r: [0, rnd() * 6.28, 0] };
    });
    return instancias(g, mQueda, brancas(l), raiz, { sombra: false, recebe: false });
  });

  const K = new T.Color();
  let pintada = '';
  return {
    aplicar(e: Estado, parado: boolean) {
      if (pintada !== e.flor) {
        pintada = e.flor;
        const cores = FLORES[e.flor];
        for (const { malha, tom } of Object.values(grupos)) {
          tom.forEach((t, i) => malha.setColorAt(i, K.set(cores[Math.floor(t * cores.length)]!)));
          malha.instanceColor!.needsUpdate = true;
        }
      }
      grupos.corredor.raiz.visible = e.caminho !== 'petalas';
      grupos.chao.raiz.visible = e.caminho !== 'arranjos';
      grupos.queda.raiz.visible = e.caminho !== 'arranjos' && !parado;
      grupos.arco.raiz.visible = e.arco;
    },
  };
}
