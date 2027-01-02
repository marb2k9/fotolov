// Rozcestník her. Seznam je v hry.json: nová hra = nový řádek a obrázek obr/<id>.jpg, stránka se měnit nemusí.
(function () {
  var DATA = __DATA__, box = document.querySelector('.hry'), mobil = window.matchMedia && matchMedia('(pointer: coarse)').matches && innerWidth < innerHeight, klic = '';
  function pamet(v) { try { if (v) localStorage.setItem('hry-posledni', v); return localStorage.getItem('hry-posledni'); } catch (e) { return null; } }
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x) n.textContent = x; return n; }
  function karty() { return [].slice.call(box.querySelectorAll('.hra')); }
  function vyber(id) { var L = karty(), n = L.filter(function (k) { return k.dataset.id === id; })[0] || L[0]; if (n && !mobil) n.focus({ preventScroll: true }); }
  function kresli(d) {
    var k = JSON.stringify(d.hry); if (k === klic) return; klic = k; var ted = document.activeElement && document.activeElement.dataset.id; box.textContent = ''; box.className = 'hry ' + (d.hry.length <= 3 ? 'rada' : d.hry.length === 4 ? 'dve ctyri' : 'dve');
    d.hry.forEach(function (h) {
      if (!/^\.\.\/([a-z0-9-]+\/)?$/.test(h.slozka) || !/^[a-z0-9-]+$/.test(h.id)) return;
      var a = el('a', 'hra'), im = el('img'), t = el('div', 'text'), v = el('small'); a.href = h.slozka + (mobil ? '' : 'tv/'); a.dataset.id = h.id; if (/^#[0-9a-f]{6}$/i.test(h.barva)) a.style.setProperty('--c', h.barva); im.src = 'obr/' + h.id + '.jpg?v=' + encodeURIComponent(d.v); im.alt = '';
      t.appendChild(el('h2', '', h.nazev)); t.appendChild(el('p', '', h.popis)); var r = el('div', 'rad'); r.appendChild(el('b', '', mobil ? 'Připojit se' : 'Hrát')); r.appendChild(v); t.appendChild(r); a.appendChild(im); a.appendChild(t); a.onclick = function () { pamet(h.id); }; a.onmouseenter = function () { if (!mobil) a.focus({ preventScroll: true }); }; box.appendChild(a);
      fetch(h.slozka + 'verze.json?' + Date.now(), { cache: 'no-store' }).then(function (x) { return x.json(); }).then(function (x) { v.textContent = 'Verze ' + x.v; }).catch(function () {});
    }); vyber(ted || pamet());
  }
  // šipky na ovladači: vybere nejbližší kartu v daném směru
  addEventListener('keydown', function (e) {
    var S = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!S) return; var a = document.activeElement, L = karty(); if (L.indexOf(a) < 0) { e.preventDefault(); return vyber(pamet()); }
    var p = a.getBoundingClientRect(), nej = null, m = 1e9; L.forEach(function (k) { if (k === a) return; var q = k.getBoundingClientRect(), dx = (q.left + q.width / 2 - p.left - p.width / 2) * S[0] + (q.top + q.height / 2 - p.top - p.height / 2) * S[1], b = Math.abs((q.left - p.left) * S[1]) + Math.abs((q.top - p.top) * S[0]); if (dx > 10 && dx + b * 2 < m) { m = dx + b * 2; nej = k; } }); if (nej) { e.preventDefault(); nej.focus({ preventScroll: true }); }
  });
  document.querySelector('.ver').textContent = 'Verze ' + DATA.v; if (mobil) { document.documentElement.className = 'mobil'; document.querySelector('.rada_').textContent = 'Hra běží na televizi. Tady se k ní připojíš kódem.'; }
  function novejsi(a, b) { a = String(a).split('.'); b = String(b).split('.'); for (var i = 0; i < 3; i++) if ((+a[i] || 0) !== (+b[i] || 0)) return (+a[i] || 0) > (+b[i] || 0); return false; }
  function cerstve() { fetch('hry.json?' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) { if (novejsi(d.v, DATA.v) && new URLSearchParams(location.search).get('v') !== d.v) return location.replace('?v=' + encodeURIComponent(d.v)); kresli(d); }).catch(function () {}); }
  kresli(DATA); cerstve(); addEventListener('pageshow', function (e) { if (e.persisted) { cerstve(); vyber(pamet()); } }); document.addEventListener('visibilitychange', function () { if (!document.hidden) cerstve(); });
})();
