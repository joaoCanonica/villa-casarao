import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dataPorExtenso, escreverEstado, lerEstado, semNomes } from './estado.ts';

const L = { min: 30, max: 150, hoje: '2027-01-10' };
const ler = (q: string) => lerEstado(new URLSearchParams(q), L);

test('sem nada na URL: o padrão do protótipo', () => {
  assert.deepEqual(ler(''), {
    a: '', b: '', dia: '', hora: 'tarde', flor: 'coral', caminho: 'arranjos',
    arco: false, tecido: true, luzes: true, chuva: false, gente: 100,
  });
});

test('ida e volta pela URL, com acento, & e nenhum detalhe', () => {
  const e = { ...ler(''), a: 'Zé & Cia', b: 'Conceição', dia: '2027-10-09', flor: 'azulejo' as const, tecido: false, luzes: false, gente: 45 };
  assert.deepEqual(ler(escreverEstado(e).toString()), e);
});

test('URL mexida não quebra nada', () => {
  const e = ler('h=noite&f=dourado&c=&x=foguete&g=9999&d=2027-02-31&a=%0A%0AAna%0ABia%E2%80%AE&b=' + 'x'.repeat(99));
  assert.equal(e.hora, 'tarde');
  assert.equal(e.flor, 'coral');
  assert.equal(e.caminho, 'arranjos');
  assert.equal(e.gente, 150);
  assert.equal(e.dia, '');
  assert.equal(e.a, 'Ana Bia');
  assert.equal(e.b.length, 20);
  assert.equal(e.tecido, false);
  assert.equal(ler('g=abc').gente, 100);
  assert.equal(ler('g=1').gente, 30);
  assert.equal(ler('d=2027-01-09').dia, '', 'data passada');
});

test('data por extenso e endereço sem nomes', () => {
  assert.equal(dataPorExtenso('2027-09-18'), 'sábado, 18 de setembro de 2027');
  assert.equal(semNomes('https://x.test/?a=Ana&b=Rui&h=tarde#monte'), 'https://x.test/?h=tarde#monte');
});
