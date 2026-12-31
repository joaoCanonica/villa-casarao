import { cor } from '../../lib/tokens';

type Grao = { x: number; y: number; vx: number; vy: number; raio: number; fase: number; ritmo: number };

const TOTAL = 46;

/** Poeira suspensa no feixe da fresta. O feixe alarga conforme a porta abre. */
export function criarPoeira(tela: HTMLCanvasElement): (dt: number, tempo: number, abertura: number, vento: number) => void {
  const ctx = tela.getContext('2d');
  if (!ctx) return () => {};
  const { width: L, height: A } = tela;

  // Um grão só, desenhado uma vez: por quadro são apenas cópias.
  const grao = document.createElement('canvas');
  grao.width = grao.height = 32;
  const g = grao.getContext('2d')!;
  const luz = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  luz.addColorStop(0, cor('fresta'));
  luz.addColorStop(0.25, `${cor('fresta')}99`);
  luz.addColorStop(1, `${cor('fresta')}00`);
  g.fillStyle = luz;
  g.fillRect(0, 0, 32, 32);

  const sortear = (y = Math.random() * A): Grao => ({
    x: L / 2 + (Math.random() + Math.random() - 1) * L * 0.46,
    y,
    vx: (Math.random() - 0.5) * 9,
    vy: 3 + Math.random() * 9,
    raio: 1.6 + Math.random() ** 3 * 5,
    fase: Math.random() * 6.28,
    ritmo: 0.5 + Math.random() * 1.3,
  });
  const graos = Array.from({ length: TOTAL }, () => sortear());

  return (dt, tempo, abertura, vento) => {
    ctx.clearRect(0, 0, L, A);
    const visivel = 1 - Math.max(0, (abertura - 0.45) / 0.45);
    if (visivel <= 0) return;
    ctx.globalCompositeOperation = 'lighter';
    for (const [i, p] of graos.entries()) {
      const lado = Math.sign(p.x - L / 2) || 1;
      p.x += (p.vx + Math.sin(tempo * p.ritmo + p.fase) * 5 + lado * vento * 150) * dt;
      p.y += (p.vy - vento * 60) * dt;
      if (p.y > A + 10 || p.x < -10 || p.x > L + 10) graos[i] = sortear(-8);
      const feixe = 26 + (p.y / A) * 95 + abertura * 320;
      const dentro = Math.max(0, 1 - Math.abs(p.x - L / 2) / feixe);
      ctx.globalAlpha = dentro * visivel * (0.45 + 0.45 * Math.sin(tempo * p.ritmo * 1.7 + p.fase));
      ctx.drawImage(grao, p.x - p.raio * 2, p.y - p.raio * 2, p.raio * 4, p.raio * 4);
    }
    ctx.globalAlpha = 1;
  };
}
