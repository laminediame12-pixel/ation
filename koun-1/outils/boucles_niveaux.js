// BOUCLES PAIRE / IMPAIRE EN NOTATION 0 / − (propriétaire, 2026-12-07, feuille « boucles-pair-impair.html » : « Étudie les boucles pour booster le moteur
// dans la précision du verdict »). Notation : 0 = niveau ouvert (1 point), − = niveau saturé (2 points), ordre Feu · Air · Eau · Terre.
// Ce que montre la feuille (vérifié sur les 16 figures du noyau) :
//   - Feu · Air donnent le front : A = 0 0, B = 0 −, C = − 0, D = − − ; Air donne la boucle : impaire (A, C) = Air 0, paire (B, D) = Air − ;
//   - dans chaque front, les 4 figures prennent les 4 combinaisons Eau · Terre (0 0, 0 −, − 0, − −) : c'est la seule part libre d'une figure dans son front.
// Les duels du moteur lisent déjà Feu · Air (même front, même boucle, boucles différentes). La feuille désigne donc la part Eau · Terre des pôles, et
// l'Air comme boucle. Lectures écrites AVANT la mesure (protocole) ; chacune désigne R1, R7 ou personne :
//   B1  pôle le plus ouvert en Eau · Terre (nombre de 0 dans Eau et Terre de sa figure) ;
//   B2  pôle à Terre ouverte (0) contre pôle à Terre saturée (−) ;
//   B3  pôle à Eau ouverte (0) contre pôle à Eau saturée (−) ;
//   B4  boucles différentes : le pôle de la boucle impaire (Air 0, mobile) ;
//   B5  boucles différentes : le pôle de la boucle paire (Air −) — B4 et B5 sont posées toutes deux : l'une des deux paraîtra juste par simple symétrie ;
//   B6  pôle dont la RÉSULTANTE est la plus ouverte (nombre de 0 sur les 4 niveaux) ;
//   B7  même front (Feu · Air identiques) : le pôle le plus ouvert en Eau · Terre (B1 restreinte au duel 2, où Feu · Air ne départagent rien) ;
//   B8  même boucle, fronts binômes : le pôle le plus ouvert en Eau · Terre (B1 restreinte au duel 1).
// Pour chaque lecture : désignations justes / nul / fausses, par lot ; puis trois usages, comparés au verdict du moteur (178 sur 283 le 2026-12-07, 179 depuis B4 le 2026-12-11) :
//   U1 remplace le verdict partout où elle désigne ; U2 tranche seulement les égalités du moteur ; U3 change en égalité une victoire qu'elle contredit.
// Une lecture n'entre dans le moteur que si un usage fait mieux que 178 ET ne recule dans aucun des trois lots.
// Usage : node outils/boucles_niveaux.js
const M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), C = require('./corpus.js');
const ouv = (n, ls) => ls.filter(l => K.niveaux(n)[l] === 1).length, fr = g => (g - 1) % 4;
const plus = (a, b) => a > b ? '1' : a < b ? '2' : null;
const D = C.matchs().map(d => { const L = M.lire(d.m), V = M.verdict(L), g1 = L.R1.figure, g7 = L.R7.figure, r1 = L.theme.resultantes[L.R1.maison], r7 = L.theme.resultantes[L.R7.maison];
  const z1 = fr(g1), z7 = fr(g7), memeBoucle = z1 % 2 === z7 % 2, memeFront = z1 === z7, imp1 = K.niveaux(g1)[1] === 1, imp7 = K.niveaux(g7)[1] === 1;
  const ET = plus(ouv(g1, [2, 3]), ouv(g7, [2, 3]));
  return { d, lot: d.lot, v: V.decision.resultat, r: d.sc[0] > d.sc[1] ? '1' : d.sc[0] < d.sc[1] ? '2' : 'N', des: {
    B1: ET, B2: plus(ouv(g1, [3]), ouv(g7, [3])), B3: plus(ouv(g1, [2]), ouv(g7, [2])),
    B4: memeBoucle ? null : imp1 ? '1' : '2', B5: memeBoucle ? null : imp1 ? '2' : '1',
    B6: plus(ouv(r1, [0, 1, 2, 3]), ouv(r7, [0, 1, 2, 3])), B7: memeFront ? ET : null, B8: memeBoucle && !memeFront ? ET : null } }; });
