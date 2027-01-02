// Triky duchů šachty. Nikdy nikoho rovnou nevyřadí, jen matou a škádlí.
import * as R from '../rules/index.js';
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
// účinek na hru; co je vidět a slyšet, řeší televize a telefony podle seznamu G.sab
const UCINEK = {
  poplach() {}, duch() {}, barvy() {}, bryle() {},
  helma(h, p, q) { if (!q.hel) return 'uzneni'; q.hel = false; return null; },
  krtek(h) { const G = h.G; if (G.ph === 'utek') { G.U.brzda = 900; return null; } if (!G.F || !['jizda', 'volba'].includes(G.ph)) return 'ted'; G.F.kryt = Math.floor(h.rnd() * 3); return null; },
  dynamit(h) { if (h.G.ph === 'utek') h.G.U.brzda = 550; return null; },
};
export const triky = {
  pouzij(h, p, e) {
    const G = h.G; if (G.pz) return 'pauza'; if (p.zije) return 'nic'; if (!own(R.SABOTAZE, e.s)) return 'nic'; const d = R.SABOTAZE[e.s], q = d.cil ? h.kdo(e.ko) : null;
    if (!['jizda', 'volba', 'zamek', 'rozjezd', 'utek'].includes(G.ph)) return 'ted'; if (!d.tes && (['zamek', 'rozjezd'].includes(G.ph) || (G.ph === 'volba' && G.left <= R.ODPOCET))) return 'ted';
    if (p.pauza > 0) return 'pomalu'; if (p.en < d.cena) return 'energie'; if (d.cil && (!q || !q.zije)) return 'nic'; if (G.sab.some((s) => s.s === e.s && (!d.cil || s.ko === q.id))) return 'uzbezi';
    const why = UCINEK[e.s](h, p, q); if (why) return why; p.en -= d.cena; p.pauza = R.DUCH.pauza; p.st.sab++; h.body(p, R.BODY.straseni, 'duch'); if (d.ms) G.sab.push({ s: e.s, od: p.id, ko: q ? q.id : undefined, ms: d.ms }); G.sabL.push({ p: p.id, T: G.T, ko: q ? q.id : undefined, s: e.s }); if (q) h.vzkaz(q, 'sabotaz', { s: e.s, kdo: p.id }); h.vzkaz(p, 'pouzito', { s: e.s, ko: q ? q.id : '' }); h.ev('sabotaz', { p: p.id, s: e.s, ko: q ? q.id : undefined, l: G.F ? G.F.kryt : undefined }); return null;
  },
};
