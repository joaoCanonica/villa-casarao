import { MathUtils, Vector3 } from 'three';

export type Vista = 'convidados' | 'altar' | 'alto' | 'nomes';
type P = [number, number, number];

/** De onde se olha e para onde. */
export const VISTAS: Record<Vista, { de: P; para: P }> = {
  convidados: { de: [0.3, 2, 22.6], para: [0, 2.75, 2] },
  altar: { de: [0, 1.95, -2.5], para: [0, 1.5, 22] },
  alto: { de: [10.5, 12.4, -7.5], para: [-1.6, -1.4, 17] },
  nomes: { de: [1.75, 1.7, 27.6], para: [2.9, 1.45, 23.6] },
};
/** Do alto para o altar, e na volta, passa por cima do corredor em vez de atravessar a capela. */
const DESVIO: P = [0, 2.9, 8];

export function criarCamera(inicial: Vista = 'altar') {
  let vista = inicial;
  let desvio: Vector3 | null = null;
  const pos = new Vector3(...VISTAS[vista].de);
  const alvo = new Vector3(...VISTAS[vista].para);
  const vPos = new Vector3();
  const vAlvo = new Vector3();
  const giro = { x: 0, y: 0, dx: 0, dy: 0 };
  const olhar = new Vector3();
  const destino = new Vector3();
  const CIMA = new Vector3(0, 1, 0);

  /** Mola sem repique: sai e chega devagar. */
  const mola = (v: Vector3, vel: Vector3, fim: Vector3, tempo: number, dt: number) => {
    const o = 2 / tempo;
    const e = Math.exp(-o * dt);
    for (const k of ['x', 'y', 'z'] as const) {
      const d = v[k] - fim[k];
      const t = (vel[k] + o * d) * dt;
      vel[k] = (vel[k] - o * t) * e;
      v[k] = fim[k] + (d + t) * e;
    }
  };

  return {
    pos,
    /** Ponto para onde a câmera olha neste quadro, já com o giro da pessoa. */
    olhar,
    get vista() {
      return vista;
    },
    ir(nova: Vista) {
      const par = new Set([vista, nova]);
      desvio = par.has('alto') && par.has('altar') ? new Vector3(...DESVIO) : null;
      vista = nova;
      giro.dx = giro.dy = 0;
    },
    girar(x: number, y: number) {
      giro.dx = MathUtils.clamp(x, -0.75, 0.75);
      giro.dy = MathUtils.clamp(y, -0.22, 0.3);
    },
    get giro() {
      return [giro.dx, giro.dy] as const;
    },
    /** Devolve true enquanto ainda anda. */
    passo(dt: number, imediato: boolean): boolean {
      if (desvio && (imediato || pos.distanceTo(desvio) < 1.6)) desvio = null;
      const fim = VISTAS[vista];
      if (imediato) {
        pos.set(...fim.de);
        alvo.set(...fim.para);
        vPos.setScalar(0);
        vAlvo.setScalar(0);
        giro.x = giro.dx;
        giro.y = giro.dy;
      } else {
        mola(pos, vPos, desvio ?? destino.set(...fim.de), 0.85, dt);
        mola(alvo, vAlvo, destino.set(...fim.para), 0.85, dt);
        const f = 1 - Math.exp(-dt * 7);
        giro.x += (giro.dx - giro.x) * f;
        giro.y += (giro.dy - giro.y) * f;
      }
      olhar.copy(alvo).sub(pos).applyAxisAngle(CIMA, giro.x);
      olhar.y += giro.y * olhar.length();
      olhar.add(pos);
      const falta = pos.distanceTo(destino.set(...fim.de)) + alvo.distanceTo(destino.set(...fim.para));
      return falta + vPos.length() + Math.abs(giro.dx - giro.x) + Math.abs(giro.dy - giro.y) > 0.004;
    },
  };
}
