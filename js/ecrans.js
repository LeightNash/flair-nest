// Ce que chaque écran affiche. FN.ecran(s, a) : s = l'état, a = les actions. Aucun accès à la page ici.
(function (FN) {
const { h, SITES, PAYANTS, ENVIES, CHOIX, ETAPES2, COCHES, flat, euro, estArr, zonesDe, zonesChoisies, mesSites } = FN;

// ---- Traduction ----
let en = false;
const ORD = (n) => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const t = (x) => !en ? x : FN.EN[x] ?? (/^\d+(er|e) arrondissement$/.test(x) ? ORD(parseInt(x)) + ' district' : x.replace(/^(\d+) arrondissements$/, '$1 districts').replace(/^(\d+) quartiers$/, '$1 areas'));
const retirer = (x) => (en ? 'Remove ' : 'Retirer ') + x;

// ---- Icônes ----
const trait = (vue, cls, chemins, largeur) => h('svg', { viewBox: vue, 'aria-hidden': 'true', class: cls, fill: 'none', stroke: 'currentColor', 'stroke-width': largeur, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, chemins.map((d) => h('path', { d })));
const fleche = (haut) => trait('0 0 20 20', 'fleche' + (haut ? ' haut' : ''), ['M4 7L10 13L16 7'], 2.2);
const croix = () => trait('0 0 20 20', 'croix', ['M4 4L16 16M16 4L4 16'], 2.4);
const coche = () => trait('0 0 20 20', 'coche', ['M3.5 10.5L8 15L16.5 5.5'], 2.6);
const soleil = () => trait('0 0 24 24', 'icone', ['M12 7.8A4.2 4.2 0 1 0 12 16.2A4.2 4.2 0 1 0 12 7.8', 'M12 2.5V5M12 19V21.5M2.5 12H5M19 12H21.5M5.3 5.3L7 7M17 17L18.7 18.7M18.7 5.3L17 7M7 17L5.3 18.7'], 2);
const lune = () => trait('0 0 24 24', 'icone', ['M20 14.5A8.5 8.5 0 0 1 9.5 4A8.5 8.5 0 1 0 20 14.5Z'], 2);
const question = () => trait('0 0 24 24', 'icone', ['M12 2.5A9.5 9.5 0 1 0 12 21.5A9.5 9.5 0 1 0 12 2.5', 'M9.2 9.3A2.9 2.9 0 1 1 13.4 11.9C12.4 12.4 12 13 12 14', 'M12 17.2V17.3'], 2);
const fermer = () => trait('0 0 24 24', 'icone', ['M6 6L18 18M18 6L6 18'], 2);

const plein = (fill, d) => h('path', { fill, d });
const tete = () => [
  plein('#f47b30', 'M58 18L92 50Q120 44 148 50L182 18L187 84C180 112 142 138 120 146C98 138 60 112 53 84Z'),
  plein('#fff3e8', 'M53 84C80 82 106 102 120 146C98 138 60 112 53 84ZM187 84C160 82 134 102 120 146C142 138 180 112 187 84Z'),
  plein('#2a1d16', 'M66 36L84 54L67 64ZM174 36L156 54L173 64Z'),
  h('circle', { cx: 93, cy: 84, r: 5.5, fill: '#2a1d16' }), h('circle', { cx: 147, cy: 84, r: 5.5, fill: '#2a1d16' }),
  h('ellipse', { cx: 120, cy: 139, rx: 9, ry: 7, fill: '#2a1d16' }),
  h('g', { fill: 'none', stroke: '#2a1d16', 'stroke-width': 4.5, 'stroke-linecap': 'round' }, h('circle', { cx: 92, cy: 85, r: 18 }), h('circle', { cx: 148, cy: 85, r: 18 }), h('path', { d: 'M110 82Q120 76 130 82' }))
];
const renard = () => h('svg', { viewBox: '40 10 190 236', role: 'img', 'aria-label': t('Un renard assis'), class: 'renard' },
  plein('#f47b30', 'M146 236C222 250 240 176 200 122C202 158 178 182 144 196Z'), plein('#fff3e8', 'M200 122C214 142 221 165 219 184C206 176 197 160 199 140Z'),
  plein('#f47b30', 'M120 116C82 138 68 192 74 240H166C172 192 158 138 120 116Z'), plein('#fff3e8', 'M120 138C100 162 100 206 120 236C140 206 140 162 120 138Z'),
  plein('#2a1d16', 'M74 240C74 228 106 228 108 240ZM132 240C134 228 166 228 166 240Z'),
  h('g', { transform: 'rotate(-10 104 204)' }, h('rect', { x: 66, y: 186, width: 82, height: 42, rx: 4, fill: '#ffffff', stroke: '#2a1d16', 'stroke-width': 3.5 }), h('path', { d: 'M76 198H106M76 207H106M76 216H98', stroke: '#2a1d16', 'stroke-width': 3, 'stroke-linecap': 'round' })),
  plein('#d9641f', 'M134 178Q152 184 150 206Q140 214 132 204Q136 194 128 188Z'), tete());

// ---- Composants ----
const bouton = (cls, texte, onclick, p) => h('button', { type: 'button', class: cls, onclick, ...p }, texte);
const champ = (valeur, saisir, p) => h('input', { type: 'text', class: 'champ', autocomplete: 'off', value: valeur, oninput: (e) => saisir(e.target.value), ...p });
const entree = (faire) => (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); faire(); } };
// Le second clic d'un double-clic ne compte pas : il sauterait une question.
const simple = (faire) => (e) => { if (!e || !(e.detail > 1)) faire(); };
// Un choix : [texte, choisi, action].
const choix = (label, liste) => h('div', { class: 'choix', role: 'group', 'aria-label': label }, liste.map(([texte, on, faire]) => bouton('puce', texte, faire, { 'aria-pressed': on })));
const ajout = (id, valeur, saisir, ajouter, p) => h('div', { class: 'ajout' }, champ(valeur, saisir, { id, onkeydown: entree(ajouter), ...p }), bouton('contour', t('Ajouter'), ajouter));
const case_ = (on, basculer, titre, detail) => h('label', { class: 'case survol' }, h('input', { type: 'checkbox', checked: on, onchange: basculer }), h('span', {}, h('strong', {}, titre), h('span', { class: 'doux' }, detail)));

// ---- Haut de page ----
function hautDePage(s, a) {
  const vu = s.step === 4 ? s.back : s.step;
  const avance = [s.max / 5, (ETAPES2.filter((x) => s.done.includes(x)).length + 1) / (ETAPES2.length + 1)];
  const onglet = (n, nom, p, ...contenu) => h('button', { type: 'button', class: s.step === n ? 'ici' : '', onclick: () => a.aller(n), 'aria-label': nom, ...p }, ...contenu);
  const etapes = ['Tes critères', 'Ta recherche'].map((nom, i) => {
    const n = i + 1;
    // Depuis les visites, facultatives, les jauges montrent ce qui est vraiment fait.
    const part = vu === 3 || n === vu ? Math.round(avance[i] * 100) : n < vu ? 100 : 0;
    return onglet(n, (en ? 'Step ' + n + ': ' : 'Étape ' + n + ' : ') + t(nom), { 'aria-current': s.step === n ? 'step' : null },
      String(n), h('span', { class: 'nom' }, '\u00a0 ' + t(nom)),
      h('span', { class: 'jauge', 'aria-hidden': 'true' }, h('span', { style: { width: part + '%' } })));
  });
  // Pas une étape obligatoire : ni numéro ni jauge.
  etapes.push(onglet(3, t('Tes visites'), { 'aria-current': s.step === 3 ? 'page' : null }, h('span', { class: 'entier' }, t('Tes visites')), h('span', { class: 'abrege' }, t('Visites'))));
  const theme = t(s.sombre ? 'Passer en mode clair' : 'Passer en mode sombre');
  return h('header', { class: s.step ? 'colle' : '' }, h('div', { class: 'barre' },
    s.step > 0 && h('button', { type: 'button', class: 'logo', onclick: () => a.aller(0), 'aria-label': t('Revenir au début') }, h('svg', { viewBox: '46 12 148 140', 'aria-hidden': 'true' }, tete())),
    s.step > 0 ? h('nav', { 'aria-label': t('Où tu en es') }, etapes) : h('span', { class: 'marque', lang: 'en', translate: 'no' }, 'Flair Nest'),
    h('div', { class: 'langues', role: 'group', 'aria-label': t('Langue') }, [['fr', 'Français'], ['en', 'English']].map(([l, nom]) => bouton('', l.toUpperCase(), () => a.langue(l), { lang: l, 'aria-label': nom, 'aria-pressed': (l === 'en') === en }))),
    h('button', { type: 'button', class: 'theme', onclick: a.theme, 'aria-label': theme, title: theme }, s.sombre ? soleil() : lune())));
}

// ---- Accueil ----
const FAQ = [
  ['Que fait l’outil exactement ?', ['Il visite les sites que tu choisis, comme Leboncoin, SeLoger, Bien’ici ou PAP, et ouvre chaque fiche. Il écarte ce qui ne correspond pas à tes critères, puis classe le reste dans un tableau : loyer, surface, quartier et points à vérifier.', 'Il peut recommencer chaque matin avec les nouvelles annonces.']],
  ['Qu’est-ce que je dois faire, moi ?', ['Répondre à 5 questions, copier un texte dans ton IA, puis répondre «\u00a0ok\u00a0» après chacune de ses étapes. D’autres réglages sont facultatifs.', 'Ensuite, tu choisis les annonces, tu appelles et tu visites. La page Tes visites, facultative et sans IA, t’aide à t’y préparer. L’outil ne contacte personne et ne paie rien à ta place.']],
  ['Comment la recherche peut-elle être autonome ?', ['C’est une IA qui la fait, sur ton propre compte. Nous recommandons d’utiliser Claude, selon nos tests.', 'Sans forfait payant, Jinka et les alertes gratuites des sites font une partie du travail.']],
  ['Quelles sont les limites ?', ['Seulement la location, pour l’instant. Une annonce absente des sites visités ne sera pas trouvée, et certains sites peuvent bloquer l’accès.', 'Les noms de quartiers viennent de l’Insee (2015) et du découpage officiel de Marseille. Les quartiers récents peuvent manquer.', 'La liste des communes et les quartiers ajoutés depuis viennent de l’Insee (2026).', 'Les noms de quartiers les plus courants, comme Wazemmes à Lille, ont été ajoutés pour dix villes d’après Wikipédia.', 'Tes réponses restent dans ton navigateur jusqu’à ce que tu copies le texte.']]
];
function video(s, a) {
  const l = en ? 'en' : 'fr', v = s.vid, duree = v.duree || 0;
  const evt = { ontimeupdate: (e) => a.vid({ temps: e.target.currentTime }), onloadedmetadata: (e) => a.vid({ duree: e.target.duration }), onplay: () => a.vid({ lit: true }), onpause: () => a.vid({ lit: false }), onended: a.finVideo, onerror: a.rateVideo };
  return h('div', { class: 'video' + (v.lit ? ' lit' : ''), id: 'cadre-video' },
    h('video', { id: 'video-' + l, src: 'video/presentation-' + l + '.mp4', poster: 'video/affiche-' + l + '.jpg', 'aria-label': t('Vidéo de présentation, sans son. Tu réponds à 5 questions, tu copies un texte dans ton IA, tu réponds «\u00a0ok\u00a0» après chaque étape et elle remplit ton tableau. Une page facultative t’aide à préparer tes visites.'), playsinline: true, muted: true, preload: 'none', onclick: v.on ? a.lirePause : null, ...evt }),
    !v.on && h('button', { type: 'button', class: 'lire', onclick: a.lireVideo, 'aria-label': t('Lire la vidéo de présentation') }, h('svg', { viewBox: '0 0 72 72', 'aria-hidden': 'true' }, h('circle', { cx: 36, cy: 36, r: 36, fill: '#2a1d16' }), plein('#fff3e8', 'M29 23L51 36L29 49Z'))),
    v.on && h('div', { class: 'commandes' },
      h('button', { type: 'button', id: 'lire-pause', onclick: a.lirePause, 'aria-label': t(v.lit ? 'Mettre la vidéo en pause' : 'Reprendre la vidéo') }, trait('0 0 24 24', 'icone', [v.lit ? 'M8.5 5V19M15.5 5V19' : 'M8 5L18.5 12L8 19Z'], 2.4)),
      h('input', { type: 'range', min: 0, max: 1000, step: 1, value: String(duree ? Math.round(v.temps / duree * 1000) : 0), 'aria-label': t('Avancement de la vidéo'), 'aria-valuetext': Math.round(v.temps || 0) + ' s', oninput: (e) => a.avancer(e.target.value / 1000) }),
      h('button', { type: 'button', onclick: a.pleinEcran, 'aria-label': t('Plein écran') }, trait('0 0 24 24', 'icone', ['M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15'], 2.2))));
}
const accueil = (s, a) => h('main', { key: 0, class: 'accueil' },
  renard(),
  h('h1', { tabindex: -1 }, t('Trouve ton logement sans éplucher les annonces')),
  h('p', { class: 'large' }, t('Réponds à 5 questions et copie un texte dans ton IA. Elle fait la recherche, et tu reçois un tableau des meilleures annonces.')),
  h('div', { class: 'actions' },
    bouton('plein grand', t(s.d.ville ? 'Reprendre mes critères' : 'Choisir mes critères'), () => a.aller(1)),
    s.d.ville && bouton('lien', t('Recommencer à zéro'), a.demanderZero, { id: 'zero', 'aria-expanded': !!s.effacer }),
    bouton('lien', t('Ouvrir une sauvegarde'), a.ouvrir)),
  s.d.ville && s.effacer && h('div', { class: 'pile14', role: 'group', 'aria-labelledby': 'effacer' },
    h('p', { id: 'effacer' }, t('Tes critères, ton avancement et ce que tu as écrit pour tes visites seront effacés.'), s.link && ' ' + t('Le lien de ton tableau aussi.')),
    h('div', { class: 'actions' }, bouton('contour', t('Tout effacer'), a.zero), bouton('contour', t('Garder ma recherche'), a.garderTout, { id: 'garder' }))),
  s.note && h('p', { role: 'status' }, t(s.note)),
  video(s, a),
  s.vid.rate && h('p', { role: 'status' }, t('La vidéo ne s’est pas chargée. Vérifie ta connexion, puis relance-la.')),
  h('div', { class: 'liste' }, FAQ.map(([q, paras], i) => {
    const on = s.faq === i;
    return h('div', { class: 'element' },
      h('button', { type: 'button', class: 'titre survol', onclick: () => a.maj({ faq: on ? -1 : i }), 'aria-expanded': on }, h('span', {}, t(q)), fleche(on)),
      on && h('div', { class: 'reponse' }, paras.map((p) => h('p', { class: 'large' }, t(p)))));
  })));

// ---- Tes critères ----
// 1 à 4 : les questions. 5 à 14 : les réglages facultatifs d'« Affiner ».
const QUESTIONS = [
  ['Quelle ville ?', ''],
  ['Quel budget ?', ''],
  ['Quelle taille ?', 'Plusieurs choix possibles. Un T2, c’est une chambre et un salon.'],
  ['Meublé ou vide ?', ''],
  ['Quels quartiers ?', ''],
  ['Des endroits à éviter ?', 'Les quartiers ou les rues où tu ne veux pas habiter. Deux ou trois suffisent.'],
  ['Qui emménage, et quand ?', ''],
  ['Les frais à l’entrée ?', ''],
  ['Quelle cuisine ?', ''],
  ['L’étage et l’énergie ?', 'Si l’annonce n’en parle pas, elle est gardée.'],
  ['Qu’est-ce que tu refuses ?', 'Un seul de ces points suffit à écarter une annonce.'],
  ['Qu’est-ce qui te ferait plaisir ?', 'Oui compte plus que Si possible. Aucune annonce n’est écartée.'],
  ['Des annonces récentes ?', 'Ces réglages conviennent à la plupart des recherches.'],
  ['Un filtre à toi ?', '']
];
const NOMS = ['Ville', 'Budget', 'Taille', 'Meublé ou vide', 'Quartiers', 'À éviter', 'Qui et quand', 'Frais d’entrée', 'Cuisine', 'Étage, énergie', 'Refus', 'Envies', 'Annonces', 'Filtre personnalisé'];
const nomsZones = (z) => z.map((x) => en ? t(x.t).replace(' district', '') : x.court).join(', ');
// Les quartiers choisis dans une ville, en quelques mots.
const resumeLieu = (d) => zonesDe(d.ville) ? [nomsZones(zonesChoisies(d)), d.libre.trim()].filter(Boolean).join(', ') || t('Toute la ville') : d.libre || t('Toute la ville');
// La question Ville ajoute une ville au lieu de changer la seule qu'il y a.
FN.enAjout = (s) => !!s.d.ville && (!!s.ajout || s.d.plus.length > 0);

// Le résumé affiché sur la ligne de chaque critère.
function resume(n, d) {
  const ls = (x) => x.map(t).join(', '), ou = en ? ' or ' : ' ou ', bas = (x) => t(x).toLowerCase(), si = en ? ' if possible' : ' si possible';
  const argent = (v) => en ? '€' + FN.grouper(v, ',') : FN.euro(v);
  const envie = (v) => ls(ENVIES.filter((x) => d.envies[x] === v));
  switch (n) {
    case 1: return FN.lieux(d).map((x) => x.ville).join(', ');
    case 2: return argent(d.loyer) + (en ? ' per month' : ' par mois');
    case 3: return d.types.map(t).join(ou) + ', ' + d.surface.replace(/[.,]$/, '') + ' m² minimum';
    case 4: return t(d.meuble);
    case 5: return d.plus.length ? FN.lieux(d).map((x) => x.ville + (en ? ': ' : '\u00a0: ') + resumeLieu(x)).join(en ? '; ' : ' ; ') : resumeLieu(d);
    case 6: return d.eviter.join(', ') || t('Rien');
    case 7: return [d.pers && t(d.pers) + (en ? (d.pers === '1' ? ' person' : ' people') : d.pers === '1' ? ' personne' : ' personnes'), d.animal === 'Oui' && t('avec un animal'), /^\s*\d/.test(d.date) ? (en ? 'by ' : 'avant le ') + d.date : d.date.trim()].filter(Boolean).join(', ').replace(/^./, (c) => c.toUpperCase()) || t('Non précisé');
    case 8: return d.entree ? argent(d.entree) + ' maximum' : t('Pas de limite');
    case 9: return t(d.cuisine);
    case 10: return [d.rdc === 'Non' && (en ? 'no ground floor' : 'pas de rez-de-chaussée'), d.asc === '0' ? (en ? 'lift needed from floor 1' : 'ascenseur dès le 1er étage') : d.asc !== 'Peu importe' && (en ? 'lift needed above floor ' + d.asc : 'ascenseur au-dessus du ' + FN.ordinal(d.asc)), d.dpe.length && (en ? 'no energy rating ' : 'pas de DPE ') + d.dpe.join(ou)].filter(Boolean).join(', ').replace(/^./, (c) => c.toUpperCase()) || t('Peu importe');
    case 11: return ls(FN.refus(d)) || t('Rien');
    case 12: return [envie('Souhait'), envie('Bonus') && envie('Bonus') + si].filter(Boolean).join(', ') || t('Pas de préférence');
    case 13: return en ? 'Under ' + FN.jours(d) + ' days old, at least ' + FN.photos(d) + ' photos' : 'Moins de ' + FN.jours(d) + ' jours, ' + FN.photos(d) + ' photos au moins';
    default: return d.perso.map((x) => x.t + (x.v === 'Obligatoire' ? '' : si)).join(', ') || t('Rien');
  }
}
// Ce qui manque pour valider un critère, ou une chaîne vide.
FN.manque = (n, d) => n === 1 && !d.ville ? 'Choisis une ville' : n === 2 && !Number(FN.entier(d.loyer)) ? 'Indique un loyer' : n === 3 && !(d.types.length && d.surface) ? 'Choisis un type et une surface' : n === 13 && d.jours && !Number(d.jours) ? 'Indique au moins 1 jour' : '';

// Une liste qui n'a pas pu se charger est redemandée à la frappe suivante.
const reessai = (s) => ({ communes: s.communes === 'absent' ? '' : s.communes, postaux: s.postaux === 'absent' ? '' : s.postaux });
const lienAjout = (a) => h('div', {}, bouton('lien', t('Ajouter une ville'), a.ajouterVille));
function qVille(s, a) {
  const d = s.d, ajout = FN.enAjout(s), lieux = FN.lieux(d), prises = ajout ? lieux.map((x) => x.ville) : [], texte = s.city ?? (ajout ? '' : d.ville), repos = !texte.trim() || !ajout && texte === d.ville;
  const attend = !repos && (s.communes === 'attente' || (FN.chercheCode(texte) && s.postaux === 'attente'));
  const plusieurs = !repos && !attend && FN.plusieursVilles(texte), trouvees = repos ? ['Marseille', 'Paris', 'Lyon'].map((nom) => ({ nom })) : plusieurs ? [] : FN.chercherVilles(texte);
  const region = !repos && (plusieurs ? !!plusieurs.region : FN.estRegion(texte)), noms = trouvees.filter((x) => !prises.includes(x.ville || x.nom) && !(region && x.genre)), place = FN.VILLES_MAX - prises.length;
  // Chaque ligne : nom affiché, précision, villes à garder.
  const lignes = noms.map(({ nom, ville, dep, zones, note, genre, libre }) => {
    const z = zonesDe(nom);
    if (genre === 'quartier') return [nom, (en ? 'Area, ' : 'Quartier, ') + ville, [{ ville, zones }]];
    if (genre) return [nom, (en ? 'Former town, now ' : 'Ancienne commune, maintenant ') + ville, [{ ville, zones, libre }]];
    if (note) return [nom, t(note), [{ ville: nom, zones }]];
    return [nom, z ? t(estArr(nom) ? z.filter((x) => x.code).length + ' arrondissements' : z.flatMap((x) => x.noms).length + ' quartiers') : dep, [{ ville: nom }]];
  });
  const neuves = plusieurs && plusieurs.filter((x) => !prises.includes(x.ville));
  if (neuves && neuves.length) lignes.push([neuves.slice(0, place).map((x) => x.ville).join(', '), t('Choisir'), neuves.slice(0, place)]);
  // Un nom qui n'est pas dans la liste reste toujours utilisable. Un nombre ou une région n'est pas une ville.
  else if (!repos && !trouvees.some((x) => x.exact) && !attend && !region && !plusieurs && !/^[\d\s]*$/.test(texte)) lignes.push([texte.trim(), t('Utiliser cette ville'), [{ ville: texte.trim() }]]);
  // Une ville seulement ressemblante n'est jamais choisie d'office : Entrée mène à la proposition.
  // Pareil quand un quartier existe dans plusieurs villes, ou porte le nom d'une petite commune (Vieux-Port).
  const proche = !repos && noms[0] && noms[0].proche, hesite = proche || region || !repos && noms.length > 1 && (noms[0].genre ? noms[1].exact : noms[0].exact && !FN.VILLES.includes(noms[0].nom) && noms.some((x) => x.genre === 'quartier' && x.exact)), dernier = noms[0] && noms[0].dernier;
  const etiquettes = ajout && h('div', { class: 'choix' }, lieux.map((x, i) => bouton('etiquette', [h('span', {}, x.ville), croix()], () => a.retirerVille(i), { 'aria-label': retirer(x.ville) })));
  if (place < 1) return h('div', { class: 'pile14' }, etiquettes, h('p', { class: 'doux' }, t('3 villes au maximum. Retires-en une pour en changer.')));
  return h('div', { class: 'pile14' }, etiquettes, ajout && h('label', { for: 'ville3' }, t('Une autre ville')),
    champ(texte, (v) => a.maj({ city: v, ...reessai(s) }), { id: 'ville3', 'aria-label': t('Ta ville'), placeholder: t('Commence à taper, par exemple Mars'), onkeydown: entree(() => { if (hesite) a.viser('ville-proche'); else if (!repos && lignes[0]) a.villes(lignes[0][2]); }) }),
    region && h('p', { class: 'doux', role: 'status' }, t('Choisis des villes, pas une région ni un département. Tu peux en mettre 3.')),
    neuves && neuves.length > place && h('p', { class: 'doux', role: 'status' }, t('3 villes au maximum : les premières sont gardées.')),
    !repos && !region && !lignes.length && trouvees.length + (plusieurs ? 1 : 0) > 0 && h('p', { class: 'doux', role: 'status' }, t('Cette ville est déjà dans ta recherche.')),
    attend && !lignes.length && h('p', { class: 'doux', role: 'status' }, t('La liste des villes se charge.')),
    !repos && !attend && !lignes.length && !region && !trouvees.length && !plusieurs && h('p', { class: 'doux', role: 'status' }, t(s.postaux === 'absent' || s.communes === 'absent' ? 'La liste des codes postaux ne s’est pas chargée. Tape le nom de la ville.' : 'Aucune ville avec ce code postal.')),
    proche && h('p', { class: 'doux' }, t('Tu voulais dire')),
    dernier && h('p', { class: 'doux', role: 'status' }, en ? noms[0].nom + ' only has districts 1 to ' + dernier + '.' : noms[0].nom + ' a seulement les arrondissements 1 à ' + dernier + '.'),
    h('div', { class: 'villes' },
      lignes.map(([nom, note, l], i) => bouton('survol', [h('span', {}, nom), h('span', { class: 'doux' }, note)], () => a.villes(l), { id: hesite && !i ? 'ville-proche' : null, 'aria-pressed': l.length === 1 && l[0].ville === d.ville && (l[0].zones || []).every((x) => d.zones.includes(x)) })),
      repos && bouton('survol doux', '...', () => a.viser('ville3', true), { 'aria-label': t('… et toutes les autres villes, tape la tienne') })),
    repos && d.ville && !ajout && lienAjout(a));
}
const deroulant = (s, a, titre, contenu, ouvert = !!s.zo, cle = true) => h('div', { class: 'cadre' },
  h('button', { type: 'button', class: 'deroule', onclick: () => a.maj({ zo: ouvert ? false : cle, zq: '' }), 'aria-expanded': ouvert }, h('span', {}, titre), fleche(ouvert)),
  ouvert && h('div', { class: 'contenu' },
    h('input', { type: 'text', class: 'filtre', autocomplete: 'off', value: s.zq, 'aria-label': t('Chercher un quartier'), placeholder: t('Chercher un quartier'), oninput: (e) => a.maj({ zq: e.target.value }) }),
    contenu.length ? null : h('p', { class: 'aucun' }, t('Aucun quartier à ce nom dans la liste.')),
    h('div', { class: 'defile', tabindex: -1 }, contenu)));

function qQuartiers(s, a) {
  const l = FN.lieux(s.d), ajouter = l.length > 0 && l.length < FN.VILLES_MAX && lienAjout(a);
  if (l.length < 2) return h('div', { class: 'pile22' }, quartiersDe(s, a, s.d, 0), ajouter);
  return h('div', { class: 'pile26' }, l.map((x, i) => h('div', { class: 'pile14', role: 'group', 'aria-label': x.ville, key: x.ville }, h('strong', {}, x.ville), quartiersDe(s, a, x, i))), ajouter);
}
// Les quartiers d'une ville. s.zo dit quelle liste est ouverte : true pour la première, sinon son numéro.
function quartiersDe(s, a, d, i) {
  const Z = zonesDe(d.ville), id = 'libre3' + (i || ''), rang = i || true, ouvert = s.zo === rang, zq = FN.cle(ouvert ? s.zq : '');
  if (!Z) return h('div', { class: 'pile14' }, h('label', { for: id }, t('Tes quartiers, séparés par une virgule')), champ(d.libre, (v) => a.lieu(i, { libre: v }), { id, placeholder: t('Laisse vide pour toute la ville') }));
  const choisies = zonesChoisies(d), libre = d.libre.trim();
  return h('div', { class: 'pile22' }, deroulant(s, a, choisies.length ? nomsZones(choisies) + (estArr(d.ville) && !en && choisies.every((z) => z.code) ? ' arr.' : '') : t(!libre ? 'Toute la ville' : estArr(d.ville) ? 'Arrondissements' : 'Quartiers'), [
    ...(zq ? [] : [case_(!choisies.length && !libre, () => a.lieu(i, { zones: [], libre: '' }), t('Toute la ville'), '')]),
    ...Z.filter((z) => !zq || FN.cle(z.t + ' ' + z.code + ' ' + z.noms.join(' ')).includes(zq)).map((z) => case_(d.zones.includes(z.id), () => a.basculerZone(i, z.id), t(z.t), z.code ? z.code + ' : ' + z.noms.join(', ') : z.reste))
  ], ouvert, rang),
    h('div', { class: 'pile8' }, h('label', { for: id }, t('Un quartier absent de la liste')), champ(d.libre, (v) => a.lieu(i, { libre: v }), { id })));
}
function qEviter(s, a) {
  const d = s.d, l = FN.lieux(d), Z = l.some((x) => zonesDe(x.ville)), zq = FN.cle(s.zq), connus = l.flatMap((x) => zonesDe(x.ville) || []).flatMap((z) => z.noms);
  // Les noms sans arrondissement vont ensemble, après les autres. Avec plusieurs villes, chaque titre dit laquelle.
  const groupes = l.flatMap((x) => {
    const choisies = FN.zonesOfficielles(x), source = choisies.length ? choisies : zonesDe(x.ville) || [], plats = [...new Set(source.filter((z) => z.plat).flatMap((z) => z.noms))], autres = source.filter((z) => !z.plat), devant = l.length > 1 ? x.ville + ', ' : '';
    return [...autres.map((z) => ({ t: devant + t(z.t), noms: z.noms })), { t: autres.length ? devant + t('Noms courants') : l.length > 1 ? x.ville : '', noms: plats }];
  })
    .map((z) => ({ t: z.t, noms: z.noms.filter((x) => !zq || FN.cle(x).includes(zq)) })).filter((z) => z.noms.length);
  return h('div', { class: 'pile22' },
    Z && deroulant(s, a, d.eviter.filter((x) => connus.includes(x)).join(', ') || t('Quartiers à éviter'),
      groupes.map((g) => h('div', { class: 'groupe' }, g.t && h('strong', {}, g.t), choix(g.t || t('Quartiers à éviter'), g.noms.map((x) => [x, d.eviter.includes(x), () => a.basculer('eviter', x)]))))),
    h('div', { class: 'pile8' }, h('label', { for: 'mot3' }, t('Ou ajoute un nom : une rue, une cité, une place')), ajout('mot3', s.word, (v) => a.maj({ word: v }), a.ajouterNom, { placeholder: 'Rue de Rome' })),
    h('div', { class: 'choix' }, d.eviter.filter((x) => !connus.includes(x)).map((x) => bouton('etiquette', [h('span', {}, x), croix()], () => { a.basculer('eviter', x); a.viser('mot3'); }, { 'aria-label': retirer(x) }))),
    h('div', { class: 'pile10' }, h('span', { class: 'gras' }, t('Que faire des annonces situées là ?')), choix(t('Que faire des annonces situées là ?'), CHOIX.mode.map(([v, x]) => [t(x), d.mode === v, () => a.d({ mode: v })])),
      h('p', { class: 'doux' }, t(d.mode === 'ecarter' ? 'Tu pourras les retrouver dans les annonces écartées.' : 'L’avertissement sera noté dans la colonne À vérifier.'))),
    avertir(6, d));
}
const avertir = (n, d) => FN.alertes(n, d).map((x) => h('p', { class: 'alerte', role: 'status' }, t(x)));
// Le dépôt de garantie est limité à un mois de loyer sans les charges en vide, deux en meublé.
function depot(d) {
  if (!d.loyer) return null;
  const m = Number(FN.entier(d.loyer)), prix = (v) => en ? '€' + FN.grouper(v, ',') : euro(v);
  return h('p', { class: 'doux' }, en ? 'The deposit is limited to one month’s rent without charges if unfurnished, two if furnished. With ' + prix(m) + ' including charges, it stays under ' + prix(m) + ' or ' + prix(2 * m) + '. Agency fees come on top.' : 'Le dépôt est limité à un mois de loyer hors charges en vide, deux en meublé. Avec ' + prix(m) + ' charges comprises, il reste donc sous ' + prix(m) + ' ou ' + prix(2 * m) + '. Les frais d’agence s’ajoutent.');
}
function qSimple(s, a) {
  const d = s.d;
  const texte = (k, label, p, unite) => h('div', { class: 'pile10' }, h('label', { for: 'r-' + k }, t(label)), h('div', { class: 'mesure' }, champ(s.brut[k] ?? d[k], (v) => FN.NOMBRES.includes(k) ? a.nombre(k, v) : a.d({ [k]: v }), { id: 'r-' + k, class: 'champ ' + (unite ? 'court' : 'moyen'), inputmode: unite ? 'numeric' : 'text', ...(FN.NOMBRES.includes(k) && { onchange: () => a.finNombre(k) }), ...p }), unite && h('span', {}, t(unite))),
    s.plage[k] && h('p', { class: 'doux', role: 'status' }, t(k === 'surface' || k === 'photos' ? 'D’une fourchette, seul le plus petit nombre est gardé.' : 'D’une fourchette, seul le plus grand nombre est gardé.')));
  const groupe = (label, liste) => h('div', { class: 'pile10' }, label && h('span', { class: 'gras' }, t(label)), choix(t(label || 'Réponses'), liste));
  const un = (k, label) => groupe(label, CHOIX[k].map((x) => { const [v, nom] = Array.isArray(x) ? x : [x, x]; return [t(nom), d[k] === v, () => a.d({ [k]: k === 'pers' && d[k] === v ? '' : v })]; }));
  const plusieurs = (k, label, sans = []) => groupe(label, CHOIX[k].filter((x) => !sans.includes(x)).map((x) => [t(x), d[k].includes(x), () => a.d({ [k]: CHOIX[k].filter((y) => (y === x) !== d[k].includes(y)) })]));
  return h('div', { class: 'pile26 marge' }, {
    2: () => [texte('loyer', 'Loyer maximum, charges comprises', {}, '€ par mois')],
    3: () => [plusieurs('types', 'Type'), texte('surface', 'Surface minimum', {}, 'm²'), FN.enColoc(d) && h('p', { class: 'doux' }, t('En colocation, le loyer et la surface sont ceux de ta chambre.'))],
    4: () => [un('meuble', '')],
    7: () => [un('pers', 'Vous serez'), un('animal', 'Un animal ?'), texte('date', 'Entrée au plus tard le', { placeholder: t('JJ/MM/AAAA') })],
    8: () => [texte('entree', 'Dépôt de garantie et frais d’agence, au maximum', { placeholder: t('Libre') }, '€'), depot(d)],
    9: () => [un('cuisine', '')],
    10: () => [un('rdc', 'Un rez-de-chaussée, ça te va ?'), un('asc', 'Sans ascenseur, tu montes jusqu’au'), plusieurs('dpe', 'Étiquettes énergie (DPE) à écarter')],
    11: () => [plusieurs('refus', '', FN.enColoc(d) ? ['Colocation'] : [])],
    12: () => ENVIES.map((x) => h('div', { class: 'rangee' }, h('span', { class: 'gras' }, t(x)), choix(t(x), CHOIX.envie.map(([v, nom]) => [t(nom), (d.envies[x] || 'Non') === v, () => a.d({ envies: { ...d.envies, [x]: v } })])))),
    13: () => [texte('jours', 'Mise à jour il y a moins de', {}, 'jours'), texte('photos', 'Avec au moins', {}, 'photos')]
  }[s.edit](), avertir(s.edit, d));
}
const EXEMPLES = ['Fibre', 'Vue mer', 'Dernier étage', 'Baignoire', 'Climatisation', 'Double vitrage'];
function qPerso(s, a) {
  const d = s.d, exemples = EXEMPLES.filter((x) => !d.perso.some((y) => [flat(x), flat(FN.EN[x])].includes(flat(y.t))));
  return h('div', { class: 'pile18' },
    ajout('perso3', s.persoWord, (v) => a.maj({ persoWord: v }), a.ajouterFiltre, { 'aria-label': t('Ton filtre'), placeholder: t('Ton filtre') }),
    exemples.length > 0 && h('div', { class: 'choix centre', role: 'group', 'aria-label': t('Par exemple :') }, h('span', { class: 'doux' }, t('Par exemple :')), exemples.map((x) => bouton('puce', t(x), () => a.d({ perso: [...d.perso, { t: t(x), v: 'Obligatoire' }] })))),
    d.perso.map((x) => h('div', { class: 'rangee', key: x.t }, h('span', { class: 'gras nom' }, x.t),
      h('div', { class: 'choix' }, choix(x.t, CHOIX.perso.map((v) => [t(v), x.v === v, () => a.d({ perso: d.perso.map((y) => y === x ? { ...y, v } : y) })])),
        bouton('retirer', croix(), () => { a.d({ perso: d.perso.filter((y) => y !== x) }); a.viser('perso3'); }, { 'aria-label': retirer(x.t) })))));
}
// Le tableau existe déjà et les critères ont bougé depuis : l'IA ne le sait pas.
const tableauAncien = (s, a) => FN.aChange(s) && h('div', { class: 'pile8' }, h('p', { role: 'status' }, t('Tes critères ont changé, mais pas ceux de ton tableau.')),
  h('p', {}, t('Dis à ton IA ce qui change, par exemple : «\u00a0Change un critère : loyer maximum 1\u00a0300\u00a0€ au lieu de 1\u00a0200\u00a0€.\u00a0»')),
  bouton('contour', t('Mon tableau est à jour'), a.tableauAJour));
function criteres(s, a) {
  const d = s.d, { max, edit } = s, Z = zonesDe(d.ville), multi = d.plus.length > 0;
  const manque = FN.manque(edit, d), pose = edit === max && max < 5;
  const suite = manque || (pose && max < 4 || edit === 5 && max < 5 ? 'Suivant' : pose ? 'Terminer mes critères' : 'Enregistrer');
  const rangee = (n) => {
    const i = n - 1, ouvert = edit === n, m = FN.manque(n, d), nom = n === 1 && multi ? 'Villes' : n === 5 && !multi && estArr(d.ville) ? 'Arrondissements' : NOMS[i];
    if (!ouvert) return h('div', { class: 'element', id: 'critere-' + n }, h('button', { type: 'button', class: 'critere survol', onclick: () => a.critere(n), 'aria-expanded': false },
      h('span', { class: 'doux' }, t(nom)), h('span', { class: 'valeur' + (m && n < max ? ' alerte' : '') }, m || n === max && max < 5 ? t('À compléter') : resume(n, d)), fleche()));
    const q = n === 1 && FN.enAjout(s) ? t('Quelles villes ?') : n === 5 && !multi ? (en ? (estArr(d.ville) ? 'Which districts in ' : 'Which areas in ') + d.ville + '?' : (estArr(d.ville) ? 'Quels arrondissements à ' : 'Quels quartiers à ') + d.ville + ' ?') : t(QUESTIONS[i][0]);
    const aide = n === 5 && !Z && !multi ? 'La liste n’existe pas encore pour cette ville.' : QUESTIONS[i][1];
    return h('div', { class: 'element', id: 'critere-' + n }, h('section', { class: 'question' },
      h('div', { class: 'pile8' }, h('h2', { tabindex: -1 }, !pose ? h('button', { type: 'button', class: 'survol', onclick: a.replier, 'aria-expanded': true }, h('span', {}, q), fleche(true)) : h('span', {}, q)), aide && h('p', {}, t(aide))),
      n === 1 ? qVille(s, a) : n === 5 ? qQuartiers(s, a) : n === 6 ? qEviter(s, a) : n === 14 ? qPerso(s, a) : qSimple(s, a),
      bouton('plein', t(suite), simple(a.suite), { disabled: !!manque })));
  };
  const numeros = (a1, b1) => Array.from({ length: b1 - a1 + 1 }, (_, i) => a1 + i);
  return h('main', { key: 1 }, h('h1', { tabindex: -1 }, t('Tes critères')), s.note && h('p', { role: 'status' }, t(s.note)),
    h('div', { class: 'liste' }, [1, 5, 2, 3, 4].slice(0, max === 1 ? 1 : max + 1).map(rangee)),
    max === 5 && !edit && tableauAncien(s, a),
    max === 5 && !edit && bouton('plein grand', t('Préparer ma recherche'), a.valider),
    max === 5 && h('section', {}, h('h2', { class: 'affiner' }, t('Affiner'), h('span', { class: 'doux' }, t('facultatif'))), h('div', { class: 'liste' }, numeros(6, 14).map(rangee))));
}

// ---- Ta recherche, Tes visites, Aide ----
// p : numéro du texte à copier. a : avant le texte. b : après. dire : phrase à dire à son IA.
// sites, save, docs, message, coches, points : contenu en plus.
const RECHERCHE = [{ titre: '', items: [
  ['a0', 'Prépare ton IA', { a: ['Choisis une IA capable d’ouvrir des sites et de modifier un tableau. D’après nos tests, nous recommandons Claude, avec un forfait payant. Nous l’avons testé avec le forfait Pro.', 'Accepte quand elle demande l’accès au navigateur et au tableur.'] }],
  ['as', 'Choisis tes sites', { sites: 1, a: ['Les annonces viendront de ces sites. Ils sont gratuits pour les locataires et couvrent toute la France.'] }],
  ['a1', 'Lance ta recherche', { p: 1, a: ['Colle ce texte dans une nouvelle conversation avec ton IA. Tes réponses sont dedans.'], b: ['Ton IA avance en 5 étapes, une par réponse. Réponds « ok » après chacune.', 'À l’étape 3, ton IA te présente des quartiers avec son avis. Dis-lui lesquels garder et lesquels écarter, puis réponds «\u00a0ok\u00a0».', 'Ton « ok » à l’étape 4 programme le passage du matin.', 'Conversation perdue ? Ouvres-en une nouvelle et colle seulement le lien de ton tableau.'] }]
] }, { titre: '', items: [
  ['e9', 'Sauvegarder ma recherche', { save: 1, a: ['Le fichier contient tes critères, ton avancement et ce que tu as écrit ou coché pour tes visites. Range-le où tu veux, puis ouvre-le ici pour reprendre, même sur un autre appareil.'] }]
] }];
const VISITES = [{ titre: '', items: [
  ['v1', 'Prépare ton dossier', { docs: 1, a: ['À faire une seule fois, avant de contacter quelqu’un.'], b: ['Envoie ton dossier avant la visite seulement à une agence dont tu as vérifié le nom, l’adresse et le site. À un particulier, aucun document avant la visite.'] }],
  ['v2', 'Écris à l’annonceur', { message: 1, a: ['Tous les champs sont facultatifs.'], b: ['Ne paie rien pour réserver une visite ou le logement.'] }],
  ['v3', 'Pendant la visite', { coches: 1, b: ['Ne signe rien et ne paie rien pendant la visite.'] }],
  ['v4', 'Signes d’arnaque', { points: [['', ['Un loyer très bas pour le secteur', 'De l’argent demandé avant la signature du bail', 'Un propriétaire absent ou à l’étranger', 'Des textes et des photos incohérents, ou repris ailleurs', 'Une adresse floue', 'Une pression pour aller vite', 'Des documents demandés par un particulier avant la visite']]], b: ['Ne paie jamais avant d’avoir signé le bail.'] }],
  ['v5', 'Avant de signer', { points: [
    ['Dans le bail', ['Loyer, charges, dépôt de garantie, honoraires, surface, date d’entrée, durée, vide ou meublé : comme dans l’annonce', 'Aucune clause interdite ou inhabituelle', 'Aucun document qui doit être joint ne manque', 'Ce qui est à corriger est corrigé avant de signer']],
    ['Le jour des clés', ['Assurance habitation', 'Sommes à payer', 'État des lieux pièce par pièce, avec des photos datées', 'Relevés des compteurs', 'Nombre de clés', 'Comment signaler dans les 10 jours un défaut oublié']]
  ], b: ['Un doute ? L’ADIL de ton département conseille gratuitement.'] }]
] }];
const COPIE = 'Copie le texte et colle-le dans une nouvelle conversation avec ton IA.';
const AIDE = [{ titre: 'Ta recherche', items: [
  ['e5', 'Je veux changer un critère', { dire: '«\u00a0Change un critère : loyer maximum 1\u00a0300\u00a0€ au lieu de 1\u00a0200\u00a0€.\u00a0»', b: ['Les annonces déjà trouvées sont revues, rien n’est supprimé.'] }],
  ['e6', 'Je veux changer de sites', { dire: '«\u00a0Change mes sites : ajoute Orpi et retire PAP.\u00a0»' }],
  ['e10', 'Je ne trouve pas assez d’annonces', { dire: '«\u00a0Je ne trouve pas assez d’annonces.\u00a0»', b: ['Tu vois quel critère bloque le plus et ce que tu gagnes en l’assouplissant.'] }],
  ['e7', 'Les annonces proposées ne me vont pas', { dire: '«\u00a0Les annonces ne me vont pas : elles sont trop loin du métro.\u00a0»', b: ['Rien n’est corrigé sans ton accord.'] }],
  ['e8', 'Un site ou le tableau ne marche plus', { dire: '«\u00a0Quelque chose ne marche plus : SeLoger ne donne plus rien.\u00a0»', b: ['La cause est cherchée d’abord. Rien n’est réparé sans ton accord.'] }],
  ['e11', 'J’ai perdu ma conversation', { a: ['Ouvre une nouvelle conversation et colle seulement le lien de ton tableau. Ton IA te dit où tu en es, puis attend ton «\u00a0ok\u00a0».'], lien: 1 }],
  ['e12', 'Ma recherche consomme trop', { a: ['Ouvre une nouvelle conversation pour chaque passage et donne seulement le lien du tableau. Pour lire moins de sites, dis :'], dire: '«\u00a0Change mes sites : garde seulement Leboncoin et PAP.\u00a0»' }],
  ['e13', 'Je veux arrêter les passages du matin', { a: ['Dans la conversation où tu les as programmés, écris :'], dire: '«\u00a0Arrête la recherche de chaque matin.\u00a0»', b: ['Ton tableau et tes annonces restent en place.'] }]
] }, { titre: 'Tes visites', items: [
  ['e14', 'On me demande de l’argent ou un document', { p: 16, a: [COPIE], b: ['En attendant, n’envoie rien et ne paie rien.'] }],
  ['e15', 'Mon dossier est refusé', { p: 17, a: [COPIE] }]
] }];
FN.LISTES = { 2: RECHERCHE, 3: VISITES, 4: AIDE };
// En bas de la page Aide : les repères de la ville et leurs sources, à citer.
const REPERES = [
  'Le texte de ta recherche contient des repères chiffrés sur ta ville, quand elle est dans la liste.',
  'Sources de ces repères. Loyers : estimations ANIL, à partir des données du Groupe SeLoger et de leboncoin (2025). Zone tendue : ministère du Logement (décret du 22/12/2025). Loyers payés : observatoires locaux des loyers (2024 ou 2025). DPE : Ademe (données au 23/12/2026). Frais d’agence et préavis : Service Public (2026). Zone APL : ministère du Logement. Fibre : Arcep (3e trimestre 2026). Équipements 2025, trajets et logements 2023 : Insee. Délinquance enregistrée 2025 : SSMSI, ministère de l’Intérieur.'
];
FN.ouvertPar = (s) => s.open ?? (s.step === 2 ? ETAPES2 : []).find((x) => !s.done.includes(x)) ?? 'aucun';

function choixSites(s, a) {
  const d = s.d;
  return [h('div', { class: 'cadre' },
    SITES.map(([id, nom, , quoi]) => case_(d.sites.includes(id), () => a.basculer('sites', id), nom, t(quoi))),
    h('div', {}, d.autres.map((x) => h('div', { class: 'autre' }, h('span', { class: 'nom' }, h('strong', {}, x), PAYANTS.some((p) => flat(x).replace(/[^a-z0-9]/g, '').includes(p)) && h('span', { class: 'alerte' }, t('Ce site fait payer les locataires.'))),
      bouton('retirer', croix(), () => { a.basculer('autres', x); a.viser('site3'); }, { 'aria-label': retirer(x) })))),
    ajout('site3', s.siteWord, (v) => a.maj({ siteWord: v }), a.ajouterSite, { 'aria-label': t('Un autre site'), placeholder: t('Un autre site') })),
  !mesSites(d).length && h('p', { class: 'alerte' }, t('Choisis au moins un site.')),
  h('p', { class: 'doux' }, t('Leboncoin et PAP vendent des options aux locataires. Elles sont facultatives, tu peux candidater sans.'))];
}
const DEMANDES = { 16: 'Écris ce qu’on te demande', situation: 'Ajoute ta situation' };
// Ce qui manque pour copier un texte complet : [bouton, ce qu'il fait], ou rien.
function manqueTexte(s, a, id, n) {
  const p = FN.prompt(n), k = FN.cleExtra(n);
  if (p.t.includes('#FICHE#') && FN.incomplet(s.d)) return ['Complète tes critères', a.completer];
  if (p.t.includes('#SITES#') && !mesSites(s.d).length) return ['Choisis tes sites', () => a.element('as')];
  if (p.ask && !(s.ex[k] || '').trim()) return [DEMANDES[k], () => a.viser('x-' + id)];
  return null;
}
// Les chiffres de la ville arrivent dans un fichier à part : le dire s'ils manquent.
function etatReperes(s, a) {
  const deps = FN.lieux(s.d).map((l) => FN.depDe(l.ville)).filter((dep) => dep && !(FN.REPERES && FN.REPERES[dep])).map((dep) => s.reperes[dep]);
  const x = s.communes === 'absent' || deps.includes('absent') ? 'absent' : deps.includes('attente') || s.communes === 'attente' && s.d.ville ? 'attente' : '';
  if (x === 'attente') return h('p', { class: 'doux', role: 'status' }, t('Les chiffres de ta ville se chargent. Attends un instant avant de copier.'));
  return x === 'absent' && h('div', { class: 'actions serre' }, h('p', { role: 'status' }, t('Les chiffres de ta ville ne se sont pas chargés. Tu peux copier le texte sans eux.')), bouton('lien', t('Recharger les chiffres'), a.rechargerReperes));
}
function texteACopier(s, a, id, n) {
  const manque = manqueTexte(s, a, id, n), bloque = !!manque, corps = FN.texteDe(n, s.d, s.ex, s.lang), vu = !!s.bodies[id];
  return [n === 1 && etatReperes(s, a), h('div', { class: 'actions serre' },
    bouton('plein', t(bloque ? manque[0] : s.copied === id ? 'Copié' : 'Copier le texte'), bloque ? manque[1] : () => a.copier(id, corps), { id: 'copier-' + id, 'aria-disabled': bloque, 'aria-live': 'polite' }),
    bouton('lien', t(vu ? 'Cacher le texte' : 'Voir le texte'), () => a.maj({ bodies: { ...s.bodies, [id]: !vu } }), { 'aria-expanded': vu })),
  vu && h('pre', { tabindex: 0, lang: 'fr', 'aria-label': t('Texte à copier') }, corps)];
}
const lienVers = (href, texte) => h('a', { href, rel: 'noopener noreferrer' }, texte);
const documents = () => [
  h('p', {}, t('Pars de ce modèle : la liste des pièces à cocher et une présentation à compléter.')),
  h('a', { class: 'contour', href: 'modele/Dossier-de-location.docx', download: 'Dossier-de-location.docx' }, t('Télécharger le modèle Word')),
  h('p', {}, t('Range tes pièces dans') + ' ', lienVers('https://www.dossierfacile.logement.gouv.fr', 'DossierFacile'), t('. Sans garant, teste') + ' ', lienVers('https://www.visale.fr', 'Visale'), t('. Relevé de compte et carte Vitale sont interdits :') + ' ', lienVers('https://www.service-public.gouv.fr/particuliers/vosdroits/F1169', t('liste des pièces autorisées')), '.')];

// Un champ d'une réponse gardée dans ex.
const reponse = (s, a, id, k, label, exemple) => h('div', { class: 'pile8' }, h('label', { for: id }, t(label)), champ(s.ex[k] || '', (v) => a.maj({ ex: { ...s.ex, [k]: v }, copied: '' }), { id, placeholder: exemple && t(exemple) }));
function messageAnnonceur(s, a, id) {
  const texte = FN.message(s.ex);
  return [
    reponse(s, a, 'm-prenom', 'prenom', 'Prénom'),
    reponse(s, a, 'm-situation', 'situation', 'Ta situation', 'En CDI, avec un garant'),
    reponse(s, a, 'm-dispo', 'dispo', 'Tes disponibilités pour visiter', 'Samedi matin'),
    reponse(s, a, 'm-lien', 'lien', 'L’annonce ou son lien', 'Colle le lien'),
    en && h('p', { class: 'doux' }, t('Le message est toujours en français.')),
    h('pre', { tabindex: 0, lang: 'fr', 'aria-label': t('Message à l’annonceur') }, texte),
    h('div', {}, bouton('plein', t(s.copied === id ? 'Copié' : 'Copier le message'), () => a.copier(id, texte), { 'aria-live': 'polite' }))
  ];
}
// Le lien enregistré avec une version précédente de la page.
const monLien = (s, a, id) => [
  h('pre', { tabindex: 0, 'aria-label': t('Lien de ton tableau') }, s.link),
  h('div', {}, bouton('plein', t(s.copied === id ? 'Copié' : 'Copier le lien'), () => a.copier(id, s.link), { 'aria-live': 'polite' }))
];
const aCocher = (s, a) => [
  h('div', { class: 'cadre' }, COCHES.map((x) => case_(s.coches.includes(x), () => a.cocher(x), t(x), ''))),
  s.coches.length > 0 && bouton('contour', t('Tout décocher'), a.decocher)
];
function element(s, a, [id, titre, o]) {
  const ouvert = FN.ouvertPar(s) === id, fait = s.done.includes(id), etape = ETAPES2.includes(id);
  const p = o.p && FN.prompt(o.p);
  const paras = (l) => (l || []).map((x) => h('p', {}, t(x)));
  return h('div', { class: 'element' },
    h('button', { type: 'button', id: 'titre-' + id, class: 'titre survol' + (etape ? ' numero' : ''), onclick: () => a.element(id, ouvert), 'aria-expanded': ouvert },
      etape && h('span', { class: 'rang' + (ouvert || fait ? ' actif' : '') }, fait ? coche() : String(ETAPES2.indexOf(id) + 1)), h('span', {}, t(titre)), fleche(ouvert)),
    ouvert && h('div', { class: 'corps' + (etape ? ' decale' : '') },
      paras(o.a),
      o.save && s.link && h('p', {}, t('Il contient aussi le lien de ton tableau.')),
      o.dire && h('p', { class: 'gras' }, t(o.dire)),
      o.sites && choixSites(s, a),
      p && p.ask && reponse(s, a, 'x-' + id, FN.cleExtra(o.p), p.ask, p.ex),
      p && texteACopier(s, a, id, o.p),
      o.lien && s.link && monLien(s, a, id),
      o.message && messageAnnonceur(s, a, id),
      o.coches && aCocher(s, a),
      (o.points || []).map(([nom, l]) => h('div', { class: 'pile8' }, nom && h('strong', {}, t(nom)), h('ul', { class: 'points' }, l.map((x) => h('li', {}, t(x)))))),
      paras(o.b),
      o.save && [h('div', { class: 'actions serre' }, bouton('plein', t('Télécharger la sauvegarde'), a.sauver), bouton('lien', t('Ouvrir une sauvegarde'), a.ouvrir)), s.note && h('p', { role: 'status' }, t(s.note))],
      o.docs && documents(),
      etape && id !== 'a1' && id !== 'e9' && (id !== 'as' || mesSites(s.d).length > 0) && bouton('contour', t('Suivant'), simple(() => a.fait(id, ETAPES2[ETAPES2.indexOf(id) + 1])))));
}
function listes(s, a) {
  const intro = { 3: 'Page facultative, sans IA. Ouvre ce qui te sert.', 4: 'Pour ta recherche, dis la phrase à ton IA, dans la conversation de ta recherche. Si tu ne l’as plus, ouvre une nouvelle conversation, colle le lien de ton tableau, puis attends son résumé.' }[s.step];
  return h('main', { key: s.step }, h('h1', { tabindex: -1 }, t({ 2: 'Ta recherche', 3: 'Tes visites', 4: 'Aide' }[s.step])), intro && h('p', { class: 'large intro' }, t(intro)),
    s.note && FN.ouvertPar(s) !== 'e9' && h('p', { role: 'status' }, t(s.note)),
    FN.LISTES[s.step].map((u) => h('section', {}, u.titre && h('h2', {}, t(u.titre)), h('div', { class: 'liste' }, u.items.map((x) => element(s, a, x))))),
    s.step === 2 && tableauAncien(s, a),
    s.step === 2 && bouton('lien', t('Passer aux visites'), () => a.aller(3)),
    s.step === 4 && REPERES.map((x) => h('p', { class: 'doux' }, t(x))));
}

FN.ecran = (s, a) => {
  en = s.lang === 'en';
  return [hautDePage(s, a), s.step === 0 ? accueil(s, a) : s.step === 1 ? criteres(s, a) : listes(s, a),
    s.step === 0 ? null : h('button', { type: 'button', class: 'aide', onclick: () => a.aller(s.step === 4 ? s.back : 4) }, s.step === 4 ? fermer() : question(), h('span', {}, t(s.step === 4 ? 'Fermer l’aide' : 'Aide')))];
};
FN.titrePage = (s) => s.lang === 'en' ? 'Flair Nest: find your home' : 'Flair Nest : trouve ton logement';
})(globalThis.FN = globalThis.FN || {});
