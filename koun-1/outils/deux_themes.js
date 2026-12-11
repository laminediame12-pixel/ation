// DEUX THÈMES TIRÉS D'UN MÊME THÈME (propriétaire, 2026-12-05) : le thème lui-même (mères M1 à M4) et un second thème dont les mères sont quatre autres
// maisons du premier. « Les premières figures 1 à 4 et 5 à 8 du même thème, essaie de développer ça en deux thèmes » (le thème des filles :
// outils/theme_filles.js, validation/ETUDE-THEME-DES-FILLES.md), puis « Prends 1 à 4 et 13 à 16 comme deux thèmes » (validation/ETUDE-THEME-13-16.md), puis « Teste M9 à M12 » (validation/ETUDE-THEME-9-12.md).
// Migration d'un pôle : le front de sa figure dans le second thème, situé par rapport à son front dans le premier (même front, front prédateur, front
// protecteur, front proie), comme pour la vérification (outils/migration_poles.js).
// Sections : 0) la structure (exacte, sur les 65 536 thèmes) ; 1) le thème donné ; 2) les verdicts des deux thèmes ; 3) la migration des pôles et les
// résultats ; 4) les verdicts du moteur selon la migration ; 5) croisement avec le signal du nul du thème des filles et de la vérification ;
// 6) règles « → nul » essayées ; pour finir, la place du thème donné dans l'étude. Matchs joués seulement (S13 : outils/corpus.js).
// Usage : node outils/deux_themes.js [--maisons=a-b-c-d] [--theme=m1-m2-m3-m4] [--detail]   (par défaut : maisons 13-14-15-16, thème 9-15-11-16)
const M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), C = require('./corpus.js');
const ARG = process.argv.slice(2), opt = (k, d) => { const a = ARG.find(x => x.startsWith('--' + k + '=')); return (a ? a.slice(k.length + 3) : d).split('-').map(Number); };
const HS = opt('maisons', '13-14-15-16'), THEME = opt('theme', '9-15-11-16'), DET = ARG.includes('--detail');
if (HS.length !== 4 || HS.some(h => !(h >= 1 && h <= 16)) || new Set(HS).size !== 4) throw new Error('--maisons : quatre maisons différentes, de 1 à 16');
const NOM2 = 'thème de M' + HS.join(', M'), FILLES = HS.join() === '5,6,7,8';
const res = sc => sc[0] > sc[1] ? '1' : sc[0] < sc[1] ? '2' : 'N', fr = f => (f - 1) % 4, rel = (a, b) => ((fr(b) - fr(a)) % 4 + 4) % 4, LOTS = ['dev', 'jv', 'nouveau'];
const REL = ['même front', 'front prédateur', 'front protecteur', 'front proie'], PROIE = 3;
const lf = n => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
function fisher(a, b, c, d) { const n = a + b + c + d, r1 = a + b, c1 = a + c, lp = x => lf(r1) + lf(n - r1) + lf(c1) + lf(n - c1) - lf(n) - lf(x) - lf(r1 - x) - lf(c1 - x) - lf(n - r1 - c1 + x);
  const p0 = lp(a); let p = 0; for (let x = Math.max(0, c1 - (n - r1)); x <= Math.min(r1, c1); x++) { const q = lp(x); if (q <= p0 + 1e-9) p += Math.exp(q); } return Math.min(1, p); }
const pf = p => p < 0.001 ? 'p < 0,001' : 'p = ' + p.toFixed(3).replace('.', ','), pc = (a, n) => n ? Math.round(100 * a / n) + ' %' : '—';
const second = meres => { const b = K.construire(meres).bases; return HS.map(h => b[h]); };

