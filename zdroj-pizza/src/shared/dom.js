export const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bez úložiště */ } } };
export function el(tag, a, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(a || {})) { if (v == null || v === false) continue; if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (k === 'html') n.innerHTML = v; else if (k === 'class') n.className = v; else n.setAttribute(k, v === true ? '' : v); }
  kids.flat(3).forEach((c) => { if (c != null && c !== false) n.append(c.nodeType ? c : document.createTextNode(c)); }); return n;
}
export const ik = (s, cls = '') => el('i', { class: 'ik ' + cls, html: s });
export const bdi = (fn) => { let on = false; const ask = async () => { try { if (navigator.wakeLock && !document.hidden) await navigator.wakeLock.request('screen'); } catch (e) { /* nejde */ } }; document.addEventListener('visibilitychange', () => { ask(); if (fn && !document.hidden) fn(); }); return () => { if (!on) { on = true; } ask(); }; };
// Herní tlačítka reagují hned na dotyk. Překreslení uprostřed ťuknutí pak žádné ťuknutí neztratí.
export const tuk = (fn) => ({ onpointerdown: (e) => { if (e.button) return; e.currentTarget.dataset.t = Date.now(); fn(e); }, onclick: (e) => { if (e.detail === 0 && Date.now() - (+e.currentTarget.dataset.t || 0) > 600) fn(e); } });
