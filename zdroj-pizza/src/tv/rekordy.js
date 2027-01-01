// Rekordy v paměti televize: nejlepší pizzerie a nejlepší kuchaři (jen hry na 5 pizz).
import { store } from '../shared/dom.js';
const K = 'pizza-rekordy', nacti = () => { const x = store.get(K); return x && Array.isArray(x.T) && x.J ? x : { T: [], J: {} }; };
export function zapis(G, por) {
  if (G.set.kola !== 5) return null; const x = nacti(), z = { t: Date.now(), b: G.tym, jm: por.map((p) => p.nm) }, byl = x.T.length; x.T.push(z); x.T.sort((a, b) => b.b - a.b); const tym = x.T.indexOf(z) + 1; x.T.length = Math.min(5, x.T.length);
  por.forEach((p, i) => { if (p.bot) return; const k = p.nm.trim().toLowerCase(), o = Object.prototype.hasOwnProperty.call(x.J, k) ? x.J[k] : { best: 0, w: 0, g: 0 }; x.J[k] = { nm: p.nm, av: p.av, s: p.seat, best: Math.max(o.best, p.pts), w: o.w + (p.pts === por[0].pts ? 1 : 0), g: o.g + 1 }; }); store.set(K, x); return { tym: byl ? tym : 0 };
}
export function html(obr, esc) {
  const x = nacti(), J = Object.values(x.J).sort((a, b) => b.best - a.best).slice(0, 5); if (!x.T.length) return '<p class="prazdno">Zatím tu nic není. Dohrajte hru na 5 pizz a zapíše se sem.</p>';
  return `<div class="rek"><div><h3>Pizzerie</h3><ol>${x.T.map((t) => `<li><strong>${t.b | 0}</strong><span>${t.jm.map(esc).join(', ')}</span></li>`).join('')}</ol></div><div><h3>Kuchaři</h3><ol>${J.map((p) => `<li><img src="${obr(p.av, p.s | 0, 110, { hlava: true })}" alt=""><strong>${p.best | 0}</strong><span>${esc(p.nm)}</span><small>${p.w | 0}× vyhrál</small></li>`).join('')}</ol></div></div>`.replace(/× vyhrál/g, '× první');
}
