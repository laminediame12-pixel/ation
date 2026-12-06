// RÉSULTANTES COMME LES BASES (propriétaire, 2026-12-06 : « Le système rate trop. Peux-tu faire [que] toutes les résultantes agissent comme binôme qui protège,
// qui attaque comme front, comme prédateur, en suivant le principe de la figure λ en sa maison de repos comme résultante à travers Populus en base. Fais-le et
// vérifie bien si ça fonctionne bien en le testant seulement sur 5 thèmes »). Règle : moteur4/moteur.js, lectureResultantes (en observation).
//   1. Contrôles du mécanisme sur les 65 536 thèmes (le principe de Populus en base, les trois rôles, les consignes S4, S5 et S15, l'interrupteur).
//   2. Le test sur 5 thèmes : les 5 matchs joués les plus récents où la lecture des résultantes ne donne pas le verdict du moteur (choisis par la date, pas
//      par le résultat) — ce qui agit dans chaque thème, les deux verdicts et le score réel.
//   3. Le bilan sur tous les matchs joués (S13 ; outils/corpus.js), et la liste des matchs où les deux verdicts diffèrent.
// Usage : node outils/resultantes_roles.js
const M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), C = require('./corpus.js'), N = K.nom, mod = n => ((n - 1) % 16 + 16) % 16 + 1;
const res = d => d.sc[0] > d.sc[1] ? '1' : d.sc[0] < d.sc[1] ? '2' : 'N', nomV = v => v === 'N' ? 'égalité' : v === '1' ? 'R1' : 'R7';
let ecarts = 0; const ecart = t => { ecarts++; if (ecarts <= 20) console.log('  ✖ ' + t); };

// ── 1. Contrôles du mécanisme (65 536 thèmes)
console.log('1. Mécanisme, sur les 65 536 thèmes');
let nRes = 0, nPred = 0, nProt = 0, nGarde = 0;
for (let m = 0; m < 65536; m++) {
  const meres = [m & 15, (m >> 4) & 15, (m >> 8) & 15, (m >> 12) & 15].map(x => x + 1), L = M.lire(meres), T = L.theme, b = T.bases, r = T.resultantes;
  // a. principe : Populus en base dans la maison λ y donne λ en résultante ; la figure λ y est présente pour la lecture (et pas pour le verdict du moteur)
  for (let h = 1; h <= 15; h++) {
    if (b[h] === 16 && r[h] !== h) ecart(meres.join('-') + ' : Populus en M' + h + ' ne donne pas ' + N(h));
    if (r[h] !== 16 && b[h] !== r[h] && M.presences(L, r[h]).indexOf(h) >= 0) ecart(meres.join('-') + ' : interrupteur éteint, la résultante ' + N(r[h]) + ' de M' + h + ' agit pourtant');
  }
  if (m % 64) continue; // les contrôles qui refont la lecture : un thème sur 64 (1 024 thèmes, toutes les premières mères)
  const LR = M.lectureResultantes(L);
  if (M.presences(L, 1).some(h => h < 16 && b[h] !== 1)) ecart(meres.join('-') + ' : l\'interrupteur est resté allumé après la lecture');
  ['R1', 'R7'].forEach(p => { const g = L[p].figure, A = mod(g - 3), P = mod(g - 6), x = LR[p], chez = L[p].maison === g;
    // b. prédateur : chaque résultante A (M1–M15) est un bloqueur de g, gardé ou arrêté par le protecteur ; jamais si le pôle est chez lui (S5)
    const vus = x.bloqueurs.concat(x.proteges).map(y => y.maison);
    for (let h = 1; h <= 15; h++) if (A !== 16 && r[h] === A) { nRes++; if (chez) { if (vus.length) ecart(meres.join('-') + ' : ' + p + ' chez lui, et pourtant bloqué'); } else if (vus.indexOf(h) < 0) ecart(meres.join('-') + ' : ' + N(A) + ' en résultante de M' + h + ' ne compte pas contre ' + p); else nPred++; }
    // c. binôme qui protège : un bloqueur arrêté l'est par son propre prédateur (le protecteur g − 6, en base ou en résultante) ; M16 et Populus restent (S15, S4)
    x.proteges.forEach(y => { nProt++; if (!y.par.length) ecart(meres.join('-') + ' : bloqueur de ' + p + ' en M' + y.maison + ' retiré sans protecteur');
      if (y.type === 'M16' || y.type === 'populus') ecart(meres.join('-') + ' : bloqueur ' + y.type + ' de ' + p + ' retiré (S15 / S4)');
      if (y.par.some(z => z.figure !== P)) ecart(meres.join('-') + ' : ' + p + ' protégé par une autre figure que son protecteur ' + N(P)); });
    x.bloqueurs.forEach(y => { if (y.type === 'M16' || y.type === 'populus') nGarde++; });
    // d. S4 et S15 dans la lecture : Populus dans la maison de l'antagoniste, ou l'antagoniste en M16, bloquent toujours (sauf pôle chez lui, S5)
    if (!chez && b[A] === 16 && !x.bloqueurs.some(y => y.maison === A)) ecart(meres.join('-') + ' : S4 non tenue dans la lecture pour ' + p);
    if (!chez && b[16] === A && A !== 16 && !x.bloqueurs.some(y => y.maison === 16) && M.bloqueurs(L, g, L[p].maison).some(y => y.maison === 16)) ecart(meres.join('-') + ' : S15 non tenue dans la lecture pour ' + p); });
}
console.log('  résultantes antagonistes d\'un pôle comptées comme prédateurs : ' + nPred + ' ; bloqueurs arrêtés par le binôme qui protège : ' + nProt + ' ; bloqueurs M16 ou Populus gardés : ' + nGarde);
console.log('  écarts : ' + ecarts + '\n');

