import { PEOPLE, drawPerson } from './people.js';
import { drawMarbi, drawMia, drawSnot, drawPoop, drawPuff } from './friends.js';
export { PEOPLE, drawMia, drawSnot, drawPoop, drawPuff };
// Všechny obrázky jsou kreslené kódem: les, ohně, zvířátka i Hejkal.
export const TEAM = [{ n: 'Modří', g: 'Modré', d: 'Modrým', k: 'k Modrým', c: '#2f86e0', l: '#7cc0ff', dk: '#1a4f8f' }, { n: 'Červení', g: 'Červené', d: 'Červeným', k: 'k Červeným', c: '#e0474c', l: '#ff9a8f', dk: '#8f2429' }];
export const KINDS = { liska: 'Liška', medved: 'Medvěd', sova: 'Sova', zajic: 'Zajíc', jezek: 'Ježek', jezevec: 'Jezevec' };
const T2 = Math.PI * 2;
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const ell = (c, x, y, a, b, f, rot = 0) => { c.beginPath(); c.ellipse(x, y, a, b, rot, 0, T2); if (f) { c.fillStyle = f; c.fill(); } };
const poly = (c, pts, f) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } };
const shade = (c, draw) => { c.save(); c.clip(); draw(); c.restore(); };

// ---------- zvířátka ----------
export const isFigure = (k) => Object.prototype.hasOwnProperty.call(KINDS, k) || Object.prototype.hasOwnProperty.call(PEOPLE, k);
export function drawFigure(c, kind, team, scared) { if (kind === 'marbi') drawMarbi(c, TEAM[team] || TEAM[0], scared); else if (kind === 'mia') drawMia(c, null, 0); else if (PEOPLE[kind]) drawPerson(c, kind, TEAM[team] || TEAM[0], scared); else drawAnimal(c, kind, team, scared); }
export function drawAnimal(c, kind, team, scared) { // střed dole v (0,0), výška cca 110
  const col = { liska: ['#e9782c', '#fff1dc', '#b9531a'], medved: ['#8f5d3b', '#e2b98d', '#6b4128'], sova: ['#9a7350', '#f3dfbb', '#6e4d33'], zajic: ['#c2ab92', '#fbeee0', '#98816a'], jezek: ['#e9cda2', '#fbe9cb', '#5f4534'], jezevec: ['#727a86', '#f5f5f2', '#2b2d33'] }[kind];
  const [base, light, dark] = col, t = TEAM[team] || TEAM[0];
  ell(c, 2, 0, 32, 7, 'rgba(0,0,0,.28)');
  if (kind === 'liska') { c.beginPath(); c.moveTo(18, -8); c.bezierCurveTo(60, -4, 62, -46, 40, -58); c.bezierCurveTo(44, -36, 34, -26, 14, -24); c.closePath(); c.fillStyle = dark; c.fill(); c.beginPath(); c.moveTo(40, -58); c.bezierCurveTo(50, -50, 54, -42, 52, -33); c.bezierCurveTo(44, -36, 42, -42, 40, -58); c.fillStyle = light; c.fill(); }
  if (kind === 'jezek') { const p = []; for (let i = 0; i <= 26; i++) { const a = Math.PI * (0.02 + 0.96 * i / 26) + Math.PI, q = i % 2 ? 50 : 39; p.push([Math.cos(a) * q * 0.92, -46 + Math.sin(a) * q * 1.18]); } p.push([40, -12], [-40, -12]); poly(c, p, dark); }
  ell(c, -12, -4, 12, 7, dark); ell(c, 12, -4, 12, 7, dark);
  ell(c, 0, -27, 27, 27, base); shade(c, () => { ell(c, 0, -20, 16, 20, light); ell(c, 24, -22, 16, 34, 'rgba(30,10,30,.16)'); });
  if (kind === 'sova') { ell(c, -25, -28, 8, 20, dark, 0.2); ell(c, 25, -28, 8, 20, dark, -0.2); }
  const ear = (sx) => {
    if (kind === 'liska') { poly(c, [[sx * 8, -90], [sx * 27, -112], [sx * 29, -76]], base); poly(c, [[sx * 20, -101], [sx * 27, -112], [sx * 28, -95]], dark); }
    if (kind === 'medved' || kind === 'jezevec') { ell(c, sx * 22, -92, 10, 10, kind === 'medved' ? base : dark); ell(c, sx * 22, -91, 5, 5, light); }
    if (kind === 'sova') poly(c, [[sx * 6, -90], [sx * 27, -106], [sx * 27, -74]], dark);
    if (kind === 'zajic') { ell(c, sx * 13, -112, 8, 27, base, sx * 0.16); ell(c, sx * 13, -110, 4, 19, '#f3b6a8', sx * 0.16); }
    if (kind === 'jezek') ell(c, sx * 21, -84, 7, 7, '#c99f74');
  };
  ear(-1); ear(1);
  ell(c, 0, -70, 30, 27, kind === 'jezevec' ? light : base);
  shade(c, () => {
    if (kind === 'liska') { ell(c, -22, -56, 20, 17, light); ell(c, 22, -56, 20, 17, light); }
    if (kind === 'jezevec') { ell(c, -14, -74, 8, 30, dark, 0.14); ell(c, 14, -74, 8, 30, dark, -0.14); }
    if (kind === 'sova') { ell(c, -12, -71, 15, 15, light); ell(c, 12, -71, 15, 15, light); }
    if (kind === 'medved' || kind === 'zajic' || kind === 'jezek') ell(c, 0, -58, 14, 11, light);
    ell(c, 30, -62, 15, 32, 'rgba(30,10,30,.13)');
  });
  const big = scared ? 1.45 : 1;
  for (const sx of [-1, 1]) {
    if (kind === 'jezevec' || scared) ell(c, sx * 12, -72, 6.6 * big, 7 * big, '#fff');
    ell(c, sx * 12, -72, scared ? 3 : 4.4, scared ? 3 : 5.2, '#231a1c'); if (!scared) ell(c, sx * 12 - 1.4, -74, 1.6, 1.7, '#fff');
  }
  if (kind === 'sova') poly(c, [[-5, -66], [5, -66], [0, -56]], '#f0a02c');
  else { ell(c, 0, -62, 4.6, 3.6, '#2a1b1d'); c.strokeStyle = '#2a1b1d'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); if (scared) { ell(c, 0, -52, 4, 5, '#5b1f26'); } else { c.arc(0, -58, 6, 0.3, Math.PI - 0.3); c.stroke(); } }
  c.beginPath(); c.moveTo(-24, -47); c.quadraticCurveTo(0, -35, 24, -47); c.lineTo(25, -38); c.quadraticCurveTo(0, -25, -25, -38); c.closePath(); c.fillStyle = t.c; c.fill();
  poly(c, [[10, -36], [20, -38], [23, -16], [13, -14]], t.c); poly(c, [[10, -36], [14, -36.6], [17, -14.6], [13, -14]], t.l);
}
export function figureURL(kind, team, px = 180) { const k = canvas(px, px), c = k.getContext('2d'), m = PEOPLE[kind] || kind === 'marbi' ? 176 : 150; c.scale(px / m, px / m); c.translate(m / 2, m - 7); drawFigure(c, kind, team); return k.toDataURL(); }

