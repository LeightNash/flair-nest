// L'état de la page, les actions des boutons et le lien avec le navigateur.
// env : ce que la page fournit (stockage, copie, fichiers...). Les tests en donnent un faux.
(function (FN) {
const CLE = 'flair-nest-v1';
FN.creerApp = (env) => {
  const depart = () => ({ d: FN.vide(), max: 1, edit: 1, word: '', persoWord: '', link: '', base: '', copie: '', lienBase: '', ex: {}, done: [] });
  const passager = () => ({ city: null, zq: '', zo: false, siteWord: '', bodies: {}, copied: '', note: '', open: null, effacer: false, brut: {}, plage: {} });
  const app = { s: { ...depart(), ...passager(), step: 0, back: 2, lang: 'fr', sombre: true, faq: -1, vid: {}, communes: '', postaux: '', reperes: {} } };
  const lire = () => {
    try {
      const m = JSON.parse(env.lire(CLE));
      if (m && typeof m === 'object') Object.assign(app.s, FN.reprendre(m), { lang: m.lang === 'en' ? 'en' : 'fr', sombre: m.sombre !== false });
    } catch (e) {}
  };
  const garder = () => {
    const { d, base, copie, lienBase, max, edit, word, persoWord, link, ex, done, lang, sombre } = app.s;
    try { env.garder(CLE, JSON.stringify({ d, base, copie, lienBase, max, edit, word, persoWord, link, ex, done, lang, sombre })); } catch (e) {}
  };
  const afficher = () => {
    const { s } = app;
    // La liste des communes sert à choisir la ville, puis à trouver le département de ses repères.
    if ((s.step === 1 && s.edit === 1 || s.d.ville) && !s.communes) {
      s.communes = 'attente';
      env.chargerCommunes((ok) => a.maj({ communes: ok ? 'pret' : 'absent' }));
    }
    // Les codes postaux ne se chargent que si la personne en tape un.
    if (s.step === 1 && s.edit === 1 && s.city && FN.chercheCode(s.city) && !s.postaux) {
      s.postaux = 'attente';
      env.chargerPostaux((ok) => a.maj({ postaux: ok ? 'pret' : 'absent' }));
    }
    // Les repères du département se chargent dès que la ville est connue : choix, recherche reprise ou sauvegarde rouverte.
    const dep = FN.depDe(s.d.ville);
    if (dep && !(FN.REPERES && FN.REPERES[dep]) && !s.reperes[dep]) {
      s.reperes[dep] = 'attente';
      env.chargerReperes(dep, (ok) => a.maj({ reperes: { ...s.reperes, [dep]: ok ? 'pret' : 'absent' } }));
    }
    env.afficher(FN.ecran(s, a), s);
  };
  const maj = (o) => { Object.assign(app.s, o); garder(); afficher(); };
  const d = (o) => maj({ d: { ...app.s.d, ...o } });
  const ouvrirCritere = (o) => { maj({ city: null, zq: '', note: '', brut: {}, plage: {}, ...o }); if (o.edit) env.montrer('critere-' + o.edit); };
  const reste = () => app.s.max < 12 ? app.s.max : 0;
  // Un nom tapé mais pas encore ajouté n'est pas perdu quand on quitte la question.
  const vider = () => { if (app.s.edit === 3) a.ajouterNom(true); if (app.s.edit === 12) a.ajouterFiltre(true); };
  const montrerEtape = (step) => { const { s } = app; maj({ ...passager(), step, back: step === 4 && s.step && s.step !== 4 ? s.step : s.back, vid: {} }); env.haut(); };

  const a = app.a = {
    maj, d,
    basculer: (k, x) => d({ [k]: app.s.d[k].includes(x) ? app.s.d[k].filter((y) => y !== x) : [...app.s.d[k], x] }),
    viser: (id, tout) => env.viser(id, tout),
    aller(step) { if (step !== app.s.step) env.adresse(step, app.s.edit); montrerEtape(step); },
    // Bouton Retour du navigateur, d'une question à la précédente.
    revenir(n) { vider(); ouvrirCritere({ edit: Math.min(n, app.s.max) || reste(), zo: n === 2 }); },
    montrerEtape,
    langue: (lang) => maj({ lang, vid: {} }),
    theme: () => maj({ sombre: !app.s.sombre }),
    // Effacer demande d'abord un accord, sur place. Le clavier part du bouton qui garde tout.
    demanderZero() { maj({ effacer: true, note: '' }); env.viser('garder'); },
    garderTout() { maj({ effacer: false }); env.viser('zero'); },
    zero: () => maj({ ...depart(), ...passager() }),

    // zone : l'arrondissement ou le quartier à cocher, quand il est connu.
    ville(v, zone) {
      const { s } = app, meme = v === s.d.ville;
      if (!meme) s.d = { ...s.d, ville: v, zones: zone ? [zone] : [], libre: '', eviter: [] };
      else if (zone && !s.d.zones.includes(zone)) s.d = { ...s.d, zones: [...s.d.zones, zone] };
      ouvrirCritere(s.max === 1 || !meme ? { max: Math.max(s.max, 2), edit: 2, zo: true } : { edit: reste() });
      env.question(app.s.edit);
    },
    critere(n) { vider(); ouvrirCritere({ edit: n, zo: n === 2 }); env.question(n); },
    replier() { const n = app.s.edit; vider(); ouvrirCritere({ edit: reste(), zo: reste() === 2 }); env.question(app.s.edit); if (!reste()) env.montrer('critere-' + n); },
    suite() {
      const { s } = app, n = s.edit;
      if (FN.manque(n, s.d)) return;
      vider();
      const max = n === s.max && s.max < 12 ? s.max + 1 : s.max;
      ouvrirCritere({ max, edit: max < 12 ? max : 0, zo: max === 2 });
      env.question(app.s.edit);
      if (max === 12) env.montrer('critere-' + n);
    },
    valider() { const n = FN.incomplet(app.s.d); if (n) { ouvrirCritere({ edit: n }); env.question(n); } else a.aller(2); },
    // Depuis un texte à copier : ouvre la question sans réponse.
    completer() { const n = Math.min(FN.incomplet(app.s.d), app.s.max); if (app.s.step !== 1) { app.s.edit = n; a.aller(1); } ouvrirCritere({ edit: n }); env.question(n); },
    // Pendant la frappe, le champ garde ce qui est tapé. En sortant, il montre le nombre retenu.
    nombre: (k, v) => maj({ brut: { ...app.s.brut, [k]: v }, plage: { ...app.s.plage, [k]: FN.estFourchette(v) }, d: { ...app.s.d, [k]: FN.saisie(k, v) } }),
    finNombre(k) {
      const x = app.s.d[k];
      maj({ brut: { ...app.s.brut, [k]: undefined }, d: { ...app.s.d, [k]: k === 'surface' ? x.replace(/[.,]$/, '') : FN.entier(x) } });
    },
    ajouterNom(sansViser) {
      const w = app.s.word.trim(), l = app.s.d.eviter;
      maj({ word: '', d: { ...app.s.d, eviter: w && !l.includes(w) ? [...l, w] : l } });
      if (sansViser !== true) env.viser('mot3');
    },
    ajouterFiltre(sansViser) {
      const w = app.s.persoWord.trim(), l = app.s.d.perso;
      maj({ persoWord: '', d: { ...app.s.d, perso: w && !l.some((x) => x.t === w) ? [...l, { t: w, v: 'Obligatoire' }] : l } });
      if (sansViser !== true) env.viser('perso3');
    },
    ajouterSite() {
      const w = app.s.siteWord.trim(), x = app.s.d, m = FN.flat(w), brut = (y) => FN.flat(y).replace(/[^a-z0-9]/g, '');
      const connu = FN.SITES.find((y) => brut(y[1]) === brut(w) || new RegExp('(^|[/.\\s])' + y[2].replace('.', '\\.') + '($|[/:?#\\s])').test(m));
      let o = {};
      if (w && connu) o = { sites: [...new Set([...x.sites, connu[0]])] };
      else if (w && !x.autres.some((y) => FN.flat(y).replace(/’/g, "'") === m.replace(/’/g, "'"))) o = { autres: [...x.autres, w] };
      maj({ siteWord: '', d: { ...x, ...o } });
      env.viser('site3');
    },

    element(id, ouvert) {
      const { s } = app;
      maj({ open: ouvert ? 'aucun' : id, copied: '', note: '', done: FN.ouvertPar(s) === 'a0' && !s.done.includes('a0') ? [...s.done, 'a0'] : s.done });
    },
    fait(id, suivant) {
      maj({ done: [...new Set([...app.s.done, id])], open: suivant || 'aucun', copied: '', siteWord: '' });
      env.montrer('titre-' + (suivant || id));
    },
    // Un nouveau lien, c'est un nouveau tableau : il part des critères copiés pour l'IA, sinon de ceux du moment.
    // Le même lien, vidé puis recollé, reste le même tableau.
    lien(v) {
      const { s } = app, x = FN.lienPropre(v), nouveau = x && x !== s.lienBase;
      maj({ link: v, copied: '', ...(nouveau ? { lienBase: x, base: s.copie || FN.trace(s.d) } : {}) });
    },
    suivreTableau() { a.aller(4); a.element('e5'); env.viser('x-e5'); },
    autreAnnonce() {
      maj({ done: app.s.done.filter((x) => x === 'v1' || !FN.ETAPES3.includes(x)), ex: { ...app.s.ex, lien: '' }, open: 'v2', copied: '' });
      env.viser('x-v2');
    },
    rechargerReperes() { const { s } = app; maj({ communes: s.communes === 'absent' ? '' : s.communes, reperes: {} }); },
    copier(id, texte) {
      const fiche = FN.trace(app.s.d), envoi = id === 'a1' ? { copie: fiche } : id === 'e5' ? { copie: fiche, base: fiche } : {};
      env.copier(texte, () => maj({ copied: id, ...envoi }), () => maj({ bodies: { ...app.s.bodies, [id]: true } }));
    },
    sauver: () => env.telecharger('flair-nest-sauvegarde.json', FN.sauvegarde(app.s)),
    ouvrir: () => env.choisirFichier((texte) => {
      const r = FN.lireSauvegarde(texte), { s } = app;
      if (!r) return maj({ note: 'Ce fichier n’est pas une sauvegarde de cette page.' });
      const step = s.step || (r.max < 12 ? 1 : 2), open = s.step ? s.open : null;
      if (step !== s.step) a.aller(step);
      maj({ ...passager(), ...r, open, note: 'Ta recherche est rechargée.' });
    }),

    vid: (o) => { if (app.s.vid.on) { Object.assign(app.s.vid, o); afficher(); } },
    lireVideo() { maj({ vid: { on: true, lit: true, temps: 0 } }); env.video('lire'); env.viser('lire-pause'); },
    lirePause: () => env.video(app.s.vid.lit ? 'pause' : 'lire'),
    avancer: (part) => env.video('avancer', part),
    pleinEcran: () => env.video('plein'),
    rateVideo: () => maj({ vid: { rate: true } }),
    finVideo: () => { maj({ vid: {} }); env.video('fin'); }
  };
  // Un autre onglet a enregistré des réponses : celui-ci les reprend au lieu de les écraser, mais garde sa question ouverte.
  app.relire = () => {
    const { edit } = app.s;
    lire();
    Object.assign(app.s, { edit: Math.min(edit, app.s.max) || reste(), brut: {}, plage: {} });
    afficher();
  };
  app.demarrer = (step) => { lire(); app.s.step = step || 0; afficher(); };
  return app;
};

if (typeof document === 'undefined') return;
const ADRESSES = ['', '#criteres', '#recherche', '#visites', '#aide'];
const etapeDe = () => Math.max(0, ADRESSES.indexOf(location.hash));
const $ = (id) => document.getElementById(id);
const page = $('page');
// Un fichier de données, ajouté quand on en a besoin (la page n'a pas le droit d'utiliser fetch).
const charger = (src, fini) => {
  const e = document.createElement('script');
  e.src = src; e.onload = () => fini(true); e.onerror = () => fini(false);
  document.head.appendChild(e);
};
// Un champ retiré pendant la mise à jour prévient qu'il a changé, ce qui relance un affichage : il attend son tour.
let enCours = false, suivante = null;
const poser = (vue) => {
  if (enCours) { suivante = vue; return; }
  enCours = true;
  try { FN.poser(page, vue); } finally { enCours = false; }
  if (suivante) { const v = suivante; suivante = null; poser(v); }
};
const app = FN.creerApp({
  lire: (k) => localStorage.getItem(k),
  garder: (k, v) => localStorage.setItem(k, v),
  afficher(vue, s) {
    document.documentElement.lang = s.lang;
    document.documentElement.classList.toggle('clair', !s.sombre);
    document.title = FN.titrePage(s);
    const avait = page.contains(document.activeElement);
    poser(vue);
    // Le bouton utilisé a disparu : le clavier repart du titre, pas du haut du navigateur.
    if (avait && !page.contains(document.activeElement)) page.querySelector('h1').focus({ preventScroll: true });
  },
  haut: () => scrollTo(0, 0),
  montrer(id) {
    const e = $(id);
    if (!e) return;
    e.scrollIntoView({ block: 'nearest' });
    (e.querySelector('h2') || e.querySelector('button') || e).focus({ preventScroll: true });
  },
  viser(id, tout) { const e = $(id); if (e) { e.focus(); if (tout) e.select(); } },
  // La question ouverte est notée avec l'adresse, pour que Retour y revienne.
  adresse(step, q) { try { history.pushState({ q }, '', ADRESSES[step] || location.pathname + location.search); } catch (e) {} },
  question(q) { try { if (!history.state || history.state.q !== q) history.pushState({ q }, '', ADRESSES[1]); } catch (e) {} },
  chargerCommunes: (fini) => charger('js/communes.js', fini),
  chargerPostaux: (fini) => charger('js/codes-postaux.js', fini),
  chargerReperes: (dep, fini) => charger('js/reperes/' + dep + '.js', fini),
  copier(texte, ok, rate) {
    const ancien = () => {
      const z = document.createElement('textarea'), avant = document.activeElement;
      z.value = texte; document.body.appendChild(z); z.select();
      let fait = false;
      try { fait = document.execCommand('copy'); } catch (e) {}
      z.remove(); if (avant) avant.focus({ preventScroll: true });
      (fait ? ok : rate)();
    };
    if (navigator.clipboard) navigator.clipboard.writeText(texte).then(ok, ancien); else ancien();
  },
  telecharger(nom, texte) {
    const url = URL.createObjectURL(new Blob([texte], { type: 'application/json' })), l = document.createElement('a');
    l.href = url; l.download = nom; document.body.appendChild(l); l.click(); l.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  },
  choisirFichier(fini) {
    const i = document.createElement('input');
    i.type = 'file'; i.accept = '.json,application/json';
    i.onchange = () => { if (i.files[0]) i.files[0].text().then(fini, () => fini('')); };
    i.click();
  },
  video(quoi, part) {
    const v = page.querySelector('video'), cadre = $('cadre-video');
    if (!v) return;
    if (quoi === 'lire') { if (v.error) v.load(); const p = v.play(); if (p) p.catch(() => app.a.vid({ lit: false })); }
    if (quoi === 'pause') v.pause();
    if (quoi === 'avancer' && v.duration) v.currentTime = part * v.duration;
    if (quoi === 'fin') { if (document.fullscreenElement) document.exitFullscreen(); v.load(); }
    if (quoi === 'plein') {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (cadre.requestFullscreen) cadre.requestFullscreen();
      else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
    }
  }
});
page.textContent = '';
app.demarrer(etapeDe());
try { history.replaceState({ q: app.s.edit }, ''); } catch (e) {}
addEventListener('popstate', () => {
  const step = etapeDe(), q = history.state && history.state.q;
  if (step !== app.s.step || typeof q !== 'number') app.a.montrerEtape(step);
  if (step === 1 && typeof q === 'number' && q !== app.s.edit) app.a.revenir(q);
});
addEventListener('storage', (e) => { if (e.key === CLE) app.relire(); });
})(globalThis.FN = globalThis.FN || {});
