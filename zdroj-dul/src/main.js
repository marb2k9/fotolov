import { spustTV } from './tv/tv.js';
import { spustTelefon, zadejPin } from './phone/phone.js';
import { secure } from './shared/net.js';
import { guard } from './shared/version.js';
import { el } from './shared/dom.js';
guard();
const root = document.getElementById('app'), q = new URLSearchParams(location.search), code = location.hash.slice(1).toUpperCase().replace(/[^A-Z]/g, ''), tv = () => spustTV(root, Number(q.get('tempo')) || 1);
if (!secure()) { root.className = 'tel'; root.replaceChildren(el('div', { class: 'strana' }, el('h1', {}, 'Tady hra nepoběží'), el('p', {}, 'Otevři ji přes adresu, která začíná https://.'))); }
else if (code.length === 4) spustTelefon(root, code);
else if (q.has('tv') || (Math.max(screen.width, innerWidth) >= 900 && !(matchMedia('(pointer: coarse)').matches && innerWidth < innerHeight))) tv();
else zadejPin(root, tv);
addEventListener('hashchange', () => location.reload());
