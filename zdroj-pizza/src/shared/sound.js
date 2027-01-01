// Zvuky počítané za běhu. Jediná nahrávka je prd.
import PRD from '../../assets/prd.mp3';
let ac = null, out = null, master = null, hud = null, level = 0.8, muted = false, sum = null, prd = null, prdL = false, bank = {}, syk = null;
const R = Math.random, v = (a, b) => a + R() * (b - a);
const mk = (d) => { const b = ac.createBuffer(1, d.length, ac.sampleRate); b.getChannelData(0).set(d); return b; };
export function unlock() {
  try {
    if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return false; ac = new C(); out = ac.createDynamicsCompressor(); master = ac.createGain(); master.gain.value = muted ? 0 : level; hud = ac.createGain(); hud.gain.value = 0.5; hud.connect(out); out.connect(master); master.connect(ac.destination); const d = new Float32Array(ac.sampleRate); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1; sum = mk(d); }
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
// ---------- hudba: vlastní tarantela na mandolínu, 6/8 ----------
const N = { A2: 110, C3: 130.8, D3: 146.8, E3: 164.8, F3: 174.6, G3: 196, A3: 220, B3: 246.9, C4: 261.6, D4: 293.7, E4: 329.6, F4: 349.2, 'G#4': 415.3, G4: 392, A4: 440, B4: 493.9, C5: 523.3, D5: 587.3, E5: 659.3, F5: 698.5, G5: 784 };
const MEL = ['A4 C5 E5 E5 - C5', 'D5 C5 B4 C5 - A4', 'F4 A4 D5 D5 - E5', 'F5 E5 D5 C5 - -', 'B4 C5 D5 D5 - B4', 'C5 D5 E5 C5 - A4', 'B4 A4 G#4 B4 - E4', 'A4 - - A4 E4 A4', 'C5 C5 D5 E5 - G5', 'F5 E5 D5 C5 - -', 'B4 B4 C5 D5 - F5', 'E5 D5 C5 B4 - -', 'A4 B4 C5 D5 - D5', 'C5 B4 A4 E5 - C5', 'B4 D5 C5 B4 A4 G#4', 'A4 - - A4 - -'].map((x) => x.split(' '));
const AK = [['A2', 'E4', 'C4'], ['A2', 'E4', 'C4'], ['D3', 'F4', 'A3'], ['D3', 'F4', 'A3'], ['E3', 'D4', 'B3'], ['A2', 'E4', 'C4'], ['E3', 'D4', 'B3'], ['A2', 'E4', 'C4'], ['C3', 'E4', 'G3'], ['F3', 'C4', 'A3'], ['G3', 'D4', 'B3'], ['C3', 'E4', 'G3'], ['F3', 'C4', 'A3'], ['A2', 'E4', 'C4'], ['E3', 'D4', 'B3'], ['A2', 'E4', 'C4']];
let hT = null, hK = 0, hPoz = 0, tempo = 0, hz = 0;
export function hudba(t, hlas = 0.5) { // t = osminy za minutu, 0 = ticho
  tempo = t; hz = hlas; if (hud) hud.gain.setTargetAtTime(t ? hlas : 0, ac.currentTime, 0.25);
  if (!hT) hT = setInterval(() => { if (!tempo || !running() || muted) { hPoz = 0; return; } const now = ac.currentTime; if (hPoz < now) hPoz = now + 0.06; while (hPoz < now + 0.35) { const d = 60 / tempo, b = Math.floor(hK / 6) % MEL.length, i = hK % 6, m = MEL[b][i], at = hPoz - now; if (m !== '-') { play(struna(N[m]), 0.5, at, 1, hud); if (b % 4 === 3 && i === 3) play(struna(N[m]), 0.2, at + d * 0.5, 1, hud); } if (i % 3 === 0) play(struna(N[AK[b][0]] * (i ? 1.5 : 1), 0.9), 0.55, at, 1, hud); else [1, 2].forEach((j) => play(struna(N[AK[b][j]], 0.5), 0.17, at, 1, hud)); hK++; hPoz += d; } }, 90);
  if (!t) hK = 0;
}
// ---------- hudba v menu: nahrávka menu.mp3, stahuje ji jen televize ----------
let mB = null, mG = null, mL = false, mOn = false, mHl = 0.5;
export function menu(on, url, hl = 0.5) {
  mOn = on; mHl = hl; if (!running()) return;
  if (on && !mB && !mL) { mL = true; fetch(url).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then((a) => new Promise((ok, ne) => ac.decodeAudioData(a, ok, ne))).then((b) => { mB = b; if (mOn) menu(true, url, mHl); }).catch(() => { setTimeout(() => { mL = false; }, 15000); }); }
  if (on && mB && !mG) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = mB; s.loop = true; g.gain.value = 0.0001; s.connect(g).connect(out); s.start(); mG = { s, g }; }
  if (mG && on) mG.g.gain.setTargetAtTime(hl, ac.currentTime, 0.4); if (mG && !on) { const k = mG; mG = null; k.g.gain.setTargetAtTime(0, ac.currentTime, 0.35); k.s.stop(ac.currentTime + 2.2); }
}
export const menuHraje = () => !!mG;
let hlas; export function maHlas() { if (!window.speechSynthesis) return false; hlas = speechSynthesis.getVoices().find((x) => /^cs/i.test(x.lang)); return !!hlas; }
export function rekni(t, silou) { if (muted || !window.speechSynthesis) return; maHlas(); if (!hlas && !silou) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'cs-CZ'; if (hlas) u.voice = hlas; u.rate = 0.97; speechSynthesis.speak(u); } catch (e) { /* bez hlasu */ } }
if (window.speechSynthesis) { try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = maHlas; } catch (e) { /* nic */ } }
