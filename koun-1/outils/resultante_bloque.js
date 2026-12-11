// Règle du propriétaire (2026-11-28) : « Populus en M8 permet à Tristitia de bloquer Conjunctio ; conséquence, toute résultante agit comme celle de la base. Tristitia en M8
// donne Populus et Populus en M8 donne Tristitia ; Tristitia comme base transmet l'énergie via Populus en résultante (saturation complète) ; Populus en base fait bloquer
// l'adversaire de la maison. » 1. Les identités, sur les 65 536 thèmes. 2. Blocage par les résultantes : la résultante X d'une maison bloque X + 3, comme une base.
// 3. Sur les matchs joués : pôles bloqués par une résultante, marquage et vainqueur, avec la liste des matchs. Usage : node outils/resultante_bloque.js
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), N = K.nom, A = K.additionner, mod = n => ((n - 1) % 16 + 16) % 16 + 1;
const lire = f => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8'));
// 1. identités
let id = 0, tot = 0, tp = 0, pt = 0; for (let m = 0; m < 65536; m++) { const T = K.construire([m & 15, (m >> 4) & 15, (m >> 8) & 15, (m >> 12) & 15].map(x => x + 1));
  for (let h = 1; h <= 15; h++) { tot++; if (T.resultantes[h] === A(T.bases[h], h)) id++; if (h === 8 && T.bases[8] === 8 && T.resultantes[8] !== 16) tp++; if (h === 8 && T.bases[8] === 16 && T.resultantes[8] !== 8) pt++; } }
console.log('1. Résultante = base + figure de la maison : ' + id + ' cases sur ' + tot + ' · Tristitia en M8 donne autre chose que Populus : ' + tp + ' fois · Populus en M8 donne autre chose que Tristitia : ' + pt + ' fois');
console.log('   donc, partout : une figure chez elle donne Populus (saturation complète), et Populus en base rend la figure de la maison (g + h = r ⇔ r + h = g).');
console.log('   Populus en base en M8 → résultante Tristitia → Tristitia bloque Tristitia + 3 = ' + N(mod(8 + 3)) + '.\n');
// 2–3. matchs joués
const tous = new Map(), aj = (t, s, nom, lot) => { const k = t.join('-'); if (!tous.has(k)) tous.set(k, { m: t, sc: s, nom, lot }); };
lire('validation/scores-reels.json').forEach(x => aj(x.themes, x.score, x.match, 'dev')); lire('validation/themes-18.json').forEach(x => aj(x.themes, x.score.split('-').map(Number), x.match || '?', 'dev'));
aj(lire('validation/lot-2.json')[0].themes[0], lire('validation/lot-2.json')[0].score.split('-').map(Number), 'lot 2', 'dev');
['validation/resultats-aveugles-2026-11-23.json', 'validation/resultats-aveugles-2026-11-25.json', 'validation/resultats-2026-11-25.json'].forEach(f => lire(f).matchs.forEach(x => aj(x.theme, x.score, x.match, 'dev')));
['validation/resultats-2026-11-26.json', 'validation/resultats-2026-11-27.json', 'validation/resultats-2026-11-28.json', 'validation/resultats-lot-29-11-au-03-12.json'].forEach(f => lire(f).matchs.forEach(x => aj(x.theme, x.score, x.match, 'jv')));
const res = (L, h) => h === 16 ? L.theme.bases[16] : L.theme.resultantes[h];
// la figure g est bloquée par les résultantes : son adversaire g − 3 est la résultante d'une maison (M1 à M16)
const bloqueRes = (L, g) => { const out = []; for (let h = 1; h <= 16; h++) if (res(L, h) === mod(g - 3)) out.push(h); return out; };
const D = [...tous.values()].map(d => { const L = M.lire(d.m), V = M.verdict(L); return { ...d, L, v: V.decision.resultat, b1: bloqueRes(L, L.R1.figure), b7: bloqueRes(L, L.R7.figure), r: d.sc[0] > d.sc[1] ? 'R1' : d.sc[0] < d.sc[1] ? 'R7' : 'nul' }; });
const n = (S, f) => S.filter(f).length, pc = (a, b) => b ? Math.round(100 * a / b) + ' %' : '—';
const Ls = M.lire([10, 3, 3, 14]); console.log('Sabah – Barcelona : adversaire des pôles (Fortuna Minor) = ' + N(mod(9 - 3)) + ' ; en résultante ? R1 bloqué ' + (bloqueRes(Ls, 9).length ? 'oui' : 'non') + ', R7 bloqué ' + (bloqueRes(Ls, 9).length ? 'oui' : 'non') + ' — la règle ne les sépare pas (même figure).\n');
const pol = D.flatMap(d => [{ d, s: d.sc[0], b: d.b1.length }, { d, s: d.sc[1], b: d.b7.length }]);
console.log('2. Pôle bloqué par une résultante (322 pôles ; 76 % ont marqué) : bloqué ' + n(pol, o => o.b) + ' pôles, ont marqué ' + pc(n(pol, o => o.b && o.s > 0), n(pol, o => o.b)) + ' · libre ' + n(pol, o => !o.b) + ', ont marqué ' + pc(n(pol, o => !o.b && o.s > 0), n(pol, o => !o.b)));
const S = D.filter(d => (d.b1.length > 0) !== (d.b7.length > 0)), libre = d => d.b1.length ? 'R7' : 'R1', J = S.filter(d => d.lot === 'jv');
console.log('3. Un seul pôle bloqué par une résultante : ' + S.length + ' matchs · le pôle libre gagne ' + n(S, d => d.r === libre(d)) + ' (' + pc(n(S, d => d.r === libre(d)), S.length) + '), nul ' + n(S, d => d.r === 'nul') + ', le pôle bloqué gagne ' + n(S, d => d.r !== 'nul' && d.r !== libre(d)) + ' · jamais vus : le libre gagne ' + n(J, d => d.r === libre(d)) + '/' + J.length);
console.log('   (un pôle pris au hasard gagne 38 % ; R1 seul libre : ' + n(S.filter(d => libre(d) === 'R1'), d => d.r === 'R1') + '/' + n(S, d => libre(d) === 'R1') + ' ; R7 seul libre : ' + n(S.filter(d => libre(d) === 'R7'), d => d.r === 'R7') + '/' + n(S, d => libre(d) === 'R7') + ')\n');
console.log('   Les matchs, pour vérifier à la main (thème · pôle bloqué : sa figure, son adversaire en résultante dans la maison · score) :');
S.forEach(d => { const p = d.b1.length ? 'R1' : 'R7', L = d.L, g = L[p].figure, hs = d.b1.length ? d.b1 : d.b7;
  console.log('   ' + d.m.join('-').padEnd(12) + (d.nom + '').padEnd(36) + ' ' + p + ' ' + N(g) + ' bloqué par ' + N(mod(g - 3)) + ' en résultante de M' + hs.join(', M') + ' · score ' + d.sc.join('-') + ' → ' + (d.r === libre(d) ? 'le libre gagne' : d.r === 'nul' ? 'nul' : 'le bloqué gagne')); });
