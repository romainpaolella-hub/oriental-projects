/**
 * Génère les pages du programme Hidden Jungle (FR + EN) :
 *   index, residence, villas, 4 pages modèle (villa-essential / signature / family / prestige),
 *   localisation, investissement + le plan interactif (plan-des-lots.html, noindex).
 *
 * Usage :  node tools/gen-hidden-jungle.mjs
 *
 * Source des chiffres : brochures HIDDEN JUNGLE FR/EN (21/12/2026). Rien n'est inventé :
 * durée du bail, échéancier, date de livraison et ameublement ne figurent PAS dans la brochure
 * (les pages renvoient au contrat). Pour changer un prix / une surface : modifier MODELS ci-dessous
 * puis relancer le script (penser aussi à CATALOG dans tools/gen-landings.mjs).
 * Le plan interactif lit le statut des villas dans Sanity (lotPlan « hidden-jungle ») ; la géométrie
 * des parcelles (POLYS) est mesurée sur public/images/hidden-jungle/masterplan-lots.jpg (2400 × 1236).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const IMG = '/images/hidden-jungle/';
const CSS_V = '20261218', CMS_V = '20261218', SITE_V = '20261221', PLAN_V = '20261221';
const SITE = 'https://kohsamuiestate.com';

/* ------------------------------------------------------------------ DONNÉES (brochure) */
const MODELS = {
  essential: { name: 'Jungle Essential', short: 'ESS', file: 'villa-essential', beds: 2, baths: 2, from: 4890000, interior: 85, total: 187, plot: '316–371', terrace: 45, pool: '8 × 3', sala: '5 × 3', leasing: 5300, lots: [14, 15, 16, 17], layout: 'layout-essential-v2.jpg', hero: 'villa-ext-2.jpg' },
  signature: { name: 'Jungle Signature', short: 'SIG', file: 'villa-signature', beds: 2, baths: 2, from: 5390000, interior: 85, total: 199, plot: '465–472', terrace: 51, pool: '10 × 3', sala: '7 × 3', leasing: 6200, lots: [11, 12, 13], layout: 'layout-signature-v2.jpg', hero: 'villa-ext-1.jpg' },
  family: { name: 'Jungle Family', short: 'FAM', file: 'villa-family', beds: 3, baths: 2, from: 5490000, interior: 100, total: 204, plot: '406–422', terrace: 47, pool: '8 × 3', sala: '5 × 3', leasing: 6300, lots: [1, 2, 3, 4], layout: 'layout-family-v2.jpg', hero: 'family-ext.jpg' },
  prestige: { name: 'Jungle Prestige', short: 'PRE', file: 'villa-prestige', beds: 3, baths: 3, from: 6990000, interior: 129, total: 250, plot: '567–604', terrace: 58, pool: '10 × 3', sala: '7 × 3', leasing: 7000, lots: [5, 6, 7, 8, 9, 10], layout: 'layout-prestige-v2.jpg', hero: 'prestige-table.jpg' },
};
const ORDER = ['essential', 'signature', 'family', 'prestige'];
const PLOTS = { 1: 422, 2: 407, 3: 411, 4: 406, 5: 579, 6: 578, 7: 575, 8: 567, 9: 604, 10: 588, 11: 465, 12: 471, 13: 472, 14: 371, 15: 325, 16: 316, 17: 352 };
// Sommets des parcelles en pixels du plan masse (2400 × 1236), mesurés puis vérifiés par superposition.
const POLYS = {
  1: [[1908, 635], [2170, 662], [2150, 925], [1908, 940]], 2: [[1693, 625], [1908, 635], [1908, 940], [1693, 962]], 3: [[1497, 618], [1693, 625], [1693, 962], [1497, 967]], 4: [[1312, 617], [1497, 618], [1497, 967], [1312, 978]],
  5: [[1064, 616], [1312, 617], [1312, 978], [1064, 990]], 6: [[824, 618], [1064, 616], [1064, 990], [824, 1020]], 7: [[596, 620], [824, 618], [824, 1020], [596, 1030]], 8: [[370, 620], [596, 620], [596, 1030], [358, 1030], [358, 660], [370, 660]],
  9: [[100, 578], [288, 578], [288, 660], [358, 660], [358, 1030], [105, 972]], 10: [[83, 143], [325, 150], [325, 490], [288, 490], [288, 578], [100, 578]],
  11: [[325, 150], [537, 157], [537, 545], [370, 545], [370, 490], [325, 490]], 12: [[537, 157], [740, 160], [740, 545], [537, 545]], 13: [[740, 160], [942, 165], [942, 545], [740, 545]],
  14: [[942, 165], [1106, 183], [1106, 545], [942, 545]], 15: [[1106, 183], [1282, 258], [1282, 545], [1106, 545]], 16: [[1282, 258], [1482, 318], [1482, 545], [1282, 545]], 17: [[1482, 318], [1805, 440], [1805, 545], [1482, 545]],
};
const LOTS = [];
for (const k of ORDER) for (const id of MODELS[k].lots) LOTS.push({ id: String(id), type: k, terrain: PLOTS[id], poly: POLYS[id] });
LOTS.sort((a, b) => a.id - b.id);
const FILES = ['index', 'residence', 'villas', 'villa-essential', 'villa-signature', 'villa-family', 'villa-prestige', 'localisation', 'investissement'];

/* ------------------------------------------------------------------ OUTILS */
const jpgCache = {};
function dims(f) {
  if (jpgCache[f]) return jpgCache[f];
  const b = fs.readFileSync(ROOT + IMG + f);
  let i = 2, r = [0, 0];
  while (i < b.length) {
    if (b[i] !== 0xff) { i++; continue; }
    const m = b[i + 1];
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) { r = [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; break; }
    i += 2 + b.readUInt16BE(i + 2);
  }
  return (jpgCache[f] = r);
}
const wh = (f) => { const d = dims(f); return ` width="${d[0]}" height="${d[1]}"`; };
const grp = (n, fr, html) => { const s = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, fr ? (html ? '&nbsp;' : '\u00a0') : ','); return s; };
const thb = (n, fr, html = true) => '฿' + grp(n, fr, html);
const bn = (s) => s.replace(/ (m²|THB|%|min)/g, '&nbsp;$1');
const rows = (a) => a.map((r) => `<div class="row"><span>${r[0]}</span><b>${bn(r[1])}</b></div>`).join('');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const strip = (s) => s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ');

