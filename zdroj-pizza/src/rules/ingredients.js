// Suroviny. Novou přidáš jedním řádkem tady a obrázkem v shared/food.js.
// a = 4. pád (koho, co), patro = pořadí na pizze: 0 těsto, 1 omáčka, 2 ostatní
export const ING = {
  testo: { n: 'Těsto', a: 'těsto', patro: 0, col: '#f2d3a0' },
  omacka: { n: 'Omáčka', a: 'rajčatovou omáčku', patro: 1, col: '#e2462f' },
  mozzarella: { n: 'Mozzarella', a: 'mozzarellu', patro: 2, col: '#fdf6e6' },
  eidam: { n: 'Eidam', a: 'eidam', patro: 2, col: '#ffc93c' },
  sunka: { n: 'Šunka', a: 'šunku', patro: 2, col: '#f59aa5' },
  salam: { n: 'Salám', a: 'salám', patro: 2, col: '#c93a32' },
  slanina: { n: 'Slanina', a: 'slaninu', patro: 2, col: '#d9614f' },
  kure: { n: 'Kuře', a: 'kuře', patro: 2, col: '#d99a4e' },
  zampiony: { n: 'Žampiony', a: 'žampiony', patro: 2, col: '#e6d6c3' },
  paprika: { n: 'Paprika', a: 'papriku', patro: 2, col: '#4cae3f' },
  cibule: { n: 'Cibule', a: 'cibuli', patro: 2, col: '#b065b8' },
  olivy: { n: 'Olivy', a: 'olivy', patro: 2, col: '#4a4a63' },
  ananas: { n: 'Ananas', a: 'ananas', patro: 2, col: '#ffd93d' },
  kukurice: { n: 'Kukuřice', a: 'kukuřici', patro: 2, col: '#ffcf24' },
  chilli: { n: 'Chilli', a: 'chilli', patro: 2, col: '#e5281f' },
  // negativní: nedají se vyhodit, jen podstrčit někomu jinému (nebo hodit na pizzu)
  ponozka: { n: 'Ponožka', a: 'smradlavou ponožku', fuj: true, col: '#8fa35a' },
  kost: { n: 'Rybí kost', a: 'rybí kost', fuj: true, col: '#b9c7c4' },
  zvykacka: { n: 'Žvýkačka', a: 'použitou žvýkačku', fuj: true, col: '#ff7fb8' },
};
export const DOBRE = Object.keys(ING).filter((k) => !ING[k].fuj), FUJ = Object.keys(ING).filter((k) => ING[k].fuj);
