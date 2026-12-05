export const BUSINESS_ID = 'https://jimmyhada.com/#business';
export const SHARE_IMAGE = 'https://jimmyhada.com/jimmy-hada-social-preview.jpg';

export const PAGE_SEO = {
  home: {
    path: '/',
    ro: { title: 'Fotograf Nuntă Cluj-Napoca | Jimmy Hada Photography', description: 'Fotograf de nuntă și evenimente în Cluj-Napoca. Stil documentar, momente reale, disponibilitate limitată. Verifică data.' },
    en: { title: 'Wedding Photographer Cluj-Napoca | Jimmy Hada Photography', description: 'Documentary wedding and event photographer in Cluj-Napoca. Real moments, natural light and limited availability. Check your date.' },
  },
  portfolio: {
    path: '/portfolio',
    ro: { title: 'Portofoliu fotografie documentară | Jimmy Hada Cluj-Napoca', description: 'Descoperă portofoliul de fotografie documentară de nuntă și evenimente realizat de Jimmy Hada în Cluj-Napoca și în Transilvania.' },
    en: { title: 'Documentary Wedding Photography Portfolio | Jimmy Hada', description: 'Explore Jimmy Hada’s documentary wedding and event photography portfolio, photographed in Cluj-Napoca and across Transylvania.' },
  },
  experience: {
    path: '/experience',
    ro: { title: 'Experiența fotografiei de nuntă | Jimmy Hada', description: 'Descoperă cum experiența, pregătirea și o abordare discretă ajută nunta să se desfășoare firesc, fără presiunea unei ședințe foto.' },
    en: { title: 'The Wedding Photography Experience | Jimmy Hada', description: 'Discover how experience, thoughtful preparation and a discreet approach help your wedding unfold naturally, without the pressure of a photo shoot.' },
  },
  services: {
    path: '/services',
    ro: { title: 'Servicii fotografie de nuntă Cluj-Napoca | Jimmy Hada', description: 'Servicii de fotografie de nuntă în Cluj-Napoca, cu acoperire completă, galerie online privată și pachete începând de la 700 EUR.' },
    en: { title: 'Wedding Photography Services in Cluj-Napoca | Jimmy Hada', description: 'Wedding photography in Cluj-Napoca with full-day coverage, a private online gallery and packages starting from €700.' },
  },
  about: {
    path: '/about',
    ro: { title: 'Despre Jimmy Hada | Fotograf documentar de nuntă', description: 'Află mai multe despre Jimmy Hada și abordarea sa documentară, discretă și naturală în fotografia de nuntă.' },
    en: { title: 'About Jimmy Hada | Documentary Wedding Photographer', description: 'Get to know Jimmy Hada and his discreet, natural, documentary approach to wedding photography.' },
  },
  contact: {
    path: '/contact',
    ro: { title: 'Contact și disponibilitate | Jimmy Hada Photography', description: 'Verifică disponibilitatea lui Jimmy Hada pentru nunta sau evenimentul tău din Cluj-Napoca, Transilvania sau din România.' },
    en: { title: 'Contact & Wedding Availability | Jimmy Hada Photography', description: 'Check Jimmy Hada’s availability for your wedding or event in Cluj-Napoca, Transylvania or elsewhere in Romania.' },
  },
} as const;

export type MainPage = keyof typeof PAGE_SEO;
export function pageCanonical(page: MainPage): string {
  return `https://jimmyhada.com${PAGE_SEO[page].path}`;
}