import { getCollection } from 'astro:content';
import { publico } from './campo';
import { exibir } from './exibir';

const emOrdem = async () => (await getCollection('duvidas')).sort((a, b) => a.data.ordem - b.data.ordem);

/** As da página. Na apresentação entram também as não confirmadas, marcadas. */
export const duvidasNaPagina = async () => (await emOrdem()).filter((d) => exibir(d.data.resposta));

/** Só com resposta confirmada, na ordem. O JSON-LD e o llms.txt leem daqui: dizem sempre o mesmo. */
export async function duvidasNoAr() {
  return (await emOrdem()).flatMap((duvida) => {
    const resposta = publico(duvida.data.resposta);
    return resposta ? [{ duvida, pergunta: duvida.data.pergunta, resposta }] : [];
  });
}