/* ------------------------------------------------------------------ TEXTES */
const T = {
  fr: {
    lang: 'fr', locale: 'fr_FR', base: '/hidden-jungle/', otherBase: '/en/hidden-jungle/',
    nav: [['Accueil', '../index.html'], ['Programmes', '../index.html#programmes'], ['Villas disponibles', '../villas-a-vendre/index.html'], ['Réalisations', '../index.html#realisations'], ['Contact', '../contact.html']],
    sub: { index: 'Hidden Jungle', residence: 'Résidence', villas: 'Villas', loc: 'Localisation', inv: 'Investir' },
    cta: '../contact.html?programme=hidden-jungle', ctaLbl: 'Recevoir la brochure', planLbl: 'Réserver sur le plan',
    home: 'Accueil', brand: 'Hidden Jungle', badge: 'Sur plan',
    notice: '<b>Vues d’artiste non contractuelles.</b> Plans de présentation, hors échelle. Surfaces, prix et conditions définitifs précisés dans la documentation contractuelle.',
    bedsTxt: (n) => `${n} chambres`, bathsTxt: (n) => `${n} salle${n > 1 ? 's' : ''} de bain`,
    fromTxt: 'dès', startLbl: 'Prix de départ', modelsTxt: 'modèles',
    specs: { interior: 'Surface intérieure', total: 'Surface totale', plot: 'Terrain', terrace: 'Terrasse', pool: 'Piscine privée', sala: 'Sala extérieur', parking: 'Stationnement', leasing: 'Loyer du terrain', baths: 'Salles de bain', beds: 'Chambres', lots: 'Villas du plan' },
    carport: 'Double carport', perMonth: '/ mois', lotsWord: (a) => (a.length > 1 ? `villas ${a[0]} à ${a[a.length - 1]}` : `villa ${a[0]}`),
    title: {
      index: 'Hidden Jungle — 17 villas avec piscine à Mae Nam, Koh Samui | Koh Samui Estate',
      residence: 'La résidence Hidden Jungle — plan masse et prestations, Mae Nam | Koh Samui Estate',
      villas: 'Les 4 modèles de villas Hidden Jungle — dès ฿4 890 000 | Koh Samui Estate',
      'villa-essential': 'Villa Jungle Essential — 2 chambres dès ฿4 890 000, Mae Nam | Koh Samui Estate',
      'villa-signature': 'Villa Jungle Signature — 2 chambres dès ฿5 390 000, Mae Nam | Koh Samui Estate',
      'villa-family': 'Villa Jungle Family — 3 chambres dès ฿5 490 000, Mae Nam | Koh Samui Estate',
      'villa-prestige': 'Villa Jungle Prestige — 3 chambres dès ฿6 990 000, Mae Nam | Koh Samui Estate',
      localisation: 'Localisation Hidden Jungle — Mae Nam, près de la cascade Tan Rua | Koh Samui Estate',
      investissement: 'Acheter à Hidden Jungle — prix, loyer du terrain et réservation | Koh Samui Estate',
    },
    desc: {
      index: 'Hidden Jungle : 17 villas privées avec piscine, terrasse et sala à Mae Nam, Koh Samui, près de la cascade Tan Rua. 4 modèles de 2 et 3 chambres dès ฿4 890 000.',
      residence: 'La résidence Hidden Jungle à Mae Nam : 17 villas de part et d’autre d’une voie interne de 6 m, plan masse interactif avec disponibilité des villas et prestations communes.',
      villas: 'Les 4 modèles Hidden Jungle : Essential (2 ch., dès ฿4 890 000), Signature (2 ch.), Family (3 ch.) et Prestige (3 ch., ฿6 990 000). Comparatif complet.',
      'villa-essential': 'Villa Jungle Essential à Hidden Jungle : 2 chambres, 85 m² intérieurs, 187 m² au total, piscine 8 × 3 m, terrain de 316 à 371 m², dès ฿4 890 000.',
      'villa-signature': 'Villa Jungle Signature à Hidden Jungle : 2 chambres, 85 m² intérieurs, 199 m² au total, piscine 10 × 3 m, terrain de 465 à 472 m², dès ฿5 390 000.',
      'villa-family': 'Villa Jungle Family à Hidden Jungle : 3 chambres, 100 m² intérieurs, 204 m² au total, piscine 8 × 3 m, terrain de 406 à 422 m², dès ฿5 490 000.',
      'villa-prestige': 'Villa Jungle Prestige à Hidden Jungle : 3 chambres, 3 salles de bain, 129 m² intérieurs, 250 m² au total, piscine 10 × 3 m, terrain de 567 à 604 m², dès ฿6 990 000.',
      localisation: 'Hidden Jungle est à Mae Nam, Koh Samui : cascade Tan Rua et zipline à 3 minutes, plage à 9 minutes, embarcadère Lomprayah à 12 minutes, aéroport à 30 minutes.',
      investissement: 'Acheter à Hidden Jungle : prix de départ de chaque modèle, loyer du terrain payé d’avance par périodes de 3 ans, réservation sur le plan et questions fréquentes.',
    },
    idx: {
      heroEy: 'Programme sur plan · Mae Nam, Koh Samui', heroSub: '17 villas privées avec piscine, au cœur de la nature tropicale — dès ฿4 890 000.', heroBtn2: 'Recevoir la brochure',
      progEy: 'Le programme · Mae Nam', progH: 'Un écrin tropical, entre nature et intimité.',
      progP: 'Hidden Jungle réunit 17 villas privées dans un environnement luxuriant à Mae Nam, à proximité de la cascade Tan Rua et de la zipline. Quatre modèles de 2 et 3 chambres, une architecture aux teintes naturelles en harmonie avec la végétation : chaque villa dispose de sa piscine, de sa terrasse, d’un sala extérieur et d’un double carport.',
      facts: [['17', 'Villas privées'], ['4', 'Modèles de villas'], ['2 & 3', 'Chambres'], ['dès ฿4,89 M', 'Prix de départ']],
      modEy: 'Les modèles', modH: 'Quatre villas, du 2 au 3 chambres', modP: 'Essential, Signature, Family et Prestige partagent la même écriture : des espaces ouverts sur la terrasse, la piscine et le jardin, pour vivre dedans-dehors.',
      stEy: 'Mae Nam · Nature et plage', stH: 'À trois minutes de la cascade Tan Rua',
      stP1: 'Hidden Jungle se trouve à Mae Nam, sur la côte nord de Koh Samui, dans un environnement tropical luxuriant. La cascade Tan Rua et la zipline de Mae Nam sont à 3 minutes, la plage de Mae Nam à 9 minutes.',
      stP2: 'La résidence s’organise de part et d’autre d’une voie interne de 6 mètres, chaque villa disposant de sa propre parcelle, de 316 à 604 m² selon le modèle.',
      moreEy: 'Pour aller plus loin', moreH: 'Explorez le programme en détail', discover: 'Découvrir →',
      cards: [['residence.html', 'La Résidence', 'Plan masse interactif', 'Les 17 villas sur plan, leur disponibilité et les prestations communes.', 'villa-ext-3.jpg'], ['villas.html', 'Les Villas', '4 modèles', 'Comparez Essential, Signature, Family et Prestige : surfaces, piscine, prix.', 'villa-ext-1.jpg'], ['localisation.html', 'Localisation', 'Mae Nam, Koh Samui', 'Cascade, zipline, plage, embarcadère et aéroport : les temps de trajet.', 'terrasse-piscine.jpg'], ['investissement.html', 'Investir', 'Prix, loyer du terrain & réservation', 'Prix de départ par modèle, loyer du terrain et comment réserver.', 'prestige-table.jpg']],
      ctaEy: 'Intéressé par Hidden Jungle ?', ctaH: 'Recevez la brochure et les conditions',
    },
    res: {
      heroEy: 'Résidence', hero: 'La Résidence', eyebrow: 'Une résidence intime', h: 'Dix-sept villas, une voie interne, la nature tout autour',
      p1: 'Hidden Jungle est une résidence privée de 17 villas à Mae Nam, à proximité de la cascade Tan Rua et de la zipline. L’architecture adopte des teintes naturelles qui s’accordent à la végétation, et chaque séjour s’ouvre sur la terrasse et la piscine privée.',
      p2: 'Les villas se répartissent de part et d’autre d’une voie interne de 6 mètres. Chacune dispose de sa parcelle, de sa piscine, de sa terrasse, d’un sala extérieur et d’un double carport.',
      specsEy: 'La résidence en chiffres', specsH: '17 villas, 4 modèles',
      comp: 'Composition de la résidence', compRows: [['Total villas', '17 villas privées'], ['Jungle Prestige', '6 villas · n° 5 à 10'], ['Jungle Family', '4 villas · n° 1 à 4'], ['Jungle Signature', '3 villas · n° 11 à 13'], ['Jungle Essential', '4 villas · n° 14 à 17'], ['Voie interne', '6 m de large']],
      comm: 'Prestations de chaque villa', commRows: [['Piscine privée', '8 × 3 m ou 10 × 3 m'], ['Terrasse', '45 à 58 m²'], ['Sala extérieur', '5 × 3 m ou 7 × 3 m'], ['Stationnement', 'Double carport'], ['Terrain', '316 à 604 m²']],
      specsNote: 'Vues d’artiste. Surfaces telles que présentées dans la brochure ; détail au contrat.',
      mapEy: 'Plan masse interactif', mapH: 'Choisissez votre villa sur le plan', mapP: 'Cliquez sur une villa pour voir son modèle, son terrain, son prix et sa disponibilité en temps réel. Filtrez par statut ou par modèle.',
      planTitle: 'Plan interactif des villas — résidence Hidden Jungle', planNote: 'Plan masse d’artiste, hors échelle. Disponibilité mise à jour par notre équipe, à titre indicatif ; l’emplacement exact est confirmé lors de la réservation.', planOpen: 'Ouvrir le plan en plein écran →',
      fullEy: 'Plan détaillé', fullH: 'Le plan masse de la résidence', fullP: 'Les 17 parcelles avec leur surface en m², la voie interne de 6 m et l’emplacement des villas.', fullCap: 'Plan masse Hidden Jungle — cliquer pour agrandir', fullAlt: 'Plan masse de la résidence Hidden Jungle : 17 parcelles de 316 à 604 m² de part et d’autre d’une voie interne de 6 m',
      lotsEy: 'Quel modèle où ?', lotsH: 'Les villas du plan, modèle par modèle',
      ctaEy: 'Suite', ctaH: 'Recevez le dossier complet de la résidence',
    },
    vil: {
      heroEy: 'Villas', hero: 'Quatre modèles', eyebrow: 'Les villas', h: 'Essential, Signature, Family, Prestige',
      body: 'Deux modèles de 2 chambres et deux modèles de 3 chambres, tous avec piscine privée, terrasse, sala extérieur et double carport.',
      note: 'Prix de départ en bahts thaïlandais (THB). Surfaces telles que présentées dans la brochure ; vues d’artiste non contractuelles.', link: 'Voir le modèle · plan & détails →',
      cmpEy: 'Comparatif', cmpH: 'Les quatre modèles en un coup d’œil', cmpNote: 'Loyer du terrain (land lease) : tarif mensuel initial, payé d’avance par périodes de 3 ans (36 mois) et augmenté de 3 % tous les 3 ans. Données de la brochure du programme.',
      galEy: 'Galerie', galH: 'L’architecture, les terrasses, les intérieurs', galP: 'Des teintes naturelles, des espaces ouverts sur la piscine et le jardin. Vues d’artiste : le mobilier et la décoration représentés peuvent différer de la réalité.',
      groups: ['Extérieurs', 'Séjours & cuisines', 'Chambres & salle de bain'], galAlt: ['Hidden Jungle — extérieur', 'Hidden Jungle — séjour et cuisine', 'Hidden Jungle — chambre et salle de bain'],
      ctaEy: 'Suite', ctaH: 'Réservez votre villa ou recevez la brochure',
      faqT: 'Questions fréquentes',
      faq: [['Quelle est la différence entre Essential et Signature ?', 'Les deux ont 2 chambres et 85 m² intérieurs. Signature offre un terrain plus grand (465 à 472 m² contre 316 à 371 m²), une piscine de 10 × 3 m au lieu de 8 × 3 m, un sala de 7 × 3 m au lieu de 5 × 3 m et 199 m² au total au lieu de 187 m², à partir de ฿5 390 000 contre ฿4 890 000.'], ['Quelle villa choisir pour une famille ?', 'Jungle Family (3 chambres, 100 m² intérieurs, 204 m² au total, dès ฿5 490 000) ou Jungle Prestige (3 chambres et 3 salles de bain, 129 m² intérieurs, 250 m² au total, dès ฿6 990 000) pour davantage d’espace.'], ['Toutes les villas ont-elles une piscine privée ?', 'Oui : chaque villa dispose de sa piscine privée (8 × 3 m ou 10 × 3 m selon le modèle), de sa terrasse, d’un sala extérieur et d’un double carport.']],
    },
    vd: {
      back: '← Les quatre modèles', eyebrow: 'La villa', price: 'Prix de départ', priceSuffix: 'à partir de', factsInt: 'Surface intérieure', factsPool: 'Piscine privée', factsBb: 'Chambres · salles de bain',
      surfEy: 'Surfaces & équipements', surfH: 'Ce que comprend le modèle', colA: 'Surfaces', colB: 'Extérieur & équipements',
      surfNote: 'Données de la brochure du programme. Surfaces et conditions définitives précisées au contrat.',
      galEy: 'Les espaces', galNote: 'Vues d’artiste non contractuelles. Mobilier et décoration représentés à titre d’illustration.',
      planEy: 'Le plan', planAltPrefix: 'Plan de la villa', planNote: 'Plan de présentation, hors échelle.', planCap: 'Cliquer pour agrandir',
      implEy: 'Implantation', implH: 'Où trouver ce modèle sur le plan', implNote: 'Plan masse d’artiste, hors échelle. Cliquez sur une villa pour voir sa disponibilité et son prix.',
      prev: '← Comparer les modèles', ctaEy: 'Intéressé par cette villa ?', ctaH: 'Réservez-la sur le plan ou recevez la brochure',
      leasingNote: 'Tarif mensuel initial, payé d’avance par périodes de 3 ans (36 mois) et augmenté de 3 % tous les 3 ans.',
      m: {
        essential: { sub: 'Villa 2 chambres avec piscine privée · dès ฿4,89 M', h: 'Deux chambres, dedans-dehors, une piscine de 8 × 3 m', p: 'Jungle Essential est le modèle d’entrée de Hidden Jungle : une villa de 2 chambres et 2 salles de bain pensée pour vivre dedans-dehors, avec des espaces ouverts sur la terrasse, la piscine et le jardin. 85 m² intérieurs et 187 m² au total, sur un terrain de 316 à 371 m².', implP: 'Ce modèle correspond aux villas 14 à 17 du plan, avec des parcelles de 316 à 371 m².' },
        signature: { sub: 'Villa 2 chambres avec piscine privée · dès ฿5,39 M', h: 'Deux chambres, un grand terrain, une piscine de 10 × 3 m', p: 'Jungle Signature conserve les 85 m² intérieurs et les 2 chambres de l’Essential, avec un terrain nettement plus grand, une terrasse de 51 m², une piscine de 10 × 3 m et un sala de 7 × 3 m. 199 m² au total, sur un terrain de 465 à 472 m².', implP: 'Ce modèle correspond aux villas 11 à 13 du plan, avec des parcelles de 465 à 472 m².' },
        family: { sub: 'Villa 3 chambres avec piscine privée · dès ฿5,49 M', h: 'Trois chambres pour la famille, une piscine de 8 × 3 m', p: 'Jungle Family ajoute une troisième chambre : 100 m² intérieurs, 2 salles de bain, une terrasse de 47 m², une piscine de 8 × 3 m et un sala de 5 × 3 m. 204 m² au total, sur un terrain de 406 à 422 m².', implP: 'Ce modèle correspond aux villas 1 à 4 du plan, avec des parcelles de 406 à 422 m², au plus près de la route publique.' },
        prestige: { sub: 'Villa 3 chambres avec piscine privée · dès ฿6,99 M', h: 'Trois chambres et trois salles de bain, le grand format', p: 'Jungle Prestige est le modèle le plus spacieux : 3 chambres et 3 salles de bain, 129 m² intérieurs, une terrasse de 58 m², une piscine de 10 × 3 m et un sala de 7 × 3 m. 250 m² au total, sur un terrain de 567 à 604 m².', implP: 'Ce modèle correspond aux villas 5 à 10 du plan, avec des parcelles de 567 à 604 m².' },
      },
    },
    loc: {
      heroEy: 'Localisation', hero: 'Mae Nam', eyebrow: 'Accès', h: 'Mae Nam, entre cascade, plage et zipline',
      body: 'Hidden Jungle se trouve à Mae Nam, sur la côte nord de Koh Samui (Soi 4), dans un environnement tropical à proximité de la cascade Tan Rua et de la zipline.',
      distEy: 'Depuis la résidence',
      dist: [['Cascade Tan Rua', '3 min'], ['Zipline de Mae Nam', '3 min'], ['Plage de Mae Nam', '9 min'], ['B-Ischool', '10 min'], ['Embarcadère de Pralarn (Lomprayah)', '12 min'], ['Santiburi Samui Country Club', '13 min'], ['Hôpital Wattanapat', '15 min'], ['Fisherman’s Village (Bophut)', '15 min'], ['Central Samui', '25 min'], ['Aéroport international de Koh Samui', '30 min']],
      distNote: 'Temps de trajet indicatifs, d’après la brochure du programme.', mapNote: 'Carte centrée sur la cascade Tan Rua, à 3 minutes de la résidence.', mapLink: 'Ouvrir dans Google Maps →', mapTitle: 'Cascade Tan Rua — Mae Nam, Koh Samui',
      islEy: 'Pourquoi Mae Nam', islH: 'La face tranquille de Koh Samui',
      isl: [['01', 'Nature et cascade', 'La cascade Tan Rua et la zipline de Mae Nam sont à 3 minutes : une résidence au contact de la végétation tropicale.'], ['02', 'Plage et vie locale', 'La plage de Mae Nam est à 9 minutes ; Fisherman’s Village, à Bophut, à 15 minutes.'], ['03', 'Bien connecté', 'L’embarcadère de Pralarn (Lomprayah) est à 12 minutes, pour rejoindre Koh Phangan et Koh Tao ; l’aéroport international de Koh Samui à 30 minutes.']],
      guide: 'Lire le guide : investir à Maenam →', ctaEy: 'Suite', ctaH: 'Recevez la brochure ou organisez une visite',
    },
    inv: {
      heroEy: 'Investir', hero: 'Prix & loyer du terrain',
      prEy: 'Prix de vente', prH: 'Quatre modèles, quatre prix de départ', prP: 'Prix à partir de, en bahts thaïlandais (THB), selon la brochure du programme.',
      prNote: 'Le prix exact de chaque villa est confirmé avec notre équipe au moment du choix de la villa.',
      leEy: 'Bail foncier', leH: 'Un loyer du terrain payé d’avance par périodes de 3 ans',
      leP: 'Chaque modèle est associé à un loyer mensuel de terrain. Le loyer est payé d’avance par périodes de 3 ans (36 mois), et le tarif mensuel initial augmente de 3 % tous les 3 ans.',
      leRows: [['Jungle Essential', '฿5 300 / mois'], ['Jungle Signature', '฿6 200 / mois'], ['Jungle Family', '฿6 300 / mois'], ['Jungle Prestige', '฿7 000 / mois'], ['Paiement', 'D’avance, par périodes de 3 ans (36 mois)'], ['Évolution du tarif', '+ 3 % tous les 3 ans']],
      leNote: 'La brochure ne précise pas la durée du bail, l’échéancier de paiement ni les charges : ces points figurent dans les documents contractuels, que nous vous communiquons sur demande.', leGuide: '→ Comprendre le fonctionnement du leasehold en Thaïlande',
      rsEy: 'Réserver', rsH: 'Comment réserver une villa',
      rs: [['01', 'Choisissez votre villa', 'Sur le plan interactif, filtrez par modèle et par statut puis sélectionnez une villa disponible.'], ['02', 'Contactez-nous', 'Nous confirmons la disponibilité, le prix de la villa et les modalités de réservation.'], ['03', 'Réservation', 'La villa passe au statut « Réservé » sur le plan, visible par tous les visiteurs.']],
      rsBtn: 'Ouvrir le plan interactif',
      yEy: 'Rendement locatif', yH: 'Estimer un revenu locatif', yP: 'La brochure ne contient pas de projection de loyers. Pour un ordre de grandeur, utilisez notre calculateur de rendement locatif, avec vos propres hypothèses de prix par nuit et d’occupation.', yBtn: 'Ouvrir le calculateur', yGuide: 'Guide : le rendement locatif à Koh Samui →',
      faqEy: 'Questions fréquentes', faqH: 'À savoir avant d’acheter',
      faq: [
        ['Combien coûte une villa à Hidden Jungle ?', 'Les prix de départ sont de ฿4 890 000 pour Jungle Essential (2 chambres), ฿5 390 000 pour Jungle Signature (2 chambres), ฿5 490 000 pour Jungle Family (3 chambres) et ฿6 990 000 pour Jungle Prestige (3 chambres).'],
        ['Combien de villas compte la résidence ?', 'Hidden Jungle compte 17 villas privées : 4 Essential, 3 Signature, 4 Family et 6 Prestige, à Mae Nam, Koh Samui.'],
        ['Comment fonctionne le loyer du terrain (land lease) ?', 'Chaque modèle a un loyer mensuel de base (de ฿5 300 à ฿7 000 par mois). Le loyer du terrain est payé d’avance par périodes de 3 ans (36 mois) et le tarif mensuel initial augmente de 3 % tous les 3 ans.'],
        ['Où se trouve Hidden Jungle ?', 'À Mae Nam, sur la côte nord de Koh Samui, à 3 minutes de la cascade Tan Rua et de la zipline, 9 minutes de la plage de Mae Nam et 30 minutes de l’aéroport international.'],
        ['Les visuels sont-ils contractuels ?', 'Non. Ce sont des vues d’artiste et des plans de présentation, hors échelle ; les surfaces et conditions définitives sont précisées dans la documentation contractuelle.'],
        ['Comment réserver une villa ?', 'Choisissez une villa disponible sur le plan interactif, puis contactez-nous : nous confirmons sa disponibilité et les modalités de réservation. La villa passe ensuite au statut « Réservé » sur le plan.'],
      ],
      faqNote: 'Informations issues de la brochure du programme ; les conditions définitives figurent dans les documents contractuels.',
      ctaEy: 'Suite', ctaH: 'Recevez la brochure ou réservez une villa',
    },
    eplus: { ey: 'Pour aller plus loin', links: [['investissement.html', 'Investir : prix, loyer du terrain et réservation', 'Prix de départ, loyer du terrain, FAQ'], ['residence.html#plan-masse', 'Le plan interactif des villas', 'Disponibilité en temps réel'], ['localisation.html', 'La localisation à Mae Nam', 'Cascade, plage, aéroport : temps de trajet'], ['../guides/guide-maenam.html', 'Guide : investir à Maenam', 'Le secteur, les prix, la vie locale'], ['../contact.html?programme=hidden-jungle', 'Recevoir la brochure', 'Brochure, plans et disponibilités']] },
    crumbVilla: 'Villas',
    footBaan: '../baan-lyla/index.html', footHj: 'index.html',
    calcHref: '../calculateur-rendement-locatif.html', leaseGuide: '../guides/guide-leasehold.html', maenamGuide: '../guides/guide-maenam.html', rendGuide: '../guides/guide-rendement.html',
    planHref: 'plan-des-lots.html', cssHref: '../css/site.css', jsPre: '../js/', planSrc: (q) => `plan-des-lots.html?v=${PLAN_V}${q}`,
    ldDesc: 'Hidden Jungle : 17 villas privées avec piscine à Mae Nam, Koh Samui. 4 modèles de 2 et 3 chambres dès ฿4 890 000.',
    alt: { hero: 'Hidden Jungle — villa tropicale avec piscine privée à Mae Nam, vue d’artiste', band: 'Villa Hidden Jungle, piscine et terrasse, vue d’artiste', story: 'Terrasse, piscine et sala d’une villa Hidden Jungle, vue d’artiste' },
  },
  en: {
    lang: 'en', locale: 'en_US', base: '/en/hidden-jungle/', otherBase: '/hidden-jungle/',
    nav: [['Home', '../index.html'], ['Programmes', '../index.html#programmes'], ['Available villas', '/en/villas-a-vendre/index.html'], ['Completed projects', '../index.html#realisations'], ['Contact', '../contact.html']],
    sub: { index: 'Hidden Jungle', residence: 'Residence', villas: 'Villas', loc: 'Location', inv: 'Invest' },
    cta: '../contact.html?programme=hidden-jungle', ctaLbl: 'Get the brochure', planLbl: 'Reserve on the plan',
    home: 'Home', brand: 'Hidden Jungle', badge: 'Off-plan',
    notice: '<b>Artist’s impressions, not contractual.</b> Plans for illustration, not to scale. Final areas, prices and terms are set out in the contractual documentation.',
    bedsTxt: (n) => `${n} bedrooms`, bathsTxt: (n) => `${n} bathroom${n > 1 ? 's' : ''}`,
    fromTxt: 'from', startLbl: 'Starting price', modelsTxt: 'models',
    specs: { interior: 'Interior area', total: 'Total area', plot: 'Plot', terrace: 'Terrace', pool: 'Private pool', sala: 'Outdoor sala', parking: 'Parking', leasing: 'Land lease', baths: 'Bathrooms', beds: 'Bedrooms', lots: 'Villas on the plan' },
    carport: 'Double carport', perMonth: '/ month', lotsWord: (a) => (a.length > 1 ? `villas ${a[0]} to ${a[a.length - 1]}` : `villa ${a[0]}`),
    title: {
      index: 'Hidden Jungle — 17 pool villas in Mae Nam, Koh Samui | Koh Samui Estate',
      residence: 'The Hidden Jungle residence — masterplan and amenities, Mae Nam | Koh Samui Estate',
      villas: 'The 4 Hidden Jungle villa models — from ฿4,890,000 | Koh Samui Estate',
      'villa-essential': 'Jungle Essential villa — 2 bedrooms from ฿4,890,000, Mae Nam | Koh Samui Estate',
      'villa-signature': 'Jungle Signature villa — 2 bedrooms from ฿5,390,000, Mae Nam | Koh Samui Estate',
      'villa-family': 'Jungle Family villa — 3 bedrooms from ฿5,490,000, Mae Nam | Koh Samui Estate',
      'villa-prestige': 'Jungle Prestige villa — 3 bedrooms from ฿6,990,000, Mae Nam | Koh Samui Estate',
      localisation: 'Hidden Jungle location — Mae Nam, near Tan Rua waterfall | Koh Samui Estate',
      investissement: 'Buy at Hidden Jungle — prices, land lease and reservation | Koh Samui Estate',
    },
    desc: {
      index: 'Hidden Jungle: 17 private villas with pool, terrace and sala in Mae Nam, Koh Samui, near Tan Rua waterfall. 4 models of 2 and 3 bedrooms from ฿4,890,000.',
      residence: 'The Hidden Jungle residence in Mae Nam: 17 villas on either side of a 6 m internal road, interactive masterplan with live villa availability and shared amenities.',
      villas: 'The four Hidden Jungle models: Essential (2 bed, from ฿4,890,000), Signature (2 bed, ฿5,390,000), Family (3 bed, ฿5,490,000) and Prestige (3 bed, ฿6,990,000). Full comparison.',
      'villa-essential': 'Jungle Essential villa at Hidden Jungle: 2 bedrooms, 85 sqm interior, 187 sqm total, 8 × 3 m pool, 316 to 371 sqm plot, from ฿4,890,000.',
      'villa-signature': 'Jungle Signature villa at Hidden Jungle: 2 bedrooms, 85 sqm interior, 199 sqm total, 10 × 3 m pool, 465 to 472 sqm plot, from ฿5,390,000.',
      'villa-family': 'Jungle Family villa at Hidden Jungle: 3 bedrooms, 100 sqm interior, 204 sqm total, 8 × 3 m pool, 406 to 422 sqm plot, from ฿5,490,000.',
      'villa-prestige': 'Jungle Prestige villa at Hidden Jungle: 3 bedrooms, 3 bathrooms, 129 sqm interior, 250 sqm total, 10 × 3 m pool, 567 to 604 sqm plot, from ฿6,990,000.',
      localisation: 'Hidden Jungle is in Mae Nam, Koh Samui: Tan Rua waterfall and zipline 3 minutes away, beach 9 minutes, Lomprayah pier 12 minutes, airport 30 minutes.',
      investissement: 'Buying at Hidden Jungle: starting price of each model, land lease paid in advance in 3-year periods, reserving a villa on the interactive plan, frequently asked questions.',
    },
    idx: {
      heroEy: 'Off-plan programme · Mae Nam, Koh Samui', heroSub: '17 private pool villas in the heart of tropical nature — from ฿4,890,000.', heroBtn2: 'Get the brochure',
      progEy: 'The programme · Mae Nam', progH: 'A tropical haven between nature and privacy.',
      progP: 'Hidden Jungle brings together 17 private villas in a lush setting in Mae Nam, close to Tan Rua waterfall and the zipline. Four models of 2 and 3 bedrooms, with natural-toned architecture in harmony with the vegetation: every villa has its own pool, terrace, outdoor sala and double carport.',
      facts: [['17', 'Private villas'], ['4', 'Villa models'], ['2 & 3', 'Bedrooms'], ['from ฿4.89 M', 'Starting price']],
      modEy: 'The models', modH: 'Four villas, from 2 to 3 bedrooms', modP: 'Essential, Signature, Family and Prestige share the same design language: spaces opening onto the terrace, pool and garden, for indoor-outdoor living.',
      stEy: 'Mae Nam · Nature and beach', stH: 'Three minutes from Tan Rua waterfall',
      stP1: 'Hidden Jungle is in Mae Nam, on the north coast of Koh Samui, in a lush tropical setting. Tan Rua waterfall and the Mae Nam zipline are 3 minutes away, Mae Nam beach 9 minutes.',
      stP2: 'The residence is laid out on either side of a 6-metre internal road, each villa on its own plot of 316 to 604 sqm depending on the model.',
      moreEy: 'Go further', moreH: 'Explore the programme in detail', discover: 'Discover →',
      cards: [['residence.html', 'The Residence', 'Interactive masterplan', 'The 17 villas on the plan, their availability and the shared amenities.', 'villa-ext-3.jpg'], ['villas.html', 'The Villas', '4 models', 'Compare Essential, Signature, Family and Prestige: areas, pool, price.', 'villa-ext-1.jpg'], ['localisation.html', 'Location', 'Mae Nam, Koh Samui', 'Waterfall, zipline, beach, pier and airport: travel times.', 'terrasse-piscine.jpg'], ['investissement.html', 'Invest', 'Prices, land lease & reservation', 'Starting price per model, land lease and how to reserve.', 'prestige-table.jpg']],
      ctaEy: 'Interested in Hidden Jungle?', ctaH: 'Receive the brochure and the terms',
    },
    res: {
      heroEy: 'Residence', hero: 'The Residence', eyebrow: 'An intimate residence', h: 'Seventeen villas, one internal road, nature all around',
      p1: 'Hidden Jungle is a private residence of 17 villas in Mae Nam, close to Tan Rua waterfall and the zipline. The architecture uses natural tones that blend with the vegetation, and every living area opens onto the terrace and private pool.',
      p2: 'The villas sit on either side of a 6-metre internal road. Each has its own plot, pool, terrace, outdoor sala and double carport.',
      specsEy: 'The residence in figures', specsH: '17 villas, 4 models',
      comp: 'Residence composition', compRows: [['Total villas', '17 private villas'], ['Jungle Prestige', '6 villas · nos. 5 to 10'], ['Jungle Family', '4 villas · nos. 1 to 4'], ['Jungle Signature', '3 villas · nos. 11 to 13'], ['Jungle Essential', '4 villas · nos. 14 to 17'], ['Internal road', '6 m wide']],
      comm: 'Included with every villa', commRows: [['Private pool', '8 × 3 m or 10 × 3 m'], ['Terrace', '45 to 58 m²'], ['Outdoor sala', '5 × 3 m or 7 × 3 m'], ['Parking', 'Double carport'], ['Plot', '316 to 604 m²']],
      specsNote: 'Artist’s impressions. Areas as presented in the brochure; details in the contract.',
      mapEy: 'Interactive masterplan', mapH: 'Choose your villa on the plan', mapP: 'Click a villa to see its model, plot, price and live availability. Filter by status or model.',
      planTitle: 'Interactive villa plan — Hidden Jungle residence', planNote: 'Artist’s masterplan, not to scale. Availability is updated by our team and is indicative; the exact position is confirmed when you reserve.', planOpen: 'Open the plan full screen →',
      fullEy: 'Detailed plan', fullH: 'The residence masterplan', fullP: 'The 17 plots with their area in sqm, the 6 m internal road and the position of the villas.', fullCap: 'Hidden Jungle masterplan — click to enlarge', fullAlt: 'Hidden Jungle masterplan: 17 plots of 316 to 604 sqm on either side of a 6 m internal road',
      lotsEy: 'Which model where?', lotsH: 'The villas on the plan, model by model',
      ctaEy: 'Next', ctaH: 'Receive the full residence file',
    },
    vil: {
      heroEy: 'Villas', hero: 'Four models', eyebrow: 'The villas', h: 'Essential, Signature, Family, Prestige',
      body: 'Two 2-bedroom models and two 3-bedroom models, all with a private pool, terrace, outdoor sala and double carport.',
      note: 'Starting prices in Thai baht (THB). Areas as presented in the brochure; artist’s impressions, not contractual.', link: 'View the model · plan & details →',
      cmpEy: 'Comparison', cmpH: 'The four models at a glance', cmpNote: 'Land lease: initial monthly rate, paid in advance in 3-year (36-month) periods and increased by 3% every 3 years. Data from the programme brochure.',
      galEy: 'Gallery', galH: 'The architecture, the terraces, the interiors', galP: 'Natural tones, spaces opening onto the pool and garden. Artist’s impressions: furniture and decoration shown may differ from reality.',
      groups: ['Exteriors', 'Living areas & kitchens', 'Bedrooms & bathroom'], galAlt: ['Hidden Jungle — exterior', 'Hidden Jungle — living area and kitchen', 'Hidden Jungle — bedroom and bathroom'],
      ctaEy: 'Next', ctaH: 'Reserve your villa or receive the brochure',
      faqT: 'Frequently asked questions',
      faq: [['What is the difference between Essential and Signature?', 'Both have 2 bedrooms and 85 sqm of interior space. Signature offers a larger plot (465 to 472 sqm versus 316 to 371 sqm), a 10 × 3 m pool instead of 8 × 3 m, a 7 × 3 m sala instead of 5 × 3 m and 199 sqm in total instead of 187 sqm, from ฿5,390,000 versus ฿4,890,000.'], ['Which villa suits a family?', 'Jungle Family (3 bedrooms, 100 sqm interior, 204 sqm total, from ฿5,490,000) or Jungle Prestige (3 bedrooms and 3 bathrooms, 129 sqm interior, 250 sqm total, from ฿6,990,000) for more space.'], ['Does every villa have a private pool?', 'Yes: every villa has its own private pool (8 × 3 m or 10 × 3 m depending on the model), terrace, outdoor sala and double carport.']],
    },
    vd: {
      back: '← The four models', eyebrow: 'The villa', price: 'Starting price', priceSuffix: 'from', factsInt: 'Interior area', factsPool: 'Private pool', factsBb: 'Bedrooms · bathrooms',
      surfEy: 'Areas & features', surfH: 'What the model includes', colA: 'Areas', colB: 'Outdoor & features',
      surfNote: 'Data from the programme brochure. Final areas and terms are set out in the contract.',
      galEy: 'The spaces', galNote: 'Artist’s impressions, not contractual. Furniture and decoration shown for illustration.',
      planEy: 'The plan', planAltPrefix: 'Floor plan of the villa', planNote: 'Plan for illustration, not to scale.', planCap: 'Click to enlarge',
      implEy: 'Location', implH: 'Where to find this model on the plan', implNote: 'Artist’s masterplan, not to scale. Click a villa to see its availability and price.',
      prev: '← Compare the models', ctaEy: 'Interested in this villa?', ctaH: 'Reserve it on the plan or receive the brochure',
      leasingNote: 'Initial monthly rate, paid in advance in 3-year (36-month) periods and increased by 3% every 3 years.',
      m: {
        essential: { sub: '2-bedroom villa with private pool · from ฿4.89 M', h: 'Two bedrooms, indoor-outdoor living, an 8 × 3 m pool', p: 'Jungle Essential is the entry model at Hidden Jungle: a 2-bedroom, 2-bathroom villa designed for indoor-outdoor living, with spaces opening onto the terrace, pool and garden. 85 sqm of interior space and 187 sqm in total, on a plot of 316 to 371 sqm.', implP: 'This model corresponds to villas 14 to 17 on the plan, with plots of 316 to 371 sqm.' },
        signature: { sub: '2-bedroom villa with private pool · from ฿5.39 M', h: 'Two bedrooms, a larger plot, a 10 × 3 m pool', p: 'Jungle Signature keeps the Essential’s 85 sqm interior and 2 bedrooms, with a much larger plot, a 51 sqm terrace, a 10 × 3 m pool and a 7 × 3 m sala. 199 sqm in total, on a plot of 465 to 472 sqm.', implP: 'This model corresponds to villas 11 to 13 on the plan, with plots of 465 to 472 sqm.' },
        family: { sub: '3-bedroom villa with private pool · from ฿5.49 M', h: 'Three bedrooms for the family, an 8 × 3 m pool', p: 'Jungle Family adds a third bedroom: 100 sqm of interior space, 2 bathrooms, a 47 sqm terrace, an 8 × 3 m pool and a 5 × 3 m sala. 204 sqm in total, on a plot of 406 to 422 sqm.', implP: 'This model corresponds to villas 1 to 4 on the plan, with plots of 406 to 422 sqm, closest to the public road.' },
        prestige: { sub: '3-bedroom villa with private pool · from ฿6.99 M', h: 'Three bedrooms and three bathrooms, the large format', p: 'Jungle Prestige is the most spacious model: 3 bedrooms and 3 bathrooms, 129 sqm of interior space, a 58 sqm terrace, a 10 × 3 m pool and a 7 × 3 m sala. 250 sqm in total, on a plot of 567 to 604 sqm.', implP: 'This model corresponds to villas 5 to 10 on the plan, with plots of 567 to 604 sqm.' },
      },
    },
    loc: {
      heroEy: 'Location', hero: 'Mae Nam', eyebrow: 'Access', h: 'Mae Nam, between waterfall, beach and zipline',
      body: 'Hidden Jungle is in Mae Nam, on the north coast of Koh Samui (Soi 4), in a tropical setting close to Tan Rua waterfall and the zipline.',
      distEy: 'From the residence',
      dist: [['Tan Rua waterfall', '3 min'], ['Mae Nam zipline', '3 min'], ['Mae Nam beach', '9 min'], ['B-Ischool', '10 min'], ['Pralarn pier (Lomprayah)', '12 min'], ['Santiburi Samui Country Club', '13 min'], ['Wattanapat Hospital', '15 min'], ['Fisherman’s Village (Bophut)', '15 min'], ['Central Samui', '25 min'], ['Samui International Airport', '30 min']],
      distNote: 'Indicative travel times, from the programme brochure.', mapNote: 'Map centred on Tan Rua waterfall, 3 minutes from the residence.', mapLink: 'Open in Google Maps →', mapTitle: 'Tan Rua waterfall — Mae Nam, Koh Samui',
      islEy: 'Why Mae Nam', islH: 'The quiet side of Koh Samui',
      isl: [['01', 'Nature and waterfall', 'Tan Rua waterfall and the Mae Nam zipline are 3 minutes away: a residence in close contact with tropical vegetation.'], ['02', 'Beach and local life', 'Mae Nam beach is 9 minutes away; Fisherman’s Village in Bophut is 15 minutes away.'], ['03', 'Well connected', 'Pralarn pier (Lomprayah) is 12 minutes away, for Koh Phangan and Koh Tao; Samui International Airport is 30 minutes away.']],
      guide: 'Read the guide: investing in Maenam →', ctaEy: 'Next', ctaH: 'Receive the brochure or arrange a visit',
    },
    inv: {
      heroEy: 'Invest', hero: 'Prices & land lease',
      prEy: 'Sale prices', prH: 'Four models, four starting prices', prP: 'Starting prices in Thai baht (THB), from the programme brochure.',
      prNote: 'The exact price of each villa is confirmed with our team when you choose your villa.',
      leEy: 'Land lease', leH: 'Land lease paid in advance in 3-year periods',
      leP: 'Each model has its own monthly land lease rate. The lease is paid in advance in 3-year (36-month) periods, and the initial monthly rate increases by 3% every 3 years.',
      leRows: [['Jungle Essential', '฿5,300 / month'], ['Jungle Signature', '฿6,200 / month'], ['Jungle Family', '฿6,300 / month'], ['Jungle Prestige', '฿7,000 / month'], ['Payment', 'In advance, in 3-year (36-month) periods'], ['Rate change', '+ 3% every 3 years']],
      leNote: 'The brochure does not state the lease term, the payment schedule or running costs: these points are set out in the contractual documents, which we send on request.', leGuide: '→ Understand how leasehold works in Thailand',
      rsEy: 'Reserve', rsH: 'How to reserve a villa',
      rs: [['01', 'Choose your villa', 'On the interactive plan, filter by model and status, then select an available villa.'], ['02', 'Contact us', 'We confirm availability, the price of the villa and the reservation terms.'], ['03', 'Reservation', 'The villa moves to “Reserved” on the plan, visible to every visitor.']],
      rsBtn: 'Open the interactive plan',
      yEy: 'Rental yield', yH: 'Estimate rental income', yP: 'The brochure contains no rental projection. For an order of magnitude, use our rental yield calculator with your own nightly rate and occupancy assumptions.', yBtn: 'Open the calculator', yGuide: 'Guide: rental yield in Koh Samui →',
      faqEy: 'Frequently asked questions', faqH: 'Good to know before buying',
      faq: [
        ['How much does a villa at Hidden Jungle cost?', 'Starting prices are ฿4,890,000 for Jungle Essential (2 bedrooms), ฿5,390,000 for Jungle Signature (2 bedrooms), ฿5,490,000 for Jungle Family (3 bedrooms) and ฿6,990,000 for Jungle Prestige (3 bedrooms).'],
        ['How many villas does the residence have?', 'Hidden Jungle has 17 private villas: 4 Essential, 3 Signature, 4 Family and 6 Prestige, in Mae Nam, Koh Samui.'],
        ['How does the land lease work?', 'Each model has its own monthly rate (from ฿5,300 to ฿7,000 per month). The land lease is paid in advance in 3-year (36-month) periods and the initial monthly rate increases by 3% every 3 years.'],
        ['Where is Hidden Jungle?', 'In Mae Nam, on the north coast of Koh Samui, 3 minutes from Tan Rua waterfall and the zipline, 9 minutes from Mae Nam beach and 30 minutes from the international airport.'],
        ['Are the visuals contractual?', 'No. They are artist’s impressions and plans for illustration, not to scale; final areas and terms are set out in the contractual documentation.'],
        ['How do I reserve a villa?', 'Choose an available villa on the interactive plan, then contact us: we confirm its availability and the reservation terms. The villa then moves to “Reserved” on the plan.'],
      ],
      faqNote: 'Information from the programme brochure; final terms are set out in the contractual documents.',
      ctaEy: 'Next', ctaH: 'Receive the brochure or reserve a villa',
    },
    eplus: { ey: 'Go further', links: [['investissement.html', 'Invest: prices, land lease and reservation', 'Starting prices, land lease, FAQ'], ['residence.html#plan-masse', 'The interactive villa plan', 'Live availability'], ['localisation.html', 'The location in Mae Nam', 'Waterfall, beach, airport: travel times'], ['/en/guides/guide-maenam.html', 'Guide: investing in Maenam', 'The area, prices, local life'], ['../contact.html?programme=hidden-jungle', 'Get the brochure', 'Brochure, plans and availability']] },
    crumbVilla: 'Villas',
    footBaan: '/en/baan-lyla/index.html', footHj: 'index.html',
    calcHref: '/en/rental-yield-calculator.html', leaseGuide: '/en/guides/guide-leasehold.html', maenamGuide: '/en/guides/guide-maenam.html', rendGuide: '/en/guides/guide-rendement.html',
    planHref: '/hidden-jungle/plan-des-lots.html?lang=en', cssHref: '/css/site.css', jsPre: '/js/', planSrc: (q) => `/hidden-jungle/plan-des-lots.html?lang=en&v=${PLAN_V}${q}`,
    ldDesc: 'Hidden Jungle: 17 private pool villas in Mae Nam, Koh Samui. 4 models of 2 and 3 bedrooms from ฿4,890,000.',
    alt: { hero: 'Hidden Jungle — tropical villa with private pool in Mae Nam, artist’s impression', band: 'Hidden Jungle villa, pool and terrace, artist’s impression', story: 'Terrace, pool and sala of a Hidden Jungle villa, artist’s impression' },
  },
};

