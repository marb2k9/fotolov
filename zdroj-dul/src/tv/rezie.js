// Režisér: z pravidel a času spočítá, co je zrovna vidět. Výsledek je obyčejný objekt čísel (stav),
// který se dá nakreslit, uložit do záznamu a znovu přehrát. O kreslení ani o síti neví nic.
import * as R from '../rules/index.js';
import { VYH, kolejX, hl, lerp, clamp } from './modely.js';
export const ROZ = 3.3, KROK_V = 144, MERITKO = 9; // rozestup vozíků, vzdálenost výhybek, kolik metrů je jedno procento útěku
const S0 = (n) => 48 + (n - 1) * KROK_V, her = (p0, m0, p1, m1, t) => { t = clamp(t, 0, 1); const a = t * t, b = a * t; return (2 * b - 3 * a + 1) * p0 + (b - 2 * a + t) * m0 + (-2 * b + 3 * a) * p1 + (b - a) * m1; };
const V = 13, STOJ = VYH.vjezd - 2, KONEC = 90, DOPAD = VYH.prek - 1.6;
export const LINE = { kameraZa: 9 }; const ZAST = 9.2;
// kde kdo stojí na drezíně podle toho, kolik jich je
const MISTA = [[[0, -1.5]], [[-1.5, -1.5], [1.5, -1.5]], [[-1.7, -1.5], [1.7, -1.5], [0, 1.5]], [[-1.85, -1.5], [0.72, 1.5], [1.85, -1.5], [-0.72, 1.5]]];
export class Rezie {
  constructor(h) { Object.assign(this, { h, ct: 0, ft: 0, n: {}, hl: {}, otr: 0, kanT: 0, kanN: '', pr: {} }); }
  faze(ft = 0) { this.ft = ft; this.pr = {}; const G = this.h.G; this.ph = G.ph; if (G.ph === 'naraz') this.radyNaraz(); }
  cas(dt) { this.ct += dt; this.ft += dt; this.otr = Math.max(0, this.otr - dt * 0.0016); if (this.kanT > 0) this.kanT -= dt; for (const k of Object.keys(this.n)) if ((this.n[k].t -= dt) <= 0) delete this.n[k]; for (const k of Object.keys(this.hl)) if (this.ct > this.hl[k]) delete this.hl[k]; }
  nalada(id, p, ms) { this.n[id] = { p, t: ms }; } otres(x) { this.otr = Math.min(1.6, Math.max(this.otr, x)); } kanarek(n, ms) { this.kanN = n; this.kanT = ms; }
  radyNaraz() {} // místo pro budoucí varianty
  // pořadí ve vlaku
  rada() { return this.h.zivi(); }
  // ---------- stav ----------
  stav() {
    const G = this.h.G, ph = G.ph; if (['lobby', 'pravidla', 'hlasovani', 'konec', 'okamzik'].includes(ph) || (ph === 'nastup' && this.ft < 2500)) return this.venku(ph);
    if (['prestup', 'utek', 'dojezd'].includes(ph)) return ph === 'dojezd' && G.U.win ? this.vyjezd() : this.utek(ph); return this.stola(ph);
  }
  zaklad(sc) { return { sc, ct: this.ct, s: 0, k: [0, 6, 0, 0, 1, -20, 40, this.otr], V: [], F: [], kan: null, B: null, D: null, ohyb: [0, 0], sv: 1 }; }
  figura(p, o = {}) { const n = this.n[p.id], f = Math.floor(this.ct / (n && n.p === 'prdi' ? 420 : 170)) % 2, poza = n ? n.p : p.om > 0 ? p.rea || 'nos' : o.p || 'drzi'; return { i: p.seat, av: p.av, x: 0, y: 0, s: 0, rx: 0, ry: 0, rz: 0, voz: 1, poz: p.ziv < R.ZIVOTY && !p.bezP ? 1 : 0, fy: 0, fr: 0, fs: 1, hel: p.hel && !this.hl[p.id] ? 1 : 0, duch: 0, vid: 1, sut: 0, ...o, p: poza, f: n && n.p === 'prdi' ? (n.t < 800 ? 1 : 0) : f }; }
  duchove(st, lead) { this.h.duchove().forEach((p, k) => { const z = k % 2 ? 1 : -1, t = this.ct / 1000 + k * 2; st.V.push(this.figura(p, { voz: 0, duch: 1, p: 'duch', x: z * (3.9 + (k > 1 ? 0.8 : 0)), y: 2.6 + Math.sin(t * 1.7) * 0.45, s: lead - 3.2 - k * 3, fr: Math.sin(t * 1.1) * 0.12 })); }); }
  venku(ph) {
    const st = this.zaklad('venku'), H = this.h.hraci(), t = this.ct / 1000, jede = ph === 'nastup' ? Math.max(0, this.ft - 500) / 1000 : 0; st.k = ph === 'konec' ? [5.8, 5, 23, 5.8, 3, 0, 36, 0] : ph === 'pravidla' ? [0, 4.4, 17, 0, 1.2, 0, 36, 0] : ph === 'nastup' ? [5.5, 4.4, 13.5, 0.4, 2.2, -5, 40, this.otr] : [0, 4.5, 17.5, 0, 3.1, 0, 36, 0];
    if (ph === 'nastup') { this.h.zivi().forEach((p, i) => { const s = -7.5 + (3 - i) * ROZ + jede * jede * 5.4 - (i * 0); st.V.push(this.figura(p, { s, y: Math.abs(Math.sin(t * 11 + i)) * 0.05, p: jede ? 'radost' : 'drzi', vid: s > 15.5 ? 0 : 1 })); }); return st; }
    const por = ph === 'konec' && G_(this).por, KDE = ph === 'konec' ? [-4.2, -1.8, 0.6, 3] : ph === 'lobby' ? [-7.4, -4.95, 4.95, 7.4] : [-6.6, -2.2, 2.2, 6.6]; H.forEach((p) => { const i = p.seat, po = por ? por.indexOf(p.id) : -1, x = KDE[i], z = 0, prvni = por && p.pts === this.h.kdo(por[0]).pts; st.V.push(this.figura(p, { voz: 0, x, s: -z - 2.2, poz: 0, p: prvni ? 'radost' : po === 3 ? 'mysli' : p.ok && ph === 'pravidla' ? 'radost' : 'drzi', y: (prvni ? Math.abs(Math.sin(t * 4.4 + i)) * 0.9 : 0) + (ph === 'konec' ? [1.5, 1, 0.55, 0.2][po < 0 ? 3 : prvni ? 0 : po] : 0), fs: 1 + Math.sin(t * 2.2 + i) * 0.012, stup: ph === 'konec' ? (prvni ? 0 : po) + 1 : 0, hel: 1 })); }); st.kan = { x: 5.3, y: 6.1, s: 11.5, m: 'klid', f: 0, ven: 1 }; if (ph === 'lobby') st.bezN = 1; return st;
  }
  // vlak ve štole a výhybka
  stola(ph) {
    const h = this.h, G = h.G, t = this.ft, F = R.FAZE, st = this.zaklad('stola'), n = Math.max(1, G.kolo), S = S0(n), Z = this.rada(), c = this.ct / 1000; let lead, kU = 0, kY = 0, kT = null, fov = 42, bok = 0; if (ph === 'zaznam') ph = 'naraz';
    const nat = (i) => lead - i * ROZ, houp = (i, k = 1) => Math.abs(Math.sin(c * 10 + i * 1.3)) * 0.06 * k, pred = []; const od = ph === 'zamek' ? 0 : ph === 'rozjezd' ? hl((t - 900) / 1100) : ph === 'naraz' ? 1 : 0;
    if (ph === 'nastup') lead = S - 54 - V * (F.nastup - t) / 1000; else if (ph === 'jizda') lead = her(S - 54, V * F.jizda / 1000, S + STOJ, 0, t / F.jizda); else lead = S + STOJ;
    if (['nastup', 'jizda', 'volba', 'zamek'].includes(ph)) Z.forEach((p, i) => { const stoji = ph === 'volba' || ph === 'zamek', v = p.vol; pred.push(this.figura(p, { s: nat(i), y: stoji ? 0 : houp(i), rz: stoji ? Math.sin(c * 1.6 + i) * 0.012 : Math.sin(c * 5 + i * 2) * 0.02, p: ph === 'zamek' ? ['vlevo', 'rovne', 'vpravo'][v === null ? 1 : v] : stoji ? (v !== null ? 'radost' : 'mysli') : ph === 'nastup' && t < 3400 ? 'radost' : Math.sin(c * 0.9 + i * 2.1) > 0.86 ? 'mava' : 'zady', ry: 0 })); if (pred[pred.length - 1].p === 'mava' && !this.n[p.id] && !(p.om > 0)) pred[pred.length - 1].p = 'hodlano'; });
    if (ph === 'rozjezd' || ph === 'naraz') this.rozdel(ph, t, S, Z, pred, c);
    st.V = pred; st.s = lead; this.duchove(st, ph === 'naraz' ? S + 60 : ph === 'rozjezd' ? lerp(S + STOJ, S + 60, hl(t / F.rozjezd)) : lead);
    const prekL = (k) => (ph === 'naraz' ? this.zasah(k) : -1); const Fk = (N, FF, odh) => ({ S: S0(N), n: N, ce: FF.kol.map((x) => x.ce), co: FF.kol.map((x) => x.co), kryt: FF.kryt === null || FF.kryt === undefined ? -1 : FF.kryt, od: odh, w: odh === 1 && N === n ? [0, 1, 2].map(prekL) : [-1, -1, -1] });
    if (G.F && ph !== 'nastup') st.F.push(Fk(n, G.F, od)); if (ph === 'jizda' && n > 1 && t < 4200 && this.minule) st.F.push({ ...this.minule, S: S0(n - 1) });
    if (ph === 'naraz') this.minule = { ...st.F[0], w: st.F[0].w.slice() };
    // kamera za vlakem; ve výhybce se zvedne a ukáže všechny tři koleje
    const posl = lead - (Math.max(1, Z.length) - 1) * ROZ, stoji_ = ph === 'volba' || ph === 'zamek', str = n % 2 ? 1 : -1; let kx = 0; const BJ = 3.3 * str, BV = 5 * str; // kamera jede šikmo, ať je vidět na všechny
    if (ph === 'rozjezd') { const q = t / F.rozjezd; kU = S + her(STOJ, 0, DOPAD, 17 * F.rozjezd / 1000, q) - lerp((Math.max(1, Z.length) - 1) * ROZ + ZAST, 16.4, hl(q)); kY = lerp(6.1, 14.5, hl((t - 200) / 1900)); bok = lerp(BV, 0, hl(t / 1600)); kx = lerp(-0.9 * str, 0, hl(t / 1600)); kT = [S + her(STOJ, 0, DOPAD, 17 * F.rozjezd / 1000, q) + lerp(9, 2.6, hl(q)), lerp(2.1, 0, hl(q))]; }
    else if (ph === 'naraz') { const D = G.dur || F.naraz, T1 = D - 1900, q = hl((t - T1) / 1900); kU = lerp(S + 38 + Math.min(1, t / 900) * 1.5, S + KONEC - 20, q); kY = lerp(14.5 - Math.min(1, t / 900) * 2.2, 9.5, q); kT = [lerp(S + 57, S + KONEC - 2, q), 0.6]; }
    else { const q = stoji_ ? (ph === 'zamek' ? 1 : hl(t / 1100)) : 0, zl = ph === 'jizda' ? hl(t / 1700) : 1; kU = posl - lerp(LINE.kameraZa, ZAST, q); kY = lerp(6.6, 6.1, q); bok = lerp(BJ, BV, q) + Math.sin(this.ct / 2600) * 0.3 * q; kx = lerp(0.2 * str, -0.9 * str, q); kT = [lerp(lead + 3.5, S + 27, q), lerp(1.7, 2.1, q)]; if (ph === 'jizda' && n > 1) { kU = lerp(S - 54 - 20, kU, zl); kY = lerp(9.5, kY, zl); bok *= zl; kx *= zl; kT = [lerp(S - 56, kT[0], zl), lerp(0.6, kT[1], zl)]; } }
    st.k = [bok, kY, -kU, kx, kT[1], -kT[0], fov, this.otr]; const daleko = clamp((S + 10 - lead) / 30, 0, 1) * clamp((lead - (S - 54)) / 14, 0, 1); st.ohyb = ph === 'jizda' ? [Math.sin(n * 2.4 + t / 1500) * 0.0030 * daleko, -0.0009 * daleko] : ph === 'nastup' ? [0, 0] : [0, 0];
    // kanárek na čele
    const L = pred[0]; if (L && L.vid && !L.duch) st.kan = { x: L.x + 1.35, y: L.y + 3.05, s: L.s + 0.9, m: this.kanalada(ph, t), f: Math.floor(this.ct / 130) % 2, ven: 0 }; if (st.kan && st.kan.m === 'leti') { const q = this.ct / 900; st.kan.x += Math.sin(q * 3) * 1.6; st.kan.y += 1.6 + Math.sin(q * 5) * 0.6; st.kan.ven = 1; } return st;
  }
  kanalada(ph, t) { const F = this.h.G.F; if (this.kanT > 0) return this.kanN; if (this.h.G.sab.some((s) => s.s === 'poplach')) return 'vydesi'; if (ph === 'volba' || ph === 'zamek') return F && F.kan !== null ? 'vydesi' : 'nervozni'; if (ph === 'rozjezd') return 'vydesi'; if (ph === 'jizda' && t > 3800) return 'nervozni'; return 'klid'; }
  zasah(l) { const F = this.h.G.F, kdoTam = F.vys ? Object.values(F.vys).some((v) => v.l === l) : false; return kdoTam ? this.ft / 1000 : -1; }
  // po zamčení: každý do své koleje, nárazy, čekání na lano a odjezd
  rozdel(ph, t, S, Z, out, c) {
    const G = this.h.G, F = G.F, T = R.FAZE.rozjezd / 1000, D = G.dur || R.FAZE.naraz, T1 = D - 1900, po = [0, 0, 0], novy = ph === 'naraz' ? [...G.vlak].map((id) => this.h.kdo(id)).filter((p) => p && p.zije && !p.visi) : []; // v naraz už je vlak seřazený nově
    const stare = ph === 'naraz' ? (this.pr.rada || (this.pr.rada = this.stara || Z.map((p) => p.id))) : (this.stara = Z.map((p) => p.id));
    Z.slice().sort((a, b) => stare.indexOf(a.id) - stare.indexOf(b.id)).forEach((p) => { const i = Math.max(0, stare.indexOf(p.id)), v = F.vys && F.vys[p.id]; if (!v) return; const j = po[v.l]++, cil = DOPAD - j * ROZ, x0 = (u) => kolejX(v.l, u); let o;
      const nakl = (u) => Math.atan2(x0(u + 0.5) - x0(u - 0.5), 1);
      if (ph === 'rozjezd') { const u = her(STOJ - i * ROZ, 0, cil, 17 * T, t / R.FAZE.rozjezd); o = this.figura(p, { s: S + u, x: x0(u), ry: -nakl(u), rz: nakl(u) * 0.35, y: Math.abs(Math.sin(c * 14 + i)) * 0.07, p: t > 1500 ? (R.zla(v.ty) || v.ty === 'falesna' ? 'smutny' : 'radost') : ['vlevo', 'rovne', 'vpravo'][v.l] }); out.push(o); return; }
      const tt = t / 1000 - j * 0.16, k = novy.indexOf(p), hold = (v.nic === 'ok' ? 63.5 : v.nic === 'blato' ? 58.5 : 57) - j * ROZ, odj = hl((t - T1) / 1900) > 0, uO = odj && k >= 0 ? her(hold, 0, KONEC - k * ROZ, V * 1.9, (t - T1) / 1900) : hold; let u = uO, y = 0, rz = 0, rx = 0, fy = 0, fr = 0, pz = 'radost', x = null;
      if (!odj) { if (v.nic === 'ok' || v.nic === 'blato') { u = her(cil, 17 * (v.nic === 'ok' ? 1.1 : 0.7), hold, 0, t / (v.nic === 'ok' ? 1100 : 700)); if (v.nic === 'blato') { pz = tt < 1.8 ? 'oblicej' : 'mava'; y = -0.16; rz = Math.sin(t / 240) * 0.03; } else { y = v.ty === 'falesna' && tt < 0.7 ? Math.sin(clamp(tt / 0.7, 0, 1) * Math.PI) * 0.5 : 0; if (v.ty === 'zlata') { y = Math.abs(Math.sin(t / 180)) * 0.12; } if (v.ty === 'falesna') pz = tt < 1 ? 'smutny' : 'radost'; } } else { const q = clamp(tt / 1, 0, 1), b = Math.max(0, tt); u = tt < 0 ? cil + 17 * 0.02 : lerp(cil, hold, hl(q)) - Math.sin(q * Math.PI) * 1.3; pz = 'smutny'; if (p.visi || this.pr['z' + p.id]) { y = Math.sin(q * Math.PI) * 1.4; rz = lerp(0, (v.l === 2 ? -1 : 1) * 0.42, hl(q)); } else { y = Math.sin(q * Math.PI) * 2.3; rz = hl(q) * Math.PI * 2 * (v.l === 0 ? 1 : -1); rx = Math.sin(q * Math.PI) * 0.5; } fy = Math.sin(clamp(b / 1.25, 0, 1) * Math.PI) * 3.4; fr = hl(b / 1.25) * Math.PI * 2 * (i % 2 ? 1 : -1); if (b > 1.25 && !p.visi) pz = b < 2.4 ? 'ovivani' : 'mava'; } }
      else { pz = v.nic === 'ok' ? 'radost' : 'drzi'; rz = Math.sin(c * 6 + i) * 0.03; y = Math.abs(Math.sin(c * 12 + i)) * 0.06; if (t - T1 > 900) pz = 'zady'; }
      o = this.figura(p, { s: S + u, x: x === null ? x0(u) : x, y, rz, rx, ry: -nakl(u), fy, fr, p: pz }); if (v.nic === 'boom' || v.nic === 'zaval') { if (tt < 0) o.poz = Math.max(0, o.poz); else if (!p.visi) o.poz = 1; }
      if (p.visi) { const b = Math.max(0, tt), q = hl((t - R.ZACHRANA - 150) / 1400); o.s = S + 52.6 - (j % 2) * 1.2; o.x = x0(54) + [0, 1.5, -1.5, 0.7][j]; o.sut = b > 0.7 ? 1 : 0; if (b > 1.2) { o.voz = 0; o.y = 0; o.rz = 0; o.fy = -0.75 + Math.sin(t / 120 + i) * 0.16; o.fr = Math.sin(t / 150 + i) * 0.16; if (t > R.ZACHRANA + 150) { o.duch = 1; o.p = 'duch'; o.fy = lerp(-1, 4.4, q); o.fr = Math.sin(t / 200) * 0.2; } } }
      else if (this.pr['z' + p.id] !== undefined) { const q = clamp((t - this.pr['z' + p.id]) / 700, 0, 1); if (q < 1) { o.y = Math.sin(q * Math.PI) * 2.4; o.fr = q * Math.PI * 2; } o.rz = odj ? o.rz : 0; o.s = odj ? o.s : S + 57; o.poz = 1; o.p = q < 1 ? 'radost' : o.p; }
      out.push(o); });
    if (ph === 'naraz') out.sort((a, b) => b.s - a.s);
  }
  zachranen(id) { this.pr['z' + id] = this.ft; }
  // ---------- drezína a balvan, pohled zepředu ----------
  utek(ph) {
    const h = this.h, U = h.G.U, st = this.zaklad('utek'), jede = ph === 'utek', d = U.d, s = d * MERITKO, c = this.ct / 1000, Z = h.zivi(), T = U.T, prohra = ph === 'dojezd', tp = prohra ? this.ft / 1000 : 0; let gap = U.gap; if (ph === 'prestup') gap = lerp(R.UTEK.naskok + 20, R.UTEK.naskok, hl(this.ft / 7000)); if (prohra) gap = 0;
    const sl = R.uder(T), dt = T - R.UDERY[sl], faz = jede ? Math.cos(clamp(dt / 300, -1, 1) * Math.PI / 2) * (sl % 2 ? 1 : -1) : ph === 'prestup' ? Math.sin(c * 2.2) * 0.4 : 0, v = jede ? U.ted || 0 : 0; st.s = s; st.D = { s, b: faz * 0.24, y: Math.abs(Math.sin(c * 15)) * 0.05 * Math.min(1, v) }; if (prohra) { st.D.y = 0; }
    st.B = { s: s - 4.6 - Math.max(-9, gap) * 0.46, r: -(s * 0.33 + this.ct / 700) * 1, h: prohra ? 1 : 0 }; if (prohra) { st.B.s = s - 4.6 + 9 * tp + 7 * tp * tp; if (st.B.s > s + 9.5) st.B = null; } if (prohra && tp > 0.5) st.D.plac = 1;
    const M = MISTA[Math.max(1, Z.length) - 1]; Z.forEach((p, i) => { const q = U.p[p.id] ? U.p[p.id].q : 0, lin = U.p[p.id] ? U.p[p.id].lin : 0, [x, z] = M[i], predni = z < 0, dol = (faz > 0) === predni, leny = jede && T > 7000 && lin > 4, o = this.figura(p, { voz: 0, zv: 1, x, y: 1.2 + st.D.y, s: s - z, p: jede ? (leny ? ['mobil', 'svacina', 'nohy'][p.seat % 3] : dol ? 'tlaci' : 'tahne') : ph === 'prestup' ? (this.ft < 2200 ? 'smutny' : 'drzi') : 'smutny', fs: jede && !leny ? 1 - (dol ? 0.06 * Math.abs(faz) : 0) : 1, pot: jede && q > 0.72 ? 1 : 0, poz: 0 }); if (prohra && tp > 0.55) { const w = tp - 0.55; o.fs = lerp(1, 0.24, clamp(w * 6, 0, 1)) + (w > 3 ? hl((w - 3) * 2.4) * 0.76 : 0); o.y = lerp(1.2, 0.05, clamp(w * 5, 0, 1)); o.p = w > 3 ? 'ovivani' : 'smutny'; o.x = x * 1.6; } st.V.push(o); });
    h.duchove().forEach((p, k) => { const t = c + k * 2; st.V.push(this.figura(p, { voz: 0, duch: 1, p: 'duch', x: (k % 2 ? 1 : -1) * 4.5, y: 3.4 + Math.sin(t * 1.9) * 0.5, s: s - 3.5 + (k > 1 ? -3 : 0), fr: Math.sin(t) * 0.14 })); });
    const bl = jede ? clamp(1 - gap / 16, 0, 1) : 0; const ot = this.otr + (ph === 'prestup' ? 0.1 + 0.25 * hl(this.ft / 5000) : bl * 0.55); st.k = [-2.5 + Math.sin(c * 0.5) * 0.35, 4.3, -(s + 11), 0.4, 2.7, -(s - 3.5), 47, Math.min(1.3, ot)]; if (prohra) st.k = [-2.6, 4.2, -(s + 12.5), 0.3, 1.9, -s, 46, this.otr]; st.ohyb = jede ? [Math.sin(s * 0.011) * 0.0026, 0] : [0, 0]; st.kan = { x: -2.85, y: 3.05 + st.D.y, s: s + 1.9, m: this.kanT > 0 ? this.kanN : gap < 10 ? 'vydesi' : 'nervozni', f: Math.floor(this.ct / 130) % 2, ven: 0 }; return st;
  }
  // vítězný výjezd: drezína vyletí z díry a balvan se v ní zasekne
  vyjezd() {
    const st = this.zaklad('venku'), t = this.ft / 1000, c = this.ct / 1000, x = her(-22, 30, 3, 0, t / 1.7), b = clamp((t - 1.05) / 0.45, 0, 1), Z = this.h.zivi(); st.D = { s: -x, b: 0, y: Math.sin(clamp((t - 0.35) / 0.8, 0, 1) * Math.PI) * 1.1, vp: 1 }; st.B = { s: 22 - b * 8.6 - (b === 1 ? Math.sin((t - 1.5) * 26) * 0.25 * Math.max(0, 1 - (t - 1.5) * 1.6) : 0), r: b * 3, h: 0 }; const M = MISTA[Math.max(1, this.h.zivi().length) - 1].map(([x, z]) => [x, z * -0.8]);
    Z.forEach((p, i) => st.V.push(this.figura(p, { voz: 0, zv: 1, x: M[i][0], s: -x - M[i][1], y: 1.2 + st.D.y + (t > 1.7 ? Math.abs(Math.sin(c * 5 + i)) * 0.7 : 0), p: 'radost', poz: 0, hel: 1 }))); this.h.duchove().forEach((p, k) => st.V.push(this.figura(p, { voz: 0, duch: 1, p: 'duch', x: (k % 2 ? 1 : -1) * 4.6, y: 3.4 + Math.sin(c * 2 + k) * 0.5, s: k * 1.4 }))); st.k = [5.5, 4.2, 15.5, 0, 2.6, -3, 42, this.otr]; st.kan = { x: -3 + Math.sin(c * 2) * 2, y: 6.4 + Math.sin(c * 5) * 0.5, s: 2, m: 'leti', f: Math.floor(this.ct / 110) % 2, ven: 1 }; return st;
  }
}
const G_ = (r) => r.h.G;
