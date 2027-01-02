// Televize: hostitel hry. Běží tu rozhodčí, kreslí se důl a odsud jde stav do telefonů.
import qrcode from 'qrcode-generator';
import { Hra } from '../server/engine.js';
import { Boti } from '../server/boti.js';
import { joinRoom } from '../shared/net.js';
import { vytvorSvet } from './svet.js';
import { Rezie } from './rezie.js';
import { Zaznam, zKlipu } from '../shared/zaznam.js';
import { obrazek, jePostava } from '../shared/avatars.js';
import { obrPozy } from '../shared/pozy.js';
import { kresba } from '../shared/obrazky.js';
import { ICO } from '../shared/ikony.js';
import { sfx, duni, hlidejZvuk, hudba, hudbaHraje, hudbaOdZacatku, utekNacti, utekHudba, utekStav, unlock, autoUnlock, running, volume, rekni } from '../shared/sound.js';
import { VERSION, checkServer, forceFresh } from '../shared/version.js';
import { el, store, bdi } from '../shared/dom.js';
import * as R from '../rules/index.js';
import * as Rek from './rekordy.js';
import * as Ti from './titulky.js';
import { strany } from './pravidla.js';
const { pl } = R, KEY = 'dul-televize', clamp = (v, a, b) => Math.max(a, Math.min(b, v)), SMER = ['VLEVO', 'ROVNĚ', 'VPRAVO'], SIP = ['vlevo', 'rovne', 'vpravo'];
const KOLONKY = [['jizda', 'Jízda'], ['zlato', 'Zlato'], ['prd', 'Prdy'], ['lano', 'Lana'], ['duch', 'Strašení'], ['utek', 'Útěk'], ['hvezda', 'Hvězda']];

