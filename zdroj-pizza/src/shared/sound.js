// Zvuky počítané za běhu. Jediná nahrávka je prd.
import PRD from '../../assets/prd.mp3';
let ac = null, out = null, master = null, level = 0.8, muted = false, sum = null, prd = null, prdL = false, bank = {}, syk = null;
const R = Math.random, v = (a, b) => a + R() * (b - a);
const mk = (d) => { const b = ac.createBuffer(1, d.length, ac.sampleRate); b.getChannelData(0).set(d); return b; };
export function unlock() {
  try {
    if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return false; ac = new C(); out = ac.createDynamicsCompressor(); master = ac.createGain(); master.gain.value = muted ? 0 : level; out.connect(master); master.connect(ac.destination); const d = new Float32Array(ac.sampleRate); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1; sum = mk(d); }
    if (!prd && !prdL) { prdL = true; const raw = atob(PRD), u = new Uint8Array(raw.length); for (let i = 0; i < u.length; i++) u[i] = raw.charCodeAt(i); ac.decodeAudioData(u.buffer, (b) => { prd = b; }, () => { prdL = false; }); }
    if (ac.state !== 'running') ac.resume().then(pust).catch(() => {}); else pust();
  } catch (e) { return false; } return true;
}
export const autoUnlock = () => { for (const e of ['pointerdown', 'touchend', 'click', 'keydown']) addEventListener(e, unlock, { passive: true }); };
export const running = () => !!ac && ac.state === 'running';
export const volume = (x) => { level = x; muted = x === 0; if (master) master.gain.value = level; if (muted && window.speechSynthesis) speechSynthesis.cancel(); };
const play = (b, vol = 1, at = 0, rate = 1, kam = out) => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g).connect(kam); s.start(ac.currentTime + at); return s; };
const ton = (f0, f1, at, len, type = 'triangle', vol = 0.16, nab = 0.012) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + nab); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.03); };
const sumek = (at, len, f0, f1, vol = 0.2, q = 1, type = 'bandpass', nab = 0.01) => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + at; s.buffer = sum; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + nab); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f).connect(g).connect(out); s.start(t, R() * 0.6); s.stop(t + len + 0.03); };
const zvon = (f, at, len, vol) => { ton(f, f, at, len, 'sine', vol); ton(f * 2.76, f * 2.76, at, len * 0.5, 'sine', vol * 0.35); ton(f * 5.4, f * 5.4, at, len * 0.2, 'sine', vol * 0.16); };
// drnknutí struny (mandolína): Karplus–Strong
function struna(f, len = 1.1) { const k = 'st' + Math.round(f); if (bank[k]) return bank[k]; const sr = ac.sampleRate, n = Math.round(sr * len), b = new Float32Array(n), N = sr / f, M = Math.floor(N), fr = N - M, l = new Float32Array(M + 1); let p = 0; for (let i = 0; i <= M; i++) { const r = R() * 2 - 1; p = p * 0.35 + r * 0.65; l[i] = p; } let i0 = 0, last = 0; for (let i = 0; i < n; i++) { const a = l[i0], c = l[(i0 + 1) % (M + 1)], y = a * (1 - fr) + c * fr, z = (y + last) * 0.4975; last = y; l[i0] = z; i0 = (i0 + 1) % (M + 1); b[i] = y * Math.min(1, (n - i) / (sr * 0.05)); } let m = 0; for (const x of b) m = Math.max(m, Math.abs(x)); for (let i = 0; i < n; i++) b[i] *= 0.9 / (m || 1); return (bank[k] = mk(b)); }
export const FX = {
  tuk: () => { ton(310, 190, 0, 0.06, 'sine', 0.2); }, vyber: () => { ton(520, 600, 0, 0.07, 'triangle', 0.1); },
  join: () => [523, 659, 784].forEach((f, i) => zvon(f, i * 0.1, 0.35, 0.13)),
  let: () => sumek(0, 0.34, 500, 2100, 0.5, 1.2, 'bandpass', 0.09), chyt: () => { ton(300, 520, 0, 0.1, 'sine', 0.16); },
  plac: () => { ton(170, 70, 0, 0.14, 'sine', 0.42); sumek(0, 0.11, 900, 300, 0.24, 0.8); ton(620, 930, 0.07, 0.13, 'triangle', 0.1); },
  bod: () => { ton(880, 880, 0, 0.09, 'triangle', 0.19); ton(1175, 1175, 0.08, 0.16, 'triangle', 0.19); },
  ne: () => ton(220, 150, 0, 0.2, 'square', 0.1), zvonek: () => { zvon(1318, 0, 0.9, 0.2); zvon(1318, 0.22, 1.1, 0.18); },
  hotovo: () => { [523, 659, 784, 1047].forEach((f, i) => zvon(f, i * 0.09, 0.6, 0.15)); sumek(0.3, 0.7, 2500, 5200, 0.05, 0.6, 'highpass', 0.1); },
  krast: () => { [330, 294, 262, 233].forEach((f, i) => play(struna(f, 0.5), 0.5, i * 0.11)); sumek(0.44, 0.22, 2000, 400, 0.16, 1.2); },
  boing: () => { const o = ac.createOscillator(), m = ac.createOscillator(), mg = ac.createGain(), g = ac.createGain(), t = ac.currentTime; o.type = 'triangle'; o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(420, t + 0.6); m.frequency.setValueAtTime(22, t); m.frequency.linearRampToValueAtTime(9, t + 0.6); mg.gain.value = 70; m.connect(mg).connect(o.frequency); g.gain.setValueAtTime(0.24, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.65); o.connect(g).connect(out); o.start(t); m.start(t); o.stop(t + 0.7); m.stop(t + 0.7); },
  cink: () => { [1870, 2630, 3410].forEach((f) => ton(f, f * 0.995, 0, 0.55, 'square', 0.025)); sumek(0, 0.05, 3000, 2000, 0.25, 0.7); }, poklice: () => { ton(240, 260, 0, 0.5, 'triangle', 0.12); [1870, 2630].forEach((f) => ton(f, f, 0, 0.4, 'sine', 0.05)); },
  krabice: () => { sumek(0, 0.06, 700, 400, 0.35, 0.8); [659, 784, 988, 1319].forEach((f, i) => ton(f, f, 0.1 + i * 0.06, 0.18, 'triangle', 0.2)); },
  mnau: () => { const k = R() < 0.5 ? 1 : 0; play(bank['mn' + k] || (bank['mn' + k] = mnau(k)), 0.75, 0, v(0.95, 1.1)); }, tapky: () => { for (let i = 0; i < 4; i++) ton(v(300, 380), 170, i * 0.085, 0.035, 'sine', 0.06); },
  prd: () => { if (prd) play(prd, 1, 0, v(0.94, 1.06)); }, kos: () => { sumek(0, 0.1, 400, 200, 0.3, 0.8); ton(150, 80, 0.05, 0.16, 'sine', 0.25); },
  krach: () => { sumek(0, 0.045, 2600, 1400, 0.3, 0.7); ton(210, 120, 0, 0.05, 'triangle', 0.24); }, au: () => { ton(520, 260, 0, 0.3, 'sawtooth', 0.16); }, trefa: () => { zvon(988, 0, 0.3, 0.13); zvon(1319, 0.07, 0.4, 0.11); }, mimo: () => ton(190, 120, 0, 0.22, 'triangle', 0.16),
  pip: (l) => ton(l ? 392 : 523, l ? 392 : 523, 0, l ? 0.4 : 0.14, 'sine', 0.13), hvezda: (i = 0) => zvon([523, 587, 659, 784, 1047][i] || 1047, 0, 0.7, 0.2),
  vireni: (ms = 1500) => { const n = Math.round(ms / 42); for (let i = 0; i < n; i++) sumek(i * 0.042, 0.07, 1900, 1500, 0.08 + 0.26 * (i / n), 0.6); }, cinel: () => sumek(0, 1, 6000, 3500, 0.2, 0.4, 'highpass'),
  smutek: () => { [311, 294, 277].forEach((f, i) => ton(f, f * 0.98, i * 0.28, 0.27, 'sawtooth', 0.13)); ton(262, 196, 0.84, 0.9, 'sawtooth', 0.15); }, obalka: () => { sumek(0, 0.16, 1500, 3800, 0.13, 0.9); [392, 466, 587].forEach((f, i) => play(struna(f, 0.7), 0.4, 0.12 + i * 0.1)); },
  vyhra: () => { [[523, 0], [523, 0.16], [523, 0.32], [698, 0.48], [880, 0.8], [784, 1.04], [698, 1.2], [880, 1.36], [1047, 1.68]].forEach(([f, t]) => { ton(f, f, t, 0.34, 'triangle', 0.14); ton(f / 2, f / 2, t, 0.3, 'triangle', 0.08); }); [0.48, 1.68].forEach((t) => sumek(t, 0.9, 6000, 3500, 0.12, 0.4, 'highpass')); },
};
export function sfx(n, ...a) { if (!ac || muted || ac.state !== 'running') return; try { FX[n](...a); } catch (e) { /* zvuk není nutný */ } }
// syčení pece: 0 až 1
export function syceni(x) { if (!running()) return; if (!syk && x > 0) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(); syk = ac.createGain(); syk.gain.value = 0; s.buffer = sum; s.loop = true; f.type = 'highpass'; f.frequency.value = 3200; s.connect(f).connect(syk).connect(out); s.start(); } if (syk) syk.gain.setTargetAtTime(x * 0.05, ac.currentTime, 0.3); }
// ---------- hudba: jedna skladba pro celou hru, přehrává se průběžně ze souboru ----------
// Prohlížeč ji může kdykoli odmítnout nebo zastavit (chybí ťuknutí, televize usnula, soubor se nestáhl). Proto se hlídá a zkouší znovu.
let au = null, aG = null, hChci = 0, hUrl = '', hT = 0;
const pust = () => { if (!au || !hChci || !running()) return; if (au.error) { au.src = hUrl; au.load(); } if (au.paused) { const p = au.play(); if (p && p.catch) p.catch(() => {}); } };
export function hudba(hl, url) { // hl = hlasitost 0 až 1, 0 = pauza
  hChci = hl; if (url) hUrl = url; if (!ac) return;
  if (!au && hl && hUrl) { au = new Audio(hUrl); au.loop = true; au.preload = 'auto'; aG = ac.createGain(); aG.gain.value = 0.0001; ac.createMediaElementSource(au).connect(aG).connect(out); }
  if (!au) return; aG.gain.setTargetAtTime(hl, ac.currentTime, hl ? 0.6 : 0.2); if (hl) pust(); else setTimeout(() => { if (!hChci && au) au.pause(); }, 700);
}
export function hlidejZvuk() { const t = Date.now(); if (!ac || t - hT < 2500) return; hT = t; if (ac.state !== 'running') ac.resume().catch(() => {}); else if (hChci && !au) hudba(hChci); else pust(); }
export const hudbaHraje = () => !!au && !au.paused && running();
// mňau: hlasivkové pulzy, které projdou měnícími se formanty m–i–a–u
function mnau(kind) {
  const sr = ac.sampleRate, n = Math.round(sr * (kind ? 0.95 : 0.72)), b = new Float32Array(n), pick = (pts, u) => { let i = 0; while (i < pts.length - 2 && u > pts[i + 1][0]) i++; const [a, x] = pts[i], [c, y] = pts[i + 1], k = Math.max(0, Math.min(1, (u - a) / (c - a))); return x + (y - x) * k * k * (3 - 2 * k); };
  const F0 = [[0, 560], [0.22, 760 + (kind ? 90 : 0)], [0.5, 800], [0.8, 640], [1, 470]], F1 = [[0, 300], [0.18, 420], [0.45, 1150], [0.7, 950], [1, 430]], F2 = [[0, 1500], [0.18, 2900], [0.45, 2150], [0.75, 1500], [1, 900]], A = [[0, 0], [0.07, 0.35], [0.2, 0.55], [0.42, 1], [0.7, 0.75], [1, 0]], z = [[0, 0], [0, 0], [0, 0]]; let p = 0, m = 0, y0 = 0; const lp = 1 - Math.exp(-2 * Math.PI * 6500 / sr);
  for (let i = 0; i < n; i++) { const u = i / n, t = i / sr, f = pick(F0, u) * (1 + 0.012 * Math.sin(t * 39)); p += f / sr; p -= Math.floor(p); const src = Math.exp(-p * 7) - 0.14 + (R() * 2 - 1) * 0.05; let s = 0; [[pick(F1, u), 90, 1], [pick(F2, u), 160, 0.62], [3900, 260, 0.2]].forEach(([fc, bw, g], k) => { const r = Math.exp(-Math.PI * bw / sr), y = (1 - r) * src + 2 * r * Math.cos(2 * Math.PI * fc / sr) * z[k][0] - r * r * z[k][1]; z[k][1] = z[k][0]; z[k][0] = y; s += y * g; }); y0 += lp * ((s + src * 0.04) * pick(A, u) - y0); b[i] = y0; m = Math.max(m, Math.abs(y0)); }
  for (let i = 0; i < n; i++) b[i] *= (0.8 / (m || 1)) * Math.min(1, i / 300, (n - i) / 300); return mk(b);
}
let hlas; export function maHlas() { if (!window.speechSynthesis) return false; hlas = speechSynthesis.getVoices().find((x) => /^cs/i.test(x.lang)); return !!hlas; }
export function rekni(t, silou) { if (muted || !window.speechSynthesis) return; maHlas(); if (!hlas && !silou) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'cs-CZ'; if (hlas) u.voice = hlas; u.rate = 0.97; speechSynthesis.speak(u); } catch (e) { /* bez hlasu */ } }
if (window.speechSynthesis) { try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = maHlas; } catch (e) { /* nic */ } }
