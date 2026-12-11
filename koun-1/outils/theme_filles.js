// THÈME DES MÈRES ET THÈME DES FILLES (propriétaire, 2026-12-05, sur 9-15-11-16 : « On tente une chose : les premières figures 1 à 4 et 5 à 8 du même thème,
// essaie de développer ça en deux thèmes pour voir si quelque chose se dégagera »).
// Thème des mères : le thème lui-même (mères M1 à M4). Thème des filles : le thème dont les mères sont les quatre filles M5 à M8 du premier.
// Migration d'un pôle : le front de sa figure dans le thème des filles, situé par rapport à son front dans le thème des mères (même front, front prédateur,
// front protecteur, front proie), comme pour la vérification (outils/migration_poles.js).
// Sections : 0) la structure (exacte, sur les 65 536 thèmes) ; 1) le thème donné ; 2) les verdicts des deux thèmes ; 3) la migration des pôles et les résultats ;
// 4) le nul : R7 dans son front proie ; 5) croisement avec la migration de la vérification ; 6) les verdicts du moteur avec ce signal ; 7) règles « → nul » essayées.
// Matchs joués seulement (S13 : outils/corpus.js). Note : validation/ETUDE-THEME-DES-FILLES.md.
// Usage : node outils/theme_filles.js [m1-m2-m3-m4] [--detail]   (thème par défaut : 9-15-11-16)
const M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), C = require('./corpus.js');
const ARG = process.argv.slice(2), DET = ARG.includes('--detail'), THEME = (ARG.find(a => /^\d+-\d+-\d+-\d+$/.test(a)) || '9-15-11-16').split('-').map(Number);
const res = sc => sc[0] > sc[1] ? '1' : sc[0] < sc[1] ? '2' : 'N', fr = f => (f - 1) % 4, rel = (a, b) => ((fr(b) - fr(a)) % 4 + 4) % 4, LOTS = ['dev', 'jv', 'nouveau'];
const REL = ['même front', 'front prédateur', 'front protecteur', 'front proie'], PROIE = 3;
const lf = n => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
function fisher(a, b, c, d) { const n = a + b + c + d, r1 = a + b, c1 = a + c, lp = x => lf(r1) + lf(n - r1) + lf(c1) + lf(n - c1) - lf(n) - lf(x) - lf(r1 - x) - lf(c1 - x) - lf(n - r1 - c1 + x);
  const p0 = lp(a); let p = 0; for (let x = Math.max(0, c1 - (n - r1)); x <= Math.min(r1, c1); x++) { const q = lp(x); if (q <= p0 + 1e-9) p += Math.exp(q); } return Math.min(1, p); }
const pf = p => p < 0.001 ? 'p < 0,001' : 'p = ' + p.toFixed(3).replace('.', ','), pc = (a, n) => n ? Math.round(100 * a / n) + ' %' : '—';
const filles = meres => [5, 6, 7, 8].map(h => K.construire(meres).bases[h]);
// Maison de chaque figure du thème des mères dans le thème des filles (M16 exceptée : elle change).
const PLACE = { 1: 5, 2: 6, 3: 7, 4: 8, 5: 1, 6: 2, 7: 3, 8: 4, 9: 11, 10: 12, 11: 9, 12: 10, 13: 14, 14: 13, 15: 15 };

