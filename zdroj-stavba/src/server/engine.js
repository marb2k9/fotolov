// Rozhodčí hry. Jediné místo, kde se mění stav. Neví nic o obrazovce ani o síti.
// Ven jde jen verejne() a tajne(hráč). Vady, role a sabotáže jsou veřejné až ve výsledcích.
import * as R from '../rules/index.js';
import { schopnosti } from './schopnosti.js';
import { simuluj, uleva, bezPodpory } from './simulace.js';
const { MAT, MISTA } = R, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), own = (o, k) => Object.prototype.hasOwnProperty.call(o, k), LET = 'ABCDEFGHJKLMNPRSTUVXYZ';
const SAZKA = (i) => 'sazka' + i, jeSazka = (ph) => /^sazka\d$/.test(ph), jeVlna = (ph) => /^vlna\d$/.test(ph);
export const cisloVlny = (ph) => +ph.slice(-1);
export const BOTI = [{ nm: 'Marbí', av: 'marbi' }, { nm: 'Béďa', av: 'medved' }, { nm: 'Líza', av: 'liska' }];

export class Hra {
  constructor(saved, { rnd = Math.random, ven = () => {}, set = {}, pritomen = () => true } = {}) {
    Object.assign(this, { rnd, ven, pritomen, bezPodpory }); // ven(událost) = animace a zvuky; pritomen(hráč) = má připojený telefon
    this.G = saved || { code: Array.from({ length: 4 }, () => LET[Math.floor(rnd() * LET.length)]).join(''), ph: 'lobby', left: 0, dur: 0, pz: false, set: { ...R.NASTAVENI, ...set }, P: {}, boss: null, vez: {}, cek: [], bedna: [], off: [], cid: 1, poradi: 0, str: 0, sim: null, zasahy: [], vysl: null, hist: [], tah: null }; const S = this.G.set; if (S.cas === undefined) S.mod = R.NASTAVENI.mod; /* nastavení z doby před jednoduchou hrou */ if (!R.casOk(S.cas)) S.cas = R.NASTAVENI.cas; if (!R.casOk(S.casF)) S.casF = R.NASTAVENI.casF; this.dirty = true;
  }
  hraci() { return Object.values(this.G.P).sort((a, b) => a.seat - b.seat); }
  kdo(id) { return own(this.G.P, id) ? this.G.P[id] : null; }
  vyber(a) { return a[Math.floor(this.rnd() * a.length)]; }
  michej(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  ev(t, x = {}) { this.dirty = true; this.ven({ t, ...x }); }
  vzkaz(p, k, x = {}) { p.ln = (p.ln || 0) + 1; p.log.push({ i: p.ln, k, ...x }); if (p.log.length > 6) p.log.shift(); this.dirty = true; }
  body(p, x, druh) { p.pts += x; p.rp[druh] = (p.rp[druh] || 0) + x; return x; }

  // ---------- hráči ----------
  pripoj({ id, nm, av, lv, bot }) {
    const G = this.G; let p = this.kdo(id);
    if (!p) {
      const obs = this.hraci().map((x) => x.seat), B = this.hraci().filter((x) => x.bot).pop() || this.hraci().find((x) => !x.bot && !this.pritomen(x)); let seat = [0, 1, 2, 3].find((i) => !obs.includes(i));
      if (seat === undefined && !bot && B) { if (G.ph === 'lobby' || G.ph === 'konec') { seat = B.seat; this.odpoj(B.id); } else return this.prevezmi(B, { id, nm, av, lv }); }
      if (seat === undefined) return null; p = G.P[id] = { id, seat, bot: !!bot, n: G.poradi++, a: 0, log: [] }; this.cisty(p); this.ev('join', { p: id });
    }
    if (nm !== undefined && (p.nm !== nm || p.av !== av || p.lv !== lv)) { p.nm = nm; p.av = av; p.lv = lv; this.dirty = true; } return p;
  }
  cisty(p) { Object.assign(p, { pts: 0, inv: [], role: null, tahy: R.TAHU, veto: 1, vzal: 0, um: false, sken: null, hot: false, ok: false, bub: null, bubP: 0, mg: null, zas: null, saz: {}, hlas: null, rp: {}, log: [], st: { dil: 0, vym: 0, dar: 0, veto: 0, saz: 0, mini: 0, zlom: 0 } }); }
  prevezmi(b, { id, nm, av, lv }) { this.G = JSON.parse(JSON.stringify(this.G).split(JSON.stringify(b.id)).join(JSON.stringify(id))); const p = this.G.P[id]; Object.assign(p, { nm, av, lv, bot: false, ok: false, hot: false, a: 0, n: this.G.poradi++ }); this.ev('join', { p: id }); return p; }
  // vedoucí vyhodí hráče: v úvodu se místo uvolní, v rozehrané hře za něj pokračuje počítač se vším, co měl
  vyhod(id) {
    const G = this.G, p = this.kdo(id), nm = p && p.nm; if (!p) return 'neni'; let za = ''; if (G.ph === 'lobby' || G.ph === 'konec') this.odpoj(id);
    else { const d = p.bot ? null : BOTI.find((b) => !this.kdo('bot-' + b.av)); if (!d) return 'neni'; this.prevezmi(p, { id: 'bot-' + d.av, nm: d.nm, av: d.av, lv: 1 }); Object.assign(this.kdo('bot-' + d.av), { bot: true, ok: true }); za = d.nm; }
    this.ev('vyhozen', { p: id, nm, za, bot: id.startsWith('bot-') }); return null;
  }
  odpoj(id) { delete this.G.P[id]; this.dirty = true; }
  lide() { return this.hraci().filter((p) => !p.bot && this.pritomen(p)); }

  // ---------- průběh ----------
  faze(ph, ms) { this.G.ph = ph; this.G.dur = this.G.left = ms; for (const p of this.hraci()) p.hot = false; this.ev('faze', { ph }); }
  start() {
    const G = this.G; if ((G.ph !== 'lobby' && G.ph !== 'konec') || this.hraci().length !== R.MIST) return; Object.assign(G, { vez: {}, cek: [], bedna: [], off: [], sim: null, zasahy: [], vysl: null, pz: false, str: 0, tah: null }); this.hraci().forEach((p) => { this.cisty(p); p.ok = p.bot; }); this.rozdej(); this.faze('pravidla', R.START);
  }
  kus(m, vada = false) { return { i: this.G.cid++, m, vada }; }
  rozdej() {
    if (R.snadna(this.G.set)) return; // žádné role ani díly do zásoby
    const G = this.G, H = this.hraci(), ch = G.set.mod === 'chaos'; let x = this.rnd(), sab = 0; for (const [n, s] of R.MODY[G.set.mod].sab) { if ((x -= s) < 0) { sab = n; break; } }
    const kdo = this.michej(H), role = this.michej(R.POMOCNE); kdo.forEach((p, i) => { p.role = i < sab ? 'saboter' : role[i - sab]; });
    // materiál: celkem dost nosných dílů na cíl, zbytek náhoda. Kapsle jen v Chaosu, jinak místo ní dřevo.
    const zaklad = ['drevo', 'drevo', 'drevo', 'drevo', 'drevo', 'ocel', 'ocel', 'beton', 'guma', 'srouby', 'srouby'], E = Object.entries(MAT), suma = E.reduce((a, [, m]) => a + m.vaha, 0), nahodny = () => { let v = this.rnd() * suma; for (const [k, m] of E) if ((v -= m.vaha) < 0) return m.chaos && !ch ? 'drevo' : k; return 'drevo'; };
    const vse = this.michej([...zaklad, ...Array.from({ length: R.KUSU * H.length - zaklad.length }, nahodny)]).map((m) => this.kus(m)); this.michej(vse.filter((k) => MAT[k.m].vada)).slice(0, ch ? 1 : 2).forEach((k) => { k.vada = true; }); H.forEach((p, i) => { p.inv = vse.slice(i * R.KUSU, (i + 1) * R.KUSU); });
    for (const p of H) if (p.role === 'saboter') { const k = p.inv.find((q) => MAT[q.m].vada) || p.inv[0]; if (!MAT[k.m].vada) k.m = 'drevo'; k.vada = true; k.vim = p.id; } G.bedna = [this.kus(this.vyber(['drevo', 'srouby', 'guma'])), this.kus(nahodny())];
  }
  skore() { return this.hraci().map((p) => (p.mg ? p.mg.b || 0 : 0)); }
  dal() {
    const G = this.G, ph = G.ph, F = R.FAZE;
    if (ph === 'pravidla') { if (R.snadna(G.set)) this.zacniTahy(); else this.faze('zadani', F.zadani); } else if (ph === 'zadani') this.faze('obchod', R.ms(G.set.casF)); else if (ph === 'tahy') { if (G.tah && !G.tah.hot) this.zaHrace(); }
    else if (ph === 'obchod') { G.off = []; this.faze('stavba', R.ms(G.set.casF)); }
    else if (ph === 'stavba') this.konecStavby(); else if (ph === 'kontrola') this.minihry(); else if (ph === 'minihra') { this.vyhodnotMini(); if (G.set.mod === 'chaos') { this.zasahy(); this.faze('zasah', F.zasah); } else this.spocti(); }
    else if (ph === 'zasah') { this.provedZasahy(); this.spocti(); }
    else if (jeSazka(ph)) this.faze('vlna' + cisloVlny(ph), F.vlna);
    else if (jeVlna(ph)) { const i = cisloVlny(ph), w = G.sim.waves[i]; for (const p of this.hraci()) if (p.saz[i] && (p.saz[i] === 'spadne') === w.spadlo) { this.body(p, R.BODY.sazka, 'sazka'); p.st.saz++; this.vzkaz(p, 'sazka', { b: R.BODY.sazka }); } const konec = !w.zbylo || i === 2; if (konec) this.faze('komise', G.set.mod === 'chaos' ? F.komise : F.komiseR); else this.faze(SAZKA(i + 1), F.sazka); }
    else if (ph === 'komise') this.vysledky();
  }
  konecStavby() {
    const G = this.G; for (const c of G.cek.slice()) this.schval(c); for (const p of this.hraci()) { // pojistka za toho, kdo nehrál
      if (p.tahy === R.TAHU && !p.bot) { const k = p.inv.find((q) => MAT[q.m].kam.includes('P') && q.m !== 'kapsle'); const id = k && Object.keys(MISTA).find((s) => MISTA[s].t === 'P' && !R.lzeSem(G.vez, s, k.m, MAT)); if (id) { p.inv.splice(p.inv.indexOf(k), 1); G.vez[id] = { m: k.m, vada: k.vada, p: p.id }; p.tahy--; p.st.dil++; this.body(p, R.BODY.dil, 'dil'); this.ev('polozil', { p: p.id, id, m: k.m, sam: true }); } }
      const z = p.inv.filter((k) => R.nosny(k.m)); if (z.length) { this.body(p, z.length * R.BODY.zbytek, 'zbytek'); this.vzkaz(p, 'zbytek', { n: z.length, b: z.length * R.BODY.zbytek }); } G.bedna.push(...p.inv); p.inv = []; }
    this.faze('kontrola', R.FAZE.kontrola);
  }
  // ---------- jednoduchá hra: staví se po jednom ----------
  zacniTahy() { const G = this.G; G.zac = Math.floor(this.rnd() * R.MIST); G.ct = 0; this.faze('tahy', R.ms(G.set.cas)); this.dalsiTah(); }
  dalsiTah() {
    const G = this.G, H = this.hraci(), n = G.ct++; if (n >= H.length * R.TAHU) { G.tah = null; return this.minihry(); }
    const nab = this.nabidniDily(); if (!nab.length) { G.tah = null; return this.minihry(); } this.tahni(H[(G.zac + n) % H.length], n, nab);
  }
  tahni(p, n, nab) { const G = this.G; G.tah = { p: p.id, n, nab, vyb: null, hot: false, po: 0 }; G.dur = G.left = R.ms(G.set.cas); this.ev('tah', { p: p.id }); }
  kam(m) { return Object.keys(MISTA).filter((s) => !R.lzeSem(this.G.vez, s, m, MAT)); }
  nabidniDily() { // tři různé díly, aspoň jeden pořádný. Ke každému tři místa: nejlepší a dvě jiná.
    const jde = Object.entries(MAT).filter(([k, m]) => !m.chaos && this.kam(k).length), los = (L) => { let v = this.rnd() * L.reduce((a, [, m]) => a + m.vaha, 0); for (const e of L) if ((v -= e[1].vaha) < 0) return e[0]; return L.length ? L[L.length - 1][0] : null; }, out = [];
    const prvni = los(jde.filter(([k]) => ['drevo', 'ocel', 'beton'].includes(k) && (k !== 'beton' || this.kam(k).some((s) => MISTA[s].y < 2)))); if (prvni) out.push(prvni); while (out.length < R.TAH.dilu) { const k = los(jde.filter(([x]) => !out.includes(x))); if (!k) break; out.push(k); }
    return this.michej(out).map((m) => this.mista({ i: this.G.cid++, m }));
  }
  mista(k, krome) { const V = this.G.vez, L = this.kam(k.m).sort((a, b) => R.cenaMista(V, b, k.m) - R.cenaMista(V, a, k.m)), J = L.filter((s) => s !== krome), X = J.length ? J : L, nej = X[0]; return { ...k, tip: nej, kam: [nej, ...this.michej(X.slice(1)).slice(0, R.TAH.mist - 1)].sort((a, b) => MISTA[b].y - MISTA[a].y || Object.keys(MISTA).indexOf(a) - Object.keys(MISTA).indexOf(b)) }; }
  postav(p, k, id, sam) { const G = this.G; G.tah.hot = true; G.tah.vyb = k.i; p.tahy--; G.vez[id] = { m: k.m, vada: false, p: p.id, ceka: true }; G.cek.push({ i: G.cid++, id, m: k.m, p: p.id, ms: R.LHUTA }); this.ev('poklada', { p: p.id, id, m: k.m, sam }); }
  zaHrace() { const t = this.G.tah, p = this.kdo(t.p), k = t.nab.find((x) => x.i === t.vyb) || t.nab.slice().sort((a, b) => R.cenaMista(this.G.vez, b.tip, b.m) - R.cenaMista(this.G.vez, a.tip, a.m))[0]; if (p) this.postav(p, k, k.tip, true); }
  bezCasu() { return this.G.dur >= R.CAS.neomezene; }
  tikTah(dt) {
    const G = this.G, t = G.tah; if (!t) return this.minihry(); if (G.cek.length) { for (const c of G.cek.slice()) if ((c.ms -= dt) <= 0) { this.schval(c); t.po = R.TAH.po; } return; }
    if (t.hot) { if ((t.po -= dt) <= 0) this.dalsiTah(); return; } if (!this.bezCasu() && (G.left -= dt) <= 0) { G.left = 0; this.zaHrace(); }
  }
  schval(c) { const G = this.G, p = this.kdo(c.p); G.cek = G.cek.filter((x) => x !== c); const d = G.vez[c.id]; if (!d) return; delete d.ceka; if (p) { p.st.dil++; let b = this.body(p, R.BODY.dil, 'dil'); if (d.m === 'sklo') b += this.body(p, R.BODY.sklo, 'dil'); this.vzkaz(p, 'stoji', { b }); } this.ev('zamknul', { id: c.id, p: c.p, m: d.m }); }
  minihry() { const ids = Object.keys(R.MINIHRY); let L = this.michej(ids); this.hraci().forEach((p, i) => { p.mg = { g: L[i % L.length], s: Math.floor(this.rnd() * 1e6), v: 0, b: 0 }; }); this.faze('minihra', R.MINI.ready + R.MINI.hra + R.MINI.po); }
  vyhodnotMini() { for (const p of this.hraci()) { const d = R.MINIHRY[p.mg.g], [a, c] = d.meze[p.lv]; p.mg.r = p.mg.v >= c ? 2 : p.mg.v >= a ? 1 : 0; p.mg.b = p.mg.r === 2 ? R.BODY.mini : p.mg.r ? R.BODY.miniPul : d.minus && p.mg.v < 0 ? R.BODY.miniMinus : 0; if (p.mg.b) this.body(p, p.mg.b, 'mini'); p.st.mini += p.mg.r; } }
  zasahy() { const H = this.hraci(), S = H.filter((p) => p.role === 'saboter'), vyv = S.length ? S : [this.vyber(H)]; H.forEach((p) => { p.zas = { ma: vyv.includes(p), v: null }; }); }
  provedZasahy() {
    const G = this.G, V = G.vez; for (const p of this.hraci()) { if (!p.zas || !p.zas.ma || !p.zas.v) continue; const nej = Object.keys(V).filter((k) => k !== '$' && MISTA[k].t === 'P').sort((a, b) => MISTA[a].y - MISTA[b].y || MAT[V[a].m].pev - MAT[V[b].m].pev)[0]; if (!nej) continue; const d = V[nej], q = p.zas.v === 'zpevnit' ? R.SILA.zasahPlus : R.SILA.zasahMinus; d.za = (d.za || 0) + q; G.zasahy.push({ r: p.zas.v === 'zpevnit' ? 'zpevnil' : 'povolil', p: p.id, id: nej }); }
  }
  spocti() { const G = this.G; G.seed = Math.floor(this.rnd() * 1e6) + 1; G.sim = simuluj(G.vez, uleva(this.skore()) + (R.snadna(G.set) ? R.SILA.snadna : 0), G.seed); this.faze(SAZKA(0), R.FAZE.sazka); }
  vysledky() {
    const G = this.G, H = this.hraci(), S = G.sim, sab = H.filter((p) => p.role === 'saboter'), B = R.BODY, zl = G.zasahy.some((z) => z.r === 'saboter' || z.r === 'povolil') || Object.entries(G.vez).some(([k, d]) => k !== '$' && d.vada && this.kdo(d.p) && this.kdo(d.p).role === 'saboter');
    for (const p of H) { if (p.role !== 'saboter') { const b = S.vysledek === 'perfekt' ? B.perfekt : S.vysledek === 'cast' ? B.cast : 0; if (b) this.body(p, b, 'vez'); } else if (S.vysledek === 'kolaps' && zl) this.body(p, B.kolaps, 'kolaps');
      if (G.set.mod === 'chaos' && p.hlas) { if (p.hlas === 'nikdo') { if (!sab.length) this.body(p, B.cista, 'hlas'); } else if (p.role !== 'saboter' && sab.some((s) => s.id === p.hlas)) this.body(p, B.odhalil, 'hlas'); } p.st.zlom = S.zlom.filter((k) => G.vez[k] && G.vez[k].p === p.id).length; }
    // záchrana: spočítat věž znovu bez zásahu. Když by dopadla hůř, zásah ji zachránil.
    const rad = { kolaps: 0, cast: 1, perfekt: 2 }; for (const z of G.zasahy) { if (!['mechanik', 'architekt', 'stavitel'].includes(z.r)) continue; const V = z.r === 'architekt' ? { ...z.pred } : JSON.parse(JSON.stringify(G.vez)); if (z.r === 'mechanik' && V.$ && V.$[z.id]) delete V.$[z.id].zp; if (z.r === 'stavitel' && V[z.id]) delete V[z.id].hr; if (z.r === 'architekt') V.$ = G.vez.$; const q = simuluj(V, uleva(this.skore()), G.seed); if (rad[q.vysledek] < rad[S.vysledek] || (S.vysledek !== 'kolaps' && q.zlom.length > S.zlom.length + 1)) { z.zachranil = true; const p = this.kdo(z.p); if (p) this.body(p, B.zachrana, 'zachrana'); } }
    G.zasahy.forEach((z) => { delete z.pred; }); H.forEach((p) => { p.pts = Math.max(0, p.pts); });
    const nej = (f) => { const m = Math.max(...H.map(f)); return m > 0 ? H.find((p) => f(p) === m).id : null; }; G.vysl = { role: H.map((p) => [p.id, p.role]), vady: Object.entries(G.vez).filter(([k, d]) => k !== '$' && d.vada).map(([k, d]) => ({ id: k, p: d.p })), zasahy: G.zasahy, hlasy: H.map((p) => [p.id, p.hlas]), por: H.slice().sort((a, b) => b.pts - a.pts).map((p) => p.id), rp: H.map((p) => [p.id, { ...p.rp }]),
      tit: [['Nejlepší stavitel', nej((p) => p.st.dil * 2 - p.st.zlom)], ['Nejlepší obchodník', nej((p) => p.st.vym + p.st.dar)], ['Nejlepší stratég', nej((p) => p.st.saz * 2 + p.st.mini)], ['Nejlepší sabotér', sab.length && S.vysledek !== 'perfekt' ? sab[0].id : null], ['Největší smolař', nej((p) => p.st.zlom)]].filter(([, x]) => x) };
    G.hist.unshift({ v: S.vysledek, w: G.vysl.por[0] }); G.hist.length = Math.min(8, G.hist.length); this.faze('konec', 0);
  }
  pripraveni() { const on = this.lide(); return on.length > 0 && on.every((p) => p.ok); }
  tik(dt) {
    const G = this.G; if (G.pz || G.ph === 'lobby' || G.ph === 'konec') return;
    if (G.ph === 'pravidla') { if (!this.pripraveni()) { G.left = R.START; return; } if (G.left === R.START) this.ev('pripraveni'); }
    for (const p of this.hraci()) { if (p.bub && (p.bub.ms -= dt) <= 0) { p.bub = null; this.dirty = true; } if (p.bubP > 0) p.bubP -= dt; }
    if (G.ph === 'tahy') return this.tikTah(dt);
    if (G.ph === 'obchod') { const n = G.off.length; G.off = G.off.filter((o) => (o.ms -= dt) > 0 || (this.kdo(o.od) && this.vzkaz(this.kdo(o.od), 'bezodp', { kdo: o.ko }), false)); if (n !== G.off.length) this.dirty = true; }
    if (G.ph === 'stavba') { for (const c of G.cek.slice()) if ((c.ms -= dt) <= 0) this.schval(c); const H = this.hraci(); const hot = (p) => !p.inv.length || p.hot || (!p.tahy && (p.bot || !this.pritomen(p) || !p.inv.some((k) => R.nosny(k.m)))); if (!G.cek.length && G.left > 2500 && H.every(hot)) G.left = 2500; /* kdo ještě drží zbytky, má čas je hodit do bedny */ }
    // když mají všichni lidé hotovo, nečeká se
    if (['zadani', 'obchod', 'stavba', 'kontrola', 'zasah', 'komise'].includes(G.ph) || jeSazka(G.ph)) { const L = this.lide(); if (L.length && L.every((p) => p.hot) && G.left > 1500 && !G.cek.length && !(G.ph === 'stavba' && this.hraci().some((p) => p.bot && p.tahy && p.inv.length))) { G.left = 1500; this.dirty = true; } }
    if (this.bezCasu() && G.left > 3000) return; // bez omezení: čeká se, až budou mít všichni hotovo
    if ((G.left -= dt) <= 0) { G.left = 0; this.dal(); }
  }

  // ---------- příkazy ----------
  prikaz(id, e) { const p = this.kdo(id); if (!p || !e || typeof e.k !== 'string') return 'kdo'; const why = own(PRIKAZY, e.k) ? PRIKAZY[e.k](this, p, e) : 'nic'; if (why && e.k !== 'mini') this.vzkaz(p, 'ne', typeof why === 'string' ? { why } : why); return why || null; }
  // ---------- co kdo smí vidět ----------
  verejne(extra = {}) {
    const G = this.G, kon = G.ph === 'konec', V = {}; for (const [k, d] of Object.entries(G.vez)) if (k !== '$') V[k] = [d.m, this.kdo(d.p) ? this.kdo(d.p).seat : 0, d.ceka ? 1 : 0];
    return { ph: G.ph, rem: Math.round(G.left), dur: G.dur, pz: G.pz, set: { ...G.set, vyhra: !G.set.tajna || kon ? G.set.vyhra : '' }, str: G.ph === 'pravidla' ? G.str : undefined, V, cek: G.cek.map((c) => ({ i: c.i, id: c.id, m: c.m, p: c.p, ms: Math.round(c.ms) })), bedna: G.ph === 'obchod' ? G.bedna.map((k) => [k.i, k.m]) : G.bedna.length, vys: R.vyska(G.vez), tah: G.ph === 'tahy' && G.tah ? { p: G.tah.p, n: G.tah.n, hot: G.tah.hot, vyb: G.tah.vyb, nab: G.tah.nab.map((k) => [k.i, k.m, k.kam, k.tip]) } : undefined, dalsi: G.ph === 'tahy' && G.ct < this.hraci().length * R.TAHU ? this.hraci()[(G.zac + G.ct) % this.hraci().length].id : undefined, vl: jeSazka(G.ph) || jeVlna(G.ph) ? cisloVlny(G.ph) : undefined, kon: G.sim && (G.ph === 'komise' || kon) ? { v: G.sim.vysledek, id: G.sim.fokus.id, drzi: !!G.sim.fokus.drzi, w: G.sim.fokus.w } : undefined, vysl: kon ? G.vysl : undefined,
      P: this.hraci().map((p) => ({ id: p.id, nm: p.nm, av: p.av, lv: p.lv, s: p.seat, bot: p.bot, n: p.inv.length, t: p.tahy, ve: p.veto, ok: G.ph === 'pravidla' ? !!p.ok : undefined, hot: p.hot, bub: p.bub ? p.bub.k : undefined, pts: kon ? p.pts : undefined, mr: G.ph === 'minihra' && p.mg ? p.mg.g : undefined, a: p.a })), ...extra };
  }
  tajne(id) {
    const p = this.kdo(id), G = this.G; if (!p) return null; return { a: p.a, inv: p.inv.map((k) => [k.i, k.m, k.vim === p.id ? 1 : 0]), role: G.ph === 'lobby' || G.ph === 'pravidla' ? null : p.role, tahy: p.tahy, veto: p.veto, vzal: p.vzal, um: p.um, sken: p.sken, pts: p.pts, rp: p.rp, mg: p.mg, zas: G.ph === 'zasah' ? p.zas : null, saz: p.saz, hlas: p.hlas, log: p.log, off: G.off.filter((o) => o.ko === p.id || o.od === p.id).map((o) => ({ i: o.i, od: o.od, ko: o.ko, m: o.m, chce: o.chce, ms: Math.round(o.ms) })) };
  }
}
const ve = (h, ...f) => (h.G.pz ? 'pauza' : f.includes(h.G.ph) ? null : 'cas');
const PRIKAZY = {
  nabidka(h, p, e) { const n = ve(h, 'obchod'); if (n) return n; const k = p.inv.find((x) => x.i === e.c), q = h.kdo(e.ko); if (!k || !q || q === p || (e.chce && !own(MAT, e.chce))) return 'neni'; if (!e.chce && q.inv.length >= R.RUKA) return { why: 'plno', kdo: q.id };
    if (!e.chce) { p.inv.splice(p.inv.indexOf(k), 1); q.inv.push(k); p.st.dar++; h.body(p, R.BODY.vymena, 'vymena'); h.vzkaz(p, 'daroval', { kdo: q.id, b: R.BODY.vymena }); h.vzkaz(q, 'dostal', { m: k.m, kdo: p.id }); h.ev('dar', { od: p.id, ko: q.id, m: k.m }); return null; }
    h.G.off = h.G.off.filter((o) => o.od !== p.id); h.G.off.push({ i: h.G.cid++, od: p.id, ko: q.id, c: k.i, m: k.m, chce: e.chce, ms: R.NABIDKA }); h.ev('nabidka', { od: p.id, ko: q.id, m: k.m, chce: e.chce }); return null; },
  odpoved(h, p, e) { const n = ve(h, 'obchod'); if (n) return n; const o = h.G.off.find((x) => x.i === e.o && x.ko === p.id); if (!o) return 'pozde'; const q = h.kdo(o.od); h.G.off = h.G.off.filter((x) => x !== o); if (!e.ano) { h.vzkaz(q, 'odmitl', { kdo: p.id }); return null; } const a = q.inv.find((x) => x.i === o.c), b = p.inv.find((x) => x.m === o.chce); if (!a) return 'pozde'; if (!b) { h.vzkaz(q, 'odmitl', { kdo: p.id }); return 'nemas'; }
    q.inv.splice(q.inv.indexOf(a), 1, b); p.inv.splice(p.inv.indexOf(b), 1, a); for (const [x, y, m] of [[p, q, a.m], [q, p, b.m]]) { x.st.vym++; h.body(x, R.BODY.vymena, 'vymena'); h.vzkaz(x, 'vymena', { kdo: y.id, m, b: R.BODY.vymena }); } h.ev('vymena', { od: q.id, ko: p.id, a: a.m, b: b.m }); return null; },
  dobedny(h, p, e) { const n = ve(h, 'obchod', 'stavba'); if (n) return n; const k = p.inv.find((x) => x.i === e.c); if (!k) return 'neni'; p.inv.splice(p.inv.indexOf(k), 1); h.G.bedna.push({ i: h.G.cid++, m: k.m, vada: k.vada }); h.ev('bedna', { dovnitr: true }); return null; }, // nové číslo = nikdo nepozná, čí to bylo
  zbedny(h, p, e) { const n = ve(h, 'obchod'); if (n) return n; if (p.vzal) return 'vzal'; if (p.inv.length >= R.RUKA) return 'mojeplno'; const k = h.G.bedna.find((x) => x.i === e.c); if (!k) return 'rychlejsi'; h.G.bedna.splice(h.G.bedna.indexOf(k), 1); p.inv.push(k); p.vzal = 1; h.vzkaz(p, 'zbedny', { m: k.m }); h.ev('bedna', {}); return null; },
  bublina(h, p, e) { if (!own(R.BUBLINY, e.b) || h.G.pz) return 'nic'; if (p.bubP > 0) return 'bublina'; p.bub = { k: e.b, ms: R.BUBLINA.ms }; p.bubP = R.BUBLINA.pauza; h.ev('bublina', { p: p.id, b: e.b }); return null; },
  poloz(h, p, e) { const n = ve(h, 'stavba'); if (n) return n; if (p.tahy <= 0) return 'tahy'; const k = p.inv.find((x) => x.i === e.c); if (!k) return 'neni'; const w = R.lzeSem(h.G.vez, e.id, k.m, MAT); if (w) return w; p.inv.splice(p.inv.indexOf(k), 1); p.tahy--; h.G.vez[e.id] = { m: k.m, vada: k.vada, p: p.id, ceka: true }; h.G.cek.push({ i: h.G.cid++, id: e.id, m: k.m, p: p.id, ms: R.LHUTA, k }); h.ev('poklada', { p: p.id, id: e.id, m: k.m }); return null; },
  vyber(h, p, e) { const n = ve(h, 'tahy'); if (n) return n; const t = h.G.tah; if (!t || t.p !== p.id || t.hot || !t.nab.some((k) => k.i === e.c)) return 'pozde'; t.vyb = e.c; h.ev('vybira', { p: p.id }); return null; },
  postav(h, p, e) { const n = ve(h, 'tahy'); if (n) return n; const t = h.G.tah; if (!t || t.p !== p.id || t.hot) return 'pozde'; const k = t.nab.find((x) => x.i === e.c); if (!k || !k.kam.includes(e.id)) return 'neni'; const w = R.lzeSem(h.G.vez, e.id, k.m, MAT); if (w) return w; h.postav(p, k, e.id); return null; },
  veto(h, p, e) { const n = ve(h, 'stavba', 'tahy'); if (n) return n; if (!p.veto) return 'veto'; const c = h.G.cek.find((x) => x.i === e.i && x.p !== p.id); if (!c) return 'pozde'; p.veto = 0; p.st.veto++; h.G.cek = h.G.cek.filter((x) => x !== c); delete h.G.vez[c.id]; const q = h.kdo(c.p), T = h.G.tah; if (q) { if (!T) q.inv.push(c.k); q.tahy++; h.vzkaz(q, 'vetoval', { kdo: p.id, m: c.m }); } h.ev('veto', { p: p.id, ko: c.p, id: c.id, m: c.m }); if (T && q) h.tahni(q, T.n, T.nab.map((k) => h.mista(k, k.m === c.m ? c.id : null))); return null; },
  schopnost(h, p, e) { const n = ve(h, 'kontrola'); if (n) return n; if (p.um) return 'uzum'; if (!p.role || !own(MISTA, e.id) || (e.kam && e.kam !== 'kos' && !own(MISTA, e.kam))) return 'neni'; const w = schopnosti[p.role](h, p, e.id, e.kam); if (w) return w; p.um = true; h.vzkaz(p, 'um'); h.ev('schopnost'); return null; },
  mini(h, p, e) { const G = h.G; if (G.ph !== 'minihra' || !p.mg) return 'cas'; const d = R.MINIHRY[p.mg.g], t = G.dur - G.left - R.MINI.ready; if (t < -1500) return 'cas'; p.mg.v = clamp(Math.round(+e.v || 0), -5, Math.ceil(d.strop * clamp((t + 3000) / R.MINI.hra, 0, 1))); return null; },
  zasah(h, p, e) { if (h.G.ph !== 'zasah' || !p.zas) return 'cas'; p.zas.v = p.zas.ma ? (e.v === 'zpevnit' ? 'zpevnit' : 'povolit') : e.v === 'ano' ? 'ano' : 'ne'; p.hot = true; h.dirty = true; return null; },
  sazka(h, p, e) { if (!jeSazka(h.G.ph)) return 'cas'; p.saz[cisloVlny(h.G.ph)] = e.v === 'spadne' ? 'spadne' : 'ustoji'; p.hot = true; h.dirty = true; return null; },
  hlas(h, p, e) { if (h.G.ph !== 'komise' || h.G.set.mod !== 'chaos') return 'cas'; if (e.v !== 'nikdo' && (!h.kdo(e.v) || e.v === p.id)) return 'neni'; p.hlas = e.v; p.hot = true; h.ev('hlasoval', { p: p.id }); return null; },
  hotovo(h, p, e) { if (['zadani', 'obchod', 'stavba', 'kontrola', 'komise'].includes(h.G.ph)) { p.hot = e.v !== false; h.dirty = true; } return null; },
  pripraven(h, p, e) { if (h.G.ph !== 'pravidla') return null; p.ok = e.v !== false; h.ev('ok', { p: p.id, v: p.ok }); return null; },
  strana(h, p, e) { if (h.G.boss !== p.id) return 'vede'; h.strana(h.G.str + (e.v > 0 ? 1 : -1)); return null; },
  set(h, p, e) { if (h.G.boss !== p.id || !e.v) return 'vede'; h.nastav(e.v); return null; },
  start(h, p) { if (h.G.boss !== p.id) return 'vede'; if (h.hraci().length !== R.MIST) return 'malo'; h.start(); return null; },
  dal(h, p) { if (h.G.boss !== p.id) return 'vede'; if (h.G.ph === 'pravidla') h.dal(); return null; },
  pauza(h, p) { if (h.G.boss !== p.id) return 'vede'; h.pauza(); return null; },
  znovu(h, p) { if (h.G.boss !== p.id) return 'vede'; h.doLobby(); return null; },
  vyhod(h, p, e) { if (h.G.boss !== p.id || e.id === p.id) return 'vede'; return h.vyhod(String(e.id)); },
  vest(h, p) { h.G.boss = p.id; h.dirty = true; return null; },
  bot(h, p, e) { if (h.G.boss !== p.id) return 'vede'; h.bot(!!e.v); return null; }, doplnit(h, p) { if (h.G.boss !== p.id) return 'vede'; h.doplnit(); return null; },
};
Object.assign(Hra.prototype, {
  nastav(v) { const S = this.G.set; for (const k of ['cas', 'casF']) if (R.casOk(v[k])) S[k] = v[k]; for (const [k, ok] of Object.entries({ mod: Object.keys(R.MODY), tajna: [false, true], hudba: [false, true], chytri: [0, 1, 2], hint: [0, 1, 2] })) if (own(v, k) && ok.includes(v[k])) S[k] = v[k]; if (typeof v.vyhra === 'string') S.vyhra = v.vyhra.slice(0, 60); this.dirty = true; },
  strana(n) { const G = this.G; if (G.ph !== 'pravidla') return; n = clamp(n, 0, R.pravidel(G.set) - 1); if (n !== G.str) { G.str = n; this.ev('strana'); } },
  pauza(v) { const G = this.G; if (G.ph === 'lobby' || G.ph === 'konec') return; G.pz = v === undefined ? !G.pz : v; this.ev('pauza', { v: G.pz }); },
  doLobby() { Object.assign(this.G, { ph: 'lobby', left: 0, dur: 0, pz: false, vez: {}, cek: [], bedna: [], off: [], sim: null, zasahy: [], vysl: null, tah: null }); this.hraci().forEach((p) => this.cisty(p)); this.ev('faze', { ph: 'lobby' }); },
  doplnit() { for (let i = 0; i < R.MIST && this.hraci().length < R.MIST; i++) this.bot(true); },
  bot(pridat) { const G = this.G; if (G.ph !== 'lobby' && G.ph !== 'konec') return; const B = this.hraci().filter((p) => p.bot); if (!pridat) { if (B.length) this.odpoj(B[B.length - 1].id); return; } const mam = B.map((p) => p.av), d = BOTI.find((b) => !mam.includes(b.av)); if (d && this.hraci().length < R.MIST) this.pripoj({ id: 'bot-' + d.av, nm: d.nm, av: d.av, lv: 1, bot: true }); },
});
