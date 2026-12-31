import type { Page } from '@playwright/test';
import { etapa, expect, paginas, semWebGL, test } from './apoio';

/** Clique de verdade em tudo o que aparece: o Playwright falha se algo cobre o alvo. */
const ALVOS = 'a[href], button, summary, label:has(input)';

async function abrir(page: Page, caminho: string) {
  await page.goto(caminho);
  return page.evaluate((alvos) => {
    const todos = [...document.querySelectorAll<HTMLElement>(alvos)].filter((e) => !e.closest('.porta'));
    todos.forEach((e, i) => (e.dataset.qa = String(i)));
    return todos.length;
  }, ALVOS);
}

for (const caminho of paginas) {
  test(`${caminho} cada botão e link responde`, async ({ page, context }) => {
    test.setTimeout(120_000);
    await semWebGL(page);
    let limpa = true;
    const total = await abrir(page, caminho);
    const mudos: string[] = [];
    let clicados = 0;

    for (let i = 0; i < total; i++) {
      if (!limpa) await abrir(page, caminho);
      limpa = true;
      const alvo = page.locator(`[data-qa="${i}"]`);
      // O topo some na descida. Quem procura o menu sobe.
      if (await alvo.evaluate((e) => !!e.closest('.topo'))) await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      // "Pular para o conteúdo" só aparece com o foco.
      if (await alvo.evaluate((e) => e.matches('.pular'))) await alvo.focus();
      if (!(await alvo.isVisible()) || (await alvo.isDisabled())) continue;
      const { nome, href, marcado } = await alvo.evaluate((e) => ({
        nome: `${e.tagName} ${(e.getAttribute('aria-label') ?? e.textContent ?? '').trim().replace(/\s+/g, ' ')}`,
        // A foto inteira abre em janela, sem sair da página.
        href: e instanceof HTMLAnchorElement && !('fotoInteira' in e.dataset) ? e.href : '',
        marcado: e.matches('[aria-selected="true"], [aria-pressed="true"]') || !!e.querySelector('input[type=radio]:checked'),
      }));

      await page.evaluate(() => {
        const w = window as unknown as { mudou: number; olho?: MutationObserver };
        w.olho?.disconnect();
        w.mudou = 0;
        w.olho = new MutationObserver((l) => (w.mudou += l.length));
        w.olho.observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true });
        document.addEventListener('change', () => w.mudou++, { once: true });
      });
      let abriu = '';
      const popup = context.waitForEvent('page', { timeout: href.startsWith('https:') ? 4000 : 1 }).then((p) => { abriu = p.url(); return p.close(); }, () => {});
      const baixou = page.waitForEvent('download', { timeout: nome.includes('imagem') ? 15_000 : 1 }).then(() => true, () => false);
      await alvo.click({ timeout: 8000 });
      clicados++;

      if (href) {
        const destino = new URL(href);
        if (destino.protocol === 'tel:') continue;
        if (destino.hostname !== 'localhost') {
          await Promise.race([popup, page.waitForURL((u) => u.hostname !== 'localhost', { timeout: 5000 })]);
          if (!abriu) limpa = false;
          if (destino.hostname === 'wa.me') {
            expect(href, nome).toMatch(/^https:\/\/wa\.me\/55\d{10,11}\?text=.+/);
          }
        } else if (destino.pathname === caminho && destino.hash) {
          expect(await page.locator(destino.hash).count(), `${nome} → ${destino.hash}`).toBe(1);
        } else {
          await page.waitForURL((u) => u.pathname === destino.pathname);
          await expect(page.locator('h1')).toHaveCount(1);
          if (destino.hash) expect(await page.locator(destino.hash).count(), `${nome} → ${href}`).toBe(1);
          limpa = false;
        }
        continue;
      }
      const respondeu = marcado || (await baixou) || (await page.waitForFunction(() => (window as unknown as { mudou: number }).mudou > 0, null, { timeout: 2000 }).then(() => true, () => false));
      if (!respondeu) mudos.push(nome);
      const fechar = page.locator('dialog[open] .fechar');
      if (await fechar.count()) {
        await fechar.click();
        await expect(page.locator('dialog[open]')).toHaveCount(0);
      }
      if (nome.startsWith('SUMMARY Pend')) await alvo.click();
      // A primeira dúvida nasce aberta. O link que está dentro dela é o próximo alvo.
      else if (nome.startsWith('SUMMARY')) {
        if (!(await alvo.evaluate((e) => e.closest('details')!.open))) await alvo.click();
        await page.waitForTimeout(700);
      }
      // No celular a fachada rola de lado até a janela tocada. Uma pessoa espera ela parar.
      if (await alvo.evaluate((e) => !!e.closest('.fila')))
        await alvo.evaluate(async (e) => {
          const fila = e.closest('.fila')!;
          const janela = e.closest('.janela')!;
          for (let antes = NaN, iguais = 0, k = 0; iguais < 6 && k < 100; k++) {
            await new Promise((r) => setTimeout(r, 50));
            const [f, w] = [fila.getBoundingClientRect(), janela.getBoundingClientRect()];
            const folga = fila.scrollWidth - fila.clientWidth - fila.scrollLeft;
            const chegou = folga < 2 || fila.scrollLeft < 2 ? k > 25 : Math.abs(f.left + f.width / 2 - w.left - w.width / 2) < 3;
            // Enquanto o texto aparece, o toque nele ainda cai no botão da janela, que abre a mesma foto.
            const legivel = getComputedStyle(janela.querySelector('.texto')!).opacity === '1';
            iguais = chegou && legivel && w.left === antes ? iguais + 1 : 0;
            antes = w.left;
          }
        });
    }
    expect(mudos).toEqual([]);
    expect(clicados).toBeGreaterThan(5);
  });
}

