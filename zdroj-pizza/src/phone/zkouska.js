// Zkouška nanečisto: pár ťuknutí, po kterých je jasné, co se ve hře dělá.
import { el, ik, tuk } from '../shared/dom.js';
import { FOOD, ICO } from '../shared/food.js';
import { ING } from '../rules/index.js';
export function zkouska({ snadne, kdo, hlava, barva, sfx, rekni, hotovo }) { // kdo = spoluhráč, kterému se posílá
  const KROKY = snadne ? [
    { t: 'Pizza potřebuje těsto. Ťukni na něj a poletí samo!', c: 'testo', po: ['testo', '+10 bodů a mince!', 'plac'] },
    { t: `Šunku dává na pizzu ${kdo.nm}. Ťukni na ni, poletí sama.`, c: 'sunka', po: ['sunka', '+5 bodů a mince!', 'let'] },
    { t: 'Fuj, ponožka! Nikdo ji nechce. Ťukni na ni.', c: 'ponozka' },
    { t: `Podstrč ji někomu. Ťukni na obličej, pod kterým je ${kdo.nm}.`, c: 'kdo', po: ['ponozka', 'Povedlo se! Stálo to 1 minci.', 'prd'] },
  ] : [
    { t: 'Těsto patří tobě, proto svítí žlutě. Ťukni na něj.', c: 'testo' },
    { t: 'A teď ťukni na „Na pizzu“.', c: 'pizza', po: ['testo', '+10 bodů a mince!', 'plac'] },
    { t: `Šunku dává na pizzu ${kdo.nm}. Ťukni na ni.`, c: 'sunka' },
    { t: `Pošli ji. Ťukni na obličej, pod kterým je ${kdo.nm}.`, c: 'kdo', po: ['sunka', '+5 bodů a mince!', 'let'] },
    { t: 'Fuj, ponožka! Nikdo ji nechce. Ťukni na ni.', c: 'ponozka' },
    { t: `Podstrč ji. Ťukni zase na obličej, pod kterým je ${kdo.nm}.`, c: 'kdo', po: ['ponozka', 'Povedlo se! Stálo to 1 minci.', 'prd'] },
  ];
  let k = 0, ruka = ['testo', 'sunka', 'ponozka'], vyb = null; const box = el('section', { class: 'zk', style: barva });
  const klik = (co) => { const q = KROKY[k]; if (!q) return; if (co !== q.c) { sfx('ne'); const n = box.querySelector('.cil'); if (n) { n.classList.remove('tres'); void n.offsetWidth; n.classList.add('tres'); } return; } let zpr = ''; if (q.po) { ruka = ruka.filter((x) => x !== q.po[0]); vyb = null; zpr = q.po[1]; sfx(q.po[2]); } else { vyb = co; sfx('vyber'); } k++; kresli(zpr); if (!KROKY[k]) { sfx('hotovo'); hotovo(); } };
  function kresli(zpr) {
    const q = KROKY[k], cil = (c) => (q && q.c === c ? ' cil' : '');
    box.replaceChildren(el('div', { class: 'zkrok' }, el('p', {}, zpr ? el('b', {}, zpr + ' ') : '', q ? q.t : snadne ? 'Umíš to! Ťukej na suroviny, které pizza potřebuje.' : 'Umíš to! Svoje suroviny dáváš na pizzu a cizí posíláš dál.'), q ? el('button', { type: 'button', 'aria-label': 'Přečíst nahlas', onclick: () => rekni(q.t, true) }, ik(ICO.ucho)) : ik(ICO.fajfka, 'faj')),
      q ? el('div', { class: 'zruka' }, ruka.map((x) => el('button', { type: 'button', 'data-z': x, class: 'karta' + (x === 'testo' ? ' moje_' : '') + (ING[x].fuj ? ' fuj' : '') + (vyb === x ? ' vyb' : '') + cil(x), style: `--k:${ING[x].col}`, ...tuk(() => klik(x)) }, ik(FOOD[x]), el('b', {}, ING[x].n), x === 'sunka' && !snadne ? el('span', { class: 'pro' }, hlava(kdo, 90)) : ''))) : '',
      q ? el('div', { class: 'zlide' }, el('button', { type: 'button', 'data-z': 'kdo', class: cil('kdo'), ...tuk(() => klik('kdo')) }, hlava(kdo), el('b', {}, kdo.nm)), snadne ? '' : el('button', { type: 'button', 'data-z': 'pizza', class: cil('pizza'), ...tuk(() => klik('pizza')) }, ik(ICO.pizza), el('b', {}, 'Na pizzu'))) : el('button', { type: 'button', class: 'odkaz', onclick: () => { k = 0; ruka = ['testo', 'sunka', 'ponozka']; vyb = null; kresli(''); } }, 'Zkusit ještě jednou'));
  }
  kresli(''); return box;
}
