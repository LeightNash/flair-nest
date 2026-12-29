// L'état de la page, les actions des boutons et le lien avec le navigateur.
// env : ce que la page fournit (stockage, copie, fichiers...). Les tests en donnent un faux.
(function (FN) {
const CLE = 'flair-nest-v1';
FN.creerApp = (env) => {
  const depart = () => ({ d: FN.vide(), max: 1, edit: 1, word: '', persoWord: '', base: '', link: '', copie: '', ex: {}, coches: [], done: [] });
  const passager = () => ({ city: null, zq: '', zo: false, siteWord: '', bodies: {}, copied: '', note: '', open: null, effacer: false, brut: {}, plage: {}, ajout: false });
  const app = { s: { ...depart(), ...passager(), step: 0, back: 2, lang: 'fr', sombre: true, faq: -1, vid: {}, communes: '', postaux: '', reperes: {} } };
  const lire = () => {
    try {
      const m = JSON.parse(env.lire(CLE));
      if (m && typeof m === 'object') Object.assign(app.s, FN.reprendre(m), { lang: m.lang === 'en' ? 'en' : 'fr', sombre: m.sombre !== false });
    } catch (e) {}
  };
  const garder = () => {
    const { d, base, link, copie, max, edit, word, persoWord, ex, coches, done, lang, sombre } = app.s;
    try { env.garder(CLE, JSON.stringify({ v: 2, d, base, link, copie, max, edit, word, persoWord, ex, coches, done, lang, sombre })); } catch (e) {}
  };
  const afficher = () => {
    const { s } = app;
    // La liste des communes sert à choisir la ville, puis à trouver le département de ses repères.
    if ((s.step === 1 && s.edit === 1 || s.d.ville) && !s.communes) {
      s.communes = 'attente';
      env.chargerCommunes((ok) => a.maj({ communes: ok && FN.COMMUNES ? 'pret' : 'absent' }));
    }
    // Les codes postaux ne se chargent que si la personne en tape un.
    if (s.step === 1 && s.edit === 1 && s.city && FN.chercheCode(s.city) && !s.postaux) {
      s.postaux = 'attente';
      env.chargerPostaux((ok) => a.maj({ postaux: ok ? 'pret' : 'absent' }));
    }
    // Un fichier abîmé arrive sans erreur mais sans chiffres : il compte comme absent, pour que la page le dise.
    // Les repères du département se chargent dès que la ville est connue : choix, recherche reprise ou sauvegarde rouverte.
    const deps = new Set(FN.lieux(s.d).map((x) => FN.depDe(x.ville)).filter((dep) => dep && !(FN.REPERES && FN.REPERES[dep]) && !s.reperes[dep]));
    deps.forEach((dep) => { s.reperes[dep] = 'attente'; });
    for (const dep of deps) {
      env.chargerReperes(dep, (ok) => a.maj({ reperes: { ...s.reperes, [dep]: ok && FN.REPERES && FN.REPERES[dep] ? 'pret' : 'absent' } }));
    }
    env.afficher(FN.ecran(s, a), s);
  };
  const maj = (o) => { Object.assign(app.s, o); garder(); afficher(); };
  const d = (o) => maj({ d: { ...app.s.d, ...o } });
  const ouvrirCritere = (o) => { maj({ city: null, zq: '', note: '', brut: {}, plage: {}, ajout: false, ...o }); if (o.edit) env.montrer('critere-' + o.edit); };
  const reste = () => app.s.max < 5 ? app.s.max : 0;
  const borne = (n) => FN.permis(n, app.s.max) || reste();
  // Un nom tapé mais pas encore ajouté n'est pas perdu quand on quitte la question.
  const vider = () => { if (app.s.edit === 6) a.ajouterNom(true); if (app.s.edit === 14) a.ajouterFiltre(true); };
  const montrerEtape = (step) => { const { s } = app; maj({ ...passager(), step, back: step === 4 && s.step && s.step !== 4 ? s.step : s.back, vid: {} }); env.haut(); };

  const a = app.a = {
    maj, d,
    basculer: (k, x) => d({ [k]: app.s.d[k].includes(x) ? app.s.d[k].filter((y) => y !== x) : [...app.s.d[k], x] }),
    viser: (id, tout) => env.viser(id, tout),
    aller(step) { if (step !== app.s.step) env.adresse(step, app.s.edit); montrerEtape(step); },
    // Bouton Retour du navigateur, d'une question à la précédente.
    revenir(n) { vider(); ouvrirCritere({ edit: borne(n), zo: n === 5 }); },
    montrerEtape,
    langue: (lang) => maj({ lang, vid: {} }),
    theme: () => maj({ sombre: !app.s.sombre }),
    // Effacer demande d'abord un accord, sur place. Le clavier part du bouton qui garde tout.
    demanderZero() { maj({ effacer: true, note: '' }); env.viser('garder'); },
    garderTout() { maj({ effacer: false }); env.viser('zero'); },
    zero: () => maj({ ...depart(), ...passager() }),

    // Remplace les villes de la recherche. Les endroits à éviter d'une ville retirée partent avec elle.
    poserLieux(l) {
      const { s } = app, noms = (x) => (FN.zonesDe(x.ville) || []).flatMap((z) => z.noms), restent = l.flatMap(noms);
      const partis = FN.lieux(s.d).filter((x) => !l.some((y) => y.ville === x.ville)), gardees = FN.lieux(s.d).length > partis.length, otes = new Set(partis.flatMap(noms).filter((x) => !restent.includes(x)));
      const [tete = { ville: '', zones: [], libre: '' }, ...plus] = l;
      s.d = { ...s.d, ...tete, plus, eviter: gardees ? s.d.eviter.filter((x) => !otes.has(x)) : [] };
    },
    // Une ou plusieurs villes choisies : [{ ville, zones, libre }]. En ajout, elles rejoignent les autres.
    // zones : les arrondissements ou quartiers à cocher, quand ils sont connus.
    villes(choix) {
      const { s } = app, avant = FN.lieux(s.d), ajout = FN.enAjout(s), seule = !ajout && choix.length === 1;
      const neufs = choix.map((x) => {
        const deja = avant.find((y) => y.ville === x.ville), zones = x.zones || [], libre = x.libre || '';
        return deja ? { ...deja, zones: [...new Set([...deja.zones, ...zones])], libre: deja.libre || libre } : { ville: x.ville, zones, libre };
      });
      const autres = (ajout ? avant : seule ? avant.slice(1) : []).filter((x) => !neufs.some((y) => y.ville === x.ville));
      const l = (ajout ? [...autres, ...neufs] : [...neufs, ...autres]).slice(0, FN.VILLES_MAX);
      // Une nouvelle ville ouvre ses quartiers.
      const i = l.findIndex((x) => !avant.some((y) => y.ville === x.ville)), quartiers = i >= 0 || s.max === 1;
      a.poserLieux(l);
      s.max = Math.max(s.max, 2);
      ouvrirCritere(quartiers ? { edit: 5, zo: i > 0 ? i : true } : { edit: reste() });
      env.question(app.s.edit);
      if (!app.s.edit) env.montrer('critere-1');
    },
    ville: (ville, zones, libre) => a.villes([{ ville, zones, libre }]),
    // Les quartiers de la ville numéro i.
    lieu(i, o) { const l = FN.lieux(app.s.d); l[i] = { ...l[i], ...o }; a.poserLieux(l); maj({}); },
    basculerZone(i, id) { const { zones } = FN.lieux(app.s.d)[i]; a.lieu(i, { zones: zones.includes(id) ? zones.filter((x) => x !== id) : [...zones, id] }); },
    retirerVille(i) { a.poserLieux(FN.lieux(app.s.d).filter((x, j) => j !== i)); maj({ city: null }); env.viser('ville3'); },
    ajouterVille() { ouvrirCritere({ edit: 1, ajout: true }); env.question(1); env.viser('ville3'); },
    critere(n) { vider(); ouvrirCritere({ edit: n, zo: n === 5 }); env.question(n); },
    replier() { const n = app.s.edit; vider(); ouvrirCritere({ edit: reste() }); env.question(app.s.edit); if (!reste()) env.montrer('critere-' + n); },
    suite() {
      const { s } = app, n = s.edit;
      if (FN.manque(n, s.d)) return;
      vider();
      const max = n === s.max && s.max < 5 ? s.max + 1 : s.max;
      ouvrirCritere({ max, edit: max < 5 ? max : 0 });
      env.question(app.s.edit);
      if (max === 5) env.montrer('critere-' + n);
    },
    valider() { const n = FN.incomplet(app.s.d); if (n) { ouvrirCritere({ edit: n }); env.question(n); } else a.aller(2); },
    // Depuis un texte à copier : ouvre la question sans réponse.
    completer() { const i = FN.incomplet(app.s.d), n = app.s.max < 5 ? Math.min(i, app.s.max) : i; if (app.s.step !== 1) { app.s.edit = n; a.aller(1); } ouvrirCritere({ edit: n }); env.question(n); },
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
    // La personne a donné ses nouveaux critères à son IA : la fiche du moment sert de repère.
    tableauAJour() { const fiche = FN.trace(app.s.d); maj({ copie: fiche, base: fiche }); },
    cocher: (x) => maj({ coches: app.s.coches.includes(x) ? app.s.coches.filter((y) => y !== x) : [...app.s.coches, x] }),
    decocher: () => maj({ coches: [] }),
    rechargerReperes() { const { s } = app; maj({ communes: s.communes === 'absent' ? '' : s.communes, reperes: {} }); },
    copier(id, texte) {
      // Copier le texte de la recherche coche la dernière étape, qui reste ouverte.
      const envoi = id === 'a1' ? { copie: FN.trace(app.s.d), open: id, done: [...new Set([...app.s.done, id])] } : {};
      env.copier(texte, () => maj({ copied: id, ...envoi }), () => maj({ bodies: { ...app.s.bodies, [id]: true } }));
    },
    sauver: () => env.telecharger('flair-nest-sauvegarde.json', FN.sauvegarde(app.s)),
    ouvrir: () => env.choisirFichier((texte) => {
      const r = FN.lireSauvegarde(texte), { s } = app;
      if (!r) return maj({ note: 'Ce fichier n’est pas une sauvegarde de cette page.' });
      const step = s.step || (r.max < 5 ? 1 : 2), open = s.step ? s.open : null;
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
    Object.assign(app.s, { edit: borne(edit), brut: {}, plage: {} });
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
  // Les anciennes communes viennent avec. Sans elles, le reste marche quand même.
  chargerCommunes: (fini) => charger('js/communes.js', (ok) => ok ? charger('js/anciennes.js', () => fini(true)) : fini(false)),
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
