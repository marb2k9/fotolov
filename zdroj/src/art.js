import { PEOPLE, drawPerson } from './people.js';
import { drawMarbi, drawMia, drawDog, drawBunny, drawSnot, drawPuff } from './friends.js';
export { PEOPLE, drawMia, drawSnot, drawPuff };
export const HELPERS = { mia: { n: 'Mia', v: 'přinesla', s: 'mnau', o: 'Mňau!' }, pes: { n: 'Pejsek', v: 'přinesl', s: 'haf', o: 'Haf!' }, zajicek: { n: 'Zajíček', v: 'přinesl', s: 'chroup', o: 'Chroup!' }, sova: { n: 'Sova', v: 'přinesla', s: 'hu', o: 'Hú!' } };
export function drawHelper(c, kind, team, t, load) { if (kind === 'sova') drawAnimal(c, 'sova', team === TEAM[1] ? 1 : 0); else ({ mia: drawMia, pes: drawDog, zajicek: drawBunny }[kind] || drawMia)(c, team, t, load); }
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
export function drawFigure(c, kind, team, scared, o = {}) { const t = TEAM[team] || TEAM[0]; if (kind === 'marbi') drawMarbi(c, t, scared, o); else if (HELPERS[kind] && kind !== 'sova') drawHelper(c, kind, null, 0); else if (PEOPLE[kind]) drawPerson(c, kind, t, scared, o); else drawAnimal(c, kind, team, scared, o); }
export function drawAnimal(c, kind, team, scared, o = {}) { // střed dole v (0,0), výška cca 110
  const col = { liska: ['#e9782c', '#fff1dc', '#b9531a'], medved: ['#8f5d3b', '#e2b98d', '#6b4128'], sova: ['#9a7350', '#f3dfbb', '#6e4d33'], zajic: ['#c2ab92', '#fbeee0', '#98816a'], jezek: ['#e9cda2', '#fbe9cb', '#5f4534'], jezevec: ['#727a86', '#f5f5f2', '#2b2d33'] }[kind];
  const [base, light, dark] = col, t = TEAM[team] || TEAM[0];
  ell(c, 2, 0, 32, 7, 'rgba(0,0,0,.28)');
  if (kind === 'liska') { c.beginPath(); c.moveTo(18, -8); c.bezierCurveTo(60, -4, 62, -46, 40, -58); c.bezierCurveTo(44, -36, 34, -26, 14, -24); c.closePath(); c.fillStyle = dark; c.fill(); c.beginPath(); c.moveTo(40, -58); c.bezierCurveTo(50, -50, 54, -42, 52, -33); c.bezierCurveTo(44, -36, 42, -42, 40, -58); c.fillStyle = light; c.fill(); }
  if (kind === 'jezek') { const p = []; for (let i = 0; i <= 26; i++) { const a = Math.PI * (0.02 + 0.96 * i / 26) + Math.PI, q = i % 2 ? 50 : 39; p.push([Math.cos(a) * q * 0.92, -46 + Math.sin(a) * q * 1.18]); } p.push([40, -12], [-40, -12]); poly(c, p, dark); }
  ell(c, -12, o.gait === -1 ? -13 : -4, 12, 7, dark); ell(c, 12, o.gait === 1 ? -13 : -4, 12, 7, dark);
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
export function figureURL(kind, team, px = 180, o) { const k = canvas(px, px), c = k.getContext('2d'), m = PEOPLE[kind] || kind === 'marbi' ? 184 : kind === 'zajicek' ? 168 : 150; c.scale(px / m, px / m); c.translate(m / 2, m - 7); drawFigure(c, kind, team, false, o); return k.toDataURL(); }

// ---------- Hejkal ----------
let hejU = ''; export function hejkalURL() { return hejU || (hejU = hejkalSprite(0.9).toDataURL()); }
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
  { water: ['#3fa3bf', '#7fd0dc'], bank: '#8a7a4c', stone: ['#8f979b', '#c3c9c9', '#6d757a'], wall: '#d8c39a', beam: '#7a4f30', roof: ['#a5452f', '#7d2f22'], win: '#3a2f33', sky: ['#5fb7c4', '#bfe0c8', '#ffe2a6'], hill: ['#8fc0ae', '#6da595'], far: ['#4f9080', '#427c70'], mid: ['#2f7360', '#24604f'], near: ['#1f5a48', '#17483a'], tr: '#5a3d2b', g: ['#a7b85a', '#6d9145', '#3f6d3a'], path: '#d9bd84', hole: '#173d33' },
  { water: ['#143f63', '#2c6b8e'], bank: '#22362f', stone: ['#33444f', '#4d616c', '#22313b'], wall: '#3d4a55', beam: '#1f2a33', roof: ['#3a2836', '#281c29'], win: '#ffc45a', sky: ['#0b1838', '#1c3a63', '#3b6c86'], hill: ['#1f4560', '#193a54'], far: ['#16384d', '#112f43'], mid: ['#0f2b3c', '#0b2331'], near: ['#0a202d', '#071922'], tr: '#0b1720', g: ['#2a5148', '#1a3d3a', '#0e2a2b'], path: '#48625a', hole: '#040d12' },
];
// břehy potoka: [levý, pravý] pro dané y
const bez = (a, b, c, d, t) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d;
export function bank(y) { const u = Math.max(0, Math.min(1, (y - 606) / 114)), v = Math.max(0, Math.min(1, (y - 720) / 180)); return y < 720 ? [bez(716, 706, 752, 722, u), bez(884, 882, 852, 866, u)] : [bez(722, 692, 690, 644, v), bez(866, 880, 940, 976, v)]; }
export const CAVE = new Path2D('M694 616 C692 528 716 504 744 504 C774 504 797 530 796 616 Z');
export const OVERROOF = new Path2D('M780 240 H1080 V500 H1012 L926 390 L840 500 H780 Z');
const blend = (a, b, k) => { const h = (s, i) => parseInt(s.slice(i, i + 2), 16); return 'rgb(' + [1, 3, 5].map((i) => Math.round(h(a, i) + (h(b, i) - h(a, i)) * k)).join() + ')'; };
export function drawWheel(c, t, n) { // mlýnské kolo a tekoucí voda, n = noc 0–1
  const w1 = blend('#6b4128', '#1d2831', n), w2 = blend('#9a6a44', '#33424d', n), foam = blend('#ffffff', '#a9cfe2', n);
  c.lineCap = 'round'; for (let i = 0; i < 18; i++) { const s = ((i / 18) + t * 0.00007) % 1, y = 612 + 284 * s ** 1.35, [l, r] = bank(y), k = ((i * 7) % 11) / 11, x = l + (r - l) * (0.14 + 0.72 * k) + Math.sin(t / 500 + i) * 4, len = (7 + 17 * s) * (0.7 + k * 0.6); c.globalAlpha = 0.62 * Math.sin(Math.PI * Math.min(1, s * 1.04)); c.strokeStyle = foam; c.lineWidth = 2 + 3 * s; c.beginPath(); c.moveTo(x - len, y); c.quadraticCurveTo(x, y + 5 + 6 * s, x + len, y); c.stroke(); } c.globalAlpha = 1;
  c.save(); c.translate(848, 560); c.rotate(t * 0.0007); for (let i = 0; i < 10; i++) { c.save(); c.rotate(i * Math.PI / 5); c.fillStyle = w1; c.fillRect(-3, -50, 6, 50); c.fillStyle = w2; c.fillRect(-11, -58, 22, 13); c.restore(); }
  for (const [r, w, q] of [[46, 7, w1], [44, 3, w2], [26, 4, w1]]) { c.beginPath(); c.arc(0, 0, r, 0, T2); c.strokeStyle = q; c.lineWidth = w; c.stroke(); } ell(c, 0, 0, 9, 9, w2); ell(c, 0, 0, 4, 4, w1); c.restore();
  c.fillStyle = foam; for (let i = 0; i < 7; i++) { const u = ((t / 620) + i / 7) % 1; c.globalAlpha = 0.85 * (1 - u); ell(c, 830 + i * 7 + Math.sin(i * 5) * 5, 604 - Math.sin(u * Math.PI) * (10 + (i % 3) * 8), 2.6, 3, foam); } c.globalAlpha = 0.6; ell(c, 850, 614, 34, 5, foam); c.globalAlpha = 1;
}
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
  for (let x = -30; x < 1660; x += 76 + R() * 30) { if (x > 596 && x < 1016) continue; spruce(c, x, 604 + R() * 10, 235 + R() * 85 + Math.min(70, Math.abs(x - 800) * 0.1), p.mid[0], p.mid[1], p.tr, R); }
  // skála s jeskyní, ze které vytéká potok
  const rock = (pts, f) => { c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.closePath(); c.fillStyle = f; c.fill(); };
  rock([[612, 620], [626, 552], [652, 536], [668, 474], [712, 440], [756, 446], [788, 462], [812, 512], [836, 540], [846, 620]], p.stone[0]); rock([[756, 446], [788, 462], [812, 512], [836, 540], [846, 620], [792, 620], [776, 520]], p.stone[2]); rock([[626, 552], [652, 536], [668, 474], [712, 440], [722, 452], [690, 490], [676, 548], [650, 566]], p.stone[1]);
  for (const [x, y] of [[700, 448], [742, 442], [660, 500]]) { c.beginPath(); c.ellipse(x, y, 26, 9, -0.3, Math.PI, 0); c.fillStyle = p.mid[0]; c.fill(); }
  c.fillStyle = p.hole; c.fill(CAVE);
  // starý mlýn
  rock([[872, 480], [982, 480], [986, 616], [868, 616]], p.wall); rock([[938, 480], [982, 480], [986, 616], [938, 616]], 'rgba(20,10,30,.16)');
  for (let y = 560; y < 612; y += 17) for (let x = 868 + (y % 2) * 9; x < 984; x += 27) { c.beginPath(); c.ellipse(x + 13, y + 8, 12.5, 7.5, 0, 0, T2); c.fillStyle = p.stone[(x + y) % 3 | 0]; c.fill(); }
  c.strokeStyle = p.beam; c.lineWidth = 7; c.beginPath(); c.moveTo(872, 482); c.lineTo(872, 556); c.moveTo(980, 482); c.lineTo(980, 556); c.moveTo(868, 554); c.lineTo(986, 554); c.moveTo(926, 482); c.lineTo(926, 552); c.moveTo(876, 552); c.lineTo(922, 486); c.stroke();
  c.fillStyle = p.beam; c.fillRect(938, 496, 32, 38); c.fillStyle = p.win; c.fillRect(942, 500, 24, 30); c.fillStyle = p.beam; c.fillRect(952.5, 500, 3, 30); c.fillRect(942, 513, 24, 3);
  rock([[926, 392], [1004, 490], [848, 490]], p.roof[0]); rock([[926, 392], [1004, 490], [930, 490]], p.roof[1]); c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = 2.5; for (let i = 1; i < 5; i++) { const y = 392 + i * 20; c.beginPath(); c.moveTo(926 - i * 15.6, y); c.lineTo(926 + i * 15.6, y); c.stroke(); }
  const gg = c.createLinearGradient(0, 585, 0, 900); gg.addColorStop(0, p.g[0]); gg.addColorStop(0.45, p.g[1]); gg.addColorStop(1, p.g[2]);
  c.beginPath(); c.moveTo(0, 600); c.bezierCurveTo(300, 578, 560, 616, 800, 610); c.bezierCurveTo(1050, 600, 1300, 610, 1600, 594); c.lineTo(1600, 900); c.lineTo(0, 900); c.closePath(); c.fillStyle = gg; c.fill();
  // potok
  const creek = (grow, f) => { c.beginPath(); for (let y = 606; y <= 900; y += 6) { const x = bank(y)[0] - grow * (0.4 + (y - 606) / 300); if (y === 606) c.moveTo(x, y); else c.lineTo(x, y); } for (let y = 900; y >= 606; y -= 6) c.lineTo(bank(y)[1] + grow * (0.4 + (y - 606) / 300), y); c.closePath(); c.fillStyle = f; c.fill(); };
  creek(15, p.bank); const wg = c.createLinearGradient(0, 606, 0, 900); wg.addColorStop(0, p.water[1]); wg.addColorStop(0.3, p.water[0]); wg.addColorStop(1, p.water[0]); creek(0, wg);
  for (let i = 0; i < 30; i++) { const y = 622 + (i >> 1) * 19 + R() * 9, sd = i % 2, k2 = 0.5 + (y - 606) / 300, x = bank(y)[sd] + (sd ? 1 : -1) * (4 + R() * 9) * k2; c.beginPath(); c.ellipse(x, y, (9 + R() * 7) * k2, (6 + R() * 3) * k2, 0, 0, T2); c.fillStyle = p.stone[2]; c.fill(); c.beginPath(); c.ellipse(x - 2 * k2, y - 2.5 * k2, (7 + R() * 5) * k2, 4 * k2, 0, 0, T2); c.fillStyle = p.stone[i % 3 ? 0 : 1]; c.fill(); }
  // tráva až za potokem a pod stany
  for (let i = 0; i < 120; i++) { const x = R() * 1600, y = 630 + R() * 256, [l, r2] = bank(y); if (x > l - 40 && x < r2 + 40) continue; c.strokeStyle = i % 2 ? p.g[2] : p.near[0]; c.globalAlpha = 0.5; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x - 5, y - 10); c.lineTo(x, y); c.lineTo(x + 5, y - 12); c.stroke(); } c.globalAlpha = 1;
  const tent = (x, y, s, t, f) => {
    c.save(); c.translate(x, y); c.scale(s * f, s); const q = TEAM[t], a = night ? q.dk : q.c, b = night ? ['#12325a', '#571a20'][t] : q.dk;
    ell(c, 24, 3, 176, 15, night ? '#0c2226' : '#4c7433'); poly(c, [[-31, -170], [110, -150], [192, 0], [60, 0]], b); poly(c, [[-31, -170], [110, -150], [116, -139], [-22, -158]], night ? '#1d456f' : ['#3f8fdc', '#b93a40'][t]); if (night && t) poly(c, [[-31, -170], [110, -150], [116, -139], [-22, -158]], '#74262d');
    poly(c, [[-31, -170], [72, 0], [-140, 0]], a); c.beginPath(); c.moveTo(-32, -142); c.quadraticCurveTo(-50, -50, -84, 0); c.lineTo(22, 0); c.quadraticCurveTo(-16, -60, -32, -142); c.closePath(); c.fillStyle = night ? '#ffb54a' : '#3a2a28'; c.fill();
    if (night) { c.beginPath(); c.moveTo(-32, -142); c.quadraticCurveTo(-50, -50, -84, 0); c.lineTo(-52, 0); c.quadraticCurveTo(-34, -60, -32, -142); c.fillStyle = '#ffd98a'; c.fill(); } else poly(c, [[-31, -170], [-140, 0], [-118, 0]], q.l);
    c.strokeStyle = night ? '#0a1826' : q.dk; c.lineWidth = 3; c.beginPath(); c.moveTo(-31, -170); c.lineTo(72, 0); c.stroke(); c.restore();
  };
  tent(196, 690, 1.12, 0, 1); tent(1404, 690, 1.12, 1, -1);
  const mush = (x, y, s) => { c.fillStyle = night ? '#8c9aa0' : '#f6e8cf'; c.fillRect(x - 5 * s, y - 18 * s, 10 * s, 20 * s); c.beginPath(); c.ellipse(x, y - 17 * s, 20 * s, 17 * s, 0, Math.PI, 0); c.closePath(); c.fillStyle = night ? '#6d3340' : '#d8432f'; c.fill(); for (const [a, b] of [[-9, -22], [3, -28], [10, -21]]) ell(c, x + a * s, y + b * s, 2.8 * s, 2.3 * s, night ? '#b8c0c4' : '#fff6e6'); };
  mush(540, 866, 0.9); mush(570, 876, 0.65); mush(1076, 862, 0.8);
  // místa, kam se chodí sbírat
  for (const f of [0, 1]) {
    c.save(); if (f) { c.translate(1600, 0); c.scale(-1, 1); }
    ell(c, 446, 640, 50, 8, 'rgba(0,0,0,.2)'); for (const [x, y, r] of [[418, 620, 25], [446, 606, 31], [476, 620, 26], [446, 626, 30]]) ell(c, x, y, r, r * 0.86, p.near[0]); for (const [x, y, r] of [[412, 612, 15], [440, 594, 18], [470, 612, 14]]) ell(c, x, y, r, r * 0.7, p.mid[0]); for (const [x, y] of [[408, 622], [424, 606], [438, 622], [452, 604], [466, 624], [482, 612], [446, 636], [428, 634], [470, 600]]) ell(c, x, y, 4.6, 4.6, night ? '#6a3350' : (x + y) % 2 ? '#d93a4a' : '#3f63c9');
    ell(c, 556, 640, 46, 7, 'rgba(0,0,0,.2)'); const br = night ? ['#33282c', '#4d3c3c', '#7a6657'] : ['#6b4128', '#8a5a3a', '#e8bd85']; for (const [x, y] of [[538, 631], [562, 631], [586, 631], [550, 613], [574, 613]]) { c.fillStyle = br[0]; c.beginPath(); c.ellipse(x, y, 13, 11, 0, 0, T2); c.fill(); ell(c, x, y, 9.5, 8, br[2]); c.strokeStyle = br[1]; c.lineWidth = 1.8; c.beginPath(); c.ellipse(x, y, 5, 4, 0, 0, T2); c.stroke(); }
    ell(c, 656, 648, 42, 7, 'rgba(0,0,0,.2)'); c.beginPath(); c.moveTo(614, 650); c.bezierCurveTo(618, 606, 694, 602, 700, 650); c.closePath(); c.fillStyle = p.bank; c.fill(); c.beginPath(); c.ellipse(657, 642, 20, 17, 0, Math.PI, 0); c.closePath(); c.fillStyle = p.hole; c.fill(); for (const d of [-1, 1]) ell(c, 657 + d * 6, 634, 2.6, 3, '#ffe9a0');
    c.restore();
  }
  const fern = (x, y, s) => { c.strokeStyle = p.near[0]; c.lineCap = 'round'; for (let i = -3; i <= 3; i++) { const ex = x + i * 24 * s, ey = y - (74 - Math.abs(i) * 11) * s; c.lineWidth = 4 * s; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + i * 8 * s, y - 58 * s, ex, ey); c.stroke(); c.lineWidth = 3 * s; for (let j = 0.35; j < 1; j += 0.13) { const qx = (1 - j) ** 2 * x + 2 * (1 - j) * j * (x + i * 8 * s) + j * j * ex, qy = (1 - j) ** 2 * y + 2 * (1 - j) * j * (y - 58 * s) + j * j * ey, l = 15 * s * (1.15 - j); c.beginPath(); c.moveTo(qx - l, qy - l * 0.5); c.lineTo(qx, qy); c.lineTo(qx + l, qy - l * 0.5); c.stroke(); } } };
  birch(c, 36, -10, 905, 24, night); birch(c, 1566, -10, 905, 26, night); birch(c, 118, -10, 700, 13, night); birch(c, 1488, -10, 690, 12, night);
  fern(62, 905, 1.25); fern(1530, 908, 1.3); 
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
  house: svg('<path d="M24 5 3 23l3 3.500 3-2.500v18h11V30h8v12h11V24l3 2.500 3-3.500-7-6V8h-6v4z" fill="currentColor"/>'),
  wood: svg('<path d="M6 31 33 15l8 8-27 17z" fill="#7a4a2c"/><path d="m6 31 27-16 3 3L9 34z" fill="#a46a40"/><ellipse cx="10.500" cy="35.500" rx="6" ry="6.800" fill="#f0c48d"/><ellipse cx="10.500" cy="35.500" rx="3" ry="3.600" fill="none" stroke="#a46a40" stroke-width="1.600"/><path d="M28 18c0-7 4-9 8-10-1 5-3 8-8 10z" fill="#5aa84c"/>'),
  food: svg('<path d="M8 24h32l-4 16H12z" fill="#b9783f"/><path d="M8 24h32l-1 5H9z" fill="#d99a58"/><path d="M12 24C13 7 35 7 36 24" fill="none" stroke="#8a5429" stroke-width="3"/><circle cx="16" cy="21" r="5" fill="#3f63c9"/><circle cx="25" cy="19" r="5.500" fill="#d93a4a"/><circle cx="33" cy="22" r="4.500" fill="#3f63c9"/><circle cx="23.500" cy="17" r="1.500" fill="#fff"/>'),
  track: svg('<ellipse cx="24" cy="31" rx="10" ry="8.500" fill="currentColor"/><ellipse cx="10.500" cy="22" rx="4.500" ry="6" fill="currentColor"/><ellipse cx="19" cy="13.500" rx="4.600" ry="6.500" fill="currentColor"/><ellipse cx="29" cy="13.500" rx="4.600" ry="6.500" fill="currentColor"/><ellipse cx="37.500" cy="22" rx="4.500" ry="6" fill="currentColor"/>'),
  heart: svg('<path d="M24 42C6 29 4 20 7 13c4-8 14-7 17 1 3-8 13-9 17-1 3 7 1 16-17 29z" fill="#ef4056"/><path d="M12 15c2-4 6-4 8-2" fill="none" stroke="#ffb0b5" stroke-width="3" stroke-linecap="round"/>'),
  fire: svg('<path d="M24 4c2 9 13 13 13 25 0 9-6 15-13 15s-13-6-13-14c0-6 4-9 6-14 2 3 3 5 3 8 4-5 6-12 4-20z" fill="#ff7a1c"/><path d="M24 24c1 5 6 7 6 12a6 6 0 0 1-12 0c0-5 5-7 6-12z" fill="#ffd964"/>'),
  gift: svg('<path d="M8 20h32v22H8z" fill="#ef4056"/><path d="M5 13h38v9H5z" fill="#ff6a78"/><path d="M21 13h6v29h-6z" fill="#ffd964"/><path d="M24 13C14 14 10 4 17 4c4 0 6 5 7 9 1-4 3-9 7-9 7 0 3 10-7 9z" fill="none" stroke="#ffd964" stroke-width="3.500"/>'),
  bobek: svg('<path d="M24 5c5 2 7 6 5 10 7 1 9 7 6 11 7 1 9 8 5 12-3 4-28 4-32 0s-1-11 5-12c-3-4-1-10 5-11-1-5 1-9 6-10z" fill="#8a5a2e"/><path d="M24 5c5 2 7 6 5 10 7 1 9 7 6 11 7 1 9 8 5 12-1 1-5 2-9 2.500 5-4 4-9-1-11 4-4 1-9-4-10 2-4 1-8-2-14.500z" fill="#6b4220"/><path d="M12 31c3 2 20 2 25-1M16 20c3 2 13 1.500 17-.500" fill="none" stroke="#a9743f" stroke-width="2.200" stroke-linecap="round"/><circle cx="19" cy="26.500" r="2.600" fill="#fff"/><circle cx="29" cy="26.500" r="2.600" fill="#fff"/><circle cx="19.600" cy="27" r="1.300" fill="#2b1a12"/><circle cx="28.600" cy="27" r="1.300" fill="#2b1a12"/><path d="M20 33c2 2.500 6 2.500 8 0" fill="none" stroke="#2b1a12" stroke-width="1.800" stroke-linecap="round"/>'),
  puff: svg('<g fill="#a9d14a"><circle cx="24" cy="27" r="12"/><circle cx="12" cy="31" r="9"/><circle cx="36" cy="31" r="9"/><circle cx="18" cy="17" r="8"/><circle cx="31" cy="16" r="7"/></g><circle cx="20" cy="24" r="5" fill="#cfea86"/>'),
  prd: svg('<g fill="#a9d14a"><circle cx="24" cy="27" r="12"/><circle cx="12" cy="31" r="9"/><circle cx="36" cy="31" r="9"/><circle cx="18" cy="17" r="8"/><circle cx="31" cy="16" r="7"/></g><circle cx="20" cy="24" r="5" fill="#cfea86"/><path d="M38 3h6v6h6v6h-6v6h-6v-6h-6V9h6z" fill="#fff" stroke="#3f7a2c" stroke-width="2"/>'),
  neprd: svg('<g fill="#a9d14a"><circle cx="24" cy="27" r="12"/><circle cx="12" cy="31" r="9"/><circle cx="36" cy="31" r="9"/><circle cx="18" cy="17" r="8"/><circle cx="31" cy="16" r="7"/></g><circle cx="20" cy="24" r="5" fill="#cfea86"/><circle cx="24" cy="25" r="20" fill="none" stroke="#e5484d" stroke-width="6"/><path d="M10 11l28 28" stroke="#e5484d" stroke-width="6"/>'),
  ptak: svg('<path d="M9 30C2 30 1 24 2 20c5 3 8 3 11 1z" fill="#2b2f55"/><path d="M8 29c0-13 8-19 17-19s16 7 16 16-7 16-17 16S8 38 8 29z" fill="#3d4379"/><path d="M16 33c0-6 5-9 10-9s10 4 10 9-5 8-10 8-10-3-10-8z" fill="#aab3e0"/><path d="M22 11c-3-4-7-5-9-4 2 1 3 3 4 6M26 10c0-5-2-8-5-8 1 2 1 5 1 8" fill="#2b2f55"/><circle cx="25" cy="20" r="5.400" fill="#fff"/><circle cx="36" cy="20" r="5" fill="#fff"/><circle cx="26" cy="21.500" r="2.200" fill="#1b1410"/><circle cx="35.500" cy="21.500" r="2.200" fill="#1b1410"/><path d="M20 14.500l8-2.500M40.500 15l-7-3" stroke="#1b1f40" stroke-width="2.400" stroke-linecap="round"/><path d="M28 25l12 2-10 5z" fill="#ffad33"/><path d="M19 42v4M28 42v4M16 46h5M26 46h5" stroke="#ffad33" stroke-width="2.200" stroke-linecap="round"/><path d="M22 27c-3 3-3 6 0 6s3-3 0-6z" fill="#7cc0ff"/>'),
  ear: svg('<path d="M6 18h8l11-9v30l-11-9H6z" fill="currentColor"/><path d="M31 17c4 4 4 10 0 14M36 12c7 7 7 17 0 24" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round"/>'),
};
ICON.gear = svg('<path d="M20.500 4h7l1.200 5.400 3.800 1.600 4.700-3 5 5-3 4.700 1.600 3.800L46 22.700v7l-5.200 1.200-1.600 3.800 3 4.700-5 5-4.700-3-3.800 1.600L27.500 48h-7l-1.200-5-3.800-1.600-4.700 3-5-5 3-4.700-1.600-3.800L2 29.700v-7l5.200-1.200 1.600-3.800-3-4.700 5-5 4.700 3 3.800-1.600z" fill="currentColor" transform="translate(0 -2)"/><circle cx="24" cy="24" r="7.500" fill="#fff3d6"/>');
ICON.pause = svg('<path d="M12 8h9v32h-9zM27 8h9v32h-9z" fill="currentColor"/>');
ICON.play = svg('<path d="M13 7l27 17-27 17z" fill="currentColor"/>');
ICON.axe = svg('<path d="M21 14l5-3 2 33h-6z" fill="#a46a40"/><path d="M12 8c6-4 14-3 18 1l-1 13c-6-4-12-4-16 0-3-4-4-9-1-14z" fill="#c9d3d8"/><path d="M12 8c-3 5-2 10 1 14l2-3c-2-3-2-7-1-10z" fill="#fff"/>');
ICON.lupa = svg('<path d="M29 29l14 14" stroke="#7a4a2c" stroke-width="6" stroke-linecap="round"/><circle cx="20" cy="20" r="14" fill="#cdeef5" fill-opacity=".75" stroke="#ffd964" stroke-width="5"/><path d="M12 18c1-4 4-6 7-6" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>');
ICON.cup = svg('<path d="M13 6h22v6h7c0 9-4 14-10 15-2 4-4 5-6 6v5h7v5H15v-5h7v-5c-2-1-4-2-6-6C10 26 6 21 6 12h7z" fill="currentColor"/><path d="M10 15h3c0 3 0 5 1 7-2-1-4-4-4-7zM38 15h-3c0 3 0 5-1 7 2-1 4-4 4-7z" fill="#fff3d6"/>');
// tvary na přeskakování překážek
export const SHAPES = { tri: ['Trojúhelník', '#ffc23d'], sq: ['Čtverec', '#4aa8ff'], ci: ['Kruh', '#ff7a8a'], st: ['Hvězda', '#7ddc6a'] };
const SP = { tri: '<path d="M24 7 43 40H5z"/>', sq: '<path d="M9 9h30v30H9z"/>', ci: '<circle cx="24" cy="24" r="17"/>', st: '<path d="M24 4l6 13 14 2-10 10 2.500 14L24 36 11.500 43 14 29 4 19l14-2z"/>' };
export const shape = (k) => svg(`<g fill="${SHAPES[k][1]}" stroke="#2b1a12" stroke-width="3.500" stroke-linejoin="round">${SP[k]}</g>`);
ICON.mute = svg('<path d="M6 18h8l11-9v30l-11-9H6z" fill="currentColor"/><path d="M32 18l11 12M43 18L32 30" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>');
ICON.clock = svg('<circle cx="24" cy="25" r="18" fill="#fff3d6" stroke="#2b1a12" stroke-width="4"/><path d="M24 14v12l8 5" fill="none" stroke="#2b1a12" stroke-width="4" stroke-linecap="round"/><path d="M19 3h10" stroke="#2b1a12" stroke-width="5" stroke-linecap="round"/>');
ICON.sopel = svg('<path d="M12 3h24c2 0 3 3 1 5-3 3-3 8-3 15 0 6 4 9 4 14a8 8 0 0 1-16 0c0-5 3-8 2-14-1-4-3-4-4 0-1 3 1 5 1 8a5 5 0 0 1-10 0c0-4 3-6 3-12 0-6 0-8-3-11-2-2-1-5 1-5z" fill="#8fdb3e" stroke="#4f8f1e" stroke-width="2.500"/><path d="M30 34c0 3 1 5 3 6" stroke="#eaffbf" stroke-width="2.500" fill="none" stroke-linecap="round"/>');
ICON.star = svg('<path d="M24 3l6.500 14 15 2-11 10.500 3 15L24 37l-13.500 7.500 3-15L2.500 19l15-2z" fill="currentColor"/>');
ICON.half = svg('<path d="M4 33 25 20l6 6-21 13z" fill="#7a4a2c"/><path d="m4 33 21-13 2.500 2.500L7 36z" fill="#a46a40"/><path d="M30 8l12 32M42 8L30 40" stroke="#e23b3b" stroke-width="5" stroke-linecap="round"/>');
