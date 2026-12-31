import { festasNoAr } from './festas-no-ar';

/** Links do topo. Só entra o que existe. */
export async function navegacao() {
  return [
    { href: '/#monte', rotulo: 'Montar a cerimônia' },
    { href: '/#casa', rotulo: 'A casa' },
    ...((await festasNoAr()).length ? [{ href: '/festas/', rotulo: 'Festas' }] : []),
    { href: '/#duvidas', rotulo: 'Dúvidas' },
  ];
}
