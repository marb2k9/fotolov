// Kresby jako obrázky pro stránku: krtek, předák, strašidlo a kanárek v různých náladách.
import { kresliKrtka, kresliPredaka, kresliStrasaka, kresliKanarka } from './kreslene.js';
const mem = {}, K = { krtek: [250, 200, 84, 190, (c) => kresliKrtka(c, { cedule: true })], krtekB: [110, 150, 55, 142, (c) => kresliKrtka(c, { f: 1, smich: true })], predak: [190, 150, 96, 142, (c) => kresliPredaka(c)], strasak: [140, 185, 70, 176, (c) => kresliStrasaka(c)] };
for (const n of ['klid', 'nervozni', 'vydesi', 'hlava', 'leti']) K['k_' + n] = [112, 100, 54, 93, (c) => kresliKanarka(c, n, n === 'leti' ? 1 : 0)];
export function kresba(k, px = 300) { const key = k + px; if (!mem[key]) { const [w, h, x, y, f] = K[k], n = document.createElement('canvas'), m = px / w; n.width = px; n.height = Math.round(h * m); const c = n.getContext('2d'); c.scale(m, m); c.translate(x, y); f(c); mem[key] = n.toDataURL(); } return mem[key]; }
