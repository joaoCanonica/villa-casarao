import * as T from 'three';
import type { Estado } from '../estado';
import { COR, LUZ } from './paleta';
import { sorteio, type Contexto } from './oficina';
import { alturaDaTenda, TENDA, type Cobertura } from './cobertura';
import { chao, type Terreno } from './terreno';

/** Cor do céu numa direção. O piso molhado usa a mesma função para refletir. */
export const CEU_GLSL = `
uniform vec3 uAlto, uBaixo, uSol, uHalo;
uniform float uBrilho, uNublado;
float acaso(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(acaso(i), acaso(i + vec2(1, 0)), f.x), mix(acaso(i + vec2(0, 1)), acaso(i + 1.), f.x), f.y);
}
float nuvem(vec2 p) {
  float r = 0., m = .5;
  for (int i = 0; i < 5; i++) { r += m * ruido(p); p *= 2.1; m *= .5; }
  return r;
}
vec3 corDoCeu(vec3 v) {
  float y = max(v.y, 0.);
  vec3 c = mix(uBaixo, uAlto, pow(y, .55));
  float d = max(dot(v, normalize(uSol)), 0.);
  c += uHalo * (pow(d, 900.) * 1.1 + pow(d, 14.) * .55 * uBrilho);
  float f = smoothstep(.52 - uNublado * .4, .88 - uNublado * .3, nuvem(v.xz / (y + .12) * 1.15 + 3.));
  vec3 n = mix(vec3(1.), uBaixo * 1.05 + uHalo * .35 * uBrilho, .35 + .45 * uBrilho);
  n = mix(n, vec3(.52, .56, .6), uNublado);
  return mix(c, n, f * .8 * smoothstep(.015, .14, y));
}`;

export function criarCeu(cena: T.Scene) {
  const uniforms = {
    uAlto: { value: new T.Color() }, uBaixo: { value: new T.Color() }, uHalo: { value: new T.Color() },
    uSol: { value: new T.Vector3(0, 1, 0) }, uBrilho: { value: 0 }, uNublado: { value: 0 },
  };
  const m = new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false, uniforms,
    vertexShader: 'varying vec3 v; void main() { v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 v;${CEU_GLSL}\nvoid main() { gl_FragColor = vec4(corDoCeu(normalize(v)), 1.);\n#include <colorspace_fragment>\n}`,
  });
  const ceu = new T.Mesh(new T.SphereGeometry(1400, 32, 20), m);
  ceu.position.y = -19;
  // Por último: só pinta o que ficou à mostra. As nuvens são a conta mais cara da cena.
  ceu.renderOrder = 1;
  cena.add(ceu);
  return { uniforms };
}
export type Ceu = ReturnType<typeof criarCeu>;

/** Riscos de chuva: caem até o chão ou até a cobertura, sem trabalho no processador. */
function criarChuva({ cena, celular, tempo }: Contexto) {
  const { entre } = sorteio(61);
  const n = celular ? 900 : 1800;
  const pos = new Float32Array(n * 6);
  const gota = new Float32Array(n * 6);
  for (let i = 0; i < n; i++) {
    const [x, z] = [entre(-16, 16), entre(-4, 34)];
    const coberta = Math.abs(x) < TENDA.l && z > TENDA.z0 && z < TENDA.z1;
    const dados = [entre(0, 14), entre(0.7, 1.2), coberta ? alturaDaTenda(x) : chao(z)];
    pos.set([x, 0, z, x, 1, z], i * 6);
    gota.set([...dados, ...dados], i * 6);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(pos, 3));
  g.setAttribute('gota', new T.BufferAttribute(gota, 3));
  const m = new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uTempo: tempo, uCor: { value: new T.Color(COR.chuva) }, uForca: { value: 0 } },
    vertexShader: `attribute vec3 gota; uniform float uTempo;
      void main() {
        float y = gota.z + mod(gota.x - uTempo * 13. * gota.y, 14. - gota.z) + position.y * .34;
        gl_Position = projectionMatrix * viewMatrix * vec4(position.x + y * .05, y, position.z, 1.);
      }`,
    fragmentShader: 'uniform vec3 uCor; uniform float uForca; void main() { gl_FragColor = vec4(uCor, uForca);\n#include <colorspace_fragment>\n}',
  });
  const linhas = new T.LineSegments(g, m);
  linhas.frustumCulled = false;
  linhas.visible = false;
  cena.add(linhas);
  return { linhas, forca: m.uniforms.uForca! };
}

