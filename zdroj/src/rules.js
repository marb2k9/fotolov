// Pravidla hry na jednom místě, ať se dají snadno ladit.
export const START = { hp: 4, fire: 30, food: 0, anp: 0, ani: 0 };
export const MAXHP = 10;
// Kolik dá správná odpověď: [malý, školák, dospělý] podle nastavené výhody pro děti.
export const YIELD = [[3.4, 3, 4], [3.6, 3.2, 3.9], [4.6, 4, 3.6]];
export const TRIP = { stop: 900, back: 2, fly: 850 }; // zakopnutí o klacek: stojí, ztratí kroky, doba letu
// útěk: kolik kroků musí kdo stihnout; hard 0 lehký, 1 střední, 2 těžký; každou noc o kousek víc
export const isFull = (T, need, saved) => T.fire >= 99.5 && T.food >= need && saved > 0; // oheň, jídlo i aspoň jedno zvířátko dneska
export const PRD = { zaklad: 1, navic: 1, wait: 2600, smell: 2000 }; // každý má jeden prd na škození, z kola štěstí může mít navíc
export const prdu = (mod) => (mod < 0 ? 0 : PRD.zaklad + (mod > 0 ? PRD.navic : 0)); // mod podle kola štěstí: -1 došel plyn, 0 běžně, 1 prd navíc
export const TAPS = [57, 73, 87];
// Noc: jeden z týmu utíká, ostatní mu sedí na zádech a házejí po Hejkalovi bobky. S pomocníkem je cíl o kousek dál, každý zásah ho zase zkrátí.
export const BOBEK = { max: 3, sleva: 0.1, navic: 1.15, stop: 1500, cekej: 1300, pole: [[2200, 0.36], [1750, 0.28], [1400, 0.22]] }; // pole podle věku: [doba přejezdu ms, šířka zaměřovače]
export const goal = (lv, hard, night, parta = false, zasahy = 0) => Math.round(TAPS[lv] * [0.72, 1, 1.2][hard] * (1 + 0.05 * (Math.min(7, night) - 1)) * (parta ? BOBEK.navic : 1) * (1 - BOBEK.sleva * Math.min(BOBEK.max, zasahy)));
// Den: vteřiny z posuvníku, 0 = bez omezení (končí, až mají všechno oba týmy, nebo až ho ukončí vedoucí)
export const DEN = { krok: 15, max: 300, neomezene: 600000 }, denOk = (v) => Number.isInteger(v) && v >= 0 && v <= DEN.max && v % DEN.krok === 0;
export const denText = (v) => (!v ? 'Bez omezení' : v < 60 ? v + ' s' : Math.floor(v / 60) + ' min' + (v % 60 ? ' ' + (v % 60) + ' s' : ''));
// Vtipný záznam: kolik bodů vtipnosti dá která událost při útěku a jak se přehrává
export const ZAZNAM = { zakop: 30, bobek: 26, vedle: 7, prd: 22, zachrana: 60, tesne: 34, chytil: 14, dost: 26, pred: 1700, po: 2300, rychlost: 0.42, uvod: 1000, konec: 900 };
// sekání klacků: [počet zásahů, délka kmitu ms, šířka zeleného pole]
export const CHOP = [[2, 1700, 0.34], [3, 1250, 0.25], [4, 950, 0.2]];
export const MINI = { ready: 3000, play: 14000 };
export const GAMES = ['svetlusky', 'pamet', 'mlyn'];
// hranice pro 1, 2 a 3 hvězdičky podle úrovně
export const STARS = { svetlusky: [[5, 9, 13], [7, 12, 17], [9, 15, 21]], pamet: [[1, 2, 3], [1, 2, 4], [1, 3, 4]], mlyn: [[2, 4, 6], [3, 5, 8], [4, 7, 10]] };
export const stars = (g, lv, n) => STARS[g][lv].filter((x) => n >= x).length;
export const WHEEL = { casplus: '+5 vteřin', casminus: 'Jim −5 vteřin', pul: 'Jim půl dřeva', sopel: 'Jim sopel', jidlo: 'Košík navíc', dvakrat: 'Dvojité body', srdce: 'Srdíčko', drevo: 'Dřevo navíc', prdy: 'Prd navíc', bezprdu: 'Žádné prdy', pech: 'Pechvogel' };
export const SMULA = ['pech', 'bezprdu'];
export function wheel(st, rnd = Math.random) { // čím víc hvězdiček, tím míň smůly
  const bad = [4, 3, 2, 1][st], mix = (a) => a.map((x) => [rnd(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]), good = mix(mix(['casplus', 'casminus', 'pul', 'sopel', 'jidlo', 'dvakrat', 'drevo'].concat(st >= 2 ? ['srdce'] : [])).slice(0, 7 - bad).concat('prdy')), out = Array(8).fill(null);
  const kde = Math.floor(rnd() * bad); for (let i = 0; i < bad; i++) out[[0, 4, 2, 6][i]] = i === kde ? 'bezprdu' : 'pech'; /* prdy navíc i žádné prdy jsou na kole vždycky */ for (let i = 0; i < 8; i++) if (!out[i]) out[i] = good.pop(); return { seg: out, idx: Math.floor(rnd() * 8) };
}
export const noFx = () => ({ off: [0, 0], half: [false, false], snot: [false, false], dbl: [0, 0] });
export function applyWheel(k, t, T, fx, s) { const o = 1 - t; if (k === 'casplus') fx.off[t] += 5; if (k === 'casminus') fx.off[o] -= 5; if (k === 'pul') fx.half[o] = true; if (k === 'sopel') fx.snot[o] = true; if (k === 'dvakrat') fx.dbl[t] = 3; if (k === 'jidlo') T[t].food += Math.round(s.need * 0.6); if (k === 'drevo') T[t].fire = Math.min(100, T[t].fire + 22); if (k === 'srdce') T[t].hp = Math.min(MAXHP, T[t].hp + 1); if (k === 'pech') fx.off[t] -= 5; }
export const prdyPoKole = (k, t) => { const p = [0, 0]; if (k === 'prdy') p[t] = 1; if (k === 'bezprdu') p[t] = -1; return p; }; // platí do dalšího kola
export const extra = (fx) => Math.max(0, fx.off[0], fx.off[1]);
export const DUR = { intro: 12000, dinner: 6000, hunt: 12000, run: 16000, after: 5500, mini: 19500, wheel: 22500, dawn: 6000 };
export const size = (ps, t) => ps.filter((p) => p.team === t).length;
export function scale(ps) { const a = size(ps, 0), b = size(ps, 1), m = Math.max(a, b, 1); return { need: 6 * m, cost: 10 * m, k: [m / Math.max(a, 1), m / Math.max(b, 1)] }; }
export function gain(T, res, pts, cost) { // vrací, co se stalo
  if (res === 'wood') { const full = T.fire >= 100; T.fire = Math.min(100, T.fire + pts * 2.6); return full ? 'full' : 'wood'; }
  if (res === 'food') { T.food = Math.min(99, T.food + pts); return 'food'; }
  T.anp += pts; if (T.anp >= cost) { T.anp -= cost; T.ani++; T.hp = Math.min(MAXHP, T.hp + 1); return 'saved'; }
  return 'track';
}
export const slip = (T, lv) => { if (lv > 0) T.fire = Math.max(0, T.fire - 1); };
export const dine = (T, need) => { if (T.food >= need) { T.food -= need; return true; } T.food = 0; T.hp = Math.max(0, T.hp - 1); return false; };
export function prey(T, rnd = Math.random, first = -1) { // při stejném ohni jde Hejkal za tím, kdo nebyl hotový první
  const a = Math.round(T[0].fire), b = Math.round(T[1].fire);
  if (a < 15 && b < 15) return [0, 1];
  if (a === b && first >= 0) return [1 - first];
  if (a === b) return [rnd() < 0.5 ? 0 : 1];
  return [a < b ? 0 : 1];
}
export const runLoss = (s) => (s >= 0.98 ? 0 : s >= 0.6 ? 1 : 2);
export function winner(T) { for (const k of ['hp', 'ani']) if (T[0][k] !== T[1][k]) return T[0][k] > T[1][k] ? 0 : 1; return 2; }
export function owlGift(T) { const d = Math.abs(T[0].hp - T[1].hp); if (!d) return null; const t = T[0].hp < T[1].hp ? 0 : 1; const g = { t, fire: Math.min(28, 8 + 5 * d), food: Math.min(10, 2 + 2 * d) }; T[t].fire = Math.min(100, T[t].fire + g.fire); T[t].food += g.food; return g; }