const LOTS = ['dev', 'jv', 'nouveau'], N = D.length, base = D.filter(x => x.v === x.r).length;
const parLot = f => LOTS.map(l => D.filter(x => x.lot === l && f(x)).length + '/' + D.filter(x => x.lot === l).length);
const baseLot = LOTS.map(l => D.filter(x => x.lot === l && x.v === x.r).length);
console.log(N + ' matchs joués · verdict actuel ' + base + '/' + N + ' (lots dev / jv / nouveaux : ' + parLot(x => x.v === x.r).join(' · ') + ')\n');
const NOMS = { B1: 'plus ouvert en Eau · Terre', B2: 'Terre ouverte', B3: 'Eau ouverte', B4: 'boucles différentes : boucle impaire', B5: 'boucles différentes : boucle paire',
  B6: 'résultante la plus ouverte', B7: 'même front : plus ouvert en Eau · Terre', B8: 'même boucle, binômes : plus ouvert en Eau · Terre' };
const R = {};
Object.keys(NOMS).forEach(k => {
  const s = D.filter(x => x.des[k]), j = s.filter(x => x.des[k] === x.r).length, n = s.filter(x => x.r === 'N').length;
  const u1 = x => (x.des[k] || x.v) === x.r, u2 = x => (x.v === 'N' && x.des[k] ? x.des[k] : x.v) === x.r, u3 = x => (x.v !== 'N' && x.des[k] && x.des[k] !== x.v ? 'N' : x.v) === x.r;
  const U = [u1, u2, u3].map(f => ({ tot: D.filter(f).length, lots: LOTS.map(l => D.filter(x => x.lot === l && f(x)).length) }));
  R[k] = { designe: s.length, justes: j, nuls: n, fausses: s.length - j - n, U };
  const ok = U.map(u => u.tot > base && u.lots.every((v, i) => v >= baseLot[i]));
  console.log(k + ' ' + NOMS[k] + ' — désigne ' + s.length + ' fois : ' + j + ' justes (' + (s.length ? Math.round(100 * j / s.length) : 0) + ' %), ' + n + ' nuls, ' + (s.length - j - n) + ' fausses · lots justes ' + LOTS.map(l => { const t = s.filter(x => x.lot === l); return t.filter(x => x.des[k] === x.r).length + '/' + t.length; }).join(' · '));
  console.log('    U1 remplace : ' + U[0].tot + ' · U2 tranche les égalités : ' + U[1].tot + ' · U3 victoire contredite → égalité : ' + U[2].tot + (ok.some(Boolean) ? '   ← bat ' + base + ' sans reculer dans un lot (' + ['U1', 'U2', 'U3'].filter((_, i) => ok[i]).join(', ') + ')' : ''));
});
// accord avec le verdict : quand la lecture confirme la victoire annoncée, est-elle plus souvent juste ?
console.log('\nVictoires annoncées par le moteur, selon l\'accord de la lecture :');
Object.keys(NOMS).forEach(k => { const w = D.filter(x => x.v !== 'N' && x.des[k]), a = w.filter(x => x.des[k] === x.v), c = w.filter(x => x.des[k] !== x.v);
  console.log('  ' + k + ' : d\'accord ' + a.filter(x => x.v === x.r).length + '/' + a.length + ' justes · en désaccord ' + c.filter(x => x.v === x.r).length + '/' + c.length + ' justes'); });
if (process.argv.includes('--json')) console.log(JSON.stringify(R));
