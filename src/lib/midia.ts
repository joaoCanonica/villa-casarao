import type { ImageMetadata } from 'astro';
import manifesto from '../../media.manifest.json';
import { emProducao } from './etapa';

const imagens = import.meta.glob<ImageMetadata>('/src/assets/**/*.webp', { eager: true, import: 'default' });

/** Foto pelo caminho dentro de src/assets, com alt e autor vindos do manifesto. */
export function foto(caminho: string): { src: ImageMetadata; alt: string; credito: string | null; autor: string | null; deFilme: boolean } {
  const arquivo = `src/assets/${caminho}`;
  const src = imagens[`/${arquivo}`];
  if (!src) throw new Error(`Foto fora do disco: ${arquivo}`);
  return { src, ...registro(arquivo) };
}

/** Clipe mudo de public/video, com o primeiro quadro dele como imagem parada. */
export function clipe(nome: string) {
  return { ...registro(`public/video/${nome}.mp4`), video: `/video/${nome}.mp4`, parada: foto(`clipe/${nome}.webp`).src };
}

/** Segunda trava além da do build: em produção, usar mídia sem autor ou autorização derruba a página. */
function registro(arquivo: string) {
  const m = manifesto.find((x) => x.arquivo === arquivo);
  if (!m) throw new Error(`Fora do media.manifest.json: ${arquivo}`);
  if (m.alt === null) throw new Error(`Sem alt no media.manifest.json: ${arquivo}`);
  if (emProducao && !(m.autor && m.autorizacao)) throw new Error(`Sem autor ou autorização: ${arquivo}`);
  const deFilme = m.origem?.endsWith('.mp4') ?? false;
  return { alt: m.alt, autor: m.autor, deFilme, credito: m.autor && `${deFilme ? 'Imagem do filme de' : 'Foto de'} ${m.autor}` };
}
