// Marbí (pomocná hráčka) a kočka Mia. Střed dole v (0,0).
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
  if (!scared) for (const s of [-1, 1]) { line(c, `M${s * 15}-55 Q${s * 30}-47 ${s * 27}-32`, SK, 7); ell(c, s * 27, -30, 4.8, 5.2, SK); }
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
  if (scared) for (const s of [-1, 1]) { line(c, `M${s * 16}-55 Q${s * 38}-54 ${s * 42}-76`, SK, 7); ell(c, s * 42, -80, 5.6, 6, SK); }
}
export function drawDog(c, team, t = 0, load) { // pejsek
  const B = '#e0a55c', D = '#8a5427', W = '#fff6e8', wag = Math.sin(t / 110) * 9; if (team) ring(c, team, 0.95); else ell(c, 2, 0, 36, 8, 'rgba(0,0,0,.28)');
  line(c, `M20-20 C34-26 44-38 ${46 + wag}-56`, B, 11); ell(c, 46 + wag, -57, 6, 6, W); ell(c, -18, -5, 12, 6.5, W); ell(c, 18, -5, 12, 6.5, W);
  const b = path(c, 'M-19-56 C-33-42-31-12-22-5 C-10 0 10 0 22-5 C31-12 33-42 19-56 Z', B); inside(c, b, () => { ell(c, 0, -24, 15, 26, W); ell(c, 27, -36, 14, 15, D); });
  for (const s of [-1, 1]) { path(c, `M${s * 3}-30 C${s * 2}-18 ${s * 2}-10 ${s * 3}-5 H${s * 15} C${s * 16}-12 ${s * 16}-20 ${s * 15}-30 Z`, B); ell(c, s * 9, -6, 9, 7, W); line(c, `M${s * 7}-4v3M${s * 11}-4v3`, '#d8c2a4', 1.5); }
  const h = path(c, 'M0-108 C21-108 34-95 34-76 C34-57 19-47 0-47 C-19-47-34-57-34-76 C-34-95-21-108 0-108 Z', B); inside(c, h, () => { path(c, 'M-4-112 C-7-92-5-84-9-76 C-18-70-20-44 0-44 C20-44 18-70 9-76 C5-84 7-92 4-112 Z', W); ell(c, 19, -80, 14, 16, D); ell(c, 30, -60, 14, 26, 'rgba(90,40,10,.1)'); });
  for (const s of [-1, 1]) { const fl = Math.sin(t / 300 + s) * 2; path(c, `M${s * 18}-104 C${s * 34}-112 ${s * 48}-98 ${s * 46 + fl}-74 C${s * 45 + fl}-60 ${s * 34}-58 ${s * 32}-70 C${s * 31}-82 ${s * 28}-90 ${s * 18}-104 Z`, D); }
  for (const s of [-1, 1]) { const x = s * 14; ell(c, x, -79, 6.6, 7.6, '#2a1a12'); ell(c, x - 2, -82, 2.5, 2.8, '#fff'); ell(c, x + 2.2, -76.5, 1.2, 1.2, '#fff'); line(c, `M${x - 5}-91 Q${x}-94 ${x + 5}-91`, s > 0 ? '#5f3515' : D, 2.6); }
  path(c, 'M-7-69 Q0-72 7-69 Q6-62 0-61 Q-6-62-7-69 Z', '#2a1a12'); ell(c, -2, -68, 2, 1.1, '#8a7a72'); line(c, 'M0-61V-58M0-58 Q-5-52-11-56M0-58 Q5-52 11-56', '#5a3518', 2.2); if (!load) { path(c, 'M-4-55 Q0-53 4-55 L4-47 Q0-42-4-47 Z', '#ff7f8f'); line(c, 'M0-54V-47.500', '#d9586b', 1.3); }
  path(c, 'M-18-48 Q0-39 18-48 L19-43 Q0-33-19-43 Z', '#d8432f'); ell(c, 0, -37, 4.2, 4.2, '#ffd25a'); if (load) stick(c);
}
const stick = (c) => { line(c, 'M-36-52 H36', '#6b4128', 10); line(c, 'M-34-54.500 H32', '#a46a40', 3); ell(c, -37, -52, 3.6, 5.4, '#f0c48d'); ell(c, 37, -52, 3.6, 5.4, '#f0c48d'); };
export function drawBunny(c, team, t = 0, load) { // zajíček
  const B = '#d8c6b0', D = '#b39c83', W = '#fffaf2', tw = Math.max(0, Math.sin(t / 700) - 0.9) * 60; if (team) ring(c, team, 0.95); else ell(c, 2, 0, 34, 8, 'rgba(0,0,0,.28)');
  ell(c, 25, -16, 9, 9, W); ell(c, -17, -5, 14, 6.5, W); ell(c, 17, -5, 14, 6.5, W); const b = path(c, 'M-16-54 C-30-42-30-12-20-5 C-10 0 10 0 20-5 C30-12 30-42 16-54 Z', B); inside(c, b, () => ell(c, 0, -22, 15, 24, W));
  line(c, 'M-27-152 C-27-130-20-114-14-102', B, 17); line(c, 'M-26-148 C-26-130-20-116-15-106', '#f5b3ac', 7); c.save(); c.translate(14, -102); c.rotate(tw * 0.02); line(c, 'M0 0 C6-20 12-30 14-40', B, 17); line(c, 'M1-4 C6-20 11-28 13-37', '#f5b3ac', 7); line(c, 'M14-40 C22-44 32-38 34-26', D, 15); c.restore();
  const h = path(c, 'M0-108 C20-108 33-95 33-76 C33-57 18-47 0-47 C-18-47-33-57-33-76 C-33-95-20-108 0-108 Z', B); inside(c, h, () => { ell(c, 0, -58, 21, 14, W); ell(c, 30, -62, 13, 26, 'rgba(80,50,20,.1)'); for (const s of [-1, 1]) ell(c, s * 21, -64, 7, 4.5, 'rgba(255,130,140,.45)'); });
  for (const s of [-1, 1]) { const x = s * 15; ell(c, x, -79, 7, 8.4, '#33231f'); ell(c, x - 2.2, -82.5, 2.8, 3.2, '#fff'); ell(c, x + 2.4, -76, 1.3, 1.3, '#fff'); line(c, `M${x - 5}-92 Q${x}-95 ${x + 5}-92`, D, 2.4); }
  path(c, 'M-5-68 Q0-70.500 5-68 Q3-63 0-62.500 Q-3-63-5-68 Z', '#f08c98'); line(c, 'M0-62.500V-59M0-59 Q-4-54.500-9-57.500M0-59 Q4-54.500 9-57.500', '#7a5548', 2); path(c, 'M-3.800-57 H3.800 V-50.500 Q0-49-3.800-50.500 Z', '#fff'); line(c, 'M0-57V-50.500', '#d8c6b0', 1.2); line(c, 'M-14-62 L-40-66M-14-59 L-40-57M14-62 L40-66M14-59 L40-57', 'rgba(255,255,255,.9)', 1.3);
  if (load) stick(c); else { c.save(); c.translate(17, -30); c.rotate(-0.5); path(c, 'M-5-9 C-7 2-2 14 1 19 C5 13 8 1 6-9 Z', '#ff8a1f'); line(c, 'M-3-3h5M-1 4h5', '#d9660c', 1.5); line(c, 'M0-10 L-5-20M1-10 L2-22M2-10 L8-19', '#4f9a3c', 3); c.restore(); for (const s of [-1, 1]) ell(c, s * 11, -30, 6, 7.5, B); }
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
  if (load) stick(c);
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
