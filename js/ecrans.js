// Ce que chaque écran affiche. FN.ecran(s, a) : s = l'état, a = les actions. Aucun accès à la page ici.
(function (FN) {
const { h, SITES, PAYANTS, ENVIES, CHOIX, ETAPES2, ETAPES3, flat, euro, estArr, zonesDe, zonesChoisies, mesSites } = FN;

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
  const avance = [s.max / 12, ...[ETAPES2, ETAPES3.slice(0, 4)].map((o) => (o.filter((x) => s.done.includes(x)).length + 1) / (o.length + 1))];
  const etapes = ['Tes critères', 'Ta recherche', 'Tes visites'].map((nom, i) => {
    const n = i + 1, ici = s.step === n;
    return h('button', { type: 'button', class: ici ? 'ici' : '', onclick: () => a.aller(n), 'aria-current': ici ? 'step' : null, 'aria-label': (en ? 'Step ' + n + ': ' : 'Étape ' + n + ' : ') + t(nom) },
      String(n), h('span', { class: 'nom' }, '\u00a0 ' + t(nom)),
      h('span', { class: 'jauge', 'aria-hidden': 'true' }, h('span', { style: { width: (n < vu ? 100 : n > vu ? 0 : Math.round(avance[i] * 100)) + '%' } })));
  });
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
  ['Qu’est-ce que je dois faire, moi ?', ['Répondre aux questions, puis copier un texte au bon endroit. Tout est expliqué étape par étape.', 'Ensuite, tu choisis les annonces, tu appelles et tu visites. L’outil ne contacte personne et ne paie rien à ta place.']],
  ['Comment la recherche peut-elle être autonome ?', ['C’est une IA qui la fait, sur ton propre compte. Nous recommandons d’utiliser Claude, selon nos tests.', 'Sans forfait payant, Jinka et les alertes gratuites des sites font une partie du travail.']],
  ['Quelles sont les limites ?', ['Seulement la location, pour l’instant. Une annonce absente des sites visités ne sera pas trouvée, et certains sites peuvent bloquer l’accès.', 'Les noms de quartiers viennent de l’Insee (2015) et du découpage officiel de Marseille. Les quartiers récents peuvent manquer.', 'La liste des communes et les quartiers ajoutés depuis viennent de l’Insee (2026).', 'Les noms de quartiers les plus courants, comme Wazemmes à Lille, ont été ajoutés pour sept villes d’après Wikipédia.', 'Tes réponses restent dans ton navigateur jusqu’à ce que tu copies le texte.']]
];
function video(s, a) {
  const l = en ? 'en' : 'fr', v = s.vid, duree = v.duree || 0;
  const evt = { ontimeupdate: (e) => a.vid({ temps: e.target.currentTime }), onloadedmetadata: (e) => a.vid({ duree: e.target.duration }), onplay: () => a.vid({ lit: true }), onpause: () => a.vid({ lit: false }), onended: a.finVideo, onerror: a.rateVideo };
  return h('div', { class: 'video' + (v.lit ? ' lit' : ''), id: 'cadre-video' },
    h('video', { id: 'video-' + l, src: 'video/presentation-' + l + '.mp4', poster: 'video/affiche-' + l + '.jpg', 'aria-label': t('Vidéo de présentation, sans son. Tu donnes tes critères, tu copies un texte dans ton IA, elle remplit ton tableau, puis tu prépares tes visites.'), playsinline: true, muted: true, preload: 'none', onclick: v.on ? a.lirePause : null, ...evt }),
    !v.on && h('button', { type: 'button', class: 'lire', onclick: a.lireVideo, 'aria-label': t('Lire la vidéo de présentation') }, h('svg', { viewBox: '0 0 72 72', 'aria-hidden': 'true' }, h('circle', { cx: 36, cy: 36, r: 36, fill: '#2a1d16' }), plein('#fff3e8', 'M29 23L51 36L29 49Z'))),
    v.on && h('div', { class: 'commandes' },
      h('button', { type: 'button', id: 'lire-pause', onclick: a.lirePause, 'aria-label': t(v.lit ? 'Mettre la vidéo en pause' : 'Reprendre la vidéo') }, trait('0 0 24 24', 'icone', [v.lit ? 'M8.5 5V19M15.5 5V19' : 'M8 5L18.5 12L8 19Z'], 2.4)),
      h('input', { type: 'range', min: 0, max: 1000, step: 1, value: String(duree ? Math.round(v.temps / duree * 1000) : 0), 'aria-label': t('Avancement de la vidéo'), 'aria-valuetext': Math.round(v.temps || 0) + ' s', oninput: (e) => a.avancer(e.target.value / 1000) }),
      h('button', { type: 'button', onclick: a.pleinEcran, 'aria-label': t('Plein écran') }, trait('0 0 24 24', 'icone', ['M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15'], 2.2))));
}
const accueil = (s, a) => h('main', { key: 0, class: 'accueil' },
  renard(),
  h('h1', { tabindex: -1 }, t('Trouve ton logement sans éplucher les annonces')),
  h('p', { class: 'large' }, t('Réponds à 11 questions. La recherche se fait ensuite de façon autonome, et tu reçois un tableau des meilleures annonces.')),
  h('div', { class: 'actions' },
    bouton('plein grand', t(s.d.ville ? 'Reprendre mes critères' : 'Choisir mes critères'), () => a.aller(1)),
    s.d.ville && bouton('lien', t('Recommencer à zéro'), a.demanderZero, { id: 'zero', 'aria-expanded': !!s.effacer }),
    bouton('lien', t('Ouvrir une sauvegarde'), a.ouvrir)),
  s.d.ville && s.effacer && h('div', { class: 'pile14', role: 'group', 'aria-labelledby': 'effacer' },
    h('p', { id: 'effacer' }, t('Tes critères, le lien de ton tableau et ton avancement seront effacés.')),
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
const QUESTIONS = [
  ['Quelle ville ?', ''],
  ['Quels quartiers ?', ''],
  ['Des endroits à éviter ?', 'Les quartiers ou les rues où tu ne veux pas habiter. Deux ou trois suffisent.'],
  ['Qui emménage, et quand ?', ''],
  ['Quel budget ?', ''],
  ['Quelle taille ?', 'Plusieurs choix possibles. Un T2, c’est une chambre et un salon.'],
  ['Meublé ou vide ?', ''],
  ['L’étage et l’énergie ?', 'Si l’annonce n’en parle pas, elle est gardée.'],
  ['Qu’est-ce que tu refuses ?', 'Un seul de ces points suffit à écarter une annonce.'],
  ['Qu’est-ce qui te ferait plaisir ?', 'Oui compte plus que Si possible. Aucune annonce n’est écartée.'],
  ['Des annonces récentes ?', 'Ces réglages conviennent à la plupart des recherches.'],
  ['Un filtre à toi ?', '']
];
const NOMS = ['Ville', 'Quartiers', 'À éviter', 'Qui et quand', 'Budget', 'Taille', 'Meublé, cuisine', 'Étage, énergie', 'Refus', 'Envies', 'Annonces', 'Filtre personnalisé'];
const nomsZones = (z) => z.map((x) => en ? t(x.t).replace(' district', '') : x.court).join(', ');

// Le résumé affiché sur la ligne de chaque critère.
function resume(n, d) {
  const ls = (x) => x.map(t).join(', '), ou = en ? ' or ' : ' ou ', bas = (x) => t(x).toLowerCase(), si = en ? ' if possible' : ' si possible';
  const argent = (v) => en ? '€' + FN.grouper(v, ',') : FN.euro(v);
  const envie = (v) => ls(ENVIES.filter((x) => d.envies[x] === v));
  switch (n) {
    case 1: return d.ville;
    case 2: return zonesDe(d.ville) ? [nomsZones(zonesChoisies(d)), d.libre.trim()].filter(Boolean).join(', ') || t('Toute la ville') : d.libre || t('Toute la ville');
    case 3: return d.eviter.join(', ') || t('Rien');
    case 4: return t(d.pers) + (en ? (d.pers === '1' ? ' person' : ' people') : d.pers === '1' ? ' personne' : ' personnes') + (d.animal === 'Oui' ? (en ? ', with a pet' : ' et un animal') : '') + (d.date ? (en ? ', by ' : ', avant le ') + d.date : '');
    case 5: return argent(d.loyer) + (en ? ' per month' : ' par mois') + (d.entree ? ', ' + argent(d.entree) + (en ? ' upfront' : ' à l’entrée') : '');
    case 6: return d.types.map(t).join(ou) + ', ' + d.surface.replace(/[.,]$/, '') + ' m² minimum';
    case 7: return [d.meuble === 'Peu importe' ? '' : t(d.meuble), d.cuisine === 'Peu importe' ? '' : en ? bas(d.cuisine) + ' kitchen' : 'cuisine ' + bas(d.cuisine)].filter(Boolean).join(', ') || t('Peu importe');
    case 8: return [d.rdc === 'Non' && (en ? 'no ground floor' : 'pas de rez-de-chaussée'), d.asc === '0' ? (en ? 'lift needed from floor 1' : 'ascenseur dès le 1er étage') : d.asc !== 'Peu importe' && (en ? 'lift needed above floor ' + d.asc : 'ascenseur au-dessus du ' + FN.ordinal(d.asc)), d.dpe.length && (en ? 'no energy rating ' : 'pas de DPE ') + d.dpe.join(ou)].filter(Boolean).join(', ').replace(/^./, (c) => c.toUpperCase()) || t('Peu importe');
    case 9: return ls(d.refus) || t('Rien');
    case 10: return [envie('Souhait'), envie('Bonus') && envie('Bonus') + si].filter(Boolean).join(', ') || t('Pas de préférence');
    case 11: return en ? 'Under ' + FN.jours(d) + ' days old, at least ' + FN.photos(d) + ' photos' : 'Moins de ' + FN.jours(d) + ' jours, ' + FN.photos(d) + ' photos au moins';
    default: return d.perso.map((x) => x.t + (x.v === 'Obligatoire' ? '' : si)).join(', ') || t('Ajouter');
  }
}
// Ce qui manque pour valider un critère, ou une chaîne vide.
FN.manque = (n, d) => n === 1 && !d.ville ? 'Choisis une ville' : n === 5 && !d.loyer ? 'Indique un loyer' : n === 6 && !(d.types.length && d.surface) ? 'Choisis un type et une surface' : n === 11 && d.jours && !Number(d.jours) ? 'Indique au moins 1 jour' : '';

// Une liste qui n'a pas pu se charger est redemandée à la frappe suivante.
const reessai = (s) => ({ communes: s.communes === 'absent' ? '' : s.communes, postaux: s.postaux === 'absent' ? '' : s.postaux });
function qVille(s, a) {
  const d = s.d, texte = s.city ?? d.ville, repos = !texte.trim() || texte === d.ville;
  const noms = repos ? ['Marseille', 'Paris', 'Lyon'].map((nom) => ({ nom })) : FN.chercherVilles(texte);
  const attend = !repos && (s.communes === 'attente' || (FN.chercheCode(texte) && s.postaux === 'attente'));
  const lignes = noms.map(({ nom, ville, dep, zone, note }) => {
    const z = zonesDe(nom);
    if (note) return [nom, t(note), ville || nom, zone];
    return [nom, z ? t(estArr(nom) ? z.length + ' arrondissements' : z.flatMap((x) => x.noms).length + ' quartiers') : dep, nom];
  });
  // Un nom qui n'est pas dans la liste reste toujours utilisable. Un nombre n'est pas une ville.
  if (!repos && !noms.some((x) => x.exact) && !attend && !/^[\d\s]*$/.test(texte)) lignes.push([texte.trim(), t('Utiliser cette ville'), texte.trim()]);
  return h('div', { class: 'pile14' },
    champ(texte, (v) => a.maj({ city: v, ...reessai(s) }), { id: 'ville3', 'aria-label': t('Ta ville'), placeholder: t('Commence à taper, par exemple Mars'), onkeydown: entree(() => { if (!repos && lignes[0]) a.ville(lignes[0][2], lignes[0][3]); }) }),
    attend && !lignes.length && h('p', { class: 'doux', role: 'status' }, t('La liste des villes se charge.')),
    !repos && !attend && !lignes.length && h('p', { class: 'doux', role: 'status' }, t(s.postaux === 'absent' || s.communes === 'absent' ? 'La liste des codes postaux ne s’est pas chargée. Tape le nom de la ville.' : 'Aucune ville avec ce code postal.')),
    noms[0] && noms[0].proche && h('p', { class: 'doux' }, t('Tu voulais dire')),
    h('div', { class: 'villes' },
      lignes.map(([nom, note, v, zone]) => bouton('survol', [h('span', {}, nom), h('span', { class: 'doux' }, note)], () => a.ville(v, zone), { 'aria-pressed': v === d.ville && (!zone || d.zones.includes(zone)) })),
      repos && bouton('survol doux', '...', () => a.viser('ville3', true), { 'aria-label': t('… et toutes les autres villes, tape la tienne') })));
}
const deroulant = (s, a, titre, contenu) => h('div', { class: 'cadre' },
  h('button', { type: 'button', class: 'deroule', onclick: () => a.maj({ zo: !s.zo }), 'aria-expanded': s.zo }, h('span', {}, titre), fleche(s.zo)),
  s.zo && h('div', { class: 'contenu' },
    h('input', { type: 'text', class: 'filtre', autocomplete: 'off', value: s.zq, 'aria-label': t('Chercher un quartier'), placeholder: t('Chercher un quartier'), oninput: (e) => a.maj({ zq: e.target.value }) }),
    contenu.length ? null : h('p', { class: 'aucun' }, t('Aucun quartier à ce nom dans la liste.')),
    h('div', { class: 'defile', tabindex: -1 }, contenu)));

function qQuartiers(s, a) {
  const d = s.d, Z = zonesDe(d.ville), zq = FN.cle(s.zq);
  if (!Z) return h('div', { class: 'pile14' }, h('label', { for: 'libre3' }, t('Tes quartiers, séparés par une virgule')), champ(d.libre, (v) => a.d({ libre: v }), { id: 'libre3', placeholder: t('Laisse vide pour toute la ville') }));
  const choisies = zonesChoisies(d), libre = d.libre.trim();
  return h('div', { class: 'pile22' }, deroulant(s, a, choisies.length ? nomsZones(choisies) + (estArr(d.ville) && !en ? ' arr.' : '') : t(!libre ? 'Toute la ville' : estArr(d.ville) ? 'Arrondissements' : 'Quartiers'), [
    ...(zq ? [] : [case_(!choisies.length && !libre, () => a.d({ zones: [], libre: '' }), t('Toute la ville'), '')]),
    ...Z.filter((z) => !zq || FN.cle(z.t + ' ' + z.noms.join(' ')).includes(zq)).map((z) => case_(d.zones.includes(z.id), () => a.basculer('zones', z.id), t(z.t), z.code ? z.code + ' : ' + z.noms.join(', ') : z.reste))
  ]),
    h('div', { class: 'pile8' }, h('label', { for: 'libre3' }, t('Un quartier absent de la liste')), champ(d.libre, (v) => a.d({ libre: v }), { id: 'libre3' })));
}
function qEviter(s, a) {
  const d = s.d, Z = zonesDe(d.ville), zq = FN.cle(s.zq), connus = Z ? Z.flatMap((z) => z.noms) : [];
  const choisies = zonesChoisies(d), source = choisies.length ? choisies : Z || [];
  const groupes = (source[0] && source[0].plat ? [{ t: '', noms: source.flatMap((z) => z.noms) }] : source)
    .map((z) => ({ t: z.t, noms: z.noms.filter((x) => !zq || FN.cle(x).includes(zq)) })).filter((z) => z.noms.length);
  return h('div', { class: 'pile22' },
    Z && deroulant(s, a, d.eviter.filter((x) => connus.includes(x)).join(', ') || t('Quartiers à éviter'),
      groupes.map((g) => h('div', { class: 'groupe' }, g.t && h('strong', {}, t(g.t)), choix(g.t ? t(g.t) : t('Quartiers à éviter'), g.noms.map((x) => [x, d.eviter.includes(x), () => a.basculer('eviter', x)]))))),
    h('div', { class: 'pile8' }, h('label', { for: 'mot3' }, t('Ou ajoute un nom : une rue, une cité, une place')), ajout('mot3', s.word, (v) => a.maj({ word: v }), a.ajouterNom, { placeholder: 'Rue de Rome' })),
    h('div', { class: 'choix' }, d.eviter.filter((x) => !connus.includes(x)).map((x) => bouton('etiquette', [h('span', {}, x), croix()], () => { a.basculer('eviter', x); a.viser('mot3'); }, { 'aria-label': retirer(x) }))),
    h('div', { class: 'pile10' }, h('span', { class: 'gras' }, t('Que faire des annonces situées là ?')), choix(t('Que faire des annonces situées là ?'), CHOIX.mode.map(([v, x]) => [t(x), d.mode === v, () => a.d({ mode: v })])),
      h('p', { class: 'doux' }, t(d.mode === 'ecarter' ? 'Tu pourras les retrouver dans les annonces écartées.' : 'L’avertissement sera noté dans la colonne À vérifier.'))),
    avertir(3, d));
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
  const un = (k, label) => groupe(label, CHOIX[k].map((x) => { const [v, nom] = Array.isArray(x) ? x : [x, x]; return [t(nom), d[k] === v, () => a.d({ [k]: v })]; }));
  const plusieurs = (k, label) => groupe(label, CHOIX[k].map((x) => [t(x), d[k].includes(x), () => a.d({ [k]: CHOIX[k].filter((y) => (y === x) !== d[k].includes(y)) })]));
  return h('div', { class: 'pile26 marge' }, {
    4: () => [un('pers', 'Vous serez'), un('animal', 'Un animal ?'), texte('date', 'Entrée au plus tard le (facultatif)', { placeholder: t('JJ/MM/AAAA') })],
    5: () => [texte('loyer', 'Loyer maximum, charges comprises', {}, '€ par mois'), texte('entree', 'Dépôt de garantie et frais d’agence, au maximum (facultatif)', { placeholder: t('Libre') }, '€'), depot(d)],
    6: () => [plusieurs('types', 'Type'), texte('surface', 'Surface minimum', {}, 'm²')],
    7: () => [un('meuble', 'Le logement'), un('cuisine', 'La cuisine')],
    8: () => [un('rdc', 'Un rez-de-chaussée, ça te va ?'), un('asc', 'Sans ascenseur, tu montes jusqu’au'), plusieurs('dpe', 'Étiquettes énergie (DPE) à écarter')],
    9: () => [plusieurs('refus', '')],
    10: () => ENVIES.map((x) => h('div', { class: 'rangee' }, h('span', { class: 'gras' }, t(x)), choix(t(x), CHOIX.envie.map(([v, nom]) => [t(nom), (d.envies[x] || 'Non') === v, () => a.d({ envies: { ...d.envies, [x]: v } })])))),
    11: () => [texte('jours', 'Mise à jour il y a moins de', {}, 'jours'), texte('photos', 'Avec au moins', {}, 'photos')]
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
const tableauAncien = (s, a) => FN.aChange(s) && h('div', { class: 'pile8' }, h('p', { role: 'status' }, t('Tes critères ont changé, mais pas ceux de ton tableau.')), bouton('contour', t('Mettre à jour mon tableau'), a.suivreTableau));
function criteres(s, a) {
  const d = s.d, { max, edit } = s, Z = zonesDe(d.ville);
  const manque = FN.manque(edit, d), pose = edit === max;
  const passe = pose && ((edit === 3 && !d.eviter.length && !s.word.trim()) || (edit === 9 && !d.refus.length));
  const suite = manque || (passe ? (edit === 3 ? 'Rien à éviter' : 'Aucun refus') : pose && max < 11 ? 'Suivant' : pose && max === 11 ? 'Terminer mes critères' : 'Enregistrer');
  const lignes = NOMS.slice(0, max).map((nom, i) => {
    const n = i + 1, ouvert = edit === n, m = FN.manque(n, d);
    if (n === 2 && estArr(d.ville)) nom = 'Arrondissements';
    if (!ouvert) return h('div', { class: 'element', id: 'critere-' + n }, h('button', { type: 'button', class: 'critere survol', onclick: () => a.critere(n), 'aria-expanded': false },
      h('span', { class: 'doux' }, t(nom)), h('span', { class: 'valeur' + (m && n < max ? ' alerte' : '') }, m || (n === max && max < 12) ? t('À compléter') : resume(n, d)), fleche()));
    const q = n === 2 ? (en ? (estArr(d.ville) ? 'Which districts in ' : 'Which areas in ') + d.ville + '?' : (estArr(d.ville) ? 'Quels arrondissements à ' : 'Quels quartiers à ') + d.ville + ' ?') : t(QUESTIONS[i][0]);
    const aide = n === 2 && !Z ? 'La liste n’existe pas encore pour cette ville.' : QUESTIONS[i][1];
    return h('div', { class: 'element', id: 'critere-' + n }, h('section', { class: 'question' },
      h('div', { class: 'pile8' }, h('h2', { tabindex: -1 }, n < max || max === 12 ? h('button', { type: 'button', class: 'survol', onclick: a.replier, 'aria-expanded': true }, h('span', {}, q), fleche(true)) : h('span', {}, q)), aide && h('p', {}, t(aide))),
      n === 1 ? qVille(s, a) : n === 2 ? qQuartiers(s, a) : n === 3 ? qEviter(s, a) : n === 12 ? qPerso(s, a) : qSimple(s, a),
      bouton('plein', t(suite), simple(a.suite), { disabled: !!manque })));
  });
  return h('main', { key: 1 }, h('h1', { tabindex: -1 }, t('Tes critères')), s.note && h('p', { role: 'status' }, t(s.note)), h('div', { class: 'liste' }, lignes),
    max === 12 && !edit && tableauAncien(s, a),
    max === 12 && !edit && bouton('plein grand', t('Préparer ma recherche'), a.valider));
}

// ---- Ta recherche, Tes visites, Aide ----
// p : numéro du texte à copier. a : avant le texte. b : après. sites, lien, save, docs : contenu en plus.
const RECHERCHE = [{ titre: '', items: [
  ['a0', 'Prépare ton IA', { a: ['Choisis une IA capable d’ouvrir des sites et de modifier un tableau. D’après nos tests, nous recommandons Claude, avec un forfait payant. Nous l’avons testé avec le forfait Pro.', 'Accepte quand elle demande l’accès au navigateur et au tableur.'] }],
  ['as', 'Choisis tes sites', { sites: 1, a: ['Les annonces viendront de ces sites. Ils sont gratuits pour les locataires et couvrent toute la France.'] }],
  ['a1', 'Crée ton tableau', { p: 1, lien: 1, a: ['Colle ce texte dans une nouvelle conversation avec ton IA. Tes réponses sont dedans.'], b: ['Ton IA te donne le lien du tableau. Ouvre-le et choisis tes quartiers dans l’onglet Quartiers.'] }],
  ['a2', 'Fais un essai avec 5 annonces', { p: 2, a: ['Colle ce texte dans la même conversation.'], b: ['Si les 5 annonces ne te vont pas, dis-lui pourquoi avant de continuer.'] }],
  ['a3', 'Lance la vraie recherche', { p: 3, a: ['Colle ce texte dans une nouvelle conversation, pour ne pas vider ton forfait.', 'Un passage lit 2 sites et 30 annonces au plus. Dans une grande ville, il en faut plusieurs : recommence jusqu’à ce que tous les sites soient marqués Terminé.'] }],
  ['a4', 'Reçois les nouvelles annonces chaque matin', { p: 4, a: ['Colle ce texte dans une nouvelle conversation, puis écris : « Programme cette tâche chaque matin à 8 h ».'] }]
] }, { titre: '', items: [
  ['e9', 'Sauvegarder ma recherche', { save: 1, a: ['Le fichier contient tes critères, le lien de ton tableau et ton avancement. Range-le où tu veux, puis ouvre-le ici pour reprendre, même sur un autre appareil.'] }]
] }];
const VISITES = [{ titre: '', items: [
  ['v1', 'Prépare ton dossier', { p: 10, docs: 1, a: ['À faire une seule fois, avant de contacter quelqu’un.', 'Tu obtiens un fichier Word à compléter : les pièces à réunir et ta présentation au propriétaire.'] }],
  ['v2', 'Vérifie l’annonce', { p: 11, a: ['Arnaque, coût réel, informations manquantes : tu sais si elle vaut un appel.'], b: ['Ne paie jamais avant d’avoir signé le bail.'] }],
  ['v3', 'Contacte l’annonceur', { p: 12, a: ['Tu obtiens un message à envoyer, quoi dire au téléphone et une relance.'], b: ['Si une agence demande ton dossier avant la visite, vérifie d’abord qu’elle existe. Pour un particulier, attends d’avoir visité.'] }],
  ['v4', 'Prépare ta visite', { p: 13, a: ['Tu obtiens une liste de 15 points au plus à cocher, adaptée à ce logement.'], b: ['Ne signe rien et ne paie rien pendant la visite.'] }],
  ['v5', 'Avant de signer', { p: 14, a: ['Joins le bail au texte pour le faire relire. Cache d’abord tes numéros personnels.', 'Tu obtiens aussi la liste du jour des clés : assurance, état des lieux, compteurs.'], b: ['Un doute ? L’ADIL de ton département conseille gratuitement.'] }]
] }];
const AIDE = [{ titre: 'Ta recherche', items: [
  ['e5', 'Je veux changer un critère', { p: 5, a: ['Les annonces déjà trouvées sont revues, rien n’est supprimé.'] }],
  ['e6', 'Je veux changer de sites', { p: 6, sites: 1, a: ['Coche ou retire des sites avant de copier le texte.'] }],
  ['e10', 'Je ne trouve pas assez d’annonces', { p: 15, a: ['Tu vois quel critère bloque le plus et ce que tu gagnes en l’assouplissant.'] }],
  ['e7', 'Les annonces proposées ne me vont pas', { p: 7, a: ['Le tableau est contrôlé, puis corrigé avec ton accord.'] }],
  ['e8', 'Un site ou le tableau ne marche plus', { p: 8, a: ['La cause est cherchée d’abord. Rien n’est réparé sans ton accord.'] }],
  ['e11', 'J’ai perdu ma conversation', { p: 9, a: ['Rien n’est perdu, tout est dans ton tableau. Ce texte te permet de reprendre où tu en étais.'] }],
  ['e12', 'Ma recherche consomme trop', { a: ['Ouvre une nouvelle conversation pour chaque passage. Donne seulement le lien du tableau, sans joindre le fichier.', 'Tu peux aussi garder moins de sites, ou espacer les passages.'] }],
  ['e13', 'Je veux arrêter les passages du matin', { a: ['Dans la conversation où tu les as programmés, écris : « Arrête la recherche de chaque matin ».', 'Ton tableau et tes annonces restent en place.'] }]
] }, { titre: 'Tes visites', items: [
  ['e14', 'On me demande de l’argent ou un document', { p: 16, a: ['Tu sais si c’est normal et quoi répondre.'], b: ['En attendant, n’envoie rien et ne paie rien.'] }],
  ['e15', 'Mon dossier est refusé', { p: 17, a: ['Tu vois ce qui peut bloquer et ce que tu peux améliorer.'] }]
] }];
FN.LISTES = { 2: RECHERCHE, 3: VISITES, 4: AIDE };
// En bas de la page Aide : les repères de la ville et leurs sources, à citer.
const REPERES = [
  'Le premier texte à copier contient des repères chiffrés sur ta ville, quand elle est dans la liste.',
  'Sources de ces repères. Loyers : estimations ANIL, à partir des données du Groupe SeLoger et de leboncoin (2025). Zone tendue : ministère du Logement (décret du 22/12/2025). Loyers payés : observatoires locaux des loyers (2024 ou 2025). DPE : Ademe (données au 23/12/2026). Frais d’agence et préavis : Service Public (2026). Zone APL : ministère du Logement. Fibre : Arcep (3e trimestre 2026). Équipements 2025, trajets et logements 2023 : Insee. Délinquance enregistrée 2025 : SSMSI, ministère de l’Intérieur.'
];
FN.ouvertPar = (s) => s.open ?? (s.step === 2 ? ETAPES2 : s.step === 3 ? ETAPES3 : []).find((x) => !s.done.includes(x)) ?? 'aucun';

const champLien = (s, a) => h('div', { class: 'pile8' }, h('label', { for: 'lien3' }, t('Colle ici le lien de ton tableau')), champ(s.link, a.lien, { id: 'lien3', type: 'url', placeholder: 'https://' }),
  s.link.trim() && !FN.lienValide(s.link) && h('p', { class: 'alerte' }, t('Ce lien est incomplet. Copie toute l’adresse affichée quand ton tableau est ouvert.')));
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
const DEMANDES = { 5: 'Dis ce qui change', 8: 'Décris le problème', 16: 'Écris ce qu’on te demande', situation: 'Ajoute ta situation', lien: 'Ajoute l’annonce' };
// Ce qui manque pour copier un texte complet : [bouton, ce qu'il fait], ou rien.
function manqueTexte(s, a, id, n) {
  const p = FN.prompt(n), k = FN.cleExtra(n);
  if (p.t.includes('#FICHE#') && FN.incomplet(s.d)) return ['Complète tes critères', a.completer];
  if (p.t.includes('#SITES#') && !mesSites(s.d).length) return ['Choisis tes sites', () => id === 'a1' ? a.element('as') : a.viser('site3')];
  if (p.ask && !FN.facultatif(n) && !(s.ex[k] || '').trim()) return [DEMANDES[k], () => a.viser('x-' + id)];
  if (FN.veutLien(n) && !FN.lienValide(s.link)) return ['Ajoute le lien', () => a.viser('lien3')];
  return null;
}
// Les chiffres de la ville arrivent dans un fichier à part : le dire s'ils manquent.
function etatReperes(s, a) {
  const dep = FN.depDe(s.d.ville), x = s.communes === 'absent' ? 'absent' : dep && !(FN.REPERES && FN.REPERES[dep]) ? s.reperes[dep] : s.communes === 'attente' && s.d.ville ? 'attente' : '';
  if (x === 'attente') return h('p', { class: 'doux', role: 'status' }, t('Les chiffres de ta ville se chargent. Attends un instant avant de copier.'));
  return x === 'absent' && h('div', { class: 'actions serre' }, h('p', { role: 'status' }, t('Les chiffres de ta ville ne se sont pas chargés. Tu peux copier le texte sans eux.')), bouton('lien', t('Recharger les chiffres'), a.rechargerReperes));
}
function texteACopier(s, a, id, n) {
  const manque = manqueTexte(s, a, id, n), bloque = !!manque, corps = FN.texteDe(n, s.d, s.link, s.ex, s.lang), vu = !!s.bodies[id];
  return [n === 1 && etatReperes(s, a), h('div', { class: 'actions serre' },
    bouton('plein', t(bloque ? manque[0] : s.copied === id ? 'Copié' : 'Copier le texte'), bloque ? manque[1] : () => a.copier(id, corps), { id: 'copier-' + id, 'aria-disabled': bloque, 'aria-live': 'polite' }),
    bouton('lien', t(vu ? 'Cacher le texte' : 'Voir le texte'), () => a.maj({ bodies: { ...s.bodies, [id]: !vu } }), { 'aria-expanded': vu })),
  vu && h('pre', { tabindex: 0, lang: 'fr', 'aria-label': t('Texte à copier') }, corps)];
}
const lienVers = (href, texte) => h('a', { href, rel: 'noopener noreferrer' }, texte);
const documents = () => [
  h('p', {}, t('Ou pars de ce modèle : la liste des pièces à cocher et une présentation à compléter.')),
  h('a', { class: 'contour', href: 'modele/Dossier-de-location.docx', download: 'Dossier-de-location.docx' }, t('Télécharger le modèle Word')),
  h('p', {}, t('Range tes pièces dans') + ' ', lienVers('https://www.dossierfacile.logement.gouv.fr', 'DossierFacile'), t('. Sans garant, teste') + ' ', lienVers('https://www.visale.fr', 'Visale'), t('. Relevé de compte et carte Vitale sont interdits :') + ' ', lienVers('https://www.service-public.gouv.fr/particuliers/vosdroits/F1169', t('liste des pièces autorisées')), '.')];

function element(s, a, [id, titre, o]) {
  const ouvert = FN.ouvertPar(s) === id, fait = s.done.includes(id), suite = ETAPES2.includes(id) ? ETAPES2 : ETAPES3.includes(id) ? ETAPES3 : null;
  const p = o.p && FN.prompt(o.p), k = o.p && FN.cleExtra(o.p);
  const paras = (l) => (l || []).map((x) => h('p', {}, t(x)));
  return h('div', { class: 'element' },
    h('button', { type: 'button', id: 'titre-' + id, class: 'titre survol' + (suite ? ' numero' : ''), onclick: () => a.element(id, ouvert), 'aria-expanded': ouvert },
      suite && h('span', { class: 'rang' + (ouvert || fait ? ' actif' : '') }, fait ? coche() : String(suite.indexOf(id) + 1)), h('span', {}, t(titre)), fleche(ouvert)),
    ouvert && h('div', { class: 'corps' + (suite ? ' decale' : '') },
      paras(o.a),
      o.sites && choixSites(s, a),
      p && p.ask && h('div', { class: 'pile8' }, h('label', { for: 'x-' + id }, t(FN.facultatif(o.p) ? 'L’annonce, si tu l’as encore' : p.ask)), champ(s.ex[k] || '', (v) => a.maj({ ex: { ...s.ex, [k]: v }, copied: '' }), { id: 'x-' + id, placeholder: t(p.ex) })),
      p && FN.veutLien(o.p) && champLien(s, a),
      p && texteACopier(s, a, id, o.p),
      paras(o.b),
      o.lien && champLien(s, a),
      o.save && [h('div', { class: 'actions serre' }, bouton('plein', t('Télécharger la sauvegarde'), a.sauver), bouton('lien', t('Ouvrir une sauvegarde'), a.ouvrir)), s.note && h('p', { role: 'status' }, t(s.note))],
      o.docs && documents(),
      suite && id !== 'v5' && (id !== 'as' || mesSites(s.d).length > 0) && bouton('contour', t('Suivant'), simple(() => a.fait(id, suite[suite.indexOf(id) + 1])))));
}
function listes(s, a) {
  const intro = { 3: 'Ces étapes se font avec ton IA : copie chaque texte, puis colle-le dans une conversation avec elle.', 4: 'Choisis ta question. S’il y a un texte à copier, colle-le dans une nouvelle conversation avec ton IA.' }[s.step];
  return h('main', { key: s.step }, h('h1', { tabindex: -1 }, t({ 2: 'Ta recherche', 3: 'Tes visites', 4: 'Aide' }[s.step])), intro && h('p', { class: 'large intro' }, t(intro)),
    s.note && FN.ouvertPar(s) !== 'e9' && h('p', { role: 'status' }, t(s.note)),
    FN.LISTES[s.step].map((u) => h('section', {}, u.titre && h('h2', {}, t(u.titre)), h('div', { class: 'liste' }, u.items.map((x) => element(s, a, x))))),
    s.step === 2 && tableauAncien(s, a),
    s.step === 3 && s.done.some((x) => x !== 'v1' && ETAPES3.includes(x)) && bouton('contour', t('Passer à une autre annonce'), a.autreAnnonce),
    s.step === 2 && bouton('contour', t('Passer aux visites'), () => a.aller(3)),
    s.step === 4 && REPERES.map((x) => h('p', { class: 'doux' }, t(x))));
}

FN.ecran = (s, a) => {
  en = s.lang === 'en';
  return [hautDePage(s, a), s.step === 0 ? accueil(s, a) : s.step === 1 ? criteres(s, a) : listes(s, a),
    s.step === 0 ? null : h('button', { type: 'button', class: 'aide', onclick: () => a.aller(s.step === 4 ? s.back : 4) }, s.step === 4 ? fermer() : question(), h('span', {}, t(s.step === 4 ? 'Fermer l’aide' : 'Aide')))];
};
FN.titrePage = (s) => s.lang === 'en' ? 'Flair Nest: find your home' : 'Flair Nest : trouve ton logement';
})(globalThis.FN = globalThis.FN || {});
