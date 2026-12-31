import { readdirSync } from 'node:fs';
import { test as base, expect, type Page } from '@playwright/test';

/** Todas as páginas do build. O painel é da equipe e depende do banco. */
export const paginas = readdirSync('dist', { recursive: true, encoding: 'utf8' })
  .filter((f) => f.endsWith('index.html') && !f.startsWith('painel'))
  .map((f) => `/${f.replaceAll('\\', '/').replace(/index\.html$/, '')}`)
  .sort();

/** Nada sai para a internet, e erro no console ou arquivo faltando derruba o teste. */
export const test = base.extend<{ erros: string[] }>({
  // A falta de WebGL é provocada por semWebGL(), então esse aviso do Three é esperado.
  erros: [
    async ({ context }, use) => {
      const erros: string[] = [];
      await context.route((u) => u.hostname !== 'localhost', (r) => r.fulfill({ contentType: 'text/html', body: '<title>fora</title>' }));
      context.on('weberror', (e) => erros.push(`erro: ${e.error().message}`));
      context.on('console', (m) => m.type() === 'error' && !m.text().includes('Error creating WebGL context') && erros.push(`console: ${m.text()}`));
      context.on('response', (r) => r.status() >= 400 && erros.push(`${r.status()}: ${r.url()}`));
      await use(erros);
      expect(erros).toEqual([]);
    },
    { auto: true },
  ],
});

/** A cena 3D por software é lenta demais para varrer a página inteira. Ela tem teste próprio. */
export const semWebGL = (page: Page) =>
  page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, tipo: string, ...resto: unknown[]) {
      return tipo.startsWith('webgl') ? null : (original as (...a: unknown[]) => unknown).call(this, tipo, ...resto);
    } as typeof original;
  });

/** Desce a página inteira, para carregar tudo o que é preguiçoso. */
export async function descer(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.6) {
      scrollTo({ top: y, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 60));
    }
    // No celular a fachada rola de lado, e as janelas de lá também contam.
    const fila = document.querySelector<HTMLElement>('.fachada .fila');
    if (!fila) return;
    fila.scrollIntoView({ block: 'center', behavior: 'instant' });
    for (let x = 0; x < fila.scrollWidth; x += fila.clientWidth * 0.6) {
      fila.scrollTo({ left: x, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 120));
    }
  });
  await page.waitForLoadState('networkidle');
}

export { expect };

/** No celular o montador mostra uma escolha por vez. No computador, todas. */
export const etapa = async (page: Page, nome: string) => {
  const botao = page.locator(`.passos button[value=${nome}]`);
  if (await botao.isVisible()) await botao.click();
};
