import type { Traducao } from './traducao.ts';

/** RASCUNHO. Só vai ao ar com `revisao` preenchida em idiomas.ts. */
export const en: Traducao = {
  textos: {
    pular: 'Skip to content',
    topo: {
      principal: 'Main',
      menu: 'Menu',
      montar: 'Design your ceremony',
      casa: 'The house',
      festas: 'Weddings',
      fornecedores: 'Vendors',
      duvidas: 'Questions',
      marcarVisita: 'Book a visit',
    },
    rodape: {
      telefone: 'Phone',
      mapa: 'See on the map',
      atendimento: 'Visits',
      paginas: 'Pages',
      idiomas: 'Languages',
      privacidade: 'Privacy (in Portuguese)',
      feito: 'Site by WAXLO.',
    },
    credito: { foto: 'Photo by', filme: 'Still from a film by' },
    mensagemVisita: 'Hello! I found you through the Villa Casarão website and would like to book a visit.',
    casa: {
      titulo: 'The house: chapel, manor, bandstand and lake at Villa Casarão',
      descricao: 'The stone chapel, the house, the veranda, the bandstand, the lake and the bridge at Villa Casarão, in Ribeirão da Ilha, Florianópolis, Brazil.',
      h1: 'The house, corner by corner.',
      abertura: 'For those far away who want to know the ground they will stand on. It is an open-air venue, so the weather is a guest too.',
      cantos: 'Corners of the house',
      hospedagem: 'Staying at the Villa',
      quartos: 'bedrooms',
      dormem: 'Guests who can sleep there',
      historia: 'The story of the house',
      incluso: 'What is included',
      capacidade: 'How many guests, seated',
      cerimonia: 'At the ceremony',
      festa: 'At the party',
      fim: 'It is better up close.',
      fimTexto: 'Pick a day to visit. If you are far away, talk to the Villa by message.',
    },
    fornecedores: {
      titulo: 'Vendors recommended by Villa Casarão',
      descricao: 'Wedding vendors recommended by Villa Casarão, in Ribeirão da Ilha, Florianópolis, Brazil.',
      h1: 'Who the Villa recommends.',
      abertura: 'Talk to each of them directly. Prices and dates are up to them.',
    },
  },
  ambientes: {
    capela: {
      nome: 'The chapel',
      alt: 'Green door of the stone chapel, open to the benches, the garden and the bay',
      fatos: ['Stone walls and an arched green wooden door.', 'With the door open, the view runs past the benches and the garden to the bay.'],
    },
    casarao: {
      nome: 'The house',
      alt: 'White house with a blue door among the trees',
      fatos: ['White walls, orange corners and a blue door.', 'The path up to it runs under the trees.'],
    },
    varanda: {
      nome: 'The veranda',
      alt: 'Stone walkway beside the orange wall and the windows of the house',
      fatos: ['Stone floor, along the windows of the house.', 'One part is covered. The other is open to the sky.'],
    },
    coreto: {
      nome: 'The bandstand',
      alt: 'Stone steps leading up to the white bandstand',
      fatos: ['It sits at the top of a stone staircase. In heels, take it slowly.', 'The water shows on the horizon, to the left as you climb.'],
    },
    lago: {
      nome: 'The lake',
      alt: 'Lake with the house in the background, among the trees',
      fatos: ['It lies at the bottom of the lawn, facing the house.', 'The edge is planted. With small children, stay close.'],
    },
    ponte: {
      nome: 'The bridge',
      alt: 'Brick bridge with white balusters among the trees',
      fatos: ['Brick floor and white balusters on both sides.', 'It runs between the trees, with a lamp post on each side of the entrance.'],
    },
  },
  daVilla: { atendimento: 'by appointment only', hospedagem: null, historia: null, incluso: null },
};
