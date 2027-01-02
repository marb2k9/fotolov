// Rozhodčí hry. Jediné místo, kde se mění stav. Neví nic o obrazovce ani o síti.
// Ven jde jen verejne() a tajne(hráč). Co je za výhybkou, je veřejné až po zamčení, cizí volby taky.
import * as R from '../rules/index.js';
import { triky } from './duchove.js';
import { Utek } from './utek.js';
export const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const LET = 'ABCDEFGHJKLMNPRSTUVXYZ', JEDE = ['nastup', 'jizda', 'volba', 'zamek', 'rozjezd', 'naraz'];
export const BOTI = [{ nm: 'Marbí', av: 'marbi' }, { nm: 'Béďa', av: 'medved' }, { nm: 'Líza', av: 'liska' }];
const ST = () => ({ prd: 0, zas: 0, zmen: 0, pozde: 0, sab: 0, sabOk: 0, zach: 0, bour: 0, blato: 0, zlato: 0, proj: 0, pump: 0, rytm: 0 });

export class Hra {
  constructor(saved, { rnd = Math.random, ven = () => {}, set = {}, pritomen = () => true } = {}) {
    Object.assign(this, { rnd, ven, pritomen }); // ven(událost) = animace, zvuky a záznam; pritomen(hráč) = má připojený telefon
    this.G = saved || { code: Array.from({ length: 4 }, () => LET[Math.floor(rnd() * LET.length)]).join(''), ph: 'lobby', left: 0, dur: 0, pz: false, set: { ...R.NASTAVENI, ...set }, P: {}, boss: null, poradi: 0, str: 0, T: 0, kolo: 0, vlak: [], F: null, sab: [], sabL: [], U: null, hlasy: {}, oc: null, por: null, cid: 1, zona: 0, zaz: 0 };
    const S = this.G.set; for (const k in R.NASTAVENI) if (S[k] === undefined) S[k] = R.NASTAVENI[k]; if (!R.casOk(S.cas)) S.cas = R.NASTAVENI.cas; if (this.G.U) this.G.U = Object.assign(new Utek(this), this.G.U); this.dirty = true;
  }
  hraci() { return Object.values(this.G.P).sort((a, b) => a.seat - b.seat); }
  kdo(id) { return own(this.G.P, id) ? this.G.P[id] : null; }
  zivi() { return this.G.vlak.map((id) => this.kdo(id)).filter((p) => p && p.zije); }
  duchove() { return this.hraci().filter((p) => !p.zije); }
  vyber(a) { return a[Math.floor(this.rnd() * a.length)]; }
  michej(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  losuj(o) { const e = Object.entries(o); let x = this.rnd() * e.reduce((s, [, v]) => s + v, 0); for (const [k, v] of e) if ((x -= v) < 0) return k; return e[e.length - 1][0]; }
  ev(t, x = {}) { this.dirty = true; this.ven({ t, T: this.G.T, ...x }); }
  vzkaz(p, k, x = {}) { p.ln = (p.ln || 0) + 1; p.log.push({ i: p.ln, k, ...x }); if (p.log.length > 6) p.log.shift(); this.dirty = true; }
  body(p, x, druh) { const b = Math.round(x * (p.bot ? 1 : R.VYHODA[this.G.set.vyhoda][p.lv])); p.pts += b; p.rp[druh] = (p.rp[druh] || 0) + b; this.dirty = true; return b; }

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
  cisty(p) { Object.assign(p, { pts: 0, ziv: R.ZIVOTY, zije: true, vol: null, tz: 0, zm: 0, auto: false, om: 0, rea: '', klid: 0, cd: 0, cm: 0, en: 0, pauza: 0, emT: 0, smT: 0, lano: 1, visi: false, hel: true, ok: false, hot: false, rp: {}, log: [], st: ST() }); }
  prevezmi(b, { id, nm, av, lv }) { const U = this.G.U; this.G = JSON.parse(JSON.stringify(this.G).split(JSON.stringify(b.id)).join(JSON.stringify(id))); if (U) this.G.U = Object.assign(new Utek(this), this.G.U); const p = this.G.P[id]; Object.assign(p, { nm, av, lv, bot: false, ok: false, a: 0, n: this.G.poradi++ }); this.ev('join', { p: id }); return p; }
  vyhod(id) { // vedoucí vyhodí hráče: v úvodu se místo uvolní, v rozehrané hře za něj pokračuje počítač se vším, co měl
    const G = this.G, p = this.kdo(id), nm = p && p.nm; if (!p) return 'neni'; let za = ''; if (G.ph === 'lobby' || G.ph === 'konec') this.odpoj(id);
    else { const d = p.bot ? null : BOTI.find((b) => !this.kdo('bot-' + b.av)); if (!d) return 'neni'; this.prevezmi(p, { id: 'bot-' + d.av, nm: d.nm, av: d.av, lv: 1 }); Object.assign(this.kdo('bot-' + d.av), { bot: true, ok: true }); za = d.nm; }
    this.ev('vyhozen', { p: id, nm, za, bot: id.startsWith('bot-') }); return null;
  }
  odpoj(id) { delete this.G.P[id]; this.G.vlak = this.G.vlak.filter((x) => x !== id); this.dirty = true; }
  lide() { return this.hraci().filter((p) => !p.bot && this.pritomen(p)); }

  // ---------- průběh ----------
  faze(ph, ms) { this.G.ph = ph; this.G.dur = this.G.left = ms; for (const p of this.hraci()) p.hot = false; this.ev('faze', { ph }); }
  start() {
    const G = this.G; if ((G.ph !== 'lobby' && G.ph !== 'konec') || this.hraci().length !== R.MIST) return;
    Object.assign(G, { pz: false, str: 0, T: 0, kolo: 0, F: null, sab: [], sabL: [], U: null, hlasy: {}, oc: null, por: null, zaz: 0, minule: null }); this.hraci().forEach((p) => { this.cisty(p); p.ok = p.bot; }); G.vlak = this.michej(this.hraci().map((p) => p.id)); this.faze('pravidla', R.START);
  }
  odemkni(od, kdy) { const K = this.michej(kdy.slice()); this.hraci().forEach((p, i) => { p.cd = p.cm = od + K[i % K.length]; p.prvni = true; }); } // každému se prd odemkne jindy
  // rozcestí se vylosuje předem, ale ven jdou jen cedule a kanárek
  vyhybka() {
    const G = this.G, r = G.kolo, t = G.set.tezke, Z = this.zivi().length, zl = R.zlych(r, t, Z, this.rnd), zaval = this.rnd() < R.sanceZavalu(r, t, Z), druhy = []; for (let i = 0; i < zl; i++) druhy.push(i === 0 && zaval ? 'zaval' : 'rozbita'); let d = null; while (druhy.length < 3) { const x = this.losuj(R.DOBRE); if (x === d && x !== 'bezpecna') continue; d = x; druhy.push(x); }
    const byly = (G.F && G.F.kol.map((k) => k.co)) || [], kol = this.michej(druhy).map((ty) => { const V = Object.keys(R.PREKAZKY[ty]), N = V.filter((x) => !byly.includes(x)); return { ty, co: this.vyber(N.length ? N : V), ce: this.losuj(R.NAPOVEDA[ty]) }; });
    const zle = kol.map((k, i) => (R.zla(k.ty) ? i : -1)).filter((i) => i >= 0), dob = [0, 1, 2].filter((i) => !zle.includes(i)); let kan = null; if (this.rnd() < R.KANAREK.vi) kan = this.rnd() < R.KANAREK.pravda ? this.vyber(zle) : this.vyber(dob);
    G.kolo++; G.F = { n: G.kolo, kol, kan, vys: null, kryt: null, lana: [] }; for (const p of this.hraci()) Object.assign(p, { vol: null, tz: 0, zm: 0, auto: false, visi: false, hel: true });
  }
  dal() { // další část; volá se po vypršení času nebo tlačítkem
    const G = this.G, F = R.FAZE, ph = G.ph;
    if (ph === 'pravidla') { this.odemkni(F.nastup, R.PRD.odemceni); this.faze('nastup', F.nastup); }
    else if (ph === 'nastup') { this.vyhybka(); this.faze('jizda', F.jizda); }
    else if (ph === 'jizda') this.faze('volba', G.set.cas ? Math.max(R.ODPOCET, G.set.cas * 1000) : R.NEOMEZENE);
    else if (ph === 'volba') this.zamkni(); else if (ph === 'zamek') this.faze('rozjezd', F.rozjezd); else if (ph === 'rozjezd') this.naraz();
    else if (ph === 'naraz') this.poNarazu(); else if (ph === 'prestup') { G.U.start(); this.faze('utek', R.UTEK.max); } else if (ph === 'utek') this.konecUteku(G.U.gap > 0);
    else if (ph === 'dojezd') this.faze('okamzik', 400); else if (ph === 'okamzik') this.faze('hlasovani', F.hlasovani); else if (ph === 'hlasovani') this.vysledky(); else if (ph === 'zaznam') this.dalKolo();
  }
  zamkni() {
    const G = this.G, F = G.F; for (const p of this.zivi()) if (p.vol === null) { p.vol = 1; p.auto = true; p.st.pozde++; this.vzkaz(p, 'auto'); } // kdo nevybere, jede rovně
    F.vys = {}; for (const p of this.zivi()) { const k = F.kol[p.vol]; F.vys[p.id] = { l: p.vol, ty: k.ty, nic: R.KOLEJE[k.ty].nic, d: G.T - p.tz, zm: p.zm }; } G.sab = G.sab.filter((s) => R.SABOTAZE[s.s].tes); this.ev('zamceno', { vys: F.vys }); this.faze('zamek', R.FAZE.zamek);
  }
  naraz() {
    const G = this.G, F = G.F, Z = this.zivi(), ven = [], visi = Z.some((p) => { const v = F.vys[p.id]; return v && R.zla(v.ty) && (v.nic === 'zaval' || p.ziv <= 1); }); this.faze('naraz', visi ? R.FAZE.narazVisi : R.FAZE.naraz);
    for (const p of Z) { const v = F.vys[p.id]; if (!v) continue;
      if (v.nic === 'ok' || v.nic === 'blato') { v.b = this.body(p, R.BODY[v.ty], v.ty === 'zlata' ? 'zlato' : 'jizda'); if (v.ty === 'zlata') p.st.zlato++; if (v.nic === 'blato') p.st.blato++; else p.st.proj++; this.vzkaz(p, v.ty, { b: v.b }); }
      else { p.st.bour++; p.ziv = v.nic === 'zaval' ? 0 : p.ziv - 1; if (p.ziv <= 0) { p.ziv = 0; p.visi = true; ven.push(p.id); } this.vzkaz(p, p.visi ? 'visi' : 'boom', { ziv: p.ziv }); for (const s of G.sabL) if (!s.ok && G.T - s.T < 14000 && (!s.ko || s.ko === p.id)) { s.ok = true; v.strach = s.p; const q = this.kdo(s.p); if (q) { q.st.sabOk++; this.vzkaz(q, 'vyslo', { kdo: p.id, b: this.body(q, R.BODY.sabotaz, 'duch') }); } } }
    }
    G.sabL = []; this.ev('dopad', { vys: F.vys, visi: ven, kol: F.kol }); // kdo zapadl do bláta, jede dál poslední
    const bl = Z.filter((p) => F.vys[p.id].nic === 'blato').map((p) => p.id); G.vlak = [...G.vlak.filter((x) => !bl.includes(x)), ...bl];
  }
  poNarazu() {
    const G = this.G; for (const p of this.zivi()) if (p.visi) { p.visi = false; p.zije = false; p.en = R.DUCH.start; p.om = 0; G.vyr = (G.vyr || 0) + 1; p.vyr = G.vyr; this.vzkaz(p, 'duch'); this.ev('vyrazen', { p: p.id }); }
    this.ev('konecKola'); if (G.ph === 'naraz') this.dalKolo(); // televize může místo toho pustit záznam
  }
  dalKolo() {
    const G = this.G, Z = this.zivi(); if (Z.length > 1 && G.kolo < G.set.kola) { const a = G.vlak.filter((id) => this.kdo(id).zije); G.vlak = [...a.slice(1), a[0], ...G.vlak.filter((id) => !this.kdo(id).zije)]; this.vyhybka(); return this.faze('jizda', R.FAZE.jizda); }
    if (!Z.length) { G.milost = true; this.hraci().forEach((p) => { p.zije = true; p.ziv = 1; p.om = 0; }); } // v závalu skončili všichni: na drezínu smí celá směna
    for (const p of this.hraci()) Object.assign(p, { om: 0, klid: 0, hel: true }); this.odemkni(R.FAZE.prestup, R.PRD.vUteku); G.sab = []; G.F = null; G.U = new Utek(this); this.faze('prestup', R.FAZE.prestup);
  }
  konecUteku(win) { const G = this.G, U = G.U; if (U.win !== null) return; U.win = win; for (const p of this.zivi()) this.vzkaz(p, win ? 'utekl' : 'zavalen', { b: this.body(p, win ? R.BODY.utek + Math.round(R.BODY.naskok * clamp(U.gap / R.UTEK.strop, 0, 1)) : Math.round(R.BODY.pokus * U.d / 100), 'utek') }); this.ev('cil', { win }); this.faze('dojezd', R.FAZE.dojezd); }
  vysledky() {
    const G = this.G, H = this.hraci(), hl = {}; for (const [, ko] of Object.entries(G.hlasy)) hl[ko] = (hl[ko] || 0) + 1; const mx = Math.max(0, ...Object.values(hl)), kand = mx ? H.filter((p) => hl[p.id] === mx) : [], hv = kand.length > 2 ? [] : kand; /* remíza tří a víc = žádná hvězda */ hv.forEach((p) => this.body(p, R.BODY.hvezda, 'hvezda'));
    const por = H.slice().sort((a, b) => b.pts - a.pts || b.ziv - a.ziv); G.por = por.map((p) => p.id); G.oc = [{ k: 'krumpac', n: 'Zlatý krumpáč', ik: 'krumpac', p: por.filter((p) => p.pts === por[0].pts).map((p) => p.id), t: `${por[0].pts} bodů` }]; if (hv.length) G.oc.push({ k: 'hvezda', n: 'Hvězda směny', ik: 'hvezda', p: hv.map((p) => p.id), t: `${mx} ${R.pl(mx, 'hlas', 'hlasy', 'hlasů')}` });
    for (const o of R.OCENENI) { const m = Math.max(...H.map((p) => o.f(p.st))); if (m < o.min) continue; const q = H.filter((p) => o.f(p.st) === m); if (q.length <= 2) G.oc.push({ k: o.k, n: o.n, ik: o.ik, p: q.map((p) => p.id), t: o.t(q[0].st) }); } this.faze('konec', 0);
  }
  pripraveni() { const on = this.lide(); return on.length > 0 && on.every((p) => p.ok); }
  bezCasu() { return this.G.ph === 'volba' && this.G.dur >= R.NEOMEZENE && this.G.left > R.ODPOCET; }
  smiPrd() { const G = this.G; return G.ph === 'jizda' || G.ph === 'nastup' || (G.ph === 'volba' && G.left > R.ODPOCET + R.PRD.blok) || (G.ph === 'utek' && G.U.T > 2500); }
  tik(dt) {
    const G = this.G; if (G.pz || G.ph === 'lobby' || G.ph === 'konec') return;
    if (G.ph === 'pravidla') { if (!this.pripraveni()) { G.left = R.START; return; } if (G.left === R.START) this.ev('pripraveni'); }
    G.T += dt; for (const p of this.hraci()) { for (const k of ['om', 'klid', 'cd', 'pauza', 'emT', 'smT']) if (p[k] > 0) { p[k] = Math.max(0, p[k] - dt); if (!p[k] && (k === 'om' || k === 'cd' || k === 'pauza' || k === 'smT')) this.dirty = true; } if (!p.zije && p.en < R.DUCH.max && (JEDE.includes(G.ph) || G.ph === 'utek')) p.en = Math.min(R.DUCH.max, p.en + R.DUCH.dobijeni * dt / 1000); }
    const n = G.sab.length; G.sab = G.sab.filter((s) => (s.ms -= dt) > 0); if (n !== G.sab.length) this.dirty = true;
    if (G.ph === 'volba') { const Z = this.zivi(), L = Z.filter((p) => p.bot || this.pritomen(p)); if (G.left > R.ODPOCET && L.length && L.every((p) => p.vol !== null)) { G.left = R.ODPOCET; this.ev('odpocet'); } } // všichni vybrali: hned 3, 2, 1
    if (G.ph === 'hlasovani') { const L = this.lide(); if (L.length && L.every((p) => own(G.hlasy, p.id)) && G.left > 1200) { G.left = 1200; this.dirty = true; } }
    if (G.ph === 'utek') { G.U.h = this; G.U.tik(dt); if (G.ph !== 'utek') return; }
    if (this.bezCasu()) return; if ((G.left -= dt) <= 0) { G.left = 0; this.dal(); }
  }

  // ---------- příkazy ----------
  prikaz(id, e) { const p = this.kdo(id); if (!p || !e || typeof e.k !== 'string') return 'kdo'; const why = own(PRIKAZY, e.k) ? PRIKAZY[e.k](this, p, e) : 'nic'; if (why && !['pumpa', 'vol'].includes(e.k)) this.vzkaz(p, 'ne', { why }); return why || null; }
  // ---------- co kdo smí vidět ----------
  verejne(extra = {}) {
    const G = this.G, kon = G.ph === 'konec', F = G.F, od = ['zamek', 'rozjezd', 'naraz', 'zaznam'].includes(G.ph);
    return { ph: G.ph, rem: Math.round(G.left), dur: G.dur, pz: G.pz, set: { ...G.set, vyhra: !G.set.tajna || kon ? G.set.vyhra : '' }, str: G.ph === 'pravidla' ? G.str : undefined, kolo: G.kolo, vlak: G.vlak, prdi: this.smiPrd(), F: F ? { n: F.n, ce: F.kol.map((k, i) => (F.kryt === i ? 'krtek' : k.ce)), kan: G.sab.some((s) => s.s === 'poplach') ? null : F.kan, kol: od ? F.kol.map((k) => k.ty) : undefined, vys: G.ph === 'naraz' ? F.vys : undefined } : null, sab: G.sab.map((s) => ({ s: s.s, ko: s.ko, ms: Math.round(s.ms) })), U: G.U && ['prestup', 'utek', 'dojezd'].includes(G.ph) ? G.U.verejne() : undefined, kandidati: G.ph === 'hlasovani' ? Object.keys(G.hlasy).length : undefined, oc: kon ? G.oc : undefined, por: kon ? G.por : undefined,
      P: this.hraci().map((p) => ({ id: p.id, nm: p.nm, av: p.av, lv: p.lv, s: p.seat, bot: p.bot, ok: G.ph === 'pravidla' ? !!p.ok : undefined, pts: p.pts, z: p.ziv, zi: p.zije, vo: G.ph === 'volba' ? p.vol !== null : undefined, l: od && p.vol !== null ? p.vol : undefined, om: p.om > 0 ? Math.round(p.om) : undefined, vi: p.visi || undefined, hel: p.hel ? undefined : 0, st: kon ? p.st : undefined, rp: kon ? p.rp : undefined, a: p.a })), ...extra };
  }
  tajne(id) { const p = this.kdo(id), G = this.G; if (!p) return null; return { a: p.a, vol: p.vol, auto: p.auto, om: Math.round(p.om), cd: Math.round(p.cd), cm: p.cm, pv: !!p.prvni, pa: Math.round(p.pauza), sm: Math.round(p.smT), en: Math.floor(p.en), lano: p.lano, pts: p.pts, ziv: p.ziv, zije: p.zije, log: p.log, hlas: G.hlasy[p.id] || null, um: G.U && G.U.p && G.U.p[p.id] ? Math.round(G.U.p[p.id].q * 100) : undefined }; }
}

const PRIKAZY = {
  vol(h, p, e) { // směr: 0 vlevo, 1 rovně, 2 vpravo. Jde měnit až do zamčení.
    const G = h.G; if (G.pz) return 'pauza'; if (G.ph !== 'volba') return 'pozde'; if (!p.zije) return 'duch'; if (p.om > 0) return 'smrad'; if (![0, 1, 2].includes(e.l)) return 'nic'; if (p.vol === e.l) return null; if (p.vol !== null) { p.st.zmen++; p.zm++; p.z0 = p.vol; } p.vol = e.l; p.tz = G.T; h.ev('volba', { p: p.id, zm: p.zm }); return null;
  },
  prd(h, p) { // zasáhne vozíky vedle sebe, na drezíně všechny a ještě přidá turbo
    const G = h.G; if (G.pz) return 'pauza'; if (!p.zije) return 'duch'; if (!h.smiPrd()) return 'ted'; if (p.om > 0) return 'smrad'; if (p.cd > 0) return 'nabiji'; const V = h.zivi(), i = V.indexOf(p), zas = []; p.cd = p.cm = R.PRD.cd; p.prvni = false; p.st.prd++;
    V.forEach((q, j) => { const ms = G.ph === 'utek' ? R.PRD.utek : R.PRD.omamen[Math.abs(i - j)] || 0; if (q === p || !ms || q.klid > 0) return; q.om = ms; q.klid = ms + R.PRD.klid; q.rea = h.vyber(R.REAKCE); zas.push({ id: q.id, rea: q.rea, ms }); h.vzkaz(q, 'smrad', { kdo: p.id, ms }); }); p.st.zas += zas.length; if (zas.length) h.body(p, R.BODY.prd * zas.length, 'prd'); if (G.ph === 'utek') G.U.turbo = R.PRD.turbo; h.ev('prd', { p: p.id, v: Math.floor(h.rnd() * R.OBLAKY.length), zas }); h.vzkaz(p, 'prdl', { n: zas.length }); return null;
  },
  lano(h, p, e) { // zachránit kamaráda, který visí nad propastí
    const G = h.G, q = h.kdo(e.ko); if (G.pz) return 'pauza'; if (G.ph !== 'naraz' || G.dur - G.left > R.ZACHRANA) return 'pozde'; if (!p.zije || p.visi || !p.lano) return 'lano'; if (!q || !q.visi || q === p) return 'pozde'; q.visi = false; q.ziv = 1; p.lano = 0; p.st.zach++; h.vzkaz(p, 'hrdina', { kdo: q.id, b: h.body(p, R.BODY.lano, 'lano') }); h.vzkaz(q, 'zachranen', { kdo: p.id }); G.F.lana.push([p.id, q.id]); h.ev('lano', { p: p.id, ko: q.id }); return null;
  },
  sabotaz(h, p, e) { return triky.pouzij(h, p, e); },
  emoce(h, p, e) { if (p.zije && h.G.ph !== 'konec') return 'nic'; if (!own(R.EMOCE, e.e)) return 'nic'; if (p.emT > 0) return 'pomalu'; if (e.e === 'smrad') { if (p.smT > 0) return 'nabiji'; p.smT = R.DUCH.smrad; } p.emT = R.DUCH.emoce; h.ev('emoce', { p: p.id, e: e.e }); return null; },
  pumpa(h, p, e) { const G = h.G; if (G.pz || G.ph !== 'utek') return 'pozde'; if (!p.zije) return 'duch'; if (p.om > 0) return 'smrad'; return G.U.pumpuj(p, e.b); },
  hlas(h, p, e) { const G = h.G; if (G.ph !== 'hlasovani') return 'pozde'; if (!h.kdo(e.ko) || e.ko === p.id) return 'nic'; G.hlasy[p.id] = e.ko; h.ev('hlasoval', { p: p.id }); return null; },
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
  nastav(v) { const S = this.G.set; if (R.casOk(v.cas)) S.cas = v.cas; for (const [k, ok] of Object.entries({ kola: [4, 6, 8, 10], tezke: [0, 1, 2], vyhoda: [0, 1, 2], zaz: [0, 1, 2], tajna: [false, true], hudba: [false, true], chytri: [0, 1, 2] })) if (own(v, k) && ok.includes(v[k])) S[k] = v[k]; if (typeof v.vyhra === 'string') S.vyhra = v.vyhra.slice(0, 60); this.dirty = true; },
  strana(n) { const G = this.G; if (G.ph !== 'pravidla') return; n = clamp(n, 0, R.PRAVIDEL - 1); if (n !== G.str) { G.str = n; this.ev('strana'); } },
  pauza(v) { const G = this.G; if (G.ph === 'lobby' || G.ph === 'konec') return; G.pz = v === undefined ? !G.pz : v; this.ev('pauza', { v: G.pz }); },
  doLobby() { Object.assign(this.G, { ph: 'lobby', left: 0, dur: 0, pz: false, F: null, U: null, sab: [], sabL: [], oc: null, por: null, kolo: 0 }); this.hraci().forEach((p) => this.cisty(p)); this.ev('faze', { ph: 'lobby' }); },
  doplnit() { for (let i = 0; i < R.MIST && this.hraci().length < R.MIST; i++) this.bot(true); },
  bot(pridat) { const G = this.G; if (G.ph !== 'lobby' && G.ph !== 'konec') return; const B = this.hraci().filter((p) => p.bot); if (!pridat) { if (B.length) this.odpoj(B[B.length - 1].id); return; } const mam = B.map((p) => p.av), d = BOTI.find((b) => !mam.includes(b.av)); if (d && this.hraci().length < R.MIST) this.pripoj({ id: 'bot-' + d.av, nm: d.nm, av: d.av, lv: 1, bot: true }); },
});
