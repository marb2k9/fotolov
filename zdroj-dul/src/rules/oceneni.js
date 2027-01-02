// Ocenění na konci. f = kolik toho hráč má, vyhrává největší číslo (od min výš).
export const OCENENI = [
  { k: 'sabotér', n: 'Největší sabotér', ik: 'duch', f: (s) => s.sabOk * 3 + s.sab, min: 1, t: (s) => `${s.sab}× strašení, ${s.sabOk}× to vyšlo` },
  { k: 'brzda', n: 'Brzda směny', ik: 'blato', f: (s) => s.blato * 2 + s.pozde, min: 1, t: (s) => (s.blato ? `${s.blato}× v blátě` : `${s.pozde}× bez vlastní volby`) },
  { k: 'panika', n: 'Mistr paniky', ik: 'panika', f: (s) => s.zmen, min: 2, t: (s) => `${s.zmen}× změna směru` },
  { k: 'hrdina', n: 'Hrdina šachty', ik: 'lano', f: (s) => s.zach, min: 1, t: (s) => `${s.zach}× hozené lano` },
  { k: 'kral', n: 'Král závalu', ik: 'balvan', f: (s) => s.bour, min: 1, t: (s) => `${s.bour}× bouračka` },
  { k: 'smrad', n: 'Smradlavý terorista', ik: 'prd', f: (s) => s.zas, min: 1, t: (s) => `${s.zas}× smradlavý zásah` },
];
