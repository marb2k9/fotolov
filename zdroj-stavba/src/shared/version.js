// Číslo verze. S každou aktualizací zvýšit (1.0, 1.1, 1.2 …).
export const VERSION = '1.2';
const num = (v) => String(v || '0').split('.').map(Number);
export const newer = (a, b) => { const x = num(a), y = num(b); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
// načte novější stránku pod novou adresou, aby ji prohlížeč nevzal ze své paměti
export function goTo(v) {
  const u = new URL(location.href);
  if (u.searchParams.get('v') === v) { // adresa je správná, ale stránka pořád stará: zkusit to jednou za minutu znovu
    try { const k = 'stavba-zkus', last = +sessionStorage.getItem(k) || 0; if (Date.now() - last < 60000) return false; sessionStorage.setItem(k, Date.now()); } catch (e) { return false; }
    u.searchParams.set('r', Date.now().toString(36));
  } else { u.searchParams.set('v', v); u.searchParams.delete('r'); try { sessionStorage.setItem('stavba-zkus', Date.now()); } catch (e) { /* nevadí */ } }
  location.replace(u.href); return true;
}
export async function latest() { const r = await fetch(new URL('verze.json', location.href.split(/[?#]/)[0]).href + '?' + Date.now(), { cache: 'no-store' }); return (await r.json()).v; }
export async function checkServer() { try { const v = await latest(); if (newer(v, VERSION)) goTo(v); } catch (e) { /* bez internetu nic neměníme */ } }
// tlačítko v nastavení: zahodit vše uložené (kromě výsledků a nastavení) a stáhnout hru znovu
export async function forceFresh() {
  let v = VERSION; try { v = await latest(); } catch (e) { /* zkusíme i tak */ }
  try { if (window.caches) for (const k of await caches.keys()) await caches.delete(k); } catch (e) { /* nevadí */ }
  const u = new URL(location.href); u.searchParams.set('v', v); u.searchParams.set('r', Date.now().toString(36)); location.replace(u.href);
}
export function guard() { try { if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {}); } catch (e) { /* nejde */ } }
