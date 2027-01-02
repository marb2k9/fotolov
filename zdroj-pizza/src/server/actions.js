// Účinky speciálních akcí. (h = hra, p = kdo, q = komu). Vrátí důvod, když akce nejde.
import * as R from '../rules/index.js';
const { ING } = R;
export const krabice = {
  lednice(h, p) { const k = [...new Set(h.volna().filter((s) => s.p === p.id).map((s) => s.k))].find((x) => h.chybi(p, x) > 0) || (p.mis && p.mis.ing && !p.mis.ok ? p.mis.ing : null); if (!k || p.hand.length >= R.RUKA) return false; h.doruc(p, k, 'lednice'); return true; },
  papricky(h, p) { h.chilli(p, 3); return true; },
  kolotoc(h) { const H = h.hraci(), r = H.map((x) => x.hand); H.forEach((x, i) => { x.hand = r[(i + H.length - 1) % H.length]; }); h.G.off = []; H.forEach((x) => h.vzkaz(x, 'kolotoc')); return true; },
  prd(h, p) { h.hraci().filter((x) => x !== p).forEach((x) => { if (x.sh > 0) h.vzkaz(x, 'branil'); else { x.sm = R.EFEKT.smrad; h.vzkaz(x, 'prd'); } }); return true; },
  uklid(h, p) { const n = p.hand.filter((c) => ING[c.k].fuj).length; if (!n) return false; p.hand = p.hand.filter((c) => !ING[c.k].fuj); return true; },
};
export const akce = {
  krast(h, p, q) {
    if (!q.hand.length) return { why: 'prazdno', kdo: q.id }; if (p.hand.length >= R.RUKA) return 'mojeplno';
    if (q.sh > 0) { h.ev('stitkrad', { od: p.id, ko: q.id }); h.vzkaz(p, 'odraz', { kdo: q.id }); h.vzkaz(q, 'branil'); return null; }
    const c = h.vyber(q.hand); h.dej(q, p, c); p.st.krad++; h.ev('krast', { od: p.id, ko: q.id }); h.vzkaz(p, 'ukradl', { ing: c.k, kdo: q.id }); h.vzkaz(q, 'okraden', { ing: c.k, kdo: p.id }); h.ukol(p, 'zlodej'); return null;
  },
  spagety(h, p, q) {
    if (q.sh > 0) { h.ev('stitspag', { od: p.id, ko: q.id }); h.vzkaz(p, 'odraz', { kdo: q.id }); h.vzkaz(q, 'branil'); return null; }
    if (q.tg > 0) return { why: 'uzje', kdo: q.id }; q.tg = R.EFEKT.spagety; h.G.off = h.G.off.filter((o) => o.od !== q.id); h.ev('spagety', { od: p.id, ko: q.id }); h.vzkaz(q, 'zamotan', { kdo: p.id }); h.ukol(p, 'motac'); return null;
  },
  stit(h, p) { if (p.sh > 0) return 'uzmas'; p.sh = R.EFEKT.stit; h.ev('stit', { p: p.id }); return null; },
  krabice(h, p) {
    let k = h.vaha(R.KRABICE, (_, x) => R.plati(h.G.set, x)); if (!krabice[k](h, p)) { k = 'papricky'; krabice[k](h, p); }
    p.box = k; h.ev('krabice', { p: p.id, co: k }); h.vzkaz(p, 'krabice', { co: k }); return null;
  },
};
