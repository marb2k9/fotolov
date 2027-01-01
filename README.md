# Než přijde Hejkal

Rodinná hra pro televizi a mobily. Televize otevře stránku, hráči se připojí přes QR kód.

- `index.html` je celá hra v jednom souboru.
- `tv/` je spouštěcí adresa pro televizi. Vždy najde a otevře nejnovější verzi.
- `sw.js` hlídá, aby prohlížeč neukazoval starou uloženou stránku.
- `verze.json` říká, jaká verze je nejnovější. Televize i telefony se podle ní samy aktualizují.
- `zdroj/` je zdrojový kód. Číslo verze je v `zdroj/src/version.js` a zvyšuje se s každou aktualizací. Sestavení: `npm install`, `npm run build`, výsledek je v `dist/`.
