import { joinRoom } from './net.js';
import { nextQuestion } from './questions.js';
import { figureURL, ICON, KINDS, PEOPLE, TEAM } from './art.js';
import { TAPS } from './rules.js';
import { VERSION, newer, goTo } from './version.js';
import * as Fame from './fame.js';
import { say, unlock, autoUnlock, sfx, warm } from './sound.js';
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* nevadí */ } } };
const pl = (n, a, b, c) => (n === 1 ? a : n >= 2 && n <= 4 ? b : c);
const LV = [['Malý', 'Obrázky, telefon čte nahlas'], ['Školák', 'Zhruba třetí třída'], ['Dospělý', 'Těžké, 14 vteřin na odpověď']];
const RES = { wood: 'Dřevo', food: 'Jídlo', track: 'Zvířátka' };
export function el(tag, a, ...kids) { // malý pomocník na stavbu stránky
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(a || {})) { if (v == null || v === false) continue; if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (k === 'html') n.innerHTML = v; else if (k === 'class') n.className = v; else n.setAttribute(k, v === true ? '' : v); }
  kids.flat().forEach((c) => { if (c != null && c !== false) n.append(c.nodeType ? c : document.createTextNode(c)); }); return n;
}
const buzz = (p) => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* nejde */ } };

export function askCode(root, toTv) {
  const inp = el('input', { id: 'kod', maxlength: 5, autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', 'aria-label': 'Kód z televize' });
  root.className = 'ph'; root.replaceChildren(el('form', { class: 'pad', onsubmit: (e) => { e.preventDefault(); const c = inp.value.toUpperCase().replace(/[^A-Z]/g, ''); if (c.length === 5) { location.hash = c; location.reload(); } else inp.focus(); } }, el('h1', {}, 'Než přijde Hejkal'), el('p', {}, 'Napiš kód, který svítí na televizi.'), inp, el('button', { class: 'main' }, 'Připojit'), el('button', { type: 'button', class: 'link', onclick: toTv }, 'Tohle je televize, spustit hru tady')));
}

export function startPhone(root, code) {
  let id = store.get('hejkal-id'); if (!id) { id = Math.random().toString(36).slice(2, 12); store.set('hejkal-id', id); }
  // dvě karty v jednom telefonu (zkoušení) = dva hráči
  const tab = new URLSearchParams(location.search).get('hrac'); if (tab) id += tab.slice(0, 4);
  const PK = 'hejkal-ja' + (tab || ''); let me = store.get(PK), joined = false, S = null, at = 0, net = null, up = false, out = [], lastN = 0, lastSend = 0, screen = '', got = 0;
  root.className = 'ph'; autoUnlock(); addEventListener('pointerdown', () => setTimeout(warm, 250), { once: true });
  const wake = async () => { try { if (navigator.wakeLock && !document.hidden) await navigator.wakeLock.request('screen'); } catch (e) { /* nejde */ } };
  document.addEventListener('visibilitychange', () => { wake(); if (!document.hidden) send(); });
  let B = Fame.load(); // kopie síně slávy, aby se neztratila s televizí
  function onBoard(b) { b = Fame.clean(b); if (!Fame.has(b) && b.f !== B.f) { if (Fame.has(B) && b.ep === 0) net.send({ t: 'brd', b: B }); return; } const tv = Fame.sign(b); B = b.f === B.f ? Fame.merge(B, b) : b; Fame.save(B); if (Fame.sign(B) !== tv) net.send({ t: 'brd', b: B }); const f = main.querySelector('.famebox'); if (f) f.replaceWith(famebox(f.open)); }
  const send = () => { if (!net || !joined) return; lastSend = Date.now(); net.send({ t: 'b', id, me: { nm: me.nm, av: me.av, lv: me.lv, team: me.team }, bs: Fame.sign(B) + B.f, ev: out.slice(0, 40) }); };
  const ev = (k, x) => { lastN = Math.max(lastN + 1, Date.now()); if (k === 'tap') out = out.filter((e) => e.k !== 'tap'); out.push({ n: lastN, k, ...x }); send(); };
  const mine = () => (S ? S.P.find((p) => p.id === id) : null);
  const rem = () => (S ? (S.pz ? S.rem : Math.max(0, S.rem - (Date.now() - at))) : 0);
  const boss = () => S && S.lead === id;
  setInterval(() => { if (joined && Date.now() - lastSend > (out.length ? 900 : 3500)) send(); const off = joined && (!up || Date.now() - got > 9000); if (bar.hidden === off) bar.hidden = !off; }, 300);
  const bar = el('p', { class: 'off', hidden: true, role: 'status' }, 'Hledám televizi…'), main = el('main');
  root.replaceChildren(bar, main);
  joinRoom(code, 'hrac', (m) => {
    if (m && m.t === 'brd') return onBoard(m.b);
    if (!m || m.t !== 's') return; got = Date.now(); if (m.ver && newer(m.ver, VERSION) && goTo(m.ver)) return; S = m; at = got; const p = mine(); if (p) { out = out.filter((e) => e.n > p.a); if (joined && p.team !== me.team && S.ph !== 'lobby' && S.ph !== 'end') { me.team = p.team; store.set(PK, me); } } render();
  }, (n) => { up = n > 0; if (up) send(); }).then((x) => { net = x; send(); });

  // ---------- přihlášení ----------
  function profile() {
    screen = 'profile'; const d = Object.assign({ nm: '', av: '', lv: 1, team: 0 }, me || {});
    const name = el('input', { id: 'jmeno', maxlength: 12, autocomplete: 'off', value: d.nm, placeholder: 'Jméno', 'aria-label': 'Tvoje jméno' }), err = el('p', { class: 'err', hidden: true }, 'Ještě napiš jméno.');
    const pick = (box, key, val) => { d[key] = val; box.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === String(val))); if (key === 'team') { animals.querySelectorAll('img').forEach((i) => { i.src = figureURL(i.dataset.k, d.team, PEOPLE[i.dataset.k] ? 300 : 140); }); root.dataset.team = d.team; } };
    const choose = (k) => { const q = PEOPLE[k]; pick(animals, 'av', k); if (q) { pick(teams, 'team', q.team); pick(levels, 'lv', q.lv); } err.hidden = true; };
    const fig = (k, n, px) => el('button', { type: 'button', class: PEOPLE[k] ? 'big' : '', 'data-v': k, 'aria-label': n, onclick: () => choose(k) }, el('img', { 'data-k': k, src: figureURL(k, d.team, px), alt: '' }));
    const animals = el('div', { class: 'animals' }, Object.entries(PEOPLE).map(([k, q]) => fig(k, q.n, 300)), Object.entries(KINDS).map(([k, n]) => fig(k, n, 140)));
    const teams = el('div', { class: 'teams' }, [0, 1].map((t) => el('button', { type: 'button', class: 'c' + t, 'data-v': t, onclick: () => pick(teams, 'team', t) }, TEAM[t].n)));
    const levels = el('div', { class: 'levels' }, LV.map(([a, b], i) => el('button', { type: 'button', 'data-v': i, onclick: () => pick(levels, 'lv', i) }, el('b', {}, a), el('span', {}, b))));
    main.className = 'pad'; main.replaceChildren(el('form', { onsubmit: (e) => { e.preventDefault(); d.nm = name.value.trim(); if (!d.av) { err.textContent = 'Ještě vyber postavičku.'; err.hidden = false; scrollTo(0, 0); return; } if (!d.nm) { err.textContent = 'Ještě napiš jméno.'; err.hidden = false; name.focus(); return; } me = d; store.set(PK, me); joined = true; unlock(); wake(); if (me.lv === 0) say('Ahoj ' + me.nm + '!', true); screen = ''; send(); render(); } }, el('h1', {}, 'Kdo jde do lesa?'), name, err, animals, el('h2', {}, 'Tým'), teams, el('h2', {}, 'Otázky'), levels, el('button', { class: 'main' }, 'Jdu do lesa'), el('p', { class: 'hint' }, 'Verze ' + VERSION)));
    pick(animals, 'av', d.av); pick(teams, 'team', d.team); pick(levels, 'lv', d.lv);
  }
  const famebox = (open) => { const r = Fame.top(B, 'best'); return el('details', { class: 'famebox', open: !!open, hidden: !r.length }, el('summary', {}, 'Síň slávy'), el('ol', {}, r.map((p, i) => el('li', {}, el('b', {}, i + 1 + '.'), el('img', { src: figureURL(PEOPLE[p.av] || KINDS[p.av] ? p.av : 'liska', 0, 110, { bare: true }), alt: '' }), el('span', {}, p.nm), el('strong', {}, `${p.best} ${pl(p.best, 'bod', 'body', 'bodů')}`), el('small', {}, `${p.w} ${pl(p.w, 'výhra', 'výhry', 'výher')}`))))); };
  const face = (cls) => el('img', { class: 'face ' + (cls || ''), src: figureURL(me.av, me.team, 300), alt: '' });
  const body = () => { const m = mine(), n = m ? m.pts : 0; return el('p', { class: 'tot' }, `Máš ${n} ${pl(n, 'bod', 'body', 'bodů')}`); };
  const look = (h, p, extra) => { main.className = 'look'; main.replaceChildren(face(), el('h1', {}, h), p ? el('p', {}, p) : '', ...(extra || [])); };

  // ---------- nastavení vedoucího ----------
  function settings() {
    const s = S.set, set = (v) => { Object.assign(S.set, v); ev('set', { v }); };
    const seg = (title, key, opts) => { const box = el('div', { class: 'seg' }, opts.map(([v, t]) => el('button', { type: 'button', 'data-k': key, 'data-v': JSON.stringify(v), 'aria-pressed': String(s[key] === v), onclick: (e) => { box.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', 'false')); e.currentTarget.setAttribute('aria-pressed', 'true'); set({ [key]: v }); } }, t))); return el('div', { class: 'row' }, el('h2', {}, title), box); };
    const prize = el('input', { id: 'vyhra', maxlength: 60, autocomplete: 'off', placeholder: 'Třeba: kdo vyhraje, vybírá film', value: store.get('hejkal-vyhra') || s.prize || '' }); let tm;
    prize.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(() => { store.set('hejkal-vyhra', prize.value); set({ prize: prize.value.trim() }); }, 500); });
    if (prize.value && prize.value !== s.prize && !s.secret) set({ prize: prize.value });
    const go = el('button', { type: 'button', class: 'main go', onclick: () => { clearTimeout(tm); store.set('hejkal-vyhra', prize.value); set({ prize: prize.value.trim() }); ev('start'); } }, 'Začít hru');
    return el('section', { class: 'boss' }, el('div', { class: 'row' }, el('h2', {}, 'O co hrajeme'), prize), el('div', { class: 'marbi' }, el('img', { src: figureURL('marbi', s.bot === 1 ? 1 : 0, 220), alt: '' }), el('p', {}, 'Nesešli jste se čtyři? Marbí doplní tým. Občas něco ví a občas něco plácne.')), seg('Komu Marbí pomáhá', 'bot', [[-1, 'Nikomu'], [0, 'Modrým'], [1, 'Červeným']]), seg('Jak je Marbí chytrá', 'smart', [[0, 'Popleta'], [1, 'Tak akorát'], [2, 'Chytrá']]), seg('Ukázat výhru', 'secret', [[false, 'Hned'], [true, 'Až na konci']]), seg('Počet nocí', 'nights', [[3, '3'], [5, '5'], [7, '7']]), seg('Délka dne', 'day', [[45, '45 s'], [75, '75 s'], [120, '2 min']]), seg('Výhoda pro děti', 'adv', [[0, 'Žádná'], [1, 'Malá'], [2, 'Velká']]), seg('Pomocník nosí dárky tomu, kdo prohrává', 'owl', [[true, 'Ano'], [false, 'Ne']]), seg('Prdy a Pechvogel', 'fun', [[true, 'Ano'], [false, 'Ne']]), go, el('p', { class: 'hint' }));
  }
  function helpers() {
    const box = el('div', { class: 'helpers' }, [['sova', 'Sova'], ['mia', 'Mia']].map(([k, n]) => el('button', { type: 'button', 'data-h': k, onclick: () => { S.help[me.team] = k; sfx(k === 'mia' ? 'mnau' : 'hu'); ev('pom', { v: k }); paintHelp(); } }, el('img', { src: figureURL(k, me.team, 220), alt: '' }), n)));
    return el('div', {}, el('h2', {}, 'Kdo vám bude nosit dárky?'), box);
  }
  const paintHelp = () => main.querySelectorAll('.helpers button').forEach((b) => b.setAttribute('aria-pressed', String((S.help || [])[me.team] === b.dataset.h)));
  function lobby() {
    const p = mine(), isBoss = boss(), key = 'lobby' + isBoss + me.team;
    if (screen !== key) {
      screen = key; main.className = 'pad lobby';
      main.replaceChildren(el('div', { class: 'who' }, face('small'), el('div', {}, el('h1', {}, me.nm), el('p', {}, TEAM[me.team].n + ', ' + LV[me.lv][0].toLowerCase()))), el('div', { class: 'two' }, el('button', { type: 'button', onclick: () => { me.team = 1 - me.team; store.set(PK, me); root.dataset.team = me.team; send(); lobby(); } }, 'Změnit tým'), el('button', { type: 'button', onclick: profile }, 'Upravit')), el('div', { class: 'camps' }, el('div', { class: 'c0' }), el('div', { class: 'c1' })), helpers(), isBoss ? settings() : el('p', { class: 'wait' }), famebox(!isBoss), isBoss ? '' : el('button', { type: 'button', class: 'link', onclick: () => ev('boss') }, 'Chci hru vést já'));
    }
    [0, 1].forEach((t) => { const b = main.querySelector('.camps .c' + t), names = S.P.filter((x) => x.team === t); const k = JSON.stringify(names.map((x) => [x.nm, x.on])); if (b && b.dataset.k !== k) { b.dataset.k = k; b.replaceChildren(el('b', {}, TEAM[t].n), ...(names.length ? names.map((x) => el('span', { class: x.on ? '' : 'zz' }, x.nm)) : [el('span', { class: 'zz' }, 'zatím nikdo')])); } });
    if (!out.some((e) => e.k === 'pom')) paintHelp(); if (!out.some((e) => e.k === 'set')) main.querySelectorAll('.seg [data-k]').forEach((b) => b.setAttribute('aria-pressed', String(JSON.stringify(S.set[b.dataset.k]) === b.dataset.v))); const L = S.P.find((x) => x.id === S.lead), w = main.querySelector('.wait'); if (w) w.textContent = L && p ? `Hru spustí ${L.nm}.` : 'Připojuji tě k ohni…';
    const ok = [0, 1].every((t) => S.P.some((x) => x.team === t)), go = main.querySelector('.go'); if (go) { go.disabled = !ok; main.querySelector('.hint').textContent = ok ? '' : 'V každém týmu musí být aspoň jeden hráč.'; }
  }
  // ---------- den: otázky ----------
  let Q = null, lock = false, res = 'wood', tmr = 0, qEnd = 0, streak = 0, sincePech = 0, twice = false;
  function day() {
    if (screen !== 'day') {
      screen = 'day'; lock = false; Q = null; main.className = 'day';
      const tabs = el('div', { class: 'tabs' }, Object.keys(RES).map((k) => el('button', { type: 'button', 'data-k': k, onclick: () => { res = k; mark(); sfx('click'); ev('res', { v: k }); } }, el('i', { html: ICON[k] }), RES[k], el('u', {}, el('b')))));
      main.replaceChildren(tabs, el('div', { class: 'time' }, el('b')), el('section', { class: 'q' }), el('div', { class: 'opts' })); mark(); ask();
    }
    const T = S.T[me.team], f = { wood: T.fire / 100, food: T.food / S.need, track: T.anp / S.cost }; for (const k in f) main.querySelector(`.tabs [data-k=${k}] u b`).style.width = Math.min(100, Math.round(f[k] * 100)) + '%';
  }
  const mark = () => main.querySelectorAll('.tabs button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === res)));
  function ask() {
    if (screen !== 'day') return; Q = nextQuestion(me.lv); lock = false; qEnd = Q.limit ? Date.now() + Q.limit * 1000 : 0; const q = Q, sec = main.querySelector('.q');
    sec.className = 'q'; sec.replaceChildren(el('h1', { class: q.q.length > 52 ? 'long' : '' }, q.q), q.show ? el('div', { class: 'show' }, q.show.map((e) => el('span', {}, e))) : '', me.lv === 0 ? el('button', { type: 'button', class: 'ear', onclick: () => say(q.say, true) }, el('i', { html: ICON.ear }), 'Přečti znovu') : '');
    main.querySelector('.opts').replaceChildren(...q.o.map((o, i) => el('button', { type: 'button', class: o.e || o.c ? 'pic' : o.big ? 'num' : o.t.length > 18 ? 'sm' : '', 'aria-label': o.t, onclick: () => answer(i) }, el('s', {}, 'ABCD'[i]), o.e ? el('em', {}, o.e) : o.c ? el('em', { class: 'dot', style: 'background:' + o.c }) : '', (o.e || o.c) && q.hideT ? '' : el('span', {}, o.t))));
    if (me.lv === 0) say(q.say, true);
  }
  function pech(sec) { // správně, ale smůla: bod uletí a další platí dvakrát
    sincePech = 0; twice = true; ev('pech', { v: res }); setTimeout(() => sfx('fart', 'mokry'), 160); buzz([40, 30, 40, 30, 40, 30, 260]); sec.className = 'q pech'; sec.replaceChildren(el('div', { class: 'bird', html: ICON.ptak }), el('h1', {}, 'Pechvogel!'), el('p', {}, 'Správně, ale bod ti uletěl. Příští platí dvakrát!')); if (me.lv === 0) setTimeout(() => say('Pechfógl! Příští platí dvakrát!', true), 1100); clearTimeout(tmr); tmr = setTimeout(ask, me.lv === 0 ? 4200 : 3000);
  }
  function answer(i) {
    if (lock || !Q || !S || S.ph !== 'day' || S.pz || rem() <= 0) return; lock = true; const ok = i >= 0 && Q.o[i].ok, b = main.querySelectorAll('.opts button'), sec = main.querySelector('.q');
    b.forEach((x, j) => x.classList.add(Q.o[j].ok ? 'yes' : j === i ? 'bad' : 'dim')); qEnd = 0;
    sfx('click');
    if (ok && S.set.fun !== false && ++sincePech > 3 && Math.random() < 0.14) return pech(sec);
    if (ok) { streak++; buzz(30); sfx('ok'); sec.classList.add('yes'); ev('ok', twice ? { v: res, x: 2 } : { v: res }); twice = false; } else { streak = 0; buzz([60, 50, 60]); sfx('no'); sec.classList.add('bad'); ev('no', {}); }
    clearTimeout(tmr); tmr = setTimeout(ask, ok ? 600 : me.lv === 2 ? 2400 : 2000);
  }
  // ---------- noc: útěk nebo přikládání ----------
  let taps = 0, side = 0, tapT = 0, runKey = '';
  function trip(k, goal) {
    setTimeout(() => sfx('fart', k === 'bobek' ? 'dlouhy' : undefined), 60); buzz([30, 30, 30, 30, 200]); ev('fart', { v: k }); if (k === 'strach') taps = Math.min(goal - 1, taps + 4);
    const g = el('div', { class: 'gag' }, el('i', { html: k === 'bobek' ? ICON.bobek : ICON.puff }), el('b', {}, k === 'bobek' ? 'Bobek! Fuj!' : 'Prd strachy! +4 kroky')); main.append(g); setTimeout(() => g.remove(), 1500);
  }
  function run() {
    const hunted = S.atk.includes(me.team), key = 'run' + S.nt + hunted; if (screen === key) return; screen = key; if (runKey !== 'n' + S.nt) { taps = 0; side = 0; runKey = 'n' + S.nt; }
    const goal = TAPS[me.lv], fill = el('b'); let stop = 0, plan = hunted && S.set.fun !== false && Math.random() < 0.65 ? { at: Math.floor(goal * (0.25 + Math.random() * 0.4)), k: Math.random() < 0.5 ? 'bobek' : 'strach' } : null;
    const hit = (s) => (e) => { e.preventDefault(); unlock(); if (!S || S.ph !== 'run' || S.pz || rem() < 700 || Date.now() < stop) return; if (hunted && s !== side) return; side = 1 - side; taps++; buzz(12); if (hunted) sfx('step', 0.95, 0, s); else sfx('log'); if (plan && taps >= plan.at) { trip(plan.k, goal); if (plan.k === 'bobek') stop = Date.now() + 650; plan = null; } fill.style.width = Math.min(100, (100 * taps) / goal) + '%'; if (hunted) pads.forEach((p, i) => p.classList.toggle('on', i === side)); else { pads[0].classList.remove('hit'); void pads[0].offsetWidth; pads[0].classList.add('hit'); } if (taps >= goal && !main.classList.contains('done')) { main.classList.add('done'); main.querySelector('h1').textContent = hunted ? 'Jsi v bezpečí!' : 'Oheň plápolá!'; } const n = Date.now(); if (n - tapT > 260) { tapT = n; ev('tap', { c: taps }); } else { clearTimeout(tmr); tmr = setTimeout(() => ev('tap', { c: taps }), 280); } };
    const foot = '<svg viewBox="0 0 60 100" aria-hidden="true"><path d="M30 24c17 0 21 15 19 30-2 12-4 14-4 24 0 12-5 20-15 20S16 90 16 78c0-10-4-14-5-26C9 38 13 24 30 24z" fill="currentColor"/><circle cx="13" cy="17" r="7" fill="currentColor"/><circle cx="27" cy="11" r="6.500" fill="currentColor"/><circle cx="40" cy="12" r="5.500" fill="currentColor"/><circle cx="50" cy="19" r="4.500" fill="currentColor"/></svg>';
    const pads = hunted ? [0, 1].map((s) => el('button', { type: 'button', class: 'foot f' + s + (s === side ? ' on' : ''), 'aria-label': s ? 'Pravá' : 'Levá', html: foot, onpointerdown: hit(s) })) : [el('button', { type: 'button', class: 'stoke', 'aria-label': 'Přilož', html: ICON.fire, onpointerdown: (e) => hit(side)(e) })];
    main.className = 'run ' + (hunted ? 'hunted' : 'safe'); main.replaceChildren(el('h1', {}, hunted ? 'Utíkej! Levá, pravá!' : 'Přikládej! Ťukej na oheň!'), el('div', { class: 'time big' }, fill), el('div', { class: 'pads' }, pads)); if (me.lv === 0) say(hunted ? 'Utíkej! Levá, pravá!' : 'Ťukej na oheň!', true);
  }
  // ---------- přepínání obrazovek ----------
  const ctl = () => (boss() ? [el('div', { class: 'two' }, el('button', { type: 'button', onclick: () => ev('pause') }, S.pz ? 'Pokračovat' : 'Pauza'), el('button', { type: 'button', onclick: () => ev('stop') }, 'Ukončit hru'))] : []);
  function render() {
    if (!joined) return; root.dataset.team = me.team; if (screen === 'profile') return;
    if (!S) { if (screen !== 'wait') { screen = 'wait'; look('Hledám televizi…', 'Na televizi musí být otevřená hra s kódem ' + code + '.', [el('button', { type: 'button', class: 'link', onclick: () => { location.href = location.href.split('#')[0]; } }, 'Zadat jiný kód')]); } return; }
    const ph = S.ph; if (ph === 'lobby') return lobby(); if (!mine()) { if (screen !== 'join') { screen = 'join'; look('Připojuji tě k ohni…'); } return; }
    if (S.pz) { if (screen !== 'pz' + boss()) { screen = 'pz' + boss(); look('Pauza', boss() ? '' : 'Za chvíli pokračujeme.', ctl()); } return; }
    if (ph === 'day') return day(); if (ph === 'run') return run();
    const key = ph + S.nt + boss(); if (screen === key) return; screen = key; clearTimeout(tmr); const t = me.team, o = S.out || {}, hunted = S.atk.includes(t), y = boss();
    if (ph === 'intro') look('Koukej na televizi', 'Za chvilku svítá a začínáme sbírat.', ctl());
    else if (ph === 'dinner') look(o.dine[t] ? 'Mňam, večeře!' : 'Kručí vám v břiše', o.dine[t] ? 'Jídla máte dost.' : 'Přišli jste o srdíčko. Zítra nasbírejte víc jídla.', [body(), ...ctl()]);
    else if (ph === 'hunt') look(hunted ? 'Hejkal jde k vám!' : 'Jste v bezpečí', hunted ? 'Připrav dva palce. Budeš střídat levou a pravou nohu.' : 'Připrav prst. Budeš přikládat do ohně.');
    else if (ph === 'after') look(hunted ? (o.loss[t] ? 'Dohonil vás' : 'Utekli jste!') : 'Oheň hoří', hunted ? (o.loss[t] ? `Ztrácíte ${o.loss[t]} ${pl(o.loss[t], 'srdíčko', 'srdíčka', 'srdíček')} a jste celí od soplu.` : 'Všechna srdíčka zůstala.') : 'Každé přiložení pomohlo.', [body(), ...ctl()]);
    else if (ph === 'dawn') look('Ráno', o.gift && o.gift.t === t ? ((S.help || [])[t] === 'mia' ? 'Mňau! Mia' : 'Sova') + ' vám přinesla dřevo a borůvky.' : 'Domluvte se, kdo bude sbírat co.', [body(), ...ctl()]);
    else if (ph === 'end') { const w = o.win; look(w === 2 ? 'Remíza, vyhráváte všichni!' : w === t ? 'Vyhráli jste!' : 'Dneska vyhrál druhý tábor', S.set.prize ? 'Výhra: ' + S.set.prize : '', [el('p', { class: 'score' }, `${mine().pts} ${pl(mine().pts, 'bod', 'body', 'bodů')}`), o.rec && o.rec[id] ? el('p', { class: 'newrec' }, 'Nový osobní rekord!') : '', el('p', { class: 'tot' }, `Správných odpovědí: ${mine().tot}`), y ? el('button', { type: 'button', class: 'main', onclick: () => ev('start') }, 'Hrát znovu') : '', y ? el('button', { type: 'button', class: 'link', onclick: () => ev('stop') }, 'Změnit týmy nebo výhru') : '', famebox(false)]); if (w === t || w === 2) { buzz([80, 60, 80, 60, 200]); sfx('win'); } }
  }
  setInterval(() => { // ukazatel času
    if (screen !== 'day' || !S || S.ph !== 'day') return; const b = main.querySelector('.time b'); if (!b) return; const r = rem();
    if (qEnd && !lock) { const l = (qEnd - Date.now()) / (Q.limit * 1000); b.style.width = Math.max(0, l * 100) + '%'; b.className = l < 0.3 ? 'hot' : ''; if (l <= 0) answer(-1); } else if (!Q || !Q.limit) { b.style.width = (100 * r) / S.dur + '%'; b.className = r < 10000 ? 'hot' : ''; }
  }, 100);
  window.__tel = { pech: () => pech(main.querySelector('.q')), trip, get S() { return S; }, id };
  addEventListener('beforeunload', () => { if (net) net.close(); });
  if (me && store.get('hejkal-mistnost' + (tab || '')) === code) { joined = true; wake(); render(); } else profile();
  const obs = setInterval(() => { if (joined) { store.set('hejkal-mistnost' + (tab || ''), code); clearInterval(obs); } }, 1000);
}
