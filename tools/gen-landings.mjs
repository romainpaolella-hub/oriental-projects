/*
 * Générateur des pages d'atterrissage « acheter une villa à Koh Samui » (par quartier et par budget), FR + EN.
 *
 *   node tools/gen-landings.mjs            (depuis la racine du dépôt oriental-projects)
 *
 * Les prix, surfaces et statuts sont ÉCRITS DANS LE HTML : après tout changement de prix, de statut ou de
 * disponibilité dans Sanity (ou sur les fiches), mettre à jour le catalogue CATALOG ci-dessous puis relancer le script.
 * Le script compare aussi le catalogue aux données Sanity publiques (lecture seule) et signale les écarts.
 *
 * Il écrit : public/acheter-villa-koh-samui/*.html, public/en/buy-villa-koh-samui/*.html,
 *            public/css/landing.css, public/images/selection/*.jpg (vignettes), les entrées de public/sitemap.xml
 *            et la section des pages d'atterrissage de public/llms.txt (entre marqueurs).
 * Ne contient aucun secret. Ne jamais mentionner Oriental Construction ni « 18 ans » sur ces pages.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUB = path.join(ROOT, 'public');
const SITE = 'https://kohsamuiestate.com';
const TODAY = process.env.LANDING_DATE || new Date().toISOString().slice(0, 10);
const MONTHS = { fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };
const [Y, M, D] = TODAY.split('-').map(Number);
const dateTxt = { fr: `${D} ${MONTHS.fr[M - 1]} ${Y}`, en: `${MONTHS.en[M - 1]} ${D}, ${Y}` };

const NB = '\u00a0';
const thb = (n, l) => (l === 'fr' ? '฿' + n.toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g, NB) : '฿' + n.toLocaleString('en-US'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ------------------------------------------------------------------ catalogue (vérifié sur les fiches et Sanity) */
const H = (fr, en) => ({ fr, en });
const CATALOG = {
  'terra-mare': {
    name: 'Terra Mare', zone: 'bophut', kind: 'plan', price: 7700000, lots: true,
    zoneLabel: H('Bophut', 'Bophut'), badge: H('Sur plan', 'Off-plan'),
    type: H('12 villas de 2 et 3 chambres', '12 villas, 2 and 3 bedrooms'),
    surface: H('102 m² (2 ch.) · 130 m² (3 ch.) intérieurs', '102 sqm (2-bed) · 130 sqm (3-bed) interior'),
    priceText: H(`dès ${thb(7700000, 'fr')} (2 ch.) · ${thb(9300000, 'fr')} (3 ch.)`, `from ${thb(7700000, 'en')} (2-bed) · ${thb(9300000, 'en')} (3-bed)`),
    facts: { fr: ['Piscine privée d’environ 3 × 10 m', 'Parcelles de 300 à 400 m²', 'Bail foncier de 30 ans', 'À 200 m de la plage'], en: ['Private pool of about 3 × 10 m', 'Plots of 300 to 400 sqm', '30-year land lease', '200 m from the beach'] },
    blurb: H('Douze villas individuelles, à 200 m de la plage de Bophut.', 'Twelve detached villas, 200 m from Bophut beach.'),
    href: H('/terra-mare/', '/en/terra-mare/index.html'), img: 'terra-mare/ext-dusk.jpg',
    alt: H('Terra Mare : villa avec piscine privée à Bophut, Koh Samui', 'Terra Mare: villa with private pool in Bophut, Koh Samui'),
  },
  'baan-lyla': {
    name: 'Baan Lyla', zone: 'maenam', kind: 'plan', price: 7900000, lots: true,
    zoneLabel: H('Maenam', 'Maenam'), badge: H('Sur plan', 'Off-plan'),
    type: H('9 villas de plain-pied, 2 et 3 chambres', '9 single-storey villas, 2 and 3 bedrooms'),
    surface: H('≈ 120 m² (2 ch.) · ≈ 135 m² (3 ch.) intérieurs', '≈ 120 sqm (2-bed) · ≈ 135 sqm (3-bed) interior'),
    priceText: H(`dès ${thb(7900000, 'fr')} (2 ch.) · ${thb(8900000, 'fr')} (3 ch.)`, `from ${thb(7900000, 'en')} (2-bed) · ${thb(8900000, 'en')} (3-bed)`),
    facts: { fr: ['Piscine privée de 7 × 3,5 m', 'Bail foncier de 30 ans', 'Vendue non meublée', 'Plage de Mae Nam à environ 5 minutes'], en: ['Private pool of 7 × 3.5 m', '30-year land lease', 'Sold unfurnished', 'Mae Nam beach about 5 minutes away'] },
    blurb: H('Neuf villas de plain-pied avec piscine privée, dans la Soi 1 de Mae Nam.', 'Nine single-storey villas with a private pool, in Soi 1 of Mae Nam.'),
    href: H('/baan-lyla/', '/en/baan-lyla/index.html'), img: 'baan-lyla/villa-ext-3.jpg',
    alt: H('Baan Lyla : villa de plain-pied avec piscine à Mae Nam, Koh Samui', 'Baan Lyla: single-storey pool villa in Mae Nam, Koh Samui'),
  },
  'hidden-jungle': {
    name: 'Hidden Jungle', zone: 'maenam', kind: 'plan', price: 4890000, lots: true,
    zoneLabel: H('Maenam', 'Maenam'), badge: H('Sur plan', 'Off-plan'),
    type: H('17 villas de 2 et 3 chambres', '17 villas, 2 and 3 bedrooms'),
    surface: H('85 à 129 m² intérieurs', '85 to 129 sqm interior'),
    priceText: H(`dès ${thb(4890000, 'fr')}`, `from ${thb(4890000, 'en')}`),
    facts: { fr: ['Quatre modèles : Essential, Signature, Family, Prestige', 'Piscine privée, terrasse et sala pour chaque villa', 'À 3 minutes de la cascade Tan Rua et d’une zipline', 'Plan interactif avec la disponibilité de chaque villa'], en: ['Four models: Essential, Signature, Family, Prestige', 'Private pool, terrace and sala for every villa', '3 minutes from the Tan Rua waterfall and a zipline', 'Interactive plan showing each villa’s availability'] },
    blurb: H('Dix-sept villas avec piscine dans la nature tropicale de Mae Nam.', 'Seventeen pool villas in the tropical nature of Mae Nam.'),
    href: H('/hidden-jungle/', '/en/hidden-jungle/index.html'), img: 'hidden-jungle/villa-ext-1.jpg',
    alt: H('Hidden Jungle : villa avec piscine à Mae Nam, Koh Samui', 'Hidden Jungle: pool villa in Mae Nam, Koh Samui'),
  },
  'sea-view': {
    name: 'Villa Sea View', zone: 'maenam', kind: 'plan', price: 8900000, lots: true,
    zoneLabel: H('Maenam (Ban Tai)', 'Maenam (Ban Tai)'), badge: H('Sur plan', 'Off-plan'),
    type: H('4 villas de 3 chambres', '4 villas, 3 bedrooms'),
    surface: H('309 à 332 m² bâtis · terrain de 494 à 667 m²', '309 to 332 sqm built · plots of 494 to 667 sqm'),
    priceText: H(`dès ${thb(8900000, 'fr')}`, `from ${thb(8900000, 'en')}`),
    facts: { fr: ['Piscine à débordement de 4 × 8 m', 'Bail foncier de 30 ans', 'Plusieurs parcelles déjà vendues : disponibilités à confirmer'], en: ['4 × 8 m infinity pool', '30-year land lease', 'Several plots already sold: availability to be confirmed'] },
    blurb: H('Quatre villas de trois chambres dans une palmeraie de Ban Tai.', 'Four three-bedroom villas in a coconut grove in Ban Tai.'),
    href: H('/sea-view/', '/en/sea-view/index.html'), img: 'sea-view/facade-pool.jpg',
    alt: H('Villa Sea View : villa avec piscine à débordement à Ban Tai, Maenam', 'Villa Sea View: villa with infinity pool in Ban Tai, Maenam'),
  },
  'villa-lilouana': {
    name: 'Villa Lilouana', zone: 'maenam', kind: 'dispo', price: 11900000,
    zoneLabel: H('Maenam (Ban Tai)', 'Maenam (Ban Tai)'), badge: H('Disponible', 'Available'),
    type: H('Villa neuve de 3 chambres', 'New 3-bedroom villa'),
    surface: H('150 m² habitables · terrain de 400 m²', '150 sqm interior · 400 sqm plot'),
    priceText: H(thb(11900000, 'fr'), thb(11900000, 'en')),
    facts: { fr: ['Piscine à débordement de 8 × 3 m', 'Vendue avec société thaïlandaise', 'À 100 m du golf de Santiburi'], en: ['8 × 3 m infinity pool', 'Sold with a Thai company', '100 m from Santiburi golf course'] },
    blurb: H('Villa neuve de trois chambres, à 100 m du golf de Santiburi.', 'New three-bedroom villa, 100 m from Santiburi golf course.'),
    href: H('/villas-a-vendre/villa-lilouana.html', '/en/villas-a-vendre/villa-lilouana.html'), img: 'villa-lilouana/hero-exterior.jpg',
    alt: H('Villa Lilouana : villa neuve avec piscine à débordement à Maenam', 'Villa Lilouana: new villa with infinity pool in Maenam'),
  },
  'palm-sea-view': {
    name: 'Palm Sea View', zone: 'bophut', kind: 'plan', price: 12900000,
    zoneLabel: H('Bo Phut', 'Bo Phut'), badge: H('Sur plan', 'Off-plan'),
    type: H('2 villas de 3 chambres', '2 villas, 3 bedrooms'),
    surface: H('150 m² habitables · terrain de 800 m²', '150 sqm interior · 800 sqm plot'),
    priceText: H(`dès ${thb(12900000, 'fr')}`, `from ${thb(12900000, 'en')}`),
    facts: { fr: ['Piscine privée à débordement ouverte sur la mer', 'Bail de 30 ans avec option de rachat du terrain', 'Mobilier proposé en option'], en: ['Private infinity pool open to the sea', '30-year lease with an option to buy the land', 'Furniture available as an option'] },
    blurb: H('Deux villas identiques sur les hauteurs de Bo Phut, face à la mer.', 'Two identical villas in the hills of Bo Phut, facing the sea.'),
    href: H('/palm-sea-view/', '/en/palm-sea-view/index.html'), img: 'palm-sea-view/facade-dusk.jpg',
    alt: H('Palm Sea View : villa avec piscine à débordement à Bo Phut', 'Palm Sea View: villa with infinity pool in Bo Phut'),
  },
  'ocean-180': {
    name: 'Ocean 180', zone: 'bophut', kind: 'dispo', price: 18900000,
    zoneLabel: H('Bo Phut', 'Bo Phut'), badge: H('Disponible', 'Available'),
    type: H('Villa de 3 chambres, clé en main', 'Turnkey 3-bedroom villa'),
    surface: H('221 m² habitables · 335 m² bâtis', '221 sqm interior · 335 sqm built'),
    priceText: H(thb(18900000, 'fr'), thb(18900000, 'en')),
    facts: { fr: ['Piscine à débordement de 4 × 8 m', 'Vue mer panoramique', 'Vendue meublée, avec société thaïlandaise'], en: ['4 × 8 m infinity pool', 'Panoramic sea view', 'Sold furnished, with a Thai company'] },
    blurb: H('Villa de trois chambres en position dominante à Bo Phut, vue mer panoramique.', 'Three-bedroom villa in a commanding position in Bo Phut, with a panoramic sea view.'),
    href: H('/villas-a-vendre/ocean-180.html', '/en/villas-a-vendre/ocean-180.html'), img: 'ocean-180/sea-view-pool.jpg',
    alt: H('Ocean 180 : piscine à débordement et vue mer à Bo Phut', 'Ocean 180: infinity pool and sea view in Bo Phut'),
  },
  'luxury-dream-house-sea-view': {
    name: 'Luxury Dream House Sea View', zone: 'bophut', kind: 'plan', price: 29900000,
    zoneLabel: H('Bo Phut', 'Bo Phut'), badge: H('Sur plan', 'Off-plan'),
    type: H('Villa unique de 4 chambres', 'Single 4-bedroom villa'),
    surface: H('530 m² bâtis · terrain de 1 411 m²', '530 sqm built · 1,411 sqm plot'),
    priceText: H(thb(29900000, 'fr'), thb(29900000, 'en')),
    facts: { fr: ['Piscine de 4 × 12 m et grand sala', 'Livrée meublée et équipée', 'Bail de 30 ans avec option de rachat du terrain'], en: ['4 × 12 m pool and large sala', 'Delivered furnished and equipped', '30-year lease with an option to buy the land'] },
    blurb: H('Une résidence privée de 530 m² sur les hauteurs de Bo Phut, hors développement.', 'A private 530 sqm residence in the hills of Bo Phut, outside any development.'),
    href: H('/luxury-dream-house-sea-view/', '/en/luxury-dream-house-sea-view/index.html'), img: 'luxury-dream-house/facade-pool-day.jpg',
    alt: H('Luxury Dream House Sea View : résidence avec piscine à Bo Phut', 'Luxury Dream House Sea View: residence with pool in Bo Phut'),
  },
  'eden-tropical': {
    name: 'Eden Tropical', zone: 'lipanoi', kind: 'build', price: 3600000, lots: true,
    zoneLabel: H('Lipa Noi', 'Lipa Noi'), badge: H('Construction en cours', 'Under construction'),
    type: H('13 villas d’une et deux chambres', '13 one- and two-bedroom villas'),
    surface: H('43 m² (1 ch.) · 63 m² (2 ch.) intérieurs', '43 sqm (1-bed) · 63 sqm (2-bed) interior'),
    priceText: H(`dès ${thb(3600000, 'fr')} (1 ch.) · ${thb(5100000, 'fr')} (2 ch.)`, `from ${thb(3600000, 'en')} (1-bed) · ${thb(5100000, 'en')} (2-bed)`),
    facts: { fr: ['Livrées meublées, avec piscine privée', 'À 250 m à pied de la plage de Lipa Noi', 'Leasehold'], en: ['Delivered furnished, with a private pool', '250 m on foot from Lipa Noi beach', 'Leasehold'] },
    blurb: H('Des villas meublées d’esprit balinais, à 250 m de la plage de Lipa Noi.', 'Furnished Balinese-style villas, 250 m from Lipa Noi beach.'),
    href: H('/eden-tropical/', '/en/eden-tropical/index.html'), img: 'eden-tropical/card-villas.jpg',
    alt: H('Eden Tropical : villa meublée avec piscine à Lipa Noi', 'Eden Tropical: furnished villa with pool in Lipa Noi'),
  },
  'tropical-golf-villa-1': {
    name: 'Tropical Golf — Villa 1', zone: 'ks', kind: 'dispo', price: 7900000,
    zoneLabel: H('Koh Samui', 'Koh Samui'), badge: H('Disponible', 'Available'),
    type: H('Villa clé en main, meublée et équipée', 'Turnkey villa, furnished and equipped'),
    surface: H('≈ 250 m² bâtis', '≈ 250 sqm built'),
    priceText: H(thb(7900000, 'fr'), thb(7900000, 'en')),
    facts: { fr: ['Piscine privée de 7,5 × 3,5 m', 'Bail exclusif de 30 ans (leasehold)', 'Meublée et équipée'], en: ['Private pool of 7.5 × 3.5 m', 'Exclusive 30-year leasehold', 'Furnished and equipped'] },
    blurb: H('Villa contemporaine livrée, meublée et équipée.', 'Completed contemporary villa, furnished and equipped.'),
    href: H('/villas-a-vendre/tropical-golf-villa-1.html', '/en/villas-a-vendre/tropical-golf-villa-1.html'), img: 'tropical-golf-v1/hero-pool.jpg',
    alt: H('Tropical Golf Villa 1 : villa avec piscine privée à Koh Samui', 'Tropical Golf Villa 1: villa with private pool in Koh Samui'),
  },
  'tropical-golf-villa-2': {
    name: 'Tropical Golf — Villa 2', zone: 'ks', kind: 'dispo', price: 7900000,
    zoneLabel: H('Koh Samui', 'Koh Samui'), badge: H('Disponible', 'Available'),
    type: H('Villa clé en main, meublée et équipée', 'Turnkey villa, furnished and equipped'),
    surface: H('≈ 250 m² bâtis', '≈ 250 sqm built'),
    priceText: H(thb(7900000, 'fr'), thb(7900000, 'en')),
    facts: { fr: ['Piscine privée de 7,5 × 3,5 m', 'Bail exclusif de 30 ans (leasehold)', 'Louée ฿80 000 par mois'], en: ['Private pool of 7.5 × 3.5 m', 'Exclusive 30-year leasehold', 'Rented at ฿80,000 per month'] },
    blurb: H('Villa livrée avec un loyer en place de ฿80 000 par mois.', 'Completed villa with ฿80,000 per month rent already in place.'),
    href: H('/villas-a-vendre/tropical-golf-villa-2.html', '/en/villas-a-vendre/tropical-golf-villa-2.html'), img: 'tropical-golf-v2/hero-dusk.jpg',
    alt: H('Tropical Golf Villa 2 : villa avec piscine privée au crépuscule', 'Tropical Golf Villa 2: villa with private pool at dusk'),
  },
  'villa-aurora': {
    name: 'Villa Aurora Signature', zone: 'plailaem', kind: 'dispo', price: 129000000,
    zoneLabel: H('Plai Laem', 'Plai Laem'), badge: H('Disponible', 'Available'),
    type: H('Villa signature de 6 suites', 'Signature villa with 6 suites'),
    surface: H('1 000 m² habitables', '1,000 sqm interior'),
    priceText: H(thb(129000000, 'fr'), thb(129000000, 'en')),
    facts: { fr: ['Piscine à débordement de 16 m', 'Home cinéma, cave à vin, hammam, salle de sport', 'Exploitée en location saisonnière'], en: ['16 m infinity pool', 'Home cinema, wine cellar, hammam, gym', 'Operated as a seasonal rental'] },
    blurb: H('Une villa signature de 1 000 m² sur les hauteurs de Plai Laem.', 'A 1,000 sqm signature villa in the hills of Plai Laem.'),
    href: H('/villas-a-vendre/villa-aurora.html', '/en/villas-a-vendre/villa-aurora.html'), img: 'realisations/villa-aurora/06.jpg',
    alt: H('Villa Aurora Signature : vue aérienne de la villa et de sa piscine à débordement', 'Villa Aurora Signature: aerial view of the villa and its infinity pool'),
  },
};
const STATUS_CLASS = { plan: 'plan', build: 'build', dispo: 'dispo', soon: '' };

