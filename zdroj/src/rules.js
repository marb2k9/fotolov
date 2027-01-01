// Pravidla hry na jednom místě, ať se dají snadno ladit.
export const START = { hp: 4, fire: 30, food: 0, anp: 0, ani: 0 };
export const MAXHP = 10;
// Kolik dá správná odpověď: [malý, školák, dospělý] podle nastavené výhody pro děti.
export const YIELD = [[3.4, 3, 4], [3.6, 3.2, 3.9], [4.6, 4, 3.6]];
export const TAPS = [20, 30, 46]; // kolik kroků musí kdo stihnout při útěku (10 s)
export const DUR = { intro: 12000, dinner: 6000, hunt: 5000, run: 11000, after: 5500, dawn: 6000 };
export const size = (ps, t) => ps.filter((p) => p.team === t).length;
export function scale(ps) { const a = size(ps, 0), b = size(ps, 1), m = Math.max(a, b, 1); return { need: 8 * m, cost: 13 * m, k: [m / Math.max(a, 1), m / Math.max(b, 1)] }; }
export function gain(T, res, pts, cost) { // vrací, co se stalo
  if (res === 'wood') { const full = T.fire >= 100; T.fire = Math.min(100, T.fire + pts * 1.3); return full ? 'full' : 'wood'; }
  if (res === 'food') { T.food = Math.min(99, T.food + pts); return 'food'; }
  T.anp += pts; if (T.anp >= cost) { T.anp -= cost; T.ani++; T.hp = Math.min(MAXHP, T.hp + 1); return 'saved'; }
  return 'track';
}
export const slip = (T, lv) => { if (lv > 0) T.fire = Math.max(0, T.fire - 1); };
export const dine = (T, need) => { if (T.food >= need) { T.food -= need; return true; } T.food = 0; T.hp = Math.max(0, T.hp - 1); return false; };
export function prey(T, rnd = Math.random) {
  const a = Math.round(T[0].fire), b = Math.round(T[1].fire);
  if (a < 15 && b < 15) return [0, 1];
  if (a === b) return [rnd() < 0.5 ? 0 : 1];
  return [a < b ? 0 : 1];
}
export const runLoss = (s) => (s >= 0.98 ? 0 : s >= 0.5 ? 1 : 2);
export function winner(T) { for (const k of ['hp', 'ani']) if (T[0][k] !== T[1][k]) return T[0][k] > T[1][k] ? 0 : 1; return 2; }
export function owlGift(T) { const d = Math.abs(T[0].hp - T[1].hp); if (!d) return null; const t = T[0].hp < T[1].hp ? 0 : 1; const g = { t, fire: Math.min(28, 8 + 5 * d), food: Math.min(10, 2 + 2 * d) }; T[t].fire = Math.min(100, T[t].fire + g.fire); T[t].food += g.food; return g; }
