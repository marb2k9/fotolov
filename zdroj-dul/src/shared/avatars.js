// Postavičky v dole: přilba s lampou v barvě hráče a reflexní vesta.
import { PEOPLE, drawPerson } from './people.js';
import { drawMarbi } from './marbi.js';
import { KINDS, drawAnimal } from './animals.js';
import { BARVY } from '../rules/index.js';
export { PEOPLE, KINDS };
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
export const jePostava = (k) => has(PEOPLE, k) || has(KINDS, k) || k === 'marbi';
// přilba: posun nahoru, měřítko
const PRILBA = { kostka: [-136, 1.16], flitry: [-136 * 0.96, 1.08], zelena: [-136 * 0.87, 1.04], modra: [-136 * 0.78, 0.98], kluk: [-136 * 0.86, 1.02], holka: [-137 * 0.86, 1.02], marbi: [-136, 1.08], liska: [-85, 0.86], medved: [-87, 0.9], sova: [-85, 0.92], zajic: [-78, 0.74], jezek: [-82, 0.86], jezevec: [-84, 0.88] };
export function prilba(c, kind, b, zady) {
  const [y, s] = PRILBA[kind] || [-136, 1]; c.save(); c.translate(0, y); c.rotate(0.05); c.scale(s, s);
  const kop = new Path2D('M-31 0 C-32-24-17-36 0-36 C17-36 32-24 31 0 Z'); c.fillStyle = b.c; c.fill(kop); c.save(); c.clip(kop); c.fillStyle = 'rgba(20,10,40,.17)'; c.fillRect(13, -40, 30, 44); c.fillStyle = b.l; c.beginPath(); c.ellipse(-17, -20, 5, 11, 0.5, 0, 7); c.fill(); c.restore();
  c.fillStyle = b.l; c.fill(new Path2D('M-7-37 H7 L9 0 H-9 Z')); c.fillStyle = b.d; c.fill(new Path2D('M4-37 H7 L9 0 H5 Z')); c.fillStyle = b.d; c.fill(new Path2D('M-39 0 C-39-6-34-6-30-6 H30 C34-6 41-5 41 1 C41 5 36 5 32 5 H-32 C-37 5-39 4-39 0 Z')); c.fillStyle = b.c; c.fill(new Path2D('M-38-1 C-38-6-34-6-30-6 H30 C34-6 39-5 40-1 C26-4-26-4-38-1 Z')); if (!zady) { const e = (x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }; e(0, -15, 13, 'rgba(255,240,150,.35)'); e(0, -15, 9, '#4a4453'); e(0, -15, 6.6, '#fff6b8'); e(-1.5, -17, 2.6, '#fff'); } c.restore();
}
export function vesta(c, kind) { if (!PEOPLE[kind] && kind !== 'marbi') return; const s = PEOPLE[kind] ? PEOPLE[kind].s : 0.9; c.save(); c.scale(s, s); for (const k of [-1, 1]) { c.save(); c.scale(k, 1); const t = new Path2D('M10-66 H17 C25-65 27-58 26-48 L21-25 H10 C8-38 8-54 10-66 Z'); c.fillStyle = k > 0 ? '#e8801f' : '#ff9a2e'; c.fill(t); c.save(); c.clip(t); c.fillStyle = '#f6f4c8'; c.fillRect(6, -43, 24, 5.500); c.fillRect(14.500, -68, 5, 46); c.restore(); c.restore(); } c.restore(); }
// o: smutny, radost, gait (-1, 1), kruh (barevný podstavec)
export function kresli(c, kind, seat, o = {}) {
  const b = BARVY[seat] || BARVY[0], t = { c: b.c, l: b.l }, x = { bare: !o.kruh, gait: o.gait, radost: o.radost, bezRukou: o.bezRukou };
  if (kind === 'marbi') drawMarbi(c, t, o.smutny, x); else if (PEOPLE[kind]) drawPerson(c, kind, t, o.smutny, x); else drawAnimal(c, has(KINDS, kind) ? kind : 'liska', t, o.smutny, x);
  if (o.prilba !== false) { vesta(c, kind); prilba(c, kind, b); }
}
const VYSKA = (k) => (PEOPLE[k] || k === 'marbi' ? 196 : 146);
// hlava do čtverce px × px
export function hlavaNa(c, kind, seat, px, o = {}) { const m = VYSKA(kind) * 0.66; c.scale(px / m, px / m); c.translate(m / 2, VYSKA(kind) - 4 - (PEOPLE[kind] ? (1 - PEOPLE[kind].s) * 150 : 0)); kresli(c, kind, seat, o); }
const mem = {};
export function obrazek(kind, seat, px = 220, o = {}) { const key = [kind, seat, px, JSON.stringify(o)].join(); if (mem[key]) return mem[key]; const k = canvas(px, px), c = k.getContext('2d'), m = VYSKA(kind) * (o.hlava ? 0.66 : 1); c.scale(px / m, px / m); c.translate(m / 2, o.hlava ? VYSKA(kind) - 4 - (PEOPLE[kind] ? (1 - PEOPLE[kind].s) * 150 : 0) : m - 8); kresli(c, kind, seat, o); return (mem[key] = k.toDataURL()); }
