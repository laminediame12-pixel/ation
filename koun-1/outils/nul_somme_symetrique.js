// LE NUL ET LES SOMMES SYMÉTRIQUES DANS LE THÈME DOUBLE (propriétaire, 2026-11-29, trois messages : « pour le nul vérifie la somme symétrique M2,3 et M6,7,
// M10,11 ; une vérification rigoureuse » ; « M3,4 et M6,7, M10,11 — ce n'était pas M2 » ; puis « le test est bien M2,3 et M6,7, M10,11 ; je n'avais pas
// précisé : le test concerne le thème double, base et résultante ; vérifie, combinaison, somme symétrique etc., trouve-le »).
// Thème double = la vue double de la page : le thème principal (P) et son thème de vérification (V, mères M1, M4, M7, M10 du principal), chacun en base (b)
// et en résultante (r = base + figure du numéro de la maison ; M16 : r = b). Quatre couches Pb, Pr, Vb, Vr. Une somme symétrique prend M2 dans une couche et
// M3 dans une couche (de même M6/M7 et M10/M11) : 16 croisements.
// Rigueur : 1) algèbre exacte sur les 65 536 thèmes (fréquences attendues, liens forcés par la construction) ; 2) les dix conditions de la première version,
// posées avant de regarder les matchs, dans les quatre couches pures, jugées sur les 126 matchs de développement puis contrôlées sur les 87 jamais vus
// (26 au 28 novembre) ; 3) criblage complet (16 croisements, figures identiques dans les maisons symétriques, principal contre vérification, lectures de
// combinaison du moteur), avec correction pour tests multiples et permutations ; 4) trois comptes gradués ; 5) ce que cela ajoute au moteur.
// Chaque phrase du rapport suit les chiffres calculés : rien n'est écrit d'avance. Usage : node outils/nul_somme_symetrique.js → validation/ETUDE-NUL-SOMME-SYMETRIQUE.md
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), N = K.nom, A = K.additionner;
const V = path.join(R, 'validation'), lire = f => JSON.parse(fs.readFileSync(path.join(V, f), 'utf8'));
let graine = 20261129; const hasard = () => { graine = (graine * 1103515245 + 12345) % 2147483648; return graine / 2147483648; };
const melange = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(hasard() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const out = [], dire = t => { out.push(t); console.log(t); }, pc = (a, n) => n ? Math.round(100 * a / n) + ' %' : '—', pl = (n, a, b) => n + ' ' + (n > 1 ? b : a);
const NIV = [null]; for (let f = 1; f <= 16; f++) NIV.push(K.niveaux(f)); const terre = f => NIV[f][3], fr4 = f => (f - 1) % 4;

// ── le thème double : principal et vérification, bases et résultantes
const COUCHES = ['Pb', 'Pr', 'Vb', 'Vr'], NOMC = { Pb: 'principal, base', Pr: 'principal, résultante', Vb: 'vérification, base', Vr: 'vérification, résultante' };
const double = m => { const P = K.construire(m), W = K.construire([P.bases[1], P.bases[4], P.bases[7], P.bases[10]]); return { Pb: P.bases, Pr: P.resultantes, Vb: W.bases, Vr: W.resultantes, mv: W.meres }; };
const PAIRES = [[2, 3], [6, 7], [10, 11]], LAB = ['M2+M3', 'M6+M7', 'M10+M11'], CROIS = [];
COUCHES.forEach(x => COUCHES.forEach(y => CROIS.push([x, y])));
const nomCr = ([x, y]) => x === y ? x : x + '·' + y, sommes = (T, [x, y]) => PAIRES.map(([i, j]) => A(T[x][i], T[y][j]));

// ── les dix conditions de la première version (S = [M2+M3, M6+M7, M10+M11])
const COND = {
  'M2+M3 = M6+M7': S => S[0] === S[1], 'M6+M7 = M10+M11': S => S[1] === S[2], 'M2+M3 = M10+M11': S => S[0] === S[2],
  'les trois sommes égales': S => S[0] === S[1] && S[1] === S[2], 'au moins deux sommes égales': S => S[0] === S[1] || S[1] === S[2] || S[0] === S[2],
  "les trois sommes s'annulent": S => A(A(S[0], S[1]), S[2]) === 16,
  'une somme au moins vaut Populus (figures identiques)': S => S.includes(16),
  'les trois sommes dans le même front': S => fr4(S[0]) === fr4(S[1]) && fr4(S[1]) === fr4(S[2]),
  'les trois sommes ont la même Terre': S => terre(S[0]) === terre(S[1]) && terre(S[1]) === terre(S[2]),
  'les trois sommes ont la Terre saturée': S => S.every(s => terre(s) === 2) };

// ── 1. algèbre exacte
dire('# Le nul et les sommes symétriques M2+M3, M6+M7, M10+M11 dans le thème double (' + new Date().toISOString().slice(0, 10) + ')\n');
dire('Le thème double est celui de la vue double de la page : le thème principal (P) et son thème de vérification (V, dont les mères sont M1, M4, M7 et M10 du principal), chacun en base (b) et en résultante (r = base + figure du numéro de la maison). Quatre couches : **Pb, Pr, Vb, Vr**. Une somme symétrique prend M2 dans une couche et M3 dans une couche, de même M6 et M7, M10 et M11 : 16 croisements. « Pb » seul : M2 et M3 tous deux en Pb ; « Pb·Vr » : M2 en Pb, M3 en Vr.\n');
dire("Historique : la première version ne regardait que Pb ; la variante M3 + M4 a été demandée puis retirée (M3 + M4 n'est autre que M10). Cette version suit la consigne du propriétaire : M2,3 · M6,7 · M10,11, thème double, base et résultante.\n");
dire('## 1. Algèbre exacte (65 536 thèmes)\n');
const F65 = {}; CROIS.forEach(cr => { F65[nomCr(cr)] = {}; for (const k in COND) F65[nomCr(cr)][k] = 0; });
const CST = PAIRES.map(([i, j]) => A(i, j)); let ok1 = 0, ok2 = 0, ok3 = 0, ok4 = 0, ok5 = 0, ok6 = 0; const SPV = [0, 0, 0];
for (let a = 1; a <= 16; a++) for (let b = 1; b <= 16; b++) for (let c = 1; c <= 16; c++) for (let d = 1; d <= 16; d++) { const T = double([a, b, c, d]);
  if (PAIRES.every(([i, j], q) => A(T.Pr[i], T.Pr[j]) === A(A(T.Pb[i], T.Pb[j]), CST[q]) && A(T.Vr[i], T.Vr[j]) === A(A(T.Vb[i], T.Vb[j]), CST[q]))) ok1++;
  if (PAIRES.every(([i, j]) => (A(T.Pb[i], T.Pb[j]) === A(T.Vb[i], T.Vb[j])) === (A(T.Pr[i], T.Pr[j]) === A(T.Vr[i], T.Vr[j])))) ok2++;
  if (A(T.Vb[2], T.Vb[3]) === A(T.Pb[4], T.Pb[7])) ok3++;
  if (T.Vb[1] === T.Pb[1]) ok4++;
  let m5 = true; for (let h = 1; h <= 16; h++) if (A(T.Pb[h], T.Pr[h]) !== h || A(T.Vb[h], T.Vr[h]) !== h) m5 = false; if (m5) ok5++;
  PAIRES.forEach(([i, j], q) => { if (A(T.Pb[i], T.Pb[j]) === A(T.Vb[i], T.Vb[j])) SPV[q]++; });
  { const Sm = K.construire([1, 2, 3, 4].map(h => A(T.Pb[h], T.Vb[h]))).bases; let ok = true; for (let h = 1; h <= 16; h++) if (Sm[h] !== A(T.Pb[h], T.Vb[h])) ok = false; if (ok) ok6++; }
  for (const cr of CROIS) { const S = sommes(T, cr), n = nomCr(cr); for (const k in COND) if (COND[k](S)) F65[n][k]++; } }
dire('Vérifié sur les 65 536 thèmes :\n');
dire('- La résultante est la base plus la figure du numéro de la maison : une somme symétrique en résultante est la même somme en base, décalée d\'une figure fixe — M2+M3 : + ' + N(CST[0]) + ', M6+M7 : + ' + N(CST[1]) + ', M10+M11 : + ' + N(CST[2]) + ' (vrai dans ' + ok1 + ' thèmes). Les égalités ne sont donc pas les mêmes en base et en résultante : « M2 = M3 en résultante » veut dire « M2 + M3 = ' + N(CST[0]) + ' en base ».');
dire('- Dans une même maison, base + résultante = la figure du numéro de la maison, toujours (' + ok5 + ') : additionner les deux couches d\'une maison n\'apporte rien.');
dire('- « Même somme dans les deux thèmes » est la même condition en base et en résultante (' + ok2 + ').');
dire('- La vérification garde M1, donc les maisons des pôles (' + ok4 + ') ; sa somme M2+M3 en base est M4 + M7 du principal (' + ok3 + ').');
dire('- Le thème somme de la page (principal + vérification, maison par maison) se construit comme un thème : ses bases sont la somme des deux bases dans les 16 maisons (' + ok6 + '). « Même somme M10+M11 dans les deux thèmes » veut donc dire « dans le thème somme, M10 et M11 portent la même figure » (de même pour M2+M3 et M6+M7). Part des thèmes : M2+M3 ' + (SPV[0] / 65536 * 100).toFixed(1).replace('.', ',') + ' %, M6+M7 ' + (SPV[1] / 65536 * 100).toFixed(1).replace('.', ',') + ' %, M10+M11 ' + (SPV[2] / 65536 * 100).toFixed(1).replace('.', ',') + ' %.');
const DEG = []; CROIS.forEach(cr => { const n = nomCr(cr); for (const k in COND) if (F65[n][k] === 0 || F65[n][k] === 65536) DEG.push(n + ' : « ' + k + ' » ' + (F65[n][k] ? 'toujours vraie' : 'jamais vraie')); });
dire('- Conditions forcées par la construction (jamais ou toujours vraies) : ' + (DEG.length ? DEG.join(' ; ') : 'aucune') + '.\n');
dire('Part des thèmes où chaque condition est vraie :\n');
dire('| Condition | ' + COUCHES.join(' | ') + ' | les 12 croisements mixtes |'); dire('|---|---|---|---|---|---|');
const pc1 = n => (n / 65536 * 100).toFixed(1).replace('.', ',');
for (const k in COND) { const mx = CROIS.filter(([x, y]) => x !== y).map(cr => F65[nomCr(cr)][k]); dire('| ' + k + ' | ' + COUCHES.map(x => pc1(F65[x][k]) + ' %').join(' | ') + ' | ' + pc1(Math.min(...mx)) + ' à ' + pc1(Math.max(...mx)) + ' % |'); }

// ── 2. les matchs joués
const J = new Map(), aj = (t, sc, nom, lot) => { const k = t.join('-') + '|' + sc.join('-'), v = J.get(k); if (!v) J.set(k, { t, sc, nom, lot }); else { if (lot === 'jv') v.lot = 'jv'; if (/[a-zA-Z]{3}/.test(nom || '') && !/[a-zA-Z]{3}/.test(v.nom || '')) v.nom = nom; } };
lire('scores-reels.json').forEach(x => aj(x.themes, x.score, x.match, 'dev')); lire('themes-18.json').forEach(x => aj(x.themes, x.score.split('-').map(Number), x.match, 'dev'));
aj(lire('lot-2.json')[0].themes[0], lire('lot-2.json')[0].score.split('-').map(Number), 'lot 2', 'dev');
fs.readdirSync(V).filter(f => /^resultats-.*\.json$/.test(f)).forEach(f => lire(f).matchs.forEach(x => aj(x.theme, x.score, x.match, /2026-11-(2[6-9]|30)/.test(f) ? 'jv' : 'dev')));
const ENS = [[2, 3], [6, 7], [10, 11], [2, 3, 6, 7, 10, 11]];
const D = [...J.values()].map(d => { const L = M.lire(d.t), r = M.verdict(L).decision.resultat, T = double(d.t), mv = M.themeVerification(L).meres;
  if (mv.join() !== T.mv.join()) throw new Error('thème de vérification différent de celui du moteur : ' + d.t.join('-'));
  { const Sm = K.construire(M.themeSomme(L).meres).bases; if (PAIRES.some(([i, j]) => (Sm[i] === Sm[j]) !== (A(T.Pb[i], T.Pb[j]) === A(T.Vb[i], T.Vb[j])))) throw new Error('thème somme du moteur : équivalence rompue pour ' + d.t.join('-')); }
  const LV = M.lire(mv), SC = {}, CB = {}; CROIS.forEach(cr => SC[nomCr(cr)] = sommes(T, cr));
  [['P', L], ['V', LV]].forEach(([t, LL]) => ENS.forEach(e => CB[t + e.join('-')] = M.lectureCombinaison(LL, e)));
  return { ...d, T, SC, CB, nul: d.sc[0] === d.sc[1] ? 1 : 0, moteur: r, juste: (r === '1' && d.sc[0] > d.sc[1]) || (r === '2' && d.sc[1] > d.sc[0]) }; });
const Y = D.map(d => d.nul), I = { dev: [], jv: [], tous: [] }; D.forEach((d, i) => { I[d.lot].push(i); I.tous.push(i); });
const nuls = idx => idx.reduce((t, i) => t + Y[i], 0);
dire('\n## 2. Les matchs joués\n');
dire(D.length + ' matchs : ' + I.dev.length + ' de développement (' + nuls(I.dev) + ' nuls, ' + pc(nuls(I.dev), I.dev.length) + '), ' + I.jv.length + ' jamais vus (' + nuls(I.jv) + ' nuls, ' + pc(nuls(I.jv), I.jv.length) + '). Les thèmes de vérification et somme de chaque match sont recalculés et comparés à ceux du moteur : identiques dans les ' + D.length + ' matchs.\n');
const LF = [0]; for (let i = 1; i <= 500; i++) LF[i] = LF[i - 1] + Math.log(i);
const hyp = (a, b, c, d) => Math.exp(LF[a + b] + LF[c + d] + LF[a + c] + LF[b + d] - LF[a] - LF[b] - LF[c] - LF[d] - LF[a + b + c + d]);
const fisher = (a, b, c, d) => { const p0 = hyp(a, b, c, d), r1 = a + b, c1 = a + c, n = a + b + c + d; let p = 0; for (let x = Math.max(0, r1 + c1 - n); x <= Math.min(r1, c1); x++) { const q = hyp(x, r1 - x, c1 - x, n - r1 - c1 + x); if (q <= p0 * (1 + 1e-7)) p += q; } return Math.min(1, p); };
const compte = (v, idx, y = Y) => { let a = 0, b = 0, c = 0, e = 0; for (const i of idx) { if (v[i]) { if (y[i]) a++; else b++; } else if (y[i]) c++; else e++; } return { a, b, c, d: e, p: fisher(a, b, c, e) }; };
const txt = t => t.a + '/' + (t.a + t.b) + ' (' + pc(t.a, t.a + t.b) + ') contre ' + t.c + '/' + (t.c + t.d) + ' (' + pc(t.c, t.c + t.d) + ')';
const sgn = t => t.a + t.b && t.c + t.d ? Math.sign(t.a / (t.a + t.b) - t.c / (t.c + t.d)) : 0;
dire('### Les dix conditions de la première version, dans les quatre couches pures\n');
dire('Posées avant de regarder les matchs ; jugées sur le développement, contrôlées sur les jamais vus. La couche Pb redonne la première version.\n');
const RES = {};
for (const x of COUCHES) { dire('**' + x + ' — ' + NOMC[x] + '**\n'); dire('| Condition | Développement : nuls avec / sans | p | Jamais vus : nuls avec / sans | p | Même sens |'); dire('|---|---|---|---|---|---|');
  for (const k in COND) { const v = D.map(d => COND[k](d.SC[x]) ? 1 : 0), td = compte(v, I.dev), tj = compte(v, I.jv), sd = sgn(td), sj = sgn(tj); RES[x + ' : ' + k] = { td, tj, sd, sj };
    dire('| ' + k + ' | ' + txt(td) + ' | ' + td.p.toFixed(3) + ' | ' + txt(tj) + ' | ' + tj.p.toFixed(3) + ' | ' + (td.a + td.b && tj.a + tj.b ? (sd === sj && sd !== 0 ? (sd > 0 ? 'oui, plus de nuls' : 'oui, moins de nuls') : 'non') : '—') + ' |'); }
  dire(''); }
const BON = Object.entries(RES).filter(([, r]) => r.td.p < 0.05 && r.sd > 0 && r.sj > 0 && r.tj.p < 0.1);
dire('Conditions qui annoncent plus de nuls sur le développement (p < 0,05) ET sur les jamais vus (p < 0,1) : ' + (BON.length ? BON.map(([k]) => '« ' + k + ' »').join(' ; ') : 'aucune') + '.\n');

// ── 3. criblage complet : les 16 croisements × 10 conditions, les figures identiques dans les maisons symétriques, principal contre vérification,
// les lectures de combinaison du moteur (figure-somme de M2+M3, M6+M7, M10+M11 et des six maisons, dans le principal et dans la vérification)
dire('## 3. Criblage complet\n');
const TESTS = [];
CROIS.forEach(cr => { const n = nomCr(cr); for (const k in COND) TESTS.push({ fam: 'croisements de couches', k: n + ' : ' + k, f: d => COND[k](d.SC[n]) }); });
CROIS.forEach(([x, y]) => PAIRES.forEach(([i, j]) => TESTS.push({ fam: 'figures identiques', k: 'M' + i + ' en ' + x + ' = M' + j + ' en ' + y, f: d => d.T[x][i] === d.T[y][j] })));
PAIRES.forEach((p, q) => {
  TESTS.push({ fam: 'principal et vérification', k: LAB[q] + ' : même somme dans les deux thèmes (thème somme : M' + p[0] + ' = M' + p[1] + ')', f: d => d.SC.Pb[q] === d.SC.Vb[q] });
  TESTS.push({ fam: 'principal et vérification', k: LAB[q] + " : somme de base de l'un = somme de résultante de l'autre", f: d => d.SC.Pb[q] === d.SC.Vr[q] }); });
[['même somme dans les deux thèmes', 'Vb'], ["base de l'un = résultante de l'autre", 'Vr']].forEach(([lab, y]) => {
  TESTS.push({ fam: 'principal et vérification', k: 'les trois sommes : ' + lab, f: d => [0, 1, 2].every(q => d.SC.Pb[q] === d.SC[y][q]) });
  TESTS.push({ fam: 'principal et vérification', k: 'au moins une somme : ' + lab, f: d => [0, 1, 2].some(q => d.SC.Pb[q] === d.SC[y][q]) }); });
const LECT = { 'les deux pôles désignés': c => c.designes.R1.length > 0 && c.designes.R7.length > 0, 'aucun pôle désigné': c => !c.designes.R1.length && !c.designes.R7.length,
  'un seul pôle désigné': c => !!c.designeSeul, 'figure-somme bloquée': c => !!c.bloquee, 'figure-somme attaquée': c => !!c.attaquee, 'but attendu': c => !!c.attendu };
['P', 'V'].forEach(t => ENS.forEach(e => { for (const k in LECT) TESTS.push({ fam: 'lectures de combinaison', k: (t === 'P' ? 'principal' : 'vérification') + ', M' + e.join('+M') + ' : ' + k, f: d => LECT[k](d.CB[t + e.join('-')]) }); }));
const VUS = new Map(), UNI = [];
for (const t of TESTS) { const v = D.map(d => t.f(d) ? 1 : 0), cle = v.join(''), o = VUS.get(cle); if (o) { o.alias.push(t.k); continue; } const n = { ...t, v, alias: [] }; VUS.set(cle, n); UNI.push(n); }
UNI.forEach(o => { o.td = compte(o.v, I.dev); o.tj = compte(o.v, I.jv); o.ta = compte(o.v, I.tous); o.sd = sgn(o.td); o.sj = sgn(o.tj); });
const ROWS = UNI.filter(o => o.td.a + o.td.b >= 5 && o.td.c + o.td.d >= 5);
const bh = ps => { const ord = ps.map((p, i) => [p, i]).sort((x, y) => x[0] - y[0]), q = Array(ps.length); let m = 1; for (let k = ord.length - 1; k >= 0; k--) { m = Math.min(m, ord[k][0] * ps.length / (k + 1)); q[ord[k][1]] = m; } return q; };
const QD = bh(ROWS.map(o => o.td.p)); ROWS.forEach((o, i) => o.qd = QD[i]);
const T0 = 300, FAMS = [...new Set(ROWS.map(o => o.fam))], HM = [], HMF = {}; FAMS.forEach(f => HMF[f] = 0);
for (let t = 0; t < T0; t++) { const y = Y.slice(), yd = melange(I.dev.map(i => Y[i])); I.dev.forEach((i, k) => { y[i] = yd[k]; }); let h = 0; for (const o of ROWS) if (compte(o.v, I.dev, y).p < 0.05) { h++; HMF[o.fam]++; } HM.push(h); }
const SEL = ROWS.filter(o => o.td.p < 0.05).sort((x, y) => x.td.p - y.td.p), HMOY = HM.reduce((t, x) => t + x, 0) / T0, PSCAN = HM.filter(h => h >= SEL.length).length / T0;
const CONF = SEL.filter(o => o.sd > 0 && o.sj > 0 && o.tj.p < 0.1), CONFM = SEL.filter(o => o.sd < 0 && o.sj < 0 && o.tj.p < 0.1), MEME = SEL.filter(o => o.sd === o.sj && o.sj !== 0), NQ = ROWS.filter(o => o.qd < 0.1).length;
dire(TESTS.length + ' lectures écrites, ' + UNI.length + ' distinctes une fois les doublons exacts réunis ; ' + ROWS.length + ' présentes dans au moins 5 matchs de développement et absentes d\'au moins 5.\n');
dire('Sur le développement : ' + SEL.length + ' à p < 0,05 ; le hasard en donne ' + HMOY.toFixed(1) + ' en moyenne, et autant ou plus dans ' + Math.round(100 * PSCAN) + ' % des tirages. Après correction (taux de fausses découvertes 10 %) : ' + NQ + '. Sur les jamais vus, ' + MEME.length + ' sur ' + SEL.length + ' gardent le même sens (le hasard : la moitié) ; confirmées (même sens et p < 0,1) : ' + CONF.length + ' vers plus de nuls, ' + CONFM.length + ' vers moins de nuls.\n');
dire('| Famille | Lectures | À p < 0,05 sur le développement | Attendues par hasard |'); dire('|---|---|---|---|');
FAMS.forEach(f => dire('| ' + f + ' | ' + ROWS.filter(o => o.fam === f).length + ' | ' + SEL.filter(o => o.fam === f).length + ' | ' + (HMF[f] / T0).toFixed(1) + ' |'));
const alias = o => o.alias.length ? ' (≡ ' + o.alias.slice(0, 2).join(' ; ') + (o.alias.length > 2 ? ' ; …' : '') + ')' : '';
dire('\nLes lectures à p < 0,05 sur le développement :\n');
dire(SEL.length ? SEL.map(o => '- ' + o.k + alias(o) + ' : développement ' + txt(o.td) + ', p = ' + o.td.p.toFixed(3) + ' · jamais vus ' + txt(o.tj) + ', p = ' + o.tj.p.toFixed(2)
  + (CONF.includes(o) || CONFM.includes(o) ? ' — **confirmée**' : o.sd === o.sj && o.sj !== 0 ? ' — même sens, non confirmée' : ' — ne se retrouve pas')).join('\n') : '- aucune');
// correction globale sur les matchs réunis : la meilleure lecture comparée à la meilleure que donne le hasard parmi toutes les lectures (permutations)
const ROWA = UNI.filter(o => o.ta.a + o.ta.b >= 8 && o.ta.c + o.ta.d >= 8), MINP = [];
for (let t = 0; t < T0; t++) { const y = melange(Y); let m = 1; for (const o of ROWA) { const p = compte(o.v, I.tous, y).p; if (p < m) m = p; } MINP.push(m); }
ROWA.sort((x, y) => x.ta.p - y.ta.p); ROWA.forEach(o => { o.pfw = MINP.filter(m => m <= o.ta.p).length / T0; });
dire('\n**Sur les ' + D.length + ' matchs réunis**, les lectures les plus fortes, avec la correction globale (part des tirages au hasard où la meilleure des ' + ROWA.length + ' lectures fait aussi bien) :\n');
ROWA.slice(0, 8).forEach(o => dire('- ' + o.k + alias(o) + ' : ' + txt(o.ta) + ', p = ' + o.ta.p.toFixed(3) + ', corrigée ' + o.pfw.toFixed(2) + ' · développement ' + o.td.a + '/' + (o.td.a + o.td.b) + ', jamais vus ' + o.tj.a + '/' + (o.tj.a + o.tj.b)));

// ── 4. trois comptes gradués (plus de symétries → plus de nuls ?)
dire('\n## 4. Trois comptes gradués\n');
const rang = a => { const s2 = a.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]), r = Array(a.length); let i = 0; while (i < s2.length) { let j = i; while (j + 1 < s2.length && s2[j + 1][0] === s2[i][0]) j++; for (let k = i; k <= j; k++) r[s2[k][1]] = (i + j) / 2; i = j + 1; } return r; };
const rho = (x, y) => { const a = rang(x), b = rang(y), n = a.length, ma = a.reduce((t, v) => t + v, 0) / n, mb = b.reduce((t, v) => t + v, 0) / n; let c = 0, va = 0, vb = 0; for (let i = 0; i < n; i++) { c += (a[i] - ma) * (b[i] - mb); va += (a[i] - ma) ** 2; vb += (b[i] - mb) ** 2; } return va && vb ? c / Math.sqrt(va * vb) : 0; };
const tend = (x, y) => { const r0 = rho(x, y); let k = 0; for (let t = 0; t < 2000; t++) if (rho(x, melange(y)) >= r0) k++; return [r0, k / 2000]; };
const CPT = { 'figures identiques dans les maisons symétriques (16 croisements × 3 paires)': d => CROIS.reduce((t, [x, y]) => t + PAIRES.filter(([i, j]) => d.T[x][i] === d.T[y][j]).length, 0),
  'croisements où deux sommes au moins sont égales (sur 16)': d => CROIS.filter(cr => COND['au moins deux sommes égales'](d.SC[nomCr(cr)])).length,
  'sommes identiques dans les deux thèmes (sur 3)': d => [0, 1, 2].filter(q => d.SC.Pb[q] === d.SC.Vb[q]).length };
