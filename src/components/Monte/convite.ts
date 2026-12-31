import { dataPorExtenso, type Estado } from './estado';
import { escreverAjustado, type Fontes } from './letreiro';

export const FOTO = { w: 1080, h: 1280 };

/** Desenha a imagem inteira cobrindo a área, como object-fit: cover. */
function cobrir(x: CanvasRenderingContext2D, img: HTMLImageElement | HTMLCanvasElement) {
  const [w, h] = img instanceof HTMLImageElement ? [img.naturalWidth, img.naturalHeight] : [img.width, img.height];
  const s = Math.max(FOTO.w / w, FOTO.h / h);
  x.drawImage(img, (w - FOTO.w / s) / 2, (h - FOTO.h / s) / 2, FOTO.w / s, FOTO.h / s, 0, 0, FOTO.w, FOTO.h);
}

/** PNG de 1080 x 1920 com a cena, os nomes e a data. */
export async function criarConvite(imagem: HTMLImageElement | HTMLCanvasElement, e: Estado, fontes: Fontes, cores: { fundo: string; tinta: string; apoio: string }): Promise<File> {
  const c = document.createElement('canvas');
  c.width = 1080;
  c.height = 1920;
  const x = c.getContext('2d')!;
  x.fillStyle = cores.fundo;
  x.fillRect(0, 0, c.width, c.height);
  cobrir(x, imagem);
  x.textAlign = 'center';
  x.fillStyle = cores.tinta;
  escreverAjustado(x, `${e.a || 'Você'} & ${e.b || 'seu amor'}`, fontes.titulo, 132, 940, 540, 1490);
  x.font = `500 46px ${fontes.texto}`;
  x.fillText(dataPorExtenso(e.dia) || 'em breve', 540, 1590);
  x.fillText('Villa Casarão, Ribeirão da Ilha', 540, 1660);
  x.font = `500 30px ${fontes.texto}`;
  x.fillStyle = cores.apoio;
  x.fillText('Imagem ilustrativa', 540, 1840);
  const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/png'));
  if (!blob) throw new Error('O navegador não gerou a imagem');
  return new File([blob], 'nosso-casamento-villa-casarao.png', { type: 'image/png' });
}