// 0. La structure
{ let place = 0, retour = 0, m16 = 0, m16meme = 0, r1maison = 0, r7proie = 0, n = 0;
  for (let a = 1; a <= 16; a++) for (let b = 1; b <= 16; b++) for (let c = 1; c <= 16; c++) for (let d = 1; d <= 16; d++) { n++;
    const A = K.construire([a, b, c, d]), B = K.construire(filles([a, b, c, d])), PA = K.poles(A), PB = K.poles(B);
    if (Object.keys(PLACE).every(h => B.bases[PLACE[h]] === A.bases[h])) place++;
    if (filles(B.meres).join() === A.meres.join()) retour++;
    if (B.bases[16] === K.additionner(A.bases[15], A.bases[5])) m16++; if (B.bases[16] === A.bases[16]) m16meme++;
    if (PB.R1.maison === A.bases[5]) r1maison++; if (rel(PA.R7.figure, PB.R7.figure) === PROIE) r7proie++; }
  console.log('0. La structure (exacte, ' + n + ' thèmes)');
  console.log('   les 15 premières maisons du thème des filles portent les figures du thème des mères, rangées autrement : ' + place + ' thèmes sur ' + n);
  console.log('     mères M1-M4 ↔ filles M5-M8, M9 ↔ M11, M10 ↔ M12, M13 ↔ M14, M15 ne bouge pas');
  console.log('   seule M16 change : M15 + M5 au lieu de M15 + M1 (' + m16 + ' sur ' + n + ') ; elle garde sa figure dans ' + m16meme + ' thèmes');
  console.log('   le thème des filles du thème des filles est le thème de départ : ' + retour + ' sur ' + n);
  console.log('   R1 du thème des filles est dans la maison qui porte le numéro de la figure de M5 : ' + r1maison + ' sur ' + n + ' ; R7 six maisons plus loin');
  console.log('   R7 passe dans son front proie dans ' + r7proie + ' thèmes sur ' + n + ' (' + pc(r7proie, n) + ')'); }

// 1. Le thème donné
function decrire(meres) { const LA = M.lire(meres), mb = filles(meres), LB = M.lire(mb), VA = M.verdict(LA).decision, VB = M.verdict(LB).decision;
  const lab = (L, h) => (L.R1.maison === h ? ' R1' : '') + (L.R7.maison === h ? ' R7' : ''), cel = (L, h) => (L.theme.bases[h] + ' ' + K.nom(L.theme.bases[h]) + ' (' + K.front(L.theme.bases[h]) + ')' + lab(L, h)).padEnd(32);
  const ann = r => r === '1' ? 'victoire de R1' : r === '2' ? 'victoire de R7' : 'égalité';
  console.log('\n1. Le thème ' + meres.join('-') + ' développé en deux thèmes');
  console.log('   maison  thème des mères (' + meres.join('-') + ')'.padEnd(22 - meres.join('-').length) + 'thème des filles (' + mb.join('-') + ')');
  for (let h = 1; h <= 16; h++) console.log('   M' + String(h).padEnd(6) + cel(LA, h) + cel(LB, h));
  console.log('   verdict du moteur : ' + ann(VA.resultat) + ' (étape ' + VA.etape + ') · thème des filles : ' + ann(VB.resultat) + ' (étape ' + VB.etape + ')');
  ['R1', 'R7'].forEach(p => console.log('   ' + p + ' : ' + K.nom(LA[p].figure) + ' (front ' + K.front(LA[p].figure) + ') en M' + LA[p].maison + ' → ' + K.nom(LB[p].figure) + ' (front ' + K.front(LB[p].figure) + ') en M' + LB[p].maison + ' : ' + REL[rel(LA[p].figure, LB[p].figure)]));
  return { r1: rel(LA.R1.figure, LB.R1.figure), r7: rel(LA.R7.figure, LB.R7.figure), a: VA.resultat, b: VB.resultat, v7: M.migrationPoles(LA).R7.relation }; }
const EX = decrire(THEME);

// Les matchs joués
const rows = C.matchs().map(d => { const LA = M.lire(d.m), LB = M.lire(filles(d.m)), VA = M.verdict(LA).decision;
  return { d, lot: d.lot, o: res(d.sc), a: VA.resultat, etape: VA.etape, b: M.verdict(LB).decision.resultat, LA, LB, r1: rel(LA.R1.figure, LB.R1.figure), r7: rel(LA.R7.figure, LB.R7.figure), v7: M.migrationPoles(LA).R7.relation }; });
const tri = l => { const a = { 1: 0, N: 0, 2: 0 }; l.forEach(x => a[x.o]++); return a; }, f3 = l => { const a = tri(l); return a[1] + ' / ' + a.N + ' / ' + a[2]; };
const nul = l => l.filter(x => x.o === 'N').length, juste = l => l.filter(x => x.o === x.a).length;
const parLot = (l, f) => LOTS.map(x => { const s = l.filter(r => r.lot === x); return x + ' ' + f(s) + '/' + s.length; }).join(', ');
console.log('\n' + rows.length + ' matchs joués · R1 gagne / nul / R7 gagne : ' + f3(rows) + ' · verdicts justes du moteur : ' + juste(rows));

