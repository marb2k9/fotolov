import { startHost } from './host.js';
import { startPhone, askCode, el } from './phone.js';
import { secure } from './net.js';
import { guard } from './version.js';
guard();
const root = document.getElementById('app'), q = new URLSearchParams(location.search), code = location.hash.slice(1).toUpperCase().replace(/[^A-Z]/g, '');
const tv = () => { root.className = 'host'; startHost(root, Number(q.get('tempo')) || 1); };
if (!secure()) { root.className = 'ph'; root.replaceChildren(el('div', { class: 'pad' }, el('h1', {}, 'Tady hra nepoběží'), el('p', {}, 'Otevři ji přes adresu, která začíná https://.'))); }
else if (code.length === 5) startPhone(root, code);
else if (q.has('tv') || (Math.max(screen.width, innerWidth) >= 900 && !(matchMedia('(pointer: coarse)').matches && innerWidth < innerHeight))) tv();
else askCode(root, tv);
addEventListener('hashchange', () => location.reload());
