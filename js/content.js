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
      "Tudo começou em 2006, quando Glaucia Christo e Fabiano Krebel abriram uma pequena lanchonete de hambúrguer e cachorro-quente aqui em Araguaya.",
      "Em 2014, a família deu um passo maior e abriu o restaurante, com buffet de comida caseira feita com carinho todos os dias. Em 2020, a lanchonete fechou as portas e toda a nossa dedicação passou a ser o restaurante.",
      "Hoje servimos buffet e marmitas para retirada, sempre com aquele sabor de comida feita em casa. Seja bem-vindo à nossa mesa!"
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
    intro: "Monte sua marmita do seu jeito e retire no restaurante.",
    included: "Todas vêm com arroz e macarrão",
    pickupOnly: "Somente retirada no restaurante."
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
    line: "Rua Prest, 242, Araguaya, Marechal Floriano – ES",
    mapsQuery: "Rua Prest, 242, Araguaya, Marechal Floriano - ES"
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
    saladas: ["alface", "repolho", "seleta de legumes", "maionese"]
  },

  pickup: {
    firstTime: "11:00",
    lastTime: "14:30",
    stepMinutes: 15,
    note: "Retirada de segunda a sexta até 14h; fins de semana e feriados até 14h30."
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
    // Family photo: leave "file" empty until the photo is ready.
    family: {
      file: "",
      alt: "Glaucia, Fabiano e David",
      caption: "Glaucia, Fabiano e David"
    }
  }
};
