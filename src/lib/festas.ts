export type Festa = {
  id: string;
  nome: string;
  creditos: { funcao: string; nome: string; link?: string | undefined }[];
  autorizacao: string | null;
};

/** O que falta para um casamento ir ao ar. Vazio = pode. Os direitos das fotos são conferidos à parte, no manifesto. */
export function faltaNaFesta(festa: Omit<Festa, 'id' | 'nome'>): string[] {
  const tem = (...funcoes: string[]) => festa.creditos.some((c) => funcoes.includes(c.funcao) && c.nome.trim());
  return [
    !tem('decoração') && 'quem fez a decoração',
    !tem('flores') && 'quem fez as flores',
    !tem('foto', 'filme') && 'quem fez a foto ou o filme',
    !festa.autorizacao?.trim() && 'autorização do casal',
  ].filter((f) => typeof f === 'string');
}
