import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { emScript, local, migalhas, perguntas } from './dados-estruturados.ts';

const site = new URL('https://exemplo.test');

test('a Villa sai com o obrigatório e sem dado pendente', () => {
  const no = local(site, ['/a.jpg']);
  assert.deepEqual(no['@type'], ['LocalBusiness', 'EventVenue']);
  assert.equal(no.telephone, '+5548991520918');
  assert.deepEqual(no.image, ['https://exemplo.test/a.jpg']);
  assert.ok(no.name && no.address);
  assert.ok(Object.values(no).every((v) => v !== null && v !== undefined));
});

test('sem domínio, nada de endereço relativo', () => {
  const no = local(undefined, ['/a.jpg']);
  assert.ok(!('url' in no) && !('image' in no) && !('@id' in no));
  assert.equal(migalhas(undefined, [{ nome: 'x', caminho: '/' }]), null);
});

test('texto não fecha a tag do script', () => {
  assert.ok(!emScript([perguntas([{ pergunta: '</script>', resposta: 'r' }])]).includes('</script>'));
});

test('nota do Google nunca vira dado estruturado', () => {
  const arquivos = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((f) => /\.(ts|astro|json)$/.test(f) && !f.endsWith('.test.ts'));
  for (const f of arquivos) {
    const texto = readFileSync(`src/${f}`, 'utf8');
    assert.ok(!/['"](AggregateRating|aggregateRating|ratingValue|reviewRating)['"]|\b(aggregateRating|ratingValue|reviewRating)\s*:/.test(texto), f);
  }
});
