// Minihry. Nová minihra = záznam tady + soubor v phone/minihry se stejným jménem.
// strop = nejvyšší možný počet bodů (pojistka proti podvodům), hvezdy = meze podle věku hráče [malý, školák, dospělý]
export const MINIHRY = {
  krajeni: { n: 'Krájej salám!', jak: 'Ťukej na nůž. Když uvidíš ruku, STOP!', ms: 12000, strop: 110, hvezdy: [[14, 26, 38], [20, 36, 50], [26, 44, 62]] },
  trouba: { n: 'Zastav ručičku!', jak: 'Ťukni, když je ručička v zeleném.', ms: 14000, strop: 40, hvezdy: [[4, 8, 12], [5, 10, 15], [6, 12, 18]] },
  chytani: { n: 'Chytej do mísy!', jak: 'Táhni mísu prstem. Ponožky nechytej!', ms: 14000, strop: 40, hvezdy: [[7, 12, 17], [8, 14, 19], [9, 16, 21]] },
};
