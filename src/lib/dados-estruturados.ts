import { villa } from '../config/villa.ts';
import { publico } from './campo.ts';

type No = Record<string, unknown>;
type Pergunta = { pergunta: string; resposta: string };
type Migalha = { nome: string; caminho: string };

/** O que a Villa é, para máquinas. O mesmo texto no JSON-LD e no llms.txt. */
export const DESCRICAO = 'Espaço para casamentos ao ar livre, de frente para a baía, no Ribeirão da Ilha, em Florianópolis, Santa Catarina, Brasil.';

/** Tira o que não está confirmado: chave sem valor é erro no validador. */
const limpo = (no: No): No => Object.fromEntries(Object.entries(no).filter(([, v]) => v !== null && v !== undefined));
const absoluto = (site: URL | undefined, caminho: string) => (site ? new URL(caminho, site).href : undefined);

/** A Villa. Sem nota nem avaliação: a regra do projeto e a do Google proíbem marcar avaliação de terceiros aqui. */
export function local(site: URL | undefined, imagens: string[]): No {
  const e = publico(villa.endereco);
  const fone = publico(villa.whatsapp);
  const instagram = publico(villa.instagram);
  return limpo({
    '@type': ['LocalBusiness', 'EventVenue'],
    '@id': absoluto(site, '/#villa'),
    name: publico(villa.nome),
    description: DESCRICAO,
    url: absoluto(site, '/'),
    image: site ? imagens.map((i) => absoluto(site, i)) : undefined,
    telephone: fone && `+${fone}`,
    address: e && {
      '@type': 'PostalAddress',
      streetAddress: `${e.rua}, ${e.numero}, ${e.bairro}`,
      addressLocality: e.cidade,
      addressRegion: e.uf,
      postalCode: e.cep,
      addressCountry: 'BR',
    },
    hasMap: publico(villa.google)?.link,
    sameAs: instagram && [instagram],
    maximumAttendeeCapacity: publico(villa.capacidade)?.festa,
    petsAllowed: publico(villa.cachorro),
  });
}

export const perguntas = (lista: Pergunta[]): No => ({
  '@type': 'FAQPage',
  mainEntity: lista.map((d) => ({
    '@type': 'Question',
    name: d.pergunta,
    acceptedAnswer: { '@type': 'Answer', text: d.resposta },
  })),
});

/** O Google exige endereço absoluto: sem domínio, não há migalhas. */
export const migalhas = (site: URL | undefined, lista: Migalha[]): No | null =>
  site
    ? {
        '@type': 'BreadcrumbList',
        itemListElement: lista.map((m, i) => ({ '@type': 'ListItem', position: i + 1, name: m.nome, item: absoluto(site, m.caminho) })),
      }
    : null;

/** Pronto para o <script>. O < escapado impede que um texto feche a tag. */
export const emScript = (nos: (No | null)[]): string =>
  JSON.stringify({ '@context': 'https://schema.org', '@graph': nos.filter((n) => n !== null) }).replaceAll('<', '\\u003c');
