// Televize: hostitel hry. Běží tu rozhodčí, kreslí se staveniště a odsud jde stav do telefonů.
// Nic tajného se tu neukazuje: role, vady a zásahy až ve výsledcích.
import qrcode from 'qrcode-generator';
import { Hra, cisloVlny } from '../server/engine.js';
import { Boti } from '../server/boti.js';
import { joinRoom } from '../shared/net.js';
import { vytvorSvet, obrazVeze, KDE, ZEM, stred } from './svet.js';
import { obrazek, jePostava } from '../shared/avatars.js';
import { ICO } from '../shared/ikony.js';
import { obrDilu } from '../shared/dily.js';
import { sfx, duni, hlidejZvuk, hudba, hudbaHraje, unlock, autoUnlock, running, volume, rekni } from '../shared/sound.js';
import { VERSION, checkServer, forceFresh } from '../shared/version.js';
import { el, store, bdi } from '../shared/dom.js';
import * as R from '../rules/index.js';
import * as Rek from './rekordy.js';
import { strany } from './pravidla.js';
const { MAT, MISTA, pl } = R, KEY = 'stavba-televize', clamp = (v, a, b) => Math.max(a, Math.min(b, v)), VLNA = R.PORADI_VLN;
const FAZE_N = { tahy: 'Staví se', zadani: 'Zadání', obchod: 'Obchoduje se', stavba: 'Staví se', kontrola: 'Kontrola stavby', minihra: 'Minihra', zasah: 'Tajná chvilka', komise: 'Stavební komise' };
const PATRO = ['v přízemí', 've 2. patře', 've 3. patře', 've 4. patře', 'v 5. patře'], RANA = { vitr: 'vichřici', zatez: 'slona', otres: 'zemětřesení' };
const KOLONKY = [['dil', 'Díly'], ['vymena', 'Obchod'], ['mini', 'Minihra'], ['sazka', 'Sázky'], ['vez', 'Věž'], ['hlas', 'Komise'], ['zachrana', 'Záchrana'], ['kolaps', 'Sabotáž'], ['zbytek', 'Zbytky']];

