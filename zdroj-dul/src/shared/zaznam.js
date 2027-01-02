// Záznam hry: kruhová paměť stavů a událostí, hodnocení vtipnosti a výběr nejlepšího okamžiku.
// Nezná žádnou konkrétní hru. Stav je libovolný objekt čísel, polí a objektů, takže jde použít kdekoli.
const PEVNE = new Set(['i', 'f', 'voz', 'poz', 'hel', 'duch', 'vid', 'sut', 'n', 'kryt', 'od', 'stup', 'ven', 'zv', 'pot', 'plac']);
// plynulý přechod mezi dvěma snímky: čísla se prolnou, ostatní se bere ze staršího
export function mezi(a, b, u) {
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * u; if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return a;
  if (Array.isArray(a)) return a.length !== b.length ? a : a.map((x, i) => (x && typeof x === 'object' && !Array.isArray(x) && x.i !== undefined ? mezi(x, b.find((q) => q.i === x.i) || x, u) : mezi(x, b[i], u)));
  const o = {}; for (const k of Object.keys(a)) o[k] = PEVNE.has(k) ? a[k] : mezi(a[k], b[k], u); return o;
}
export class Zaznam {
  constructor({ krok = 66, pamet = 26000 } = {}) { Object.assign(this, { krok, pamet, sn: [], ev: [], posl: -1e9 }); }
  smaz() { this.sn.length = this.ev.length = 0; this.posl = -1e9; }
  snimek(T, st) { if (T - this.posl < this.krok) return; this.posl = T; this.sn.push({ T, st: JSON.parse(JSON.stringify(st)) }); while (this.sn.length && this.sn[0].T < T - this.pamet) this.sn.shift(); while (this.ev.length && this.ev[0].T < T - this.pamet) this.ev.shift(); }
  // b = body vtipnosti, kdo = hlavní postava, t = titulek; x = co pustit znovu při přehrávání
  udalost(T, typ, { b = 0, ...x } = {}) { this.ev.push({ T, typ, b, ...x }); }
  // okno s nejvyšším součtem bodů. Vrátí klip, který už na paměti nezávisí, takže může počkat do konce hry.
  nej({ pred = 1500, po = 3000, prah = 1, od = -1e9 } = {}) {
    let m = null; const E = this.ev.filter((e) => e.b > 0 && e.T >= od); for (const k of E) { const v = E.filter((e) => e.T >= k.T - 600 && e.T <= k.T + po - 600), s = v.reduce((a, e) => a + e.b, 0), h = v.slice().sort((a, b) => b.b - a.b)[0]; if (!m || s > m.body) m = { body: s, hlavni: h, stred: h.T }; }
    if (!m || m.body < prah) return null; const A = m.stred - pred, B = m.stred + po, sn = this.sn.filter((q) => q.T >= A - this.krok && q.T <= B + this.krok); if (sn.length < 6) return null;
    return { ...m, od: Math.max(A, sn[0].T), do: Math.min(B, sn[sn.length - 1].T), sn, ev: this.ev.filter((e) => e.T >= A && e.T <= B) };
  }
}
// stav klipu v čase T
export function zKlipu(k, T) { const S = k.sn; let i = 0; while (i < S.length - 2 && S[i + 1].T <= T) i++; const a = S[i], b = S[i + 1] || a, u = b.T > a.T ? Math.max(0, Math.min(1, (T - a.T) / (b.T - a.T))) : 0; return a.st.sc === b.st.sc ? mezi(a.st, b.st, u) : a.st; }
