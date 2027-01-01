import qrcode from 'qrcode-generator';
import { joinRoom } from './net.js';
import * as R from './rules.js';
import * as Art from './art.js';
import { nextQuestion } from './questions.js';
import { sfx, say, unlock, autoUnlock, running, mute, flame, warm } from './sound.js';
const { TEAM, ICON } = Art;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pl = (n, a, b, c) => (n === 1 ? a : n >= 2 && n <= 4 ? b : c);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const LET = 'ABCDEFGHJKLMNPRSTUVXYZ';
const KEY = 'hejkal-televize';
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* nevadí */ } } };
const fresh = () => ({ code: Array.from({ length: 5 }, () => LET[Math.floor(Math.random() * LET.length)]).join(''), ph: 'lobby', left: 0, dur: 0, paused: false, night: 1, set: Object.assign({ nights: 5, day: 75, adv: 1, owl: true, prize: '', secret: false, bot: -1, smart: 1, fun: true }, store.get('hejkal-nastaveni') || {}), T: [{ ...R.START }, { ...R.START }], P: {}, atk: [], out: {}, help: store.get('hejkal-pomocnici') || ['sova', 'sova'] });
const BOT = 'marbi', HELP = { sova: 'Sova', mia: 'Mia' };
const QUIP = { ok: ['To byla hračka!', 'Procesor jede!', 'Mám to!', 'Pípla jsem to!', 'Jsem geniální!'], no: ['Jejda, přehřála jsem se.', 'Hups, špatný drátek!', 'To mi nikdo nenahrál.', 'Bzzz… chybička.', 'Tak to bylo vedle.'], hunt: ['Ááá, sopel!', 'Rychle, než na mě kápne!', 'Zapínám turbo!'], safe: ['Uf, dneska ne!', 'Přikládám, přikládám!'], dawn: ['Nabito na sto procent!', 'Dobré ráno, lidi!'], hungry: ['Mně stačí zásuvka.'], fart: ['To nebyl prd, to byl větrák!', 'Kdo to byl? Já ne!'], hi: ['Ahoj, jsem Marbí!'] };
const pickOne = (a) => a[Math.floor(Math.random() * a.length)];

