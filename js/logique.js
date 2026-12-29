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
  types: ['Studio', 'T1', 'T2', 'T3', 'T4', 'T5 ou plus', 'Maison', 'Chambre en colocation'],
  meuble: ['Vide', 'Meublé', 'Peu importe'],
  cuisine: ['Équipée', 'Équipée ou semi-équipée', 'Peu importe'],
  rdc: ['Oui', 'Non'],
  asc: [['0', 'Rez-de-chaussée'], ['1', '1er'], ['2', '2e'], ['3', '3e'], ['4', '4e'], ['Peu importe', 'Peu importe']],
  dpe: ['E', 'F', 'G'],
  refus: ['Colocation', 'Location saisonnière', 'Réservé aux étudiants', 'Candidature payante', 'Travaux en cours', 'Cuisine ou WC hors du logement'],
  envie: [['Non', 'Pas de préférence'], ['Souhait', 'Oui'], ['Bonus', 'Si possible']],
  perso: ['Obligatoire', 'Si possible']
};
const valeurs = (k) => CHOIX[k].map((x) => Array.isArray(x) ? x[0] : x);
// plus : les autres villes de la recherche, [{ ville, zones, libre }], deux au maximum.
const vide = () => ({ ville: '', zones: [], libre: '', plus: [], eviter: [], mode: 'ecarter', pers: '', animal: 'Non', date: '', loyer: '', entree: '', types: [], surface: '', meuble: 'Peu importe', cuisine: 'Peu importe', rdc: 'Oui', asc: 'Peu importe', dpe: [], refus: [], envies: {}, jours: '30', photos: '3', perso: [], sites: ['lbc', 'sl', 'bi', 'pap'], autres: [] });
const NOMBRES = ['loyer', 'entree', 'surface', 'jours', 'photos'];