// 2. Les verdicts des deux thèmes
console.log('\n2. Le verdict du thème des filles à côté de celui du moteur');
console.log('   thème des filles seul : ' + rows.filter(r => r.o === r.b).length + ' justes sur ' + rows.length + ' (moteur ' + juste(rows) + ', toujours le domicile ' + tri(rows)[1] + ')');
['1', '2', 'N'].forEach(a => ['1', '2', 'N'].forEach(b => { const s = rows.filter(r => r.a === a && r.b === b);
  console.log('   moteur ' + a + ', filles ' + b + ' : ' + String(s.length).padStart(3) + ' matchs, réel ' + f3(s).padEnd(12) + ' · moteur juste ' + juste(s)); }));
[['même victoire dans les deux thèmes', r => r.a !== 'N' && r.b === r.a], ['victoire, filles égalité', r => r.a !== 'N' && r.b === 'N'], ['victoire, filles victoire contraire', r => r.a !== 'N' && r.b !== 'N' && r.b !== r.a]]
  .forEach(([t, f]) => { const s = rows.filter(f); console.log('   ' + t.padEnd(38) + juste(s) + ' justes sur ' + s.length + ' (' + pc(juste(s), s.length) + ') · ' + parLot(s, juste)); });

// 3. La migration des pôles et les résultats
console.log('\n3. Migration des pôles du thème des mères au thème des filles (R1 gagne / nul / R7 gagne)');
['r1', 'r7'].forEach(k => { console.log('   ' + k.toUpperCase()); REL.forEach((t, i) => { const s = rows.filter(r => r[k] === i); console.log('     ' + t.padEnd(18) + String(s.length).padStart(4) + ' matchs : ' + f3(s).padEnd(14) + 'nuls ' + pc(nul(s), s.length)); }); });
console.log('   R1 (lignes) × R7 (colonnes)      ' + REL.map(t => t.padEnd(18)).join(''));
REL.forEach((t, i) => console.log('     R1 ' + t.padEnd(26) + REL.map((u, j) => f3(rows.filter(r => r.r1 === i && r.r7 === j)).padEnd(18)).join('')));

// 4. Le nul : R7 dans son front proie
const S = rows.filter(r => r.r7 === PROIE), H = rows.filter(r => r.r7 !== PROIE);
console.log('\n4. Le nul : R7 passe dans son front proie (thème des filles)');
console.log('   nuls ' + nul(S) + ' sur ' + S.length + ' (' + pc(nul(S), S.length) + ') · ailleurs ' + nul(H) + ' sur ' + H.length + ' (' + pc(nul(H), H.length) + ') · ' + pf(fisher(nul(S), S.length - nul(S), nul(H), H.length - nul(H))));
console.log('   réel avec : ' + f3(S) + ' · sans : ' + f3(H) + ' · R1 gagne ' + pc(tri(S)[1], S.length) + ' contre ' + pc(tri(H)[1], H.length));
LOTS.forEach(x => { const s = S.filter(r => r.lot === x), h = H.filter(r => r.lot === x);
  console.log('   ' + x.padEnd(8) + 'avec : ' + f3(s).padEnd(12) + 'nuls ' + (nul(s) + ' sur ' + s.length).padEnd(10) + '(' + pc(nul(s), s.length) + ')   sans : ' + f3(h).padEnd(13) + 'nuls ' + nul(h) + ' sur ' + h.length + ' (' + pc(nul(h), h.length) + ')'); });

// 5. Croisement avec la migration de la vérification
console.log('\n5. Avec la migration de R7 dans la vérification (mères M1, M4, M7, M10)');
[[1, 1], [1, 0], [0, 1], [0, 0]].forEach(([f, v]) => { const s = rows.filter(r => (r.r7 === PROIE) === !!f && (r.v7 === PROIE) === !!v);
  console.log('   R7 ' + (f ? 'dans' : 'hors de') + ' son front proie (filles), ' + (v ? 'dans' : 'hors de') + ' son front proie (vérification) : ' + String(s.length).padStart(3) + ' matchs, ' + f3(s).padEnd(13) + 'nuls ' + pc(nul(s), s.length)); });