// 0. La structure : chaque maison du second thème, écrite avec une ou deux maisons du premier quand c'est toujours vrai
{ const un = {}, deux = {}, interne = {}, distincts = new Set(), r7 = [0, 0, 0, 0]; let r1maison = 0, n = 0;
  for (let h = 1; h <= 16; h++) { un[h] = []; deux[h] = []; interne[h] = [];
    for (let x = 1; x <= 16; x++) { un[h].push(x); if (x !== h) interne[h].push(x); for (let y = x + 1; y <= 16; y++) deux[h].push([x, y]); } }
  for (let a = 1; a <= 16; a++) for (let b = 1; b <= 16; b++) for (let c = 1; c <= 16; c++) for (let d = 1; d <= 16; d++) { n++;
    const A = K.construire([a, b, c, d]), B = K.construire(second([a, b, c, d])), PA = K.poles(A), PB = K.poles(B), x = A.bases, y = B.bases; distincts.add(B.meres.join());
    for (let h = 1; h <= 16; h++) { un[h] = un[h].filter(k => y[h] === x[k]); interne[h] = interne[h].filter(k => y[h] === y[k]); deux[h] = deux[h].filter(p => y[h] === K.additionner(x[p[0]], x[p[1]])); }
    if (PB.R1.maison === x[HS[0]]) r1maison++; r7[rel(PA.R7.figure, PB.R7.figure)]++; }
  console.log('0. La structure du ' + NOM2 + ' (exacte, ' + n + ' thèmes)');
  for (let h = 1; h <= 16; h++) console.log('   M' + String(h).padEnd(3) + ' = ' + (un[h].length ? un[h].map(k => 'M' + k).join(' = ') + ' du premier thème' : deux[h].length ? deux[h].map(p => 'M' + p[0] + ' + M' + p[1]).join(' = ') + ' du premier thème' : '—')
    + (interne[h].length ? ' ; même figure que M' + interne[h].join(', M') + ' du second thème' : ''));
  console.log('   ' + distincts.size + ' seconds thèmes différents sur ' + n);
  console.log('   R1 du second thème est dans la maison qui porte le numéro de la figure de M' + HS[0] + ' du premier : ' + r1maison + ' sur ' + n + ' ; R7 six maisons plus loin');
  console.log('   migration de R7 : ' + REL.map((t, i) => t + ' ' + r7[i]).join(', ')); }

// 1. Le thème donné
const ann = { 1: 'victoire de R1', 2: 'victoire de R7', N: 'égalité' };
{ const LA = M.lire(THEME), mb = second(THEME), LB = M.lire(mb), VA = M.verdict(LA).decision, VB = M.verdict(LB).decision;
  const lab = (L, h) => (L.R1.maison === h ? ' R1' : '') + (L.R7.maison === h ? ' R7' : ''), cel = (L, h) => (L.theme.bases[h] + ' ' + K.nom(L.theme.bases[h]) + ' (' + K.front(L.theme.bases[h]) + ')' + lab(L, h)).padEnd(32);
  console.log('\n1. Le thème ' + THEME.join('-') + ' et le ' + NOM2 + ' (' + mb.join('-') + ')');
  console.log('   maison  premier thème (' + THEME.join('-') + ')'.padEnd(24 - THEME.join('-').length) + 'second thème (' + mb.join('-') + ')');
  for (let h = 1; h <= 16; h++) console.log('   M' + String(h).padEnd(6) + cel(LA, h) + cel(LB, h));
  console.log('   verdict du moteur : ' + ann[VA.resultat] + ' (étape ' + VA.etape + ') · second thème : ' + ann[VB.resultat] + ' (étape ' + VB.etape + ')');
  ['R1', 'R7'].forEach(p => console.log('   ' + p + ' : ' + K.nom(LA[p].figure) + ' (front ' + K.front(LA[p].figure) + ') en M' + LA[p].maison + ' → ' + K.nom(LB[p].figure) + ' (front ' + K.front(LB[p].figure) + ') en M' + LB[p].maison + ' : ' + REL[rel(LA[p].figure, LB[p].figure)])); }

// Les matchs joués
const rows = C.matchs().map(d => { const T = K.construire(d.m), LA = M.lire(d.m), LB = M.lire(second(d.m)), LF = M.lire([5, 6, 7, 8].map(h => T.bases[h])), VA = M.verdict(LA).decision;
  return { d, lot: d.lot, o: res(d.sc), a: VA.resultat, etape: VA.etape, b: M.verdict(LB).decision.resultat, LA, LB, r1: rel(LA.R1.figure, LB.R1.figure), r7: rel(LA.R7.figure, LB.R7.figure),
    f7: rel(LA.R7.figure, LF.R7.figure), v7: M.migrationPoles(LA).R7.relation }; });
