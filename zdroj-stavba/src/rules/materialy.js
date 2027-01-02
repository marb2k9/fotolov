// 8 materiálů. Nový = řádek tady a obrázek v shared/dily.js.
// kam: P = sloup, B = trám (vodorovně), J = spoj; hm = hmotnost, pev = pevnost, stab = stabilita, tlum = tlumení otřesů
export const MAT = {
  drevo: { n: 'Dřevěný trám', kr: 'Dřevo', a: 'dřevo', kam: 'PB', hm: 2, pev: 40, stab: 10, tlum: 0, vada: true, vaha: 7, popis: 'Základ každé stavby. Hodí se všude.' },
  ocel: { n: 'Ocelová tyč', kr: 'Ocel', a: 'ocel', kam: 'PB', hm: 5, pev: 85, stab: 15, tlum: 0, vada: true, vaha: 4, popis: 'Hodně vydrží, ale je těžká. Patří dolů.' },
  beton: { n: 'Betonový blok', kr: 'Beton', a: 'beton', kam: 'P', hm: 8, pev: 100, stab: 25, stabNahore: -20, tlum: 0, vada: true, vaha: 3, popis: 'Dole skvělá kotva. Nahoře věž převrací!' },
  sklo: { n: 'Skleněná deska', kr: 'Sklo', a: 'sklo', kam: 'PB', hm: 1, pev: 20, stab: 0, tlum: 0, vaha: 2, popis: 'Lehké a krásné, ale křehké. Za odvahu +5 bodů.' },
  srouby: { n: 'Šrouby', kr: 'Šrouby', a: 'šrouby', kam: 'J', hm: 1, pev: 25, stab: 15, tlum: 0, vaha: 4, popis: 'Dávají se do spojů. Zpevní všechno okolo.' },
  guma: { n: 'Pneumatika', kr: 'Guma', a: 'pneumatiku', kam: 'PB', hm: 2, pev: 35, stab: 5, tlum: 30, vaha: 3, popis: 'Tlumí otřesy. Zachrání vás při zemětřesení.' },
  pruzina: { n: 'Pružina', kr: 'Pružina', a: 'pružinu', kam: 'P', hm: 1, pev: 25, stab: -20, tlum: 15, vaha: 2, popis: 'Boing! Houpe se a dělá neplechu.' },
  kapsle: { n: 'Prdová kapsle', kr: 'Kapsle', a: 'prdovou kapsli', kam: 'PJ', hm: 1, pev: 10, stab: -25, tlum: -20, vaha: 2, chaos: true, popis: 'Když se moc zmáčkne, bouchne a oslabí okolí.' },
};
export const nosny = (k) => k !== 'srouby';