/* ------------------------------------------------------------------ pages */
const GUIDE = (n, l) => (l === 'fr' ? `/guides/guide-${n}.html` : `/en/guides/guide-${n}.html`);
const PAGES = {
  hub: { id: 'hub', dir: { fr: 'acheter-villa-koh-samui', en: 'en/buy-villa-koh-samui' }, file: { fr: 'index.html', en: 'index.html' }, canon: { fr: '/acheter-villa-koh-samui/', en: '/en/buy-villa-koh-samui/index.html' } },
  bophut: { id: 'bophut', dir: { fr: 'acheter-villa-koh-samui', en: 'en/buy-villa-koh-samui' }, file: { fr: 'bophut.html', en: 'bophut.html' } },
  maenam: { id: 'maenam', dir: { fr: 'acheter-villa-koh-samui', en: 'en/buy-villa-koh-samui' }, file: { fr: 'maenam.html', en: 'maenam.html' } },
  under: { id: 'under', dir: { fr: 'acheter-villa-koh-samui', en: 'en/buy-villa-koh-samui' }, file: { fr: 'budget-moins-de-10-millions.html', en: 'budget-under-10-million.html' } },
  over: { id: 'over', dir: { fr: 'acheter-villa-koh-samui', en: 'en/buy-villa-koh-samui' }, file: { fr: 'budget-plus-de-10-millions.html', en: 'budget-over-10-million.html' } },
};
for (const p of Object.values(PAGES)) {
  p.url = {};
  for (const l of ['fr', 'en']) p.url[l] = p.canon ? p.canon[l] : '/' + p.dir[l] + '/' + p.file[l];
}
const U = (id, l) => PAGES[id].url[l];

const byZone = (z) => Object.entries(CATALOG).filter(([, v]) => v.zone === z).map(([k]) => k);
const BOPHUT = ['terra-mare', 'palm-sea-view', 'ocean-180', 'luxury-dream-house-sea-view'];
const MAENAM = ['baan-lyla', 'sea-view', 'villa-lilouana', 'hidden-jungle'];
const UNDER = Object.entries(CATALOG).filter(([, v]) => v.price < 10000000).sort((a, b) => a[1].price - b[1].price).map(([k]) => k);
const OVER = Object.entries(CATALOG).filter(([, v]) => v.price >= 10000000).sort((a, b) => a[1].price - b[1].price).map(([k]) => k);

