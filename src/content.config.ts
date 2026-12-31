import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

const campoTexto = z.object({
  v: z.string().nullable(),
  s: z.enum(['confirmado', 'aviso', 'bloqueante']),
  fonte: z.string(),
});

const avaliacoes = defineCollection({
  loader: file('src/content/avaliacoes.json'),
  schema: z.object({
    ordem: z.number(),
    nome: z.string(),
    contexto: z.string().optional(),
    trecho: z.string(),
    link: z.url(),
    lidoEm: z.iso.date(),
  }),
});

const festas = defineCollection({
  loader: file('src/content/festas.json'),
  schema: z.object({
    nome: z.string(),
    /** Caminhos dentro de src/assets. Alt e autor vêm do media.manifest.json. */
    fotos: z.array(z.string()).min(1),
    creditos: z.array(
      z.object({ funcao: z.enum(['decoração', 'flores', 'foto', 'filme']), nome: z.string(), link: z.url().optional() }),
    ),
  }),
});

const duvidas = defineCollection({
  loader: file('src/content/duvidas.json'),
  schema: z.object({ ordem: z.number(), pergunta: z.string(), resposta: campoTexto }),
});

const fornecedores = defineCollection({
  loader: file('src/content/fornecedores.json'),
  schema: z.object({
    nome: z.string(),
    servico: z.string(),
    link: z.url(),
    /** Onde está o ok do fornecedor para aparecer no site. */
    autorizacao: z.string(),
  }),
});

export const collections = { avaliacoes, festas, duvidas, fornecedores };