type Preset = (typeof LUZ)['manha'];
type Numero = { [K in keyof Preset]: Preset[K] extends number ? K : never }[keyof Preset];
type Tom = Exclude<keyof Preset, Numero>;
const CHAVES = Object.keys(LUZ.manha) as (keyof Preset)[];
const NUMEROS = CHAVES.filter((k): k is Numero => typeof LUZ.manha[k] === 'number');
const TONS = CHAVES.filter((k): k is Tom => typeof LUZ.manha[k] === 'string');

export function criarLuz(
  cx: Contexto, render: T.WebGLRenderer, ceu: Ceu,
  { terreno, cobertura, lampadaCapela }: { terreno: Terreno; cobertura: Cobertura; lampadaCapela: T.PointLight },
) {
  const { cena } = cx;
  const neblina = (cena.fog = new T.Fog(LUZ.tarde.neblina, 60, 900));
  const ambiente = new T.HemisphereLight(COR.branco, COR.rebote, 1);
  const sol = new T.DirectionalLight(COR.branco, 3);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -15, right: 15, top: 17, bottom: -17, near: 1, far: 90 });
  sol.shadow.bias = -0.0006;
  sol.shadow.normalBias = 0.04;
  sol.target.position.set(0, 0, 10);
  cena.add(ambiente, sol, sol.target);
  const chuva = criarChuva(cx);

  const n = Object.fromEntries(NUMEROS.map((k) => [k, LUZ.tarde[k]])) as Record<Numero, number>;
  const c = Object.fromEntries(TONS.map((k) => [k, new T.Color(LUZ.tarde[k])])) as Record<Tom, T.Color>;
  const alvo = new T.Color();
  const direcao = new T.Vector3();
  let nublado = 0;

  return {
    /** Anda a luz na direção do horário escolhido. Devolve true enquanto ainda muda. */
    passo(dt: number, e: Estado, imediato: boolean): boolean {
      const destino = e.chuva ? LUZ.chuva : LUZ[e.hora];
      const f = imediato ? 1 : 1 - Math.exp(-dt * 3.2);
      let falta = 0;
      for (const k of TONS) {
        alvo.set(destino[k]);
        falta += Math.abs(c[k].r - alvo.r) + Math.abs(c[k].b - alvo.b);
        c[k].lerp(alvo, f);
      }
      for (const k of NUMEROS) {
        falta += Math.abs(destino[k] - n[k]) * 0.02;
        n[k] += (destino[k] - n[k]) * f;
      }
      falta += Math.abs(+e.chuva - nublado);
      nublado += (+e.chuva - nublado) * f;
      if (falta < 0.004) nublado = +e.chuva;

      const az = T.MathUtils.degToRad(n.azimute);
      const el = T.MathUtils.degToRad(n.elevacao);
      direcao.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
      const u = ceu.uniforms;
      u.uAlto.value.copy(c.alto);
      u.uBaixo.value.copy(c.baixo);
      u.uHalo.value.copy(c.halo);
      u.uBrilho.value = n.brilho;
      u.uNublado.value = nublado;
      u.uSol.value.copy(direcao);
      sol.position.copy(direcao).multiplyScalar(45).add(sol.target.position);
      sol.color.copy(c.sol);
      sol.intensity = n.solForca;
      ambiente.color.copy(c.ceu);
      ambiente.intensity = n.ceuForca;
      neblina.color.copy(c.neblina);
      render.toneMappingExposure = n.exposicao;

      const { mMar, mPiso, mBrilho, brilho, serras } = terreno;
      mMar.color.copy(c.mar);
      serras.forEach(({ m, base }, i) => m.color.copy(base).multiply(c.serra).lerp(c.neblina, i ? 0.22 : 0.42));
      mBrilho.opacity = Math.max(0, n.brilho) * 0.75 * (1 - nublado);
      brilho.position.x = Math.tan(az) * 440;
      brilho.rotation.z = Math.PI - az;
      brilho.visible = mBrilho.opacity > 0.01 && Math.abs(n.azimute) < 80;
      mPiso.color.setScalar(1 - 0.42 * nublado);

      const acesa = e.luzes ? n.lampadas : 0;
      cobertura.mLampada.emissiveIntensity = acesa * 3.4;
      for (const l of cobertura.luzes) l.intensity = acesa * 26;
      lampadaCapela.intensity = 6 + n.lampadas * 16;
      chuva.linhas.visible = nublado > 0.4;
      chuva.forca.value = 0.42 * nublado;
      return falta > 0.004;
    },
  };
}