// 6. Les verdicts du moteur avec ce signal
console.log('\n6. Les verdicts du moteur quand R7 passe dans son front proie (thème des filles)');
const ann = { 1: 'victoire de R1', 2: 'victoire de R7', N: 'égalité' };
['N', '1', '2'].forEach(v => { const s = S.filter(r => r.a === v), h = H.filter(r => r.a === v);
  console.log('   ' + ann[v].padEnd(15) + 'avec : juste ' + juste(s) + ' sur ' + s.length + ' (réel ' + f3(s) + ') · sans : juste ' + juste(h) + ' sur ' + h.length + ' (réel ' + f3(h) + ')' + (v === 'N' ? ' · ' + pf(fisher(juste(s), s.length - juste(s), juste(h), h.length - juste(h))) : '')); });
{ const s = S.filter(r => r.a === 'N'), h = H.filter(r => r.a === 'N'); console.log('   égalité, par lot : avec ' + parLot(s, juste) + ' · sans ' + parLot(h, juste));
  const vs = S.filter(r => r.a !== 'N'), vh = H.filter(r => r.a !== 'N'), np = l => l.filter(r => r.o === r.a || r.o === 'N').length;
  console.log('   victoire annoncée, le vainqueur annoncé ne perd pas : avec ' + np(vs) + ' sur ' + vs.length + ' (' + pc(np(vs), vs.length) + ') · sans ' + np(vh) + ' sur ' + vh.length + ' (' + pc(np(vh), vh.length) + ') · ' + parLot(vs, np));
  if (DET) s.concat(S.filter(r => r.a !== 'N')).forEach(r => console.log('     ' + (r.o === r.a ? '✔' : r.o === 'N' ? '=' : '✖') + ' ' + r.d.m.join('-').padEnd(12) + String(r.d.nom).slice(0, 34).padEnd(35) + r.d.sc.join('-').padEnd(6)
    + 'annoncé ' + r.a + ' (étape ' + r.etape + ') · filles ' + r.LB.theme.meres.join('-') + ' · R7 ' + K.nom(r.LA.R7.figure) + ' → ' + K.nom(r.LB.R7.figure) + ' · ' + r.lot)); }

// 7. Règles « → nul » essayées (une victoire annoncée devient une égalité) : verdicts gagnés ou perdus, par lot
console.log('\n7. Règles « → nul » essayées : verdicts gagnés (+) ou perdus (−) par lot (matchs concernés)');
const regle = (t, f) => console.log('   ' + t.padEnd(58) + LOTS.map(x => { const s = rows.filter(r => r.lot === x && r.a !== 'N' && f(r)), g = nul(s) - juste(s); return x + ' ' + (g > 0 ? '+' : g < 0 ? '−' : '') + Math.abs(g) + ' (' + s.length + ')'; }).join(', '));
regle('R7 dans son front proie', r => r.r7 === PROIE);
regle('R7 dans son front proie, aussi dans la vérification', r => r.r7 === PROIE && r.v7 === PROIE);
regle('R7 dans son front proie, thème des filles en égalité', r => r.r7 === PROIE && r.b === 'N');
regle('R7 dans son front proie, thème des filles contraire', r => r.r7 === PROIE && r.b !== 'N' && r.b !== r.a);
regle('R7 dans son front proie, victoire de R1 annoncée', r => r.r7 === PROIE && r.a === '1');
regle('R7 dans son front proie, victoire de R7 annoncée', r => r.r7 === PROIE && r.a === '2');
REL.forEach((t, i) => regle('R7 dans son front proie, R1 ' + t, r => r.r7 === PROIE && r.r1 === i));

// Le thème donné, dans l'étude
{ const s = rows.filter(r => r.r7 === EX.r7 && r.a === EX.a), t = rows.filter(r => r.r1 === EX.r1 && r.r7 === EX.r7);
  console.log('\nLe thème ' + THEME.join('-') + ' dans l\'étude : R1 ' + REL[EX.r1] + ', R7 ' + REL[EX.r7] + ' (vérification : R7 ' + REL[EX.v7] + ')');
  console.log('   matchs joués avec la même migration des deux pôles : ' + t.length + ', réel ' + f3(t) + ' (nuls ' + pc(nul(t), t.length) + ')');
  console.log('   matchs joués avec la même migration de R7 et le même verdict du moteur (' + ann[EX.a] + ') : ' + s.length + ', réel ' + f3(s) + ' · moteur juste ' + juste(s)); }
