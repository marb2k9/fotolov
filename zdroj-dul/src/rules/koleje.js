// Koleje za výhybkou. nic = co udělá s vozíkem: 'ok' projede, 'boom' ztratí život, 'zaval' letí ven rovnou.
export const KOLEJE = {
  bezpecna: { n: 'Volná kolej', nic: 'ok' },
  falesna: { n: 'Planý poplach', nic: 'ok' }, // vypadá hrozně, ale je to jen legrace
  zlata: { n: 'Zlatá žíla', nic: 'ok' },
  blativa: { n: 'Bláto', nic: 'blato' },
  rozbita: { n: 'Překážka', nic: 'boom' },
  zaval: { n: 'Zával', nic: 'zaval' },
};
export const zla = (t) => KOLEJE[t].nic === 'boom' || KOLEJE[t].nic === 'zaval';
// Co konkrétně na koleji stojí. hlas = co na to řekne dispečer.
export const PREKAZKY = {
  rozbita: {
    kadibudka: ['Promiňte, obsazeno!', 'Trefa přímo do kadibudky!'], spac: ['Někdo tu spí! Tedy spal.', 'Pardon, šlofíčku!'], krtek: ['Krtek říkal objížďka!', 'Krtek má vždycky pravdu.'], svaciny: ['To byly svačiny na celý týden!', 'Chleba s paštikou letí!'], kybl: ['Sprcha zdarma!', 'Kdo nechal viset ten kýbl?'], vyztuz: ['Tady měl být strop!', 'Ta výztuž něco pamatuje.'] },
  zaval: { balvan: ['Zával! Všichni ven!', 'Tenhle kámen nikdo nečekal!'] },
  falesna: { nafukovaci: ['Ten balvan je nafukovací!', 'Pfff… a bylo po balvanu!'], strasak: ['Strašidlo z prostěradla!', 'Buu! To byla jen plachta.'] },
  zlata: { zlato: ['Zlato! Zlato! Zlato!', 'Naber, co uneseš!'] }, blativa: { blato: ['Fuj, bahno až po uši!', 'Zabahněno! Pomalu!'] }, bezpecna: { nic: ['Čistá kolej.', 'Jede se dál!'] },
};
// Cedule u vjezdu napoví, ale občas lže. Čísla = jak často ji která kolej má.
export const CEDULE = { svetlo: 'Svítí se tu', prach: 'Padá kamení', zlato: 'Třpytí se', kapky: 'Kape voda', tma: 'Nikdo neví' };
export const NAPOVEDA = { bezpecna: { svetlo: 60, kapky: 15, tma: 25 }, falesna: { prach: 80, tma: 20 }, zlata: { zlato: 82, tma: 18 }, blativa: { kapky: 75, svetlo: 10, tma: 15 }, rozbita: { prach: 52, zlato: 14, svetlo: 12, tma: 22 }, zaval: { prach: 72, tma: 28 } };
export const KANAREK = { vi: 0.75, pravda: 0.85 }; // jak často něco tuší a jak často má pravdu
// Kolik zlých kolejí je za výhybkou: podle kola (r od 0), obtížnosti a toho, kolik lidí ještě jede.
export const zlych = (r, tezke, zive, rnd) => (r === 0 ? 1 : zive <= 1 ? 1 : rnd() < [0.25, 0.45, 0.65][tezke] + r * 0.07 ? 2 : 1);
export const sanceZavalu = (r, tezke, zive) => (r < 2 || zive < 3 ? 0 : [0.15, 0.3, 0.45][tezke] + (r - 2) * 0.05);
export const DOBRE = { bezpecna: 40, falesna: 22, zlata: 22, blativa: 16 };
