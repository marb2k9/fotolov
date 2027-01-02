import * as S from './synth.js';
import PRD from '../assets/prd.mp3';
let level = 0.8, master = null, prd = null, prdLoad = false; // prd = nahrávka z přílohy
let ac = null, out = null, noiseBuf = null, muted = false, bank = {}, bed = null, bedGain = null, fire = 0, timer = null;
const mk = (d) => { const b = ac.createBuffer(1, d.length, ac.sampleRate); b.getChannelData(0).set(d); return b; };
const get = (name, count, make) => { if (!bank[name]) bank[name] = Array.from({ length: count }, (_, i) => mk(make(i))); return bank[name][Math.floor(Math.random() * count)]; };
export function unlock() {
  try {
    if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return false; ac = new C(); out = ac.createDynamicsCompressor(); master = ac.createGain(); master.gain.value = muted ? 0 : level; out.connect(master); master.connect(ac.destination); const d = new Float32Array(ac.sampleRate); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; noiseBuf = mk(d); }
    if (!prd && !prdLoad) { prdLoad = true; const raw = atob(PRD), u = new Uint8Array(raw.length); for (let i = 0; i < u.length; i++) u[i] = raw.charCodeAt(i); ac.decodeAudioData(u.buffer, (b) => { prd = b; }, () => { prdLoad = false; }); }
    if (ac.state !== 'running') ac.resume().then(() => flame(fire)).catch(() => {});
  } catch (e) { return false; }
  return true;
}
export function autoUnlock() { for (const e of ['pointerdown', 'touchend', 'click', 'keydown']) addEventListener(e, unlock, { passive: true }); }
export const hasPrd = () => !!prd;
export const running = () => !!ac && ac.state === 'running';
export const mute = (v) => { muted = v; if (master) master.gain.value = v ? 0 : level; if (v && window.speechSynthesis) speechSynthesis.cancel(); };
export const volume = (v) => { level = v; mute(v === 0); };
const play = (buf, vol = 1, at = 0, rate = 1, pan = 0) => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; s.playbackRate.value = rate; g.gain.value = vol; if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; s.connect(g).connect(p).connect(out); } else s.connect(g).connect(out); s.start(ac.currentTime + at); return s; };
const tone = (f0, f1, at, len, type = 'triangle', vol = 0.16) => {
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.03);
};
const noise = (at, len, freq, vol = 0.2, q = 1) => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + at; s.buffer = noiseBuf; s.loop = true; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 0.6); s.stop(t + len + 0.02); };
const sr = () => ac.sampleRate, v = (a, b) => a + Math.random() * (b - a);
export const FX = {
  click: () => play(get('click', 3, () => S.click(sr())), 0.55, 0, v(0.94, 1.07)),
  ok: () => { tone(620, 660, 0.05, 0.1, 'triangle', 0.1); tone(930, 940, 0.13, 0.16, 'triangle', 0.1); },
  no: () => { tone(230, 150, 0.05, 0.22, 'square', 0.05); },
  join: () => { tone(440, 440, 0, 0.12); tone(554, 554, 0.1, 0.12); tone(659, 659, 0.2, 0.22); },
  saved: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, f, i * 0.09, 0.24, 'triangle', 0.13)); },
  day: () => { [392, 494, 587, 784].forEach((f, i) => tone(f, f, i * 0.13, 0.3)); tone(2300, 3100, 0.55, 0.08, 'sine', 0.06); tone(2500, 3300, 0.72, 0.08, 'sine', 0.06); },
  dusk: () => { tone(392, 330, 0, 0.5, 'sine', 0.16); tone(311, 262, 0.5, 0.9, 'sine', 0.16); },
  growl: () => { tone(120, 52, 0, 1.3, 'sawtooth', 0.16); tone(88, 44, 0.1, 1.4, 'square', 0.07); noise(0, 1.2, 240, 0.3, 0.8); },
  step: (vol = 0.7, at = 0, side = 0) => play(get('step', 8, () => S.step(sr())), vol * v(0.8, 1), at, v(0.93, 1.06) * (side ? 1.02 : 0.98), side ? 0.18 : -0.18),
  squelch: () => play(get('squelch', 3, () => S.squelch(sr())), 0.8, 0, v(0.9, 1.1)),
  hop: () => play(get('hop', 2, () => S.hop(sr())), 0.5, 0, v(0.95, 1.1)),
  beep: (last) => play(get(last ? 'beepL' : 'beep', 1, () => S.beep(sr(), last)), 0.5),
  haf: (vol = 0.7) => play(get('haf', 3, () => S.bark(sr())), vol, 0, v(0.95, 1.12)),
  chroup: () => play(get('chroup', 3, () => S.crunch(sr())), 0.6),
  tap: () => play(get('click', 3, () => S.click(sr())), 0.3, 0, v(1.1, 1.3)),
  log: () => { play(get('log', 3, () => S.log(sr())), 0.7, 0, v(0.9, 1.12)); play(get('pop', 5, () => S.crackle(sr(), true)), 0.3, 0.09, v(0.9, 1.3)); },
  fart: () => { if (prd) play(prd, 1); },
  sniff: () => play(get('sniff', 2, () => S.sniff(sr())), 0.5, 0, v(0.9, 1.1)),
  mnau: (vol = 0.75) => play(get('mnau', 4, (i) => S.meow(sr(), i % 2)), vol, 0, v(0.94, 1.1)),
  hu: () => play(get('hu', 1, () => S.hoot(sr())), 0.6),
  lose: () => { tone(330, 300, 0, 0.25); tone(262, 196, 0.22, 0.6); },
  bot: () => { [880, 1175, 988].forEach((f, i) => tone(f, f * 1.02, i * 0.07, 0.07, 'square', 0.035)); },
  win: () => { [523, 523, 523, 698, 880, 784, 698, 880, 1047].forEach((f, i) => tone(f, f, i * 0.14, 0.32, 'triangle', 0.15)); },
};
export function sfx(n, ...a) { if (!ac || muted || ac.state !== 'running') return; try { FX[n](...a); } catch (e) { /* zvuk není nutný */ } }
// hudba k honičce: hraje jen po dobu útěku a vždycky od místa, kde útěk zrovna je (pauza, obnovení stránky)
let honB = null, honL = 0, honN = null;
export function honicka(chci, od = 0, url) {
  if (!running()) return; if (!honB && Date.now() > honL) { honL = Date.now() + 8000; fetch(url).then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then((d) => ac.decodeAudioData(d, (b) => { honB = b; }, () => {})).catch(() => {}); } // nestáhlo se? Za chvíli znovu
  if (chci && honB && !honN && od < honB.duration - 0.3) { const s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime; s.buffer = honB; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.5, t + 0.08); s.connect(g).connect(out); s.start(t, Math.max(0, od)); honN = { s, g }; }
  if (!chci && honN) { const { s, g } = honN, t = ac.currentTime; honN = null; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.08); s.stop(t + 0.5); }
}
export const honickaHraje = () => !!honN && running();
export function warm() { if (!running()) return; try { get('click', 3, () => S.click(sr())); get('step', 8, () => S.step(sr())); get('log', 3, () => S.log(sr())); get('pop', 5, () => S.crackle(sr(), true)); } catch (e) { /* připraví se později */ } }
// oheň: 0 = ticho, 1 = pořádně velký; volá se průběžně podle síly obou ohňů
export function flame(level) {
  fire = level; if (!running()) return;
  if (!bed && level > 0) { bed = ac.createBufferSource(); bed.buffer = mk(S.fireBed(sr())); bed.loop = true; bedGain = ac.createGain(); bedGain.gain.value = 0; bed.connect(bedGain).connect(out); bed.start(); }
  if (bedGain) bedGain.gain.setTargetAtTime(muted ? 0 : level * 0.34, ac.currentTime, 0.5);
  if (!timer) timer = setInterval(() => { if (!running() || muted || fire <= 0 || document.hidden) return; if (Math.random() < 0.28 + fire * 0.5) { const n = Math.random() < 0.25 ? 3 : 1; for (let i = 0; i < n; i++) play(get('crk', 14, () => S.crackle(sr(), false)), (0.05 + 0.33 * Math.random() ** 2.4) * (0.55 + fire * 0.6), Math.random() * 0.11, v(0.7, 1.35), v(-0.7, 0.7)); } if (Math.random() < 0.035) play(get('pop', 5, () => S.crackle(sr(), true)), v(0.14, 0.4) * (0.5 + fire * 0.6), 0, v(0.8, 1.2), v(-0.6, 0.6)); }, 110);
}
let voice;
export function hasVoice() { if (!window.speechSynthesis) return false; voice = speechSynthesis.getVoices().find((x) => /^cs/i.test(x.lang)); return !!voice; }
export function say(text, force) {
  if (muted || !window.speechSynthesis) return; hasVoice(); if (!voice && !force) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'cs-CZ'; if (voice) u.voice = voice; u.rate = 0.95; u.volume = Math.min(1, level); speechSynthesis.speak(u); } catch (e) { /* bez hlasu */ }
}
if (window.speechSynthesis) { try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = hasVoice; } catch (e) { /* nic */ } }
