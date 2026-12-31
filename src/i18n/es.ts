import type { Traducao } from './traducao.ts';

/** RASCUNHO. Só vai ao ar com `revisao` preenchida em idiomas.ts. */
export const es: Traducao = {
  textos: {
    pular: 'Saltar al contenido',
    topo: {
      principal: 'Principal',
      menu: 'Menú',
      montar: 'Armar la ceremonia',
      casa: 'La casa',
      festas: 'Bodas',
      fornecedores: 'Proveedores',
      duvidas: 'Preguntas',
      marcarVisita: 'Reservar visita',
    },
    rodape: {
      telefone: 'Teléfono',
      mapa: 'Ver en el mapa',
      atendimento: 'Atención',
      paginas: 'Páginas',
      idiomas: 'Idiomas',
      privacidade: 'Privacidad (en portugués)',
      feito: 'Sitio hecho por WAXLO.',
    },
    credito: { foto: 'Foto de', filme: 'Imagen de la película de' },
    mensagemVisita: '¡Hola! Llegué por el sitio de Villa Casarão y quiero reservar una visita.',
    casa: {
      titulo: 'La casa: capilla, casona, glorieta y lago en Villa Casarão',
      descricao: 'La capilla de piedra, la casona, la galería, la glorieta, el lago y el puente de Villa Casarão, en Ribeirão da Ilha, Florianópolis, Brasil.',
      h1: 'La casa, rincón por rincón.',
      abertura: 'Para quienes están lejos y quieren saber dónde van a pisar. El espacio es abierto, así que el clima también está invitado.',
      cantos: 'Rincones de la casa',
      hospedagem: 'Dormir en la Villa',
      quartos: 'habitaciones',
      dormem: 'Personas que pueden dormir allí',
      historia: 'La historia de la casa',
      incluso: 'Qué está incluido',
      capacidade: 'Cuántos caben, sentados',
      cerimonia: 'En la ceremonia',
      festa: 'En la fiesta',
      fim: 'De cerca es mejor.',
      fimTexto: 'Elijan el día de la visita. Si están lejos, conversen con la Villa por mensaje.',
    },
    fornecedores: {
      titulo: 'Proveedores recomendados por Villa Casarão',
      descricao: 'A quiénes recomienda Villa Casarão para bodas en Ribeirão da Ilha, Florianópolis, Brasil.',
      h1: 'A quiénes recomienda la Villa.',
      abertura: 'Hablen directamente con cada uno. Precio y agenda son con ellos.',
    },
  },
  ambientes: {
    capela: {
      nome: 'La capilla',
      alt: 'Puerta verde de la capilla de piedra, abierta hacia los bancos, el jardín y la bahía',
      fatos: ['Pared de piedra y puerta de madera verde, en arco.', 'Con la puerta abierta, la vista pasa por los bancos y el jardín y llega a la bahía.'],
    },
    casarao: {
      nome: 'La casona',
      alt: 'Casona blanca de puerta azul entre los árboles',
      fatos: ['Pared blanca, esquinas naranjas y puerta azul.', 'El camino hasta ella pasa bajo los árboles.'],
    },
    varanda: {
      nome: 'La galería',
      alt: 'Paso de piedra junto a la pared naranja y las ventanas de la casona',
      fatos: ['Piso de piedra, a lo largo de las ventanas de la casona.', 'Una parte tiene techo. La otra es a cielo abierto.'],
    },
    coreto: {
      nome: 'La glorieta',
      alt: 'Escalinata de piedra que sube hasta la glorieta blanca',
      fatos: ['Está en lo alto de una escalinata de piedra. Con tacos, suban con calma.', 'El agua aparece en el horizonte, a la izquierda de quien sube.'],
    },
    lago: {
      nome: 'El lago',
      alt: 'Lago con la casona al fondo, entre los árboles',
      fatos: ['Está en la parte baja del césped, frente a la casona.', 'La orilla es de plantas. Con niños pequeños, quédense cerca.'],
    },
    ponte: {
      nome: 'El puente',
      alt: 'Puente de ladrillo con balaustres blancos entre los árboles',
      fatos: ['Piso de ladrillo y balaustres blancos a ambos lados.', 'Pasa entre los árboles, con un farol a cada lado de la entrada.'],
    },
  },
  daVilla: { atendimento: 'solo con cita previa', hospedagem: null, historia: null, incluso: null },
};
