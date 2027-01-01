// Zvuky počítané ze šumu a pulzů (žádné nahrávky). Každá funkce vrací Float32Array.
const R = Math.random, rr = (a, b) => a + R() * (b - a);
const norm = (b, peak = 0.9) => { let m = 0; for (const v of b) m = Math.max(m, Math.abs(v)); if (m) for (let i = 0; i < b.length; i++) b[i] *= peak / m; return b; };
const lp = (b, f, sr) => { const a = 1 - Math.exp(-2 * Math.PI * f / sr); let y = 0; for (let i = 0; i < b.length; i++) { y += a * (b[i] - y); b[i] = y; } return b; };
const hp = (b, f, sr) => { const a = 1 - Math.exp(-2 * Math.PI * f / sr); let y = 0; for (let i = 0; i < b.length; i++) { y += a * (b[i] - y); b[i] -= y; } return b; };
const fade = (b, sr, ms = 6) => { const n = Math.min(b.length >> 1, Math.round(sr * ms / 1000)); for (let i = 0; i < n; i++) { b[i] *= i / n; b[b.length - 1 - i] *= i / n; } return b; };
// krok v podmáčené lesní hlíně: měkké dosednutí, pak tiché mlasknutí, když se bota odlepí
export function step(sr) {
  const n = Math.round(sr * 0.3), b = new Float32Array(n), soft = new Float32Array(n), wet = new Float32Array(n), f0 = rr(84, 102), at = rr(0.115, 0.145), k = rr(0.85, 1.2); let p = 0, q = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr; p += 2 * Math.PI * f0 * (1 + 0.5 * Math.exp(-t / 0.02)) / sr; b[i] = Math.sin(p) * Math.min(1, t / 0.007) * Math.exp(-t / 0.05) * 0.95;
    soft[i] = (R() * 2 - 1) * Math.min(1, t / 0.014) * Math.exp(-t / 0.045);
    const u = (t - at) / 0.085; if (u > 0 && u < 1) { q += 2 * Math.PI * (210 + 330 * u * k) / sr; wet[i] = Math.sin(q) * Math.sin(Math.PI * u) ** 1.6 * (0.55 + 0.45 * Math.sin(2 * Math.PI * 62 * t)) + (R() * 2 - 1) * 0.5 * Math.sin(Math.PI * u) ** 2; }
  }
  lp(lp(soft, 520, sr), 700, sr); lp(lp(wet, 800, sr), 1100, sr); for (let i = 0; i < n; i++) b[i] = b[i] * 0.55 + soft[i] * 4.2 + wet[i] * 0.75;
  return fade(norm(lp(b, 1300, sr), 0.8), sr, 5);
}
// čvachtnutí do bobku
export function squelch(sr) { const n = Math.round(sr * 0.42), b = new Float32Array(n); let q = 0; for (let i = 0; i < n; i++) { const t = i / sr, u = t / 0.42; q += 2 * Math.PI * (150 + 420 * Math.sin(Math.PI * u) ** 2 + 60 * Math.sin(t * 190)) / sr; b[i] = (Math.sin(q) * 0.7 + (R() * 2 - 1) * 0.9) * Math.sin(Math.PI * Math.min(1, u * 1.05)) ** 0.8 * (0.45 + 0.55 * Math.abs(Math.sin(t * 2 * Math.PI * 13))); } return fade(norm(lp(lp(b, 950, sr), 1500, sr), 0.85), sr, 8); }
// skok přes překážku: krátké zafučení a pružné zvednutí
export function hop(sr) { const n = Math.round(sr * 0.26), b = new Float32Array(n); let p = 0; for (let i = 0; i < n; i++) { const t = i / sr, u = t / 0.26; p += 2 * Math.PI * (240 + 380 * u) / sr; b[i] = Math.sin(p) * Math.sin(Math.PI * u) * 0.7 + (R() * 2 - 1) * 0.22 * Math.sin(Math.PI * u) ** 2; } return fade(norm(lp(b, 1900, sr), 0.6), sr, 8); }
// tlumený tón odpočtu
export function beep(sr, last) { const len = last ? 0.5 : 0.2, n = Math.round(sr * len), b = new Float32Array(n), f = last ? 392 : 523; let p = 0; for (let i = 0; i < n; i++) { const t = i / sr; p += 2 * Math.PI * f / sr; b[i] = (Math.sin(p) + 0.22 * Math.sin(2 * p) * Math.exp(-t / 0.05)) * Math.min(1, t / 0.006) * Math.exp(-t / (len * 0.34)); } return fade(norm(b, 0.55), sr, 6); }
// haf haf
export function bark(sr) { const n = Math.round(sr * 0.52), b = new Float32Array(n); for (const [at, g] of [[0, 1], [0.27, 0.85]]) { let p = 0, y = 0, z = 0; const m = Math.round(0.17 * sr), o = Math.round(at * sr); for (let i = 0; i < m; i++) { const u = i / m, f = 330 + 330 * Math.sin(Math.PI * Math.min(1, u * 1.5)) - 90 * u; p += f / sr; p -= Math.floor(p); const src = Math.exp(-p * 6) - 0.16 + (R() * 2 - 1) * 0.16, r = Math.exp(-Math.PI * 240 / sr), c1 = 2 * r * Math.cos(2 * Math.PI * (700 + 500 * Math.sin(Math.PI * u)) / sr), v = (1 - r) * src + c1 * y - r * r * z; z = y; y = v; b[o + i] += (v + src * 0.12) * Math.min(1, u / 0.06) * (1 - u) ** 0.7 * g; } } return fade(norm(lp(b, 4200, sr), 0.8), sr, 5); }
// zajíček chroupe mrkev
export function crunch(sr) { const n = Math.round(sr * 0.62), b = new Float32Array(n); for (const at of [0, 0.2, 0.4]) for (let g = 0; g < 16; g++) { const o = Math.round((at + R() * 0.085) * sr), d = rr(0.001, 0.005) * sr, a = rr(0.3, 1); for (let i = 0; i < d * 6 && o + i < n; i++) b[o + i] += a * Math.exp(-i / d) * (R() * 2 - 1); } return fade(norm(lp(hp(b, 350, sr), 3000, sr), 0.6), sr, 4); }
// jedno prasknutí dřeva
export function crackle(sr, big) {
  const n = Math.round(sr * (big ? 0.16 : 0.05)), b = new Float32Array(n), hits = big ? 4 : 1 + Math.floor(R() * 2);
  for (let h = 0; h < hits; h++) { const at = h ? Math.round(rr(0.004, big ? 0.07 : 0.018) * sr) : 0, dec = rr(0.0007, big ? 0.006 : 0.0026) * sr, f = (big ? rr(480, 1300) : rr(1500, 4600)) * 2 * Math.PI / sr, a = h ? rr(0.2, 0.7) : 1; for (let i = 0; i < dec * 8 && at + i < n; i++) b[at + i] += a * Math.exp(-i / dec) * ((R() * 2 - 1) * 0.8 + Math.sin(f * i) * 0.7); }
  if (big) { let p = 0; for (let i = 0; i < n; i++) { const t = i / sr; p += 2 * Math.PI * (190 * Math.exp(-t / 0.05) + 70) / sr; b[i] += Math.sin(p) * Math.exp(-t / 0.022) * 0.7; } }
  return fade(norm(b), sr, 1);
}
// souvislé hučení plamenů, smyčka bez slyšitelného spoje
export function fireBed(sr) {
  const n = Math.round(sr * 6), x = Math.round(sr * 0.8), raw = new Float32Array(n + x); let y = 0;
  for (let i = 0; i < raw.length; i++) { y = y * 0.985 + (R() * 2 - 1) * 0.12; raw[i] = y; }
  const hiss = new Float32Array(raw.length); for (let i = 0; i < hiss.length; i++) hiss[i] = R() * 2 - 1; hp(lp(hiss, 2600, sr), 700, sr);
  let m = 0.6, goal = 0.6; for (let i = 0; i < raw.length; i++) { if (i % 2400 === 0) goal = rr(0.35, 1); m += (goal - m) * 0.00022; raw[i] = (raw[i] + hiss[i] * 0.1) * m; }
  const out = raw.slice(0, n); for (let i = 0; i < x; i++) { const k = i / x; out[i] = raw[i] * Math.sqrt(k) + raw[n + i] * Math.sqrt(1 - k); }
  return norm(hp(out, 45, sr), 0.6);
}
// tlumené cvaknutí jako o dřevěnou destičku
export function click(sr) { const n = Math.round(sr * 0.07), b = new Float32Array(n); let p = 0, q = 0; for (let i = 0; i < n; i++) { const t = i / sr; p += 2 * Math.PI * (310 * Math.exp(-t / 0.02) + 150) / sr; q += 2 * Math.PI * 890 / sr; b[i] = Math.sin(p) * Math.exp(-t / 0.013) + Math.sin(q) * Math.exp(-t / 0.005) * 0.35 + (R() * 2 - 1) * Math.exp(-t / 0.0016) * 0.5; } return fade(norm(lp(b, 2100, sr), 0.8), sr, 1); }
// poleno do ohně
export function log(sr) { const n = Math.round(sr * 0.3), b = new Float32Array(n); let p = 0; const f = rr(210, 270); for (let i = 0; i < n; i++) { const t = i / sr; p += 2 * Math.PI * f / sr; b[i] = Math.sin(p) * Math.exp(-t / 0.03) + Math.sin(p * 2.31) * Math.exp(-t / 0.016) * 0.5 + (R() * 2 - 1) * (Math.exp(-t / 0.006) * 0.5 + 0.16 * Math.exp(-(((t - 0.1) / 0.06) ** 2))); } return fade(norm(lp(b, 3200, sr), 0.85), sr, 2); }
// prd: nepravidelné pulzy (jako když vibrují rty), každý rozezní dutinu
export function fart(sr, kind) {
  const K = { kratky: [0.34, 118, 92, 0.1, 430, 0.3], dlouhy: [1.15, 92, 58, 0.16, 340, 0.45], mokry: [0.85, 84, 66, 0.34, 400, 0.85], pisklavy: [0.72, 150, 262, 0.07, 620, 0.2] }[kind], [len, f0, f1, jit, form, wet] = K;
  const n = Math.round(sr * len), b = new Float32Array(n); let t = 0.004, wob = R() * 6;
  while (t < len - 0.02) {
    const u = t / len, flut = 1 + 0.16 * Math.sin(wob + t * rr(36, 44)) + (u > 0.72 ? 0.28 * Math.sin(t * 120) : 0), f = (f0 + (f1 - f0) * u ** 1.3) * flut * (1 + rr(-jit, jit));
    const env = Math.min(1, t / 0.03) * (u < 0.7 ? 1 : Math.max(0, 1 - ((u - 0.7) / 0.3) ** 1.6)) * rr(0.72, 1), at = Math.round(t * sr), T = 1 / Math.max(35, f), w1 = 2 * Math.PI * form * rr(0.94, 1.06) / sr, w2 = 2 * Math.PI * form * 2.55 / sr, d1 = 0.0052 * sr, d2 = 0.0022 * sr, m = Math.min(n - at, Math.round(T * 2.4 * sr));
    for (let i = 0; i < m; i++) b[at + i] += env * (Math.exp(-i / d1) * Math.sin(w1 * i) + 0.5 * Math.exp(-i / d2) * Math.sin(w2 * i) + 0.9 * Math.exp(-i / (d1 * 0.9)) * Math.sin(w1 * 0.42 * i) + wet * 0.5 * (R() * 2 - 1) * Math.exp(-i / (d1 * 0.5)));
    t += T;
  }
  return fade(norm(hp(lp(b, 2600, sr), 55, sr), 0.95), sr, 4);
}
// popotáhnutí soplu
export function sniff(sr) { const n = Math.round(sr * 0.5), b = new Float32Array(n); let y = 0, z = 0; for (let i = 0; i < n; i++) { const t = i / sr, u = t / 0.5, f = 500 + 1900 * u, a = 2 * Math.PI * f / sr, e = Math.sin(Math.PI * Math.min(1, u * 1.15)) ** 0.8 * (1 + 0.55 * Math.sign(Math.sin(t * 2 * Math.PI * 46)) * (u > 0.35 ? 1 : 0.2)); z += a * ((R() * 2 - 1) - 0.34 * z - y); y += a * z; b[i] = z * Math.max(0, e); } return fade(norm(b, 0.7), sr, 8); }
// mňau: hlasivkové pulzy, které projdou měnícími se formanty m–i–a–u
export function meow(sr, kind) {
  const len = kind ? 0.95 : 0.72, n = Math.round(sr * len), b = new Float32Array(n), pick = (pts, u) => { let i = 0; while (i < pts.length - 2 && u > pts[i + 1][0]) i++; const [a, x] = pts[i], [c, y] = pts[i + 1], k = Math.max(0, Math.min(1, (u - a) / (c - a))); return x + (y - x) * k * k * (3 - 2 * k); };
  const F0 = [[0, 560], [0.22, 760 + (kind ? 90 : 0)], [0.5, 800], [0.8, 640], [1, 470]], F1 = [[0, 300], [0.18, 420], [0.45, 1150], [0.7, 950], [1, 430]], F2 = [[0, 1500], [0.18, 2900], [0.45, 2150], [0.75, 1500], [1, 900]], A = [[0, 0], [0.07, 0.35], [0.2, 0.55], [0.42, 1], [0.7, 0.75], [1, 0]];
  const z = [[0, 0], [0, 0], [0, 0]]; let p = 0;
  for (let i = 0; i < n; i++) {
    const u = i / n, t = i / sr, f = pick(F0, u) * (1 + 0.012 * Math.sin(t * 2 * Math.PI * 6.2)); p += f / sr; p -= Math.floor(p);
    const src = (Math.exp(-p * 7) - 0.14) + (R() * 2 - 1) * 0.05; let s = 0;
    [[pick(F1, u), 90, 1], [pick(F2, u), 160, 0.62], [3900, 260, 0.2]].forEach(([fc, bw, g], k) => { const r = Math.exp(-Math.PI * bw / sr), c1 = 2 * r * Math.cos(2 * Math.PI * fc / sr), y = (1 - r) * src + c1 * z[k][0] - r * r * z[k][1]; z[k][1] = z[k][0]; z[k][0] = y; s += y * g; });
    b[i] = (s + src * 0.04) * pick(A, u);
  }
  return fade(norm(lp(b, 6500, sr), 0.8), sr, 8);
}
export function hoot(sr) { const n = Math.round(sr * 1.15), b = new Float32Array(n); let p = 0; for (let i = 0; i < n; i++) { const t = i / sr, e = (a, l) => (t > a && t < a + l ? Math.sin(Math.PI * (t - a) / l) ** 0.7 : 0), x = e(0, 0.22) * 0.7 + e(0.36, 0.7); p += 2 * Math.PI * (372 + 26 * e(0.36, 0.7) + 5 * Math.sin(t * 34)) / sr; b[i] = (Math.sin(p) + 0.16 * Math.sin(2 * p) + (R() * 2 - 1) * 0.03) * x; } return fade(norm(b, 0.6), sr, 6); }
