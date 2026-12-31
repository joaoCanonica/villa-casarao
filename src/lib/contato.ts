import { villa } from '../config/villa.ts';
import { publico, type Campo } from './campo.ts';

export type Montagem = {
  a: string;
  b: string;
  /** Data por extenso. Vazia enquanto o casal não escolher. */
  data: string;
  hora: 'manha' | 'tarde' | 'ocaso';
  flor: 'coral' | 'branco' | 'rosa' | 'azulejo';
  caminho: 'arranjos' | 'petalas' | 'tudo';
  arco: boolean;
  tecido: boolean;
  luzes: boolean;
  gente: number;
};

export type Contexto =
  | { tipo: 'visita'; dia?: string; periodo?: string; pessoas?: string }
  | { tipo: 'montador'; montagem: Montagem; link?: string }
  | { tipo: 'duvida'; pergunta?: string };

const HORA = { manha: '11h', tarde: '15h', ocaso: 'pôr do sol' } as const;
const FLOR = { coral: 'coral', branco: 'brancas', rosa: 'rosa', azulejo: 'azul e branco' } as const;
const CAMINHO = { arranjos: 'arranjos', petalas: 'pétalas', tudo: 'arranjos e pétalas' } as const;

function mensagem(c: Contexto): string {
  if (c.tipo === 'visita') {
    const linhas = [
      c.dia && `• Dia: ${c.dia}`,
      c.periodo && `• Período: ${c.periodo}`,
      c.pessoas && `• Quantas pessoas vêm: ${c.pessoas}`,
    ].filter(Boolean);
    return ['Olá! Vim pelo site da Villa Casarão e quero marcar uma visita.', ...linhas].join('\n');
  }
  if (c.tipo === 'duvida') {
    return `Olá! Vim pelo site da Villa Casarão e tenho uma dúvida${c.pergunta ? `: ${c.pergunta}` : '.'}`;
  }
  const m = c.montagem;
  const nomes = m.a && m.b ? `Somos ${m.a} e ${m.b}. ` : '';
  const detalhes = [m.arco && 'arco de flores', m.tecido && 'tecidos', m.luzes && 'luzes'].filter(Boolean);
  return [
    `Olá! ${nomes}Montamos nossa cerimônia no site da Villa Casarão:`,
    `• Data: ${m.data || 'a escolher'}`,
    `• Horário: ${HORA[m.hora]}`,
    `• Flores: ${FLOR[m.flor]}`,
    `• Corredor: ${CAMINHO[m.caminho]}`,
    `• Detalhes: ${detalhes.join(', ') || 'nenhum'}`,
    `• Convidados: ${m.gente}`,
    'Queremos marcar uma visita.',
    ...(c.link ? [c.link] : []),
  ].join('\n');
}

/** Única função do site que monta link de WhatsApp. */
export function linkWhatsApp(contexto: Contexto, linha: 'principal' | 'alternativa' = 'principal'): string {
  const numero = publico(linha === 'principal' ? villa.whatsapp : villa.whatsappAlternativo);
  if (!numero) throw new Error(`WhatsApp (${linha}) sem número confirmado em src/config/villa.ts`);
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem(contexto))}`;
}

/** Número só com dígitos e DDI vira texto brasileiro e link de ligação. */
export function telefone(campo: Campo<string>): { texto: string; link: string } | null {
  const n = publico(campo);
  const p = n?.match(/^55(\d{2})(\d{4,5})(\d{4})$/);
  if (!n) return null;
  if (!p) throw new Error(`Telefone fora do formato 55 + DDD + número: ${n}`);
  return { texto: `(${p[1]}) ${p[2]}-${p[3]}`, link: `tel:+${n}` };
}
