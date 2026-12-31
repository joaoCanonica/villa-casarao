import assert from 'node:assert/strict';
import { test } from 'node:test';
import { aberturaPelaRolagem, calcularCena, ENTREABERTA, emPe } from './cena.ts';

const TELAS = [[320, 568], [390, 844], [768, 1024], [844, 390], [1440, 900], [1920, 1080], [2560, 1080]] as const;

test('a foto cobre a tela inteira em todo o percurso', () => {
  for (const [w, h] of TELAS) {
    for (let ab = 0; ab <= 1; ab += 0.1) {
      for (let p = 0; p <= 1; p += 0.05) {
        const { x, y, escala } = calcularCena(ab, p, w, h).camera;
        const onde = `${w}x${h} ab=${ab.toFixed(1)} p=${p.toFixed(2)}`;
        assert.ok(x <= 0 && y <= 0, onde);
        assert.ok(x + 1440 * escala >= w, onde);
        // Em pé, o texto fica embaixo da foto. No fim da travessia ela cobre tudo.
        if (!emPe(w, h) || (ab === 1 && p === 1)) assert.ok(y + 1440 * escala >= h, onde);
      }
    }
  }
});

test('em pé, o recorte de 1010 px (x 215 a 1225) cobre a largura e o arco aparece inteiro', () => {
  for (const [w, h] of [[320, 568], [390, 844], [360, 640], [768, 1024]] as const) {
    const { x, escala } = calcularCena(0, 0, w, h).camera;
    assert.ok(-x / escala >= 215 && -x / escala <= 264 && (w - x) / escala <= 1225, `${w}x${h}`);
  }
});

test('começa fechada, termina a 83 graus e fundida com a foto', () => {
  const fechada = calcularCena(0, 0, 1440, 900);
  assert.equal(fechada.angulo, 0);
  assert.equal(fechada.fotoAberta, 0);
  assert.equal(fechada.chamada, 1);
  assert.equal(calcularCena(ENTREABERTA, 0, 1440, 900).chamada, 1);
  const aberta = calcularCena(1, 0.46, 1440, 900);
  assert.equal(aberta.angulo, 83);
  assert.equal(aberta.fotoAberta, 1);
  assert.equal(aberta.folhas + aberta.sombraInterior + aberta.chamada, 0);
  assert.equal(aberta.dentro, 1);
});

test('a câmera não atravessa a porta fechada', () => {
  assert.equal(calcularCena(0.5, 1, 1440, 900).clarao, 0);
  assert.ok(calcularCena(0, 1, 1440, 900).camera.escala < 1.05);
});

test('a rolagem sozinha abre a porta antes da parada', () => {
  assert.equal(aberturaPelaRolagem(0), 0);
  assert.ok(aberturaPelaRolagem(0.02) >= ENTREABERTA);
  assert.equal(aberturaPelaRolagem(0.46), 1);
});
