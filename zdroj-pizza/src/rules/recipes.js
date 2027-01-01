// Recepty: suroviny v pořadí důležitosti. Kolo si vezme prvních 8, 12 nebo 16 podle velikosti pizzy.
const Z = ['testo', 'omacka'];
export const RECEPTY = {
  sunkova: { n: 'Šunková', co: [...Z, 'mozzarella', 'sunka', 'zampiony', 'sunka', 'olivy', 'kukurice', 'eidam', 'cibule', 'sunka', 'paprika', 'slanina', 'zampiony', 'sunka', 'kure'] },
  havaj: { n: 'Havajská', co: [...Z, 'mozzarella', 'ananas', 'sunka', 'ananas', 'kukurice', 'eidam', 'sunka', 'ananas', 'kure', 'chilli', 'sunka', 'paprika', 'ananas', 'slanina'] },
  salamova: { n: 'Salámová', co: [...Z, 'eidam', 'salam', 'olivy', 'salam', 'cibule', 'paprika', 'salam', 'mozzarella', 'chilli', 'kukurice', 'salam', 'zampiony', 'olivy', 'slanina'] },
  farmarska: { n: 'Farmářská', co: [...Z, 'eidam', 'kure', 'kukurice', 'slanina', 'cibule', 'paprika', 'kure', 'mozzarella', 'zampiony', 'slanina', 'kukurice', 'sunka', 'kure', 'olivy'] },
  dabelska: { n: 'Ďábelská', co: [...Z, 'mozzarella', 'chilli', 'salam', 'paprika', 'chilli', 'cibule', 'slanina', 'eidam', 'chilli', 'olivy', 'salam', 'chilli', 'kure', 'paprika'] },
  zahradni: { n: 'Zahradní', co: [...Z, 'mozzarella', 'paprika', 'zampiony', 'olivy', 'kukurice', 'cibule', 'eidam', 'zampiony', 'ananas', 'paprika', 'kukurice', 'olivy', 'chilli', 'cibule'] },
  sefova: { n: 'Šéfova bomba', co: [...Z, 'mozzarella', 'slanina', 'kure', 'salam', 'zampiony', 'olivy', 'eidam', 'sunka', 'chilli', 'cibule', 'kukurice', 'ananas', 'slanina', 'paprika'] },
};
// Zákazníci: co říkají, když přijdou, a podle počtu hvězdiček na konci
export const ZAKAZNICI = {
  kral: { n: 'Král Sýroslav', hi: 'Král má hlad! A když má král hlad, mají ho všichni.', ok: 'Za tuhle pizzu dám půl království!', ne: 'Tohle? Do hladomorny s tím!' },
  pirat: { n: 'Kapitán Ančovička', hi: 'Arrr! Dejte mi pizzu, nebo vám vypiju rybník!', ok: 'Arrr! Tohle je poklad!', ne: 'Tohle by nesnědl ani můj papoušek!' },
  babi: { n: 'Babička Květa', hi: 'Děti moje, upečte mi něco měkkého.', ok: 'Zlatíčka, skoro jako ode mě!', ne: 'To jsem radši neměla vidět.' },
  ufon: { n: 'Zork z Marsu', hi: 'Bíp! Mimozemský žaludek hlásí prázdno.', ok: 'Bíp bíp! Beru i recept na Mars!', ne: 'Bíp. Varování: jedlo mě to.' },
  upir: { n: 'Hrabě Krvomil', hi: 'Dobrý večer. Hlavně bez česneku, prosím.', ok: 'Lahodné! Vrátím se. V noci.', ne: 'Radši si dám rajčatovou šťávu.' },
  diva: { n: 'Madam Árie', hi: 'Lá-lá-láááá! Umírám hlady!', ok: 'Bravó! Bravissimó!', ne: 'To bylo falešné. Strašně falešné.' },
  robot: { n: 'Pan Kručibřich', hi: 'Snědl bych i židli. Radši mi upečte pizzu.', ok: 'Ještě jednu! A ještě jednu!', ne: 'Tak já si asi fakt dám tu židli.' },
};
