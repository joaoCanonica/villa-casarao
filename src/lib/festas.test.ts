import assert from 'node:assert/strict';
import { test } from 'node:test';
import { faltaNaFesta } from './festas.ts';

const creditos = [
  { funcao: 'decoração', nome: 'Ana' },
  { funcao: 'flores', nome: 'Bia' },
  { funcao: 'filme', nome: 'Caio' },
];

test('festa só vai ao ar com os três créditos e o ok do casal', () => {
  assert.deepEqual(faltaNaFesta({ creditos, autorizacao: 'e-mail de 02/01/2027' }), []);
  assert.deepEqual(faltaNaFesta({ creditos, autorizacao: ' ' }), ['autorização do casal']);
  assert.deepEqual(faltaNaFesta({ creditos: creditos.slice(1), autorizacao: 'ok' }), ['quem fez a decoração']);
  assert.equal(faltaNaFesta({ creditos: [], autorizacao: null }).length, 4);
});
