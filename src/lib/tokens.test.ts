import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const COR = /#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})\b|\b(?:rgba?|hsla?|oklch|lab|lch)\(|:\s*(?:white|black)\b/gi;

test('nenhuma cor fora de tokens.css e da paleta da cena 3D', () => {
  const fora = readdirSync('src', { recursive: true, encoding: 'utf8' })
    .filter((f) => /\.(astro|css|ts)$/.test(f) && !/tokens\.(css|test\.ts)$|Monte[\\/]cena[\\/]paleta\.ts$/.test(f))
    .flatMap((f) => [...readFileSync(`src/${f}`, 'utf8').matchAll(COR)].map((m) => `${f}: ${m[0]}`));
  assert.deepEqual(fora, []);
});

test('buganvília só no botão', () => {
  const uso = readdirSync('src', { recursive: true, encoding: 'utf8' })
    .filter((f) => /\.(astro|css)$/.test(f) && readFileSync(`src/${f}`, 'utf8').includes('var(--buganvilia)'));
  assert.deepEqual(uso.map((f) => f.replaceAll('\\', '/')), ['components/Botao.astro']);
});
