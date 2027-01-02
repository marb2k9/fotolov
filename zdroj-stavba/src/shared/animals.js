// Zvířátka jako kuchaři. Střed dole v (0,0), výška zhruba 110.
const T2 = Math.PI * 2;
const ell = (c, x, y, a, b, f, rot = 0) => { c.beginPath(); c.ellipse(x, y, a, b, rot, 0, T2); if (f) { c.fillStyle = f; c.fill(); } };
const poly = (c, pts, f) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } };
const shade = (c, draw) => { c.save(); c.clip(); draw(); c.restore(); };
export const KINDS = { liska: 'Liška', medved: 'Medvěd', sova: 'Sova', zajic: 'Zajíc', jezek: 'Ježek', jezevec: 'Jezevec' };
export function drawAnimal(c, kind, team, scared, o = {}) { // střed dole v (0,0), výška cca 110
  const col = { liska: ['#e9782c', '#fff1dc', '#b9531a'], medved: ['#8f5d3b', '#e2b98d', '#6b4128'], sova: ['#9a7350', '#f3dfbb', '#6e4d33'], zajic: ['#c2ab92', '#fbeee0', '#98816a'], jezek: ['#e9cda2', '#fbe9cb', '#5f4534'], jezevec: ['#727a86', '#f5f5f2', '#2b2d33'] }[kind];
  const [base, light, dark] = col, t = team;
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
