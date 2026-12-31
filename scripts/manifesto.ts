/** Sincroniza media.manifest.json com os arquivos do disco. Nunca apaga o que alguém preencheu. */
import { existsSync, writeFileSync } from 'node:fs';
import { MANIFESTO, lerJson, listarMidia, type Midia } from '../src/lib/pendencias.ts';

const atual = existsSync(MANIFESTO) ? lerJson<Midia[]>(MANIFESTO) : [];
const porArquivo = new Map(atual.map((m) => [m.arquivo, m]));
const noDisco = listarMidia();

const vazio = {
  origem: null,
  autor: null,
  autorizacao: null,
  pessoaIdentificavel: null,
  autorizacaoImagem: null,
  alt: null,
} satisfies Omit<Midia, 'arquivo'>;

const novos = noDisco.filter((a) => !porArquivo.has(a));
const sumidos = atual.filter((m) => !noDisco.includes(m.arquivo));
const final = [...atual, ...novos.map((arquivo): Midia => ({ arquivo, ...vazio }))].sort((a, b) =>
  a.arquivo.localeCompare(b.arquivo),
);

writeFileSync(MANIFESTO, `${JSON.stringify(final, null, 2)}\n`);
console.log(`${final.length} registros, ${novos.length} novos.`);
for (const n of novos) console.log(`  novo: ${n}`);
for (const s of sumidos) console.warn(`  sem arquivo no disco: ${s.arquivo} (remova à mão se for o caso)`);
