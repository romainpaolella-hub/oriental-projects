/* KOH SAMUI ESTATE — données du site (contenu réel + placeholders "xx" à compléter) */

/* ===== Hero carrousel (accueil) =====
   4 slides vidéo : hero de marque Koh Samui Estate (fond vidéo nu, le wordmark
   "KOH SAMUI ESTATE" est superposé en HTML/CSS -> plein écran responsive mobile)
   puis 1 vidéo par programme.
   Poids vidéo (720p H.264, compressé le 02/09) :
   oriental 4,1 Mo · sea-view 7,4 Mo · eden 9,3 Mo · terra 6,8 Mo — total ~27 Mo. */
window.HERO = [
  {
    type: 'image',
    img: '/images/hidden-jungle/villa-ext-2.jpg',
    w: 1672, h: 941,
    kicker: 'Nouveau projet · Mae Nam',
    title: 'Hidden Jungle',
    sub: '17 villas privées au cœur de la jungle. Dès ฿4,89 M.',
    href: 'hidden-jungle/index.html',
    cta: 'Découvrir le programme'
  },
  {
    brand: true,
    type: 'video',
    src: '/videos/oriental-hero-background.mp4',
    poster: '/videos/poster-oriental.jpg',
    w: 1280, h: 720,
    href: 'index.html#programmes',
    cta: 'Découvrir nos programmes'
  },
  {
    type: 'video',
    src: '/videos/sea-view-villa-hero.mp4',
    poster: '/videos/poster-sea-view.jpg',
    w: 1344, h: 768,
    kicker: 'Programme neuf · Ban Tai',
    title: 'Villa Sea View',
    sub: "Quatre villas privées, une palmeraie, et la mer pour horizon.",
    href: 'sea-view/index.html',
    cta: 'Découvrir le programme'
  },
  {
    type: 'video',
    src: '/videos/eden-tropical-hero.mp4',
    poster: '/videos/poster-eden.jpg',
    w: 1344, h: 768,
    kicker: 'Programme neuf · Lipa Noi',
    badge: 'Construction en cours',
    title: 'Eden Tropical',
    sub: "Villas balinaises avec piscine privée, à 250 m de la plage.",
    href: 'eden-tropical/index.html',
    cta: 'Découvrir le programme'
  },
  {
    type: 'image',
    img: '/images/kalaya-residence/villa-ext-1.jpg',
    w: 1505, h: 847,
    kicker: 'Programme neuf · Mae Nam',
    badge: 'Sur plan',
    title: 'Kalaya Residence',
    sub: '10 villas avec piscine privée, à 400 m de la plage et de Lomprayah. Dès ฿7,7 M.',
    href: 'kalaya-residence/index.html',
    cta: 'Découvrir le programme'
  },
  {
    type: 'image',
    img: '/images/baan-lyla/villa-ext-5.jpg',
    w: 1736, h: 906,
    kicker: 'Programme neuf · Mae Nam',
    title: 'Baan Lyla',
    sub: '9 villas avec piscine et jardin tropical. Dès ฿7,9 M.',
    href: 'baan-lyla/index.html',
    cta: 'Découvrir le programme'
  }
];

/* ===== Encarts programmes (accueil, section #programmes) ===== */
window.PROJECTS = [
  {
    name: 'Hidden Jungle',
    zone: 'Mae Nam, Koh Samui',
    img: '/images/hidden-jungle/villa-ext-1.jpg',
    w: 1672, h: 941,
    status: 'plan',
    statusLabel: 'Sur plan',
    pitch: "17 villas privées avec piscine, au cœur de la nature tropicale de Mae Nam, près de la cascade Tan Rua et d'une zipline. Quatre modèles de 2 et 3 chambres, dès ฿4 890 000.",
    facts: ['17 villas', '85 à 129 m²', 'Piscine privée', 'dès ฿4,89 M'],
    href: 'hidden-jungle/index.html'
  },
  {
    name: 'Villa Sea View',
    zone: 'Ban Tai, Koh Samui',
    img: '/005-rw-mtfhziri-74yt.jpg',
    w: 1672, h: 941,
    status: 'plan',
    statusLabel: 'Sur plan',
    pitch: "Une collection confidentielle de quatre résidences privées avec piscine, au cœur d'une palmeraie face à la mer.",
    facts: ['04 villas', '494 à 667 m² de terrain', 'dès ฿8,9 M', 'Leasehold'],
    href: 'sea-view/index.html'
  },
  {
    name: 'Eden Tropical',
    zone: 'Lipa Noi, Koh Samui',
    img: '/hailuo_image_transform-this-architectura-mtfi13qu-ray0.jpg',
    w: 1280, h: 720,
    status: 'build',
    statusLabel: 'Construction en cours',
    pitch: "Des studios-villas avec piscine privée, entièrement aménagés et prêts à vivre, à seulement 250 mètres de la plage de Lipa Noi. Une adresse pensée pour conjuguer art de vivre tropical et potentiel locatif.",
    facts: ['2 typologies', '120 à 203 m²', 'dès ฿3,6 M', 'Leasehold'],
    href: 'eden-tropical/index.html'
  },
  {
    name: 'Kalaya Residence',
    zone: 'Mae Nam, Koh Samui',
    img: '/images/kalaya-residence/villa-ext-1.jpg',
    w: 1505, h: 847,
    status: 'plan',
    statusLabel: 'Sur plan',
    pitch: "10 villas privées de 2 et 3 chambres, chacune avec sa piscine privée, à 400 m de la plage et de l'embarcadère de Lomprayah, à Mae Nam.",
    facts: ['10 villas', '2 typologies', 'dès ฿7,7 M', 'Leasehold'],
    href: 'kalaya-residence/index.html'
  },
  {
    name: 'Baan Lyla',
    zone: 'Mae Nam, Koh Samui',
    img: '/images/baan-lyla/villa-ext-3.jpg',
    w: 1600, h: 777,
    status: 'plan',
    statusLabel: 'Sur plan',
    pitch: 'Des villas de plain-pied avec piscine privée et jardin tropical, à Mae Nam, à moins de 2 km de la route principale. Deux configurations de 2 et 3 chambres, en bail foncier de 30 ans.',
    facts: ['9 villas', '2 et 3 chambres', 'dès ฿7,9 M', 'Leasehold'],
    href: 'baan-lyla/index.html'
  }
];

