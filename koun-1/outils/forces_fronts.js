// SYSTÈME DES 4 FRONTS dans le duel de boucles différentes (propriétaire, 2026-12-04, sur 9-4-4-8, Galatasaray – Rizespor, 3-2 pour R1) :
// « Je précise arme et défense : la victoire dépend des 4 forces des fronts, chaque front est attaquant. Exemple : le front B qui attaque le front A est
// incomplet ; en plus, le front B lui aussi possède dans le thème un prédateur, le front C. Conséquence : la règle « boucles différentes (arme et défense) »
// ne signifie pas, entre les pôles R1 et R7, que celui qui attaque gagne ; chaque pôle a un protecteur et un prédateur ; un système de 4 fronts non
// indépendants mais dépendants par une relation de forces. »
// Le cycle des attaques : A attaque D, D attaque C, C attaque B, B attaque A. Dans le duel, X (le front de l'attaquant) attaque Y (le front de l'attaqué) :
//   prédateur de Y = X ; protecteur de Y = Z (Y + 2, le front de son binôme, qui attaque X) ; prédateur de X = Z ; protecteur de X = W (X + 2, qui attaque Z).
// Force d'un front : le nombre de ses 4 figures présentes dans le thème (base ou résultante), comme « incomplet » dans l'exemple (et dans l'étude de la boucle
// de front). Lectures fixées avant la mesure ; N2, S et P2 donnent R1 dans la règle des boucles de 9-4-4-8 (comme l'exemple), F1 garde R7 :
//   N2 : chaque pôle vaut sa force + celle de son protecteur − celle de son prédateur (la plus proche des mots) ;
//   S  : boucle contre boucle (X + W contre Y + Z) ;
//   P2 : l'exemple tel quel : le front attaquant incomplet et son prédateur complet → l'attaqué gagne ;
//   F1 : au niveau des figures (vocabulaire du moteur : prédateur f − 3, protecteur f − 6) : l'arme et la défense ne comptent que si le protecteur de leur
//        cible n'est pas posé en base.
// À égalité, la règle actuelle reste. Matchs joués seulement (S13 : outils/corpus.js). Le moteur n'est pas modifié : l'outil compile une copie de
// moteur4/moteur.js dans laquelle la règle des boucles prend la lecture essayée, puis compare le verdict complet (toutes les étapes) au verdict actuel.
// Usage : node outils/forces_fronts.js
const fs = require('fs'), path = require('path'), Module = require('module');
const R = path.join(__dirname, '..'), C = require('./corpus.js'), M0 = require('../moteur4/moteur.js');
const res = sc => sc[0] > sc[1] ? '1' : sc[0] < sc[1] ? '2' : 'N', pc = (a, b) => b ? Math.round(100 * a / b) + ' %' : '—', FR = 'ABCD';

// La copie du moteur : un crochet dans boucles(), le reste à l'identique
let src = fs.readFileSync(path.join(R, 'moteur4/moteur.js'), 'utf8');
const FIN = "    return { domaine: true, attaquant: att, attaque: vic, arme: arme, maisonsArme: ha, defense: defense, maisonsDefense: hd, cas: cas, gagnant: cas === 'filles' ? vic : cas === 'personne' ? 'R7' : att, obs: BOUCLES_OBS[cas] }; }";
if (src.split(FIN).length !== 2) throw new Error('règle des boucles introuvable dans moteur4/moteur.js : outil à mettre à jour');
src = src.replace(FIN, "    var gagnant = cas === 'filles' ? vic : cas === 'personne' ? 'R7' : att; if (root.__LECTURE) { var w = root.__LECTURE(L, att, vic, ha, hd, pos); if (w) gagnant = w; }\n" +
  "    return { domaine: true, attaquant: att, attaque: vic, arme: arme, maisonsArme: ha, defense: defense, maisonsDefense: hd, cas: cas, gagnant: gagnant, obs: BOUCLES_OBS[cas] }; }");
const fichier = path.join(R, 'moteur4/moteur_lecture.js'), m = new Module(fichier, module);
m.filename = fichier; m.paths = Module._nodeModulePaths(path.dirname(fichier)); m._compile(src, fichier);
const M = m.exports;

const mod = n => ((n - 1) % 16 + 16) % 16 + 1;
function forces(L) { const T = L.theme, pres = new Set(); for (let h = 1; h <= 16; h++) { pres.add(T.bases[h]); if (h < 16) pres.add(T.resultantes[h]); }
  return [0, 1, 2, 3].map(z => [1, 5, 9, 13].filter(k => pres.has(k + z)).length); }
function fronts(L, att, vic) { const F = forces(L), zX = (L[att].figure - 1) % 4, zY = (L[vic].figure - 1) % 4, zZ = (zX + 1) % 4, zW = (zX + 2) % 4;
  return { F, zX, zY, zZ, zW, X: F[zX], Y: F[zY], Z: F[zZ], W: F[zW] }; }
const parSigne = (s, att, vic) => s > 0 ? att : s < 0 ? vic : null;
const LECTURES = {
  N2: { nom: 'N2 — force + protecteur − prédateur', f: (L, att, vic) => { const q = fronts(L, att, vic); return parSigne((q.X + q.W - q.Z) - (q.Y + q.Z - q.X), att, vic); } },
  S: { nom: 'S — boucle contre boucle (X + W contre Y + Z)', f: (L, att, vic) => { const q = fronts(L, att, vic); return parSigne((q.X + q.W) - (q.Y + q.Z), att, vic); } },
  P2: { nom: 'P2 — attaquant incomplet et son prédateur complet', f: (L, att, vic) => { const q = fronts(L, att, vic); return q.X < 4 && q.Z === 4 ? vic : null; } },
  F1: { nom: 'F1 — arme et défense neutralisées par le protecteur (f − 6)', f: (L, att, vic, ha, hd, pos) => { const armeActive = ha.length > 0 && !pos(mod(L[vic].figure - 6)).length,
    defActive = hd.length > 0 && !pos(mod(L[att].figure - 6)).length; return defActive && !armeActive ? vic : armeActive && !defActive ? att : null; } }
};

