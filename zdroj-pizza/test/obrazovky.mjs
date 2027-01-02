import { tv, G, prihlas, LIDE, fot, ph, left, ok, konec, pripraveno } from './spol.mjs';
await tv.waitForTimeout(600); await fot(tv, 't0-prazdno'); const P = []; for (const l of LIDE) P.push(await prihlas(l)); const [a, m, d, l] = P; await tv.waitForTimeout(1500); await fot(tv, 't1-lobby'); await a.screenshot({ path: process.argv[2] + '/f1-vede.png', fullPage: true }); await fot(d, 'f1-lobby');
await a.click('.go'); await ph('how'); await tv.waitForTimeout(700); await fot(tv, 't2-jak'); await pripraveno(a, m, d, l); await ph('order'); await tv.waitForTimeout(3600); await fot(tv, 't3-objednavka'); await fot(l, 'f3-objednavka');
await left(50); await ph('cook'); await tv.waitForTimeout(1600); await fot(tv, 't4-vari'); await fot(a, 'f4-vari'); await fot(l, 'f4-vari-maly');
await konec();
