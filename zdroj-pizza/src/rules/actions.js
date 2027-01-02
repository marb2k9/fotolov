// Speciální akce. Co přesně udělají, je v server/actions.js pod stejným jménem.
// cena = kolik stojí mincí, cil = vybírá se hráč
// jenPuvodni = v jednoduché hře není: suroviny nesmí mizet samy
export const AKCE = {
  krast: { n: 'Ukrást', cena: 2, cil: true, jenPuvodni: true, popis: 'Vezmeš někomu náhodnou surovinu.' },
  spagety: { n: 'Zamotat', cena: 2, cil: true, popis: 'Zamotáš někoho do špaget. 8 vteřin nemůže nic posílat.' },
  stit: { n: 'Poklice', cena: 1, cil: false, popis: '14 vteřin tě chrání před krádeží, špagetami i smradem.' },
  krabice: { n: 'Krabice', cena: 0, cil: false, jednou: true, popis: 'Překvapení! Třeba mince navíc, surovina zdarma, nebo prd v kuchyni.' },
};
// Co může být v krabici (vaha = jak často)
export const KRABICE = {
  lednice: { n: 'Dárek z lednice', popis: 'Našla se surovina, kterou potřebuješ!', vaha: 3 },
  papricky: { n: 'Hrst mincí', popis: 'Máš 3 mince navíc!', vaha: 2 },
  kolotoc: { n: 'Kolotoč', popis: 'Všichni posunuli suroviny sousedovi!', vaha: 2, jenPuvodni: true },
  prd: { n: 'Prd v kuchyni', popis: 'Ostatní chvíli nic nevidí!', vaha: 3 },
  uklid: { n: 'Velký úklid', popis: 'Smradlavé věci jsou pryč!', vaha: 1 },
};
export const plati = (S, x) => !(S.snadne && x.jenPuvodni); // patří tahle věc do nastavené hry?
