// Všechna čísla hry na jednom místě.
export * from './ingredients.js'; export * from './recipes.js'; export * from './actions.js'; export * from './missions.js'; export * from './minigames.js';
export const MIST = 4, RUKA = 8, CHILLI = { start: 2, kolo: 1, max: 6 };
export const BARVY = [{ n: 'modrý', c: '#2f86e0', l: '#8cc7ff', d: '#174f8f' }, { n: 'červený', c: '#e5484d', l: '#ffaaa2', d: '#8f2429' }, { n: 'zelený', c: '#25a35a', l: '#8fe0ae', d: '#12613a' }, { n: 'fialový', c: '#8e55d8', l: '#cfb0ff', d: '#502a8a' }];
// Herní režimy: nový režim = nový záznam
export const REZIMY = {
  klasik: { kola: 5, naHrace: { 0: [2, 2, 3, 3, 3], 1: [2, 3, 3, 4, 4], 2: [3, 3, 4, 4, 4] }, fuj: [1, 1, 2, 2, 3], davka: 11000 },
};
export const FAZE = { order: 12000, cook: 80000, mini: 0, bake: 13500, score: 16000 }; // ms
export const pravidel = (S) => (S.snadne ? 5 : 6), START = 1600; // stránek pravidel na televizi; pauza po posledním „Připraveno“
// Čas na jednu pizzu nastavuje vedoucí posuvníkem: 0 = bez omezení, nejvýš 5 minut.
export const CAS = { krok: 30, max: 300, neomezene: 600000 }, casOk = (v) => Number.isInteger(v) && v >= 0 && v <= CAS.max && v % CAS.krok === 0;
export const MINI = { ready: 4500, po: 1500 };
export const BODY = { polozit: 10, prihravka: 5, vymena: 4, vymen: 3, hvezda: 5, spropitne: 3, fuj: -8, naPizzu: -5 };
export const EFEKT = { stit: 14000, spagety: 8000, smrad: 3000, nabidka: 14000 };
export const VYHODA = [[1, 1, 1], [1.4, 1.2, 1], [1.8, 1.4, 1]]; // násobek bodů podle nastavení a věku
export const KVALITA = { napln: 60, minihra: 28, rychlost: 12, fuj: 18 };
export const TITULY = [[440, 'Nejlepší pizzerie ve vesmíru'], [360, 'Vyhlášená pizzerie'], [270, 'Docela dobrá pizzerie'], [170, 'Bufet u nádraží'], [0, 'Hygiena už jede!']];
export const titul = (b, kol) => TITULY.find(([m]) => b * 5 / kol >= m)[1];
export const NASTAVENI = { snadne: true, cas: 90, kola: 5, tezke: 1, vyhoda: 1, hint: 1, vyhra: '', tajna: false, hudba: true, chytri: 1 };
export const pl = (n, a, b, c) => (n === 1 ? a : n >= 2 && n <= 4 ? b : c);
export const casText = (v) => (!v ? 'Bez omezení' : v < 60 ? v + ' vteřin' : v % 60 ? `${Math.floor(v / 60)} a půl minuty` : `${v / 60} ${pl(v / 60, 'minuta', 'minuty', 'minut')}`);