/* ===== Villas clé en main disponibles (accueil, section #a-vendre) =====
   Chiffres confirmés dans "À fournir — Koh Samui Estate v3" (Tropical Golf, Villa 2).
   Photos réelles reçues le 27/08 (dossier "Villa en vente"). Fiche complète : voir
   villas-a-vendre/index.html. Villa 4 (même résidence) annoncée
   par le client comme arrivant bientôt à la vente — pas encore de photos/prix.
   Ocean 180 et Villa Aurora Signature ajoutées le 06/10/2026. */
window.DISPOS = [
  {
    name: 'Tropical Golf — Villa 2',
    img: '/images/tropical-golf-v2/hero-dusk.jpg',
    w: 1920, h: 1440,
    statusLabel: 'Disponible',
    specs: ['≈ 250 m² bâtis', 'Piscine 7,5 × 3,5 m', '3 ch. · 3 sdb', 'Bail exclusif de 30 Ans Leasehold'],
    price: 8300000,
    rentMonthly: 80000,
    href: 'villas-a-vendre/tropical-golf-villa-2.html'
  },
  {
    name: 'Villa Lilouana',
    img: '/images/villa-lilouana/hero-exterior.jpg',
    w: 1920, h: 1080,
    statusLabel: 'Disponible',
    specs: ['150 m² habitables', 'Piscine à débordement 8 × 3 m', '3 ch. · 3 sdb', 'Vendue avec société thaïlandaise'],
    price: 11900000,
    href: 'villas-a-vendre/villa-lilouana.html'
  },
  {
    name: 'Ocean 180',
    img: '/images/ocean-180/sea-view-pool.jpg',
    w: 1553, h: 794,
    statusLabel: 'Disponible',
    specs: ['221 m² habitables · 335 m² bâtis', 'Piscine à débordement 4 × 8 m', '3 ch. · 2 sdb · vue mer panoramique', 'Vendue meublée, avec société thaïlandaise'],
    price: 18900000,
    href: 'villas-a-vendre/ocean-180.html'
  },
  {
    name: 'Villa Aurora Signature',
    img: '/images/realisations/villa-aurora/06.jpg',
    w: 2000, h: 1332,
    statusLabel: 'Disponible',
    specs: ['1 000 m² habitables', '6 suites · piscine à débordement 16 m', 'Home cinéma, cave à vin, hammam, salle de sport', 'Exploitée en location saisonnière'],
    price: 129000000,
    href: 'villas-a-vendre/villa-aurora.html'
  }
];

/* ===== Réassurance (bandeau stats, section .stats) =====
   Seule la donnée "18 ans" est confirmée pour l'instant — le reste attend
   les chiffres du client (voir "À fournir — Koh Samui Estate v3", §1). */
window.STATS = [
  { n: '18', l: "Ans d'expérience" },
  { n: 'xx', l: 'Villas livrées' },
  { n: 'xx', l: 'Clients accompagnés' },
  { n: '3', l: 'Programmes en cours' }
];

/* ===== Réalisations (cartes villa, section #realisations) =====
   Quatre villas livrées à Koh Samui. Chaque carte renvoie vers sa page
   photos dédiée (realisations/<slug>.html). Photos client redimensionnées
   pour le web dans images/realisations/<slug>/NN.jpg (script import-realisations.ps1).
   Tropical Golf — Villa 2 réutilise les visuels web existants (images/tropical-golf-v2/)
   et sa page renvoie aussi vers la fiche de vente.
   - "zone" : quartier de Koh Samui à préciser avec le client (placeholder "Koh Samui").
   - "Tropical Golf" (3e carte) : villa distincte de la Villa 2 — nom exact à confirmer. */
window.REALISATIONS_VILLAS = [
  {
    slug: 'villa-aurora',
    name: 'Villa Aurora',
    zone: 'Koh Samui · Livrée',
    tag: 'Livrée',
    cover: '/images/realisations/villa-aurora/06.jpg',
    w: 2000, h: 1332,
    count: 14,
    blurb: 'Villa signature sur plusieurs niveaux : piscine à débordement, vue panoramique et home cinéma.',
    href: 'realisations/villa-aurora.html'
  },
  {
    slug: 'stella-del-mare',
    name: 'Stella Del Mare',
    zone: 'Koh Samui · Livrée',
    tag: 'Livrée',
    cover: '/images/realisations/stella-del-mare/01.jpg',
    w: 1600, h: 1199,
    count: 37,
    blurb: 'Villa contemporaine ouverte sur la mer, vaste terrasse et piscine à débordement adossée à la colline.',
    href: 'realisations/stella-del-mare.html'
  },
  {
    slug: 'tropical-golf',
    name: 'Tropical Golf',
    zone: 'Koh Samui · Livrée',
    tag: 'Livrée',
    cover: '/images/realisations/tropical-golf/19.jpg',
    w: 1600, h: 1200,
    count: 24,
    blurb: 'Villa de plain-pied, longue piscine et jardin paysagé planté de cocotiers.',
    href: 'realisations/tropical-golf.html'
  }
];
