// Útěk na drezíně: vyhodnocení rytmu, rychlost, náskok před balvanem.
import * as R from '../rules/index.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), K = R.UTEK;
export class Utek {
  constructor(h) { Object.defineProperty(this, 'h', { value: h, writable: true, enumerable: false }); Object.assign(this, { T: 0, d: 0, gap: K.naskok, v: 0, n: 0, slot: 0, combo: 0, win: null, turbo: 0, brzda: 0, p: {}, blizko: false }); }
  start() { const Z = this.h.zivi(); this.n = Z.length; for (const p of Z) this.p[p.id] = { q: 0, sl: {}, ok: 0, mel: 0, lin: 0 }; }
  // telefon posílá dávku stisků [doba, strana, odchylka ms]. Každá doba platí jednou a strany se musí střídat.
  pumpuj(p, b) {
    const u = this.p[p.id]; if (!u || !Array.isArray(b)) return 'nic'; const ted = R.uder(this.T), tol = R.TOLERANCE[p.lv] || R.TOLERANCE[1];
    for (const x of b.slice(0, 12)) { if (!Array.isArray(x)) continue; const [s, str, od] = x; if (!Number.isInteger(s) || s < this.slot || s > ted + 2 || u.sl[s] !== undefined || !(Math.abs(od) < 2000)) continue; u.sl[s] = str !== s % 2 ? 0.1 : Math.abs(od) <= tol[0] ? 1 : Math.abs(od) <= tol[1] ? 0.72 : 0.35; p.st.pump++; } return null;
  }
  tik(dt) {
    const h = this.h, G = h.G, Z = h.zivi(); this.T += dt; if (this.turbo > 0) this.turbo -= dt; if (this.brzda > 0) this.brzda -= dt;
    while (this.slot < R.UDERY.length && this.T > R.UDERY[this.slot] + K.zpozdeni) { // doba uplynula: kdo ji trefil a jak dobře
      const s = this.slot++, q = Z.map((p) => { const u = this.p[p.id] || (this.p[p.id] = { q: 0, sl: {}, ok: 0, mel: 0, lin: 0 }), x = u.sl[s] || 0; delete u.sl[s]; u.q += (x - u.q) * 0.34; u.mel++; if (x > 0.5) u.ok++; u.lin = x > 0 ? 0 : u.lin + 1; p.st.rytm = Math.round(100 * u.ok / u.mel); return x; });
      const spolu = q.length > 0 && q.every((x) => x > 0.5); this.combo = spolu ? this.combo + 1 : Math.max(0, this.combo - 3); this.s = q.reduce((a, x) => a + x, 0) / (q.length || 1); h.ev('doba', { s, q: Z.map((p, i) => [p.id, q[i]]), spolu, combo: this.combo }); if (spolu && this.combo % 8 === 0) h.ev('rytmus', { n: this.combo });
      const lin = Z.find((p) => this.p[p.id].lin === 6), dri = Z.find((p) => this.p[p.id].q > 0.7); if (lin && dri && Z.length > 1) h.ev('lenoch', { p: lin.id, maka: dri.id, v: Math.floor(h.rnd() * 3) });
    }
    const cil = (this.s || 0) * (1 + Math.min(K.spoluMax, this.combo * K.spolu)); this.v += ((this.T < 3200 ? 0 : 0.22 + cil * 0.9) - this.v) * Math.min(1, dt / 420); const v = Math.max(0, this.v + (this.turbo > 0 ? K.turbo : 0) - (this.brzda > 0 ? K.brzda : 0)), vb = this.T < 3000 ? 0.25 : K.balvan[G.set.tezke] + (this.T - 3000) / 1000 * K.zrychleni + K.guma * Math.max(0, this.gap - K.klid) / K.strop - (this.n === 1 ? 0.05 : 0) + (K.rozjezdy.some(([a, b]) => this.d > a && this.d < b) ? K.sila * clamp((this.gap - K.nejbliz) / 12, 0, 1) : 0);
    this.ted = v; this.d = Math.min(100, this.d + v * K.v * dt / 1000); this.gap = clamp(this.gap + (v - vb) * 11 * dt / 1000, 0, K.strop); if (this.gap < K.blizko && !this.blizko) { this.blizko = true; h.ev('blizko', { gap: this.gap }); } else if (this.gap > K.blizko + 5) this.blizko = false; 
    if (this.d >= 100) h.konecUteku(true); else if (this.gap <= 0 && this.T > 5000) h.konecUteku(false);
  }
  verejne() { return { T: Math.round(this.T), d: Math.round(this.d * 10) / 10, gap: Math.round(this.gap * 10) / 10, v: Math.round((this.ted || 0) * 100) / 100, co: this.combo, win: this.win, q: Object.fromEntries(Object.entries(this.p).map(([k, u]) => [k, Math.round(u.q * 100)])) }; }
}
