# Rodinné hry pro televizi a mobily

`hry/` je stránka s ikonami všech her, na televizi stačí otevřít jen ji. Seznam je v `zdroj-hry/src/hry.json`: nová hra je jeden řádek a obrázek `obr/<id>.jpg`, pak zvýšit `v` a sestavit.

- **Než přijde Hejkal** je v kořenu, zdrojový kód v `zdroj/`.
- **Pizza Panic!** je ve složce `pizza/`, zdrojový kód v `zdroj-pizza/`.
- **Bláznivá stavba** je ve složce `stavba/`, zdrojový kód v `zdroj-stavba/`.
- **Důlní expres** je ve složce `dul/`, zdrojový kód v `zdroj-dul/`.

## Důlní expres

Čtyři horníci jedou ve vozících k výhybkám, tajně volí kolej, škádlí se prdy a nakonec společně utíkají na drezíně před balvanem. Kdo vypadne, straší dál jako duch.

- `dul/tv/` je spouštěcí adresa pro televizi.
- `zdroj-dul/src/rules/` jsou pravidla: druhy kolejí, cedule, smradlavý útok, triky duchů, útěk, body vtipnosti a ocenění. Všechna čísla jdou měnit tam.
- `zdroj-dul/src/server/` je rozhodčí, duchové, útěk a počítačoví hráči. Neví nic o obrazovce ani síti.
- `zdroj-dul/src/tv/rezie.js` počítá z pravidel a času, co je vidět, `svet.js` to kreslí ve 3D (three.js) a `modely.js` jsou modely se zapečeným světlem.
- `zdroj-dul/src/shared/zaznam.js` je záznam pro zpomalené opakování. Nezná žádnou konkrétní hru, jde použít i jinde.
- Hudba je `assets/hudba.mp3` (celá skladba) a `assets/utek.mp3` (úsek, jehož doby sedí přesně na doby pumpování z `TEMPO` v `rules/utek.js`). Oba soubory vyrobí z nahrávky `python3 test/pisen.py cesta`.
- `cas` je čas na výběr koleje ve vteřinách, 0 je bez omezení. Finále má místo pro další varianty (`FINALE` v `rules/utek.js`), hotová je jedna: společný pohon.
- Testy jsou v `zdroj-dul/test/`, číslo verze v `zdroj-dul/src/shared/version.js`. Sestavení: `npm install`, `npm run build`.

## Bláznivá stavba

Čtyři stavitelé postaví věž a pak se zkouší, jestli vydrží vichřici, slona a zemětřesení. Někdo z nich může být sabotér.

Módy jsou v `zdroj-stavba/src/rules/role.js`: `snadna` (staví se po jednom, bez obchodu a bez rolí), `rodina` a `chaos`. Čas na tah nebo na fázi je v nastavení `cas` a `casF`, 0 je bez omezení.

- `stavba/tv/` je spouštěcí adresa pro televizi.
- `zdroj-stavba/src/rules/` jsou pravidla: materiály, role, minihry, body, časy a vzorec stability.
- `zdroj-stavba/src/server/` je rozhodčí, výpočet pádu věže (stejná věž dopadne vždycky stejně) a počítačoví hráči. Neví nic o obrazovce ani síti.
- `zdroj-stavba/src/tv/` je televize, pád dílů přehrává Matter.js. `zdroj-stavba/src/phone/` je telefon a minihry.
- `zdroj-stavba/test/` jsou testy, číslo verze je v `zdroj-stavba/src/shared/version.js`.

## Pizza Panic!

Čtyři kuchaři, jedna pizzerie. Televize dělá rozhodčího, telefony jsou ovladače a spojují se přes QR kód nebo PIN.

Nastavení `snadne` zapíná jednoduchou hru: surovina letí po jednom ťuknutí sama, nic se nekrade a ruce se samy nepřehazují. `cas` je čas na jednu pizzu ve vteřinách, 0 je bez omezení.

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
