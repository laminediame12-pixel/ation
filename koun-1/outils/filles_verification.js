// LES FILLES DU THÈME PRINCIPAL ET CELLES DE LA VÉRIFICATION (propriétaire, 2026-12-05 : « Vérifie les filles, thème principal et celui de la
// vérification »). Le signal du nul : R7 passe dans son front proie, du thème principal à son thème des filles (validation/ETUDE-THEME-DES-FILLES.md).
// Question : le même signal vit-il dans la vérification (mères M1, M4, M7, M10) ? Deux lectures, toutes deux mesurées :
//   – le thème des filles de la vérification (ses M5 à M8 prises comme mères) ;
//   – la vérification du thème des filles (ses M1, M4, M7, M10 prises comme mères ; déjà vue dans validation/ETUDE-AXE-ANGULAIRE-FILLES.md).
// Sections : 0) la structure (exacte, sur les 65 536 thèmes) ; 1) le thème donné ; 2) le signal du nul, thème par thème ; 3) croisement du signal
// du principal et de celui de la vérification ; 4) dans le signal du principal : R1 de la vérification à ses filles, avec l'axe angulaire et le moteur.
// Migration : le front d'une figure situé par rapport à celui d'une autre (même front, front prédateur, front protecteur, front proie).
// Matchs joués seulement (S13 : outils/corpus.js). Note : validation/ETUDE-FILLES-VERIFICATION.md.
// Usage : node outils/filles_verification.js [--theme=m1-m2-m3-m4] [--detail]   (thème par défaut : 9-15-11-16)
const M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), C = require('./corpus.js');
const ARG = process.argv.slice(2), DET = ARG.includes('--detail'), THEME = ((ARG.find(a => a.startsWith('--theme=')) || '--theme=9-15-11-16').slice(8)).split('-').map(Number);
const res = sc => sc[0] > sc[1] ? '1' : sc[0] < sc[1] ? '2' : 'N', fr = f => (f - 1) % 4, rel = (a, b) => ((fr(b) - fr(a)) % 4 + 4) % 4, LOTS = ['dev', 'jv', 'nouveau'];
const REL = ['même front', 'front prédateur', 'front protecteur', 'front proie'], PROIE = 3, PRED = 1, ANG = [1, 4, 7, 10], FIL = [5, 6, 7, 8];
const lf = n => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
function fisher(a, b, c, d) { const n = a + b + c + d, r1 = a + b, c1 = a + c, lp = x => lf(r1) + lf(n - r1) + lf(c1) + lf(n - c1) - lf(n) - lf(x) - lf(r1 - x) - lf(c1 - x) - lf(n - r1 - c1 + x);
  const p0 = lp(a); let p = 0; for (let x = Math.max(0, c1 - (n - r1)); x <= Math.min(r1, c1); x++) { const q = lp(x); if (q <= p0 + 1e-9) p += Math.exp(q); } return Math.min(1, p); }
const nb = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const pf = p => p < 0.001 ? 'p < 0,001' : 'p = ' + p.toFixed(3).replace('.', ','), pc = (a, n) => n ? Math.round(100 * a / n) + ' %' : '—';
const filles = L => M.lire(FIL.map(h => L.theme.bases[h])), verif = L => M.lire(ANG.map(h => L.theme.bases[h]));
// Les cinq thèmes d'un match : principal (P), ses filles (F), sa vérification (V), les filles de la vérification (FV), la vérification des filles (VF)
function cinq(meres) { const P = M.lire(meres), F = filles(P), V = verif(P), FV = filles(V), VF = verif(F);
  return { P, F, V, FV, VF, pf7: rel(P.R7.figure, F.R7.figure), vf7: rel(V.R7.figure, FV.R7.figure), vf1: rel(V.R1.figure, FV.R1.figure), fv7: rel(F.R7.figure, VF.R7.figure),
    pv7: rel(P.R7.figure, V.R7.figure), ax7: rel(V.R7.figure, VF.R7.figure), m10: rel(P.theme.bases[10], F.theme.bases[10]) }; }