export function spustTV(root, tempo = 1) {
  let ul = store.get(KEY); if (!ul || !ul.G || !ul.at || Date.now() - ul.at > 20 * 60000) ul = null;
  const fronta = [], h = new Hra(ul && ul.G, { ven: (e) => { if (e.t === 'konecKola') poKole(); else fronta.push(e); }, set: store.get('dul-nastaveni') || {}, pritomen: (p) => online(p) });
  const start = Date.now(), videni = {}, tajnosti = (ul && ul.tj) || {}, venku = (ul && ul.vn) || {}, online = (p) => p.bot || Date.now() - (videni[p.id] || start) < 13000; // po obnovení televize dostanou telefony chvilku, než se ozvou
  const boti = new Boti(h, Math.random, (p) => !p.bot && Date.now() - (videni[p.id] || start) > 20000);
  const link = new URL(location.href); ['tv', 'tempo', 'hrac', 'r'].forEach((k) => link.searchParams.delete(k)); link.searchParams.set('v', VERSION); link.hash = h.G.code; const url = link.href;
  document.documentElement.classList.add('tele'); root.className = 'host';
  const titul = ['DŮLNÍ', 'EXPRES'].map((w) => `<span>${w.split('').map((c, i) => `<i style="--i:${i};--n:${w.length}">${c}</i>`).join('')}</span>`).join('');
  root.innerHTML = `<div class="ram"><canvas class="svet"></canvas><div class="tv">
    <svg class="lana" viewBox="0 0 1600 900" aria-hidden="true"></svg><div class="znacky" hidden>${[0, 1, 2].map((l) => `<div><div class="ced"></div><b>${SMER[l]}</b><small></small><img class="pozor" src="${kresba('k_vydesi', 260)}" alt="" hidden></div>`).join('')}</div>
    <div class="jmena">${R.BARVY.map((b) => `<div class="jm" style="--c:${b.c};--d:${b.d}"></div>`).join('')}</div><div class="plave"></div>
    <div class="hud" hidden><div class="cas"><b></b></div><div class="cedule"><small></small><b></b></div><div class="ptacek"><img alt=""><p hidden></p></div></div>
    <div class="karty" hidden></div><div class="pas" hidden><div class="rytmus"><i class="tl">${ICO.tlacit}</i><i class="ta">${ICO.tahnout}</i></div><div class="draha">${R.USEKY.map((u) => `<span><b>${u.n}</b></span>`).join('')}<i class="bal">${ICO.balvan}</i><i class="dre">${ICO.prilba}</i></div><p class="spolu"></p></div>
    <div class="uvod"><h1 aria-label="Důlní expres">${titul}</h1><p class="podtitul">Chaos pod zemí</p><div class="lkarta"><div class="qr"></div><div><p class="velke">Naskenujte kód telefonem</p><p>Kdo skenovat nemůže, otevře<br><b class="adr"></b><br>a napíše kód</p><p class="pin">${h.G.code}</p></div></div><p class="stav"></p></div>
    <div class="panel" hidden></div><div class="pripr" hidden></div><div class="tri" hidden></div><div class="hlas" hidden></div><div class="duchove" aria-hidden="true"></div><div class="vhs" hidden><div class="zahlavi"><i></i><b>OKAMŽIK SMĚNY</b><span></span></div><p></p><div class="intro"><b>OKAMŽIK SMĚNY</b><small>Důlní televize přináší záznam</small></div></div><p class="ticho" hidden>Zvuk je vypnutý. Zmáčkni OK na ovladači.</p><div class="poplach"></div>
    <div class="tlac"><button class="go" type="button">Začít hru</button><button class="dopl" type="button">Doplnit počítačem</button><button class="zv" type="button">Zapnout zvuk a celou obrazovku</button></div>
    <p class="ver">Verze ${VERSION}</p><p class="sit" hidden></p><div class="roh"><button class="oz" type="button" aria-label="Nastavení">${ICO.ozub}</button><button class="dum" type="button" aria-label="Zpět na výběr her">${ICO.dum}</button><button class="pz" type="button" aria-label="Pauza">${ICO.pauza}</button><button class="poh" type="button" aria-label="Síň slávy">${ICO.hvezda}</button><button class="zv2" type="button" aria-label="Zapnout zvuk">${ICO.ucho}</button></div>
    <div class="zaves" hidden><div class="okno" role="dialog"></div></div></div></div>`;
  const $ = (s) => root.querySelector(s), jmena = [...root.querySelectorAll('.jm')], znacky = [...root.querySelectorAll('.znacky > div')], S = vytvorSvet($('.svet')), r = new Rezie(h), Z = new Zaznam(R.ZAZNAM);
  if (!S) { root.innerHTML = '<div class="nejde"><h1>Tahle televize neumí 3D</h1><p>Důlní expres potřebuje prohlížeč s podporou WebGL. Zkus jiný prohlížeč, nebo hru pusť z notebooku.</p></div>'; return; }
  { const q = qrcode(0, 'M'); q.addData(url); q.make(); const n = q.getModuleCount(), Z = 12, k = el('canvas', { width: (n + 6) * Z, height: (n + 6) * Z, role: 'img', 'aria-label': 'QR kód pro připojení' }), c = k.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, k.width, k.height); c.fillStyle = '#1b0d08'; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) c.fillRect((x + 3) * Z, (y + 3) * Z, Z, Z); $('.qr').append(k); // plátno tmavý režim televize neobrátí
    $('.adr').textContent = (link.host + link.pathname).replace(/\/(index\.html)?$/, ''); }
  const kdo = (id) => h.kdo(id), jm = (id) => (kdo(id) ? kdo(id).nm : 'Někdo'), sed = (id) => (kdo(id) ? kdo(id).seat : 0), vsichni = () => h.hraci();
  const hl = (p, px = 120) => `<img class="hl" style="--c:${R.BARVY[p.seat].c}" src="${obrazek(p.av, p.seat, px, { hlava: true })}" alt="">`;

  // ---------- síť ----------
  let net = null, posl = 0; const sPriv = {};
  const vedouci = () => { const on = vsichni().filter((p) => !p.bot && online(p)).sort((a, b) => a.n - b.n), b = kdo(h.G.boss); if (b && !b.bot && online(b)) return b.id; const x = on.find((p) => p.lv === 2) || on[0]; return x ? x.id : null; };
  function zprava(m) {
    if (!m || m.t !== 'b' || typeof m.id !== 'string' || !/^[a-z0-9]{6,24}$/.test(m.id) || !m.me || typeof m.tj !== 'string') return; const now = Date.now(), me = m.me; if (tajnosti[m.id] && tajnosti[m.id] !== m.tj) return;
    if (venku[m.id]) { if (m.zn !== venku[m.id]) { if (net) net.sendTo(m.id, m.tj, { t: 'ven', k: venku[m.id] }); return; } delete venku[m.id]; } // vyhozený se vrátí, až sám ťukne
    const nm = String(me.nm || 'Horník').slice(0, 12), av = jePostava(me.av) ? me.av : 'liska', lv = clamp(me.lv | 0, 0, 2), p = h.pripoj({ id: m.id, nm, av, lv }); if (!p) { if (net) net.sendTo(m.id, m.tj, { t: 'plno' }); return; }
    tajnosti[m.id] = m.tj; if (!online(p)) h.dirty = true; videni[p.id] = now; for (const e of Array.isArray(m.ev) ? m.ev.slice(0, 40) : []) if (e && e.n > p.a) { const q = kdo(p.id); q.a = e.n; h.dirty = true; if (e.k === 'odejit') { if (h.G.ph === 'lobby') h.odpoj(p.id); return; } h.prikaz(p.id, e); if (e.k === 'set') store.set('dul-nastaveni', h.G.set); }
  }
  function odesli(now) {
    if (!net) return; const b = vedouci(); if (b !== h.G.boss) { h.G.boss = b; h.dirty = true; }
    if ((h.dirty && now - posl > 180) || now - posl > 1500) {
      posl = now; const zm = h.dirty; h.dirty = false; const v = h.verejne({ t: 's', ver: VERSION, lead: h.G.boss, zv: running() }); v.P.forEach((p) => { p.on = online(kdo(p.id)); }); net.send(v);
      for (const p of vsichni()) { if (p.bot || !tajnosti[p.id]) continue; const t = h.tajne(p.id), k = JSON.stringify({ ...t, cd: Math.ceil(t.cd / 1000), om: t.om > 0, pa: t.pa > 0, sm: t.sm > 0, en: Math.floor(t.en / 5) }), q = sPriv[p.id] || (sPriv[p.id] = { k: '', t: 0 }); if (k !== q.k || (zm && now - q.t > 1500) || now - q.t > 4000) { q.k = k; q.t = now; net.sendTo(p.id, tajnosti[p.id], { t: 'p', ...t }); } }
    }
  }

  // ---------- drobnosti na obrazovce ----------
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';'), j = (id) => `<b style="color:${R.BARVY[sed(id)].d}">${esc(jm(id))}</b>`, im = (k) => `<i class="ik">${ICO[k]}</i>`;
  let st = null, lanaL = [], Kl = null, novi = []; const fig = (id) => st && st.V.find((v) => v.i === sed(id)), HLAVA = 3.1;
  const umisti = (n, x, y) => { n.style.left = x * 100 + '%'; n.style.top = y * 100 + '%'; }, plav = (id, html, cls = '', ms = 1700) => { const v = fig(id); if (!v) return; const [x, y] = S.na(v.x, v.y + Math.max(0, v.fy) + HLAVA, v.s), n = el('div', { class: 'pl ' + cls, html }); umisti(n, clamp(x, 0.06, 0.94), clamp(y, 0.12, 0.8)); $('.plave').append(n); setTimeout(() => n.remove(), ms); };
  let hT, hPri = 0; const hlas = (html, ms = 2800, mluv) => { if (Kl) return; const n = $('.hlas'); n.innerHTML = html; n.hidden = false; n.style.animation = 'none'; void n.offsetWidth; n.style.animation = ''; clearTimeout(hT); hT = setTimeout(() => { n.hidden = true; }, ms); if (mluv) rekni(mluv); }, disp = (t, ms) => hlas(`${im('pistalka')} ${esc(t)}`, ms, t);
  // všechno, co se má v záznamu zopakovat, jde přes fx a zv
  const fx = (n, ...a) => { S.efekt[n](...a); Z.udalost(r.ct, 'fx', { n, a }); }, zv = (n, ...a) => { sfx(n, ...a); Z.udalost(r.ct, 'zv', { n, a }); }, vtip = (o) => { if (o) Z.udalost(r.ct, 'vtip', { ...o, i: o.kdo ? sed(o.kdo) : -1 }); }, nahodne = (a) => a[Math.floor(Math.random() * a.length)];
  const S_ = () => 48 + (Math.max(1, h.G.kolo) - 1) * 144, KX = (l) => (l - 1) * 5.4;

  // ---------- co se stalo ve hře ----------
  const U = {
    join: () => { sfx('join'); lide(); },
    volba: (e) => { const p = kdo(e.p); zv('vyber'); karty(); if (e.zm > 0) plav(e.p, e.zm > 2 ? 'Zmatek!' : 'Mění!', 'zl'); if (p && e.zm === 0) plav(e.p, im('fajfka'), 'ano'); }, // kam, to televize neřekne
    odpocet: () => { if (h.G.set.cas !== 0) hlas('<b>Všichni vybrali. Jedeme!</b>', 1800); },
    prd: (e) => { const v = fig(e.p); if (!v) return; zv('prd'); fx('prd', v.x, v.y + 1.7, v.s - st.s, e.v); r.nalada(e.p, 'prdi', 1500); r.kanarek('vydesi', 2600); plav(e.p, ['PRD!', 'PRRRD!', 'BRUMPF!', 'PFFFT!', 'TRÚÚÚ!'][e.v], 'prd_', 2000); e.zas.forEach((q, k) => setTimeout(() => plav(q.id, nahodne(['Fuj!', 'Fuuuj!', 'Ble!', 'Kdo to byl?!', 'Dusím se!']), 'fuj'), 350 + k * 220)); if (e.zas.length) setTimeout(() => zv('panika'), 250); if (Math.random() < 0.7) setTimeout(() => { if (!Kl) disp(nahodne(R.DISPECER).replace('{kdo}', jm(e.p)), 3200); }, 900); vtip(Ti.zPrdu(e, jm, h.zivi().length)); },
    sabotaz: (e) => { const d = R.SABOTAZE[e.s]; hlas(`${im(e.s)} Duch ${j(e.p)}: <b>${d.n}!</b> ${d.cil ? `${im('jeden')} ${j(e.ko)}` : `${im('vsichni')} Všem`}`, 2800); if (e.s === 'poplach') { zv('sirena'); r.kanarek('vydesi', 3000); $('.poplach').classList.add('ser'); setTimeout(() => $('.poplach').classList.remove('ser'), 3000); } if (e.s === 'duch') leti('duch', `<img src="${obrPozy(kdo(e.p).av, sed(e.p), 560, 'duch')}" alt="">`, 2900), zv('duch'); if (e.s === 'krtek') leti('krtek_', `<img src="${kresba('krtekB', 300)}" alt="">`, 3300), zv('tapky'), zv('smich'); if (e.s === 'dynamit') { r.otres(1.5); zv('bum'); const s = st.s; fx('vybuch', Math.random() < 0.5 ? -4.6 : 4.6, 2.6, s + (h.G.ph === 'utek' ? -6 : 8)); r.kanarek('vydesi', 1800); } if (e.s === 'helma') { r.hl[e.ko] = r.ct + 9000; zv('boing'); plav(e.ko, im('helma'), 'uleti', 1900); } if (e.s === 'bryle') { zv('foukne'); plav(e.ko, im('bryle'), 'uleti', 1900); } if (e.s === 'barvy') zv('nafouk'); },
    emoce: (e) => { const n = el('div', { class: 'emo e_' + e.e, html: `${im(e.e === 'helma' ? 'smich' : e.e)}<b style="background:${R.BARVY[sed(e.p)].c}">${esc(jm(e.p))}</b>` }); n.style.left = 12 + Math.random() * 70 + '%'; $('.duchove').append(n); setTimeout(() => n.remove(), 2600); sfx({ helma: 'smich', dynamit: 'prasky', klaun: 'boing', palec: 'bod', lebka: 'buu', smrad: 'prd' }[e.e]); },
    zamceno: () => { zv('vyhybka'); rekni('Zamčeno!'); karty(); },
    dopad: (e) => dopad(e),
    lano: (e) => { r.zachranen(e.ko); zv('lano'); setTimeout(() => zv('hotovo'), 350); lanaL.push({ a: e.p, b: e.ko, t: 900 }); hlas(`${im('lano')} ${j(e.p)} hází lano. <b>${esc(jm(e.ko))} je zpátky!</b>`, 2800); plav(e.p, '+' + R.BODY.lano, 'body'); r.nalada(e.p, 'hodlano', 1000); vtip(Ti.zLana(e, jm)); karty(); },
    vyrazen: (e) => { zv('duch'); novi.push(e.p); karty(); },
    lenoch: (e) => { hlas(`<b>${esc(jm(e.maka))}</b> maká a <b>${esc(jm(e.p))}</b> se fláká!`, 2600); zv('smich'); vtip(Ti.zLenocha(e, jm)); }, rytmus: (e) => { hlas(`<b>Paráda! ${e.n}× společně!</b>`, 1700); zv('bod'); },
    doba: (e) => { for (const [id, q] of e.q) { const n = $(`.karta[data-id="${id}"] .rb`); if (n) { n.className = 'rb ' + (q > 0.9 ? 'super' : q > 0.5 ? 'dobre' : q > 0 ? 'mimo' : 'nic'); } } const c = $('.spolu'); c.textContent = e.combo > 1 ? `Společně ${e.combo}×` : 'Pumpujte všichni stejně!'; c.classList.toggle('jo', e.combo > 1); },
    blizko: () => { zv('ryk'); r.kanarek('vydesi', 2400); disp('Balvan je za vámi! Přidejte!', 2200); vtip(Ti.zBlizka()); },
    cil: (e) => { vtip(Ti.zKonce(e.win)); },
    hlasoval: () => { sfx('tuk'); hlasovani(); },
    ok: (e) => { priprava(); if (e.v) sfx('bod'); }, strana: () => { pravidla(); sfx('vyber'); }, pripraveni: () => { priprava(); sfx('hotovo'); hlas('<b>Všichni připraveni. Nastupovat!</b>', 1700); },
    vyhozen: (e) => { if (!e.bot) { venku[e.p] = 1 + Math.floor(Math.random() * 1e9); if (net && tajnosti[e.p]) net.sendTo(e.p, tajnosti[e.p], { t: 'ven', k: venku[e.p] }); delete videni[e.p]; } lide(); lobby(); sfx('kos'); hlas(e.za ? `<b>${esc(e.nm)}</b> už nehraje. Místo něj jede <b>${e.za}</b>.` : `<b>${esc(e.nm)}</b> už nehraje. Místo je volné.`, 3200); },
    pauza: () => { ukazPauzu(); hudbaDle(); }, faze: (e) => faze(e.ph),
  };
  const leti = (c, html, ms) => { const n = el('div', { class: c, html }); $('.duchove').append(n); setTimeout(() => n.remove(), ms); };
  function dopad(e) {
    const s = S_() + 56, L = [0, 1, 2].map((l) => Object.keys(e.vys).filter((id) => e.vys[id].l === l)); r.otres(0.2); let bed = 0;
    L.forEach((ids, l) => { if (!ids.length) return; const k = e.kol[l], x = KX(l); if (R.zla(k.ty)) { bed += ids.length; fx('naraz', x, s, k.co); zv({ kadibudka: 'prasky', svaciny: 'plechy', kybl: 'voda', krtek: 'boing', spac: 'boing', vyztuz: 'prasky', balvan: 'bum' }[k.co]); zv('pad'); r.otres(k.ty === 'zaval' ? 1.6 : 1.1); ids.slice(1).forEach((_, i) => setTimeout(() => { zv('plechy'); fx('naraz', x, s - 2.5, 'x'); r.otres(0.8); }, 160 * (i + 1) / tempo)); } else if (k.ty === 'zlata') { fx('zlato', x, s); zv('zlato'); } else if (k.ty === 'blativa') { fx('blato', x, s); zv('blato'); } else if (k.ty === 'falesna') { fx('plan', x, s); zv(k.co === 'strasak' ? 'buu' : 'foukne'); } });
    for (const [id, v] of Object.entries(e.vys)) { const zl = R.zla(v.ty); setTimeout(() => plav(id, zl ? (e.visi.includes(id) ? '<b>POMOC!</b>' : `−1 ${im('srdce')}`) : `+${v.b}`, zl ? 'au' : v.ty === 'zlata' ? 'body zl_' : 'body', 2200), (zl ? 500 : 350) / tempo); if (v.strach) setTimeout(() => hlas(`${im('duch')} Duch ${j(v.strach)} to vystrašil: +${R.BODY.sabotaz}`, 2200), 1500); }
    r.kanarek(bed > 1 ? (e.kol.some((k, l) => k.ty === 'zaval' && L[l].length) || e.visi.length ? 'leti' : 'hlava') : e.visi.length ? 'leti' : bed ? 'vydesi' : 'klid', 2600); if (bed) zv('panika'); else zv('cvrlik');
    const hlavni = L.map((ids, l) => ({ ids, k: e.kol[l] })).filter((q) => q.ids.length).sort((a, b) => R.zla(b.k.ty) - R.zla(a.k.ty) || b.ids.length - a.ids.length)[0]; if (hlavni && !e.visi.length) setTimeout(() => { if (!Kl) disp(nahodne(R.PREKAZKY[hlavni.k.ty][hlavni.k.co]), 2600); }, 700 / tempo);
    if (e.visi.length) { const mam = h.zivi().some((p) => !p.visi && p.lano); setTimeout(() => hlas(mam ? `${im('lano')} <b>Zachraňte ${e.visi.map((id) => j(id)).join(' a ')}!</b> V telefonu: HOĎ LANO!` : `${im('duch')} <b>Nikdo nemá lano…</b>`, 2900, mam ? 'Hoďte lano!' : ''), 500 / tempo); }
    const o = Ti.zDopadu(e, jm, kdo); o.forEach(vtip); karty();
  }

  // ---------- záznam ----------
  let klipy = [];
  const delka = (k) => R.ZAZNAM.uvod + (k.do - k.od) / R.ZAZNAM.rychlost + R.ZAZNAM.konec;
  function poKole() { // konec kola: nejlepší chvilku schovat na konec hry a možná ji hned pustit
    const k = Z.nej({ pred: 900, po: 2500, prah: 20, od: r.ct - 9000 }), G = h.G, x = G.set.zaz; if (!k) return; k.velky = Z.nej({ pred: 1900, po: 3200, od: r.ct - 9000 }) || k; klipy.push(k.velky); klipy.sort((a, b) => b.body - a.body); klipy.length = Math.min(4, klipy.length);
    if (x === 2 || (x === 1 && k.body >= R.ZAZNAM.prah && G.zaz < R.ZAZNAM.mezi && h.zivi().length)) { G.zaz++; pust(k); h.faze('zaznam', delka(k)); }
  }
  function pust(k) { k.videno = true; (k.velky || {}).videno = true; Kl = { k, t: 0, T: k.od, e: 0 }; S.cisti(); const v = $('.vhs'); v.hidden = false; v.classList.add('uv'); v.querySelector('p').textContent = k.hlavni.t || 'Důlní chvilka'; $('.hlas').hidden = true; $('.plave').textContent = ''; sfx('bubny'); }
  function snimekZaznamu(dt) {
    const K = Kl, Zz = R.ZAZNAM; K.t += dt; const jede = K.t > Zz.uvod; if (jede && $('.vhs').classList.contains('uv')) { $('.vhs').classList.remove('uv'); sfx('zpomal'); rekni(K.k.hlavni.t || ''); } const T = K.T = Math.min(K.k.do, K.k.od + Math.max(0, K.t - Zz.uvod) * Zz.rychlost), E = K.k.ev;
    const q = zKlipu(K.k, T), A = q.V.find((v) => v.i === K.k.hlavni.i && v.vid), m = clamp((T - K.k.od) / 900, 0, 1), u = m * m * (3 - 2 * m), c = q.k.slice(); if (A) { const s = q.sc === 'stola' ? 0.62 : 0.4, ty = A.y + Math.max(0, A.fy) * 0.7 + 1.9; c[3] += (A.x - c[3]) * u * 0.85; c[4] += (ty - c[4]) * u * 0.85; c[5] += (-A.s - c[5]) * u * 0.85; c[0] += (A.x - c[0]) * u * s * 0.6; c[1] += (ty + 2.6 - c[1]) * u * s * 0.55; c[2] += (-A.s - c[2]) * u * s * 0.5; } /* ať záběr neschová zeď s vraty */ if (q.sc === 'stola') for (const f of q.F) { const z = -c[2] - f.S; if (z > 14 && z < 40) c[1] = Math.max(c[1], z > 22 ? 10.5 : 7); } q.k = c; st = q; S.kresli(q, jede ? dt * Zz.rychlost : 0);
    while (jede && K.e < E.length && E[K.e].T <= T) { const e = E[K.e++]; if (e.typ === 'fx') S.efekt[e.n](...e.a); else if (e.typ === 'zv') sfx(e.n, ...e.a); } const s = Math.max(0, (T - K.k.od) / 1000); $('.zahlavi span').textContent = `00:${String(Math.floor(s)).padStart(2, '0')}:${String(Math.floor(s * 100) % 100).padStart(2, '0')}  0,4×`;
  }
  const konecZaznamu = () => { if (!Kl) return; Kl = null; $('.vhs').hidden = true; S.cisti(); };

  // ---------- fáze ----------
  // písnička začne, až když se rozjedou vozíky, a hraje do konce hry; v úvodu a u pravidel je ticho. Při útěku ji vystřídá její úsek nastříhaný přesně do rytmu.
  const HLAS = { nastup: 0.5, jizda: 0.46, volba: 0.28, zamek: 0.16, rozjezd: 0.34, naraz: 0.22, okamzik: 0.14, zaznam: 0.14, prestup: 0.16, dojezd: 0.26, hlasovani: 0.32, konec: 0.44 }; const UTEK_HL = 0.6;
  let casy = [], tik_ = 0, buben = 0; const po = (ms, f) => casy.push(setTimeout(f, ms / tempo));
  function hudbaDle() { const G = h.G; if (!G.set.hudba || G.pz || G.ph !== 'utek') utekHudba(0); hudba(G.set.hudba && !G.pz ? HLAS[G.ph] || 0 : 0, 'hudba.mp3?v=' + VERSION); }
  const lide = () => { klicK = ''; karty(); };
  function faze(ph, obnova) {
    casy.forEach(clearTimeout); casy = []; const G = h.G, pa = $('.panel'); root.dataset.ph = ph; root.dataset.str = G.kolo % 2; r.faze(obnova && G.dur < 1e5 ? G.dur - G.left : 0); if (ph === 'nastup') hudbaOdZacatku(); hudbaDle(); if (!['lobby', 'pravidla', 'konec', 'hlasovani'].includes(ph) && G.set.hudba) utekNacti('utek.mp3?v=' + VERSION); pa.hidden = true; pa.className = 'panel ' + ph; $('.tri').hidden = true; if (!['zaznam', 'okamzik'].includes(ph)) konecZaznamu(); miaZa = 3500 + Math.random() * 6000; tik_ = buben = 0;
    const hud = !['lobby', 'pravidla', 'konec', 'zaznam', 'okamzik', 'hlasovani'].includes(ph); $('.hud').hidden = !hud; $('.karty').hidden = !hud; $('.pas').hidden = ph !== 'utek' && ph !== 'prestup'; $('.uvod').hidden = ph !== 'lobby'; $('.pripr').hidden = ph !== 'pravidla'; $('.znacky').hidden = true; lobby(); karty();
    duni('vlak', { nastup: 0.5, jizda: 0.55, rozjezd: 0.8 }[ph] || 0); duni('otres', ph === 'prestup' ? 0.5 : ph === 'utek' ? 0.5 : 0); duni('voda', 0); const c = $('.cedule'); c.querySelector('small').textContent = ['prestup', 'utek', 'dojezd'].includes(ph) ? 'Poslední část směny' : ph === 'nastup' ? 'Důlní expres' : `Výhybka ${G.kolo} z ${G.set.kola}`; c.querySelector('b').textContent = { nastup: 'Nastupovat!', jizda: 'Jede se!', volba: 'Kam pojedeš?', zamek: 'Zamčeno!', rozjezd: 'Držte si helmy!', naraz: 'Tak co tam bylo?', prestup: 'Útěk před balvanem', utek: 'Pumpujte!', dojezd: G.U && G.U.win ? 'Jste venku!' : 'Dohnal vás!' }[ph] || '';
    if (ph === 'lobby') { klipy = []; Z.smaz(); } if (ph === 'pravidla') { klipy = []; Z.smaz(); pa.hidden = false; pravidla(); priprava(); S.predem(vsichni().map((p) => [p.av, p.seat])); }
    if (ph === 'nastup') { sfx('zvon_'); hlas('<b>Nastupovat! Expres odjíždí!</b>', 2400, 'Nastupovat! Důlní expres odjíždí!'); po(2450, () => zv('ryk')); }
    if (ph === 'jizda') { if (G.kolo === 1 && !obnova) po(1200, () => hlas(`Za jízdy můžete <b>prdět</b>! ${im('prd')}`, 3000)); po(R.FAZE.jizda - 1500, () => { zv('brzda'); fx('jiskry', -0.9, st.s, 10); fx('jiskry', 0.9, st.s, 10); duni('vlak', 0.15); }); }
    if (['jizda', 'prestup'].includes(ph) && novi.length) { const L = novi.filter(kdo); novi = []; if (L.length && ph === 'jizda') po(500, () => hlas(`${im('duch')} ${L.map(j).join(' a ')} ${L.length > 1 ? 'straší' : 'teď straší'} jako <b>duch šachty</b>!`, 3200)); }
    if (ph === 'volba') { znac(); sfx('zvonek'); duni('vlak', 0); if (!obnova) rekni(G.kolo === 1 ? 'Kam pojedeš? Vyber v telefonu!' : 'Kam pojedeš?'); } if (ph === 'zamek') { znac(); } if (ph === 'rozjezd') po(900, () => sfx('bubny'));
    if (ph === 'prestup') { zv('ryk'); r.otres(1); const Zi = h.zivi(); pa.innerHTML = `<h2>${G.milost ? 'V závalu skončili všichni. Dostáváte poslední šanci!' : 'Konec kolejí! Rychle na drezínu!'}</h2><div class="jak">${hlavy(Zi)}<p>Střídejte v telefonu ${im('tlacit')}<b>TLAČIT</b> a ${im('tahnout')}<b>TÁHNOUT</b>. Všichni ve stejném rytmu!</p></div>`; pa.hidden = false; rekni('Utíkejte před balvanem! Střídejte tlačit a táhnout.'); po(5200, () => { pa.hidden = true; }); for (let i = 3; i > 0; i--) po(8000 - i * 900, () => tri(i)); po(5000, () => hudba(0)); }
    if (ph === 'utek') { tri('JEĎ!'); sfx('pistalka'); }
    if (ph === 'dojezd') { const w = G.U.win; if (w) { zv('vyhra'); po(1450, () => { zv('zarazka'); r.otres(1.3); fx('prach', 0, 2.5, 13.5, 16, { z: 1.4 }); }); po(1700, () => { disp('Hurá, denní světlo!', 3000); for (const x of [-6, 0, 6]) fx('konfety', x, 5, 2, 30); }); } else { zv('ryk'); po(560, () => { zv('pad'); zv('prd'); r.otres(1.6); fx('prach', 0, 1, st.s, 18, { z: 1.4 }); }); po(1700, () => disp('No nazdar. Placky.', 2600)); po(3600, () => zv('boing')); } }
    if (ph === 'okamzik') { const ted = Z.nej({ pred: 1900, po: 3200, od: r.ct - 24000 }); if (ted) klipy.push(ted); klipy.sort((a, b) => b.body - a.body); const k = klipy.find((q) => !q.videno && q.body >= 45) || klipy[0]; if (k && !obnova) { pust(k); G.dur = G.left = delka(k); } }
    if (ph === 'hlasovani') { sfx('zvonek'); pa.hidden = false; hlasovani(); if (!obnova) rekni('Kdo je hvězda směny? Hlasujte v telefonu.'); } if (ph === 'konec') konec(obnova); ukazPauzu(); h.dirty = true;
  }
  const hlavy = (L) => `<div class="hlavy">${L.map((p) => `<div>${hl(p, 170)}<b>${esc(p.nm)}</b></div>`).join('')}</div>`, tri = (t) => { const n = $('.tri'); n.textContent = t; n.hidden = false; n.style.animation = 'none'; void n.offsetWidth; n.style.animation = ''; clearTimeout(n.t); n.t = setTimeout(() => { n.hidden = true; }, 850); if (typeof t === 'number') sfx('pip', t === 1); };
  function znac() { const F = h.G.F; if (!F) return; $('.znacky').hidden = false; const nej = h.G.sab.some((s) => s.s === 'poplach') ? null : F.kan; znacky.forEach((n, l) => { const k = F.kryt === l ? 'krtek' : F.kol[l].ce; if (n.dataset.k !== k) { n.dataset.k = k; n.firstChild.innerHTML = ICO[k]; n.querySelector('small').textContent = k === 'krtek' ? 'Zakryl to krtek!' : R.CEDULE[k]; } n.querySelector('.pozor').hidden = nej !== l; }); }
  function hlasovani() { const n = Object.keys(h.G.hlasy).length, pa = $('.panel'); pa.innerHTML = `<h2>Kdo je hvězda směny?</h2><p class="jak2">Hlasujte v telefonu. Hvězda dostane <b>+${R.BODY.hvezda} bodů</b>.</p>${hlavy(vsichni())}<p class="kolik">Hlasovalo ${n} ze ${vsichni().length}</p>`; }
  function pravidla() {
    const pa = $('.panel'), G = h.G, ST = strany(vsichni(), G.set), n = Math.min(G.str || 0, ST.length - 1), [nad, telo] = ST[n]; pa.innerHTML = `<h2>${nad}</h2><div class="stranka">${telo}</div><nav><button type="button" class="nz" ${n ? '' : 'disabled'}>Zpět</button><span>${ST.map((_, i) => `<i class="${i === n ? 'tu' : ''}"></i>`).join('')}</span><button type="button" class="nd" ${n < ST.length - 1 ? '' : 'disabled'}>Další</button></nav>`;
    pa.querySelector('.nz').onclick = () => h.strana(n - 1); pa.querySelector('.nd').onclick = () => h.strana(n + 1);
  }
  let prK = ''; function priprava() {
    const L = vsichni(), ceka = L.filter((p) => !p.bot && !p.ok && online(p)), b = kdo(h.G.boss), k = L.map((p) => [p.nm, p.ok, online(p)].join()).join() + h.G.boss; if (k === prK && $('.pripr').firstChild) return; prK = k;
    $('.pripr').innerHTML = `<div class="prl">${L.map((p) => `<div class="${p.ok ? 'ok' : online(p) ? '' : 'pryc'}">${hl(p, 130)}<b>${esc(p.nm)}</b><small>${p.bot ? 'počítač' : p.ok ? 'připraveno' : online(p) ? 'čte pravidla' : 'telefon je pryč'}</small>${p.ok ? `<em>${ICO.fajfka}</em>` : ''}</div>`).join('')}</div><p>${ceka.length ? `Hra začne, až všichni v telefonu ťuknou na <b>Připraveno</b>.${b ? ` Pravidly listuje ${esc(b.nm)}.` : ''}` : '<b>Všichni připraveni!</b>'}</p>`;
  }
  // ---------- vyhlášení ----------
  function konec(obnova) {
    const G = h.G, pa = $('.panel'), por = G.por.map(kdo).filter(Boolean), v = por[0], rem = por.filter((p) => p.pts === v.pts); if (!obnova) { Rek.zapis(G, por); sfx('bubny'); po(1400, () => { sfx('vyhra'); rekni(rem.length > 1 ? 'Remíza!' : 'Zlatý krumpáč získává ' + v.nm + '!'); }); }
    const ohn = () => { if (h.G.ph !== 'konec') return; for (const p of rem) { const f = fig(p.id); if (f) S.efekt.konfety(f.x, f.y + 4, f.s, 26); } po(1900, ohn); }; po(1400, ohn); const kol = KOLONKY.filter(([k]) => por.some((p) => p.rp[k])), jmen = (ids) => ids.map((id) => j(id)).join(' a ');
    pa.innerHTML = `<p class="vit">${im('krumpac')}<span>${rem.length > 1 ? 'Remíza!' : 'Zlatý krumpáč'}<b>${rem.map((p) => esc(p.nm)).join(' a ')}</b></span></p>${G.set.vyhra ? `<p class="ocen">Výhra: <b>${esc(G.set.vyhra)}</b></p>` : ''}
      <ul class="oceneni">${G.oc.slice(1).map((o, i) => `<li style="animation-delay:${(1.9 + i * 0.55) / tempo}s">${im(o.ik)}<div><b>${o.n}</b>${jmen(o.p)}<small>${esc(o.t)}</small></div></li>`).join('')}</ul>
      <table><tr><th></th><th></th>${kol.map(([, n]) => `<th>${n}</th>`).join('')}<th>Body</th></tr>${por.map((p) => `<tr style="--c:${R.BARVY[p.seat].c}"><td>${hl(p)}</td><td class="jn">${esc(p.nm)}</td>${kol.map(([k]) => `<td>${p.rp[k] ? '+' + p.rp[k] : ''}</td>`).join('')}<td class="cel">${p.pts}</td></tr>`).join('')}</table>`; pa.hidden = false; if (!obnova) G.oc.slice(1).forEach((_, i) => po(1900 + i * 550, () => sfx('trefa')));
  }

  // ---------- jmenovky, karty hráčů a ostatní, co se mění průběžně ----------
  function lobby() {
    const H = vsichni(), n = H.length, b = kdo(h.G.boss), G = h.G, m = 4 - n; $('.stav').textContent = G.ph !== 'lobby' ? '' : !n ? 'Čekáme na horníky' : m ? `${m === 1 ? 'Chybí ještě jeden horník. Zastoupí ho' : `Chybí ještě ${m} horníci. Zastoupí je`} i počítač.` : b ? `Jste čtyři! Hru spustí ${b.nm}.` : 'Jste čtyři!';
    const lob = G.ph === 'lobby', end = G.ph === 'konec'; $('.go').hidden = !(lob || end); $('.go').disabled = n !== 4; $('.go').textContent = end ? 'Hrát znovu' : 'Začít hru'; $('.dopl').hidden = !lob || n === 0 || (n === 4 && !H.some((p) => p.bot)); $('.dopl').textContent = n < 4 ? 'Doplnit počítačem' : 'Odebrat počítače'; $('.zv').hidden = running() && !!(document.fullscreenElement || document.webkitFullscreenElement || !(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen)); $('.tlac').hidden = !(lob || end); $('.zv2').hidden = lob || end || running();
  }
  let klicK = ''; function karty() {
    const G = h.G, L = vsichni(), od = ['zamek', 'rozjezd', 'naraz'].includes(G.ph), ut = G.ph === 'utek' || G.ph === 'prestup', k = JSON.stringify([G.ph === 'volba', od, ut, L.map((p) => [p.id, p.nm, p.av, p.ziv, p.zije, p.pts, p.lano, p.visi, p.vol !== null, od ? p.vol : 0, p.om > 0, online(p)])]); if (k === klicK) return; klicK = k;
    $('.karty').innerHTML = L.map((p) => { const s = !p.zije ? `<em class="du">${im('duch')}straší</em>` : p.visi ? `<em class="po">${im('lano')}POMOC!</em>` : p.om > 0 ? `<em class="sm">${im('prd')}smrad!</em>` : G.ph === 'volba' ? (p.vol !== null ? `<em class="ok">${im('fajfka')}vybráno</em>` : '<em>vybírá…</em>') : od && p.vol !== null ? `<em class="sm_">${im(SIP[p.vol])}</em>` : ut ? '<em class="rb"></em>' : ''; return `<div class="karta${p.zije ? '' : ' mrt'}${online(p) ? '' : ' pryc'}" data-id="${p.id}" style="--c:${R.BARVY[p.seat].c};--d:${R.BARVY[p.seat].d}">${hl(p, 150)}<div><b>${esc(p.nm)}</b><span>${[0, 1].map((i) => im(i < p.ziv ? 'srdce' : 'srdce0')).join('')}${p.zije && p.lano ? im('lano') : ''}</span></div><strong>${p.pts}</strong>${s}${online(p) ? '' : '<small>telefon je pryč, hraje počítač</small>'}</div>`; }).join('');
  }
  const klic = {}; function jmenovky() {
    const G = h.G, lob = G.ph === 'lobby', vid = !['pravidla', 'hlasovani', 'jizda', 'okamzik', 'prestup'].includes(G.ph) || !!Kl, tel = Kl || ['zaznam', 'okamzik'].includes(G.ph); $('.jmena').hidden = !vid || (G.ph === 'nastup' && r.ft < 400);
    for (let i = 0; i < 4; i++) { const p = vsichni().find((x) => x.seat === i), n = jmena[i], v = st && st.V.find((q) => q.i === i), od = !Kl && ['zamek', 'rozjezd'].includes(G.ph) && p && p.zije && p.vol !== null, k = p ? [p.nm, online(p), G.ph, p.pts, od ? p.vol : '', !!Kl].join() : 'nic' + G.ph;
      if (klic[i] !== k) { klic[i] = k; n.className = 'jm' + (p ? '' : ' volne') + (p && !online(p) ? ' pryc' : '') + (od ? ' sip' : ''); n.innerHTML = p ? `${lob && !p.bot && !online(p) ? `<button type="button" class="ven" data-id="${p.id}" aria-label="Vyhodit">✕</button>` : ''}${od ? im(SIP[p.vol]) : ''}<b>${esc(p.nm)}</b>${lob ? (p.bot ? '<span>počítač</span>' : online(p) ? '' : '<span>odpojený</span>') : G.ph === 'konec' ? `<span>${p.pts} ${pl(p.pts, 'bod', 'body', 'bodů')}</span>` : ''}` : lob ? '<b>Volno</b>' : ''; }
      if (v && v.vid) { const [x, y] = lob ? S.na(v.x, -0.35, v.s - 0.4) : G.ph === 'konec' && !Kl ? S.na(v.x, 0.1, v.s - 2) : S.na(v.x, v.y + v.fy + (v.fs < 0.6 ? 1.2 : v.duch ? 3.1 : v.voz ? 4 : 3.35), v.s); n.style.visibility = x < 0.02 || x > 0.98 || y < 0.02 || y > 0.93 ? 'hidden' : ''; umisti(n, x, y); } else if (lob) { umisti(n, [0.09, 0.22, 0.78, 0.91][i], 0.86); n.style.visibility = ''; } else n.style.visibility = 'hidden'; } void tel;
  }
  let pip = '', ptK = ''; function bezi() {
    const G = h.G, s = Math.ceil(G.left / 1000 / tempo), c = $('.cas'), vid = G.ph === 'volba', bez = vid && h.bezCasu(); if (c.hidden === vid) c.hidden = !vid; const t = bez ? '∞' : String(Math.max(0, s)), b = c.firstElementChild; if (b.textContent !== t) b.textContent = t; const pop = vid && !bez && s <= 5 && !G.pz; c.classList.toggle('spech', pop); $('.poplach').classList.toggle('on', pop && s <= 3); if (pop && s > 0 && pip !== s + 'k' + G.kolo) { pip = s + 'k' + G.kolo; if (s <= 3) tri(s); else sfx('pip', false); }
    if (vid) znac(); const F = G.F, n = st && st.kan ? st.kan.m : 'klid', tx = vid && F && F.kan !== null && !G.sab.some((q) => q.s === 'poplach') ? `Bojím se: ${SMER[F.kan].toLowerCase()}!` : G.ph === 'volba' ? 'Nic necítím…' : '', k = n + (n === 'klid' ? '' : Math.floor(r.ct / 260) % 2) + tx; if (k !== ptK) { ptK = k; $('.ptacek img').src = kresba('k_' + n, 260); const p = $('.ptacek p'); p.textContent = tx; p.hidden = !tx; }
    if (G.ph === 'utek') { const Q = G.U, d = $('.draha'); d.querySelector('.dre').style.left = Q.d + '%'; d.querySelector('.bal').style.left = clamp(Q.d - 2.5 - Q.gap * 0.42, -4, 100) + '%'; const us = R.USEKY.findIndex((x) => Q.d < x.do); if (+d.dataset.u !== us) { d.dataset.u = us; d.querySelectorAll('span').forEach((x, i) => { x.className = i < us ? 'hot' : i === us ? 'tu' : ''; }); duni('voda', us === 0 ? 0.5 : 0); if (us > 0) hlas(`<b>${R.USEKY[us].n}!</b>`, 1500); } duni('otres', 0.25 + 0.75 * clamp(1 - Q.gap / 26, 0, 1)); }
  }
  // rytmus drezíny: buben i šipky jdou přesně podle dob, které zná rozhodčí
  // Zvuk se plánuje kousek dopředu na přesný okamžik, aby bubny seděly s písničkou; šipky se přepnou, až doba opravdu přijde.
  function takt() {
    const Q = h.G.U; if (h.G.ph !== 'utek' || !Q || h.G.pz) return; if (h.G.set.hudba) utekHudba(UTEK_HL, Q.T, tempo);
    while (buben < R.UDERY.length && Q.T >= R.UDERY[buben] - 160 * tempo) { const za = (R.UDERY[buben] - Q.T) / 1000 / tempo; if (za > -0.2) sfx('takt', buben, clamp(Q.combo / 10, 0, 1), Math.max(0, za)); buben++; }
    while (tik_ < R.UDERY.length && Q.T >= R.UDERY[tik_] - 12) { if (Q.T < R.UDERY[tik_] + 200) $('.rytmus').className = 'rytmus ' + (tik_ % 2 ? 'b' : 'a') + (tik_ % 4 < 2 ? '' : ' x'); tik_++; }
  }

  // ---------- Mia: občas proběhne ----------
  let miaZa = 7000; function miaKrok(dt) {
    const ph = h.G.ph; if (h.G.pz || Kl || S.miaJe() || !['lobby', 'pravidla', 'volba', 'konec', 'hlasovani'].includes(ph) || (miaZa -= dt) > 0) return; const V = ph === 'volba', z = Math.random() < 0.5 ? -1 : 1, m = V ? { sc: 'stola', a: z * 15, b: z * 7.6, y: 0.1, s: S_() + 24 } : { sc: 'venku', a: z * 19, b: z * (ph === 'konec' ? -6.6 : ph === 'lobby' ? 2.9 : 9.2), y: 0, s: ph === 'lobby' ? -2.4 : -0.5 };
    if (S.pustMiu({ ...m, ak: Math.random() < 0.6 ? 'mnau' : 'tlapka', na: (a) => { const [x, y] = S.kdeMia(), n = el('div', { class: 'pl mnau' }, a === 'mnau' ? 'Mňau!' : 'Mia mává!'); umisti(n, x, y); $('.plave').append(n); setTimeout(() => n.remove(), 1700); if (a === 'mnau') sfx('mnau'); } })) { sfx('tapky'); miaZa = 16000 + Math.random() * 14000; }
  }

  // ---------- nastavení, pauza, síň slávy ----------
  const zav = $('.zaves'), okno = $('.okno'); let co = null, nasta = false, zvuk = store.get('dul-zvuk'); if (zvuk === null) zvuk = 0.8; volume(zvuk);
  const zavri = () => { zav.hidden = true; if (co === 'nast' && h.G.pz && nasta) h.pauza(false); nasta = false; co = null; ukazPauzu(); };
  const full = () => { unlock(); nespi(); const d = document.documentElement, f = d.requestFullscreen || d.webkitRequestFullscreen; if (f && !(document.fullscreenElement || document.webkitFullscreenElement)) { try { const r = f.call(d); if (r && r.catch) r.catch(() => {}); } catch (e) { /* nejde */ } } setTimeout(() => { lobby(); hudbaDle(); }, 500); };
  function ukazPauzu() { if (co === 'nast' || co === 'rek') return; if (h.G.pz) { co = 'pauza'; okno.replaceChildren(el('h2', {}, 'Pauza'), el('button', { type: 'button', class: 'hlavni', onclick: () => h.pauza(false) }, 'Pokračovat')); zav.hidden = false; okno.querySelector('button').focus(); } else if (co === 'pauza') { co = null; zav.hidden = true; } $('.pz').innerHTML = h.G.pz ? ICO.hraj : ICO.pauza; $('.pz').hidden = ['lobby', 'konec'].includes(h.G.ph); }
  function nastaveni() {
    if (co === 'nast') return zavri(); const hr = !['lobby', 'konec'].includes(h.G.ph); if (hr && !h.G.pz) { nasta = true; h.pauza(true); } co = 'nast';
    const vol = (t, a, ted, f) => el('div', { class: 'radek' }, el('span', {}, t), el('div', { class: 'volby' }, a.map(([v, n]) => el('button', { type: 'button', 'aria-pressed': String(ted === v), onclick: (e) => { e.currentTarget.parentNode.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); f(v); } }, n)))), uloz = (v) => { h.nastav(v); store.set('dul-nastaveni', h.G.set); };
    const cas = el('b', { class: 'hodn' }, R.casText(h.G.set.cas)), krokC = (d) => el('button', { type: 'button', 'aria-label': d < 0 ? 'Míň' : 'Víc', onclick: () => { const i = clamp(R.CASY.indexOf(h.G.set.cas) + d, 0, R.CASY.length - 1); uloz({ cas: R.CASY[i] }); cas.textContent = R.casText(R.CASY[i]); } }, d < 0 ? '−' : '+');
    okno.replaceChildren(el('h2', {}, 'Nastavení'), vol('Zvuk', [[0, 'Vypnuto'], [0.35, 'Tiše'], [0.8, 'Normálně'], [1, 'Nahlas']], zvuk, (v) => { zvuk = v; store.set('dul-zvuk', v); unlock(); volume(v); sfx('bod'); }), vol('Hudba', [[true, 'Ano'], [false, 'Ne']], h.G.set.hudba, (v) => { uloz({ hudba: v }); hudbaDle(); }), el('div', { class: 'radek' }, el('span', {}, 'Čas na výběr koleje'), el('div', { class: 'volby' }, krokC(-1), cas, krokC(1))), vol('Obtížnost', [[0, 'Lehká'], [1, 'Střední'], [2, 'Těžká']], h.G.set.tezke, (v) => uloz({ tezke: v })), vol('Záznam po výhybce', [[0, 'Jen na konci'], [1, 'Když je vtipný'], [2, 'Pokaždé']], h.G.set.zaz, (v) => uloz({ zaz: v })),
      el('div', { class: 'radek' }, el('button', { type: 'button', onclick: full }, 'Celá obrazovka'), hr ? el('button', { type: 'button', onclick: () => { nasta = false; h.pauza(false); h.doLobby(); zavri(); } }, 'Ukončit hru a na úvod') : '', el('button', { type: 'button', onclick: forceFresh }, `Načíst nejnovější verzi (teď běží ${VERSION})`)), el('button', { type: 'button', class: 'hlavni', onclick: zavri }, 'Zavřít')); zav.hidden = false; okno.querySelector('.hlavni').focus();
  }
  function rekordy() { if (co === 'rek') return zavri(); if (!['lobby', 'konec'].includes(h.G.ph)) return; co = 'rek'; okno.replaceChildren(el('h2', {}, 'Síň slávy'), el('div', { html: Rek.html(obrazek, esc) }), el('button', { type: 'button', class: 'hlavni', onclick: zavri }, 'Zavřít')); zav.hidden = false; okno.querySelector('.hlavni').focus(); }
  // domeček: zpátky na stránku s ikonami všech her. Rozehraná hra se nejdřív zeptá.
  const naRozcesti = () => { if (!['lobby', 'konec'].includes(h.G.ph)) { h.G.pz = false; h.doLobby(); } store.set(KEY, { G: h.G, tj: tajnosti, vn: venku, at: Date.now() }); location.replace(new URL('../hry/', location.href.split(/[?#]/)[0]).href); };
  function odejit() { if (['lobby', 'konec'].includes(h.G.ph)) return naRozcesti(); if (co === 'nast') return zavri(); if (!h.G.pz) { nasta = true; h.pauza(true); } co = 'nast'; okno.replaceChildren(el('h2', {}, 'Odejít na výběr her?'), el('p', { class: 'ptam' }, 'Rozehraná hra tím skončí.'), el('button', { type: 'button', class: 'hlavni', onclick: zavri }, 'Hrát dál'), el('button', { type: 'button', class: 'ven', onclick: naRozcesti }, 'Odejít')); zav.hidden = false; okno.querySelector('.hlavni').focus(); }
  $('.dum').onclick = odejit; $('.oz').onclick = nastaveni; $('.poh').onclick = rekordy; $('.pz').onclick = () => h.pauza(); $('.zv').onclick = $('.zv2').onclick = full; $('.go').onclick = () => { unlock(); h.start(); }; $('.dopl').onclick = () => { if (vsichni().length < 4) h.doplnit(); else vsichni().filter((p) => p.bot).forEach((p) => h.odpoj(p.id)); lide(); lobby(); };
  $('.jmena').onclick = (e) => { const b = e.target.closest('.ven'); if (b) h.vyhod(b.dataset.id); };
  addEventListener('keydown', (e) => { if (h.G.ph === 'pravidla' && !co && /^Arrow(Left|Right)$/.test(e.key)) h.strana((h.G.str || 0) + (e.key === 'ArrowRight' ? 1 : -1)); if (e.key === 'Escape' && co && co !== 'pauza') zavri(); }); autoUnlock(); const zvukNejde = !(window.AudioContext || window.webkitAudioContext); unlock(); /* když to prohlížeč dovolí, hraje i bez ťuknutí */ const nespi = bdi(); nespi();


  // ---------- hlavní smyčka ----------
  let hra_ = Date.now(), posled = Date.now(), ulozeno = 0, lk = '';
  const posun = () => { const now = Date.now(), dt = clamp(now - hra_, 0, 400) * tempo; hra_ = now; h.tik(dt); boti.tik(dt); if (!h.G.pz && !Kl) r.cas(dt); takt(); while (fronta.length) { const e = fronta.shift(); if (U[e.t]) { try { U[e.t](e); } catch (x) { console.error(e.t, x); } } } return dt; }; // čas hry běží s každým snímkem, ať je všechno plynulé
  const krok = () => {
    const now = Date.now(), dt = clamp(now - posled, 0, 1000); posled = now; if (now - hra_ > 60) posun();
    miaKrok(dt * tempo); hlidejZvuk(); if (h.G.ph === 'pravidla') S.kus(); { const t = $('.ticho'), je = !running() && !zvukNejde && zvuk > 0 && zav.hidden && now - start > 2500; if (t.hidden === je) { t.hidden = !je; h.dirty = true; } } if (h.G.ph === 'pravidla') priprava(); const k = [h.G.ph, h.G.boss, vsichni().map((p) => p.nm + p.av + p.bot).join(), running()].join(); if (k !== lk) { lk = k; lobby(); if (running()) hudbaDle(); } karty(); bezi();
    if (h.G.ph === 'lobby') vsichni().filter((p) => !p.bot && now - (videni[p.id] || start) > 40000).forEach((p) => { h.odpoj(p.id); lobby(); }); /* kdo v úvodu zmizel, uvolní místo; po návratu se připojí sám */
    odesli(now); if (now - ulozeno > 1000) { ulozeno = now; store.set(KEY, { G: h.G, tj: tajnosti, vn: venku, at: now }); }
  };
  setInterval(krok, 90);
  const KROKY = [1, 0.85, 0.72, 0.6]; let kv = store.get('dul-ostrost') || 0, rt = 0, rn = 0, rp = performance.now(); const rozmer = () => { const f = Math.min(innerWidth / 1600, innerHeight / 900), q = $('.ram'); document.documentElement.style.fontSize = f * 10 + 'px'; q.style.width = 1600 * f + 'px'; q.style.height = 900 * f + 'px'; S.rozmer(1600 * f, 900 * f, window.devicePixelRatio || 1, KROKY[kv]); }; addEventListener('resize', rozmer); rozmer();
  const lana = (dt) => { lanaL = lanaL.filter((l) => (l.t -= dt) > 0); const n = $('.lana'), d = lanaL.map((l) => { const a = fig(l.a), b = fig(l.b); if (!a || !b) return ''; const [x, y] = S.na(a.x, a.y + 2.2, a.s), [X, Y] = S.na(b.x, b.y + b.fy + 2, b.s), k = clamp((900 - l.t) / 260, 0, 1); return `<path d="M${x * 1600} ${y * 900}Q${(x + X) * 800} ${Math.min(y, Y) * 900 - 120} ${(x + (X - x) * k) * 1600} ${(y + (Y - y) * k) * 900}"/>`; }).join(''); if (n.dataset.d !== d) { n.dataset.d = d; n.innerHTML = d; } };
  const snimek = (t) => { requestAnimationFrame(snimek); const dt = t - rp; rp = t; if (dt > 0 && dt < 500) { rt += dt; rn++; if (rt > 3500) { if ((1000 * rn) / rt < 24 && kv < KROKY.length - 1 && !['lobby'].includes(h.G.ph)) { kv++; store.set('dul-ostrost', kv); rozmer(); } rt = rn = 0; } }
    try { posun(); if (h.G.pz) return; const d = Math.min(200, dt) * tempo; if (Kl) snimekZaznamu(d); else { st = r.stav(); Z.snimek(r.ct, st); S.kresli(st, d); if (st.sc !== 'venku' && $('.znacky').hidden === false) znacky.forEach((n, l) => { const [x, y] = S.na(KX(l), 7.1, S_() + 32.3); umisti(n, x, Math.max(0.248, y)); }); } jmenovky(); lana(d); } catch (x) { if (!snimek.ch) { snimek.ch = 1; console.error(x); } } }; requestAnimationFrame(snimek);
  const sit = $('.sit'); let spoj = 0; const t0 = Date.now(); setInterval(() => { const zle = !spoj && Date.now() - t0 > 2500; sit.hidden = !zle; sit.textContent = Date.now() - t0 > 20000 ? 'Televize nemá spojení s internetem. Zkontroluj připojení.' : 'Připojuji se k internetu…'; }, 700);
  joinRoom(h.G.code, 'tv', zprava, (n) => { spoj = n; h.dirty = true; }).then((x) => { net = x; });
  checkServer(); const mrk = () => { if (!document.hidden && h.G.ph === 'lobby' && zav.hidden) checkServer(); }; setInterval(mrk, 60000); document.addEventListener('visibilitychange', mrk); addEventListener('pageshow', (e) => { if (e.persisted) checkServer(); });
  faze(h.G.ph === 'zaznam' ? (h.dalKolo(), h.G.ph) : h.G.ph, true);
  window.__dul = { hudbaHraje, utekStav, kv: () => kv, h, boti, S, r, Z, faze, url, get Kl() { return Kl; }, get st() { return st; }, get net() { return net; }, videni, full };
}
