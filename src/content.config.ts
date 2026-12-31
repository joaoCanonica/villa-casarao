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
    ordem: z.number(),
    nome: z.string(),
    /** Só o que dá para ver nas fotos. */
    texto: z.string(),
    /** Paleta do montador mais parecida, para o link "Montar com estas cores". */
    flores: z.enum(['coral', 'branco', 'rosa', 'azulejo']),
    /** Caminhos dentro de src/assets. Alt e autor vêm do media.manifest.json. As quatro primeiras vão para a página inicial. */
    fotos: z.array(z.string()).min(1),
    creditos: z.array(
      z.object({ funcao: z.enum(['decoração', 'flores', 'foto', 'filme']), nome: z.string(), link: z.url().optional() }),
    ),
    /** Onde está o ok do casal para o casamento ter página. O documento não vem para o repositório. */
    autorizacao: z.string().nullable(),
  }),
});

const duvidas = defineCollection({
  loader: file('src/content/duvidas.json'),
  schema: z.object({ ordem: z.number(), pergunta: z.string(), resposta: campoTexto, link: z.object({ href: z.string(), rotulo: z.string() }).optional() }),
});

const fornecedores = defineCollection({
  loader: file('src/content/fornecedores.json'),
  schema: z.object({
    nome: z.string(),
    servico: z.string(),
    /** O serviço nos outros idiomas. Sem isso, aparece em português. */
    servicoEm: z.object({ en: z.string(), es: z.string() }).partial().optional(),
    link: z.url(),
    /** Onde está o ok do fornecedor para aparecer no site. */
    autorizacao: z.string(),
  }),
});

export const collections = { avaliacoes, festas, duvidas, fornecedores };