const TEND = {};
for (const [lab, g] of Object.entries(CPT)) { const x = D.map(g), vals = [...new Set(x)].sort((a, b) => a - b); let cap = vals[vals.length - 1]; while (cap > vals[0] && x.filter(v => v >= cap).length < 8) cap = vals.filter(v => v < cap).pop();
  const bins = vals.filter(v => v <= cap).map(v => { const ix = I.tous.filter(i => v === cap ? x[i] >= cap : x[i] === v); return (v === cap && cap !== vals[vals.length - 1] ? '≥ ' : '') + v + ' → ' + nuls(ix) + '/' + ix.length; });
  const td = tend(I.dev.map(i => x[i]), I.dev.map(i => Y[i])), tj = tend(I.jv.map(i => x[i]), I.jv.map(i => Y[i])); TEND[lab] = { td, tj };
  dire('**' + lab + '** — nuls par valeur (213 matchs) : ' + bins.join(' · ') + '. Tendance : développement ρ = ' + td[0].toFixed(2) + ' (p = ' + td[1].toFixed(2) + '), jamais vus ρ = ' + tj[0].toFixed(2) + ' (p = ' + tj[1].toFixed(2) + ') : '
    + (td[1] < 0.05 && tj[1] < 0.1 ? 'la tendance tient sur les deux lots.' : td[1] < 0.05 ? 'elle se voit sur le développement mais pas sur les jamais vus.' : td[0] > 0 && tj[0] > 0 ? 'même sens sur les deux lots, trop faible pour conclure.' : 'pas de tendance.') + '\n'); }
