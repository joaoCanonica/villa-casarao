import * as T from 'three';
import { COR } from './paleta';
import { caixa, fosco, juntar, malha, peca, type Contexto } from './oficina';
import { chao } from './terreno';
import { escreverAjustado, type Fontes } from '../letreiro';

export function criarPlaca({ cena }: Contexto, fontes: Fontes) {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 1024;
  const x = c.getContext('2d')!;
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;

  const raiz = new T.Group();
  raiz.position.set(3.3, chao(24.2), 23.8);
  raiz.rotation.y = -0.34;
  cena.add(raiz);
  const papel = malha(new T.PlaneGeometry(1.35, 1.8), new T.MeshStandardMaterial({ map: t, roughness: 1, emissive: COR.branco, emissiveMap: t, emissiveIntensity: 0.12 }), raiz);
  papel.position.set(0, 1.35, 0.03);
  const mastro = (altura: number) => new T.CylinderGeometry(0.028, 0.028, altura, 8);
  malha(
    juntar([
      caixa(1.35, 1.8, 0.02, [0, 1.35, 0.01], COR.placaFundo),
      ...[-1, 1].map((s) => peca(mastro(2.45), [s * 0.72, 1.2, 0], { cor: COR.madeira })),
      peca(mastro(1.62), [0, 2.32, 0], { r: [0, 0, Math.PI / 2], cor: COR.madeira }),
    ]),
    fosco(COR.branco, { vertexColors: true }),
    raiz,
  );

  return {
    raiz,
    escrever(a: string, b: string, data: string) {
      x.fillStyle = COR.placaPapel;
      x.fillRect(0, 0, 768, 1024);
      x.strokeStyle = COR.placaLinha;
      x.lineWidth = 3;
      x.strokeRect(34, 34, 700, 956);
      x.fillStyle = COR.placaTinta;
      x.textAlign = 'center';
      escreverAjustado(x, 'Hoje a gente casa', `${fontes.texto}`, 58, 610, 384, 170);
      escreverAjustado(x, a || 'Você', fontes.titulo, 150, 610, 384, 400);
      x.font = `90px ${fontes.titulo}`;
      x.fillText('&', 384, 520);
      escreverAjustado(x, b || 'seu amor', fontes.titulo, 150, 610, 384, 660);
      escreverAjustado(x, data || 'data a escolher', fontes.texto, 50, 610, 384, 820);
      x.font = `50px ${fontes.texto}`;
      x.fillText('Ribeirão da Ilha', 384, 892);
      t.needsUpdate = true;
    },
  };
}
