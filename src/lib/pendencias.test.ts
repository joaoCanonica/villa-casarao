import assert from 'node:assert/strict';
import { test } from 'node:test';
import { publico } from './campo.ts';
import { pendenciasDeCampos, pendenciasDeMidia, type Midia } from './pendencias.ts';

const ok: Midia = {
  arquivo: 'a.webp', origem: 'o.jpg', autor: 'Ana', autorizacao: 'e-mail de 02/01/2027',
  pessoaIdentificavel: false, autorizacaoImagem: null, alt: '',
};

test('só confirmado chega à página', () => {
  assert.equal(publico({ v: 1, s: 'aviso', fonte: '' }), null);
  assert.equal(publico({ v: 1, s: 'confirmado', fonte: '' }), 1);
});

test('confirmado sem valor bloqueia', () => {
  assert.equal(pendenciasDeCampos({ x: { v: null, s: 'confirmado', fonte: '' } })[0]?.nivel, 'bloqueante');
  assert.deepEqual(pendenciasDeCampos({ x: { v: false, s: 'confirmado', fonte: '' } }), []);
});

test('mídia completa passa; sem autor, autorização ou registro, bloqueia', () => {
  assert.deepEqual(pendenciasDeMidia([ok], ['a.webp']), []);
  assert.match(pendenciasDeMidia([{ ...ok, autor: ' ', autorizacao: null }], ['a.webp'])[0]!.detalhe, /autor, autorização/);
  assert.equal(pendenciasDeMidia([ok], ['a.webp', 'b.webp'])[0]!.item, 'b.webp');
});

test('pessoa identificável exige autorização de imagem', () => {
  const p = pendenciasDeMidia([{ ...ok, pessoaIdentificavel: true }], ['a.webp']);
  assert.match(p[0]!.detalhe, /autorização de imagem/);
});
