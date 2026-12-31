const etapa = import.meta.env?.PUBLIC_ETAPA;

/** Falso em dev, em `pnpm build:previa` e em `pnpm build:apresentacao`: nesses casos entra noindex. */
export const emProducao = import.meta.env?.PROD && etapa !== 'previa' && etapa !== 'apresentacao';

/** Versão para mostrar: sem a lista de pendências, e com dado não confirmado visível, sempre marcado. */
export const emApresentacao = etapa === 'apresentacao';

/** Lista de pendências e "Crédito pendente": dev e prévia. */
export const mostraPendencias = !emProducao && !emApresentacao;
