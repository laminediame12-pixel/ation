// Les trois thèmes liés : principal, vérification, somme (propriétaire, 2026-11-28 : « si R1 et R7 sont identiques, la vérification tranche ; d'ailleurs elle tranche
// toujours, elle confirme le verdict ; même dans le thème réel, M16 Fortuna Minor est saturé en Eau et Terre tandis que R1 est saturé en Feu et Eau ; thème principal,
// vérification et somme sont tous liés »). Sur les matchs joués : (1) pôles identiques → la vérification tranche ; (2) saturation de la résultante de la maison de
// chaque pôle, dans les trois thèmes (la Terre saturée fait marquer, modèle du duel) ; (3) les trois verdicts ensemble. Usage : node outils/trois_themes.js
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), N = K.nom;
const lire = f => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8'));
const tous = new Map(), aj = (t, s, nom, lot) => { const k = t.join('-'); if (!tous.has(k)) tous.set(k, { m: t, sc: s, nom, lot }); };
lire('validation/scores-reels.json').forEach(x => aj(x.themes, x.score, x.match, 'dev')); lire('validation/themes-18.json').forEach(x => aj(x.themes, x.score.split('-').map(Number), x.match || '?', 'dev'));
aj(lire('validation/lot-2.json')[0].themes[0], lire('validation/lot-2.json')[0].score.split('-').map(Number), 'lot 2', 'dev');
['validation/resultats-aveugles-2026-11-23.json', 'validation/resultats-aveugles-2026-11-25.json', 'validation/resultats-2026-11-25.json'].forEach(f => lire(f).matchs.forEach(x => aj(x.theme, x.score, x.match, 'dev')));
['validation/resultats-2026-11-26.json', 'validation/resultats-2026-11-27.json', 'validation/resultats-2026-11-28.json', 'validation/resultats-lot-29-11-au-03-12.json'].forEach(f => lire(f).matchs.forEach(x => aj(x.theme, x.score, x.match, 'jv')));
const NV = ['Feu', 'Air', 'Eau', 'Terre'], res = (X, h) => h === 16 ? X.theme.bases[16] : X.theme.resultantes[h], sat = g => K.niveaux(g).map((v, i) => v === 2 ? NV[i] : null).filter(Boolean);
const D = [...tous.values()].map(d => { const L = M.lire(d.m), V = M.lire(M.themeVerification(L).meres), S = M.lire(M.themeSomme(L).meres), T = { principal: L, verification: V, somme: S }, out = {};
  for (const k in T) { const X = T[k]; out[k] = { v: M.verdict(X).decision.resultat, terre: { R1: K.niveaux(res(X, X.R1.maison))[3] === 2, R7: K.niveaux(res(X, X.R7.maison))[3] === 2 } }; }
  return { ...d, L, T: out, identiques: L.R1.figure === L.R7.figure, r: d.sc[0] > d.sc[1] ? '1' : d.sc[0] < d.sc[1] ? '2' : 'N' }; });
const n = (S, f) => S.filter(f).length, pc = (a, b) => b ? Math.round(100 * a / b) + ' %' : '—';
// exemple
const Ls = M.lire([10, 3, 3, 14]); console.log('Sabah – Barcelona, thème principal : résultante de la maison de R1 (M10) ' + N(res(Ls, 10)) + ', saturée en ' + sat(res(Ls, 10)).join(' et ') + ' ; de R7 (M16) ' + N(res(Ls, 16)) + ', saturée en ' + sat(res(Ls, 16)).join(' et ') + '\n');
// (1) pôles identiques
const I = D.filter(d => d.identiques); console.log('1. R1 et R7 identiques : ' + I.length + ' matchs');
I.forEach(d => console.log('   ' + (d.nom + ' ' + d.sc.join('-')).padEnd(36) + ' · principal ' + d.T.principal.v + ' · vérification ' + d.T.verification.v + ' · somme ' + d.T.somme.v + ' · résultat ' + d.r + (d.T.verification.v === d.r ? '  ✓ la vérification a raison' : '')));
// (2) Terre saturée dans la résultante de la maison du pôle, dans les trois thèmes
console.log('\n2. Terre saturée dans la résultante de la maison du pôle (322 pôles ; 76 % ont marqué) :');
const P = D.flatMap(d => ['R1', 'R7'].map((p, i) => ({ d, p, i, k: ['principal', 'verification', 'somme'].filter(t => d.T[t].terre[p]).length, prin: d.T.principal.terre[p] })));
P.reduce((a, x) => a.add(x.k), new Set()); [0, 1, 2, 3].forEach(k => { const S = P.filter(x => x.k === k); console.log('   dans ' + k + ' des 3 thèmes : ' + String(S.length).padStart(3) + ' pôles · ont marqué ' + pc(n(S, x => x.d.sc[x.i] > 0), S.length) + ' · buts par pôle ' + (S.reduce((a, x) => a + x.d.sc[x.i], 0) / (S.length || 1)).toFixed(2) + ' · ont gagné ' + pc(n(S, x => x.d.r === (x.p === 'R1' ? '1' : '2')), S.length)); });
const G = D.map(d => { const k1 = ['principal', 'verification', 'somme'].filter(t => d.T[t].terre.R1).length, k7 = ['principal', 'verification', 'somme'].filter(t => d.T[t].terre.R7).length; return { d, c: k1 > k7 ? '1' : k7 > k1 ? '2' : null }; }).filter(x => x.c);
console.log('   le pôle qui a la Terre saturée dans plus de thèmes gagne ' + n(G, x => x.d.r === x.c) + '/' + G.length + ' (' + pc(n(G, x => x.d.r === x.c), G.length) + ') · jamais vus ' + n(G.filter(x => x.d.lot === 'jv'), x => x.d.r === x.c) + '/' + n(G, x => x.d.lot === 'jv') + ' (un pôle au hasard 38 %)');
// (3) les trois verdicts ensemble
console.log('\n3. Les trois verdicts ensemble (principal, vérification, somme) :');
const v3 = d => [d.T.principal.v, d.T.verification.v, d.T.somme.v];
[['les trois d\'accord', d => new Set(v3(d)).size === 1], ['principal et vérification d\'accord, somme non', d => d.T.principal.v === d.T.verification.v && d.T.somme.v !== d.T.principal.v], ['principal et somme d\'accord, vérification non', d => d.T.principal.v === d.T.somme.v && d.T.verification.v !== d.T.principal.v], ['vérification et somme d\'accord contre le principal', d => d.T.verification.v === d.T.somme.v && d.T.principal.v !== d.T.verification.v], ['tous différents', d => new Set(v3(d)).size === 3]].forEach(([lab, f]) => { const S = D.filter(f);
  console.log('   ' + lab.padEnd(52) + String(S.length).padStart(4) + ' matchs · principal juste ' + n(S, d => d.T.principal.v === d.r) + ' · vérification juste ' + n(S, d => d.T.verification.v === d.r) + ' · somme juste ' + n(S, d => d.T.somme.v === d.r)); });
const maj = d => { const c = {}; v3(d).forEach(v => { c[v] = (c[v] || 0) + 1; }); const best = Object.keys(c).sort((a, b) => c[b] - c[a])[0]; return c[best] >= 2 ? best : d.T.principal.v; };
console.log('   vote à la majorité des trois (sinon le principal) : ' + n(D, d => maj(d) === d.r) + '/' + D.length + ' · le principal seul : ' + n(D, d => d.T.principal.v === d.r) + '/' + D.length);
