/**
 * Génère les pages du programme Kalaya Residence (FR + EN) :
 *   index, residence, villas, villa-2-chambres, villa-3-chambres, localisation, investissement
 *   + le plan interactif (plan-des-lots.html, noindex).
 *
 * Usage :  node tools/gen-kalaya.mjs
 *
 * Source des chiffres : brochures KALAYA Résidence FR/EN (21/12/2026) et plans masse du client.
 * Rien n'est inventé : durée du bail, échéancier de paiement, date de livraison et charges de copropriété ne figurent
 * PAS dans la brochure (les pages renvoient au contrat). Pour changer un prix / un loyer : modifier MODELS / LEASE
 * ci-dessous puis relancer le script (penser aussi à CATALOG dans tools/gen-landings.mjs).
 * Le plan interactif lit le statut des villas dans Sanity (lotPlan « kalaya-residence ») ; la géométrie des parcelles
 * (POLYS) est mesurée sur public/images/kalaya-residence/masterplan-lots.jpg (896 × 1142).
 * Remplace Terra Mare (programme arrêté le 21/12/2026) : pages conservées (noindex + bandeau), documents Sanity mis en brouillon,
 * sauvegarde dans tools/backup-terra-mare-sanity.json (restaurer = recréer ces documents sans le préfixe drafts.).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const SLUG = 'kalaya-residence';
const IMG = `/images/${SLUG}/`;
const CSS_V = '20261218', CMS_V = '20261218', SITE_V = '20261222', PLAN_V = '20261222';
const SITE = 'https://kohsamuiestate.com';
const NAME = 'Kalaya Residence';

/* ------------------------------------------------------------------ DONNÉES (brochure) */
const MODELS = {
  2: { key: '2', name: { fr: 'Villa 2 chambres', en: '2-bedroom villa' }, file: 'villa-2-chambres', beds: 2, baths: 3, from: 7700000, interior: 102, plot: '334–389', pool: '8 × 3', carport: '4 × 6', lots: [7, 8, 10], layout: 'plan-2ch.jpg', hero: 'pool-1.jpg', avgLease: 8313 },
  3: { key: '3', name: { fr: 'Villa 3 chambres', en: '3-bedroom villa' }, file: 'villa-3-chambres', beds: 3, baths: 4, from: 9300000, interior: 130, plot: '435–593', pool: '10 × 3', carport: '6 × 6', lots: [1, 2, 3, 4, 5, 6, 9], layout: 'plan-3ch.jpg', hero: 'villa-dusk.jpg', avgLease: 10457 },
};
const ORDER = ['2', '3'];
const PLOTS = { 1: 540, 2: 593, 3: 571, 4: 454, 5: 439, 6: 436, 7: 380, 8: 334, 9: 435, 10: 389 };
// Loyer mensuel du terrain par parcelle (brochure, « Leasing price list »), THB. Annuel = ×12 ; total sur 3 ans = ×36.
const LEASE = { 1: 10800, 2: 11860, 3: 11420, 4: 10040, 5: 9740, 6: 9680, 7: 8560, 8: 7640, 9: 9660, 10: 8740 };
// Pack mobilier & décoration (brochure p. 11), THB.
const PACKS = { 2: { classic: 608700, luxury: 1032600 }, 3: { classic: 686200, luxury: 1187900 } };
// Simulation de rentabilité (brochure p. 7), THB. Projections indicatives avant impôts.
const YIELD = {
  2: { price: 7700000, leaseMonth: 8313, leaseYear: 99760, st: { gross: 1453500, charges: 521260, net: 932240, pct: '12,1', pctEn: '12.1' }, lt: { rent: 85000, gross: 1020000, charges: 332560, net: 687440, pct: '8,9', pctEn: '8.9' } },
  3: { price: 9300000, leaseMonth: 10457, leaseYear: 125486, st: { gross: 2058000, charges: 671486, net: 1386514, pct: '14,9', pctEn: '14.9' }, lt: { rent: 110000, gross: 1320000, charges: 391886, net: 928114, pct: '10,0', pctEn: '10.0' } },
};
// Sommets des parcelles en pixels du plan masse (896 × 1142), mesurés puis vérifiés par superposition.
const POLYS = {
  1: [[638, 8], [858, 62], [722, 297], [705, 352], [615, 360], [556, 338]], 2: [[453, 4], [638, 8], [556, 338], [358, 300]], 3: [[172, 5], [453, 4], [358, 300], [228, 276]],
  4: [[228, 342], [525, 410], [493, 558], [198, 492]], 5: [[198, 492], [493, 558], [447, 708], [185, 638]], 6: [[185, 638], [447, 708], [437, 785], [264, 843], [118, 790]],
  7: [[118, 790], [264, 843], [246, 1007], [112, 955], [25, 892]], 8: [[266, 843], [400, 868], [445, 900], [402, 1068], [246, 1007]],
  9: [[445, 902], [575, 952], [668, 966], [678, 1135], [532, 1110], [402, 1068]], 10: [[512, 677], [680, 825], [668, 966], [575, 952], [448, 903], [470, 800]],
};
const LOTS = [];
for (const k of ORDER) for (const id of MODELS[k].lots) LOTS.push({ id: String(id), type: k, terrain: PLOTS[id], poly: POLYS[id] });
LOTS.sort((a, b) => a.id - b.id);
const FILES = ['index', 'residence', 'villas', 'villa-2-chambres', 'villa-3-chambres', 'localisation', 'investissement'];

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
const grp = (n, fr, html) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, fr ? (html ? '&nbsp;' : '\u00a0') : ',');
const thb = (n, fr, html = true) => '฿' + grp(n, fr, html);
const bn = (s) => s.replace(/ (m²|m|THB|%|min)(?![a-zA-Z])/g, '&nbsp;$1');
const rows = (a) => a.map((r) => `<div class="row"><span>${r[0]}</span><b>${bn(r[1])}</b></div>`).join('');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

