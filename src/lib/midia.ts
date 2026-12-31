import type { ImageMetadata } from 'astro';
import manifesto from '../../media.manifest.json';

const imagens = import.meta.glob<ImageMetadata>('/src/assets/**/*.webp', { eager: true, import: 'default' });

/** Foto pelo caminho dentro de src/assets, com alt e autor vindos do manifesto. */
export function foto(caminho: string): { src: ImageMetadata; alt: string; autor: string | null } {
  const arquivo = `src/assets/${caminho}`;
  const src = imagens[`/${arquivo}`];
  const registro = manifesto.find((m) => m.arquivo === arquivo);
  if (!src || !registro) throw new Error(`Foto fora do disco ou do media.manifest.json: ${arquivo}`);
  if (registro.alt === null) throw new Error(`Foto sem alt no media.manifest.json: ${arquivo}`);
  return { src, alt: registro.alt, autor: registro.autor };
}
