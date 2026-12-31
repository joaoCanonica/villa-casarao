import type { Evento } from './funil';

/** Anuncia dentro da página. Só sai do aparelho se a medição estiver ligada (components/Medicao.astro). */
export const avisar = (evento: Evento) => document.dispatchEvent(new CustomEvent('villa:evento', { detail: evento }));
