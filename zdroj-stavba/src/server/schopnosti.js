// Co udělají schopnosti rolí ve fázi kontroly. (h = hra, p = hráč, id = místo, kam = cíl). Vrátí důvod, když to nejde.
import * as R from '../rules/index.js';
const { MISTA, mid, MAT } = R;
// hlavní spoj dílu: u sloupu nahoře, u trámu ten slabší stranou ke středu
const spoj = (id) => { const s = MISTA[id]; return s.t === 'J' ? id : s.t === 'B' ? mid(s.y, 'J', 'C') : mid(s.y, 'J', s.c); };
const zn = (h, id) => { const S = (h.G.vez.$ = h.G.vez.$ || {}); return (S[id] = S[id] || {}); };
export const schopnosti = {
  architekt(h, p, id, kam) {
    const V = h.G.vez, d = V[id]; if (!d) return 'prazdno'; if (!kam) return 'kam'; const bez = { ...V }; delete bez[id]; delete bez.$;
    if (kam !== 'kos') { const w = R.lzeSem(bez, kam, d.m, MAT); if (w) return w; bez[kam] = d; }
    const S = new Set(Object.keys(bez)); if (h.bezPodpory(bez, S).length) return 'drzi'; // nesmí vzít něco, na čem stojí zbytek
    h.G.zasahy.push({ r: 'architekt', p: p.id, id, kam, pred: JSON.parse(JSON.stringify(V)) }); delete V[id]; if (kam !== 'kos') V[kam] = d; h.ev('presun', { id, kam, m: d.m }); return null;
  },
  mechanik(h, p, id) { if (!h.G.vez[id]) return 'prazdno'; const j = spoj(id); zn(h, j).zp = p.id; h.G.zasahy.push({ r: 'mechanik', p: p.id, id: j }); return null; },
  stavitel(h, p, id) { const d = h.G.vez[id]; if (!d || MISTA[id].t === 'J') return 'prazdno'; d.hr = p.id; h.G.zasahy.push({ r: 'stavitel', p: p.id, id }); return null; },
  saboter(h, p, id) { if (!h.G.vez[id]) return 'prazdno'; const j = spoj(id), z = zn(h, j); z.po = (z.po || 0) + 1; h.G.zasahy.push({ r: 'saboter', p: p.id, id: j }); return null; },
  inspektor(h, p, id) { const d = h.G.vez[id]; if (!d) return 'prazdno'; const S = h.G.vez.$ || {}, po = R.spoje(id).some((j) => S[j] && S[j].po); p.sken = { id, m: d.m, vada: !!d.vada, po, kdo: d.p }; return null; },
};
