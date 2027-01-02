// Síň slávy v paměti televize: nejlepší stavitelé a nejlepší věže. Zapisují se jen hry, které někdo dohrál.
import { store } from '../shared/dom.js';
const K = 'stavba-rekordy', nacti = () => { const x = store.get(K); return x && Array.isArray(x.T) && x.J ? x : { T: [], J: {} }; }, RAD = { kolaps: 0, cast: 1, perfekt: 2 }, own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
export const JAK = { perfekt: 'Stojí celá', cast: 'Stojí napůl', kolaps: 'Spadla' };
export function zapis(G, por) {
  const x = nacti(), z = { t: Date.now(), v: G.sim.vysledek, m: G.sim.vys0 * 3, jm: por.map((p) => p.nm) }; x.T.push(z); x.T.sort((a, b) => RAD[b.v] - RAD[a.v] || b.m - a.m || b.t - a.t); x.T.length = Math.min(5, x.T.length);
  por.forEach((p) => { if (p.bot) return; const k = p.nm.trim().toLowerCase(), o = own(x.J, k) ? x.J[k] : { best: 0, w: 0, g: 0 }; x.J[k] = { nm: p.nm, av: p.av, s: p.seat, best: Math.max(o.best, p.pts), w: o.w + (p.pts === por[0].pts ? 1 : 0), g: o.g + 1 }; }); store.set(K, x);
}
export function html(obr, esc) {
  const x = nacti(), J = Object.values(x.J).sort((a, b) => b.w - a.w || b.best - a.best).slice(0, 5); if (!x.T.length) return '<p class="prazdno">Zatím tu nikdo není. Dohrajte jednu stavbu a zapíše se sem.</p>';
  return `<div class="rek"><div><h3>Stavitelé</h3><ol>${J.map((p) => `<li><img src="${obr(p.av, p.s | 0, 110, { hlava: true })}" alt=""><span>${esc(p.nm)}<small>${p.w | 0}× první, nejvíc ${p.best | 0} bodů</small></span><strong>${p.w | 0}×</strong></li>`).join('')}</ol></div><div><h3>Věže</h3><ol>${x.T.map((t) => `<li><strong>${t.m | 0} m</strong><span>${JAK[t.v] || ''}<small>${t.jm.map(esc).join(', ')}</small></span></li>`).join('')}</ol></div></div>`;
}
