// Stránky pravidel na televizi. Nová stránka = nová položka (a R.PRAVIDEL v pravidlech).
import * as R from '../rules/index.js';
import { ICO } from '../shared/ikony.js';
import { kresba } from '../shared/obrazky.js';
import { obrPozy } from '../shared/pozy.js';
const ik = (k) => `<i class="ik">${ICO[k]}</i>`, iv = (k) => `<i class="ik vrad">${ICO[k]}</i>`, im = (k, px) => `<img src="${kresba(k, px)}" alt="">`, po = (p, z, f) => `<img class="fig" src="${obrPozy(p.av, p.seat, 300, z, f || 0)}" alt="">`, r = (o, t) => `<div class="prad"><div class="pobr">${o}</div><p>${t}</p></div>`, B = R.BODY;
export const strany = (L, set) => [
  ['O co jde', [
    r(L.map((p) => po(p, 'zady')).join(''), `Jedete v důlních vozících za sebou. Před vámi je <b>${set.kola} výhybek</b> a za každou <b>tři koleje</b>.`),
    r(ik('vlevo') + ik('rovne') + ik('vpravo'), 'V telefonu si tajně vyberte: <b>vlevo, rovně, nebo vpravo</b>. Dokud běží čas, můžete si to rozmyslet.'),
    r(ik('srdce') + ik('srdce') + ik('krumpac'), 'Každý má <b>2 srdíčka</b> a sbírá body. Nakonec všichni společně utíkáte před <b>obřím balvanem</b>.'),
  ].join('')],
  ['Co může být na koleji', `<div class="koleje">${[['svetlo', 'Volná kolej', `+${B.bezpecna} bodů`, 'ok'], ['zlato', 'Zlatá žíla', `+${B.zlata} bodů`, 'ok'], [null, 'Planý poplach', `Jen vypadá strašně. +${B.falesna}`, 'ok', im('strasak', 220)], ['blato', 'Bláto', `Jen +${B.blativa} a jedeš poslední`, 'pul'], [null, 'Překážka', 'Ztratíš jedno srdíčko', 'zle', im('krtek', 300)], ['balvan', 'Zával', 'Vyřadí tě hned', 'zle']].map(([k, n, t, c, o]) => `<div class="${c}">${o || ik(k)}<h3>${n}</h3><p>${t}</p></div>`).join('')}</div>`],
  ['Cedule a kanárek', `<div class="cedr">${['svetlo', 'zlato', 'kapky', 'prach', 'tma'].map((k) => `<div>${ik(k)}<b>${R.CEDULE[k]}</b></div>`).join('')}</div>` + [
    r(ik('rozcesti'), '<b>Cedule napovídají</b>, co za vraty asi je. Padá kamení? Spíš průšvih. Třpytí se? Spíš zlato. <b>Občas ale lžou!</b>'),
    r(im('k_klid', 170) + im('k_vydesi', 170), '<b>Kanárek</b> někdy vycítí nebezpečí a ukáže, kam nejezdit. Mívá pravdu, ale plete se taky.'),
  ].join('')],
  ['Prdy, lana a duchové', [
    r(po(L[0], 'prdi') + ik('prd') + po(L[1 % L.length], 'nos'), `Tlačítko <b>Prdnout si!</b> na chvíli omámí vozíky okolo. Kdo čichá, nemůže vybírat. Každý má <b>jeden prd</b> a každému se odemkne jindy. Na další se čeká ${Math.round(R.PRD.cd / 1000)} vteřin.`),
    r(po(L[2 % L.length], 'hodlano') + ik('lano'), `Kamarád přišel o poslední srdíčko? Máte <b>3 vteřiny</b> a každý <b>jedno lano</b>. Kdo ho hodí první, má +${B.lano}.`),
    r(po(L[3 % L.length], 'duch') + ik('krtek') + ik('dynamit'), `Kdo vypadne, hraje dál jako <b>duch šachty</b> a škodí. Trik s ${iv('vsichni')} zasáhne všechny, trik s ${iv('jeden')} jen toho, koho si duch vybere.`),
  ].join('')],
  ['Útěk před balvanem', [
    r(po(L[0], 'tahne') + ik('tlacit') + ik('tahnout') + po(L[1 % L.length], 'tlaci'), 'Kdo přežil, pumpuje na drezíně. Střídejte <b>TLAČIT</b> a <b>TÁHNOUT</b> do rytmu, který slyšíte a vidíte.'),
    r(L.map((p) => po(p, 'radost')).join(''), 'Když pumpujete <b>všichni stejně</b>, drezína letí. Když se někdo fláká, balvan vás dožene.'),
    r(ik('krumpac') + ik('hvezda'), 'Nejvíc bodů = <b>Zlatý krumpáč</b>. Rozdávají se i ceny za nejlepší prdy, paniku a záchranu.'),
  ].join('')],
];