const CONTENT = {
  hub: {
    fr: {
      title: 'Acheter une villa à Koh Samui : par quartier et par budget | Koh Samui Estate',
      desc: 'Villas avec piscine à vendre à Koh Samui : programmes sur plan, villas en construction et villas clé en main. Choisissez par quartier (Bophut, Maenam…) ou par budget, avec prix et statut de chaque bien.',
      eyebrow: 'Villas avec piscine · Koh Samui', h1: 'Acheter une villa à Koh Samui',
      sub: 'Douze programmes et villas à la vente, classés par quartier et par budget.',
      h2: 'Par où commencer ?',
      intro: ['Koh Samui Estate présente aujourd’hui douze biens : des programmes sur plan, une résidence en construction et des villas déjà livrées, de ฿3 600 000 à ฿129 000 000. Le plus simple est de partir de votre critère principal : le quartier, qui détermine l’ambiance, la distance à l’aéroport et aux plages, ou le budget, qui détermine le type de bien.', 'Les prix indiqués sont les prix de départ des fiches, hors frais de transfert et taxes. Chaque bien garde son statut : sur plan, en construction, disponible ou pas encore lancé.'],
      pickT: 'Choisir par quartier ou par budget',
      picks: [
        ['bophut', 'Villas à vendre à Bophut', 'Quatre biens sur la côte nord, du programme de douze villas à 200 m de la plage à la résidence de 530 m² sur les hauteurs.'],
        ['maenam', 'Villas à vendre à Maenam', 'Quatre biens dans la partie calme de la côte nord : plage de quatre kilomètres, vie de village, prix plus accessibles.'],
        ['under', 'Villas à moins de 10 millions de bahts', 'Sept biens, d’un studio-villa meublé à Lipa Noi aux villas de trois chambres de Bophut et Maenam.'],
        ['over', 'Villas à plus de 10 millions de bahts', 'Cinq biens, de la villa clé en main à ฿11,9 M à la villa signature de 1 000 m².'],
      ],
      tableT: 'Tous les biens en un tableau', tableIntro: 'Du moins cher au plus cher, avec le quartier, le type de bien et le statut.',
      faqT: 'Questions fréquentes',
      faq: [
        ['Combien coûte une villa à Koh Samui ?', 'Chez Koh Samui Estate, les prix de départ vont de ฿3 600 000 pour une villa d’une chambre meublée à Lipa Noi à ฿129 000 000 pour une villa signature de 1 000 m². Une villa neuve de trois chambres se situe entre ฿7 900 000 et ฿12 900 000 selon le quartier et le niveau de finition. Ces prix s’entendent hors frais de transfert et taxes.'],
        ['Un étranger peut-il acheter une villa à Koh Samui ?', 'Un étranger ne peut pas posséder directement un terrain en Thaïlande. La plupart des programmes sont donc proposés en bail foncier enregistré de 30 ans (leasehold) ; certaines villas sont vendues avec une société thaïlandaise. Le montage doit être validé avec un avocat indépendant avant tout engagement.'],
        ['Quelle est la différence entre sur plan, en construction et clé en main ?', 'Un bien sur plan se règle par étapes pendant la construction. Un bien en construction est déjà sorti de terre. Une villa clé en main est livrée, équipée et visitable immédiatement. Chaque fiche indique son statut.'],
      ],
      more: 'Pour aller plus loin',
      links: [['guide-achat-etranger', 'Guide : acheter en tant qu’étranger', 'Cadre légal, étapes, frais et taxes'], ['guide-leasehold', 'Guide : le leasehold expliqué', 'Bail de 30 ans, enregistrement, renouvellement'], ['guide-rendement', 'Guide : rendement locatif', 'Prix par nuit, occupation, brut et net']],
      all: { href: '/villas-a-vendre/', t: 'Villas clé en main disponibles', s: 'Villas déjà construites, certaines louées' },
    },
    en: {
      title: 'Buy a villa in Koh Samui: by area and by budget | Koh Samui Estate',
      desc: 'Private pool villas for sale in Koh Samui: off-plan programmes, villas under construction and turnkey villas. Browse by area (Bophut, Maenam…) or by budget, with the price and status of each property.',
      eyebrow: 'Private pool villas · Koh Samui', h1: 'Buy a villa in Koh Samui',
      sub: 'Twelve programmes and villas for sale, sorted by area and by budget.',
      h2: 'Where to start',
      intro: ['Koh Samui Estate currently presents twelve properties: off-plan programmes, a residence under construction and completed villas, from ฿3,600,000 to ฿129,000,000. The simplest way in is your main criterion: the area, which sets the atmosphere and the distance to the airport and beaches, or the budget, which sets the type of property.', 'Prices shown are the starting prices on each listing, before transfer fees and taxes. Every property keeps its status: off-plan, under construction, available or not yet launched.'],
      pickT: 'Choose by area or by budget',
      picks: [
        ['bophut', 'Villas for sale in Bophut', 'Four properties on the north coast, from a twelve-villa programme 200 m from the beach to a 530 sqm residence in the hills.'],
        ['maenam', 'Villas for sale in Maenam', 'Four properties in the quiet part of the north coast: a four-kilometre beach, village life, more accessible prices.'],
        ['under', 'Villas under 10 million baht', 'Seven properties, from a furnished studio-villa in Lipa Noi to three-bedroom villas in Bophut and Maenam.'],
        ['over', 'Villas over 10 million baht', 'Five properties, from a turnkey villa at ฿11.9 M to a 1,000 sqm signature villa.'],
      ],
      tableT: 'Every property in one table', tableIntro: 'From the lowest to the highest price, with the area, the type of property and its status.',
      faqT: 'Frequently asked questions',
      faq: [
        ['How much does a villa cost in Koh Samui?', 'At Koh Samui Estate, starting prices run from ฿3,600,000 for a furnished one-bedroom villa in Lipa Noi to ฿129,000,000 for a 1,000 sqm signature villa. A new three-bedroom villa sits between ฿7,900,000 and ฿12,900,000 depending on the area and the level of finish. Prices exclude transfer fees and taxes.'],
        ['Can a foreigner buy a villa in Koh Samui?', 'A foreigner cannot directly own land in Thailand. Most programmes are therefore offered on a registered 30-year land lease (leasehold); some villas are sold with a Thai company. The structure must be reviewed with an independent lawyer before any commitment.'],
        ['What is the difference between off-plan, under construction and turnkey?', 'An off-plan property is paid in stages during construction. A property under construction is already out of the ground. A turnkey villa is completed, equipped and can be visited immediately. Each listing shows its status.'],
      ],
      more: 'Go further',
      links: [['guide-achat-etranger', 'Guide: buying as a foreigner', 'Legal framework, steps, fees and taxes'], ['guide-leasehold', 'Guide: leasehold explained', '30-year lease, registration, renewal'], ['guide-rendement', 'Guide: rental yield', 'Nightly rates, occupancy, gross and net']],
      all: { href: '/en/villas-a-vendre/index.html', t: 'Turnkey villas for sale', s: 'Villas already built, some already rented' },
    },
  },
  bophut: {
    fr: {
      title: 'Villas à vendre à Bophut, Koh Samui | Koh Samui Estate',
      desc: 'Villas avec piscine à vendre à Bophut, côte nord de Koh Samui : Terra Mare, Palm Sea View, Luxury Dream House et Ocean 180. Prix, surfaces, régime foncier et statut de chaque bien.',
      eyebrow: 'Côte nord · Koh Samui', h1: 'Villas à vendre à Bophut',
      sub: 'Quatre adresses à Bophut : de douze villas à 200 m de la plage à une résidence de 530 m² sur les hauteurs.',
      h2: 'Bophut : le village de pêcheurs et la mer',
      intro: [
        'Bophut occupe la côte nord de Koh Samui. Le quartier est connu pour son Fisherman’s Village, ancien village de pêcheurs devenu une rue de restaurants, de galeries et de marché nocturne, et pour sa proximité avec l’aéroport : Bo Phut est l’un des quartiers les plus proches de l’aéroport de Koh Samui.',
        'Nos quatre biens se répartissent en deux situations. Terra Mare est près de la plage : 200 m de W Beach et 270 m de Bo Phut Beach. Palm Sea View, Luxury Dream House Sea View et Ocean 180 sont sur les hauteurs, avec un panorama sur la mer.',
      ],
      cardsT: 'Les biens à vendre à Bophut',
      tableT: 'Comparer les quatre biens', tableIntro: 'Surfaces et prix de départ communiqués par les vendeurs, hors frais de transfert et taxes.',
      textT: 'Plage ou hauteurs : comment choisir',
      text: [
        '<strong>Près de la plage.</strong> Terra Mare est le programme à choisir pour la proximité de la mer et du village : la plage est à 200 m, un distributeur à 660 m, le Fisherman’s Village à 2,23 km et l’aéroport à 5,77 km par la route (distances mesurées via Google Maps). Les villas de 2 ou 3 chambres ont chacune leur piscine privée, et c’est le ticket d’entrée le plus bas du quartier, à ฿7 700 000.',
        '<strong>Sur les hauteurs, vue mer.</strong> Palm Sea View (deux villas de 150 m²), Ocean 180 (une villa livrée de 221 m²) et Luxury Dream House Sea View (530 m² sur 1 411 m² de terrain) misent sur le panorama et l’intimité. Le Fisherman’s Village, la plage et le centre commercial Big C sont à environ huit minutes de Luxury Dream House ; l’aéroport est à environ quinze minutes (estimations du vendeur).',
        '<strong>Régimes fonciers.</strong> Terra Mare est en bail foncier de 30 ans. Palm Sea View et Luxury Dream House proposent un bail de 30 ans avec option de rachat du terrain. Ocean 180 est vendue avec une société thaïlandaise. Ces montages sont différents : lisez notre guide sur le leasehold et faites valider le vôtre par un avocat indépendant.',
      ],
      faqT: 'Questions fréquentes sur Bophut',
      faq: [
        ['Combien coûte une villa à Bophut ?', 'Chez Koh Samui Estate, de ฿7 700 000 (villa de 2 chambres de Terra Mare, sur plan) à ฿29 900 000 (Luxury Dream House Sea View), avec Palm Sea View dès ฿12 900 000 et Ocean 180 à ฿18 900 000. Les prix s’entendent hors frais de transfert et taxes.'],
        ['À quelle distance de l’aéroport se trouve Bophut ?', 'Terra Mare est à 5,77 km de l’aéroport par la route, mesurés via Google Maps. Depuis Palm Sea View, comptez environ dix-huit minutes, et environ quinze depuis Luxury Dream House : ces temps sont estimés par le promoteur ou le vendeur et peuvent varier selon la circulation.'],
        ['Quelle villa à Bophut est disponible tout de suite ?', 'Ocean 180 est la seule villa déjà construite que nous proposons à Bophut : trois chambres, 221 m² habitables, vendue meublée avec une société thaïlandaise. Les trois autres biens sont des programmes sur plan.'],
        ['Peut-on acheter en leasehold à Bophut ?', 'Oui : Terra Mare, Palm Sea View et Luxury Dream House sont proposées en bail foncier de 30 ans. Un étranger ne pouvant pas posséder directement un terrain en Thaïlande, c’est la voie la plus courante ; le bail doit être enregistré et validé avec un avocat indépendant.'],
      ],
      links: [['maenam', 'Villas à vendre à Maenam', 'La partie calme de la côte nord'], ['under', 'Villas à moins de 10 millions de bahts', 'Tous les biens sous ce budget'], ['over', 'Villas à plus de 10 millions de bahts', 'Villas clé en main et résidences d’exception'], ['guide-leasehold', 'Guide : le leasehold expliqué', 'Bail de 30 ans, enregistrement, renouvellement']],
    },
    en: {
      title: 'Villas for sale in Bophut, Koh Samui | Koh Samui Estate',
      desc: 'Private pool villas for sale in Bophut, on the north coast of Koh Samui: Terra Mare, Palm Sea View, Luxury Dream House and Ocean 180. Prices, sizes, land tenure and status of each property.',
      eyebrow: 'North coast · Koh Samui', h1: 'Villas for sale in Bophut',
      sub: 'Four addresses in Bophut: from twelve villas 200 m from the beach to a 530 sqm residence in the hills.',
      h2: 'Bophut: the fishing village and the sea',
      intro: [
        'Bophut sits on the north coast of Koh Samui. It is known for its Fisherman’s Village, a former fishing village turned into a street of restaurants, galleries and a night market, and for its closeness to the airport: Bo Phut is one of the districts nearest to Koh Samui airport.',
        'Our four properties fall into two settings. Terra Mare is close to the beach: 200 m from W Beach and 270 m from Bo Phut Beach. Palm Sea View, Luxury Dream House Sea View and Ocean 180 are in the hills, with a view over the sea.',
      ],
      cardsT: 'Properties for sale in Bophut',
      tableT: 'Comparing the four properties', tableIntro: 'Sizes and starting prices supplied by the sellers, before transfer fees and taxes.',
      textT: 'Beach or hills: how to choose',
      text: [
        '<strong>Close to the beach.</strong> Terra Mare is the programme for being near the sea and the village: the beach is 200 m away, a cash machine 660 m, the Fisherman’s Village 2.23 km and the airport 5.77 km by road (distances measured on Google Maps). The 2- and 3-bedroom villas each have a private pool, and this is the lowest entry price in the area, at ฿7,700,000.',
        '<strong>In the hills, with a sea view.</strong> Palm Sea View (two 150 sqm villas), Ocean 180 (a completed 221 sqm villa) and Luxury Dream House Sea View (530 sqm on 1,411 sqm of land) are built around the panorama and privacy. The Fisherman’s Village, the beach and the Big C shopping centre are about eight minutes from Luxury Dream House; the airport is about fifteen minutes away (seller’s estimates).',
        '<strong>Land tenure.</strong> Terra Mare is on a 30-year land lease. Palm Sea View and Luxury Dream House offer a 30-year lease with an option to buy the land. Ocean 180 is sold with a Thai company. These structures differ: read our leasehold guide and have yours reviewed by an independent lawyer.',
      ],
      faqT: 'Frequently asked questions about Bophut',
      faq: [
        ['How much does a villa cost in Bophut?', 'At Koh Samui Estate, from ฿7,700,000 (the 2-bedroom villa at Terra Mare, off-plan) to ฿29,900,000 (Luxury Dream House Sea View), with Palm Sea View from ฿12,900,000 and Ocean 180 at ฿18,900,000. Prices exclude transfer fees and taxes.'],
        ['How far is Bophut from the airport?', 'Terra Mare is 5.77 km from the airport by road, measured on Google Maps. From Palm Sea View allow about eighteen minutes, and about fifteen from Luxury Dream House: these times are estimated by the developer or seller and may vary with traffic.'],
        ['Which villa in Bophut is available right now?', 'Ocean 180 is the only completed villa we offer in Bophut: three bedrooms, 221 sqm of living space, sold furnished with a Thai company. The other three properties are off-plan programmes.'],
        ['Can I buy leasehold in Bophut?', 'Yes: Terra Mare, Palm Sea View and Luxury Dream House are offered on a 30-year land lease. Since a foreigner cannot directly own land in Thailand, this is the most common route; the lease must be registered and reviewed with an independent lawyer.'],
      ],
      links: [['maenam', 'Villas for sale in Maenam', 'The quiet part of the north coast'], ['under', 'Villas under 10 million baht', 'Every property under this budget'], ['over', 'Villas over 10 million baht', 'Turnkey villas and exceptional residences'], ['guide-leasehold', 'Guide: leasehold explained', '30-year lease, registration, renewal']],
    },
  },
  maenam: {
    fr: {
      title: 'Villas à vendre à Maenam, Koh Samui | Koh Samui Estate',
      desc: 'Villas avec piscine à vendre à Maenam et Ban Tai, côte nord de Koh Samui : Baan Lyla, Villa Sea View, Villa Lilouana et Hidden Jungle. Prix, surfaces et statut de chaque bien.',
      eyebrow: 'Côte nord · Koh Samui', h1: 'Villas à vendre à Maenam',
      sub: 'Quatre adresses à Maenam et Ban Tai, la face tranquille de la côte nord.',
      h2: 'Maenam : le charme balnéaire sans la sur-fréquentation',
      intro: [
        'Maenam (aussi écrit Mae Nam) est la face tranquille de la côte nord de Koh Samui : une plage d’environ quatre kilomètres bordée de cocotiers, une eau calme et chaude, et une vie de village rythmée par la Walking Street, qui s’anime en marché nocturne le jeudi soir. Ban Tai, plus résidentiel encore, fait partie du même secteur.',
        'On y trouve des biens sensiblement plus accessibles que sur les côtes est et sud de l’île, avec l’aéroport à environ vingt minutes et Maenam Pier, d’où la compagnie Lomprayah rejoint Koh Phangan et Koh Tao. Cette page regroupe les biens à vendre ; pour l’analyse du quartier côté investisseur, voir notre guide sur Maenam.',
      ],
      cardsT: 'Les biens à vendre à Maenam',
      tableT: 'Comparer les quatre biens', tableIntro: 'Surfaces et prix de départ communiqués par les vendeurs, hors frais de transfert et taxes.',
      textT: 'Sur plan ou clé en main',
      text: [
        '<strong>Baan Lyla</strong> (Soi 1 de Mae Nam, moins de 2 km de la route principale) propose neuf villas de plain-pied avec piscine privée de 7 × 3,5 m, à partir de ฿7 900 000 en 2 chambres et ฿8 900 000 en 3 chambres. La plage, la Walking Street et les commerces sont à environ cinq minutes en voiture, le Fisherman’s Village de Bophut à dix, l’aéroport à vingt.',
        '<strong>Villa Sea View</strong> réunit quatre villas de trois chambres dans une palmeraie de Ban Tai, à partir de ฿8 900 000, avec piscine à débordement de 4 × 8 m. Plusieurs parcelles sont déjà vendues : les disponibilités sont à confirmer. La plage et les commerces sont à environ cinq minutes, le Fisherman’s Village et un hôpital international à quinze.',
        '<strong>Villa Lilouana</strong> est la villa clé en main du secteur : trois chambres, 150 m² habitables, piscine à débordement de 8 × 3 m, à 100 m du golf de Santiburi, à ฿11 900 000 avec une société thaïlandaise. <strong>Hidden Jungle</strong> (dix-sept villas sur plan dès ฿4 890 000, près de la cascade Tan Rua) se réserve sur un plan interactif qui indique la disponibilité de chaque villa.',
      ],
      faqT: 'Questions fréquentes sur Maenam',
      faq: [
        ['Combien coûte une villa à Maenam ?', 'Chez Koh Samui Estate, de ฿7 900 000 (villa de 2 chambres de Baan Lyla, sur plan) à ฿11 900 000 (Villa Lilouana, clé en main), avec Villa Sea View dès ฿8 900 000. Hidden Jungle, sur plan, démarre dès ฿4 890 000. Les prix s’entendent hors frais de transfert et taxes.'],
        ['Maenam ou Bophut : lequel choisir ?', 'Maenam offre une plage de quatre kilomètres, une vie de village et des prix sensiblement plus accessibles ; Bophut, plus animée, est plus proche de l’aéroport et du Fisherman’s Village. Les deux sont sur la côte nord, à une quinzaine de minutes l’une de l’autre.'],
        ['À quelle distance de l’aéroport se trouve Maenam ?', 'À environ vingt minutes en voiture depuis le secteur de Maenam et de Ban Tai (temps indicatifs, à confirmer selon l’emplacement exact).'],
        ['Peut-on rejoindre Koh Phangan et Koh Tao depuis Maenam ?', 'Oui, depuis Maenam Pier, d’où part la compagnie Lomprayah.'],
        ['Hidden Jungle est-il déjà à vendre ?', 'Oui : le programme est lancé. Dix-sept villas sur plan, de 2 et 3 chambres, dès ฿4 890 000. La page du programme présente les quatre modèles et un plan interactif indique la disponibilité de chaque villa.'],
      ],
      links: [['guide-maenam', 'Guide : investir à Maenam', 'Plage, vie locale, accès, marché immobilier'], ['bophut', 'Villas à vendre à Bophut', 'Le village de pêcheurs et la mer'], ['under', 'Villas à moins de 10 millions de bahts', 'Tous les biens sous ce budget'], ['guide-rendement', 'Guide : rendement locatif', 'Prix par nuit, occupation, brut et net']],
    },
    en: {
      title: 'Villas for sale in Maenam, Koh Samui | Koh Samui Estate',
      desc: 'Private pool villas for sale in Maenam and Ban Tai, on the north coast of Koh Samui: Baan Lyla, Villa Sea View, Villa Lilouana and Hidden Jungle. Prices, sizes and status of each property.',
      eyebrow: 'North coast · Koh Samui', h1: 'Villas for sale in Maenam',
      sub: 'Four addresses in Maenam and Ban Tai, the quiet side of the north coast.',
      h2: 'Maenam: seaside charm without the crowds',
      intro: [
        'Maenam (also written Mae Nam) is the quiet side of Koh Samui’s north coast: a beach of about four kilometres lined with coconut palms, calm warm water, and village life centred on the Walking Street, which turns into a night market on Thursday evenings. Ban Tai, even more residential, is part of the same area.',
        'Properties here are noticeably more affordable than on the east and south coasts of the island, with the airport about twenty minutes away and Maenam Pier, from where Lomprayah serves Koh Phangan and Koh Tao. This page groups the properties for sale; for the investor view of the area, see our Maenam guide.',
      ],
      cardsT: 'Properties for sale in Maenam',
      tableT: 'Comparing the four properties', tableIntro: 'Sizes and starting prices supplied by the sellers, before transfer fees and taxes.',
      textT: 'Off-plan or turnkey',
      text: [
        '<strong>Baan Lyla</strong> (Soi 1 of Mae Nam, under 2 km from the main road) offers nine single-storey villas with a private 7 × 3.5 m pool, from ฿7,900,000 in 2 bedrooms and ฿8,900,000 in 3 bedrooms. The beach, the Walking Street and the shops are about five minutes by car, Bophut’s Fisherman’s Village ten, the airport twenty.',
        '<strong>Villa Sea View</strong> brings together four three-bedroom villas in a coconut grove in Ban Tai, from ฿8,900,000, with a 4 × 8 m infinity pool. Several plots are already sold: availability is to be confirmed. The beach and shops are about five minutes away, the Fisherman’s Village and an international hospital fifteen.',
        '<strong>Villa Lilouana</strong> is the turnkey villa of the area: three bedrooms, 150 sqm of living space, an 8 × 3 m infinity pool, 100 m from Santiburi golf course, at ฿11,900,000 with a Thai company. <strong>Hidden Jungle</strong> (seventeen off-plan villas from ฿4,890,000, near the Tan Rua waterfall) is reserved on an interactive plan showing each villa’s availability.',
      ],
      faqT: 'Frequently asked questions about Maenam',
      faq: [
        ['How much does a villa cost in Maenam?', 'At Koh Samui Estate, from ฿7,900,000 (the 2-bedroom villa at Baan Lyla, off-plan) to ฿11,900,000 (Villa Lilouana, turnkey), with Villa Sea View from ฿8,900,000. Hidden Jungle, off-plan, starts from ฿4,890,000. Prices exclude transfer fees and taxes.'],
        ['Maenam or Bophut: which should I choose?', 'Maenam offers a four-kilometre beach, village life and noticeably more accessible prices; Bophut, livelier, is closer to the airport and the Fisherman’s Village. Both are on the north coast, about fifteen minutes apart.'],
        ['How far is Maenam from the airport?', 'About twenty minutes by car from the Maenam and Ban Tai area (indicative times, to be confirmed for the exact location).'],
        ['Can I get to Koh Phangan and Koh Tao from Maenam?', 'Yes, from Maenam Pier, where Lomprayah operates.'],
        ['Is Hidden Jungle already for sale?', 'Yes: the programme has launched. Seventeen off-plan villas of 2 and 3 bedrooms from ฿4,890,000. The programme page presents the four models and an interactive plan shows the availability of each villa.'],
      ],
      links: [['guide-maenam', 'Guide: investing in Maenam', 'Beach, local life, access, property market'], ['bophut', 'Villas for sale in Bophut', 'The fishing village and the sea'], ['under', 'Villas under 10 million baht', 'Every property under this budget'], ['guide-rendement', 'Guide: rental yield', 'Nightly rates, occupancy, gross and net']],
    },
  },
  under: {
    fr: {
      title: 'Villa à Koh Samui à moins de 10 millions de bahts | Koh Samui Estate',
      desc: 'Villas avec piscine à vendre à Koh Samui pour moins de 10 millions de bahts : Eden Tropical, Hidden Jungle, Terra Mare, Baan Lyla, Villa Sea View et Tropical Golf. Prix, surfaces et statut.',
      eyebrow: 'Budget · jusqu’à ฿10 M', h1: 'Villas à Koh Samui à moins de 10 millions de bahts',
      sub: 'Sept biens à partir de ฿3 600 000, du studio-villa meublé à la villa de trois chambres.',
      h2: 'Ce qu’on peut acheter sous 10 millions de bahts',
      intro: [
        'Avec moins de ฿10 000 000, Koh Samui Estate propose trois familles de biens : des studios-villas meublés à Lipa Noi (Eden Tropical, dès ฿3 600 000), des villas neuves de deux ou trois chambres à Bophut et Maenam (Terra Mare, Baan Lyla, Villa Sea View, de ฿7 700 000 à ฿9 900 000) et deux villas clé en main, meublées et équipées (Tropical Golf, ฿7 900 000).',
        'Hidden Jungle, sur plan dès ฿4 890 000, est le programme sur plan le plus abordable. Tous les prix sont des prix de départ hors frais de transfert et taxes ; le statut de chaque bien est indiqué sur sa carte.',
      ],
      cardsT: 'Les biens à moins de 10 millions de bahts',
      tableT: 'Du moins cher au plus cher', tableIntro: 'Prix de départ communiqués par les vendeurs, hors frais de transfert et taxes.',
      textT: 'Ce que le prix ne dit pas',
      text: [
        '<strong>Le bail et ses redevances.</strong> Sous ce budget, les biens sont en bail foncier de 30 ans, et les conditions du loyer du terrain diffèrent d’un programme à l’autre. À Terra Mare, il est de ฿8 250 par mois (2 chambres) ou ฿8 500 (3 chambres) pendant trois ans, puis majoré de 5 % tous les 3 ans. À Baan Lyla, il est payé jusqu’en juin 2029 et inclus dans le prix, puis mensuel (environ ฿8 600 à ฿10 700) avec une hausse de 5 % tous les 5 ans. À Eden Tropical, la redevance est de ฿25 000 à ฿30 000 par an, révisée de 3 % tous les 3 ans.',
        '<strong>Meublé ou non.</strong> Eden Tropical et les villas Tropical Golf sont vendues meublées et équipées. Baan Lyla est vendue non meublée, avec cuisine aménagée et dressings ; le mobilier de Villa Sea View est à prévoir séparément.',
        '<strong>Les frais en plus du prix.</strong> Frais de transfert et taxes sont chiffrés séparément. Notre guide sur l’achat par un étranger détaille les étapes et les coûts, et le guide sur le rendement donne des repères de revenu locatif, sans garantie de résultat.',
      ],
      faqT: 'Questions fréquentes sur le budget',
      faq: [
        ['Quelle est la villa la moins chère de Koh Samui Estate ?', 'Eden Tropical, à Lipa Noi : la villa d’une chambre (43 m² intérieurs) est proposée dès ฿3 600 000, livrée meublée, avec une piscine privée. Le programme est en construction. Hidden Jungle propose, sur plan, une villa de 2 chambres dès ฿4 890 000.'],
        ['Peut-on acheter une villa de trois chambres sous 10 millions de bahts ?', 'Oui : la villa de 3 chambres de Baan Lyla est proposée dès ฿8 900 000 (Maenam), celle de Terra Mare dès ฿9 300 000 (Bophut), et Villa Sea View dès ฿8 900 000 (disponibilités à confirmer). Les prix s’entendent hors frais de transfert et taxes.'],
        ['Existe-t-il une villa déjà louée dans cette gamme ?', 'La villa 2 de Tropical Golf est louée ฿80 000 par mois, pour un prix de ฿7 900 000. Le rendement réel dépend des charges et de l’occupation : voir notre guide sur le rendement locatif.'],
        ['Les prix incluent-ils les frais de transfert et les taxes ?', 'Non. Les prix sont des prix de départ ; les frais de transfert et les taxes sont chiffrés séparément.'],
      ],
      links: [['over', 'Villas à plus de 10 millions de bahts', 'Villas clé en main et résidences d’exception'], ['bophut', 'Villas à vendre à Bophut', 'Le village de pêcheurs et la mer'], ['maenam', 'Villas à vendre à Maenam', 'La partie calme de la côte nord'], ['guide-achat-etranger', 'Guide : acheter en tant qu’étranger', 'Cadre légal, étapes, frais et taxes']],
    },
    en: {
      title: 'Koh Samui villas under 10 million baht | Koh Samui Estate',
      desc: 'Private pool villas for sale in Koh Samui under 10 million baht: Eden Tropical, Hidden Jungle, Terra Mare, Baan Lyla, Villa Sea View and Tropical Golf. Prices, sizes and status.',
      eyebrow: 'Budget · up to ฿10 M', h1: 'Koh Samui villas under 10 million baht',
      sub: 'Seven properties from ฿3,600,000, from a furnished studio-villa to a three-bedroom villa.',
      h2: 'What you can buy under 10 million baht',
      intro: [
        'With less than ฿10,000,000, Koh Samui Estate offers three kinds of property: furnished studio-villas in Lipa Noi (Eden Tropical, from ฿3,600,000), new two- and three-bedroom villas in Bophut and Maenam (Terra Mare, Baan Lyla, Villa Sea View, from ฿7,700,000 to ฿9,900,000) and two turnkey, furnished and equipped villas (Tropical Golf, ฿7,900,000).',
        'Hidden Jungle, off-plan from ฿4,890,000, is the most affordable off-plan programme. All prices are starting prices before transfer fees and taxes; each card shows the property’s status.',
      ],
      cardsT: 'Properties under 10 million baht',
      tableT: 'From lowest to highest price', tableIntro: 'Starting prices supplied by the sellers, before transfer fees and taxes.',
      textT: 'What the price does not tell you',
      text: [
        '<strong>The lease and its ground rent.</strong> Under this budget, properties are on a 30-year land lease, and the ground-rent terms differ from one programme to the next. At Terra Mare it is ฿8,250 per month (2-bed) or ฿8,500 (3-bed) for three years, then raised by 5% every 3 years. At Baan Lyla it is paid up to June 2029 and included in the price, then monthly (about ฿8,600 to ฿10,700) with a 5% increase every 5 years. At Eden Tropical the ground fee is ฿25,000 to ฿30,000 per year, revised by 3% every 3 years.',
        '<strong>Furnished or not.</strong> Eden Tropical and the Tropical Golf villas are sold furnished and equipped. Baan Lyla is sold unfurnished, with a fitted kitchen and wardrobes; Villa Sea View furniture is to be arranged separately.',
        '<strong>Costs on top of the price.</strong> Transfer fees and taxes are quoted separately. Our guide to buying as a foreigner details the steps and costs, and the rental yield guide gives income benchmarks, with no guarantee of results.',
      ],
      faqT: 'Frequently asked questions about this budget',
      faq: [
        ['What is the cheapest villa at Koh Samui Estate?', 'Eden Tropical, in Lipa Noi: the one-bedroom villa (43 sqm interior) is offered from ฿3,600,000, delivered furnished, with a private pool. The programme is under construction. Hidden Jungle offers, off-plan, a 2-bedroom villa from ฿4,890,000.'],
        ['Can I buy a three-bedroom villa under 10 million baht?', 'Yes: the 3-bedroom villa at Baan Lyla is offered from ฿8,900,000 (Maenam), the one at Terra Mare from ฿9,300,000 (Bophut), and Villa Sea View from ฿8,900,000 (availability to be confirmed). Prices exclude transfer fees and taxes.'],
        ['Is there an already rented villa in this range?', 'Tropical Golf Villa 2 is rented at ฿80,000 per month, for a price of ฿7,900,000. The actual yield depends on costs and occupancy: see our rental yield guide.'],
        ['Do prices include transfer fees and taxes?', 'No. Prices are starting prices; transfer fees and taxes are quoted separately.'],
      ],
      links: [['over', 'Villas over 10 million baht', 'Turnkey villas and exceptional residences'], ['bophut', 'Villas for sale in Bophut', 'The fishing village and the sea'], ['maenam', 'Villas for sale in Maenam', 'The quiet part of the north coast'], ['guide-achat-etranger', 'Guide: buying as a foreigner', 'Legal framework, steps, fees and taxes']],
    },
  },
  over: {
    fr: {
      title: 'Villa à Koh Samui à plus de 10 millions de bahts | Koh Samui Estate',
      desc: 'Villas de prestige à vendre à Koh Samui au-delà de 10 millions de bahts : Villa Lilouana, Palm Sea View, Ocean 180, Luxury Dream House et Villa Aurora Signature. Prix, surfaces et régime foncier.',
      eyebrow: 'Budget · au-delà de ฿10 M', h1: 'Villas à Koh Samui à plus de 10 millions de bahts',
      sub: 'Cinq biens de ฿11 900 000 à ฿129 000 000 : vue mer, grandes surfaces, villas clé en main.',
      h2: 'Ce qu’on trouve au-delà de 10 millions de bahts',
      intro: [
        'Au-delà de ฿10 000 000, l’offre change de nature : des villas livrées et meublées ou prêtes à vivre (Villa Lilouana, Ocean 180, Villa Aurora Signature) et des biens d’exception sur plan (Palm Sea View, Luxury Dream House Sea View), presque tous avec piscine à débordement et vue sur la mer ou sur le golf.',
        'Les prix vont de ฿11 900 000 à ฿129 000 000. Ils s’entendent hors frais de transfert et taxes, tels que communiqués par les vendeurs ; le statut de chaque bien est indiqué sur sa carte.',
      ],
      cardsT: 'Les biens à plus de 10 millions de bahts',
      tableT: 'Du moins cher au plus cher', tableIntro: 'Prix communiqués par les vendeurs, hors frais de transfert et taxes.',
      textT: 'Trois tranches, trois façons d’acheter',
      text: [
        '<strong>De ฿11,9 à ฿12,9 millions.</strong> Villa Lilouana (Maenam, clé en main, 150 m², trois chambres) et Palm Sea View (Bo Phut, deux villas de 150 m² sur 800 m² de terrain, sur plan, vue mer dégagée) sont les portes d’entrée du segment.',
        '<strong>De ฿18,9 à ฿29,9 millions.</strong> Ocean 180 (Bo Phut, 221 m² habitables, vue mer panoramique, vendue meublée) est livrée et visitable. Luxury Dream House Sea View (Bo Phut, 530 m² sur 1 411 m², quatre chambres dont deux suites parentales vue mer, piscine de 4 × 12 m) est vendue sur plan, livrée entièrement meublée et équipée.',
        '<strong>Villa signature.</strong> Villa Aurora Signature (Plai Laem) compte 1 000 m² habitables et six suites, avec piscine à débordement de 16 m, home cinéma, cave à vin, hammam et salle de sport. Elle est exploitée en location saisonnière.',
        '<strong>Deux montages juridiques.</strong> Palm Sea View et Luxury Dream House sont proposées en bail foncier de 30 ans avec option de rachat du terrain ; Villa Lilouana et Ocean 180 sont vendues avec une société thaïlandaise. Le choix du montage, ses obligations et ses coûts doivent être validés avec un avocat indépendant avant tout engagement.',
      ],
      faqT: 'Questions fréquentes sur ce budget',
      faq: [
        ['Quelle est la villa la plus chère proposée ?', 'Villa Aurora Signature, à Plai Laem, à ฿129 000 000 : 1 000 m² habitables, six suites, piscine à débordement de 16 m, exploitée en location saisonnière.'],
        ['Peut-on visiter une villa déjà construite dans cette gamme ?', 'Oui : Villa Lilouana, Ocean 180 et Villa Aurora Signature sont des villas livrées, visitables. Palm Sea View et Luxury Dream House Sea View sont vendues sur plan.'],
        ['Pourquoi certaines villas sont-elles vendues avec une société thaïlandaise ?', 'Un étranger ne peut pas posséder directement un terrain en Thaïlande ; deux montages coexistent donc : le bail foncier de 30 ans et la société thaïlandaise qui détient le terrain. Chacun a ses obligations et ses coûts : notre guide sur l’achat par un étranger en donne le cadre, et un avocat indépendant doit valider le vôtre.'],
        ['Les prix incluent-ils les frais de transfert et les taxes ?', 'Non. Les prix sont ceux communiqués par les vendeurs, hors frais de transfert et taxes.'],
      ],
      links: [['under', 'Villas à moins de 10 millions de bahts', 'Tous les biens sous ce budget'], ['bophut', 'Villas à vendre à Bophut', 'Le village de pêcheurs et la mer'], ['maenam', 'Villas à vendre à Maenam', 'La partie calme de la côte nord'], ['guide-achat-etranger', 'Guide : acheter en tant qu’étranger', 'Cadre légal, étapes, frais et taxes']],
    },
    en: {
      title: 'Koh Samui villas over 10 million baht | Koh Samui Estate',
      desc: 'Prestige villas for sale in Koh Samui above 10 million baht: Villa Lilouana, Palm Sea View, Ocean 180, Luxury Dream House and Villa Aurora Signature. Prices, sizes and land tenure.',
      eyebrow: 'Budget · above ฿10 M', h1: 'Koh Samui villas over 10 million baht',
      sub: 'Five properties from ฿11,900,000 to ฿129,000,000: sea views, large floor areas, turnkey villas.',
      h2: 'What you find above 10 million baht',
      intro: [
        'Above ฿10,000,000 the offer changes in nature: completed villas, furnished or ready to live in (Villa Lilouana, Ocean 180, Villa Aurora Signature) and exceptional off-plan properties (Palm Sea View, Luxury Dream House Sea View), almost all with an infinity pool and a view over the sea or the golf course.',
        'Prices run from ฿11,900,000 to ฿129,000,000. They exclude transfer fees and taxes, as supplied by the sellers; each card shows the property’s status.',
      ],
      cardsT: 'Properties over 10 million baht',
      tableT: 'From lowest to highest price', tableIntro: 'Prices supplied by the sellers, before transfer fees and taxes.',
      textT: 'Three tiers, three ways to buy',
      text: [
        '<strong>From ฿11.9 to ฿12.9 million.</strong> Villa Lilouana (Maenam, turnkey, 150 sqm, three bedrooms) and Palm Sea View (Bo Phut, two 150 sqm villas on 800 sqm of land, off-plan, open sea view) are the entry points to the segment.',
        '<strong>From ฿18.9 to ฿29.9 million.</strong> Ocean 180 (Bo Phut, 221 sqm of living space, panoramic sea view, sold furnished) is completed and can be visited. Luxury Dream House Sea View (Bo Phut, 530 sqm on 1,411 sqm, four bedrooms including two master suites with sea view, a 4 × 12 m pool) is sold off-plan, delivered fully furnished and equipped.',
        '<strong>Signature villa.</strong> Villa Aurora Signature (Plai Laem) has 1,000 sqm of living space and six suites, with a 16 m infinity pool, home cinema, wine cellar, hammam and gym. It is operated as a seasonal rental.',
        '<strong>Two legal structures.</strong> Palm Sea View and Luxury Dream House are offered on a 30-year land lease with an option to buy the land; Villa Lilouana and Ocean 180 are sold with a Thai company. The choice of structure, its obligations and its costs must be reviewed with an independent lawyer before any commitment.',
      ],
      faqT: 'Frequently asked questions about this budget',
      faq: [
        ['What is the most expensive villa offered?', 'Villa Aurora Signature, in Plai Laem, at ฿129,000,000: 1,000 sqm of living space, six suites, a 16 m infinity pool, operated as a seasonal rental.'],
        ['Can I visit an already built villa in this range?', 'Yes: Villa Lilouana, Ocean 180 and Villa Aurora Signature are completed villas that can be visited. Palm Sea View and Luxury Dream House Sea View are sold off-plan.'],
        ['Why are some villas sold with a Thai company?', 'A foreigner cannot directly own land in Thailand, so two structures coexist: the 30-year land lease and the Thai company that holds the land. Each has its own obligations and costs: our guide to buying as a foreigner explains the framework, and an independent lawyer must review yours.'],
        ['Do prices include transfer fees and taxes?', 'No. Prices are those supplied by the sellers, before transfer fees and taxes.'],
      ],
      links: [['under', 'Villas under 10 million baht', 'Every property under this budget'], ['bophut', 'Villas for sale in Bophut', 'The fishing village and the sea'], ['maenam', 'Villas for sale in Maenam', 'The quiet part of the north coast'], ['guide-achat-etranger', 'Guide: buying as a foreigner', 'Legal framework, steps, fees and taxes']],
    },
  },
};
const PAGE_ITEMS = { hub: Object.keys(CATALOG).sort((a, b) => CATALOG[a].price - CATALOG[b].price), bophut: BOPHUT, maenam: MAENAM, under: UNDER, over: OVER };
const HERO = {
  hub: { src: 'ocean-180/panorama.jpg', alt: H('Vue mer panoramique depuis les hauteurs de Bo Phut, Koh Samui', 'Panoramic sea view from the hills of Bo Phut, Koh Samui') },
  bophut: { src: 'luxury-dream-house/panoramic-coastline.jpg', alt: H('Vue panoramique sur la côte nord de Koh Samui depuis les hauteurs de Bo Phut', 'Panoramic view of the north coast of Koh Samui from the hills of Bo Phut') },
  maenam: { src: 'baan-lyla/aerial.jpg', alt: H('Vue aérienne du programme Baan Lyla, villas de plain-pied à Mae Nam', 'Aerial view of the Baan Lyla programme, single-storey villas in Mae Nam') },
  under: { src: 'eden-tropical/hero-aerial.jpg', alt: H('Vue aérienne du programme Eden Tropical à Lipa Noi, villas avec piscine privée', 'Aerial view of the Eden Tropical programme in Lipa Noi, villas with private pools') },
  over: { src: 'palm-sea-view/facade-hillside.jpg', alt: H('Palm Sea View : villa et jardin tropical sur les hauteurs de Bo Phut', 'Palm Sea View: villa and tropical garden in the hills of Bo Phut') },
};
const T = {
  fr: { home: 'Accueil', hub: 'Acheter à Koh Samui', cols: ['Bien', 'Quartier', 'Type', 'À partir de', 'Statut'], cardCta: 'Voir le bien →', updated: (d) => `Prix et statuts vérifiés le ${d}, hors frais de transfert et taxes.`, ctaE: 'Parlons de votre projet', ctaH: 'Recevez le dossier complet', ctaP: 'Plans, photos haute définition, détail du bail et conditions d’acquisition, envoyés sous 24 h par notre équipe locale francophone.', ctaB: 'Nous contacter', disc: 'Informations générales à titre indicatif ; elles ne constituent pas un conseil juridique ou fiscal. Les chiffres sont communiqués par les vendeurs et peuvent évoluer : à confirmer avec le dossier contractuel et un avocat indépendant.', all: 'Voir aussi' },
  en: { home: 'Home', hub: 'Buy in Koh Samui', cols: ['Property', 'Area', 'Type', 'From', 'Status'], cardCta: 'View property →', updated: (d) => `Prices and statuses checked on ${d}, before transfer fees and taxes.`, ctaE: 'Let’s talk about your project', ctaH: 'Get the full file', ctaP: 'Plans, high-definition photos, lease details and acquisition terms, sent within 24 hours by our French-speaking local team.', ctaB: 'Contact us', disc: 'General information for guidance only; it is not legal or tax advice. Figures are supplied by the sellers and may change: to be confirmed against the contractual file and an independent lawyer.', all: 'See also' },
};

