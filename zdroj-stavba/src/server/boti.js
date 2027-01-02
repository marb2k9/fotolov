// Počítačoví stavitelé. Rozhodují se jen podle toho, co by viděl člověk: veřejný stav a svoje tajné věci.
import * as R from '../rules/index.js';
const { MAT, MISTA } = R;
export class Boti {
  constructor(hra, rnd = Math.random, zastup = () => false) { Object.assign(this, { h: hra, rnd, zastup, t: {}, m: {} }); }
  tik(dt) {
    const G = this.h.G, ch = [1.5, 1, 0.7][G.set.chytri]; if (G.pz) return;
    for (const b of this.h.hraci()) { if (!b.bot && !this.zastup(b)) continue;
      if (G.ph === 'minihra') { const d = R.MINIHRY[b.mg.g], u = (G.dur - G.left - R.MINI.ready) / R.MINI.hra, key = b.id + G.cid; if (this.m[key] === undefined) this.m[key] = d.meze[b.lv][1] * (0.45 + this.rnd() * 0.95) / Math.sqrt(ch); if (u > 0) this.h.prikaz(b.id, { k: 'mini', v: Math.round(this.m[key] * Math.min(1, u)) }); continue; }
      if (G.ph === 'tahy') { this.tah(b, dt, ch); continue; }
      const key = b.id + G.ph; if (this.t[b.id + 'f'] !== G.ph) { this.t[b.id + 'f'] = G.ph; this.t[b.id] = (1800 + this.rnd() * 3200) * (/sazka|zasah/.test(G.ph) ? 0.6 : 1); } if ((this.t[b.id] -= dt) > 0) continue; this.t[b.id] = (4200 + this.rnd() * 5200) * ch; this.hraj(b.id, key);
    }
  }
  tah(b, dt, ch) { // jednoduchá hra: na řadě je jeden
    const G = this.h.G, T = G.tah; if (!T) return; const c = G.cek[0];
    if (c) { const s = MISTA[c.id], k = 'v' + c.i + b.id; if (c.p !== b.id && b.veto && !this.m[k]) { this.m[k] = 1; if (((c.m === 'beton' && s.y >= 2) || (c.m === 'pruzina' && s.y < 2)) && this.rnd() < 0.3) this.h.prikaz(b.id, { k: 'veto', i: c.i }); } return; }
    if (T.p !== b.id || T.hot) return; const key = 'tah' + T.n + '/' + T.nab[0].i; if (this.t[b.id + 'f'] !== key) { this.t[b.id + 'f'] = key; this.t[b.id] = (1900 + this.rnd() * 1700) * ch; } if ((this.t[b.id] -= dt) > 0) return;
    if (T.vyb === null) { const dob = this.rnd() < [0.45, 0.72, 0.92][G.set.chytri], L = T.nab.flatMap((k) => k.kam.map((id) => ({ c: k.i, id, x: R.cenaMista(G.vez, id, k.m) }))).sort((a, q) => q.x - a.x), v = dob ? L[0] : L[Math.floor(this.rnd() * L.length)]; this.m[b.id] = v; this.t[b.id] = 1500 * ch; this.h.prikaz(b.id, { k: 'vyber', c: v.c }); return; }
    const v = this.m[b.id], k = T.nab.find((x) => x.i === (v && v.c)) || T.nab.find((x) => x.i === T.vyb); this.h.prikaz(b.id, { k: 'postav', c: k.i, id: v && k.i === v.c && k.kam.includes(v.id) ? v.id : k.tip });
  }
  cena(V, id, m, zly) { const x = R.cenaMista(V, id, m); return zly ? -x * 0.6 + this.rnd() * 22 : x + this.rnd() * 9; }
  hraj(id) {
    const V = this.h.verejne(), me = this.h.tajne(id), ja = V.P.find((p) => p.id === id), r = this.rnd, go = (k, x) => this.h.prikaz(id, { k, ...x }), druzi = V.P.filter((p) => p.id !== id), zly = me.role === 'saboter', obs = {}; for (const [k, d] of Object.entries(V.V)) obs[k] = { m: d[0], ceka: d[2] };
    if (V.ph === 'zadani') return go('hotovo', {}); if (/^sazka/.test(V.ph)) { if (me.saz[V.vl]) return 0; const n = Object.keys(V.V).length, sila = Object.entries(V.V).reduce((a, [k, d]) => a + (MISTA[k].y < 2 ? MAT[d[0]].pev : 0), 0) / Math.max(1, n); return go('sazka', { v: r() < (sila > 16 ? 0.68 : 0.42) - V.vl * 0.08 ? 'ustoji' : 'spadne' }); }
    if (V.ph === 'zasah') { if (me.zas && !me.zas.v) go('zasah', { v: me.zas.ma ? (zly ? (r() < 0.85 ? 'povolit' : 'zpevnit') : r() < 0.85 ? 'zpevnit' : 'povolit') : r() < 0.6 ? 'ano' : 'ne' }); return 0; }
    if (V.ph === 'komise') { if (me.hlas || V.set.mod !== 'chaos') return 0; const fok = V.kon && V.kon.id && V.V[V.kon.id], pod = fok ? druzi.find((p) => p.s === fok[1]) : null; return go('hlas', { v: r() < 0.22 ? 'nikdo' : pod && !zly && r() < 0.6 ? pod.id : druzi[Math.floor(r() * 3)].id }); }
    if (V.ph === 'obchod') {
      const nab = me.off.find((o) => o.ko === id); if (nab) { const mam = me.inv.some((c) => c[1] === nab.chce), lepsi = MAT[nab.m].pev + MAT[nab.m].stab >= MAT[nab.chce].pev + MAT[nab.chce].stab - 25; return go('odpoved', { o: nab.i, ano: mam && (lepsi || r() < 0.45) }); }
      const spat = me.inv.find((c) => ['pruzina', 'kapsle', 'sklo'].includes(c[1])); if (r() < 0.16) return go('bublina', { b: me.inv.some((c) => c[1] === 'srouby') ? (r() < 0.5 ? 'ocel' : 'podezrely') : 'srouby' }); if (spat && !zly && r() < 0.5) return go('dobedny', { c: spat[0] }); if (!me.vzal && V.bedna.length && r() < 0.45) { const k = V.bedna.filter((q) => !['pruzina', 'kapsle'].includes(q[1])); if (k.length) return go('zbedny', { c: k[Math.floor(r() * k.length)][0] }); }
      if (me.inv.length && !me.off.length && r() < 0.6) { const c = me.inv[Math.floor(r() * me.inv.length)], q = druzi[Math.floor(r() * 3)], chci = ['ocel', 'srouby', 'guma', 'beton', 'drevo'].filter((m) => m !== c[1]); return go('nabidka', { c: c[0], ko: q.id, chce: me.inv.length > 5 && r() < 0.35 ? '' : chci[Math.floor(r() * chci.length)] }); } return 0;
    }
    if (V.ph === 'stavba') {
      const c = V.cek.find((x) => x.p !== id); if (c && me.veto && !zly) { const s = MISTA[c.id]; if (((c.m === 'beton' && s.y >= 2) || (c.m === 'kapsle') || (c.m === 'pruzina' && s.y < 2)) && r() < 0.6) return go('veto', { i: c.i }); }
      if (!me.tahy || !me.inv.length) { const z = me.inv.find((k) => R.nosny(k[1])); if (z && r() < 0.7) return go('dobedny', { c: z[0] }); return 0; } let nej = null; for (const k of me.inv) for (const s of Object.keys(MISTA)) { if (R.lzeSem(obs, s, k[1], MAT)) continue; const x = this.cena(V.V, s, k[1], zly && r() < 0.6); if (!nej || x > nej.x) nej = { x, c: k[0], id: s }; } if (nej) return go('poloz', { c: nej.c, id: nej.id }); return 0;
    }
    if (V.ph === 'kontrola') { if (me.um) return 0; const D = Object.keys(V.V).filter((k) => MISTA[k].t === 'P').sort((a, b) => MISTA[a].y - MISTA[b].y || MAT[V.V[a][0]].pev - MAT[V.V[b][0]].pev); if (!D.length) return 0; if (me.role === 'architekt') { const zl = Object.entries(V.V).find(([k, d]) => (d[0] === 'beton' && MISTA[k].y >= 2) || d[0] === 'kapsle' || d[0] === 'pruzina') || Object.entries(V.V).find(([k]) => MISTA[k].y === V.vys - 1); if (!zl) return 0; const bez = { ...obs }; delete bez[zl[0]]; const m = zl[1][0], kam = Object.keys(MISTA).filter((s) => s !== zl[0] && !R.lzeSem(bez, s, m, MAT)).sort((a, b) => MISTA[a].y - MISTA[b].y)[0]; return go('schopnost', { id: zl[0], kam: m === 'kapsle' || !kam ? 'kos' : kam }); } return go('schopnost', { id: D[Math.floor(r() * Math.min(3, D.length))] }); }
    return 0;
  }
}
