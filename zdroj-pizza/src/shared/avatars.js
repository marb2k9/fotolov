// Postavičky v kuchařském: čepice a zástěra v barvě hráče.
import { PEOPLE, drawPerson } from './people.js';
import { drawMarbi } from './marbi.js';
import { KINDS, drawAnimal } from './animals.js';
import { kresliZakaznika } from './customers.js';
import { BARVY } from '../rules/index.js';
export { PEOPLE, KINDS };
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
export const jePostava = (k) => has(PEOPLE, k) || has(KINDS, k) || k === 'marbi';
// čepice: posun nahoru, měřítko, náklon
const CEPICE = { kostka: [-143, 1], flitry: [-142 * 0.96, 0.95], zelena: [-143 * 0.87, 0.9], modra: [-143 * 0.78, 0.84], kluk: [-142 * 0.86, 0.88], holka: [-143 * 0.86, 0.9], marbi: [-142, 0.94], liska: [-91, 0.66], medved: [-93, 0.7], sova: [-89, 0.72], zajic: [-82, 0.5], jezek: [-88, 0.66], jezevec: [-89, 0.68] };
function cepice(c, kind, b) {
  const [y, s] = CEPICE[kind] || [-140, 1]; c.save(); c.translate(0, y); c.rotate(0.07); c.scale(s, s);
  const kruh = (x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); };
  c.fillStyle = '#e7ddd2'; kruh(-21, -28, 16); kruh(21, -28, 16); kruh(0, -37, 20); c.fillRect(-25, -30, 50, 28);
  c.fillStyle = '#fffdf8'; kruh(-22, -31, 14.5); kruh(18, -32, 15); kruh(-2, -40, 19); c.fillRect(-22, -36, 40, 14); c.beginPath(); c.moveTo(-26, -28); c.lineTo(20, -28); c.lineTo(19, -4); c.lineTo(-25, -4); c.fill();
  c.strokeStyle = '#d8cbbc'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-11, -24); c.lineTo(-10, -14); c.moveTo(1, -26); c.lineTo(1, -14); c.moveTo(13, -24); c.lineTo(12, -14); c.stroke();
  c.fillStyle = b.c; c.beginPath(); c.moveTo(-27, -12); c.quadraticCurveTo(0, -6, 27, -12); c.lineTo(27, 0); c.quadraticCurveTo(0, 6, -27, 0); c.closePath(); c.fill(); c.fillStyle = b.l; c.beginPath(); c.moveTo(-27, -12); c.quadraticCurveTo(0, -6, 27, -12); c.lineTo(27, -9); c.quadraticCurveTo(0, -3, -27, -9); c.closePath(); c.fill(); c.restore();
}
function zastera(c, kind, b) { if (!PEOPLE[kind] && kind !== 'marbi') return; const s = PEOPLE[kind] ? PEOPLE[kind].s : 0.94; c.save(); c.scale(s, s); c.fillStyle = '#fffaf0'; c.beginPath(); c.moveTo(-17, -37); c.lineTo(17, -37); c.lineTo(23, -11); c.quadraticCurveTo(0, -5, -23, -11); c.closePath(); c.fill(); c.fillStyle = b.c; c.fillRect(-22, -40, 44, 5); c.fillStyle = 'rgba(60,30,40,.1)'; c.beginPath(); c.moveTo(6, -35); c.lineTo(17, -35); c.lineTo(23, -11); c.quadraticCurveTo(16, -8, 10, -7.5); c.closePath(); c.fill(); c.strokeStyle = b.c; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-8, -28); c.lineTo(8, -28); c.lineTo(6, -18); c.lineTo(-6, -18); c.closePath(); c.stroke(); c.restore(); }
// o: smutny, radost, gait (-1, 1), kruh (barevný podstavec)
export function kresli(c, kind, seat, o = {}) {
  const b = BARVY[seat] || BARVY[0], t = { c: b.c, l: b.l }, x = { bare: !o.kruh, gait: o.gait, radost: o.radost };
  if (kind === 'marbi') drawMarbi(c, t, o.smutny, x); else if (PEOPLE[kind]) drawPerson(c, kind, t, o.smutny, x); else drawAnimal(c, has(KINDS, kind) ? kind : 'liska', t, o.smutny, x);
  if (o.cepice !== false) { zastera(c, kind, b); cepice(c, kind, b); }
}
const VYSKA = (k) => (PEOPLE[k] || k === 'marbi' ? 216 : 158);
const mem = {};
export function obrazek(kind, seat, px = 220, o = {}) { const key = [kind, seat, px, JSON.stringify(o)].join(); if (mem[key]) return mem[key]; const k = canvas(px, px), c = k.getContext('2d'), m = VYSKA(kind) * (o.hlava ? 0.72 : 1); c.scale(px / m, px / m); c.translate(m / 2, o.hlava ? VYSKA(kind) - 4 - (PEOPLE[kind] ? (1 - PEOPLE[kind].s) * 150 : 0) : m - 8); kresli(c, kind, seat, o); return (mem[key] = k.toDataURL()); }
export function zakaznik(kind, nal, px = 300) { const key = 'z' + [kind, nal, px].join(); if (mem[key]) return mem[key]; const k = canvas(px, px), c = k.getContext('2d'); c.scale(px / 200, px / 200); c.translate(100, 200); kresliZakaznika(c, kind, nal); return (mem[key] = k.toDataURL()); }
export { kresliZakaznika };