/* ------------------------------------------------------------------ gabarit : en-tête / pied repris des pages existantes */
function absolutize(html, baseDir) {
  const base = new URL(baseDir, SITE + '/');
  return html.replace(/(href|src)="([^"#:][^"]*?)(#[^"]*)?"/g, (m, a, v, h = '') => {
    if (/^(https?:|mailto:|tel:|\/|data:)/.test(v)) return m;
    return `${a}="${new URL(v, base).pathname}${h}"`;
  });
}
function shell(l) {
  const src = l === 'fr' ? 'villas-a-vendre/index.html' : 'en/villas-a-vendre/index.html';
  const h = fs.readFileSync(path.join(PUB, src), 'utf8');
  const baseDir = l === 'fr' ? '/villas-a-vendre/' : '/en/villas-a-vendre/';
  const pick = (re) => { const m = h.match(re); if (!m) throw new Error('gabarit introuvable ' + re); return m[0]; };
  return {
    header: absolutize(pick(/<header>[\s\S]*?<\/header>/), baseDir),
    mnav: absolutize(pick(/<div class="mnav">[\s\S]*?<\/div>\s*<\/div>/), baseDir),
    footer: absolutize(pick(/<footer>[\s\S]*?<\/footer>/), baseDir),
  };
}

/* ------------------------------------------------------------------ rendu */
const imgDims = {};
function cardImg(id) { return `/images/selection/${id}.jpg`; }
function heroImg(id) { return `/images/selection/hero-${id}.jpg`; }

