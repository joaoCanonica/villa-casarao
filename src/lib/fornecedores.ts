import { getCollection } from 'astro:content';
import lista from '../content/fornecedores.json';

/** Só quem a Villa indicou e autorizou aparecer. Vazio = /fornecedores não existe. */
export async function fornecedoresNoAr() {
  // O Astro avisa a cada página quando a coleção está vazia, e vazia aqui é normal.
  if (!lista.length) return [];
  return (await getCollection('fornecedores')).filter((f) => f.data.autorizacao.trim());
}
