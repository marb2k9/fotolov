// Kočka Mia. Stejná jako v Hejkalovi, navíc umí mávat, mňoukat a cupitat. Střed dole v (0,0), výška 124.
const T2 = Math.PI * 2;
const ell = (c, x, y, a, b, f, rot = 0) => { c.beginPath(); c.ellipse(x, y, a, b, rot, 0, T2); if (f) { c.fillStyle = f; c.fill(); } };
const path = (c, d, f) => { const p = new Path2D(d); if (f) { c.fillStyle = f; c.fill(p); } return p; };
const line = (c, d, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(new Path2D(d)); };
const inside = (c, p, fn) => { c.save(); c.clip(p); fn(); c.restore(); };
export function kresliMiu(c, o = {}) { // o.ocas = fáze ocasu, o.tlapka = zvednutá tlapka (0–1), o.mnau = otevřená pusa, o.krok = -1 | 1, o.mrk = mrká
  const K = '#1f1c20', O = '#dc9146', O2 = '#a8622a', W = '#fffaf2', sw = Math.sin(o.ocas || 0) * 7, l = o.krok === -1 ? 7 : 0, r = o.krok === 1 ? 7 : 0, wv = o.tlapka !== undefined;
  ell(c, 2, 0, 36, 6, 'rgba(60,15,10,.25)');
  line(c, `M20-12 C50-8 58-34 50-54 C${46 + sw}-70 ${52 + sw}-84 ${62 + sw}-90`, K, 12.5);
  ell(c, -18, -5 - r, 12, 6.5, W); ell(c, 18, -5 - l, 12, 6.5, W);
  const b = path(c, 'M-18-56 C-32-44-32-12-22-5 C-10 0 10 0 22-5 C32-12 32-44 18-56 Z', W);
  inside(c, b, () => { path(c, 'M-40-62 C-16-60-14-44-17-30 C-18-18-24-12-40-10 Z', O); line(c, 'M-31-44 L-19-40M-32-34 L-18-31M-32-24 L-20-23', O2, 2.6); path(c, 'M40-64 C12-60 13-46 18-36 C22-26 15-16 20-8 L40-4 Z', K); ell(c, 28, -28, 7, 9, O); });
  if (!wv) { path(c, 'M-15-30 C-16-20-16-12-15-6 H-2 C-2-14-2-22-3-30 Z', O); line(c, 'M-14-25h7M-14.500-19h7', O2, 2.2); } path(c, 'M15-30 C16-20 16-12 15-6 H2 C2-14 2-22 3-30 Z', K); if (!wv) ell(c, -8.5, -6 - l, 8.6, 6.6, W); ell(c, 8.5, -6 - r, 8.6, 6.6, W); line(c, `M6.500 ${-4 - r}v3M10.500 ${-4 - r}v3${wv ? '' : `M-10.500 ${-4 - l}v3M-6.500 ${-4 - l}v3`}`, '#d9c9bb', 1.4);
  for (const s of [-1, 1]) { path(c, `M${s * 8}-96 C${s * 13}-112 ${s * 24}-124 ${s * 29}-123 C${s * 35}-118 ${s * 37}-98 ${s * 33}-82 Z`, K); path(c, `M${s * 15}-97 C${s * 18}-107 ${s * 24}-115 ${s * 27}-115 C${s * 30}-111 ${s * 31}-99 ${s * 29}-90 Z`, '#7c5a58'); line(c, `M${s * 17}-95 L${s * 23}-107M${s * 21}-93 L${s * 26}-103`, '#efe3dc', 1.6); }
  path(c, 'M22.500-119.500 C26-123 28-123.500 29-123 C32-120.500 33.500-115 34.500-109 C30-112 26-115 22.500-119.500 Z', O);
  const h = path(c, 'M0-103 C22-104 37-92 37-73 C37-54 20-46 0-46 C-20-46-37-54-37-73 C-37-92-22-104 0-103 Z', W);
  inside(c, h, () => {
    path(c, 'M-42-110 H-3 C-9-96-10-88-6-80 C-4-72-9-65-17-62 C-25-59-33-58-42-60 Z', K);
    path(c, 'M42-110 H2 C8-96 7-86 5-79 C5-70 11-64 19-61 C27-58 35-56 42-58 Z', K);
    path(c, 'M-11-108 H10 C10-97 9-90 4-82 C2-77 0-72-4-67 C-8-62-13-62-15-65 C-11-69-8-74-9-81 C-12-85-17-88-19-91 C-14-93-12-100-11-108 Z', O); line(c, 'M-5-101 L-4-92M2-102 L1-92M-10-95 L-8-88M6-97 L4-89', O2, 2);
    path(c, 'M9-98 C8-90 7-84 5-79 C4-74 4-69 5-64 L-6-64 C-2-72 2-80 9-98 Z', W);
  });
  for (const s of [-1, 1]) { const x = s * 16; if (o.mrk) { line(c, `M${x - 8}-76 Q${x}-69 ${x + 8}-76`, s < 0 ? '#c5a33a' : '#c5a33a', 3.4); continue; } ell(c, x, -76, 9.4, 9.6, '#0f0d10'); ell(c, x, -76, 8, 8.4, '#c5a33a'); ell(c, x, -75.5, 5.6, 6.4, '#120f12'); ell(c, x - 2.2, -79, 2.5, 2.7, '#fff'); ell(c, x + 2.4, -72.5, 1.2, 1.2, '#fff'); }
  path(c, 'M-4.500-64.500 Q0-66.500 4.500-64.500 Q3-60 0-59.500 Q-3-60-4.500-64.500 Z', '#f08fa0'); if (o.mnau) { ell(c, 0, -53, 7, 6.5, '#7d2a3a'); ell(c, 0, -50, 4.6, 3, '#ff9aa8'); } line(c, 'M0-59.500V-57M0-57 Q-5-51.500-9.500-55M0-57 Q5-51.500 9.500-55', '#5a3a3c', 1.9);
  line(c, 'M-15-60 L-46-66M-15-57 L-47-56M-14-54 L-44-46M15-60 L46-66M15-57 L47-56M14-54 L44-46', 'rgba(255,255,255,.92)', 1.3);
  if (wv) { const x = -42 - 8 * o.tlapka, y = -48 - 26 * o.tlapka; line(c, `M-17-36 Q-34-36 ${x + 2} ${y + 8}`, O, 13); line(c, `M-26-41l1 9M-34-43l4 8`, O2, 2.4); ell(c, x, y, 9.5, 9, W); ell(c, x, y + 1.5, 3.6, 3, '#f5a3ac'); for (const q of [-1, 0, 1]) ell(c, x + q * 4.6, y - 4.6 + Math.abs(q) * 1.4, 1.7, 1.7, '#f5a3ac'); }
}