const tri = l => { const a = { 1: 0, N: 0, 2: 0 }; l.forEach(x => a[x.o]++); return a; }, f3 = l => { const a = tri(l); return a[1] + ' / ' + a.N + ' / ' + a[2]; };
const nul = l => l.filter(x => x.o === 'N').length, juste = l => l.filter(x => x.o === x.a).length;
const parLot = (l, f) => LOTS.map(x => { const s = l.filter(r => r.lot === x); return x + ' ' + f(s) + '/' + s.length; }).join(', ');
console.log('\n' + rows.length + ' matchs joués · R1 gagne / nul / R7 gagne : ' + f3(rows) + ' · verdicts justes du moteur : ' + juste(rows));

// 2. Les verdicts des deux thèmes
console.log('\n2. Le verdict du second thème à côté de celui du moteur');
console.log('   second thème seul : ' + rows.filter(r => r.o === r.b).length + ' justes sur ' + rows.length + ' (moteur ' + juste(rows) + ', toujours le domicile ' + tri(rows)[1] + ')');
['1', '2', 'N'].forEach(a => ['1', '2', 'N'].forEach(b => { const s = rows.filter(r => r.a === a && r.b === b);
  console.log('   moteur ' + a + ', second ' + b + ' : ' + String(s.length).padStart(3) + ' matchs, réel ' + f3(s).padEnd(12) + ' · moteur juste ' + juste(s)); }));
[['même victoire dans les deux thèmes', r => r.a !== 'N' && r.b === r.a], ['victoire, second thème en égalité', r => r.a !== 'N' && r.b === 'N'], ['victoire, second thème contraire', r => r.a !== 'N' && r.b !== 'N' && r.b !== r.a],
  ['égalité dans les deux thèmes', r => r.a === 'N' && r.b === 'N'], ['égalité, second thème en victoire', r => r.a === 'N' && r.b !== 'N']]
  .forEach(([t, f]) => { const s = rows.filter(f); console.log('   ' + t.padEnd(38) + juste(s) + ' justes sur ' + s.length + ' (' + pc(juste(s), s.length) + ') · ' + parLot(s, juste)); });

// 3. La migration des pôles et les résultats
console.log('\n3. Migration des pôles du premier thème au second (R1 gagne / nul / R7 gagne ; nuls comparés au reste des matchs)');
['r1', 'r7'].forEach(k => { console.log('   ' + k.toUpperCase()); REL.forEach((t, i) => { const s = rows.filter(r => r[k] === i), h = rows.filter(r => r[k] !== i);
  console.log('     ' + t.padEnd(18) + String(s.length).padStart(4) + ' matchs : ' + f3(s).padEnd(14) + 'nuls ' + pc(nul(s), s.length).padEnd(5) + ' (' + pf(fisher(nul(s), s.length - nul(s), nul(h), h.length - nul(h))) + ') · nuls par lot : ' + parLot(s, nul)); }); });
console.log('   R1 (lignes) × R7 (colonnes)      ' + REL.map(t => t.padEnd(18)).join(''));
REL.forEach((t, i) => console.log('     R1 ' + t.padEnd(26) + REL.map((u, j) => f3(rows.filter(r => r.r1 === i && r.r7 === j)).padEnd(18)).join('')));

// 4. Les verdicts du moteur selon la migration
console.log('\n4. Les verdicts du moteur selon la migration (justes sur annoncés)');
['r1', 'r7'].forEach(k => REL.forEach((t, i) => { const s = rows.filter(r => r[k] === i), e = s.filter(r => r.a === 'N'), v = s.filter(r => r.a !== 'N');
  console.log('   ' + k.toUpperCase() + ' ' + t.padEnd(18) + 'égalité ' + (juste(e) + '/' + e.length).padEnd(7) + ' victoire ' + (juste(v) + '/' + v.length).padEnd(8) + ' · égalité par lot : ' + parLot(e, juste)); }));

