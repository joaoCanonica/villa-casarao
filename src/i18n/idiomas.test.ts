import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ambientes, type Ambiente, type IdAmbiente } from '../config/ambientes.ts';
import { ambientesEm, caminho, idiomaDe, idiomas, idiomasNoAr } from './idiomas.ts';

test('tradução sem revisão humana só abre no dev', () => {
  const sem = { pt: { revisao: null }, en: { revisao: null }, es: { revisao: { por: ' ', em: '2027-01-10' } } };
  assert.deepEqual(idiomasNoAr(false, sem), ['pt']);
  assert.deepEqual(idiomasNoAr(true, sem), ['pt', 'en', 'es']);
  assert.deepEqual(idiomasNoAr(false, { ...sem, en: { revisao: { por: 'Ana', em: '2027-01-10' } } }), ['pt', 'en']);
});

test('dois fatos por ambiente, com fonte, em todos os idiomas', () => {
  for (const a of Object.values(ambientes)) for (const f of a.fatos) assert.ok(f.fonte.trim());
  for (const i of Object.keys(idiomas) as (keyof typeof idiomas)[])
    for (const a of ambientesEm(i)) assert.equal(a.fatos.length, 2, `${i} ${a.id}`);
});

test('fato não confirmado some também na tradução', () => {
  const [um, dois] = ambientes.lago.fatos;
  const pendente: Record<IdAmbiente, Ambiente> = { ...ambientes, lago: { ...ambientes.lago, fatos: [{ ...um, s: 'aviso' }, dois] } };
  const lago = ambientesEm('en', pendente).find((a) => a.id === 'lago')!;
  assert.equal(lago.fatos.length, 1);
  assert.match(lago.fatos[0]!, /small children/);
});

test('idioma pelo endereço', () => {
  const de = (p: string) => idiomaDe(new URL(p, 'https://exemplo.test'));
  assert.deepEqual([de('/'), de('/a-casa/'), de('/en/a-casa/'), de('/es/a-casa/')], ['pt', 'pt', 'en', 'es']);
  assert.equal(caminho('pt', '/a-casa/'), '/a-casa/');
  assert.equal(caminho('en', '/a-casa/'), '/en/a-casa/');
});
