// Suite de l'étude du nul 7-1-10-10 (propriétaire, 2026-12-04 : « continue l'étude »). Seuls les matchs joués comptent (S13).
//   A. Les signes vus dans 7-1-10-10, chacun mesuré comme signe de nul sur les 213 matchs joués.
//   B. La règle « vérification : point fixe ou cycle de 2 → égalité », avant et après son réglage (2026-11-28, 04 h 03 et 04 h 16 UTC, sur les matchs
//      joués jusqu'au 27/11) : matchs du 28/11 du corpus, matchs nouveaux où elle pose l'égalité, et le nul du propriétaire.
//   C. Dans la règle : nuls avec et sans chaque signe.
//   D. Convergence (méthode du propriétaire : « le nul n'est jamais dit par un seul signe ») : taux de nul selon le nombre de signes réunis.
//   E. Hors échantillon : les 68 matchs nouveaux du lot, joués du 28/11 au 3/12 (validation/resultats-lot-29-11-au-03-12.json). Les signes un par un, le
//      palier des signes réunis et le verdict du moteur, mesurés sur des matchs qui n'ont servi à aucun réglage.
// Depuis le 2026-12-04, les matchs joués sont 281 (outils/corpus.js) : cette étude garde les 213 du réglage et les 68 nouveaux séparés.
// Le match 7-1-10-10 est un nul selon le propriétaire (équipes, date et score exact pas encore donnés). Usage : node outils/etude_nul_verification.js
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js');
const lire = f => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8'));
const tous = new Map(), aj = (t, s, nom, lot, date) => { const k = t.join('-'); if (!tous.has(k)) tous.set(k, { m: t, sc: s, nom, lot, date: date || null }); };
lire('validation/scores-reels.json').forEach(x => aj(x.themes, x.score, x.match, 'dev', x.date)); lire('validation/themes-18.json').forEach(x => aj(x.themes, x.score.split('-').map(Number), x.match || '?', 'dev'));
aj(lire('validation/lot-2.json')[0].themes[0], lire('validation/lot-2.json')[0].score.split('-').map(Number), 'lot 2', 'dev');
['resultats-aveugles-2026-11-23', 'resultats-aveugles-2026-11-25', 'resultats-2026-11-25'].forEach(f => lire('validation/' + f + '.json').matchs.forEach(x => aj(x.theme, x.score, x.match, 'dev', x.date)));
['resultats-2026-11-26', 'resultats-2026-11-27', 'resultats-2026-11-28'].forEach(f => lire('validation/' + f + '.json').matchs.forEach(x => aj(x.theme, x.score, x.match, 'jv', x.date)));
const D = [...tous.values()];
const NOUV = lire('validation/resultats-lot-29-11-au-03-12.json').matchs.map(x => ({ m: x.theme, sc: x.score, nom: x.match, date: x.date, lot: 'nouveau', flag: !!x.regle_verification, inverse: /Grenade/.test(x.remarque || '') }));
{ const kN = NOUV.map(d => d.m.join('-')), dbl = kN.filter((k, i) => kN.indexOf(k) !== i), deja = NOUV.filter(d => tous.has(d.m.join('-')));
  if (dbl.length || deja.length) console.log('⚠ thèmes en double : ' + dbl.concat(deja.map(d => d.nom + ' (déjà dans les 213)')).join(', ')); }
const PROP = { m: [7, 1, 10, 10], sc: null, nom: 'nul du propriétaire (7-1-10-10)', date: null, lot: 'propriétaire' };
const SIGNES = {
  'indice de victoire 0': (L, V) => V.victoireConvergence.score === 0,
  'thème de vérification → égalité': (L, V, d) => d.dV === 'N',
  'aucun appel (forces opposées)': (L, V) => !V.v && /forces opposées/.test(V.raison || ''),
  'deux pôles au même niveau de marquage': (L, V, d, H) => H.R1.propre.niveau === H.R7.propre.niveau,
  'Populus en maison angulaire': L => [1, 4, 7, 10].some(h => L.theme.bases[h] === 16),
  'chaîne sur point fixe': (L, V, d) => d.cycle === 1,
  'noyau Terre mobile (contre le nul)': (L, V) => V.noyauTerre.phase === 'mobile'
};
const CLES = Object.keys(SIGNES), POUR = CLES.filter(k => !/contre/.test(k));
const prep = d => { const L = M.lire(d.m), V = M.verdict(L), H = M.hierarchie(L), b = L.theme.bases;
  d.r = d.sc ? (d.sc[0] > d.sc[1] ? '1' : d.sc[0] < d.sc[1] ? '2' : 'N') : 'N'; d.dec = V.decision;
  d.dV = M.verdict(M.lire([b[1], b[4], b[7], b[10]]), true).decision.resultat;
  let y = d.m.slice(); const w = {}; let q = 0; while (!w[y.join('-')]) { w[y.join('-')] = q + 1; const bb = K.construire(y).bases; y = [bb[1], bb[4], bb[7], bb[10]]; q++; } d.cycle = q - (w[y.join('-')] - 1);
  d.s = {}; CLES.forEach(k => { d.s[k] = !!SIGNES[k](L, V, d, H); }); d.nb = POUR.filter(k => d.s[k]).length; };
