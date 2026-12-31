import { caminho, textos, type Idioma } from '../i18n/idiomas';
import { festasNoAr } from './festas-no-ar';
import { fornecedoresNoAr } from './fornecedores';

/** Páginas próprias, sem a inicial. Só o que existe, e só no idioma pedido. */
export async function paginas(idioma: Idioma = 'pt') {
  const t = textos(idioma).topo;
  return [
    { href: caminho(idioma, '/a-casa/'), rotulo: t.casa },
    ...(idioma === 'pt' && (await festasNoAr()).length ? [{ href: '/festas/', rotulo: t.festas }] : []),
    ...((await fornecedoresNoAr()).length ? [{ href: caminho(idioma, '/fornecedores/'), rotulo: t.fornecedores }] : []),
  ];
}

/** Links do topo. A página inicial, com montador e dúvidas, só existe em português. */
export async function navegacao(idioma: Idioma = 'pt') {
  const t = textos(idioma).topo;
  const proprias = (await paginas(idioma)).filter((p) => p.rotulo !== t.fornecedores);
  if (idioma !== 'pt') return proprias;
  return [{ href: '/#monte', rotulo: t.montar }, ...proprias, { href: '/#duvidas', rotulo: t.duvidas }];
}
