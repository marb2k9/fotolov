// Zvuky počítané za běhu. Jediná nahrávka je prd.
import PRD from '../../assets/prd.mp3';
let ac = null, out = null, master = null, level = 0.8, muted = false, sum = null, prd = null, prdL = false, bank = {};
const R = Math.random, v = (a, b) => a + R() * (b - a);
const mk = (d) => { const b = ac.createBuffer(1, d.length, ac.sampleRate); b.getChannelData(0).set(d); return b; };
export function unlock() {
  try {
    if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return false; ac = new C(); out = ac.createDynamicsCompressor(); master = ac.createGain(); master.gain.value = muted ? 0 : level; out.connect(master); master.connect(ac.destination); const d = new Float32Array(ac.sampleRate); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1; sum = mk(d); }
    if (!prd && !prdL) { prdL = true; const raw = atob(PRD), u = new Uint8Array(raw.length); for (let i = 0; i < u.length; i++) u[i] = raw.charCodeAt(i); ac.decodeAudioData(u.buffer, (b) => { prd = b; }, () => { prdL = false; }); }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  } catch (e) { return false; } return true;
}
export const autoUnlock = () => { for (const e of ['pointerdown', 'touchend', 'click', 'keydown']) addEventListener(e, unlock, { passive: true }); };
export const running = () => !!ac && ac.state === 'running';
export const volume = (x) => { level = x; muted = x === 0; if (master) master.gain.value = level; if (muted && window.speechSynthesis) speechSynthesis.cancel(); };
const play = (b, vol = 1, at = 0, rate = 1, kam = out) => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g).connect(kam); s.start(ac.currentTime + at); return s; };
const ton = (f0, f1, at, len, type = 'triangle', vol = 0.16, nab = 0.012) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + nab); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.03); };
const sumek = (at, len, f0, f1, vol = 0.2, q = 1, type = 'bandpass', nab = 0.01) => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + at; s.buffer = sum; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + nab); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f).connect(g).connect(out); s.start(t, R() * 0.6); s.stop(t + len + 0.03); };
const zvon = (f, at, len, vol) => { ton(f, f, at, len, 'sine', vol); ton(f * 2.76, f * 2.76, at, len * 0.5, 'sine', vol * 0.35); ton(f * 5.4, f * 5.4, at, len * 0.2, 'sine', vol * 0.16); };
export const FX = {
  tuk: () => { ton(310, 190, 0, 0.06, 'sine', 0.2); }, vyber: () => { ton(520, 600, 0, 0.07, 'triangle', 0.1); },
  join: () => [523, 659, 784].forEach((f, i) => zvon(f, i * 0.1, 0.35, 0.13)),
  let: () => sumek(0, 0.34, 500, 2100, 0.5, 1.2, 'bandpass', 0.09), chyt: () => { ton(300, 520, 0, 0.1, 'sine', 0.16); },
  bod: () => { ton(880, 880, 0, 0.09, 'triangle', 0.19); ton(1175, 1175, 0.08, 0.16, 'triangle', 0.19); },
  ne: () => ton(220, 150, 0, 0.2, 'square', 0.1), zvonek: () => { zvon(1318, 0, 0.9, 0.2); zvon(1318, 0.22, 1.1, 0.18); },
  hotovo: () => { [523, 659, 784, 1047].forEach((f, i) => zvon(f, i * 0.09, 0.6, 0.15)); sumek(0.3, 0.7, 2500, 5200, 0.05, 0.6, 'highpass', 0.1); },
  // přicvaknutí dílu podle materiálu
  drevo: () => { ton(260, 150, 0, 0.09, 'triangle', 0.5); ton(540, 380, 0, 0.05, 'sine', 0.25); sumek(0, 0.05, 1500, 700, 0.3, 1); ton(230, 140, 0.11, 0.08, 'triangle', 0.3); },
  ocel: () => { for (const [f, a] of [[622, 0.14], [1487, 0.09], [2310, 0.06], [3395, 0.03]]) ton(f, f * 0.995, 0, 0.7, 'sine', a); sumek(0, 0.04, 3200, 1800, 0.25, 0.8); },
  beton: () => { ton(110, 45, 0, 0.28, 'sine', 0.7); sumek(0, 0.2, 500, 160, 0.5, 0.7); }, sklo: () => { for (const [f, t] of [[2093, 0], [2637, 0.05]]) { ton(f, f, t, 0.5, 'sine', 0.1); ton(f * 2.4, f * 2.4, t, 0.2, 'sine', 0.03); } },
  guma: () => { ton(190, 90, 0, 0.16, 'sine', 0.5); ton(150, 80, 0.16, 0.12, 'sine', 0.3); sumek(0, 0.07, 500, 300, 0.2, 0.7); }, srouby: () => { for (let i = 0; i < 6; i++) { sumek(i * 0.055, 0.025, 3600, 2600, 0.28, 2); ton(900, 800, i * 0.055, 0.02, 'square', 0.04); } ton(1250, 1250, 0.36, 0.2, 'triangle', 0.08); }, pruzina: () => FX.boing(), kapsle: () => sumek(0, 0.8, 5200, 3600, 0.16, 0.6, 'highpass', 0.05),
  boing: () => { const o = ac.createOscillator(), m = ac.createOscillator(), mg = ac.createGain(), g = ac.createGain(), t = ac.currentTime; o.type = 'triangle'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(400, t + 0.7); m.frequency.setValueAtTime(24, t); m.frequency.linearRampToValueAtTime(8, t + 0.8); mg.gain.value = 75; m.connect(mg).connect(o.frequency); g.gain.setValueAtTime(0.34, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.85); o.connect(g).connect(out); o.start(t); m.start(t); o.stop(t + 0.9); m.stop(t + 0.9); },
  // rány při testu
  vrz: () => { const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime, a = v(85, 130); o.type = 'sawtooth'; o.frequency.setValueAtTime(a, t); o.frequency.linearRampToValueAtTime(a * 1.5, t + 0.25); o.frequency.linearRampToValueAtTime(a * 1.1, t + 0.5); f.type = 'bandpass'; f.Q.value = 7; f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(1250, t + 0.45); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.85, t + 0.08); g.gain.exponentialRampToValueAtTime(0.001, t + 0.55); o.connect(f).connect(g).connect(out); o.start(t); o.stop(t + 0.6); },
  xdrevo: () => { for (let i = 0; i < 4; i++) sumek(i * v(0.03, 0.05), 0.05, v(1400, 2600), 600, 0.55, 1); ton(330, 90, 0, 0.16, 'triangle', 0.5); sumek(0.1, 0.35, 900, 300, 0.3, 0.7); }, xocel: () => { FX.ocel(); ton(880, 420, 0, 0.5, 'sawtooth', 0.07); ton(415, 410, 0.18, 0.9, 'sine', 0.15); ton(1130, 1120, 0.18, 0.7, 'sine', 0.07); },
  xbeton: () => { ton(90, 32, 0, 0.5, 'sine', 0.85); sumek(0, 0.55, 900, 120, 0.7, 0.5); for (let i = 0; i < 5; i++) sumek(0.15 + i * 0.07, 0.06, v(400, 1100), 250, 0.3, 1); }, xsklo: () => { sumek(0, 0.1, 6500, 4000, 0.5, 0.6, 'highpass'); for (let i = 0; i < 12; i++) ton(v(2200, 5600), v(2000, 5000), 0.02 + i * v(0.02, 0.05), v(0.08, 0.3), 'sine', 0.05); },
  xguma: () => { FX.guma(); ton(160, 260, 0.3, 0.14, 'sine', 0.3); ton(150, 230, 0.56, 0.12, 'sine', 0.2); }, xpruzina: () => FX.boing(), xkapsle: () => { FX.prd(); ton(120, 30, 0.02, 0.6, 'sine', 0.8); sumek(0, 0.5, 1400, 120, 0.7, 0.5); }, xsrouby: () => { for (let i = 0; i < 5; i++) ton(v(1400, 2400), v(1200, 2000), i * 0.08, 0.12, 'sine', 0.08); },
  pad: () => { ton(130, 50, 0, 0.18, 'sine', 0.45); sumek(0, 0.14, 700, 220, 0.3, 0.7); }, zpomal: () => { ton(95, 24, 0, 2.6, 'sine', 0.9, 0.03); ton(190, 40, 0, 1.8, 'triangle', 0.25, 0.05); sumek(0, 2.4, 700, 70, 0.5, 0.5, 'lowpass', 0.05); },
  pistalka: () => { for (const [t, l] of [[0, 0.16], [0.22, 0.5]]) { const o = ac.createOscillator(), m = ac.createOscillator(), mg = ac.createGain(), g = ac.createGain(), x = ac.currentTime + t; o.type = 'square'; o.frequency.value = 2350; m.type = 'square'; m.frequency.value = 38; mg.gain.value = 170; m.connect(mg).connect(o.frequency); g.gain.setValueAtTime(0.0001, x); g.gain.linearRampToValueAtTime(0.11, x + 0.015); g.gain.setValueAtTime(0.11, x + l - 0.05); g.gain.linearRampToValueAtTime(0.0001, x + l); o.connect(g).connect(out); o.start(x); m.start(x); o.stop(x + l); m.stop(x + l); sumek(t, l, 3000, 2600, 0.09, 1.5); } },
  slon: () => { const o = ac.createOscillator(), m = ac.createOscillator(), mg = ac.createGain(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; o.type = 'sawtooth'; o.frequency.setValueAtTime(260, t); o.frequency.linearRampToValueAtTime(560, t + 0.18); o.frequency.setValueAtTime(560, t + 0.5); o.frequency.linearRampToValueAtTime(430, t + 0.95); m.frequency.value = 31; mg.gain.value = 34; m.connect(mg).connect(o.frequency); f.type = 'bandpass'; f.Q.value = 1.4; f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(1700, t + 0.3); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.34, t + 0.07); g.gain.setValueAtTime(0.3, t + 0.6); g.gain.exponentialRampToValueAtTime(0.001, t + 1); o.connect(f).connect(g).connect(out); o.start(t); m.start(t); o.stop(t + 1.05); m.stop(t + 1.05); },
  sirena: () => { for (let i = 0; i < 2; i++) { ton(440, 760, i * 0.62, 0.34, 'triangle', 0.15, 0.05); ton(760, 440, i * 0.62 + 0.3, 0.34, 'triangle', 0.13, 0.05); } },
  cink: () => { [1870, 2630, 3410].forEach((f) => ton(f, f * 0.995, 0, 0.55, 'square', 0.025)); sumek(0, 0.05, 3000, 2000, 0.25, 0.7); }, kos: () => { sumek(0, 0.1, 400, 200, 0.3, 0.8); ton(150, 80, 0.05, 0.16, 'sine', 0.25); },
  mnau: () => { const k = R() < 0.5 ? 1 : 0; play(bank['mn' + k] || (bank['mn' + k] = mnau(k)), 0.75, 0, v(0.95, 1.1)); }, tapky: () => { for (let i = 0; i < 4; i++) ton(v(300, 380), 170, i * 0.085, 0.035, 'sine', 0.06); },
  prd: () => { if (prd) play(prd, 1, 0, v(0.94, 1.06)); }, trefa: () => { zvon(988, 0, 0.3, 0.13); zvon(1319, 0.07, 0.4, 0.11); }, mimo: () => ton(190, 120, 0, 0.22, 'triangle', 0.16),
  nafouk: () => { sumek(0, 0.5, 700, 2600, 0.2, 1.5, 'bandpass', 0.1); ton(180, 620, 0, 0.5, 'sine', 0.1, 0.05); },
  pip: (l) => ton(l ? 392 : 523, l ? 392 : 523, 0, l ? 0.4 : 0.14, 'sine', 0.13), bubny: () => { for (let i = 0; i < 26; i++) sumek(i * 0.055, 0.07, 1800, 1400, 0.06 + 0.2 * (i / 26), 0.6); sumek(1.5, 1.1, 6000, 3500, 0.2, 0.4, 'highpass'); },
  smutek: () => { [311, 294, 277].forEach((f, i) => ton(f, f * 0.98, i * 0.28, 0.27, 'sawtooth', 0.13)); ton(262, 196, 0.84, 0.9, 'sawtooth', 0.15); }, obalka: () => { sumek(0, 0.16, 1500, 3800, 0.13, 0.9); [392, 466, 587].forEach((f, i) => zvon(f, 0.12 + i * 0.1, 0.5, 0.12)); },
  vyhra: () => { [[523, 0], [523, 0.16], [523, 0.32], [698, 0.48], [880, 0.8], [784, 1.04], [698, 1.2], [880, 1.36], [1047, 1.68]].forEach(([f, t]) => { ton(f, f, t, 0.34, 'triangle', 0.14); ton(f / 2, f / 2, t, 0.3, 'triangle', 0.08); }); [0.48, 1.68].forEach((t) => sumek(t, 0.9, 6000, 3500, 0.12, 0.4, 'highpass')); },
};
export function sfx(n, ...a) { if (!ac || muted || ac.state !== 'running') return; try { FX[n](...a); } catch (e) { /* zvuk není nutný */ } }
// dlouhé zvuky během vlny: vítr fouká, země duní. x = síla 0 až 1
const DL = { vitr: ['bandpass', 520, 0.9, 1.5], otres: ['lowpass', 95, 0.7, 3.2] }, dl = {};
export function duni(k, x) { if (!running()) return; if (!dl[k] && x > 0) { const [ty, f0, q] = DL[k], s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), o = ac.createOscillator(), m = ac.createGain(); s.buffer = sum; s.loop = true; f.type = ty; f.frequency.value = f0; f.Q.value = q; g.gain.value = 0; o.frequency.value = k === 'vitr' ? 0.45 : 7; m.gain.value = f0 * 0.45; o.connect(m).connect(f.frequency); s.connect(f).connect(g).connect(out); s.start(); o.start(); dl[k] = g; } if (dl[k]) dl[k].gain.setTargetAtTime(x * DL[k][3] * 0.34, ac.currentTime, x ? 0.35 : 0.25); }
// ---------- hudba: jedna skladba pro celou hru, přehrává se průběžně ze souboru ----------
let au = null, aG = null, hChci = 0;
export function hudba(hl, url) { // hl = hlasitost 0 až 1, 0 = pauza
  hChci = hl; if (!running()) return;
  if (!au && hl && url) { au = new Audio(url); au.loop = true; au.preload = 'auto'; aG = ac.createGain(); aG.gain.value = 0.0001; ac.createMediaElementSource(au).connect(aG).connect(out); }
  if (!au) return; aG.gain.setTargetAtTime(hl, ac.currentTime, hl ? 0.6 : 0.2);
  if (hl) { if (au.paused) { const p = au.play(); if (p && p.catch) p.catch(() => {}); } } else setTimeout(() => { if (!hChci && au) au.pause(); }, 700);
}
export const hudbaHraje = () => !!au && !au.paused;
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
