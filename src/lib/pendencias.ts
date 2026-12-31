import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ambientes } from '../config/ambientes.ts';
import { villa } from '../config/villa.ts';
import type { Campo, Status } from './campo.ts';
import { faltaNaFesta, type Festa } from './festas.ts';

export type Midia = {
  arquivo: string;
  /** Arquivo original e, em vídeo, qual filme. */
  origem: string | null;
  autor: string | null;
  /** Onde está a autorização do autor (e-mail, contrato, data). O documento em si não vem para o repositório. */
  autorizacao: string | null;
  pessoaIdentificavel: boolean | null;
  /** Só quando há pessoa identificável: autorização de imagem dela. */
  autorizacaoImagem: string | null;
  /** Vazio = decorativa. null = ninguém escreveu ainda. */
  alt: string | null;
};

export type Pendencia = { nivel: Exclude<Status, 'confirmado'>; item: string; detalhe: string };

export const MANIFESTO = 'media.manifest.json';
const PASTAS = ['src/assets', 'public/video'];
const EH_MIDIA = /\.(webp|avif|jpe?g|png|mp4|webm)$/i;

export const lerJson = <T>(arquivo: string): T => JSON.parse(readFileSync(arquivo, 'utf8')) as T;

export function listarMidia(): string[] {
  return PASTAS.filter((p) => existsSync(p))
    .flatMap((pasta) => readdirSync(pasta, { recursive: true, encoding: 'utf8' }).map((f) => join(pasta, f)))
    .filter((f) => EH_MIDIA.test(f))
    .map((f) => f.replaceAll('\\', '/'))
    .sort();
}

export function pendenciasDeCampos(campos: Record<string, Campo<unknown>>): Pendencia[] {
  return Object.entries(campos).flatMap(([item, c]): Pendencia[] => {
    if (c.s !== 'confirmado') return [{ nivel: c.s, item, detalhe: c.fonte }];
    return c.v === null ? [{ nivel: 'bloqueante', item, detalhe: 'Marcado como confirmado, mas sem valor' }] : [];
  });
}

export function pendenciasDeMidia(manifesto: Midia[], arquivos: string[]): Pendencia[] {
  const registrados = new Set(manifesto.map((m) => m.arquivo));
  const fora = arquivos
    .filter((a) => !registrados.has(a))
    .map((a): Pendencia => ({ nivel: 'bloqueante', item: a, detalhe: `Fora do ${MANIFESTO}. Rode pnpm midia` }));

  // Agrupa por original: é assim que a autorização é pedida.
  const grupos = new Map<string, { falta: Set<string>; arquivos: string[]; autor: string | null }>();
  for (const m of manifesto) {
    const falta = [
      !m.origem?.trim() && 'origem',
      !m.autor?.trim() && 'autor',
      !m.autorizacao?.trim() && 'autorização do autor',
      m.pessoaIdentificavel === null && 'dizer se há pessoa identificável',
      m.pessoaIdentificavel && !m.autorizacaoImagem?.trim() && 'autorização de imagem',
      m.alt === null && 'alt',
    ].filter((f) => typeof f === 'string');
    if (!falta.length) continue;
    const chave = m.origem ?? m.arquivo;
    const g = grupos.get(chave) ?? { falta: new Set<string>(), arquivos: [], autor: m.autor };
    for (const f of falta) g.falta.add(f);
    g.arquivos.push(m.arquivo);
    grupos.set(chave, g);
  }
  const semDireito = [...grupos].map(
    ([origem, g]): Pendencia => ({
      nivel: 'bloqueante',
      item: g.autor ? `${origem}, de ${g.autor}` : origem,
      detalhe: `Falta ${[...g.falta].join(', ')}. Usado em ${g.arquivos.join(', ')}`,
    }),
  );
  return [...fora, ...semDireito];
}

type Duvida = { id: string; pergunta: string; resposta: Campo<string> };

/** Tudo o que falta, lido do disco. Bloqueantes primeiro. */
export function lerPendencias(): Pendencia[] {
  const duvidas = lerJson<Duvida[]>('src/content/duvidas.json');
  const festas = lerJson<Festa[]>('src/content/festas.json');
  const fornecedores = lerJson<unknown[]>('src/content/fornecedores.json');
  const todas = [
    ...pendenciasDeCampos(villa),
    ...Object.values(ambientes).flatMap((a) => pendenciasDeCampos(Object.fromEntries(a.fatos.map((f, i) => [`${a.nome}, fato ${i + 1}`, f])))),
    ...pendenciasDeMidia(lerJson<Midia[]>(MANIFESTO), listarMidia()),
    ...pendenciasDeCampos(Object.fromEntries(duvidas.map((d) => [`Dúvida: ${d.pergunta}`, d.resposta]))),
    ...festas.flatMap((f): Pendencia[] => {
      const falta = faltaNaFesta(f);
      return falta.length ? [{ nivel: 'aviso', item: `Festa: ${f.nome}`, detalhe: `Fora do ar até ter ${falta.join(', ')}` }] : [];
    }),
  ];
  if (!fornecedores.length)
    todas.push({ nivel: 'aviso', item: 'Fornecedores', detalhe: 'A página só existe com alguém indicado pela Villa, com link e autorização' });
  return todas.sort((a, b) => Number(b.nivel === 'bloqueante') - Number(a.nivel === 'bloqueante'));
}

export function formatar(pendencias: Pendencia[]): string {
  const bloco = (nivel: Pendencia['nivel'], titulo: string) => {
    const lista = pendencias.filter((p) => p.nivel === nivel);
    return `${titulo} (${lista.length})\n${lista.map((p) => `  - ${p.item}\n      ${p.detalhe}`).join('\n')}`;
  };
  return `${bloco('bloqueante', 'BLOQUEANTES')}\n\n${bloco('aviso', 'AVISOS')}`;
}