export function spustTV(root, tempo = 1) {
  let ul = store.get(KEY); if (!ul || !ul.G || !ul.at || Date.now() - ul.at > 20 * 60000) ul = null;
  const uz = store.get('stavba-nastaveni') || {}; if (uz.cas === undefined) delete uz.mod; // nastavení z doby před jednoduchou hrou
  const fronta = [], h = new Hra(ul && ul.G, { ven: (e) => fronta.push(e), set: uz, pritomen: (p) => online(p) });
  const start = Date.now(), videni = {}, tajnosti = (ul && ul.tj) || {}, venku = (ul && ul.vn) || {}, online = (p) => p.bot || Date.now() - (videni[p.id] || start) < 13000; // po obnovení televize dostanou telefony chvilku, než se ozvou
  const boti = new Boti(h, Math.random, (p) => !p.bot && Date.now() - (videni[p.id] || start) > 20000);
  const link = new URL(location.href); ['tv', 'tempo', 'hrac', 'r'].forEach((k) => link.searchParams.delete(k)); link.searchParams.set('v', VERSION); link.hash = h.G.code; const url = link.href;
  document.documentElement.classList.add('tele'); root.className = 'host';
  const titul = ['BLÁZNIVÁ', 'STAVBA'].map((w) => `<span>${w.split('').map((c, i) => `<i style="--i:${i};--n:${w.length}">${c}</i>`).join('')}</span>`).join('');
  root.innerHTML = `<div class="ram"><div class="svet"></div><div class="tv">
    <div class="hud" hidden><div class="cas"><b></b></div><div class="cedule"><small></small><b></b></div><div class="vlny">${VLNA.map((w, i) => `<div data-w="${i}"><i class="ik">${ICO[w]}</i><em></em></div>`).join('')}</div></div>
    <div class="jmena">${KDE.map((x, i) => `<div class="jm" style="left:${x / 10}rem;--c:${R.BARVY[i].c}"></div>`).join('')}</div><div class="bubliny">${KDE.map((x) => `<div class="bub" style="left:${x / 10}rem" hidden></div>`).join('')}</div><div class="bedna" hidden></div><div class="cileT"></div><div class="tahp" hidden></div>
    <div class="uvod"><h1 aria-label="Bláznivá stavba">${titul}</h1><p class="podtitul">Postav, nebo to zboř!</p><div class="lkarta"><div class="qr"></div><div><p class="velke">Naskenujte kód telefonem</p><p>Kdo skenovat nemůže, otevře<br><b class="adr"></b><br>a napíše kód</p><p class="pin">${h.G.code}</p></div></div><p class="stav"></p></div>
    <div class="panel" hidden></div><div class="pripr" hidden></div><div class="razitko" hidden>VETO!</div><div class="hlas" hidden></div><p class="ticho" hidden>Zvuk je vypnutý. Zmáčkni OK na ovladači.</p><div class="poplach"></div><div class="plave"></div>
    <div class="tlac"><button class="go" type="button">Začít hru</button><button class="dopl" type="button">Doplnit počítačem</button><button class="zv" type="button">Zapnout zvuk a celou obrazovku</button></div>
    <p class="ver">Verze ${VERSION}</p><p class="sit" hidden></p><div class="roh"><button class="oz" type="button" aria-label="Nastavení">${ICO.ozub}</button><button class="dum" type="button" aria-label="Zpět na výběr her">${ICO.dum}</button><button class="pz" type="button" aria-label="Pauza">${ICO.pauza}</button><button class="poh" type="button" aria-label="Síň slávy">${ICO.hvezda}</button><button class="zv2" type="button" aria-label="Zapnout zvuk">${ICO.ucho}</button></div>
    <div class="zaves" hidden><div class="okno" role="dialog"></div></div></div></div>`;
  const $ = (s) => root.querySelector(s), jmena = [...root.querySelectorAll('.jm')], bubl = [...root.querySelectorAll('.bub')], S = vytvorSvet($('.svet'));
  { const q = qrcode(0, 'M'); q.addData(url); q.make(); const n = q.getModuleCount(), Z = 12, k = el('canvas', { width: (n + 6) * Z, height: (n + 6) * Z, role: 'img', 'aria-label': 'QR kód pro připojení' }), c = k.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, k.width, k.height); c.fillStyle = '#1b0d08'; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) c.fillRect((x + 3) * Z, (y + 3) * Z, Z, Z); $('.qr').append(k); // plátno tmavý režim televize neobrátí
    $('.adr').textContent = (link.host + link.pathname).replace(/\/(index\.html)?$/, ''); }
  const kdo = (id) => h.kdo(id), jm = (id) => (kdo(id) ? kdo(id).nm : 'Někdo'), sed = (id) => (kdo(id) ? kdo(id).seat : 0), vsichni = () => h.hraci();
  const hl = (p, px = 120) => `<img class="hl" style="--c:${R.BARVY[p.seat].c}" src="${obrazek(p.av, p.seat, px, { hlava: true })}" alt="">`, dil = (m) => `<img class="dil" src="${obrDilu(m, 160)}" alt="">`;

  // ---------- síť ----------
  let net = null, posl = 0; const sPriv = {};
  const vedouci = () => { const on = vsichni().filter((p) => !p.bot && online(p)).sort((a, b) => a.n - b.n), b = kdo(h.G.boss); if (b && !b.bot && online(b)) return b.id; const x = on.find((p) => p.lv === 2) || on[0]; return x ? x.id : null; };
  function zprava(m) {
    if (!m || m.t !== 'b' || typeof m.id !== 'string' || !/^[a-z0-9]{6,24}$/.test(m.id) || !m.me || typeof m.tj !== 'string') return; const now = Date.now(), me = m.me; if (tajnosti[m.id] && tajnosti[m.id] !== m.tj) return;
    if (venku[m.id]) { if (m.zn !== venku[m.id]) { if (net) net.sendTo(m.id, m.tj, { t: 'ven', k: venku[m.id] }); return; } delete venku[m.id]; } // vyhozený se vrátí, až sám ťukne
    const nm = String(me.nm || 'Stavitel').slice(0, 12), av = jePostava(me.av) ? me.av : 'liska', lv = clamp(me.lv | 0, 0, 2), p = h.pripoj({ id: m.id, nm, av, lv }); if (!p) { if (net) net.sendTo(m.id, m.tj, { t: 'plno' }); return; }
    tajnosti[m.id] = m.tj; if (!online(p)) h.dirty = true; videni[p.id] = now; for (const e of Array.isArray(m.ev) ? m.ev.slice(0, 40) : []) if (e && e.n > p.a) { const q = kdo(p.id); q.a = e.n; h.dirty = true; if (e.k === 'odejit') { if (h.G.ph === 'lobby') h.odpoj(p.id); return; } h.prikaz(p.id, e); if (e.k === 'set') store.set('stavba-nastaveni', h.G.set); }
  }
  function odesli(now) {
    if (!net) return; const b = vedouci(); if (b !== h.G.boss) { h.G.boss = b; h.dirty = true; }
    if ((h.dirty && now - posl > 180) || now - posl > 1500) {
      posl = now; const zm = h.dirty; h.dirty = false; const v = h.verejne({ t: 's', ver: VERSION, lead: h.G.boss, zv: running() }); v.P.forEach((p) => { p.on = online(kdo(p.id)); }); net.send(v);
      for (const p of vsichni()) { if (p.bot || !tajnosti[p.id]) continue; const t = h.tajne(p.id), k = JSON.stringify({ ...t, off: t.off.map((o) => o.i) }), q = sPriv[p.id] || (sPriv[p.id] = { k: '', t: 0 }); if (k !== q.k || (zm && now - q.t > 1500) || now - q.t > 4000) { q.k = k; q.t = now; net.sendTo(p.id, tajnosti[p.id], { t: 'p', ...t }); } }
    }
  }

  // ---------- drobnosti na obrazovce ----------
  const kPozici = (x, y, html, cls = '', ms = 1700) => { const [a, b] = S.pos(x, y), n = el('div', { class: 'pl ' + cls, html }); n.style.left = a * 100 + '%'; n.style.top = b * 100 + '%'; $('.plave').append(n); setTimeout(() => n.remove(), ms); }, plav = (i, html, cls) => kPozici(KDE[i], 560, html, cls);
  let hT; const hlas = (html, ms = 3200) => { const n = $('.hlas'); n.innerHTML = html; n.hidden = false; n.style.animation = 'none'; void n.offsetWidth; n.style.animation = ''; clearTimeout(hT); hT = setTimeout(() => { n.hidden = true; }, ms); };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';'), j = (id) => `<b style="color:${R.BARVY[sed(id)].d}">${esc(jm(id))}</b>`, im = (k) => `<i class="ik">${ICO[k]}</i>`, zena = (id) => (['flitry', 'holka', 'marbi', 'liska', 'sova'].includes(kdo(id) && kdo(id).av) ? 'a' : '');

  // ---------- věž na obrazovce odpovídá věži u rozhodčího ----------
  function srovnej() {
    const V = h.G.vez; for (const id of Object.keys(S.dily)) if (!V[id]) S.sundej(id);
    for (const [id, d] of Object.entries(V)) { if (id === '$') continue; const q = S.dily[id], c = d.ceka ? h.G.cek.find((x) => x.id === id) : null; if ((!q && !S.leti(id)) || (q && q.m !== d.m)) S.naVez(id, d.m, sed(d.p), c ? { ceka: true, ms: c.ms } : {}); else if (q) { if (q.ceka && !d.ceka) { q.ceka = false; q.stitek = 1300; } if (c) q.ms = c.ms; } }
  }

  // ---------- co se stalo ve hře ----------
  const U = {
    join: (e) => { sfx('join'); lide(); const p = kdo(e.p); if (p) S.nalada(p.seat, 'radost', 1600); },
    dar: (e) => { S.dar(sed(e.od), sed(e.ko), { ik: 'darek' }); sfx('let'); S.nalada(sed(e.ko), 'radost', 1300); plav(sed(e.od), 'Dárek! +' + R.BODY.vymena, 'dobre'); },
    nabidka: (e) => { sfx('vyber'); hlas(`${j(e.od)} nabízí výměnu. ${j(e.ko)}, co ty na to?`, 2400); S.dar(sed(e.od), sed(e.ko), { ik: 'vymena' }); },
    vymena: (e) => { S.dar(sed(e.od), sed(e.ko), { ik: 'darek' }); S.dar(sed(e.ko), sed(e.od), { ik: 'darek', v: 110 }); S.nalada(sed(e.od), 'radost', 1100); S.nalada(sed(e.ko), 'radost', 1100); sfx('bod'); hlas(`Plácli si! ${j(e.od)} a ${j(e.ko)} mají oba +${R.BODY.vymena}.`, 2400); },
    bedna: () => { S.bouchniBednou(); sfx('kos'); bednaK(); }, // nikdy neříká, kdo to byl
    bublina: (e) => { const i = sed(e.p), n = bubl[i]; n.textContent = R.BUBLINY[e.b]; n.hidden = false; n.style.animation = 'none'; void n.offsetWidth; n.style.animation = ''; clearTimeout(n.t); n.t = setTimeout(() => { n.hidden = true; }, R.BUBLINA.ms); sfx('chyt'); },
    tah: (e) => { sfx('zvonek'); S.nalada(sed(e.p), 'radost', 900); tahK(); }, vybira: () => { sfx('vyber'); tahK(); },
    poklada: (e) => { const i = sed(e.p); if (e.sam) hlas(`Čas vypršel. Za hráče ${j(e.p)} staví jeřáb.`, 2600); tahK(); sfx('let'); S.hod(i, e.id, e.m, () => { const d = h.G.vez[e.id], c = h.G.cek.find((x) => x.id === e.id); if (!d || d.m !== e.m) return; S.naVez(e.id, e.m, i, c ? { ceka: true, ms: c.ms } : {}); const [x, y] = stred(e.id); S.dust(x, y + 30, '#fff3d6', 5, 0.7); sfx(e.m); }); },
    zamknul: (e) => { srovnej(); const i = sed(e.p); plav(i, '+' + (R.BODY.dil + (e.m === 'sklo' ? R.BODY.sklo : 0)), 'body'); sfx('cink'); patro(); },
    polozil: (e) => { srovnej(); sfx(e.m); if (e.sam) hlas(`Za hráče ${j(e.p)} staví jeřáb.`, 2600); patro(); },
    veto: (e) => { S.sundej(e.id); S.zpet(e.id, sed(e.ko), e.m); S.nalada(sed(e.ko), 'smutny', 1900); S.nalada(sed(e.p), 'radost', 1000); sfx('pistalka'); S.otres(7); const r = $('.razitko'), [x, y] = S.pos(...stred(e.id)); r.style.left = x * 100 + '%'; r.style.top = y * 100 + '%'; r.hidden = false; r.style.animation = 'none'; void r.offsetWidth; r.style.animation = ''; clearTimeout(r.t); r.t = setTimeout(() => { r.hidden = true; }, 1700); hlas(`${im('pistalka')} ${j(e.p)} říká VETO! Díl se vrací. ${h.G.ph === 'tahy' ? `${j(e.ko)} staví znovu.` : `${j(e.ko)} může stavět jinam.`}`, 3600); },
    schopnost: () => { sfx('obalka'); hlas('Někdo právě použil svoji tajnou schopnost…', 2400); },
    presun: (e) => { if (e.kam === 'kos') { const [x, y] = stred(e.id); S.puf(x, y, 5, '#fff'); } srovnej(); sfx(e.kam === 'kos' ? 'kos' : e.m); hlas(e.kam === 'kos' ? `Architekt dal pryč díl: ${dil(e.m)}` : 'Architekt přesunul jeden díl.', 3000); },
    hlasoval: (e) => { sfx('tuk'); plav(sed(e.p), 'Hlasováno', 'dobre'); },
    ok: (e) => { priprava(); if (e.v) { sfx('bod'); S.nalada(sed(e.p), 'radost', 1300); } }, strana: () => { pravidla(); sfx('vyber'); }, pripraveni: () => { priprava(); sfx('hotovo'); hlas('<b>Všichni připraveni. Jde se stavět!</b>', 1700); },
    vyhozen: (e) => { if (!e.bot) { venku[e.p] = 1 + Math.floor(Math.random() * 1e9); if (net && tajnosti[e.p]) net.sendTo(e.p, tajnosti[e.p], { t: 'ven', k: venku[e.p] }); delete videni[e.p]; } lide(); lobby(); sfx('kos'); hlas(e.za ? `<b>${esc(e.nm)}</b> už nehraje. Místo něj staví <b>${e.za}</b>.` : `<b>${esc(e.nm)}</b> už nehraje. Místo je volné.`, 3200); },
    pauza: () => { ukazPauzu(); hudbaDle(); }, faze: (e) => faze(e.ph),
  };
  function patro() { const v = R.vyska(h.G.vez); if (v === R.CIL && patro.b < R.CIL) { sfx('hotovo'); hlas(`<b>Máte ${R.CIL} patra! Cíl je splněný.</b> Teď to ještě zpevněte.`, 3600); vsichni().forEach((p) => S.nalada(p.seat, 'radost', 1800)); S.konfety(800, 250, 40); } patro.b = v; } patro.b = 0;

  // kdo je na řadě, z čeho vybírá a kam to může dát
  let tahKey = ''; function tahK() {
    const G = h.G, t = G.ph === 'tahy' && G.tah, n = $('.tahp'), c = $('.cileT'), p = t && kdo(t.p), key = t && p ? [t.n, t.nab.map((k) => k.i + k.kam.join()).join(), t.vyb, t.hot, p.id, p.nm, p.av].join() : ''; if (key === tahKey) return; tahKey = key; n.hidden = !p; c.textContent = ''; if (!p) return; const k = t.nab.find((x) => x.i === t.vyb);
    n.style.setProperty('--c', R.BARVY[p.seat].c); n.innerHTML = `<div class="kdoT">${hl(p, 150)}<p><b>${esc(p.nm)}</b>${t.hot ? `staví: ${MAT[k ? k.m : 'drevo'].n.toLowerCase()}` : k ? 'vybírá místo' : 'vybírá díl'}</p></div><div class="diT">${t.nab.map((x) => `<div class="${x === k ? 'ma' : k ? 'ne' : ''}">${dil(x.m)}<b>${MAT[x.m].kr}</b></div>`).join('')}</div>`;
    if (k && !t.hot) k.kam.forEach((id, i) => { const [x, y] = S.pos(...stred(id)), b = el('b', {}, String(i + 1)); b.style.left = x * 100 + '%'; b.style.top = y * 100 + '%'; c.append(b); });
  }

  // ---------- fáze ----------
  let casy = []; const po = (ms, f) => casy.push(setTimeout(f, ms / tempo));
  const HLAS = { lobby: 0.5, tahy: 0.34, pravidla: 0.16, zadani: 0.22, obchod: 0.34, stavba: 0.36, kontrola: 0.24, minihra: 0.36, zasah: 0.14, komise: 0.14, konec: 0.42 }; // jedna skladba, jen ztiší, když se čte nebo něco padá
  function hudbaDle() { const G = h.G; hudba(G.set.hudba && !G.pz ? HLAS[G.ph] || 0.1 : 0, 'hudba.mp3?v=' + VERSION); }
  function lide() { for (let i = 0; i < 4; i++) { const p = vsichni().find((x) => x.seat === i), q = S.kuch[i]; if ((q && q.av) !== (p && p.av)) S.posad(i, p ? p.av : null); } }
  const jeVlna = (ph) => /^vlna\d$/.test(ph), jeSazka = (ph) => /^sazka\d$/.test(ph);
  function faze(ph, obnova) {
    casy.forEach(clearTimeout); casy = []; const G = h.G, pa = $('.panel'), i = /\d$/.test(ph) ? cisloVlny(ph) : -1, ub = obnova ? G.dur - G.left : 0; root.dataset.ph = ph.replace(/\d$/, ''); root.dataset.w = jeVlna(ph) ? VLNA[i] : ''; duni('vitr', 0); duni('otres', 0); lide(); hudbaDle(); pa.hidden = true; pa.className = 'panel ' + root.dataset.ph; $('.razitko').hidden = true; if (S.vl() && !jeVlna(ph)) S.konecVlny(); S.kamera(); $('.hlas').hidden = true; $('.plave').textContent = ''; miaZa = 4000 + Math.random() * 7000;
    const hud = !['lobby', 'pravidla', 'konec'].includes(ph); $('.hud').hidden = !hud; S.cil(hud ? R.CIL : 0); $('.uvod').hidden = ph !== 'lobby'; $('.pripr').hidden = ph !== 'pravidla';
    if (['lobby', 'pravidla'].includes(ph)) { S.vycisti(); patro.b = 0; } if (!G.sim) srovnej(); lobby(); bednaK();
    if (G.sim && obnova) { srovnej(); S.fyzika(); const n = i < 0 ? 3 : i; for (let k = 0; k < n; k++) S.spadle(G.sim.waves[k].ev.filter((e) => e.e !== 'vrz').map((e) => e.id)); }
    if (hud) { const c = $('.cedule'); c.querySelector('small').textContent = `Postavte věž aspoň do ${R.CIL}. patra`; c.querySelector('b').textContent = i >= 0 ? `${i + 1}. rána: ${R.VLNY[VLNA[i]].n}` : FAZE_N[ph]; root.querySelectorAll('.vlny > div').forEach((n, k) => { const hot = G.sim && (k < i || i < 0), w = hot ? G.sim.waves[k] : null; n.className = (k === i ? 'tu' : '') + (w ? (w.spadlo ? ' zle' : ' ok') : ''); n.querySelector('em').innerHTML = w && !w.spadlo ? ICO.fajfka : ''; }); }
    if (ph === 'pravidla') { pa.hidden = false; pravidla(); priprava(); }
    if (ph === 'zadani') { sfx('zvonek'); pa.innerHTML = `<h2>Rozhledna</h2><p class="ukol">Postavte věž aspoň do <b>${R.CIL}. patra</b>. Musí vydržet tohle:</p><div class="rany">${VLNA.map((w) => `<div>${im(w)}<b>${R.VLNY[w].n}</b></div>`).join('')}</div><p class="ukol karta_">${im('tajne')} Podržte v telefonu prst na kartě a zjistěte svoji <b>tajnou roli</b>.</p>`; pa.hidden = false; po(700, () => rekni(`Postavte věž aspoň do ${R.CIL}. patra.`)); }
    tahK(); if (ph === 'tahy') { sfx('sirena'); if (!obnova) hlas('<b>Stavíme!</b> Kdo je na řadě, tomu zabručí telefon.', 4600); }
    if (ph === 'obchod') { sfx('zvonek'); hlas(`<b>Obchodujte!</b> Každý má ${R.KUSU} dílů. Co nechceš, vyměň nebo daruj.`, 4200); }
    if (ph === 'stavba') { sfx('sirena'); hlas(`<b>Stavíme!</b> Každý postaví ${R.TAHU} díly. Hloupost zastaví VETO.`, 4200); }
    if (ph === 'kontrola') { sfx('zvonek'); S.fyzika(); hlas('<b>Kontrola stavby.</b> Každý může jednou použít svoji tajnou schopnost.', 5000); }
    if (ph === 'minihra') { sfx('zvonek'); pa.innerHTML = `<h2>Všichni koukejte do telefonu</h2><p class="jakmini">Čím líp minihry zahrajete, tím víc věž vydrží.</p><div class="kdoco">${vsichni().map((p) => `<div style="--c:${R.BARVY[p.seat].c}">${hl(p)}<b>${esc(p.nm)}</b><span>${p.mg ? R.MINIHRY[p.mg.g].n : ''}</span></div>`).join('')}</div>`; pa.hidden = false; }
    if (ph === 'zasah') { sfx('obalka'); pa.innerHTML = `${im('tajne')}<h2>Tajná chvilka</h2><p class="jakmini">Všichni teď ťukají do telefonu. Jen někdo z vás ale rozhoduje o věži…</p>`; pa.hidden = false; }
    if (jeSazka(ph)) { const w = VLNA[i]; if (i === 0 && !obnova) S.fyzika(); sfx('bubny'); pa.innerHTML = `${im(w)}<div><h2>${R.VLNY[w].n}</h2><p>${R.VLNY[w].popis}</p><p class="vsad">Vsaďte si v telefonu: <b>ustojí</b>, nebo <b>spadne</b>?</p></div>`; pa.hidden = false; if (!obnova) rekni(R.VLNY[w].popis); }
    if (jeVlna(ph)) vlna(i, ub); if (ph === 'komise') komise(ub); if (ph === 'konec') konec(obnova); ukazPauzu(); h.dirty = true;
  }
  const naEv = (e, m) => { if (e.e === 'slon') { sfx('pad'); setTimeout(() => sfx('slon'), 220); return; } if (e.e === 'slonpryc') return sfx('nafouk'); if (e.e === 'slonpad') { sfx('slon'); setTimeout(() => sfx('pad'), 700); return; } if (e.e === 'vrz') return sfx(m === 'pruzina' ? 'boing' : 'vrz'); if (e.e === 'pad') return sfx('pad'); sfx(e.e === 'bum' ? 'xkapsle' : 'x' + m); if (naEv.prvni) { naEv.prvni = false; sfx('zpomal'); } const v = S.vl(); if (v) v.padlo = true; };
  function vlna(i, ub) {
    const w = h.G.sim.waves[i]; if (!ub) srovnejPred(i); naEv.prvni = true; S.vlna(w, R.FAZE.vlna, naEv, ub); if (w.w === 'vitr') duni('vitr', 0.6 + 0.3 * w.sila); if (w.w === 'otres') duni('otres', 0.7 + 0.3 * w.sila);
    const za = (ms, f) => { if (ms > ub) po(ms - ub, f); }; za(R.FAZE.vlna - 2100, () => { duni('vitr', 0); duni('otres', 0); const dob = !w.spadlo; hlas(dob ? `<b>${R.VLNY[w.w].n}: věž to ustála!</b>` : !w.zbylo ? '<b>Celá věž je dole!</b>' : `<b>Něco spadlo.</b> ${w.zbylo === h.G.sim.waves[i].zbylo ? `Zůstalo stát ${w.zbylo * 3} m věže.` : ''}`, 2600); sfx(dob ? 'hotovo' : 'smutek'); vsichni().forEach((p) => S.nalada(p.seat, dob ? 'radost' : 'smutny', 2000)); });
  }
  function srovnejPred(i) { for (let k = 0; k < i; k++) S.spadle(h.G.sim.waves[k].ev.filter((e) => e.e !== 'vrz').map((e) => e.id)); }
  // zpomalený záznam místa, kde to povolilo. Bez jména.
  function komise(ub) {
    const G = h.G, F = G.sim.fokus, ix = VLNA.indexOf(F.w), d = F.id && G.vez[F.id], s = d && MISTA[F.id], pa = $('.panel'), ch = G.set.mod === 'chaos', text = !d ? 'Nebylo co zkoušet.' : F.drzi ? `Nejvíc trpěl${{ drevo: '', ocel: 'a', beton: '', sklo: 'o', guma: 'a', pruzina: 'a', kapsle: 'a' }[d.m] || ''} ${MAT[d.m].kr.toLowerCase()} ${PATRO[s.y]}, ale všechno vydrželo.` : `Začalo to tady: ${MAT[d.m].n.toLowerCase()} ${PATRO[s.y]} ${{ ocel: 'nevydržela', sklo: 'nevydržela', guma: 'nevydržela', pruzina: 'nevydržela', kapsle: 'nevydržela' }[d.m] || 'nevydržel'} ${RANA[F.w]}.`;
    const karta = () => { pa.innerHTML = `<h2>${ch ? 'Kdo je sabotér?' : 'Stavební komise'}</h2><p>${d ? dil(d.m) : ''}${text}</p>${ch ? '<p class="vsad">Poraďte se a tajně hlasujte v telefonu. Může to být i <b>čistá práce</b>.</p>' : ''}`; pa.hidden = false; };
    if (!d || ub > 7000) return karta(); sfx('bubny'); hlas('<b>Zpomalený záznam</b>', 3000);
    po(900, () => { S.vycisti(); srovnej(); srovnejPred(ix); S.fyzika(); const w = G.sim.waves[ix], [x, y] = stred(F.id), od = F.drzi ? 2200 : Math.max(0, F.t - 850); S.kamera(clamp(x, 560, 1040), clamp(y + 20, 250, 640), 2.1); naEv.prvni = true; S.vlna(w, R.FAZE.vlna, naEv, od, 0.24); kPozici(x, y - 190, '', '', 10); });
    po(900 + 5600, () => { S.kamera(); karta(); const v = S.vl(); if (v) v.rych = 1; rekni(text); }); po(900 + 5600 + 6500, () => { duni('vitr', 0); S.konecVlny(); });
  }
  function pravidla() {
    const pa = $('.panel'), G = h.G, STRANY = strany(G.set), n = Math.min(G.str || 0, STRANY.length - 1), [nad, telo] = STRANY[n](vsichni(), G.set, esc); pa.innerHTML = `<h2>${nad}</h2><div class="stranka">${telo}</div><nav><button type="button" class="nz" ${n ? '' : 'disabled'}>Zpět</button><span>${STRANY.map((_, i) => `<i class="${i === n ? 'tu' : ''}"></i>`).join('')}</span><button type="button" class="nd" ${n < STRANY.length - 1 ? '' : 'disabled'}>Další</button></nav>`;
    pa.querySelector('.nz').onclick = () => h.strana(n - 1); pa.querySelector('.nd').onclick = () => h.strana(n + 1);
  }
  let prK = ''; function priprava() {
    const L = vsichni(), ceka = L.filter((p) => !p.bot && !p.ok && online(p)), b = kdo(h.G.boss), k = L.map((p) => [p.nm, p.ok, online(p)].join()).join() + h.G.boss; if (k === prK && $('.pripr').firstChild) return; prK = k;
    $('.pripr').innerHTML = `<div class="prl">${L.map((p) => `<div class="${p.ok ? 'ok' : online(p) ? '' : 'pryc'}">${hl(p, 130)}<b>${esc(p.nm)}</b><small>${p.bot ? 'počítač' : p.ok ? 'připraveno' : online(p) ? 'čte pravidla' : 'telefon je pryč'}</small>${p.ok ? `<em>${ICO.fajfka}</em>` : ''}</div>`).join('')}</div><p>${ceka.length ? `Hra začne, až všichni v telefonu ťuknou na <b>Připraveno</b>.${b ? ` Pravidly listuje ${esc(b.nm)}.` : ''}` : '<b>Všichni připraveni!</b>'}</p>`;
  }
  const POPIS = { architekt: (z) => (z.kam === 'kos' ? 'vyhodil{a} jeden díl' : 'přesunul{a} jeden díl'), mechanik: () => 'zpevnil{a} spoj', stavitel: () => 'přitloukl{a} díl hřebíky', saboter: () => 'tajně povolil{a} spoj', zpevnil: () => 'v tajné chvilce zpevnil{a} věž', povolil: () => 'v tajné chvilce povolil{a} věž' };
  function konec(obnova) {
    const G = h.G, W = G.vysl, pa = $('.panel'), por = W.por.map(kdo).filter(Boolean), v = por[0], remiza = por.filter((p) => p.pts === v.pts), sl = G.sim.vysledek, sn = W.role.every(([, r]) => !r), role = Object.fromEntries(W.role), rp = Object.fromEntries(W.rp); S.vycisti(); if (!obnova) { Rek.zapis(G, por); sfx('vyhra'); po(700, () => rekni(remiza.length > 1 ? 'Remíza!' : 'Vyhrává ' + v.nm + '!')); }
    const ohn = () => { if (h.G.ph !== 'konec') return; for (const p of remiza) S.konfety(KDE[p.seat], 520, 34); po(1700, ohn); }; ohn(); remiza.forEach((p) => S.nalada(p.seat, 'radost', 1e6)); por.filter((p) => p.pts < v.pts && p === por[3]).forEach((p) => S.nalada(p.seat, 'smutny', 2500));
    const kol = KOLONKY.filter(([k]) => por.some((p) => rp[p.id] && rp[p.id][k])), zn = [...W.vady.map((z) => ({ id: z.id, t: 'vada' })), ...W.zasahy.filter((z) => z.r !== 'architekt').map((z) => ({ id: z.id, t: z.r === 'saboter' || z.r === 'povolil' ? 'zlo' : 'dobro' }))];
    const radky = [...W.zasahy.map((z) => `<li class="${z.r === 'saboter' || z.r === 'povolil' ? 'zlo' : 'dobro'}">${j(z.p)} ${POPIS[z.r](z).replace('{a}', zena(z.p))}${z.zachranil ? ' <b>a tím věž zachránil' + zena(z.p) + '!</b>' : ''}</li>`), ...W.vady.map((z) => `<li class="vada">Vadný kus: ${MAT[G.vez[z.id].m].n.toLowerCase()} ${PATRO[MISTA[z.id].y]}. Stavěl${zena(z.p)} ${j(z.p)}.</li>`)];
    const spadlo = G.sim.zlom.filter((k) => G.vez[k]).slice(0, 7).map((k) => `<li class="vada">${MAT[G.vez[k].m].n} ${PATRO[MISTA[k].y]}. Stavěl${zena(G.vez[k].p)} ${j(G.vez[k].p)}.</li>`);
    pa.innerHTML = `<div class="kvez"><div class="obr"></div><b class="${sl}">${Rek.JAK[sl]}</b><span>${sl === 'perfekt' ? `${G.sim.vys * 3} metrů a nic neprasklo!` : sl === 'cast' ? `Zůstalo ${G.sim.vys * 3} z ${G.sim.vys0 * 3} metrů` : `Měla ${G.sim.vys0 * 3} metrů`}</span></div>
      <div class="kprav"><p class="vit">${remiza.length > 1 ? 'Remíza!' : 'Vyhrává'} <b style="color:${R.BARVY[v.seat].d}">${remiza.map((p) => esc(p.nm)).join(' a ')}</b></p>${G.set.vyhra ? `<p class="ocen">Výhra: <b>${esc(G.set.vyhra)}</b></p>` : ''}
      <table><tr><th></th><th></th>${sn ? '' : '<th>Tajná role</th>'}${kol.map(([, n]) => `<th>${n}</th>`).join('')}<th>Body</th></tr>${por.map((p) => `<tr style="--c:${R.BARVY[p.seat].c}"><td>${hl(p)}</td><td class="jn">${esc(p.nm)}</td>${sn ? '' : `<td class="rl r_${role[p.id]}">${im(role[p.id])}${R.ROLE[role[p.id]].n}</td>`}${kol.map(([k]) => { const x = (rp[p.id] || {})[k] || 0; return `<td class="${x < 0 ? 'min' : ''}">${x ? (x > 0 ? '+' : '−') + Math.abs(x) : ''}</td>`; }).join('')}<td class="cel">${p.pts}</td></tr>`).join('')}</table>
      <div class="kdole"><div><h3>${sn ? 'Co nevydrželo' : 'Co se dělo potají'}</h3><ul>${sn ? spadlo.join('') || '<li class="dobro">Všechno drží! Poctivá práce.</li>' : radky.slice(0, 7).join('') || '<li>Vůbec nic. Poctivá práce!</li>'}</ul></div><div><h3>Ocenění</h3><ul class="tit">${W.tit.filter(([, x]) => kdo(x)).map(([n, x]) => `<li><span>${n}</span>${j(x)}</li>`).join('')}</ul></div></div></div>`; pa.querySelector('.obr').append(obrazVeze(G.vez, zn, 560)); pa.hidden = false;
  }

  // ---------- jmenovky, čas a ostatní, co se mění průběžně ----------
  function lobby() {
    const H = vsichni(), n = H.length, b = kdo(h.G.boss), G = h.G, m = 4 - n; $('.stav').textContent = G.ph !== 'lobby' ? '' : !n ? 'Čekáme na stavitele' : m ? `${m === 1 ? 'Chybí ještě jeden stavitel. Zastoupí ho' : `Chybí ještě ${m} stavitelé. Zastoupí je`} i počítač.` : b ? `Jste čtyři! Hru spustí ${b.nm}.` : 'Jste čtyři!';
    const lob = G.ph === 'lobby', end = G.ph === 'konec'; $('.go').hidden = !(lob || end); $('.go').disabled = n !== 4; $('.go').textContent = end ? 'Hrát znovu' : 'Začít hru'; $('.dopl').hidden = !lob || n === 0 || (n === 4 && !H.some((p) => p.bot)); $('.dopl').textContent = n < 4 ? 'Doplnit počítačem' : 'Odebrat počítače'; $('.zv').hidden = running() && !!(document.fullscreenElement || document.webkitFullscreenElement || !(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen)); $('.tlac').hidden = !(lob || end); $('.zv2').hidden = lob || end || running();
  }
  const klic = {};
  function jmenovky() {
    const G = h.G, lob = G.ph === 'lobby', hra = ['obchod', 'stavba'].includes(G.ph), T = G.ph === 'tahy' ? G.tah : null; $('.jmena').hidden = G.ph === 'pravidla' || G.ph === 'komise' && S.vl() && S.vl().rych < 1;
    for (let i = 0; i < 4; i++) { const p = vsichni().find((x) => x.seat === i), n = jmena[i], k = p ? [p.nm, p.inv.length, p.tahy, p.veto, online(p), G.ph, p.hot, p.saz[i], p.pts, T && T.p === p.id].join() : 'nic' + G.ph; if (klic[i] === k) continue; klic[i] = k; n.className = 'jm' + (T && p && T.p === p.id ? ' naRade' : '') + (p ? '' : ' volne') + (p && !online(p) ? ' pryc' : '');
      n.innerHTML = p ? `${!p.bot && !online(p) ? `<button type="button" class="ven" data-id="${p.id}" aria-label="Vyhodit">✕</button>` : ''}<b>${esc(p.nm)}</b>${lob ? (p.bot ? '<span>počítač</span>' : online(p) ? '' : '<span>odpojený</span>') : G.ph === 'konec' ? `<span>${p.pts} ${pl(p.pts, 'bod', 'body', 'bodů')}</span>` : !online(p) ? '<span>hraje počítač</span>' : hra ? `<span>${p.inv.length} ${pl(p.inv.length, 'díl', 'díly', 'dílů')}${G.ph === 'stavba' ? `<i class="ik${p.veto ? '' : ' neni'}">${ICO.pistalka}</i>` : ''}</span>` : T ? `<span>${R.TAHU - p.tahy} ${pl(R.TAHU - p.tahy, 'díl', 'díly', 'dílů')}<i class="ik${p.veto ? '' : ' neni'}">${ICO.pistalka}</i></span>` : p.hot && !/^vlna/.test(G.ph) ? `<span class="hot"><i class="ik">${ICO.fajfka}</i>hotovo</span>` : ''}` : lob ? '<b>Volno</b>' : ''; }
  }
  function bednaK() { const G = h.G, n = $('.bedna'), v = ['obchod', 'stavba'].includes(G.ph); n.hidden = !v; if (v) n.textContent = `${G.bedna.length}×`; }
  let pip = ''; function bezi() {
    const G = h.G, s = Math.ceil(G.left / 1000 / tempo), c = $('.cas'), bez = ['obchod', 'stavba', 'tahy'].includes(G.ph) && h.bezCasu() && G.left > 3000, vid = !/^vlna/.test(G.ph) && !(G.ph === 'komise' && $('.panel').hidden) && !(G.ph === 'tahy' && (!G.tah || G.tah.hot)); if (c.hidden === vid) c.hidden = !vid; const t = bez ? '∞' : String(Math.max(0, s)), b = c.firstElementChild; if (b.textContent !== t) b.textContent = t;
    const pop = vid && !bez && ['obchod', 'stavba', 'tahy'].includes(G.ph) && s <= 5 && !G.pz; c.classList.toggle('spech', pop); $('.poplach').classList.toggle('on', pop); if (pop && s > 0 && pip !== s + G.ph + (G.ct || '')) { pip = s + G.ph + (G.ct || ''); sfx('pip', s === 1); } bednaK();
  }

  // ---------- Mia: občas proběhne stavbou ----------
  const KUDY = { lobby: ['plot', 'zem'], obchod: ['bedna', 'plot', 'zem'], stavba: ['bedna', 'plot', 'zem', 'zpet'], tahy: ['plot', 'zem', 'zpet'], kontrola: ['plot', 'zpet'], minihra: ['zem', 'zpet'], konec: ['zem'] }; let miaZa = 7000, miaPosl = '';
  function miaKrok(dt) {
    const L = KUDY[h.G.ph]; if (!L || h.G.pz || S.miaJe() || (miaZa -= dt) > 0) return; const c = L.filter((k) => k !== miaPosl), k = c.length ? c[Math.floor(Math.random() * c.length)] : L[0];
    if (S.mia(k, Math.random() < 0.55 ? 'mnau' : 'tlapka', (a) => { const [x, y] = S.kdeMia(), n = el('div', { class: 'pl mnau' }, a === 'mnau' ? 'Mňau!' : 'Mia mává!'); n.style.left = x * 100 + '%'; n.style.top = y * 100 + '%'; $('.plave').append(n); setTimeout(() => n.remove(), 1700); if (a === 'mnau') sfx('mnau'); })) { miaPosl = k; sfx('tapky'); miaZa = 15000 + Math.random() * 15000; }
  }

  // ---------- nastavení, pauza, síň slávy ----------
  const zav = $('.zaves'), okno = $('.okno'); let co = null, nasta = false, zvuk = store.get('stavba-zvuk'); if (zvuk === null) zvuk = 0.8; volume(zvuk);
  const zavri = () => { zav.hidden = true; if (co === 'nast' && h.G.pz && nasta) h.pauza(false); nasta = false; co = null; ukazPauzu(); };
  const full = () => { unlock(); nespi(); const d = document.documentElement, f = d.requestFullscreen || d.webkitRequestFullscreen; if (f && !(document.fullscreenElement || document.webkitFullscreenElement)) { try { const r = f.call(d); if (r && r.catch) r.catch(() => {}); } catch (e) { /* nejde */ } } setTimeout(() => { lobby(); hudbaDle(); }, 500); };
  function ukazPauzu() { if (co === 'nast' || co === 'rek') return; if (h.G.pz) { co = 'pauza'; okno.replaceChildren(el('h2', {}, 'Pauza'), el('button', { type: 'button', class: 'hlavni', onclick: () => h.pauza(false) }, 'Pokračovat')); zav.hidden = false; okno.querySelector('button').focus(); } else if (co === 'pauza') { co = null; zav.hidden = true; } $('.pz').innerHTML = h.G.pz ? ICO.hraj : ICO.pauza; $('.pz').hidden = ['lobby', 'konec'].includes(h.G.ph); }
  function nastaveni() {
    if (co === 'nast') return zavri(); const hr = !['lobby', 'konec'].includes(h.G.ph); if (hr && !h.G.pz) { nasta = true; h.pauza(true); } co = 'nast';
    const vol = (t, a, ted, f) => el('div', { class: 'radek' }, el('span', {}, t), el('div', { class: 'volby' }, a.map(([v, n]) => el('button', { type: 'button', 'aria-pressed': String(ted === v), onclick: (e) => { e.currentTarget.parentNode.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); f(v); } }, n)))), uloz = (v) => { h.nastav(v); store.set('stavba-nastaveni', h.G.set); };
    okno.replaceChildren(el('h2', {}, 'Nastavení'), vol('Zvuk', [[0, 'Vypnuto'], [0.35, 'Tiše'], [0.8, 'Normálně'], [1, 'Nahlas']], zvuk, (v) => { zvuk = v; store.set('stavba-zvuk', v); unlock(); volume(v); sfx('bod'); }), vol('Hudba', [[true, 'Ano'], [false, 'Ne']], h.G.set.hudba, (v) => { uloz({ hudba: v }); hudbaDle(); }), hr ? '' : vol('Herní mód', Object.entries(R.MODY).map(([k, m]) => [k, m.n]), h.G.set.mod, (v) => { uloz({ mod: v }); co = null; nastaveni(); }), (() => { const k = R.snadna(h.G.set) ? 'cas' : 'casF', t = el('b', { class: 'hodn' }, R.casText(h.G.set[k])), o = (d) => el('button', { type: 'button', 'aria-label': d < 0 ? 'Míň' : 'Víc', onclick: () => { uloz({ [k]: clamp(h.G.set[k] + d * R.CAS.krok, 0, R.CAS.max) }); t.textContent = R.casText(h.G.set[k]); } }, d < 0 ? '−' : '+'); return el('div', { class: 'radek' }, el('span', {}, k === 'cas' ? 'Čas na jeden tah' : 'Čas na obchod a stavbu'), el('div', { class: 'volby' }, o(-1), t, o(1))); })(), vol('Počítačoví stavitelé', [[0, 'Popletové'], [1, 'Tak akorát'], [2, 'Šikovní']], h.G.set.chytri, (v) => uloz({ chytri: v })),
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
  let posled = Date.now(), ulozeno = 0, srov = 0, lk = ''; const krok = () => {
    const now = Date.now(), dt = clamp(now - posled, 0, 1000); posled = now; h.tik(dt * tempo); boti.tik(dt * tempo); while (fronta.length) { const e = fronta.shift(); if (U[e.t]) { try { U[e.t](e); } catch (x) { console.error(e.t, x); } } }
    miaKrok(dt * tempo); hlidejZvuk(); { const t = $('.ticho'), je = !running() && !zvukNejde && zvuk > 0 && zav.hidden && now - start > 2500; if (t.hidden === je) { t.hidden = !je; h.dirty = true; } } if (h.G.ph === 'pravidla') priprava(); const k = [h.G.ph, h.G.boss, vsichni().map((p) => p.nm + p.av + p.bot).join(), running()].join(); if (k !== lk) { lk = k; lobby(); lide(); if (running()) hudbaDle(); } jmenovky(); bezi(); if (now - srov > 700) { srov = now; if (['stavba', 'kontrola', 'tahy'].includes(h.G.ph)) srovnej(); } tahK();
    if (h.G.ph === 'lobby') vsichni().filter((p) => !p.bot && now - (videni[p.id] || start) > 40000).forEach((p) => { h.odpoj(p.id); lide(); lobby(); }); /* kdo v úvodu zmizel, uvolní místo; po návratu se připojí sám */
    odesli(now); if (now - ulozeno > 1000) { ulozeno = now; store.set(KEY, { G: h.G, tj: tajnosti, vn: venku, at: now }); }
  };
  setInterval(krok, 90);
  const KROKY = [1, 1, 0.85, 0.7]; /* od druhého kroku stačí 30 snímků za vteřinu: radši míň snímků než rozmazaný obraz */ let pul = 0, sb = 0, kv = store.get('stavba-ostrost') || 0, rt = 0, rn = 0, rp = performance.now(); const rozmer = () => { const f = Math.min(innerWidth / 1600, innerHeight / 900), r = $('.ram'); document.documentElement.style.fontSize = f * 10 + 'px'; r.style.width = 1600 * f + 'px'; r.style.height = 900 * f + 'px'; S.rozmer(innerWidth, innerHeight, window.devicePixelRatio || 1, KROKY[kv]); }; addEventListener('resize', rozmer); rozmer();
  const snimek = (t) => { requestAnimationFrame(snimek); const dt = t - rp; rp = t; if (dt > 0 && dt < 500) { rt += dt; rn++; if (rt > 3000) { if ((1000 * rn) / rt < 18 && kv < KROKY.length - 1) { kv++; store.set('stavba-ostrost', kv); rozmer(); } rt = rn = 0; } } if (!h.G.pz) { try { if (kv && (pul = !pul) && dt < 30) { sb += dt; return; } S.snimek(Math.min(200, dt + sb) * tempo); sb = 0; } catch (x) { console.error(x); } } }; requestAnimationFrame(snimek);
  const sit = $('.sit'); let spoj = 0; const t0 = Date.now(); setInterval(() => { const zle = !spoj && Date.now() - t0 > 2500; sit.hidden = !zle; sit.textContent = Date.now() - t0 > 20000 ? 'Televize nemá spojení s internetem. Zkontroluj připojení.' : 'Připojuji se k internetu…'; }, 700);
  joinRoom(h.G.code, 'tv', zprava, (n) => { spoj = n; h.dirty = true; }).then((x) => { net = x; });
  checkServer(); const mrk = () => { if (!document.hidden && h.G.ph === 'lobby' && zav.hidden) checkServer(); }; setInterval(mrk, 60000); document.addEventListener('visibilitychange', mrk); addEventListener('pageshow', (e) => { if (e.persisted) checkServer(); });
  faze(h.G.ph, true);
  window.__stavba = { hudbaHraje, kv: () => kv, h, boti, S, faze, url, get net() { return net; }, videni, full };
}