/* ------------------------------------------------------------------ CSS de page */
const CSS = `
.hj-notice{max-width:820px;margin:clamp(26px,3.6vw,44px) auto 0;font-size:12.5px;line-height:1.6;color:var(--ink-soft);text-align:center}
.hj-notice b{font-weight:500;letter-spacing:.02em;color:var(--ink)}
.hj-tag{display:inline-block;font-size:11px;letter-spacing:.2em;text-transform:uppercase;font-weight:500;padding:8px 16px;border-radius:2px;background:var(--brass-bright);color:#2a2015;margin-bottom:16px}
.phero::after{background:linear-gradient(180deg,rgba(37,40,36,.35),rgba(37,40,36,.12) 35%,rgba(37,40,36,.78))}
.phero-in .eyebrow,.phero-in .sub{text-shadow:0 1px 14px rgba(20,22,18,.65)}
.hj-hero-btns{display:flex;gap:14px;flex-wrap:wrap;margin-top:26px}
.hj-price{margin-top:16px;font-family:'Cormorant Garamond';font-size:clamp(30px,3.4vw,42px);color:var(--brass);line-height:1}
.hj-price small{display:block;margin-top:8px;font-family:'Jost';font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:var(--ink-soft)}
.hj-fig{margin:0}
.hj-fig a{display:block;border-radius:var(--radius);overflow:hidden;cursor:zoom-in;border:1px solid var(--line);background:#fff}
.hj-fig img{width:100%;height:auto;display:block}
.hj-fig figcaption{font-size:12px;color:var(--ink-soft);margin-top:10px;text-align:center}
.hj-grp{margin-top:clamp(28px,4vw,48px)}
.hj-grp h3{font-family:'Jost';font-size:12px;font-weight:500;letter-spacing:.2em;text-transform:uppercase;color:var(--celadon);margin-bottom:14px}
.hj-grid{display:flex;flex-wrap:wrap;justify-content:center;gap:clamp(10px,1.4vw,18px)}
.hj-grid a:last-child:nth-child(3n+1){flex-grow:0}
.hj-grid a{flex:1 1 calc(33.333% - 18px);min-width:240px;display:block;border-radius:var(--radius);overflow:hidden;cursor:zoom-in;border:1px solid var(--line);background:var(--paper)}
.hj-grid img{width:100%;height:clamp(200px,22vw,300px);object-fit:cover;display:block;transition:transform .5s var(--spring)}
.hj-grid a:hover img{transform:scale(1.03)}
.hj-note{font-size:12.5px;color:var(--ink-soft);text-align:center;margin:18px auto 0;max-width:820px}
.hj-cmp-w{overflow-x:auto;border:1px solid var(--line);border-radius:var(--radius);background:var(--paper)}
.hj-cmp{border-collapse:collapse;width:100%;min-width:720px;font-size:14.5px}
.hj-cmp th,.hj-cmp td{padding:13px 16px;text-align:left;border-bottom:1px solid var(--line)}
.hj-cmp thead th{font-family:'Cormorant Garamond';font-size:20px;font-weight:500;color:var(--celadon);background:rgba(51,84,76,.06)}
.hj-cmp tbody th{font-weight:400;color:var(--ink-soft);white-space:nowrap}
.hj-cmp tbody tr:last-child th,.hj-cmp tbody tr:last-child td{border-bottom:0}
.hj-cmp td b{font-weight:500}
.types.hj-4{grid-template-columns:repeat(2,1fr)}
.hj-lots{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:clamp(14px,2vw,24px);max-width:1100px;margin:0 auto}
.hj-lots a{display:block;text-decoration:none;color:inherit;border:1px solid var(--line);border-radius:var(--radius);padding:20px 22px;background:var(--paper);transition:border-color .25s}
.hj-lots a:hover{border-color:var(--celadon)}
.hj-lots h3{font-family:'Cormorant Garamond';font-size:24px;font-weight:500;margin-bottom:4px}
.hj-lots p{font-size:14px;color:var(--ink-soft)}
.hj-lots small{display:block;margin-top:10px;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--celadon)}
@media(max-width:760px){.types.hj-4{grid-template-columns:1fr}}
@media(max-width:960px){.hj-grid a{flex-basis:calc(50% - 10px);min-width:0}.hj-grid a:last-child:nth-child(3n+1){flex-grow:1}.hj-grid a:last-child:nth-child(2n+1){flex-grow:0}.hj-grid img{height:clamp(150px,34vw,260px)}}
@media(max-width:560px){.hj-grid a{flex-basis:100%}.hj-grid img{height:auto;aspect-ratio:3/2}}
`;

