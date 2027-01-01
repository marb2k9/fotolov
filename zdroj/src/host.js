import qrcode from 'qrcode-generator';
import { joinRoom } from './net.js';
import * as R from './rules.js';
import * as Art from './art.js';
import { sfx, say, unlock, running, mute, fireNoise } from './sound.js';
const { TEAM, ICON } = Art;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pl = (n, a, b, c) => (n === 1 ? a : n >= 2 && n <= 4 ? b : c);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const LET = 'ABCDEFGHJKLMNPRSTUVXYZ';
const KEY = 'hejkal-televize';
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* nevadí */ } } };
const fresh = () => ({ code: Array.from({ length: 5 }, () => LET[Math.floor(Math.random() * LET.length)]).join(''), ph: 'lobby', left: 0, dur: 0, paused: false, night: 1, set: Object.assign({ nights: 5, day: 75, adv: 1, owl: true, prize: '', secret: false }, store.get('hejkal-nastaveni') || {}), T: [{ ...R.START }, { ...R.START }], P: {}, atk: [], out: {} });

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
    <p class="net" hidden></p>
  </div>`;
  const $ = (s) => root.querySelector(s), cv = $('#scene'), ctx = cv.getContext('2d');
  const qr = qrcode(0, 'M'); qr.addData(url); qr.make(); { const n = qr.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`; $('.qr').innerHTML = `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges" role="img" aria-label="QR kód pro připojení"><path d="${d}" fill="#1b1410"/></svg>`; }
  $('.adr').textContent = url.replace(/^https?:\/\//, '').split('#')[0]; $('.code').textContent = G.code;

  // ---------- hráči ----------
  const players = () => Object.values(G.P), team = (t) => players().filter((p) => p.team === t), online = (p) => Date.now() - p.seen < 13000;
  const lead = () => { const on = players().filter(online).sort((a, b) => a.n - b.n); const l = G.P[G.boss]; if (l && online(l)) return l.id; const x = on.find((p) => p.lv === 2) || on[0]; return x ? x.id : null; };
  let dirty = true, lastSend = 0, net = null, lastPing = 0;
  const pub = () => {
    const s = R.scale(players()), over = G.ph === 'end';
    return { t: 's', ph: G.ph, rem: Math.round(G.left / speed), dur: G.dur / speed, pz: G.paused, nt: G.night, set: { ...G.set, prize: !G.set.secret || over ? G.set.prize : '' }, need: s.need, cost: s.cost, atk: G.atk, out: G.out, lead: lead(), T: G.T.map((t) => ({ ...t, fire: Math.round(t.fire) })), P: players().map((p) => ({ id: p.id, nm: p.nm, av: p.av, lv: p.lv, team: p.team, on: online(p), a: p.a, res: p.res, tot: p.tot || 0 })) };
  };
  const flush = (now) => { if (net && ((dirty && now - lastSend > 220) || now - lastSend > 1500)) { lastSend = now; dirty = false; net.send(pub()); } };
  const save = () => store.set(KEY, { ...G, at: Date.now() });
  function onMsg(m) {
    if (!m || m.t !== 'b' || typeof m.id !== 'string' || !m.me) return;
    let p = G.P[m.id]; const now = Date.now(), me = m.me;
    if (!p) { if (players().length >= 8) return; p = G.P[m.id] = { id: m.id.slice(0, 24), n: now, a: 0, res: 'wood', taps: 0, tot: 0, seen: now }; if (m.id.length > 24) { delete G.P[m.id]; return; } sfx('join'); hop[m.id] = 1; dirty = true; }
    if (now - p.seen > 13000) dirty = true;
    p.seen = now;
    const nm = String(me.nm || 'Hráč').slice(0, 12), av = Art.isFigure(me.av) ? me.av : 'liska', lv = clamp(me.lv | 0, 0, 2), tm = me.team ? 1 : 0;
    if (p.nm !== nm || p.av !== av || p.lv !== lv || p.team !== tm) { if (p.nm === undefined || G.ph === 'lobby' || G.ph === 'end') p.team = tm; p.nm = nm; p.av = av; p.lv = lv; dirty = true; }
    for (const e of m.ev || []) if (e.n > p.a) { p.a = e.n; dirty = true; act(p, e); }
  }
  function act(p, e) {
    const s = R.scale(players()), T = G.T[p.team];
    if (e.k === 'res' && ['wood', 'food', 'track'].includes(e.v)) p.res = e.v;
    if (e.k === 'ok' && G.ph === 'day' && !G.paused) {
      if (['wood', 'food', 'track'].includes(e.v)) p.res = e.v;
      const pts = R.YIELD[G.set.adv][p.lv] * s.k[p.team], got = R.gain(T, p.res, pts, s.cost); p.tot = (p.tot || 0) + 1; hop[p.id] = 1;
      if (got === 'saved') { sfx('saved'); float(p, 'heart', 'Zvířátko!'); } else { sfx('ok'); float(p, got === 'full' ? 'wood' : p.res, got === 'full' ? 'Oheň je plný' : '+' + Math.round(pts)); }
    }
    if (e.k === 'no' && G.ph === 'day' && !G.paused) { R.slip(T, p.lv); sfx('no'); float(p, '', 'Vedle'); }
    if (e.k === 'tap' && G.ph === 'run') { if (e.c > (p.taps || 0)) { p.taps = Math.min(e.c, 200); if (G.atk.includes(p.team)) sfx('step'); } }
    if (p.id !== lead()) { if (e.k === 'boss' && (G.ph === 'lobby' || G.ph === 'end')) G.boss = p.id; return; }
    if (e.k === 'set' && e.v && G.ph !== 'day') { const v = e.v, q = G.set; if ([3, 5, 7].includes(v.nights)) q.nights = v.nights; if ([45, 75, 120].includes(v.day)) q.day = v.day; if ([0, 1, 2].includes(v.adv)) q.adv = v.adv; if (typeof v.owl === 'boolean') q.owl = v.owl; if (typeof v.secret === 'boolean') q.secret = v.secret; if (typeof v.prize === 'string') q.prize = v.prize.slice(0, 60); store.set('hejkal-nastaveni', q); lobby(); }
    if (e.k === 'start' && (G.ph === 'lobby' || G.ph === 'end')) begin();
    if (e.k === 'pause' && !['lobby', 'end'].includes(G.ph)) { G.paused = !G.paused; if (!G.paused) G.ban = null; draw(); }
    if (e.k === 'stop') toLobby();
  }
  // ---------- průběh hry ----------
  const ready = () => team(0).length > 0 && team(1).length > 0;
  function begin() { if (!ready()) return; G.T = [{ ...R.START }, { ...R.START }]; G.night = 1; G.paused = false; G.out = {}; G.atk = []; players().forEach((p) => { p.tot = 0; p.taps = 0; }); go('intro'); }
  function toLobby() { G.ph = 'lobby'; G.left = 0; G.paused = false; G.night = 1; G.T = [{ ...R.START }, { ...R.START }]; G.atk = []; G.out = {}; players().filter((p) => !online(p)).forEach((p) => delete G.P[p.id]); dirty = true; save(); lobby(); draw(); }
  function go(ph) {
    G.ph = ph; G.dur = G.left = ph === 'day' ? G.set.day * 1000 : R.DUR[ph] || 0; dirty = true; const s = R.scale(players());
    if (ph === 'day') { sfx('day'); G.atk = []; }
    if (ph === 'dinner') { sfx('dusk'); G.out = { dine: G.T.map((t) => R.dine(t, s.need)) }; const h = [0, 1].filter((t) => !G.out.dine[t]); setTimeout(() => say(h.length === 2 ? 'Oběma táborům kručí v břiše.' : h.length ? TEAM[h[0]].d + ' kručí v břiše.' : 'Všichni jsou najedení.'), 900); }
    if (ph === 'hunt') { G.atk = R.prey(G.T); sfx('growl'); setTimeout(() => say(G.atk.length === 2 ? 'Oba ohně skoro zhasly. Hejkal jde po všech!' : 'Pozor! Hejkal jde ' + TEAM[G.atk[0]].k + '!'), 1100); }
    if (ph === 'run') { players().forEach((p) => { p.taps = 0; }); say('Utíkejte!'); }
    if (ph === 'after') {
      const loss = [0, 0], sc = [0, 1].map((t) => { const q = team(t).filter((p) => online(p) || p.taps); return q.length ? q.reduce((a, p) => a + Math.min(1, p.taps / R.TAPS[p.lv]), 0) / q.length : 0.5; });
      [0, 1].forEach((t) => { if (G.atk.includes(t)) { loss[t] = R.runLoss(sc[t]); G.T[t].hp = Math.max(0, G.T[t].hp - loss[t]); } else G.T[t].fire = Math.min(100, G.T[t].fire + 12 * sc[t]); });
      G.out = { loss }; const a = G.atk; sfx(a.some((t) => loss[t]) ? 'lose' : 'saved'); say(a.every((t) => !loss[t]) ? 'Utekli jste! Hejkal nikoho nechytil.' : 'Hejkal vás dohonil.');
    }
    if (ph === 'dawn') { G.T.forEach((t) => { t.fire = t.fire * 0.45; }); G.out = { gift: G.set.owl ? R.owlGift(G.T) : null }; G.atk = []; }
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
    const o = G.out, ph = G.ph; root.dataset.ph = ph; $('.how3').hidden = ph !== 'intro'; $('.tvl').hidden = ph !== 'lobby'; fireNoise(!['lobby', 'run'].includes(ph));
    if (ph === 'intro') $('.how3').innerHTML = `<h2>Přežijte ${G.set.nights} ${pl(G.set.nights, 'noc', 'noci', 'nocí')}</h2><div>${[['wood', 'Dřevo', 'Kdo má menší oheň, za tím přijde Hejkal.'], ['food', 'Jídlo', 'Když je ho málo, přijdete o srdíčko.'], ['track', 'Zvířátka', 'Zachráněné zvířátko je srdíčko navíc.']].map(([i, a, b]) => `<section class="${i}">${ICON[i]}<h3>${a}</h3><p>${b}</p></section>`).join('')}</div>`;
    if (G.paused) return ban('Pauza', 'Pokračuje vedoucí hry na svém telefonu');
    if (ph === 'dinner') return ban('Večeře', [0, 1].map((t) => `<span class="c${t}">${TEAM[t].n}</span> ${o.dine[t] ? 'mají plná bříška' : 'mají hlad, srdíčko je pryč'}`).join('<br>'));
    if (ph === 'hunt') return ban(G.atk.length === 2 ? 'Hejkal jde po všech!' : `Hejkal jde ${TEAM[G.atk[0]].k}!`, G.atk.length === 2 ? 'Oba ohně skoro zhasly' : 'Mají menší oheň. Připravte palce!', 'top');
    if (ph === 'run') return ban('Utíkejte!', G.atk.length === 2 ? 'Střídejte levou a pravou' : `${TEAM[G.atk[0]].n} střídají levou a pravou, ${TEAM[1 - G.atk[0]].n} přikládají`, 'top');
    if (ph === 'after') return ban(G.atk.every((t) => !o.loss[t]) ? 'Utekli!' : 'Hejkal je dohonil', G.atk.map((t) => `<span class="c${t}">${TEAM[t].n}</span> ${o.loss[t] ? 'ztrácejí ' + srd(o.loss[t]) : 'neztratili nic'}`).join('<br>'), 'top');
    if (ph === 'dawn') return ban('Ráno', o.gift ? `Sova přinesla <span class="c${o.gift.t}">${TEAM[o.gift.t].d}</span> dřevo a borůvky` : 'Oba tábory začínají znovu sbírat', 'top');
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
    if (G.ph === 'lobby') { const n = players().filter(online).length, e = [0, 1].filter((t) => !team(t).length); const L = G.P[lead()]; $('.state').textContent = !n ? 'Zatím nikdo není u ohně' : e.length ? `${TEAM[e[0]].n} ještě nikoho nemají` : `Hru spustí ${L ? L.nm : 'vedoucí'} na svém telefonu`; }
    $('.go').hidden = !((G.ph === 'lobby' || G.ph === 'end') && ready()); $('.btns').hidden = !['lobby', 'intro', 'end'].includes(G.ph);
  }
  // ---------- obraz ----------
  const hop = {}, floats = []; let conf = null, k = 1, L = null, spr = {}, night = 1, W = 1600, H = 900;
  const img = {}; for (const n of ['wood', 'food', 'track', 'heart']) { const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(ICON[n].replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" ').replace(/currentColor/g, '#fff3d6')); img[n] = i; }
  const FX = [330, 1270], FY = 796, SL = [-132, 132, -236, 236];
  const spot = (p) => { const i = team(p.team).sort((a, b) => a.n - b.n).indexOf(p); return [FX[p.team] + (p.team ? -1 : 1) * -SL[i % 4], FY + 26 + (i > 1 ? -46 : 0)]; };
  function float(p, icon, txt) { const [x, y] = spot(p); floats.push({ x, y: y - (Art.PEOPLE[p.av] ? 205 : 170), icon, txt, t: performance.now(), c: icon ? '#fff3d6' : '#ffc2b8' }); if (floats.length > 14) floats.shift(); }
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
  const hejkal = (x, y, s, t, grab) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s * (1 + Math.sin(t / 300) * 0.018)); Art.hejkalArms(ctx, t, grab); ctx.drawImage(L.hej, -260, -610, 520, 620); ctx.restore(); };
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
    camp(t, 0); camp(t, 1);
    for (let i = floats.length - 1; i >= 0; i--) { const f = floats[i], u = (performance.now() - f.t) / 1300; if (u > 1) { floats.splice(i, 1); continue; } ctx.globalAlpha = 1 - u ** 3; const y = f.y - u * 90; if (f.icon && img[f.icon].complete) ctx.drawImage(img[f.icon], f.x - 26, y - 78, 52, 52); label(f.txt, f.x, y, f.c, 30); ctx.globalAlpha = 1; }
    if (G.ph === 'dawn' && G.out.gift) owl(t, pr, FX[G.out.gift.t]);
    if (G.ph === 'end') confetti(t);
  }
  function owl(t, pr, x) { const e = ease(pr * 1.8), X = 800 + (x - 800) * e, Y = 200 + 380 * e; ctx.save(); ctx.translate(X, Y); const fl = Math.sin(t / 80) * 0.5; for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 26, -50); ctx.rotate(s * (0.2 + fl)); ctx.beginPath(); ctx.ellipse(s * 52, 0, 62, 20, 0, 0, 7); ctx.fillStyle = '#6e4d33'; ctx.fill(); ctx.restore(); } ctx.scale(1.1, 1.1); Art.drawAnimal(ctx, 'sova', G.out.gift.t); ctx.drawImage(img.wood, -58, -14, 56, 56); ctx.drawImage(img.food, 4, -14, 56, 56); ctx.restore(); }
  function chase(t, pr) {
    ctx.drawImage(L.sky[1], 0, 0, W, H); const run = (sp) => -((t * sp) % 1600);
    ctx.globalAlpha = 0.55; ctx.drawImage(L.run, run(0.1), 120, W, 620); ctx.drawImage(L.run, run(0.1) + 1600, 120, W, 620); ctx.globalAlpha = 1;
    ctx.drawImage(L.run, run(0.34), 190, W, 620); ctx.drawImage(L.run, run(0.34) + 1599, 190, W, 620);
    ctx.fillStyle = '#1b3b38'; ctx.fillRect(0, 740, W, 160); ctx.fillStyle = '#2b5650'; ctx.fillRect(0, 740, W, 12); ctx.fillStyle = '#48625a'; ctx.fillRect(0, 800, W, 62);
    ctx.fillStyle = '#35504a'; for (let i = 0; i < 9; i++) { const x = ((i * 200 - t * 0.62) % 1800 + 1800) % 1800 - 100; ctx.beginPath(); ctx.ellipse(x, 826 + (i % 3) * 10, 44, 6, 0, 0, 7); ctx.fill(); }
    const rs = players().filter((p) => G.atk.includes(p.team)), s = rs.length ? rs.reduce((a, p) => a + Math.min(1, (p.taps || 0) / R.TAPS[p.lv]), 0) / rs.length : 0, want = clamp(pr * 1.05, 0, 1), gap = clamp(300 + (s - want) * 520, 150, 560); chase.g = (chase.g || 330) + (gap - (chase.g || 330)) * 0.06;
    const fx = 1010, hx = fx - 90 - chase.g - (rs.length > 2 ? 90 : 0); hejkal(hx, 852 + Math.abs(Math.sin(t / 150)) * -18, 0.86, t, 1);
    rs.forEach((p, i) => { const x = fx + i * 130, y = 850 - Math.abs(Math.sin(t / 110 + i)) * 42; ctx.save(); ctx.translate(x, y); ctx.rotate(0.1 + Math.sin(t / 110 + i) * 0.05); ctx.drawImage(sprite(p, true), -100, -216, 200, 230); ctx.restore(); label(p.nm, x, 886, '#fff3d6'); const w = Math.min(1, (p.taps || 0) / R.TAPS[p.lv]); ctx.fillStyle = 'rgba(8,18,24,.75)'; ctx.fillRect(x - 50, 570, 100, 16); ctx.fillStyle = w >= 1 ? '#8fe07a' : '#ffc24a'; ctx.fillRect(x - 47, 573, 94 * w, 10); });
  }
  function confetti(t) {
    if (!conf) conf = Array.from({ length: 90 }, () => ({ x: Math.random() * 1600, y: -Math.random() * 900, v: 2 + Math.random() * 3, r: Math.random() * 6, c: ['#ffd964', '#ff7a1c', '#7cc0ff', '#ff9a8f', '#8fe07a', '#fff3d6'][Math.floor(Math.random() * 6)] }));
    for (const c of conf) { c.y += c.v; if (c.y > 920) c.y = -20; ctx.save(); ctx.translate(c.x + Math.sin(t / 500 + c.r) * 24, c.y); ctx.rotate(t / 400 + c.r); ctx.fillStyle = c.c; ctx.fillRect(-7, -4, 14, 8); ctx.restore(); }
  }
  // ---------- hlavní smyčka ----------
  let last = performance.now(), frames = 0, fsum = 0;
  function logic() {
    const now = performance.now(), dt = Math.min(1500, now - last) * speed; last = now;
    if (!G.paused && G.dur && G.left > 0) { G.left -= dt; if (G.left <= 0) { G.left = 0; next(); } }
    hud(); flush(now); if (now - lastPing > 3000) { lastPing = now; if (G.ph !== 'lobby') save(); else { players().filter((p) => p.seen && Date.now() - p.seen > 40000).forEach((p) => { delete G.P[p.id]; dirty = true; }); save(); } }
  }
  function frame(t) {
    requestAnimationFrame(frame); if (document.hidden) return; const a = performance.now(); logic(); scene(t); fsum += performance.now() - a; if (++frames === 90) { if (fsum / 90 > 30 && slow < 2) { slow++; q *= 0.72; build(); } frames = 0; fsum = 0; }
  }
  setInterval(() => { if (document.hidden) logic(); }, 400);
  const wake = async () => { try { if (navigator.wakeLock && !document.hidden) await navigator.wakeLock.request('screen'); } catch (e) { /* nejde */ } }; document.addEventListener('visibilitychange', wake); wake();
  const full = () => { unlock(); wake(); fireNoise(!['lobby', 'run'].includes(G.ph)); const d = document.documentElement, f = d.requestFullscreen || d.webkitRequestFullscreen; if (f && !document.fullscreenElement) { try { const r = f.call(d); if (r && r.catch) r.catch(() => {}); } catch (e) { /* televize to neumí */ } } $('.snd').hidden = true; };
  $('.snd').onclick = full; $('.go').onclick = () => { unlock(); if (G.ph === 'lobby' || G.ph === 'end') begin(); };
  addEventListener('keydown', () => { unlock(); if (running()) $('.snd').hidden = true; }); addEventListener('pointerdown', unlock);
  build(); lobby(); draw(); requestAnimationFrame(frame);
  joinRoom(G.code, 'tv', onMsg, (n) => { const e = $('.net'); e.hidden = n > 0; e.textContent = 'Připojuji se k internetu…'; if (n) dirty = true; }).then((x) => { net = x; });
  window.__hra = { get G() { return G; }, go, next, setLeft(v) { G.left = v; }, url, mute, logic };
}
