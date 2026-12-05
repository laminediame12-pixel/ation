// AXE ANGULAIRE DU THÈME DES FILLES PAR RAPPORT À CELUI DU PRINCIPAL (propriétaire, 2026-12-05 : « Le signal du nul reste celui du thème des filles,
// vérifie son axe angulaire par rapport à celui du principal »). Le signal : R7 passe dans son front proie du thème principal au thème des filles
// (validation/ETUDE-THEME-DES-FILLES.md). Axe angulaire : M1, M4, M7, M10 ; développé en thème, c'est la vérification (mères M1, M4, M7, M10).
// Sections : 0) la structure (exacte, sur les 65 536 thèmes) ; 1) le thème donné ; 2) l'axe maison par maison ; 3) la somme de l'axe ; 4) les deux
// thèmes angulaires (vérification du principal et vérification des filles) ; 5) dans le signal : le cas qui se détache, par lot, avec le moteur.
// Migration : le front d'une figure situé par rapport à celui d'une autre (même front, front prédateur, front protecteur, front proie).
// Matchs joués seulement (S13 : outils/corpus.js). Note : validation/ETUDE-AXE-ANGULAIRE-FILLES.md.
// Usage : node outils/axe_angulaire_filles.js [--theme=m1-m2-m3-m4] [--detail]   (thème par défaut : 9-15-11-16)
const M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), C = require('./corpus.js'), ADD = K.additionner;
const ARG = process.argv.slice(2), DET = ARG.includes('--detail'), THEME = ((ARG.find(a => a.startsWith('--theme=')) || '--theme=9-15-11-16').slice(8)).split('-').map(Number);
const res = sc => sc[0] > sc[1] ? '1' : sc[0] < sc[1] ? '2' : 'N', fr = f => (f - 1) % 4, rel = (a, b) => ((fr(b) - fr(a)) % 4 + 4) % 4, LOTS = ['dev', 'jv', 'nouveau'];
const REL = ['même front', 'front prédateur', 'front protecteur', 'front proie'], PROIE = 3, PRED = 1, ANG = [1, 4, 7, 10];
const lf = n => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
function fisher(a, b, c, d) { const n = a + b + c + d, r1 = a + b, c1 = a + c, lp = x => lf(r1) + lf(n - r1) + lf(c1) + lf(n - c1) - lf(n) - lf(x) - lf(r1 - x) - lf(c1 - x) - lf(n - r1 - c1 + x);
  const p0 = lp(a); let p = 0; for (let x = Math.max(0, c1 - (n - r1)); x <= Math.min(r1, c1); x++) { const q = lp(x); if (q <= p0 + 1e-9) p += Math.exp(q); } return Math.min(1, p); }
const pf = p => p < 0.001 ? 'p < 0,001' : 'p = ' + p.toFixed(3).replace('.', ','), pc = (a, n) => n ? Math.round(100 * a / n) + ' %' : '—';
// Les quatre thèmes d'un match : principal (A), filles (B), et leurs thèmes angulaires (vérifications VA, VB)
function quatre(meres) { const A = M.lire(meres), B = M.lire([5, 6, 7, 8].map(h => A.theme.bases[h])), VA = M.lire(ANG.map(h => A.theme.bases[h])), VB = M.lire(ANG.map(h => B.theme.bases[h]));
  const SA = ANG.map(h => A.theme.bases[h]).reduce(ADD), SB = ANG.map(h => B.theme.bases[h]).reduce(ADD);
  return { A, B, VA, VB, SA, SB, signal: rel(A.R7.figure, B.R7.figure) === PROIE, v7: rel(VA.R7.figure, VB.R7.figure), v1: rel(VA.R1.figure, VB.R1.figure), rs: rel(SA, SB),
    hr: ANG.map(h => rel(A.theme.bases[h], B.theme.bases[h])) }; }
const cas = q => q.signal && q.v7 === PRED, casM10 = q => q.signal && q.hr[3] === 0;

