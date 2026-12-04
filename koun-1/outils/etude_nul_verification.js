// Suite de l'étude du nul 7-1-10-10 (propriétaire, 2026-12-04 : « continue l'étude »). Seuls les matchs joués comptent (S13).
//   A. Les signes vus dans 7-1-10-10, chacun mesuré comme signe de nul sur les 213 matchs joués.
//   B. La règle « vérification : point fixe ou cycle de 2 → égalité », avant et après son réglage (2026-11-28, 04 h 03 et 04 h 16 UTC, sur les matchs
//      joués jusqu'au 27/11) : matchs du 28/11 du corpus, 7 matchs nouveaux (validation/resultats-verification-29-11-au-03-12.json) et le nul du propriétaire.
//   C. Dans la règle : nuls avec et sans chaque signe.
//   D. Convergence (méthode du propriétaire : « le nul n'est jamais dit par un seul signe ») : taux de nul selon le nombre de signes réunis.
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
const NOUV = lire('validation/resultats-verification-29-11-au-03-12.json').matchs.map(x => ({ m: x.theme, sc: x.score, nom: x.match, date: x.date, lot: 'nouveau' }));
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

console.log('Matchs joués : ' + D.length + ', ' + nul(D) + ' nuls (' + pc(nul(D), D.length) + ')');
console.log('\nA. Chaque signe de 7-1-10-10, sur les 213 matchs joués : nuls quand il est là | quand il manque');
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

console.log('\nD. Convergence : nombre de signes « pour » le nul réunis (' + POUR.length + ' possibles), 213 matchs joués');
for (let c = 0; c <= POUR.length; c++) { const A = D.filter(d => d.nb === c); if (A.length) console.log('  ' + c + ' signe(s) : ' + String(A.length).padStart(3) + ' matchs, ' + nul(A) + ' nuls (' + pc(nul(A), A.length) + ')' + (A.length <= 6 ? ' — ' + A.map(d => d.nom + ' ' + sc(d)).join(' ; ') : '')); }
const h3 = D.filter(d => d.nb >= 3); console.log('  3 signes ou plus : ' + nul(h3) + '/' + h3.length + ' ; 7-1-10-10 : ' + PROP.nb + ' signes (le plus haut des 213 : ' + Math.max(...D.map(d => d.nb)) + ')');
console.log('  matchs nouveaux : ' + NOUV.map(d => d.nom + ' ' + d.nb + (d.r === 'N' ? ' (nul)' : '')).join(', ') + ' — aucun n\'atteint 3 signes : le palier n\'est pas encore testé');
