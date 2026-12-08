// Remove the example records before launch. Add only confirmed dates and links.
const sweatshirt = {
  title: 'Loa Sudadera',
  description: 'Sudadera con el nombre de la compañía.',
  image: './assets/loa-suadera.jpeg',
  gallery: [
    { src: './assets/loa-camisa.jpeg', title: 'Loa Camisa' },
    { src: './assets/loa-camisa-promo.jpeg', title: 'Loa Camisa' },
    { src: './assets/loa-camisa-promo-2.jpeg', title: 'Loa Camisa' }
  ]
};

export const merchandise = [sweatshirt];

export const events = [
  {
    title: 'Producción 2027',
    carouselOrder: 4,
    category: 'Teatro',
    poster: 'curtain',
    posterImage: 'https://images.squarespace-cdn.com/content/v1/565eff64e4b04e948f73ad71/1454194257762-0KSSTHMDCWDJPJVLY3AL/WEB.HEIGHTS.05+edit.jpg?format=1000w'
  },
  {
    title: 'Un Sueño de Navidad',
    carouselOrder: 1,
    category: 'Teatro',
    poster: 'improv',
    posterImage: './assets/pastorela-poster.jpg',
    date: '2026-12-17',
    endDate: '2026-12-18',
    venue: 'Mercado Cine Curto',
    url: 'https://www.facebook.com/events/1676267397273880',
    linkLabel: 'Ver evento en Facebook'
  },
  {
    title: 'Pop Divas',
    category: 'Show',
    carouselOrder: 3,
    posterImage: './assets/pop-divas-clean.jpeg'
  }
];

export const videos = [
  { title: 'Ver video en YouTube', youtubeId: 'legwGlunrrg' }
];
export const raffles = [
  {
    title: 'Apoya a Loa',
    carouselOrder: 2,
    description: 'Con tu boleto ayudas en la producción del siguiente musical.',
    posterImage: './assets/rifa-1.jpeg'
  }
];

export const socials = {
  Instagram: 'https://www.instagram.com/loateatro/',
  TikTok: 'https://www.tiktok.com/@loateatro',
  Facebook: 'https://www.facebook.com/profile.php?id=61584849901008'
};
