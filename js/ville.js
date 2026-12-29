// Les repères chiffrés de la ville, ajoutés au premier texte à copier. Les chiffres viennent de js/reperes,
// un fichier par département, chargé quand la ville est connue. Sans lui, le texte reste complet, sans repères.
(function (FN) {
// Même ordre que COLONNES dans essais/preparer_reperes.js.
const COLONNES = ['appart', 'bas', 'haut', 't1t2', 't3', 'maison', 'calculA', 'calculM', 'prudenceA', 'prudenceM',
  'reel', 'reelBas', 'reelHaut', 'reel1an', 'niveau', 'annee',
  'tendue', 'preavisVide', 'preavisMeuble', 'encadrement', 'frais', 'apl',
  'dpeFG', 'dpeG', 'meubles', 'vides', 'fibre',
  'voiture', 'transports', 'marche', 'velo',
  'commerces', 'pharmacies', 'medecins', 'gares', 'cambriolages', 'vols'];
const RIEN = { bloc: '', onglet: '', regle: '' };

let index = null;
function communeDe(ville) {
  const liste = FN.preparerCommunes();
  if (!liste) return null;
  if (!index) index = new Map(liste.map((c) => [c.nom, c]));
  return index.get(ville) || null;
}
// Le code du département de la ville, ou rien si elle n'est pas dans la liste des communes.
const depDe = (ville) => (communeDe(ville) || { code: '' }).code;

// Les valeurs d'une commune ou d'un arrondissement. Une donnée absente est une case vide.
function ligne(fichier, nom) {
  if (!Object.hasOwn(fichier.lignes, nom)) return null;
  const propres = fichier.lignes[nom].split('|');
  let n = 0;
  const r = {};
  COLONNES.forEach((c, i) => { r[c] = i in fichier.commun ? fichier.commun[i] : propres[n++]; });
  r.encadrement = r.encadrement === '' ? null : fichier.encadrements[r.encadrement];
  return r;
}

const nb = (v) => v.replace('.', ',');
const prix = (v) => Number(v).toFixed(2).replace('.', ',');
const date = (v) => v.split('-').reverse().join('/');
const liste = (l) => l.filter(Boolean).join(' ; ');
const NIVEAUX = { v: 'la ville', c: 'la ville centre', p: 'une partie de l’agglomération', a: 'l’agglomération entière' };

// Ce qui sert à cette recherche : le type de logement, et vide ou meublé.
function besoins(d) {
  const t = d.types, tous = !t.length, a = (...x) => tous || x.some((y) => t.includes(y));
  return { appart: a('Studio', 'T1', 'T2', 'T3', 'T4', 'T5 ou plus'), petit: a('Studio', 'T1', 'T2'), grand: a('T3', 'T4', 'T5 ou plus'), maison: a('Maison'), vide: d.meuble !== 'Meublé', meuble: d.meuble !== 'Vide' };
}

// Les loyers d'annonce d'une ligne, en une phrase sans source. surPlace : « commune » ou « arrondissement ».
function annonces(r, b, surPlace, court) {
  const zone = { c: surPlace, i: 'l’intercommunalité', z: 'une zone plus large' };
  const note = (calcul, prudence) => court ? (prudence ? ' (à prendre avec prudence)' : '') : (calcul ? ', calculé sur ' + zone[calcul] : '') + (prudence ? ', peu d’annonces, à prendre avec prudence' : '');
  const appart = b.appart ? liste([
    r.appart && 'appartement ' + prix(r.appart) + ' €/m²' + (r.bas && r.haut ? ' (entre ' + prix(r.bas) + ' et ' + prix(r.haut) + ')' : ''),
    b.petit && r.t1t2 && '1 ou 2 pièces ' + prix(r.t1t2) + ' €/m²',
    b.grand && r.t3 && '3 pièces et plus ' + prix(r.t3) + ' €/m²'
  ]) : '';
  return liste([
    appart && appart + note(r.calculA, r.prudenceA),
    b.maison && r.maison && 'maison ' + prix(r.maison) + ' €/m²' + note(r.calculM, r.prudenceM)
  ]);
}

// Les phrases d'une commune ou d'un arrondissement : [sujet, texte].
function phrases(r, b, surPlace) {
  const p = [], dire = (k, x) => { if (x) p.push([k, x]); };
  const a = annonces(r, b, surPlace);
  dire('annonce', a && 'Loyer d’annonce estimé, charges comprises, logement vide (ANIL, 3e trimestre 2025) : ' + a + '.' + (b.vide ? '' : ' Aucun chiffre pour un meublé, en général plus cher.'));
  dire('paye', b.vide && r.reel && 'Loyer payé par les locataires en place, hors charges, logement vide du privé (observatoires locaux des loyers, ' + r.annee + (r.niveau ? ', mesuré sur ' + NIVEAUX[r.niveau] : '') + ') : ' + prix(r.reel) + ' €/m²' +
    (r.reelBas && r.reelHaut ? ', la moitié des loyers entre ' + prix(r.reelBas) + ' et ' + prix(r.reelHaut) : '') + (r.reel1an ? ' ; arrivés depuis moins d’un an : ' + prix(r.reel1an) + ' €/m²' : '') + '.');
  dire('tendue', r.tendue && 'Zone tendue : ' + { o: 'oui', n: 'non', t: 'non (zone touristique, pour la fiscalité seulement)' }[r.tendue] + ' (ministère du Logement, décret du 22/12/2025).');
  const preavis = liste([b.vide && r.preavisVide && r.preavisVide + ' mois en vide', b.meuble && r.preavisMeuble && r.preavisMeuble + ' mois en meublé']);
  dire('preavis', preavis && 'Préavis pour quitter le logement : ' + preavis + ' (Service Public, 2026). Des cas personnels peuvent le réduire.');
  if (r.encadrement) {
    const [v, fin, bareme, lien] = r.encadrement;
    dire('encadrement', 'Encadrement des loyers : ' + v + (fin ? ', prévu jusqu’au ' + date(fin) : '') + (bareme ? ', barème actuel jusqu’au ' + date(bareme) : '') + ' (Service Public, 2026).' + (lien ? ' Barème : ' + lien : ''));
  } else dire('encadrement', 'Encadrement des loyers : non (Service Public, 2026).');
  dire('frais', r.frais && 'Frais d’agence payés par le locataire : au plus ' + prix(r.frais) + ' €/m² pour la visite, le dossier et le bail, plus 3,03 €/m² pour l’état des lieux, et jamais plus que la moitié de la facture (Service Public, 2026).');
  dire('apl', r.apl && 'Zone APL : ' + r.apl + ' (ministère du Logement, zonage de 2021, contrôlé en 2026).');
  dire('dpe', b.appart && r.dpeFG && 'DPE des appartements diagnostiqués : ' + nb(r.dpeFG) + ' % classés F ou G' + (r.dpeG ? ', dont ' + nb(r.dpeG) + ' % G' : '') + ' (Ademe, juillet 2021 à décembre 2026). Cela ne représente pas tous les logements.');
  const parc = liste([b.vide && r.vides && nb(r.vides) + ' % louées vides dans le privé', b.meuble && r.meubles && nb(r.meubles) + ' % louées meublées']);
  dire('parc', parc && 'Part des résidences principales : ' + parc + ' (Insee, 2023).');
  dire('fibre', r.fibre && 'Fibre : ' + nb(r.fibre) + ' % des logements et locaux peuvent l’avoir (Arcep, 3e trimestre 2026).');
  const trajets = [['voiture', r.voiture], ['transports en commun', r.transports], ['marche', r.marche], ['vélo', r.velo]].filter((x) => x[1]).map(([k, v]) => k + ' ' + nb(v) + ' %').join(', ');
  dire('trajets', trajets && 'Trajets vers le travail, moyen principal : ' + trajets + ' (Insee, 2023).');
  const proches = [[r.commerces, ' commerces alimentaires'], [r.pharmacies, ' pharmacies'], [r.medecins, ' médecins généralistes']].filter((x) => x[0]).map(([v, k]) => nb(v) + k).join(', ');
  dire('proches', proches && 'Pour 10 000 habitants : ' + proches + ' (Insee, 2025).');
  dire('gares', r.gares && 'Gares de voyageurs, sans le métro ni le tram : ' + (r.gares === '0' ? 'aucune' : r.gares) + ' (Insee, 2025).');
  const faits = liste([r.cambriolages && nb(r.cambriolages) + ' cambriolages pour 1 000 logements', r.vols && nb(r.vols) + ' vols sans violence pour 1 000 habitants']);
  dire('faits', faits && 'Faits enregistrés en 2025, à ne pas additionner (SSMSI, ministère de l’Intérieur) : ' + faits + '.');
  return p;
}
const puces = (p) => p.map((x) => '- ' + x[1]).join('\n');

// Les repères d'une seule ville : le bloc, et ce qu'il faut savoir pour la règle. Rien s'ils manquent.
function reperesVille(d) {
  const c = communeDe(d.ville), fichier = c && FN.REPERES && FN.REPERES[c.code], ville = fichier && ligne(fichier, c.brut);
  if (!ville) return null;
  const b = besoins(d), communes = phrases(ville, b, 'la commune'), parties = [puces(communes)];
  let loyers = communes.some((x) => x[0] === 'annonce'), payes = communes.some((x) => x[0] === 'paye');
  if (FN.estArr(d.ville)) {
    const zones = FN.zonesDe(d.ville), choisies = FN.zonesOfficielles(d), de = (z) => ligne(fichier, c.brut + '#' + z.id);
    if (choisies.length) {
      // Pour un arrondissement choisi, seulement ce qui diffère de la ville entière.
      const deja = new Set(communes.map((x) => x[1]));
      choisies.forEach((z) => {
        const r = de(z), p = r ? phrases(r, b, 'l’arrondissement').filter((x) => !deja.has(x[1])) : [];
        if (!p.length) return;
        parties.push(z.t + ' :\n' + puces(p));
        loyers = loyers || p.some((x) => x[0] === 'annonce');
        payes = payes || p.some((x) => x[0] === 'paye');
      });
    } else {
      const tableau = zones.map((z) => { const r = de(z), a = r ? annonces(r, b, 'l’arrondissement', true) : ''; return a && '- ' + z.court + ' : ' + a; }).filter(Boolean);
      if (tableau.length) {
        parties.push('Loyer d’annonce par arrondissement, charges comprises, logement vide (ANIL, 3e trimestre 2025) :\n' + tableau.join('\n'));
        loyers = true;
      }
    }
  }
  if (loyers && payes) parties.push('Ne compare pas le loyer d’annonce, charges comprises, au loyer payé, hors charges : ils ne mesurent pas la même chose.');
  const bloc = '\n\nREPÈRES DE LA VILLE : ' + d.ville + (d.ville.includes('(') || d.ville === c.dep ? '' : ' (' + c.dep + ')') + '\nDes chiffres pour situer les annonces, pas des critères.\n' + parties.join('\n\n');
  return { bloc, loyers, lien: ville.encadrement && ville.encadrement[3], nom: d.ville };
}

// Le bloc à insérer, la ligne d'onglet et la règle qui vont avec, pour toutes les villes de la recherche.
// Tout est vide si les repères manquent.
function reperes(d) {
  const l = FN.lieux(d).map((x) => reperesVille({ ...d, ...x })).filter(Boolean), plusieurs = l.length > 1;
  if (!l.length) return RIEN;
  const consignes = [
    l.some((x) => x.loyers) && 'Comparer le loyer au m² de chaque annonce (loyer charges comprises divisé par la surface) au loyer d’annonce au m² de la ville ou de l’arrondissement, pour le même type, et noter l’écart dans À vérifier, sur la ligne Infos. Ne pas le comparer au loyer payé, hors charges.' + (d.meuble !== 'Vide' ? ' Pour un meublé, préciser que le repère concerne les logements vides.' : '') + (FN.enColoc(d) ? ' Ne pas faire cette comparaison pour une chambre en colocation.' : ''),
    ...l.filter((x) => x.lien).map((x) => 'Les loyers sont encadrés ' + (plusieurs ? 'pour ' + x.nom : 'ici') + ' : vérifier le barème sur ' + x.lien + ' et le rappeler sur la ligne Infos.'),
    'Si une annonce contredit cet onglet sur l’encadrement des loyers, le noter dans Infos, sans trancher.'
  ].filter(Boolean);
  return {
    bloc: l.map((x) => x.bloc).join(''),
    onglet: plusieurs ? '\n- Repères : recopie mot pour mot les ' + l.length + ' blocs « REPÈRES DE LA VILLE », en bas.' : '\n- Repères : recopie mot pour mot le bloc « REPÈRES DE LA VILLE », en bas.',
    regle: '\n23. Onglet Repères. ' + consignes.join(' ') + ' Ne jamais écarter une annonce ni changer son Avis pour cette raison.'
  };
}

Object.assign(FN, { REPERES_COLONNES: COLONNES, depDe, reperes });
})(globalThis.FN = globalThis.FN || {});