// ---------- Hejkal ----------
export function hejkalSprite(k) {
  const cv = canvas(520 * k, 620 * k), c = cv.getContext('2d'); c.scale(k, k); c.translate(260, 610);
  const R = rng(77), tuft = (x, y, l, w, col, lean) => { c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * 0.5 + lean * 0.4, y + l * 0.6, x + lean, y + l); c.quadraticCurveTo(x + w * 0.8 + lean * 0.3, y + l * 0.5, x + w, y); c.closePath(); c.fillStyle = col; c.fill(); };
  const twig = (pts, w) => { c.strokeStyle = '#3b2a22'; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = w; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.stroke(); };
  for (const s of [-1, 1]) { twig([[s * 50, -470], [s * 92, -530], [s * 88, -588]], 13); twig([[s * 92, -530], [s * 140, -556]], 9); twig([[s * 74, -504], [s * 112, -500]], 7); for (const [x, y] of [[s * 88, -590], [s * 142, -558], [s * 114, -500]]) { ell(c, x, y, 13, 7, '#c9742a', s * 0.6); ell(c, x + s * 9, y + 8, 10, 5, '#e09a36', s * 1.1); } }
  c.beginPath(); c.moveTo(-170, 0); c.bezierCurveTo(-225, -210, -170, -490, 0, -505); c.bezierCurveTo(170, -490, 225, -210, 170, 0); c.closePath(); c.fillStyle = '#16301f'; c.fill();
  const cols = ['#1b3a26', '#234a2e', '#2d5a34', '#1f4430'];
  for (let y = -4; y > -506; y -= 24) {
    const u = -y / 510, half = (172 + 34 * Math.sin(Math.PI * Math.min(1, u * 1.35))) * Math.sqrt(Math.max(0.02, 1 - u ** 3)) + R() * 12 - 6;
    for (const sd of [-1, 1]) for (let j = 0; j < 2; j++) { c.save(); c.translate(sd * (half - 10 - j * 16), y - 18 - j * 7); c.rotate(-sd * (0.85 - u * 0.25 + R() * 0.3 - j * 0.2)); tuft(0, 0, 50 + R() * 22, 15, sd > 0 ? '#173322' : cols[Math.floor(R() * 4)], 0); c.restore(); }
    for (let x = -half + 16; x <= half - 16; x += 23) tuft(x + R() * 10, y - 22 + R() * 12, 44 + R() * 24, 16, x > half * 0.45 ? '#173322' : cols[Math.floor(R() * 4)], x * 0.14);
  }
  for (let i = 0; i < 24; i++) { const x = (R() - 0.5) * 290, y = -50 - R() * 330; ell(c, x, y, 9, 5, ['#c9742a', '#e0a13a', '#a9502a'][i % 3], R() * 3); }
  c.beginPath(); c.moveTo(-74, -262); c.quadraticCurveTo(0, -236, 74, -262); c.quadraticCurveTo(62, -158, 0, -152); c.quadraticCurveTo(-62, -158, -74, -262); c.fillStyle = '#0a1210'; c.fill();
  shade(c, () => ell(c, 0, -160, 40, 26, '#8c3340'));
  poly(c, [[-52, -256], [-32, -250], [-44, -224]], '#f4ecd2'); poly(c, [[22, -248], [44, -252], [35, -222]], '#f4ecd2'); poly(c, [[-22, -160], [-4, -154], [-14, -182]], '#f4ecd2');
  for (const s of [-1, 1]) { const g = c.createRadialGradient(s * 58, -338, 10, s * 58, -338, 92); g.addColorStop(0, 'rgba(255,214,74,.6)'); g.addColorStop(1, 'rgba(255,214,74,0)'); ell(c, s * 58, -338, 92, 92, g); ell(c, s * 58, -338, 42, 45, '#ffd94d'); ell(c, s * 58, -333, 42, 40, '#ffe88a'); ell(c, s * 50, -334, 12, 15, '#1a1408'); ell(c, s * 50 - 5, -341, 4, 5, '#fff'); }
  ell(c, 2, -282, 34, 27, '#24431f'); ell(c, 0, -286, 33, 26, '#5f8a35'); ell(c, -9, -295, 13, 8, '#8fb856', -0.4); ell(c, -13, -271, 6.5, 5, '#16240f'); ell(c, 13, -271, 7.5, 5.5, '#16240f');
  tuft(-60, -408, 46, 44, '#234a2e', 26); tuft(60, -408, 46, 44, '#1b3a26', -26);
  return cv;
}
export function hejkalArms(c, t, grab) { // kreslí se pod spritem, souřadnice shodné (0,0 dole uprostřed)
  c.strokeStyle = '#3b2a22'; c.lineCap = 'round'; c.lineJoin = 'round';
  for (const s of [-1, 1]) {
    const w = Math.sin(t / 260 + s) * 16, ex = s * (250 + w * 0.5), ey = -330 - grab * 70 + w, hx = s * (330 + w), hy = -250 - grab * 190 + w * 1.4;
    c.lineWidth = 26; c.beginPath(); c.moveTo(s * 140, -300); c.lineTo(ex, ey); c.stroke(); c.lineWidth = 19; c.beginPath(); c.moveTo(ex, ey); c.lineTo(hx, hy); c.stroke();
    c.lineWidth = 9; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + s * (26 + 8 * i) , hy + (grab > 0.5 ? -40 : 40) + i * 22 * s * s); c.stroke(); }
  }
}

