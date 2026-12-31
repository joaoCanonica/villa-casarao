import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import type { AstroIntegration } from 'astro';
import { villa } from './src/config/villa.ts';
import { publico } from './src/lib/campo.ts';
import { formatar, lerPendencias } from './src/lib/pendencias.ts';

const etapa = process.env.PUBLIC_ETAPA;
const naoFinal = etapa === 'previa' || etapa === 'apresentacao';

/** Produção não sai com bloqueante. `build:previa` e `build:apresentacao` geram versões com noindex. */
const travaDeProducao: AstroIntegration = {
  name: 'trava-de-producao',
  hooks: {
    'astro:config:setup': ({ command, logger }) => {
      if (command !== 'build') return;
      const pendencias = lerPendencias();
      const bloqueantes = pendencias.filter((p) => p.nivel === 'bloqueante');
      if (naoFinal) {
        logger.warn(`Versão não final, com ${bloqueantes.length} bloqueantes. Não publicar no domínio da Villa.`);
        return;
      }
      if (bloqueantes.length) {
        throw new Error(`Produção bloqueada.\n\n${formatar(pendencias)}`);
      }
    },
  },
};

/** /_sistema existe só no `pnpm dev`: a rota nem é registrada no build. */
const paginaDoSistema: AstroIntegration = {
  name: 'pagina-do-sistema',
  hooks: {
    'astro:config:setup': ({ command, injectRoute }) => {
      if (command === 'dev') injectRoute({ pattern: '/_sistema', entrypoint: './src/sistema/Sistema.astro' });
    },
  },
};

/** /painel existe no dev, para ver com ?exemplo, e no site quando a medição está ligada. */
const painel: AstroIntegration = {
  name: 'painel-do-funil',
  hooks: {
    'astro:config:setup': ({ command, injectRoute }) => {
      if (command === 'dev' || publico(villa.medicao)) injectRoute({ pattern: '/painel', entrypoint: './src/painel/Painel.astro' });
    },
  },
};

// Na apresentação, o endereço da Vercel: sem ele não há imagem ao compartilhar o link.
const daVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const dominio = publico(villa.dominio) ?? (etapa === 'apresentacao' && daVercel ? `https://${daVercel}` : null);

export default defineConfig({
  output: 'static',
  ...(dominio ? { site: dominio } : {}),
  // Sitemap precisa de domínio, e a prévia não deve ser encontrada.
  integrations: [travaDeProducao, paginaDoSistema, painel, ...(dominio && !naoFinal ? [sitemap({ filter: (p) => !p.endsWith('/painel/') })] : [])],
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Rosarivo',
      cssVariable: '--fonte-titulo',
      fallbacks: ['serif'],
      options: { variants: [{ src: ['./src/assets/fontes/rosarivo-latin-400-normal.woff2'], weight: 400, style: 'normal' }] },
    },
    {
      provider: fontProviders.local(),
      name: 'Ysabeau Office',
      cssVariable: '--fonte-texto',
      fallbacks: ['sans-serif'],
      options: {
        variants: [{ src: ['./src/assets/fontes/ysabeau-office-latin-wght-normal.woff2'], weight: '500 650', style: 'normal' }],
      },
    },
  ],
  devToolbar: { enabled: false },
});
