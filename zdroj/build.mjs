import { build } from 'esbuild'; import { readFileSync as r, writeFileSync as w, mkdirSync, cpSync } from 'fs';
const b64 = (f) => r('node_modules/@fontsource/' + f).toString('base64');
const face = (fam, wt, f, range) => `@font-face{font-family:${fam};font-weight:${wt};font-display:swap;src:url(data:font/woff2;base64,${b64(f)}) format("woff2");unicode-range:${range}}`;
const LAT = 'U+0000-00FF,U+2013-2014,U+2018-201E,U+2026,U+2212', EXT = 'U+0100-017F';
let fonts = ''; for (const [fam, dir, wt] of [['Grandstander', 'grandstander', 900], ['Nunito', 'nunito', 700], ['Nunito', 'nunito', 900]]) fonts += face(fam, wt, `${dir}/files/${dir}-latin-${wt}-normal.woff2`, LAT) + face(fam, wt, `${dir}/files/${dir}-latin-ext-${wt}-normal.woff2`, EXT);
const js = (await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: 'chrome74', write: false, charset: 'utf8', loader: { '.mp3': 'base64' } })).outputFiles[0].text;
const css = (await build({ entryPoints: ['src/style.css'], minify: true, write: false, target: 'chrome74' })).outputFiles[0].text;
mkdirSync('dist', { recursive: true });
// Televize a telefony s vynuceným tmavým režimem stránku samy přebarvují (i QR kód). "only light" to zakáže, starší prohlížeče respektují jen "dark light".
const TMA = `(function(){var m=/Chrom(?:e|ium)\\/(\\d+)/.exec(navigator.userAgent),s=m&&+m[1]<98?'dark light':'only light';document.querySelector('meta[name=color-scheme]').content=s;document.documentElement.style.colorScheme=s})()`;
const icon = `<link rel="icon" href="data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path d="M24 4c2 9 13 13 13 25 0 9-6 15-13 15s-13-6-13-14c0-6 4-9 6-14 2 3 3 5 3 8 4-5 6-12 4-20z" fill="#ff7a1c"/></svg>')}">`;
w('dist/index.html', `<!doctype html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="color-scheme" content="only light"><script>${TMA}</script><meta name="theme-color" content="#123a3a"><meta name="robots" content="noindex"><title>Než přijde Hejkal</title>${icon}<style>${fonts}${css}</style></head><body><div id="app"></div><script>${js.replace(/<\/script/g, '<\\/script')}</script></body></html>`);
const ver = r('src/version.js', 'utf8').match(/VERSION = '([^']+)'/)[1]; w('dist/verze.json', JSON.stringify({ v: ver }) + '\n'); cpSync('static', 'dist', { recursive: true }); console.log('verze', ver, 'dist/index.html', Math.round(r('dist/index.html').length / 1024), 'kB');
