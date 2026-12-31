import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const PROIBIDO = /sonho|inesquec|mágic|conto de fadas|colonial|\bnoiv[ao]s?\b|últimas datas/gi;

test('nenhuma palavra proibida no build', { skip: !existsSync('dist') && 'sem dist: rodar um build antes' }, () => {
  // Exceção única: a avaliação do Google, copiada sem alterar.
  const citacoes = (JSON.parse(readFileSync('src/content/avaliacoes.json', 'utf8')) as { trecho: string }[]).map((a) => a.trecho);
  const achados = readdirSync('dist', { recursive: true, encoding: 'utf8' })
    .filter((f) => /\.(html|js|txt|xml|css|svg)$/.test(f))
    .flatMap((f) => {
      let texto = readFileSync(`dist/${f}`, 'utf8');
      for (const c of citacoes) texto = texto.replaceAll(c, '');
      return [...texto.matchAll(PROIBIDO)].map((m) => `${f}: ${texto.slice(Math.max(0, m.index - 30), m.index + 30)}`);
    });
  assert.deepEqual(achados, []);
});
