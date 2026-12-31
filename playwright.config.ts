import { defineConfig } from '@playwright/test';

/** `pnpm qa` testa o que está em dist. Rodar um build antes. */
const PORTA = 4390;
export default defineConfig({
  testDir: 'qa',
  outputDir: 'node_modules/.qa',
  timeout: 90_000,
  fullyParallel: true,
  forbidOnly: true,
  reporter: 'list',
  use: { baseURL: `http://localhost:${PORTA}`, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo' },
  webServer: { command: `node qa/servidor.ts ${PORTA}`, url: `http://localhost:${PORTA}`, reuseExistingServer: false },
  projects: [390, 768, 1440, 1920].map((width) => ({
    name: String(width),
    use: { viewport: { width, height: width < 700 ? 844 : width < 1000 ? 1024 : 900 }, deviceScaleFactor: width < 1000 ? 2 : 1, hasTouch: width < 1000 },
  })),
});
