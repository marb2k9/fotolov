// Televize: hostitel hry. Běží tu rozhodčí, kreslí se scéna a odsud jde stav do telefonů.
import qrcode from 'qrcode-generator';
import { Hra } from '../server/engine.js';
import { Boti } from '../server/bots.js';
import { joinRoom } from '../shared/net.js';
import { vytvorScenu } from './stage.js';
import { obrazek, zakaznik, jePostava } from '../shared/avatars.js';
import { FOOD, ICO } from '../shared/food.js';
import { sfx, hlidejZvuk, hudba, hudbaHraje, syceni, unlock, autoUnlock, running, volume, rekni } from '../shared/sound.js';
import { VERSION, checkServer, forceFresh } from '../shared/version.js';
import { el, ik, store, bdi } from '../shared/dom.js';
import * as R from '../rules/index.js';
import * as Rek from './rekordy.js';
import { strany } from './pravidla.js';
const { ING, pl } = R, KEY = 'pizza-televize', clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const KOLONKY = [['dal', 'Na pizzu'], ['prih', 'Přihrávky'], ['vym', 'Výměny'], ['mini', 'Minihra'], ['tip', 'Spropitné'], ['ukol', 'Tajný úkol'], ['fuj', 'Smrad']];

export function spustTV(root, tempo = 1) {
  let ul = store.get(KEY); if (!ul || !ul.G || !ul.at || Date.now() - ul.at > 20 * 60000) ul = null;
  const h = new Hra(ul && ul.G, { ven: (e) => fronta.push(e), set: store.get('pizza-nastaveni') || {}, pritomen: (p) => online(p) }), fronta = []; h.ven = (e) => fronta.push(e);
  const start = Date.now(), videni = {}, tajnosti = (ul && ul.tj) || {}, venku = (ul && ul.vn) || {}, online = (p) => p.bot || Date.now() - (videni[p.id] || start) < 13000; // po obnovení televize dostanou telefony chvilku, než se ozvou
  const boti = new Boti(h, Math.random, (p) => !p.bot && Date.now() - (videni[p.id] || start) > 20000);
  const link = new URL(location.href); ['tv', 'tempo', 'hrac', 'r'].forEach((k) => link.searchParams.delete(k)); link.searchParams.set('v', VERSION); link.hash = h.G.code; const url = link.href;
  document.documentElement.classList.add('tele'); root.className = 'host';
  const titul = 'PIZZA PANIC!'.split('').map((c, i) => `<span style="--i:${i}">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
  root.innerHTML = `<canvas id="s3"></canvas><div class="tv">
    <div class="top" hidden><div class="cas"><b></b></div><div class="listek"><p class="nad"></p><div class="sk"></div></div><div class="kasa"><small></small><b></b><span>bodů pizzerie</span></div></div>
    <div class="jmena">${[0, 1, 2, 3].map((i) => `<div class="jm" data-i="${i}" style="--c:${R.BARVY[i].c};--l:${R.BARVY[i].l}"></div>`).join('')}</div>
    <div class="uvod"><h1 aria-label="Pizza Panic!">${titul}</h1><div class="lkarta"><div class="qr"></div><div><p class="velke">Naskenujte kód telefonem</p><p>Kdo skenovat nemůže, otevře<br><b class="adr"></b><br>a napíše PIN</p><p class="pin">${h.G.code}</p></div></div><p class="stav"></p></div>
    <div class="panel" hidden></div><div class="pripr" hidden></div><div class="bublina" hidden></div><div class="hlas" hidden></div><p class="ticho" hidden>Zvuk je vypnutý. Zmáčkni OK na ovladači.</p><div class="poplach"></div><div class="plave"></div>
    <div class="tlac"><button class="go" type="button">Začít hru</button><button class="dopl" type="button">Doplnit počítačem</button><button class="zv" type="button">Zapnout zvuk a celou obrazovku</button></div>
    <p class="ver">Verze ${VERSION}</p><p class="sit" hidden></p><div class="roh"><button class="zv2" type="button" aria-label="Zapnout zvuk">${ICO.ucho}</button><button class="poh" type="button" aria-label="Rekordy">${ICO.pohar}</button><button class="pz" type="button" aria-label="Pauza">${ICO.pauza}</button><button class="dum" type="button" aria-label="Zpět na výběr her">${ICO.dum}</button><button class="oz" type="button" aria-label="Nastavení">${ICO.ozub}</button></div>
    <div class="zaves" hidden><div class="okno" role="dialog"></div></div></div>`;
  const $ = (s) => root.querySelector(s), jmena = [...root.querySelectorAll('.jm')], S = vytvorScenu($('#s3')); if (!S) root.classList.add('bez3d');
  { const q = qrcode(0, 'M'); q.addData(url); q.make(); const n = q.getModuleCount(); const Z = 12, k = el('canvas', { width: (n + 6) * Z, height: (n + 6) * Z, role: 'img', 'aria-label': 'QR kód pro připojení' }), c = k.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, k.width, k.height); c.fillStyle = '#1b0d08'; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) c.fillRect((x + 3) * Z, (y + 3) * Z, Z, Z); $('.qr').append(k); // plátno tmavý režim televize neobrátí
    $('.adr').textContent = (link.host + link.pathname).replace(/\/(index\.html)?$/, ''); }
  const kdo = (id) => h.kdo(id), jm = (id) => (kdo(id) ? kdo(id).nm : 'Někdo'), sed = (id) => (kdo(id) ? kdo(id).seat : 0), vsichni = () => h.hraci();
  const hl = (p, px = 120) => `<img class="hl" style="--c:${R.BARVY[p.seat].c}" src="${obrazek(p.av, p.seat, px, { hlava: true })}" alt="">`;

  // ---------- síť ----------
  let net = null, posl = 0; const sPriv = {};
  const vedouci = () => { const on = vsichni().filter((p) => !p.bot && online(p)).sort((a, b) => a.n - b.n), b = kdo(h.G.boss); if (b && !b.bot && online(b)) return b.id; const x = on.find((p) => p.lv === 2) || on[0]; return x ? x.id : null; };
  function zprava(m) {
    if (!m || m.t !== 'b' || typeof m.id !== 'string' || !/^[a-z0-9]{6,24}$/.test(m.id) || !m.me || typeof m.tj !== 'string') return; const now = Date.now(), me = m.me; if (tajnosti[m.id] && tajnosti[m.id] !== m.tj) return;
    if (venku[m.id]) { if (m.zn !== venku[m.id]) { if (net) net.sendTo(m.id, m.tj, { t: 'ven', k: venku[m.id] }); return; } delete venku[m.id]; } // vyhozený se vrátí, až sám ťukne
    const nm = String(me.nm || 'Kuchař').slice(0, 12), av = jePostava(me.av) ? me.av : 'liska', lv = clamp(me.lv | 0, 0, 2), p = h.pripoj({ id: m.id, nm, av, lv }); if (!p) { if (net) net.sendTo(m.id, m.tj, { t: 'plno' }); return; }
    tajnosti[m.id] = m.tj; if (!online(p)) h.dirty = true; videni[p.id] = now; for (const e of Array.isArray(m.ev) ? m.ev.slice(0, 40) : []) if (e && e.n > p.a) { const q = kdo(p.id); q.a = e.n; h.dirty = true; if (e.k === 'odejit') { if (h.G.ph === 'lobby') h.odpoj(p.id); return; } h.prikaz(p.id, e); if (e.k === 'set') store.set('pizza-nastaveni', h.G.set); }
  }
  function odesli(now) {
    if (!net) return; const b = vedouci(); if (b !== h.G.boss) { h.G.boss = b; h.dirty = true; }
    if ((h.dirty && now - posl > 180) || now - posl > 1500) {
      posl = now; const zm = h.dirty; h.dirty = false; const v = h.verejne({ t: 's', ver: VERSION, lead: h.G.boss, zv: running() }); v.P.forEach((p) => { p.on = online(kdo(p.id)); }); net.send(v);
      for (const p of vsichni()) { if (p.bot || !tajnosti[p.id]) continue; const t = h.tajne(p.id), k = JSON.stringify({ ...t, sh: t.sh > 0, tg: t.tg > 0, sm: t.sm > 0, off: t.off.map((o) => o.i) }), q = sPriv[p.id] || (sPriv[p.id] = { k: '', t: 0 }); if (k !== q.k || (zm && now - q.t > 1500) || now - q.t > 4000) { q.k = k; q.t = now; net.sendTo(p.id, tajnosti[p.id], { t: 'p', ...t }); } }
    }
  }

  // ---------- drobnosti na obrazovce ----------
  const misto = (i, y, z) => { const q = S && S.promitni(i, y, z); return q || [[0.12, 0.33, 0.67, 0.88][i], i % 3 ? 0.45 : 0.62]; };
  function plav(i, html, cls = '') { const [x, y] = misto(i, 2.7), n = el('div', { class: 'pl ' + cls, html }); n.style.left = x * 100 + '%'; n.style.top = Math.max(0.2, y) * 100 + '%'; $('.plave').append(n); setTimeout(() => n.remove(), 1700); }
  let hT; const hlas = (html, ms = 3200) => { const n = $('.hlas'); n.innerHTML = html; n.hidden = false; n.style.animation = 'none'; void n.offsetWidth; n.style.animation = ''; clearTimeout(hT); hT = setTimeout(() => { n.hidden = true; }, ms); };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';'), j = (id) => `<b style="color:${R.BARVY[sed(id)].d}">${esc(jm(id))}</b>`, im = (k) => `<i class="ik">${FOOD[k] || ICO[k]}</i>`;
  const bod = (b) => `+${b}`;

  // ---------- co se stalo ve hře ----------
  const U = {
    join: (e) => { sfx('join'); scena(); const p = kdo(e.p); if (p && S) S.nalada(p.seat, 'radost', 1600); },
    pas: (e) => { if (S) S.poslat(sed(e.od), sed(e.ko), e.ing); sfx('let'); if (e.dobre) plav(sed(e.od), 'Přihrávka!', 'dobre'); },
    podstrc: (e) => { if (S) { S.zvenku(sed(e.ko), e.ing, { cekej: 250 }); S.nalada(sed(e.ko), 'smutny', 1700); setTimeout(() => S.pufni(S.uHlavy(sed(e.ko)), '#a9d14a', 4, 1.2), 900); } sfx('prd'); hlas(`Smradlavá zásilka! Dostává ji ${j(e.ko)}: ${im(e.ing)}`); },
    odraz: (e) => { sfx('cink'); hlas(`Poklice! ${j(e.ko)} se ubránil${zena(e.ko)}.`); if (S) S.jiskry(S.uHlavy(sed(e.ko)), 16, ['#fff', '#cfe6f7', '#ffc93c']); },
    stitkrad: (e) => { sfx('cink'); hlas(`${j(e.od)} chce krást, ale ${j(e.ko)} má poklici!`); if (S) { S.nalada(sed(e.od), 'smutny', 1500); S.jiskry(S.uHlavy(sed(e.ko)), 16, ['#fff', '#cfe6f7', '#ffc93c']); } },
    stitspag: (e) => { sfx('cink'); hlas(`Špagety se svezly po poklici. ${j(e.ko)} se směje!`); if (S) S.nalada(sed(e.ko), 'radost', 1500); },
    polozil: (e) => { const i = sed(e.p), o = h.G.obj, n = o.slots.length, hotovo = () => { if (S) { S.poloz(e.ing, e.slot, n); S.jiskry(S.stredPizzy(), 12, [ING[e.ing].col, '#fff', '#ffc93c']); } sfx('plac'); }; if (S) S.naPizzu(i, e.ing, hotovo); else hotovo(); plav(i, bod(e.b), 'body'); listek(); },
    fujpizza: () => { if (S) S.naPizzu(-1, 'tajne', () => S.pufni(S.stredPizzy(), '#a9d14a', 5, 1.5)); sfx('prd'); hlas('Někdo právě hodil něco divného na pizzu!', 3800); },
    hotovo: () => { sfx('hotovo'); hlas('<b>Pizza je hotová! Šup s ní do pece!</b>', 3400); if (S) { [0, 1, 2, 3].forEach((i) => S.nalada(i, 'radost', 2600)); S.jiskry(S.stredPizzy(), 50, ['#ffc93c', '#e5484d', '#25a35a', '#fff'], { h: 7, s: 4 }); } },
    kos: (e) => { if (S) S.pryc(sed(e.p), e.ing); sfx('kos'); },
    nabidka: (e) => { sfx('vyber'); hlas(`${j(e.od)} nabízí výměnu: ${j(e.ko)}, co ty na to?`, 2400); if (S) S.poslat(sed(e.od), sed(e.ko), 'vymena', { z: 0.9, d: 600 }); },
    odmitl: () => sfx('ne'),
    vymena: (e) => { if (S) { S.poslat(sed(e.od), sed(e.ko), e.a); S.poslat(sed(e.ko), sed(e.od), e.b, { v: 0.5 }); S.nalada(sed(e.od), 'radost', 1100); S.nalada(sed(e.ko), 'radost', 1100); } sfx('bod'); hlas(`Výměna! ${j(e.od)} a ${j(e.ko)} si plácli.`, 2400); },
    krast: (e) => { if (S) { S.poslat(sed(e.ko), sed(e.od), 'karta'); S.nalada(sed(e.ko), 'smutny', 1900); S.nalada(sed(e.od), 'radost', 1200); } sfx('krast'); hlas(`Krádež! ${j(e.od)} bere surovinu, kterou má ${j(e.ko)}`); },
    spagety: (e) => { if (S) S.poslat(sed(e.od), sed(e.ko), 'spagety', { z: 1.5 }); sfx('boing'); hlas(`Špagetový útok! ${j(e.od)} → ${j(e.ko)}`); },
    stit: () => sfx('poklice'),
    krabice: (e) => { const i = sed(e.p), k = R.KRABICE[e.co]; sfx('krabice'); hlas(`${j(e.p)} otevírá krabici: <b>${k.n}!</b>`); if (S) { S.nalada(i, 'radost', 1200); S.jiskry(S.uHlavy(i), 26, ['#ffc93c', '#e5484d', '#2f86e0', '#25a35a']); } if (e.co === 'prd') setTimeout(() => { sfx('prd'); [0, 1, 2, 3].forEach((q) => { if (q !== i && S) { S.pufni(S.uHlavy(q), '#a9d14a', 5, 1.5); S.nalada(q, 'smutny', 1900); } }); }, 500); if (e.co === 'kolotoc' && S) { const H = vsichni(); H.forEach((p, q) => S.poslat(p.seat, H[(q + 1) % H.length].seat, 'karta', { cekej: 200 + q * 90 })); } },
    nova: (e) => { if (S) S.zvenku(sed(e.p), 'karta', { z: 0.8, d: 700 }); },
    ok: (e) => { priprava(); if (e.v) { sfx('bod'); if (S) S.nalada(sed(e.p), 'radost', 1300); } }, strana: () => { pravidla(); sfx('vyber'); }, pripraveni: () => { priprava(); sfx('hotovo'); hlas('<b>Všichni připraveni. Jdeme vařit!</b>', 1700); },
    vyhozen: (e) => { if (!e.bot) { venku[e.p] = 1 + Math.floor(Math.random() * 1e9); if (net && tajnosti[e.p]) net.sendTo(e.p, tajnosti[e.p], { t: 'ven', k: venku[e.p] }); delete videni[e.p]; } scena(); lobby(); sfx('ne'); hlas(e.za ? `<b>${esc(e.nm)}</b> už nehraje. Místo něj vaří <b>${e.za}</b>.` : `<b>${esc(e.nm)}</b> už nehraje. Místo je volné.`, 3200); },
    pauza: () => { ukazPauzu(); hudbaDle(); }, faze: (e) => faze(e.ph),
  };
  const zena = (id) => (['flitry', 'holka', 'marbi', 'liska', 'sova'].includes(kdo(id) && kdo(id).av) ? 'a' : ''); // ubránil / ubránila

  // ---------- fáze ----------
  let casy = []; const po = (ms, f) => casy.push(setTimeout(f, ms / tempo));
  const HLAS = { lobby: 0.5, how: 0.2, order: 0.2, cook: 0.3, mini: 0.3, bake: 0.16, score: 0.24, end: 0.42 }; // jedna skladba, jen ztiší, když se mluví nebo čte
  function hudbaDle() { const G = h.G; hudba(G.set.hudba && !G.pz ? HLAS[G.ph] || 0.25 : 0, 'hudba.mp3?v=' + VERSION); }
  function scena() { if (!S) return; for (let i = 0; i < 4; i++) { const p = vsichni().find((x) => x.seat === i); S.posad(i, p ? p.av : null); } }
  function faze(ph, obnova) {
    miaZa = ph === 'order' ? (Math.random() < 0.5 ? 1800 : 1e9) : ph === 'end' ? 5000 : 5000 + Math.random() * 9000; casy.forEach(clearTimeout); casy = []; const G = h.G, o = G.obj, pa = $('.panel'), bu = $('.bublina'); root.dataset.ph = ph; scena(); syceni(0); hudbaDle(); pa.hidden = bu.hidden = true; pa.className = 'panel ' + ph; $('.top').hidden = !['cook', 'mini', 'order'].includes(ph) || !o; $('.uvod').hidden = ph !== 'lobby'; if (o) listek(); lobby();
    const ubehlo = obnova ? G.dur - G.left : 0; if (S) S.nastavFazi(ph, { uplynulo: ubehlo, smrad: o ? o.fuj.map((x) => x.k) : [], poradi: G.poradiKonec ? G.poradiKonec.map(sed) : null }); if (S && o && !['order', 'end', 'lobby'].includes(ph)) o.slots.forEach((s, i) => { if (s.ok) S.poloz(s.k, i, o.slots.length, true); }); if (S && ph !== 'order' && ph !== 'bake') S.zakaznik(null);
    $('.pripr').hidden = ph !== 'how'; if (ph === 'how') { pa.hidden = false; pravidla(); priprava(); }
    if (ph === 'order') { sfx('zvonek'); const z = R.ZAKAZNICI[o.cu]; if (S) S.zakaznik(o.cu, 'hi'); po(900, () => { bu.innerHTML = `<small>${z.n}</small><p>${z.hi}</p><b>Chci: ${R.RECEPTY[o.rec].n} pizza!</b>`; bu.hidden = false; rekni(z.hi); }); if (G.set.snadne) { po(2600, () => { pa.innerHTML = `<h2>Na pizzu patří</h2><div class="kdoco vse"><div><span>${vsechny().map(([k, n]) => `<i class="ik">${FOOD[k]}${n > 1 ? `<u>${n}×</u>` : ''}</i>`).join('')}</span></div></div>`; pa.hidden = false; }); po(6000, () => hlas('<b>Teď koukněte do telefonů!</b> Máte tam tajný úkol.', 5600)); } else po(2600, () => { pa.innerHTML = `<h2>Kdo co dává na pizzu</h2><div class="kdoco">${vsichni().map((p) => `<div style="--c:${p ? R.BARVY[p.seat].c : ''}">${hl(p)}<b>${esc(p.nm)}</b><span>${skupiny(p.id).map(([k, n]) => `<i class="ik">${FOOD[k]}${n > 1 ? `<u>${n}×</u>` : ''}</i>`).join('')}</span></div>`).join('')}</div>`; pa.hidden = false; }); }
    if (ph === 'cook') { sfx('zvonek'); hlas(G.set.snadne ? '<b>Vaříme! Koukejte do telefonů!</b>' : '<b>Vaříme! Posílejte si suroviny!</b>', 2600); }
    if (ph === 'mini') { const d = R.MINIHRY[G.mini.g]; pa.innerHTML = `<h2>${d.n}</h2><p class="jakmini">${d.jak}</p><div class="zavod">${vsichni().map((p) => `<div data-id="${p.id}" style="--c:${R.BARVY[p.seat].c}">${hl(p)}<b>${esc(p.nm)}</b><span class="dr"><i></i></span><strong>0</strong><span class="hv"></span></div>`).join('')}</div>`; pa.hidden = false; }
    if (ph === 'bake') pec(ubehlo); if (ph === 'score') skore(); if (ph === 'end') konec(obnova);
    if (ph === 'lobby') { lobby(); } ukazPauzu(); h.dirty = true;
  }
  function pravidla() {
    const pa = $('.panel'), G = h.G, STRANY = strany(G.set), n = Math.min(G.str || 0, STRANY.length - 1), [nad, telo] = STRANY[n](vsichni(), G.set, esc); pa.innerHTML = `<h2>${nad}</h2><div class="stranka">${telo}</div><nav><button type="button" class="nz" ${n ? '' : 'disabled'}>Zpět</button><span>${STRANY.map((_, i) => `<i class="${i === n ? 'tu' : ''}"></i>`).join('')}</span><button type="button" class="nd" ${n < STRANY.length - 1 ? '' : 'disabled'}>Další</button></nav>`;
    pa.querySelector('.nz').onclick = () => h.strana(n - 1); pa.querySelector('.nd').onclick = () => h.strana(n + 1);
  }
  let prK = ''; function priprava() {
    const L = vsichni(), lidi = L.filter((p) => !p.bot), ceka = lidi.filter((p) => !p.ok && online(p)), b = kdo(h.G.boss), k = L.map((p) => [p.nm, p.ok, online(p)].join()).join() + h.G.boss; if (k === prK && $('.pripr').firstChild) return; prK = k;
    $('.pripr').innerHTML = `<div class="prl">${L.map((p) => `<div class="${p.ok ? 'ok' : online(p) ? '' : 'pryc'}">${hl(p, 130)}<b>${esc(p.nm)}</b><small>${p.bot ? 'počítač' : p.ok ? 'připraveno' : online(p) ? 'čte pravidla' : 'telefon je pryč'}</small>${p.ok ? `<em>${ICO.fajfka}</em>` : ''}</div>`).join('')}</div><p>${ceka.length ? `Hra začne, až všichni v telefonu ťuknou na <b>Připraveno</b>.${b ? ` Pravidly listuje ${esc(b.nm)}.` : ''}` : '<b>Všichni připraveni!</b>'}</p>`;
  }
  const skupiny = (id) => { const m = new Map(); h.G.obj.slots.filter((s) => s.p === id).forEach((s) => m.set(s.k, (m.get(s.k) || 0) + 1)); return [...m]; };
  const vsechny = () => { const m = new Map(); h.G.obj.slots.forEach((s) => m.set(s.k, (m.get(s.k) || 0) + 1)); return [...m]; };
  function listek() {
    const o = h.G.obj, m = new Map(); o.slots.forEach((s) => { const q = m.get(s.k) || { k: s.k, p: s.p, n: 0, ok: 0 }; q.n++; q.ok += s.ok ? 1 : 0; m.set(s.k, q); });
    $('.nad').innerHTML = `<b>${R.RECEPTY[o.rec].n}</b> pro: ${R.ZAKAZNICI[o.cu].n}`; $('.sk').innerHTML = [...m.values()].map((q) => { const p = kdo(q.p) || vsichni()[0]; return `<div class="sl${q.ok === q.n ? ' ok' : ''}" style="--c:${R.BARVY[p.seat].c}"><i class="ik">${FOOD[q.k]}</i>${q.n > 1 ? `<u>${q.ok}/${q.n}</u>` : ''}${h.G.set.snadne ? '' : hl(p, 90)}<em>${ICO.fajfka}</em></div>`; }).join(''); $('.kasa small').textContent = `Pizza ${h.G.rd} z ${h.G.set.kola}`; $('.kasa b').textContent = h.G.tym;
  }
  function pec(ub) {
    const G = h.G, r = G.res, o = G.obj, z = R.ZAKAZNICI[o.cu], pa = $('.panel'), bu = $('.bublina'), za = (ms, f) => { if (ms > ub) po(ms - ub, f); else f(true); };
    syceni(1); hlas('Peče se…', 4200); za(4200, (x) => { if (!x) sfx('vireni', 1600); }); za(5900, (x) => { syceni(0); if (!x) { sfx('zvonek'); } if (S) S.zakaznik(o.cu, 'hi'); });
    za(7300, () => { pa.innerHTML = `<div class="hvezdy">${[0, 1, 2, 3, 4].map(() => `<i class="ik">${ICO.hvezda0}</i>`).join('')}</div><p class="proc"></p>`; pa.hidden = false; });
    for (let i = 0; i < r.st; i++) za(7800 + i * 420, (x) => { const n = pa.querySelectorAll('.hvezdy i')[i]; if (n) { n.innerHTML = ICO.hvezda; n.classList.add('ma'); } if (!x) sfx('hvezda', i); });
    za(8000 + r.st * 420, (x) => { const dob = r.st >= 3, t = dob ? z.ok : z.ne; if (S) { S.zakaznik(o.cu, dob ? 'ok' : 'ne'); [0, 1, 2, 3].forEach((i) => S.nalada(i, dob ? 'radost' : 'smutny', 2500)); } bu.innerHTML = `<small>${z.n}</small><p>${t}</p>`; bu.hidden = false; if (!x) { sfx(dob ? (r.st >= 4 ? 'vyhra' : 'hotovo') : 'smutek'); rekni(t); }
      const p = pa.querySelector('.proc'); if (p) p.innerHTML = [r.plne === 100 ? 'Nic nechybí!' : `Chybí ${[...new Set(r.chybi)].slice(0, 5).map(im).join('')}`, `+${r.q} bodů pro pizzerii`].join(' &nbsp; '); });
    if (r.fuj.length) za(10300, (x) => { if (!x) sfx('prd'); hlas(r.fuj.map((f) => `${im(f.k)} na pizzu hodil${zena(f.p)} ${j(f.p)}!`).join('<br>'), 3600); });
  }
  const ukolText = (u) => R.UKOLY[u.k].t(u, u.ing ? ING[u.ing].a : '');
  function skore() {
    const G = h.G, pa = $('.panel'), H = vsichni().slice().sort((a, b) => b.pts - a.pts); sfx('bod');
    pa.innerHTML = `<h2>Po ${G.rd}. pizze</h2><table><tr><th></th><th></th>${KOLONKY.map(([, n]) => `<th>${n}</th>`).join('')}<th>Celkem</th></tr>${H.map((p) => { const s = (G.sum || []).find((x) => x.id === p.id) || { rp: {} }; return `<tr style="--c:${R.BARVY[p.seat].c}"><td>${hl(p)}</td><td class="jn">${esc(p.nm)}</td>${KOLONKY.map(([k]) => `<td class="${(s.rp[k] || 0) < 0 ? 'min' : ''}">${s.rp[k] ? (s.rp[k] > 0 ? '+' : '−') + Math.abs(s.rp[k]) : ''}</td>`).join('')}<td class="cel">${p.pts}</td></tr>`; }).join('')}</table><div class="odhal"><h3>Tajné úkoly</h3>${H.map((p) => { const s = (G.sum || []).find((x) => x.id === p.id); return s && s.uk ? `<p class="${s.uk.ok ? 'ano' : 'ne'}"><b style="color:${R.BARVY[p.seat].d}">${esc(p.nm)}</b><span>${ukolText(s.uk)}</span><i class="ik">${s.uk.ok ? ICO.fajfka : ''}</i></p>` : ''; }).join('')}</div>`; pa.hidden = false;
  }
  let rekord = null;
  function konec(obnova) {
    const G = h.G, pa = $('.panel'), por = G.poradiKonec.map(kdo).filter(Boolean), v = por[0], max = G.set.kola * 100, remiza = por.filter((p) => p.pts === v.pts); if (!obnova) { rekord = Rek.zapis(G, por); sfx('vyhra'); const sl = () => { if (S && h.G.ph === 'end') { S.jiskry(S.uHlavy(v.seat).clone().setY(6.5), 46, ['#ffc93c', '#e5484d', '#2f86e0', '#25a35a', '#ff8cc2'], { g: 3.4, sir: 9, h: 1.5, z: 2.4 }); po(1500, sl); } }; sl(); po(900, () => rekni((remiza.length > 1 ? 'Remíza! ' : 'Vyhrává ' + v.nm + '! '))); }
    const r = (p, k) => p.st[k] || 0, t = [['Na pizzu', (p) => `${r(p, 'dal')}/${r(p, 'chtel')}`], ['Přihrávky', (p) => r(p, 'prih')], ['Výměny', (p) => r(p, 'vym')], ...(G.set.snadne ? [] : [['Krádeže', (p) => r(p, 'krad')]]), ['Hvězdy z miniher', (p) => r(p, 'hv')], ['Tajné úkoly', (p) => `${r(p, 'uk')}/${G.set.kola}`]];
    pa.innerHTML = `<p class="vit">${remiza.length > 1 ? 'Remíza!' : 'Vyhrává'}</p><h2 style="color:${R.BARVY[v.seat].d}">${remiza.map((p) => esc(p.nm)).join(' a ')}</h2>${G.set.vyhra ? `<p class="ocen">Výhra: <b>${esc(G.set.vyhra)}</b></p>` : ''}<table><tr><th></th>${por.map((p) => `<th style="--c:${R.BARVY[p.seat].c}">${hl(p)}<br>${esc(p.nm)}</th>`).join('')}</tr><tr class="cel"><td>Body</td>${por.map((p) => `<td>${p.pts}</td>`).join('')}</tr>${t.map(([n, f]) => `<tr><td>${n}</td>${por.map((p) => `<td>${f(p)}</td>`).join('')}</tr>`).join('')}</table><p class="tym"><b>${R.titul(G.tym, G.set.kola)}</b><span>${G.tym} z ${max} bodů</span><span class="malé">${G.hist.map((x) => `<i>${x.st}${ICO.hvezda}</i>`).join('')}</span></p>${rekord && rekord.tym === 1 ? '<p class="nov">Nový rekord pizzerie!</p>' : ''}`; pa.hidden = false;
  }

  // ---------- jmenovky, čas a ostatní, co se mění průběžně ----------
  function lobby() {
    const H = vsichni(), n = H.length, b = kdo(h.G.boss), G = h.G; const m = 4 - n; $('.stav').textContent = G.ph !== 'lobby' ? '' : !n ? 'Čekáme na kuchaře' : m ? `${m === 1 ? 'Chybí ještě jeden kuchař. Zastoupí ho' : `Chybí ještě ${m} kuchaři. Zastoupí je`} i počítač.` : b ? `Jste čtyři! Hru spustí ${b.nm}.` : 'Jste čtyři!';
    const lob = G.ph === 'lobby', end = G.ph === 'end'; $('.go').hidden = !(lob || end); $('.go').disabled = n !== 4; $('.go').textContent = end ? 'Hrát znovu' : 'Začít hru'; $('.dopl').hidden = !lob || n === 0 || (n === 4 && !H.some((p) => p.bot)); $('.dopl').textContent = n < 4 ? 'Doplnit počítačem' : 'Odebrat počítače'; $('.zv').hidden = running() && !!(document.fullscreenElement || document.webkitFullscreenElement || !(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen)); $('.tlac').hidden = !(lob || end); $('.zv2').hidden = lob || end || running();
  }
  const klic = {};
  function jmenovky() {
    const G = h.G, lob = G.ph === 'lobby'; $('.jmena').hidden = !(lob || G.ph === 'cook' || G.ph === 'end'); if ($('.jmena').hidden) return;
    for (let i = 0; i < 4; i++) { const p = vsichni().find((x) => x.seat === i), n = jmena[i], k = p ? [p.nm, p.pts, p.hand.length, p.sh > 0, p.tg > 0, online(p), G.ph, p.av].join() : 'nic' + G.ph;
      if (klic[i] !== k) { klic[i] = k; n.className = 'jm' + (p ? '' : ' volne') + (p && !online(p) ? ' pryc' : ''); n.w = 0; n.innerHTML = p ? `${S ? '' : hl(p)}<b>${esc(p.nm)}</b>${lob ? (p.bot ? '<span>počítač</span>' : online(p) ? '' : '<span>odpojený</span>') : G.ph === 'end' ? `<span>${p.pts} ${pl(p.pts, 'bod', 'body', 'bodů')}</span>` : `<span>${p.pts}</span><i class="ik">${ICO.karta}</i><span>${p.hand.length}</span>${!online(p) ? '<small>hraje počítač</small>' : ''}`}${!p.bot && !online(p) ? `<button type="button" class="ven" data-id="${p.id}" aria-label="Vyhodit">✕</button>` : ''}` : lob ? '<b>Volné místo</b>' : ''; }
      const [x, y] = misto(i, G.ph === 'end' ? 4.1 : p && (i === 1 || i === 2) && G.ph === 'cook' ? 0.35 : lob ? 0.2 : -0.28, 0.3); if (!n.w) n.w = n.offsetWidth / 2; const px = clamp(x * innerWidth, n.w + 12, innerWidth - n.w - (i === 3 && G.ph !== 'end' ? innerWidth * 0.058 : 12)); const tr = `translate(-50%,0) translate(${px.toFixed(1)}px,${(Math.min(0.9, y) * innerHeight).toFixed(1)}px)`; if (n.tr !== tr) { n.tr = tr; n.style.transform = tr; } }
  }
  let pip = 0;
  function bezi() {
    const G = h.G, s = Math.ceil(G.left / 1000 / tempo), bez = G.ph === 'cook' && h.bezCasu() && !G.obj.hotovo; if (G.ph === 'cook' || G.ph === 'mini') { const mi = G.ph === 'mini' ? Math.ceil((G.left - R.MINI.po) / 1000) : s, ready = G.ph === 'mini' && G.dur - G.left < R.MINI.ready; $('.cas b').textContent = ready ? Math.max(1, Math.ceil((R.MINI.ready - (G.dur - G.left)) / 1000))   : bez ? '∞' : Math.max(0, mi); const pop = G.ph === 'cook' && !bez && !G.obj.hotovo && s <= 10 && !G.pz; $('.cas').classList.toggle('spech', pop); $('.poplach').classList.toggle('on', pop && s <= 5); if (pop && s <= 5 && s > 0 && pip !== s + G.rd * 100) { pip = s + G.rd * 100; sfx('pip', s === 1); } } else $('.poplach').classList.remove('on');
    if (G.ph === 'mini') root.querySelectorAll('.zavod > div').forEach((n) => { const p = kdo(n.dataset.id); if (!p) return; const m = R.MINIHRY[G.mini.g].hvezdy[p.lv], hv = h.hvezdy(p), k = p.mv + '/' + hv; if (n.dataset.k === k) return; if (n.dataset.k && hv > +n.dataset.k.split('/')[1]) sfx('hvezda', hv); n.dataset.k = k; n.querySelector('strong').textContent = p.mv; n.querySelector('.dr i').style.width = clamp(100 * p.mv / m[2], 0, 100) + '%'; n.querySelector('.hv').innerHTML = [0, 1, 2].map((i) => (i < hv ? ICO.hvezda : ICO.hvezda0)).join(''); });
    if (S) for (const p of vsichni()) { S.spagety(p.seat, p.tg > 0); S.poklice(p.seat, p.sh > 0); }
  }

  // ---------- Mia: občas proběhne kuchyní ----------
  const KUDY = { lobby: ['okno', 'police'], cook: ['okno', 'police', 'pec', 'kolem', 'zpet'], mini: ['okno', 'kolem', 'zpet'], order: ['zakaznik'], end: ['stupne'] }; let miaZa = 7000, miaPosl = '';
  function miaKrok(dt) {
    const L = KUDY[h.G.ph]; if (!S || !L || h.G.pz || S.miaJe() || (miaZa -= dt) > 0) return; const c = L.filter((k) => k !== miaPosl), k = c.length ? c[Math.floor(Math.random() * c.length)] : L[0];
    if (S.mia(k, Math.random() < 0.55 ? 'mnau' : 'tlapka', (a) => { const [x, y] = S.kdeMia(), n = el('div', { class: 'pl mnau' }, a === 'mnau' ? 'Mňau!' : 'Mia mává!'); n.style.left = x * 100 + '%'; n.style.top = y * 100 + '%'; $('.plave').append(n); setTimeout(() => n.remove(), 1700); if (a === 'mnau') sfx('mnau'); })) { miaPosl = k; sfx('tapky'); miaZa = h.G.ph === 'order' ? 1e9 : 15000 + Math.random() * 15000; }
  }

  // ---------- nastavení, pauza, rekordy ----------
  const zav = $('.zaves'), okno = $('.okno'); let co = null, zvuk = store.get('pizza-zvuk'); zvuk = zvuk === 0 ? 0 : 0.8; /* jen zapnuto, nebo vypnuto */ volume(zvuk);
  const zavri = () => { zav.hidden = true; if (co === 'nast' && h.G.pz && nasta) h.pauza(false); nasta = false; co = null; ukazPauzu(); }; let nasta = false;
  const full = () => { unlock(); nespi(); const d = document.documentElement, f = d.requestFullscreen || d.webkitRequestFullscreen; if (f && !(document.fullscreenElement || document.webkitFullscreenElement)) { try { const r = f.call(d); if (r && r.catch) r.catch(() => {}); } catch (e) { /* nejde */ } } setTimeout(() => { lobby(); hudbaDle(); }, 500); };
  function ukazPauzu() { if (co === 'nast' || co === 'rek') return; if (h.G.pz) { co = 'pauza'; okno.replaceChildren(el('h2', {}, 'Pauza'), el('button', { type: 'button', class: 'hlavni', onclick: () => h.pauza(false) }, 'Pokračovat')); zav.hidden = false; okno.querySelector('button').focus(); } else if (co === 'pauza') { co = null; zav.hidden = true; } $('.pz').innerHTML = h.G.pz ? ICO.hraj : ICO.pauza; $('.pz').hidden = ['lobby', 'end'].includes(h.G.ph); }
  function nastaveni() {
    if (co === 'nast') return zavri(); const hr = !['lobby', 'end'].includes(h.G.ph); if (hr && !h.G.pz) { nasta = true; h.pauza(true); } co = 'nast';
    const vol = (t, a, ted, f) => el('div', { class: 'radek' }, el('span', {}, t), el('div', { class: 'volby' }, a.map(([v, n]) => el('button', { type: 'button', 'aria-pressed': String(ted === v), onclick: (e) => { e.currentTarget.parentNode.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); f(v); } }, n))));
    okno.replaceChildren(el('h2', {}, 'Nastavení'), vol('Zvuk', [[0, 'Vypnuto'], [0.8, 'Zapnuto']], zvuk, (v) => { zvuk = v; store.set('pizza-zvuk', v); unlock(); volume(v); sfx('bod'); }), vol('Hudba', [[false, 'Vypnuto'], [true, 'Zapnuto']], h.G.set.hudba, (v) => { h.nastav({ hudba: v }); store.set('pizza-nastaveni', h.G.set); hudbaDle(); }), (() => { const t = el('b', { class: 'hodn' }, R.casText(h.G.set.cas)), o = (d) => el('button', { type: 'button', 'aria-label': d < 0 ? 'Míň' : 'Víc', onclick: () => { h.nastav({ cas: clamp(h.G.set.cas + d * R.CAS.krok, 0, R.CAS.max) }); store.set('pizza-nastaveni', h.G.set); t.textContent = R.casText(h.G.set.cas); } }, d < 0 ? '−' : '+'); return el('div', { class: 'radek' }, el('span', {}, 'Čas na jednu pizzu'), el('div', { class: 'volby' }, o(-1), t, o(1))); })(), vol('Počítačoví kuchaři', [[0, 'Popletové'], [1, 'Tak akorát'], [2, 'Šikovní']], h.G.set.chytri, (v) => { h.nastav({ chytri: v }); store.set('pizza-nastaveni', h.G.set); }),
      el('div', { class: 'radek' }, el('button', { type: 'button', onclick: full }, 'Celá obrazovka'), hr ? el('button', { type: 'button', onclick: () => { nasta = false; h.pauza(false); h.doLobby(); zavri(); } }, 'Ukončit hru a na úvod') : '', el('button', { type: 'button', onclick: forceFresh }, `Načíst nejnovější verzi (teď běží ${VERSION})`)), el('button', { type: 'button', class: 'hlavni', onclick: zavri }, 'Zavřít')); zav.hidden = false; okno.querySelector('.hlavni').focus();
  }
  function rekordy() { if (co === 'rek') return zavri(); const hr = !['lobby', 'end'].includes(h.G.ph); if (hr) return; co = 'rek'; okno.replaceChildren(el('h2', {}, 'Nejlepší pizzerie a kuchaři'), el('div', { html: Rek.html(obrazek, esc) }), el('button', { type: 'button', class: 'hlavni', onclick: zavri }, 'Zavřít')); zav.hidden = false; okno.querySelector('.hlavni').focus(); }
  // domeček: zpátky na stránku s ikonami všech her. Rozehraná hra se nejdřív zeptá.
  const naRozcesti = () => { if (!['lobby', 'end'].includes(h.G.ph)) { h.G.pz = false; h.doLobby(); } store.set(KEY, { G: h.G, tj: tajnosti, vn: venku, at: Date.now() }); location.replace(new URL('../hry/', location.href.split(/[?#]/)[0]).href); };
  function odejit() { if (['lobby', 'end'].includes(h.G.ph)) return naRozcesti(); if (co === 'nast') return zavri(); if (!h.G.pz) { nasta = true; h.pauza(true); } co = 'nast'; okno.replaceChildren(el('h2', {}, 'Odejít na výběr her?'), el('p', { class: 'ptam' }, 'Rozehraná hra tím skončí.'), el('button', { type: 'button', class: 'hlavni', onclick: zavri }, 'Hrát dál'), el('button', { type: 'button', class: 'ven', onclick: naRozcesti }, 'Odejít')); zav.hidden = false; okno.querySelector('.hlavni').focus(); }
  $('.dum').onclick = odejit; $('.oz').onclick = nastaveni; $('.poh').onclick = rekordy; $('.pz').onclick = () => h.pauza(); $('.zv').onclick = $('.zv2').onclick = full; $('.go').onclick = () => { unlock(); if (h.G.ph === 'end') h.start(); else h.start(); }; $('.dopl').onclick = () => { if (vsichni().length < 4) h.doplnit(); else vsichni().filter((p) => p.bot).forEach((p) => h.odpoj(p.id)); scena(); lobby(); };
  $('.jmena').onclick = (e) => { const b = e.target.closest('.ven'); if (b) h.vyhod(b.dataset.id); };
  addEventListener('keydown', (e) => { if (h.G.ph === 'how' && !co && /^Arrow(Left|Right)$/.test(e.key)) h.strana((h.G.str || 0) + (e.key === 'ArrowRight' ? 1 : -1)); if (e.key === 'Escape' && co && co !== 'pauza') zavri(); }); autoUnlock(); const zvukNejde = !(window.AudioContext || window.webkitAudioContext); unlock(); /* když to prohlížeč dovolí, hraje i bez ťuknutí */ const nespi = bdi(); nespi();

  // ---------- hlavní smyčka ----------
  let posled = Date.now(), ulozeno = 0; const krok = () => {
    const now = Date.now(), dt = clamp(now - posled, 0, 1000); posled = now; h.tik(dt * tempo); boti.tik(dt * tempo); while (fronta.length) { const e = fronta.shift(); if (U[e.t]) { try { U[e.t](e); } catch (x) { console.error(e.t, x); } } }
    miaKrok(dt * tempo); hlidejZvuk(); { const t = $('.ticho'), je = !running() && !zvukNejde && zvuk > 0 && zav.hidden && now - start > 2500; if (t.hidden === je) { t.hidden = !je; h.dirty = true; } } if (h.G.ph === 'how') priprava(); lobbyK(); bezi(); if (h.G.ph === 'lobby') vsichni().filter((p) => !p.bot && now - (videni[p.id] || start) > 40000).forEach((p) => { h.odpoj(p.id); scena(); lobby(); }); /* kdo v úvodu zmizel, uvolní místo; po návratu se připojí sám */
    odesli(now); if (now - ulozeno > 1000) { ulozeno = now; store.set(KEY, { G: h.G, tj: tajnosti, vn: venku, at: now }); }
  };
  let lk = ''; const lobbyK = () => { const k = [h.G.ph, h.G.boss, vsichni().map((p) => p.nm + p.av + p.bot).join(), running()].join(); if (k !== lk) { lk = k; lobby(); scena(); if (running()) hudbaDle(); } };
  setInterval(krok, 90);
  const KROKY = [1, 0.85, 0.7, 0.55]; let kv = store.get('pizza-ostrost') || 0, rt = 0, rn = 0, rp = performance.now(); const STROP = /Android|TV|Tizen|Web0S/i.test(navigator.userAgent) ? 1920 : 2560, rozmer = () => { document.documentElement.style.fontSize = Math.min(innerWidth / 160, innerHeight / 90) + 'px'; if (S) S.rozmer(innerWidth, innerHeight, Math.min(innerWidth * (window.devicePixelRatio || 1), STROP) * KROKY[kv]); klic[0] = null; }; addEventListener('resize', rozmer); rozmer();
  const snimek = (t) => { requestAnimationFrame(snimek); const dt = t - rp; rp = t; if (dt > 0 && dt < 500 && S && S.stoji()) { rt += dt; rn++; if (rt > 3000) { const f = (1000 * rn) / rt; if (f < 18 && kv < KROKY.length - 1) { kv++; store.set('pizza-ostrost', kv); rozmer(); } rt = rn = 0; } } if (S) { try { S.kresli(h.G.pz ? 0 : dt); } catch (x) { console.error(x); } } jmenovky(); }; requestAnimationFrame(snimek);
  const sit = $('.sit'); let spoj = 0; const t0 = Date.now(); setInterval(() => { const zle = !spoj && Date.now() - t0 > 2500; sit.hidden = !zle; sit.textContent = Date.now() - t0 > 20000 ? 'Televize nemá spojení s internetem. Zkontroluj připojení.' : 'Připojuji se k internetu…'; }, 700);
  joinRoom(h.G.code, 'tv', zprava, (n) => { spoj = n; h.dirty = true; }).then((x) => { net = x; });
  checkServer(); const mrk = () => { if (!document.hidden && h.G.ph === 'lobby' && zav.hidden) checkServer(); }; setInterval(mrk, 60000); document.addEventListener('visibilitychange', mrk); addEventListener('pageshow', (e) => { if (e.persisted) checkServer(); });
  faze(h.G.ph, true); document.fonts && document.fonts.ready.then(() => { klic[0] = null; });
  window.__pizza = { hudbaHraje, kv: () => kv, h, boti, S, faze, url, get net() { return net; }, videni, full };
}
