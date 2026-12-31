import { getCollection } from 'astro:content';
import { emProducao } from './etapa';
import { faltaNaFesta } from './festas';

/** Em produção, só casamento com créditos e autorização. Em dev e na prévia, todos, para dar para avaliar. */
export async function festasNoAr() {
  const todas = (await getCollection('festas')).sort((a, b) => a.data.ordem - b.data.ordem);
  return emProducao ? todas.filter((f) => !faltaNaFesta(f.data).length) : todas;
}