D.forEach(prep); NOUV.forEach(prep); prep(PROP);
const lf = n => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
const fisher = (a, b, c, d) => { const n = a + b + c + d, r1 = a + b, c1 = a + c, p0 = x => Math.exp(lf(r1) + lf(n - r1) + lf(c1) + lf(n - c1) - lf(n) - lf(x) - lf(r1 - x) - lf(c1 - x) - lf(n - r1 - c1 + x));
  const obs = p0(a); let p = 0; for (let x = Math.max(0, c1 - (n - r1)); x <= Math.min(r1, c1); x++) { const q = p0(x); if (q <= obs * (1 + 1e-9)) p += q; } return Math.min(1, p); };
const pc = (a, b) => b ? Math.round(100 * a / b) + ' %' : '—', nul = A => A.filter(d => d.r === 'N').length, sc = d => d.sc ? d.sc.join('-') : 'nul';

console.log('Matchs du réglage (joués jusqu\'au 28/11) : ' + D.length + ', ' + nul(D) + ' nuls (' + pc(nul(D), D.length) + ')');
console.log('\nA. Chaque signe de 7-1-10-10, sur les 213 matchs du réglage : nuls quand il est là | quand il manque');
CLES.forEach(k => { const A = D.filter(d => d.s[k]), B = D.filter(d => !d.s[k]);
  console.log('  ' + k.padEnd(38) + (nul(A) + '/' + A.length + ' (' + pc(nul(A), A.length) + ')').padEnd(15) + '| ' + (nul(B) + '/' + B.length + ' (' + pc(nul(B), B.length) + ')').padEnd(16)
    + 'p = ' + fisher(nul(A), A.length - nul(A), nul(B), B.length - nul(B)).toFixed(3) + (PROP.s[k] ? '' : '   (absent de 7-1-10-10)')); });
console.log('  (7 signes testés : seuil corrigé ≈ 0,007 ; « chaîne sur point fixe » a été réglée sur ces mêmes matchs)');

const regle = d => d.dec.etape === 'verification', apres = d => d.lot === 'nouveau' || d.lot === 'propriétaire' || d.date === '2026-11-28';
const AV = D.filter(d => regle(d) && !apres(d)), AP = D.concat(NOUV, [PROP]).filter(d => regle(d) && apres(d));
const forme = d => d.cycle === 1 ? 'point fixe' : 'cycle de 2';
console.log('\nB. Règle « vérification → égalité » : matchs du réglage ' + nul(AV) + '/' + AV.length + ' nuls ; après le réglage ' + nul(AP) + '/' + AP.length);
['point fixe', 'cycle de 2'].forEach(f => console.log('  ' + f + ' : réglage ' + nul(AV.filter(d => forme(d) === f)) + '/' + AV.filter(d => forme(d) === f).length + ', après ' + nul(AP.filter(d => forme(d) === f)) + '/' + AP.filter(d => forme(d) === f).length));
AP.forEach(d => console.log('   ' + (d.r === 'N' ? '✔' : '✖') + ' ' + d.nom.padEnd(34) + (d.date || '—').padEnd(11) + sc(d).padEnd(5) + forme(d).padEnd(11) + d.nb + ' signe(s)'));

console.log('\nC. Dans la règle : nuls avec | sans chaque signe (réglage ; après)');
CLES.forEach(k => { const f = (A, v) => A.filter(d => d.s[k] === v), t = A => nul(A) + '/' + A.length;
  console.log('  ' + k.padEnd(38) + 'réglage ' + t(f(AV, true)).padEnd(5) + ' | ' + t(f(AV, false)).padEnd(6) + ' ; après ' + t(f(AP, true)).padEnd(5) + ' | ' + t(f(AP, false))); });

console.log('\nD. Convergence : nombre de signes « pour » le nul réunis (' + POUR.length + ' possibles), 213 matchs du réglage');
for (let c = 0; c <= POUR.length; c++) { const A = D.filter(d => d.nb === c); if (A.length) console.log('  ' + c + ' signe(s) : ' + String(A.length).padStart(3) + ' matchs, ' + nul(A) + ' nuls (' + pc(nul(A), A.length) + ')' + (A.length <= 6 ? ' — ' + A.map(d => d.nom + ' ' + sc(d)).join(' ; ') : '')); }
const h3 = D.filter(d => d.nb >= 3); console.log('  3 signes ou plus : ' + nul(h3) + '/' + h3.length + ' ; 7-1-10-10 : ' + PROP.nb + ' signes (le plus haut des 213 : ' + Math.max(...D.map(d => d.nb)) + ')');
console.log('  (mesuré sur les matchs mêmes du réglage : voir E pour les matchs nouveaux)');

