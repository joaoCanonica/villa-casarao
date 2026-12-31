import { createRequire } from 'node:module';
import { descer, expect, paginas, semWebGL, test } from './apoio';

const axe = createRequire(import.meta.url).resolve('axe-core/axe.min.js');

for (const caminho of paginas) {
  test(`${caminho} inteira, acessível e sem rolagem lateral`, async ({ page }) => {
    await semWebGL(page);
    await page.goto(caminho);
    await descer(page);
    await expect(page.locator('h1')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    // Toda foto que aparece na página tem que ter chegado.
    const faltando = () =>
      page.evaluate(() => [...document.images].filter((i) => i.checkVisibility() && !(i.complete && i.naturalWidth > 0)).map((i) => i.currentSrc || i.alt));
    await expect.poll(faltando, { timeout: 5000 }).toEqual([]);

    await page.addScriptTag({ path: axe });
    const falhas = await page.evaluate(async () => {
      const { violations } = await (window as unknown as { axe: { run(): Promise<{ violations: { id: string; impact: string; nodes: { target: string[] }[] }[] }> } }).axe.run();
      return violations.map((v) => `${v.impact} ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
    });
    expect(falhas).toEqual([]);
  });
}