/* ------------------------------------------------------------------ TEXTES */
const T = {
  fr: {
    lang: 'fr', locale: 'fr_FR', base: `/${SLUG}/`, otherBase: `/en/${SLUG}/`,
    nav: [['Accueil', '../index.html'], ['Programmes', '../index.html#programmes'], ['Villas disponibles', '../villas-a-vendre/index.html'], ['Réalisations', '../index.html#realisations'], ['Contact', '../contact.html']],
    sub: { index: NAME, residence: 'Résidence', villas: 'Villas', loc: 'Localisation', inv: 'Investir' },
    cta: `../contact.html?programme=${SLUG}`, ctaLbl: 'Recevoir la brochure', planLbl: 'Réserver sur le plan',
    home: 'Accueil', badge: 'Sur plan',
    notice: '<b>Vues d’artiste non contractuelles.</b> Plans de présentation, hors échelle. Surfaces, prix et conditions définitifs précisés dans la documentation contractuelle.',
    bedsTxt: (n) => `${n} chambres`, bathsTxt: (n) => `${n} salles de bain`,
    fromTxt: 'dès', startLbl: 'Prix de départ',
    specs: { interior: 'Surface intérieure', plot: 'Terrain', pool: 'Piscine privée', carport: 'Carport', baths: 'Salles de bain', beds: 'Chambres', lots: 'Villas du plan', avg: 'Loyer du terrain moyen' },
    perMonth: '/ mois', lotsWord: (a) => (a.length > 1 ? `villas ${a.slice(0, -1).join(', ')} et ${a[a.length - 1]}` : `villa ${a[0]}`),
    title: {
      index: 'Kalaya Residence — 10 villas avec piscine à Mae Nam, Koh Samui | Koh Samui Estate',
      residence: 'La résidence Kalaya — plan masse et villas, Mae Nam | Koh Samui Estate',
      villas: 'Les villas Kalaya Residence — 2 et 3 chambres dès ฿7 700 000 | Koh Samui Estate',
      'villa-2-chambres': 'Villa 2 chambres Kalaya Residence — dès ฿7 700 000, Mae Nam | Koh Samui Estate',
      'villa-3-chambres': 'Villa 3 chambres Kalaya Residence — dès ฿9 300 000, Mae Nam | Koh Samui Estate',
      localisation: 'Localisation Kalaya Residence — 400 m de la plage, Mae Nam | Koh Samui Estate',
      investissement: 'Acheter à Kalaya Residence — prix, loyer du terrain et rentabilité | Koh Samui Estate',
    },
    desc: {
      index: 'Kalaya Residence : 10 villas privées avec piscine à Mae Nam, Koh Samui, à 400 m de la plage et de Lomprayah. 2 chambres dès ฿7 700 000, 3 chambres dès ฿9 300 000.',
      residence: 'La résidence Kalaya à Mae Nam : 10 villas privées (3 de 2 chambres, 7 de 3 chambres), plan masse interactif avec la disponibilité de chaque villa.',
      villas: 'Les villas Kalaya Residence : 2 chambres (102 m², dès ฿7 700 000) et 3 chambres (130 m², dès ฿9 300 000), piscine privée, parcelles de 334 à 593 m². Comparatif.',
      'villa-2-chambres': 'Villa 2 chambres à Kalaya Residence : 102 m² intérieurs, piscine privée 8 × 3 m, terrain de 334 à 389 m², dès ฿7 700 000. Villas 7, 8 et 10 du plan.',
      'villa-3-chambres': 'Villa 3 chambres à Kalaya Residence : 130 m² intérieurs, piscine privée 10 × 3 m, terrain de 435 à 593 m², dès ฿9 300 000. 7 villas sur le plan.',
      localisation: 'Kalaya Residence est à Mae Nam, Koh Samui : plage et embarcadère de Lomprayah à 400 m, 7-Eleven à 350 m, golf de Santiburi à 5 min, aéroport à 20 min.',
      investissement: 'Acheter à Kalaya Residence : prix de départ, loyer du terrain par parcelle (+5 % tous les 3 ans), packs mobilier, simulation de rentabilité et réservation sur le plan.',
    },
    idx: {
      heroEy: 'Programme sur plan · Mae Nam, Koh Samui', heroSub: '10 villas privées avec piscine, à 400 m de la plage et de l’embarcadère de Lomprayah — dès ฿7 700 000.', heroBtn2: 'Recevoir la brochure',
      progEy: 'Le programme · Mae Nam', progH: 'Une collection privée de villas, entre mer, nature et plage.',
      progP: 'Kalaya Residence est une résidence confidentielle de seulement 10 villas privées à Mae Nam : 3 villas de 2 chambres et 7 villas de 3 chambres, chacune avec sa piscine privée et son salon extérieur, dans des jardins tropicaux. Une architecture contemporaine pensée pour préserver l’intimité de chaque propriétaire.',
      facts: [['10', 'Villas privées'], ['2 & 3', 'Chambres'], ['400 m', 'De la plage et de Lomprayah'], ['dès ฿7,7 M', 'Prix de départ']],
      modEy: 'Les villas', modH: 'Deux modèles, du 2 au 3 chambres', modP: 'Des espaces ouverts sur la terrasse, la piscine et le jardin, pour vivre dedans-dehors. Mobilier et décoration disponibles en pack, pour une villa prête à vivre dès sa livraison.',
      stEy: 'Mae Nam · Lomprayah', stH: 'À 400 m de la plage et de l’embarcadère',
      stP1: 'Kalaya Residence se trouve à Mae Nam, sur la côte nord de Koh Samui, à proximité de la plage et de l’embarcadère de Lomprayah, point de départ des bateaux vers Koh Phangan et Koh Tao.',
      stP2: 'Les parcelles, de 334 à 593 m², invitent à profiter pleinement des espaces extérieurs, dans un cadre tropical qui allie liberté, intimité et douceur de vivre.',
      moreEy: 'Pour aller plus loin', moreH: 'Explorez le programme en détail', discover: 'Découvrir →',
      cards: [['residence.html', 'La Résidence', 'Plan masse interactif', 'Les 10 villas sur plan, la surface de chaque parcelle et leur disponibilité.', 'aerial.jpg'], ['villas.html', 'Les Villas', '2 et 3 chambres', 'Comparez les deux modèles : surfaces, piscine, prix de départ.', 'pool-1.jpg'], ['localisation.html', 'Localisation', 'Mae Nam, Koh Samui', 'Plage, embarcadère, commerces, golf et aéroport : distances et temps de trajet.', 'villa-dusk.jpg'], ['investissement.html', 'Investir', 'Prix, loyer du terrain & rentabilité', 'Prix de départ, loyer du terrain par parcelle, packs mobilier et simulation.', 'pool-lounge.jpg']],
      ctaEy: 'Intéressé par Kalaya Residence ?', ctaH: 'Recevez la brochure et les conditions',
    },
    res: {
      heroEy: 'Résidence', hero: 'La Résidence', eyebrow: 'Une résidence confidentielle', h: 'Dix villas privées, chacune son propre espace de vie',
      p1: 'Kalaya Residence réunit seulement 10 villas privées, conçues pour préserver l’intimité et offrir à chaque propriétaire son propre espace de vie. Chaque villa a été pensée pour créer une harmonie entre le confort intérieur et la vie en plein air, autour d’une piscine privée et d’espaces extérieurs dédiés à la détente.',
      p2: 'Les villas s’organisent de part et d’autre d’une voie interne, sur des parcelles de 334 à 593 m². L’architecture contemporaine et les jardins tropicaux composent une atmosphère naturellement paisible, à deux pas de la plage.',
      specsEy: 'La résidence en chiffres', specsH: '10 villas, 2 modèles',
      comp: 'Composition de la résidence', compRows: [['Total villas', '10 villas privées'], ['Villas 3 chambres', '7 villas · n° 1 à 6 et 9'], ['Villas 2 chambres', '3 villas · n° 7, 8 et 10'], ['Parcelles', '334 à 593 m²']],
      comm: 'Prestations de chaque villa', commRows: [['Piscine privée', '8 × 3 m ou 10 × 3 m'], ['Salon extérieur', 'Au bord de la piscine'], ['Jardin', 'Jardin tropical privatif'], ['Stationnement', 'Carport de 4 × 6 m ou 6 × 6 m']],
      specsNote: 'Vues d’artiste. Surfaces telles que présentées dans la brochure ; détail au contrat.',
      mapEy: 'Plan masse interactif', mapH: 'Choisissez votre villa sur le plan', mapP: 'Cliquez sur une villa pour voir son modèle, sa parcelle, son loyer du terrain, son prix et sa disponibilité en temps réel. Filtrez par statut ou par modèle.',
      planTitle: 'Plan interactif des villas — résidence Kalaya', planNote: 'Plan masse d’artiste, hors échelle. Disponibilité mise à jour par notre équipe, à titre indicatif ; l’emplacement exact est confirmé lors de la réservation.', planOpen: 'Ouvrir le plan en plein écran →',
      fullEy: 'Plan détaillé', fullH: 'Les parcelles et leurs surfaces', fullP: 'Les 10 parcelles avec leur surface en m², la voie interne et l’emplacement du bureau de la résidence.', fullCap: 'Plan des parcelles Kalaya Residence — cliquer pour agrandir', fullAlt: 'Plan des parcelles de la résidence Kalaya : 10 parcelles de 334 à 593 m² de part et d’autre d’une voie interne',
      lotsEy: 'Quel modèle où ?', lotsH: 'Les villas du plan, modèle par modèle',
      ctaEy: 'Suite', ctaH: 'Recevez le dossier complet de la résidence',
    },
    vil: {
      heroEy: 'Villas', hero: 'Deux modèles', eyebrow: 'Les villas', h: '2 chambres ou 3 chambres, toujours avec piscine privée',
      body: 'Dix villas réparties en deux modèles : 3 villas de 2 chambres et 7 villas de 3 chambres, toutes avec piscine privée et salon extérieur.',
      note: 'Prix de départ en bahts thaïlandais (THB). Surfaces telles que présentées dans la brochure ; vues d’artiste non contractuelles.', link: 'Voir le modèle · plan & détails →',
      cmpEy: 'Comparatif', cmpH: 'Les deux modèles en un coup d’œil', cmpNote: 'Loyer du terrain : fixé par parcelle (de ฿7 640 à ฿11 860 par mois), +5 % tous les 3 ans. Détail par parcelle sur la page Investir. Données de la brochure du programme.',
      galEy: 'Galerie', galH: 'L’architecture, les terrasses, les intérieurs', galP: 'Une architecture contemporaine, des matériaux naturels, des espaces ouverts sur la piscine et le jardin. Vues d’artiste : le mobilier et la décoration représentés peuvent différer de la réalité.',
      groups: ['Extérieurs & piscines', 'Séjours & cuisine', 'Chambres & salle de bain'], galAlt: ['Kalaya Residence — extérieur et piscine', 'Kalaya Residence — séjour et cuisine', 'Kalaya Residence — chambre et salle de bain'],
      ctaEy: 'Suite', ctaH: 'Réservez votre villa ou recevez la brochure',
      faqT: 'Questions fréquentes',
      faq: [['Quelle est la différence entre la villa 2 chambres et la villa 3 chambres ?', 'La villa 2 chambres compte 102 m² intérieurs, une piscine de 8 × 3 m et un terrain de 334 à 389 m², dès ฿7 700 000 (3 villas). La villa 3 chambres compte 130 m² intérieurs, une piscine de 10 × 3 m et un terrain de 435 à 593 m², dès ฿9 300 000 (7 villas).'], ['Toutes les villas ont-elles une piscine privée ?', 'Oui : chaque villa dispose de sa piscine privée (8 × 3 m pour le modèle 2 chambres, 10 × 3 m pour le modèle 3 chambres), d’un salon extérieur et d’un jardin tropical.'], ['Les villas sont-elles livrées meublées ?', 'Un pack mobilier et décoration est proposé en option : Classic ou Luxury, pour une villa entièrement équipée et prête à vivre ou à louer dès sa livraison. Les tarifs sont indiqués sur la page Investir.']],
    },
    vd: {
      back: '← Les deux modèles', eyebrow: 'La villa', price: 'Prix de départ', factsInt: 'Surface intérieure', factsPool: 'Piscine privée', factsBb: 'Chambres · salles de bain',
      surfEy: 'Surfaces & équipements', surfH: 'Ce que comprend le modèle', colA: 'Surfaces', colB: 'Extérieur & équipements',
      surfNote: 'Données de la brochure du programme. Surfaces et conditions définitives précisées au contrat.',
      galEy: 'Les espaces', galNote: 'Vues d’artiste non contractuelles. Mobilier et décoration représentés à titre d’illustration.',
      planEy: 'Le plan', planAltPrefix: 'Plan de la', planNote: 'Plan de présentation (vue d’artiste), hors échelle.', planCap: 'Cliquer pour agrandir',
      implEy: 'Implantation', implH: 'Où trouver ce modèle sur le plan', implNote: 'Plan masse d’artiste, hors échelle. Cliquez sur une villa pour voir sa disponibilité et son prix.',
      leaseEy: 'Loyer du terrain', leaseH: 'Le loyer du terrain, parcelle par parcelle', leaseP: 'Le loyer est fixé pour chaque parcelle. Il augmente de 5 % tous les 3 ans.', leaseHead: ['Villa', 'Terrain', 'Par mois', 'Par an', 'Total sur 3 ans'],
      packTitle: 'Pack mobilier & décoration', packClassic: 'Classic', packLuxury: 'Luxury',
      prev: '← Comparer les modèles', ctaEy: 'Intéressé par cette villa ?', ctaH: 'Réservez-la sur le plan ou recevez la brochure',
      m: {
        2: { sub: 'Villa 2 chambres avec piscine privée · dès ฿7,7 M', h: 'Deux chambres, une piscine de 8 × 3 m', p: 'La villa 2 chambres de Kalaya Residence offre 102 m² intérieurs, ouverts sur la terrasse, la piscine privée de 8 × 3 m et le jardin tropical. Elle est proposée sur des parcelles de 334 à 389 m², avec un carport de 4 × 6 m.', implP: 'Ce modèle correspond aux villas 7, 8 et 10 du plan, avec des parcelles de 334 à 389 m².' },
        3: { sub: 'Villa 3 chambres avec piscine privée · dès ฿9,3 M', h: 'Trois chambres, une piscine de 10 × 3 m', p: 'La villa 3 chambres de Kalaya Residence offre 130 m² intérieurs, une piscine privée de 10 × 3 m et de vastes espaces extérieurs. Elle est proposée sur des parcelles de 435 à 593 m², avec un carport de 6 × 6 m.', implP: 'Ce modèle correspond aux villas 1 à 6 et 9 du plan, avec des parcelles de 435 à 593 m².' },
      },
    },
    loc: {
      heroEy: 'Localisation', hero: 'Mae Nam · Lomprayah', eyebrow: 'Accès', h: 'À 400 m de la plage et de l’embarcadère de Lomprayah',
      body: 'Kalaya Residence se trouve à Mae Nam, sur la côte nord de Koh Samui, à quelques instants de la plage et de l’embarcadère de Lomprayah, qui donne accès aux départs vers Koh Tao et Koh Phangan.',
      distEy: 'Depuis la résidence',
      dist: [['Plage', '400 m'], ['Embarcadère de Lomprayah', '400 m'], ['7-Eleven', '350 m'], ['Mini Big C', '600 m'], ['Mae Nam View Point', '700 m'], ['Golf de Santiburi', '5 min'], ['B-Ischool', '10 min'], ['Fisherman’s Village (Bophut)', '15 min'], ['Hôpital Wattanapat', '20 min'], ['Aéroport international de Koh Samui', '20 min'], ['Central Samui', '25 min']],
      distNote: 'Distances et temps de trajet indicatifs, d’après la brochure du programme.', mapNote: 'Carte centrée sur l’embarcadère de Lomprayah, à 400 m de la résidence.', mapLink: 'Ouvrir dans Google Maps →', mapTitle: 'Embarcadère de Lomprayah — Mae Nam, Koh Samui',
      islEy: 'Pourquoi Mae Nam', islH: 'Le calme de Koh Samui, la mer à deux pas',
      isl: [['01', 'Plage et embarcadère', 'La plage et l’embarcadère de Lomprayah sont à 400 m, avec des départs vers Koh Tao et Koh Phangan.'], ['02', 'Commerces à pied', 'Un 7-Eleven à 350 m, un Mini Big C à 600 m et le Mae Nam View Point à 700 m : le quotidien se fait sans voiture.'], ['03', 'Bien connecté', 'Le golf de Santiburi est à 5 minutes, Fisherman’s Village à 15 minutes, l’aéroport international de Koh Samui à 20 minutes.']],
      guide: 'Lire le guide : investir à Maenam →', ctaEy: 'Suite', ctaH: 'Recevez la brochure ou organisez une visite',
    },
    inv: {
      heroEy: 'Investir', hero: 'Prix, loyer du terrain & rentabilité',
      prEy: 'Prix de vente', prH: 'Deux modèles, deux prix de départ', prP: 'Prix à partir de, en bahts thaïlandais (THB), selon la brochure du programme.',
      prNote: 'Le prix exact de chaque villa est confirmé avec notre équipe au moment du choix de la villa.',
      leEy: 'Loyer du terrain', leH: 'Le loyer du terrain, parcelle par parcelle',
      leP: 'Le loyer du terrain est fixé pour chaque parcelle, en bahts par mois. Il augmente de 5 % tous les 3 ans. Le tableau indique aussi le montant annuel et le total sur 3 ans.',
      leHead: ['Villa', 'Terrain', 'Par mois', 'Par an', 'Total sur 3 ans'], leAvg: 'Loyer moyen : ฿8 313 par mois pour une villa 2 chambres, ฿10 457 par mois pour une villa 3 chambres.',
      leNote: 'La brochure ne précise pas la durée du bail, l’échéancier de paiement ni les charges de la résidence : ces points figurent dans les documents contractuels, que nous vous communiquons sur demande.', leGuide: '→ Comprendre le fonctionnement du leasehold en Thaïlande',
      pkEy: 'Mobilier & décoration', pkH: 'Une villa prête à vivre dès sa livraison', pkP: 'En option, un pack tout inclus comprend le mobilier, la décoration, les luminaires, les textiles ainsi que le linge de lit et de bain : une villa entièrement équipée, prête à vivre ou à louer. Deux collections : Classic (élégante, naturelle, fonctionnelle) et Luxury (raffinée, exclusive, haut de gamme).',
      pkHead: ['Pack', 'Classic', 'Luxury'], pkRows: [['Villa 2 chambres', '฿608 700', '฿1 032 600'], ['Villa 3 chambres', '฿686 200', '฿1 187 900']],
      pkNote: 'Prix des packs en bahts thaïlandais (THB), selon la brochure.',
      yEy: 'Rentabilité', yH: 'Simulation de rentabilité locative', yP: 'Projections annuelles de la brochure pour les deux modèles, en location courte durée et en location longue durée.',
      yHead: ['', 'Villa 2 chambres', 'Villa 3 chambres'],
      yRows: [
        ['Prix de vente', 'f:price', 'THB'], ['Loyer du terrain moyen (par mois)', 'f:leaseMonth', 'THB'], ['Loyer du terrain moyen (par an)', 'f:leaseYear', 'THB'],
      ],
      yShort: 'Location courte durée (annuel)', yLong: 'Location longue durée (annuel)',
      yShortRows: [['Revenus bruts annuels', 'gross'], ['Charges annuelles estimées', 'charges'], ['Revenu net annuel estimé', 'net']], yLongRows: [['Loyer mensuel estimé', 'rent'], ['Revenus bruts annuels', 'gross'], ['Charges annuelles estimées', 'charges'], ['Revenu net annuel estimé', 'net']],
      yPct: 'Rentabilité nette estimée', yAssumpTitle: 'Hypothèses de calcul',
      yAssump: ['Location courte durée : occupation moyenne modélisée de 68,6 % selon la saisonnalité mensuelle retenue. Commission de gestion : 20 %.', 'Location longue durée : 12 mois loués. Commission de gestion : 10 %.', 'Les charges incluent l’entretien de la piscine et du jardin, le traitement nuisibles, la collecte des déchets, l’assurance, internet et le loyer du terrain moyen du modèle.'],
      yDisc: 'Projections indicatives avant impôts, non contractuelles. Rendements non garantis : les résultats réels dépendent de l’occupation, des tarifs pratiqués et des charges effectivement supportées.', yCalc: 'Faire votre propre simulation avec notre calculateur →',
      rsEy: 'Réserver', rsH: 'Comment réserver une villa',
      rs: [['01', 'Choisissez votre villa', 'Sur le plan interactif, filtrez par modèle et par statut puis sélectionnez une villa disponible.'], ['02', 'Contactez-nous', 'Nous confirmons la disponibilité, le prix de la villa et les modalités de réservation.'], ['03', 'Réservation', 'La villa passe au statut « Réservé » sur le plan, visible par tous les visiteurs.']],
      rsBtn: 'Ouvrir le plan interactif',
      faqEy: 'Questions fréquentes', faqH: 'À savoir avant d’acheter',
      faq: [
        ['Combien coûte une villa à Kalaya Residence ?', 'Le prix de départ est de ฿7 700 000 pour une villa de 2 chambres (102 m²) et de ฿9 300 000 pour une villa de 3 chambres (130 m²).'],
        ['Combien de villas compte la résidence ?', 'Kalaya Residence compte 10 villas privées à Mae Nam, Koh Samui : 3 villas de 2 chambres et 7 villas de 3 chambres.'],
        ['Comment fonctionne le loyer du terrain ?', 'Le loyer du terrain est fixé pour chaque parcelle, de ฿7 640 à ฿11 860 par mois selon la parcelle, et augmente de 5 % tous les 3 ans. Le détail par parcelle figure sur cette page.'],
        ['Où se trouve Kalaya Residence ?', 'À Mae Nam, sur la côte nord de Koh Samui, à 400 m de la plage et de l’embarcadère de Lomprayah, à 5 minutes du golf de Santiburi et à 20 minutes de l’aéroport international.'],
        ['Peut-on meubler la villa ?', 'Oui : un pack mobilier et décoration est proposé en option, en collection Classic ou Luxury, de ฿608 700 à ฿1 187 900 selon le modèle.'],
        ['Les visuels sont-ils contractuels ?', 'Non. Ce sont des vues d’artiste et des plans de présentation, hors échelle ; les surfaces et conditions définitives sont précisées dans la documentation contractuelle.'],
        ['Comment réserver une villa ?', 'Choisissez une villa disponible sur le plan interactif, puis contactez-nous : nous confirmons sa disponibilité et les modalités de réservation. La villa passe ensuite au statut « Réservé » sur le plan.'],
      ],
      faqNote: 'Informations issues de la brochure du programme ; les conditions définitives figurent dans les documents contractuels.',
      ctaEy: 'Suite', ctaH: 'Recevez la brochure ou réservez une villa',
    },
    eplus: { ey: 'Pour aller plus loin', links: [['investissement.html', 'Investir : prix, loyer du terrain et rentabilité', 'Prix de départ, loyer par parcelle, packs mobilier, FAQ'], ['residence.html#plan-masse', 'Le plan interactif des villas', 'Disponibilité en temps réel'], ['localisation.html', 'La localisation à Mae Nam', 'Plage, embarcadère, golf, aéroport'], ['../guides/guide-maenam.html', 'Guide : investir à Maenam', 'Le secteur, les prix, la vie locale'], [`../contact.html?programme=${SLUG}`, 'Recevoir la brochure', 'Brochure, plans et disponibilités']] },
    crumbVilla: 'Villas',
    footBaan: '../baan-lyla/index.html',
    calcHref: '../calculateur-rendement-locatif.html', leaseGuide: '../guides/guide-leasehold.html', maenamGuide: '../guides/guide-maenam.html',
    planHref: 'plan-des-lots.html', cssHref: '../css/site.css', jsPre: '../js/', planSrc: (q) => `plan-des-lots.html?v=${PLAN_V}${q}`,
    ldDesc: 'Kalaya Residence : 10 villas privées avec piscine à Mae Nam, Koh Samui. 2 chambres dès ฿7 700 000, 3 chambres dès ฿9 300 000.',
    alt: { hero: 'Kalaya Residence — villa contemporaine avec piscine privée à Mae Nam, vue d’artiste', story: 'Piscine et terrasse d’une villa Kalaya Residence, vue d’artiste' },
  },
  en: {
    lang: 'en', locale: 'en_US', base: `/en/${SLUG}/`, otherBase: `/${SLUG}/`,
    nav: [['Home', '../index.html'], ['Programmes', '../index.html#programmes'], ['Available villas', '/en/villas-a-vendre/index.html'], ['Completed projects', '../index.html#realisations'], ['Contact', '../contact.html']],
    sub: { index: NAME, residence: 'Residence', villas: 'Villas', loc: 'Location', inv: 'Invest' },
    cta: `../contact.html?programme=${SLUG}`, ctaLbl: 'Get the brochure', planLbl: 'Reserve on the plan',
    home: 'Home', badge: 'Off-plan',
    notice: '<b>Artist’s impressions, not contractual.</b> Plans for illustration, not to scale. Final areas, prices and terms are set out in the contractual documentation.',
    bedsTxt: (n) => `${n} bedrooms`, bathsTxt: (n) => `${n} bathrooms`,
    fromTxt: 'from', startLbl: 'Starting price',
    specs: { interior: 'Interior area', plot: 'Plot', pool: 'Private pool', carport: 'Carport', baths: 'Bathrooms', beds: 'Bedrooms', lots: 'Villas on the plan', avg: 'Average land lease' },
    perMonth: '/ month', lotsWord: (a) => (a.length > 1 ? `villas ${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : `villa ${a[0]}`),
    title: {
      index: 'Kalaya Residence — 10 pool villas in Mae Nam, Koh Samui | Koh Samui Estate',
      residence: 'The Kalaya residence — masterplan and villas, Mae Nam | Koh Samui Estate',
      villas: 'Kalaya Residence villas — 2 and 3 bedrooms from ฿7,700,000 | Koh Samui Estate',
      'villa-2-chambres': '2-bedroom villa Kalaya Residence — from ฿7,700,000, Mae Nam | Koh Samui Estate',
      'villa-3-chambres': '3-bedroom villa Kalaya Residence — from ฿9,300,000, Mae Nam | Koh Samui Estate',
      localisation: 'Kalaya Residence location — 400 m from the beach, Mae Nam | Koh Samui Estate',
      investissement: 'Buy at Kalaya Residence — prices, land lease and rental yield | Koh Samui Estate',
    },
    desc: {
      index: 'Kalaya Residence: 10 private pool villas in Mae Nam, Koh Samui, 400 m from the beach and Lomprayah pier. 2 bedrooms from ฿7,700,000, 3 bedrooms from ฿9,300,000.',
      residence: 'The Kalaya residence in Mae Nam: 10 private villas (3 with 2 bedrooms, 7 with 3 bedrooms), interactive masterplan with each villa’s availability and plot sizes.',
      villas: 'Kalaya Residence villas: 2 bedrooms (102 sqm, from ฿7,700,000) and 3 bedrooms (130 sqm, from ฿9,300,000), private pool, plots of 334 to 593 sqm. Comparison.',
      'villa-2-chambres': '2-bedroom villa at Kalaya Residence: 102 sqm interior, 8 × 3 m private pool, 334 to 389 sqm plot, from ฿7,700,000. Villas 7, 8 and 10 on the plan.',
      'villa-3-chambres': '3-bedroom villa at Kalaya Residence: 130 sqm interior, 10 × 3 m private pool, 435 to 593 sqm plot, from ฿9,300,000. 7 villas on the plan.',
      localisation: 'Kalaya Residence is in Mae Nam, Koh Samui: beach and Lomprayah pier 400 m away, 7-Eleven 350 m, Santiburi golf 5 minutes, airport 20 minutes.',
      investissement: 'Buying at Kalaya Residence: starting prices, land lease per plot (+5% every 3 years), furniture packs, rental yield simulation and reserving on the plan.',
    },
    idx: {
      heroEy: 'Off-plan programme · Mae Nam, Koh Samui', heroSub: '10 private pool villas, 400 m from the beach and Lomprayah pier — from ฿7,700,000.', heroBtn2: 'Get the brochure',
      progEy: 'The programme · Mae Nam', progH: 'A private collection of villas between sea, nature and beach.',
      progP: 'Kalaya Residence is an exclusive development of just 10 private villas in Mae Nam: 3 two-bedroom villas and 7 three-bedroom villas, each with its own private pool and outdoor lounge, set in tropical gardens. Contemporary architecture designed to preserve every owner’s privacy.',
      facts: [['10', 'Private villas'], ['2 & 3', 'Bedrooms'], ['400 m', 'From the beach and Lomprayah'], ['from ฿7.7 M', 'Starting price']],
      modEy: 'The villas', modH: 'Two models, 2 or 3 bedrooms', modP: 'Spaces opening onto the terrace, pool and garden, for indoor-outdoor living. Furniture and decoration are available as a package, for a villa ready to enjoy from handover.',
      stEy: 'Mae Nam · Lomprayah', stH: '400 m from the beach and the pier',
      stP1: 'Kalaya Residence is in Mae Nam, on the north coast of Koh Samui, close to the beach and to Lomprayah pier, the departure point for boats to Koh Phangan and Koh Tao.',
      stP2: 'The plots, from 334 to 593 sqm, invite you to make the most of the outdoor space, in a tropical setting that combines freedom, privacy and a relaxed lifestyle.',
      moreEy: 'Go further', moreH: 'Explore the programme in detail', discover: 'Discover →',
      cards: [['residence.html', 'The Residence', 'Interactive masterplan', 'The 10 villas on the plan, each plot’s size and their availability.', 'aerial.jpg'], ['villas.html', 'The Villas', '2 and 3 bedrooms', 'Compare the two models: areas, pool, starting price.', 'pool-1.jpg'], ['localisation.html', 'Location', 'Mae Nam, Koh Samui', 'Beach, pier, shops, golf and airport: distances and travel times.', 'villa-dusk.jpg'], ['investissement.html', 'Invest', 'Prices, land lease & yield', 'Starting prices, land lease per plot, furniture packs and simulation.', 'pool-lounge.jpg']],
      ctaEy: 'Interested in Kalaya Residence?', ctaH: 'Receive the brochure and the terms',
    },
    res: {
      heroEy: 'Residence', hero: 'The Residence', eyebrow: 'An exclusive residence', h: 'Ten private villas, each with its own living space',
      p1: 'Kalaya Residence brings together just 10 private villas, designed to preserve privacy and give every owner a personal living space. Each villa has been thoughtfully designed to create harmony between indoor comfort and outdoor living, around a private swimming pool and outdoor areas dedicated to relaxation.',
      p2: 'The villas are laid out on either side of an internal road, on plots of 334 to 593 sqm. Contemporary architecture and tropical gardens create a naturally serene atmosphere, a short walk from the beach.',
      specsEy: 'The residence in figures', specsH: '10 villas, 2 models',
      comp: 'Residence composition', compRows: [['Total villas', '10 private villas'], ['3-bedroom villas', '7 villas · nos. 1 to 6 and 9'], ['2-bedroom villas', '3 villas · nos. 7, 8 and 10'], ['Plots', '334 to 593 sqm']],
      comm: 'Included with every villa', commRows: [['Private pool', '8 × 3 m or 10 × 3 m'], ['Outdoor lounge', 'By the pool'], ['Garden', 'Private tropical garden'], ['Parking', 'Carport of 4 × 6 m or 6 × 6 m']],
      specsNote: 'Artist’s impressions. Areas as presented in the brochure; details in the contract.',
      mapEy: 'Interactive masterplan', mapH: 'Choose your villa on the plan', mapP: 'Click a villa to see its model, plot, land lease, price and live availability. Filter by status or model.',
      planTitle: 'Interactive villa plan — Kalaya residence', planNote: 'Artist’s masterplan, not to scale. Availability is updated by our team and is indicative; the exact position is confirmed when you reserve.', planOpen: 'Open the plan full screen →',
      fullEy: 'Detailed plan', fullH: 'The plots and their sizes', fullP: 'The 10 plots with their area in sqm, the internal road and the residence’s sales office.', fullCap: 'Kalaya Residence plot plan — click to enlarge', fullAlt: 'Kalaya residence plot plan: 10 plots of 334 to 593 sqm on either side of an internal road',
      lotsEy: 'Which model where?', lotsH: 'The villas on the plan, model by model',
      ctaEy: 'Next', ctaH: 'Receive the full residence file',
    },
    vil: {
      heroEy: 'Villas', hero: 'Two models', eyebrow: 'The villas', h: '2 or 3 bedrooms, always with a private pool',
      body: 'Ten villas in two models: 3 two-bedroom villas and 7 three-bedroom villas, all with a private pool and outdoor lounge.',
      note: 'Starting prices in Thai baht (THB). Areas as presented in the brochure; artist’s impressions, not contractual.', link: 'View the model · plan & details →',
      cmpEy: 'Comparison', cmpH: 'The two models at a glance', cmpNote: 'Land lease: set per plot (from ฿7,640 to ฿11,860 per month), +5% every 3 years. Per-plot detail on the Invest page. Data from the programme brochure.',
      galEy: 'Gallery', galH: 'The architecture, the terraces, the interiors', galP: 'Contemporary architecture, natural materials, spaces opening onto the pool and garden. Artist’s impressions: furniture and decoration shown may differ from reality.',
      groups: ['Exteriors & pools', 'Living areas & kitchen', 'Bedrooms & bathroom'], galAlt: ['Kalaya Residence — exterior and pool', 'Kalaya Residence — living area and kitchen', 'Kalaya Residence — bedroom and bathroom'],
      ctaEy: 'Next', ctaH: 'Reserve your villa or receive the brochure',
      faqT: 'Frequently asked questions',
      faq: [['What is the difference between the 2-bedroom and 3-bedroom villa?', 'The 2-bedroom villa has 102 sqm of interior space, an 8 × 3 m pool and a 334 to 389 sqm plot, from ฿7,700,000 (3 villas). The 3-bedroom villa has 130 sqm of interior space, a 10 × 3 m pool and a 435 to 593 sqm plot, from ฿9,300,000 (7 villas).'], ['Does every villa have a private pool?', 'Yes: every villa has its own private pool (8 × 3 m for the 2-bedroom model, 10 × 3 m for the 3-bedroom model), an outdoor lounge and a tropical garden.'], ['Are the villas delivered furnished?', 'A furniture and decoration package is offered as an option: Classic or Luxury, for a fully equipped villa ready to enjoy or rent out from handover. Prices are on the Invest page.']],
    },
    vd: {
      back: '← The two models', eyebrow: 'The villa', price: 'Starting price', factsInt: 'Interior area', factsPool: 'Private pool', factsBb: 'Bedrooms · bathrooms',
      surfEy: 'Areas & features', surfH: 'What the model includes', colA: 'Areas', colB: 'Outdoor & features',
      surfNote: 'Data from the programme brochure. Final areas and terms are set out in the contract.',
      galEy: 'The spaces', galNote: 'Artist’s impressions, not contractual. Furniture and decoration shown for illustration.',
      planEy: 'The plan', planAltPrefix: 'Plan of the', planNote: 'Plan for illustration (artist’s impression), not to scale.', planCap: 'Click to enlarge',
      implEy: 'Location', implH: 'Where to find this model on the plan', implNote: 'Artist’s masterplan, not to scale. Click a villa to see its availability and price.',
      leaseEy: 'Land lease', leaseH: 'The land lease, plot by plot', leaseP: 'The lease is set for each plot. It increases by 5% every 3 years.', leaseHead: ['Villa', 'Plot', 'Per month', 'Per year', 'Total for 3 years'],
      packTitle: 'Furniture & decoration package', packClassic: 'Classic', packLuxury: 'Luxury',
      prev: '← Compare the models', ctaEy: 'Interested in this villa?', ctaH: 'Reserve it on the plan or receive the brochure',
      m: {
        2: { sub: '2-bedroom villa with private pool · from ฿7.7 M', h: 'Two bedrooms, an 8 × 3 m pool', p: 'The 2-bedroom villa at Kalaya Residence offers 102 sqm of interior space opening onto the terrace, the 8 × 3 m private pool and the tropical garden. It is offered on plots of 334 to 389 sqm, with a 4 × 6 m carport.', implP: 'This model corresponds to villas 7, 8 and 10 on the plan, with plots of 334 to 389 sqm.' },
        3: { sub: '3-bedroom villa with private pool · from ฿9.3 M', h: 'Three bedrooms, a 10 × 3 m pool', p: 'The 3-bedroom villa at Kalaya Residence offers 130 sqm of interior space, a 10 × 3 m private pool and generous outdoor areas. It is offered on plots of 435 to 593 sqm, with a 6 × 6 m carport.', implP: 'This model corresponds to villas 1 to 6 and 9 on the plan, with plots of 435 to 593 sqm.' },
      },
    },
    loc: {
      heroEy: 'Location', hero: 'Mae Nam · Lomprayah', eyebrow: 'Access', h: '400 m from the beach and Lomprayah pier',
      body: 'Kalaya Residence is in Mae Nam, on the north coast of Koh Samui, moments from the beach and from Lomprayah pier, which gives access to ferries to Koh Tao and Koh Phangan.',
      distEy: 'From the residence',
      dist: [['Beach', '400 m'], ['Lomprayah pier', '400 m'], ['7-Eleven', '350 m'], ['Mini Big C', '600 m'], ['Mae Nam View Point', '700 m'], ['Santiburi golf', '5 min'], ['B-Ischool', '10 min'], ['Fisherman’s Village (Bophut)', '15 min'], ['Wattanapat Hospital', '20 min'], ['Samui International Airport', '20 min'], ['Central Samui', '25 min']],
      distNote: 'Indicative distances and travel times, from the programme brochure.', mapNote: 'Map centred on Lomprayah pier, 400 m from the residence.', mapLink: 'Open in Google Maps →', mapTitle: 'Lomprayah pier — Mae Nam, Koh Samui',
      islEy: 'Why Mae Nam', islH: 'The calm of Koh Samui, the sea a short walk away',
      isl: [['01', 'Beach and pier', 'The beach and Lomprayah pier are 400 m away, with departures for Koh Tao and Koh Phangan.'], ['02', 'Shops within walking distance', 'A 7-Eleven 350 m away, a Mini Big C at 600 m and the Mae Nam View Point at 700 m: daily life without a car.'], ['03', 'Well connected', 'Santiburi golf is 5 minutes away, Fisherman’s Village 15 minutes and Samui International Airport 20 minutes.']],
      guide: 'Read the guide: investing in Maenam →', ctaEy: 'Next', ctaH: 'Receive the brochure or arrange a visit',
    },
    inv: {
      heroEy: 'Invest', hero: 'Prices, land lease & yield',
      prEy: 'Sale prices', prH: 'Two models, two starting prices', prP: 'Starting prices in Thai baht (THB), from the programme brochure.',
      prNote: 'The exact price of each villa is confirmed with our team when you choose your villa.',
      leEy: 'Land lease', leH: 'The land lease, plot by plot',
      leP: 'The land lease is set for each plot, in baht per month. It increases by 5% every 3 years. The table also shows the annual amount and the total for 3 years.',
      leHead: ['Villa', 'Plot', 'Per month', 'Per year', 'Total for 3 years'], leAvg: 'Average lease: ฿8,313 per month for a 2-bedroom villa, ฿10,457 per month for a 3-bedroom villa.',
      leNote: 'The brochure does not state the lease term, the payment schedule or the residence’s running costs: these points are set out in the contractual documents, which we send on request.', leGuide: '→ Understand how leasehold works in Thailand',
      pkEy: 'Furniture & decoration', pkH: 'A villa ready to enjoy from handover', pkP: 'As an option, an all-inclusive package covers furniture, decoration, lighting, soft furnishings, bed linen and bathroom towels: a fully equipped villa, ready to enjoy or rent out. Two collections: Classic (elegant, natural, functional) and Luxury (refined, exclusive, premium).',
      pkHead: ['Package', 'Classic', 'Luxury'], pkRows: [['2-bedroom villa', '฿608,700', '฿1,032,600'], ['3-bedroom villa', '฿686,200', '฿1,187,900']],
      pkNote: 'Package prices in Thai baht (THB), from the brochure.',
      yEy: 'Yield', yH: 'Rental yield simulation', yP: 'Annual projections from the brochure for the two models, for short-term and long-term rental.',
      yHead: ['', '2-bedroom villa', '3-bedroom villa'],
      yRows: [
        ['Sales price', 'f:price', 'THB'], ['Average land lease (per month)', 'f:leaseMonth', 'THB'], ['Average land lease (per year)', 'f:leaseYear', 'THB'],
      ],
      yShort: 'Short-term rental (annual)', yLong: 'Long-term rental (annual)',
      yShortRows: [['Gross annual revenue', 'gross'], ['Estimated annual charges', 'charges'], ['Estimated net annual revenue', 'net']], yLongRows: [['Estimated monthly rent', 'rent'], ['Gross annual revenue', 'gross'], ['Estimated annual charges', 'charges'], ['Estimated net annual revenue', 'net']],
      yPct: 'Estimated net yield', yAssumpTitle: 'Key assumptions',
      yAssump: ['Short-term rental: average occupancy of 68.6% based on the monthly seasonality used. Management fees: 20%.', 'Long-term rental: 12 months. Management fees: 10%.', 'Charges include pool and garden maintenance, pest treatment, waste collection, insurance, internet and the model’s average land lease.'],
      yDisc: 'Indicative projections before tax, not contractual. Returns are not guaranteed: actual results depend on occupancy, the rates charged and the charges actually incurred.', yCalc: 'Run your own simulation with our calculator →',
      rsEy: 'Reserve', rsH: 'How to reserve a villa',
      rs: [['01', 'Choose your villa', 'On the interactive plan, filter by model and status, then select an available villa.'], ['02', 'Contact us', 'We confirm availability, the price of the villa and the reservation terms.'], ['03', 'Reservation', 'The villa moves to “Reserved” on the plan, visible to every visitor.']],
      rsBtn: 'Open the interactive plan',
      faqEy: 'Frequently asked questions', faqH: 'Good to know before buying',
      faq: [
        ['How much does a villa at Kalaya Residence cost?', 'The starting price is ฿7,700,000 for a 2-bedroom villa (102 sqm) and ฿9,300,000 for a 3-bedroom villa (130 sqm).'],
        ['How many villas does the residence have?', 'Kalaya Residence has 10 private villas in Mae Nam, Koh Samui: 3 two-bedroom villas and 7 three-bedroom villas.'],
        ['How does the land lease work?', 'The land lease is set for each plot, from ฿7,640 to ฿11,860 per month depending on the plot, and increases by 5% every 3 years. The per-plot detail is on this page.'],
        ['Where is Kalaya Residence?', 'In Mae Nam, on the north coast of Koh Samui, 400 m from the beach and Lomprayah pier, 5 minutes from Santiburi golf and 20 minutes from the international airport.'],
        ['Can the villa be furnished?', 'Yes: a furniture and decoration package is offered as an option, in the Classic or Luxury collection, from ฿608,700 to ฿1,187,900 depending on the model.'],
        ['Are the visuals contractual?', 'No. They are artist’s impressions and plans for illustration, not to scale; final areas and terms are set out in the contractual documentation.'],
        ['How do I reserve a villa?', 'Choose an available villa on the interactive plan, then contact us: we confirm its availability and the reservation terms. The villa then moves to “Reserved” on the plan.'],
      ],
      faqNote: 'Information from the programme brochure; final terms are set out in the contractual documents.',
      ctaEy: 'Next', ctaH: 'Receive the brochure or reserve a villa',
    },
    eplus: { ey: 'Go further', links: [['investissement.html', 'Invest: prices, land lease and yield', 'Starting prices, lease per plot, furniture packages, FAQ'], ['residence.html#plan-masse', 'The interactive villa plan', 'Live availability'], ['localisation.html', 'The location in Mae Nam', 'Beach, pier, golf, airport'], ['/en/guides/guide-maenam.html', 'Guide: investing in Maenam', 'The area, prices, local life'], [`../contact.html?programme=${SLUG}`, 'Get the brochure', 'Brochure, plans and availability']] },
    crumbVilla: 'Villas',
    footBaan: '/en/baan-lyla/index.html',
    calcHref: '/en/rental-yield-calculator.html', leaseGuide: '/en/guides/guide-leasehold.html', maenamGuide: '/en/guides/guide-maenam.html',
    planHref: `/${SLUG}/plan-des-lots.html?lang=en`, cssHref: '/css/site.css', jsPre: '/js/', planSrc: (q) => `/${SLUG}/plan-des-lots.html?lang=en&v=${PLAN_V}${q}`,
    ldDesc: 'Kalaya Residence: 10 private pool villas in Mae Nam, Koh Samui. 2 bedrooms from ฿7,700,000, 3 bedrooms from ฿9,300,000.',
    alt: { hero: 'Kalaya Residence — contemporary villa with private pool in Mae Nam, artist’s impression', story: 'Pool and terrace of a Kalaya Residence villa, artist’s impression' },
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
.hj-cmp{border-collapse:collapse;width:100%;min-width:520px;font-size:14.5px}
.hj-cmp th,.hj-cmp td{padding:13px 16px;text-align:left;border-bottom:1px solid var(--line)}
.hj-cmp thead th{font-family:'Cormorant Garamond';font-size:20px;font-weight:500;color:var(--celadon);background:rgba(51,84,76,.06)}
.hj-cmp tbody th{font-weight:400;color:var(--ink-soft);white-space:nowrap}
.hj-cmp tbody tr:last-child th,.hj-cmp tbody tr:last-child td{border-bottom:0}
.hj-cmp td b{font-weight:500}
.hj-cmp .r{text-align:right}
.hj-cmp tr.sub th,.hj-cmp tr.sub td{background:rgba(51,84,76,.06);font-weight:500;color:var(--celadon);letter-spacing:.08em;text-transform:uppercase;font-size:12px}
.hj-cmp tr.pct th,.hj-cmp tr.pct td{background:rgba(51,84,76,.1);font-weight:500;color:var(--ink)}
.hj-cmp tr.pct td{font-family:'Cormorant Garamond';font-size:24px}
.hj-assump{max-width:820px;margin:24px auto 0;padding:0 0 0 20px;font-size:13.5px;color:var(--ink-soft);line-height:1.7}
.hj-assump li{margin-bottom:4px}
.hj-assump-t{max-width:820px;margin:28px auto 0;font-family:'Jost';font-size:12px;font-weight:500;letter-spacing:.2em;text-transform:uppercase;color:var(--celadon)}
.types.hj-2{grid-template-columns:repeat(2,1fr)}
.types.hj-4{grid-template-columns:repeat(2,1fr)}
.hj-lots{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:clamp(14px,2vw,24px);max-width:1100px;margin:0 auto}
.hj-lots a{display:block;text-decoration:none;color:inherit;border:1px solid var(--line);border-radius:var(--radius);padding:20px 22px;background:var(--paper);transition:border-color .25s}
.hj-lots a:hover{border-color:var(--celadon)}
.hj-lots h3{font-family:'Cormorant Garamond';font-size:24px;font-weight:500;margin-bottom:4px}
.hj-lots p{font-size:14px;color:var(--ink-soft)}
.hj-lots small{display:block;margin-top:10px;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--celadon)}
@media(max-width:760px){.types.hj-2,.types.hj-4{grid-template-columns:1fr}}
@media(max-width:960px){.hj-grid a{flex-basis:calc(50% - 10px);min-width:0}.hj-grid a:last-child:nth-child(3n+1){flex-grow:1}.hj-grid a:last-child:nth-child(2n+1){flex-grow:0}.hj-grid img{height:clamp(150px,34vw,260px)}}
@media(max-width:560px){.hj-grid a{flex-basis:100%}.hj-grid img{height:auto;aspect-ratio:3/2}}
`;

/* ------------------------------------------------------------------ CONSTRUCTION */
function build(t) {
  const fr = t.lang === 'fr';
  const L = t.lang;
  const out = {};
  const page0 = (f) => (f === 'index' ? '' : f + '.html');
  const frUrl = (f) => SITE + `/${SLUG}/` + page0(f);
  const enUrl = (f) => SITE + `/en/${SLUG}/` + (f === 'index' ? 'index.html' : f + '.html');
  const canonOf = (f) => (fr ? frUrl(f) : enUrl(f));
  const other = (f) => t.otherBase + (f === 'index' ? 'index.html' : f + '.html');
  const th = (n, html = true) => thb(n, fr, html);
  const mname = (k) => MODELS[k].name[L];

  const footer = () => {
    let f = fs.readFileSync(ROOT + (fr ? '/baan-lyla/villas.html' : '/en/baan-lyla/villas.html'), 'utf8');
    f = f.slice(f.indexOf('<footer>'), f.indexOf('</footer>') + 9);
    const kOld = fr ? '<a href="../kalaya-residence/index.html">Kalaya Residence</a>' : '<a href="/en/kalaya-residence/index.html">Kalaya Residence</a>';
    if (!f.includes(kOld) || !f.includes('<a href="index.html">Baan Lyla</a>')) throw new Error('footer links not found (Kalaya / Baan Lyla)');
    return f.replace(kOld, '<a href="index.html">Kalaya Residence</a>').replace('<a href="index.html">Baan Lyla</a>', `<a href="${t.footBaan}">Baan Lyla</a>`);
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
    const specs = [[t.specs.interior, m.interior + ' m²'], [t.specs.plot, m.plot + ' m²'], [t.specs.pool, m.pool + ' m'], [t.specs.carport, m.carport + ' m']];
    return `      <a class="tcard" href="${m.file}.html" style="text-decoration:none;color:inherit">
        <img${wh(m.hero)} loading="lazy" src="${IMG}${m.hero}" alt="${mname(k)} — ${NAME}">
        <div class="tcard-body">
          <h3>${mname(k)}</h3>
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
    const items = [[t.home, SITE + (fr ? '/' : '/en/')], [NAME, fr ? frUrl('index') : enUrl('index')]];
    if (file.startsWith('villa-')) { items.push([t.crumbVilla, canonOf('villas')]); items.push([mname(file.includes('2') ? '2' : '3'), canonOf(file)]); }
    else if (file !== 'index') items.push([({ residence: t.sub.residence, villas: t.sub.villas, localisation: t.sub.loc, investissement: t.sub.inv })[file], canonOf(file)]);
    return ld('od-schema-breadcrumb', { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it[0], item: it[1] })) });
  };
  const faqLd = (faq) => ld('od-schema-faq', { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map((q) => ({ '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: q[1] } })) });
  const listingLd = () => ld('od-schema-listing', { '@context': 'https://schema.org', '@type': 'RealEstateListing', name: NAME, description: t.ldDesc, url: canonOf('index'), image: SITE + IMG + 'villa-ext-1.jpg', offers: { '@type': 'AggregateOffer', lowPrice: MODELS['2'].from, highPrice: MODELS['3'].from, priceCurrency: 'THB', availability: 'https://schema.org/PreOrder' } });

  function page(file, body, gallery, { ldExtra = '', ogImg = 'villa-ext-1.jpg' } = {}) {
    const lang = fr ? `<a class="on" aria-current="page">FR</a><a href="${other(file)}">EN</a>` : `<a href="${other(file)}">FR</a><a class="on" aria-current="page">EN</a>`;
    const st = (x) => (x.length > 62 ? x.replace(/ [|—] Koh Samui Estate$/, '') : x);
    const title = st(t.title[file]), desc = t.desc[file];
    const canon = canonOf(file);
    const frH = file === 'index' ? SITE + `/${SLUG}/` : frUrl(file);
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

  const leaseTable = (ids) => `<div class="hj-cmp-w" data-reveal style="max-width:820px;margin:0 auto"><table class="hj-cmp" style="min-width:560px">
        <thead><tr>${t.inv.leHead.map((h, i) => `<th scope="col"${i > 1 ? ' class="r"' : ''}>${h}</th>`).join('')}</tr></thead>
        <tbody>
${ids.map((id) => { const mo = LEASE[id]; return `          <tr><th scope="row">${fr ? 'Villa' : 'Villa'} ${id}</th><td>${bn(PLOTS[id] + ' m²')}</td><td class="r">${th(mo)}</td><td class="r">${th(mo * 12)}</td><td class="r"><b>${th(mo * 36)}</b></td></tr>`; }).join('\n')}
        </tbody>
      </table></div>`;

  /* ---- INDEX ---- */
  {
    const g = makeGallery(); const x = t.idx;
    const body = `<div class="phero" style="height:100svh">
  <img fetchpriority="high" src="${IMG}villa-ext-1.jpg"${wh('villa-ext-1.jpg')} alt="${t.alt.hero}">
  <div class="wrap phero-in">
    <span class="hj-tag">${t.badge}</span><br>
    <span class="eyebrow">${x.heroEy}</span>
    <h1>${NAME}</h1>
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
    <div class="types hj-2" data-reveal>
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
    <div class="split-img" data-reveal><img${wh('pool-lounge.jpg')} loading="lazy" src="${IMG}pool-lounge.jpg" alt="${t.alt.story}"></div>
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
    out.index = page('index', body, g, { ldExtra: listingLd(), ogImg: 'villa-ext-1.jpg' });
  }

  /* ---- RESIDENCE ---- */
  {
    const g = makeGallery(); const x = t.res;
    const fullI = g.add(IMG + 'masterplan-dimensions.jpg');
    const body = `${thero('villa-dusk.jpg', fr ? 'Villa Kalaya Residence avec piscine privée, vue d’artiste' : 'Kalaya Residence villa with private pool, artist’s impression', x.heroEy, x.hero)}

${subnav('residence')}

<section class="alt">
  <div class="wrap sec-head">
    <span class="eyebrow" data-reveal>${x.eyebrow}</span>
    <h2 data-reveal>${x.h}</h2>
  </div>
  <div class="wrap" style="display:grid;gap:clamp(48px,6vw,96px)">
    <div class="split" data-reveal>
      <p style="font-size:16.5px;line-height:1.8;color:var(--ink-soft)">${x.p1}</p>
      <div class="split-img"><img${wh('cuisine.jpg')} loading="lazy" src="${IMG}cuisine.jpg" alt="${fr ? 'Cuisine ouverte avec îlot en marbre, villa Kalaya Residence, vue d’artiste' : 'Open kitchen with marble island, Kalaya Residence villa, artist’s impression'}"></div>
    </div>
    <div class="split" data-reveal>
      <div class="split-img" style="order:-1"><img${wh('outdoor-kitchen.jpg')} loading="lazy" src="${IMG}outdoor-kitchen.jpg" alt="${fr ? 'Salon extérieur couvert, villa Kalaya Residence, vue d’artiste' : 'Covered outdoor lounge, Kalaya Residence villa, artist’s impression'}"></div>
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
    <figure class="hj-fig" data-reveal style="max-width:760px;margin:0 auto"><a href="#" onclick="openLb(${fullI});return false"><img loading="lazy"${wh('masterplan-dimensions.jpg')} src="${IMG}masterplan-dimensions.jpg" alt="${x.fullAlt}"></a><figcaption>${x.fullCap}</figcaption></figure>
  </div>
</section>

<section class="alt">
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${x.lotsEy}</span><h2 data-reveal>${x.lotsH}</h2></div>
    <div class="hj-lots" data-reveal>
${ORDER.map((k) => { const m = MODELS[k]; return `      <a href="${m.file}.html"><h3>${mname(k)}</h3><p>${t.bedsTxt(m.beds)} · ${m.interior} m² · ${fr ? 'terrain' : 'plot'} ${m.plot} m²</p><p>${t.lotsWord(m.lots).replace(/^./, (c) => c.toUpperCase())} · ${t.fromTxt} ${th(m.from)}</p><small>${t.vil.link.replace(' →', '')} →</small></a>`; }).join('\n')}
    </div>
  </div>
</section>

${ctaBlock(x.ctaEy, x.ctaH, false)}`;
    out.residence = page('residence', body, g, { ogImg: 'aerial.jpg' });
  }

  /* ---- VILLAS ---- */
  {
    const g = makeGallery(); const x = t.vil;
    const cmpRows = [
      [t.specs.beds, (m) => m.beds], [t.specs.baths, (m) => m.baths], [t.specs.interior, (m) => m.interior + ' m²'],
      [t.specs.plot, (m) => m.plot + ' m²'], [t.specs.pool, (m) => m.pool + ' m'], [t.specs.carport, (m) => m.carport + ' m'],
      [t.specs.avg + ' ' + t.perMonth, (m) => th(m.avgLease)], [t.specs.lots, (m) => m.lots.join(', ')],
    ];
    const groups = [
      ['villa-ext-1.jpg', 'villa-dusk.jpg', 'pool-1.jpg', 'pool-2.jpg', 'pool-lounge.jpg', 'outdoor-kitchen.jpg'],
      ['salon-1.jpg', 'salon-2.jpg', 'salon-3.jpg', 'salon-4.jpg', 'cuisine.jpg'],
      ['chambre-1.jpg', 'chambre-2.jpg', 'salle-de-bain.jpg'],
    ];
    const gal = groups.map((gr, gi) => `<div class="hj-grp" data-reveal><h3>${x.groups[gi]}</h3><div class="hj-grid">${gr.map((f, k) => `<a href="#" onclick="openLb(${g.add(IMG + f)});return false"><img loading="lazy"${wh(f)} src="${IMG}${f}" alt="${x.galAlt[gi]} ${k + 1}"></a>`).join('')}</div></div>`).join('\n    ');
    const body = `${thero('pool-2.jpg', fr ? 'Piscine et terrasse, villa Kalaya Residence, vue d’artiste' : 'Pool and terrace, Kalaya Residence villa, artist’s impression', x.heroEy, x.hero)}

${subnav('villas')}

<section>
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${x.eyebrow}</span><h2 data-reveal>${x.h}</h2><p data-reveal>${x.body}</p><span class="rule-c"></span></div>
    <div class="types hj-2" data-reveal>
${ORDER.map(modelCard).join('\n')}
    </div>
    <p class="calc-note" style="text-align:center">${x.note}</p>
  </div>
</section>

<section class="alt">
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${x.cmpEy}</span><h2 data-reveal>${x.cmpH}</h2></div>
    <div class="hj-cmp-w" data-reveal style="max-width:820px;margin:0 auto">
      <table class="hj-cmp">
        <thead><tr><th></th>${ORDER.map((k) => `<th scope="col">${mname(k)}</th>`).join('')}</tr></thead>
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
    out.villas = page('villas', body, g, { ldExtra: faqLd(x.faq), ogImg: 'pool-2.jpg' });
  }

  /* ---- PAGES MODÈLE ---- */
  for (const k of ORDER) {
    const m = MODELS[k]; const file = m.file; const d = t.vd; const c = d.m[k];
    const g = makeGallery();
    const galFiles = { 2: ['pool-1.jpg', 'salon-1.jpg', 'chambre-1.jpg'], 3: ['villa-dusk.jpg', 'salon-3.jpg', 'chambre-2.jpg'] }[k];
    const galAlts = fr ? { 2: ['Piscine', 'Séjour', 'Chambre'], 3: ['Extérieur au crépuscule', 'Séjour', 'Chambre'] }[k] : { 2: ['Pool', 'Living room', 'Bedroom'], 3: ['Exterior at dusk', 'Living room', 'Bedroom'] }[k];
    const galItems = galFiles.map((f, i) => `<a href="#" onclick="openLb(${g.add(IMG + f)});return false"><img loading="lazy"${wh(f)} src="${IMG}${f}" alt="${mname(k)} — ${galAlts[i]}"></a>`).join('');
    const planI = g.add(IMG + m.layout);
    const nextK = k === '2' ? '3' : '2';
    const pk = PACKS[k];
    const body = `<div class="phero" style="height:82svh">
  <img fetchpriority="high"${wh(m.hero)} src="${IMG}${m.hero}" alt="${mname(k)} ${NAME} — ${fr ? 'vue d’artiste' : 'artist’s impression'}">
  <div class="wrap phero-in">
    <span class="eyebrow">${NAME} · Mae Nam</span>
    <h1>${mname(k)}</h1>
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
  </div>
</section>

<section>
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${d.surfEy}</span><h2 data-reveal>${d.surfH}</h2></div>
    <div class="amen" data-reveal>
      <div><h4>${d.colA}</h4>${rows([[t.specs.interior, m.interior + ' m²'], [t.specs.plot, m.plot + ' m²'], [t.specs.beds, String(m.beds)], [t.specs.baths, String(m.baths)]])}</div>
      <div><h4>${d.colB}</h4>${rows([[t.specs.pool, m.pool + ' m'], [t.specs.carport, m.carport + ' m'], [t.specs.avg, th(m.avgLease, false) + ' ' + t.perMonth], [d.packTitle + ' · ' + d.packClassic, th(pk.classic, false)], [d.packTitle + ' · ' + d.packLuxury, th(pk.luxury, false)]])}</div>
    </div>
    <p class="calc-note" style="text-align:left;max-width:820px;margin-top:22px">${d.surfNote}</p>
  </div>
</section>

<section class="alt">
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${d.galEy}</span><h2 data-reveal>${fr ? 'À l’intérieur et autour de la ' : 'Inside and around the '}${mname(k).toLowerCase()}</h2><p data-reveal style="font-size:12px;color:var(--ink-soft)">${d.galNote}</p></div>
    <div class="hj-grid" data-reveal>${galItems}</div>
  </div>
</section>

<section>
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${d.planEy}</span><h2 data-reveal>${fr ? 'Plan de la ' : 'Plan of the '}${mname(k).toLowerCase()}</h2></div>
    <figure class="hj-fig" data-reveal style="max-width:${k === '2' ? 1000 : 620}px;margin:0 auto"><a href="#" onclick="openLb(${planI});return false"><img loading="lazy"${wh(m.layout)} src="${IMG}${m.layout}" alt="${d.planAltPrefix} ${mname(k).toLowerCase()} ${NAME}"></a><figcaption>${d.planCap}</figcaption></figure>
    <p class="calc-note" style="text-align:center;margin-top:24px">${d.planNote}</p>
  </div>
</section>

<section class="alt">
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${d.leaseEy}</span><h2 data-reveal>${d.leaseH}</h2><p data-reveal>${d.leaseP}</p></div>
    ${leaseTable(m.lots)}
    <p class="hj-note" data-reveal>${t.inv.leNote}</p>
  </div>
</section>

<section>
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${d.implEy}</span><h2 data-reveal>${d.implH}</h2><p data-reveal>${c.implP}</p></div>
    ${planIframe(k, t.res.planTitle)}
    <p class="calc-note" style="text-align:center;margin-top:24px">${d.implNote}</p>
  </div>
</section>

<section class="alt" style="padding-top:clamp(30px,4vw,46px);padding-bottom:clamp(30px,4vw,46px)">
  <div class="wrap" style="display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap">
    <a href="villas.html" class="link-under">${d.prev}</a>
    <a href="${MODELS[nextK].file}.html" class="link-under">${mname(nextK)} →</a>
  </div>
</section>

${ctaBlock(d.ctaEy, d.ctaH, false)}`;
    out[file] = page(file, body, g, { ogImg: m.hero });
  }

  /* ---- LOCALISATION ---- */
  {
    const g = makeGallery(); const x = t.loc;
    const q = 'Lomprayah+Pier+Koh+Samui';
    const mapSrc = `https://www.google.com/maps?q=${q}&hl=${t.lang}&z=15&output=embed`;
    const body = `${thero('villa-ext-1.jpg', fr ? 'Villa Kalaya Residence, piscine et jardin tropical, vue d’artiste' : 'Kalaya Residence villa, pool and tropical garden, artist’s impression', x.heroEy, x.hero)}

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
        <p style="margin-top:12px;font-size:12px;color:var(--ink-soft)">${x.mapNote} <a href="https://www.google.com/maps?q=${q}" target="_blank" rel="noopener" style="color:var(--celadon)">${x.mapLink}</a></p>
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
    out.localisation = page('localisation', body, g, { ogImg: 'villa-ext-1.jpg' });
  }

  /* ---- INVESTIR ---- */
  {
    const g = makeGallery(); const x = t.inv;
    const yv = (k, key) => th(YIELD[k][key]);
    const yRow = (r) => `<tr><th scope="row">${r[0]}</th>${ORDER.map((k) => `<td class="r">${yv(k, r[1].slice(2))}</td>`).join('')}</tr>`;
    const subRow = (label) => `<tr class="sub"><th colspan="3">${label}</th></tr>`;
    const dataRow = (r, grpKey) => `<tr><th scope="row">${r[0]}</th>${ORDER.map((k) => `<td class="r">${th(YIELD[k][grpKey][r[1]])}</td>`).join('')}</tr>`;
    const pctRow = (grpKey) => `<tr class="pct"><th scope="row">${x.yPct}</th>${ORDER.map((k) => `<td class="r">${fr ? YIELD[k][grpKey].pct : YIELD[k][grpKey].pctEn} %</td>`).join('')}</tr>`;
    const body = `${thero('pool-lounge.jpg', fr ? 'Piscine et salon extérieur, villa Kalaya Residence, vue d’artiste' : 'Pool and outdoor lounge, Kalaya Residence villa, artist’s impression', x.heroEy, x.hero)}

${subnav('inv')}

<section>
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${x.prEy}</span><h2 data-reveal>${x.prH}</h2><p data-reveal>${x.prP}</p><span class="rule-c"></span></div>
    <div class="dist" data-reveal style="max-width:720px;margin:0 auto">
      ${ORDER.map((k) => `<div><span>${mname(k)}</span><b>${t.fromTxt} ${th(MODELS[k].from)}</b></div>`).join('\n      ')}
    </div>
    <p class="calc-note" style="margin-top:24px;text-align:center">${x.prNote}</p>
  </div>
</section>

<section class="alt">
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${x.leEy}</span><h2 data-reveal>${x.leH}</h2><span class="rule-c"></span></div>
    <div class="wrap" style="max-width:720px;margin:0 auto 36px;text-align:center"><p style="color:var(--ink-soft)">${x.leP}</p></div>
    ${leaseTable(Object.keys(LEASE).map(Number))}
    <p class="hj-note" data-reveal>${x.leAvg}</p>
    <p class="calc-note" style="margin-top:18px;text-align:center;max-width:820px;margin-left:auto;margin-right:auto">${x.leNote}</p>
    <p class="calc-note" style="margin-top:12px;text-align:center"><a href="${t.leaseGuide}" style="color:var(--celadon)">${x.leGuide}</a></p>
  </div>
</section>

<section>
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${x.pkEy}</span><h2 data-reveal>${x.pkH}</h2><p data-reveal>${x.pkP}</p></div>
    <div class="hj-cmp-w" data-reveal style="max-width:640px;margin:0 auto"><table class="hj-cmp" style="min-width:420px">
      <thead><tr>${x.pkHead.map((h, i) => `<th scope="col"${i ? ' class="r"' : ''}>${h}</th>`).join('')}</tr></thead>
      <tbody>
${x.pkRows.map((r) => `        <tr><th scope="row">${r[0]}</th><td class="r">${bn(r[1].replace(/(\d)\s(?=\d{3})/g, '$1' + (fr ? '\u00a0' : ',')))}</td><td class="r">${bn(r[2].replace(/(\d)\s(?=\d{3})/g, '$1' + (fr ? '\u00a0' : ',')))}</td></tr>`).join('\n')}
      </tbody>
    </table></div>
    <p class="hj-note" data-reveal>${x.pkNote}</p>
  </div>
</section>

<section class="alt">
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${x.rsEy}</span><h2 data-reveal>${x.rsH}</h2></div>
    <div class="projects">
      ${x.rs.map((i) => `<div data-reveal style="text-align:center;padding:0 10px"><div class="serif" style="font-size:44px;color:var(--celadon)">${i[0]}</div><h3 style="font-size:23px;margin:12px 0 8px">${i[1]}</h3><p style="color:var(--ink-soft);font-size:15px">${i[2]}</p></div>`).join('\n      ')}
    </div>
    <div style="margin-top:30px;text-align:center"><a href="residence.html#plan-masse" class="btn">${x.rsBtn}</a></div>
  </div>
</section>

<section>
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${x.yEy}</span><h2 data-reveal>${x.yH}</h2><p data-reveal>${x.yP}</p></div>
    <div class="hj-cmp-w" data-reveal style="max-width:820px;margin:0 auto">
      <table class="hj-cmp" style="min-width:520px">
        <thead><tr>${x.yHead.map((h, i) => `<th scope="col"${i ? ' class="r"' : ''}>${h}</th>`).join('')}</tr></thead>
        <tbody>
${x.yRows.map((r) => '          ' + `<tr><th scope="row">${r[0]}</th>${ORDER.map((k) => `<td class="r">${th(YIELD[k][r[1].slice(2)])}</td>`).join('')}</tr>`).join('\n')}
          ${subRow(x.yShort)}
${x.yShortRows.map((r) => '          ' + dataRow(r, 'st')).join('\n')}
          ${pctRow('st')}
          ${subRow(x.yLong)}
${x.yLongRows.map((r) => '          ' + dataRow(r, 'lt')).join('\n')}
          ${pctRow('lt')}
        </tbody>
      </table>
    </div>
    <h3 class="hj-assump-t" data-reveal>${x.yAssumpTitle}</h3>
    <ul class="hj-assump" data-reveal>${x.yAssump.map((a) => `<li>${a}</li>`).join('')}</ul>
    <p class="hj-note" data-reveal>${x.yDisc}</p>
    <p class="calc-note" style="margin-top:14px;text-align:center"><a href="${t.calcHref}" style="color:var(--celadon)">${x.yCalc}</a></p>
  </div>
</section>

<section class="alt">
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>${x.faqEy}</span><h2 data-reveal>${x.faqH}</h2></div>
    <div class="faq2" data-reveal>
      ${x.faq.map((f) => `<details><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('\n      ')}
    </div>
    <p class="calc-note" style="text-align:left;max-width:820px;margin-top:24px">${x.faqNote}</p>
  </div>
</section>

${ctaBlock(x.ctaEy, x.ctaH, false)}`;
    out.investissement = page('investissement', body, g, { ldExtra: faqLd(x.faq), ogImg: 'pool-lounge.jpg' });
  }
  return out;
}

/* ------------------------------------------------------------------ PLAN INTERACTIF */
function buildPlan() {
  let h = fs.readFileSync(ROOT + '/baan-lyla/plan-des-lots.html', 'utf8');
  const rep = (a, b) => { if (!h.includes(a)) throw new Error('plan: motif introuvable → ' + a.slice(0, 80)); h = h.replace(a, () => b); };
  const repAll = (a, b) => { if (!h.includes(a)) throw new Error('plan: motif introuvable → ' + a.slice(0, 80)); h = h.split(a).join(b); };
  rep('<title>Plan des villas Baan Lyla</title>', '<title>Plan des villas Kalaya Residence</title>');
  rep('aspect-ratio:928/1070;', 'aspect-ratio:896/1142;');
  rep('url("/images/baan-lyla/plan-masse.jpg")', `url("${IMG}masterplan-lots.jpg")`);
  rep('/* --- Baan Lyla : parcelles inclinées en SVG --- */', '/* --- Kalaya Residence : parcelles en SVG --- */');
  rep('<h1>Baan Lyla</h1>', '<h1>Kalaya Residence</h1>');
  rep('aria-label="Plan de masse Baan Lyla"', 'aria-label="Plan de masse Kalaya Residence"');
  rep('placeholder="Prix (ex. 8 900 000)"', 'placeholder="Prix (ex. 7 700 000)"');
  // données
  const a = h.indexOf('/* ---------- Données — Baan Lyla'), b = h.indexOf('const SANITY_READ_URL');
  if (a < 0 || b < 0) throw new Error('plan: bloc données introuvable');
  const typesJs = JSON.stringify(Object.fromEntries(ORDER.map((k) => { const m = MODELS[k]; return [k, { bedrooms: m.beds, baths: m.baths, interior: m.interior, poolSize: m.pool, carport: m.carport, price: 'from ' + grp(m.from, true, false).replace(/\u00a0/g, ' '), priceEn: 'from ' + grp(m.from, false, false), file: m.file + '.html', plan: IMG + m.layout, nameFr: m.name.fr, nameEn: m.name.en }]; })));
  const lotsJs = JSON.stringify(LOTS.map((l) => ({ id: l.id, type: l.type, terrain: l.terrain, lease: LEASE[l.id], status: 'available', poly: l.poly })));
  const data = `/* ---------- Données — Kalaya Residence, Mae Nam (brochure 21/12/2026) ----------
   Numérotation = celle du plan masse (1 à 10). Villas 3 chambres : 1 à 6 et 9 ; villas 2 chambres : 7, 8 et 10.
   poly = sommets de la parcelle en pixels du plan masse (896 × 1142). Le prix par défaut est le prix de départ du modèle ;
   le statut et le prix réels viennent de Sanity (lotPlan « kalaya-residence ») et sont modifiables en Mode gestion.
   lease = loyer mensuel du terrain de la parcelle (THB), +5 % tous les 3 ans. */
const TYPES = ${typesJs};
const DEFAULTS = ${lotsJs}.map(d=>({...d, ...TYPES[d.type], terrain:d.terrain, price:TYPES[d.type].price, priceEn:TYPES[d.type].priceEn}));
let lots = DEFAULTS.map(d=>({...d}));
const PROGRAMME_SLUG = "${SLUG}";
`;
  h = h.slice(0, a) + data + h.slice(b);
  // textes i18n
  rep('tagline:"9 villas avec piscine — plan de disponibilité"', 'tagline:"10 villas avec piscine privée — plan de disponibilité"');
  rep('tagline:"9 pool villas — availability plan"', 'tagline:"10 villas with private pool — availability plan"');
  rep('f_lease:"Bail 30 ans",f_pool:"Piscine privée 7 × 3,5 m",f_price:"Dès 7 900 000 THB"', 'f_lease:"À 400 m de la plage",f_pool:"Piscine privée pour chaque villa",f_price:"Dès 7 700 000 THB"');
  rep('f_lease:"30-year lease",f_pool:"Private pool 7 × 3.5 m",f_price:"From 7,900,000 THB"', 'f_lease:"400 m from the beach",f_pool:"Private pool for every villa",f_price:"From 7,700,000 THB"');
  rep('lease_val:"Bail 30 ans · non meublée"','lease_val:"Précisé au contrat"');
  rep('lease_val:"30-year lease · unfurnished"','lease_val:"Set out in the contract"');
  rep('h_bati:"Surface totale"','h_bati:"Surface intérieure"');
  rep('h_bati:"Total area"','h_bati:"Interior area"');
  rep('<th class="right" data-i="h_bati">Surface totale</th>','<th class="right" data-i="h_bati">Surface intérieure</th>');
  rep("'<td class=\"right\">≈ '+l.total+' m²</td>'+","'<td class=\"right\">'+l.interior+' m²</td>'+");
  rep('cta:"Voir la fiche de cette villa"', 'cta:"Voir la fiche de ce modèle"');
  rep('cta:"View this villa\'s page"', 'cta:"View this model\'s page"');
  // géométrie SVG
  rep('"0 0 928 1070"', '"0 0 896 1142"');
  rep('(c[0]/928*100)', '(c[0]/896*100)');
  rep('(c[1]/1070*100)', '(c[1]/1142*100)');
  // détail
  const d0 = h.indexOf('function renderDetail(){'), d1 = h.indexOf('/* ---------- Filtres');
  if (d0 < 0 || d1 < 0) throw new Error('plan: renderDetail introuvable');
  const detail = `function renderDetail(){
  const d=document.getElementById("detail");
  const l=lots.find(x=>x.id===selected);
  if(!l){d.innerHTML='<div class="ph">'+t("pick")+'</div>';return;}
  const fr=lang==="fr";
  const href=(fr?"/${SLUG}/":"/en/${SLUG}/")+l.file;
  const sep=" × ";
  const grp=function(n){return String(n).replace(/\\B(?=(\\d{3})+(?!\\d))/g,fr?" ":",");};
  d.innerHTML=
    '<h3><span class="disp">'+t("villa")+' '+l.id+'</span><span class="badge '+l.status+'">'+t(STL[l.status])+'</span></h3>'+
    '<div class="subname">'+(fr?l.nameFr:l.nameEn)+' · '+l.baths+' '+t("bath")+'</div>'+
    '<div class="rows">'+
      '<div class="row"><span class="k">'+t("d_terrain")+'</span><span class="v">'+l.terrain+' m²</span></div>'+
      '<div class="row"><span class="k">'+(fr?"Surface intérieure":"Interior area")+'</span><span class="v">'+l.interior+' m²</span></div>'+
      '<div class="row"><span class="k">'+t("d_pool")+'</span><span class="v">'+l.poolSize.replace(" × ",sep)+' m</span></div>'+
      '<div class="row"><span class="k">'+t("d_parking")+'</span><span class="v">Carport '+l.carport+' m</span></div>'+
      '<div class="row"><span class="k">'+(fr?"Loyer du terrain":"Land lease")+'</span><span class="v">'+(fr?"฿"+grp(l.lease)+" / mois":"฿"+grp(l.lease)+" / month")+'</span></div>'+
      '<div class="row"><span class="k">'+t("d_price")+'</span><span class="v">'+priceFor(l)+'</span></div>'+
      '<div class="row"><span class="k">'+t("d_ref")+'</span><span class="v">KR-'+l.id+'</span></div>'+
    '</div>'+
    '<a class="thumb" href="'+href+'" target="_top"><img loading="lazy" src="'+l.plan+'" alt="'+t("plancap")+'"></a>'+
    '<div class="thumbcap">'+t("plancap")+'</div>'+
    '<a class="cta-link" href="'+href+'" target="_top">'+t("cta")+' →</a>';
}

`;
  h = h.slice(0, d0) + detail + h.slice(d1);
  repAll('aria-label", lang==="fr"?"Plan de masse Baan Lyla":"Baan Lyla masterplan"', 'aria-label", lang==="fr"?"Plan de masse Kalaya Residence":"Kalaya Residence masterplan"');
  if (/baan[ -]?lyla/i.test(h)) throw new Error('plan: reste du texte Baan Lyla → ' + (h.match(/.{40}baan[ -]?lyla.{40}/i) || [''])[0]);
  return h;
}

/* ------------------------------------------------------------------ ÉCRITURE */
for (const lang of ['fr', 'en']) {
  const dir = lang === 'fr' ? ROOT + '/' + SLUG : ROOT + '/en/' + SLUG;
  fs.mkdirSync(dir, { recursive: true });
  const pages = build(T[lang]);
  for (const f of FILES) fs.writeFileSync(`${dir}/${f}.html`, pages[f]);
}
fs.writeFileSync(ROOT + '/' + SLUG + '/plan-des-lots.html', buildPlan());
console.log('ok —', FILES.length * 2, 'pages + plan');