const TENDOK = Object.keys(TEND).filter(k => TEND[k].td[1] < 0.05 && TEND[k].tj[1] < 0.1);

// ── 5. ce que cela ajoute au moteur : nuls parmi les victoires qu'il annonce (ceux qu'il manque) et parmi les égalités qu'il annonce ; changer une victoire annoncée
// en égalité gagne un match quand c'est un nul et en perd un quand la victoire était juste : on compte la différence sur chaque lot
dire('## 5. Avec le moteur\n');
const EG = I.tous.filter(i => D[i].moteur === 'N'), VIC = I.tous.filter(i => D[i].moteur !== 'N'), fr = ix => nuls(ix) + '/' + ix.length + ' (' + pc(nuls(ix), ix.length) + ')';
dire('Le moteur annonce une égalité dans ' + EG.length + ' matchs, ' + nuls(EG) + ' nuls (' + pc(nuls(EG), EG.length) + ') ; une victoire dans ' + VIC.length + ' matchs, dont ' + nuls(VIC) + ' nuls qu\'il manque.\n');
const CAND = CONF.length ? CONF : ROWA.filter(o => sgn(o.ta) > 0).slice(0, 3), sg = n => (n > 0 ? '+' : '') + n;
dire((CONF.length ? 'Les lectures confirmées' : 'Aucune lecture confirmée ; à titre d\'examen, les trois plus fortes vers plus de nuls sur les matchs réunis') + ' :\n');
dire('| Lecture | Victoires annoncées avec : nuls · justes | Victoires annoncées sans : nuls | Égalités annoncées avec : nuls | Égalités annoncées sans : nuls | Ces victoires changées en égalité (développement / jamais vus) |'); dire('|---|---|---|---|---|---|');
const GAIN = CAND.map(o => { const v1 = VIC.filter(i => o.v[i]), v0 = VIC.filter(i => !o.v[i]), e1 = EG.filter(i => o.v[i]), e0 = EG.filter(i => !o.v[i]), g = lot => { const ix = v1.filter(i => D[i].lot === lot); return nuls(ix) - ix.filter(i => D[i].juste).length; };
  const gd = g('dev'), gj = g('jv'); dire('| ' + o.k + ' | ' + fr(v1) + ' · ' + pl(v1.filter(i => D[i].juste).length, 'juste', 'justes') + ' | ' + fr(v0) + ' | ' + fr(e1) + ' | ' + fr(e0) + ' | ' + sg(gd) + ' / ' + sg(gj) + ' |'); return { o, gd, gj }; });
