// Lecture des résultantes par rapport aux alliés et aux adversaires (approche du propriétaire, 2026-11-28 : « puisque Populus permet à une figure de bloquer son
// adversaire, et que celui qui bloque est en résultante, les résultantes doivent être lues par rapport à leurs alliés et adversaires »).
// Pour un pôle de figure P : ses alliés sont les figures de son front (P, P + 4, P + 8, P + 12) ; son adversaire direct est l'antagoniste A = P − 3 (qui le bloque),
// et le front de A est le front qui attaque le sien ; son protecteur P − 6 bloque A. On lit les résultantes (M16 : la base) :
//   (A) la résultante de la maison du pôle : sa propre figure, un allié, le front qui l'attaque, ou autre ;
//   (B) toutes les résultantes : alliés du pôle moins figures du front qui l'attaque ;
//   (C) l'antagoniste du pôle présent en résultante (bloqueur en résultante), sans son protecteur en résultante.
// On ne juge que sur les matchs joués. Usage : node outils/resultantes_allies.js
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), N = K.nom, mod = n => ((n - 1) % 16 + 16) % 16 + 1;
const lire = f => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8'));
const tous = new Map(), aj = (t, s, nom, lot) => { const k = t.join('-'); if (!tous.has(k)) tous.set(k, { m: t, sc: s, nom, lot }); };
lire('validation/scores-reels.json').forEach(x => aj(x.themes, x.score, x.match, 'dev')); lire('validation/themes-18.json').forEach(x => aj(x.themes, x.score.split('-').map(Number), x.match || '?', 'dev'));
aj(lire('validation/lot-2.json')[0].themes[0], lire('validation/lot-2.json')[0].score.split('-').map(Number), 'lot 2', 'dev');
['validation/resultats-aveugles-2026-11-23.json', 'validation/resultats-aveugles-2026-11-25.json', 'validation/resultats-2026-11-25.json'].forEach(f => lire(f).matchs.forEach(x => aj(x.theme, x.score, x.match, 'dev')));
['validation/resultats-2026-11-26.json', 'validation/resultats-2026-11-27.json', 'validation/resultats-2026-11-28.json', 'validation/resultats-lot-29-11-au-03-12.json'].forEach(f => lire(f).matchs.forEach(x => aj(x.theme, x.score, x.match, 'jv')));
const fr = g => (g - 1) % 4, res = (L, h) => h === 16 ? L.theme.bases[16] : L.theme.resultantes[h];
function lecture(L, p) { const P = L[p].figure, A = mod(P - 3), Pr = mod(P - 6), RR = []; for (let h = 1; h <= 16; h++) RR.push(res(L, h));
  const x = res(L, L[p].maison), cat = x === P ? 'sa propre figure' : fr(x) === fr(P) ? 'un allié (son front)' : fr(x) === fr(A) ? 'le front qui l\'attaque' : x === 16 ? 'Populus' : 'autre';
  const allies = RR.filter(g => fr(g) === fr(P) && g !== 16).length, adv = RR.filter(g => fr(g) === fr(A) && g !== 16).length;
  return { cat, bilan: allies - adv, bloque: RR.includes(A) && !RR.includes(Pr) }; }
const D = [...tous.values()].map(d => { const L = M.lire(d.m), V = M.verdict(L); return { ...d, L, v: V.decision.resultat, defaut: /aucun vainqueur appelé/.test(V.decision.raison) && !V.decision.contreBoucles, a: lecture(L, 'R1'), b: lecture(L, 'R7'), r: d.sc[0] > d.sc[1] ? 'R1' : d.sc[0] < d.sc[1] ? 'R7' : 'nul' }; });
const n = (S, f) => S.filter(f).length, pc = (a, b) => b ? Math.round(100 * a / b) + ' %' : '—';
const Ls = M.lire([10, 3, 3, 14]), la = lecture(Ls, 'R1'), lb = lecture(Ls, 'R7');
console.log('Sabah – Barcelona (10-3-3-14) : maison de R1 (M10) → ' + la.cat + ' ; maison de R7 (M16) → ' + lb.cat + ' · bilan alliés − attaquants : R1 ' + la.bilan + ', R7 ' + lb.bilan + ' · antagoniste en résultante sans protecteur : R1 ' + la.bloque + ', R7 ' + lb.bloque + '\n');
const regle = (lab, ch) => { const T = D.map(d => ({ d, c: ch(d) })).filter(x => x.c), J = T.filter(x => x.d.lot === 'jv'), Df = T.filter(x => x.d.defaut);
  console.log('  ' + lab.padEnd(72) + String(T.length).padStart(4) + ' matchs · désigné gagne ' + n(T, x => x.d.r === x.c) + ' (' + pc(n(T, x => x.d.r === x.c), T.length) + ') · jamais vus ' + n(J, x => x.d.r === x.c) + '/' + J.length + ' · dans les 23 sans règle ' + n(Df, x => x.d.r === x.c) + '/' + Df.length); };
console.log('Le pôle désigné gagne-t-il ? (un pôle au hasard : 38 %)');
const rang = { 'sa propre figure': 3, 'un allié (son front)': 2, 'Populus': 1, 'autre': 1, 'le front qui l\'attaque': 0 };
regle('(A) résultante de sa maison plus favorable (figure > allié > autre > attaquant)', d => rang[d.a.cat] > rang[d.b.cat] ? 'R1' : rang[d.b.cat] > rang[d.a.cat] ? 'R7' : null);
regle('(A) sa résultante est sa propre figure, pas celle de l\'autre', d => d.a.cat === 'sa propre figure' && d.b.cat !== 'sa propre figure' ? 'R1' : d.b.cat === 'sa propre figure' && d.a.cat !== 'sa propre figure' ? 'R7' : null);
regle('(A) l\'autre a le front qui l\'attaque dans sa maison, lui non', d => d.b.cat === 'le front qui l\'attaque' && d.a.cat !== 'le front qui l\'attaque' ? 'R1' : d.a.cat === 'le front qui l\'attaque' && d.b.cat !== 'le front qui l\'attaque' ? 'R7' : null);
regle('(B) meilleur bilan alliés − attaquants dans les résultantes', d => d.a.bilan > d.b.bilan ? 'R1' : d.b.bilan > d.a.bilan ? 'R7' : null);
regle('(C) seul l\'autre a son antagoniste en résultante sans protecteur', d => d.b.bloque && !d.a.bloque ? 'R1' : d.a.bloque && !d.b.bloque ? 'R7' : null);
console.log('\nRésultante de la maison du pôle, et le pôle marque-t-il ? (322 pôles ; 76 % ont marqué)');
['sa propre figure', 'un allié (son front)', 'le front qui l\'attaque', 'Populus', 'autre'].forEach(c => { const S = D.flatMap(d => [{ x: d.a, s: d.sc[0], d }, { x: d.b, s: d.sc[1], d }]).filter(o => o.x.cat === c);
  console.log('  ' + c.padEnd(24) + String(S.length).padStart(4) + ' pôles · ont marqué ' + pc(n(S, o => o.s > 0), S.length) + ' · buts par pôle ' + (S.reduce((a, o) => a + o.s, 0) / (S.length || 1)).toFixed(2)); });
