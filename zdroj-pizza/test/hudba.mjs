// Kdy hudba nehraje, i když je zapnutá: přísný prohlížeč (ťuknutí nutné), příchod z rozcestí, výpadek souboru, jen telefony.
import { createRequire } from 'module'; import { hook } from './srv.mjs'; const { chromium } = createRequire('/')('playwright');
const R = 'rele=ws://localhost:8101', zk = async (jm, args, kroky, route) => { const b = await chromium.launch({ args }), c = await b.newContext({ viewport: { width: 960, height: 540 } }), p = await c.newPage(); p.on('pageerror', (e) => console.log('CHYBA', e.message)); if (route) await route(p); await p.goto('http://localhost:8100/?tv&' + R); await p.waitForFunction(() => window.__pizza); await kroky(p); const s = await p.evaluate(() => window.__pizza.hudbaHraje()); console.log((s ? 'OK    ' : 'TICHO '), jm); await b.close(); return s; };
const P = '--autoplay-policy=', klik = (p) => p.click('.tlac .zv'), cekej = (p, ms) => p.waitForTimeout(ms);
await zk('běžný prohlížeč, klik na Zapnout zvuk', [P + 'document-user-activation-required'], async (p) => { await klik(p); await cekej(p, 1500); });
await zk('přísný prohlížeč, klik na Zapnout zvuk', [P + 'user-gesture-required'], async (p) => { await klik(p); await cekej(p, 1500); });
await zk('přísný prohlížeč, jen ozubené kolečko', [P + 'user-gesture-required'], async (p) => { await p.click('.oz'); await cekej(p, 1500); });
await zk('prohlížeč dovolí zvuk sám, bez kliknutí', [P + 'no-user-gesture-required'], async (p) => { await cekej(p, 2500); });
await zk('soubor se napoprvé nestáhne', [P + 'document-user-activation-required'], async (p) => { await klik(p); await cekej(p, 9000); }, (p) => { let n = 0; return p.route('**/hudba.mp3*', (r) => (n++ < 1 ? r.abort() : r.continue())); });
await zk('zvuk usnul a probudil se', [P + 'document-user-activation-required'], async (p) => { await klik(p); await cekej(p, 1200); await p.evaluate(() => document.querySelectorAll('audio').length); await p.evaluate(() => window.__pizza.uspi && window.__pizza.uspi()); await cekej(p, 4000); });
process.exit(0);
