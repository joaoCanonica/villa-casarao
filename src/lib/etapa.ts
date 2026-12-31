/** Falso em dev e em `pnpm build:previa`: nesses casos entram noindex e a faixa de pendências. */
export const emProducao = import.meta.env.PROD && import.meta.env.PUBLIC_ETAPA !== 'previa';