// ── 2. et 3. Matchs joués
const D = C.matchs().map(d => { const L = M.lire(d.m), V = M.verdict(L); return { d, L, V, v: V.decision.resultat, x: V.resultantes.resultat, r: res(d) }; });
const diff = D.filter(o => o.v !== o.x), parDate = diff.slice().sort((a, c) => (c.d.date || '') < (a.d.date || '') ? -1 : (c.d.date || '') > (a.d.date || '') ? 1 : 0);
const role = (o, p) => { const x = o.V.resultantes[p], t = [], q = o.L[p];
  const pr = x.bloqueurs.filter(y => y.type === 'resultante'), ar = x.proteges;
  if (pr.length) t.push('bloqué par ' + N(x.antagoniste) + ' en résultante de M' + pr.map(y => y.maison).join(', M') + ' (prédateur)');
  if (ar.length) t.push('protégé : ' + ar.map(y => N(y.figure) + ' en ' + (y.type === 'resultante' ? 'résultante' : 'base') + ' de M' + y.maison + ' arrêté par ' + N(x.protecteur) + ' en M' + y.par.map(z => z.maison).join(', M')).join(' ; ') + ' (binôme qui protège)');
  const autres = x.bloqueurs.filter(y => y.type !== 'resultante'); if (autres.length) t.push('bloqué en base par ' + N(x.antagoniste) + ' en M' + autres.map(y => y.maison).join(', M'));
  return p + ' ' + N(q.figure) + ' (M' + q.maison + ') : ' + (t.length ? t.join(' ; ') : 'rien ne l\'attaque') ; };
