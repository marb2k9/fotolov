// Všechna čísla hry na jednom místě.
export * from './materialy.js'; export * from './role.js'; export * from './minihry.js';
import { MAT } from './materialy.js';
export const MIST = 4, PATER = 5, CIL = 4, RUKA = 8, KUSU = 5, TAHU = 4, START = 1600;
export const snadna = (S) => S.mod === 'snadna', pravidel = (S) => (snadna(S) ? 4 : 6);
// Jednoduchá hra: kdo je na řadě, vybírá z tolika dílů a z tolika míst
export const TAH = { dilu: 3, mist: 3, po: 900 };
// Čas nastavuje vedoucí posuvníkem: 0 = bez omezení, nejvýš 5 minut. cas = jeden tah v jednoduché hře, casF = obchod a stavba v původní.
export const CAS = { krok: 30, max: 300, neomezene: 600000 }, casOk = (v) => Number.isInteger(v) && v >= 0 && v <= CAS.max && v % CAS.krok === 0, ms = (v) => (v ? v * 1000 : CAS.neomezene);
export const casText = (v) => (!v ? 'Bez omezení' : v < 60 ? v + ' vteřin' : v % 60 ? `${Math.floor(v / 60)} a půl minuty` : `${v / 60} ${pl(v / 60, 'minuta', 'minuty', 'minut')}`);
export const BARVY = [{ n: 'modrý', c: '#2f86e0', l: '#8cc7ff', d: '#174f8f' }, { n: 'červený', c: '#e5484d', l: '#ffaaa2', d: '#8f2429' }, { n: 'zelený', c: '#25a35a', l: '#8fe0ae', d: '#12613a' }, { n: 'fialový', c: '#8e55d8', l: '#cfb0ff', d: '#502a8a' }];
export const FAZE = { zadani: 30000, kontrola: 32000, minihra: 23500, zasah: 7000, sazka: 7500, vlna: 9500, komise: 34000, komiseR: 15000 }; // ms
export const MINI = { ready: 4500, hra: 16500, po: 2500 };
export const LHUTA = 4000, NABIDKA = 10000, BUBLINA = { ms: 3200, pauza: 5000 };
export const BUBLINY = { ocel: 'Potřebuju ocel!', srouby: 'Vyměním za šrouby!', podezrely: 'Mám podezřelý kus…' };
export const VLNY = { vitr: { n: 'Vítr', popis: 'Zvedá se vichřice!' }, zatez: { n: 'Přetížení', popis: 'Na věž si sedne slon!' }, otres: { n: 'Zemětřesení', popis: 'Země se začne třást!' } };
export const PORADI_VLN = ['vitr', 'zatez', 'otres'];
export const BODY = { dil: 10, sklo: 5, zbytek: -10, vymena: 5, mini: 20, miniPul: 10, miniMinus: -5, sazka: 5, perfekt: 30, cast: 15, odhalil: 25, cista: 20, zachrana: 30, kolaps: 40 };
// Vzorec stability (vysvětlení je v server/simulace.js)
export const SILA = { vada: 0.4, vadaStab: 0.3, srouby: 25, mechanik: 30, stavitel: 15, saboter: -35, zasahPlus: 15, zasahMinus: -25, vybuch: -25, slon: 12,
  snadna: 10, /* bez rolí nemá kdo věž zpevnit */ ulevaK: 0.25, ulevaMin: -15, ulevaMax: 25, moment: 2, beton: 15, stab: 0.3, vitr: [8, 6], zatez: [4.3, 0.5], otres: [42, 2.2], tlum: 1 };
export const NASTAVENI = { mod: 'snadna', cas: 30, casF: 90, vyhra: '', tajna: false, hudba: true, chytri: 1, hint: 1 };
export const pl = (n, a, b, c) => (n === 1 ? a : n >= 2 && n <= 4 ? b : c);
// ---------- mřížka věže ----------
export const SL = ['L', 'C', 'R'];
export const MISTA = (() => { const o = {}; for (let y = 0; y < PATER; y++) { for (const c of SL) { o[`r${y}_P_${c}`] = { y, t: 'P', c }; o[`r${y}_J_${c}`] = { y, t: 'J', c }; } for (const c of ['L', 'R']) o[`r${y}_B_${c}`] = { y, t: 'B', c }; } return o; })();
export const mid = (y, t, c) => `r${y}_${t}_${c}`;
export const SLOUPY = { L: ['L', 'C'], R: ['C', 'R'] }, TRAMY = { L: ['L'], C: ['L', 'R'], R: ['R'] }; // trám → sloupy, sloup → trámy
// spoje, které se dílu dotýkají
export const spoje = (id) => { const s = MISTA[id]; if (s.t === 'J') return [id]; if (s.t === 'B') return SLOUPY[s.c].map((c) => mid(s.y, 'J', c)); return [mid(s.y, 'J', s.c), ...(s.y ? [mid(s.y - 1, 'J', s.c)] : [])]; };
// Smí se sem něco postavit? V = obsazená místa { id: { m, ceka } }. Vrací null, nebo důvod.
export function lzeSem(V, id, m, mat) {
  const s = MISTA[id]; if (!s) return 'neni'; if (V[id]) return 'obsazeno'; if (!mat[m].kam.includes(s.t)) return 'nehodi'; const je = (x) => V[x] && !V[x].ceka;
  if (s.t === 'P') { if (s.y === 0 || je(mid(s.y - 1, 'P', s.c))) return null; return TRAMY[s.c].some((b) => je(mid(s.y - 1, 'B', b)) && SLOUPY[b].some((c) => je(mid(s.y - 1, 'P', c)))) ? null : 'podpora'; }
  if (s.t === 'B') return SLOUPY[s.c].some((c) => je(mid(s.y, 'P', c))) ? null : 'podpora';
  return je(mid(s.y, 'P', s.c)) || TRAMY[s.c].some((b) => je(mid(s.y, 'B', b))) ? null : 'podpora';
}
export const vyska = (V) => { let v = 0; for (let y = 0; y < PATER; y++) if (SL.some((c) => V[mid(y, 'P', c)] && !V[mid(y, 'P', c)].ceka)) v = y + 1; else break; return v; };
// jak dobré je dát materiál m na místo id (V = co už stojí). Podle toho radí telefon a hrají počítače.
export function cenaMista(V, id, m) {
  const s = MISTA[id], d = MAT[m]; let x = 0;
  if (s.t === 'P') { x += 30 - s.y * 2 + (d.pev / 10) * (4 - s.y) + d.hm * (1.5 - s.y) * 1.5; const v = SL.filter((c) => V[mid(s.y, 'P', c)]).length; x += v === 0 ? 14 : v === 1 ? 10 : 2; if (m === 'beton' && s.y >= 2) x -= 60; if (m === 'pruzina' || m === 'kapsle') x -= 24 - s.y * 4; }
  if (s.t === 'B') x += 14 - s.y * 2 + (m === 'guma' ? 9 : 0); if (s.t === 'J') x += 26 - s.y * 3; return x;
}
