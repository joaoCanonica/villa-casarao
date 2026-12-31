import { getCollection } from 'astro:content';
import { publico } from './campo';

/** Só com resposta confirmada, na ordem. A página, o JSON-LD e o llms.txt leem daqui: dizem sempre o mesmo. */
export async function duvidasNoAr() {
  const todas = (await getCollection('duvidas')).sort((a, b) => a.data.ordem - b.data.ordem);
  return todas.flatMap((duvida) => {
    const resposta = publico(duvida.data.resposta);
    return resposta ? [{ duvida, pergunta: duvida.data.pergunta, resposta }] : [];
  });
}