const GAGNE = GAIN.filter(x => x.gd > 0 && x.gj > 0);
dire('\nChanger en égalité les victoires annoncées sous l\'une de ces lectures rapporterait des matchs sur les deux lots : ' + (GAGNE.length ? GAGNE.map(x => '« ' + x.o.k + ' » (' + sg(x.gd) + ' et ' + sg(x.gj) + ')').join(', ') : 'aucune') + '.');
if (CAND.length) { const o = CAND[0], e = lot => { const ix = EG.filter(i => o.v[i] && D[i].lot === lot), jx = EG.filter(i => !o.v[i] && D[i].lot === lot); return nuls(ix) + ' nuls sur ' + ix.length + ' contre ' + nuls(jx) + ' sur ' + jx.length; };
  dire('\nQuand le moteur annonce l\'égalité, avec « ' + o.k + ' » contre sans : développement ' + e('dev') + ' ; jamais vus ' + e('jv') + '.'); }
if (CAND.length) { const o = CAND[0], ix = I.tous.filter(i => o.v[i]);
  dire('\nLes matchs où « ' + o.k + ' » est vraie (' + ix.length + ') : ' + ix.map(i => (D[i].nom || D[i].t.join('-')) + ' ' + D[i].sc.join('-') + (D[i].nul ? ' (nul)' : '') + (D[i].lot === 'jv' ? ' [jamais vu]' : '')).join(' · ') + '.'); }