const boucle = o => { const B = o.V.resultantes.boucles, B0 = o.V.boucles; if (!B) return null; const r = o.L.theme.resultantes, enR = l => l.filter(h => h < 16 && o.L.theme.bases[h] !== r[h] && r[h] !== 16);
  const ra = B.maisonsArme.filter(h => (B0.maisonsArme || []).indexOf(h) < 0), rd = B.maisonsDefense.filter(h => (B0.maisonsDefense || []).indexOf(h) < 0);
  return 'boucles différentes, ' + B.attaquant + ' attaque : arme ' + N(B.arme) + (ra.length ? ' en résultante de M' + ra.join(', M') : '') + (B0.maisonsArme && B0.maisonsArme.length ? ' (en base M' + B0.maisonsArme.join(', M') + ')' : '') + ', défense ' + N(B.defense) + (rd.length ? ' en résultante de M' + rd.join(', M') : '') + (B0.maisonsDefense && B0.maisonsDefense.length ? ' (en base M' + B0.maisonsDefense.join(', M') + ')' : '') + ' — cas « ' + B0.cas + ' » → « ' + B.cas + ' » (front qui attaque, binôme qui défend)'; };
console.log('2. Test sur 5 thèmes : les 5 matchs joués les plus récents où la lecture des résultantes ne donne pas le verdict du moteur');
let j5 = { lecture: 0, moteur: 0, aucun: 0 };
parDate.slice(0, 5).forEach((o, i) => { const k = o.x === o.r ? 'lecture' : o.v === o.r ? 'moteur' : 'aucun'; j5[k]++;
  console.log('  ' + (i + 1) + '. ' + o.d.nom + ' ' + o.d.sc.join('-') + ' (' + o.d.date + ', mères ' + o.d.m.join('-') + ')');
  console.log('     ' + role(o, 'R1')); console.log('     ' + role(o, 'R7')); const bc = boucle(o); if (bc) console.log('     ' + bc);
  console.log('     indice de victoire ' + o.V.victoireConvergence.score + ' → ' + o.V.resultantes.victoireConvergence + ' · verdict du moteur : ' + nomV(o.v) + ' (' + o.V.decision.etape + ') · lecture des résultantes : ' + nomV(o.x) + ' (' + o.V.resultantes.etape + ') · score réel : ' + nomV(o.r)
    + ' → ' + (k === 'lecture' ? 'la lecture a raison' : k === 'moteur' ? 'le verdict a raison' : 'aucun des deux')); });
console.log('  sur ces 5 : la lecture a raison ' + j5.lecture + ' fois, le verdict ' + j5.moteur + ' fois, aucun des deux ' + j5.aucun + ' fois\n');
const n = f => D.filter(f).length, o = M.lectureResultantes(M.lire([1, 1, 1, 1])).obs;
console.log('3. Tous les matchs joués (' + D.length + ') : lecture des résultantes ' + n(x => x.x === x.r) + ' justes, verdict du moteur ' + n(x => x.v === x.r) + ' justes ; les deux diffèrent ' + diff.length + ' fois : la lecture a raison ' + n(x => x.v !== x.x && x.x === x.r) + ', le verdict ' + n(x => x.v !== x.x && x.v === x.r) + ', aucun ' + n(x => x.v !== x.x && x.x !== x.r && x.v !== x.r));
['dev', 'jv', 'nouveau', 'apres'].forEach(l => { const S = D.filter(x => x.d.lot === l); if (S.length) console.log('   lot ' + l + ' (' + S.length + ') : lecture ' + S.filter(x => x.x === x.r).length + ', verdict ' + S.filter(x => x.v === x.r).length); });
if (o.sur !== D.length || o.justes !== n(x => x.x === x.r) || o.verdict !== n(x => x.v === x.r)) ecart('RESULTANTES_OBS du moteur pas à jour : node outils/constantes.js --ecrire');
console.log('\n   Matchs où les deux diffèrent (verdict → lecture, score) :');
diff.forEach(x => console.log('   ' + (x.x === x.r ? '+' : x.v === x.r ? '−' : '·') + ' ' + x.d.nom + ' ' + x.d.sc.join('-') + ' [' + x.d.lot + '] : ' + nomV(x.v) + ' → ' + nomV(x.x)));
console.log('   (+ la lecture a raison, − le verdict a raison, · aucun des deux)');
console.log('\nÉcarts : ' + ecarts); process.exit(ecarts ? 1 : 0);
