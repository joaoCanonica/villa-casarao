export type Contagem = Record<string, number>;
export type Resumo = { desde: string; ate: string; etapas: Contagem; origem: Contagem; mes: Contagem; hora: Contagem; flor: Contagem; gente: Contagem };

/** Nomes na ordem em que aparecem. Zero também aparece: mês sem procura é informação. */
export const QUADROS: { campo: Exclude<keyof Resumo, 'desde' | 'ate'>; titulo: string; nomes: Record<string, string> }[] = [
  {
    campo: 'etapas',
    titulo: 'Da porta à conversa',
    nomes: { porta_aberta: 'Abriram a porta', montador_iniciado: 'Montaram', convite_baixado: 'Baixaram a imagem', whatsapp: 'Chamaram no WhatsApp' },
  },
  {
    campo: 'mes',
    titulo: 'Mês do casamento',
    nomes: {
      1: 'Janeiro', 2: 'Fevereiro', 3: 'Março', 4: 'Abril', 5: 'Maio', 6: 'Junho',
      7: 'Julho', 8: 'Agosto', 9: 'Setembro', 10: 'Outubro', 11: 'Novembro', 12: 'Dezembro',
    },
  },
  { campo: 'hora', titulo: 'Horário', nomes: { manha: '11h', tarde: '15h', ocaso: 'Pôr do sol' } },
  { campo: 'flor', titulo: 'Flores', nomes: { coral: 'Coral', branco: 'Brancas', rosa: 'Rosa', azulejo: 'Azul e branco' } },
  { campo: 'gente', titulo: 'Convidados', nomes: { 'ate-50': 'Até 50', '51-100': '51 a 100', '101-150': '101 a 150', 'mais-de-150': 'Mais de 150' } },
  {
    campo: 'origem',
    titulo: 'De onde chamaram',
    nomes: { montador: 'Montador', visita: 'Marcar visita', duvidas: 'Dúvidas', topo: 'Topo do site', rodape: 'Rodapé', outra: 'Outro lugar' },
  },
];

/** Só no `pnpm dev`, em /painel?exemplo. */
export const EXEMPLO: Resumo = {
  desde: '2027-01-01',
  ate: '2027-03-31',
  etapas: { porta_aberta: 1240, montador_iniciado: 610, convite_baixado: 94, montador_mudou: 2100, whatsapp: 71 },
  origem: { montador: 48, visita: 15, duvidas: 3, rodape: 5 },
  mes: { 3: 4, 4: 6, 5: 7, 9: 6, 10: 11, 11: 8, 12: 2 },
  hora: { manha: 9, tarde: 21, ocaso: 18 },
  flor: { coral: 19, branco: 14, rosa: 10, azulejo: 5 },
  gente: { 'ate-50': 6, '51-100': 27, '101-150': 15 },
};
