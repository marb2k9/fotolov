// Tajné role. Co schopnost udělá, je v server/schopnosti.js pod stejným jménem.
// mir = na co se ťuká: dil (sloup nebo trám), nebo dil+cil (přesun)
export const ROLE = {
  architekt: { n: 'Architekt', cil: 'Postav věž vysokou a pevnou.', um: 'Přesuneš jeden díl jinam. Ťukni na díl a pak na volné místo, nebo na koš.', mir: 'dil+cil', hotovo: 'Díl je přesunutý.' },
  mechanik: { n: 'Mechanik', cil: 'Postarej se o pevné spoje.', um: 'Zpevníš jeden spoj. Ťukni na díl, který má víc vydržet.', mir: 'dil', hotovo: 'Spoj je zpevněný.' },
  inspektor: { n: 'Inspektor', cil: 'Najdi vadné díly a sabotáže.', um: 'Prosvítíš jeden díl rentgenem. Jen ty uvidíš, jestli je v pořádku.', mir: 'dil', hotovo: 'Rentgen hotový.' },
  stavitel: { n: 'Stavitel', cil: 'Pomoz věži, co nejvíc to jde.', um: 'Přitlučeš jeden díl hřebíky, aby víc vydržel.', mir: 'dil', hotovo: 'Díl je přitlučený.' },
  saboter: { n: 'Sabotér', cil: 'Ať věž spadne! A ať na tebe nikdo nepřijde.', um: 'Tajně povolíš jeden spoj. Ťukni na díl, který má prasknout.', mir: 'dil', hotovo: 'Spoj je povolený. Tvař se nenápadně!' },
};
export const POMOCNE = ['architekt', 'mechanik', 'inspektor', 'stavitel'];
// Herní módy: kolik sabotérů s jakou šancí
export const MODY = { snadna: { n: 'Jednoduchá', popis: 'Staví se po jednom. Žádné obchodování ani tajné role.', sab: [[0, 1]] }, rodina: { n: 'Původní', popis: 'S obchodem a tajnými rolemi. Nikdo neškodí.', sab: [[0, 1]] }, chaos: { n: 'Chaos', popis: 'Jako původní, ale mezi vámi může být sabotér. Nebo dva. Nebo žádný!', sab: [[1, 0.6], [2, 0.2], [0, 0.2]] } };
