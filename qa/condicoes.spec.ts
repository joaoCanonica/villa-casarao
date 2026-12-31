import { descer, expect, paginas, semWebGL, test } from './apoio';

test.describe('sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  for (const caminho of paginas)
    test(`${caminho} tem conteúdo e WhatsApp`, async ({ page }) => {
      await page.goto(caminho);
      await expect(page.locator('h1')).toBeVisible();
      expect(await page.locator('a[href^="https://wa.me/"]:visible').count()).toBeGreaterThan(0);
      for (const b of await page.locator('button:visible:enabled').all()) expect(await b.evaluate((e) => e.outerHTML.slice(0, 120)), 'botão que não faria nada').toBe('');
    });
});

test('movimento reduzido: porta aberta, uma tela só, nenhum vídeo tocando', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await semWebGL(page);
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('A porta está aberta.');
  expect(await page.evaluate(() => document.querySelector<HTMLElement>('.porta')!.offsetHeight / innerHeight)).toBeLessThan(1.1);
  await descer(page);
  expect(await page.evaluate(() => [...document.querySelectorAll('video')].filter((v) => !v.paused).length)).toBe(0);
  const correndo = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && Number(a.effect?.getTiming().duration) > 50).length);
  expect(correndo).toBe(0);
});

test('sem WebGL: foto no lugar da cena e imagem com os nomes', async ({ page }) => {
  await semWebGL(page);
  await page.goto('/#monte');
  await expect(page.locator('.lona')).toHaveAttribute('data-cena', 'foto', { timeout: 15_000 });
  await expect(page.locator('.lona .foto img')).toBeVisible();
  // A porta também depende de WebGL: sem ele, nasce aberta.
  await expect(page.locator('h1')).toContainText('A porta está aberta.');
  const [arquivo] = await Promise.all([page.waitForEvent('download'), page.locator('.baixar').click()]);
  expect(arquivo.suggestedFilename()).toMatch(/\.png$/);
});

test('com WebGL: a cena monta e as quatro vistas trocam', async ({ page }, info) => {
  test.skip(info.project.name !== '1440', 'por software, uma largura basta');
  await page.goto('/#monte');
  await expect(page.locator('.lona')).toHaveAttribute('data-cena', 'viva', { timeout: 45_000 });
  const vistas = page.locator('.vistas button');
  await expect(vistas).toHaveCount(4);
  for (const v of await vistas.all()) {
    await v.click();
    await expect(v).toHaveAttribute('aria-pressed', 'true');
  }
});

test('peso da página inicial', async ({ page }, info) => {
  const { gzipSync } = await import('node:zlib');
  const pesos: { url: string; bytes: number; js: boolean }[] = [];
  const lendo: Promise<void>[] = [];
  let carregou = false;
  let inicial = 0;
  page.on('response', (r) =>
    lendo.push((async () => {
      const antes = !carregou;
      const tipo = r.headers()['content-type'] ?? '';
      if (tipo.startsWith('video/') || r.status() >= 300) return;
      const corpo = await r.body().catch(() => Buffer.alloc(0));
      const texto = /text|javascript|json|svg/.test(tipo);
      const js = tipo.includes('javascript');
      const bytes = texto ? gzipSync(corpo).length : corpo.length;
      // A cena 3D fica fora da conta.
      if (js && corpo.includes('WebGLRenderer')) return;
      pesos.push({ url: r.url(), bytes, js });
      if (js && antes) inicial += bytes;
    })()),
  );
  await semWebGL(page);
  await page.goto('/', { waitUntil: 'load' });
  carregou = true;
  // O JS embutido no HTML também conta.
  const embutido = gzipSync(await page.evaluate(() => [...document.querySelectorAll('script:not([src]):not([type="application/ld+json"])')].map((s) => s.textContent).join(''))).length;
  await descer(page);
  await Promise.all(lendo);
  const total = pesos.reduce((s, p) => s + p.bytes, 0);
  console.log(`${info.project.name}: ${Math.round(total / 1024)} KB no total, ${((inicial + embutido) / 1024).toFixed(1)} KB de JS inicial`);
  expect(inicial + embutido).toBeLessThan(35 * 1024);
  expect(total, pesos.sort((a, b) => b.bytes - a.bytes).slice(0, 8).map((p) => `${p.bytes} ${p.url}`).join('\n')).toBeLessThan(1.2 * 1024 * 1024);
});
