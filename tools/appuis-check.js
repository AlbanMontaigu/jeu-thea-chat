// Non-régression des appuis (Alban, 25/12/2026 : « pas d'écureuil qui flotte ») : node tools/appuis-check.js [content.js]
//   Contrôle les défauts déjà vus, pas la justesse d'une nouvelle cachette : celle-là se juge à l'œil (tools/planche.py).
//   1. VIDE : zones de l'image sans support (en % : x0, x1, y0, y1) où le pied d'un chat ne doit pas tomber ;
//   2. PLAT : supports vus de dessus, où une tête seule (peek) paraît posée sans corps.
// Dernière ligne : VERDICT: OK|FAIL
const fs = require('fs'), path = require('path'), vm = require('vm');
const file = process.argv[2] || path.join(__dirname, '..', 'content.js');
const { CHATS, SCENES } = vm.runInNewContext(fs.readFileSync(file, 'utf8') + ';({ CHATS, SCENES })');
const VIDE = [
  ['potager', 'l', 'trou du puits', 44.2, 48, 43, 44.6],
  ['potager', 'p', 'trou du puits', 69, 75, 41.6, 43],
  ['potager', 'p', 'barre basse de la table', 71, 80, 85, 88],
  ['chambre', 'l', 'devant la cuisinière, à côté du coussin', 84, 88, 60, 65.5],
  ['chambre', 'l', 'pied du lit', 5.2, 6.7, 74, 83],
  ['chambre', 'l', 'dossier du fauteuil', 92, 97, 80, 87.5],
  ['chambre', 'p', 'toile du tipi, au-dessus des coussins', 79, 82, 53, 57.7],
  ['plage', 'l', 'garde-corps de la tour', 61.5, 64.5, 25, 29],
  ['plage', 'p', 'garde-corps de la tour', 85, 88, 40, 43.2],
  ['plage', 'p', 'devant la caisse du haut', 88.5, 90.8, 62, 64],
  ['port', 'l', 'eau derrière le petit bateau', 28, 31, 60, 62.5],
  ['marche', 'l', 'dossier du banc vu de dos', 8, 17, 85, 92],
  ['camping', 'p', 'à côté du rondin de la bouilloire', 45.8, 50, 90, 94],
];
const PLAT = ['chambre.l.pouf', 'chambre.l.lit-bas', 'chambre.l.armoire', 'chambre.p.lit-bas', 'chambre.p.armoire-d',
  'plage.l.caisses', 'plage.p.caisses', 'plage.p.muret', 'marche.p.caisse-bois', 'cour.l.rebord-milieu'];
let bad = 0, n = 0;
const t = (ok, msg) => { n++; if (!ok) { bad++; console.log('FAIL ' + msg); } };
const poses = new Set(Object.values(CHATS).map(c => c.pose));
for (const [key, sc] of Object.entries(SCENES)) for (const o of ['l', 'p']) {
  const hides = sc[o].hides, L = `${key}.${o}`;
  t(new Set(hides.map(h => h.id)).size === hides.length, `${L} : identifiants uniques`);
  t(hides.length >= 16, `${L} : au moins 16 cachettes (${hides.length})`);
  for (const h of hides) {
    t(h.x > 0 && h.x < 100 && h.y > 0 && h.y < 100 && h.s > 0 && h.p.split(' ').every(p => poses.has(p)), `${L}.${h.id} : position, taille et poses valides`);
    if (PLAT.includes(`${L}.${h.id}`)) t(!h.p.split(' ').includes('peek'), `${L}.${h.id} : pas de tête seule sur un support plat`);
    for (const [k, ori, nom, x0, x1, y0, y1] of VIDE) if (k === key && ori === o)
      t(!(h.x >= x0 && h.x <= x1 && h.y >= y0 && h.y <= y1), `${L}.${h.id} : pied dans le vide (${nom})`);
  }
}
console.log(`${n} contrôles, ${bad} échec(s)`);
console.log('VERDICT: ' + (bad ? 'FAIL' : 'OK'));
process.exitCode = bad ? 1 : 0;