// ---------- les ----------
function spruce(c, x, base, h, a, b, tr, R) {
  c.fillStyle = tr; c.fillRect(x - h * 0.022, base - h * 0.16, h * 0.044, h * 0.17);
  const n = 6;
  for (let i = n; i >= 1; i--) {
    const top = base - h + (h * 0.8 * (i - 1)) / n, bot = base - h + (h * 0.9 * i) / n + h * 0.03, w = h * 0.055 + h * 0.2 * (i / n) * (0.92 + R() * 0.16);
    const path = () => { c.beginPath(); c.moveTo(x, top - h * 0.02); c.quadraticCurveTo(x - w * 0.28, bot - h * 0.06, x - w, bot); for (let k = 1; k <= 6; k++) { const x0 = x - w + (2 * w * (k - 0.5)) / 6, x1 = x - w + (2 * w * k) / 6, d = Math.sin(Math.PI * k / 6) * h * 0.022; c.lineTo(x0, bot + d - h * 0.016); c.lineTo(x1, bot + d + (k === 6 ? 0 : h * 0.008)); } c.quadraticCurveTo(x + w * 0.28, bot - h * 0.06, x, top - h * 0.02); c.closePath(); };
    path(); c.fillStyle = a; c.fill(); c.save(); c.clip(); c.fillStyle = b; c.beginPath(); c.moveTo(x - w * 0.1, top - h * 0.05); c.quadraticCurveTo(x + w * 0.2, bot - h * 0.06, x + w * 0.1, bot + h * 0.05); c.lineTo(x + w * 1.2, bot + h * 0.05); c.lineTo(x + w, top - h * 0.05); c.closePath(); c.fill(); c.restore();
  }
}
function birch(c, x, y0, y1, w, night) {
  const g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, night ? '#8fa3b5' : '#fffaf0'); g.addColorStop(1, night ? '#3e5468' : '#c9bca6');
  c.beginPath(); c.moveTo(x - w * 0.7, y0); c.quadraticCurveTo(x - w * 0.9, (y0 + y1) / 2, x - w * 1.5, y1); c.lineTo(x + w * 1.4, y1); c.quadraticCurveTo(x + w * 0.9, (y0 + y1) / 2, x + w * 0.7, y0); c.closePath(); c.fillStyle = g; c.fill();
  const R = rng(Math.round(x) + 5); c.fillStyle = night ? '#1a2a38' : '#3a3230';
  for (let y = y0 + 20; y < y1 - 10; y += 32 + R() * 46) { const s = R() > 0.5 ? 1 : -1, l = w * (0.5 + R() * 0.8); c.beginPath(); c.moveTo(x + s * w, y); c.quadraticCurveTo(x + s * (w - l * 0.5), y + 2, x + s * (w - l), y + 5); c.quadraticCurveTo(x + s * (w - l * 0.5), y + 10, x + s * w, y + 12); c.fill(); }
}
const PAL = [
  { sky: ['#5fb7c4', '#bfe0c8', '#ffe2a6'], hill: ['#8fc0ae', '#6da595'], far: ['#4f9080', '#427c70'], mid: ['#2f7360', '#24604f'], near: ['#1f5a48', '#17483a'], tr: '#5a3d2b', g: ['#a7b85a', '#6d9145', '#3f6d3a'], path: '#d9bd84', hole: '#173d33' },
  { sky: ['#0b1838', '#1c3a63', '#3b6c86'], hill: ['#1f4560', '#193a54'], far: ['#16384d', '#112f43'], mid: ['#0f2b3c', '#0b2331'], near: ['#0a202d', '#071922'], tr: '#0b1720', g: ['#2a5148', '#1a3d3a', '#0e2a2b'], path: '#48625a', hole: '#040d12' },
];
export function paintSky(k, night) {
  const cv = canvas(1600 * k, 900 * k), c = cv.getContext('2d'), p = PAL[night]; c.scale(k, k);
  const g = c.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, p.sky[0]); g.addColorStop(0.55, p.sky[1]); g.addColorStop(1, p.sky[2]); c.fillStyle = g; c.fillRect(0, 0, 1600, 900);
  const R = rng(9);
  if (night) for (let i = 0; i < 150; i++) { const s = R(); ell(c, R() * 1600, R() * 430, 0.8 + s * s * 2.2, 0.8 + s * s * 2.2, `rgba(255,244,214,${0.35 + R() * 0.6})`); }
  else for (const [x, y, s] of [[250, 210, 1], [1180, 150, 1.25], [760, 260, 0.7]]) { c.fillStyle = 'rgba(255,250,235,.75)'; c.beginPath(); c.moveTo(x - 110 * s, y); c.bezierCurveTo(x - 110 * s, y - 34 * s, x - 60 * s, y - 42 * s, x - 42 * s, y - 32 * s); c.bezierCurveTo(x - 20 * s, y - 72 * s, x + 44 * s, y - 64 * s, x + 50 * s, y - 28 * s); c.bezierCurveTo(x + 90 * s, y - 38 * s, x + 118 * s, y - 18 * s, x + 112 * s, y); c.closePath(); c.fill(); }
  return cv;
}
export function paintForest(k, night) {
  const cv = canvas(1600 * k, 900 * k), c = cv.getContext('2d'), p = PAL[night], R = rng(31); c.scale(k, k);
  const hill = (y, a, f, col) => { c.beginPath(); c.moveTo(0, 900); for (let x = 0; x <= 1600; x += 20) c.lineTo(x, y + Math.sin(x / f) * a + Math.sin(x / (f * 0.37) + 2) * a * 0.35); c.lineTo(1600, 900); c.closePath(); c.fillStyle = col; c.fill(); };
  hill(418, 42, 210, p.hill[0]); hill(462, 30, 150, p.hill[1]);
  for (let x = -20; x < 1640; x += 40 + R() * 16) spruce(c, x, 566 + R() * 12, 150 + R() * 60, p.far[0], p.far[1], p.tr, R);
  for (let x = -30; x < 1660; x += 76 + R() * 30) { const d = Math.abs(x - 800); if (d < 105) continue; spruce(c, x, 604 + R() * 10, 235 + R() * 85 + Math.min(70, d * 0.1), p.mid[0], p.mid[1], p.tr, R); }
  c.beginPath(); c.moveTo(690, 612); c.bezierCurveTo(700, 500, 740, 408, 800, 400); c.bezierCurveTo(860, 408, 900, 500, 910, 612); c.closePath(); const hg = c.createLinearGradient(0, 400, 0, 612); hg.addColorStop(0, p.mid[1]); hg.addColorStop(0.35, p.hole); hg.addColorStop(1, p.hole); c.fillStyle = hg; c.fill();
  spruce(c, 672, 612, 330, p.mid[0], p.mid[1], p.tr, R); spruce(c, 930, 614, 345, p.mid[0], p.mid[1], p.tr, R);
  const gg = c.createLinearGradient(0, 585, 0, 900); gg.addColorStop(0, p.g[0]); gg.addColorStop(0.45, p.g[1]); gg.addColorStop(1, p.g[2]);
  c.beginPath(); c.moveTo(0, 600); c.bezierCurveTo(300, 572, 560, 612, 800, 598); c.bezierCurveTo(1050, 584, 1300, 610, 1600, 590); c.lineTo(1600, 900); c.lineTo(0, 900); c.closePath(); c.fillStyle = gg; c.fill();
  c.beginPath(); c.moveTo(770, 598); c.bezierCurveTo(760, 660, 840, 700, 700, 900); c.lineTo(960, 900); c.bezierCurveTo(930, 740, 850, 690, 832, 598); c.closePath(); c.fillStyle = p.path; c.globalAlpha = 0.75; c.fill(); c.globalAlpha = 1;
  const tent = (x, y, s, t, f) => { c.save(); c.translate(x, y); c.scale(s * f, s); const q = TEAM[t], a = night ? q.dk : q.c, b = night ? '#101d33' : q.dk; ell(c, 20, 4, 170, 16, 'rgba(0,0,0,.25)'); poly(c, [[-30, -170], [110, -150], [190, 0], [70, 0]], b); c.beginPath(); c.moveTo(-30, -170); c.quadraticCurveTo(-70, -60, -140, 0); c.lineTo(70, 0); c.quadraticCurveTo(0, -70, -30, -170); c.fillStyle = a; c.fill(); c.beginPath(); c.moveTo(-32, -140); c.quadraticCurveTo(-50, -50, -86, 0); c.lineTo(20, 0); c.quadraticCurveTo(-18, -60, -32, -140); c.fillStyle = night ? '#ffb54a' : '#3a2a28'; c.fill(); if (night) { c.beginPath(); c.moveTo(-32, -140); c.quadraticCurveTo(-50, -50, -86, 0); c.lineTo(-52, 0); c.quadraticCurveTo(-34, -60, -32, -140); c.fillStyle = '#ffd98a'; c.fill(); } else { c.beginPath(); c.moveTo(-30, -170); c.quadraticCurveTo(-70, -60, -140, 0); c.lineTo(-116, 0); c.quadraticCurveTo(-58, -60, -30, -170); c.fillStyle = q.l; c.fill(); } c.restore(); };
  tent(196, 690, 1.12, 0, 1); tent(1404, 690, 1.12, 1, -1);
  const mush = (x, y, s) => { c.fillStyle = night ? '#8c9aa0' : '#f6e8cf'; c.fillRect(x - 5 * s, y - 18 * s, 10 * s, 20 * s); c.beginPath(); c.ellipse(x, y - 17 * s, 20 * s, 17 * s, 0, Math.PI, 0); c.closePath(); c.fillStyle = night ? '#6d3340' : '#d8432f'; c.fill(); for (const [a, b] of [[-9, -22], [3, -28], [10, -21]]) ell(c, x + a * s, y + b * s, 2.8 * s, 2.3 * s, night ? '#b8c0c4' : '#fff6e6'); };
  const fern = (x, y, s) => { c.strokeStyle = p.near[0]; c.lineCap = 'round'; for (let i = -3; i <= 3; i++) { const ex = x + i * 24 * s, ey = y - (74 - Math.abs(i) * 11) * s; c.lineWidth = 4 * s; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + i * 8 * s, y - 58 * s, ex, ey); c.stroke(); c.lineWidth = 3 * s; for (let j = 0.35; j < 1; j += 0.13) { const qx = (1 - j) ** 2 * x + 2 * (1 - j) * j * (x + i * 8 * s) + j * j * ex, qy = (1 - j) ** 2 * y + 2 * (1 - j) * j * (y - 58 * s) + j * j * ey, l = 15 * s * (1.15 - j); c.beginPath(); c.moveTo(qx - l, qy - l * 0.5); c.lineTo(qx, qy); c.lineTo(qx + l, qy - l * 0.5); c.stroke(); } } };
  mush(602, 742, 1); mush(636, 756, 0.7); mush(1010, 724, 0.85); mush(330, 716, 0.75);
  for (let i = 0; i < 90; i++) { const x = R() * 1600, y = 625 + R() * 260; c.strokeStyle = i % 2 ? p.g[2] : p.near[0]; c.globalAlpha = 0.5; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x - 5, y - 10); c.lineTo(x, y); c.lineTo(x + 5, y - 12); c.stroke(); } c.globalAlpha = 1;
  birch(c, 36, -10, 905, 24, night); birch(c, 1566, -10, 905, 26, night); birch(c, 118, -10, 700, 13, night); birch(c, 1488, -10, 690, 12, night);
  fern(62, 905, 1.25); fern(1530, 908, 1.3); fern(560, 912, 0.8); fern(1070, 910, 0.85);
  return cv;
}
export function paintRunStrip(k) { // plynule navazující pás nočních stromů
  const cv = canvas(1600 * k, 620 * k), c = cv.getContext('2d'); c.scale(k, k); const p = PAL[1];
  for (const [step, h, base, col, seed] of [[88, 330, 560, p.far, 3], [133.34, 470, 600, p.near, 8]]) { const n = Math.round(1600 / step); for (const off of [-1600, 0, 1600]) { const R = rng(seed); for (let i = 0; i < n; i++) spruce(c, off + i * step + R() * 34, base + R() * 16, h + R() * 130, col[0], col[1], p.tr, R); } }
  return cv;
}
export function glowSprite(rgb, s = 256) { const cv = canvas(s, s), c = cv.getContext('2d'), g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); g.addColorStop(0, `rgba(${rgb},.85)`); g.addColorStop(0.35, `rgba(${rgb},.32)`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(0, 0, s, s); return cv; }
export function drawFire(c, x, y, v, t, glow, night) { // v = síla ohně 0–100
  const s = 0.42 + v / 88, fl = 1 + Math.sin(t / 90) * 0.05 + Math.sin(t / 47) * 0.04;
  const gs = (150 + v * 4.6) * (0.96 + Math.sin(t / 130) * 0.04); c.globalAlpha = night ? 0.95 : 0.35; c.drawImage(glow, x - gs, y - 40 - gs * 0.86, gs * 2, gs * 2); c.globalAlpha = 1;
  ell(c, x, y + 6, 74, 15, 'rgba(20,10,10,.45)');
  for (let i = 0; i < 9; i++) { const a = Math.PI * (i / 8); ell(c, x + Math.cos(a) * 72, y + 6 + Math.sin(a) * 13, 14, 10, i % 2 ? '#8b8d92' : '#6d7077'); ell(c, x + Math.cos(a) * 72 - 3, y + 3 + Math.sin(a) * 13, 8, 4, '#b4b6ba'); }
  const log = (a, b, d, e) => { c.lineCap = 'round'; c.lineWidth = 17; c.strokeStyle = '#4b2e20'; c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); c.lineWidth = 5; c.strokeStyle = '#7a4e33'; c.beginPath(); c.moveTo(a, b - 4); c.lineTo(d, e - 4); c.stroke(); };
  log(x - 50, y + 2, x + 34, y - 15); log(x + 50, y + 2, x - 34, y - 15); if (v > 45) log(x - 30, y + 4, x + 44, y - 2);
  if (v < 1) { ell(c, x, y - 12, 15, 6, '#8a3a1e'); return; }
  const flame = (h, w, col, ph, dx) => { const lean = Math.sin(t / 170 + ph) * w * 0.22; c.beginPath(); c.moveTo(x + dx - w, y - 8); c.bezierCurveTo(x + dx - w * 1.25, y - h * 0.45, x + dx - w * 0.25 + lean * 0.5, y - h * 0.55, x + dx + lean, y - h); c.bezierCurveTo(x + dx + w * 0.3 + lean * 0.5, y - h * 0.6, x + dx + w * 1.3, y - h * 0.42, x + dx + w, y - 8); c.quadraticCurveTo(x + dx, y + 7, x + dx - w, y - 8); c.fillStyle = col; c.fill(); };
  flame(104 * s * fl, 30 * s, '#f0521c', 1, -17 * s); flame(112 * s * fl, 29 * s, '#f0521c', 2.4, 18 * s); flame(150 * s * fl, 38 * s, '#ff7a1c', 0, 0); flame(98 * s * fl, 25 * s, '#ffb52e', 0.6, 2); flame(56 * s * fl, 14 * s, '#fff0a8', 1.4, 0);
}