test('porta: entrar, atravessar e som', async ({ page }) => {
  await page.goto('/');
  await page.locator('.som').click();
  await expect(page.locator('.som')).toHaveText('Desligar o som');
  await page.locator('.entrar').click();
  await page.locator('.atravessar').click({ timeout: 15_000 });
  await expect(page.locator('#monte')).toBeFocused({ timeout: 10_000 });
});

test('o menu não apaga o que o casal montou', async ({ page }) => {
  await semWebGL(page);
  await page.goto('/');
  await page.fill('[name=a]', 'Ana');
  await etapa(page, 'flores');
  await page.locator('.monte label:has([value=rosa])').click();
  await page.waitForURL(/f=rosa/);
  for (const secao of ['#visita', '#monte']) {
    // Clique direto: no celular o link pode estar dentro do Menu.
    await page.locator(`a[href="${secao}"]`).first().evaluate((a: HTMLElement) => a.click());
    await page.waitForURL((u) => u.hash === secao);
    await expect(page.locator('[name=a]')).toHaveValue('Ana');
    await expect(page.locator('.monte [value=rosa]')).toBeChecked();
  }
});

test('montador: as escolhas chegam ao WhatsApp', async ({ page }) => {
  await semWebGL(page);
  await page.goto('/');
  await page.fill('[name=a]', 'Ana');
  await page.fill('[name=b]', 'Rui');
  await etapa(page, 'data');
  await page.fill('[name=d]', '2028-10-14');
  await page.locator('.monte label:has([value=ocaso])').click();
  await etapa(page, 'flores');
  await page.locator('.monte label:has([value=azulejo])').click();
  await etapa(page, 'convidados');
  await page.locator('[name=g]').fill('80');
  const texto = new URL((await page.locator('.enviar').getAttribute('href'))!).searchParams.get('text')!;
  for (const parte of [/Ana/, /Rui/, /14 de outubro de 2028/, /pôr do sol/i, /azul/i, /80/, /#monte/]) expect(texto).toMatch(parte);
});
