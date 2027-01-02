// Minihry. meze = body, od kterých je výsledek částečný a úplný [malý, školák, dospělý]. strop = pojistka proti podvodům.
export const MINIHRY = {
  vaha: { n: 'Udrž rovnováhu!', jak: 'Mia chodí po prkně. Táhni závaží na druhou stranu, ať je prkno rovně!', strop: 14, meze: [[3, 6], [3, 6], [3, 6]] },
  spoje: { n: 'Najdi chybu!', jak: 'Jeden šroub vždycky chybí. Najdi díru a ťukni na ni!', strop: 30, meze: [[2, 4], [3, 6], [4, 8]] },
  logik: { n: 'Vyrovnej houpačku!', jak: 'Vyber bedny, které dáš doprava, aby byla houpačka rovně.', strop: 12, meze: [[2, 3], [2, 4], [2, 4]], minus: true },
};
