import { defineConfig } from 'astro/config';
import type { AstroIntegration } from 'astro';
import { villa } from './src/config/villa.ts';
import { publico } from './src/lib/campo.ts';
import { formatar, lerPendencias } from './src/lib/pendencias.ts';

/** Produção não sai com bloqueante. `pnpm build:previa` gera uma versão com noindex e a faixa de pendências. */
const travaDeProducao: AstroIntegration = {
  name: 'trava-de-producao',
  hooks: {
    'astro:config:setup': ({ command, logger }) => {
      if (command !== 'build') return;
      const pendencias = lerPendencias();
      const bloqueantes = pendencias.filter((p) => p.nivel === 'bloqueante');
      if (process.env.PUBLIC_ETAPA === 'previa') {
        logger.warn(`Prévia com ${bloqueantes.length} bloqueantes. Não publicar no domínio da Villa.`);
        return;
      }
      if (bloqueantes.length) {
        throw new Error(`Produção bloqueada.\n\n${formatar(pendencias)}`);
      }
    },
  },
};

const dominio = publico(villa.dominio);

export default defineConfig({
  output: 'static',
  ...(dominio ? { site: dominio } : {}),
  integrations: [travaDeProducao],
  devToolbar: { enabled: false },
});
