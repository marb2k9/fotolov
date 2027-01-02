// Útěk na drezíně. Na každou dobu rytmu se střídavě tlačí a táhne.
// Varianty finále: nová = nový záznam a třída v server/utek.js. Hraje se jen to, co je v REZIMY.
export const FINALE = { pohon: { n: 'Společný pohon', popis: 'Všichni pumpují ve stejném rytmu.' } };
export const USEKY = [{ n: 'Vodopád', do: 20 }, { n: 'Rozpadlý most', do: 40 }, { n: 'Padající kamení', do: 60 }, { n: 'Úzký tunel', do: 80 }, { n: 'Východ na světlo', do: 100 }];
// doby rytmu: plynule zrychluje. Spočítá si je stejně televize i telefon.
// Podle nich je nastříhaný i assets/utek.mp3 (test/pisen.py). Kdo změní čísla tady, musí ho vyrobit znovu.
export const TEMPO = { prvni: 3600, od: 660, do: 505, za: 68 };
export const UDERY = (() => { const o = [], M = TEMPO; let t = M.prvni; for (let i = 0; i < 140; i++) { o.push(Math.round(t)); t += M.od + (M.do - M.od) * Math.min(1, i / M.za); } return o; })();
export const uder = (T) => { let a = 0, b = UDERY.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (UDERY[m] <= T) a = m; else b = m; } return T - UDERY[a] < UDERY[b] - T ? a : b; }; // nejbližší doba
export const TOLERANCE = [[190, 330], [150, 270], [115, 215]]; // [přesně, ještě dobře] podle věku
export const UTEK = { max: 75000, zpozdeni: 620, naskok: 30, strop: 40, blizko: 9, v: 2.75, balvan: [0.6, 0.7, 0.79], zrychleni: 0.002, guma: 0.6, klid: 14, rozjezdy: [[24, 33], [52, 61], [84, 94]], sila: 0.95, nejbliz: 5, spolu: 0.06, spoluMax: 0.36, brzda: 0.45, turbo: 0.3 };
