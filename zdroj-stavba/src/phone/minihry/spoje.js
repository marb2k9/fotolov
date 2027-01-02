// Najdi chybu: v mřížce nosníků chybí jeden šroub. Kdo ho najde, dostane novou mřížku.
import { el, tuk } from '../../shared/dom.js';
export default ({ pole, lv, seed, sfx, buzz, bod }) => {
  let r = seed % 2147483647 || 1, stop = false; const rnd = () => ((r = (r * 48271) % 2147483647) / 2147483647), [C, Rr] = [[3, 3], [4, 4], [5, 6]][lv], box = el('div', { class: 'spojbox' }), txt = el('strong', { class: 'verdikt' }); pole.append(box, txt); let minule = -1;
  const sroub = (x, y, a, v) => `<g transform="translate(${x} ${y}) rotate(${a})"><circle r="19" fill="#2b211d"/><circle r="16" fill="#c9d6e1"/><path d="M0-11 9.500-5.500V5.500L0 11-9.500 5.500V-5.500Z" fill="${v ? '#ffc93c' : '#8c98a5'}"/><circle r="4" fill="#4a5560"/></g>`;
  function nova() {
    let d; do { d = Math.floor(rnd() * C * Rr); } while (d === minule); minule = d; const K = 88, W = C * K, H = Rr * K; let s = ''; for (let y = 0; y < Rr; y++) s += `<rect x="18" y="${y * K + 30}" width="${W - 36}" height="28" rx="5" fill="#d79a55" stroke="#2b211d" stroke-width="4"/>`; for (let x = 0; x < C; x++) s += `<rect x="${x * K + 30}" y="18" width="28" height="${H - 36}" rx="5" fill="#7f93a8" stroke="#2b211d" stroke-width="4"/>`;
    for (let i = 0; i < C * Rr; i++) { const x = (i % C) * K + 44, y = Math.floor(i / C) * K + 44; s += i === d ? `<circle cx="${x}" cy="${y}" r="15" fill="#1c1512"/><path d="M${x - 9} ${y + 5}a11 11 0 0 0 18 0" stroke="#5f7287" stroke-width="4" fill="none"/>` : sroub(x, y, rnd() * 60, rnd() < 0.5); }
    box.replaceChildren(el('div', { class: 'mriz', html: `<svg viewBox="0 0 ${W} ${H}">${s}</svg>` }, Array.from({ length: C * Rr }, (_, i) => el('button', { type: 'button', 'aria-label': 'šroub', 'data-d': i === d ? 1 : 0, style: `left:${((i % C) * 100) / C}%;top:${(Math.floor(i / C) * 100) / Rr}%;width:${100 / C}%;height:${100 / Rr}%`, ...tuk(() => klik(i === d)) }))));
  }
  const ver = (t, c) => { txt.textContent = t; txt.className = 'verdikt'; void txt.offsetWidth; txt.className = 'verdikt on ' + c; };
  function klik(dobre) { if (stop) return; if (dobre) { bod(1); sfx('srouby'); buzz(25); ver('Našroubováno! +1', 'ano'); nova(); } else { bod(-1); sfx('mimo'); buzz([50, 30, 50]); ver('Tady šroub je. −1', 'ne'); box.classList.remove('au'); void box.offsetWidth; box.classList.add('au'); } }
  nova(); return { stop() { stop = true; } };
};