// ── conclusion : chaque phrase suit les chiffres
dire('\n## Conclusion\n');
const best = ROWA[0];
const GEL = 'validation/predictions-nul-m10m11-double-29-30-novembre.json', gele = fs.existsSync(path.join(R, GEL)), pf = o => o.pfw === undefined ? '—' : Math.round(100 * o.pfw) + ' %';
dire('- ' + (BON.length ? '**Tiennent sur les deux lots (conditions posées à l\'avance)** : ' + BON.map(([k]) => '« ' + k + ' »').join(', ') + '. À soumettre au propriétaire avant toute intégration.'
  : CONF.length ? '**Une piste trouvée sur le développement se retrouve sur les jamais vus** : ' + CONF.map(o => '« ' + o.k + ' » (développement ' + o.td.a + ' nuls sur ' + (o.td.a + o.td.b) + ', jamais vus ' + o.tj.a + ' sur ' + (o.tj.a + o.tj.b) + ', tous ' + o.ta.a + ' sur ' + (o.ta.a + o.ta.b) + ' : ' + pc(o.ta.a, o.ta.a + o.ta.b) + ' contre ' + pc(o.ta.c, o.ta.c + o.ta.d) + ')').join(', ')
    + '. Elle sort d\'un criblage de ' + ROWS.length + ' lectures : ' + (CONF.every(o => o.pfw !== undefined && o.pfw < 0.05) ? 'elle passe la correction globale.' : 'la correction globale lui laisse ' + CONF.map(pf).join(', ') + ' de chances d\'être du hasard. Ce n\'est pas une preuve : elle se juge sur des matchs à venir.')
  : '**Rien n\'est démontré pour le nul dans le thème double.** Aucune des dix conditions ne tient sur les deux lots, dans aucune des quatre couches, et aucune lecture du criblage n\'est confirmée sur les jamais vus.'));
