// Smradlavý útok a triky duchů. Všechna čísla jdou měnit tady.
// Prdy: každý má jeden a každému se odemkne jindy (kdy komu, to se losuje). Po použití se dlouho čeká na další.
// odemceni = za jak dlouho po rozjezdu vlaku, vUteku = za jak dlouho po začátku útěku, cd = čekání po použití
export const PRD = { omamen: [0, 1500, 900], cd: 45000, odemceni: [0, 3000, 8000, 15000], vUteku: [1000, 5000, 9000, 14000], mrak: 3000, klid: 3500, utek: 1200, turbo: 1400, blok: 600 }; // omamen = podle vzdálenosti ve vlaku; klid = po zásahu chvíli nejde trefit znovu
export const OBLAKY = ['obláček', 'mrak', 'mlha', 'vlnění', 'komiks'], REAKCE = ['nos', 'ovivani', 'couva', 'oblicej', 'mava'];
export const DISPECER = ['Pozor! Únik neznámého plynu!', 'Evakuujte první vozík!', 'To nebyl zával, to byl {kdo}!', 'Kdo to udělal?!', 'Důlní ventilace hlásí konec směny!', 'Kanárek si žádá dovolenou!', 'Nezapalujte sirky!'];
// Triky duchů: cena v energii, cil = vybírá se hráč, konec = smí i při útěku, tes = smí i těsně před zamčením
export const DUCH = { max: 100, start: 60, dobijeni: 6, pauza: 6000, emoce: 2500, smrad: 45000 }; // dobíjení za vteřinu; pauza = mezi dvěma triky, emoce = mezi smajlíky, smrad = čekání na další smradlavý smajlík
export const SABOTAZE = {
  poplach: { n: 'Planý poplach', cena: 25, ms: 3000, konec: true, tes: true, popis: 'Rozezní sirénu a kanárek zpanikaří.' },
  bryle: { n: 'Zamlžené brýle', cena: 35, ms: 2600, cil: true, konec: true, komu: 'Komu zamlžíš telefon?', popis: 'Jednomu hráči se zamlží telefon.' },
  duch: { n: 'Důlní duch', cena: 20, ms: 2800, konec: true, tes: true, popis: 'Proletíš přes celou televizi.' },
  barvy: { n: 'Přehazovačka', cena: 30, ms: 3200, konec: true, popis: 'Všem se na chvíli zamíchají barvy tlačítek.' },
  helma: { n: 'Ztracená helma', cena: 25, ms: 0, cil: true, konec: true, tes: true, komu: 'Komu uletí helma?', popis: 'Jednomu hráči uletí helma.' },
  krtek: { n: 'Krtek', cena: 35, ms: 3400, konec: true, popis: 'Přeběhne koleje a zakryje jednu ceduli. Drezínu přibrzdí.' },
  dynamit: { n: 'Dynamit', cena: 45, ms: 1400, konec: true, tes: true, popis: 'Bum! Otřese celou štolou.' },
};
export const EMOCE = { helma: 'Smějící se helma', dynamit: 'Dynamit', klaun: 'Klaun', palec: 'Palec nahoru', lebka: 'Lebka', smrad: 'Smrad' };
