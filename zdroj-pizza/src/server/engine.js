// Rozhodčí hry. Jediné místo, kde se mění stav. Neví nic o obrazovce ani o síti,
// takže může běžet v televizi, na serveru i v testech. Ven jde jen verejne() a tajne(hráč).
import * as R from '../rules/index.js';
import { akce } from './actions.js';
const { ING } = R, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const LET = 'ABCDEFGHJKLMNPRSTUVXYZ', own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

export class Hra {
  constructor(saved, { rnd = Math.random, ven = () => {}, set = {}, pritomen = () => true } = {}) {
    this.rnd = rnd; this.ven = ven; this.pritomen = pritomen; // pritomen(hráč) = má teď připojený telefon
    // ven(událost) = animace a zvuky pro televizi
    this.G = saved || { code: Array.from({ length: 5 }, () => LET[Math.floor(rnd() * LET.length)]).join(''), ph: 'lobby', left: 0, dur: 0, pz: false, rd: 0, set: { ...R.NASTAVENI, ...set }, P: {}, boss: null, obj: null, off: [], cid: 1, pouzite: [], lastMini: [], mini: null, res: null, sum: null, tym: 0, hist: [], poradi: 0 };
    this.G.set = { ...R.NASTAVENI, ...this.G.set }; if (!R.casOk(this.G.set.cas)) this.G.set.cas = R.NASTAVENI.cas; this.dirty = true;
  }
  get rez() { return R.REZIMY.klasik; }
  hraci() { return Object.values(this.G.P).sort((a, b) => a.seat - b.seat); }
  kdo(id) { return own(this.G.P, id) ? this.G.P[id] : null; }
  vyber(a) { return a[Math.floor(this.rnd() * a.length)]; }
  michej(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  vaha(o, ok = () => true) { const e = Object.entries(o).filter(([k, v]) => ok(k, v)); let x = this.rnd() * e.reduce((s, [, v]) => s + v.vaha, 0); for (const [k, v] of e) if ((x -= v.vaha) <= 0) return k; return e.length ? e[e.length - 1][0] : null; }
  ev(t, x = {}) { this.dirty = true; this.ven({ t, ...x }); }
  vzkaz(p, k, x = {}) { p.ln = (p.ln || 0) + 1; p.log.push({ i: p.ln, k, ...x }); if (p.log.length > 6) p.log.shift(); this.dirty = true; }

  // ---------- hráči ----------
  pripoj({ id, nm, av, lv, bot }) {
    const G = this.G; let p = this.kdo(id);
    if (!p) {
      const obs = this.hraci().map((x) => x.seat), B = this.hraci().filter((x) => x.bot).pop() || this.hraci().find((x) => !x.bot && !this.pritomen(x)); let seat = [0, 1, 2, 3].find((i) => !obs.includes(i));
      if (seat === undefined && !bot && B) { if (G.ph === 'lobby' || G.ph === 'end') { seat = B.seat; this.odpoj(B.id); } else return this.prevezmi(B, { id, nm, av, lv }); } // člověk vystřídá počítač
      if (seat === undefined) return null;
      p = G.P[id] = { id, seat, bot: !!bot, n: G.poradi++, a: 0, pts: 0, hand: [], chi: R.CHILLI.start, mis: null, sh: 0, tg: 0, sm: 0, box: null, mv: 0, off: 0, log: [], rp: {}, st: { dal: 0, chtel: 0, prih: 0, vym: 0, krad: 0, hv: 0, uk: 0, smr: 0 } };
      this.ev('join', { p: id });
    }
    if (nm !== undefined && (p.nm !== nm || p.av !== av || p.lv !== lv)) { p.nm = nm; p.av = av; p.lv = lv; this.dirty = true; }
    return p;
  }
  prevezmi(b, { id, nm, av, lv }) { // rozehraná hra: suroviny, body i úkoly po počítači zdědí nový hráč
    this.G = JSON.parse(JSON.stringify(this.G).split(JSON.stringify(b.id)).join(JSON.stringify(id))); const p = this.G.P[id]; Object.assign(p, { nm, av, lv, bot: false, ok: false, a: 0, n: this.G.poradi++ }); this.ev('join', { p: id }); return p;
  }
  // vedoucí vyhodí hráče: v úvodu se místo uvolní, v rozehrané hře za něj pokračuje počítač se vším, co měl
  vyhod(id) {
    const G = this.G, p = this.kdo(id), nm = p && p.nm; if (!p) return 'neni'; let za = ''; if (G.ph === 'lobby' || G.ph === 'end') this.odpoj(id);
    else { const d = p.bot ? null : BOTI.find((b) => !this.kdo('bot-' + b.av)); if (!d) return 'neni'; this.prevezmi(p, { id: 'bot-' + d.av, nm: d.nm, av: d.av, lv: 1 }); Object.assign(this.kdo('bot-' + d.av), { bot: true, ok: true }); za = d.nm; }
    this.ev('vyhozen', { p: id, nm, za, bot: id.startsWith('bot-') }); return null;
  }
  odpoj(id) { delete this.G.P[id]; this.G.off = this.G.off.filter((o) => o.od !== id && o.ko !== id); this.dirty = true; }

  // ---------- pomocné pohledy ----------
  volna() { return this.G.obj ? this.G.obj.slots.filter((s) => !s.ok) : []; }
  chybi(p, k) { return this.volna().filter((s) => s.p === p.id && s.k === k).length - p.hand.filter((c) => c.k === k).length; } // kolik ještě potřebuje dostat
  patro() { const v = this.volna(); return v.length ? Math.min(...v.map((s) => ING[s.k].patro)) : 9; }
  lze(p, k) { return this.volna().find((s) => s.p === p.id && s.k === k && ING[k].patro <= this.patro()); }
  body(p, x, druh) { const b = Math.round(x > 0 && druh !== 'ukol' ? x * (p.bot ? 1 : R.VYHODA[this.G.set.vyhoda][p.lv]) : x); p.pts = Math.max(0, p.pts + b); p.rp[druh] = (p.rp[druh] || 0) + b; return b; }
  chilli(p, n) { p.chi = clamp(p.chi + n, 0, R.CHILLI.max); }
  karta(k) { return { i: this.G.cid++, k }; }
  ukol(p, k, n = 1) { const m = p.mis; if (!m || m.k !== k || m.ok || R.UKOLY[k].konec) return; m.n += n; if (m.n >= R.UKOLY[k].cil) this.splnil(p); this.dirty = true; }
  splnil(p) { const m = p.mis; m.ok = true; p.st.uk++; this.body(p, R.UKOLY[m.k].body, 'ukol'); this.vzkaz(p, 'ukol', { b: R.UKOLY[m.k].body }); }

  // ---------- průběh ----------
  faze(ph, ms) { this.G.ph = ph; this.G.dur = this.G.left = ms; this.ev('faze', { ph }); }
  start() {
    const G = this.G; if (G.ph !== 'lobby' && G.ph !== 'end') return; if (this.hraci().length !== R.MIST) return;
    Object.assign(G, { rd: 0, pouzite: [], lastMini: [], tym: 0, hist: [], pz: false, sum: null, res: null, obj: null, off: [] });
    for (const p of this.hraci()) Object.assign(p, { pts: 0, hand: [], chi: R.CHILLI.start - R.CHILLI.kolo, mis: null, log: [], sh: 0, tg: 0, sm: 0, rp: {}, st: { dal: 0, chtel: 0, prih: 0, vym: 0, krad: 0, hv: 0, uk: 0, smr: 0 } });
    this.hraci().forEach((p) => { p.ok = p.bot; }); G.str = 0; this.faze('how', R.START);
  }
  objednavka() {
    const G = this.G, H = this.hraci(), rd = G.rd++, n = this.rez.naHrace[G.set.tezke][rd % 5] * H.length;
    const rec = this.vyber(Object.keys(R.RECEPTY).filter((k) => !G.pouzite.includes('r' + k))) || this.vyber(Object.keys(R.RECEPTY)), cu = this.vyber(Object.keys(R.ZAKAZNICI).filter((k) => !G.pouzite.includes('z' + k))) || this.vyber(Object.keys(R.ZAKAZNICI)); G.pouzite.push('r' + rec, 'z' + cu);
    // kdo co na pizzu dává: stejná surovina patří vždycky jednomu, počty jsou vyrovnané
    const co = R.RECEPTY[rec].co.slice(0, n), skup = {}; co.forEach((k) => { skup[k] = (skup[k] || 0) + 1; });
    const plno = {}; H.forEach((p) => { plno[p.id] = 0; }); const kam = {};
    for (const [k, c] of this.michej(Object.entries(skup)).sort((a, b) => b[1] - a[1])) { const m = Math.min(...Object.values(plno)), p = this.vyber(H.filter((x) => plno[x.id] === m)); kam[k] = p.id; plno[p.id] += c; }
    G.obj = { rec, cu, slots: co.map((k) => ({ k, p: kam[k], ok: false })), fuj: [], hotovo: 0 }; G.off = []; G.res = null; G.sum = null;
    for (const p of H) { Object.assign(p, { hand: [], sh: 0, tg: 0, sm: 0, box: null, mv: 0, rp: {}, off: 0, log: [] }); p.st.chtel += G.obj.slots.filter((s) => s.p === p.id).length; this.chilli(p, R.CHILLI.kolo); }
    // rozdání: každá potřebná surovina existuje a skoro vždy ji má někdo jiný
    const nej = Math.ceil(n / H.length) + 1; for (const s of this.michej(G.obj.slots)) { const c = H.filter((p) => p.id !== s.p && p.hand.length < nej), p = this.rnd() < 0.12 ? this.kdo(s.p) : this.vyber(c.length ? c : H); p.hand.push(this.karta(s.k)); }
    const f = this.michej(H).slice(0, Math.min(H.length, this.rez.fuj[rd % 5])); f.forEach((p) => p.hand.push(this.karta(this.vyber(R.FUJ))));
    const nap = R.DOBRE.filter((k) => ING[k].patro === 2); for (const p of H) while (p.hand.length < n / H.length + 2) p.hand.push(this.karta(this.vyber(nap)));
    H.forEach((p) => { p.hand = this.michej(p.hand); }); let sab = false;
    for (const p of this.michej(H)) { const c = { maFuj: p.hand.some((x) => ING[x.k].fuj), kolo: rd + 1, lv: p.lv, saboter: sab, byl: p.mis && p.mis.k }; const k = this.vaha(R.UKOLY, (id, u) => id !== c.byl && (!u.kdy || u.kdy(c)) && R.plati(G.set, u)); if (k === 'saboter') sab = true; p.mis = { k, n: 0, ok: false, ing: k === 'sberatel' ? this.vyber(nap.filter((x) => !co.includes(x) || skup[x] > 1)) : null };
      if (k === 'sberatel') { const q = this.vyber(H.filter((x) => x !== p && x.hand.length < R.RUKA)); if (q) q.hand.push(this.karta(p.mis.ing)); } }
    G.davka = this.rez.davka; this.faze('order', R.FAZE.order);
  }
  doruc(p, k, jak) { const c = this.karta(k); p.hand.push(c); this.ev('nova', { p: p.id, jak }); this.vzkaz(p, 'nova', { ing: k }); return c; }
  davka() { // průběžné doplňování: co na světě chybí, to musí přijít
    const G = this.G, H = this.hraci(), vse = H.flatMap((p) => p.hand), chybi = [];
    for (const k of new Set(this.volna().map((s) => s.k))) { const z = this.volna().filter((s) => s.k === k).length - vse.filter((c) => c.k === k).length; for (let i = 0; i < z; i++) chybi.push(k); }
    for (const k of chybi) { let c = H.filter((p) => p.hand.length < R.RUKA); if (!c.length) { const p = this.vyber(H), i = p.hand.findIndex((x) => !ING[x.k].fuj && !this.volna().some((s) => s.k === x.k)); if (i < 0) continue; p.hand.splice(i, 1); c = [p]; } this.doruc(this.vyber(c), k, 'davka'); }
    if (G.set.snadne) return; // v jednoduché hře se ruce mění jen ťuknutím
    const nap = R.DOBRE.filter((k) => ING[k].patro === 2); for (const p of H) if (p.hand.length < 3) this.doruc(p, this.rnd() < 0.06 * G.rd ? this.vyber(R.FUJ) : p.mis && p.mis.ing && !p.mis.ok && this.rnd() < 0.3 ? p.mis.ing : this.vyber(nap), 'davka');
  }
  konecVareni() {
    const G = this.G; G.off = [];
    for (const p of this.hraci()) { const m = p.mis, f = p.hand.filter((c) => ING[c.k].fuj).length; if (m && !m.ok && ((m.k === 'sberatel' && p.hand.filter((c) => c.k === m.ing).length >= 2) || (m.k === 'cistotny' && !f))) { m.n = R.UKOLY[m.k].cil; this.splnil(p); } for (let i = 0; i < f; i++) this.body(p, R.BODY.fuj, 'fuj'); p.st.smr += f; }
    const ids = Object.keys(R.MINIHRY), vol = ids.filter((k) => !G.lastMini.includes(k)), g = this.vyber(vol.length ? vol : ids.filter((k) => k !== G.lastMini[G.lastMini.length - 1])); G.lastMini = vol.length ? [...G.lastMini, g] : [g];
    G.mini = { g, s: Math.floor(this.rnd() * 1e6) }; this.hraci().forEach((p) => { p.mv = 0; p.sh = p.tg = p.sm = 0; }); this.faze('mini', R.MINI.ready + R.MINIHRY[g].ms + R.MINI.po);
  }
  hvezdy(p) { const g = this.G.mini && R.MINIHRY[this.G.mini.g]; return g ? g.hvezdy[p.lv].filter((m) => p.mv >= m).length : 0; }
  upec() {
    const G = this.G, o = G.obj, H = this.hraci(), plne = o.slots.filter((s) => s.ok).length / o.slots.length, hv = H.reduce((a, p) => a + this.hvezdy(p), 0) / H.length, K = R.KVALITA;
    let q = plne * K.napln + (hv / 3) * K.minihra + (plne === 1 ? 0.35 + o.hotovo * 0.65 : 0) * K.rychlost - o.fuj.length * K.fuj; if (!o.slots.some((s) => s.ok)) q = 0; q = Math.round(clamp(q, 0, 100));
    const st = clamp(Math.round(q / 20), 0, 5); G.tym += q; G.hist.push({ rec: o.rec, cu: o.cu, q, st });
    for (const p of H) { const h = this.hvezdy(p); p.st.hv += h; if (h) this.body(p, h * R.BODY.hvezda, 'mini'); if (st) this.body(p, st * R.BODY.spropitne, 'tip'); const f = o.fuj.filter((x) => x.p === p.id && !x.sab).length; if (f) this.body(p, f * R.BODY.naPizzu, 'fuj'); }
    G.res = { q, st, plne: Math.round(plne * 100), hv: Math.round(hv * 10) / 10, fuj: o.fuj.map((x) => ({ k: x.k, p: x.p })), chybi: o.slots.filter((s) => !s.ok).map((s) => s.k) }; this.faze('bake', R.FAZE.bake);
  }
  dal() { // další fáze; volá se po vypršení času nebo tlačítkem
    const G = this.G;
    if (G.ph === 'how' || (G.ph === 'score' && G.rd < G.set.kola)) this.objednavka();
    else if (G.ph === 'order') this.faze('cook', G.set.cas ? G.set.cas * 1000 : R.CAS.neomezene);
    else if (G.ph === 'cook') this.konecVareni();
    else if (G.ph === 'mini') this.upec();
    else if (G.ph === 'bake') { G.sum = this.hraci().map((p) => ({ id: p.id, rp: { ...p.rp }, uk: p.mis && { k: p.mis.k, ing: p.mis.ing, ok: p.mis.ok } })); this.faze('score', R.FAZE.score); }
    else if (G.ph === 'score') { G.poradiKonec = this.hraci().slice().sort((a, b) => b.pts - a.pts).map((p) => p.id); this.faze('end', 0); }
  }
  tik(dt) {
    const G = this.G; if (G.pz || G.ph === 'lobby' || G.ph === 'end') return;
    if (G.ph === 'how') { if (!this.pripraveni()) { G.left = R.START; return; } if (G.left === R.START) this.ev('pripraveni'); } // pravidla nemají odpočet, čeká se na všechny
    if (G.ph === 'cook') {
      for (const p of this.hraci()) for (const k of ['sh', 'tg', 'sm']) if (p[k] > 0) { p[k] = Math.max(0, p[k] - dt); if (!p[k]) this.dirty = true; }
      const pred = G.off.length; G.off = G.off.filter((o) => (o.ms -= dt) > 0 || (this.kdo(o.od) && this.vzkaz(this.kdo(o.od), 'bezodp', { kdo: o.ko }), false)); if (G.off.length !== pred) this.dirty = true;
      if ((G.davka -= dt) <= 0) { G.davka = this.rez.davka; if (this.volna().length) this.davka(); }
    }
    if (G.ph === 'cook' && this.bezCasu() && !G.obj.hotovo) return; // bez časového limitu: čeká se na hotovou pizzu
    if ((G.left -= dt) <= 0) { G.left = 0; this.dal(); }
  }
  bezCasu() { return this.G.dur >= R.CAS.neomezene; }

  pripraveni() { const L = this.hraci().filter((p) => !p.bot), on = L.filter((p) => this.pritomen(p)); return on.length > 0 && on.every((p) => p.ok); }

  // ---------- příkazy od hráčů ----------
  prikaz(id, e) { // vrací null, nebo důvod, proč to nejde
    const p = this.kdo(id), G = this.G; if (!p || !e || typeof e.k !== 'string') return 'kdo';
    const why = own(PRIKAZY, e.k) ? PRIKAZY[e.k](this, p, e) : 'nic'; if (why && e.k !== 'mini') this.vzkaz(p, 'ne', typeof why === 'string' ? { why } : why); return why || null;
  }
  dej(z, ko, c) { z.hand.splice(z.hand.indexOf(c), 1); ko.hand.push(c); }

  // ---------- co kdo smí vidět ----------
  verejne(extra = {}) {
    const G = this.G, o = G.obj;
    return { ph: G.ph, rem: Math.round(G.left), dur: G.dur, pz: G.pz, rd: G.rd, set: { ...G.set, vyhra: !G.set.tajna || G.ph === 'end' ? G.set.vyhra : '' }, tym: G.tym, obj: o && { rec: o.rec, cu: o.cu, sl: o.slots.map((s) => [s.k, this.kdo(s.p) ? this.kdo(s.p).seat : 0, s.ok ? 1 : 0]), nf: G.ph === 'cook' || G.ph === 'mini' ? 0 : o.fuj.length },
      str: G.ph === 'how' ? G.str || 0 : undefined, P: this.hraci().map((p) => ({ id: p.id, ok: G.ph === 'how' ? !!p.ok : undefined, nm: p.nm, av: p.av, lv: p.lv, s: p.seat, bot: p.bot, pts: p.pts, n: p.hand.length, sh: p.sh > 0, tg: p.tg > 0, mv: G.ph === 'mini' || G.ph === 'bake' ? p.mv : 0, hv: G.ph === 'mini' || G.ph === 'bake' ? this.hvezdy(p) : 0, st: G.ph === 'end' ? p.st : undefined, a: p.a })), mini: G.ph === 'mini' ? G.mini : null, res: G.res, sum: G.ph === 'score' || G.ph === 'end' ? G.sum : null, hist: G.ph === 'end' ? G.hist : undefined, por: G.ph === 'end' ? G.poradiKonec : undefined, ...extra };
  }
  tajne(id) {
    const p = this.kdo(id), G = this.G; if (!p) return null;
    return { a: p.a, hand: p.hand.map((c) => [c.i, c.k]), chi: p.chi, mis: p.mis, sh: Math.round(p.sh), tg: Math.round(p.tg), sm: Math.round(p.sm), box: p.box, log: p.log, rp: p.rp, moje: p.off ? 1 : 0, off: G.off.filter((o) => o.ko === p.id || o.od === p.id).map((o) => ({ i: o.i, od: o.od, ko: o.ko, k: o.c.k, chce: o.chce, ms: Math.round(o.ms) })) };
  }
}

const vari = (h) => (h.G.ph !== 'cook' ? 'cas' : h.G.pz ? 'pauza' : null);
const PRIKAZY = {
  poslat(h, p, e) { // e.c karta, e.ko komu
    const n = vari(h); if (n) return n; if (p.tg > 0) return 'spagety'; const c = p.hand.find((x) => x.i === e.c), q = h.kdo(e.ko); if (!c || !q || q === p) return 'neni'; if (q.hand.length >= R.RUKA) return { why: 'plno', kdo: q.id };
    if (ING[c.k].fuj) { if (p.chi < 1) return 'chilli'; h.chilli(p, -1); if (q.sh > 0) { h.ev('odraz', { ko: q.id, ing: c.k }); h.vzkaz(p, 'odraz', { kdo: q.id }); h.vzkaz(q, 'branil'); return null; } h.dej(p, q, c); h.ev('podstrc', { ko: q.id, ing: c.k }); h.vzkaz(q, 'fuj', { ing: c.k }); h.ukol(p, 'podstrc'); return null; }
    const potreba = h.chybi(q, c.k) > 0; h.dej(p, q, c); h.ev('pas', { od: p.id, ko: q.id, ing: c.k, dobre: potreba }); h.vzkaz(q, 'dostal', { ing: c.k, kdo: p.id });
    if (potreba && !c.p) { c.p = 1; p.st.prih++; h.chilli(p, 1); h.vzkaz(p, 'prih', { b: h.body(p, R.BODY.prihravka, 'prih') }); h.ukol(p, 'postak'); } return null;
  },
  dat(h, p, e) { // na pizzu
    const n = vari(h); if (n) return n; const G = h.G, c = p.hand.find((x) => x.i === e.c); if (!c) return 'neni'; if (G.obj.hotovo) return 'hotovo';
    if (ING[c.k].fuj) { if (!G.obj.slots.some((s) => s.ok)) return 'testo'; p.hand.splice(p.hand.indexOf(c), 1); const sab = !!(p.mis && p.mis.k === 'saboter' && !p.mis.ok); G.obj.fuj.push({ k: c.k, p: p.id, sab }); h.ev('fujpizza', { ing: c.k }); h.vzkaz(p, 'hodil'); h.ukol(p, 'saboter'); return null; }
    const s = h.lze(p, c.k); if (!s) { const moje = h.volna().find((x) => x.k === c.k && x.p === p.id); if (moje) return h.patro() === 0 ? 'testo' : 'omacka'; const ciz = h.volna().find((x) => x.k === c.k); return ciz ? { why: 'cizi', kdo: ciz.p } : 'nechce'; }
    p.hand.splice(p.hand.indexOf(c), 1); s.ok = true; p.st.dal++; h.chilli(p, 1); const b = h.body(p, R.BODY.polozit, 'dal'); h.ev('polozil', { p: p.id, ing: c.k, slot: G.obj.slots.indexOf(s), b }); h.vzkaz(p, 'dal', { b });
    if (!h.volna().length) { G.obj.hotovo = h.bezCasu() ? 0.6 : Math.max(0.01, G.left / G.dur); G.left = Math.min(G.left, 3200); h.ev('hotovo'); } return null;
  },
  tuk(h, p, e) { // jednoduchá hra: surovina letí sama tam, kam patří
    const n = vari(h); if (n) return n; const c = p.hand.find((x) => x.i === e.c); if (!c) return 'neni'; if (ING[c.k].fuj) return 'smrdi'; if (h.volna().some((s) => s.k === c.k && s.p === p.id)) return PRIKAZY.dat(h, p, e);
    const s = h.volna().find((x) => x.k === c.k), q = s && h.kdo(s.p); if (!q) return 'nechce'; if (h.chybi(q, c.k) <= 0) return { why: 'uzma', kdo: q.id }; return PRIKAZY.poslat(h, p, { c: c.i, ko: q.id });
  },
  vyhodit(h, p, e) { const n = vari(h); if (n) return n; const c = p.hand.find((x) => x.i === e.c); if (!c) return 'neni'; if (ING[c.k].fuj) return 'smrdi'; p.hand.splice(p.hand.indexOf(c), 1); h.ev('kos', { p: p.id, ing: c.k }); return null; },
  nabidka(h, p, e) { // e.c karta, e.ko komu, e.chce surovina nebo ''
    const n = vari(h); if (n) return n; if (p.tg > 0) return 'spagety'; const c = p.hand.find((x) => x.i === e.c), q = h.kdo(e.ko); if (!c || !q || q === p || (e.chce && (!own(ING, e.chce) || ING[e.chce].fuj))) return 'neni'; if (ING[c.k].fuj) return 'smrdi';
    h.G.off = h.G.off.filter((o) => o.od !== p.id); const o = { i: h.G.cid++, od: p.id, ko: q.id, c: { i: c.i, k: c.k }, chce: e.chce || '', ms: R.EFEKT.nabidka }; h.G.off.push(o); h.ev('nabidka', { od: p.id, ko: q.id, ing: c.k, chce: o.chce }); return null;
  },
  odpoved(h, p, e) { // e.o nabídka, e.ano, e.c karta na oplátku
    const n = vari(h); if (n) return n; const o = h.G.off.find((x) => x.i === e.o && x.ko === p.id); if (!o) return 'pozde'; const q = h.kdo(o.od); if (!e.ano) { h.G.off = h.G.off.filter((x) => x !== o); h.vzkaz(q, 'odmitl', { kdo: p.id }); h.ev('odmitl', { od: q.id, ko: p.id }); return null; }
    if (p.tg > 0) return 'spagety'; const c = q.hand.find((x) => x.i === o.c.i), d = o.chce ? p.hand.find((x) => x.k === o.chce) : p.hand.find((x) => x.i === e.c && !ING[x.k].fuj); h.G.off = h.G.off.filter((x) => x !== o); if (!c) return 'pozde'; if (!d) { h.vzkaz(q, 'odmitl', { kdo: p.id }); return 'nemas'; }
    h.dej(q, p, c); h.dej(p, q, d); h.ev('vymena', { od: q.id, ko: p.id, a: c.k, b: d.k });
    for (const [x, y] of [[p, q], [q, p]]) { const k = (x.rp.nv || 0) < R.BODY.vymen; let b = 0; if (k) { x.rp.nv = (x.rp.nv || 0) + 1; b = h.body(x, R.BODY.vymena, 'vym'); h.chilli(x, 1); } x.st.vym++; h.vzkaz(x, 'vymena', { kdo: y.id, ing: x === p ? c.k : d.k, b }); h.ukol(x, 'obchodnik'); } return null;
  },
  akce(h, p, e) { const n = vari(h); if (n) return n; if (!own(R.AKCE, e.a) || !akce[e.a]) return 'nic'; if (!R.plati(h.G.set, R.AKCE[e.a])) return 'nic'; const d = R.AKCE[e.a], q = d.cil ? h.kdo(e.ko) : null; if (d.cil && (!q || q === p)) return 'neni'; if (d.jednou && p.box) return 'uzbylo'; if (p.chi < d.cena) return 'chilli'; const why = akce[e.a](h, p, q); if (!why) h.chilli(p, -d.cena); return why || null; },
  mini(h, p, e) { const G = h.G; if (G.ph !== 'mini') return 'cas'; const d = R.MINIHRY[G.mini.g], t = G.dur - G.left - R.MINI.ready, v = clamp(Math.round(+e.v || 0), 0, d.strop); if (t < -1500) return 'cas'; const max = Math.ceil(d.strop * clamp((t + 2500) / d.ms, 0, 1)); p.mv = Math.min(v, max); h.dirty = true; return null; },
  // ovládání hry: jen vedoucí
  set(h, p, e) { if (h.G.boss !== p.id || !e.v) return 'vede'; h.nastav(e.v); return null; },
  start(h, p) { if (h.G.boss !== p.id) return 'vede'; if (h.hraci().length !== R.MIST) return 'malo'; h.start(); return null; },
  dal(h, p) { if (h.G.boss !== p.id) return 'vede'; if (['how', 'order', 'score'].includes(h.G.ph) || (h.G.ph === 'cook' && h.bezCasu())) h.dal(); return null; },
  pripraven(h, p, e) { if (h.G.ph !== 'how') return null; p.ok = e.v !== false; h.ev('ok', { p: p.id, v: p.ok }); return null; },
  strana(h, p, e) { if (h.G.boss !== p.id) return 'vede'; h.strana(h.G.str + (e.v > 0 ? 1 : -1)); return null; },
  pauza(h, p) { if (h.G.boss !== p.id) return 'vede'; h.pauza(); return null; },
  znovu(h, p) { if (h.G.boss !== p.id) return 'vede'; h.doLobby(); return null; },
  vyhod(h, p, e) { if (h.G.boss !== p.id || e.id === p.id) return 'vede'; return h.vyhod(String(e.id)); },
  vest(h, p) { h.G.boss = p.id; h.dirty = true; return null; },
  bot(h, p, e) { if (h.G.boss !== p.id) return 'vede'; h.bot(!!e.v); return null; },
  doplnit(h, p) { if (h.G.boss !== p.id) return 'vede'; h.doplnit(); return null; },
};
Object.assign(Hra.prototype, {
  nastav(v) { const S = this.G.set; if (R.casOk(v.cas)) S.cas = v.cas; for (const [k, ok] of Object.entries({ snadne: [false, true], kola: [1, 3, 5], tezke: [0, 1, 2], vyhoda: [0, 1, 2], hint: [0, 1, 2], tajna: [false, true], hudba: [false, true], chytri: [0, 1, 2] })) if (own(v, k) && ok.includes(v[k])) S[k] = v[k]; if (typeof v.vyhra === 'string') S.vyhra = v.vyhra.slice(0, 60); this.dirty = true; },
  strana(n) { const G = this.G; if (G.ph !== 'how') return; n = clamp(n, 0, R.pravidel(G.set) - 1); if (n !== G.str) { G.str = n; this.ev('strana'); } },
  pauza(v) { const G = this.G; if (G.ph === 'lobby' || G.ph === 'end') return; G.pz = v === undefined ? !G.pz : v; this.ev('pauza', { v: G.pz }); },
  doLobby() { const G = this.G; Object.assign(G, { ph: 'lobby', left: 0, dur: 0, pz: false, rd: 0, obj: null, off: [], res: null, sum: null, mini: null, tym: 0, hist: [] }); this.hraci().forEach((p) => Object.assign(p, { pts: 0, hand: [], mis: null, log: [] })); this.ev('faze', { ph: 'lobby' }); },
  doplnit() { for (let i = 0; i < R.MIST && this.hraci().length < R.MIST; i++) this.bot(true); },
  bot(pridat) { const G = this.G; if (G.ph !== 'lobby' && G.ph !== 'end') return; const B = this.hraci().filter((p) => p.bot); if (!pridat) { if (B.length) this.odpoj(B[B.length - 1].id); return; } const mam = B.map((p) => p.av), d = BOTI.find((b) => !mam.includes(b.av)); if (d && this.hraci().length < R.MIST) this.pripoj({ id: 'bot-' + d.av, nm: d.nm, av: d.av, lv: 1, bot: true }); },
});
export const BOTI = [{ nm: 'Marbí', av: 'marbi' }, { nm: 'Béďa', av: 'medved' }, { nm: 'Líza', av: 'liska' }];