// 5. Avec le signal du nul du thème des filles et la vérification
if (!FILLES) { console.log('\n5. Avec le signal du nul du thème des filles (R7 dans son front proie) : migration de R7 dans le ' + NOM2);
  const S = rows.filter(r => r.f7 === PROIE);
  console.log('   signal des filles seul : ' + S.length + ' matchs, ' + f3(S) + ', nuls ' + pc(nul(S), S.length));
  REL.forEach((t, i) => { const s = S.filter(r => r.r7 === i); console.log('     et R7 ' + t.padEnd(18) + String(s.length).padStart(3) + ' matchs, ' + f3(s).padEnd(12) + 'nuls ' + pc(nul(s), s.length) + ' · ' + parLot(s, nul)); });
  ['1', '2', 'N'].forEach(v => { const s = S.filter(r => r.b === v); console.log('     et second thème ' + ann[v].padEnd(16) + String(s.length).padStart(3) + ' matchs, ' + f3(s).padEnd(14) + 'nuls ' + pc(nul(s), s.length)); }); }
{ const V = rows.filter(r => r.v7 === PROIE); console.log('   R7 dans son front proie dans la vérification : ' + V.length + ' matchs, nuls ' + pc(nul(V), V.length) + ' ; et dans le second thème : '
  + (s => s.length + ' matchs, ' + f3(s) + ', nuls ' + pc(nul(s), s.length))(V.filter(r => r.r7 === PROIE))); }

// 6. Règles « → nul » essayées (une victoire annoncée devient une égalité) : verdicts gagnés ou perdus, par lot
console.log('\n6. Règles « → nul » essayées : verdicts gagnés (+) ou perdus (−) par lot (matchs concernés)');
const regle = (t, f) => console.log('   ' + t.padEnd(46) + LOTS.map(x => { const s = rows.filter(r => r.lot === x && r.a !== 'N' && f(r)), g = nul(s) - juste(s); return x + ' ' + (g > 0 ? '+' : g < 0 ? '−' : '') + Math.abs(g) + ' (' + s.length + ')'; }).join(', '));
['r1', 'r7'].forEach(k => REL.forEach((t, i) => regle(k.toUpperCase() + ' ' + t, r => r[k] === i)));
regle('second thème en égalité', r => r.b === 'N');
regle('second thème contraire', r => r.b !== 'N' && r.b !== r.a);

if (DET) { console.log('\nDétail des matchs');
  rows.forEach(r => console.log('   ' + (r.o === r.a ? '✔' : r.o === 'N' ? '=' : '✖') + ' ' + r.d.m.join('-').padEnd(12) + String(r.d.nom).slice(0, 34).padEnd(35) + r.d.sc.join('-').padEnd(6) + 'annoncé ' + r.a
    + ' · second ' + r.LB.theme.meres.join('-').padEnd(12) + r.b + ' · R1 ' + REL[r.r1] + ' · R7 ' + REL[r.r7] + ' · ' + r.lot)); }

// Le thème donné, dans l'étude
{ const LA = M.lire(THEME), LB = M.lire(second(THEME)), a = M.verdict(LA).decision.resultat, e1 = rel(LA.R1.figure, LB.R1.figure), e7 = rel(LA.R7.figure, LB.R7.figure);
  const t = rows.filter(r => r.r1 === e1 && r.r7 === e7), s = rows.filter(r => r.r7 === e7 && r.a === a), u = rows.filter(r => r.r1 === e1 && r.r7 === e7 && r.a === a);
  console.log('\nLe thème ' + THEME.join('-') + ' dans l\'étude : R1 ' + REL[e1] + ', R7 ' + REL[e7] + ' ; moteur : ' + ann[a]);
  console.log('   même migration des deux pôles : ' + t.length + ' matchs, réel ' + f3(t) + ' (nuls ' + pc(nul(t), t.length) + ')');
  console.log('   même migration de R7 et même verdict du moteur : ' + s.length + ' matchs, réel ' + f3(s) + ' · moteur juste ' + juste(s));
  console.log('   même migration des deux pôles et même verdict du moteur : ' + u.length + ' matchs, réel ' + f3(u) + ' · moteur juste ' + juste(u)); }