const flat = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// Pour chercher une ville : « st etienne » trouve Saint-Étienne.
const cle = (s) => flat(s).replace(/œ/g, 'oe').replace(/[-'’\s]+/g, ' ').trim().replace(/\bst\b/g, 'saint').replace(/\bste\b/g, 'sainte');
const chiffres = (v) => String(v).replace(/\D/g, '');
// Ce qu'on garde dans la case : une fin en centimes reste visible (850,50), un séparateur de milliers disparaît (1.200).
// Ce qui suit les centimes (€, « euros », m²) est ignoré.
const CENTIMES = /(\d)([.,]\d{0,2})(?!\d)/;
const couper = (v) => { const x = String(v).replace(/m\s*2/i, 'm'), m = x.match(CENTIMES); return m ? [chiffres(x.slice(0, m.index + 1)), m[2]] : [chiffres(x), '']; };
// Une fourchette (« 550-650 », « 30 à 40 ») donne plusieurs nombres : un seul est gardé, le plus grand pour un maximum,
// le plus petit pour un minimum.
// Une espace ne sépare des milliers que devant trois chiffres (1 200). Le type (T2, 3 pièces) n'est pas un montant.
const nombres = (v) => (String(v).replace(/m\s*2(?!\d)/gi, 'm').replace(/\b[tf]\s?\d(?!\d)|\b\d\s*(?:pi[eè]ces?|chambres?|ch\b|p\b)/gi, ' ')
  .match(/\d{1,2}(?:\s\d{3}(?!\d))+(?:[.,]\d*)?|\d[\d.,'’]*/g) || []);
const MINIMUMS = ['surface', 'photos'];
// « 1 2 » est le début de « 1 200 » : rien à signaler pendant la frappe.
const estFourchette = (v) => nombres(v).length > 1 && !/^\s*\d{1,2}\s\d{1,2}\s*$/.test(v);
const saisie = (k, v) => {
  const l = nombres(v), taille = (x) => Number(couper(x).join('').replace(',', '.'));
  const x = l.length < 2 ? l[0] || '' : l.reduce((a, b) => (MINIMUMS.includes(k) ? taille(b) < taille(a) : taille(b) > taille(a)) ? b : a).replace(/[.,'’]+$/, '');
  return ['loyer', 'entree', 'surface'].includes(k) ? couper(x).join('') : chiffres(x);
};
const entier = (v) => couper(v)[0];
const grouper = (v, s) => entier(v).replace(/\B(?=(\d{3})+(?!\d))/g, s);
const euro = (v) => grouper(v, ' ') + ' €';

const estArr = (v) => Object.hasOwn(FN.ARRONDISSEMENTS, v);
const usage = (n) => ({ id: 'u-' + cle(n).replace(/ /g, '-'), t: n, court: n, code: '', plat: true, usage: true, reste: '', noms: [n] });
function zonesDe(v) {
  if (estArr(v)) {
    const code = (n) => FN.CODES[v] + String(n).padStart(2, '0');
    return FN.ARRONDISSEMENTS[v].map((noms, i) => {
      const court = (i + 1) + (i ? 'e' : 'er');
      return { id: String(i + 1), t: court + ' arrondissement', court, code: code(i + 1), noms };
    }).concat(Object.entries(FN.NOMS_COURANTS[v] || {}).map(([n, arr]) => ({ ...usage(n), arr: arr.map(String), reste: arr.map(code).join(', ') })));
  }
  if (!Object.hasOwn(FN.QUARTIERS, v)) return null;
  const nantes = v === 'Nantes';
  // Le numéro d'un quartier de l'Insee ne change jamais : les sauvegardes s'en servent.
  const usages = (FN.USAGES[v] || []).map(usage);
  return usages.concat(FN.QUARTIERS[v].map((noms, i) => {
    const t = nantes ? FN.SECTEURS_NANTES[i] : noms.slice(0, 2).join(', ');
    return { id: 'q' + (i + 1), t, court: t, code: '', plat: !nantes, reste: (nantes ? noms : noms.slice(2)).join(', '), noms };
  }));
}
const zonesChoisies = (d) => (zonesDe(d.ville) || []).filter((z) => d.zones.includes(z.id));
// Un nom courant comme Bastille est remplacé par les arrondissements qu'il touche.
function zonesOfficielles(d) {
  const choisies = zonesChoisies(d), ids = new Set(choisies.flatMap((z) => z.arr || [z.id]));
  return choisies.some((z) => z.arr) ? zonesDe(d.ville).filter((z) => ids.has(z.id)) : choisies;
}
// Toutes les villes de la recherche, la première en tête.
const VILLES_MAX = 3;
const lieux = (d) => d.ville ? [{ ville: d.ville, zones: d.zones, libre: d.libre }, ...d.plus] : [];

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
// Nombre de fautes entre deux noms : lettre en trop, oubliée, changée ou inversée. S'arrête au-delà de max.
function fautes(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let avant2 = [], avant = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const l = [i];
    for (let j = 1; j <= b.length; j++) {
      l[j] = Math.min(avant[j] + 1, l[j - 1] + 1, avant[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) l[j] = Math.min(l[j], avant2[j - 2] + 1);
    }
    if (Math.min(...l) > max) return max + 1;
    avant2 = avant; avant = l;
  }
  return avant[b.length];
}
const arrondissement = (ville, n) => ({ nom: ville, zones: [String(n)], note: n + (n === 1 ? 'er' : 'e') + ' arrondissement', exact: true });
// « Paris 11 », « Lyon 3e », « 11e arrondissement de Paris ».
function chercherArrondissement(m) {
  const r = /^([a-z]+) ?,? ?(\d{1,2}) ?(?:er|e|eme|ieme)?(?: arr[a-z.]*)?$/.exec(m), q = r ? null : /^(\d{1,2}) ?(?:er|e|eme|ieme)?(?: arr[a-z.]*)?(?: de| a)? ([a-z]+)$/.exec(m);
  const nom = r ? r[1] : q && q[2], n = Number(r ? r[2] : q && q[1]), ville = nom && Object.keys(FN.ARRONDISSEMENTS).find((v) => cle(v) === nom);
  if (!ville) return null;
  return n >= 1 && n <= FN.ARRONDISSEMENTS[ville].length ? [arrondissement(ville, n)] : [{ nom: ville, exact: true, dernier: FN.ARRONDISSEMENTS[ville].length }];
}
function chercherCode(code, liste) {
  if (code === '75116') return [arrondissement('Paris', 16)];
  for (const v in FN.CODES) {
    const n = Number(code.slice(3));
    // 75000, 13000 et 69000 ne sont pas de vrais codes, mais beaucoup de gens les tapent.
    if (code === FN.CODES[v] + '00') return [{ nom: v, exact: true }];
    if (code.length === 5 && code.startsWith(FN.CODES[v]) && n >= 1 && n <= FN.ARRONDISSEMENTS[v].length) return [arrondissement(v, n)];
  }
  const l = FN.RATTACHEES.filter((x) => x[3] === code).map(rattachee);
  if (!FN.POSTAUX || !communes) return l;
  if (!postaux) postaux = FN.POSTAUX.split('|').map((x, i) => x.split(',').map((c) => c.length === 3 ? communes[i].code + c : c));
  return l.concat(liste.filter((c, i) => postaux[i].some((x) => x.startsWith(code))).slice(0, code.length === 5 ? 60 : 6).map((c) => ({ ...c, exact: true })));
}
const rattachee = ([nom, ville, zone]) => ({ nom, ville, zones: [zone], genre: 'quartier', exact: true });
let postaux = null;
const chercheCode = (texte) => (/(?:^|\D)(\d{5})(?!\d)/.exec(texte) || /^\s*(\d{2,4})\s*$/.exec(texte) || [])[1];

// ---- Quartiers et anciennes communes, tapés à la place d'une ville ----
const sansArticle = (m) => m.replace(/^(?:le|la|les|l) /, '');
let quartiers = null;
function chercherQuartiers(m) {
  if (!quartiers) quartiers = FN.VILLES.flatMap((ville) => {
    const vus = new Set();
    // Le nom courant passe avant le quartier officiel du même nom.
    return zonesDe(ville).sort((x, y) => !!y.usage - !!x.usage).flatMap((z) => z.noms.map((nom) => ({ nom, ville, cv: cle(ville), zones: [z.id], cle: sansArticle(cle(nom)), genre: 'quartier' }))).filter((x) => !vus.has(x.cle) && vus.add(x.cle));
  });
  // « Bastille Paris » et « Paris Bastille » : le nom est cherché dans cette ville seulement.
  const v = FN.VILLES.map(cle).find((x) => m.startsWith(x + ' ') || m.endsWith(' ' + x));
  const q = sansArticle(v ? (m.startsWith(v + ' ') ? m.slice(v.length) : m.slice(0, -v.length)).trim() : m), l = v ? quartiers.filter((x) => x.cv === v) : quartiers;
  if (q.length < 3) return { justes: [], debuts: [] };
  return { justes: l.filter((x) => x.cle === q).map((x) => ({ ...x, exact: true })), debuts: l.filter((x) => x.cle.startsWith(q)) };
}
let anciennesCommunes = null;
function chercherAnciennes(m) {
  if (!FN.ANCIENNES || !communes || m.length < 3) return { justes: [], debuts: [] };
  if (!anciennesCommunes) anciennesCommunes = FN.ANCIENNES.split('\n').map((l) => { const [nom, rang] = l.split('|'); return { nom, ville: communes[rang].nom, cle: cle(nom), genre: 'ancienne' }; });
  // Le quartier du même nom est coché s'il existe. Sinon le nom est gardé, écrit à la main.
  const finir = (x) => { const z = (zonesDe(x.ville) || []).find((y) => y.noms.some((n) => cle(n) === x.cle)); return z ? { ...x, zones: [z.id] } : { ...x, libre: x.nom }; };
  return { justes: anciennesCommunes.filter((x) => x.cle === m).map((x) => ({ ...finir(x), exact: true })), debuts: anciennesCommunes.filter((x) => x.cle.startsWith(m)).slice(0, 6).map(finir) };
}
const REGIONS = ['Auvergne-Rhône-Alpes', 'Bourgogne-Franche-Comté', 'Bretagne', 'Centre-Val de Loire', 'Corse', 'Grand Est', 'Hauts-de-France', 'Île-de-France', 'Normandie', 'Nouvelle-Aquitaine', 'Occitanie', 'Pays de la Loire', 'Provence-Alpes-Côte d’Azur', 'PACA', 'Région parisienne', 'Alsace', 'Aquitaine', 'Auvergne', 'Bourgogne', 'Champagne-Ardenne', 'Franche-Comté', 'Languedoc-Roussillon', 'Limousin', 'Lorraine', 'Midi-Pyrénées', 'Nord-Pas-de-Calais', 'Picardie', 'Poitou-Charentes', 'Rhône-Alpes'];
// Une région, ou un département quand aucune commune ne porte exactement ce nom (Paris reste une ville).
const estRegion = (texte) => { const m = cle(texte), est = (l) => l.some((x) => cle(x) === m); return !!m && (est(REGIONS) || est(Object.values(FN.DEPARTEMENTS || {})) && !chercherVilles(texte).some((x) => x.exact && !x.genre)); };
// « Grenoble ou Chambéry », « Paris, Le Marais », « 75011, 69003 » : la liste des villes, ou rien si un des noms est inconnu.
// Un quartier d'une grande ville citée à côté est coché dans cette ville. Une région est laissée de côté et signalée (region).
function plusieursVilles(texte) {
  const parts = texte.split(/\s+(?:ou|et|or|and)\s+|\s*[,;/+&]\s*/i).map((x) => x.trim()).filter(Boolean), l = [];
  if (parts.length < 2) return null;
  const grande = (p) => FN.VILLES.find((v) => cle(v) === cle(p)), citees = parts.map(grande).filter(Boolean);
  const dansVille = (p, k) => { for (const v of citees) { const x = chercherQuartiers(cle(v) + ' ' + cle(p))[k][0]; if (x) return x; } };
  const trouver = (p) => {
    if (grande(p)) return { nom: grande(p) };
    const n = /^(\d{1,2}) ?(?:er|e|eme|ème)?$/i.exec(p), derniere = l[l.length - 1];
    // « Paris 11 et 12 »
    if (n) return derniere && estArr(derniere.ville) && n[1] >= 1 && n[1] <= FN.ARRONDISSEMENTS[derniere.ville].length ? arrondissement(derniere.ville, Number(n[1])) : null;
    const r = chercherVilles(p), justes = r.filter((x) => x.exact);
    if (/^\d+$/.test(p)) return justes.length === 1 ? justes[0] : null;
    // « Aix » veut dire Aix-en-Provence avant le village d'Aix.
    const connue = r[0] && !r[0].genre && FN.VILLES.includes(r[0].nom) && r[0].complet && r[0].complet.startsWith(cle(p) + ' ') && r[0];
    return dansVille(p, 'justes') || connue || justes[0] || dansVille(p, 'debuts');
  };
  for (const p of parts) {
    if (!grande(p) && estRegion(p)) { l.region = true; continue; }
    const x = trouver(p);
    if (!x) return null;
    const ville = x.ville || x.nom, zones = x.zones || [], deja = l.find((y) => y.ville === ville);
    if (deja) { deja.zones = [...new Set([...deja.zones, ...zones])]; deja.libre = [deja.libre, x.libre].filter(Boolean).join(', '); }
    else l.push({ ville, zones, libre: x.libre || '' });
  }
  return l;
}

// Chaque réponse : nom affiché, ville à garder si elle diffère, arrondissement ou quartier à cocher.
// exact : c'est bien ce qui est écrit. proche : seulement une faute de frappe possible.
function chercherVilles(texte) {
  const m = cle(texte);
  if (!m) return [];
  const liste = preparerCommunes() || FN.VILLES.map((nom) => ({ nom, cle: cle(nom), complet: cle(nom), dep: '' }));
  const code = chercheCode(texte), arr = !code && chercherArrondissement(m);
  if (code) return chercherCode(code, liste);
  if (arr) return arr;
  // La liste va de la commune la plus peuplée à la moins peuplée : cet ordre est gardé.
  const debut = [], milieu = [], anciennes = m.length > 2 ? FN.RATTACHEES.filter((x) => cle(x[0]).startsWith(m)).map(rattachee) : [];
  for (const c of liste) {
    if (c.cle === m || c.complet === m) debut.push({ ...c, exact: true });
    else if (c.complet.startsWith(m)) debut.push(c);
    else if (m.length > 2 && c.cle.includes(' ' + m)) milieu.push(c);
  }
  // Toutes les communes du même nom restent visibles, même au-delà de six.
  // Un quartier ou une ancienne commune du nom exact passe devant, sauf si une commune actuelle porte ce nom.
  const q = chercherQuartiers(m), a = chercherAnciennes(m), noms = new Set(anciennes.map((x) => x.nom + x.ville)), autres = [...q.justes.slice(0, 6), ...a.justes].filter((x) => !noms.has(x.nom + x.ville) && noms.add(x.nom + x.ville));
  const villes = [...debut, ...milieu], tout = [...anciennes, ...(debut.some((c) => c.exact) ? [...villes, ...autres] : [...autres, ...villes])], trouvees = tout.filter((c, i) => i < 6 || c.exact);
  if (trouvees.length || m.length < 4) return trouvees;
  const debuts = [...q.debuts, ...a.debuts].slice(0, 6);
  if (debuts.length) return debuts;
  const max = m.length < 8 ? 1 : 2, proches = [];
  for (const c of liste) { const n = fautes(m, c.cle, max); if (n <= max) proches.push([n, c]); }
  return proches.sort((x, y) => x[0] - y[0]).slice(0, 3).map(([, c]) => ({ ...c, proche: true }));
}

// ---- Fiche et textes à copier ----
const secteur = (d) => {
  if (!zonesDe(d.ville)) return d.libre || 'toute la ville';
  return [...zonesChoisies(d).map((z) => z.code ? z.court + ' (' + z.code + ')' : z.noms.join(', ') + (z.arr ? ' (' + z.reste + ')' : '')), d.libre.trim()].filter(Boolean).join(', ') || 'toute la ville';
};
const envies = (d, v) => ENVIES.filter((x) => d.envies[x] === v).join(', ');
const filtres = (d, v) => d.perso.filter((x) => x.v === v).map((x) => x.t).join(', ');
const ordinal = (n) => n + (n === '1' ? 'er' : 'e');
const jours = (d) => d.jours || vide().jours;
const photos = (d) => d.photos || vide().photos;

// « Entrée au plus tard le » attend une date, mais la personne peut écrire des mots.
const auPlusTard = (x) => /^\s*\d/.test(x) ? 'au plus tard le ' + x : /possible|imm[ée]diat|tout de suite/i.test(x) ? x.trim() : 'au plus tard : ' + x.trim();

// Une colocation refusée et demandée à la fois : la demande l'emporte.
const enColoc = (d) => d.types.includes('Chambre en colocation');
const refus = (d) => d.refus.filter((x) => !(x === 'Colocation' && enColoc(d)));
const REGLE_VILLES = '\nRègle pour ces villes : une seule recherche et un seul tableau pour toutes, avec les mêmes critères. Cherche dans chacune, à chaque passage. Partout où tu notes un quartier, écris la ville devant. À l’étape 3, partage les 12 quartiers entre les villes. À l’étape 4, trouve si possible au moins une annonce par ville.';
const REGLE_COLOC = '\nRègle pour une chambre en colocation : le loyer et la surface sont ceux de ma chambre, pas du logement entier. Cherche dans la rubrique colocation de chaque site, si elle existe. Une cuisine ou des WC partagés entre colocataires sont normaux. Si l’annonce loue le logement entier à partager, ne divise pas le loyer : mets-la dans À trancher. Note dans À vérifier le nombre de colocataires, ce qui est partagé, et si le bail est individuel ou commun avec une clause de solidarité.';

function fiche(d) {
  const l = lieux(d), plusieurs = l.length > 1;
  const regleNoms = d.eviter.length ? '\nRègle pour ces noms : cherche-les dans le titre, le texte et l’adresse. S’ils y sont, ' + (d.mode === 'ecarter' ? 'écarte l’annonce et note le nom trouvé dans Déjà vues.' : 'garde l’annonce et note le nom trouvé dans À vérifier.') + ' Si l’annonce ne donne pas son quartier, garde-la et note « quartier à confirmer ».' : '';
  const regleFiltres = filtres(d, 'Obligatoire') ? '\nRègle pour ces filtres : si l’annonce dit le contraire, écarte-la. Si elle n’en parle pas, garde-la et note le filtre dans À vérifier.' : '';
  return 'MA FICHE DE RECHERCHE :\nProjet : Location\n' + [
    plusieurs ? ['Villes', l.map((x) => x.ville).join(' ; ')] : ['Ville', d.ville],
    ['Où', plusieurs ? l.map((x) => x.ville + ' : ' + secteur(x)).join(' ; ') + REGLE_VILLES : d.ville && secteur(d)],
    ['Quartiers et noms à éviter', (d.eviter.join(', ') || 'rien pour l’instant') + regleNoms],
    // Rien n'est écrit à la place de la personne : sans réponse ni animal, la ligne disparaît.
    (d.pers || d.animal === 'Oui') && ['Personnes', (d.pers || 'nombre non précisé') + (d.animal === 'Oui' ? ', avec un animal' : '')],
    ['Entrée', d.date.trim() ? auPlusTard(d.date) : 'pas de date limite'],
    ['Loyer', d.loyer && euro(d.loyer) + ' maximum, charges comprises'],
    ['Frais d’entrée', d.entree ? euro(d.entree) + ' maximum' : 'pas de limite'],
    ['Type', d.types.join(' ou ') + (enColoc(d) ? REGLE_COLOC : '')],
    ['Surface', d.surface && d.surface.replace(/[.,]$/, '') + ' m² minimum'],
    ['Meublé ou vide', d.meuble],
    ['Cuisine', d.cuisine],
    ['Étage', (d.rdc === 'Non' ? 'pas de rez-de-chaussée' : 'tous') + (d.asc === 'Peu importe' ? '' : d.asc === '0' ? ', ascenseur obligatoire dès le 1er étage' : ', ascenseur obligatoire au-dessus du ' + ordinal(d.asc))],
    ['DPE', d.dpe.length ? 'écarter ' + d.dpe.join(' et ') : 'tous'],
    ['Refus', refus(d).join(', ') || 'aucun'],
    ['Souhaits', envies(d, 'Souhait') || 'rien'],
    ['Bonus', envies(d, 'Bonus') || 'rien'],
    ['Annonces', jours(d) + ' jours au plus, ' + photos(d) + ' photos au moins'],
    ['Filtres obligatoires', (filtres(d, 'Obligatoire') || 'aucun') + regleFiltres],
    ['Filtres si possible', filtres(d, 'Si possible') || 'aucun']
  ].filter(Boolean).map(([k, v]) => k + ' : ' + (v || '[à compléter]')).join('\n');
}
const mesSites = (d) => [...SITES.filter((x) => d.sites.includes(x[0])).map((x) => x[1] + ' (' + x[2] + ')'), ...d.autres];
const listeSites = (d) => 'MES SITES :\n' + (mesSites(d).map((x) => '- ' + x).join('\n') || '[à compléter]') + '\nCherche uniquement sur ces sites et n’en ajoute aucun sans mon accord. Ne paie rien et n’active aucune option payante. Si un site fait payer pour voir une annonce ou pour candidater, ou s’il bloque l’accès, ne cherche pas à contourner : note-le dans l’onglet Sites et passe au suivant.';

const prompt = (n) => FN.PROMPTS.find((p) => p.n === n);
const cleExtra = (n) => prompt(n).k || n;
// Un seul passage : ce que la personne a tapé n'est jamais pris pour un repère.
const ANGLAIS = 'Reply to me in English, and write your notes in the spreadsheet in English. Keep the names of the tabs, columns and dropdown options in French, exactly as written below. Also keep these words in French in the spreadsheet: TBC, Aussi, Frais, Dispo, Infos, Terminé, Désactivé, Photos à venir, Refusée par moi, quartier à confirmer. Copy the rules for the Règles tab in French, word for word. Write any message or document meant for a landlord, an agency or a guarantor in French, followed by an English translation for me.\n\n';
const texteDe = (n, d, ex, lang) => (lang === 'en' ? ANGLAIS : '') + prompt(n).t.replace(/#(EXTRA|FICHE|SITES|REPERES|ONGLETREPERES|REGLEREPERES)#/g, (_, r) => ({
  REPERES: () => FN.reperes(d).bloc,
  ONGLETREPERES: () => FN.reperes(d).onglet,
  REGLEREPERES: () => FN.reperes(d).regle,
  EXTRA: () => (ex[cleExtra(n)] || '').trim() || '[à compléter]',
  FICHE: () => fiche(d),
  SITES: () => listeSites(d)
})[r]());

// Le message à l'annonceur, toujours en français. Un champ vide ne laisse ni ligne ni trou.
function message(ex) {
  const v = (k) => (ex[k] || '').trim();
  return ['Bonjour,', '',
    v('lien') ? 'Je vous écris au sujet de votre annonce : ' + v('lien') : 'Je vous écris au sujet de votre annonce.',
    v('situation') && 'Ma situation : ' + v('situation'),
    v('dispo') && 'Mes disponibilités pour visiter : ' + v('dispo'),
    'Le logement est-il toujours disponible ? J’aimerais le visiter.', '',
    'Cordialement' + (v('prenom') ? ',\n' + v('prenom') : '')
  ].filter((x, i) => x !== '' || i === 1 || i === 6).join('\n');
}
// La liste à cocher de « Pendant la visite ».
const COCHES = ['Rue et bruit', 'Entrée et parties communes', 'Ascenseur', 'Murs, sols et fenêtres', 'Traces d’humidité et odeurs', 'Rangements', 'Robinets, eau chaude et chasse d’eau', 'Prises et volets', 'Chauffage', 'Réseau mobile', 'Demander : charges et ce qui est compris dans le loyer', 'Demander : travaux prévus et voisinage', 'Demander : compteurs et raison du départ', 'Photos, avec l’accord de la personne présente', 'Demander : la suite et les délais'];

// ---- Ce qui manque, ce qui étonne ----
// Le premier critère à compléter avant de copier un texte qui contient la fiche, ou 0.
const incomplet = (d) => [1, 2, 3, 13].find((n) => FN.manque(n, d)) || 0;
const dateDe = (x) => {
  const m = /^\s*(\d{1,2})[/.\s-](\d{1,2})[/.\s-](\d{4}|\d{2})\s*$/.exec(x);
  if (!m) return null;
  const a = Number(m[3]) + (m[3].length === 2 ? 2000 : 0), r = new Date(a, m[2] - 1, m[1]);
  return { existe: r.getMonth() === m[2] - 1 && r.getDate() === Number(m[1]), jour: r };
};
// Des avertissements, jamais bloquants : la personne peut avoir raison.
function alertes(n, d, aujourdhui = new Date()) {
  const r = [], v = (k) => Number(entier(d[k]));
  if (n === 6) {
    const evite = new Set(d.eviter.map(cle));
    if (lieux(d).some((l) => zonesChoisies(l).some((z) => evite.has(cle(z.t)) || z.noms.every((x) => evite.has(cle(x)))) || l.libre.split(',').some((x) => x.trim() && evite.has(cle(x))))) r.push('Un même quartier est choisi et évité. Retire-le d’un des deux côtés.');
  }
  if (n === 7 && dateDe(d.date)) {
    const { existe, jour } = dateDe(d.date);
    if (!existe) r.push('Cette date n’existe pas.');
    else if (jour < new Date(aujourdhui.getFullYear(), aujourdhui.getMonth(), aujourdhui.getDate())) r.push('Cette date est déjà passée.');
  }
  if (n === 2 && d.loyer && (v('loyer') < 100 || v('loyer') > 10000)) r.push('Ce loyer paraît inhabituel. Vérifie le montant.');
  if (n === 8 && d.entree && (v('entree') < 50 || v('entree') > 30000)) r.push('Ce montant à l’entrée paraît inhabituel. Vérifie-le.');
  if (n === 3 && d.surface && (v('surface') < 9 || v('surface') > 400)) r.push('Cette surface paraît inhabituelle. Vérifie le nombre.');
  if ((n === 3 || n === 7) && ['4', '5 ou plus'].includes(d.pers) && d.types.length && d.types.every((x) => ['Studio', 'T1'].includes(x))) r.push('Un studio ou un T1 paraît petit pour le nombre de personnes choisi.');
  return r;
}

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
  const zones = (ville, l) => { const ids = (zonesDe(ville) || []).map((z) => z.id); return lignes(l).filter((z) => ids.includes(z)); };
  d.zones = zones(d.ville, o.zones);
  if (d.ville && Array.isArray(o.plus)) o.plus.forEach((x) => {
    const ville = ligne(x && x.ville);
    if (ville && d.plus.length < VILLES_MAX - 1 && !lieux(d).some((y) => y.ville === ville)) d.plus.push({ ville, zones: zones(ville, x.zones), libre: ligne(x.libre) });
  });
  d.eviter = lignes(o.eviter);
  d.autres = lignes(o.autres);
  if (Array.isArray(o.sites)) d.sites = lignes(o.sites).filter((s) => SITES.some((y) => y[0] === s));
  ENVIES.forEach((k) => { const v = o.envies && o.envies[k]; if (valeurs('envie').includes(v)) d.envies[k] = v; });
  if (Array.isArray(o.perso)) o.perso.forEach((p) => { const t = ligne(p && p.t); if (t && !d.perso.some((y) => y.t === t)) d.perso.push({ t, v: CHOIX.perso.includes(p.v) ? p.v : 'Obligatoire' }); });
  return d;
}
// La fiche telle qu'elle a été envoyée à l'IA, pour savoir si elle a changé depuis.
// copie : au dernier texte copié. base : anciennes sauvegardes, et tableau collé dans l'Aide sans copie.
const trace = (d) => ligne(fiche(d));
const aChange = (s) => !!(s.copie || s.base) && (s.copie || s.base) !== trace(s.d);
const ETAPES2 = ['a0', 'as', 'a1'];
// Les champs de « Tes visites » et ceux des textes à copier.
const REPONSES = ['16', 'situation', 'prenom', 'dispo', 'lien'];
// Les critères : 1 à 4 sont les questions obligatoires, 5 les quartiers (posés juste après la ville, sans obligation),
// 6 à 14 les réglages d'« Affiner ».
// max : la première des 4 questions obligatoires sans réponse, 5 quand elles en ont toutes une. edit : la question ouverte.
const permis = (n, max) => n === 5 && max > 1 ? 5 : Math.min(n, max < 5 ? max : 14);
const borne = (v, a, b) => Math.min(b, Math.max(a, Math.floor(Number(v)) || 0));
// Sauvegarde d'avant les 4 questions : 12 étapes dans un autre ordre, et « 1 personne » choisi d'office.
function migrer(d, etape) {
  if (etape <= 4 && d.pers === '1') d.pers = '';
  const i = [d.ville, d.loyer, d.types.length && d.surface, d.meuble !== 'Peu importe' || etape > 7].findIndex((x) => !x);
  return i < 0 ? 5 : i + 1;
}
// Un lien copié sans https:// est complété. Une adresse qui n'en est pas une donne une chaîne vide.
const lienPropre = (l) => {
  const x = l.trim(), y = /^[a-z0-9-]+(\.[a-z0-9-]+)+\/\S+$/i.test(x) ? 'https://' + x : x;
  return /^https?:\/\/[^\s/]+\.\S+$/i.test(y) ? y : '';
};
function reprendre(f) {
  const ex = {}, d = nettoyer(f.d), ancien = f.v !== 2;
  if (f.ex && typeof f.ex === 'object') Object.keys(f.ex).filter((k) => REPONSES.includes(k)).forEach((k) => { const v = ligne(f.ex[k]); if (v) ex[k] = v; });
  const max = ancien ? migrer(d, borne(f.max, 1, 12)) : borne(f.max, 1, 5);
  const edit = (ancien ? 0 : permis(borne(f.edit, 0, 14), max)) || (max < 5 ? max : 0);
  // Le lien de tableau d'une ancienne sauvegarde est gardé : l'Aide le montre. Sans repère, la fiche du moment en sert.
  const link = lienPropre(ligne(f.link)) || lienPropre(ligne(f.lienBase)), base = ligne(f.base) || (link ? trace(d) : '');
  return { d, base, link, copie: ligne(f.copie), max, edit, word: ligne(f.word), persoWord: ligne(f.persoWord), ex, coches: lignes(f.coches).filter((x) => COCHES.includes(x)), done: lignes(f.done).filter((x) => ETAPES2.includes(x)) };
}
const sauvegarde = (s) => JSON.stringify({ logement: 1, v: 2, d: s.d, base: s.base, link: s.link, copie: s.copie, max: s.max, edit: s.edit, word: s.word, persoWord: s.persoWord, ex: s.ex, coches: s.coches, done: s.done }, null, 1);
// Rend null si le fichier n'est pas une sauvegarde de cette page.
function lireSauvegarde(texte) {
  try {
    const f = JSON.parse(texte.replace(/^\uFEFF/, ''));
    return f.logement === 1 && typeof f.d.ville === 'string' ? reprendre(f) : null;
  } catch (e) { return null; }
}

Object.assign(FN, { SITES, PAYANTS, ENVIES, CHOIX, NOMBRES, ETAPES2, COCHES, vide, flat, cle, chiffres, saisie, grouper, euro, estArr, zonesDe, zonesChoisies, zonesOfficielles, lieux, VILLES_MAX, estRegion, plusieursVilles, enColoc, refus, preparerCommunes, chercherVilles, ordinal, jours, photos, fiche, mesSites, listeSites, estFourchette, entier, chercheCode, incomplet, alertes, trace, aChange, prompt, cleExtra, texteDe, message, permis, nettoyer, reprendre, sauvegarde, lireSauvegarde });
})(globalThis.FN = globalThis.FN || {});
