import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { TIPOS, VALORES, escolhasDe, faixaDe, limpar, paginaDe } from './funil.ts';

test('nome, data completa e endereço não passam', () => {
  const sujo = { tipo: 'whatsapp', origem: 'montador', a: 'Ana', nome: 'Rui', dia: '2027-10-09', mes: '2027-10-09', flor: 'Ana', url: 'https://x.test/?a=Ana', pagina: '/?a=Ana' };
  assert.deepEqual(limpar(sujo), { tipo: 'whatsapp', origem: 'montador' });
  assert.equal(limpar({ tipo: 'Ana' }), null);
});

test('a cerimônia montada sai só com o mês e a faixa de convidados', () => {
  const montado = { a: 'Ana', b: 'Rui', dia: '2027-10-09', hora: 'ocaso', flor: 'rosa', caminho: 'tudo', gente: 85 } as const;
  assert.deepEqual(escolhasDe(montado), { mes: '10', hora: 'ocaso', flor: 'rosa', caminho: 'tudo', gente: '51-100' });
  assert.ok(!('mes' in escolhasDe({ ...montado, dia: '' })));
  assert.deepEqual([50, 51, 150, 151].map(faixaDe), ['ate-50', '51-100', '101-150', 'mais-de-150']);
});

test('página conhecida ou nada', () => {
  assert.deepEqual(['/', '/a-casa/', '/en/a-casa/', '/festas/coral/', '/painel/', '/x/'].map(paginaDe), ['inicio', 'a-casa', 'a-casa', 'festas', null, null]);
});

test('o banco aceita exatamente a mesma lista', () => {
  const sql = readFileSync('supabase/migrations/20261231000000_funil.sql', 'utf8');
  const doBanco = Object.fromEntries(
    [...sql.matchAll(/when '(\w+)' then valor in \(([^)]*)\)/g)].map((m) => [m[1], [...m[2]!.matchAll(/'([^']*)'/g)].map((v) => v[1])]),
  );
  assert.deepEqual(doBanco, { tipo: [...TIPOS], ...VALORES });
});
