import assert from 'node:assert/strict';
import { test } from 'node:test';
import { criarCamera, VISTAS, type Vista } from './camera.ts';

type P = { x: number; y: number; z: number };
const FOLGA = 0.12; // mais que o plano próximo da câmera
const dentro = (v: number, a: number, b: number) => v > a - FOLGA && v < b + FOLGA;

/** O que é sólido na cena: paredes e telhado da capela, mesa do altar, arco de flores e placa. */
function bate({ x, y, z }: P): string | null {
  const l = Math.abs(x);
  const empena = l < 1.25 ? 7.2 : 5 - ((l - 1.25) / 1.85) * 1.3;
  const vao = l < 1.32 - FOLGA && y < 2.3 + 0.75 * Math.sqrt(1 - (l / 1.32) ** 2) - FOLGA;
  if (dentro(z, -0.55, 0) && l < 3.1 + FOLGA && y < empena + FOLGA && !vao) return 'fachada';
  if (dentro(z, -6.5, -0.5) && dentro(l, 2.7, 3.1) && y < 3.75) return 'parede lateral';
  if (dentro(z, -6.7, -6.3) && l < 3.1 && y < 4.6) return 'parede do fundo';
  if (dentro(z, -6.85, -0.55) && l < 3.2 && dentro(y, 4.27 - (l - 1.68) * 0.7 - 0.1, 4.27 - (l - 1.68) * 0.7 + 0.1)) return 'telhado';
  if (dentro(z, 1.89, 2.51) && l < 0.8 + FOLGA && y < 1.46) return 'mesa do altar';
  if (dentro(z, 3.1, 3.7) && y < 1.9 && dentro(l, 1.6, 2.2)) return 'arco';
  if (dentro(z, 23.5, 24.1) && dentro(x, 2.6, 4) && y < 2.4) return 'placa';
  return null;
}

test('trocar de vista nunca atravessa parede, em 60 e em 20 quadros por segundo', () => {
  const vistas = Object.keys(VISTAS) as Vista[];
  for (const dt of [1 / 60, 1 / 20])
    for (const de of vistas)
      for (const para of vistas) {
        if (de === para) continue;
        const c = criarCamera(de);
        c.ir(para);
        let anda = true;
        for (let i = 0; i < 20 / dt && anda; i++) {
          anda = c.passo(dt, false);
          const b = bate(c.pos);
          assert.equal(b, null, `${de} para ${para}: ${b} em ${c.pos.toArray().map((n) => n.toFixed(2))}`);
        }
        assert.equal(anda, false, `${de} para ${para} não chegou`);
      }
});

test('giro tem limite e volta ao centro na troca de vista', () => {
  const c = criarCamera('convidados');
  c.girar(9, -9);
  assert.deepEqual(c.giro, [0.75, -0.22]);
  c.ir('altar');
  assert.deepEqual(c.giro, [0, 0]);
});
