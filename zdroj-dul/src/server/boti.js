// Počítačoví horníci. Vidí jen to, co by viděl člověk: cedule, kanárka a veřejný stav.
import * as R from '../rules/index.js';
const SANCE = { svetlo: 0.8, kapky: 0.72, zlato: 0.78, tma: 0.5, prach: 0.3, krtek: 0.5 };
export class Boti {
  constructor(hra, rnd = Math.random, zastup = () => false) { Object.assign(this, { h: hra, rnd, zastup, t: {}, m: {} }); } // zastup(hráč) = telefon vypadl, hraje za něj počítač
  tik(dt) {
    const h = this.h, G = h.G, r = this.rnd, ch = G.set.chytri; if (G.pz) return;
    for (const b of h.hraci()) { if (!b.bot && !this.zastup(b)) continue; const go = (k, x) => h.prikaz(b.id, { k, ...x }), key = G.ph + G.kolo, M = this.m[b.id] && this.m[b.id].key === key ? this.m[b.id] : (this.m[b.id] = { key, t: 700 + r() * 2200, prd: b.zije && r() < 0.34 ? 1200 + r() * 3000 : 1e9, sab: 900 + r() * 3200, n: 0 });
      if (G.ph === 'utek' && b.zije) { this.pumpa(b, M, ch); if ((M.prd -= dt / 6) < 0) { M.prd = 1e9; go('prd'); } continue; }
      if (!b.zije) { if (['jizda', 'volba', 'utek'].includes(G.ph) && (M.sab -= dt) < 0) { M.sab = 3500 + r() * 5000; const L = Object.entries(R.SABOTAZE).filter(([, d]) => d.cena <= b.en), e = L[Math.floor(r() * L.length)], Z = h.zivi(); if (r() < 0.3) go('emoce', { e: Object.keys(R.EMOCE)[Math.floor(r() * 6)] }); else if (e && Z.length) go('sabotaz', { s: e[0], ko: Z[Math.floor(r() * Z.length)].id }); } continue; }
      if (['jizda', 'volba'].includes(G.ph) && (M.prd -= dt) < 0) { M.prd = 1e9; if (h.smiPrd() && !b.cd) go('prd'); }
      if (G.ph === 'volba' && !b.om) { if ((M.t -= dt) < 0) { const F = h.verejne().F, pl = F.ce.map((c, i) => (SANCE[c] || 0.5) - (F.kan === i ? 0.55 : 0) + (r() - 0.5) * [1.1, 0.5, 0.15][ch]), l = pl.indexOf(Math.max(...pl)); go('vol', { l }); M.n++; M.t = M.n < 3 && r() < 0.35 ? 900 + r() * 2600 : 1e9; } }
      if (G.ph === 'naraz' && b.lano && !b.visi) { const q = h.zivi().find((p) => p.visi); if (q && (M.t -= dt * 1.6) < 0) { M.t = 1e9; if (r() < [0.35, 0.55, 0.8][ch]) go('lano', { ko: q.id }); } }
      if (G.ph === 'hlasovani' && (M.t -= dt) < 0) { M.t = 1e9; const D = h.hraci().filter((p) => p !== b); go('hlas', { ko: D[Math.floor(r() * D.length)].id }); }
    }
  }
  pumpa(b, M, ch) { const U = this.h.G.U, s = R.uder(U.T); if (M.slot === s || U.T < R.UDERY[s]) return; M.slot = s; if (this.rnd() < [0.24, 0.13, 0.06][ch]) return; this.h.prikaz(b.id, { k: 'pumpa', b: [[s, s % 2, (this.rnd() - 0.5) * [420, 280, 180][ch]]] }); }
}
