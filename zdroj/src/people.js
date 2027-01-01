// Kreslené postavičky s velkou hlavou. Střed dole v (0,0), výška do 156.
const T2 = Math.PI * 2;
const ell = (c, x, y, a, b, f, rot = 0) => { c.beginPath(); c.ellipse(x, y, a, b, rot, 0, T2); if (f) { c.fillStyle = f; c.fill(); } };
const path = (c, d, f) => { const p = new Path2D(d); if (f) { c.fillStyle = f; c.fill(p); } return p; };
const line = (c, d, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(new Path2D(d)); };
const inside = (c, p, fn) => { c.save(); c.clip(p); fn(); c.restore(); };
const INK = '#2a1c1a';
// lv, team = co se v telefonu samo předvolí
export const PEOPLE = {
  kostka: { n: 'Kostkovaná košile', lv: 2, team: 0, s: 1, skin: '#f2c6a2', dark: '#dda27d', hair: '#2c2220', eye: '#5f7f92', legs: '#47698f', feet: '#1c1d22' },
  flitry: { n: 'Černý top s flitry', lv: 2, team: 0, s: 0.96, skin: '#f6cdb0', dark: '#e2a98b', hair: '#4b352a', eye: '#5c4534', legs: '#1b1a20', feet: '#111015' },
  zelena: { n: 'Zelené tričko', lv: 1, team: 1, s: 0.87, skin: '#f8d3b6', dark: '#e6b08f', hair: '#3f2c23', eye: '#4d3524', legs: '#1e1d23', feet: '#111015' },
  modra: { n: 'Modré tričko', lv: 0, team: 1, s: 0.78, skin: '#f8d0b1', dark: '#e5ab88', hair: '#8d6c4a', eye: '#553820', legs: '#22222a', feet: '#3c5f8d' },
};
const TORSO = 'M-17-66 C-25-65-27-58-26-48 L-21-27 C-20-24-16-23-12-23 L12-23 C16-23 20-24 21-27 L26-48 C27-58 25-65 17-66 Z';
function shirt(c, k) {
  const t = path(c, TORSO, { kostka: '#f0b023', flitry: '#1a181f', zelena: '#74df9b', modra: '#9dbde6' }[k]);
  inside(c, t, () => {
    if (k === 'kostka') { c.fillStyle = 'rgba(24,31,62,.55)'; for (let x = -28; x < 30; x += 12) c.fillRect(x, -70, 6, 50); for (let y = -68; y < -20; y += 12) c.fillRect(-30, y, 60, 6); c.fillStyle = '#171e3d'; for (let x = -28; x < 30; x += 12) for (let y = -68; y < -20; y += 12) c.fillRect(x, y, 6, 6); line(c, 'M0-62V-22', '#8a5f0c', 1.6); for (const y of [-52, -41, -30]) ell(c, 0, y, 1.5, 1.5, '#fff8e6'); }
    if (k === 'flitry') { let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 90; i++) { const a = r(); ell(c, -27 + r() * 54, -66 + r() * 44, 0.5 + a * 0.6, 0.5 + a * 0.6, `rgba(214,222,240,${0.25 + a * 0.65})`); } }
    if (k === 'modra') { c.fillStyle = '#6d8fc4'; for (const [y, h] of [[-58, 2.4], [-51, 4], [-43, 2.4], [-36, 4], [-28, 2.4]]) c.fillRect(-30, y, 60, h); }
    path(c, 'M9-70 C15-52 12-34 7-20 L32-20 L32-70 Z', 'rgba(20,10,30,.14)');
  });
  const col = { kostka: '#f0b023', zelena: '#5dcb86', modra: '#27406f' }[k];
  if (k === 'flitry') path(c, 'M-13-67 C-8-52 8-52 13-67 Z', PEOPLE.flitry.skin);
  else { path(c, 'M-9-67 L0-56 L9-67 Z', k === 'kostka' ? '#15151a' : PEOPLE[k].skin); path(c, 'M-15-68 L-3-55 L-10-51 L-19-62 Z', col); path(c, 'M15-68 L3-55 L10-51 L19-62 Z', col); if (k === 'kostka') { path(c, 'M-15-68 L-9-61.500 L-15-57 L-19-62 Z', '#171e3d'); path(c, 'M9-61.500 L15-68 L19-62 L15-57 Z', '#171e3d'); } if (k !== 'kostka') { line(c, 'M0-56V-44', k === 'zelena' ? '#3fa566' : '#27406f', 2); ell(c, 0, -49, 1.2, 1.2, '#fff'); } }
}
function arms(c, k, p, scared) {
  for (const s of [-1, 1]) {
    const up = scared ? `M${s * 22}-58 Q${s * 38}-62 ${s * 40}-82` : `M${s * 22}-58 Q${s * 33}-46 ${s * 29}-29`;
    line(c, up, p.skin, 8.5); const hx = s * (scared ? 40 : 29), hy = scared ? -85 : -27; ell(c, hx, hy, 5.6, 6, p.skin);
    const cut = scared ? `M${s * 22}-58 Q${s * 31}-60 ${s * 36}-66` : `M${s * 22}-58 Q${s * 28}-52 ${s * 30.5}-${k === 'kostka' ? 42 : 48}`;
    if (k === 'kostka') { line(c, cut, '#f0b023', 12); c.save(); c.setLineDash([4, 5]); c.lineCap = 'butt'; c.strokeStyle = '#171e3d'; c.lineWidth = 12; c.stroke(new Path2D(cut)); c.restore(); if (s === 1) line(c, scared ? 'M35.500-77H44.500' : 'M25.500-34H34.500', '#15151a', 4.5); }
    if (k === 'zelena') line(c, cut, '#74df9b', 12); if (k === 'modra') { line(c, cut, '#9dbde6', 12); line(c, scared ? `M${s * 33}-58 L${s * 30}-65` : `M${s * 25}-52 L${s * 34}-55`, '#6d8fc4', 2.4); }
  }
}
const HEAD = { kostka: 'M-33-108 C-34-134-20-146 0-146 C20-146 34-134 33-108 C33-92 31-80 25-72 C18-63 9-60 0-60 C-9-60-18-63-25-72 C-31-80-33-92-33-108 Z', flitry: 'M-31-110 C-32-134-19-146 0-146 C19-146 32-134 31-110 C31-94 27-80 19-70 C12-61 6-59 0-59 C-6-59-12-61-19-70 C-27-80-31-94-31-110 Z', zelena: 'M-34-106 C-35-134-20-146 0-146 C20-146 35-134 34-106 C34-90 29-78 21-69 C13-61 7-60 0-60 C-7-60-13-61-21-69 C-29-78-34-90-34-106 Z', modra: 'M-36-104 C-37-134-21-146 0-146 C21-146 37-134 36-104 C36-88 31-76 22-68 C14-61 7-60 0-60 C-7-60-14-61-22-68 C-31-76-36-88-36-104 Z' };
function head(c, k, p, scared) {
  if (k === 'flitry') { path(c, 'M18-128 C48-130 50-100 41-78 C39-72 33-72 33-78 C37-96 34-108 20-114 Z', p.hair); path(c, 'M26-121 C42-118 43-100 38-84', null); line(c, 'M30-119 C41-112 42-98 38-84', '#6a4c3b', 2); }
  const ex = k === 'flitry' ? 31 : 34; for (const s of [-1, 1]) { ell(c, s * ex, -100, 7, 9.5, p.skin); ell(c, s * ex, -99, 3.6, 5.6, p.dark); }
  const h = path(c, HEAD[k], p.skin);
  inside(c, h, () => {
    path(c, 'M16-150 C32-120 30-84 10-56 L50-56 L50-150 Z', 'rgba(150,70,50,.12)');
    if (k === 'kostka') { path(c, 'M-36-96 C-30-84-22-86-15-88 C-8-92 8-92 15-88 C22-86 30-84 36-96 L36-50 L-36-50 Z', 'rgba(70,52,48,.34)'); ell(c, 0, -78, 11, 5.2, p.skin); }
    else for (const s of [-1, 1]) ell(c, s * 20, -84, 7, 4.5, 'rgba(240,120,110,.28)');
  });
  // vlasy
  if (k === 'kostka') { path(c, 'M-35-104 C-40-138-24-157 3-156 C30-156 40-136 35-104 C33-106 32-112 31-120 C29-127 26-130 21-131 C8-134-10-134-22-130 C-28-127-30-121-31-116 C-32-110-33-106-35-104 Z', p.hair); line(c, 'M-18-143 C-6-150 12-149 22-142', '#4a3c38', 2.5); }
  if (k === 'flitry') { path(c, 'M-33-102 C-38-136-22-154 0-154 C22-154 38-136 33-102 C31-116 26-126 12-133 C4-131-14-128-24-118 C-29-113-31-108-33-102 Z', p.hair); c.save(); c.clip(new Path2D('M-36-117H36V-160H-36Z')); line(c, 'M-32.500-112 C-28-139-13-145.500 2-145.500 C17-145.500 28-138 32.500-112', '#141217', 4.5); c.restore(); line(c, 'M-14-134 C-8-138-1-139 4-138', '#6a4c3b', 2); }
  if (k === 'zelena') { path(c, 'M-36-104 C-41-136-27-150-20-151 L-17-157 L-11-153 L-5-159 L1-154 L8-159 L12-153 L20-155 L22-149 C35-142 40-126 36-104 C34-107 33-114 31-121 L24-129 L17-125 L9-131 L1-126 L-7-131 L-15-125 L-22-129 L-30-121 C-32-114-34-107-36-104 Z', p.hair); line(c, 'M-12-146L-9-151M2-147L5-153M15-145L18-150', '#5e4435', 2); }
  if (k === 'modra') { path(c, 'M-38-102 C-43-136-25-155 1-155 C29-155 43-134 38-102 C36-106 35-112 33-119 C30-126 27-128 24-128 L19-122 L13-128 L7-121 L1-128 L-6-121 L-12-127 L-18-121 L-25-126 C-30-123-33-118-34-113 C-35-108-36-105-38-102 Z', p.hair); line(c, 'M-20-142 C-8-149 10-149 22-141M-12-135C-4-139 6-139 13-135', '#ab8961', 2.5); }
  // obličej
  const g = k === 'flitry' || k === 'zelena', ey = -101, dx = 14.5;
  for (const s of [-1, 1]) {
    ell(c, s * dx, ey, scared ? 9 : 7.4, scared ? 9.6 : 6.8, '#fff'); ell(c, s * dx + (scared ? 0 : 0.5), ey + 0.4, scared ? 3.2 : 4.6, scared ? 3.2 : 5, p.eye); ell(c, s * dx + 0.5, ey + 0.4, scared ? 1.7 : 2.5, scared ? 1.7 : 2.8, INK); ell(c, s * dx - 1, ey - 1.6, 1.3, 1.4, '#fff');
    if (!scared) line(c, `M${s * dx - 8} ${ey - 3.500} Q${s * dx} ${ey - 10} ${s * dx + 8} ${ey - 3.500}`, INK, k === 'flitry' ? 2.6 : 1.7); if (k === 'flitry') line(c, `M${s * (dx + 7.500)} ${ey - 4}l${s * 3.500}-2.800`, INK, 2);
    const by = ey - (scared ? 18 : g ? 15.5 : 14); line(c, scared ? `M${s * (dx - 6)} ${by - 3}Q${s * dx} ${by - 4} ${s * (dx + 7)} ${by + 2}` : `M${s * (dx - 7)} ${by}Q${s * dx} ${by - 4} ${s * (dx + 8)} ${by + 1}`, p.hair, k === 'kostka' ? 4.2 : 2.6);
    if (g) { if (k === 'flitry') { const x = s * dx; line(c, `M${x - 11} ${ey - 9}H${x + 11}Q${x + 13} ${ey - 9} ${x + 12.500} ${ey - 5}L${x + 10} ${ey + 7}Q${x + 9} ${ey + 10} ${x + 5} ${ey + 10}H${x - 5}Q${x - 9} ${ey + 10} ${x - 10} ${ey + 7}L${x - 12.500} ${ey - 5}Q${x - 13} ${ey - 9} ${x - 11} ${ey - 9}Z`, '#17151b', 2.8); } else { c.beginPath(); c.ellipse(s * dx, ey, 12, 11, 0, 0, T2); c.strokeStyle = '#17151b'; c.lineWidth = 3; c.stroke(); } line(c, `M${s * (dx + 12)} ${ey - 3}L${s * 32} ${ey - 4}`, '#17151b', 2.4); }
  }
  if (g) line(c, `M-2.500 ${ey - 2}Q0 ${ey - 4} 2.500 ${ey - 2}`, '#17151b', 2.6);
  line(c, k === 'kostka' ? 'M-1-96Q5-88 3-86.500Q0-85-4-86.500' : 'M-3-88Q0-85.500 3.500-88', p.dark, 2.4);
  if (scared) { ell(c, 0, -74, 6.5, 7.5, '#6b2229'); ell(c, 0, -70.5, 4, 3, '#e5767a'); }
  else if (k === 'modra') { line(c, 'M-12-78Q2-67 14-80', INK, 2.6); line(c, 'M14-80l2.500-2', INK, 2.2); }
  else if (k === 'zelena') line(c, 'M-10-77.500Q0-70 10-77.500', '#8b3a3a', 2.6);
  else if (k === 'flitry') { path(c, 'M-11-77 Q-4-79.500 0-77.500 Q4-79.500 11-77 Q0-67 -11-77 Z', '#cf6a72'); line(c, 'M-12-77.500Q0-73 12-77.500', '#8b3a44', 1.8); }
  else line(c, 'M-11-79Q1-71 12-80', '#7d3a38', 2.8);
}
export function drawPerson(c, k, team, scared) {
  const p = PEOPLE[k]; ell(c, 0, 1, 37 * p.s + 3, 9, 'rgba(0,0,0,.28)'); ell(c, 0, -1, 36 * p.s, 7.5, team.c); ell(c, 0, -2.5, 29 * p.s, 5, team.l);
  c.save(); c.scale(p.s, p.s);
  for (const s of [-1, 1]) { ell(c, s * 11, -5, 10, 5.6, p.feet); if (k === 'modra') line(c, `M${s * 11 - 4}-9L${s * 11 - 3}-1M${s * 11 + 2}-10L${s * 11 + 3}-1`, '#8fb7e6', 1.8); path(c, `M${s * 1}-28 L${s * 20}-28 L${s * 16.500}-7 L${s * 5}-7 Z`, p.legs); }
  path(c, 'M3-28 L20-28 L16.500-7 L11-7 Z', 'rgba(0,0,0,.16)');
  if (!scared) arms(c, k, p, false);
  path(c, 'M-8-74H8V-58H-8Z', p.dark); shirt(c, k); head(c, k, p, scared); if (scared) arms(c, k, p, true); c.restore();
}
