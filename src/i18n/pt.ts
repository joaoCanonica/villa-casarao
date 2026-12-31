/** Textos em português, os originais. O tipo deles obriga cada tradução a ter tudo. */
export const pt = {
  pular: 'Pular para o conteúdo',
  topo: {
    principal: 'Principal',
    menu: 'Menu',
    montar: 'Montar a cerimônia',
    casa: 'A casa',
    festas: 'Festas',
    fornecedores: 'Fornecedores',
    duvidas: 'Dúvidas',
    marcarVisita: 'Marcar visita',
  },
  rodape: {
    telefone: 'Telefone',
    mapa: 'Ver no mapa',
    atendimento: 'Atendimento',
    paginas: 'Páginas',
    idiomas: 'Idiomas',
    privacidade: 'Privacidade',
    feito: 'Site feito pela WAXLO.',
  },
  credito: { foto: 'Foto de', filme: 'Imagem do filme de' },
  mensagemVisita: 'Olá! Vim pelo site da Villa Casarão e quero marcar uma visita.',
  casa: {
    titulo: 'Capela para casamento em Florianópolis: a casa | Villa Casarão',
    descricao: 'A capela de pedra, o casarão, a varanda, o coreto, o lago e a ponte da Villa Casarão, no Ribeirão da Ilha, em Florianópolis.',
    h1: 'A casa, canto por canto.',
    abertura: 'Para quem está longe e quer saber onde vai pisar. O espaço é aberto, então o tempo também é convidado.',
    cantos: 'Cantos da casa',
    hospedagem: 'Dormir na Villa',
    quartos: 'quartos',
    dormem: 'Pessoas que dormem lá',
    historia: 'A história da casa',
    incluso: 'O que está incluso',
    capacidade: 'Quantos cabem, sentados',
    cerimonia: 'Na cerimônia',
    festa: 'Na festa',
    fim: 'De perto é melhor.',
    fimTexto: 'Escolham o dia da visita. Se vocês estão longe, montem a cerimônia no site e conversem com a Villa por mensagem.',
  },
  fornecedores: {
    titulo: 'Fornecedores indicados pela Villa Casarão',
    descricao: 'Quem a Villa Casarão indica para casamentos no Ribeirão da Ilha, em Florianópolis.',
    h1: 'Quem a Villa indica.',
    abertura: 'Falem direto com cada um. Preço e agenda são com eles.',
  },
};

type Textos<T> = { [K in keyof T]: T[K] extends string ? string : Textos<T[K]> };
export type Dicionario = Textos<typeof pt>;
