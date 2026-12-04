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
// base : ne compter que les figures posées en base (M1 à M16)
function forces(L, base) { const T = L.theme, pres = new Set(); for (let h = 1; h <= 16; h++) { pres.add(T.bases[h]); if (!base && h < 16) pres.add(T.resultantes[h]); }
  return [0, 1, 2, 3].map(z => [1, 5, 9, 13].filter(k => pres.has(k + z)).length); }
function fronts(L, att, vic, base) { const F = forces(L, base), zX = (L[att].figure - 1) % 4, zY = (L[vic].figure - 1) % 4, zZ = (zX + 1) % 4, zW = (zX + 2) % 4;
  return { F, zX, zY, zZ, zW, X: F[zX], Y: F[zY], Z: F[zZ], W: F[zW] }; }
const parSigne = (s, att, vic) => s > 0 ? att : s < 0 ? vic : null;
const LECTURES = {
  N2: { nom: 'N2 — force + protecteur − prédateur', f: (L, att, vic) => { const q = fronts(L, att, vic); return parSigne((q.X + q.W - q.Z) - (q.Y + q.Z - q.X), att, vic); } },
  S: { nom: 'S — boucle contre boucle (X + W contre Y + Z)', f: (L, att, vic) => { const q = fronts(L, att, vic); return parSigne((q.X + q.W) - (q.Y + q.Z), att, vic); } },
  P2: { nom: 'P2 — attaquant incomplet et son prédateur complet', f: (L, att, vic) => { const q = fronts(L, att, vic); return q.X < 4 && q.Z === 4 ? vic : null; } },
  F1: { nom: 'F1 — arme et défense neutralisées par le protecteur (f − 6)', f: (L, att, vic, ha, hd, pos) => { const armeActive = ha.length > 0 && !pos(mod(L[vic].figure - 6)).length,
    defActive = hd.length > 0 && !pos(mod(L[att].figure - 6)).length; return defActive && !armeActive ? vic : armeActive && !defActive ? att : null; } },
  // l'expérience du propriétaire (section 4) : le camp d'un pôle = ses amis (son front) + ses protecteurs (son front binôme) ; attaquant X + W, attaqué Y + Z
  A1: { nom: 'A1 — l\'expérience : camp complet (8/8) contre camp incomplet', f: (L, att, vic) => { const q = fronts(L, att, vic), a = q.X + q.W, v = q.Y + q.Z;
    return a === 8 && v < 8 ? att : v === 8 && a < 8 ? vic : null; } },
  SB: { nom: 'SB — camp contre camp, figures en base seulement', f: (L, att, vic) => { const q = fronts(L, att, vic, true); return parSigne((q.X + q.W) - (q.Y + q.Z), att, vic); } },
  // « ce qui reste » (section 5) : le front d'origine de chaque pôle (son front dans le principal), relu dans le thème de vérification
  VR: { nom: 'VR — ce qui reste : le front d\'origine le plus complet dans la vérification', f: (L, att, vic) => { const FV = forces(M.lire(M.themeVerification(L).meres));
    return parSigne(FV[(L[att].figure - 1) % 4] - FV[(L[vic].figure - 1) % 4], att, vic); } }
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

// 4. L'expérience du propriétaire (2026-12-04) : « Fais l'expérience : si tous mes amis (front du pôle) et protecteurs (front binôme) sont robustes et forts,
// contrairement à ceux de mon ennemi, là je gagne la bataille facilement. C'est la même chose avec les fronts. »
// Camp d'un pôle = son front + son front binôme (8 figures). Dans les boucles différentes, les deux camps se partagent les 16 figures ; dans les autres duels,
// les deux pôles ont le même camp : il n'y a rien à comparer. Robuste = toutes ses figures présentes (base ou résultante), comme « incomplet » dans l'exemple.
// Le résultat est compté pour le camp désigné : gagne, nul, perd. Le test (Fisher, matchs décisifs) garde l'avantage du domicile dans les marges.
const lf = n => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
function fisher(a, b, c, d) { const n = a + b + c + d, r1 = a + b, c1 = a + c, lp = x => lf(r1) + lf(n - r1) + lf(c1) + lf(n - c1) - lf(n) - lf(x) - lf(r1 - x) - lf(c1 - x) - lf(n - r1 - c1 + x);
  const p0 = lp(a); let p = 0; for (let x = Math.max(0, c1 - (n - r1)); x <= Math.min(r1, c1); x++) { const q = lp(x); if (q <= p0 + 1e-9) p += Math.exp(q); } return Math.min(1, p); }
const camps = ms.map((d, i) => { if (!ref[i].BD.domaine) return null; const L = M0.lire(d.m), F = forces(L), FB = forces(L, true), z = p => (L[p].figure - 1) % 4;
  const c = (p, T) => T[z(p)] + T[(z(p) + 2) % 4], P = M0.poles(L), e = p => P[p].front_.emplacements + P[p].frontBinome.emplacements, s = p => P[p].front_.saturation + P[p].frontBinome.saturation;
  return { d, o: ref[i].o, v: ref[i].v, BD: ref[i].BD, R1: c('R1', F), R7: c('R7', F), R1b: c('R1', FB), R7b: c('R7', FB), e1: e('R1'), e7: e('R7'), s1: s('R1'), s7: s('R7') }; }).filter(Boolean);
function compte(nom, desig) { const t = { gagne: 0, nul: 0, perd: 0 }, lots = {}; let a = 0, b = 0, c = 0, e = 0;
  camps.forEach(x => { const w = desig(x); if (!w) return; const r = x.o === 'N' ? 'nul' : (w === 'R1') === (x.o === '1') ? 'gagne' : 'perd', l = lots[x.d.lot] = lots[x.d.lot] || { gagne: 0, nul: 0, perd: 0 };
    t[r]++; l[r]++; if (x.o !== 'N') { if (w === 'R1') { if (x.o === '1') a++; else b++; } else { if (x.o === '1') c++; else e++; } } });
  console.log('   ' + nom + ' : ' + (t.gagne + t.nul + t.perd) + ' matchs · le camp désigné gagne ' + t.gagne + ', nul ' + t.nul + ', perd ' + t.perd + ' · p = ' + fisher(a, b, c, e).toFixed(2) +
    ' · lots ' + Object.keys(lots).map(k => k + ' ' + lots[k].gagne + '/' + lots[k].nul + '/' + lots[k].perd).join(', ')); }
console.log('\n4. L\'expérience des amis et des protecteurs : camp (front + front binôme) contre camp, sur les ' + camps.length + ' duels de boucles différentes joués');
const complet = x => x.R1 === 8 && x.R7 < 8 ? 'R1' : x.R7 === 8 && x.R1 < 8 ? 'R7' : null;
compte('camp complet (8/8) contre camp incomplet', complet);
// fort : plus d'emplacements (places en base ou en résultante, sur 31) ou plus de saturation (niveaux saturés des résultantes où se trouvent ses figures : analysePole du moteur)
compte('camp complet et plus d\'emplacements (robuste et fort)', x => { const w = complet(x); return w && (w === 'R1' ? x.e1 > x.e7 : x.e7 > x.e1) ? w : null; });
compte('camp complet et plus de saturation (robuste et fort)', x => { const w = complet(x); return w && (w === 'R1' ? x.s1 > x.s7 : x.s7 > x.s1) ? w : null; });
compte('camp le plus fort (emplacements)', x => x.e1 > x.e7 ? 'R1' : x.e7 > x.e1 ? 'R7' : null);
compte('camp le plus fort (saturation)', x => x.s1 > x.s7 ? 'R1' : x.s7 > x.s1 ? 'R7' : null);
compte('camp le plus complet (base ou résultante)', x => x.R1 > x.R7 ? 'R1' : x.R7 > x.R1 ? 'R7' : null);
compte('camp le plus complet (base seulement)', x => x.R1b > x.R7b ? 'R1' : x.R7b > x.R1b ? 'R7' : null);
{ const ec = l => l.length ? (l.reduce((t, x) => t + Math.abs(x.d.sc[0] - x.d.sc[1]), 0) / l.length).toFixed(2) : '—', dec = camps.filter(x => x.o !== 'N');
  console.log('   « facilement » : écart moyen quand le camp complet gagne ' + ec(dec.filter(x => { const w = complet(x); return w && (w === 'R1') === (x.o === '1'); })) + ' but · toutes les victoires de ces duels ' + ec(dec)); }
{ const gr = {}; camps.forEach(x => { const k = x.R1 - x.R7, g = gr[k] = gr[k] || { 1: 0, N: 0, 2: 0 }; g[x.o]++; });
  console.log('   écart des camps (figures présentes, R1 − R7) : R1 gagne / nul / R7 gagne');
  Object.keys(gr).map(Number).sort((a, b) => a - b).forEach(k => console.log('     ' + (k > 0 ? '+' : '') + k + ' : ' + gr[k][1] + ' / ' + gr[k].N + ' / ' + gr[k][2])); }
if (process.argv.includes('--liste')) {
  console.log('   les matchs du camp complet contre camp incomplet :');
  camps.filter(x => (x.R1 === 8) !== (x.R7 === 8)).forEach(x => { const w = x.R1 === 8 ? 'R1' : 'R7';
    console.log('     ' + x.d.m.join('-') + ' · ' + x.d.nom + ' · ' + x.d.sc.join('-') + ' · camps R1 ' + x.R1 + '/8, R7 ' + x.R7 + '/8 · camp complet ' + w + ' : ' +
      (x.o === 'N' ? 'nul' : (w === 'R1') === (x.o === '1') ? 'gagne' : 'perd') + ' · attaquant ' + x.BD.attaquant + ' · verdict du moteur ' + x.v + ' · lot ' + x.d.lot); }); }

// 5. Le pôle dans la vérification (propriétaire, 2026-12-04, sur 9-4-1-11 : « si on y regarde bien, le front du pôle de R1 dans la vérification est le front
// prédateur de R1 dans le thème principal »). Thème de vérification : mères = M1, M4, M7, M10 du principal (themeVerification du moteur). Pour chaque pôle, son
// front dans la vérification est situé par rapport à son front dans le principal : même front, front prédateur (celui qui l'attaque), front protecteur (son front
// binôme), front proie (celui qu'il attaque). Tous les matchs joués, puis les duels de boucles différentes.
const REL = ['même front', 'front prédateur', 'front protecteur', 'front proie'];
const verif = ms.map((d, i) => { const L = M0.lire(d.m), LV = M0.lire(M0.themeVerification(L).meres), z = (LL, p) => (LL[p].figure - 1) % 4;
  return { d, o: ref[i].o, dom: ref[i].BD.domaine, R1: ((z(LV, 'R1') - z(L, 'R1')) % 4 + 4) % 4, R7: ((z(LV, 'R7') - z(L, 'R7')) % 4 + 4) % 4 }; });
{ const x = verif.find(v => v.d.m.join('-') === '9-4-1-11');
  console.log('\n5. Le pôle dans la vérification · 9-4-1-11 (Celta Vigo – Villarreal, 1-2) : R1 passe dans son ' + REL[x.R1] + ', R7 dans son ' + REL[x.R7]);
  const tri = l => { const a = { 1: 0, N: 0, 2: 0 }; l.forEach(v => a[v.o]++); return a; }, f3 = a => a[1] + ' / ' + a.N + ' / ' + a[2];
  for (const [titre, l] of [['tous les matchs joués', verif], ['duels de boucles différentes', verif.filter(v => v.dom)]]) {
    console.log('   ' + titre + ' (' + l.length + ') : R1 gagne / nul / R7 gagne ' + f3(tri(l)));
    for (const p of ['R1', 'R7']) console.log('     ' + p + ' dans la vérification : ' + REL.map((n, k) => n + ' ' + f3(tri(l.filter(v => v[p] === k)))).join(' · '));
    const a = tri(l.filter(v => v.R1 === 1)), b = tri(l.filter(v => v.R1 !== 1));
    console.log('     R1 dans son front prédateur : R1 gagne ' + a[1] + ', R7 gagne ' + a[2] + ' · ailleurs ' + b[1] + ' / ' + b[2] + ' · p = ' + fisher(a[1], a[2], b[1], b[2]).toFixed(2));
    const c = tri(l.filter(v => v.R1 === 0 || v.R1 === 2)), e = tri(l.filter(v => v.R1 === 1 || v.R1 === 3));
    console.log('     piste (relevée après coup) : R1 reste dans son camp (même front ou protecteur) : R1 gagne ' + c[1] + ', R7 gagne ' + c[2] + ' · passe dans l\'autre camp : ' + e[1] + ' / ' + e[2] + ' · p = ' + fisher(c[1], c[2], e[1], e[2]).toFixed(2));
    const n1 = l.filter(v => v.R7 === 3), n2 = l.filter(v => v.R7 !== 3), nu = q => q.filter(v => v.o === 'N').length;
    console.log('     piste (relevée après coup) : R7 dans son front proie : ' + nu(n1) + ' nuls sur ' + n1.length + ' · ailleurs ' + nu(n2) + ' sur ' + n2.length + ' · p = ' + fisher(nu(n1), n1.length - nu(n1), nu(n2), n2.length - nu(n2)).toFixed(3)); } }
{ // les camps du principal (fronts de R1 et de R7 dans le principal), relus dans la vérification
  const VC = new Map(); camps.forEach(x => { const L = M0.lire(x.d.m), FV = forces(M0.lire(M0.themeVerification(L).meres)), z = p => (L[p].figure - 1) % 4;
    VC.set(x, { R1: FV[z('R1')] + FV[(z('R1') + 2) % 4], R7: FV[z('R7')] + FV[(z('R7') + 2) % 4] }); });
  compte('camps du principal relus dans la vérification : le plus complet', x => { const v = VC.get(x); return v.R1 > v.R7 ? 'R1' : v.R7 > v.R1 ? 'R7' : null; }); }
{ // « ce qui reste » (propriétaire : « tu sais bel et bien ce qui reste ») : la configuration de 9-4-1-11 entière, l'attaque renversée, et ce qui reste dans le front
  // que chaque pôle avait dans le principal, relu dans la vérification (le front A de R1 : 2/4 ; le front D de R7 : 4/4)
  const tri = l => { const a = { 1: 0, N: 0, 2: 0 }; l.forEach(v => a[v.o]++); return a[1] + ' / ' + a.N + ' / ' + a[2] + ' sur ' + l.length; };
  console.log('   configuration de 9-4-1-11 (R1 dans son front prédateur, R7 dans son front proie), R1 gagne / nul / R7 gagne : ' + tri(verif.filter(v => v.R1 === 1 && v.R7 === 3)) +
    ' · miroir (R1 proie, R7 prédateur) : ' + tri(verif.filter(v => v.R1 === 3 && v.R7 === 1)));
  const ren = verif.filter(v => v.dom).map(v => { const L = M0.lire(v.d.m); return { v, a: M0.duel(L).attaquant, DV: M0.duel(M0.lire(M0.themeVerification(L).meres)) }; }).filter(x => x.DV.type === 3 && x.DV.attaquant !== x.a);
  const r = { g: 0, n: 0, p: 0 }; ren.forEach(x => { if (x.v.o === 'N') r.n++; else if ((x.DV.attaquant === 'R1') === (x.v.o === '1')) r.g++; else r.p++; });
  console.log('   attaque renversée dans la vérification (' + ren.length + ' matchs) : le nouvel attaquant gagne ' + r.g + ', nul ' + r.n + ', perd ' + r.p);
  const orig = verif.map(v => { const L = M0.lire(v.d.m), FV = forces(M0.lire(M0.themeVerification(L).meres)), z = p => (L[p].figure - 1) % 4; return { v, f1: FV[z('R1')], f7: FV[z('R7')] }; });
  for (const [titre, l] of [['tous les matchs joués', orig], ['duels de boucles différentes', orig.filter(x => x.v.dom)]]) {
    let g = 0, n = 0, p = 0, a = 0, b = 0, c = 0, e = 0;
    l.forEach(x => { const w = x.f1 > x.f7 ? 'R1' : x.f7 > x.f1 ? 'R7' : null, o = x.v.o; if (!w) return; if (o === 'N') n++; else if ((w === 'R1') === (o === '1')) g++; else p++;
      if (o !== 'N') { if (w === 'R1') { if (o === '1') a++; else b++; } else { if (o === '1') c++; else e++; } } });
    console.log('   ce qui reste, ' + titre + ' : le pôle dont le front d\'origine reste le plus complet dans la vérification gagne ' + g + ', nul ' + n + ', perd ' + p + ' · p = ' + fisher(a, b, c, e).toFixed(2)); } }
