// Počítačoví kuchaři. Vidí jen to, co by viděl člověk: veřejný stav a svoje suroviny.
import * as R from '../rules/index.js';
const { ING } = R;
export class Boti {
  constructor(hra, rnd = Math.random, zastup = () => false) { this.h = hra; this.rnd = rnd; this.zastup = zastup; // zastup(hráč) = telefon vypadl, hraje za něj počítač
    this.t = {}; this.m = {}; }
  tik(dt) {
    const G = this.h.G, ch = [1.45, 1, 0.72][G.set.chytri]; if (G.pz) return;
    for (const b of this.h.hraci()) {
      if (!b.bot && !this.zastup(b)) continue;
      if (G.ph === 'mini') { const d = R.MINIHRY[G.mini.g], u = (G.dur - G.left - R.MINI.ready) / d.ms, key = G.rd + b.id; if (!this.m[key]) this.m[key] = d.hvezdy[b.lv][1] * (0.62 + this.rnd() * 0.85) / Math.sqrt(ch); if (u > 0) { const v = Math.round(this.m[key] * Math.min(1, u)); if (v > b.mv) this.h.prikaz(b.id, { k: 'mini', v }); } continue; }
      if (G.ph !== 'cook') { this.t[b.id] = 3200 + this.rnd() * 2500; continue; }
      if ((this.t[b.id] = (this.t[b.id] || 0) - dt) > 0) continue; this.t[b.id] = (2900 + this.rnd() * 3400) * ch; this.hraj(b.id);
    }
  }
  hraj(id) {
    const G = this.h.G, V = this.h.verejne(), me = this.h.tajne(id), ja = V.P.find((p) => p.id === id), r = this.rnd, go = (k, x) => this.h.prikaz(id, { k, ...x }), druzi = V.P.filter((p) => p.id !== id), volne = V.obj.sl.filter((s) => !s[2]), moje = volne.filter((s) => s[1] === ja.s).map((s) => s[0]), mam = (k) => me.hand.filter((c) => c[1] === k).length, patro = volne.length ? Math.min(...volne.map((s) => ING[s[0]].patro)) : 9;
    const nab = me.off.find((o) => o.ko === id); if (nab) { const chci = moje.includes(nab.k) && !mam(nab.k), da = nab.chce ? mam(nab.chce) && !moje.includes(nab.chce) : true; const c = me.hand.find((x) => (nab.chce ? x[1] === nab.chce : !moje.includes(x[1]) && !ING[x[1]].fuj)); if (c) return go('odpoved', { o: nab.i, ano: chci || (da && r() < 0.6), c: c[0] }); return go('odpoved', { o: nab.i, ano: false }); }
    const dam = me.hand.find((c) => moje.includes(c[1]) && ING[c[1]].patro <= patro); if (dam) return go('dat', { c: dam[0] });
    const fuj = me.hand.find((c) => ING[c[1]].fuj); if (fuj && me.mis && me.mis.k === 'saboter' && !me.mis.ok && r() < 0.5 && !go('dat', { c: fuj[0] })) return 0;
    if (!me.tg) { for (const c of me.hand) { const s = volne.find((x) => x[0] === c[1] && x[1] !== ja.s), q = s && druzi.find((p) => p.s === s[1]); if (q && q.n < R.RUKA && r() < 0.8) return go('poslat', { c: c[0], ko: q.id }); } }
    const chci = moje.find((k) => !mam(k)), zbyt = me.hand.find((c) => !ING[c[1]].fuj && !moje.includes(c[1])); // občas zkusí výměnu, nejradši s člověkem
    if (chci && zbyt && !me.tg && !me.off.length && r() < (me.mis && me.mis.k === 'obchodnik' && !me.mis.ok ? 0.4 : 0.1)) { const L = druzi.filter((p) => !p.bot), q = (L.length && r() < 0.7 ? L : druzi), ko = q[Math.floor(r() * q.length)]; return go('nabidka', { c: zbyt[0], ko: ko.id, chce: r() < 0.5 ? chci : '' }); }
    if (fuj && me.chi >= 1 && !me.tg && r() < 0.5) return go('poslat', { c: fuj[0], ko: druzi[Math.floor(r() * druzi.length)].id });
    if (!me.box && r() < 0.25) return go('akce', { a: 'krabice' });
    if (me.chi >= 2 && r() < 0.28) { const q = r() < 0.6 ? druzi.slice().sort((a, b) => b.pts - a.pts)[0] : druzi[Math.floor(r() * 3)]; return go('akce', { a: !G.set.snadne && r() < 0.55 ? 'krast' : 'spagety', ko: q.id }); }
    if (me.chi >= 4 && !me.sh && r() < 0.3) return go('akce', { a: 'stit' });
    return 0;
  }
}
