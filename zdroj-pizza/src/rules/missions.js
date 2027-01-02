// Tajné úkoly: každý hráč má v každém kole jeden a ostatní o něm nevědí.
// kdy = za jakých podmínek může padnout, cil = kolikrát, konec = počítá se až na konci vaření
export const UKOLY = {
  sberatel: { t: (m, a) => `Nech si na konci vaření 2× ${a}`, body: 20, cil: 2, konec: true, vaha: 3 },
  postak: { t: () => 'Pošli ostatním 3 suroviny, které potřebují', body: 15, cil: 3, vaha: 3 },
  obchodnik: { t: () => 'Vyměň si s někým surovinu', body: 15, cil: 1, vaha: 3 },
  zlodej: { t: () => 'Ukradni někomu surovinu', body: 15, cil: 1, vaha: 2, jenPuvodni: true },
  motac: { t: () => 'Zamotej někoho do špaget', body: 15, cil: 1, vaha: 2 },
  podstrc: { t: () => 'Podstrč někomu něco smradlavého', body: 15, cil: 1, vaha: 3, kdy: (c) => c.maFuj },
  saboter: { t: () => 'Jsi sabotér! Hoď na pizzu něco smradlavého', body: 25, cil: 1, vaha: 2, kdy: (c) => c.maFuj && c.kolo >= 2 && !c.saboter && c.lv > 0 },
  cistotny: { t: () => 'Skonči vaření bez smradlavých věcí', body: 10, cil: 1, konec: true, vaha: 2 },
};