const NV = NOUV, RG = NV.filter(regle);
console.log('\nE. Hors échantillon : ' + NV.length + ' matchs nouveaux du lot (28/11 au 3/12), ' + nul(NV) + ' nuls (' + pc(nul(NV), NV.length) + ') ; 1 : '
  + NV.filter(d => d.r === '1').length + ', N : ' + nul(NV) + ', 2 : ' + NV.filter(d => d.r === '2').length);
console.log('  la règle pose l\'égalité dans ' + RG.length + ' d\'entre eux' + (RG.every(d => d.flag) && RG.length === NV.filter(d => d.flag).length ? ' (les mêmes que ceux cherchés en premier)' : ' ⚠ pas les mêmes que ceux marqués regle_verification'));
console.log('  E1. Chaque signe : nuls quand il est là | quand il manque (213 matchs du réglage → 68 nouveaux)');
CLES.forEach(k => { const t = (A, v) => { const B = A.filter(d => d.s[k] === v); return nul(B) + '/' + B.length + ' (' + pc(nul(B), B.length) + ')'; }, A = NV.filter(d => d.s[k]), B = NV.filter(d => !d.s[k]);
  console.log('    ' + k.padEnd(38) + (t(D, true) + ' | ' + t(D, false)).padEnd(32) + '→ ' + (t(NV, true) + ' | ' + t(NV, false)).padEnd(30) + 'p = ' + fisher(nul(A), A.length - nul(A), nul(B), B.length - nul(B)).toFixed(3)); });
console.log('  E2. Signes « pour » réunis : 213 matchs du réglage → 68 nouveaux');
for (let c = 0; c <= POUR.length; c++) { const A = D.filter(d => d.nb === c), B = NV.filter(d => d.nb === c); if (A.length || B.length)
  console.log('    ' + c + ' signe(s) : ' + (nul(A) + '/' + A.length + ' (' + pc(nul(A), A.length) + ')').padEnd(14) + '→ ' + nul(B) + '/' + B.length + (B.length ? ' (' + pc(nul(B), B.length) + ')' : '') + (B.length && B.length <= 3 ? ' — ' + B.map(d => d.nom + ' ' + sc(d)).join(' ; ') : '')); }
const n3 = NV.filter(d => d.nb >= 3), n2 = NV.filter(d => d.nb >= 2);
console.log('    3 signes ou plus : ' + nul(h3) + '/' + h3.length + ' → ' + nul(n3) + '/' + n3.length + ' ; 2 signes ou plus : ' + nul(D.filter(d => d.nb >= 2)) + '/' + D.filter(d => d.nb >= 2).length + ' → ' + nul(n2) + '/' + n2.length);
const juste = d => d.dec.resultat === d.r, bil = A => A.filter(juste).length + '/' + A.length + ' (' + pc(A.filter(juste).length, A.length) + ')';
const NV1 = NV.filter(d => !d.inverse);
console.log('  E3. Verdict du moteur (1N2) : ' + bil(NV) + ' sur les 68 ; ' + bil(NV1) + ' sans Ceuta – Granada (le lot met Ceuta en premier, Granada recevait) ; sur les 213 : ' + bil(D));
const jN = NV.filter(juste).length, jD = D.filter(juste).length;
console.log('    écart 213 → 68 : p = ' + fisher(jN, NV.length - jN, jD, D.length - jD).toFixed(4) + ' ; toujours « 1 » (domicile) aurait donné ' + NV.filter(d => d.r === '1').length + '/' + NV.length + ' (' + pc(NV.filter(d => d.r === '1').length, NV.length) + '), et ' + D.filter(d => d.r === '1').length + '/' + D.length + ' sur les 213');
console.log('    par étape qui décide : 213 matchs du réglage → 68 nouveaux');
const etp = [...new Set(NV.map(d => d.dec.etape))];
etp.map(e => [e, NV.filter(d => d.dec.etape === e)]).sort((a, b) => b[1].length - a[1].length).forEach(([e, A]) => console.log('    ' + String(e).padEnd(18) + bil(D.filter(d => d.dec.etape === e)).padEnd(15) + '→ ' + bil(A).padEnd(13) + (A.length <= 4 ? A.map(d => d.nom + ' ' + sc(d) + ' (' + d.dec.resultat + ')').join(' ; ') : '')));
const PN = NV.filter(d => d.dec.resultat === 'N'), PD = D.filter(d => d.dec.resultat === 'N');
console.log('    égalités posées : ' + nul(PD) + '/' + PD.length + ' justes sur les 213 → ' + nul(PN) + '/' + PN.length + ' sur les 68 (nuls trouvés : ' + nul(PN) + ' sur ' + nul(NV) + ')');
console.log('    victoires posées : ' + D.filter(d => d.dec.resultat !== 'N' && juste(d)).length + '/' + (D.length - PD.length) + ' justes sur les 213 → ' + NV.filter(d => d.dec.resultat !== 'N' && juste(d)).length + '/' + (NV.length - PN.length) + ' sur les 68');