// Les deux cas de l'axe angulaire, dans le signal (validation/ETUDE-AXE-ANGULAIRE-FILLES.md) ; le cas de R1 de la vérification à ses filles
const signal = q => q.pf7 === PROIE, axe = q => signal(q) && (q.ax7 === PRED || q.m10 === 0), r1pred = q => signal(q) && q.vf1 === PRED;

// 0. La structure
{ let n = 0, sP = 0, sV = 0, sVF = 0, deux = 0, meme = 0, r1 = 0;
  for (let x = 0; x < 65536; x++) { const m = [1 + (x & 15), 1 + ((x >> 4) & 15), 1 + ((x >> 8) & 15), 1 + ((x >> 12) & 15)], P = K.construire(m), b = P.bases; n++;
    const F = K.construire(FIL.map(h => b[h])), V = K.construire(ANG.map(h => b[h])), FV = K.construire(FIL.map(h => V.bases[h])), VF = K.construire(ANG.map(h => F.bases[h]));
    const pP = K.poles(P), pF = K.poles(F), pV = K.poles(V), pFV = K.poles(FV), pVF = K.poles(VF), a = rel(pP.R7.figure, pF.R7.figure) === PROIE, c = rel(pV.R7.figure, pFV.R7.figure) === PROIE;
    if (a) sP++; if (c) sV++; if (a && c) deux++; if (rel(pF.R7.figure, pVF.R7.figure) === PROIE) sVF++; if (FV.meres.join() === VF.meres.join()) meme++; if (pFV.R1.maison === V.bases[5]) r1++; }
  console.log('0. La structure (exacte, ' + nb(n) + ' thèmes)');
  console.log('   le thème des filles de la vérification suit la règle de tout thème des filles : R1 dans la maison qui porte le numéro de la figure de M5 de la vérification (' + nb(r1) + ' sur ' + nb(n) + ')');
  console.log('   il n\'est le même thème que la vérification des filles que dans ' + meme + ' thèmes');
  console.log('   R7 passe dans son front proie : du principal à ses filles ' + nb(sP) + ' ; de la vérification à ses filles ' + nb(sV) + ' ; les deux ' + nb(deux)
    + ' (au hasard : ' + nb(Math.round(sP * sV / n)) + ') ; des filles à leur vérification ' + nb(sVF)); }

// 1. Le thème donné
{ const q = cinq(THEME), pole = (L, k) => k + ' ' + K.nom(L[k].figure) + ' (' + K.front(L[k].figure) + ') en M' + L[k].maison;
  const ligne = (t, L) => console.log('   ' + t.padEnd(32) + L.theme.meres.join('-').padEnd(12) + pole(L, 'R1').padEnd(36) + pole(L, 'R7'));
  console.log('\n1. Le thème ' + THEME.join('-'));
  ligne('principal', q.P); ligne('ses filles', q.F); ligne('sa vérification', q.V); ligne('les filles de la vérification', q.FV); ligne('la vérification des filles', q.VF);
  console.log('   R7 : principal → ses filles ' + REL[q.pf7] + ' · vérification → ses filles ' + REL[q.vf7] + ' · filles → leur vérification ' + REL[q.fv7] + ' · principal → vérification ' + REL[q.pv7]);
  console.log('   R1 : vérification → ses filles ' + REL[q.vf1] + ' · signal du principal : ' + (signal(q) ? 'oui' : 'non') + ' · cas de l\'axe angulaire : ' + (axe(q) ? 'oui' : 'non')); }

