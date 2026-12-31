import { villa } from '../config/villa.ts';
import { textos, type Idioma } from '../i18n/idiomas.ts';
import { publico, type Campo } from './campo.ts';
import { linkParaNumero, type Contexto } from './mensagem.ts';

/** Link de WhatsApp com número confirmado. No navegador, o montador usa linkParaNumero com o número que vem do HTML. */
export function linkWhatsApp(contexto: Contexto, linha: 'principal' | 'alternativa' = 'principal'): string {
  const numero = publico(linha === 'principal' ? villa.whatsapp : villa.whatsappAlternativo);
  if (!numero) throw new Error(`WhatsApp (${linha}) sem número confirmado em src/config/villa.ts`);
  return linkParaNumero(numero, contexto);
}

/** Em português, a visita é escolhida na página inicial. Nos outros idiomas, direto no WhatsApp, na língua de quem escreve. */
export function linkDeVisita(idioma: Idioma): string {
  return idioma === 'pt' ? '/#visita' : linkWhatsApp({ tipo: 'visita', abertura: textos(idioma).mensagemVisita });
}

/** Número só com dígitos e DDI vira texto brasileiro e link de ligação. */
export function telefone(campo: Campo<string>): { texto: string; link: string } | null {
  const n = publico(campo);
  const p = n?.match(/^55(\d{2})(\d{4,5})(\d{4})$/);
  if (!n) return null;
  if (!p) throw new Error(`Telefone fora do formato 55 + DDD + número: ${n}`);
  return { texto: `(${p[1]}) ${p[2]}-${p[3]}`, link: `tel:+${n}` };
}
