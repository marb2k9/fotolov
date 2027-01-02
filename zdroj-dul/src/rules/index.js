// Všechna čísla hry na jednom místě. Časy v milisekundách.
export * from './koleje.js'; export * from './schopnosti.js'; export * from './utek.js'; export * from './vtip.js'; export * from './oceneni.js';
export const MIST = 4, ZIVOTY = 2, PRAVIDEL = 5, START = 1600;
export const BARVY = [{ n: 'modrý', c: '#2f86e0', l: '#8cc7ff', d: '#174f8f' }, { n: 'červený', c: '#e5484d', l: '#ffaaa2', d: '#8f2429' }, { n: 'zelený', c: '#25a35a', l: '#8fe0ae', d: '#12613a' }, { n: 'fialový', c: '#8e55d8', l: '#cfb0ff', d: '#502a8a' }];
export const FAZE = { nastup: 5200, jizda: 6200, zamek: 1000, rozjezd: 3000, naraz: 4000, narazVisi: 5800, prestup: 8000, dojezd: 6000, hlasovani: 14000 };
export const ZACHRANA = 3000; // jak dlouho jde po nárazu hodit lano
export const ODPOCET = 3000; // 3, 2, 1. Od téhle chvíle už se neprdí, aby nikdo nebyl při zamčení omámený.
// Čas na volbu nastavuje vedoucí posuvníkem. 0 = bez omezení: odpočet začne, až mají všichni vybráno.
export const CASY = [0, 5, 8, 10, 15, 20, 30, 45, 60, 90, 120, 180, 240, 300], NEOMEZENE = 600000, casOk = (v) => CASY.includes(v);
export const pl = (n, a, b, c) => (n === 1 ? a : n >= 2 && n <= 4 ? b : c);
export const casText = (v) => (!v ? 'Bez omezení' : v < 60 ? v + ' vteřin' : v % 60 ? `${Math.floor(v / 60)} a půl minuty` : `${v / 60} ${pl(v / 60, 'minuta', 'minuty', 'minut')}`);
export const BODY = { bezpecna: 10, falesna: 15, zlata: 30, blativa: 3, prd: 3, lano: 20, straseni: 2, sabotaz: 5, utek: 40, naskok: 20, pokus: 10, hvezda: 15 };
export const VYHODA = [[1, 1, 1], [1.3, 1.15, 1], [1.7, 1.35, 1]]; // násobek bodů podle nastavení a věku [malý, školák, dospělý]
export const NASTAVENI = { kola: 6, cas: 8, tezke: 1, vyhoda: 1, zaz: 1, vyhra: '', tajna: false, hudba: true, chytri: 1 };
// Herní režimy: pořadí částí. Nový režim = nový záznam.
export const REZIMY = { smena: { vyhybky: true, utek: 'pohon' } };
