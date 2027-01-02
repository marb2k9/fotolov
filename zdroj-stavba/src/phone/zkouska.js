// Zkouška nanečisto: pár ťuknutí, po kterých je jasné, co se ve hře dělá.
import { el, ik, tuk } from '../shared/dom.js';
import { ICO } from '../shared/ikony.js';
import { obrDilu, obrTvar } from '../shared/dily.js';
const dil = (m) => el('img', { src: obrDilu(m, 160), alt: '' });
// karta, která ukáže tajemství, jen když na ní někdo drží prst
export function drzKartu(rub, lic, cls = '', pri) {
  const n = el('div', { class: 'tajna ' + cls, role: 'button', 'aria-label': 'Podrž prst' }, el('div', { class: 'rub' }, rub), el('div', { class: 'lic' }, lic)), zap = (e) => { e.preventDefault(); n.classList.add('odkryto'); if (pri) pri(); try { n.setPointerCapture(e.pointerId); } catch (x) { /* nevadí */ } }, vyp = () => n.classList.remove('odkryto');
  n.addEventListener('pointerdown', zap); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) n.addEventListener(t, vyp); n.addEventListener('contextmenu', (e) => e.preventDefault()); return n;
}
export function zkouska({ snadna, kdo, hlava, barva, sfx, rekni, hotovo }) { // kdo = spoluhráč z ukázky
  const KROKY = snadna ? [
    { t: 'Jsi na řadě! Ťukni na díl, který chceš postavit.', c: 'drevo' }, { t: 'Teď ťukni na číslo. Tam díl poletí.', c: 'misto', po: ['Stojí! +10 bodů.', 'drevo'] },
    { t: `Na řadě je ${kdo.nm} a dává těžký beton nahoru. To věž převrátí! Ťukni na VETO.`, c: 'veto', po: ['Zakázáno! Díl se vrátil.', 'pistalka'] },
  ] : [
    { t: 'Tohle je tvoje dřevo. Ťukni na něj.', c: 'drevo' }, { t: 'Místo, které svítí, je volné. Ťukni na něj a díl postavíš.', c: 'misto', po: ['Stojí! +10 bodů.', 'drevo'] },
    { t: `${kdo.nm} staví těžký beton nahoru. To věž převrátí! Ťukni na VETO.`, c: 'veto', po: ['Zakázáno! Díl se vrátil.', 'pistalka'] },
    { t: 'A tady je tajná role. Polož na kartu prst a drž.', c: 'karta', po: ['Přesně tak.', 'obalka'] },
  ];
  let k = 0, vyb = false; const box = el('section', { class: 'zk', style: barva });
  const klik = (co) => { const q = KROKY[k]; if (!q) return; if (co !== q.c) { sfx('ne'); const n = box.querySelector('.cil'); if (n) { n.classList.remove('tres'); void n.offsetWidth; n.classList.add('tres'); } return; } if (co === 'drevo') { vyb = true; sfx('vyber'); } else sfx(q.po[1]); const zpr = q.po ? q.po[0] : ''; k++; setTimeout(() => { kresli(zpr); if (!KROKY[k]) { sfx('hotovo'); hotovo(); } }, co === 'karta' ? 900 : 0); };
  const P = (m, c = '') => el('span', { class: 'zp ' + c }, m ? el('img', { src: obrTvar(m, 'P'), alt: '' }) : '');
  function kresli(zpr) {
    const q = KROKY[k], c = (x) => (q && q.c === x ? ' cil' : '');
    const obr = !q ? '' : k < 2 ? el('div', { class: 'zstavba' }, el('div', { class: 'zvez' }, P('ocel'), P('drevo'), el('button', { type: 'button', 'data-z': 'misto', class: 'zvol' + c('misto'), ...tuk(() => klik('misto')) }, snadna ? '1' : '+')), el('button', { type: 'button', 'data-z': 'drevo', class: 'zdil' + (vyb ? ' vyb' : '') + c('drevo'), ...tuk(() => klik('drevo')) }, dil('drevo'), el('b', {}, 'Dřevo')))
      : k === 2 ? el('div', { class: 'zstavba' }, el('div', { class: 'zvez zv2' }, P('beton', 'blika'), P('sklo'), P('drevo')), el('button', { type: 'button', 'data-z': 'veto', class: 'zveto' + c('veto'), ...tuk(() => klik('veto')) }, ik(ICO.pistalka), el('b', {}, 'VETO!')))
        : drzKartu([ik(ICO.tajne), el('b', {}, 'Podrž prst')], [ik(ICO.architekt), el('b', {}, 'Architekt'), el('span', {}, 'Tohle je jen ukázka')], 'mala' + c('karta'), () => klik('karta'));
    box.replaceChildren(el('div', { class: 'zkrok' }, el('p', {}, zpr ? el('b', {}, zpr + ' ') : '', q ? q.t : snadna ? 'Umíš to! Když staví někdo jiný, koukej na televizi a raď mu.' : 'Umíš to! Díly se ještě dají vyměnit, darovat nebo hodit do společné bedny.'), q ? el('button', { type: 'button', 'aria-label': 'Přečíst nahlas', onclick: () => rekni(q.t, true) }, ik(ICO.ucho)) : ik(ICO.fajfka, 'faj')), obr, q ? '' : el('button', { type: 'button', class: 'odkaz', onclick: () => { k = 0; vyb = false; kresli(''); } }, 'Zkusit ještě jednou'));
  }
  kresli(''); return box;
}
