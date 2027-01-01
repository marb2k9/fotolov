// Síň slávy: ukládá se v televizi a kopii drží i telefony, aby se neztratila.
const KEY = 'hejkal-sin-slavy', blank = () => ({ f: '', ep: 0, P: {}, H: [] });
export const has = (b) => Object.keys(b.P).length > 0;
const clean = (b) => { const o = blank(); if (!b || typeof b !== 'object') return o; o.ep = b.ep | 0; o.f = String(b.f || '').slice(0, 12); for (const [k, p] of Object.entries(b.P || {}).slice(0, 60)) if (p && typeof p.nm === 'string') o.P[k.slice(0, 16)] = { nm: p.nm.slice(0, 12), av: String(p.av).slice(0, 12), g: p.g | 0, w: p.w | 0, best: p.best | 0, sum: p.sum | 0, t: +p.t || 0 }; for (const h of (Array.isArray(b.H) ? b.H : []).slice(0, 30)) if (h && +h.t) o.H.push({ t: +h.t, w: h.w | 0, n: (Array.isArray(h.n) ? h.n : []).slice(0, 4).map((x) => String(x).slice(0, 12)), hp: [(h.hp || [])[0] | 0, (h.hp || [])[1] | 0], z: String(h.z || '').slice(0, 60) }); return o; };
export const load = () => { try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return blank(); } };
export { clean };
export const wipe = (b) => ({ f: b.f, ep: b.ep + 1, P: {}, H: [] });
export const save = (b) => { try { localStorage.setItem(KEY, JSON.stringify(b)); } catch (e) { /* bez úložiště */ } };
// spojení dvou kopií: čísla jen rostou, takže platí vždy to vyšší; po vymazání vyhrává novější „epocha“
export function merge(a, b) {
  a = clean(a); b = clean(b); if (a.ep !== b.ep) return a.ep > b.ep ? a : b;
  for (const [k, q] of Object.entries(b.P)) { const p = a.P[k]; if (!p) a.P[k] = q; else a.P[k] = { ...(q.t > p.t ? q : p), g: Math.max(p.g, q.g), w: Math.max(p.w, q.w), best: Math.max(p.best, q.best), sum: Math.max(p.sum, q.sum), t: Math.max(p.t, q.t) }; }
  const seen = new Set(a.H.map((h) => h.t)); b.H.forEach((h) => { if (!seen.has(h.t)) a.H.push(h); }); a.H.sort((x, y) => y.t - x.t); a.H.length = Math.min(30, a.H.length); return a;
}
export const sign = (b) => { let h = b.ep; for (const k of Object.keys(b.P).sort()) { const p = b.P[k]; h = (h * 31 + p.g * 7 + p.w * 13 + p.best * 17 + p.sum) | 0; } return h + ':' + b.H.length + ':' + Object.keys(b.P).length; };
export function record(b, players, win, hp, prize, now, names = []) { // players: [{nm, av, team, pts}]
  const rec = {}; for (const p of players) { const k = p.nm.trim().toLowerCase(), o = (Object.prototype.hasOwnProperty.call(b.P, k) && b.P[k]) || { nm: p.nm, av: p.av, g: 0, w: 0, best: 0, sum: 0, t: 0 }; if (p.pts > o.best && o.g > 0) rec[p.id] = true; b.P[k] = { nm: p.nm, av: p.av, g: o.g + 1, w: o.w + (win === p.team || win === 2 ? 1 : 0), best: Math.max(o.best, p.pts), sum: o.sum + p.pts, t: now }; }
  b.H.unshift({ t: now, w: win, n: names, hp, z: prize || '' }); b.H.length = Math.min(30, b.H.length); return rec;
}
export const top = (b, key, n = 5) => Object.values(b.P).filter((p) => p[key] > 0).sort((x, y) => y[key] - x[key] || y.sum - x.sum).slice(0, n);
export const PTS = { ok: 10, animal: 20, run: 15, win: 50, draw: 25 };