// Les matchs joués
const rows = C.matchs().map(d => { const q = cinq(d.m), V = M.verdict(q.P).decision; return Object.assign(q, { d, lot: d.lot, o: res(d.sc), a: V.resultat, etape: V.etape }); });
const tri = l => { const a = { 1: 0, N: 0, 2: 0 }; l.forEach(x => a[x.o]++); return a[1] + ' / ' + a.N + ' / ' + a[2]; };
const nul = l => l.filter(x => x.o === 'N').length, juste = l => l.filter(x => x.o === x.a).length;
const parLot = l => LOTS.map(x => { const s = l.filter(r => r.lot === x); return x + ' ' + nul(s) + '/' + s.length; }).join(', ');
const conv = l => { let t = 0; const s = LOTS.map(x => { const v = l.filter(r => r.lot === x && r.a !== 'N'), g = nul(v) - juste(v); t += g; return x + ' ' + (g > 0 ? '+' : g < 0 ? '−' : '') + Math.abs(g); });
  return (t > 0 ? '+' : t < 0 ? '−' : '') + Math.abs(t) + ' (' + s.join(', ') + ')'; };
function table(t, k, base) { const B = base || rows; console.log('   ' + t + ' (' + B.length + ' matchs, ' + nul(B) + ' nuls)');
  REL.forEach((r, i) => { const a = B.filter(x => x[k] === i), b = B.filter(x => x[k] !== i);
    console.log('     ' + r.padEnd(18) + String(a.length).padEnd(5) + tri(a).padEnd(16) + 'nuls ' + pc(nul(a), a.length).padEnd(6) + pf(fisher(nul(a), a.length - nul(a), nul(b), b.length - nul(b))).padEnd(12) + parLot(a)); }); }
console.log('\n' + rows.length + ' matchs joués, ' + nul(rows) + ' nuls (' + pc(nul(rows), rows.length) + ')');

// 2. Le signal du nul, thème par thème
console.log('\n2. R7, d\'un thème à l\'autre (R1 gagne / nul / R7 gagne)');
table('principal → ses filles (le signal)', 'pf7'); table('vérification → ses filles', 'vf7'); table('filles → leur vérification', 'fv7'); table('principal → vérification (rappel)', 'pv7');

// 3. Croisement des deux thèmes des filles
console.log('\n3. R7 dans son front proie : thème des filles du principal et thème des filles de la vérification');
[['les deux', r => r.pf7 === PROIE && r.vf7 === PROIE], ['le principal seulement', r => r.pf7 === PROIE && r.vf7 !== PROIE], ['la vérification seulement', r => r.pf7 !== PROIE && r.vf7 === PROIE],
  ['ni l\'un ni l\'autre', r => r.pf7 !== PROIE && r.vf7 !== PROIE]].forEach(([t, f]) => { const a = rows.filter(f);
  console.log('     ' + t.padEnd(28) + String(a.length).padEnd(5) + tri(a).padEnd(16) + 'nuls ' + pc(nul(a), a.length).padEnd(6) + parLot(a)); });

// 4. Dans le signal du principal
const S = rows.filter(signal);
console.log('\n4. Dans le signal du principal (' + S.length + ' matchs, ' + tri(S) + ')');
table('R1, de la vérification à ses filles', 'vf1', S);
const cas = [['axe angulaire (les deux cas)', S.filter(axe)], ['R1 : vérification → ses filles, front prédateur', S.filter(r1pred)], ['les deux lectures ensemble', S.filter(r => axe(r) || r1pred(r))],
  ['R1 prédateur hors de l\'axe', S.filter(r => r1pred(r) && !axe(r))], ['R7 proie aussi de la vérification à ses filles', S.filter(r => r.vf7 === PROIE)]];
cas.forEach(([t, l]) => console.log('     ' + t.padEnd(50) + String(l.length).padEnd(4) + tri(l).padEnd(14) + 'nuls ' + pc(nul(l), l.length).padEnd(6) + 'moteur juste ' + juste(l) + ' · règle « → nul » ' + conv(l)));
if (DET) S.filter(r1pred).forEach(r => console.log('       ' + (r.o === r.a ? '✔' : r.o === 'N' ? '=' : '✖') + ' ' + r.d.m.join('-').padEnd(12) + String(r.d.nom).slice(0, 32).padEnd(33) + r.d.sc.join('-').padEnd(6)
  + 'annoncé ' + r.a + ' (étape ' + r.etape + ')' + (axe(r) ? ' · cas de l\'axe angulaire' : '') + ' · ' + r.lot));
