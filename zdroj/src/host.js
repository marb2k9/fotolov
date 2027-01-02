import qrcode from 'qrcode-generator';
import { joinRoom } from './net.js';
import * as R from './rules.js';
import * as Art from './art.js';
import { nextQuestion } from './questions.js';
import { sfx, say, unlock, autoUnlock, running, volume, flame, warm, honicka, honickaHraje } from './sound.js';
import { VERSION, checkServer, forceFresh } from './version.js';
import * as Fame from './fame.js';
const { TEAM, ICON } = Art;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pl = (n, a, b, c) => (n === 1 ? a : n >= 2 && n <= 4 ? b : c);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const LET = 'ABCDEFGHJKLMNPRSTUVXYZ';
const KEY = 'hejkal-televize';
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* nevadí */ } } };
const pal = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' a ' + a[a.length - 1]);
const fresh = () => ({ code: Array.from({ length: 5 }, () => LET[Math.floor(Math.random() * LET.length)]).join(''), ph: 'lobby', left: 0, dur: 0, paused: false, night: 1, set: Object.assign({ nights: 5, day: 75, zaz: true, adv: 1, owl: true, prize: '', secret: false, bot: -1, smart: 1, fun: true, hard: 1, wheel: true }, store.get('hejkal-nastaveni') || {}), T: [{ ...R.START }, { ...R.START }], P: {}, atk: [], out: {}, fx: R.noFx(), prd: [0, 0], logs: [], used: [], full: [false, false], saved: [0, 0], pn: [0, 0], first: -1, bezi: [null, null], hits: [0, 0], ran: {}, zaz: null, nej: null, help: store.get('hejkal-pomocnici') || ['sova', 'mia'] });
const BOT = 'marbi', HELP = Art.HELPERS;
const QUIP = { ok: ['To byla hračka!', 'Procesor jede!', 'Mám to!', 'Pípla jsem to!', 'Jsem geniální!'], no: ['Jejda, přehřála jsem se.', 'Hups, špatný drátek!', 'To mi nikdo nenahrál.', 'Bzzz… chybička.', 'Tak to bylo vedle.'], hunt: ['Ááá, sopel!', 'Rychle, než na mě kápne!', 'Zapínám turbo!'], safe: ['Uf, dneska ne!', 'Přikládám, přikládám!'], dawn: ['Nabito na sto procent!', 'Dobré ráno, lidi!'], hungry: ['Mně stačí zásuvka.'], fart: ['To nebyl prd, to byl větrák!', 'Kdo to byl? Já ne!'], hi: ['Ahoj, jsem Marbí!'] };
const pickOne = (a) => a[Math.floor(Math.random() * a.length)];

