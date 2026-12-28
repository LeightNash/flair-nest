// Les règles de l'outil, sans rien d'affiché : critères, textes à copier, sauvegarde.
(function (FN) {
const SITES = [
  ['lbc', 'Leboncoin', 'leboncoin.fr', 'Particuliers et agences'],
  ['sl', 'SeLoger', 'seloger.com', 'Surtout des agences'],
  ['bi', 'Bien’ici', 'bienici.com', 'Agences uniquement'],
  ['pap', 'PAP', 'pap.fr', 'Particuliers uniquement, sans frais d’agence'],
  ['lsi', 'LeSiteImmo', 'lesiteimmo.com', 'Agences uniquement'],
  ['pv', 'ParuVendu', 'paruvendu.fr', 'Particuliers et agences'],
  ['c21', 'Century 21', 'century21.fr', 'Réseau d’agences'],
  ['orp', 'Orpi', 'orpi.com', 'Réseau d’agences'],
  ['li', 'Logic-Immo', 'logic-immo.com', 'Même groupe que SeLoger, beaucoup de doublons']
];
// Sites qui font payer les locataires : un avertissement s'affiche.
const PAYANTS = ['locservice', '123loger', 'alloappart', 'myappart', 'rentumo', 'locamoi', 'bailti', 'studapart', 'roomlala', 'spotahome', 'housinganywhere', 'morningcroissant'];
const ENVIES = ['Balcon', 'Terrasse', 'Parking', 'Local à vélo', 'Cave'];
// Réponses possibles. [valeur, texte affiché] quand les deux diffèrent.
const CHOIX = {
  mode: [['ecarter', 'Ne pas me les montrer'], ['prevenir', 'Me les montrer avec un avertissement']],
  pers: ['1', '2', '3', '4', '5 ou plus'],
  animal: ['Oui', 'Non'],
  types: ['Studio', 'T1', 'T2', 'T3', 'T4', 'T5 ou plus', 'Maison'],
  meuble: ['Vide', 'Meublé', 'Peu importe'],
  cuisine: ['Équipée', 'Équipée ou semi-équipée', 'Peu importe'],
  rdc: ['Oui', 'Non'],
  asc: [['1', '1er'], ['2', '2e'], ['3', '3e'], ['4', '4e'], ['Peu importe', 'Peu importe']],
  dpe: ['E', 'F', 'G'],
  refus: ['Colocation', 'Location saisonnière', 'Réservé aux étudiants', 'Candidature payante', 'Travaux en cours', 'Cuisine ou WC hors du logement'],
  envie: [['Non', 'Pas de préférence'], ['Souhait', 'Oui'], ['Bonus', 'Si possible']],
  perso: ['Obligatoire', 'Si possible']
};
const valeurs = (k) => CHOIX[k].map((x) => Array.isArray(x) ? x[0] : x);
const vide = () => ({ ville: '', zones: [], libre: '', eviter: [], mode: 'ecarter', pers: '1', animal: 'Non', date: '', loyer: '', entree: '', types: [], surface: '', meuble: 'Peu importe', cuisine: 'Peu importe', rdc: 'Oui', asc: 'Peu importe', dpe: [], refus: [], envies: {}, jours: '30', photos: '3', perso: [], sites: ['lbc', 'sl', 'bi', 'pap'], autres: [] });
const NOMBRES = ['loyer', 'entree', 'surface', 'jours', 'photos'];

const flat = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// Pour chercher une ville : « st etienne » trouve Saint-Étienne.
const cle = (s) => flat(s).replace(/œ/g, 'oe').replace(/[-'’\s]+/g, ' ').trim().replace(/\bst\b/g, 'saint').replace(/\bste\b/g, 'sainte');
const chiffres = (v) => String(v).replace(/\D/g, '');
// Ce qu'on garde dans la case : une fin en centimes reste visible (850,50), un séparateur de milliers disparaît (1.200).
// Ce qui suit les centimes (€, « euros », m²) est ignoré.
const CENTIMES = /(\d)([.,]\d{0,2})(?!\d)/;
const couper = (v) => { const x = String(v).replace(/m\s*2/i, 'm'), m = x.match(CENTIMES); return m ? [chiffres(x.slice(0, m.index + 1)), m[2]] : [chiffres(x), '']; };
const saisie = (k, v) => ['loyer', 'entree', 'surface'].includes(k) ? couper(v).join('') : chiffres(v);
const entier = (v) => couper(v)[0];
const grouper = (v, s) => entier(v).replace(/\B(?=(\d{3})+(?!\d))/g, s);
const euro = (v) => grouper(v, ' ') + ' €';

const estArr = (v) => Object.hasOwn(FN.ARRONDISSEMENTS, v);
function zonesDe(v) {
  if (estArr(v)) return FN.ARRONDISSEMENTS[v].map((noms, i) => {
    const court = (i + 1) + (i ? 'e' : 'er');
    return { id: String(i + 1), t: court + ' arrondissement', court, code: FN.CODES[v] + String(i + 1).padStart(2, '0'), noms };
  });
  if (!Object.hasOwn(FN.QUARTIERS, v)) return null;
  const nantes = v === 'Nantes';
  return FN.QUARTIERS[v].map((noms, i) => {
    const t = nantes ? FN.SECTEURS_NANTES[i] : noms.slice(0, 2).join(', ');
    return { id: 'q' + (i + 1), t, court: t, code: '', plat: !nantes, reste: (nantes ? noms : noms.slice(2)).join(', '), noms };
  });
}
const zonesChoisies = (d) => (zonesDe(d.ville) || []).filter((z) => d.zones.includes(z.id));

// ---- Villes ----
let communes = null;
function preparerCommunes() {
  if (communes || !FN.COMMUNES) return communes;
  const lues = FN.COMMUNES.split('\n').map((l) => l.split('|')), nb = new Map(), connues = new Set(FN.VILLES);
  lues.forEach(([n]) => nb.set(n, (nb.get(n) || 0) + 1));
  communes = lues.map(([n, dep]) => {
    // Le département n'est écrit que s'il faut distinguer deux communes du même nom.
    // Une grande ville de FN.VILLES garde son nom seul : c'est la plus peuplée, donc la première lue.
    const nom = nb.get(n) === 1 || connues.delete(n) ? n : n + ' (' + dep + ')';
    return { nom, cle: cle(n), complet: cle(nom), dep: FN.DEPARTEMENTS[dep], code: dep, brut: n };
  });
  return communes;
}
function chercherVilles(texte) {
  const m = cle(texte);
  if (!m) return [];
  const liste = preparerCommunes() || FN.VILLES.map((nom) => ({ nom, cle: cle(nom), complet: cle(nom), dep: '' }));
  const exact = [], debut = [], milieu = [];
  for (const c of liste) {
    if (c.cle === m || c.complet === m) exact.push(c);
    else if (c.complet.startsWith(m)) debut.push(c);
    else if (m.length > 2 && c.cle.includes(' ' + m)) milieu.push(c);
  }
  return [...exact, ...debut, ...milieu].slice(0, 6);
}

// ---- Fiche et textes à copier ----
const secteur = (d) => {
  if (!zonesDe(d.ville)) return d.libre || 'toute la ville';
  return zonesChoisies(d).map((z) => z.code ? z.court + ' (' + z.code + ')' : z.noms.join(', ')).join(', ') || 'toute la ville';
};
const envies = (d, v) => ENVIES.filter((x) => d.envies[x] === v).join(', ');
const filtres = (d, v) => d.perso.filter((x) => x.v === v).map((x) => x.t).join(', ');
const ordinal = (n) => n + (n === '1' ? 'er' : 'e');
const jours = (d) => d.jours || vide().jours;
const photos = (d) => d.photos || vide().photos;

function fiche(d) {
  const regleNoms = d.eviter.length ? '\nRègle pour ces noms : cherche-les dans le titre, le texte et l’adresse. S’ils y sont, ' + (d.mode === 'ecarter' ? 'écarte l’annonce et note le nom trouvé dans Déjà vues.' : 'garde l’annonce et note le nom trouvé dans À vérifier.') + ' Si l’annonce ne donne pas son quartier, garde-la et note « quartier à confirmer ».' : '';
  const regleFiltres = filtres(d, 'Obligatoire') ? '\nRègle pour ces filtres : si l’annonce dit le contraire, écarte-la. Si elle n’en parle pas, garde-la et note le filtre dans À vérifier.' : '';
  return 'MA FICHE DE RECHERCHE :\nProjet : Location\n' + [
    ['Ville', d.ville],
    ['Où', d.ville && secteur(d)],
    ['Quartiers et noms à éviter', (d.eviter.join(', ') || 'rien pour l’instant') + regleNoms],
    ['Personnes', d.pers + (d.animal === 'Oui' ? ', avec un animal' : '')],
    ['Entrée', d.date ? 'au plus tard le ' + d.date : 'pas de date limite'],
    ['Loyer', d.loyer && euro(d.loyer) + ' maximum, charges comprises'],
    ['Frais d’entrée', d.entree ? euro(d.entree) + ' maximum' : 'pas de limite'],
    ['Type', d.types.join(' ou ')],
    ['Surface', d.surface && d.surface.replace(/[.,]$/, '') + ' m² minimum'],
    ['Meublé ou vide', d.meuble],
    ['Cuisine', d.cuisine],
    ['Étage', (d.rdc === 'Non' ? 'pas de rez-de-chaussée' : 'tous') + (d.asc === 'Peu importe' ? '' : ', ascenseur obligatoire au-dessus du ' + ordinal(d.asc))],
    ['DPE', d.dpe.length ? 'écarter ' + d.dpe.join(' et ') : 'tous'],
    ['Refus', d.refus.join(', ') || 'aucun'],
    ['Souhaits', envies(d, 'Souhait') || 'rien'],
    ['Bonus', envies(d, 'Bonus') || 'rien'],
    ['Annonces', jours(d) + ' jours au plus, ' + photos(d) + ' photos au moins'],
    ['Filtres obligatoires', (filtres(d, 'Obligatoire') || 'aucun') + regleFiltres],
    ['Filtres si possible', filtres(d, 'Si possible') || 'aucun']
  ].map(([k, v]) => k + ' : ' + (v || '[à compléter]')).join('\n');
}
const mesSites = (d) => [...SITES.filter((x) => d.sites.includes(x[0])).map((x) => x[1] + ' (' + x[2] + ')'), ...d.autres];
const listeSites = (d) => 'MES SITES :\n' + (mesSites(d).map((x) => '- ' + x).join('\n') || '[à compléter]') + '\nCherche uniquement sur ces sites et n’en ajoute aucun sans mon accord. Ne paie rien et n’active aucune option payante. Si un site fait payer pour voir une annonce ou pour candidater, ou s’il bloque l’accès, ne cherche pas à contourner : note-le dans l’onglet Sites et passe au suivant.';

const lienValide = (l) => /^https?:\/\/[^\s/]+\.\S+$/.test((l || '').trim());
const prompt = (n) => FN.PROMPTS[n - 1];
const veutLien = (n) => prompt(n).t.includes('#LIEN#');
const cleExtra = (n) => prompt(n).k || n;
// Un seul passage : ce que la personne a tapé n'est jamais pris pour un repère.
const texteDe = (n, d, lien, ex) => prompt(n).t.replace(/#(LIEN|EXTRA|FICHE|SITES|REPERES|ONGLETREPERES|REGLEREPERES)#/g, (_, r) => ({
  REPERES: () => FN.reperes(d).bloc,
  ONGLETREPERES: () => FN.reperes(d).onglet,
  REGLEREPERES: () => FN.reperes(d).regle,
  LIEN: () => lienValide(lien) ? lien.trim() : '[colle le lien de ton tableau]',
  EXTRA: () => (ex[cleExtra(n)] || '').trim() || '[à compléter]',
  FICHE: () => fiche(d),
  SITES: () => listeSites(d)
})[r]());

// ---- Sauvegarde ----
const ligne = (x) => typeof x === 'string' ? x.replace(/[\u0000-\u001f]+/g, ' ') : typeof x === 'number' ? String(x) : '';
const lignes = (x) => Array.isArray(x) ? [...new Set(x.map(ligne).filter(Boolean))] : [];
// Ne garde d'un fichier que ce que l'outil comprend. Le reste reprend sa valeur de départ.
function nettoyer(x) {
  const d = vide(), o = x && typeof x === 'object' ? x : {};
  ['ville', 'libre', 'date'].forEach((k) => { d[k] = ligne(o[k]); });
  NOMBRES.forEach((k) => { if (k in o) d[k] = saisie(k, ligne(o[k])); });
  ['mode', 'pers', 'animal', 'meuble', 'cuisine', 'rdc', 'asc'].forEach((k) => { if (valeurs(k).includes(o[k])) d[k] = o[k]; });
  ['types', 'dpe', 'refus'].forEach((k) => { const l = lignes(o[k]); d[k] = CHOIX[k].filter((v) => l.includes(v)); });
  const ids = (zonesDe(d.ville) || []).map((z) => z.id);
  d.zones = lignes(o.zones).filter((z) => ids.includes(z));
  d.eviter = lignes(o.eviter);
  d.autres = lignes(o.autres);
  if (Array.isArray(o.sites)) d.sites = lignes(o.sites).filter((s) => SITES.some((y) => y[0] === s));
  ENVIES.forEach((k) => { const v = o.envies && o.envies[k]; if (valeurs('envie').includes(v)) d.envies[k] = v; });
  if (Array.isArray(o.perso)) o.perso.forEach((p) => { const t = ligne(p && p.t); if (t && !d.perso.some((y) => y.t === t)) d.perso.push({ t, v: CHOIX.perso.includes(p.v) ? p.v : 'Obligatoire' }); });
  return d;
}
const ETAPES2 = ['a0', 'as', 'a1', 'a2', 'a3', 'a4'], ETAPES3 = ['v1', 'v2', 'v3', 'v4', 'v5'];
function reprendre(f) {
  const borne = (v, a, b) => Math.min(b, Math.max(a, Math.floor(Number(v)) || 0));
  const max = borne(f.max, 1, 12), edit = borne(f.edit, 0, max) || (max < 12 ? max : 0), ex = {};
  if (f.ex && typeof f.ex === 'object') FN.PROMPTS.forEach((p) => { const k = p.k || p.n, v = ligne(f.ex[k]); if (p.ask && v) ex[k] = v; });
  return { d: nettoyer(f.d), max, edit, word: ligne(f.word), persoWord: ligne(f.persoWord), link: ligne(f.link), ex, done: lignes(f.done).filter((x) => [...ETAPES2, ...ETAPES3].includes(x)) };
}
const sauvegarde = (s) => JSON.stringify({ logement: 1, d: s.d, max: s.max, edit: s.edit, word: s.word, persoWord: s.persoWord, link: s.link, ex: s.ex, done: s.done }, null, 1);
// Rend null si le fichier n'est pas une sauvegarde de cette page.
function lireSauvegarde(texte) {
  try {
    const f = JSON.parse(texte.replace(/^\uFEFF/, ''));
    return f.logement === 1 && typeof f.d.ville === 'string' ? reprendre(f) : null;
  } catch (e) { return null; }
}

Object.assign(FN, { SITES, PAYANTS, ENVIES, CHOIX, NOMBRES, ETAPES2, ETAPES3, vide, flat, cle, chiffres, saisie, grouper, euro, estArr, zonesDe, zonesChoisies, preparerCommunes, chercherVilles, ordinal, jours, photos, fiche, mesSites, listeSites, lienValide, prompt, veutLien, cleExtra, texteDe, nettoyer, reprendre, sauvegarde, lireSauvegarde });
})(globalThis.FN = globalThis.FN || {});