if (CONF.length) dire('- ' + (gele ? 'Figée avant les matchs du 29 et du 30 novembre : ' + GEL + ' (outils/figer_nul_m10m11_double.js), à juger quand leurs résultats seront enregistrés.' : 'À figer avant les prochains matchs.'));
dire('- Criblage : ' + pl(SEL.length, 'lecture', 'lectures') + ' à p < 0,05 sur le développement pour ' + HMOY.toFixed(1) + ' attendues par hasard (autant ou plus dans ' + Math.round(100 * PSCAN) + ' % des tirages) ; ' + NQ + ' après correction pour tests multiples. Sur les ' + D.length + ' matchs réunis, la meilleure lecture (« ' + best.k + ' », p = ' + best.ta.p.toFixed(3) + ') a une probabilité corrigée de ' + Math.round(100 * best.pfw) + ' %' + (best.pfw < 0.05 ? ' : elle dépasse le hasard.' : ' : le hasard fait aussi bien dans ' + Math.round(100 * best.pfw) + ' % des tirages.'));
dire('- Comptes gradués : ' + (TENDOK.length ? 'tendance sur les deux lots pour ' + TENDOK.map(k => '« ' + k + ' »').join(', ') + '.' : 'aucune tendance qui tienne sur les deux lots.'));
{ const obs = ROWA.filter(o => sgn(o.ta) > 0 && o.sd > 0 && o.sj > 0).slice(0, 3);
  dire('- ' + (obs.length ? 'En observation seulement (même sens sur les deux lots, non prouvé) : ' + obs.map(o => '« ' + o.k + ' » (' + o.ta.a + ' nuls sur ' + (o.ta.a + o.ta.b) + ', ' + pc(o.ta.a, o.ta.a + o.ta.b) + ' contre ' + pc(o.ta.c, o.ta.c + o.ta.d) + ')').join(', ') + '.' : 'Aucune lecture ne va vers plus de nuls sur les deux lots.')); }
dire('- ' + (BON.length || CONF.length || GAGNE.length ? 'Rien n\'entre au moteur sans la décision du propriétaire ; rien n\'y est intégré.' : 'Rien n\'est intégré au moteur : une règle n\'y entre que si elle tient sur les deux lots.'));
fs.writeFileSync(path.join(V, 'ETUDE-NUL-SOMME-SYMETRIQUE.md'), out.join('\n') + '\n');
