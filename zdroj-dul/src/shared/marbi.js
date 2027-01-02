// Marbí, počítačová kuchařka. Střed dole v (0,0).
const T2 = Math.PI * 2;
const ell = (c, x, y, a, b, f, rot = 0) => { c.beginPath(); c.ellipse(x, y, a, b, rot, 0, T2); if (f) { c.fillStyle = f; c.fill(); } };
const path = (c, d, f) => { const p = new Path2D(d); if (f) { c.fillStyle = f; c.fill(p); } return p; };
const line = (c, d, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(new Path2D(d)); };
const inside = (c, p, fn) => { c.save(); c.clip(p); fn(); c.restore(); };
const ring = (c, t, k = 1) => { ell(c, 0, 1, 40 * k, 9, 'rgba(0,0,0,.28)'); ell(c, 0, -1, 36 * k, 7.5, t.c); ell(c, 0, -2.5, 29 * k, 5, t.l); };
export function drawMarbi(c, team, scared, o = {}) { // holčička s modravou pletí androida
  if (o.bare) ell(c, 0, 1, 25, 6, 'rgba(0,0,0,.25)'); else ring(c, team, 0.92);
  const SK = '#c3dcf2', SD = '#93b6da', H = '#6b4bc4', HL = '#a98bf0', W = '#fbf7ff', Y = '#ffd25a', G = '#54e0d0', INK = '#2b2350';
  path(c, 'M-34-112 C-46-84-42-62-31-50 C-24-46-18-52-20-60 L20-60 C18-52 24-46 31-50 C42-62 46-84 34-112 Z', H);
  for (const s of [-1, 1]) { const up = s === o.gait ? 10 : 0; line(c, `M${s * 8}-26V${-9 - up}`, SK, 7.5); path(c, `M${s * 8 - 8.5} ${-2 - up} C${s * 8 - 9} ${-12 - up} ${s * 8 + 9} ${-12 - up} ${s * 8 + 9} ${-2 - up} Z`, H); }
  if (!scared && !o.radost && !o.bezRukou) for (const s of [-1, 1]) { line(c, `M${s * 15}-55 Q${s * 30}-47 ${s * 27}-32`, SK, 7); ell(c, s * 27, -30, 4.8, 5.2, SK); }
  const d = path(c, 'M-12-64 C-17-64-19-60-19-54 L-25-24 C-26-20-22-18-18-18 H18 C22-18 26-20 25-24 L19-54 C19-60 17-64 12-64 Z', W); inside(c, d, () => { path(c, 'M-30-27 H30 V-16 H-30 Z', HL); path(c, 'M12-66 C16-46 14-30 10-14 L32-14 V-66 Z', 'rgba(70,40,130,.13)'); });
  for (const s of [-1, 1]) ell(c, s * 17, -55, 6.5, 6, W);
  ell(c, 0, -44, 9, 8.5, 'rgba(84,224,208,.3)'); path(c, 'M0-37.500 C-7-42-6.500-49-3-49 C-1-49 0-47 0-45.500 C0-47 1-49 3-49 C6.500-49 7-42 0-37.500 Z', '#ff6f91');
  const h = path(c, 'M-34-104 C-35-130-20-142 0-142 C20-142 35-130 34-104 C34-86 29-74 20-66 C13-60 7-59 0-59 C-7-59-13-60-20-66 C-29-74-34-86-34-104 Z', SK);
  inside(c, h, () => { path(c, 'M16-146 C32-118 30-82 10-54 L50-54 L50-146 Z', 'rgba(60,70,150,.13)'); line(c, 'M26-92 L21-84 L23-74', SD, 1.7); ell(c, 26, -93, 1.9, 1.9, G); for (const s of [-1, 1]) ell(c, s * 20, -83, 7, 4.6, 'rgba(255,120,165,.42)'); });
  path(c, 'M-37-98 C-42-136-24-154 1-154 C27-154 42-135 37-98 C35-108 33-114 30-120 C16-117 6-122-2-131 C-8-121-20-116-30-118 C-34-112-36-106-37-98 Z', H); path(c, 'M-37-100 C-41-84-39-72-34-66 C-31-74-32-88-31-104 Z', H); path(c, 'M37-100 C41-84 39-72 34-66 C31-74 32-88 31-104 Z', H); line(c, 'M-22-141 C-8-149 9-149 22-140', HL, 3.4); line(c, 'M-31-122 C-28-131-24-137-18-141', HL, 2.4);
  line(c, scared ? 'M0-153 L-6-161 L5-165' : 'M1-153 C6-163 16-163 15-170', H, 4.5); ell(c, scared ? 5 : 15, scared ? -166 : -171, 7, 7, 'rgba(255,210,90,.4)'); ell(c, scared ? 5 : 15, scared ? -166 : -171, 4.2, 4.2, Y);
  for (const s of [-1, 1]) { ell(c, s * 36, -100, 6.5, 9, W); ell(c, s * 37, -100, 3.6, 5.4, G); }
  for (const s of [-1, 1]) { const x = s * 14, y = -98; if (scared) { ell(c, x, y, 9.5, 10.5, '#fff'); ell(c, x, y + 0.5, 3.4, 3.8, INK); } else { ell(c, x, y, 8, 9.2, '#fff'); ell(c, x, y + 0.8, 6.6, 7.8, '#3f7fd6'); ell(c, x, y + 2.6, 4.8, 4.8, G); ell(c, x, y + 0.6, 3.1, 3.8, INK); ell(c, x - 2.6, y - 3, 2.6, 2.9, '#fff'); ell(c, x + 2.6, y + 4, 1.3, 1.3, '#fff'); line(c, `M${x - s * 7.5} ${y - 4.5} Q${x} ${y - 13} ${x + s * 8.5} ${y - 4}`, INK, 2.6); line(c, `M${x + s * 8} ${y - 4.5} l${s * 4}-3.200`, INK, 2.2); } line(c, scared ? `M${x - s * 6} ${y - 18} L${x + s * 6} ${y - 14}` : `M${x - 6} ${y - 15.5} Q${x} ${y - 18.5} ${x + 6} ${y - 15.5}`, '#4b3592', 2.4); }
  line(c, 'M-2-84 Q0-82 2.500-84', SD, 2.2); if (scared) { ell(c, 0, -73, 5.5, 6.5, '#6b2a4c'); ell(c, 0, -70, 3.4, 2.6, '#ff8cae'); } else { path(c, 'M-9-77 Q0-74.500 9-77 Q6-68 0-68 Q-6-68-9-77 Z', '#8a2f57'); ell(c, 0, -70.6, 3.8, 2, '#ff9dbb'); }
  path(c, 'M-29-133 C-37-141-42-138-40-131 C-41-124-36-123-29-130 C-22-123-18-126-20-133 C-20-140-24-141-29-133 Z', '#ff7d9c'); ell(c, -29, -132, 3.3, 3.5, '#d9486c');
  if ((scared || o.radost) && !o.bezRukou) for (const s of [-1, 1]) { line(c, `M${s * 16}-55 Q${s * 38}-54 ${s * 42}-76`, SK, 7); ell(c, s * 42, -80, 5.6, 6, SK); }
}