// ---------- ikony (SVG) ----------
const svg = (b) => `<svg viewBox="0 0 48 48" aria-hidden="true">${b}</svg>`;
export const ICON = {
  wood: svg('<path d="M6 31 33 15l8 8-27 17z" fill="#7a4a2c"/><path d="m6 31 27-16 3 3L9 34z" fill="#a46a40"/><ellipse cx="10.500" cy="35.500" rx="6" ry="6.800" fill="#f0c48d"/><ellipse cx="10.500" cy="35.500" rx="3" ry="3.600" fill="none" stroke="#a46a40" stroke-width="1.600"/><path d="M28 18c0-7 4-9 8-10-1 5-3 8-8 10z" fill="#5aa84c"/>'),
  food: svg('<path d="M8 24h32l-4 16H12z" fill="#b9783f"/><path d="M8 24h32l-1 5H9z" fill="#d99a58"/><path d="M12 24C13 7 35 7 36 24" fill="none" stroke="#8a5429" stroke-width="3"/><circle cx="16" cy="21" r="5" fill="#3f63c9"/><circle cx="25" cy="19" r="5.500" fill="#d93a4a"/><circle cx="33" cy="22" r="4.500" fill="#3f63c9"/><circle cx="23.500" cy="17" r="1.500" fill="#fff"/>'),
  track: svg('<ellipse cx="24" cy="31" rx="10" ry="8.500" fill="currentColor"/><ellipse cx="10.500" cy="22" rx="4.500" ry="6" fill="currentColor"/><ellipse cx="19" cy="13.500" rx="4.600" ry="6.500" fill="currentColor"/><ellipse cx="29" cy="13.500" rx="4.600" ry="6.500" fill="currentColor"/><ellipse cx="37.500" cy="22" rx="4.500" ry="6" fill="currentColor"/>'),
  heart: svg('<path d="M24 42C6 29 4 20 7 13c4-8 14-7 17 1 3-8 13-9 17-1 3 7 1 16-17 29z" fill="#ef4056"/><path d="M12 15c2-4 6-4 8-2" fill="none" stroke="#ffb0b5" stroke-width="3" stroke-linecap="round"/>'),
  fire: svg('<path d="M24 4c2 9 13 13 13 25 0 9-6 15-13 15s-13-6-13-14c0-6 4-9 6-14 2 3 3 5 3 8 4-5 6-12 4-20z" fill="#ff7a1c"/><path d="M24 24c1 5 6 7 6 12a6 6 0 0 1-12 0c0-5 5-7 6-12z" fill="#ffd964"/>'),
  gift: svg('<path d="M8 20h32v22H8z" fill="#ef4056"/><path d="M5 13h38v9H5z" fill="#ff6a78"/><path d="M21 13h6v29h-6z" fill="#ffd964"/><path d="M24 13C14 14 10 4 17 4c4 0 6 5 7 9 1-4 3-9 7-9 7 0 3 10-7 9z" fill="none" stroke="#ffd964" stroke-width="3.500"/>'),
  bobek: svg('<path d="M8 41c-6-8 1-12 5-12-4-6 3-10 7-9-2-6 4-8 8-13 1 6 6 8 3 13 6 0 8 6 4 9 7 1 9 7 5 12z" fill="#7b4a26"/><path d="M14 30q10 5 20-1M20 20q5 3 11 0" fill="none" stroke="#57301a" stroke-width="2" stroke-linecap="round"/>'),
  puff: svg('<g fill="#a9d14a"><circle cx="24" cy="27" r="12"/><circle cx="12" cy="31" r="9"/><circle cx="36" cy="31" r="9"/><circle cx="18" cy="17" r="8"/><circle cx="31" cy="16" r="7"/></g><circle cx="20" cy="24" r="5" fill="#cfea86"/>'),
  ptak: svg('<path d="M9 30C2 30 1 24 2 20c5 3 8 3 11 1z" fill="#2b2f55"/><path d="M8 29c0-13 8-19 17-19s16 7 16 16-7 16-17 16S8 38 8 29z" fill="#3d4379"/><path d="M16 33c0-6 5-9 10-9s10 4 10 9-5 8-10 8-10-3-10-8z" fill="#aab3e0"/><path d="M22 11c-3-4-7-5-9-4 2 1 3 3 4 6M26 10c0-5-2-8-5-8 1 2 1 5 1 8" fill="#2b2f55"/><circle cx="25" cy="20" r="5.400" fill="#fff"/><circle cx="36" cy="20" r="5" fill="#fff"/><circle cx="26" cy="21.500" r="2.200" fill="#1b1410"/><circle cx="35.500" cy="21.500" r="2.200" fill="#1b1410"/><path d="M20 14.500l8-2.500M40.500 15l-7-3" stroke="#1b1f40" stroke-width="2.400" stroke-linecap="round"/><path d="M28 25l12 2-10 5z" fill="#ffad33"/><path d="M19 42v4M28 42v4M16 46h5M26 46h5" stroke="#ffad33" stroke-width="2.200" stroke-linecap="round"/><path d="M22 27c-3 3-3 6 0 6s3-3 0-6z" fill="#7cc0ff"/>'),
  ear: svg('<path d="M6 18h8l11-9v30l-11-9H6z" fill="currentColor"/><path d="M31 17c4 4 4 10 0 14M36 12c7 7 7 17 0 24" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round"/>'),
};
