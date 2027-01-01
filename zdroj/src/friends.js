// Marbí (pomocná hráčka) a kočka Mia. Střed dole v (0,0).
const T2 = Math.PI * 2;
const ell = (c, x, y, a, b, f, rot = 0) => { c.beginPath(); c.ellipse(x, y, a, b, rot, 0, T2); if (f) { c.fillStyle = f; c.fill(); } };
const path = (c, d, f) => { const p = new Path2D(d); if (f) { c.fillStyle = f; c.fill(p); } return p; };
const line = (c, d, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(new Path2D(d)); };
const inside = (c, p, fn) => { c.save(); c.clip(p); fn(); c.restore(); };
const ring = (c, t, k = 1) => { ell(c, 0, 1, 40 * k, 9, 'rgba(0,0,0,.28)'); ell(c, 0, -1, 36 * k, 7.5, t.c); ell(c, 0, -2.5, 29 * k, 5, t.l); };
export function drawMarbi(c, team, scared, o = {}) {
  if (o.bare) ell(c, 0, 1, 25, 6, 'rgba(0,0,0,.25)'); else ring(c, team, 0.92); const A = '#9a7ddd', C = '#fff4de', Y = '#ffc63a', M = '#8d99a3';
  for (const s of [-1, 1]) { const up = s === o.gait ? 10 : 0; line(c, `M${s * 9}-26V${-10 - up}`, M, 7); path(c, `M${s * 9 - 9} ${-3 - up} C${s * 9 - 9} ${-13 - up} ${s * 9 + 9} ${-13 - up} ${s * 9 + 9} ${-3 - up} Z`, '#ff7d54'); }
  if (!scared) for (const s of [-1, 1]) { line(c, `M${s * 20}-50 Q${s * 35}-44 ${s * 30}-29`, M, 6); ell(c, s * 30, -26, 6.5, 6.5, '#ff7d54'); }
  const b = path(c, 'M-20-60 C-27-52-26-28-18-23 C-8-18 8-18 18-23 C26-28 27-52 20-60 Z', A); inside(c, b, () => { ell(c, 0, -34, 15, 17, C); path(c, 'M12-64 C16-46 14-30 8-16 L32-16 V-64 Z', 'rgba(40,10,70,.2)'); });
  path(c, 'M0-27 C-10-34-9-43-4-43 C-1-43 0-40 0-38 C0-40 1-43 4-43 C9-43 10-34 0-27 Z', '#ff5d6c');
  for (const s of [-1, 1]) { line(c, `M${s * 34}-112 C${s * 52}-118 ${s * 56}-104 ${s * 47}-99 C${s * 40}-95 ${s * 42}-86 ${s * 51}-87 C${s * 58}-88 ${s * 57}-76 ${s * 50}-75`, '#2c4a59', 5); line(c, `M${s * 50}-75V-66`, Y, 9); line(c, `M${s * 50 - 2.5}-62v3M${s * 50 + 2.5}-62v3`, '#dfe6ea', 2); }
  line(c, scared ? 'M0-136 L-6-145 L6-149 L-2-157' : 'M0-136 Q5-146 0-152', '#2c4a59', 3.4); ell(c, scared ? -2 : 0, scared ? -159 : -154, 6, 6, Y); ell(c, scared ? -4 : -2, scared ? -161 : -156, 2, 2, '#fff6cf');
  const h = path(c, 'M-26-138 C-37-137-40-126-40-102 C-40-76-34-64-20-62 C-7-60 7-60 20-62 C34-64 40-76 40-102 C40-126 37-137 26-138 C10-141-10-141-26-138 Z', A); inside(c, h, () => path(c, 'M18-145 C34-120 32-82 12-56 H60 V-145 Z', 'rgba(40,10,70,.18)')); line(c, 'M-28-131 Q-10-135 6-134', '#cdbcf5', 3);
  path(c, 'M-22-127 C-31-126-33-118-33-100 C-33-80-29-71-18-70 C-6-68 6-68 18-70 C29-71 33-80 33-100 C33-118 31-126 22-127 C8-129-8-129-22-127 Z', C);
  for (const s of [-1, 1]) { ell(c, s * 21, -84, 6.5, 4.5, '#ffab95'); const x = s * 13.5; if (scared) { ell(c, x, -103, 9.5, 10.5, '#fff'); c.strokeStyle = '#173f4b'; c.lineWidth = 2.4; c.stroke(); ell(c, x, -102, 3.2, 3.6, '#173f4b'); } else { ell(c, x, -102, 7, 9, '#173f4b'); ell(c, x + 1, -99, 4.6, 5, '#1f8f86'); ell(c, x - 2, -106, 2.6, 3, '#fff'); line(c, `M${x + s * 5}-109 l${s * 5}-3.500 M${x + s * 6.5}-105 l${s * 5}-1.500`, '#173f4b', 2.2); } line(c, scared ? `M${x - 5} ${-119 + (s < 0 ? 1 : -2)} L${x + 5} ${-119 + (s < 0 ? -2 : 1)}` : `M${x - 5}-117 Q${x}-120 ${x + 5}-117`, '#2c4a59', 2.6); }
  if (scared) { ell(c, 0, -80, 7, 6.5, '#6b2229'); line(c, 'M-4-77.500h8', '#ff8c86', 2.5); } else { path(c, 'M-10-84 Q0-82 10-84 Q7-73 0-73 Q-7-73-10-84 Z', '#7d2530'); path(c, 'M-5-76.500 Q0-80 5-76.500 Q3-73 0-73 Q-3-73-5-76.500 Z', '#ff8c86'); }
  path(c, 'M22-137 C14-148 10-146 11-138 C10-130 14-128 22-135 C30-128 34-130 33-138 C34-146 30-148 22-137 Z', '#ff7d54'); ell(c, 22, -137, 3.6, 3.8, '#d9532c');
  if (scared) for (const s of [-1, 1]) { line(c, `M${s * 20}-52 Q${s * 42}-52 ${s * 46}-76`, M, 6); ell(c, s * 46, -81, 7, 7, '#ff7d54'); }
}
export function drawMia(c, team, t = 0, load) {
  const K = '#1f1c20', O = '#dc9146', O2 = '#a8622a', W = '#fffaf2', sw = Math.sin(t / 420) * 7;
  if (team) ring(c, team, 0.95); else ell(c, 2, 0, 36, 8, 'rgba(0,0,0,.28)');
  line(c, `M20-12 C50-8 58-34 50-54 C${46 + sw}-70 ${52 + sw}-84 ${62 + sw}-90`, K, 12.5);
  ell(c, -18, -5, 12, 6.5, W); ell(c, 18, -5, 12, 6.5, W);
  const b = path(c, 'M-18-56 C-32-44-32-12-22-5 C-10 0 10 0 22-5 C32-12 32-44 18-56 Z', W);
  inside(c, b, () => { path(c, 'M-40-62 C-16-60-14-44-17-30 C-18-18-24-12-40-10 Z', O); line(c, 'M-31-44 L-19-40M-32-34 L-18-31M-32-24 L-20-23', O2, 2.6); path(c, 'M40-64 C12-60 13-46 18-36 C22-26 15-16 20-8 L40-4 Z', K); ell(c, 28, -28, 7, 9, O); });
  path(c, 'M-15-30 C-16-20-16-12-15-6 H-2 C-2-14-2-22-3-30 Z', O); line(c, 'M-14-25h7M-14.500-19h7', O2, 2.2); path(c, 'M15-30 C16-20 16-12 15-6 H2 C2-14 2-22 3-30 Z', K); ell(c, -8.5, -6, 8.6, 6.6, W); ell(c, 8.5, -6, 8.6, 6.6, W); line(c, 'M-10.500-4v3M-6.500-4v3M6.500-4v3M10.500-4v3', '#d9c9bb', 1.4);
  for (const s of [-1, 1]) { path(c, `M${s * 8}-96 C${s * 13}-112 ${s * 24}-124 ${s * 29}-123 C${s * 35}-118 ${s * 37}-98 ${s * 33}-82 Z`, K); path(c, `M${s * 15}-97 C${s * 18}-107 ${s * 24}-115 ${s * 27}-115 C${s * 30}-111 ${s * 31}-99 ${s * 29}-90 Z`, '#7c5a58'); line(c, `M${s * 17}-95 L${s * 23}-107M${s * 21}-93 L${s * 26}-103`, '#efe3dc', 1.6); }
  path(c, 'M22.500-119.500 C26-123 28-123.500 29-123 C32-120.500 33.500-115 34.500-109 C30-112 26-115 22.500-119.500 Z', O);
  const h = path(c, 'M0-103 C22-104 37-92 37-73 C37-54 20-46 0-46 C-20-46-37-54-37-73 C-37-92-22-104 0-103 Z', W);
  inside(c, h, () => {
    path(c, 'M-42-110 H-3 C-9-96-10-88-6-80 C-4-72-9-65-17-62 C-25-59-33-58-42-60 Z', K);
    path(c, 'M42-110 H2 C8-96 7-86 5-79 C5-70 11-64 19-61 C27-58 35-56 42-58 Z', K);
    path(c, 'M-11-108 H10 C10-97 9-90 4-82 C2-77 0-72-4-67 C-8-62-13-62-15-65 C-11-69-8-74-9-81 C-12-85-17-88-19-91 C-14-93-12-100-11-108 Z', O); line(c, 'M-5-101 L-4-92M2-102 L1-92M-10-95 L-8-88M6-97 L4-89', O2, 2);
    path(c, 'M9-98 C8-90 7-84 5-79 C4-74 4-69 5-64 L-6-64 C-2-72 2-80 9-98 Z', W);
  });
  for (const s of [-1, 1]) { const x = s * 16; ell(c, x, -76, 9.4, 9.6, '#0f0d10'); ell(c, x, -76, 8, 8.4, '#c5a33a'); ell(c, x, -75.5, 5.6, 6.4, '#120f12'); ell(c, x - 2.2, -79, 2.5, 2.7, '#fff'); ell(c, x + 2.4, -72.5, 1.2, 1.2, '#fff'); }
  path(c, 'M-4.500-64.500 Q0-66.500 4.500-64.500 Q3-60 0-59.500 Q-3-60-4.500-64.500 Z', '#f08fa0'); line(c, 'M0-59.500V-57M0-57 Q-5-51.500-9.500-55M0-57 Q5-51.500 9.500-55', '#5a3a3c', 1.9);
  line(c, 'M-15-60 L-46-66M-15-57 L-47-56M-14-54 L-44-46M15-60 L46-66M15-57 L47-56M14-54 L44-46', 'rgba(255,255,255,.92)', 1.3);
  if (load) { line(c, 'M-36-50 H36', '#6b4128', 10); line(c, 'M-34-52.500 H32', '#a46a40', 3); ell(c, -37, -50, 3.6, 5.4, '#f0c48d'); ell(c, 37, -50, 3.6, 5.4, '#f0c48d'); }
}
// ---------- sopel ----------
export function drawSnot(c, t, lean) { // kreslí se přes Hejkala, počátek = jeho souřadnice
  const u = (t % 4200) / 4200, L = u < 0.8 ? 74 + 136 * (u / 0.8) ** 1.4 : 210 - 136 * Math.min(1, (u - 0.8) / 0.09), sw = Math.sin(t / 310) * 0.16 * (L / 90) + lean * (0.55 + 0.1 * Math.sin(t / 90));
  const one = (x0, y0, len, w, ph) => {
    const a = sw + Math.sin(t / 240 + ph) * 0.05, ex = x0 + Math.sin(a) * len, ey = y0 + Math.cos(a) * len, mx = x0 + Math.sin(a * 0.35) * len * 0.5, my = y0 + len * 0.5, r = w * (1.15 + 0.35 * Math.min(1, len / 190)), thin = w * (0.72 - 0.34 * Math.min(1, len / 200));
    c.beginPath(); c.moveTo(x0 - w, y0 - 4); c.quadraticCurveTo(mx - thin * 1.5, my, ex - r * 0.72, ey - r * 0.7); c.arc(ex, ey, r, Math.PI * 1.22, -Math.PI * 0.22, true); c.quadraticCurveTo(mx + thin * 1.5, my, x0 + w, y0 - 4); c.closePath(); c.fillStyle = '#8fdb3e'; c.fill(); c.lineWidth = 2.6; c.strokeStyle = '#4f8f1e'; c.lineJoin = 'round'; c.stroke();
    ell(c, ex + r * 0.3, ey + r * 0.25, r * 0.5, r * 0.5, 'rgba(70,140,20,.35)'); ell(c, ex - r * 0.36, ey - r * 0.3, r * 0.24, r * 0.36, '#eaffbf', 0.5); c.strokeStyle = 'rgba(234,255,191,.85)'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0 - w * 0.4, y0 + 3); c.quadraticCurveTo(mx - thin * 0.5, my, ex - r * 0.5, ey - r * 1.1); c.stroke();
  };
  one(-13, -268, 20 + 9 * Math.sin(t / 500), 5.5, 2); one(12, -268, L, 9.5, 0); return u;
}
// ---------- bobek a obláčky ----------
export function drawPoop(c, s = 1, t = 0) { c.save(); c.scale(s, s); ell(c, 0, 2, 34, 7, 'rgba(0,0,0,.3)'); path(c, 'M-30 0 C-38-14-26-20-20-19 C-28-30-14-36-9-34 C-13-44-2-48 6-56 C8-46 16-42 11-34 C22-34 26-24 19-19 C32-18 36-8 29 0 Z', '#7b4a26'); line(c, 'M-18-17 Q2-10 20-18M-8-33 Q3-28 11-34', '#57301a', 3); line(c, 'M-22-9 Q-20-14-14-13M-12-26 Q-11-30-6-30', '#a86d3f', 3); for (const x of [-20, 0, 20]) line(c, `M${x}-62 q${5 + Math.sin(t / 200 + x) * 3}-7 0-13 q-5-6 0-12`, 'rgba(160,205,70,.75)', 3.4); c.restore(); }
export function drawPuff(c, u) { c.globalAlpha = Math.max(0, 1 - u); for (const [x, y, r] of [[0, 0, 25], [-27, 7, 18], [24, 9, 19], [-10, -19, 17], [15, -16, 15]]) ell(c, x * (0.6 + u), y * (0.6 + u) - u * 34, r * (0.5 + u * 0.8), r * (0.5 + u * 0.8), '#a9d14a'); for (const [x, y, r] of [[-7, -4, 10], [18, 3, 7]]) ell(c, x * (0.6 + u), y - u * 34, r, r, '#cfea86'); c.globalAlpha = 1; }
