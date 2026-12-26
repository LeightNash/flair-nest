// Petit moteur d'affichage. h() décrit un élément, FN.poser() met la page à jour
// en gardant ce qui n'a pas changé : le champ en cours de frappe, la vidéo, le défilement.
(function (FN) {
const h = (tag, p, ...enfants) => ({ tag, p: p || {}, enfants: enfants.flat(Infinity).map((x) => x === false || x === null || x === undefined || x === '' ? null : typeof x === 'object' ? x : String(x)) });
const SVG = 'http://www.w3.org/2000/svg';
const PROPRIETES = ['value', 'checked', 'muted'];

function regler(e, p, avant) {
  for (const k of new Set([...Object.keys(avant), ...Object.keys(p)])) {
    const v = p[k];
    if (k === 'key') continue;
    if (k.startsWith('on')) e[k] = v || null;
    else if (PROPRIETES.includes(k)) { if (e[k] !== v) e[k] = v ?? ''; }
    else if (k === 'style') { for (const s in v) e.style.setProperty(s, v[s]); }
    else if (v === avant[k]) continue;
    else if (k.startsWith('aria-') && typeof v === 'boolean') e.setAttribute(k, String(v));
    else if (v === undefined || v === null || v === false) e.removeAttribute(k);
    else e.setAttribute(k, v === true ? '' : v);
  }
}
function creer(v, ns) {
  if (v === null) return document.createComment('');
  if (typeof v === 'string') return document.createTextNode(v);
  if (v.tag === 'svg') ns = SVG;
  const e = ns ? document.createElementNS(ns, v.tag) : document.createElement(v.tag);
  regler(e, v.p, {});
  e.vue = v;
  v.enfants.forEach((x) => e.appendChild(creer(x, ns)));
  return e;
}
function poser(parent, vues, ns) {
  const anciens = [...parent.childNodes];
  vues.forEach((v, i) => {
    const e = anciens[i];
    if (!e) return parent.appendChild(creer(v, ns));
    if (v === null && e.nodeType === 8) return;
    if (typeof v === 'string' && e.nodeType === 3) { if (e.data !== v) e.data = v; return; }
    const a = e.vue;
    if (v && a && typeof v === 'object' && a.tag === v.tag && a.p.key === v.p.key && a.p.id === v.p.id) {
      const n = v.tag === 'svg' ? SVG : ns;
      poser(e, v.enfants, n);
      regler(e, v.p, a.p);
      e.vue = v;
    } else parent.replaceChild(creer(v, ns), e);
  });
  anciens.slice(vues.length).forEach((e) => e.remove());
}
Object.assign(FN, { h, poser });
})(globalThis.FN = globalThis.FN || {});
