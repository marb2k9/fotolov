// Deterministický výpočet tří vln. Stejná věž = vždycky stejný výsledek.
// Každý díl má pevnost a v každé vlně napětí. Když je napětí větší, díl praskne. Co přijde o podporu, spadne.
import * as R from '../rules/index.js';
const { MAT, MISTA, SILA: K, mid, SL, SLOUPY, TRAMY } = R, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const nah = (s) => { let x = s % 2147483647 || 1; return () => ((x = (x * 48271) % 2147483647) / 2147483647); };
export const uleva = (skore) => clamp(skore.reduce((a, b) => a + b, 0) * K.ulevaK, K.ulevaMin, K.ulevaMax);
const stabil = (d, y) => { const m = MAT[d.m], s = m.stabNahore !== undefined && y >= 2 ? m.stabNahore : m.stab; return d.vada && s > 0 ? s * K.vadaStab : s; };
export function pevnost(V, id, usl = {}) { // usl = { oslabeno: {id: -25} } po výbuchu kapsle
  const d = V[id], m = MAT[d.m]; let p = m.pev * (d.vada ? K.vada : 1); for (const j of R.spoje(id)) { const s = V[j]; if (s && s.m === 'srouby') p += K.srouby; }
  const S = V.$ || {}; for (const j of R.spoje(id)) { const s = S[j]; if (s) { if (s.zp) p += K.mechanik; if (s.po) p += K.saboter * s.po; } } return p + (d.hr ? K.stavitel : 0) + (d.za || 0) + (usl[id] || 0);
}
export function zatizeni(V, ul, vlna, stoji) { // vrátí { id: napětí }
  const ids = Object.keys(V).filter((k) => k !== '$' && stoji.has(k)), hm = (f) => ids.reduce((a, k) => a + (f(MISTA[k], k) ? MAT[V[k].m].hm : 0), 0), o = {};
  for (let y = 0; y < R.PATER; y++) {
    const P = SL.filter((c) => stoji.has(mid(y, 'P', c))); const vlevo = hm((s) => s.y >= y && s.c === 'L'), vpravo = hm((s) => s.y >= y && s.c === 'R'), beton = ids.filter((k) => MISTA[k].y >= Math.max(2, y) && V[k].m === 'beton').length, stab = ids.reduce((a, k) => a + (MISTA[k].y === y ? stabil(V[k], y) : 0), 0);
    const mom = Math.max(0, Math.abs(vlevo - vpravo) * K.moment + beton * K.beton - stab * K.stab), nad = hm((s) => s.y > y) + (vlna === 'zatez' ? K.slon : 0), tl = ids.reduce((a, k) => a + (MISTA[k].y === y ? MAT[V[k].m].tlum : 0), 0), jen1 = P.length === 1 && hm((s) => s.y > y) > 0 ? 8 : 0;
    for (const k of ids) { const s = MISTA[k]; if (s.y !== y || s.t === 'J') continue;
      let nes = P.length ? nad / P.length : 0; if (s.t === 'B') nes = SLOUPY[s.c].reduce((a, c) => a + (!stoji.has(mid(y, 'P', c)) && stoji.has(mid(y + 1, 'P', c)) ? hm((q) => q.y > y && q.c === c) + (vlna === 'zatez' ? K.slon / 3 : 0) : 0), 0) + 1;
      o[k] = Math.max(0, (vlna === 'vitr' ? K.vitr[0] + y * K.vitr[1] + mom : vlna === 'zatez' ? nes * K.zatez[0] + mom * K.zatez[1] : K.otres[0] + nes * K.otres[1] + mom - tl * K.tlum) + jen1 - ul) * (s.t === 'B' ? 0.72 : 1); }
  } return o;
}
// co ztratilo podporu: sloup bez sloupu nebo trámu pod sebou, trám bez sloupu, spoj bez sousedů
export function bezPodpory(V, stoji) {
  const pryc = [], S = new Set(stoji); let zm = true; const je = (x) => S.has(x);
  while (zm) { zm = false; for (const k of [...S]) { const s = MISTA[k]; let ok = true;
    if (s.t === 'P' && s.y > 0) ok = je(mid(s.y - 1, 'P', s.c)) || TRAMY[s.c].some((b) => je(mid(s.y - 1, 'B', b)) && SLOUPY[b].some((c) => je(mid(s.y - 1, 'P', c))));
    if (s.t === 'B') ok = SLOUPY[s.c].some((c) => je(mid(s.y, 'P', c))); if (s.t === 'J') ok = je(mid(s.y, 'P', s.c)) || TRAMY[s.c].some((b) => je(mid(s.y, 'B', b)));
    if (!ok) { S.delete(k); pryc.push(k); zm = true; } } } return pryc;
}
export function simuluj(V, ul, seed) {
  const rnd = nah(seed), stoji = new Set(Object.keys(V).filter((k) => k !== '$')), vys0 = vyskaStoji(stoji), usl = {}, waves = []; let fokus = null, nejvic = { k: null, r: 0 }, padlo = 0, prvni = null; const pil0 = [...stoji].filter((k) => MISTA[k].t === 'P').length, zlom = new Set();
  for (const w of R.PORADI_VLN) {
    const ev = [], smer = rnd() < 0.5 ? -1 : 1; let t = 1500, max = 0;
    for (let kolo = 0; kolo < 5; kolo++) {
      const z = zatizeni(V, ul, w, stoji), L = []; for (const [k, n] of Object.entries(z)) { const p = Math.max(1, pevnost(V, k, usl)), r = n / p; if (kolo === 0) { max = Math.max(max, r); if (r > nejvic.r) nejvic = { k, r, w }; if (r > 0.7 && r <= 1) ev.push({ id: k, e: 'vrz', t: Math.round(900 + rnd() * 3200) }); } if (r > 1) L.push([k, r]); }
      if (!L.length) break; L.sort((a, b) => b[1] - a[1]);
      // naráz praskne nejvýš pár nejhorších, zbytek se přepočítá po přesunu zátěže
      for (const [k, r] of L.slice(0, 2)) { const cas = Math.round(t + rnd() * 500 + (kolo ? 0 : 1600 / Math.min(3, r))); ev.push({ id: k, e: V[k].m === 'kapsle' ? 'bum' : 'prask', t: cas }); stoji.delete(k); zlom.add(k); if (MISTA[k].t === 'P') padlo++; if (!prvni) { prvni = k; fokus = { id: k, w, t: cas }; }
        if (V[k].m === 'kapsle') for (const q of Object.keys(V)) { if (q === '$' || !stoji.has(q)) continue; const a = MISTA[k], b = MISTA[q]; if (Math.abs(a.y - b.y) <= 1 && (a.c === b.c || a.t === 'B' || b.t === 'B')) usl[q] = (usl[q] || 0) + K.vybuch; } }
      // kapsle ve spoji bouchne, když je vedle velké napětí
      for (const q of [...stoji]) if (MISTA[q].t === 'J' && V[q].m === 'kapsle' && L.some(([k]) => R.spoje(k).includes(q))) { ev.push({ id: q, e: 'bum', t: Math.round(t + 250) }); stoji.delete(q); for (const k of Object.keys(z)) if (stoji.has(k) && R.spoje(k).includes(q)) usl[k] = (usl[k] || 0) + K.vybuch; }
      const posl = Math.max(...ev.filter((e) => e.e !== 'vrz').map((e) => e.t)); for (const k of bezPodpory(V, stoji)) { stoji.delete(k); if (MISTA[k].t === 'P') padlo++; ev.push({ id: k, e: 'pad', t: posl + 120 + Math.round(MISTA[k].y * 60 + rnd() * 160) }); } t = posl + 650;
    }
    ev.sort((a, b) => a.t - b.t); waves.push({ w, smer, sila: Math.round(Math.min(1.6, max) * 100) / 100, ev, spadlo: ev.some((e) => e.e !== 'vrz'), zbylo: vyskaStoji(stoji) });
  }
  const vys = vyskaStoji(stoji), slo = vys0 >= R.CIL; const vysledek = padlo === 0 && slo ? 'perfekt' : pil0 && vys >= Math.max(1, Math.ceil(vys0 / 2)) && padlo <= pil0 / 2 ? 'cast' : 'kolaps';
  return { vysledek: pil0 ? vysledek : 'kolaps', vys0, vys, seed, fokus: fokus || { id: nejvic.k, w: nejvic.w || 'zatez', t: 3000, drzi: true }, waves, zlom: [...zlom], stoji: [...stoji], nejvic: Math.round(nejvic.r * 100) / 100 };
}
const vyskaStoji = (S) => { let v = 0; for (let y = 0; y < R.PATER; y++) if (SL.some((c) => S.has(mid(y, 'P', c)))) v = y + 1; else break; return v; };