/* ------------------------------------------------------------------ CONSTRUCTION */
function build(t) {
  const fr = t.lang === 'fr';
  const out = {};
  const page0 = (f) => (f === 'index' ? '' : f + '.html');
  const frUrl = (f) => SITE + '/hidden-jungle/' + page0(f);
  const enUrl = (f) => SITE + '/en/hidden-jungle/' + (f === 'index' ? 'index.html' : f + '.html');
  const canonOf = (f) => (fr ? frUrl(f) : enUrl(f));
  const other = (f) => t.otherBase + (f === 'index' ? 'index.html' : f + '.html');
  const th = (n, html = true) => thb(n, fr, html);

  const footer = () => {
    let f = fs.readFileSync(ROOT + (fr ? '/baan-lyla/villas.html' : '/en/baan-lyla/villas.html'), 'utf8');
    f = f.slice(f.indexOf('<footer>'), f.indexOf('</footer>') + 9);
    const hjOld = fr ? '<a href="../hidden-jungle/index.html">Hidden Jungle</a>' : '<a href="/en/hidden-jungle/index.html">Hidden Jungle</a>';
    if (!f.includes(hjOld) || !f.includes('<a href="index.html">Baan Lyla</a>')) throw new Error('footer links not found');
    return f.replace(hjOld, '<a href="index.html">Hidden Jungle</a>').replace('<a href="index.html">Baan Lyla</a>', `<a href="${t.footBaan}">Baan Lyla</a>`);
  };
  const FOOT = footer();

  const subnav = (act) => `<div class="subnav">
  <div class="wrap">
    <a href="index.html"${act === 'index' ? ' class="active"' : ''}>${t.sub.index}</a>
    <a href="residence.html"${act === 'residence' ? ' class="active"' : ''}>${t.sub.residence}</a>
    <a href="villas.html"${act === 'villas' ? ' class="active"' : ''}>${t.sub.villas}</a>
    <a href="localisation.html"${act === 'loc' ? ' class="active"' : ''}>${t.sub.loc}</a>
    <a href="investissement.html"${act === 'inv' ? ' class="active"' : ''}>${t.sub.inv}</a>
  </div>
</div>`;
  const ctaBlock = (ey, h, alt = true) => `<section${alt ? ' class="alt"' : ''}>
  <div class="wrap sec-head" style="margin-bottom:0">
    <span class="eyebrow">${ey}</span>
    <h2>${h}</h2>
    <div style="margin-top:24px;display:flex;gap:14px;flex-wrap:wrap;justify-content:center"><a href="${t.cta}" class="btn">${t.ctaLbl}</a><a href="residence.html#plan-masse" class="btn btn-ghost">${t.planLbl}</a></div>
  </div>
</section>`;
  const planIframe = (type, title) => `<div data-reveal><iframe id="plan-lots" src="${t.planSrc(type ? '&type=' + type : '')}" title="${title}" loading="lazy" scrolling="no" style="display:block;width:100%;border:1px solid var(--line);border-radius:10px;min-height:640px"></iframe></div>
    <script>(function(){var f=document.getElementById('plan-lots');function fit(){try{var d=f.contentDocument;if(!d)return;var h=Math.max(d.documentElement.scrollHeight,d.body?d.body.scrollHeight:0);f.style.height=h+'px'}catch(e){}}f.addEventListener('load',function(){fit();try{new ResizeObserver(fit).observe(f.contentDocument.body)}catch(e){}})})();</script>`;
  const thero = (img, alt, ey, title) => `<div class="thero"><img${wh(img)} src="${IMG}${img}" alt="${alt}"><div class="wrap"><span class="eyebrow">${ey}</span><h1>${title}</h1></div></div>`;
  const factsHtml = (a, style = '') => `<div class="wrap facts" data-reveal style="max-width:1180px;${style}">${a.map((f) => `<div class="f"><b>${f[0]}</b><span>${f[1]}</span></div>`).join('')}</div>`;
  const makeGallery = () => { const list = []; return { add(u) { const i = list.indexOf(u); if (i >= 0) return i; list.push(u); return list.length - 1; }, list }; };

  const modelCard = (k) => {
    const m = MODELS[k];
    const specs = [[t.specs.interior, m.interior + ' m²'], [t.specs.total, m.total + ' m²'], [t.specs.plot, m.plot + ' m²'], [t.specs.pool, m.pool.replace(' × ', ' × ') + ' m']];
    return `      <a class="tcard" href="${m.file}.html" style="text-decoration:none;color:inherit">
        <img${wh(m.hero)} loading="lazy" src="${IMG}${m.hero}" alt="${m.name} — Hidden Jungle">
        <div class="tcard-body">
          <h3>${m.name}</h3>
          <div class="zone">${t.bedsTxt(m.beds)} · ${t.bathsTxt(m.baths)}</div>
          <ul>
${specs.map((s) => `            <li><span>${s[0]}</span><b>${bn(s[1])}</b></li>`).join('\n')}
          </ul>
          <div class="tcard-price"><span>${t.fromTxt} ${th(m.from)}</span><small>${t.lotsWord(m.lots).replace(/^./, (c) => c.toUpperCase())}</small></div>
          <span class="link-under" style="margin-top:16px">${t.vil.link}</span>
        </div>
      </a>`;
  };

  const ld = (id, obj) => `<script type="application/ld+json" id="${id}">${JSON.stringify(obj)}</script>`;
  const crumbs = (file) => {
    const items = [[t.home, SITE + (fr ? '/' : '/en/')], ['Hidden Jungle', fr ? frUrl('index') : enUrl('index')]];
    if (file.startsWith('villa-')) { items.push([t.crumbVilla, canonOf('villas')]); items.push([MODELS[file.replace('villa-', '')].name, canonOf(file)]); }
    else if (file !== 'index') items.push([({ residence: t.sub.residence, villas: t.sub.villas, localisation: t.sub.loc, investissement: t.sub.inv })[file], canonOf(file)]);
    return ld('od-schema-breadcrumb', { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it[0], item: it[1] })) });
  };
  const faqLd = (faq) => ld('od-schema-faq', { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map((q) => ({ '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: q[1] } })) });
  const listingLd = () => ld('od-schema-listing', { '@context': 'https://schema.org', '@type': 'RealEstateListing', name: 'Hidden Jungle', description: t.ldDesc, url: canonOf('index'), image: SITE + IMG + 'villa-ext-5.jpg', offers: { '@type': 'AggregateOffer', lowPrice: MODELS.essential.from, highPrice: MODELS.prestige.from, priceCurrency: 'THB', availability: 'https://schema.org/PreOrder' } });

  function page(file, body, gallery, { ldExtra = '', ogImg = 'villa-ext-5.jpg' } = {}) {
    const lang = fr ? `<a class="on" aria-current="page">FR</a><a href="${other(file)}">EN</a>` : `<a href="${other(file)}">FR</a><a class="on" aria-current="page">EN</a>`;
    const st = (x) => (x.length > 62 ? x.replace(/ [|—] Koh Samui Estate$/, '') : x);
    const title = st(t.title[file]), desc = t.desc[file];
    const canon = canonOf(file);
    const frH = file === 'index' ? SITE + '/hidden-jungle/' : frUrl(file);
    return `<!DOCTYPE html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="theme-color" content="#33544C">
<title>${title}</title>
<meta name="description" content="${esc(desc)}">
<link rel="preload" href="/fonts/jost-300-latin.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/fonts/cormorant-garamond-400-latin.woff2" as="font" type="font/woff2" crossorigin><link rel="preconnect" href="https://x3jcttot.apicdn.sanity.io" crossorigin><link rel="preconnect" href="https://cdn.sanity.io">
<link rel="stylesheet" href="${t.cssHref}?v=${CSS_V}">
<link rel="canonical" href="${canon}">
<link rel="alternate" hreflang="fr-FR" href="${frH}">
<link rel="alternate" hreflang="en" href="${enUrl(file)}">
<link rel="alternate" hreflang="x-default" href="${enUrl(file)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Koh Samui Estate">
<meta property="og:locale" content="${t.locale}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canon}">
<meta property="og:image" content="${SITE}${IMG}${ogImg}">
<meta name="twitter:card" content="summary_large_image">
<style>${CSS}</style>
${crumbs(file)}
${ldExtra}
</head>
<body>

<header>
  <div class="wrap nav">
    <a href="../index.html" class="brand">KOH&nbsp;SAMUI&nbsp;ESTATE</a>
    <nav class="menu">
      ${t.nav.map((n) => `<a href="${n[1]}">${n[0]}</a>`).join('\n      ')}
      <span class="lang">${lang}</span>
    </nav>
    <button class="burger" aria-label="Menu"><span></span><span></span><span></span></button>
  </div>
</header>
<div class="mnav">
  ${t.nav.map((n) => `<a href="${n[1]}">${n[0]}</a>`).join('')}
  <div class="lang">${lang}</div>
</div>

${body}

${FOOT}

<div class="lb" id="lb"><span class="lb-x" onclick="closeLb()">×</span><span class="lb-nav lb-prev" onclick="event.stopPropagation();navLb(-1)">‹</span><img id="lb-img" src="" alt=""><span class="lb-nav lb-next" onclick="event.stopPropagation();navLb(1)">›</span></div>

<script>
window.OD_GALLERY = ${JSON.stringify(gallery.list)};
</script>
<script src="${t.jsPre}cms.js?v=${CMS_V}"></script>
<script src="${t.jsPre}site.js?v=${SITE_V}"></script>
</body>
</html>
`;
  }

  /* ---- INDEX ---- */
  {
    const g = makeGallery(); const x = t.idx;
    const body = `<div class="phero" style="height:100svh">
  <img fetchpriority="high" src="${IMG}villa-ext-5.jpg"${wh('villa-ext-5.jpg')} alt="${t.alt.hero}">
  <div class="wrap phero-in">
    <span class="hj-tag">${t.badge}</span><br>
    <span class="eyebrow">${x.heroEy}</span>
    <h1>Hidden Jungle</h1>
    <div class="sub">${x.heroSub}</div>
    <div class="hj-hero-btns"><a href="residence.html#plan-masse" class="btn" style="background:var(--brass-bright);border-color:var(--brass-bright);color:#2a2015">${t.planLbl}</a><a href="${t.cta}" class="btn btn-ghost">${x.heroBtn2}</a></div>
  </div>
</div>

${subnav('index')}

<section class="alt">
  <div class="wrap sec-head">
    <span class="eyebrow" data-reveal>${x.progEy}</span>
    <h2 data-reveal>${x.progH}</h2>
    <p data-reveal>${x.progP}</p>
  </div>
  ${factsHtml(x.facts)}
  <div class="wrap"><p class="hj-notice" data-reveal>${t.notice}</p></div>
</section>

<section>
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${x.modEy}</span><h2 data-reveal>${x.modH}</h2><p data-reveal>${x.modP}</p><span class="rule-c"></span></div>
    <div class="types hj-4" data-reveal>
${ORDER.map(modelCard).join('\n')}
    </div>
    <p class="calc-note" style="text-align:center">${t.vil.note}</p>
  </div>
</section>

<section class="alt">
  <div class="wrap split">
    <div class="split-txt" data-reveal>
      <span class="eyebrow">${x.stEy}</span>
      <h2>${x.stH}</h2>
      <p>${x.stP1}</p>
      <p>${x.stP2}</p>
    </div>
    <div class="split-img" data-reveal><img${wh('terrasse-piscine.jpg')} loading="lazy" src="${IMG}terrasse-piscine.jpg" alt="${t.alt.story}"></div>
  </div>
</section>

<section>
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${x.moreEy}</span><h2 data-reveal>${x.moreH}</h2></div>
    <div class="types hj-4" data-reveal>
${x.cards.map((c) => `      <a class="tcard" href="${c[0]}" style="text-decoration:none;color:inherit">
        <img${wh(c[4])} loading="lazy" src="${IMG}${c[4]}" alt="${c[1]}">
        <div class="tcard-body">
          <h3>${c[1]}</h3>
          <div class="zone">${c[2]}</div>
          <p style="color:var(--ink-soft);font-size:14.5px;flex:1">${c[3]}</p>
          <div class="tcard-price" style="font-size:13px;letter-spacing:.18em;text-transform:uppercase;color:var(--celadon)">${x.discover}</div>
        </div>
      </a>`).join('\n')}
    </div>
  </div>
</section>

${ctaBlock(x.ctaEy, x.ctaH, true)}`;
    out.index = page('index', body, g, { ldExtra: listingLd(), ogImg: 'villa-ext-5.jpg' });
  }

  /* ---- RESIDENCE ---- */
  {
    const g = makeGallery(); const x = t.res;
    const fullI = g.add(IMG + 'masterplan-legend.jpg');
    const body = `${thero('villa-ext-3.jpg', fr ? 'Villa Hidden Jungle avec piscine privée, vue d’artiste' : 'Hidden Jungle villa with private pool, artist’s impression', x.heroEy, x.hero)}

${subnav('residence')}

<section class="alt">
  <div class="wrap sec-head">
    <span class="eyebrow" data-reveal>${x.eyebrow}</span>
    <h2 data-reveal>${x.h}</h2>
  </div>
  <div class="wrap" style="display:grid;gap:clamp(48px,6vw,96px)">
    <div class="split" data-reveal>
      <p style="font-size:16.5px;line-height:1.8;color:var(--ink-soft)">${x.p1}</p>
      <div class="split-img"><img${wh('cuisine-marbre.jpg')} loading="lazy" src="${IMG}cuisine-marbre.jpg" alt="${fr ? 'Cuisine ouverte avec îlot, villa Hidden Jungle, vue d’artiste' : 'Open kitchen with island, Hidden Jungle villa, artist’s impression'}"></div>
    </div>
    <div class="split" data-reveal>
      <div class="split-img" style="order:-1"><img${wh('pavillon.jpg')} loading="lazy" src="${IMG}pavillon.jpg" alt="${fr ? 'Sala extérieur au bord de la piscine, villa Hidden Jungle' : 'Outdoor sala by the pool, Hidden Jungle villa'}"></div>
      <p style="font-size:16.5px;line-height:1.8;color:var(--ink-soft)">${x.p2}</p>
    </div>
  </div>
</section>

<section>
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${x.specsEy}</span><h2 data-reveal>${x.specsH}</h2><span class="rule-c"></span></div>
    <div class="amen" data-reveal>
      <div><h4>${x.comp}</h4>${rows(x.compRows)}</div>
      <div><h4>${x.comm}</h4>${rows(x.commRows)}</div>
    </div>
    <p class="calc-note" style="text-align:center">${x.specsNote}</p>
  </div>
</section>

<section class="alt" id="plan-masse">
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${x.mapEy}</span><h2 data-reveal>${x.mapH}</h2><p data-reveal>${x.mapP}</p></div>
    ${planIframe('', x.planTitle)}
    <p class="calc-note" style="text-align:center;margin-top:24px">${x.planNote} <a href="${t.planHref}" target="_blank" rel="noopener" style="color:var(--celadon)">${x.planOpen}</a></p>
  </div>
</section>

<section>
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${x.fullEy}</span><h2 data-reveal>${x.fullH}</h2><p data-reveal>${x.fullP}</p></div>
    <figure class="hj-fig" data-reveal style="max-width:1100px;margin:0 auto"><a href="#" onclick="openLb(${fullI});return false"><img loading="lazy"${wh('masterplan-legend.jpg')} src="${IMG}masterplan-legend.jpg" alt="${x.fullAlt}"></a><figcaption>${x.fullCap}</figcaption></figure>
  </div>
</section>

<section class="alt">
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${x.lotsEy}</span><h2 data-reveal>${x.lotsH}</h2></div>
    <div class="hj-lots" data-reveal>
${ORDER.map((k) => { const m = MODELS[k]; return `      <a href="${m.file}.html"><h3>${m.name}</h3><p>${t.bedsTxt(m.beds)} · ${m.interior} m² · ${t.specs.plot.toLowerCase()} ${m.plot} m²</p><p>${t.lotsWord(m.lots).replace(/^./, (c) => c.toUpperCase())} · ${t.fromTxt} ${th(m.from)}</p><small>${t.vil.link.replace(' →', '')} →</small></a>`; }).join('\n')}
    </div>
  </div>
</section>

${ctaBlock(x.ctaEy, x.ctaH, false)}`;
    out.residence = page('residence', body, g, { ogImg: 'villa-ext-3.jpg' });
  }

  /* ---- VILLAS ---- */
  {
    const g = makeGallery(); const x = t.vil;
    const cmpRows = [
      [t.specs.beds, (m) => m.beds], [t.specs.baths, (m) => m.baths], [t.specs.interior, (m) => m.interior + ' m²'], [t.specs.total, (m) => m.total + ' m²'],
      [t.specs.plot, (m) => m.plot + ' m²'], [t.specs.terrace, (m) => m.terrace + ' m²'], [t.specs.pool, (m) => m.pool + ' m'], [t.specs.sala, (m) => m.sala + ' m'],
      [t.specs.parking, () => t.carport], [t.specs.leasing + ' ' + t.perMonth, (m) => th(m.leasing)], [t.specs.lots, (m) => m.lots.join(', ')],
    ];
    const groups = [
      ['villa-ext-1.jpg', 'villa-ext-2.jpg', 'villa-ext-3.jpg', 'villa-ext-4.jpg', 'villa-ext-5.jpg', 'family-ext.jpg', 'terrasse-piscine.jpg', 'pavillon.jpg'],
      ['salon-1.jpg', 'salon-2.jpg', 'salon-3.jpg', 'salle-a-manger.jpg', 'cuisine-1.jpg', 'cuisine-2.jpg', 'cuisine-3.jpg', 'cuisine-4.jpg', 'family-cuisine.jpg', 'prestige-cuisine.jpg', 'cuisine-marbre.jpg', 'prestige-table.jpg'],
      ['chambre-1.jpg', 'chambre-2.jpg', 'chambre-3.jpg', 'chambre-signature.jpg', 'prestige-chambre.jpg', 'salle-de-bain.jpg'],
    ];
    const gal = groups.map((gr, gi) => `<div class="hj-grp" data-reveal><h3>${x.groups[gi]}</h3><div class="hj-grid">${gr.map((f, k) => `<a href="#" onclick="openLb(${g.add(IMG + f)});return false"><img loading="lazy"${wh(f)} src="${IMG}${f}" alt="${x.galAlt[gi]} ${k + 1}"></a>`).join('')}</div></div>`).join('\n    ');
    const body = `${thero('villa-ext-4.jpg', fr ? 'Façade, terrasse et piscine, villa Hidden Jungle' : 'Facade, terrace and pool, Hidden Jungle villa', x.heroEy, x.hero)}

${subnav('villas')}

<section>
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${x.eyebrow}</span><h2 data-reveal>${x.h}</h2><p data-reveal>${x.body}</p><span class="rule-c"></span></div>
    <div class="types hj-4" data-reveal>
${ORDER.map(modelCard).join('\n')}
    </div>
    <p class="calc-note" style="text-align:center">${x.note}</p>
  </div>
</section>

<section class="alt">
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${x.cmpEy}</span><h2 data-reveal>${x.cmpH}</h2></div>
    <div class="hj-cmp-w" data-reveal>
      <table class="hj-cmp">
        <thead><tr><th></th>${ORDER.map((k) => `<th scope="col">${MODELS[k].name.replace('Jungle ', '')}</th>`).join('')}</tr></thead>
        <tbody>
${cmpRows.map((r) => `          <tr><th scope="row">${r[0]}</th>${ORDER.map((k) => `<td>${bn(String(r[1](MODELS[k])))}</td>`).join('')}</tr>`).join('\n')}
          <tr><th scope="row">${t.startLbl}</th>${ORDER.map((k) => `<td><b>${th(MODELS[k].from)}</b></td>`).join('')}</tr>
        </tbody>
      </table>
    </div>
    <p class="hj-note" data-reveal>${x.cmpNote}</p>
  </div>
</section>

<section id="galerie">
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${x.galEy}</span><h2 data-reveal>${x.galH}</h2><p data-reveal>${x.galP}</p></div>
    ${gal}
  </div>
</section>

<section class="alt" id="eplus">
  <div class="wrap">
    <div class="rfaq" data-reveal><h3 class="rfaq-t">${x.faqT}</h3>${x.faq.map((q) => `<div><h3>${q[0]}</h3><p>${q[1]}</p></div>`).join('')}</div>
    <div class="rtxt" data-reveal style="margin-top:clamp(30px,4vw,48px)"><span class="eyebrow">${t.eplus.ey}</span></div><ul class="rlinks" data-reveal style="margin-top:14px">${t.eplus.links.map((l) => `<li><a href="${l[0]}">${l[1]}</a><small>${l[2]}</small></li>`).join('')}</ul>
  </div>
</section>

${ctaBlock(x.ctaEy, x.ctaH, false)}`;
    out.villas = page('villas', body, g, { ldExtra: faqLd(x.faq), ogImg: 'villa-ext-4.jpg' });
  }

  /* ---- PAGES MODÈLE ---- */
  for (const k of ORDER) {
    const m = MODELS[k]; const file = m.file; const d = t.vd; const c = d.m[k];
    const g = makeGallery();
    const galFiles = { essential: ['villa-ext-2.jpg', 'cuisine-2.jpg', 'salle-de-bain.jpg'], signature: ['villa-ext-1.jpg', 'chambre-signature.jpg', 'salon-3.jpg'], family: ['family-ext.jpg', 'family-cuisine.jpg', 'villa-ext-4.jpg'], prestige: ['prestige-table.jpg', 'prestige-cuisine.jpg', 'prestige-chambre.jpg'] }[k];
    const galAlts = fr ? { essential: ['Extérieur', 'Cuisine', 'Salle de bain'], signature: ['Extérieur', 'Chambre', 'Salon'], family: ['Extérieur', 'Cuisine et salle à manger', 'Terrasse et piscine'], prestige: ['Terrasse et salle à manger', 'Cuisine avec îlot', 'Chambre'] }[k] : { essential: ['Exterior', 'Kitchen', 'Bathroom'], signature: ['Exterior', 'Bedroom', 'Living room'], family: ['Exterior', 'Kitchen and dining area', 'Terrace and pool'], prestige: ['Terrace and dining table', 'Kitchen with island', 'Bedroom'] }[k];
    const galItems = galFiles.map((f, i) => `<a href="#" onclick="openLb(${g.add(IMG + f)});return false"><img loading="lazy"${wh(f)} src="${IMG}${f}" alt="${m.name} — ${galAlts[i]}"></a>`).join('');
    const planI = g.add(IMG + m.layout);
    const others = ORDER.filter((o) => o !== k);
    const idx = ORDER.indexOf(k); const nextK = ORDER[(idx + 1) % 4];
    const planFacts = [[m.interior + ' m²', t.specs.interior], [m.terrace + ' m²', t.specs.terrace], [m.total + ' m²', t.specs.total], [m.plot + ' m²', t.specs.plot]];
    const body = `<div class="phero" style="height:82svh">
  <img fetchpriority="high"${wh(m.hero)} src="${IMG}${m.hero}" alt="${m.name} Hidden Jungle — ${fr ? 'vue d’artiste' : 'artist’s impression'}">
  <div class="wrap phero-in">
    <span class="eyebrow">Hidden Jungle · Mae Nam</span>
    <h1>${m.name}</h1>
    <div class="sub">${c.sub}</div>
  </div>
</div>

${subnav('villas')}

<section class="alt">
  <div class="wrap">
    <a href="villas.html" class="link-under" data-reveal>${d.back}</a>
    <div class="sec-head" data-reveal style="margin-top:clamp(28px,4vw,44px)">
      <span class="eyebrow">${d.eyebrow}</span>
      <h2>${c.h}</h2>
      <p>${c.p}</p>
      <div class="hj-price">${th(m.from)}<small>${d.price} · ${t.lotsWord(m.lots)}</small></div>
    </div>
    <div class="wrap facts" data-reveal style="max-width:1100px;padding:0">
      <div class="f"><b>${m.beds} · ${m.baths}</b><span>${d.factsBb}</span></div>
      <div class="f"><b>${m.interior} m²</b><span>${d.factsInt}</span></div>
      <div class="f"><b>${m.pool} m</b><span>${d.factsPool}</span></div>
      <div class="f"><b>${th(m.from)}</b><span>${d.price}</span></div>
    </div>
    <p class="hj-note" data-reveal>${t.specs.leasing} : ${th(m.leasing)} ${t.perMonth}. ${d.leasingNote}</p>
  </div>
</section>

<section>
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${d.surfEy}</span><h2 data-reveal>${d.surfH}</h2></div>
    <div class="amen" data-reveal>
      <div><h4>${d.colA}</h4>${rows([[t.specs.interior, m.interior + ' m²'], [t.specs.total, m.total + ' m²'], [t.specs.plot, m.plot + ' m²'], [t.specs.terrace, m.terrace + ' m²']])}</div>
      <div><h4>${d.colB}</h4>${rows([[t.specs.pool, m.pool + ' m'], [t.specs.sala, m.sala + ' m'], [t.specs.parking, t.carport], [t.specs.baths, String(m.baths)], [t.specs.leasing, th(m.leasing, false) + ' ' + t.perMonth]])}</div>
    </div>
    <p class="calc-note" style="text-align:left;max-width:820px;margin-top:22px">${d.surfNote}</p>
  </div>
</section>

<section class="alt">
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${d.galEy}</span><h2 data-reveal>${fr ? 'À l’intérieur et autour de ' : 'Inside and around '}${m.name}</h2><p data-reveal style="font-size:12px;color:var(--ink-soft)">${d.galNote}</p></div>
    <div class="hj-grid" data-reveal>${galItems}</div>
  </div>
</section>

<section>
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${d.planEy}</span><h2 data-reveal>${fr ? 'Plan de la villa ' : 'Floor plan: '}${m.name}</h2></div>
    <figure class="hj-fig" data-reveal style="max-width:1000px;margin:0 auto"><a href="#" onclick="openLb(${planI});return false"><img loading="lazy"${wh(m.layout)} src="${IMG}${m.layout}" alt="${d.planAltPrefix} ${m.name} Hidden Jungle"></a><figcaption>${d.planCap}</figcaption></figure>
    <div class="wrap facts" data-reveal style="max-width:1000px;padding:0;margin-top:clamp(36px,5vw,56px)">
      ${planFacts.map((f) => `<div class="f"><b>${f[0]}</b><span>${f[1]}</span></div>`).join('\n      ')}
    </div>
    <p class="calc-note" style="text-align:center;margin-top:24px">${d.planNote}</p>
  </div>
</section>

<section class="alt">
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${d.implEy}</span><h2 data-reveal>${d.implH}</h2><p data-reveal>${c.implP}</p></div>
    ${planIframe(k, t.res.planTitle)}
    <p class="calc-note" style="text-align:center;margin-top:24px">${d.implNote}</p>
  </div>
</section>

<section style="padding-top:clamp(30px,4vw,46px);padding-bottom:clamp(30px,4vw,46px)">
  <div class="wrap" style="display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap">
    <a href="villas.html" class="link-under">${d.prev}</a>
    <a href="${MODELS[nextK].file}.html" class="link-under">${MODELS[nextK].name} →</a>
  </div>
</section>

${ctaBlock(d.ctaEy, d.ctaH)}`;
    out[file] = page(file, body, g, { ogImg: m.hero });
  }

  /* ---- LOCALISATION ---- */
  {
    const g = makeGallery(); const x = t.loc;
    const mapSrc = `https://www.google.com/maps?q=Tan+Rua+Waterfall+Koh+Samui&hl=${t.lang}&z=13&output=embed`;
    const body = `${thero('terrasse-piscine.jpg', fr ? 'Terrasse et piscine, villa Hidden Jungle, vue d’artiste' : 'Terrace and pool, Hidden Jungle villa, artist’s impression', x.heroEy, x.hero)}

${subnav('loc')}

<section>
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${x.eyebrow}</span><h2 data-reveal>${x.h}</h2><p data-reveal>${x.body}</p></div>
    <div class="split" data-reveal>
      <div>
        <h3 style="font-family:'Jost';font-size:12px;font-weight:500;letter-spacing:.2em;text-transform:uppercase;color:var(--celadon);margin-bottom:12px">${x.distEy}</h3>
        <div class="dist">
        ${x.dist.map((d) => `<div><span>${d[0]}</span><b>${bn(d[1])}</b></div>`).join('\n        ')}
        </div>
        <p style="margin-top:16px;font-size:12px;color:var(--ink-soft)">${x.distNote}</p>
      </div>
      <div>
        <div class="map"><iframe loading="lazy" title="${x.mapTitle}" src="${mapSrc}"></iframe></div>
        <p style="margin-top:12px;font-size:12px;color:var(--ink-soft)">${x.mapNote} <a href="https://www.google.com/maps?q=Tan+Rua+Waterfall+Koh+Samui" target="_blank" rel="noopener" style="color:var(--celadon)">${x.mapLink}</a></p>
      </div>
    </div>
  </div>
</section>

<section class="alt">
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${x.islEy}</span><h2 data-reveal>${x.islH}</h2></div>
    <div class="projects">
      ${x.isl.map((i) => `<div data-reveal style="text-align:center;padding:0 10px"><div class="serif" style="font-size:44px;color:var(--celadon)">${i[0]}</div><h3 style="font-size:23px;margin:12px 0 8px">${i[1]}</h3><p style="color:var(--ink-soft);font-size:15px">${i[2]}</p></div>`).join('\n      ')}
    </div>
    <p class="calc-note" style="text-align:center;margin-top:30px"><a href="${t.maenamGuide}" style="color:var(--celadon)">${x.guide}</a></p>
  </div>
</section>

${ctaBlock(x.ctaEy, x.ctaH, false)}`;
    out.localisation = page('localisation', body, g, { ogImg: 'terrasse-piscine.jpg' });
  }

  /* ---- INVESTIR ---- */
  {
    const g = makeGallery(); const x = t.inv;
    const body = `${thero('prestige-chambre.jpg', fr ? 'Chambre ouverte sur le jardin, villa Hidden Jungle, vue d’artiste' : 'Bedroom opening onto the garden, Hidden Jungle villa, artist’s impression', x.heroEy, x.hero)}

${subnav('inv')}

<section>
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${x.prEy}</span><h2 data-reveal>${x.prH}</h2><p data-reveal>${x.prP}</p><span class="rule-c"></span></div>
    <div class="dist" data-reveal style="max-width:720px;margin:0 auto">
      ${ORDER.map((k) => `<div><span>${MODELS[k].name} · ${t.bedsTxt(MODELS[k].beds)}</span><b>${t.fromTxt} ${th(MODELS[k].from)}</b></div>`).join('\n      ')}
    </div>
    <p class="calc-note" style="margin-top:24px;text-align:center">${x.prNote}</p>
  </div>
</section>

<section class="alt">
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${x.leEy}</span><h2 data-reveal>${x.leH}</h2><span class="rule-c"></span></div>
    <div class="wrap" style="max-width:720px;margin:0 auto 36px;text-align:center"><p style="color:var(--ink-soft)">${x.leP}</p></div>
    <div class="dist" data-reveal style="max-width:640px;margin:0 auto">
      ${x.leRows.map((r) => `<div><span>${r[0]}</span><b>${bn(r[1])}</b></div>`).join('\n      ')}
    </div>
    <p class="calc-note" style="margin-top:24px">${x.leNote}</p>
    <p class="calc-note" style="margin-top:12px;text-align:center"><a href="${t.leaseGuide}" style="color:var(--celadon)">${x.leGuide}</a></p>
  </div>
</section>

<section>
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${x.rsEy}</span><h2 data-reveal>${x.rsH}</h2></div>
    <div class="projects">
      ${x.rs.map((i) => `<div data-reveal style="text-align:center;padding:0 10px"><div class="serif" style="font-size:44px;color:var(--celadon)">${i[0]}</div><h3 style="font-size:23px;margin:12px 0 8px">${i[1]}</h3><p style="color:var(--ink-soft);font-size:15px">${i[2]}</p></div>`).join('\n      ')}
    </div>
    <div style="margin-top:30px;text-align:center"><a href="residence.html#plan-masse" class="btn">${x.rsBtn}</a></div>
  </div>
</section>

<section class="alt">
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${x.yEy}</span><h2 data-reveal>${x.yH}</h2><p data-reveal>${x.yP}</p></div>
    <div style="text-align:center;display:flex;gap:18px;flex-wrap:wrap;justify-content:center;align-items:center"><a href="${t.calcHref}" class="btn btn-ghost">${x.yBtn}</a><a href="${t.rendGuide}" class="link-under">${x.yGuide}</a></div>
  </div>
</section>

<section>
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${x.faqEy}</span><h2 data-reveal>${x.faqH}</h2></div>
    <div class="faq2" data-reveal>
      ${x.faq.map((f) => `<details><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('\n      ')}
    </div>
    <p class="calc-note" style="text-align:left;max-width:820px;margin-top:24px">${x.faqNote}</p>
  </div>
</section>

${ctaBlock(x.ctaEy, x.ctaH, true)}`;
    out.investissement = page('investissement', body, g, { ldExtra: faqLd(x.faq), ogImg: 'prestige-chambre.jpg' });
  }
  return out;
}

/* ------------------------------------------------------------------ PLAN INTERACTIF */
function buildPlan() {
  let h = fs.readFileSync(ROOT + '/baan-lyla/plan-des-lots.html', 'utf8');
  const rep = (a, b) => { if (!h.includes(a)) throw new Error('plan: motif introuvable → ' + a.slice(0, 80)); h = h.replace(a, () => b); };
  const repAll = (a, b) => { if (!h.includes(a)) throw new Error('plan: motif introuvable → ' + a.slice(0, 80)); h = h.split(a).join(b); };
  rep('<title>Plan des villas Baan Lyla</title>', '<title>Plan des villas Hidden Jungle</title>');
  rep('aspect-ratio:928/1070;', 'aspect-ratio:2400/1236;');
  rep('url("/images/baan-lyla/plan-masse.jpg")', 'url("/images/hidden-jungle/masterplan-lots.jpg")');
  rep('.stage{max-width:620px;margin:0 auto}', '.stage{max-width:none}\n  .chipbtn{padding:3px 6px;font-size:clamp(10px,1.15vw,15px)}\n  .chipbtn .bd{font-size:.6em}');
  rep('/* --- Baan Lyla : parcelles inclinées en SVG --- */', '/* --- Hidden Jungle : parcelles en SVG --- */');
  rep('<h1>Baan Lyla</h1>', '<h1>Hidden Jungle</h1>');
  rep('Mae Nam · Koh Samui, Thaïlande"', 'Mae Nam · Koh Samui, Thaïlande"');
  // filtres de modèle
  rep(`<button data-t="2" aria-pressed="false" data-i="t2">2 chambres</button>
        <button data-t="3" aria-pressed="false" data-i="t3">3 chambres</button>`, ORDER.map((k) => `<button data-t="${k}" aria-pressed="false" data-i="m_${k}">${MODELS[k].name.replace('Jungle ', '')}</button>`).join('\n        '));
  rep('aria-label="Plan de masse Baan Lyla"', 'aria-label="Plan de masse Hidden Jungle"');
  rep('placeholder="Prix (ex. 8 900 000)"', 'placeholder="Prix (ex. 4 890 000)"');
  // données
  const a = h.indexOf('/* ---------- Données — Baan Lyla'), b = h.indexOf('const SANITY_READ_URL');
  if (a < 0 || b < 0) throw new Error('plan: bloc données introuvable');
  const modelsJs = JSON.stringify(Object.fromEntries(ORDER.map((k) => { const m = MODELS[k]; return [k, { key: k, name: m.name, short: m.short, bedrooms: m.beds, baths: m.baths, interior: m.interior, total: m.total, terrace: m.terrace, pool: m.pool, sala: m.sala, leasing: m.leasing, price: 'from ' + grp(m.from, true, false).replace(/\u00a0/g, ' '), file: m.file + '.html', plan: IMG + m.layout }]; })));
  const lotsJs = JSON.stringify(LOTS.map((l) => ({ id: l.id, type: l.type, terrain: l.terrain, status: 'available', poly: l.poly })));
  const data = `/* ---------- Données — Hidden Jungle, Mae Nam (brochure 21/12/2026) ----------
   Numérotation = celle du plan masse (1 à 17). Modèles : Family 1–4, Prestige 5–10, Signature 11–13, Essential 14–17.
   poly = sommets de la parcelle en pixels du plan masse (2400 × 1236). Le prix par défaut est le prix de départ du modèle ;
   le statut et le prix réels viennent de Sanity (lotPlan « hidden-jungle ») et sont modifiables en Mode gestion. */
const TYPES = ${modelsJs};
const DEFAULTS = ${lotsJs}.map(d=>({...d, ...TYPES[d.type], terrain:d.terrain, price:TYPES[d.type].price, priceEn:TYPES[d.type].price}));
let lots = DEFAULTS.map(d=>({...d}));
const PROGRAMME_SLUG = "hidden-jungle";
`;
  h = h.slice(0, a) + data + h.slice(b);
  // textes i18n
  rep('tagline:"9 villas avec piscine — plan de disponibilité"', 'tagline:"17 villas avec piscine privée — plan de disponibilité"');
  rep('tagline:"9 pool villas — availability plan"', 'tagline:"17 villas with private pool — availability plan"');
  rep('f_lease:"Bail 30 ans",f_pool:"Piscine privée 7 × 3,5 m",f_price:"Dès 7 900 000 THB"', 'f_lease:"4 modèles · 2 et 3 chambres",f_pool:"Piscine privée pour chaque villa",f_price:"Dès 4 890 000 THB"');
  rep('f_lease:"30-year lease",f_pool:"Private pool 7 × 3.5 m",f_price:"From 7,900,000 THB"', 'f_lease:"4 models · 2 and 3 bedrooms",f_pool:"Private pool for every villa",f_price:"From 4,890,000 THB"');
  rep('all:"Toutes",t2:"2 chambres",t3:"3 chambres",', 'all:"Toutes",m_essential:"Essential",m_signature:"Signature",m_family:"Family",m_prestige:"Prestige",');
  rep('all:"All",t2:"2 bedrooms",t3:"3 bedrooms",', 'all:"All",m_essential:"Essential",m_signature:"Signature",m_family:"Family",m_prestige:"Prestige",');
  rep('h_type:"Type",h_terrain:"Terrain"', 'h_type:"Modèle",h_terrain:"Terrain"');
  rep('h_type:"Type",h_terrain:"Plot area"', 'h_type:"Model",h_terrain:"Plot area"');
  rep('cta:"Voir la fiche de cette villa"', 'cta:"Voir la fiche de ce modèle"');
  rep('cta:"View this villa\'s page"', 'cta:"View this model\'s page"');
  // géométrie SVG
  rep('"0 0 928 1070"', '"0 0 2400 1236"');
  rep('<pattern id="hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(135)"><rect width="14" height="14" fill="rgba(156,90,60,.30)"/><rect width="5" height="14" fill="rgba(174,84,61,.32)"/></pattern>', '<pattern id="hatch" width="36" height="36" patternUnits="userSpaceOnUse" patternTransform="rotate(135)"><rect width="36" height="36" fill="rgba(156,90,60,.30)"/><rect width="13" height="36" fill="rgba(174,84,61,.32)"/></pattern>');
  rep('(c[0]/928*100)', '(c[0]/2400*100)');
  rep('(c[1]/1070*100)', '(c[1]/1236*100)');
  rep(`b.innerHTML='<span>'+l.id+'</span><span class="bd">'+l.bedrooms+' '+(lang==="fr"?"ch.":"bd")+'</span>';`, `b.innerHTML='<span>'+l.id+'</span><span class="bd">'+l.short+'</span>';`);
  rep(`b.setAttribute("aria-label", t("villa")+" "+l.id+" — "+l.bedrooms+" "+t("bed")+" — "+t(STL[l.status]));`, `b.setAttribute("aria-label", t("villa")+" "+l.id+" — "+l.name+" — "+t(STL[l.status]));`);
  // détail
  const d0 = h.indexOf('function renderDetail(){'), d1 = h.indexOf('/* ---------- Filtres');
  if (d0 < 0 || d1 < 0) throw new Error('plan: renderDetail introuvable');
  const detail = `function renderDetail(){
  const d=document.getElementById("detail");
  const l=lots.find(x=>x.id===selected);
  if(!l){d.innerHTML='<div class="ph">'+t("pick")+'</div>';return;}
  const fr=lang==="fr";
  const href=(fr?"/hidden-jungle/":"/en/hidden-jungle/")+l.file;
  const m2=function(v){return "≈ "+v+" m²";};
  const sep=fr?" × ":" × ";
  d.innerHTML=
    '<h3><span class="disp">'+t("villa")+' '+l.id+'</span><span class="badge '+l.status+'">'+t(STL[l.status])+'</span></h3>'+
    '<div class="subname">'+l.name+' · '+l.bedrooms+' '+t("bed")+' · '+l.baths+' '+t("bath")+'</div>'+
    '<div class="rows">'+
      '<div class="row"><span class="k">'+t("d_terrain")+'</span><span class="v">'+l.terrain+' m²</span></div>'+
      '<div class="row"><span class="k">'+(fr?"Surface intérieure":"Interior area")+'</span><span class="v">'+l.interior+' m²</span></div>'+
      '<div class="row"><span class="k">'+t("d_total")+'</span><span class="v">'+l.total+' m²</span></div>'+
      '<div class="row"><span class="k">'+(fr?"Terrasse":"Terrace")+'</span><span class="v">'+l.terrace+' m²</span></div>'+
      '<div class="row"><span class="k">'+t("d_pool")+'</span><span class="v">'+l.pool.replace(" × ",sep)+' m</span></div>'+
      '<div class="row"><span class="k">Sala</span><span class="v">'+l.sala.replace(" × ",sep)+' m</span></div>'+
      '<div class="row"><span class="k">'+t("d_parking")+'</span><span class="v">'+(fr?"Double carport":"Double carport")+'</span></div>'+
      '<div class="row"><span class="k">'+(fr?"Loyer du terrain":"Land lease")+'</span><span class="v">'+(fr?"฿"+String(l.leasing).replace(/\\B(?=(\\d{3})+(?!\\d))/g," ")+" / mois":"฿"+String(l.leasing).replace(/\\B(?=(\\d{3})+(?!\\d))/g,",")+" / month")+'</span></div>'+
      '<div class="row"><span class="k">'+t("d_price")+'</span><span class="v">'+priceFor(l)+'</span></div>'+
      '<div class="row"><span class="k">'+t("d_ref")+'</span><span class="v">HJ-'+l.id+'</span></div>'+
    '</div>'+
    '<a class="thumb" href="'+href+'" target="_top"><img loading="lazy" src="'+l.plan+'" alt="'+t("plancap")+'"></a>'+
    '<div class="thumbcap">'+t("plancap")+'</div>'+
    '<a class="cta-link" href="'+href+'" target="_top">'+t("cta")+' →</a>';
}

`;
  h = h.slice(0, d0) + detail + h.slice(d1);
  // tableau
  rep(`'<td>'+l.bedrooms+' '+t("bed")+'</td>'+`, `'<td>'+l.name+'</td>'+`);
  repAll('aria-label", lang==="fr"?"Plan de masse Baan Lyla":"Baan Lyla masterplan"', 'aria-label", lang==="fr"?"Plan de masse Hidden Jungle":"Hidden Jungle masterplan"');
  rep('if(tq==="2"||tq==="3"){', 'if(tq&&TYPES[tq]){');
  if (/baan[ -]?lyla/i.test(h)) throw new Error('plan: reste du texte Baan Lyla → ' + (h.match(/.{40}baan[ -]?lyla.{40}/i) || [''])[0]);
  return h;
}

/* ------------------------------------------------------------------ ÉCRITURE */
for (const lang of ['fr', 'en']) {
  const dir = lang === 'fr' ? ROOT + '/hidden-jungle' : ROOT + '/en/hidden-jungle';
  fs.mkdirSync(dir, { recursive: true });
  const pages = build(T[lang]);
  for (const f of FILES) fs.writeFileSync(`${dir}/${f}.html`, pages[f]);
}
fs.writeFileSync(ROOT + '/hidden-jungle/plan-des-lots.html', buildPlan());
console.log('ok —', FILES.length * 2, 'pages + plan');