function renderCards(ids, l) {
  return ids.map((id) => {
    const c = CATALOG[id];
    const cls = STATUS_CLASS[c.kind];
    return `<a class="parcel" href="${c.href[l]}"><div class="im"><img src="${cardImg(id)}" width="720" height="900" alt="${esc(c.alt[l])}" loading="lazy" decoding="async"><span class="badge ${cls}">${esc(c.badge[l])}</span></div>`
      + `<div class="bd"><div class="st">${esc(c.zoneLabel[l])}</div><h3>${esc(c.name)}</h3><p>${esc(c.blurb[l])}</p>`
      + `<div class="lp">${esc(c.priceText[l])}</div>${c.lots ? `<div class="lavail" data-prog="${id}"></div>` : ''}<ul class="lf">${c.facts[l].map((f) => `<li>${esc(f)}</li>`).join('')}</ul>`
      + `<span class="link-under" style="margin-top:14px;font-size:10px">${esc(T[l].cardCta)}</span></div></a>`;
  }).join('');
}
function renderTable(ids, l) {
  const cols = T[l].cols;
  const rows = ids.map((id) => {
    const c = CATALOG[id];
    return `<tr><th scope="row"><a href="${c.href[l]}">${esc(c.name)}</a></th><td>${esc(c.zoneLabel[l])}</td><td>${esc(c.type[l])}<br><small>${esc(c.surface[l])}</small></td><td>${esc(c.priceText[l])}</td><td>${esc(c.badge[l])}</td></tr>`;
  }).join('');
  return `<div class="rtable-w" data-reveal><table class="rtable"><thead><tr>${cols.map((x) => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
}
function linkTarget(key, l) {
  if (PAGES[key]) return U(key, l);
  return GUIDE(key.replace('guide-', ''), l);
}

function renderPage(pid, l) {
  const c = CONTENT[pid][l], t = T[l], sh = shell(l), page = PAGES[pid];
  const url = SITE + U(pid, l), other = l === 'fr' ? 'en' : 'fr';
  const hreflang = (lang, u) => `<link rel="alternate" hreflang="${lang}" href="${SITE}${u}">`;
  const ids = PAGE_ITEMS[pid];
  const hub = U('hub', l);
  const crumbs = pid === 'hub'
    ? [[t.home, l === 'fr' ? '/' : '/en/index.html'], [c.h1, U('hub', l)]]
    : [[t.home, l === 'fr' ? '/' : '/en/index.html'], [t.hub, hub], [c.h1, U(pid, l)]];
  const bc = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: SITE + u })) };
  const faq = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: c.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
  const list = { '@context': 'https://schema.org', '@type': 'ItemList', name: c.h1, itemListElement: ids.map((id, i) => ({ '@type': 'ListItem', position: i + 1, name: CATALOG[id].name, url: SITE + CATALOG[id].href[l] })) };
  const sw = (lang) => (lang === l ? `<a class="on" aria-current="page">${lang.toUpperCase()}</a>` : `<a href="${U(pid, lang)}">${lang.toUpperCase()}</a>`);
  const lang = `<span class="lang">${sw('fr')}${sw('en')}</span>`;
  const langM = `<div class="lang">${sw('fr')}${sw('en')}</div>`;
  const header = sh.header.replace(/ class="active"/g, '').replace(/<span class="lang">[\s\S]*?<\/span>/, lang);
  const mnav = sh.mnav.replace(/<div class="lang">[\s\S]*?<\/div>/, langM);
  const footer = sh.footer;
  const moreLinks = c.links.map(([k, tt, s]) => `<li><a href="${linkTarget(k, l)}">${esc(tt)}</a><small>${esc(s)}</small></li>`).join('');
  const hubExtra = pid === 'hub' ? `<li><a href="${c.all.href}">${esc(c.all.t)}</a><small>${esc(c.all.s)}</small></li>` : '';

  let body = '';
  body += `<div class="phero"><img fetchpriority="high" width="1600" height="900" src="${heroImg(pid)}" alt="${esc(HERO[pid].alt[l])}"><div class="wrap phero-in"><span class="eyebrow">${esc(c.eyebrow)}</span><h1>${esc(c.h1)}</h1><div class="sub">${esc(c.sub)}</div></div></div>\n`;
  body += `<section class="alt"><div class="wrap sec-head" style="margin-bottom:0"><span class="eyebrow" data-reveal>${esc(t.hub)}</span><h2 data-reveal>${esc(c.h2)}</h2><div data-reveal>${c.intro.map((p) => `<p>${p}</p>`).join('')}</div></div></section>\n`;
  if (pid === 'hub') {
    body += `<section style="padding-top:clamp(40px,6vw,72px)"><div class="wrap"><div class="rtxt"><h2 data-reveal>${esc(c.pickT)}</h2></div><ul class="rlinks" data-reveal style="margin-top:14px">${c.picks.map(([k, tt, s]) => `<li><a href="${U(k, l)}">${esc(tt)}</a><small>${esc(s)}</small></li>`).join('')}</ul></div></section>\n`;
  } else {
    body += `<section style="padding-top:clamp(40px,6vw,72px)"><div class="wrap"><div class="rtxt" style="text-align:center;max-width:none;margin-bottom:clamp(28px,4vw,44px)"><h2 data-reveal>${esc(c.cardsT)}</h2></div><div class="parcels lcards" data-reveal>${renderCards(ids, l)}</div></div></section>\n`;
  }
  body += `<section id="comparer"${pid === 'hub' ? ' class="alt"' : ''}><div class="wrap"><div class="rtxt"><span class="eyebrow" data-reveal>${l === 'fr' ? 'Comparatif' : 'Comparison'}</span><h2 data-reveal>${esc(c.tableT)}</h2><p data-reveal>${esc(c.tableIntro)}</p></div>${renderTable(ids, l)}<p class="lupd" data-reveal>${esc(t.updated(dateTxt[l]))}</p></div></section>\n`;
  if (c.text) body += `<section class="alt"><div class="wrap"><div class="rtxt"><span class="eyebrow" data-reveal>${l === 'fr' ? 'À savoir' : 'Good to know'}</span><h2 data-reveal>${esc(c.textT)}</h2>${c.text.map((p) => `<p data-reveal>${p}</p>`).join('')}</div></div></section>\n`;
  body += `<section><div class="wrap"><div class="rfaq" data-reveal><h3 class="rfaq-t">${esc(c.faqT)}</h3>${c.faq.map(([q, a]) => `<div><h3>${esc(q)}</h3><p>${esc(a)}</p></div>`).join('')}</div>`
    + `<div class="rtxt" data-reveal style="margin-top:clamp(30px,4vw,48px)"><span class="eyebrow">${esc(c.more || t.all)}</span></div><ul class="rlinks" data-reveal style="margin-top:14px">${moreLinks}${hubExtra}</ul>`
    + `<p class="disc lupd" data-reveal>${esc(t.disc)}</p></div></section>\n`;
  body += `<section class="alt"><div class="wrap sec-head" style="margin-bottom:0"><span class="eyebrow">${esc(t.ctaE)}</span><h2>${esc(t.ctaH)}</h2><p>${esc(t.ctaP)}</p><div style="margin-top:26px"><a href="${l === 'fr' ? '/contact.html' : '/en/contact.html'}" class="btn">${esc(t.ctaB)}</a></div></div></section>\n`;

  const og = (p, v) => `<meta property="${p}" content="${esc(v)}">`;
  const head = `<!DOCTYPE html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="theme-color" content="#33544C">
<title>${esc(c.title)}</title>
<meta name="description" content="${esc(c.desc)}">
<link rel="preload" href="/fonts/jost-300-latin.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/fonts/cormorant-garamond-400-latin.woff2" as="font" type="font/woff2" crossorigin><link rel="preconnect" href="https://x3jcttot.apicdn.sanity.io" crossorigin><link rel="preconnect" href="https://cdn.sanity.io">
<link rel="stylesheet" href="/css/site.css?v=20261218">
<link rel="stylesheet" href="/css/landing.css?v=${TODAY.replace(/-/g, '')}">
<link rel="canonical" href="${url}">
${hreflang('fr-FR', U(pid, 'fr'))}
${hreflang('en', U(pid, 'en'))}
${hreflang('x-default', U(pid, 'en'))}
${og('og:type', 'website')}
${og('og:site_name', 'Koh Samui Estate')}
${og('og:locale', l === 'fr' ? 'fr_FR' : 'en_US')}
${og('og:title', c.title)}
${og('og:description', c.desc)}
${og('og:url', url)}
<meta property="og:image" content="${SITE}/og-image.jpg">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json" id="od-schema-breadcrumb">${JSON.stringify(bc)}</script>
<script type="application/ld+json" id="od-schema-faq">${JSON.stringify(faq)}</script>
<script type="application/ld+json" id="od-schema-itemlist">${JSON.stringify(list)}</script>
</head>
<body>

${header}
${mnav}

${body}
${footer}

<script src="/js/cms.js?v=20261218"></script>
<script src="/js/site.js?v=20261220"></script>
${pid !== 'hub' && ids.some((id) => CATALOG[id].lots) ? `<script src="/js/landing-avail.js?v=20261218" defer></script>\n` : ''}</body>
</html>
`;
  return head;
}

/* ------------------------------------------------------------------ vignettes */
async function makeImages() {
  const out = path.join(PUB, 'images', 'selection');
  fs.mkdirSync(out, { recursive: true });
  let sharpLib = null;
  const sharp = (...args) => {
    if (!sharpLib) { sharpLib = createRequire(process.env.SHARP_FROM || import.meta.url)('sharp'); }
    return sharpLib(...args);
  }; // sharp n'est chargé que si une vignette manque (npm i sharp)
  for (const [id, c] of Object.entries(CATALOG)) {
    const f = path.join(out, `${id}.jpg`);
    if (!fs.existsSync(f)) await sharp(fs.readFileSync(path.join(PUB, 'images', c.img))).rotate().resize(720, 900, { fit: 'cover', position: 'attention' }).jpeg({ quality: 78, mozjpeg: true }).toFile(f);
  }
  for (const [id, hh] of Object.entries(HERO)) {
    const f = path.join(out, `hero-${id}.jpg`);
    if (!fs.existsSync(f)) await sharp(fs.readFileSync(path.join(PUB, 'images', hh.src))).rotate().resize(1600, 900, { fit: 'cover', position: 'attention' }).jpeg({ quality: 76, mozjpeg: true }).toFile(f);
  }
}

/* ------------------------------------------------------------------ contrôle Sanity (lecture seule) */
async function checkSanity() {
  try {
    const q = encodeURIComponent('{"prog":*[_type=="programme"]{name,"f":facts[].en},"v":*[_type=="villaDispo"]{name,price}}');
    const r = await fetch(`https://x3jcttot.apicdn.sanity.io/v2024-01-01/data/query/production?query=${q}`);
    const j = (await r.json()).result;
    const warn = [];
    const fmt = (n) => (n >= 1e6 ? (n / 1e6).toLocaleString('en-US', { maximumFractionDigits: 2 }) : n);
    for (const p of j.prog) {
      const key = Object.keys(CATALOG).find((k) => CATALOG[k].name.toLowerCase() === p.name.toLowerCase());
      if (!key) { warn.push(`programme Sanity non couvert : ${p.name}`); continue; }
      const txt = p.f.join(' ');
      const want = fmt(CATALOG[key].price);
      if (!txt.includes(String(want)) && !txt.replace(/,/g, '').includes(String(CATALOG[key].price))) warn.push(`${p.name} : prix catalogue ${want} M absent des faits Sanity (« ${txt} »)`);
    }
    for (const v of j.v) {
      const key = Object.keys(CATALOG).find((k) => CATALOG[k].price === v.price && CATALOG[k].name.replace(/[—-]/g, ' ').replace(/\s+/g, ' ').toLowerCase().startsWith(v.name.replace(/[—-]/g, ' ').replace(/\s+/g, ' ').toLowerCase().slice(0, 12)));
      if (!key) warn.push(`villa Sanity sans correspondance exacte nom+prix : ${v.name} ${v.price}`);
    }
    console.log(warn.length ? 'ÉCARTS SANITY :\n - ' + warn.join('\n - ') : 'Sanity : catalogue cohérent');
  } catch (e) { console.log('Contrôle Sanity ignoré :', e.message); }
}

