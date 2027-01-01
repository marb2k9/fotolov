// Číslo verze. S každou aktualizací zvýšit (2.1, 2.2, 2.3 …).
export const VERSION = '2.1';
const num = (v) => String(v || '0').split('.').map(Number);
export const newer = (a, b) => { const x = num(a), y = num(b); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
// načte novější stránku pod novou adresou, aby ji prohlížeč nevzal ze své paměti
export function goTo(v) { const u = new URL(location.href); if (u.searchParams.get('v') === v) return false; u.searchParams.set('v', v); location.replace(u.href); return true; }
export async function checkServer() { try { const r = await fetch(new URL('verze.json', location.href.split(/[?#]/)[0]).href + '?' + Date.now(), { cache: 'no-store' }), j = await r.json(); if (j && newer(j.v, VERSION)) goTo(j.v); } catch (e) { /* bez internetu nic neměníme */ } }
