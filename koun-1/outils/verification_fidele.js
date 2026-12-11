// LA VÉRIFICATION EST-ELLE PLUS FIDÈLE ? (propriétaire, 2026-12-06, après la lecture de Rome – Monza 4-0 dans le thème de vérification : « le front du pôle
// de R7 est directement dans la maison antagoniste, en plus la figure miroir est bloquée par Fortuna Major en M12 en résultante, alors que Laetitia R1 est chez
// lui comme résultante bloqueur et en base en M3, 7, 8. M16, la sentence finale, est un bloqueur parce que la figure en M16 reflète elle-même. J'ai l'impression
// que la vérification est beaucoup plus fidèle au résultat réel »). Étude : validation/ETUDE-POLES-ZERO-BUT.md (dernière partie).
// Mesures annoncées avant tout calcul : les mêmes lectures du moteur, sur le thème principal et sur le thème de vérification (M.themeVerification), sur les
// matchs joués (S13) — 1. verdict 1N2 ; 2. « ne marque pas » → pôle à 0 but ; 3. signal S4 (antagoniste reproduit par Populus) → pôle à 0 but ;
// 4. ancrage des boucles (la boucle la plus ancrée dicte) et buts marqués selon l'offense.
// Usage : node outils/verification_fidele.js
const M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), C = require('./corpus.js'), N = K.nom, mod = n => ((n - 1) % 16 + 16) % 16 + 1;
const res = d => d.sc[0] > d.sc[1] ? '1' : d.sc[0] < d.sc[1] ? '2' : 'N';
let ecarts = 0; const ecart = t => { ecarts++; console.log('  ✖ ' + t); };

// La lecture du propriétaire, dans la vérification de Rome – Monza
const RM = C.matchs().find(d => /Roma/.test(d.nom) && /Monza/.test(d.nom));
if (RM) { const LV = M.lire(M.themeVerification(M.lire(RM.m)).meres), b = LV.theme.bases, r = LV.theme.resultantes, f1 = LV.R1.figure, f7 = LV.R7.figure;
  console.log('Rome – Monza ' + RM.sc.join('-') + ', vérification (mères ' + LV.theme.meres.join('-') + ') :');
  const enBase = x => [...Array(16)].map((_, i) => i + 1).filter(h => b[h] === x);
  console.log('  R1 ' + N(f1) + ' (M' + LV.R1.maison + ') : en résultante dans sa maison de repos M' + f1 + (b[f1] === 16 ? ' (Populus en base)' : ' — non') + ' ; en base en M' + enBase(f1).join(', M'));
  const F7 = mod(f7 + 4), Q7 = mod(f7 + 12); console.log('  R7 ' + N(f7) + ' (M' + LV.R7.maison + ') : front direct ' + N(F7) + ' en base en M' + enBase(F7).join(', M') + ' (maison de ' + N(mod(F7 - 3)) + ', son antagoniste : ' + (enBase(F7).includes(mod(F7 - 3)) ? 'oui' : 'non') + ')'
    + ' ; ' + N(Q7) + ' bloquée par ' + N(mod(Q7 - 3)) + ' en résultante de M' + mod(Q7 - 3) + (r[mod(Q7 - 3)] === mod(Q7 - 3) ? ' (sa maison de repos, Populus en base)' : ' — non') + ' ; M16 : ' + N(b[16]) + ', résultante ' + N(r[16]) + ' (elle se reflète)');
  if (!(b[f1] === 16 && enBase(F7).includes(mod(F7 - 3)) && r[mod(Q7 - 3)] === mod(Q7 - 3) && r[16] === b[16])) ecart('la lecture du propriétaire ne se retrouve pas dans la vérification de Rome – Monza'); }

// Les quatre mesures
const S = { P: { v: 0, non: [0, 0], s4: [0, 0], an: 0, haut: [0, 0], bas: [0, 0] }, V: { v: 0, non: [0, 0], s4: [0, 0], an: 0, haut: [0, 0], bas: [0, 0] } }, lots = {};
let n = 0, diff = { P: 0, V: 0, aucun: 0 };
C.matchs().forEach(d => { n++; const r = res(d), L = M.lire(d.m), LV = M.lire(M.themeVerification(L).meres), vP = M.verdict(L).decision.resultat, vV = M.verdict(LV, true).decision.resultat;
  [['P', L, vP], ['V', LV, vV]].forEach(([k, X, v]) => { const s = S[k], A = M.lectureAncrage(X, v); if (v === r) s.v++; if (A.resultat === r) s.an++;
    ['R1', 'R7'].forEach((p, i) => { const f = X[p].figure, A3 = mod(f - 3), zero = d.sc[i] === 0, o = A[p].offense;
      if (M.marquePole(X, p).niveau === 'non') { s.non[1]++; if (zero) s.non[0]++; }
      if (X.theme.bases[A3] === 16 && A3 < 16 && f !== X[p].maison) { s.s4[1]++; if (zero) s.s4[0]++; }
      if (o >= 7) { s.haut[0] += d.sc[i]; s.haut[1]++; } if (o < 3) { s.bas[0] += d.sc[i]; s.bas[1]++; } }); });
  if (vP !== vV) { if (vP === r) diff.P++; else if (vV === r) diff.V++; else diff.aucun++; }
  const l = lots[d.lot] = lots[d.lot] || { n: 0, P: 0, V: 0 }; l.n++; if (vP === r) l.P++; if (vV === r) l.V++; });
const t = a => a[0] + ' sur ' + a[1] + ' (' + Math.round(100 * a[0] / a[1]) + ' %)', bpm = a => (a[0] / a[1]).toFixed(2).replace('.', ',') + ' (' + a[1] + ' camps)';
console.log('\n' + n + ' matchs joués — principal · vérification');
console.log('1. verdict 1N2 justes : ' + S.P.v + ' · ' + S.V.v + ' ; quand ils diffèrent : principal ' + diff.P + ', vérification ' + diff.V + ', aucun ' + diff.aucun);
Object.entries(lots).forEach(([k, l]) => console.log('   lot ' + k + ' (' + l.n + ') : ' + l.P + ' · ' + l.V));
console.log('2. « ne marque pas » → 0 but : ' + t(S.P.non) + ' · ' + t(S.V.non));
console.log('3. S4 (antagoniste reproduit par Populus) → 0 but : ' + t(S.P.s4) + ' · ' + t(S.V.s4));
console.log('4. ancrage, justes : ' + S.P.an + ' · ' + S.V.an + ' ; buts marqués, offense 7 ou plus : ' + bpm(S.P.haut) + ' · ' + bpm(S.V.haut) + ' ; offense inférieure à 3 : ' + bpm(S.P.bas) + ' · ' + bpm(S.V.bas));
// chiffres de l'étude
const att = [[S.P.v, 178], [S.V.v, 111], [S.P.non.join('/'), '32/111'], [S.V.non.join('/'), '33/120'], [S.P.s4.join('/'), '11/22'], [S.V.s4.join('/'), '7/34'], [S.P.an, 118], [S.V.an, 114]]; // 283 matchs depuis le 2026-12-06 (sur 282 : 176, 33/118, 117, 113)
att.forEach(([a, e], i) => { if (String(a) !== String(e)) ecart('mesure ' + i + ' : ' + a + ' (étude : ' + e + ')'); });
console.log('\nÉcarts : ' + ecarts); process.exit(ecarts ? 1 : 0);
