let ac = null, noiseBuf = null, crackle = null, muted = false;
export function unlock() {
  try {
    if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return false; ac = new C(); noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  } catch (e) { return false; }
  return true;
}
export const running = () => !!ac && ac.state === 'running';
export const mute = (v) => { muted = v; if (v && window.speechSynthesis) speechSynthesis.cancel(); };
const tone = (f0, f1, at, len, type = 'triangle', vol = 0.16) => {
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + 0.03);
};
const noise = (at, len, freq, vol = 0.2, q = 1) => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + at; s.buffer = noiseBuf; s.loop = true; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f).connect(g).connect(ac.destination); s.start(t, Math.random() * 0.6); s.stop(t + len + 0.02); };
const FX = {
  ok: () => { tone(620, 660, 0, 0.1); tone(930, 940, 0.08, 0.16); },
  no: () => { tone(230, 150, 0, 0.22, 'square', 0.07); },
  join: () => { tone(440, 440, 0, 0.12); tone(554, 554, 0.1, 0.12); tone(659, 659, 0.2, 0.22); },
  saved: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, f, i * 0.09, 0.24, 'triangle', 0.13)); },
  day: () => { [392, 494, 587, 784].forEach((f, i) => tone(f, f, i * 0.13, 0.3)); noise(0.5, 0.05, 3200, 0.1, 8); tone(2300, 3100, 0.55, 0.08, 'sine', 0.06); tone(2500, 3300, 0.72, 0.08, 'sine', 0.06); },
  dusk: () => { tone(392, 330, 0, 0.5, 'sine', 0.16); tone(311, 262, 0.5, 0.9, 'sine', 0.16); },
  growl: () => { tone(120, 52, 0, 1.3, 'sawtooth', 0.16); tone(88, 44, 0.1, 1.4, 'square', 0.07); noise(0, 1.2, 240, 0.3, 0.8); },
  step: () => noise(0, 0.07, 190, 0.28, 1.2),
  lose: () => { tone(330, 300, 0, 0.25); tone(262, 196, 0.22, 0.6); },
  tick: () => tone(880, 880, 0, 0.06, 'square', 0.05),
  win: () => { [523, 523, 523, 698, 880, 784, 698, 880, 1047].forEach((f, i) => tone(f, f, i * 0.14, 0.32, 'triangle', 0.15)); },
};
export function sfx(n) { if (!ac || muted || ac.state !== 'running') return; try { FX[n](); } catch (e) { /* zvuk není nutný */ } }
export function fireNoise(on) {
  if (!ac || ac.state !== 'running') return; clearInterval(crackle); if (on) crackle = setInterval(() => { if (!muted && !document.hidden && Math.random() < 0.55) noise(Math.random() * 0.15, 0.03 + Math.random() * 0.05, 900 + Math.random() * 2600, 0.05, 3); }, 170);
}
let voice;
export function hasVoice() { if (!window.speechSynthesis) return false; voice = speechSynthesis.getVoices().find((v) => /^cs/i.test(v.lang)); return !!voice; }
export function say(text, force) {
  if (muted || !window.speechSynthesis) return; hasVoice(); if (!voice && !force) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'cs-CZ'; if (voice) u.voice = voice; u.rate = 0.95; speechSynthesis.speak(u); } catch (e) { /* bez hlasu */ }
}
if (window.speechSynthesis) { try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = hasVoice; } catch (e) { /* nic */ } }
