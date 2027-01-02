// Síň slávy v paměti televize. Zapisují se jen hry, které někdo dohrál.
import { store } from '../shared/dom.js';
const K = 'dul-rekordy', nacti = () => { const x = store.get(K); return x && Array.isArray(x.T) && x.J ? x : { T: [], J: {} }; }, own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
export function zapis(G, por) {
  const x = nacti(); x.T.push({ t: Date.now(), b: por.reduce((a, p) => a + p.pts, 0), u: G.U && G.U.win ? 1 : 0, jm: por.map((p) => p.nm) }); x.T.sort((a, b) => b.b - a.b || b.t - a.t); x.T.length = Math.min(5, x.T.length);
  por.forEach((p) => { if (p.bot) return; const k = p.nm.trim().toLowerCase(), o = own(x.J, k) ? x.J[k] : { best: 0, w: 0, prd: 0 }; x.J[k] = { nm: p.nm, av: p.av, s: p.seat, best: Math.max(o.best, p.pts), w: o.w + (p.pts === por[0].pts ? 1 : 0), prd: (o.prd || 0) + p.st.zas }; }); store.set(K, x);
}
export function html(obr, esc) {
  const x = nacti(), J = Object.values(x.J).sort((a, b) => b.w - a.w || b.best - a.best).slice(0, 5); if (!x.T.length) return '<p class="prazdno">Zatím tu nikdo není. Dohrajte jednu směnu a zapíše se sem.</p>';
  return `<div class="rek"><div><h3>Horníci</h3><ol>${J.map((p) => `<li><img src="${obr(p.av, p.s | 0, 110, { hlava: true })}" alt=""><span>${esc(p.nm)}<small>nejvíc ${p.best | 0} bodů, smradlavé zásahy: ${p.prd | 0}</small></span><strong>${p.w | 0}×</strong></li>`).join('')}</ol></div><div><h3>Nejlepší směny</h3><ol>${x.T.map((t) => `<li><strong>${t.b | 0}</strong><span>${t.u ? 'Balvanu utekli' : 'Balvan je dohnal'}<small>${t.jm.map(esc).join(', ')}</small></span></li>`).join('')}</ol></div></div>`;
}
