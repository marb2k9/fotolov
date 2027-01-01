# Rodinné hry pro televizi a mobily

- **Než přijde Hejkal** je v kořenu, zdrojový kód v `zdroj/`.
- **Pizza Panic!** je ve složce `pizza/`, zdrojový kód v `zdroj-pizza/`.

## Pizza Panic!

Čtyři kuchaři, jedna pizzerie. Televize dělá rozhodčího, telefony jsou ovladače a spojují se přes QR kód nebo PIN.

- `pizza/tv/` je spouštěcí adresa pro televizi.
- `zdroj-pizza/src/rules/` jsou pravidla: suroviny, recepty, akce, tajné úkoly, minihry, body a časy.
- `zdroj-pizza/src/server/` je rozhodčí a počítačoví hráči. Neví nic o obrazovce ani síti.
- `zdroj-pizza/src/tv/` je televize s 3D kuchyní, `zdroj-pizza/src/phone/` telefon a minihry.
- Číslo verze je v `zdroj-pizza/src/shared/version.js`.

## Než přijde Hejkal

Rodinná hra pro televizi a mobily. Televize otevře stránku, hráči se připojí přes QR kód.

- `index.html` je celá hra v jednom souboru.
- `tv/` je spouštěcí adresa pro televizi. Vždy najde a otevře nejnovější verzi.
- `sw.js` hlídá, aby prohlížeč neukazoval starou uloženou stránku.
- `verze.json` říká, jaká verze je nejnovější. Televize i telefony se podle ní samy aktualizují.
- `zdroj/` je zdrojový kód. Číslo verze je v `zdroj/src/version.js` a zvyšuje se s každou aktualizací. Sestavení: `npm install`, `npm run build`, výsledek je v `dist/`.
