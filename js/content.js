/*
  ALL editable content of the site lives here.
  The admin page will later edit these same fields.
  - Texts: plain text only (no HTML).
  - Prices: numbers in reais (22 = R$ 22,00).
  - WhatsApp number: digits only, with country code (55) and area code (27).
*/
window.SITE_CONTENT = {
  restaurant: {
    name: "Restaurante Estação Araguaya",
    tagline: "Comida caseira feita em família, no coração de Araguaya."
  },

  hero: {
    kicker: "Araguaya · Marechal Floriano – ES",
    orderButton: "Faça seu pedido",
    infoButton: "Horário e endereço"
  },

  sobre: {
    eyebrow: "Desde 2006",
    title: "Nossa história",
    paragraphs: [
      "Tudo começou em 2006, quando abrimos uma lanchonete aqui em Araguaya.",
      "Em 2014, demos um passo maior e abrimos o restaurante, com buffet de comida caseira feita com carinho todos os dias. Em 2020, decidimos fechar a lanchonete e nos dedicar só ao restaurante.",
      "Hoje servimos buffet e marmitas para retirada ou entrega, sempre com aquele sabor de comida feita em casa. Sejam bem-vindos à nossa mesa!"
    ]
  },

  buffet: {
    eyebrow: "Comida caseira",
    title: "Nosso buffet",
    paragraphs: [
      "Um buffet variado de comida caseira: arroz, feijão, carnes, polenta, massas, saladas fresquinhas e muito mais.",
      "Venha almoçar com a gente em um ambiente simples, acolhedor e familiar."
    ]
  },

  marmitas: {
    eyebrow: "Para levar",
    title: "Marmitas",
    intro: "Monte sua marmita do seu jeito: retire no restaurante ou receba em casa.",
    included: "Todas vêm com arroz e macarrão",
    orderModes: "Retirada no restaurante ou entrega."
  },

  araguaya: {
    eyebrow: "Nossa vila",
    title: "Araguaya",
    paragraphs: [
      "Araguaya é uma vila tranquila de Marechal Floriano, nas montanhas do Espírito Santo, com forte herança italiana.",
      "A antiga estação de trem é um dos símbolos da vila e dá nome ao nosso restaurante. Vale a pena passear, conhecer a estação e tirar uma foto no letreiro “Eu ❤ Araguaya”."
    ]
  },

  hours: {
    eyebrow: "Venha nos visitar",
    title: "Horário e localização",
    schedule: [
      { days: "Segunda a sexta", time: "11h às 14h" },
      { days: "Sábados, domingos e feriados", time: "11h às 14h30" }
    ]
  },

  address: {
    line: "Rua Preste, 242, Araguaya, Marechal Floriano – ES",
    mapsQuery: "Rua Preste, 242, Araguaya, Marechal Floriano - ES"
  },

  contact: {
    whatsappNumber: "5527999951668",
    whatsappDisplay: "(27) 99995-1668",
    instagramHandle: "@restauranteestacaoaraguaya",
    instagramUrl: "https://www.instagram.com/restauranteestacaoaraguaya/"
  },

  prices: {
    mediaCaldo: 22,
    mediaTropeiro: 25,
    grandeCaldo: 25,
    grandeTropeiro: 30
  },

  menu: {
    meats: ["boi assado", "costela de porco", "peito de frango", "frango assado"],
    frituras: ["batata frita", "banana frita"],
    saladas: ["alface", "repolho", "seleta de legumes", "maionese"],

    // Adicionais: optional, per marmita, each at most once. Price in reais.
    extras: [
      { name: "Peixe frito", price: 4 },
      { name: "Linguiça de porco caseira (2 unid.)", price: 4 },
      { name: "Ovo frito", price: 3 },
      { name: "Macarrão caseiro", price: 2 },
      { name: "Lasanha", price: 5 },
      { name: "Salada de maçã", price: 2 }
    ],

    // Bebidas: optional, for the whole order. Price in reais.
    drinks: [
      { name: "Suco natural 500ml", price: 20, flavors: ["Laranja", "Manga", "Acerola", "Graviola", "Maracujá", "Goiaba"] },
      { name: "Refrigerante lata", price: 8, flavors: ["Coca-Cola", "Guaraná", "Fanta Laranja", "Fanta Uva", "Sprite"] },
      { name: "Refrigerante 600ml", price: 10, flavors: ["Guaraná", "Coca-Cola"] },
      { name: "Refrigerante 2L", price: 18, flavors: ["Guaraná Antarctica", "Guaraná Kuat", "Coca-Cola"] }
    ]
  },

  pickup: {
    firstTime: "11:00",
    lastTime: "14:30",
    stepMinutes: 15,
    note: "Pedidos de segunda a sexta até 14h; fins de semana e feriados até 14h30."
  },

  // Entrega: areas and fee in reais (0 = grátis).
  // Names starting with "Até" read as "até o campo..."; others as "em Araguaya".
  delivery: {
    areas: [
      { name: "Araguaya", fee: 0 },
      { name: "Até o campo de Santa Maria", fee: 3 }
    ]
  },

  photos: {
    hero: {
      file: "images/hero.webp",
      alt: "Fachada do Restaurante Estação Araguaya, com mesas ao ar livre na rua da vila"
    },
    sobre: {
      file: "images/sobre.webp",
      alt: "Prato de comida caseira sobre a toalha xadrez vermelha e branca do restaurante"
    },
    buffetPolenta: {
      file: "images/buffet-polenta.webp",
      alt: "Panela de polenta mole no buffet",
      caption: "Polenta mole"
    },
    buffetSaladas: {
      file: "images/buffet-saladas.webp",
      alt: "Travessas de saladas, legumes e massas no buffet",
      caption: "Saladas e acompanhamentos"
    },
    marmita: {
      file: "images/marmita.webp",
      alt: "Prato servido com macarrão, carnes e salada de repolho"
    },
    vilaEstacao: {
      file: "images/vila-estacao.webp",
      alt: "Relógio antigo em frente à antiga estação de trem de Araguaya",
      caption: "A antiga estação"
    },
    vilaEuAmo: {
      file: "images/vila-eu-amo-araguaya.webp",
      alt: "Letreiro “Eu amo Araguaya” ao lado dos trilhos do trem",
      caption: "Eu ❤ Araguaya"
    },
    // Family photo (Sobre section). Empty "file" hides it.
    family: {
      file: "images/foto-familia.webp",
      alt: "Glaucia, Fabiano e David, de camisetas vermelhas com detalhes verdes do restaurante, sorrindo lado a lado no salão, com cortinas brancas e toalhas xadrez vermelhas ao fundo",
      caption: "Glaucia e Fabiano, os proprietários, com o filho David"
    }
  }
};