/* ------------------------------------------------------------------ sitemap / llms.txt */
function updateSitemap() {
  const f = path.join(PUB, 'sitemap.xml');
  let sm = fs.readFileSync(f, 'utf8');
  sm = sm.replace(/\s*<!-- landings:start -->[\s\S]*?<!-- landings:end -->/, '');
  const entries = [];
  for (const pid of Object.keys(PAGES)) for (const l of ['fr', 'en']) {
    entries.push(`  <url>\n    <loc>${SITE}${U(pid, l)}</loc>\n    <lastmod>${TODAY}</lastmod>\n    <xhtml:link rel="alternate" hreflang="fr-FR" href="${SITE}${U(pid, 'fr')}"/>\n    <xhtml:link rel="alternate" hreflang="en" href="${SITE}${U(pid, 'en')}"/>\n    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${U(pid, 'en')}"/>\n  </url>`);
  }
  sm = sm.replace('</urlset>', `  <!-- landings:start -->\n${entries.join('\n')}\n  <!-- landings:end -->\n</urlset>`);
  fs.writeFileSync(f, sm);
}
function updateLlms() {
  const f = path.join(PUB, 'llms.txt');
  let s = fs.readFileSync(f, 'utf8');
  s = s.replace(/\n?<!-- landings:start -->[\s\S]*?<!-- landings:end -->\n?/, '\n');
  const lines = ['## Buying guides by area and budget', '',
    `- [Buy a villa in Koh Samui: by area and budget](${SITE}${U('hub', 'en')}): all twelve properties in one place, with prices and status.`,
    `- [Villas for sale in Bophut](${SITE}${U('bophut', 'en')}): Terra Mare, Palm Sea View, Luxury Dream House Sea View, Ocean 180.`,
    `- [Villas for sale in Maenam](${SITE}${U('maenam', 'en')}): Baan Lyla, Villa Sea View, Villa Lilouana, Hidden Jungle (off-plan).`,
    `- [Koh Samui villas under 10 million baht](${SITE}${U('under', 'en')}): from THB 3.6 M, seven properties.`,
    `- [Koh Samui villas over 10 million baht](${SITE}${U('over', 'en')}): from THB 11.9 M to THB 129 M, five properties.`];
  s = s.replace(/\s*$/, '\n') + `\n<!-- landings:start -->\n${lines.join('\n')}\n<!-- landings:end -->\n`;
  fs.writeFileSync(f, s);
}

