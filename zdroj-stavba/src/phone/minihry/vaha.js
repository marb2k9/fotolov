// Udrž rovnováhu: Mia chodí po prkně, hráč posouvá závaží na opačnou stranu. Bod za každou vteřinu rovně.
import { el } from '../../shared/dom.js';
import { canvas } from '../../shared/avatars.js';
import { kresliMiu } from '../../shared/mia.js';
const mia = (o) => { const c = canvas(300, 280), x = c.getContext('2d'); x.scale(2, 2); x.translate(68, 132); kresliMiu(x, o); return c.toDataURL(); };
export default ({ pole, lv, seed, sfx, bod }) => {
  const ZONA = [0.44, 0.34, 0.25][lv], RYCH = [0.55, 0.75, 1][lv], f1 = (seed % 97) / 15, f2 = (seed % 61) / 9, obr = [mia({ krok: -1, ocas: 1 }), mia({ krok: 1, ocas: -1 })];
  const im = el('img', { class: 'vmia', alt: '', src: obr[0] }), zav = el('div', { class: 'zavazi' }, el('b', {}, 'táhni')), pr = el('div', { class: 'prkno' }, im, zav), ruc = el('i'), bud = el('div', { class: 'vodovaha', style: `--z:${ZONA * 50}%` }, el('span'), ruc), txt = el('strong', { class: 'verdikt' }); pole.append(bud, el('div', { class: 'vsc' }, pr, el('div', { class: 'klin' })), txt);
  let t = 0, u = 0, chci = 0, naklon = 0, drzi = 0, raf = 0, posl = performance.now(), bylo = null, kr = 0;
  const pos = (e) => { e.preventDefault(); const b = pole.getBoundingClientRect(); chci = Math.max(-1, Math.min(1, (e.clientX - b.left - b.width / 2) / (b.width * 0.4))); };
  const snim = (q) => { raf = requestAnimationFrame(snim); const dt = Math.min(60, q - posl) / 1000; posl = q; t += dt * RYCH; u += (chci - u) * Math.min(1, dt * 14); const m = 0.86 * Math.sin(t * 0.9 + f1) * Math.cos(t * 0.37 + f2), x = m + u; naklon += (x - naklon) * Math.min(1, dt * 7); const ok = Math.abs(x) < ZONA;
    im.style.left = 50 + m * 40 + '%'; if ((kr += dt) > 0.16) { kr = 0; im.src = obr[im.src === obr[0] ? 1 : 0]; } im.style.transform = `translate(-45%,0) scaleX(${0.9 * Math.cos(t * 0.9 + f1) * Math.cos(t * 0.37 + f2) - 0.37 * Math.sin(t * 0.9 + f1) * Math.sin(t * 0.37 + f2) > 0 ? -1 : 1})`;
    zav.style.left = 50 + u * 40 + '%'; pr.style.transform = `rotate(${Math.max(-16, Math.min(16, naklon * 17))}deg)`; ruc.style.left = 50 + Math.max(-1, Math.min(1, x)) * 50 + '%'; if (ok !== bylo) { bylo = ok; bud.classList.toggle('ok', ok); }
    if (ok) { drzi += dt; if (drzi >= 1) { drzi -= 1; bod(1); sfx('trefa'); txt.textContent = 'Rovně! +1'; txt.className = 'verdikt'; void txt.offsetWidth; txt.className = 'verdikt on ano'; } } }; raf = requestAnimationFrame(snim);
  pole.addEventListener('pointerdown', pos); pole.addEventListener('pointermove', pos); return { stop() { cancelAnimationFrame(raf); pole.removeEventListener('pointerdown', pos); pole.removeEventListener('pointermove', pos); } };
};
