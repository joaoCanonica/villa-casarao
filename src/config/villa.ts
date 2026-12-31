import type { Campo } from '../lib/campo.ts';

type Endereco = { rua: string; numero: string; bairro: string; cidade: string; uf: string; cep: string };
type Google = { nota: number; total: number; lidoEm: string; link: string };
type Hospedagem = { descricao: string; quartos: number | null; pessoas: number };

const campo = <T>(c: Campo<T>): Campo<T> => c;

export const villa = {
  nome: campo<string>({ v: 'Villa Casarão', s: 'confirmado', fonte: 'Briefing' }),
  endereco: campo<Endereco>({
    v: {
      rua: 'Rod. Baldicero Filomeno',
      numero: '11789',
      bairro: 'Ribeirão da Ilha',
      cidade: 'Florianópolis',
      uf: 'SC',
      cep: '88064-002',
    },
    s: 'confirmado',
    fonte: 'Briefing',
  }),

  // Telefones só com dígitos, com DDI. O link do WhatsApp sai de src/lib/contato.ts.
  whatsapp: campo<string>({ v: '5548991520918', s: 'confirmado', fonte: 'Briefing e Instagram' }),
  whatsappAlternativo: campo<string>({ v: '5548992098800', s: 'confirmado', fonte: 'Instagram @villa_casarao' }),
  telefoneFixo: campo<string>({ v: '554832364251', s: 'confirmado', fonte: 'Ficha no Google Maps' }),
  instagram: campo<string>({
    v: 'https://www.instagram.com/villa_casarao/',
    s: 'confirmado',
    fonte: 'Investigação de 30/12/2026',
  }),
  atendimento: campo<string>({ v: 'só com hora marcada', s: 'confirmado', fonte: 'Pacote de prompts, prompt 5' }),
  google: campo<Google>({
    v: {
      nota: 4.8,
      total: 399,
      lidoEm: '2026-12-30',
      link: 'https://www.google.com/maps/search/?api=1&query=Villa+Casar%C3%A3o+Ribeir%C3%A3o+da+Ilha',
    },
    s: 'confirmado',
    fonte: 'Google Maps, lido em 30/12/2026. Texto com data e link, nunca AggregateRating',
  }),

  // Bloqueantes: sem resposta da Villa o site não vai ao ar.
  // O valor preenchido aqui é provisório: só aparece na apresentação, marcado "A confirmar com a Villa".
  capacidade: campo<{ cerimonia: number; festa: number }>({
    v: { cerimonia: 150, festa: 150 },
    s: 'bloqueante',
    fonte: 'Quantos convidados cabem sentados, na cerimônia e na festa. Um guia de 2026 fala em 150, a Villa não confirmou',
  }),
  incluso: campo<string[]>({
    v: [
      'Capela de pedra, casarão e jardim',
      'Salão interno e área externa para a tenda',
      'Estacionamento',
      'Por conta de vocês: comida, bar, decoração, som, luz e cerimonial',
    ],
    s: 'bloqueante',
    fonte: 'O que está incluso no espaço e o que o casal contrata por fora. Lista provisória, de um resumo de busca trazido em 31/12/2026, sem conferir na fonte',
  }),
  hospedagem: campo<Hospedagem>({
    v: { descricao: 'Dá para passar o fim de semana do casamento na Villa.', quartos: null, pessoas: 12 },
    s: 'bloqueante',
    fonte: 'As 12 pessoas vêm de um guia de cerca de oito anos atrás (mariee.com.br), lido só pelo resumo da busca. Fontes em conflito: casa de apoio, pousada, cabanas, chalés. Pedir descrição, quartos e quantas pessoas dormem',
  }),

  // Avisos: ficam fora da página até a resposta chegar.
  prepararNaCasa: campo<string>({
    v: 'Vocês se arrumam aqui mesmo, cada um no seu espaço, com a família por perto.',
    s: 'aviso',
    fonte: 'Texto do protótipo para a primeira janela, sem fonte. Confirmar se o casal se arruma na Villa e em quantos espaços',
  }),
  fotoDaHospedagem: campo<string>({
    v: null,
    s: 'aviso',
    fonte: 'Não há foto boa dos quartos nem dos chalés. Pedir em alta, vazios, com o nome de quem fotografou',
  }),
  historia: campo<{ ano: string; texto: string }>({
    v: null,
    s: 'aviso',
    fonte: 'Só com documento e com o aval da Villa',
  }),
  planoDeChuva: campo<string>({
    v: 'A área da cerimônia tem cobertura transparente. Se o tempo fechar de vez, o salão ao lado do casarão é o plano B.',
    s: 'aviso',
    fonte: 'Texto do protótipo. Confirmar com a Villa: cobertura fixa ou contratada, se a tenda fecha, onde fica o salão',
  }),
  protecaoDoVento: campo<string>({ v: null, s: 'aviso', fonte: 'Perguntar à Villa sobre fechamento lateral e aquecedor' }),
  distanciaAeroporto: campo<string>({
    v: null,
    s: 'aviso',
    fonte: 'Fontes em conflito: 12 minutos ou 15 km. Medir',
  }),
  musicaAte: campo<string>({ v: null, s: 'aviso', fonte: 'Até que horas pode ter música' }),
  cachorro: campo<boolean>({ v: null, s: 'aviso', fonte: 'Pode levar cachorro?' }),
  medicao: campo<{ url: string; chave: string }>({
    v: null,
    s: 'aviso',
    fonte: 'Projeto no Supabase com supabase/migrations aplicado: url (https://...supabase.co) e chave publicável. Sem isso o site não conta nada',
  }),
  responsavelPelosDados: campo<{ nome: string; cnpj: string }>({
    v: null,
    s: 'aviso',
    fonte: 'Razão social e CNPJ da Villa, para a página de privacidade',
  }),
  dominio: campo<string>({ v: null, s: 'aviso', fonte: 'Endereço do site. Sem ele não há canonical nem sitemap' }),
};
