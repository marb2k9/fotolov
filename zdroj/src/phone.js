import { joinRoom } from './net.js';
import { nextQuestion } from './questions.js';
import { figureURL, hejkalURL, ICON, KINDS, PEOPLE, TEAM, HELPERS, SHAPES, shape } from './art.js';
import * as R from './rules.js';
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
  let ven = 0, zn = 0; const send = () => { if (!net || !joined) return; lastSend = Date.now(); net.send({ t: 'b', id, zn: zn || undefined, me: { nm: me.nm, av: me.av, lv: me.lv, team: me.team }, bs: Fame.sign(B) + B.f, ev: out.slice(0, 40) }); };
  const ev = (k, x) => { lastN = Math.max(lastN + 1, Date.now()); if (k === 'tap') out = out.filter((e) => e.k !== 'tap'); out.push({ n: lastN, k, ...x }); send(); };
  const mine = () => (S ? S.P.find((p) => p.id === id) : null);
  const rem = () => (S ? (S.pz ? S.rem : Math.max(0, S.rem - (Date.now() - at))) : 0);
  const boss = () => S && S.lead === id;
  setInterval(() => { if (joined && Date.now() - lastSend > (out.length ? 900 : 3500)) send(); const off = joined && (!up || Date.now() - got > 9000); if (bar.hidden === off) bar.hidden = !off; }, 300);
  const bar = el('p', { class: 'off', hidden: true, role: 'status' }, 'Hledám televizi…'), main = el('main');
  root.replaceChildren(bar, main);
  joinRoom(code, 'hrac', (m) => {
    if (m && m.t === 'brd') return onBoard(m.b);
    if (!m || m.t !== 's') return; got = Date.now(); if (m.ver && newer(m.ver, VERSION) && goTo(m.ver)) return; S = m; at = got; { const v = (m.vn || []).find((x) => x[0] === id); if (v && v[1] !== zn) { if (ven !== v[1]) { ven = v[1]; joined = false; out = []; vyhozen(); } return; } } if (joined) setTimeout(smell, 0); const p = mine(); if (p) { out = out.filter((e) => e.n > p.a); if (joined && p.team !== me.team && S.ph !== 'lobby' && S.ph !== 'end') { me.team = p.team; store.set(PK, me); } } render();
  }, (n) => { up = n > 0; if (up) send(); }).then((x) => { net = x; send(); });

  let pn = -1; // smrad od soupeřů: zakryje displej, rozežene světlušky
  function smell() {
    const n = S.pn ? S.pn[me.team] : 0; if (pn < 0 || n < pn) pn = n; if (n === pn) return; pn = n; const playing = (S.ph === 'day' && screen === 'day' && !over) || (S.ph === 'mini' && mg && mg.on); if (!playing) return;
    sfx('fart'); buzz([40, 30, 40, 30, 160]); main.querySelectorAll('.stink').forEach((x) => x.remove()); const c = el('div', { class: 'stink' }, [0, 1, 2, 3, 4].map((i) => el('i', { class: 's' + i, html: ICON.puff })), el('b', {}, 'Fuj, smrad!')); main.append(c); setTimeout(() => c.remove(), R.PRD.smell);
    if (qEnd) qEnd += R.PRD.smell; if (mg && mg.on) { if (mg.g === 'svetlusky') { mg.next = Date.now() + R.PRD.smell * 0.8; mg.field.querySelectorAll('.fly').forEach((f) => { f.style.pointerEvents = 'none'; f.style.transition = 'transform .7s ease-in, opacity .7s'; f.style.transform = `translate(${Math.random() < 0.5 ? -360 : 360}px, ${Math.random() * 400 - 300}px) rotate(200deg)`; f.style.opacity = 0; }); } if (mg.g === 'mlyn') { mg.sp *= -1; mg.a += 1.5; mg.lock = Date.now() + 700; } }
  }
  // škodit se dá jen jedním prdem, kolo štěstí může dát jeden navíc, nebo všechny vzít
  const plyn = () => { const p = S.P.find((q) => q.id === id); return Math.max(0, R.prdu(S.prd ? S.prd[me.team] : 0) - (p ? p.bu || 0 : 0)); }, bezPlynu = () => S.prd && S.prd[me.team] < 0;
  const fartBtn = () => { let n = plyn(), wait = false; const txt = () => (n > 1 ? `Prdnout jim do toho (${n}×)` : n ? 'Prdnout jim do toho' : bezPlynu() ? 'Kolo štěstí ti vzalo prdy' : 'Došel ti plyn'), b = el('button', { type: 'button', class: 'main fartb', disabled: !n, onclick: () => { if (n <= 0 || wait) return; n--; wait = true; sfx('fart'); buzz(40); ev('bu'); b.textContent = n ? 'Nabíráš plyn…' : 'Je to venku!'; b.disabled = true; setTimeout(() => { wait = false; b.textContent = txt(); b.disabled = !n; }, R.PRD.wait); } }, txt()); return b; };
  const nelim = () => S && S.ph === 'day' && S.dur >= R.DEN.neomezene && S.rem > 3000; let kapky = 0, konT = 0;
  const dayLeft = () => (S ? rem() - (R.extra(S.fx || R.noFx()) - (S.fx ? S.fx.off[me.team] : 0)) * 1000 : 0);
  let reads = store.get('hejkal-cteni') !== false; const setReads = (v) => { reads = v; store.set('hejkal-cteni', v); if (!v && window.speechSynthesis) speechSynthesis.cancel(); };
  // ---------- přihlášení ----------
  function profile() {
    screen = 'profile'; const d = Object.assign({ nm: '', av: '', lv: 1, team: 0 }, me || {});
    const name = el('input', { id: 'jmeno', maxlength: 12, autocomplete: 'off', value: d.nm, placeholder: 'Jméno', 'aria-label': 'Tvoje jméno' }), err = el('p', { class: 'err', hidden: true }, 'Ještě napiš jméno.');
    const pick = (box, key, val) => { d[key] = val; box.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === String(val))); if (key === 'team') { animals.querySelectorAll('img').forEach((i) => { i.src = figureURL(i.dataset.k, d.team, PEOPLE[i.dataset.k] ? 420 : 200); }); root.dataset.team = d.team; } };
    const choose = (k) => { const q = PEOPLE[k]; pick(animals, 'av', k); if (q) { pick(teams, 'team', q.team); pick(levels, 'lv', q.lv); } err.hidden = true; };
    const fig = (k, n, px) => el('button', { type: 'button', class: PEOPLE[k] ? 'big' : '', 'data-v': k, 'aria-label': n, onclick: () => choose(k) }, el('img', { 'data-k': k, src: figureURL(k, d.team, px), alt: '' }));
    const animals = el('div', { class: 'animals' }, Object.entries(PEOPLE).map(([k, q]) => fig(k, q.n, 420)), Object.entries(KINDS).map(([k, n]) => fig(k, n, 200)));
    const teams = el('div', { class: 'teams' }, [0, 1].map((t) => el('button', { type: 'button', class: 'c' + t, 'data-v': t, onclick: () => pick(teams, 'team', t) }, TEAM[t].n)));
    const levels = el('div', { class: 'levels' }, LV.map(([a, b], i) => el('button', { type: 'button', 'data-v': i, onclick: () => pick(levels, 'lv', i) }, el('b', {}, a), el('span', {}, b))));
    main.className = 'pad'; main.replaceChildren(el('form', { onsubmit: (e) => { e.preventDefault(); d.nm = name.value.trim(); if (!d.av) { err.textContent = 'Ještě vyber postavičku.'; err.hidden = false; scrollTo(0, 0); return; } if (!d.nm) { err.textContent = 'Ještě napiš jméno.'; err.hidden = false; name.focus(); return; } me = d; store.set(PK, me); joined = true; unlock(); wake(); if (me.lv === 0) say('Ahoj ' + me.nm + '!', true); screen = ''; send(); render(); } }, el('h1', {}, 'Kdo jde do lesa?'), name, err, animals, el('h2', {}, 'Tým'), teams, el('h2', {}, 'Otázky'), levels, el('button', { class: 'main' }, 'Jdu do lesa'), el('p', { class: 'hint' }, 'Verze ' + VERSION)));
    pick(animals, 'av', d.av); pick(teams, 'team', d.team); pick(levels, 'lv', d.lv);
  }
  const famebox = (open) => { const r = Fame.top(B, 'best'); return el('details', { class: 'famebox', open: !!open, hidden: !r.length }, el('summary', {}, 'Síň slávy'), el('ol', {}, r.map((p, i) => el('li', {}, el('b', {}, i + 1 + '.'), el('img', { src: figureURL(PEOPLE[p.av] || KINDS[p.av] ? p.av : 'liska', 0, 200, { bare: true }), alt: '' }), el('span', {}, p.nm), el('strong', {}, `${p.best} ${pl(p.best, 'bod', 'body', 'bodů')}`), el('small', {}, `${p.w} ${pl(p.w, 'výhra', 'výhry', 'výher')}`))))); };
  const face = (cls) => el('img', { class: 'face ' + (cls || ''), src: figureURL(me.av, me.team, 600), alt: '' });
  const body = () => { const m = mine(), n = m ? m.pts : 0; return el('p', { class: 'tot' }, `Máš ${n} ${pl(n, 'bod', 'body', 'bodů')}`); };
  const look = (h, p, extra) => { main.className = 'look'; main.replaceChildren(face(), el('h1', {}, h), p ? el('p', {}, p) : '', ...(extra || [])); };

  // ---------- nastavení vedoucího ----------
  function settings() {
    const s = S.set, set = (v) => { Object.assign(S.set, v); ev('set', { v }); };
    const seg = (title, key, opts) => { const box = el('div', { class: 'seg' }, opts.map(([v, t]) => el('button', { type: 'button', 'data-k': key, 'data-v': JSON.stringify(v), 'aria-pressed': String(s[key] === v), onclick: (e) => { box.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', 'false')); e.currentTarget.setAttribute('aria-pressed', 'true'); set({ [key]: v }); } }, t))); return el('div', { class: 'row' }, el('h2', {}, title), box); };
    const posuvnik = () => { const hod = el('b', {}, R.denText(s.day)), r = el('input', { type: 'range', class: 'pos', min: 0, max: R.DEN.max, step: R.DEN.krok, value: s.day, 'aria-label': 'Délka dne', oninput: () => { hod.textContent = R.denText(+r.value); }, onchange: () => set({ day: +r.value }) }); return el('div', { class: 'row posuv' }, el('h2', {}, 'Délka dne', hod), r, el('div', { class: 'meze' }, el('span', {}, 'Bez omezení'), el('span', {}, '5 minut'))); };
    const prize = el('input', { id: 'vyhra', maxlength: 60, autocomplete: 'off', placeholder: 'Třeba: kdo vyhraje, vybírá film', value: store.get('hejkal-vyhra') || s.prize || '' }); let tm;
    prize.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(() => { store.set('hejkal-vyhra', prize.value); set({ prize: prize.value.trim() }); }, 500); });
    if (prize.value && prize.value !== s.prize && !s.secret) set({ prize: prize.value });
    const go = el('button', { type: 'button', class: 'main go', onclick: () => { clearTimeout(tm); store.set('hejkal-vyhra', prize.value); set({ prize: prize.value.trim() }); ev('start'); } }, 'Začít hru');
    return el('section', { class: 'boss' }, el('div', { class: 'row' }, el('h2', {}, 'O co hrajeme'), prize), el('div', { class: 'marbi' }, el('img', { src: figureURL('marbi', s.bot === 1 ? 1 : 0, 360), alt: '' }), el('p', {}, 'Nesešli jste se čtyři? Marbí doplní tým. Občas něco ví a občas něco plácne.')), seg('Komu Marbí pomáhá', 'bot', [[-1, 'Nikomu'], [0, 'Modrým'], [1, 'Červeným']]), seg('Jak je Marbí chytrá', 'smart', [[0, 'Popleta'], [1, 'Tak akorát'], [2, 'Chytrá']]), seg('Ukázat výhru', 'secret', [[false, 'Hned'], [true, 'Až na konci']]), seg('Počet nocí', 'nights', [[3, '3'], [5, '5'], [7, '7']]), posuvnik(), seg('Výhoda pro děti', 'adv', [[0, 'Žádná'], [1, 'Malá'], [2, 'Velká']]), seg('Pomocník nosí dárky tomu, kdo prohrává', 'owl', [[true, 'Ano'], [false, 'Ne']]), seg('Útěk před Hejkalem', 'hard', [[0, 'Lehký'], [1, 'Střední'], [2, 'Těžký']]), seg('Vtipný záznam po noci', 'zaz', [[true, 'Ano'], [false, 'Ne']]), seg('Minihra a kolo štěstí', 'wheel', [[true, 'Ano'], [false, 'Ne']]), seg('Prdy a Pechvogel', 'fun', [[true, 'Ano'], [false, 'Ne']]), go, el('p', { class: 'hint' }));
  }
  function helpers() {
    const box = el('div', { class: 'helpers' }, Object.entries(HELPERS).map(([k, h]) => el('button', { type: 'button', 'data-h': k, onclick: () => { S.help[me.team] = k; sfx(h.s); ev('pom', { v: k }); paintHelp(); } }, el('img', { src: figureURL(k, me.team, 320), alt: '' }), h.n)));
    const rd = me.lv === 0 ? el('div', { class: 'row' }, el('h2', {}, 'Číst otázky nahlas'), el('div', { class: 'seg rd' }, [[true, 'Ano'], [false, 'Ne']].map(([v, t]) => el('button', { type: 'button', 'aria-pressed': String(reads === v), onclick: (e) => { setReads(v); e.currentTarget.parentNode.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); } }, t)))) : '';
    return el('div', {}, rd, el('h2', {}, 'Kdo vám bude nosit dárky?'), box);
  }
  const vyhozen = () => { screen = 'ven'; look('Hraje se bez tebe', 'Vedoucí tě ze hry odpojil. Když budeš chtít zpátky, ťukni.', [el('button', { type: 'button', class: 'main', onclick: () => { zn = ven; ven = 0; joined = true; screen = ''; send(); render(); } }, 'Vrátit se do hry')]); };
  const paintHelp = () => main.querySelectorAll('.helpers button').forEach((b) => b.setAttribute('aria-pressed', String((S.help || [])[me.team] === b.dataset.h)));
  function lobby() {
    const p = mine(), isBoss = boss(), key = 'lobby' + isBoss + me.team;
    if (screen !== key) {
      screen = key; main.className = 'pad lobby';
      main.replaceChildren(el('p', { class: 'bezzvuku', hidden: S.zv !== false }, 'Televize nemá zapnutý zvuk. Zmáčkni na ní OK.'), el('div', { class: 'who' }, face('small'), el('div', {}, el('h1', {}, me.nm), el('p', {}, TEAM[me.team].n + ', ' + LV[me.lv][0].toLowerCase()))), el('div', { class: 'two' }, el('button', { type: 'button', onclick: () => { me.team = 1 - me.team; store.set(PK, me); root.dataset.team = me.team; send(); lobby(); } }, 'Změnit tým'), el('button', { type: 'button', onclick: profile }, 'Upravit')), el('div', { class: 'camps' }, el('div', { class: 'c0' }), el('div', { class: 'c1' })), helpers(), isBoss ? settings() : el('p', { class: 'wait' }), famebox(!isBoss), isBoss ? '' : el('button', { type: 'button', class: 'link', onclick: () => ev('boss') }, 'Chci hru vést já'));
    }
    [0, 1].forEach((t) => { const b = main.querySelector('.camps .c' + t), names = S.P.filter((x) => x.team === t); const k = JSON.stringify(names.map((x) => [x.nm, x.on, x.id])); if (b && b.dataset.k !== k) { b.dataset.k = k; b.replaceChildren(el('b', {}, TEAM[t].n), ...(names.length ? names.map((x) => el('span', { class: x.on ? '' : 'zz' }, x.nm, isBoss && x.id !== id ? el('button', { type: 'button', class: 'ven', 'aria-label': 'Vyhodit ' + x.nm, onclick: (e) => { const q = e.currentTarget; if (x.on && !x.bot && q.textContent !== 'Vyhodit?') { q.textContent = 'Vyhodit?'; setTimeout(() => { q.textContent = '✕'; }, 3000); return; } ev('vyhod', { id: x.id }); sfx('click'); } }, '✕') : '')) : [el('span', { class: 'zz' }, 'zatím nikdo')])); } });
    if (!out.some((e) => e.k === 'pom')) paintHelp(); { const bz = main.querySelector('.bezzvuku'); if (bz) bz.hidden = S.zv !== false; const r = main.querySelector('.pos'); if (r && document.activeElement !== r && +r.value !== S.set.day && !out.some((e) => e.k === 'set')) { r.value = S.set.day; main.querySelector('.posuv b').textContent = R.denText(S.set.day); } } if (!out.some((e) => e.k === 'set')) main.querySelectorAll('.seg [data-k]').forEach((b) => b.setAttribute('aria-pressed', String(JSON.stringify(S.set[b.dataset.k]) === b.dataset.v))); const L = S.P.find((x) => x.id === S.lead), w = main.querySelector('.wait'); if (w) w.textContent = L && p ? `Hru spustí ${L.nm}.` : 'Připojuji tě k ohni…';
    const ok = [0, 1].every((t) => S.P.some((x) => x.team === t)), go = main.querySelector('.go'); if (go) { go.disabled = !ok; main.querySelector('.hint').textContent = ok ? '' : 'V každém týmu musí být aspoň jeden hráč.'; }
  }
  // ---------- den: otázky ----------
  let Q = null, lock = false, res = 'wood', tmr = 0, qEnd = 0, streak = 0, sincePech = 0, twice = false, skips = 2, skipDay = 0, over = false, lastBeep = 0;
  function day() {
    if (S.full && S.full[me.team]) { const key = 'full' + S.nt + !!S.full[1 - me.team]; if (screen === key) return; screen = key; clearTimeout(tmr); lock = true; qEnd = 0; Q = null; if (window.speechSynthesis) speechSynthesis.cancel(); sfx('win'); buzz([60, 40, 60, 40, 160]); look('Máte všechno!', S.full[1 - me.team] ? 'Oba týmy mají plno, den končí.' : bezPlynu() ? 'Dřevo, jídlo i zvířátko. Pro vás den končí.' : plyn() > 1 ? 'Dřevo, jídlo i zvířátko. Pro vás den končí. Máš 2 prdy na škození soupeřům.' : 'Dřevo, jídlo i zvířátko. Pro vás den končí. Máš 1 prd na škození soupeřům.', S.full[1 - me.team] ? [] : [fartBtn()]); return; }
    if (screen !== 'day') {
      screen = 'day'; lock = false; Q = null; over = false; main.className = 'day'; if (skipDay !== S.nt) { skipDay = S.nt; skips = 2; }
      const tabs = el('div', { class: 'tabs' }, Object.keys(RES).map((k) => el('button', { type: 'button', 'data-k': k, onclick: () => { res = k; mark(); sfx('click'); ev('res', { v: k }); } }, el('i', { html: ICON[k] }), RES[k], el('u', {}, el('b')))));
      main.replaceChildren(tabs, el('div', { class: 'clockrow' }, el('div', { class: 'time' }, el('b')), el('strong', { class: 'secs', role: 'timer' }), nelim() && boss() ? el('button', { type: 'button', class: 'konecdne', onclick: (e) => { const b = e.currentTarget; if (Date.now() < konT) { ev('konecdne'); b.disabled = true; } else { konT = Date.now() + 3500; b.textContent = 'Opravdu?'; setTimeout(() => { b.textContent = 'Ukončit den'; }, 3500); } } }, 'Ukončit den') : ''), el('section', { class: 'q' }), el('div', { class: 'opts' }), el('button', { type: 'button', class: 'skip', onclick: skip }), el('div', { class: 'red' })); mark(); skipText(); if (S.fx && S.fx.snot[me.team] && S.rem > S.dur - 4000 && kapky !== S.nt) { kapky = S.nt; drips(); } ask();
    }
    const T = S.T[me.team], f = { wood: T.fire / 100, food: T.food / S.need, track: S.sv && S.sv[me.team] ? 1 : T.anp / S.cost }; for (const k in f) main.querySelector(`.tabs [data-k=${k}] u b`).style.width = Math.min(100, Math.round(f[k] * 100)) + '%';
  }
  const skipText = () => { const b = main.querySelector('.skip'); if (!b) return; b.disabled = skips <= 0; b.textContent = skips > 0 ? `Nevím, přeskočit (${skips}×)` : 'Přeskočení na dnešek došla'; };
  function skip() { // otázku přeskočí, ale čtyři vteřiny jen kouká na televizi
    if (lock || skips <= 0 || !Q || dayLeft() <= 0 || S.pz) return; lock = true; skips--; qEnd = 0; sfx('tap'); if (window.speechSynthesis) speechSynthesis.cancel(); ev('skip', { h: Q.h }); skipText(); const sec = main.querySelector('.q'); main.querySelectorAll('.opts button').forEach((b) => b.classList.add('dim')); let n = 4; const step = () => { if (screen !== 'day') return; if (n === 0) return ask(); sec.className = 'q look2'; sec.replaceChildren(el('h1', {}, 'Koukej na televizi'), el('p', { class: 'big' }, String(n--))); clearTimeout(tmr); tmr = setTimeout(step, 1000); }; step();
  }
  function drips() { for (let i = 0; i < 4; i++) { const d = el('button', { type: 'button', class: 'drip d' + i, 'aria-label': 'Setři sopel', html: ICON.sopel, onpointerdown: (e) => { e.preventDefault(); sfx('squelch'); buzz(30); d.remove(); } }); main.append(d); setTimeout(() => d.remove(), 25000); } }
  const mark = () => main.querySelectorAll('.tabs button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === res)));
  function ask() {
    if (screen !== 'day') return; if (dayLeft() <= 0) return finish(); Q = nextQuestion(me.lv, new Set(S.us || [])); lock = false; qEnd = Q.limit ? Date.now() + Q.limit * 1000 : 0; const q = Q, sec = main.querySelector('.q');
    sec.className = 'q'; sec.replaceChildren(el('h1', { class: q.q.length > 52 ? 'long' : '' }, q.q), q.show ? el('div', { class: 'show' }, q.show.map((e) => el('span', {}, e))) : '', me.lv === 0 ? el('div', { class: 'ears' }, el('button', { type: 'button', class: 'ear', onclick: () => say(q.say, true) }, el('i', { html: ICON.ear }), 'Přečíst'), el('button', { type: 'button', class: 'ear tog', 'aria-pressed': String(reads), 'aria-label': reads ? 'Vypnout čtení nahlas' : 'Zapnout čtení nahlas', onclick: (e) => { setReads(!reads); const b = e.currentTarget; b.setAttribute('aria-pressed', String(reads)); b.setAttribute('aria-label', reads ? 'Vypnout čtení nahlas' : 'Zapnout čtení nahlas'); b.replaceChildren(el('i', { html: reads ? ICON.ear : ICON.mute }), reads ? 'Čtení zapnuté' : 'Čtení vypnuté'); } }, el('i', { html: reads ? ICON.ear : ICON.mute }), reads ? 'Čtení zapnuté' : 'Čtení vypnuté')) : '', q.limit ? el('div', { class: 'lim' }, el('b')) : '');
    main.querySelector('.opts').replaceChildren(...q.o.map((o, i) => el('button', { type: 'button', class: o.e || o.c ? 'pic' : o.big ? 'num' : o.t.length > 18 ? 'sm' : '', 'aria-label': o.t, onclick: () => answer(i) }, el('s', {}, 'ABCD'[i]), o.e ? el('em', {}, o.e) : o.c ? el('em', { class: 'dot', style: 'background:' + o.c }) : '', (o.e || o.c) && q.hideT ? '' : el('span', {}, o.t))));
    if (me.lv === 0 && reads) say(q.say, true);
  }
  function finish() { // týmu došel čas dřív než druhému
    if (over) return; over = true; lock = true; qEnd = 0; Q = null; clearTimeout(tmr); if (window.speechSynthesis) speechSynthesis.cancel(); const sec = main.querySelector('.q'); sec.className = 'q look2'; sec.replaceChildren(el('h1', {}, 'Čas vypršel!'), el('p', {}, 'Koukej na televizi, druhý tým ještě dobíhá.')); main.querySelector('.opts').replaceChildren(); main.querySelector('.skip').hidden = true;
  }
  function pech(sec) { // správně, ale smůla: bod uletí a další platí dvakrát
    sincePech = 0; twice = true; ev('pech', { v: res, h: Q.h }); setTimeout(() => sfx('fart'), 160); buzz([40, 30, 40, 30, 40, 30, 260]); sec.className = 'q pech'; sec.replaceChildren(el('div', { class: 'bird', html: ICON.ptak }), el('h1', {}, 'Pechvogel!'), el('p', {}, 'Správně, ale bod ti uletěl. Příští platí dvakrát!')); if (me.lv === 0 && reads) setTimeout(() => say('Pechfógl! Příští platí dvakrát!', true), 1100); clearTimeout(tmr); tmr = setTimeout(ask, me.lv === 0 ? 4200 : 3000);
  }
  function answer(i) {
    if (lock || !Q || !S || S.ph !== 'day' || S.pz || dayLeft() <= 0) return; lock = true; const ok = i >= 0 && Q.o[i].ok, b = main.querySelectorAll('.opts button'), sec = main.querySelector('.q');
    b.forEach((x, j) => x.classList.add(Q.o[j].ok ? 'yes' : j === i ? 'bad' : 'dim')); qEnd = 0;
    sfx('click');
    if (ok && S.set.fun !== false && ++sincePech > 3 && Math.random() < 0.14) return pech(sec);
    if (ok) { streak++; buzz(30); sfx('ok'); sec.classList.add('yes'); ev('ok', twice ? { v: res, x: 2, h: Q.h } : { v: res, h: Q.h }); twice = false; } else { streak = 0; buzz([60, 50, 60]); sfx('no'); sec.classList.add('bad'); ev('no', { h: Q.h }); }
    clearTimeout(tmr); tmr = setTimeout(ask, ok ? 600 : me.lv === 2 ? 2400 : 2000);
  }
  // ---------- noc: útěk, nebo sekání klacků ----------
  let taps = 0, tapT = 0, rn = null; const FOOT = '<svg viewBox="0 0 60 100" aria-hidden="true"><path d="M30 24c17 0 21 15 19 30-2 12-4 14-4 24 0 12-5 20-15 20S16 90 16 78c0-10-4-14-5-26C9 38 13 24 30 24z" fill="currentColor"/><circle cx="13" cy="17" r="7" fill="currentColor"/><circle cx="27" cy="11" r="6.500" fill="currentColor"/><circle cx="40" cy="12" r="5.500" fill="currentColor"/><circle cx="50" cy="19" r="4.500" fill="currentColor"/></svg>';
  const live = () => S && S.ph === 'run' && !S.pz && rem() > 600, gagBox = (ic, txt) => { const g = el('div', { class: 'gag' }, el('i', { html: ic }), el('b', {}, txt)); main.append(g); setTimeout(() => g.remove(), 1500); };
  const sendTaps = () => { const n = Date.now(); clearTimeout(tmr); if (n - tapT > 240) { tapT = n; ev('tap', { c: taps }); } else tmr = setTimeout(() => { tapT = Date.now(); ev('tap', { c: taps }); }, 250); };
  function run() {
    const hunted = S.atk.includes(me.team), bezim = hunted && (!S.bezi || S.bezi[me.team] === id), key = 'run' + S.nt + hunted + bezim; if (screen === key) { if (rn && bezim && rn.cil !== cil()) { rn.cil = cil(); paintRun(); } if (rn && bezim) for (const l of S.lg || []) if (!rn.seen.has(l)) { rn.seen.add(l); rn.logs.push(Date.now() + R.TRIP.fly); } return; }
    const fresh = screen.indexOf('run' + S.nt) !== 0; screen = key; if (fresh) taps = 0; clearTimeout(tmr); if (bezim) flee(); else if (hunted) mir(); else chop();
  }
  const cil = () => R.goal(me.lv, S.set.hard === undefined ? 1 : S.set.hard, S.nt, S.P.filter((p) => p.team === me.team).length > 1, S.hits ? S.hits[me.team] : 0);
  function flee() {
    const hard = S.set.hard === undefined ? 1 : S.set.hard, goal = cil(), fill = el('b'), x0 = Math.random(); rn = { cil: goal, fill, side: 0, last: 0, stop: 0, seen: new Set(S.lg || []), logs: [], next: 0, prd: S.set.fun !== false && x0 < 0.5 ? Math.floor(goal * (0.3 + Math.random() * 0.35)) : 0, hard };
    const r = rn, pads = [0, 1].map((s) => el('button', { type: 'button', class: 'foot f' + s + (s === 0 ? ' on' : ''), 'aria-label': s ? 'Pravá' : 'Levá', html: FOOT, onpointerdown: (e) => { e.preventDefault(); unlock(); const now = Date.now(); if (!live() || now < r.stop) return; if (s !== r.side) { if (me.lv > 0 && now - r.last > 130) { taps = Math.max(0, taps - 1); buzz(40); paintRun(); } return; } r.side = 1 - s; r.last = now; taps++; buzz(12); sfx('step', 0.85, 0, s); pads.forEach((p, i) => p.classList.toggle('on', i === r.side)); if (r.prd && taps >= r.prd) { r.prd = 0; taps = Math.min(rn.cil - 1, taps + 4); setTimeout(() => sfx('fart'), 60); ev('fart', { v: 'strach' }); gagBox(ICON.puff, 'Prd strachy! +4 kroky'); } paintRun(); sendTaps(); } }));
    main.className = 'run hunted'; main.replaceChildren(el('h1', {}, 'Utíkej! Levá, pravá!'), el('div', { class: 'time big' }, fill), el('div', { class: 'pads' }, pads)); if (me.lv === 0 && reads) say('Utíkej! Levá, pravá!', true);
  }
  const paintRun = () => { rn.fill.style.width = Math.min(100, (100 * taps) / rn.cil) + '%'; const d = taps >= rn.cil; if (main.classList.contains('done') !== d) { main.classList.toggle('done', d); main.querySelector('h1').textContent = d ? 'Jsi v bezpečí!' : 'Utíkej! Levá, pravá!'; } };
  function tripLog() { // zakopnutí o klacek od soupeřů
    const r = rn; taps = Math.max(0, taps - R.TRIP.back); r.stop = Date.now() + R.TRIP.stop; buzz([60, 40, 200]); sfx('log'); ev('splat'); gagBox(ICON.wood, 'Klacek! Bác!'); main.classList.add('frozen'); setTimeout(() => main.classList.remove('frozen'), R.TRIP.stop); paintRun(); sendTaps();
  }
  function mir() { // spoluhráč na zádech: Hejkal běhá sem a tam, trefit ho, když je v zaměřovači
    const [per, sir] = R.BOBEK.pole[me.lv], hej = el('div', { class: 'cilH' }, el('img', { src: hejkalURL(), alt: '' }), el('i', { class: 'flek', html: ICON.bobek })), zona = el('div', { class: 'zamer' }), pole = el('div', { class: 'strel' }, zona, hej), zas = el('div', { class: 'dots' }, Array.from({ length: R.BOBEK.max }, () => el('i'))), btn = el('button', { type: 'button', class: 'chop hazej', onpointerdown: (e) => { e.preventDefault(); pal(); } }, el('i', { html: ICON.bobek }), 'Hoď bobek!');
    rn = { mir: true, mk: hej, per, t0: Date.now(), w: sir, hits: 0, lock: 0, ze: 0, zpom: 0 }; const r = rn; zona.style.width = sir * 100 + '%'; zona.style.left = (0.5 - sir / 2) * 100 + '%';
    const pal = () => { unlock(); const now = Date.now(); if (!live() || now < r.lock) return; r.lock = now + R.BOBEK.cekej; const p = pos(r, now), trefa = Math.abs(p - 0.5) <= sir / 2 + 0.02, dost = r.hits >= R.BOBEK.max; sfx('hop'); buzz(20); btn.classList.add('nabiji'); setTimeout(() => btn.classList.remove('nabiji'), R.BOBEK.cekej); const b = el('i', { class: 'letiB' + (trefa ? '' : ' mimo'), html: ICON.bobek }); pole.append(b); setTimeout(() => b.remove(), 620); ev('bobek', { h: trefa ? 1 : 0 });
      if (trefa) { r.stuj = now + 300; setTimeout(() => { if (rn !== r) return; sfx('squelch'); buzz([30, 30, 90]); hej.classList.add('zasah'); if (!dost) { r.hits++; [...zas.children].forEach((x, i) => { x.className = i < r.hits ? 'on' : ''; }); gagBox(ICON.bobek, r.hits >= R.BOBEK.max ? 'Třetí zásah! Hejkal nestíhá.' : 'Plác! Hejkal zpomalil.'); } setTimeout(() => hej.classList.remove('zasah'), 900); }, 300); r.t0 += 900; } else setTimeout(() => sfx('no'), 320); };
    const b = S.P.find((p) => p.id === (S.bezi || [])[me.team]); main.className = 'run hunted'; main.replaceChildren(el('h1', {}, 'Házej po Hejkalovi bobky!'), zas, pole, btn, el('p', { class: 'kdoB' }, b ? `Běží: ${b.nm}. Každý zásah ukrátí cestu.` : '')); if (me.lv === 0 && reads) say('Ťukni, když je Hejkal uprostřed.', true);
  }
  function chop() { // sekání: trefit ostřím zelené pole, pak hodit klacek
    const [need, per, wid] = R.CHOP[me.lv], dots = el('div', { class: 'dots' }, Array.from({ length: need }, () => el('i'))), zone = el('u'), mk = el('b'), btn = el('button', { type: 'button', class: 'chop', onpointerdown: (e) => { e.preventDefault(); hit(); } }); rn = { chop: true, mk, per, t0: Date.now(), z: 0.5, w: wid, hits: 0, thrown: 0, lock: 0, ready: false }; const r = rn;
    const place = () => { r.w = Math.max(wid * 0.7, wid * (1 - r.hits * 0.1)); r.z = 0.08 + Math.random() * (0.84 - r.w); zone.style.left = r.z * 100 + '%'; zone.style.width = r.w * 100 + '%'; }, paint = () => { [...dots.children].forEach((x, i) => { x.className = i < r.hits ? 'on' : ''; }); btn.className = 'chop' + (r.ready ? ' go' : ''); btn.replaceChildren(el('i', { html: r.ready ? ICON.wood : ICON.axe }), r.thrown >= 2 && !r.ready ? 'Klacky došly' : r.ready ? 'Hoď klacek!' : 'Sekni!'); btn.disabled = r.thrown >= 2 && !r.ready; };
    const hit = () => { unlock(); const now = Date.now(); if (!live() || now < r.lock) return; if (r.ready) { r.ready = false; r.thrown++; r.hits = 0; sfx('log'); buzz(40); ev('throw'); gagBox(ICON.wood, 'Letí jim pod nohy!'); place(); paint(); return; } if (r.thrown >= 2) return; const p = pos(r, now); if (p >= r.z - 0.015 && p <= r.z + r.w + 0.015) { r.hits++; sfx('log'); buzz(25); if (r.hits >= need) { r.ready = true; sfx('ok'); } place(); } else { r.lock = now + 700; sfx('no'); buzz([40, 40, 40]); main.classList.add('miss'); setTimeout(() => main.classList.remove('miss'), 650); } paint(); };
    main.className = 'run safe'; main.replaceChildren(el('h1', {}, 'Nasekej klacek a hoď jim ho pod nohy!'), dots, el('div', { class: 'meter' }, zone, mk), btn); place(); paint(); if (me.lv === 0 && reads) say('Sekej dřevo! Ťukni, když je sekera v zeleném poli.', true);
  }
  const pos = (r, now) => { const u = ((now - r.t0) % (2 * r.per)) / r.per; return u < 1 ? u : 2 - u; };
  function vyberBezce() { // před během: kdo z týmu poběží
    const L = S.P.filter((p) => p.team === me.team), b = (S.bezi || [])[me.team], ja_ = b === id; if (L.length < 2) return look('Hejkal jde k vám!', 'Střídej levou a pravou nohu, co nejrychleji to jde.');
    const q = L.find((p) => p.id === b); main.className = 'look vyber_'; main.replaceChildren(el('h1', {}, b ? (ja_ ? 'Běžíš ty!' : 'Házíš bobky!') : 'Kdo z vás poběží?'), el('p', {}, b ? (ja_ ? 'Střídej levou a pravou nohu. Ostatní ti sedí na zádech a brání tě.' : `Běží ${q ? q.nm : 'kamarád'}. Ty Hejkala zpomaluješ bobky: ťukni, když je uprostřed.`) : 'Druhý bude sedět na zádech a házet po Hejkalovi bobky.'),
      el('div', { class: 'bezci' }, L.map((p) => el('button', { type: 'button', 'data-id': p.id, 'aria-pressed': String(p.id === b), onclick: () => { ev('bezi', { id: p.id }); sfx('click'); buzz(25); } }, el('img', { src: figureURL(p.av, p.team, 300), alt: '' }), el('b', {}, p.id === id ? 'Já' : p.nm), el('i', { html: !b ? '' : p.id === b ? ICON.track : ICON.bobek }), el('small', {}, !b ? 'poběží' : p.id === b ? 'běží' : 'hází'))))); if (!b) { buzz([60, 40, 60]); if (me.lv === 0 && reads) say('Kdo z vás poběží?', true); }
  }
  // ---------- minihra pro tým, který Hejkal nehonil ----------
  let mg = null; const score = (n) => { mg.n = Math.max(0, n); mg.out.textContent = mg.n; const st = R.stars(mg.g, me.lv, mg.n); [...mg.st.children].forEach((x, i) => x.classList.toggle('on', i < st)); ev('mg', { s: mg.n }); };
  function mini() {
    const key = 'mini' + S.nt + S.out.game; if (screen === key) return; screen = key; clearTimeout(tmr); const g = S.out.game, mineT = S.out.champ === me.team;
    if (!mineT) { mg = null; look('Teď hraje druhý tým', bezPlynu() ? 'Koukej na televizi a fandi.' : plyn() > 1 ? 'Máš 2 prdy. Zdrží je to!' : 'Máš 1 prd. Vyber si tu správnou chvíli!', [fartBtn()]); return; }
    const T = { svetlusky: ['Chytej světlušky!', 'Ťukej na světlušky, soplům se vyhni.'], pamet: ['Zopakuj tvary!', 'Koukej na pořadí a pak ho naťukej.'], mlyn: ['Tref mlýnské kolo!', 'Ťukni, když je ručička v zeleném poli.'] }[g], field = el('div', { class: 'field ' + g }), out = el('strong', {}, '0'), st = el('div', { class: 'stars' }, [1, 2, 3].map(() => el('i', { html: ICON.star }))); mg = { g, n: 0, field, out, st, on: false, next: 0 };
    main.className = 'mgame'; main.replaceChildren(el('div', { class: 'mh' }, el('h1', {}, T[0]), out), st, el('div', { class: 'time' }, el('b')), field); field.append(el('p', { class: 'tip' }, T[1])); if (me.lv === 0 && reads) say(T[1], true);
  }
  function miniStart() { mg.on = true; mg.field.replaceChildren(); if (mg.g === 'pamet') memo(); if (mg.g === 'mlyn') mill(); }
  function fly() { // světluška nebo sopel
    const m = mg, bad = Math.random() < [0.16, 0.24, 0.3][me.lv], life = [1500, 1150, 880][me.lv], b = el('button', { type: 'button', class: 'fly' + (bad ? ' bad' : ''), 'aria-label': bad ? 'Sopel' : 'Světluška', style: `left:${2 + Math.random() * 64}%;top:${2 + Math.random() * 76}%`, html: bad ? ICON.sopel : '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="26" r="21" fill="#ffe86a" fill-opacity=".35"/><ellipse cx="14" cy="19" rx="11" ry="6" fill="#d8f3ff" transform="rotate(28 14 19)"/><ellipse cx="34" cy="19" rx="11" ry="6" fill="#d8f3ff" transform="rotate(-28 34 19)"/><ellipse cx="24" cy="30" rx="8" ry="11" fill="#ffd53a"/><circle cx="24" cy="17" r="7" fill="#4a3322"/><circle cx="21.500" cy="16" r="1.800" fill="#fff"/><circle cx="26.500" cy="16" r="1.800" fill="#fff"/></svg>', onpointerdown: (e) => { e.preventDefault(); if (!m.on || mg !== m) return; b.remove(); if (bad) { sfx('squelch'); buzz([50, 30, 50]); score(m.n - 2); } else { sfx('tap'); buzz(15); score(m.n + 1); } } }); m.field.append(b); setTimeout(() => b.remove(), life);
  }
  function memo() { const m = mg, all = Object.keys(SHAPES); let len = [2, 3, 3][me.lv], seq = [], at2 = -1; const info = el('p', { class: 'tip' }), btns = el('div', { class: 'shapes' }, all.map((x) => el('button', { type: 'button', 'aria-label': SHAPES[x][0], html: shape(x), onpointerdown: (e) => { e.preventDefault(); if (!m.on || at2 < 0) return; const b = e.currentTarget; b.classList.add('lit'); setTimeout(() => b.classList.remove('lit'), 160); if (x !== seq[at2]) { at2 = -1; sfx('no'); buzz(60); info.textContent = 'Vedle! Ještě jednou.'; setTimeout(show, 800); return; } sfx('tap'); at2++; if (at2 === seq.length) { at2 = -1; len++; sfx('ok'); score(m.n + 1); info.textContent = 'Výborně!'; setTimeout(show, 600); } } })));
    const show = () => { if (!m.on || mg !== m) return; seq = []; while (seq.length < len) { const x = all[Math.floor(Math.random() * 4)]; if (x !== seq[seq.length - 1]) seq.push(x); } info.textContent = 'Koukej…'; const dt = [560, 430, 360][me.lv]; seq.forEach((x, i) => setTimeout(() => { if (mg !== m) return; const b = btns.children[all.indexOf(x)]; b.classList.add('lit'); setTimeout(() => b.classList.remove('lit'), dt * 0.66); }, 250 + i * dt)); setTimeout(() => { at2 = 0; info.textContent = 'Teď ty!'; }, 250 + seq.length * dt); }; m.field.append(info, btns); show();
  }
  function mill() { const m = mg, arc = (a, w) => { const p = (x) => [50 + 40 * Math.sin(x), 50 - 40 * Math.cos(x)], [x0, y0] = p(a), [x1, y1] = p(a + w); return `M${x0} ${y0}A40 40 0 0 1 ${x1} ${y1}`; }; Object.assign(m, { a: 0, z: 2, w: [1.25, 0.95, 0.75][me.lv], sp: [2.3, 3, 3.7][me.lv], t: Date.now(), lock: 0 });
    const ns = (h) => { const d = document.createElement('div'); d.innerHTML = h; return d.firstChild; }, svg = ns('<svg viewBox="0 0 100 100" class="mill" aria-hidden="true"><circle cx="50" cy="50" r="40" fill="none" stroke="#6b4128" stroke-width="15"/><path class="z" fill="none" stroke="#7ddc6a" stroke-width="15"/><g class="h"><path d="M50 50V9" stroke="#fff3d6" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="10" r="6.500" fill="#ffc23d" stroke="#2b1a12" stroke-width="2"/></g><circle cx="50" cy="50" r="9" fill="#a46a40"/></svg>'), z = svg.querySelector('.z'); m.h = svg.querySelector('.h'); const put = () => { m.z = (m.a + 1.4 + Math.random() * 3) % (2 * Math.PI); z.setAttribute('d', arc(m.z, m.w)); }; put();
    m.field.append(svg, el('button', { type: 'button', class: 'main', onpointerdown: (e) => { e.preventDefault(); if (!m.on || Date.now() < m.lock) return; const d = ((m.a - m.z) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI); if (d <= m.w + 0.1 || d > 2 * Math.PI - 0.1) { sfx('log'); buzz(20); m.sp *= -1.045; m.w = Math.max(0.5, m.w * 0.96); score(m.n + 1); put(); } else { sfx('no'); buzz(60); m.lock = Date.now() + 600; } } }, 'Teď!'));
  }
  // ---------- kolo štěstí ----------
  function wheel() {
    const w = S.out.wheel, c = S.out.champ === me.team, key = 'wheel' + S.nt + !!w.on + !!w.done; if (screen === key) return; screen = key; mg = null; clearTimeout(tmr); const k = w.seg[w.idx], good = !R.SMULA.includes(k);
    if (!w.on) return c ? look('Kolo štěstí!', ['Nula hvězdiček, na kole je hodně smůly.', 'Jedna hvězdička.', 'Dvě hvězdičky!', 'Tři hvězdičky, skoro samé výhry!'][S.out.st], [el('button', { type: 'button', class: 'main spin', onclick: (e) => { e.currentTarget.disabled = true; sfx('click'); ev('spin'); } }, 'Roztočit!')]) : look('Soupeři točí kolem', 'Drž palce, ať jim padne Pechvogel!');
    if (!w.done) return look('Točí se…', 'Koukej na televizi!');
    const us = { casplus: 'Zítra máte o 5 vteřin víc.', casminus: 'Soupeři budou mít o 5 vteřin míň.', pul: 'Soupeřům se zítra počítá jen půlka dřeva.', sopel: 'Soupeřům kápne zítra na displej sopel.', jidlo: 'Dostali jste košík jídla.', dvakrat: 'První tři správné odpovědi platí dvakrát.', srdce: 'Máte srdíčko navíc.', drevo: 'Dostali jste hromadu dřeva.', prdy: 'Každý z vás má do dalšího kola o jeden prd navíc.', bezprdu: 'Došel vám plyn. Do dalšího kola nikdo z vás neprdí.', pech: 'Zítra máte o 5 vteřin míň.' }, them = { casminus: 'Zítra máte o 5 vteřin míň.', pul: 'Zítra se vám počítá jen půlka dřeva.', sopel: 'Zítra vám kápne na displej sopel. Setřete ho prstem!', prdy: 'Každý z nich má o jeden prd navíc. Držte si nosy!' };
    if (c) { look(good ? 'Povedlo se!' : k === 'bezprdu' ? 'Žádné prdy!' : 'Pechvogel!', us[k]); if (!good) { sfx(k === 'bezprdu' ? 'no' : 'fart'); buzz([40, 30, 40, 30, 260]); } else { sfx('ok'); buzz(60); } } else look(good ? (them[k] ? 'Naschvál od soupeřů' : 'Soupeři si polepšili') : k === 'bezprdu' ? 'Mají utrum!' : 'Ha, Pechvogel!', good ? them[k] || { casplus: 'Zítra mají o 5 vteřin víc.', jidlo: 'Dostali košík jídla.', dvakrat: 'První tři odpovědi mají za dvojnásobek.', srdce: 'Mají srdíčko navíc.', drevo: 'Dostali hromadu dřeva.' }[k] : k === 'bezprdu' ? 'Soupeřům došel plyn. Do dalšího kola vám do ničeho neprdnou.' : 'Zítra mají o 5 vteřin míň.');
  }
  // ---------- přepínání obrazovek ----------
  const ctl = () => (boss() ? [el('div', { class: 'two' }, el('button', { type: 'button', onclick: () => ev('pause') }, S.pz ? 'Pokračovat' : 'Pauza'), el('button', { type: 'button', onclick: () => ev('stop') }, 'Ukončit hru'))] : []);
  function render() {
    if (ven) return;
    if (!joined) return; root.dataset.team = me.team; if (screen === 'profile') return;
    if (!S) { if (screen !== 'wait') { screen = 'wait'; look('Hledám televizi…', 'Na televizi musí být otevřená hra s kódem ' + code + '.', [el('button', { type: 'button', class: 'link', onclick: () => { location.href = location.href.split('#')[0]; } }, 'Zadat jiný kód')]); } return; }
    const ph = S.ph; if (ph === 'lobby') return lobby(); if (!mine()) { if (screen !== 'join') { screen = 'join'; look('Připojuji tě k ohni…'); } return; }
    if (S.pz) { if (screen !== 'pz' + boss()) { screen = 'pz' + boss(); look('Pauza', boss() ? '' : 'Za chvíli pokračujeme.', ctl()); } return; }
    if (ph === 'day') return day(); if (ph === 'run') return run(); rn = null; if (ph === 'mini') return mini(); if (ph === 'wheel' && S.out.wheel) return wheel(); mg = null;
    const key = ph + S.nt + boss() + (ph === 'hunt' ? (S.bezi || []).join() : ''); if (screen === key) return; screen = key; clearTimeout(tmr); const t = me.team, o = S.out || {}, hunted = S.atk.includes(t), y = boss();
    if (ph === 'intro') look('Koukej na televizi', 'Za chvilku svítá a začínáme sbírat.', ctl());
    else if (ph === 'dinner') look(o.dine[t] ? 'Mňam, večeře!' : 'Kručí vám v břiše', o.dine[t] ? 'Jídla máte dost.' : 'Přišli jste o srdíčko. Zítra nasbírejte víc jídla.', [body(), ...ctl()]);
    else if (ph === 'hunt') { if (hunted) vyberBezce(); else look('Jste v bezpečí', 'Budeš sekat dřevo a házet jim klacky pod nohy.'); }
    else if (ph === 'zaznam' || ph === 'nej') look('Koukej na televizi!', ph === 'nej' ? 'Nejvtipnější chvíle celé hry.' : 'Tohle se dneska v noci povedlo.', ctl());
    else if (ph === 'after') look(hunted ? (o.loss[t] ? 'Dohonil vás' : 'Utekli jste!') : 'Jste v suchu', hunted ? (o.loss[t] ? `Ztrácíte ${o.loss[t]} ${pl(o.loss[t], 'srdíčko', 'srdíčka', 'srdíček')} a jste celí od soplu.` : 'Všechna srdíčka zůstala.') : 'Každý klacek jim ztížil útěk.', [body(), ...ctl()]);
    else if (ph === 'dawn') look('Ráno', o.gift && o.gift.t === t ? (HELPERS[(S.help || [])[t]] || HELPERS.sova).n + ' vám ' + (HELPERS[(S.help || [])[t]] || HELPERS.sova).v + ' dřevo a borůvky.' : 'Domluvte se, kdo bude sbírat co.', [body(), ...ctl()]);
    else if (ph === 'end') { const w = o.win; look(w === 2 ? 'Remíza, vyhráváte všichni!' : w === t ? 'Vyhráli jste!' : 'Dneska vyhrál druhý tábor', S.set.prize ? 'Výhra: ' + S.set.prize : '', [el('p', { class: 'score' }, `${mine().pts} ${pl(mine().pts, 'bod', 'body', 'bodů')}`), o.rec && o.rec[id] ? el('p', { class: 'newrec' }, 'Nový osobní rekord!') : '', el('p', { class: 'tot' }, `Správných odpovědí: ${mine().tot}`), y ? el('button', { type: 'button', class: 'main', onclick: () => ev('start') }, 'Hrát znovu') : '', y ? el('button', { type: 'button', class: 'link', onclick: () => ev('stop') }, 'Změnit týmy nebo výhru') : '', famebox(false)]); if (w === t || w === 2) { buzz([80, 60, 80, 60, 200]); sfx('win'); } }
  }
  setInterval(() => { // ukazatel času a poslední vteřiny
    if (screen !== 'day' || !S || S.ph !== 'day') return; const b = main.querySelector('.clockrow .time b'); if (!b) return; const bez = nelim(), r = dayLeft(), tot = S.dur - (R.extra(S.fx || R.noFx()) - (S.fx ? S.fx.off[me.team] : 0)) * 1000, sec = Math.max(0, Math.ceil(r / 1000)), t = main.querySelector('.secs');
    b.style.width = (bez ? 100 : Math.max(0, (100 * r) / tot)) + '%'; b.className = r < 10000 && !bez ? 'hot' : ''; if (bez) { if (t.textContent !== '∞') t.textContent = '∞'; } else if (t.textContent !== String(sec)) { t.textContent = sec; t.classList.toggle('hot', sec <= 10); if (sec <= 5 && sec > 0 && !S.pz && lastBeep !== S.nt * 100 + sec) { lastBeep = S.nt * 100 + sec; sfx('beep', sec === 1); const f = main.querySelector('.red'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); } }
    if (r <= 0) { if (!over && rem() > 400) finish(); return; } const l = main.querySelector('.lim b'); if (qEnd && !lock) { const q = (qEnd - Date.now()) / (Q.limit * 1000); if (l) { l.style.width = Math.max(0, q * 100) + '%'; l.className = q < 0.3 ? 'hot' : ''; } if (q <= 0) answer(-1); }
  }, 100);
  const tick = () => { // plynulý pohyb: útěk, sekání, minihry
    requestAnimationFrame(tick); if (!S || S.pz) return; const now = Date.now();
    if (rn && S.ph === 'run') { if (rn.chop) rn.mk.style.left = pos(rn, now < rn.lock ? rn.lock - 700 : now) * 100 + '%'; else if (rn.mir) { if (!(rn.stuj && now > rn.stuj - 300 && now < rn.stuj + 600)) rn.mk.style.left = pos(rn, now) * 100 + '%'; } else if (rn.logs.length && now > rn.logs[0] && now > rn.stop + 250) { rn.logs.shift(); if (live()) tripLog(); } }
    if (mg && S.ph === 'mini') { const e = S.dur - rem() - R.MINI.ready, b = main.querySelector('.time b'); if (!mg.on && !mg.end && e > 0) miniStart(); if (b) b.style.width = Math.max(0, Math.min(100, 100 - (100 * e) / R.MINI.play)) + '%'; if (mg.on && e > R.MINI.play) { mg.on = false; mg.end = true; mg.field.replaceChildren(el('p', { class: 'tip' }, ['Nevadí, příště!', 'Jedna hvězdička!', 'Dvě hvězdičky!', 'Tři hvězdičky!'][R.stars(mg.g, me.lv, mg.n)])); ev('mg', { s: mg.n }); } if (mg.on && mg.g === 'svetlusky' && now > mg.next) { mg.next = now + [560, 430, 350][me.lv]; fly(); } if (mg.on && mg.g === 'mlyn' && mg.h) { mg.a += mg.sp * (now - mg.t) / 1000; mg.t = now; mg.h.setAttribute('transform', `rotate(${mg.a * 180 / Math.PI} 50 50)`); } }
  }; requestAnimationFrame(tick);
  window.__tel = { pech: () => pech(main.querySelector('.q')), drips, get rn() { return rn; }, get mg() { return mg; }, score, get Q() { return Q; }, answer, get S() { return S; }, id };
  addEventListener('beforeunload', () => { if (net) net.close(); });
  if (me && store.get('hejkal-mistnost' + (tab || '')) === code) { joined = true; wake(); render(); } else profile();
  const obs = setInterval(() => { if (joined) { store.set('hejkal-mistnost' + (tab || ''), code); clearInterval(obs); } }, 1000);
}
