# Šťastná kočka – Android

Automat se šťastnou kočkou jako aplikace pro Android.
Celá hra je v `app/src/main/assets/index.html`, aplikace ji jen zobrazí na celou obrazovku
a přidává sdílení snímku do WhatsAppu, vibrace a tlačítko zpět.

Po každém nahrání do větve `stastna-kocka` GitHub sám sestaví `StastnaKocka.apk`:

- ke stažení v releasu **kocka** (Releases),
- a také ve větvi `stastna-kocka-apk`.

Aplikace je podepsaná pořád stejným klíčem (`app/kocka.keystore`), takže nová verze jde
nainstalovat přes starou a kredit, hráči i nastavení zůstanou.