// 0. La structure
{ let n = 0, sEq = 0, sig = 0, c1 = 0, c2 = 0; const rs = [0, 0, 0, 0], r1 = [0, 0, 0, 0], ok = { axe: 0, somme: 0 };
  for (let x = 0; x < 65536; x++) { const m = [1 + (x & 15), 1 + ((x >> 4) & 15), 1 + ((x >> 8) & 15), 1 + ((x >> 12) & 15)], T = K.construire(m), b = T.bases, U = K.construire([5, 6, 7, 8].map(h => b[h])), u = U.bases; n++;
    if (u[1] === b[5] && u[4] === b[8] && u[7] === b[3] && u[10] === b[12]) ok.axe++;
    const SA = ANG.map(h => b[h]).reduce(ADD), SB = ANG.map(h => u[h]).reduce(ADD); if (SA === [1, 3, 7].map(h => b[h]).reduce(ADD) && SB === [3, 5, 7].map(h => b[h]).reduce(ADD)) ok.somme++;
    if (SA === SB) sEq++; rs[rel(SA, SB)]++; r1[rel(b[1], u[1])]++;
    const PA = K.poles(T), PB = K.poles(U); if (rel(PA.R7.figure, PB.R7.figure) !== PROIE) continue; sig++;
    const VA = K.poles(K.construire(ANG.map(h => b[h]))), VB = K.poles(K.construire(ANG.map(h => u[h]))); if (rel(VA.R7.figure, VB.R7.figure) === PRED) c1++; if (rel(b[10], u[10]) === 0) c2++; }
  console.log('0. La structure (exacte, ' + n + ' thèmes)');
  console.log('   l\'axe angulaire du thème des filles porte les figures de M5, M8, M3 et M12 du principal (en M1, M4, M7, M10) : ' + ok.axe + ' sur ' + n);
  console.log('   sommes de l\'axe : principal = M1 + M3 + M7, filles = M3 + M5 + M7 (' + ok.somme + ' sur ' + n + ') ; égales dans ' + sEq + ' thèmes');
  console.log('   front de la somme des filles par rapport à celle du principal : ' + REL.map((t, i) => t + ' ' + rs[i]).join(', '));
  console.log('   front de M1 des filles par rapport à M1 du principal : ' + REL.map((t, i) => t + ' ' + r1[i]).join(', '));
  console.log('   signal des filles (R7 dans son front proie) : ' + sig + ' thèmes ; avec R7 dans son front prédateur d\'une vérification à l\'autre : ' + c1 + ' ; avec M10 qui garde son front : ' + c2); }

// 1. Le thème donné
{ const q = quatre(THEME), axe = (L, nomT) => '   ' + nomT.padEnd(34) + ANG.map(h => 'M' + h + ' ' + K.nom(L.theme.bases[h]) + ' (' + K.front(L.theme.bases[h]) + ')').join(' · ');
  console.log('\n1. Le thème ' + THEME.join('-') + ' (thème des filles ' + q.B.theme.meres.join('-') + ')');
  console.log(axe(q.A, 'axe angulaire du principal :')); console.log(axe(q.B, 'axe angulaire des filles :'));
  console.log('   M10 : ' + REL[q.hr[3]] + ' · sommes de l\'axe : ' + K.nom(q.SA) + ' (' + K.front(q.SA) + ') et ' + K.nom(q.SB) + ' (' + K.front(q.SB) + '), ' + REL[q.rs]);
  console.log('   vérification du principal ' + q.VA.theme.meres.join('-') + ' : R7 ' + K.nom(q.VA.R7.figure) + ' (' + K.front(q.VA.R7.figure) + ') en M' + q.VA.R7.maison
    + ' · vérification des filles ' + q.VB.theme.meres.join('-') + ' : R7 ' + K.nom(q.VB.R7.figure) + ' (' + K.front(q.VB.R7.figure) + ') en M' + q.VB.R7.maison + ' : ' + REL[q.v7]);
  console.log('   signal des filles : ' + (q.signal ? 'oui' : 'non') + ' · cas qui se détache (section 5) : ' + (cas(q) ? 'oui' : 'non') + ' · M10 qui garde son front : ' + (casM10(q) ? 'oui' : 'non')); }

// Les matchs joués
const rows = C.matchs().map(d => { const q = quatre(d.m), V = M.verdict(q.A).decision; return Object.assign(q, { d, lot: d.lot, o: res(d.sc), a: V.resultat, etape: V.etape }); });
const tri = l => { const a = { 1: 0, N: 0, 2: 0 }; l.forEach(x => a[x.o]++); return a; }, f3 = l => { const a = tri(l); return a[1] + ' / ' + a.N + ' / ' + a[2]; };
const nul = l => l.filter(x => x.o === 'N').length, juste = l => l.filter(x => x.o === x.a).length;
const parLot = (l, f) => LOTS.map(x => { const s = l.filter(r => r.lot === x); return x + ' ' + f(s) + '/' + s.length; }).join(', ');
const S = rows.filter(r => r.signal);
console.log('\n' + rows.length + ' matchs joués, ' + nul(rows) + ' nuls · signal des filles : ' + S.length + ' matchs, ' + f3(S) + ' (nuls ' + pc(nul(S), S.length) + ')');
function ligne(t, f) { const a = rows.filter(f), b = rows.filter(r => !f(r)), sa = S.filter(f), sb = S.filter(r => !f(r));
  console.log('   ' + t.padEnd(30) + 'tous : nuls ' + (nul(a) + '/' + a.length).padEnd(7) + pc(nul(a), a.length).padEnd(5) + ' (' + pf(fisher(nul(a), a.length - nul(a), nul(b), b.length - nul(b))) + ')'
    + '   dans le signal : nuls ' + (nul(sa) + '/' + sa.length).padEnd(6) + pc(nul(sa), sa.length).padEnd(5) + ' (' + pf(fisher(nul(sa), sa.length - nul(sa), nul(sb), sb.length - nul(sb))) + ') · ' + parLot(sa, nul)); }