/* ------------------------------------------------------------------ main */
await makeImages();
for (const pid of Object.keys(PAGES)) for (const l of ['fr', 'en']) {
  const f = path.join(PUB, PAGES[pid].dir[l], PAGES[pid].file[l]);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, renderPage(pid, l));
}
fs.writeFileSync(path.join(PUB, 'css', 'landing.css'), `/* Pages d'atterrissage « acheter une villa à Koh Samui » (généré par tools/gen-landings.mjs) */
.lcards{grid-template-columns:repeat(auto-fit,minmax(250px,300px))}
.parcel{display:block;color:inherit}
.parcel h3{font-family:'Cormorant Garamond';font-size:23px;font-weight:600;margin:6px 0 8px}
.parcel .lp{margin-top:12px;font-size:15px;font-weight:500;color:var(--ink)}
.parcel .lf{list-style:none;padding:0;margin:10px 0 0;font-size:13px;color:var(--ink-soft)}
.parcel .lf li{padding:6px 0;border-top:1px solid var(--line)}
.sec-head p+p{margin-top:14px}
.lavail{min-height:22px;margin-top:8px;font-size:12px;letter-spacing:.02em;color:var(--ink-soft)}
.lavail.ok::before,.lavail.last::before,.lavail.out::before{content:"";display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:8px;vertical-align:1px;background:var(--celadon)}
.lavail.last{color:var(--ink);font-weight:500}
.lavail.last::before{background:#c9a063}
.lavail.out::before{background:#b9b2a6}
.rtable small{color:var(--ink-soft);font-size:13px}
.rtable a{color:inherit;border-bottom:1px solid var(--celadon)}
.lupd{max-width:820px;margin:18px auto 0;font-size:13px;color:var(--ink-soft)}
@media(max-width:560px){.lcards{grid-template-columns:1fr}}
`);
updateSitemap();
updateLlms();
await checkSanity();
console.log('pages générées :', Object.keys(PAGES).length * 2);