export function startHost(root, fast) {
  let G = store.get(KEY);
  if (!G || !G.code || !G.at || Date.now() - G.at > 20 * 60000) G = fresh();
  Object.values(G.P).forEach((p) => { p.seen = 0; });
  const speed = fast || 1;
  const url = location.href.split('#')[0].replace(/([?&])(tv|tempo=[^&]*)(&|$)/g, '$1').replace(/[?&]$/, '') + '#' + G.code;
  root.innerHTML = `<canvas id="scene"></canvas>
  <div class="tv">
    <div class="hud t0"></div><div class="hud t1"></div>
    <div class="clock"><b></b><span></span></div>
    <div class="tvl"><h1>Než přijde Hejkal</h1><div class="card"><div class="qr"></div><div class="how"><p class="lead">Naskenujte kód telefonem</p><p>Kdo skenovat nemůže, otevře<br><b class="adr"></b><br>a napíše kód</p><p class="code"></p></div></div><p class="prize"></p><p class="state"></p></div>
    <div class="teamname t0">${TEAM[0].n}</div><div class="teamname t1">${TEAM[1].n}</div>
    <div class="banner" hidden></div><div class="how3" hidden></div>
    <div class="btns"><button class="go" type="button">Začít hru</button><button class="snd" type="button">Zapnout zvuk a celou obrazovku</button></div>
    <p class="ver">Verze 2</p><p class="net" hidden></p>
  </div>`;
  const $ = (s) => root.querySelector(s), cv = $('#scene'), ctx = cv.getContext('2d');
  const qr = qrcode(0, 'M'); qr.addData(url); qr.make(); { const n = qr.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`; $('.qr').innerHTML = `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges" role="img" aria-label="QR kód pro připojení"><path d="${d}" fill="#1b1410"/></svg>`; }
  $('.adr').textContent = url.replace(/^https?:\/\//, '').split('#')[0]; $('.code').textContent = G.code;

  // ---------- hráči ----------
  const players = () => Object.values(G.P), team = (t) => players().filter((p) => p.team === t), online = (p) => p.bot || Date.now() - p.seen < 13000;
  const lead = () => { const on = players().filter((p) => online(p) && !p.bot).sort((a, b) => a.n - b.n); const l = G.P[G.boss]; if (l && online(l)) return l.id; const x = on.find((p) => p.lv === 2) || on[0]; return x ? x.id : null; };
  let dirty = true, lastSend = 0, net = null, lastPing = 0;
  const pub = () => {
    const s = R.scale(players()), over = G.ph === 'end';
    return { t: 's', ph: G.ph, rem: Math.round(G.left / speed), dur: G.dur / speed, pz: G.paused, nt: G.night, set: { ...G.set, prize: !G.set.secret || over ? G.set.prize : '' }, need: s.need, cost: s.cost, atk: G.atk, out: G.out, lead: lead(), help: G.help, T: G.T.map((t) => ({ ...t, fire: Math.round(t.fire) })), P: players().map((p) => ({ id: p.id, nm: p.nm, av: p.av, lv: p.lv, team: p.team, on: online(p), bot: !!p.bot, a: p.a, res: p.res, tot: p.tot || 0 })) };
  };
  const flush = (now) => { if (net && ((dirty && now - lastSend > 220) || now - lastSend > 1500)) { lastSend = now; dirty = false; net.send(pub()); } };
  const save = () => store.set(KEY, { ...G, at: Date.now() });
  function onMsg(m) {
    if (!m || m.t !== 'b' || typeof m.id !== 'string' || !m.me || m.id === BOT) return;
    let p = G.P[m.id]; const now = Date.now(), me = m.me;
    if (!p) { if (players().length >= 8) return; p = G.P[m.id] = { id: m.id.slice(0, 24), n: now, a: 0, res: 'wood', taps: 0, tot: 0, seen: now }; if (m.id.length > 24) { delete G.P[m.id]; return; } sfx('join'); hop[m.id] = 1; dirty = true; }
    if (now - p.seen > 13000) dirty = true;
    p.seen = now;
    const nm = String(me.nm || 'Hráč').slice(0, 12), av = Art.isFigure(me.av) ? me.av : 'liska', lv = clamp(me.lv | 0, 0, 2), tm = me.team ? 1 : 0;
    if (p.nm !== nm || p.av !== av || p.lv !== lv || p.team !== tm) { if (p.nm === undefined || G.ph === 'lobby' || G.ph === 'end') p.team = tm; p.nm = nm; p.av = av; p.lv = lv; dirty = true; }
    for (const e of m.ev || []) if (e.n > p.a) { p.a = e.n; dirty = true; act(p, e); }
  }
  function award(p, x) {
    const s = R.scale(players()), pts = R.YIELD[G.set.adv][p.lv] * s.k[p.team] * x, got = R.gain(G.T[p.team], p.res, pts, s.cost); p.tot = (p.tot || 0) + 1; hop[p.id] = 1;
    if (got === 'saved') { sfx('saved'); float(p, 'heart', 'Zvířátko!'); } else { sfx('ok'); if (!p.bot) float(p, got === 'full' ? 'wood' : p.res, got === 'full' ? 'Oheň je plný' : (x > 1 ? 'Dvojnásob! +' : '+') + Math.round(pts)); }
  }
  // kroky nebo přikládání z jedné zprávy rozložit v čase, ať nezní najednou
  function steps(p, n) { const run = G.atk.includes(p.team); n = Math.min(n, 5); for (let i = 0; i < n; i++) if (run) { p.side = !p.side; sfx('step', p.bot ? 0.35 : 0.6, i * 0.085, p.side); } else if (i % 2 === 0) sfx('log'); }
  function gag(p, k) { const [x, y] = G.ph === 'run' ? chasePos(p) : spot(p); gags.push({ k, x, y, t: performance.now() }); if (gags.length > 6) gags.shift(); sfx('fart', { pech: 'mokry', bobek: 'dlouhy' }[k]); float(p, '', { pech: 'Pechvogel!', bobek: 'Bobek! Fuj!', strach: 'Prd strachy!', ufuk: 'Prd!' }[k]); }
  // ---------- Marbí: občas ví, občas plácne ----------
  const botIn = () => G.P[BOT];
  function syncBot() {
    const t = G.set.bot, p = botIn(); if (t !== 0 && t !== 1) { if (p) { delete G.P[BOT]; dirty = true; } return; }
    if (!p) { if (players().length >= 8) return; G.P[BOT] = { id: BOT, bot: true, n: 9e15, nm: 'Marbí', av: 'marbi', lv: 1, team: t, a: 0, res: 'wood', taps: 0, tot: 0, seen: 0 }; hop[BOT] = 1; sfx('bot'); talk(pickOne(QUIP.hi), 3500); dirty = true; } else if (p.team !== t) { p.team = t; dirty = true; }
  }
  let bub = null, think = null; const talk = (a, ms, q, ok) => { if (botIn()) bub = { a, q, ok, until: performance.now() + ms }; };
  function botDay(p, dt) {
    if (!think) { let q, g = 0; do q = nextQuestion(Math.random() < 0.4 ? 0 : 1); while ((q.show || /největší|nepatří|správně|sloveso|jméno\?/.test(q.q)) && g++ < 30); think = { q, left: (2600 + Math.random() * 2600) * [1.15, 1, 0.9][G.set.smart] }; bub = { q: q.q, a: 'Hmm…', until: Infinity }; return; }
    think.left -= dt; if (think.left > 0) return; if (think.done) { think = null; return; }
    const T = G.T[p.team], O = G.T[1 - p.team], s = R.scale(players()), mate = team(p.team).some((x) => !x.bot && online(x) && x.res === 'food'), acc = clamp([0.48, 0.66, 0.84][G.set.smart] - 0.05 * (T.hp - O.hp), 0.3, 0.93), ok = Math.random() < acc, o = think.q.o, c = ok ? o.find((x) => x.ok) : pickOne(o.filter((x) => !x.ok));
    p.res = T.food < s.need && !(mate && T.food > s.need * 0.4) ? 'food' : T.fire < Math.min(95, O.fire + 8) ? 'wood' : 'track'; dirty = true;
    const pech = ok && G.set.fun && Math.random() < 0.07; talk(pech ? pickOne(QUIP.fart) : pickOne(ok ? QUIP.ok : QUIP.no), 2300, c.t.charAt(0).toUpperCase() + c.t.slice(1) + '!', ok); think = { done: true, left: 2300 };
    if (pech) { p.tot++; gag(p, 'pech'); } else if (ok) award(p, 1); else { R.slip(T, 1); sfx('no'); }
  }
  function botRun(p) {
    if (!p.plan || p.plan.nt !== G.night) p.plan = { nt: G.night, f: [0.72, 0.84, 0.96][G.set.smart] + Math.random() * 0.26, prd: G.set.fun && G.atk.includes(p.team) && Math.random() < 0.4 ? 0.3 + Math.random() * 0.4 : 2 };
    const pr = clamp((1 - G.left / G.dur) * 1.14, 0, 1), c = Math.floor(R.TAPS[1] * p.plan.f * pr); if (c > p.taps) { steps(p, c - p.taps); p.taps = c; dirty = true; } if (pr > p.plan.prd) { p.plan.prd = 2; gag(p, 'strach'); talk(pickOne(QUIP.fart), 2600); }
  }
  function bot(dt) { const p = botIn(); if (!p || G.paused) return; if (G.ph === 'day') botDay(p, dt); else { think = null; if (G.ph === 'run') botRun(p); } }
  function act(p, e) {
    const T = G.T[p.team];
    if (e.k === 'res' && ['wood', 'food', 'track'].includes(e.v)) p.res = e.v;
    if (e.k === 'ok' && G.ph === 'day' && !G.paused) { if (['wood', 'food', 'track'].includes(e.v)) p.res = e.v; award(p, e.x === 2 ? 2 : 1); }
    if (e.k === 'pech' && G.ph === 'day' && !G.paused) { p.tot = (p.tot || 0) + 1; hop[p.id] = 1; gag(p, 'pech'); }
    if (e.k === 'no' && G.ph === 'day' && !G.paused) { R.slip(T, p.lv); sfx('no'); float(p, '', 'Vedle'); }
    if (e.k === 'tap' && G.ph === 'run') { const n = Math.min(e.c | 0, 200) - (p.taps || 0); if (n > 0) { steps(p, n); p.taps += n; } }
    if (e.k === 'fart' && G.ph === 'run') gag(p, e.v === 'bobek' ? 'bobek' : 'strach');
    if (e.k === 'pom' && HELP[e.v] && (G.ph === 'lobby' || G.ph === 'end')) { G.help[p.team] = e.v; store.set('hejkal-pomocnici', G.help); sfx(e.v === 'mia' ? 'mnau' : 'hu'); }
    if (p.id !== lead()) { if (e.k === 'boss' && (G.ph === 'lobby' || G.ph === 'end')) G.boss = p.id; return; }
    if (e.k === 'set' && e.v && G.ph !== 'day') { const v = e.v, q = G.set; if ([3, 5, 7].includes(v.nights)) q.nights = v.nights; if ([45, 75, 120].includes(v.day)) q.day = v.day; if ([0, 1, 2].includes(v.adv)) q.adv = v.adv; if (typeof v.owl === 'boolean') q.owl = v.owl; if (typeof v.fun === 'boolean') q.fun = v.fun; if ([0, 1, 2].includes(v.smart)) q.smart = v.smart; if ([-1, 0, 1].includes(v.bot) && (G.ph === 'lobby' || G.ph === 'end')) { q.bot = v.bot; syncBot(); } if (typeof v.secret === 'boolean') q.secret = v.secret; if (typeof v.prize === 'string') q.prize = v.prize.slice(0, 60); store.set('hejkal-nastaveni', q); lobby(); }
    if (e.k === 'start' && (G.ph === 'lobby' || G.ph === 'end')) begin();
    if (e.k === 'pause' && !['lobby', 'end'].includes(G.ph)) { G.paused = !G.paused; if (!G.paused) G.ban = null; draw(); }
    if (e.k === 'stop') toLobby();
  }
  // ---------- průběh hry ----------
  const ready = () => team(0).length > 0 && team(1).length > 0;
  function begin() { if (!ready()) return; G.T = [{ ...R.START }, { ...R.START }]; G.night = 1; G.paused = false; G.out = {}; G.atk = []; players().forEach((p) => { p.tot = 0; p.taps = 0; p.plan = null; }); go('intro'); }
  function toLobby() { G.ph = 'lobby'; G.left = 0; G.paused = false; G.night = 1; G.T = [{ ...R.START }, { ...R.START }]; G.atk = []; G.out = {}; bub = null; players().filter((p) => !online(p)).forEach((p) => delete G.P[p.id]); dirty = true; save(); lobby(); draw(); }
  function go(ph) {
    G.ph = ph; G.dur = G.left = ph === 'day' ? G.set.day * 1000 : R.DUR[ph] || 0; dirty = true; const s = R.scale(players()), b = botIn(); think = null; if (ph !== 'run') bub = null;
    if (ph === 'day') { sfx('day'); G.atk = []; }
    if (ph === 'dinner') { sfx('dusk'); G.out = { dine: G.T.map((t) => R.dine(t, s.need)) }; const h = [0, 1].filter((t) => !G.out.dine[t]); setTimeout(() => say(h.length === 2 ? 'Oběma táborům kručí v břiše.' : h.length ? TEAM[h[0]].d + ' kručí v břiše.' : 'Všichni jsou najedení.'), 900); }
    if (ph === 'dinner' && b && !G.out.dine[b.team]) talk(pickOne(QUIP.hungry), 4500);
    if (ph === 'hunt') { G.atk = R.prey(G.T); if (b) talk(pickOne(G.atk.includes(b.team) ? QUIP.hunt : QUIP.safe), 4500); sfx('growl'); setTimeout(() => say(G.atk.length === 2 ? 'Oba ohně skoro zhasly. Hejkal jde po všech!' : 'Pozor! Hejkal jde ' + TEAM[G.atk[0]].k + '!'), 1100); }
    if (ph === 'run') { players().forEach((p) => { p.taps = 0; }); say('Utíkejte!'); }
    if (ph === 'after') {
      const loss = [0, 0], sc = [0, 1].map((t) => { const q = team(t).filter((p) => online(p) || p.taps); return q.length ? q.reduce((a, p) => a + Math.min(1, p.taps / R.TAPS[p.lv]), 0) / q.length : 0.5; });
      [0, 1].forEach((t) => { if (G.atk.includes(t)) { loss[t] = R.runLoss(sc[t]); G.T[t].hp = Math.max(0, G.T[t].hp - loss[t]); } else G.T[t].fire = Math.min(100, G.T[t].fire + 12 * sc[t]); });
      G.out = { loss }; const a = G.atk; sfx(a.some((t) => loss[t]) ? 'lose' : 'saved'); if (G.set.fun && a.every((t) => !loss[t])) { G.out.prd = true; setTimeout(() => sfx('fart', 'dlouhy'), 900); } setTimeout(() => say(a.every((t) => !loss[t]) ? 'Utekli jste! Hejkal nikoho nechytil.' : 'Hejkal vás dohonil a osmrkal.'), G.out.prd ? 2200 : 300);
    }
    if (ph === 'dawn') { G.T.forEach((t) => { t.fire = t.fire * 0.45; }); G.out = { gift: G.set.owl ? R.owlGift(G.T) : null }; G.atk = []; if (G.out.gift) { const h = G.help[G.out.gift.t]; setTimeout(() => sfx(h === 'mia' ? 'mnau' : 'hu'), 500); if (h === 'mia') setTimeout(() => sfx('mnau', 0.55), 3000); } if (b) talk(pickOne(QUIP.dawn), 3500); }
    if (ph === 'end') { const w = R.winner(G.T); G.out = { win: w }; G.atk = []; sfx('win'); conf = null; setTimeout(() => say(w === 2 ? 'Remíza! Vyhráváte všichni.' : 'Vyhrávají ' + TEAM[w].n + '!' + (G.set.prize ? ' Výhra je: ' + G.set.prize : '')), 1500); }
    save(); draw();
  }
  const dead = () => G.T.some((t) => t.hp <= 0);
  function next() {
    const n = { intro: 'day', day: 'dinner', hunt: 'run', run: 'after', dinner: dead() ? 'end' : 'hunt', after: dead() || G.night >= G.set.nights ? 'end' : 'dawn' }[G.ph];
    if (G.ph === 'dawn') { G.night++; return go('day'); } if (n) go(n);
  }
  // ---------- texty přes obraz ----------
  const ban = (h, p, cls) => { const b = $('.banner'); b.hidden = !h; b.className = 'banner ' + (cls || ''); b.innerHTML = h ? `<h2>${h}</h2>${p ? `<p>${p}</p>` : ''}` : ''; };
  const srd = (n) => `${n} ${pl(n, 'srdíčko', 'srdíčka', 'srdíček')}`;
  function draw() {
    const o = G.out, ph = G.ph; root.dataset.ph = ph; $('.how3').hidden = ph !== 'intro'; $('.tvl').hidden = ph !== 'lobby'; 
    if (ph === 'intro') $('.how3').innerHTML = `<h2>Přežijte ${G.set.nights} ${pl(G.set.nights, 'noc', 'noci', 'nocí')}</h2><div>${[['wood', 'Dřevo', 'Kdo má menší oheň, za tím přijde Hejkal.'], ['food', 'Jídlo', 'Když je ho málo, přijdete o srdíčko.'], ['track', 'Zvířátka', 'Zachráněné zvířátko je srdíčko navíc.']].map(([i, a, b]) => `<section class="${i}">${ICON[i]}<h3>${a}</h3><p>${b}</p></section>`).join('')}</div>`;
    if (G.paused) return ban('Pauza', 'Pokračuje vedoucí hry na svém telefonu');
    if (ph === 'dinner') return ban('Večeře', [0, 1].map((t) => `<span class="c${t}">${TEAM[t].n}</span> ${o.dine[t] ? 'mají plná bříška' : 'mají hlad, srdíčko je pryč'}`).join('<br>'));
    if (ph === 'hunt') return ban(G.atk.length === 2 ? 'Hejkal jde po všech!' : `Hejkal jde ${TEAM[G.atk[0]].k}!`, G.atk.length === 2 ? 'Oba ohně skoro zhasly' : 'Mají menší oheň. Připravte palce!', 'top');
    if (ph === 'run') return ban('Utíkejte!', G.atk.length === 2 ? 'Střídejte levou a pravou' : `${TEAM[G.atk[0]].n} střídají levou a pravou, ${TEAM[1 - G.atk[0]].n} přikládají`, 'top');
    if (ph === 'after') return ban(G.atk.every((t) => !o.loss[t]) ? 'Utekli!' : 'Hejkal je dohonil', G.atk.map((t) => `<span class="c${t}">${TEAM[t].n}</span> ${o.loss[t] ? 'ztrácejí ' + srd(o.loss[t]) + ' a jsou celí od soplu' : 'neztratili nic'}`).join('<br>') + (o.prd ? '<br>Hejkal si vzteky prdl' : ''), 'top');
    if (ph === 'dawn') return ban('Ráno', o.gift ? `${HELP[G.help[o.gift.t]]} přinesla <span class="c${o.gift.t}">${TEAM[o.gift.t].d}</span> dřevo a borůvky` : 'Oba tábory začínají znovu sbírat', 'top');
    if (ph === 'end') { const w = o.win; return ban(w === 2 ? 'Remíza!' : `Vyhrávají <span class="c${w}">${TEAM[w].n}</span>!`, `${srd(G.T[w === 1 ? 1 : 0].hp)} proti ${G.T[w === 1 ? 0 : 1].hp}` + (G.set.prize ? `<strong class="won">${ICON.gift}<span>${esc(G.set.prize)}</span></strong>` : '') + '<small>Další hru spustí vedoucí na svém telefonu</small>', 'end'); }
    ban('');
  }
  function lobby() { const s = G.set; $('.prize').hidden = !(s.prize || s.secret); $('.prize').innerHTML = ICON.gift + `<span>${s.secret ? 'Hraje se o tajnou výhru' : 'Hraje se o: ' + esc(s.prize)}</span>`; }
  const hudHTML = ['', '']; let lastClock = '';
  function hud() {
    const s = R.scale(players());
    G.T.forEach((t, i) => {
      const h = `<h3>${TEAM[i].n}</h3><div class="hearts">${ICON.heart.repeat(t.hp)}${t.hp ? '' : 'bez srdíček'}</div><div class="m"><i>${ICON.fire}</i><div class="bar fire"><b style="width:${Math.round(t.fire)}%"></b></div></div><div class="m"><i>${ICON.food}</i><div class="bar food${t.food >= s.need ? ' ok' : ''}"><b style="width:${Math.min(100, Math.round(100 * t.food / s.need))}%"></b></div></div><div class="m"><i class="tr">${ICON.track}</i><div class="bar track"><b style="width:${Math.round(100 * t.anp / s.cost)}%"></b></div></div>`;
      if (h !== hudHTML[i]) { hudHTML[i] = h; $('.hud.t' + i).innerHTML = h; }
    });
    const sec = Math.ceil(G.left / 1000), a = G.ph === 'day' ? `Den ${G.night} z ${G.set.nights}` : G.ph === 'intro' || G.ph === 'end' || G.ph === 'lobby' ? '' : G.ph === 'dawn' ? '' : `Noc ${G.night} z ${G.set.nights}`, b = G.ph === 'day' || G.ph === 'run' ? sec : '';
    if (a + b !== lastClock) { if (b && b <= 5 && G.ph === 'day' && !G.paused) sfx('tick'); lastClock = a + b; $('.clock b').textContent = a; $('.clock span').textContent = b; $('.clock').classList.toggle('hot', b !== '' && b <= 10 && G.ph === 'day'); }
    if (G.ph === 'lobby') { const n = players().filter((p) => online(p) && !p.bot).length, e = [0, 1].filter((t) => !team(t).length); const L = G.P[lead()]; $('.state').textContent = !n ? 'Zatím nikdo není u ohně' : e.length ? `${TEAM[e[0]].n} ještě nikoho nemají. Vedoucí jim může přidat Marbí.` : `Hru spustí ${L ? L.nm : 'vedoucí'} na svém telefonu`; }
    $('.go').hidden = !((G.ph === 'lobby' || G.ph === 'end') && ready()); $('.btns').hidden = !['lobby', 'intro', 'end'].includes(G.ph);
  }
  // ---------- obraz ----------
  const hop = {}, floats = [], gags = []; let conf = null, k = 1, L = null, spr = {}, night = 1, W = 1600, H = 900;
  const img = {}; for (const n of ['wood', 'food', 'track', 'heart', 'ptak']) { const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(ICON[n].replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" ').replace(/currentColor/g, '#fff3d6')); img[n] = i; }
  const FX = [330, 1270], FY = 796, SL = [-132, 132, -236, 236];
  const spot = (p) => { const i = team(p.team).sort((a, b) => a.n - b.n).indexOf(p); return [FX[p.team] + (p.team ? -1 : 1) * -SL[i % 4], FY + 26 + (i > 1 ? -46 : 0)]; };
  function float(p, icon, txt) { const [x, y] = spot(p); floats.push({ x: G.ph === 'run' ? chasePos(p)[0] : x, y: G.ph === 'run' ? 545 : y - (Art.PEOPLE[p.av] || p.bot ? 205 : 170), icon, txt, t: performance.now(), c: icon ? '#fff3d6' : '#ffc2b8' }); if (floats.length > 14) floats.shift(); }
  const sprite = (p, sc) => { const id = p.av + p.team + (sc ? 's' : ''); if (!spr[id]) { const c = Art.canvas(200 * k, 230 * k), x = c.getContext('2d'); x.scale(k * 1.35, k * 1.35); x.translate(74, 160); Art.drawFigure(x, p.av, p.team, sc); spr[id] = c; } return spr[id]; };
  function build() {
    const fw = innerWidth, fh = innerHeight, f = Math.min(fw / 1600, fh / 900); root.style.setProperty('--u', f * 20 + 'px');
    const cw = Math.round(1600 * f), ch = Math.round(900 * f); cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
    const nk = Math.min(1.25, (cw * Math.min(2, devicePixelRatio || 1)) / 1600) * q; if (L && Math.abs(nk - k) < 0.02) return; k = nk; spr = {};
    cv.width = Math.round(1600 * k); cv.height = Math.round(900 * k);
    L = { sky: [Art.paintSky(k, 0), Art.paintSky(k, 1)], wood: [Art.paintForest(k, 0), Art.paintForest(k, 1)], run: Art.paintRunStrip(k * 0.8), hej: Art.hejkalSprite(Math.min(1, k)), glow: Art.glowSprite('255,150,50') };
  }
  let q = 1, slow = 0, rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 150); });
  const label = (txt, x, y, col, size = 24) => { ctx.font = `900 ${size}px Nunito, sans-serif`; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(12,22,30,.8)'; ctx.strokeText(txt, x, y); ctx.fillStyle = col; ctx.fillText(txt, x, y); };
  const hejkal = (x, y, s, t, grab) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s * (1 + Math.sin(t / 300) * 0.018)); Art.hejkalArms(ctx, t, grab); ctx.drawImage(L.hej, -260, -610, 520, 620); const u = Art.drawSnot(ctx, t, G.ph === 'run' ? -0.75 : 0); if (u > 0.8 && snif < 0.8 && grab > 0.5) sfx('sniff'); snif = u; ctx.restore(); };
  let snif = 0;
  const chasePos = (p) => [1010 + Math.max(0, players().filter((x) => G.atk.includes(x.team)).indexOf(p)) * 130, 850];
  function bubble(x, y) { // co si Marbí myslí
    if (!bub || performance.now() > bub.until) return; const wrap = (txt, f) => { ctx.font = f; const out = []; let l = ''; for (const w of txt.split(' ')) { const n = l ? l + ' ' + w : w; if (l && ctx.measureText(n).width > 270) { out.push([l, f]); l = w; } else l = n; } out.push([l, f]); return out; };
    const F1 = '700 21px Nunito, sans-serif', F2 = '900 30px Grandstander, sans-serif', ls = bub.ok === undefined ? (bub.q ? wrap(bub.q, F1).concat(wrap(bub.a, F2)) : wrap(bub.a, '900 24px Nunito, sans-serif')) : wrap(bub.q, F2).concat(wrap(bub.a, F1));
    let w = 120; for (const [l, f] of ls) { ctx.font = f; w = Math.max(w, ctx.measureText(l).width); } w += 40; const h = ls.length * 32 + 24, bx = clamp(x - w / 2, 24, 1576 - w), by = y - h;
    ctx.fillStyle = bub.ok === undefined ? '#fff3d6' : bub.ok ? '#c4f0ad' : '#ffc9bd'; ctx.beginPath(); const r = 18; ctx.moveTo(bx + r, by); ctx.arcTo(bx + w, by, bx + w, by + h, r); ctx.arcTo(bx + w, by + h, bx, by + h, r); ctx.lineTo(x + 14, by + h); ctx.lineTo(x, by + h + 20); ctx.lineTo(x - 14, by + h); ctx.arcTo(bx, by + h, bx, by, r); ctx.arcTo(bx, by, bx + w, by, r); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2b1a12'; ctx.textAlign = 'center'; ls.forEach(([l, f], i) => { ctx.font = f; ctx.fillText(l, bx + w / 2, by + 38 + i * 32); });
  }
  function drawGags() {
    for (let i = gags.length - 1; i >= 0; i--) {
      const g = gags[i], u = (performance.now() - g.t) / 2200; if (u > 1) { gags.splice(i, 1); continue; } ctx.save(); ctx.translate(g.x + (g.k === 'pech' ? 34 : -40), g.y - 50); ctx.scale(1.5, 1.5); Art.drawPuff(ctx, Math.min(1, u * 1.25)); ctx.restore();
      if (g.k === 'bobek') { ctx.save(); ctx.translate(g.x - u * 1364, 868); Art.drawPoop(ctx, 1, performance.now()); ctx.restore(); }
      if (g.k === 'pech' && img.ptak.complete) { const bx = g.x - 260 + u * 520, by = g.y - 395 + Math.sin(u * 15) * 16; ctx.drawImage(img.ptak, bx - 62, by - 62, 124, 124); if (u > 0.3) { ctx.beginPath(); ctx.ellipse(g.x - 90 + u * 30, Math.min(g.y + 4, by + 60 + (u - 0.3) * 900), 8, 12, 0, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); } }
    }
  }
  function helper(t, i) { // sova nebo Mia sedí vedle stanu
    if ((G.ph === 'hunt' || G.ph === 'after') && G.atk.includes(i)) return; if (G.ph === 'dawn' && G.out.gift && G.out.gift.t === i) return;
    const x = i ? 1026 : 574, hp = Math.max(0, Math.sin(t / 900 + i * 2) - 0.96) * 200; ctx.save(); ctx.translate(x, 752 - hp); ctx.scale(i ? -0.84 : 0.84, 0.84); if (G.help[i] === 'mia') Art.drawMia(ctx, null, t + i * 900); else Art.drawAnimal(ctx, 'sova', i); ctx.restore();
  }
  function camp(t, i) {
    const T = G.ph === 'lobby' ? { fire: team(i).length ? 55 : 22 } : G.T[i], gone = G.ph === 'after' && G.atk.includes(i) && false;
    Art.drawFire(ctx, FX[i], FY, T.fire, t + i * 777, L.glow, night > 0.4);
    for (const p of team(i)) {
      const [x, y] = spot(p), on = online(p), h = hop[p.id] || 0; if (h) hop[p.id] = Math.max(0, h - 0.045);
      const j = Math.abs(Math.sin(h * Math.PI * 2)) * 46 * h, br = 1 + Math.sin(t / 420 + x) * 0.012, sc = G.ph === 'hunt' && G.atk.includes(i);
      ctx.globalAlpha = on ? 1 : 0.45; ctx.save(); ctx.translate(x + (sc ? Math.sin(t / 30) * 2.5 : 0), y - j); ctx.scale(1, br); ctx.drawImage(sprite(p, sc), -100, -216, 200, 230); ctx.restore();
      label(p.nm + (on ? '' : ' (spí)'), x, y + 34, '#fff3d6'); ctx.globalAlpha = 1;
      if (G.ph === 'day' && on && img[p.res].complete) { ctx.beginPath(); ctx.arc(x + 76, y - 62, 25, 0, 7); ctx.fillStyle = TEAM[i].dk; ctx.fill(); ctx.drawImage(img[p.res], x + 58, y - 80, 36, 36); }
    }
    return gone;
  }
  function scene(t) {
    const pr = G.dur ? 1 - G.left / G.dur : 0, dayish = { day: 0, intro: 0, dawn: 0 }[G.ph]; let goal = dayish === 0 ? 0 : 1; if (G.ph === 'day') goal = ease((pr - 0.82) / 0.18) * 0.55;
    night += clamp(goal - night, -0.016, 0.016); ctx.setTransform(k, 0, 0, k, 0, 0);
    if (G.ph === 'run') return chase(t, pr);
    const two = (a, x, y) => { if (night < 0.99) ctx.drawImage(a[0], x, y, W, H); if (night > 0.01) { ctx.globalAlpha = night; ctx.drawImage(a[1], x, y, W, H); ctx.globalAlpha = 1; } };
    two(L.sky, 0, 0);
    const moon = ['day'].includes(G.ph) ? null : 1, a = G.ph === 'day' ? pr : 0.5, sx = 480 + 640 * a, sy = 330 - Math.sin(Math.PI * a) * 130 + (G.ph === 'day' ? ease((a - 0.85) / 0.15) * 190 : 0);
    if (G.ph === 'day' || night < 0.5) { const x = G.ph === 'day' ? sx : 480, y = G.ph === 'day' ? sy : 330; ctx.globalAlpha = 0.5; ctx.drawImage(L.glow, x - 170, y - 170, 340, 340); ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(x, y, 52, 0, 7); ctx.fillStyle = a > 0.8 && G.ph === 'day' ? '#ff9a4a' : '#ffd964'; ctx.fill(); }
    if (moon && night > 0.5) { const mx = G.ph === 'lobby' ? 1350 : 1090, my = 290; ctx.globalAlpha = (night - 0.5) * 2; ctx.beginPath(); ctx.arc(mx, my, 54, 0, 7); ctx.fillStyle = '#fff0c4'; ctx.fill(); ctx.fillStyle = '#e6d3a0'; for (const [u, v, r] of [[-16, -12, 11], [18, 8, 8], [-4, 24, 7]]) { ctx.beginPath(); ctx.arc(mx + u, my + v, r, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
    two(L.wood, 0, 0);
    const eyes = (x, y, s, al) => { const b = Math.sin(t / 900) > 0.97 ? 0.1 : 1; ctx.globalAlpha = al; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + d * 17 * s, y, 9 * s, 10 * s * b, 0, 0, 7); ctx.fillStyle = '#ffe06a'; ctx.fill(); ctx.beginPath(); ctx.ellipse(x + d * 15 * s, y, 3 * s, 4 * s * b, 0, 0, 7); ctx.fillStyle = '#20180a'; ctx.fill(); } ctx.globalAlpha = 1; };
    if (G.ph === 'dinner') eyes(800 + Math.sin(t / 700) * 12, 540, 1.1, ease(pr * 2));
    const hunt = G.ph === 'hunt' || G.ph === 'after';
    if (hunt) { const e = G.ph === 'hunt' ? ease(pr * 1.25) : 1 - ease(pr * 1.6), tx = G.atk.length === 2 ? 800 : FX[G.atk[0]] + (G.atk[0] ? -215 : 215); if (e > 0.02) hejkal(800 + (tx - 800) * ease(e * 1.2), 640 + 130 * e, 0.28 + 0.62 * e, t, e); }
    helper(t, 0); helper(t, 1); camp(t, 0); camp(t, 1); { const b = botIn(); if (b) { const [x, y] = spot(b); bubble(x, y - 212); } } drawGags();
    pops();
    if (G.ph === 'dawn' && G.out.gift) (G.help[G.out.gift.t] === 'mia' ? mia : owl)(t, pr, FX[G.out.gift.t]);
    if (G.ph === 'end') confetti(t);
  }
  function pops() {
    for (let i = floats.length - 1; i >= 0; i--) { const f = floats[i], u = (performance.now() - f.t) / 1300; if (u > 1) { floats.splice(i, 1); continue; } ctx.globalAlpha = 1 - u ** 3; const y = f.y - u * 90; if (f.icon && img[f.icon].complete) ctx.drawImage(img[f.icon], f.x - 26, y - 78, 52, 52); label(f.txt, f.x, y, f.c, 30); ctx.globalAlpha = 1; }
  }
  function mia(t, pr, x) { const e = ease(pr * 1.7), i = G.out.gift.t, X = 800 + ((i ? 1026 : 574) - 800) * e, Y = 640 + 150 * e, j = e < 0.99 ? Math.abs(Math.sin(t / 130)) * 34 * (0.5 + e) : 0, k2 = 0.7 + 0.75 * e; ctx.save(); ctx.translate(X, Y - j); ctx.scale(i ? -k2 : k2, k2); ctx.rotate(j / 500); Art.drawMia(ctx, TEAM[i], t, true); ctx.drawImage(img.food, 22, -48, 40, 40); ctx.restore(); if (e > 0.98) label('Mňau!', X, Y - 200, '#fff3d6', 40); return x; }
  function owl(t, pr, x) { const e = ease(pr * 1.8), X = 800 + (x - 800) * e, Y = 200 + 380 * e; ctx.save(); ctx.translate(X, Y); const fl = Math.sin(t / 80) * 0.5; for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 26, -50); ctx.rotate(s * (0.2 + fl)); ctx.beginPath(); ctx.ellipse(s * 52, 0, 62, 20, 0, 0, 7); ctx.fillStyle = '#6e4d33'; ctx.fill(); ctx.restore(); } ctx.scale(1.1, 1.1); Art.drawAnimal(ctx, 'sova', G.out.gift.t); ctx.drawImage(img.wood, -58, -14, 56, 56); ctx.drawImage(img.food, 4, -14, 56, 56); ctx.restore(); }
  function chase(t, pr) {
    ctx.drawImage(L.sky[1], 0, 0, W, H); const run = (sp) => -((t * sp) % 1600);
    ctx.globalAlpha = 0.55; ctx.drawImage(L.run, run(0.1), 120, W, 620); ctx.drawImage(L.run, run(0.1) + 1600, 120, W, 620); ctx.globalAlpha = 1;
    ctx.drawImage(L.run, run(0.34), 190, W, 620); ctx.drawImage(L.run, run(0.34) + 1599, 190, W, 620);
    ctx.fillStyle = '#1b3b38'; ctx.fillRect(0, 740, W, 160); ctx.fillStyle = '#2b5650'; ctx.fillRect(0, 740, W, 12); ctx.fillStyle = '#48625a'; ctx.fillRect(0, 800, W, 62);
    ctx.fillStyle = '#35504a'; for (let i = 0; i < 9; i++) { const x = ((i * 200 - t * 0.62) % 1800 + 1800) % 1800 - 100; ctx.beginPath(); ctx.ellipse(x, 826 + (i % 3) * 10, 44, 6, 0, 0, 7); ctx.fill(); }
    const rs = players().filter((p) => G.atk.includes(p.team)), s = rs.length ? rs.reduce((a, p) => a + Math.min(1, (p.taps || 0) / R.TAPS[p.lv]), 0) / rs.length : 0, want = clamp(pr * 1.05, 0, 1), gap = clamp(300 + (s - want) * 520, 150, 560); chase.g = (chase.g || 330) + (gap - (chase.g || 330)) * 0.06;
    const fx = 1010, hx = fx - 90 - chase.g - (rs.length > 2 ? 90 : 0); hejkal(hx, 852 + Math.abs(Math.sin(t / 150)) * -18, 0.86, t, 1);
    rs.forEach((p, i) => { const x = fx + i * 130, y = 850 - Math.abs(Math.sin(t / 110 + i)) * 42; ctx.save(); ctx.translate(x, y); ctx.rotate(0.1 + Math.sin(t / 110 + i) * 0.05); ctx.drawImage(sprite(p, true), -100, -216, 200, 230); ctx.restore(); label(p.nm, x, 886, '#fff3d6'); const w = Math.min(1, (p.taps || 0) / R.TAPS[p.lv]); ctx.fillStyle = 'rgba(8,18,24,.75)'; ctx.fillRect(x - 50, 570, 100, 16); ctx.fillStyle = w >= 1 ? '#8fe07a' : '#ffc24a'; ctx.fillRect(x - 47, 573, 94 * w, 10); if (p.bot) bubble(x, 560); }); drawGags(); pops();
  }
  function confetti(t) {
    if (!conf) conf = Array.from({ length: 90 }, () => ({ x: Math.random() * 1600, y: -Math.random() * 900, v: 2 + Math.random() * 3, r: Math.random() * 6, c: ['#ffd964', '#ff7a1c', '#7cc0ff', '#ff9a8f', '#8fe07a', '#fff3d6'][Math.floor(Math.random() * 6)] }));
    for (const c of conf) { c.y += c.v; if (c.y > 920) c.y = -20; ctx.save(); ctx.translate(c.x + Math.sin(t / 500 + c.r) * 24, c.y); ctx.rotate(t / 400 + c.r); ctx.fillStyle = c.c; ctx.fillRect(-7, -4, 14, 8); ctx.restore(); }
  }
  // ---------- hlavní smyčka ----------
  let last = performance.now(), frames = 0, fsum = 0;
  let lastFl = 0;
  function logic() {
    const now = performance.now(), dt = Math.min(1500, now - last) * speed; last = now;
    bot(dt); if (!G.paused && G.dur && G.left > 0) { G.left -= dt; if (G.left <= 0) { G.left = 0; next(); } }
    if (now - lastFl > 700) { lastFl = now; flame(G.ph === 'run' ? 0 : G.ph === 'lobby' ? 0.45 : clamp((G.T[0].fire + G.T[1].fire) / 150, 0.12, 1)); }
    hud(); flush(now); if (now - lastPing > 3000) { lastPing = now; if (G.ph !== 'lobby') save(); else { players().filter((p) => !p.bot && p.seen && Date.now() - p.seen > 40000).forEach((p) => { delete G.P[p.id]; dirty = true; }); save(); } }
  }
  function frame(t) {
    requestAnimationFrame(frame); if (document.hidden) return; const a = performance.now(); logic(); scene(t); fsum += performance.now() - a; if (++frames === 90) { if (fsum / 90 > 30 && slow < 2) { slow++; q *= 0.72; build(); } frames = 0; fsum = 0; }
  }
  setInterval(() => { if (document.hidden) logic(); }, 400);
  const wake = async () => { try { if (navigator.wakeLock && !document.hidden) await navigator.wakeLock.request('screen'); } catch (e) { /* nejde */ } }; document.addEventListener('visibilitychange', wake); wake();
  const full = () => { unlock(); wake(); setTimeout(warm, 400); const d = document.documentElement, f = d.requestFullscreen || d.webkitRequestFullscreen; if (f && !document.fullscreenElement) { try { const r = f.call(d); if (r && r.catch) r.catch(() => {}); } catch (e) { /* televize to neumí */ } } $('.snd').hidden = true; };
  $('.snd').onclick = full; $('.go').onclick = () => { unlock(); setTimeout(warm, 400); if (G.ph === 'lobby' || G.ph === 'end') begin(); };
  autoUnlock(); addEventListener('keydown', () => { if (running()) $('.snd').hidden = true; });
  if (!Array.isArray(G.help)) G.help = ['sova', 'sova']; G.set = { ...fresh().set, ...G.set }; syncBot(); build(); lobby(); draw(); requestAnimationFrame(frame);
  joinRoom(G.code, 'tv', onMsg, (n) => { const e = $('.net'); e.hidden = n > 0; e.textContent = 'Připojuji se k internetu…'; if (n) dirty = true; }).then((x) => { net = x; });
  window.__hra = { gag, syncBot, get G() { return G; }, go, next, setLeft(v) { G.left = v; }, url, mute, logic };
}