// 2. L'axe maison par maison
console.log('\n2. L\'axe maison par maison : front de la maison dans le thème des filles, par rapport au principal');
ANG.forEach((h, i) => REL.forEach((t, k) => { if (rows.some(r => r.hr[i] === k)) ligne('M' + h + ' ' + t, r => r.hr[i] === k); }));

// 3. La somme de l'axe
console.log('\n3. La somme de l\'axe (M1 + M4 + M7 + M10) : front de celle des filles par rapport à celle du principal');
REL.forEach((t, k) => { if (rows.some(r => r.rs === k)) ligne(t, r => r.rs === k); });
ligne('même figure', r => r.SA === r.SB);

// 4. Les deux thèmes angulaires
console.log('\n4. Les deux thèmes angulaires : migration des pôles de la vérification du principal à la vérification des filles');
['v1', 'v7'].forEach(k => REL.forEach((t, i) => ligne((k === 'v1' ? 'R1 ' : 'R7 ') + t, r => r[k] === i)));

// 5. Dans le signal : le cas qui se détache
console.log('\n5. Dans le signal des filles, R7 passe aussi dans son front prédateur d\'une vérification à l\'autre');
const P = S.filter(cas), R = S.filter(r => !cas(r)), Q = S.filter(casM10), U = S.filter(r => cas(r) || casM10(r)), Ru = S.filter(r => !(cas(r) || casM10(r)));
console.log('   avec : ' + P.length + ' matchs, ' + f3(P) + ', nuls ' + nul(P) + ' (' + pc(nul(P), P.length) + ') · sans : ' + R.length + ' matchs, ' + f3(R) + ', nuls ' + nul(R) + ' (' + pc(nul(R), R.length) + ') · ' + pf(fisher(nul(P), P.length - nul(P), nul(R), R.length - nul(R))));
LOTS.forEach(x => console.log('     ' + x.padEnd(8) + 'avec ' + f3(P.filter(r => r.lot === x)).padEnd(12) + 'sans ' + f3(R.filter(r => r.lot === x))));
{ const O = rows.filter(r => !r.signal && r.v7 === PRED); console.log('   hors du signal, la même migration ne fait rien : ' + O.length + ' matchs, nuls ' + nul(O) + ' (' + pc(nul(O), O.length) + ')'); }
console.log('   M10 qui garde son front (dans le signal) : ' + Q.length + ' matchs, ' + f3(Q) + ' · ' + LOTS.map(x => x + ' ' + f3(Q.filter(r => r.lot === x))).join(', '));
console.log('   l\'un ou l\'autre : ' + U.length + ' matchs, ' + f3(U) + ', nuls ' + pc(nul(U), U.length) + ' · reste du signal : ' + Ru.length + ' matchs, ' + f3(Ru) + ', nuls ' + pc(nul(Ru), Ru.length));
const conv = l => LOTS.map(x => { const s = l.filter(r => r.lot === x && r.a !== 'N'), g = nul(s) - juste(s); return x + ' ' + (g > 0 ? '+' : g < 0 ? '−' : '') + Math.abs(g) + ' (' + s.length + ')'; }).join(', ');
console.log('   le moteur, dans le cas : juste ' + juste(P) + ' sur ' + P.length + ' ; égalités annoncées ' + P.filter(r => r.a === 'N').length + ', justes ' + P.filter(r => r.a === 'N' && r.o === 'N').length
  + ' ; victoires annoncées ' + P.filter(r => r.a !== 'N').length + ', dont nuls ' + nul(P.filter(r => r.a !== 'N')));
console.log('   règle « → nul » (verdicts gagnés ou perdus, matchs concernés) : le cas ' + conv(P) + ' · M10 ' + conv(Q) + ' · l\'un ou l\'autre ' + conv(U));
if (DET) U.forEach(r => console.log('     ' + (r.o === r.a ? '✔' : r.o === 'N' ? '=' : '✖') + ' ' + r.d.m.join('-').padEnd(12) + String(r.d.nom).slice(0, 32).padEnd(33) + r.d.sc.join('-').padEnd(6)
  + 'annoncé ' + r.a + ' (étape ' + r.etape + ') · R7 vérif. ' + K.nom(r.VA.R7.figure) + ' (' + K.front(r.VA.R7.figure) + ') → vérif. filles ' + K.nom(r.VB.R7.figure) + ' (' + K.front(r.VB.R7.figure) + ')'
  + (casM10(r) ? ' · M10 garde son front' : '') + ' · ' + r.lot));