export function startHost(root, fast) {
  let G = store.get(KEY);
  if (!G || !G.code || !G.at || Date.now() - G.at > 20 * 60000) G = fresh();
  Object.values(G.P).forEach((p) => { p.seen = 0; });
  const speed = fast || 1;
  const link = new URL(location.href); ['tv', 'tempo', 'hrac', 'r'].forEach((k) => link.searchParams.delete(k)); link.searchParams.set('v', VERSION); link.hash = G.code; const url = link.href;
  root.innerHTML = `<div class="poz"><i class="o0"></i><i class="o1"></i><i class="slu"></i><i class="mes"></i><i class="l0"></i><i class="l1"></i><div class="pas p1"></div><div class="pas p2"></div></div><canvas id="scene"></canvas>
  <div class="tv">
    <div class="hud t0"></div><div class="hud t1"></div>
    <div class="clock"><b></b><span></span></div>
    <div class="alarm"></div><div class="tvl"><h1>Než přijde Hejkal</h1><div class="card"><div class="qr"></div><div class="how"><p class="lead">Naskenujte kód telefonem</p><p>Kdo skenovat nemůže, otevře<br><b class="adr"></b><br>a napíše kód</p><p class="code"></p></div></div><p class="prize"></p><p class="state"></p></div>
    <div class="teamname t0">${TEAM[0].n}</div><div class="teamname t1">${TEAM[1].n}</div>
    <div class="vhs" hidden><b class="rec">ZÁZNAM</b><h2></h2><p></p></div><p class="ticho" hidden>Zvuk je vypnutý. Zmáčkni OK na ovladači.</p><div class="banner" hidden></div><div class="how3" hidden></div>
    <div class="btns"><button class="go" type="button">Začít hru</button><button class="addbot" type="button">Přidat Marbí</button><button class="snd" type="button">Zapnout zvuk a celou obrazovku</button></div>
    <p class="ver">Verze ${VERSION}</p><div class="corner"><button class="cup" type="button" aria-label="Síň slávy">${ICON.cup}</button><button class="pz" type="button" aria-label="Pauza">${ICON.pause}</button><button class="dum" type="button" aria-label="Zpět na výběr her">${ICON.house}</button><button class="gear" type="button" aria-label="Nastavení">${ICON.gear}</button></div><div class="spici"></div><div class="mini" hidden></div><div class="veil v2" hidden><div class="panel fame" role="dialog" aria-label="Síň slávy"></div></div><div class="veil" hidden><div class="panel" role="dialog" aria-label="Nastavení"></div></div><p class="net" hidden></p>
  </div>`;
  const $ = (s) => root.querySelector(s), cv = $('#scene'), ctx = cv.getContext('2d');
  const qr = qrcode(0, 'M'); qr.addData(url); qr.make(); { const n = qr.getModuleCount(); const Z = 12, c = document.createElement('canvas'), x2 = c.getContext('2d'); c.width = c.height = (n + 6) * Z; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'QR kód pro připojení'); x2.fillStyle = '#fff'; x2.fillRect(0, 0, c.width, c.height); x2.fillStyle = '#1b1410'; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) x2.fillRect((x + 3) * Z, (y + 3) * Z, Z, Z); $('.qr').append(c); /* plátno tmavý režim televize neobrátí */ }
  $('.adr').textContent = (link.host + link.pathname).replace(/\/(index\.html)?$/, ''); $('.code').textContent = G.code;

  // ---------- hráči ----------
  const players = () => Object.values(G.P), team = (t) => players().filter((p) => p.team === t), online = (p) => p.bot || Date.now() - p.seen < 13000;
  const lead = () => { const on = players().filter((p) => online(p) && !p.bot).sort((a, b) => a.n - b.n); const l = G.P[G.boss]; if (l && online(l)) return l.id; const x = on.find((p) => p.lv === 2) || on[0]; return x ? x.id : null; };
  let dirty = true, lastSend = 0, net = null, lastPing = 0;
  const pub = () => {
    const s = R.scale(players()), over = G.ph === 'end';
    return { t: 's', vn: Object.keys(venku).length ? Object.entries(venku) : undefined, ver: VERSION, bs: Fame.sign(B), ph: G.ph, rem: Math.round(G.left / speed), dur: G.dur / speed, pz: G.paused, nt: G.night, fx: G.fx, prd: G.prd, full: G.full, sv: G.saved, pn: G.pn, lg: G.logs, bezi: G.bezi, hits: G.hits, zv: running(), us: G.ph === 'day' ? G.used.slice(-120) : undefined, set: { ...G.set, prize: !G.set.secret || over ? G.set.prize : '' }, need: s.need, cost: s.cost, atk: G.atk, out: G.out, lead: lead(), help: G.help, T: G.T.map((t) => ({ ...t, fire: Math.round(t.fire) })), P: players().map((p) => ({ id: p.id, nm: p.nm, av: p.av, lv: p.lv, team: p.team, on: online(p), bot: !!p.bot, a: p.a, bu: p.bu || 0, res: p.res, tot: p.tot || 0, pts: p.pts || 0 })) };
  };
  const flush = (now) => { if (net && ((dirty && now - lastSend > 220) || now - lastSend > 1500)) { lastSend = now; dirty = false; net.send(pub()); } };
  const save = () => store.set(KEY, { ...G, at: Date.now() });
  let B = Fame.load(), lastB = 0; if (!B.f) { B.f = Math.random().toString(36).slice(2, 10); Fame.save(B); }
  const sendBoard = (now) => { if (net && now - lastB > 2500) { lastB = now; net.send({ t: 'brd', b: B }); } };
  function onBoard(b) { b = Fame.clean(b); const old = Fame.sign(B) + B.f; if (!Fame.has(B) && B.ep === 0 && Fame.has(b)) B = b; else if (b.f === B.f) B = Fame.merge(B, b); if (Fame.sign(B) + B.f !== old) { Fame.save(B); dirty = true; mini(); } }
  // vyhození odpojeného hráče: křížkem na televizi nebo z telefonu vedoucího
  const venku = {}; function vyhod(id) { const p = G.P[id]; if (!p) return; if (p.bot) return setBot(-1); const t = p.team; delete G.P[id]; delete V[id]; venku[id] = 1 + Math.floor(Math.random() * 1e9); if (!['lobby', 'end'].includes(G.ph) && !team(t).length) setBot(t); dirty = true; sfx('log'); save(); lobby(); spici(); }
  let spK = ''; function spici() { const L = players().filter((p) => !p.bot && p.seen && !online(p)), k = L.map((p) => p.id + p.nm).join(); if (k === spK) return; spK = k; $('.spici').innerHTML = L.map((p) => `<button type="button" data-id="${p.id}"><span></span><b>✕</b></button>`).join(''); L.forEach((p, i) => { $('.spici').children[i].firstChild.textContent = p.nm + ' je odpojený'; }); }
  function onMsg(m) {
    if (m && m.t === 'brd') return onBoard(m.b);
    if (!m || m.t !== 'b' || typeof m.id !== 'string' || !m.me || m.id === BOT) return; if (venku[m.id]) { if (m.zn !== venku[m.id]) return; delete venku[m.id]; dirty = true; } /* vyhozený se vrátí, až sám ťukne */
    let p = G.P[m.id]; const now = Date.now(), me = m.me;
    if (!p) { if (players().length >= 8) return; p = G.P[m.id] = { id: m.id.slice(0, 24), n: now, a: 0, res: 'wood', taps: 0, tot: 0, seen: now }; if (m.id.length > 24) { delete G.P[m.id]; return; } sfx('join'); hop[m.id] = 1; dirty = true; }
    if (now - p.seen > 13000) dirty = true;
    p.seen = now; if (m.bs && m.bs !== Fame.sign(B) + B.f) sendBoard(now);
    const nm = String(me.nm || 'Hráč').slice(0, 12), av = Art.isFigure(me.av) ? me.av : 'liska', lv = clamp(me.lv | 0, 0, 2), tm = me.team ? 1 : 0;
    if (p.nm !== nm || p.av !== av || p.lv !== lv || p.team !== tm) { if (p.nm === undefined || G.ph === 'lobby' || G.ph === 'end') { if (p.team !== tm) delete V[p.id]; p.team = tm; } p.nm = nm; p.av = av; p.lv = lv; dirty = true; }
    for (const e of m.ev || []) if (e.n > p.a) { p.a = e.n; dirty = true; act(p, e); }
  }
  function award(p, x) {
    if (G.fx.dbl[p.team] > 0) { G.fx.dbl[p.team]--; x *= 2; }
    const s = R.scale(players()), pts = R.YIELD[G.set.adv][p.lv] * s.k[p.team] * x * (p.res === 'wood' && G.fx.half[p.team] ? 0.5 : 1), got = R.gain(G.T[p.team], p.res, pts, s.cost); p.tot = (p.tot || 0) + 1; p.pts = (p.pts || 0) + Fame.PTS.ok * x + (got === 'saved' ? Fame.PTS.animal : 0); view(p).q.push(got === 'saved' ? 'animal' : p.res);
    if (got === 'saved') { G.saved[p.team]++; sfx('saved'); float(p, 'heart', 'Zvířátko!'); } else { sfx('ok'); if (!p.bot) float(p, got === 'full' ? 'wood' : p.res, got === 'full' ? 'Oheň je plný' : (x > 1 ? 'Dvojnásob! +' : '+') + Math.round(pts)); }
  }
  // kroky nebo přikládání z jedné zprávy rozložit v čase, ať nezní najednou
  function steps(p, n) { const run = bezec(p); n = Math.min(n, 5); for (let i = 0; i < n; i++) if (run) { p.side = !p.side; sfx('step', p.bot ? 0.35 : 0.6, i * 0.085, p.side); } else if (i % 2 === 0) sfx('log'); }
  function gag(p, k) { if (G.ph === 'run') { zapis({ k: 'prd', id: p.id }); sfx('fart'); return; } const [x, y] = posOf(p); gags.push({ k, x, y, t: performance.now() }); if (gags.length > 6) gags.shift(); sfx('fart'); float(p, '', { pech: 'Pechvogel!', strach: 'Prd strachy!', ufuk: 'Prd!' }[k]); }
  // ---------- kdo má hotovo, může soupeřům prdět do toho ----------
  const clouds = [];
  function stink(p) {
    const o = 1 - p.team, now = performance.now(), day = G.ph === 'day' && G.full[p.team] && !G.full[o] && G.left > offTime(o), mini = G.ph === 'mini' && p.team !== G.champ; if (G.paused || !(day || mini) || (p.bu || 0) >= R.prdu(G.prd[p.team]) || now - (p.buT || -1e9) < R.PRD.wait - 500) return;
    p.bu = (p.bu || 0) + 1; p.buT = now; G.pn[o]++; dirty = true; gag(p, 'ufuk'); const [x, y] = posOf(p); clouds.push({ x, y: y - 60, t: now, o });
  }
  function checkFull() {
    const s = R.scale(players()); for (const t of [0, 1]) if (!G.full[t] && team(t).length && R.isFull(G.T[t], s.need, G.saved[t])) { G.full[t] = true; if (G.first < 0) G.first = t; team(t).forEach((p) => { p.pts = (p.pts || 0) + Fame.PTS.run; hop[p.id] = 1; }); dirty = true; sfx('saved'); say(TEAM[t].n + ' mají všechno!'); if (G.full[0] && G.full[1]) G.left = Math.min(G.left, 1500); }
  }
  // ---------- překážky při útěku ----------
  const RV = {}; const rv = (p) => RV[p.id] || (RV[p.id] = {});
  function stumble(p) { if (!bezec(p)) return; const v = rv(p); v.gate = null; v.stop = performance.now() + R.TRIP.stop; sfx('log'); zapis({ k: 'zakop', id: p.id }); }
  // kdo z honěného týmu utíká a kdo sedí na zádech a hází
  const bezec = (p) => G.atk.includes(p.team) && G.bezi[p.team] === p.id, hazec = (p) => G.atk.includes(p.team) && G.bezi[p.team] !== p.id, bezci = () => players().filter(bezec);
  const naRade = (t) => { const q = team(t).slice().sort((a, b) => (online(b) ? 1 : 0) - (online(a) ? 1 : 0) || (G.ran[a.id] || 0) - (G.ran[b.id] || 0) || a.n - b.n)[0]; return q ? q.id : null; };
  function zvol(p, id) { if (G.ph !== 'hunt' || G.paused || !G.atk.includes(p.team)) return; const q = G.P[id]; if (!q || q.team !== p.team || G.bezi[p.team] === id) return; G.bezi[p.team] = id; hop[id] = 1; dirty = true; sfx('join'); if (G.atk.every((t) => G.bezi[t])) G.left = Math.min(G.left, 3200); }
  function hod(p, trefa) { const now = performance.now(); if (G.ph !== 'run' || G.paused || !hazec(p) || now - (p.hodT || -1e9) < R.BOBEK.cekej - 350) return; p.hodT = now; const hit = trefa && G.hits[p.team] < R.BOBEK.max; if (hit) { G.hits[p.team]++; p.pts = (p.pts || 0) + 5; } zapis({ k: 'bobek', id: p.id, hit: hit ? 1 : 0 }); dirty = true; sfx('hop'); setTimeout(() => sfx(hit ? 'squelch' : 'tap'), 420); }
  // záznam útěku: každých 50 ms stav, k tomu události s přesným časem. Kreslí se z něj živý útěk i zpomalený záběr.
  let RB = null; const zapis = (e) => { if (RB) RB.ev.push({ T: Math.round(RB.T), ...e }); };
  function throwLog(p) { if (G.atk.length !== 1 || G.logs.length >= 3 || G.left < 2600) return; G.lid = (G.lid || 0) + 1; G.logs.push(G.lid); p.pts = (p.pts || 0) + 5; dirty = true; zapis({ k: 'klacek', id: p.id }); sfx('log'); bezci().forEach((x) => { if (!rv(x).gate) rv(x).gate = { t: performance.now(), d: R.TRIP.fly + 150 }; }); }
  // ---------- minihra a kolo štěstí ----------
  function champion(sc) { if (G.atk.length === 1) return 1 - G.atk[0]; const a = G.out.loss || [0, 0]; if (a[0] !== a[1]) return a[0] < a[1] ? 0 : 1; if (sc[0] !== sc[1]) return sc[0] > sc[1] ? 0 : 1; return Math.random() < 0.5 ? 0 : 1; }
  const miniStars = () => { const q = team(G.champ).filter(online); return q.length ? Math.round(q.reduce((a, p) => a + R.stars(G.out.game, p.lv, p.mg || 0), 0) / q.length) : 1; };
  const SPIN = 15900; // 12 vteřin točení a 3,9 vteřiny výsledek
   function spin(p) { const w = G.out.wheel; if (!w || w.on || G.left <= SPIN) return; w.on = true; w.by = p ? p.nm : ''; G.left = SPIN; w.t = performance.now(); dirty = true; save(); ban(''); }
  function wheelDone() { const w = G.out.wheel; if (!w || w.done) return; w.done = true; const k = w.seg[w.idx], s = R.scale(players()); R.applyWheel(k, G.champ, G.T, G.fx, s); G.prd = R.prdyPoKole(k, G.champ); dirty = true; save(); if (k === 'pech') { sfx('fart'); setTimeout(() => say('Pechfógl! Máte o pět vteřin méně.'), 900); } else if (k === 'prdy') { sfx('fart'); setTimeout(() => { sfx('fart'); say(WTXT(k).replace(/<[^>]+>/g, '')); }, 800); } else if (k === 'bezprdu') { sfx('no'); say(WTXT(k).replace(/<[^>]+>/g, '')); } else { sfx('saved'); say(WTXT(k).replace(/<[^>]+>/g, '')); } draw(); }
  const WTXT = (k) => { const a = TEAM[G.champ], b = TEAM[1 - G.champ], A = `<span class="c${G.champ}">${a.n}</span>`, B = `<span class="c${1 - G.champ}">${b.d}</span>`; return { casplus: `${A} mají zítra o 5 vteřin víc`, casminus: `${B} ubude zítra 5 vteřin`, pul: `${B} se zítra počítá jen půlka dřeva`, sopel: `${B} kápne zítra sopel na displej`, jidlo: `${A} dostali košík jídla navíc`, dvakrat: `${A} mají první tři odpovědi za dvojnásobek`, srdce: `${A} dostali srdíčko navíc`, drevo: `${A} dostali hromadu dřeva`, prdy: `${A} mají každý o jeden prd navíc`, bezprdu: `<span class="c${G.champ}">${a.d}</span> došel plyn, do dalšího kola neprdí`, pech: `${A} mají zítra o 5 vteřin míň` }[k]; };
  // ---------- Marbí: občas ví, občas plácne ----------
  const botIn = () => G.P[BOT];
  function setBot(v) { G.set.bot = v; store.set('hejkal-nastaveni', G.set); syncBot(); dirty = true; save(); }
  function pause(v) { if (['lobby', 'end'].includes(G.ph)) return; G.paused = v; dirty = true; draw(); }
  function syncBot() {
    const t = G.set.bot, p = botIn(); if (t !== 0 && t !== 1) { if (p) { delete G.P[BOT]; dirty = true; } return; }
    if (!p) { if (players().length >= 8) return; G.P[BOT] = { id: BOT, bot: true, n: 9e15, nm: 'Marbí', av: 'marbi', lv: 1, team: t, a: 0, res: 'wood', taps: 0, tot: 0, seen: 0 }; hop[BOT] = 1; sfx('bot'); talk(pickOne(QUIP.hi), 3500); dirty = true; } else if (p.team !== t) { p.team = t; delete V[BOT]; dirty = true; }
  }
  let bub = null, think = null; const talk = (a, ms, q, ok) => { if (botIn()) bub = { a, q, ok, until: performance.now() + ms }; };
  function botDay(p, dt) {
    if (!think) { let q, g = 0; do q = nextQuestion(Math.random() < 0.35 ? 0 : 1, new Set(G.used)); while ((q.show || /největší|nepatří|správně|sloveso|jméno\?|^Které slovo|^Co je větší|^Co je nejdelší|z těchto/.test(q.q)) && g++ < 30); if (q.h) G.used.push(q.h); think = { q, left: (2600 + Math.random() * 2600) * [1.15, 1, 0.9][G.set.smart] }; bub = { q: q.q, a: 'Hmm…', until: Infinity }; return; }
    think.left -= dt; if (think.left > 0) return; if (think.done) { think = null; return; }
    const T = G.T[p.team], O = G.T[1 - p.team], s = R.scale(players()), mate = team(p.team).some((x) => !x.bot && online(x) && x.res === 'food'), acc = clamp([0.48, 0.66, 0.84][G.set.smart] - 0.05 * (T.hp - O.hp), 0.3, 0.93), ok = Math.random() < acc, o = think.q.o, c = ok ? o.find((x) => x.ok) : pickOne(o.filter((x) => !x.ok));
    p.res = T.food < s.need && !(mate && T.food > s.need * 0.4) ? 'food' : T.fire < Math.min(95, O.fire + 8) ? 'wood' : 'track'; dirty = true;
    const pech = ok && G.set.fun && Math.random() < 0.07; talk(pech ? pickOne(QUIP.fart) : pickOne(ok ? QUIP.ok : QUIP.no), 2300, c.t.charAt(0).toUpperCase() + c.t.slice(1) + '!', ok); think = { done: true, left: 2300 };
    if (pech) { p.tot++; p.pts = (p.pts || 0) + Fame.PTS.ok; gag(p, 'pech'); } else if (ok) award(p, 1); else { R.slip(T, 1); sfx('no'); view(p).fall = performance.now() + 950; }
  }
  function botRun(p) {
    const now = performance.now(), pr = clamp(1 - G.left / G.dur, 0, 1), skill = [0.5, 0.7, 0.88][G.set.smart], v = rv(p), run = bezec(p), ha = hazec(p);
    if (!p.plan || p.plan.nt !== G.night) p.plan = { nt: G.night, f: [0.9, 1.03, 1.15][G.set.smart] + Math.random() * 0.2, g: [0.34 + Math.random() * 0.12, 0.66 + Math.random() * 0.12], h: [0.16, 0.34, 0.52, 0.7, 0.86].map((x) => x + Math.random() * 0.08), pen: 0, log: 0, at: 0, prd: G.set.fun && run && Math.random() < 0.35 ? 0.3 + Math.random() * 0.3 : 2 };
    const q = p.plan; if (ha) { if (q.h.length && pr > q.h[0]) { q.h.shift(); const t = Math.random() < skill * 0.75; hod(p, t); if (Math.random() < 0.5) talk(pickOne(t ? ['Chytej, soplíku!', 'Plác! Rovnou do čenichu!'] : ['Jejda, vedle!', 'Uhnul mi!']), 1700); } return; }
    if (!run) { if (q.g.length && pr > q.g[0]) { q.g.shift(); if (Math.random() < skill * 0.85) { throwLog(p); talk('Tumáte klacek!', 1800); } } return; }
    if (q.log < G.logs.length && !q.at && !(v.stop > now)) { q.log++; q.at = now + R.TRIP.fly; } if (q.at && now > q.at) { q.at = 0; stumble(p); q.pen += 0.12; talk(pickOne(['Au, moje noha!', 'Kdo to hodil?', 'Zakopla jsem!']), 2000); }
    const c = Math.floor(need1(p) * q.f * clamp(pr * 1.06 - q.pen, 0, 1)); if (c > p.taps && !(v.stop > now)) { steps(p, Math.min(2, c - p.taps)); p.taps = c; dirty = true; } if (pr > q.prd) { q.prd = 2; gag(p, 'strach'); talk(pickOne(QUIP.fart), 2400); }
  }
  function botMini(p) { const el = (1 - G.left / G.dur) * R.DUR.mini - R.MINI.ready; if (p.team !== G.champ || el < 0 || el > R.MINI.play) return; if (!p.plan2 || p.plan2.nt !== G.night) p.plan2 = { nt: G.night, n: Math.round(R.STARS[G.out.game][1][2] * ([0.35, 0.6, 0.85][G.set.smart] + Math.random() * 0.3)) }; const c = Math.floor(p.plan2.n * el / R.MINI.play + 0.15); if (c > (p.mg || 0)) { p.mg = c; sfx('tap'); dirty = true; } }
  function bot(dt) { const p = botIn(); if (!p || G.paused) return; if (dayOpen(p)) botDay(p, dt); else { if (!G.paused && ((G.ph === 'day' && G.full[p.team]) || (G.ph === 'mini' && p.team !== G.champ)) && Math.random() < dt / 5200) { const n = p.bu || 0; stink(p); if (p.bu > n) talk(pickOne(QUIP.fart), 2200); } think = null; if (G.ph === 'run') botRun(p); if (G.ph === 'mini') botMini(p); } }
  function act(p, e) {
    const T = G.T[p.team];
    if (e.k === 'res' && ['wood', 'food', 'track'].includes(e.v)) p.res = e.v;
    if (e.h && G.ph === 'day' && typeof e.h === 'string') { G.used.push(e.h.slice(0, 8)); if (G.used.length > 300) G.used.splice(0, 100); }
    if (e.k === 'skip' && dayOpen(p)) { float(p, '', 'Nevím!'); view(p).sit = performance.now() + 3600; }
    if (e.k === 'ok' && dayOpen(p)) { if (['wood', 'food', 'track'].includes(e.v)) p.res = e.v; award(p, e.x === 2 ? 2 : 1); }
    if (e.k === 'pech' && dayOpen(p)) { p.tot = (p.tot || 0) + 1; p.pts = (p.pts || 0) + Fame.PTS.ok; gag(p, 'pech'); }
    if (e.k === 'no' && dayOpen(p)) { R.slip(T, p.lv); sfx('no'); view(p).fall = performance.now() + 950; float(p, '', 'Vedle'); }
    if (e.k === 'bezi') zvol(p, String(e.id)); if (e.k === 'bobek') hod(p, e.h === 1);
    if (e.k === 'tap' && G.ph === 'run' && bezec(p)) { const c = clamp(e.c | 0, 0, 300), n = c - (p.taps || 0); if (n > 0) steps(p, n); p.taps = c; }
    if (G.ph === 'run' && e.k === 'splat') stumble(p);
    if (e.k === 'throw' && G.ph === 'run' && !G.atk.includes(p.team)) throwLog(p);
    if (e.k === 'mg' && G.ph === 'mini' && p.team === G.champ) { p.mg = clamp(e.s | 0, 0, 99); if (e.s > (p.mgo || 0)) sfx('tap'); p.mgo = p.mg; }
    if (e.k === 'spin' && G.ph === 'wheel' && p.team === G.champ) spin(p);
    if (e.k === 'bu') stink(p);
    if (e.k === 'fart' && G.ph === 'run') gag(p, 'strach');
    if (e.k === 'pom' && HELP[e.v] && (G.ph === 'lobby' || G.ph === 'end')) { G.help[p.team] = e.v; store.set('hejkal-pomocnici', G.help); sfx(HELP[e.v].s); }
    if (p.id !== lead()) { if (e.k === 'boss' && (G.ph === 'lobby' || G.ph === 'end')) G.boss = p.id; return; }
    if (e.k === 'set' && e.v && G.ph !== 'day') { const v = e.v, q = G.set; if ([3, 5, 7].includes(v.nights)) q.nights = v.nights; if (R.denOk(v.day)) q.day = v.day; if (typeof v.zaz === 'boolean') q.zaz = v.zaz; if ([0, 1, 2].includes(v.adv)) q.adv = v.adv; if (typeof v.owl === 'boolean') q.owl = v.owl; if (typeof v.fun === 'boolean') q.fun = v.fun; if ([0, 1, 2].includes(v.smart)) q.smart = v.smart; if ([0, 1, 2].includes(v.hard)) q.hard = v.hard; if (typeof v.wheel === 'boolean') q.wheel = v.wheel; if ([-1, 0, 1].includes(v.bot) && (G.ph === 'lobby' || G.ph === 'end')) setBot(v.bot); if (typeof v.secret === 'boolean') q.secret = v.secret; if (typeof v.prize === 'string') q.prize = v.prize.slice(0, 60); store.set('hejkal-nastaveni', q); lobby(); }
    if (e.k === 'start' && (G.ph === 'lobby' || G.ph === 'end')) begin();
    if (e.k === 'konecdne' && nelim() && G.left > 3000) { G.left = 1200; sfx('dusk'); dirty = true; }
    if (e.k === 'pause') pause(!G.paused); if (e.k === 'vyhod' && e.id !== p.id) vyhod(String(e.id));
    if (e.k === 'stop') toLobby();
  }
  // ---------- průběh hry ----------
  const nelim = () => G.ph === 'day' && G.dur >= R.DEN.neomezene; // den bez omezení
  const offTime = (t) => (R.extra(G.fx) - G.fx.off[t]) * 1000, dayOpen = (p) => G.ph === 'day' && !G.paused && !G.full[p.team] && G.left > offTime(p.team);
  const ready = () => team(0).length > 0 && team(1).length > 0;
  function begin() { if (!ready()) return; closeFame(); G.T = [{ ...R.START }, { ...R.START }]; G.night = 1; G.paused = false; G.out = {}; G.atk = []; G.fx = R.noFx(); G.prd = [0, 0]; G.logs = []; G.bezi = [null, null]; G.hits = [0, 0]; G.ran = {}; G.zaz = G.nej = null; players().forEach((p) => { p.tot = 0; p.pts = 0; p.taps = 0; p.plan = null; }); go('intro'); }
  function toLobby() { closeFame(); G.ph = 'lobby'; G.left = 0; G.paused = false; G.night = 1; G.T = [{ ...R.START }, { ...R.START }]; G.atk = []; G.out = {}; bub = null; players().filter((p) => !online(p)).forEach((p) => delete G.P[p.id]); dirty = true; save(); lobby(); draw(); }
  function go(ph) {
    G.ph = ph; G.dur = G.left = ph === 'day' ? (G.set.day ? (G.set.day + R.extra(G.fx)) * 1000 : R.DEN.neomezene) : ph === 'zaznam' ? delka(G.zaz) : ph === 'nej' ? delka(G.nej) : R.DUR[ph] || 0; dirty = true; const s = R.scale(players()), b = botIn(); think = null; if (ph !== 'run') bub = null;
    if (ph === 'day') { sfx('day'); G.slo = 0; G.atk = []; G.full = [false, false]; G.saved = [0, 0]; G.pn = [0, 0]; G.first = -1; clouds.length = 0; players().forEach((p) => { p.bu = 0; }); }
    if (ph === 'dinner') G.fx = R.noFx();
    if (ph === 'dinner') { sfx('dusk'); G.out = { dine: G.T.map((t) => R.dine(t, s.need)) }; const h = [0, 1].filter((t) => !G.out.dine[t]); setTimeout(() => say(h.length === 2 ? 'Oběma táborům kručí v břiše.' : h.length ? TEAM[h[0]].d + ' kručí v břiše.' : 'Všichni jsou najedení.'), 900); }
    if (ph === 'dinner' && b && !G.out.dine[b.team]) talk(pickOne(QUIP.hungry), 4500);
    if (ph === 'hunt') { G.atk = R.prey(G.T, Math.random, G.first); G.bezi = [0, 1].map((t) => (G.atk.includes(t) && team(t).length === 1 ? team(t)[0].id : null)); if (G.atk.every((t) => G.bezi[t])) G.left = G.dur = 6000; if (b) talk(pickOne(G.atk.includes(b.team) ? QUIP.hunt : QUIP.safe), 4500); sfx('growl'); setTimeout(() => say(G.atk.length === 2 ? 'Oba ohně skoro zhasly. Hejkal jde po všech!' : 'Pozor! Hejkal jde ' + TEAM[G.atk[0]].k + '!' + (G.atk.some((t) => team(t).length > 1) ? ' Kdo poběží?' : '')), 1100); }
    if (ph === 'run') { players().forEach((p) => { p.taps = 0; delete RV[p.id]; p.hodT = 0; }); G.logs = []; G.hits = [0, 0]; for (const t of G.atk) { if (!G.bezi[t] || !G.P[G.bezi[t]]) G.bezi[t] = naRade(t); G.ran[G.bezi[t]] = (G.ran[G.bezi[t]] || 0) + 1; } RB = novyRB(); say('Utíkejte!'); }
    if (ph === 'after') {
      const loss = [0, 0], sc = [0, 1].map((t) => { const q = bezci().filter((p) => p.team === t); return q.length ? q.reduce((a, p) => a + Math.min(1, p.taps / need1(p)), 0) / q.length : 0.5; });
      [0, 1].forEach((t) => { if (G.atk.includes(t)) { loss[t] = R.runLoss(sc[t]); G.T[t].hp = Math.max(0, G.T[t].hp - loss[t]); } });
      players().forEach((p) => { if (G.atk.includes(p.team) && sc[p.team] >= 0.98) p.pts = (p.pts || 0) + Fame.PTS.run; }); G.zaz = klip(loss); if (G.zaz && (!G.nej || G.zaz.b > G.nej.b)) G.nej = G.zaz;
      G.out = { loss }; G.champ = champion(sc); const a = G.atk; sfx(a.some((t) => loss[t]) ? 'lose' : 'saved'); if (G.set.fun && a.every((t) => !loss[t])) { G.out.prd = true; setTimeout(() => sfx('fart'), 900); } setTimeout(() => say(a.every((t) => !loss[t]) ? 'Utekli jste! Hejkal nikoho nechytil.' : 'Hejkal vás dohonil a osmrkal.'), G.out.prd ? 2200 : 300);
    }
    if (ph === 'zaznam' || ph === 'nej') { sfx('beep', true); znelo = -1; setTimeout(() => say((ph === 'nej' ? G.nej : G.zaz).txt), 1500); }
    if (ph === 'mini') { const g = R.GAMES.filter((x) => x !== G.lastGame); G.lastGame = g[Math.floor(Math.random() * g.length)]; G.out = { game: G.lastGame, champ: G.champ }; players().forEach((p) => { p.mg = 0; p.mgo = 0; p.bu = 0; }); G.pn = [0, 0]; clouds.length = 0; sfx('saved'); setTimeout(() => say('Minihra! Hrají ' + TEAM[G.champ].n + '.'), 400); }
    if (ph === 'wheel') { const st = miniStars(); team(G.champ).forEach((p) => { p.pts = (p.pts || 0) + 5 * R.stars(G.lastGame, p.lv, p.mg || 0); }); G.out = { wheel: R.wheel(st), st, champ: G.champ }; sfx('join'); setTimeout(() => say(TEAM[G.champ].n + ' točí kolem štěstí!'), 300); }
    if (ph === 'dawn') { G.T.forEach((t) => { t.fire = t.fire * 0.45; }); G.out = { gift: G.set.owl ? R.owlGift(G.T) : null }; G.atk = []; if (G.out.gift) { const h = G.help[G.out.gift.t]; setTimeout(() => sfx(HELP[h].s), 500); if (h !== 'sova') setTimeout(() => sfx(HELP[h].s, 0.55), 3000); } if (b) talk(pickOne(QUIP.dawn), 3500); }
    if (ph === 'end') {
      const w = R.winner(G.T), all = players(), hum = all.filter((p) => !p.bot && (p.tot || online(p))); all.forEach((p) => { p.pts = (p.pts || 0) + (w === 2 ? Fame.PTS.draw : p.team === w ? Fame.PTS.win : 0); });
      const rec = Fame.record(B, hum, w, [G.T[0].hp, G.T[1].hp], G.set.prize, Date.now(), all.filter((p) => w === 2 || p.team === w).map((p) => p.nm)); Fame.save(B); lastB = 0; sendBoard(performance.now()); mini(); setTimeout(() => { if (G.ph === 'end' && $('.veil:not(.v2)').hidden) openFame(); }, 9000);
      G.out = { win: w, rec }; G.atk = []; sfx('win'); conf = null; setTimeout(() => say(w === 2 ? 'Remíza! Vyhráváte všichni.' : 'Vyhrávají ' + TEAM[w].n + '!' + (G.set.prize ? ' Výhra je: ' + G.set.prize : '')), 1500); }
    save(); draw();
  }
  const need1 = (p) => R.goal(p.lv, G.set.hard, G.night, team(p.team).length > 1, G.hits[p.team]);
  const dead = () => G.T.some((t) => t.hp <= 0);
  function next() {
    const konec = () => (G.set.zaz !== false && G.nej && G.nej.b >= R.ZAZNAM.dost ? 'nej' : 'end'), dal = () => (G.set.wheel !== false && team(G.champ).some(online) ? 'mini' : 'dawn'), posledni = dead() || G.night >= G.set.nights;
    if (G.ph === 'wheel') wheelDone(); const n = { intro: 'day', day: 'dinner', hunt: 'run', run: 'after', dinner: dead() ? konec() : 'hunt', after: posledni ? konec() : G.set.zaz !== false && G.zaz && G.zaz.b >= R.ZAZNAM.dost ? 'zaznam' : dal(), zaznam: dal(), nej: 'end', mini: 'wheel', wheel: 'dawn' }[G.ph];
    if (G.ph === 'dawn') { G.night++; return go('day'); } if (n) go(n);
  }
  // ---------- texty přes obraz ----------
  const ban = (h, p, cls) => { const b = $('.banner'); b.hidden = !h; b.className = 'banner ' + (cls || ''); b.innerHTML = h ? `<h2>${h}</h2>${p ? `<p>${p}</p>` : ''}` : ''; };
  const srd = (n) => `${n} ${pl(n, 'srdíčko', 'srdíčka', 'srdíček')}`;
  function draw() {
    const o = G.out, ph = G.ph; root.dataset.ph = ph; $('.how3').hidden = ph !== 'intro'; $('.tvl').hidden = ph !== 'lobby'; 
    if (ph === 'intro') $('.how3').innerHTML = `<h2>Přežijte ${G.set.nights} ${pl(G.set.nights, 'noc', 'noci', 'nocí')}</h2><div>${[['wood', 'Dřevo', 'Kdo má menší oheň, za tím přijde Hejkal.'], ['food', 'Jídlo', 'Když je ho málo, přijdete o srdíčko.'], ['track', 'Zvířátka', 'Zachráněné zvířátko je srdíčko navíc.']].map(([i, a, b]) => `<section class="${i}">${ICON[i]}<h3>${a}</h3><p>${b}</p></section>`).join('')}</div>`;
    mini(); $('.vhs').hidden = true; if (G.paused) return ban('Pauza', 'Pokračuj tlačítkem vpravo dole nebo na telefonu vedoucího');
    if (ph === 'dinner') return ban('Večeře', [0, 1].map((t) => `<span class="c${t}">${TEAM[t].n}</span> ${o.dine[t] ? 'mají plná bříška' : 'mají hlad, srdíčko je pryč'}`).join('<br>'));
    if (ph === 'hunt') return ban(G.atk.length === 2 ? 'Hejkal jde po všech!' : `Hejkal jde ${TEAM[G.atk[0]].k}!`, (G.atk.length === 2 ? 'Oba ohně skoro zhasly. ' : '') + (G.atk.some((t) => team(t).length > 1) ? 'Vyberte v telefonu: kdo poběží a kdo bude Hejkala odhánět bobky?' : 'Připravte palce!'), 'top');
    if (ph === 'run') return ban('Utíkejte!', G.atk.length === 2 ? 'Jeden běží, druhý hází bobky' : `Jeden běží, druhý hází bobky. ${TEAM[1 - G.atk[0]].n} vám hází klacky pod nohy`, 'top');
    if (ph === 'after') return ban(G.atk.every((t) => !o.loss[t]) ? 'Utekli!' : 'Hejkal je dohonil', G.atk.map((t) => `<span class="c${t}">${TEAM[t].n}</span> ${o.loss[t] ? 'ztrácejí ' + srd(o.loss[t]) + ' a jsou celí od soplu' : 'neztratili nic'}`).join('<br>') + (o.prd ? '<br>Hejkal si vzteky prdl' : ''), 'top');
    $('.vhs').hidden = ph !== 'zaznam' && ph !== 'nej'; if (ph === 'zaznam' || ph === 'nej') { const z = ph === 'nej' ? G.nej : G.zaz; ban(''); $('.vhs h2').textContent = ph === 'nej' ? 'Nejvtipnější chvíle celé hry' : 'Nejvtipnější chvíle noci'; $('.vhs p').textContent = z ? z.txt : ''; return; }
    if (ph === 'mini') return ban({ svetlusky: 'Chyťte světlušky!', pamet: 'Zopakujte tvary!', mlyn: 'Trefte mlýnské kolo!' }[o.game], `Hrají jen <span class="c${G.champ}">${TEAM[G.champ].n}</span>. Čím víc hvězdiček, tím míň smůly na kole.`, 'top');
    if (ph === 'wheel') { const w = o.wheel; return w.done ? ban(w.seg[w.idx] === 'pech' ? 'Pechvogel!' : R.WHEEL[w.seg[w.idx]].replace(/^Jim /, '').replace(/^./, (x) => x.toUpperCase()) + '!', WTXT(w.seg[w.idx]), 'top') : w.on ? ban('') : ban('Kolo štěstí', `<span class="c${G.champ}">${TEAM[G.champ].n}</span>, roztočte ho na telefonu!`, 'top'); }
    if (ph === 'dawn') return ban('Ráno', o.gift ? `${HELP[G.help[o.gift.t]].n} ${HELP[G.help[o.gift.t]].v} <span class="c${o.gift.t}">${TEAM[o.gift.t].d}</span> dřevo a borůvky` : 'Oba tábory začínají znovu sbírat', 'top');
    if (ph === 'end') { const w = o.win; return ban(w === 2 ? 'Remíza!' : `Vyhrávají <span class="c${w}">${TEAM[w].n}</span>!`, `${srd(G.T[w === 1 ? 1 : 0].hp)} proti ${G.T[w === 1 ? 0 : 1].hp}` + (G.set.prize ? `<strong class="won">${ICON.gift}<span>${esc(G.set.prize)}</span></strong>` : '') + '<small>Další hru spustí vedoucí na svém telefonu</small>', 'end'); }
    ban('');
  }
  function lobby() { mini(); const s = G.set; $('.prize').hidden = !(s.prize || s.secret); $('.prize').innerHTML = ICON.gift + `<span>${s.secret ? 'Hraje se o tajnou výhru' : 'Hraje se o: ' + esc(s.prize)}</span>`; }
  const n0 = () => players().some((p) => online(p) && !p.bot);
  const hudHTML = ['', '']; let lastClock = '';
  function hud() {
    const s = R.scale(players());
    G.T.forEach((t, i) => {
      let h = `<h3>${TEAM[i].n}</h3><div class="hearts">${ICON.heart.repeat(t.hp)}${t.hp ? '' : 'bez srdíček'}</div><div class="m"><i>${ICON.fire}</i><div class="bar fire${t.fire >= 99.5 ? ' ok' : ''}"><b style="width:${Math.round(t.fire)}%"></b></div></div><div class="m"><i>${ICON.food}</i><div class="bar food${t.food >= s.need ? ' ok' : ''}"><b style="width:${Math.min(100, Math.round(100 * t.food / s.need))}%"></b></div></div><div class="m"><i class="tr">${ICON.track}</i><div class="bar track${G.ph === 'day' && G.saved[i] ? ' ok' : ''}"><b style="width:${G.ph === 'day' && G.saved[i] ? 100 : Math.round(100 * t.anp / s.cost)}%"></b></div></div>`;
      const f = G.fx, tag = ['day', 'dawn', 'wheel'].includes(G.ph) ? [G.ph === 'day' && G.full[i] ? `<em class="up">${ICON.star}mají všechno!</em>` : '', f.off[i] ? `<em class="${f.off[i] > 0 ? 'up' : 'dn'}">${ICON.clock}${f.off[i] > 0 ? '+' : '−'}${Math.abs(f.off[i])} s</em>` : '', f.half[i] ? `<em class="dn">${ICON.half}půl dřeva</em>` : '', f.snot[i] ? `<em class="dn">${ICON.sopel}sopel</em>` : '', f.dbl[i] ? `<em class="up">${ICON.star}${f.dbl[i]}× dvojitě</em>` : ''].join('') : ''; if (tag) h += `<div class="tags">${tag}</div>`;
      if (h !== hudHTML[i]) { hudHTML[i] = h; $('.hud.t' + i).innerHTML = h; }
    });
    const sec = Math.ceil(G.left / 1000), a = G.ph === 'day' ? `Den ${G.night} z ${G.set.nights}` : G.ph === 'intro' || G.ph === 'end' || G.ph === 'lobby' ? '' : G.ph === 'dawn' ? '' : `Noc ${G.night} z ${G.set.nights}`, b = nelim() && G.left > 3000 ? '∞' : G.ph === 'day' || G.ph === 'run' ? sec : '';
    if (a + b !== lastClock) { if (b !== '' && b !== '∞' && b <= 5 && G.ph === 'day' && !G.paused) { if (b > 0) { sfx('beep', b === 1); const al = $('.alarm'); al.classList.remove('on'); void al.offsetWidth; al.classList.add('on'); } } lastClock = a + b; $('.clock b').textContent = a; $('.clock span').textContent = b; $('.clock').classList.toggle('hot', b !== '' && b <= 10 && G.ph === 'day'); }
    if (G.ph === 'lobby') { const n = players().filter((p) => online(p) && !p.bot).length, e = [0, 1].filter((t) => !team(t).length); const L = G.P[lead()]; $('.state').textContent = !n ? 'Zatím nikdo není u ohně' : e.length ? `${TEAM[e[0]].n} ještě nikoho nemají. Vedoucí jim může přidat Marbí.` : `Hru spustí ${L ? L.nm : 'vedoucí'} na svém telefonu`; }
    $('.go').hidden = !((G.ph === 'lobby' || G.ph === 'end') && ready()); $('.addbot').hidden = G.ph !== 'lobby' || !n0(); { const t = botIn() ? 'Odebrat Marbí' : 'Přidat Marbí'; if ($('.addbot').textContent !== t) $('.addbot').textContent = t; } $('.pz').hidden = ['lobby', 'end'].includes(G.ph); if ($('.pz').dataset.p !== String(G.paused)) { $('.pz').dataset.p = G.paused; $('.pz').innerHTML = G.paused ? ICON.play : ICON.pause; $('.pz').setAttribute('aria-label', G.paused ? 'Pokračovat' : 'Pauza'); } $('.btns').hidden = !['lobby', 'intro', 'end'].includes(G.ph);
  }
  // ---------- obraz ----------
  const hop = {}, floats = [], gags = []; let conf = null, k = 1, L = null, spr = {}, night = 1, W = 1600, H = 900;
  const img = {}; for (const n of ['wood', 'food', 'track', 'heart', 'ptak', 'axe', 'lupa', 'clock', 'sopel', 'star', 'half', 'gift', 'bobek', 'prd', 'neprd']) { const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(ICON[n].replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" ').replace(/currentColor/g, '#fff3d6')); img[n] = i; }
  const FX = [330, 1270], FY = 796, SL = [-132, 132, -236, 236];
  const spot = (p) => { const i = team(p.team).sort((a, b) => a.n - b.n).indexOf(p); return [FX[p.team] + (p.team ? -1 : 1) * -SL[i % 4], FY + 26 + (i > 1 ? -46 : 0)]; };
  function float(p, icon, txt) { const [x, y, z] = posOf(p); floats.push({ x, y: y - (Art.PEOPLE[p.av] || p.bot ? 205 : 170) * z, icon, txt, t: performance.now(), c: icon ? '#fff3d6' : '#ffc2b8' }); if (floats.length > 14) floats.shift(); }
  const sprite = (p, sc, o) => { const id = p.av + p.team + (sc ? 's' : '') + (o ? 'b' + (o.gait || 0) : ''); if (!spr[id]) { const c = Art.canvas(300 * k, 345 * k), x = c.getContext('2d'); x.scale(k * 2.025, k * 2.025); x.translate(74, 160); Art.drawFigure(x, p.av, p.team, sc, o); spr[id] = c; } return spr[id]; };
  // kde kdo právě je a co nese
  const V = {}, SITE = { food: [448, 664], wood: [558, 664], track: [650, 674] }, mir = (i, x) => (i ? 1600 - x : x), per = (y) => clamp(0.66 + ((y - 660) / 162) * 0.34, 0.6, 1), sparks = [];
  const view = (p) => { if (!V[p.id]) { const [x, y] = spot(p); V[p.id] = { x, y, q: [], item: null, fall: 0, mv: false, dir: 1 }; } return V[p.id]; };
  const posOf = (p) => { const v = view(p); return [v.x, v.y, per(v.y)]; };
  const boost = [0, 0];
  function drop(p, v) {
    const it = v.item; v.item = null; const s0 = per(v.y), from = [v.x, v.y - 90 * s0]; const to = it.k === 'wood' ? [FX[p.team], FY - 20] : it.k === 'food' ? [mir(p.team, 262), 716] : [mir(p.team, 110), 740];
    if (it.k !== 'track') sparks.push({ k: it.k, from, to, t: performance.now(), team: p.team });
  }
  function move(p, dt, now) {
    const v = view(p), [cx, cy] = spot(p), work = G.ph === 'day' && online(p) && !G.full[p.team]; if (v.fall > now) { v.mv = false; return; } let tx = cx, ty = cy;
    if (work && !v.item) { const pals = team(p.team).filter((o) => o.res === p.res).sort((a, b) => a.n - b.n), i = Math.max(0, pals.indexOf(p)), [sx, sy] = SITE[p.res]; tx = mir(p.team, sx - i * 76); ty = sy + i * 20; }
    const dx = tx - v.x, dy = ty - v.y, d = Math.hypot(dx, dy), st = (v.q.length > 1 ? 620 : 470) * per(v.y) * dt / 1000; v.at = d < 3;
    if (d > Math.max(3, st)) { v.x += dx / d * st; v.y += dy / d * st; v.mv = true; if (Math.abs(dx) > 4) v.dir = Math.sign(dx); } else { v.x = tx; v.y = ty; v.mv = false; v.at = true; }
    if (v.at && v.item) drop(p, v); else if (v.at && work && v.q.length) { const kind = v.q.shift(); let n = 1; while (v.q[0] === kind) { v.q.shift(); n++; } v.item = { k: kind, n }; } if (!work && !v.item) v.q.length = 0;
  }
  function person(p, t, now) {
    const v = view(p), i = p.team, s0 = per(v.y), on = online(p), h = hop[p.id] || 0; if (h) hop[p.id] = Math.max(0, h - 0.045); const day = G.ph === 'day' && !G.full[i], fell = v.fall > now, sc = G.ph === 'hunt' && G.atk.includes(i), g = v.mv ? (Math.sin(t / 62) > 0 ? 1 : -1) : 0, rest = v.sit > now, working = day && v.at && !v.item && !v.mv && on && !G.paused && !rest;
    const j = v.mv ? Math.abs(Math.sin(t / 62)) * 13 : Math.abs(Math.sin(h * Math.PI * 2)) * 46 * h, rot = fell ? 1.35 * ease((950 - (v.fall - now)) / 160) * ease((v.fall - now) / 160) : v.mv ? v.dir * 0.09 : working ? { wood: Math.sin(t / 150) * 0.1, food: 0, track: Math.sin(t / 420) * 0.08 }[p.res] : 0, sq = working && p.res === 'food' ? 1 - Math.max(0, Math.sin(t / 230)) * 0.12 : 1 + Math.sin(t / 420 + v.x) * 0.012;
    ctx.globalAlpha = on ? 1 : 0.45; ctx.save(); ctx.translate(v.x + (sc ? Math.sin(t / 30) * 2.5 : 0), v.y - j * s0); ctx.scale(s0, s0); ctx.rotate(rot); ctx.scale(1, sq);
    const bare = day || v.mv || fell; ctx.drawImage(sprite(p, sc || fell, bare ? { bare: true, gait: g } : undefined), -100, -216, 200, 230);
    if (v.item) { if (v.item.k === 'animal') { ctx.save(); ctx.translate(0, -24); ctx.scale(0.62, 0.62); Art.drawAnimal(ctx, ANI[(G.T[i].ani + 5) % 6], i); ctx.restore(); } else { const c = { wood: 'wood', food: 'food', track: 'track' }[v.item.k]; for (let m = 0; m < Math.min(3, v.item.n); m++) ctx.drawImage(img[c], -42 + m * 5, -98 - m * 17, 84, 84); } }
    ctx.restore();
    if (working) { const q = img[{ wood: 'axe', food: 'food', track: 'lupa' }[p.res]], fx = v.x - (i ? -1 : 1) * 4, fy = v.y - 52 * s0; ctx.save(); if (p.res === 'wood') { const a = Math.sin(t / 150); ctx.translate(fx - 34 * s0, fy); ctx.rotate(-0.5 + a * 0.75); ctx.drawImage(q, -30, -44, 54, 54); ctx.restore(); ctx.save(); if (a > 0.6) { ctx.fillStyle = '#f0c48d'; for (let c = 0; c < 3; c++) ctx.fillRect(fx - 60 - c * 9, fy + 10 - ((t / 6 + c * 13) % 26), 7, 4); } } else if (p.res === 'track') ctx.drawImage(q, fx - 20 + Math.sin(t / 420) * 24, fy - 6, 44, 44); else { ctx.fillStyle = '#d93a4a'; const u = (t / 460) % 1; ctx.beginPath(); ctx.arc(fx - 32 + u * 26, fy - 24 * Math.sin(u * 3.1), 6, 0, 7); ctx.fill(); } ctx.restore(); }
    if (rest && day) label('?', v.x + 40 * s0, v.y - 190 * s0 + Math.sin(t / 200) * 6, '#ffd964', 44);
    if (fell) for (let m = 0; m < 3; m++) { const a = t / 160 + m * 2.1; label('★', v.x + 60 * s0 + Math.cos(a) * 32, v.y - 46 + Math.sin(a) * 10, '#ffd964', 24); }
    label(p.nm + (on ? '' : ' (spí)') + (G.ph === 'lobby' || !on ? '' : '  ' + (p.pts || 0)), v.x, v.y + 30 * s0 + 4, bare ? TEAM[i].l : '#fff3d6', Math.round(24 * Math.max(0.82, s0))); ctx.globalAlpha = 1;
  }
  const ANI = ['zajic', 'jezek', 'liska', 'jezevec', 'medved', 'sova'];
  function carried(now) { // polena a košíky letící na místo
    for (let i = sparks.length - 1; i >= 0; i--) { const f = sparks[i], u = (now - f.t) / 420; if (u >= 1) { if (f.k === 'wood' && !f.done) { boost[f.team] = now + 900; sfx('log'); } if (f.k === 'food' && !f.done) sfx('click'); sparks.splice(i, 1); continue; } const x = f.from[0] + (f.to[0] - f.from[0]) * u, y = f.from[1] + (f.to[1] - f.from[1]) * u - Math.sin(u * Math.PI) * 90; ctx.save(); ctx.translate(x, y); ctx.rotate(f.k === 'wood' ? u * 5 : 0); const im = img[f.k === 'animal' ? 'heart' : f.k]; ctx.drawImage(im, -32, -32, 64, 64); ctx.restore(); }
  }
  // Pozadí: nebe, slunce, měsíc a les jsou samostatné vrstvy v plném rozlišení. Skládá je grafika televize,
  // takže se na plátno kreslí jen to, co se hýbe, a zbude výkon na ostrý obraz.
  const P = (s) => root.querySelector('.poz ' + s); let kp = 0, fp = 1; const vrst = {};
  const styl = (n, s, v) => { const c = n + s; if (vrst[c] !== v) { vrst[c] = v; P('.' + n).style[s] = v; } };
  function pozadi(f, cw, ch) {
    const b = root.querySelector('.poz'); b.style.width = cw + 'px'; b.style.height = ch + 'px'; fp = f; const nk = Math.min(1.25, (cw * Math.min(2, devicePixelRatio || 1)) / 1600); if (Math.abs(nk - kp) < 0.02) return; kp = nk;
    P('.o0').replaceChildren(Art.paintSky(nk, 0)); P('.o1').replaceChildren(Art.paintSky(nk, 1)); P('.l0').replaceChildren(Art.paintForest(nk, 0)); P('.l1').replaceChildren(Art.paintForest(nk, 1));
    for (const n of ['.p1', '.p2']) P(n).replaceChildren(Art.paintRunStrip(nk), Art.paintRunStrip(nk));
    const kol = (r, draw) => { const c = Art.canvas(r * 2 * nk, r * 2 * nk), x = c.getContext('2d'); x.scale(nk, nk); x.translate(r, r); draw(x); return c; };
    P('.slu').replaceChildren(...['#ffd964', '#ff9a4a'].map((col) => kol(170, (x) => { x.globalAlpha = 0.5; x.drawImage(Art.glowSprite('255,150,50'), -170, -170, 340, 340); x.globalAlpha = 1; x.beginPath(); x.arc(0, 0, 52, 0, 7); x.fillStyle = col; x.fill(); })));
    P('.mes').replaceChildren(kol(60, (x) => { x.beginPath(); x.arc(0, 0, 54, 0, 7); x.fillStyle = '#fff0c4'; x.fill(); x.fillStyle = '#e6d3a0'; for (const [u, v, r] of [[-16, -12, 11], [18, 8, 8], [-4, 24, 7]]) { x.beginPath(); x.arc(u, v, r, 0, 7); x.fill(); } }));
  }
  const noc = (n) => { for (const a of ['o', 'l']) { styl(a + '0', 'visibility', n < 0.99 ? '' : 'hidden'); styl(a + '1', 'visibility', n > 0.01 ? '' : 'hidden'); styl(a + '1', 'opacity', n > 0.99 ? '1' : n.toFixed(3)); } }, kamDam = (n, x, y, o, r) => { styl(n, 'visibility', o > 0.01 ? '' : 'hidden'); if (o > 0.01) { styl(n, 'opacity', o.toFixed(3)); styl(n, 'transform', `translate(${((x - r) * fp).toFixed(1)}px,${((y - r) * fp).toFixed(1)}px)`); } };
  function build() {
    const fw = innerWidth, fh = innerHeight, f = Math.min(fw / 1600, fh / 900); root.style.setProperty('--u', f * 20 + 'px');
    const cw = Math.round(1600 * f), ch = Math.round(900 * f); cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
    pozadi(f, cw, ch); const nk = Math.min(1.25, (cw * Math.min(2, devicePixelRatio || 1)) / 1600) * q; if (L && Math.abs(nk - k) < 0.02) return; k = nk; spr = {};
    cv.width = Math.round(1600 * k); cv.height = Math.round(900 * k);
    L = { hej: Art.hejkalSprite(k * 1.1), glow: Art.glowSprite('255,150,50') };
  }
  let q = 1, slow = 0, rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 150); });
  const label = (txt, x, y, col, size = 24) => { ctx.font = `900 ${size}px Nunito, sans-serif`; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(12,22,30,.8)'; ctx.strokeText(txt, x, y); ctx.fillStyle = col; ctx.fillText(txt, x, y); };
  const hejkal = (x, y, s, t, grab) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s * (1 + Math.sin(t / 300) * 0.018)); Art.hejkalArms(ctx, t, grab); ctx.drawImage(L.hej, -260, -610, 520, 620); const u = Art.drawSnot(ctx, t, G.ph === 'run' ? -0.75 : 0); if (u > 0.8 && snif < 0.8 && grab > 0.5) sfx('sniff'); snif = u; ctx.restore(); };
  let snif = 0;
  const runX = (p, i, want, now) => { const v = rv(p), goal = 1000 + i * 190 + clamp((Math.min(1, (p.taps || 0) / need1(p)) - want) * 300, -170, 80) - (v.stop > now ? 40 : 0); if (v.cx === undefined) v.cx = 1000 + i * 190; v.cx += (goal - v.cx) * 0.06; return v.cx; };
  function bubble(x, y) { // co si Marbí myslí
    if (!bub || performance.now() > bub.until) return; const wrap = (txt, f) => { ctx.font = f; const out = []; let l = ''; for (const w of txt.split(' ')) { const n = l ? l + ' ' + w : w; if (l && ctx.measureText(n).width > 270) { out.push([l, f]); l = w; } else l = n; } out.push([l, f]); return out; };
    const F1 = '700 21px Nunito, sans-serif', F2 = '900 30px Grandstander, sans-serif', ls = bub.ok === undefined ? (bub.q ? wrap(bub.q, F1).concat(wrap(bub.a, F2)) : wrap(bub.a, '900 24px Nunito, sans-serif')) : wrap(bub.q, F2).concat(wrap(bub.a, F1));
    let w = 120; for (const [l, f] of ls) { ctx.font = f; w = Math.max(w, ctx.measureText(l).width); } w += 40; const h = ls.length * 32 + 24, bx = clamp(x - w / 2, 24, 1576 - w), by = y - h;
    ctx.fillStyle = bub.ok === undefined ? '#fff3d6' : bub.ok ? '#c4f0ad' : '#ffc9bd'; ctx.beginPath(); const r = 18; ctx.moveTo(bx + r, by); ctx.arcTo(bx + w, by, bx + w, by + h, r); ctx.arcTo(bx + w, by + h, bx, by + h, r); ctx.lineTo(x + 14, by + h); ctx.lineTo(x, by + h + 20); ctx.lineTo(x - 14, by + h); ctx.arcTo(bx, by + h, bx, by, r); ctx.arcTo(bx, by, bx + w, by, r); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2b1a12'; ctx.textAlign = 'center'; ls.forEach(([l, f], i) => { ctx.font = f; ctx.fillText(l, bx + w / 2, by + 38 + i * 32); });
  }
  function drawClouds() { // smrad letí přes potok na soupeře
    const now = performance.now(); for (let i = clouds.length - 1; i >= 0; i--) { const c = clouds[i], u = (now - c.t) / 2600; if (u > 1) { clouds.splice(i, 1); continue; } const e = ease(Math.min(1, u * 1.7)), who = team(c.o), q = who.length ? who.reduce((a, p) => { const [x, y] = posOf(p); return [a[0] + x / who.length, a[1] + y / who.length]; }, [0, 0]) : [800, 700], x = c.x + (q[0] - c.x) * e, y = c.y + (q[1] - 90 - c.y) * e - Math.sin(Math.PI * e) * 120, k0 = 1.3 + e * 1.7; ctx.save(); ctx.translate(x, y); ctx.scale(k0, k0); ctx.globalAlpha = 1; Art.drawPuff(ctx, Math.max(0.05, (u - 0.55) * 2.1)); ctx.restore(); if (u > 0.55) label('Fuj, smrad!', q[0], q[1] - 250, '#d6f08a', 30); }
  }
  function drawGags() {
    for (let i = gags.length - 1; i >= 0; i--) {
      const g = gags[i], u = (performance.now() - g.t) / 2200; if (u > 1) { gags.splice(i, 1); continue; } ctx.save(); ctx.translate(g.x + (g.k === 'pech' ? 34 : -40), g.y - 50); ctx.scale(1.5, 1.5); Art.drawPuff(ctx, Math.min(1, u * 1.25)); ctx.restore();
      if (g.k === 'pech' && img.ptak.complete) { const bx = g.x - 260 + u * 520, by = g.y - 395 + Math.sin(u * 15) * 16; ctx.drawImage(img.ptak, bx - 62, by - 62, 124, 124); if (u > 0.3) { ctx.beginPath(); ctx.ellipse(g.x - 90 + u * 30, Math.min(g.y + 4, by + 60 + (u - 0.3) * 900), 8, 12, 0, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); } }
    }
  }
  function helper(t, i) { // sova nebo Mia sedí u potoka
    const x = mir(i, 562), hp = Math.max(0, Math.sin(t / 900 + i * 2) - 0.96) * 200; ctx.save(); ctx.translate(x, 808 - hp); { const z = G.help[i] === 'zajicek' ? 0.72 : 0.84; ctx.scale(i ? -z : z, z); } Art.drawHelper(ctx, G.help[i], G.help[i] === 'sova' ? TEAM[i] : null, t + i * 900); ctx.restore();
  }
  const away = (i) => ((G.ph === 'hunt' || G.ph === 'after') && G.atk.includes(i)) || (G.ph === 'dawn' && G.out.gift && G.out.gift.t === i);
  function camps(t, dt) {
    const now = performance.now(), need = R.scale(players()).need, list = [];
    for (const i of [0, 1]) {
      const T = G.ph === 'lobby' ? { fire: team(i).length ? 55 : 22, food: 0, ani: 0 } : G.T[i], up = boost[i] > now ? 26 * ((boost[i] - now) / 900) : 0;
      list.push([FY, () => Art.drawFire(ctx, FX[i], FY, Math.min(115, T.fire + up), t + i * 777, L.glow, night > 0.4)]);
      const b = Math.min(4, Math.ceil(T.food / Math.max(1, need) * 3)); if (b > 0) list.push([718, () => { for (let m = 0; m < b; m++) ctx.drawImage(img.food, mir(i, 250 + m * 40) - 26, 680 + (m % 2) * 8, 52, 52); }]);
      for (let m = 0; m < Math.min(6, T.ani); m++) { const x = mir(i, [92, 146, 74, 408, 352, 120][m]), y = [752, 738, 800, 742, 730, 862][m]; list.push([y, () => { ctx.save(); ctx.translate(x, y - Math.abs(Math.sin(t / 380 + m * 1.7)) * 5); ctx.scale(0.5, 0.5); ctx.drawImage(sprite({ av: ANI[m], team: i }), -100, -216, 200, 230); ctx.restore(); }]); }
      if (!away(i)) list.push([808, () => helper(t, i)]);
      for (const p of team(i)) { if (!G.paused) move(p, dt, now); list.push([view(p).y, () => person(p, t, now)]); }
    }
    list.sort((a, b) => a[0] - b[0]).forEach((l) => l[1]()); carried(now);
  }
  // Hejkal občas vykoukne z jeskyně nebo zpoza mlýna
  let peek = null, nextPeek = 0;
  function lurk(t) {
    const now = performance.now(); if (['hunt', 'after', 'run', 'end'].includes(G.ph)) { peek = null; return; } if (!peek && now > nextPeek) { peek = { t: now, k: Math.random() < 0.5 ? 'jeskyne' : 'mlyn' }; nextPeek = now + 7000 + Math.random() * 7000; } if (!peek) return;
    const u = (now - peek.t) / 3200; if (u > 1) { peek = null; return; } const e = ease(Math.min(1, Math.sin(Math.PI * u) * 1.7)), cave = peek.k === 'jeskyne', s0 = cave ? 0.165 : 0.2; ctx.save(); ctx.clip(cave ? Art.CAVE : Art.OVERROOF); ctx.translate(cave ? 745 : 968, (cave ? 622 : 512) + (1 - e) * 112); ctx.scale(s0, s0); ctx.rotate(Math.sin(now / 300) * 0.05); ctx.drawImage(L.hej, -260, -610, 520, 620); Art.drawSnot(ctx, t, 0); ctx.restore();
  }
  let lastT = 0;
  function scene(t) {
    const dt = Math.min(60, t - lastT); lastT = t;
    const pr = nelim() ? Math.min(0.62, 0.12 + G.slo / 420000) : G.dur ? 1 - G.left / G.dur : 0, dayish = { day: 0, intro: 0, dawn: 0 }[G.ph]; let goal = dayish === 0 ? 0 : 1; if (G.ph === 'day') goal = ease((pr - 0.82) / 0.18) * 0.55;
    night += clamp(goal - night, -0.016, 0.016); ctx.setTransform(k, 0, 0, k, 0, 0); ctx.clearRect(0, 0, W, H); const beh = ['run', 'zaznam', 'nej'].includes(G.ph); if (vrst.beh !== beh) { vrst.beh = beh; root.querySelector('.poz').classList.toggle('beh', beh); } if (!beh || G.ph === 'run') lupa(1, 800);
    if (G.ph === 'run') return chase(t, pr, G.paused ? 0 : dt); if (beh) return zaznam(t);
    noc(night);
    const moon = ['day'].includes(G.ph) ? null : 1, a = G.ph === 'day' ? pr : 0.5, sx = 480 + 640 * a, sy = 330 - Math.sin(Math.PI * a) * 130 + (G.ph === 'day' ? ease((a - 0.85) / 0.15) * 190 : 0);
    const den = G.ph === 'day' || night < 0.5; kamDam('slu', G.ph === 'day' ? sx : 480, G.ph === 'day' ? sy : 330, den ? 1 : 0, 170); if (den) { const z = a > 0.8 && G.ph === 'day' ? 1 : 0; if (vrst.zap !== z) { vrst.zap = z; P('.slu').className = 'slu' + (z ? ' zap' : ''); } }
    kamDam('mes', G.ph === 'lobby' ? 1388 : 1090, G.ph === 'lobby' ? 214 : 290, moon && night > 0.5 ? (night - 0.5) * 2 : 0, 60);
    Art.drawWheel(ctx, G.paused ? 0 : t, night); lurk(t);
    const hunt = G.ph === 'hunt' || G.ph === 'after';
    if (hunt) { const e = G.ph === 'hunt' ? ease(pr * 1.25) : 1 - ease(pr * 1.6), tx = G.atk.length === 2 ? 800 : FX[G.atk[0]] + (G.atk[0] ? -215 : 215); if (e > 0.02) hejkal(745 + (tx - 745) * ease(e * 1.2), 632 + 138 * e, 0.17 + 0.73 * e, t, e); }
    camps(t, dt); if (G.ph === 'hunt') role(); { const b = botIn(); if (b) { const [x, y, z] = posOf(b); bubble(x, y - 212 * z); } } drawGags(); drawClouds();
    pops();
    if (G.ph === 'mini') miniScene(t, pr); if (G.ph === 'wheel') wheelScene(t);
    if (G.ph === 'dawn' && G.out.gift) (G.help[G.out.gift.t] === 'sova' ? owl : mia)(t, pr, FX[G.out.gift.t]);
    if (G.ph === 'end') confetti(t);
  }
  function pops() {
    for (let i = floats.length - 1; i >= 0; i--) { const f = floats[i], u = (performance.now() - f.t) / 1300; if (u > 1) { floats.splice(i, 1); continue; } ctx.globalAlpha = 1 - u ** 3; const y = f.y - u * 90; if (f.icon && img[f.icon].complete) ctx.drawImage(img[f.icon], f.x - 26, y - 78, 52, 52); label(f.txt, f.x, y, f.c, 30); ctx.globalAlpha = 1; }
  }
  function mia(t, pr, x) { const e = ease(pr * 1.7), i = G.out.gift.t, X = mir(i, 480 + 90 * e), Y = 650 + 158 * e, j = e < 0.99 ? Math.abs(Math.sin(t / 130)) * 34 * (0.5 + e) : 0, k2 = 0.7 + 0.75 * e; ctx.save(); ctx.translate(X, Y - j); ctx.scale(i ? -k2 : k2, k2); ctx.rotate(j / 500); Art.drawHelper(ctx, G.help[i], TEAM[i], t, true); ctx.drawImage(img.food, 22, -48, 40, 40); ctx.restore(); if (e > 0.98) label(HELP[G.help[i]].o, X, Y - (G.help[i] === 'zajicek' ? 250 : 200), '#fff3d6', 40); return x; }
  function owl(t, pr, x) { const e = ease(pr * 1.8), X = 800 + (x - 800) * e, Y = 200 + 380 * e; ctx.save(); ctx.translate(X, Y); const fl = Math.sin(t / 80) * 0.5; for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 26, -50); ctx.rotate(s * (0.2 + fl)); ctx.beginPath(); ctx.ellipse(s * 52, 0, 62, 20, 0, 0, 7); ctx.fillStyle = '#6e4d33'; ctx.fill(); ctx.restore(); } ctx.scale(1.1, 1.1); Art.drawAnimal(ctx, 'sova', G.out.gift.t); ctx.drawImage(img.wood, -58, -14, 56, 56); ctx.drawImage(img.food, 4, -14, 56, 56); ctx.restore(); }
  function role() { for (const t of G.atk) if (G.bezi[t]) for (const p of team(t)) { const [x, y, z] = posOf(p), b = bezec(p); ctx.drawImage(b ? img.track : img.bobek, x - 26, y - 292 * z, 52, 52); label(b ? 'poběží' : 'hází bobky', x, y - 300 * z, '#ffd964', 27); } }
  // ---------- noční útěk ----------
  const novyRB = () => ({ T: 0, sn: [], ev: [], kdo: Object.fromEntries(players().map((p) => [p.id, { nm: p.nm, av: p.av, team: p.team, r: bezec(p) ? 'b' : hazec(p) ? 'h' : 'k' }])) });
  function chase(t, pr, dt) { // živý útěk: spočítat stav, zapsat ho a nakreslit
    if (!RB) RB = novyRB(); RB.T += dt; const now = performance.now(), rs = bezci(), s = rs.length ? rs.reduce((a, p) => a + Math.min(1, (p.taps || 0) / need1(p)), 0) / rs.length : 0, want = clamp(pr * 1.05, 0, 1), held = rs.some((p) => rv(p).stop > now), zas = posledniZasah(RB.ev, RB.T), gap = clamp(300 + (s - want) * 560 - (held ? 90 : 0) + (zas ? 150 : 0), 120, 620);
    chase.g = (chase.g || 330) + (gap - (chase.g || 330)) * (zas ? 0.1 : 0.06); const sn = { T: Math.round(RB.T), hx: Math.round(910 - chase.g), r: rs.map((p, i) => [p.id, Math.round(runX(p, i, want, now)), +Math.min(1, (p.taps || 0) / need1(p)).toFixed(2), rv(p).stop > now ? 1 : 0]) }, l = RB.sn[RB.sn.length - 1];
    if (!l || sn.T - l.T >= 50) { RB.sn.push(sn); if (RB.sn.length > 400) RB.sn.shift(); } utek(sn, RB, RB.T, t); const b = botIn(); if (b && RB.kdo[b.id]) { const q = bezec(b) ? sn.r.find((x) => x[0] === b.id) : null; if (q) bubble(q[1], 548); else if (hazec(b) && sn.r.length) bubble(sn.r[0][1], 430); else { const i = Object.entries(RB.kdo).filter(([, x]) => x.r === 'k').findIndex(([id]) => id === b.id); if (i >= 0) bubble(1410 - i * 104, 590); } }
  }
  const posledniZasah = (ev, T) => ev.some((e) => e.k === 'bobek' && e.hit && T > e.T + 420 && T < e.T + 420 + R.BOBEK.stop);
  const logAt = (x, y, turn) => { ctx.save(); ctx.translate(x, y - 14); ctx.rotate(turn); ctx.drawImage(img.wood, -42, -42, 84, 84); ctx.restore(); };
  // nakreslí útěk v čase T jen ze zapsaných údajů, takže živě i v záznamu vypadá stejně
  function utek(sn, Z, T, t) {
    const run = (sp) => -((T * sp) % 1600); noc(1); styl('p1', 'transform', `translate3d(${(run(0.1) * fp).toFixed(1)}px,0,0)`); styl('p2', 'transform', `translate3d(${(run(0.34) * fp).toFixed(1)}px,0,0)`);
    ctx.fillStyle = '#1b3b38'; ctx.fillRect(0, 740, W, 500); ctx.fillStyle = '#2b5650'; ctx.fillRect(0, 740, W, 12); ctx.fillStyle = '#48625a'; ctx.fillRect(0, 800, W, 62);
    ctx.fillStyle = '#35504a'; for (let i = 0; i < 9; i++) { const x = ((i * 200 - T * 0.62) % 1800 + 1800) % 1800 - 100; ctx.beginPath(); ctx.ellipse(x, 826 + (i % 3) * 10, 44, 6, 0, 0, 7); ctx.fill(); }
    const K = Object.entries(Z.kdo), obr = (q, sc, g) => sprite(q, sc, { bare: true, gait: g }), kol = (k, ms) => Z.ev.filter((e) => e.k === k && T >= e.T && T < e.T + ms);
    // druhý tým stojí opodál a seká klacky
    K.filter(([, q]) => q.r === 'k').forEach(([id, q], i) => { const x = 1410 - i * 104, a = Math.sin(T / 170 + i), h = kol('klacek', 450).some((e) => e.id === id); ctx.save(); ctx.translate(x, 756); ctx.scale(0.62, 0.62); ctx.rotate(h ? -0.3 : a * 0.07); ctx.drawImage(obr(q, false, 0), -100, -216, 200, 230); ctx.restore(); if (!h) { ctx.save(); ctx.translate(x - 26, 716); ctx.rotate(-0.5 + a * 0.75); ctx.drawImage(img.axe, -22, -32, 42, 42); ctx.restore(); } label(q.nm, x, 778, TEAM[q.team].l, 19); });
    // Hejkal, po zásahu se zapotácí a má bobek na čenichu
    const zas = Z.ev.filter((e) => e.k === 'bobek' && e.hit && T > e.T + 420 && T < e.T + 420 + R.BOBEK.stop).pop(), zu = zas ? (T - zas.T - 420) / R.BOBEK.stop : 1, hx = sn.hx, hy = 852 - (zas ? 0 : Math.abs(Math.sin(T / 150)) * 18), fy = hy - 0.86 * 284;
    ctx.save(); if (zas) { ctx.translate(hx, hy); ctx.rotate(-0.16 * Math.sin(Math.min(1, zu * 3) * Math.PI / 2) * (1 - zu * 0.5) + Math.sin(T / 70) * 0.03); ctx.translate(-hx, -hy); } hejkal(hx, hy, 0.86, t, 1); if (zas) { const z = Math.min(1, zu * 9) * (zu > 0.8 ? (1 - zu) * 5 : 1); ctx.save(); ctx.translate(hx, fy); ctx.scale(z, z); for (const [a, b, r] of [[0, 0, 46], [-44, -14, 20], [42, 12, 22], [-20, 40, 18], [26, -40, 17], [-58, 26, 10], [62, -22, 9]]) { ctx.beginPath(); ctx.arc(a, b, r, 0, 7); ctx.fillStyle = '#6b4220'; ctx.fill(); } ctx.drawImage(img.bobek, -40, -46, 80, 80); ctx.restore(); } ctx.restore();
    if (zas) { for (let m = 0; m < 4; m++) { const a = T / 190 + m * 1.57; label('★', hx + Math.cos(a) * 96, hy - 0.86 * 530 + Math.sin(a) * 22, '#ffd964', 34); } if (zu < 0.75) label('Plác!', hx, fy - 190 - zu * 40, '#ffe28a', 54); }
    sn.r.forEach(([id, x, w, stop], i) => {
      const p = Z.kdo[id] || { nm: '', av: 'liska', team: 0 }, y = 850 - (stop ? 0 : Math.abs(Math.sin(T / 110 + i)) * 42), nes = K.filter(([, q]) => q.r === 'h' && q.team === p.team), g = Z.ev.filter((e) => e.k === 'klacek' && T >= e.T && T < e.T + 2 * (R.TRIP.fly + 150)).pop();
      if (g && !stop) { const q = (T - g.T) / (R.TRIP.fly + 150); if (q > 0.4 && !Z.ev.some((e) => e.k === 'zakop' && e.id === id && e.T > g.T && T >= e.T)) logAt(x + 470 * Math.max(0.16, 1 - q), 866, T / 90); } if (stop) logAt(x + 40, 870, 0.3);
      ctx.save(); ctx.translate(x, y); ctx.rotate(stop ? 0.42 + Math.sin(T / 60) * 0.05 : 0.1 + Math.sin(T / 110 + i) * 0.05);
      nes.forEach(([hid, q], m) => { const h = Z.ev.filter((e) => e.k === 'bobek' && e.id === hid && T >= e.T - 120 && T < e.T + 380).length; ctx.save(); ctx.translate(-36 - m * 6, -112 - m * 92); ctx.scale(-0.72, 0.72); ctx.rotate((h ? 0.42 : 0.05) + Math.sin(T / 95 + m) * 0.05); ctx.drawImage(obr(q, !!stop, 0), -100, -216, 200, 230); if (!h) ctx.drawImage(img.bobek, 40, -112, 56, 56); ctx.restore(); });
      ctx.drawImage(obr(p, true, stop ? 0 : Math.sin(T / 75 + i * 2) > 0 ? 1 : -1), -100, -216, 200, 230); ctx.restore();
      label(p.nm, x, 881, TEAM[p.team].l); nes.forEach(([, q], m) => label(q.nm, x - 44 - m * 6, y - 296 - m * 76, TEAM[p.team].l, 24)); const by = 560 - nes.length * 96; ctx.fillStyle = 'rgba(8,18,24,.75)'; ctx.fillRect(x + 62, by, 100, 16); ctx.fillStyle = w >= 1 ? '#8fe07a' : stop ? '#ff7a5c' : '#ffc24a'; ctx.fillRect(x + 65, by + 3, 94 * w, 10);
      if (stop) label('Bác!', x + 150, y - 130, '#ffc2b8', 46);
      for (const e of Z.ev) if (e.k === 'prd' && e.id === id && T >= e.T && T < e.T + 2200) { const u = (T - e.T) / 2200; ctx.save(); ctx.translate(x - 60 - u * 120, y - 40); ctx.scale(1.5, 1.5); Art.drawPuff(ctx, Math.min(1, u * 1.25)); ctx.restore(); if (u < 0.6) label('Prd strachy!', x + 20, y - 236 - u * 60, '#d6f08a', 32); }
      for (const e of Z.ev) if (e.k === 'bobek' && (Z.kdo[e.id] || {}).team === p.team && T >= e.T && T < e.T + (e.hit ? 420 : 900)) { const u = (T - e.T) / 420, x0 = x - 70, y0 = y - 220, x1 = e.hit ? hx : hx - 60, y1 = e.hit ? fy : fy - 190; ctx.save(); ctx.translate(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - Math.sin(Math.PI * Math.min(1, u)) * 90 + (u > 1 ? (u - 1) ** 2 * 420 : 0)); ctx.rotate(-u * 8); ctx.drawImage(img.bobek, -34, -34, 68, 68); ctx.restore(); if (!e.hit && u > 1) label('Vedle!', hx - 90, fy - 210, '#ffc2b8', 34); }
    });
    for (const e of kol('klacek', 1180)) { const u = (T - e.T) / 620; if (u < 1) { ctx.save(); ctx.translate(1400 - 40 * u, 700 + 160 * u - Math.sin(Math.PI * u) * 230); ctx.rotate(-u * 9); ctx.drawImage(img.wood, -44, -44, 88, 88); ctx.restore(); } label((Z.kdo[e.id] ? Z.kdo[e.id].nm : 'Někdo') + ' hází klacek!', 1330, 600 - u * 26, '#fff3d6', 27); }
  }
  // ---------- nejvtipnější chvíle ----------
  const delka = (z) => (z ? R.ZAZNAM.uvod + (z.do_ - z.od) / R.ZAZNAM.rychlost + R.ZAZNAM.konec : 300);
  function klip(loss) { // najde v záznamu útěku čtyřvteřinové okno s nejvíc body vtipnosti
    if (!RB || RB.sn.length < 20) return null; const V = R.ZAZNAM, E = [], kon = RB.sn[RB.sn.length - 1].T, jm = (id) => (RB.kdo[id] ? RB.kdo[id].nm : 'Někdo'), tym = (id) => (RB.kdo[id] ? RB.kdo[id].team : 0), utekl = (t) => !loss[t];
    for (const e of RB.ev) { if (e.k === 'zakop') E.push({ T: e.T, b: V.zakop, e }); if (e.k === 'bobek') { E.push({ T: e.T + 420, b: e.hit ? V.bobek : V.vedle, e }); const z = e.hit && RB.ev.filter((x) => x.k === 'zakop' && tym(x.id) === tym(e.id) && e.T > x.T - 300 && e.T < x.T + 3500).pop(); if (z) E.push({ T: (z.T + e.T) / 2, b: V.zachrana, e, z }); } if (e.k === 'prd') E.push({ T: e.T, b: V.prd, e }); }
    let m = null; for (const s of RB.sn) for (const r of s.r) { const d = r[1] - s.hx; if (s.T > 2500 && (!m || d < m.d)) m = { d, T: s.T, id: r[0] }; } if (m && m.d < 250) E.push({ T: m.T, b: utekl(tym(m.id)) ? V.tesne : V.chytil, e: { k: 'tesne', id: m.id } }); if (!E.length) return null;
    let nej = null; for (const c of E) { const o = E.filter((x) => x.T > c.T - V.pred && x.T < c.T + V.po), b = o.reduce((a, x) => a + x.b, 0); if (!nej || b > nej.b) nej = { b, o, T: c.T }; }
    const od = Math.max(0, Math.round(nej.T - V.pred)), do_ = Math.min(kon, Math.round(nej.T + V.po)), h = nej.o.find((x) => x.z), zk = nej.o.find((x) => x.e.k === 'zakop'), bo = nej.o.find((x) => x.e.k === 'bobek' && x.e.hit), pr = nej.o.find((x) => x.e.k === 'prd'), ve = nej.o.filter((x) => x.e.k === 'bobek' && !x.e.hit), kl = (T) => RB.ev.filter((e) => e.k === 'klacek' && e.T < T).pop();
    const kdoKl = (e) => { const k = kl(e.T); return k ? `${jm(k.id)} hází klacek a ` : ''; }, txt = h ? `${kdoKl(h.z)}${jm(h.z.id)} letí k zemi. ${jm(h.e.id)} ale trefuje Hejkala bobkem${utekl(tym(h.e.id)) ? ' a zachraňuje celý tým!' : ', jenže ani to nestačí.'}` : zk ? `${kdoKl(zk.e)}${jm(zk.e.id)} letí k zemi. ${utekl(tym(zk.e.id)) ? 'Naštěstí jen na chvilku.' : 'A Hejkal už si utírá sopel.'}` : bo ? `${jm(bo.e.id)} hází bobek a trefuje Hejkala rovnou do čenichu!` : pr ? `${jm(pr.e.id)} strachy prdí. Hejkal najednou nemá chuť honit.` : ve.length ? `${jm(ve[0].e.id)} hází bobky všude, jen ne na Hejkala.` : 'Tohle bylo jen o chlup!';
    return { b: Math.round(nej.b), od, do_, txt: txt.charAt(0).toUpperCase() + txt.slice(1), kdo: RB.kdo, sn: RB.sn.filter((s) => s.T >= od - 120 && s.T <= do_ + 120), ev: RB.ev.filter((e) => e.T > od - 2400 && e.T <= do_) };
  }
  let znelo = -1; const ZVED = 130, lupaY = (z) => 900 - 900 * z - ZVED * (z - 1) / 0.26, lupa = (z, cx) => { const v = z > 1.001 ? `translate(-50%,-50%) translate(${((800 - cx * z) * fp).toFixed(1)}px,${(lupaY(z) * fp).toFixed(1)}px) scale(${z.toFixed(3)})` : ''; if (vrst.lupa !== v) { vrst.lupa = v; const b = root.querySelector('.poz'); b.style.transformOrigin = '0 0'; b.style.transform = v; } };
  function zaznam(t) { // přehraje zapsané okno zpomaleně a zblízka
    const Z = G.ph === 'nej' ? G.nej : G.zaz; if (!Z || !Z.sn.length) return; const V = R.ZAZNAM, el = G.dur - G.left, T = clamp(Z.od + (el - V.uvod) * V.rychlost, Z.od, Z.do_); let i = Z.sn.findIndex((s) => s.T >= T); if (i < 0) i = Z.sn.length - 1; const b = Z.sn[i], a = Z.sn[Math.max(0, i - 1)], u = b.T > a.T ? clamp((T - a.T) / (b.T - a.T), 0, 1) : 1, m = (x, y) => x + (y - x) * u;
    const sn = { T, hx: m(a.hx, b.hx), r: b.r.map((r, k) => { const q = a.r[k] && a.r[k][0] === r[0] ? a.r[k] : r; return [r[0], m(q[1], r[1]), m(q[2], r[2]), r[3]]; }) }, x = sn.r.length ? sn.r[0][1] : 1000, z = 1 + 0.26 * ease(el / 1400), cx = clamp((sn.hx + x) / 2 + 60, 800 / z, 1600 - 800 / z);
    lupa(z, cx); ctx.save(); ctx.translate(800 - cx * z, lupaY(z)); ctx.scale(z, z); utek(sn, Z, T, t); ctx.restore();
    if (znelo < 0) znelo = T - 1; if (el >= V.uvod) { for (const e of Z.ev) { const q = e.T + (e.k === 'bobek' ? 420 : 0); if (q > znelo && q <= T) sfx({ klacek: 'log', zakop: 'log', prd: 'fart', bobek: e.hit ? 'squelch' : 'tap' }[e.k]); } znelo = T; }
  }
  // ---------- minihra a kolo na televizi ----------
  const flies = Array.from({ length: 16 }, (_, i) => ({ x: 120 + i * 92, y: 430 + (i * 137) % 260, a: i * 1.7 }));
  function miniScene(t, pr) {
    const el = pr * R.DUR.mini, on = el > R.MINI.ready && el < R.MINI.ready + R.MINI.play, g = G.out.game; if (g === 'svetlusky') for (const f of flies) { const x = f.x + Math.sin(t / 900 + f.a) * 60, y = f.y + Math.cos(t / 700 + f.a * 2) * 44, q = 0.5 + 0.5 * Math.sin(t / 260 + f.a * 3); ctx.globalAlpha = 0.35 + 0.65 * q; ctx.drawImage(L.glow, x - 44, y - 44, 88, 88); ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fillStyle = '#fff6b0'; ctx.fill(); }
    team(G.champ).forEach((p) => { const [x, y, z] = posOf(p), st = R.stars(g, p.lv, p.mg || 0), top = y - 226 * z - (p.bot && bub ? 74 : 0); ctx.fillStyle = 'rgba(8,24,40,.82)'; ctx.beginPath(); ctx.arc(x, top - 40, 44, 0, 7); ctx.fill(); label(String(p.mg || 0), x, top - 24, '#ffd964', 46); for (let i = 0; i < 3; i++) { ctx.globalAlpha = i < st ? 1 : 0.28; ctx.drawImage(img.star, x - 48 + i * 32, top + 4, 32, 32); } ctx.globalAlpha = 1; });
    const left = Math.ceil((R.MINI.ready + R.MINI.play - el) / 1000), txt = el < R.MINI.ready ? 'Připravit…' : on ? String(left) : 'Hotovo!'; label(txt, 800, 300, '#fff3d6', on ? 84 : 60);
  }
  const WC = { casplus: ['#3f9a63', 'clock'], casminus: ['#c8483f', 'clock'], pul: ['#c8733a', 'half'], sopel: ['#5f8f2c', 'sopel'], jidlo: ['#3f7fc9', 'food'], dvakrat: ['#8a55c9', 'star'], srdce: ['#d9537a', 'heart'], drevo: ['#8a5a36', 'wood'], prdy: ['#5d7d1f', 'prd'], bezprdu: ['#4a3550', 'neprd'], pech: ['#2b2f55', 'ptak'] }; let lastSeg = -1;
  function wheelScene(t) {
    const w = G.out.wheel; if (!w) return; const A = Math.PI / 4, end = -Math.PI / 2 - (w.idx + 0.5) * A - 22 * Math.PI, u = w.on ? clamp(1 - (G.left - 3900) / (SPIN - 3900), 0, 1) : 0, rot = w.on ? (end * (1 - (1 - u) ** 3)) + (w.a0 || 0) * (1 - u) : (w.a0 = Math.sin(t / 1300) * 0.12), cx = 800, cy = 545, r0 = 268;
    const seg = Math.floor((((-Math.PI / 2 - rot) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) / A); if (w.on && u < 1 && seg !== lastSeg) { lastSeg = seg; sfx('click'); }
    ctx.fillStyle = 'rgba(6,16,26,.55)'; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(cx, cy); ctx.beginPath(); ctx.arc(0, 0, r0 + 20, 0, 7); ctx.fillStyle = '#7a4f30'; ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, r0 + 8, 0, 7); ctx.fillStyle = '#ffd25a'; ctx.fill(); ctx.rotate(rot);
    w.seg.forEach((k, i) => { ctx.save(); ctx.rotate(i * A); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r0, 0, A); ctx.closePath(); ctx.fillStyle = WC[k][0]; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#fff3d6'; ctx.stroke(); ctx.rotate(A / 2); ctx.drawImage(img[WC[k][1]], r0 - 78, -33, 66, 66); ctx.font = '900 21px Nunito, sans-serif'; ctx.textAlign = 'right'; ctx.fillStyle = '#fff'; ctx.fillText(R.WHEEL[k], r0 - 84, 7); ctx.restore(); });
    for (let i = 0; i < 16; i++) { ctx.save(); ctx.rotate(i * A / 2); ctx.beginPath(); ctx.arc(r0 + 9, 0, 6, 0, 7); ctx.fillStyle = (i + Math.floor(t / 260)) % 2 ? '#fff3d6' : '#ff8a1f'; ctx.fill(); ctx.restore(); }
    ctx.beginPath(); ctx.arc(0, 0, 36, 0, 7); ctx.fillStyle = '#fff3d6'; ctx.fill(); ctx.restore(); ctx.drawImage(img.star, cx - 24, cy - 24, 48, 48);
    ctx.beginPath(); ctx.moveTo(cx - 30, cy - r0 - 50); ctx.lineTo(cx + 30, cy - r0 - 50); ctx.lineTo(cx, cy - r0 + 20); ctx.closePath(); ctx.fillStyle = '#e23b3b'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#fff3d6'; ctx.lineJoin = 'round'; ctx.stroke();
    if (w.done && w.seg[w.idx] === 'pech') { const q = (t / 1400) % 1; ctx.drawImage(img.ptak, 180 + q * 1200, 250 + Math.sin(q * 20) * 26, 150, 150); } else if (w.done && !R.SMULA.includes(w.seg[w.idx])) confetti(t);
  }
  function confetti(t) {
    if (!conf) conf = Array.from({ length: 90 }, () => ({ x: Math.random() * 1600, y: -Math.random() * 900, v: 2 + Math.random() * 3, r: Math.random() * 6, c: ['#ffd964', '#ff7a1c', '#7cc0ff', '#ff9a8f', '#8fe07a', '#fff3d6'][Math.floor(Math.random() * 6)] }));
    for (const c of conf) { c.y += c.v; if (c.y > 920) c.y = -20; ctx.save(); ctx.translate(c.x + Math.sin(t / 500 + c.r) * 24, c.y); ctx.rotate(t / 400 + c.r); ctx.fillStyle = c.c; ctx.fillRect(-7, -4, 14, 8); ctx.restore(); }
  }
  // ---------- síň slávy ----------
  const pics = {}, pic = (av) => pics[av] || (pics[av] = Art.figureURL(Art.isFigure(av) ? av : 'liska', 0, 300, { bare: true }));
  const rows = (key, unit, n = 5) => Fame.top(B, key, n).map((p, i) => `<li><b>${i + 1}.</b><img src="${pic(p.av)}" alt=""><span>${esc(p.nm)}</span><strong>${p[key]}${unit ? ' ' + unit(p[key]) : ''}</strong></li>`).join('');
  function mini() { $('.mini').innerHTML = `<h3>Síň slávy</h3><ol>${rows('best')}</ol>`; $('.mini').hidden = G.ph !== 'lobby' || !Fame.has(B); }
  function openFame() {
    const day = (t) => { const d = new Date(t); return d.getDate() + '. ' + (d.getMonth() + 1) + '.'; }, h = B.H.slice(0, 3).map((g) => `<p>${day(g.t)} ${g.w === 2 ? 'Remíza: ' + esc(pal(g.n)) : (g.n.length === 1 ? 'Vítěz: ' : 'Vítězové: ') + esc(pal(g.n))}, ${Math.max(...g.hp)} : ${Math.min(...g.hp)}${g.z && !(G.set.secret && G.ph !== 'end') ? ', výhra: ' + esc(g.z) : ''}</p>`).join('');
    $('.fame').innerHTML = `<h2>${ICON.cup}<span>Síň slávy</span></h2>${Fame.has(B) ? `<div class="cols"><section><h3>Nejvíc bodů v jedné hře</h3><ol>${rows('best', (n) => pl(n, 'bod', 'body', 'bodů'))}</ol></section><section><h3>Nejvíc výher</h3><ol>${rows('w', (n) => pl(n, 'výhra', 'výhry', 'výher')) || '<li class="none">Zatím nikdo nevyhrál</li>'}</ol></section></div><div class="log">${h}</div>` : '<p class="none">Zatím prázdná. Zapíše se sem každá dohraná hra.</p>'}<div class="acts"><button type="button" class="act main" data-f="close">Zavřít</button>${G.ph === 'end' && ready() ? '<button type="button" class="act" data-f="again">Hrát znovu</button>' : ''}</div>`;
    $('.v2').hidden = false; $('.fame .main').focus();
  }
  function closeFame() { $('.v2').hidden = true; }
  $('.cup').onclick = () => { unlock(); if (!$('.v2').hidden) return closeFame(); if (!['lobby', 'end'].includes(G.ph) && !G.paused) { pause(true); fameP = true; } openFame(); }; let fameP = false;
  $('.v2').onclick = (e) => { const f = e.target.dataset.f || (e.target === $('.v2') ? 'close' : ''); if (!f) return; if (f === 'again') return begin(); closeFame(); if (fameP) { fameP = false; pause(false); } };
  // ---------- ozubené kolečko ----------
  const snd = Object.assign({ v: 2 }, store.get('hejkal-zvuk')), VOL = [0, 0.3, 0.75, 1.3]; volume(VOL[snd.v]); let auto = false, sure = '';
  const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  function panel() {
    const seg = (t, k, v, opts) => `<div class="line"><span>${t}</span><div class="opt">${opts.map(([x, l]) => `<button type="button" data-a="${k}:${x}" aria-pressed="${x === v}">${l}</button>`).join('')}</div></div>`, run = G.ph !== 'lobby', act = (k, l, c) => `<button type="button" class="act ${c || ''}" data-a="${k}">${sure === k ? 'Opravdu? Klikni ještě jednou' : l}</button>`, H = Object.entries(HELP).map(([k, h]) => [k, h.n]);
    $('.panel:not(.fame)').innerHTML = `<h2>Nastavení</h2>${seg('Zvuk', 'snd', snd.v, [[0, 'Vypnutý'], [1, 'Potichu'], [2, 'Středně'], [3, 'Nahlas']])}${seg('Celá obrazovka', 'full', isFull() ? 1 : 0, [[1, 'Ano'], [0, 'Ne']])}${seg('Komu pomáhá Marbí', 'bot', G.set.bot, [[-1, 'Nikomu'], [0, 'Modrým'], [1, 'Červeným']])}<div class="line"><span>Délka dne</span><div class="opt"><button type="button" data-a="den:-1" aria-label="Kratší">−</button><b class="hodn">${R.denText(G.set.day)}</b><button type="button" data-a="den:1" aria-label="Delší">+</button></div></div>${seg('Útěk před Hejkalem', 'hard', G.set.hard, [[0, 'Lehký'], [1, 'Střední'], [2, 'Těžký']])}${seg('Dárky Modrým nosí', 'h0', G.help[0], H)}${seg('Dárky Červeným nosí', 'h1', G.help[1], H)}<div class="acts">${act('close', run ? 'Pokračovat ve hře' : 'Hotovo', 'main')}${run ? act('again', 'Hrát znovu od začátku') + act('home', 'Zpět na úvod') : Fame.has(B) ? act('wipe', 'Vymazat síň slávy') : ''}</div><div class="acts">${act('fresh', 'Načíst nejnovější verzi (teď běží ' + VERSION + ')')}</div><small>Než přijde Hejkal, verze ${VERSION}</small>`;
  }
  function openSet() { if (!$('.veil:not(.v2)').hidden) return closeSet(); auto = !['lobby', 'end'].includes(G.ph) && !G.paused; if (auto) pause(true); sure = ''; panel(); $('.veil:not(.v2)').hidden = false; $('.panel:not(.fame) .main').focus(); }
  function closeSet() { $('.veil:not(.v2)').hidden = true; if (auto) pause(false); auto = false; }
  // domeček: zpátky na stránku s ikonami všech her. Rozehraná hra se nejdřív zeptá.
  const naRozcesti = () => { if (!['lobby', 'end'].includes(G.ph)) toLobby(); save(); location.replace(new URL('hry/', location.href.split(/[?#]/)[0]).href); };
  function odejit() { if (['lobby', 'end'].includes(G.ph)) return naRozcesti(); const v = $('.veil:not(.v2)'), q = $('.panel:not(.fame)'); if (!v.hidden) return closeSet(); auto = !G.paused; if (auto) pause(true); q.innerHTML = '<h2>Odejít na výběr her?</h2><p class="ptam">Rozehraná hra tím skončí.</p><div class="acts"><button type="button" class="act main zustat">Hrát dál</button><button type="button" class="act ven">Odejít</button></div>'; v.hidden = false; q.querySelector('.zustat').onclick = closeSet; q.querySelector('.ven').onclick = naRozcesti; q.querySelector('.zustat').focus(); }
  $('.spici').onclick = (e) => { const b = e.target.closest('button'); if (b) vyhod(b.dataset.id); };
  $('.dum').onclick = odejit; $('.gear').onclick = openSet; $('.pz').onclick = () => pause(!G.paused); $('.veil:not(.v2)').onclick = (e) => { if (e.target === $('.veil:not(.v2)')) closeSet(); };
  addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (!$('.v2').hidden) $('.v2').click(); else if (!$('.veil:not(.v2)').hidden) closeSet(); });
  $('.panel:not(.fame)').onclick = (e) => {
    const b = e.target.closest('button'); if (!b || !b.dataset.a) return; const a = b.dataset.a, [k, v] = a.split(':'); unlock();
    if (k === 'close') return closeSet();
    if (k === 'again' || k === 'home') { if (sure !== k) { sure = k; panel(); $(`[data-a="${k}"]`).focus(); return; } auto = false; $('.veil:not(.v2)').hidden = true; G.paused = false; if (k === 'again' && ready()) begin(); else toLobby(); return; }
    if (k === 'fresh') { b.textContent = 'Stahuji novou verzi…'; b.disabled = true; save(); forceFresh(); return; }
    if (k === 'wipe') { if (sure !== k) { sure = k; panel(); $('[data-a=wipe]').focus(); return; } B = Fame.wipe(B); Fame.save(B); lastB = 0; sendBoard(performance.now()); mini(); dirty = true; }
    sure = ''; if (k === 'snd') { snd.v = +v; store.set('hejkal-zvuk', snd); volume(VOL[snd.v]); setTimeout(() => sfx('ok'), 60); }
    if (k === 'full') { if (+v) full(); else { const x = document.exitFullscreen || document.webkitExitFullscreen; if (x && isFull()) try { x.call(document); } catch (er) { /* nejde */ } } setTimeout(() => { if (!$('.veil:not(.v2)').hidden) { panel(); } }, 400); }
    if (k === 'den') { G.set.day = clamp(G.set.day + +v * R.DEN.krok, 0, R.DEN.max); store.set('hejkal-nastaveni', G.set); dirty = true; }
    if (k === 'bot') setBot(+v); if (k === 'h0' || k === 'h1') { G.help[+k[1]] = v; store.set('hejkal-pomocnici', G.help); sfx(HELP[v].s); dirty = true; save(); } if (k === 'hard') { G.set.hard = +v; store.set('hejkal-nastaveni', G.set); dirty = true; }
    panel(); const n = $(`[data-a="${a}"]`); if (n) n.focus();
  };
  $('.addbot').onclick = () => { unlock(); setBot(botIn() ? -1 : team(0).length <= team(1).length ? 0 : 1); };
  // ---------- hlavní smyčka ----------
  let last = performance.now(), frames = 0, fsum = 0;
  let lastFl = 0;
  function logic() {
    const now = performance.now(), dt = Math.min(1500, now - last) * speed; last = now;
    honicka(G.ph === 'run' && !G.paused, (G.dur - G.left) / 1000, 'honicka.mp3?v=' + VERSION); if (G.ph === 'day' && !G.paused) checkFull(); bot(dt); if (G.ph === 'wheel' && !G.paused) { const w = G.out.wheel; if (w && !w.on && G.left - dt <= SPIN) spin(); if (w && w.on && !w.done && G.left < 3900) wheelDone(); } if (nelim() && !G.paused && G.left > 3000) G.slo = (G.slo || 0) + dt; else if (!G.paused && G.dur && G.left > 0) { G.left -= dt; if (G.left <= 0) { G.left = 0; next(); } }
    if (now - lastFl > 700) { lastFl = now; flame(G.ph === 'run' ? 0 : G.ph === 'lobby' ? 0.45 : clamp((G.T[0].fire + G.T[1].fire) / 150, 0.12, 1)); }
    hud(); spici(); flush(now); if (now - lastPing > 3000) { lastPing = now; if (G.ph !== 'lobby') save(); else { players().filter((p) => !p.bot && p.seen && Date.now() - p.seen > 40000).forEach((p) => { delete G.P[p.id]; dirty = true; }); save(); } }
  }
  function frame(t) {
    requestAnimationFrame(frame); if (document.hidden) return; const a = performance.now(); logic(); scene(t); fsum += performance.now() - a; if (++frames === 90) { if (fsum / 90 > 42 && slow < 3) { slow++; q *= 0.84; build(); } frames = 0; fsum = 0; }
  }
  setInterval(() => { if (document.hidden) logic(); }, 400);
  const wake = async () => { try { if (navigator.wakeLock && !document.hidden) await navigator.wakeLock.request('screen'); } catch (e) { /* nejde */ } }; document.addEventListener('visibilitychange', wake); wake();
  const full = () => { unlock(); wake(); setTimeout(warm, 400); const d = document.documentElement, f = d.requestFullscreen || d.webkitRequestFullscreen; if (f && !document.fullscreenElement) { try { const r = f.call(d); if (r && r.catch) r.catch(() => {}); } catch (e) { /* televize to neumí */ } } $('.snd').hidden = true; };
  $('.snd').onclick = full; $('.go').onclick = () => { unlock(); setTimeout(warm, 400); if (G.ph === 'lobby' || G.ph === 'end') begin(); };
  autoUnlock(); unlock(); /* když to prohlížeč dovolí, hraje i bez ťuknutí */ const t0 = Date.now(), zvukNejde = !(window.AudioContext || window.webkitAudioContext); setInterval(() => { const e = $('.ticho'), je = !running() && !zvukNejde && snd.v > 0 && Date.now() - t0 > 2500 && $('.veil:not(.v2)').hidden; if (!running()) unlock(); if (e.hidden === je) { e.hidden = !je; dirty = true; } if (running()) $('.snd').hidden = $('.snd').hidden || !!document.fullscreenElement; }, 1500); addEventListener('keydown', () => { if (running()) $('.snd').hidden = true; });
  if (!Array.isArray(G.help)) G.help = ['sova', 'mia']; if (!G.fx) G.fx = R.noFx(); if (!Array.isArray(G.prd)) G.prd = [0, 0]; G.logs = G.logs || []; G.used = G.used || []; G.full = G.full || [false, false]; G.bezi = G.bezi || [null, null]; G.hits = G.hits || [0, 0]; G.ran = G.ran || {}; if (!R.denOk(G.set.day)) G.set.day = 75; if ((G.ph === 'zaznam' && !G.zaz) || (G.ph === 'nej' && !G.nej)) G.left = 50; G.saved = G.saved || [0, 0]; G.pn = G.pn || [0, 0]; G.set = { ...fresh().set, ...G.set }; syncBot(); build(); lobby(); draw(); requestAnimationFrame(frame);
  joinRoom(G.code, 'tv', onMsg, (n) => { const e = $('.net'); e.hidden = n > 0; e.textContent = 'Připojuji se k internetu…'; if (n) dirty = true; }).then((x) => { net = x; });
  checkServer(); const peekNew = () => { if (!document.hidden && G.ph === 'lobby' && $('.veil:not(.v2)').hidden) checkServer(); }; setInterval(peekNew, 60000); document.addEventListener('visibilitychange', peekNew); addEventListener('pageshow', (e) => { if (e.persisted) peekNew(); });
  window.__hra = { honickaHraje, get RB() { return RB; }, klip, hod, zvol, bezec, hazec, need: (id) => need1(G.P[id]), stink, checkFull, RV, throwLog, spin, need1, R, openFame, get B() { return B; }, set B(v) { B = v; mini(); }, peek: () => peek && { k: peek.k, u: (performance.now() - peek.t) / 3200 }, V, pause, openSet, setBot, gag, syncBot, get G() { return G; }, go, next, setLeft(v) { G.left = v; }, url, logic };
}
