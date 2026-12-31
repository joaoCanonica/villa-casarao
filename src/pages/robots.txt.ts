import type { APIRoute } from 'astro';
import { emProducao } from '../lib/etapa';

/** Buscadores e IAs podem ler tudo. A prévia fica fora pelo noindex, que só vale se a página puder ser lida. */
export const GET: APIRoute = ({ site }) =>
  new Response(['User-agent: *', 'Allow: /', ...(site && emProducao ? ['', `Sitemap: ${new URL('/sitemap-index.xml', site).href}`] : []), ''].join('\n'));
