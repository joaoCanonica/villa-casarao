import { etapa, expect, paginas, semWebGL, test } from './apoio';

for (const caminho of paginas) {
  test(`${caminho} só com o teclado`, async ({ page }) => {
    await semWebGL(page);
    await page.goto(caminho);
    const problemas: string[] = [];
    const vistos: string[] = [];
    let perdidos = 0;
    for (let i = 0; i < 200; i++) {
      await page.keyboard.press('Tab');
      await page.waitForTimeout(40);
      const foco = await page.evaluate(() => {
        const e = document.activeElement as HTMLElement;
        if (!e || e === document.body) return null;
        // O campo de data tem três paradas, uma para cada parte.
        const novo = !e.dataset.passou || e.matches('[type=date]');
        e.dataset.passou = '1';
        const caixa = (e.matches('input[type=radio], input[type=checkbox]') ? e.closest('label') : null) ?? e;
        const r = caixa.getBoundingClientRect();
        // O anel pode estar no próprio elemento, no rótulo, na moldura ou num ::before.
        const anel = [e, caixa, ...caixa.querySelectorAll('*'), e.parentElement!, e.closest('.janela')]
          .filter((x) => x !== null)
          .some((x) => [undefined, '::before', '::after'].some((p) => { const c = getComputedStyle(x, p); return c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0; }));
        return {
          novo, anel, data: e.matches('[type=date]'),
          nome: `${e.tagName}.${e.className} ${(e.getAttribute('aria-label') ?? e.textContent ?? '').trim().slice(0, 40)}`,
          naTela: r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth,
        };
      });
      // Quando a cena falha, os botões de vista somem e podem levar o foco. O Tab seguinte tem que retomar.
      if (!foco && perdidos++ === 0) continue;
      if (!foco || !foco.novo) break;
      vistos.push(foco.nome);
      // O botão do calendário é do navegador e tem anel próprio, que daqui não dá para ler.
      if (!foco.anel && !foco.data) problemas.push(`sem anel: ${foco.nome}`);
      // A rolagem suave pode ainda estar a caminho.
      const chegou = foco.naTela || (await page.waitForFunction(() => { const r = document.activeElement!.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }, null, { timeout: 1500 }).then(() => true, () => false));
      if (!chegou) problemas.push(`fora da tela: ${foco.nome}`);
    }
    expect(problemas).toEqual([]);
    // Chegou ao fim, sem ficar preso no meio.
    expect(await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('footer a')].every((a) => a.dataset.passou))).toBe(true);
  });
}

test('janela abre, foto fecha com Esc e o foco volta', async ({ page }) => {
  await semWebGL(page);
  await page.goto('/');
  const botao = page.locator('.janela h3 button').nth(2);
  await botao.focus();
  // No celular a janela que chega ao centro abre sozinha. No computador, abre no Enter.
  if (page.viewportSize()!.width >= 900) await page.keyboard.press('Enter');
  await expect(botao).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Enter');
  await expect(page.locator('dialog[open]')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await expect(botao).toBeFocused();
});

test('setas trocam opção e festa', async ({ page }) => {
  await semWebGL(page);
  await page.goto('/');
  await etapa(page, 'data');
  await page.locator('.monte [name=h][value=tarde]').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.monte [name=h][value=ocaso]')).toBeChecked();
  const abas = page.getByRole('tab');
  if ((await abas.count()) > 1) {
    await abas.first().focus();
    await page.keyboard.press('ArrowRight');
    await expect(abas.nth(1)).toHaveAttribute('aria-selected', 'true');
  }
});