// 1. Le thème de l'exemple
{ const L = M0.lire([9, 4, 4, 8]), BD = M0.boucles(L), q = fronts(L, BD.attaquant, BD.attaque);
  console.log('1. 9-4-4-8 (Galatasaray – Rizespor, 3-2) : ' + BD.attaquant + ' (front ' + FR[q.zX] + ') attaque ' + BD.attaque + ' (front ' + FR[q.zY] + ')');
  console.log('   forces (figures présentes sur 4) : A ' + q.F[0] + ' · B ' + q.F[1] + ' · C ' + q.F[2] + ' · D ' + q.F[3] + ' · prédateur de ' + FR[q.zX] + ' : ' + FR[q.zZ] + ' (protecteur de ' + FR[q.zY] + ') · protecteur de ' + FR[q.zX] + ' : ' + FR[q.zW]);
  for (const k of Object.keys(LECTURES)) { globalThis.__LECTURE = LECTURES[k].f; const V = M.verdict(M.lire([9, 4, 4, 8]));
    console.log('   ' + LECTURES[k].nom + ' : règle des boucles → ' + M.boucles(M.lire([9, 4, 4, 8])).gagnant + ' · verdict ' + V.decision.resultat + ' · étapes ' + V.etapes.map(e => e.etape + ' ' + e.resultat).join(' → ')); }
  globalThis.__LECTURE = null; }

// 2. La règle actuelle, cas par cas, sur les duels de boucles différentes joués
const ms = C.matchs(), ref = ms.map(d => { const L = M0.lire(d.m); return { v: M0.verdict(L).decision.resultat, BD: M0.boucles(L), o: res(d.sc) }; });
{ const cas = {}; ref.forEach(x => { if (!x.BD.domaine) return; const c = cas[x.BD.cas] = cas[x.BD.cas] || { gagne: 0, nul: 0, perd: 0, pour: x.BD.cas === 'filles' ? 'l\'attaqué' : x.BD.cas === 'personne' ? 'R7' : 'l\'attaquant' };
    const w = x.BD.gagnant === 'R1' ? '1' : '2'; if (x.o === 'N') c.nul++; else if (x.o === w) c.gagne++; else c.perd++; });
  const n = Object.values(cas).reduce((a, c) => a + c.gagne + c.nul + c.perd, 0);
  console.log('\n2. Règle actuelle sur les ' + n + ' duels de boucles différentes joués (le pôle qu\'elle désigne : gagne / nul / perd)');
  Object.keys(cas).forEach(k => { const c = cas[k]; console.log('   ' + k.padEnd(9) + ' (victoire de ' + c.pour + ') : ' + c.gagne + ' / ' + c.nul + ' / ' + c.perd); }); }

// 3. Chaque lecture dans le moteur : la règle des boucles seule, puis le verdict complet
console.log('\n3. Les lectures du système des 4 fronts (à égalité, la règle actuelle reste)');
const j0 = ref.filter(x => x.v === x.o).length, lots0 = {}; ms.forEach((d, i) => { const l = lots0[d.lot] = lots0[d.lot] || { j: 0, n: 0 }; l.n++; if (ref[i].v === ref[i].o) l.j++; });
const bj0 = ref.filter(x => x.BD.domaine && (x.BD.gagnant === 'R1' ? '1' : '2') === x.o).length, bn = ref.filter(x => x.BD.domaine).length;
console.log('   règle actuelle : règle des boucles juste ' + bj0 + '/' + bn + ' · verdict complet ' + j0 + ' justes / ' + ms.length + ' · lots ' + Object.keys(lots0).map(k => k + ' ' + lots0[k].j + '/' + lots0[k].n).join(', '));
for (const k of Object.keys(LECTURES)) { globalThis.__LECTURE = LECTURES[k].f;
  let bj = 0, j = 0, ch = 0, g = 0, p = 0, bch = 0; const lots = {};
  ms.forEach((d, i) => { const L = M.lire(d.m), BD = M.boucles(L), v = M.verdict(L).decision.resultat, o = ref[i].o;
    if (BD.domaine) { if ((BD.gagnant === 'R1' ? '1' : '2') === o) bj++; if (BD.gagnant !== ref[i].BD.gagnant) bch++; }
    if (v === o) j++; if (v !== ref[i].v) { ch++; if (v === o) g++; else if (ref[i].v === o) p++; }
    const l = lots[d.lot] = lots[d.lot] || { j: 0, n: 0 }; l.n++; if (v === o) l.j++; });
  console.log('   ' + LECTURES[k].nom + ' : règle des boucles juste ' + bj + '/' + bn + ' (' + bch + ' changées) · verdict complet ' + j + ' justes / ' + ms.length +
    ' (' + (j - j0 >= 0 ? '+' : '') + (j - j0) + ') · ' + ch + ' verdicts changés : ' + g + ' gagnés, ' + p + ' perdus · lots ' + Object.keys(lots).map(x => x + ' ' + lots[x].j + '/' + lots[x].n).join(', ')); }
globalThis.__LECTURE = null;
