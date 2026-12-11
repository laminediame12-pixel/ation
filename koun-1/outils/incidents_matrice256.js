// ÉTUDE DES INCIDENTS (propriétaire, 2026-11-29 : « la partie incidents qu'on attaque maintenant pour tous les thèmes du système où il y a penalty ou rouge ;
// on va les exposer à notre matrice 256, examiner toutes les combinaisons possibles et les comparaisons entre tous les thèmes qui ont des incidents, avec les
// causes et la ou les confrontations nécessaires »).
// Données : tous les matchs joués du système dont le penalty ET le rouge sont connus (résultats, scores réels, incidents cherchés sur le web).
// 1. la matrice 256 : chaque thème occupe 16 cases (figure de base g × maison h → résultante g + h) ; 2. les 16 trajectoires (résultantes) ;
// 3. toutes les combinaisons de maisons (les 255 sommes) ; 4. la ressemblance entre thèmes ; 5. les confrontations entre les pôles (nécessaires ? suffisantes ?) ;
// 6. le camp de l'incident ; 7. la lecture d'incident actuelle du moteur. Contrôles : correction pour tests multiples (taux de fausses découvertes), permutations,
// et le même sens sur les matchs jamais vus (26 au 28 novembre). Usage : node outils/incidents_matrice256.js → validation/ETUDE-INCIDENTS-MATRICE-256.md
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), N = K.nom;
const V = path.join(R, 'validation'), lire = f => JSON.parse(fs.readFileSync(path.join(V, f), 'utf8')), mod = n => ((n - 1) % 16 + 16) % 16 + 1;
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
let graine = 20261129; const hasard = () => { graine = (graine * 1103515245 + 12345) % 2147483648; return graine / 2147483648; };
const melange = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(hasard() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// ── données : un match = thème + score ; incidents de toutes les sources (le premier renseigné l'emporte), lot « développement » ou « jamais vus »
const J = new Map(), aj = (t, sc, nom, pen, rouge, lot) => { const k = t.join('-') + '|' + sc.join('-'), v = J.get(k) || { t, sc, nom, pen: null, rouge: null, lot };
  if (/[a-zA-Z]{3}/.test(nom || '') && !/préciser/.test(nom)) v.nom = nom; if (v.pen === null && pen !== undefined) v.pen = pen; if (v.rouge === null && rouge !== undefined) v.rouge = rouge; if (lot === 'jv') v.lot = 'jv'; J.set(k, v); };
lire('scores-reels.json').forEach(x => aj(x.themes, x.score, x.match, x.penalty, x.rouge, 'dev'));
lire('themes-18.json').forEach(x => aj(x.themes, x.score.split('-').map(Number), x.match, x.penalty, x.rouge, 'dev'));
fs.readdirSync(V).filter(f => /^resultats-.*\.json$/.test(f)).forEach(f => lire(f).matchs.forEach(x => aj(x.theme, x.score, x.match, x.penalty, x.rouge, /2026-11-(2[6-9]|30)/.test(f) ? 'jv' : 'dev')));
const INC = new Map(); lire('incidents-2026-11.json').matchs.forEach(([n, pen, rouge]) => INC.set(norm(n), [pen, rouge]));
for (const v of J.values()) { const i = INC.get(norm(v.nom)); if (i) { if (v.pen === null) v.pen = i[0]; if (v.rouge === null) v.rouge = i[1]; } }
const connu = x => x !== null && x !== undefined && !/incertain/.test(String(x)), oui = x => connu(x) && !/^non/i.test(String(x));
const camp = x => !oui(x) ? null : /R1.*R7|les deux/.test(x) ? 'deux' : /^R1/.test(x) ? 'R1' : /^R7/.test(x) ? 'R7' : null;
const D = [...J.values()].filter(d => connu(d.pen) && connu(d.rouge)).map(d => { const L = M.lire(d.t), b = L.theme.bases;
  return { ...d, L, b, p: oui(d.pen) ? 1 : 0, r: oui(d.rouge) ? 1 : 0, i: oui(d.pen) || oui(d.rouge) ? 1 : 0, cp: camp(d.pen), cr: camp(d.rouge), cases: [...Array(16)].map((_, k) => [b[k + 1], k + 1]) }; });
const Dd = D.filter(d => d.lot === 'dev'), Dj = D.filter(d => d.lot === 'jv');
const out = [], dire = t => { out.push(t); console.log(t); }, pc = (a, n) => n ? Math.round(100 * a / n) + ' %' : '—', s = (A, k) => A.reduce((x, d) => x + d[k], 0);

// ── outils statistiques : test exact de Fisher (bilatéral), taux de fausses découvertes (Benjamini-Hochberg)
const LF = [0]; for (let i = 1; i <= 400; i++) LF[i] = LF[i - 1] + Math.log(i);
const hyp = (a, b, c, d) => Math.exp(LF[a + b] + LF[c + d] + LF[a + c] + LF[b + d] - LF[a] - LF[b] - LF[c] - LF[d] - LF[a + b + c + d]);
function fisher(a, b, c, d) { const p0 = hyp(a, b, c, d), r1 = a + b, c1 = a + c, n = a + b + c + d; let p = 0; for (let x = Math.max(0, r1 + c1 - n); x <= Math.min(r1, c1); x++) { const q = hyp(x, r1 - x, c1 - x, n - r1 - c1 + x); if (q <= p0 * (1 + 1e-7)) p += q; } return Math.min(1, p); }
const bh = ps => { const o = ps.map((p, i) => [p, i]).sort((x, y) => x[0] - y[0]), q = Array(ps.length); let m = 1; for (let k = o.length - 1; k >= 0; k--) { m = Math.min(m, o[k][0] * ps.length / (k + 1)); q[o[k][1]] = m; } return q; };
// une propriété (fonction du thème) contre un incident : présents / absents, Fisher, puis le sens sur développement et jamais vus
const tab = (A, f, y) => { let a = 0, b = 0, c = 0, d = 0; A.forEach(x => { const v = f(x); if (v && x[y]) a++; else if (v) b++; else if (x[y]) c++; else d++; }); return { a, b, c, d, p: fisher(a, b, c, d) }; };
const sens = (A, f, y) => { const t = tab(A, f, y); return t.a + t.b && t.c + t.d ? Math.sign(t.a / (t.a + t.b) - t.c / (t.c + t.d)) : 0; };

dire('# Les incidents exposés à la matrice 256 (' + new Date().toISOString().slice(0, 10) + ')\n');
dire('**Données** : ' + D.length + ' matchs joués dont on connaît le penalty et le rouge (' + Dd.length + ' de développement, ' + Dj.length + ' jamais vus, du 26 au 28 novembre). '
  + 'Avec un incident : ' + s(D, 'i') + ' (' + pc(s(D, 'i'), D.length) + ') · penalty : ' + s(D, 'p') + ' (' + pc(s(D, 'p'), D.length) + ') · rouge : ' + s(D, 'r') + ' (' + pc(s(D, 'r'), D.length) + '). '
  + 'Les autres matchs joués n\'ont pas d\'incident connu de façon complète et ne comptent pas. Un incident = un penalty sifflé (même manqué) ou un carton rouge pendant le temps réglementaire ; annulé par la VAR = pas d\'incident.\n');

// ── 1. la lecture actuelle du moteur (référence)
dire('## 1. Ce que le moteur lit aujourd\'hui (référence)\n');
{ const T = { rouge: {}, penalty: {} }, C = { rouge: [0, 0], penalty: [0, 0] };
  D.forEach(d => { const I = M.incidentVerdict(d.L);
    [['rouge', d.r, d.cr], ['penalty', d.p, d.cp]].forEach(([k, y, c]) => { const x = I[k], cle = k === 'rouge' ? (x.veto ? 'veto' : x.niveau) : x.niveau; T[k][cle] = T[k][cle] || [0, 0]; T[k][cle][0] += y; T[k][cle][1]++; if (c === 'R1' || c === 'R7') { C[k][1]++; if (c === x.camp) C[k][0]++; } }); });
  dire('- Rouge : ' + Object.entries(T.rouge).map(([k, v]) => k + ' ' + v[0] + '/' + v[1] + ' (' + pc(v[0], v[1]) + ')').join(' · ') + ' · camp juste ' + C.rouge[0] + '/' + C.rouge[1]);
  dire('- Penalty : ' + Object.entries(T.penalty).map(([k, v]) => k + ' ' + v[0] + '/' + v[1] + ' (' + pc(v[0], v[1]) + ')').join(' · ') + ' · camp juste ' + C.penalty[0] + '/' + C.penalty[1] + '\n'); }

// ── 2. la matrice 256 : chaque case (figure g en maison h)
dire('## 2. La matrice 256 : chaque case (figure de base g en maison h)\n');
const CAS = []; for (let g = 1; g <= 16; g++) for (let h = 1; h <= 16; h++) CAS.push([g, h]);
// sélection sur les 84 matchs de développement seulement ; les jamais vus servent de contrôle indépendant (même sens, au hasard une fois sur deux)
const repliq = (sel, yv) => { const ok = sel.filter(o => o.tj.a + o.tj.b >= 1 && o.tj.c + o.tj.d >= 1 && Math.sign(o.tj.a / (o.tj.a + o.tj.b) - o.tj.c / (o.tj.c + o.tj.d)) === o.sd); return ok; };
for (const [y, lab] of [['i', 'un incident'], ['r', 'un rouge'], ['p', 'un penalty']]) {
  const R0 = CAS.map(([g, h]) => { const f = x => x.b[h] === g, t = tab(Dd, f, y); return { g, h, n: t.a + t.b, k: t.a, p: t.p, sd: sens(Dd, f, y), td: t, tj: tab(Dj, f, y) }; }).filter(o => o.n >= 3);
  const q = bh(R0.map(o => o.p)); R0.forEach((o, i) => o.q = q[i]); R0.sort((a, b) => a.p - b.p);
  let hasardMoy = 0; const PERM = 200; for (let t = 0; t < PERM; t++) { const yy = melange(Dd.map(d => d[y])); hasardMoy += CAS.filter(([g, h]) => { let a = 0, b2 = 0, c = 0, d2 = 0; Dd.forEach((x, i) => { const v = x.b[h] === g; if (v && yy[i]) a++; else if (v) b2++; else if (yy[i]) c++; else d2++; }); return a + b2 >= 3 && fisher(a, b2, c, d2) < 0.05; }).length; }
  const sel = R0.filter(o => o.p < 0.05), tj = sel.filter(o => o.tj.a + o.tj.b >= 1), rp = repliq(sel);
  dire('- **' + lab + '** : ' + sel.length + ' cases à p < 0,05 sur les ' + Dd.length + ' matchs de développement (' + R0.length + ' cases occupées au moins 3 fois) ; le hasard en donne ' + (hasardMoy / PERM).toFixed(1) + ' ; après correction (10 %) : ' + R0.filter(o => o.q < 0.1).length + ' ; sur les jamais vus, ' + tj.length + ' de ces cases sont présentes et ' + rp.length + ' gardent le même sens (le hasard : la moitié).');
  sel.slice(0, 5).forEach(o => dire('  - ' + N(o.g) + ' en M' + o.h + ' (→ ' + N(K.additionner(o.g, o.h)) + ') : développement ' + o.k + ' sur ' + o.n + ' (' + pc(o.k, o.n) + ', moyenne ' + pc(s(Dd, y), Dd.length) + ', p = ' + o.p.toFixed(3) + ') · jamais vus ' + o.tj.a + ' sur ' + (o.tj.a + o.tj.b) + (o.tj.a + o.tj.b ? ' (moyenne ' + pc(s(Dj, y), Dj.length) + ')' : '')));
}
dire('');

// ── 3. les 16 trajectoires : nombre de cases du thème dont la résultante est X, et la résultante des maisons des pôles
dire('## 3. Les 16 trajectoires (résultante de chaque case)\n');
dire('| Trajectoire (résultante) | Cases par thème, avec incident | sans | p (permutation) | même sens sur les jamais vus |'); dire('|---|---|---|---|---|');
const permMoy = (A, f, y, T = 2000) => { const v = A.map(f), yy = A.map(d => d[y]), m = z => { let a = 0, na = 0, b = 0, nb = 0; v.forEach((x, i) => { if (z[i]) { a += x; na++; } else { b += x; nb++; } }); return (na ? a / na : 0) - (nb ? b / nb : 0); }, r0 = m(yy); let k = 0; for (let t = 0; t < T; t++) if (Math.abs(m(melange(yy))) >= Math.abs(r0)) k++; return { e: r0, p: k / T }; };
const TRA = []; for (let X = 1; X <= 16; X++) { const f = d => d.cases.filter(([g, h]) => h < 16 && K.additionner(g, h) === X).length, r = permMoy(D, f, 'i'), rj = permMoy(Dj, f, 'i', 1);
  const mi = D.filter(d => d.i), ms = D.filter(d => !d.i); TRA.push({ X, a: mi.reduce((x, d) => x + f(d), 0) / mi.length, b: ms.reduce((x, d) => x + f(d), 0) / ms.length, p: r.p, sj: Math.sign(rj.e) === Math.sign(r.e) }); }
TRA.sort((a, b) => a.p - b.p).forEach(o => dire('| ' + N(o.X) + ' | ' + o.a.toFixed(2) + ' | ' + o.b.toFixed(2) + ' | ' + o.p.toFixed(3) + ' | ' + (o.sj ? 'oui' : 'non') + ' |'));
dire('\nAvec 16 trajectoires, une ou deux à p < 0,05 viennent du hasard ; aucune n\'est retenue sans le même sens sur les matchs jamais vus.\n');

// ── 4. toutes les combinaisons de maisons : les 255 sommes, chacune avec sa figure
dire('## 4. Toutes les combinaisons de maisons (les 255 sommes possibles et leur figure)\n');
// les 255 sommes non constantes (la classe « toujours Populus », M1+M2+M9 par exemple, est écartée)
const ESSAIS = [...Array(24)].map(() => [1, 2, 3, 4].map(() => 1 + Math.floor(hasard() * 16))).map(t => K.construire(t).bases);
const CAT = (() => { const vu = new Map(); for (let m = 1; m < 65536 && vu.size < 255; m++) { const hs = []; for (let h = 1; h <= 16; h++) if ((m >> (h - 1)) & 1) hs.push(h); const mn = M.equivalences(hs).minimale, k = mn.join('-'); if (vu.has(k)) continue;
  if (ESSAIS.every(b => mn.map(h => b[h]).reduce(K.additionner) === 16)) continue; vu.set(k, mn); } return [...vu.values()]; })();
const somme = (d, hs) => hs.map(h => d.b[h]).reduce(K.additionner);
for (const [y, lab] of [['i', 'un incident'], ['r', 'un rouge'], ['p', 'un penalty']]) {
  const R0 = []; CAT.forEach(hs => { for (let F = 1; F <= 16; F++) { const f = d => somme(d, hs) === F, t = tab(Dd, f, y); if (t.a + t.b >= 5) R0.push({ hs, F, n: t.a + t.b, k: t.a, p: t.p, td: t, tj: tab(Dj, f, y), sd: sens(Dd, f, y) }); } });
  const q = bh(R0.map(o => o.p)); R0.forEach((o, i) => o.q = q[i]); R0.sort((a, b) => a.p - b.p);
  let hm = 0; const PERM = 30; for (let t = 0; t < PERM; t++) { const yy = melange(Dd.map(d => d[y])); let c = 0; CAT.forEach(hs => { const sm = Dd.map(d => somme(d, hs)); for (let F = 1; F <= 16; F++) { let a = 0, b2 = 0, cc = 0, d2 = 0; sm.forEach((x, i) => { const v = x === F; if (v && yy[i]) a++; else if (v) b2++; else if (yy[i]) cc++; else d2++; }); if (a + b2 >= 5 && fisher(a, b2, cc, d2) < 0.01) c++; } }); hm += c; }
  const sel = R0.filter(o => o.p < 0.01), tj = sel.filter(o => o.tj.a + o.tj.b >= 1), rp = repliq(sel);
  dire('- **' + lab + '** : ' + R0.length + ' couples (combinaison, figure) présents dans au moins 5 thèmes de développement ; ' + sel.length + ' à p < 0,01, le hasard en donne ' + (hm / PERM).toFixed(1) + ' ; après correction (10 %) : ' + R0.filter(o => o.q < 0.1).length + ' ; sur les jamais vus, ' + tj.length + ' sont présents et ' + rp.length + ' gardent le même sens (le hasard : la moitié).');
  sel.slice(0, 4).forEach(o => dire('  - M' + o.hs.join('+M') + ' = ' + N(o.F) + ' : développement ' + o.k + ' sur ' + o.n + ' (' + pc(o.k, o.n) + ', p = ' + o.p.toFixed(4) + ') · jamais vus ' + o.tj.a + ' sur ' + (o.tj.a + o.tj.b)));
}
dire('');

// ── 5. ressemblance entre thèmes : cases communes ; les thèmes à incident se ressemblent-ils entre eux ?
dire('## 5. Comparaison de tous les thèmes entre eux (cases communes de la matrice)\n');
const commun = (x, z) => { let c = 0; for (let h = 1; h <= 16; h++) if (x.b[h] === z.b[h]) c++; return c; };
const moyPaires = (A, y) => { let ii = 0, ni = 0, ss = 0, ns = 0, mx = 0, nm = 0; for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) { const c = commun(A[i], A[j]); if (A[i][y] && A[j][y]) { ii += c; ni++; } else if (!A[i][y] && !A[j][y]) { ss += c; ns++; } else { mx += c; nm++; } } return { ii: ii / ni, ss: ss / ns, mx: mx / nm }; };
for (const [y, lab] of [['i', 'incident'], ['r', 'rouge'], ['p', 'penalty']]) { const r0 = moyPaires(D, y); let k = 0; const T = 300, lab0 = D.map(d => d[y]);
  for (let t = 0; t < T; t++) { const yy = melange(lab0), A = D.map((d, i) => ({ b: d.b, [y]: yy[i] })), r = moyPaires(A, y); if (r.ii - r.mx >= r0.ii - r0.mx) k++; }
  // voisin le plus proche (cases communes) : prédit-il l'incident ?
  let ok = 0; D.forEach((d, i) => { let best = -1, v = []; D.forEach((z, j) => { if (i === j) return; const c = commun(d, z); if (c > best) { best = c; v = [z]; } else if (c === best) v.push(z); }); const pr = v.filter(z => z[y]).length / v.length >= 0.5 ? 1 : 0; if (pr === d[y]) ok++; });
  const base = Math.max(s(D, y), D.length - s(D, y));
  dire('- **' + lab + '** : cases communes entre deux thèmes à ' + lab + ' ' + r0.ii.toFixed(2) + ', entre deux thèmes sans ' + r0.ss.toFixed(2) + ', entre un avec et un sans ' + r0.mx.toFixed(2) + ' (hasard : p = ' + (k / T).toFixed(2) + ') · le thème le plus proche dit juste ' + ok + ' fois sur ' + D.length + ' (répondre toujours la même chose : ' + base + ').'); }
dire('');

// ── 6. les confrontations entre les pôles : nécessaires (présentes dans presque tous les incidents) ? propres aux incidents ?
dire('## 6. Les confrontations : causes nécessaires ou propres aux incidents\n');
const AT = { 0: 3, 1: 0, 3: 2, 2: 1 }, fz = g => (g - 1) % 4, pose = (d, f) => { for (let h = 1; h <= 16; h++) if (d.b[h] === f) return true; return false; };
const CONF = {
  'duel 1 (même boucle, fronts binômes)': d => M.duel(d.L).type === 1, 'duel 2 (même front)': d => M.duel(d.L).type === 2, 'duel 3 (boucles différentes)': d => M.duel(d.L).type === 3,
  'duel 3, R1 attaque R7': d => M.duel(d.L).type === 3 && M.duel(d.L).attaquant === 'R1', 'duel 3, R7 attaque R1': d => M.duel(d.L).type === 3 && M.duel(d.L).attaquant === 'R7',
  'R1 bloqué par son antagoniste': d => M.blocages(d.L, 'R1').length > 0, 'R7 bloqué par son antagoniste': d => M.blocages(d.L, 'R7').length > 0,
  'un pôle bloqué': d => M.blocages(d.L, 'R1').length + M.blocages(d.L, 'R7').length > 0, 'les deux pôles bloqués': d => M.blocages(d.L, 'R1').length > 0 && M.blocages(d.L, 'R7').length > 0,
  'antagoniste de R1 posé en base': d => pose(d, mod(d.L.R1.figure - 3)), 'antagoniste de R7 posé en base': d => pose(d, mod(d.L.R7.figure - 3)),
  'les pôles s\'attaquent directement (figure R7 = R1 − 3 ou l\'inverse)': d => d.L.R7.figure === mod(d.L.R1.figure - 3) || d.L.R1.figure === mod(d.L.R7.figure - 3),
  'au moins un arrêt (antagoniste ancré dans une maison)': d => M.arrets(d.L).nombre > 0, 'deux arrêts ou plus': d => M.arrets(d.L).nombre >= 2,
  'un arrêt relie les fronts des deux pôles': d => M.incident(d.L).liens.length > 0,
  'M16 porte la figure d\'un pôle (sentence)': d => d.b[16] === d.L.R1.figure || d.b[16] === d.L.R7.figure,
  'dragon : Rubeus ou Puer en M6 ou M12': d => [6, 12].some(h => d.b[h] === 7 || d.b[h] === 1), 'calme : Albus ou Puella en M9 ou M15': d => [9, 15].some(h => d.b[h] === 4 || d.b[h] === 14),
  'un pôle chez lui': d => d.b[d.L.R1.figure] === d.L.R1.figure || d.b[d.L.R7.figure] === d.L.R7.figure, 'Populus posé deux fois ou plus': d => d.cases.filter(([g]) => g === 16).length >= 2,
  'protecteur de R1 posé': d => pose(d, mod(d.L.R1.figure - 6)), 'protecteur de R7 posé': d => pose(d, mod(d.L.R7.figure - 6))
};
for (const [y, lab] of [['i', 'un incident'], ['r', 'un rouge'], ['p', 'un penalty']]) {
  const A = D.filter(d => d[y]), B = D.filter(d => !d[y]);
  dire('**' + lab[0].toUpperCase() + lab.slice(1) + '** (' + A.length + ' thèmes avec, ' + B.length + ' sans)\n');
  dire('| Confrontation | Présente avec ' + lab.split(' ')[1] + ' | Présente sans | Taux quand présente / absente | p | même sens dév. et jamais vus |'); dire('|---|---|---|---|---|---|');
  const rows = Object.entries(CONF).map(([k, f]) => { const t = tab(D, f, y), sd = sens(Dd, f, y), sj = sens(Dj, f, y); return { k, t, avec: A.filter(f).length, sans: B.filter(f).length, sd, sj }; }).sort((a, b) => a.t.p - b.t.p);
  const q = bh(rows.map(o => o.t.p)); rows.forEach((o, i) => o.q = q[i]);
  rows.forEach(o => dire('| ' + o.k + ' | ' + pc(o.avec, A.length) + ' | ' + pc(o.sans, B.length) + ' | ' + pc(o.t.a, o.t.a + o.t.b) + ' / ' + pc(o.t.c, o.t.c + o.t.d) + ' | ' + o.t.p.toFixed(3) + (o.q < 0.1 ? ' ✔' : '') + ' | ' + (o.sd && o.sd === o.sj ? 'oui' : 'non') + ' |'));
  const nec = rows.filter(o => o.avec >= 0.9 * A.length && o.sans < 0.75 * B.length);
  dire('\nNécessaire (présente dans au moins 9 incidents sur 10, et nettement moins souvent sans) : ' + (nec.length ? nec.map(o => o.k).join(' ; ') : 'aucune') + '. ✔ = tient après la correction pour tests multiples (10 %).\n'); }

// ── 6 bis. conditions nécessaires : au moins une de deux confrontations, présente dans 9 incidents sur 10 au moins (développement), contrôlée sur les jamais vus
dire('**Conditions nécessaires à deux confrontations** (l\'une ou l\'autre), choisies sur le développement : présentes dans au moins 9 incidents sur 10 et au plus 6 thèmes sans incident sur 10 ; contrôle sur les jamais vus.\n');
for (const [y, lab] of [['r', 'rouge'], ['p', 'penalty'], ['i', 'incident']]) { const ks = Object.keys(CONF), res = [];
  for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) { const f = d => CONF[ks[i]](d) || CONF[ks[j]](d), A = Dd.filter(d => d[y]), B = Dd.filter(d => !d[y]), na = A.filter(f).length / A.length, nb = B.filter(f).length / B.length;
    if (na >= 0.9 && nb <= 0.6) { const Aj = Dj.filter(d => d[y]), Bj = Dj.filter(d => !d[y]); res.push({ k: ks[i] + ' ou ' + ks[j], na, nb, ja: Aj.filter(f).length + '/' + Aj.length, jb: Bj.filter(f).length + '/' + Bj.length, ecart: na - nb }); } }
  res.sort((a, b) => b.ecart - a.ecart); dire('- **' + lab + '** : ' + (res.length ? res.slice(0, 4).map(o => o.k + ' — développement : ' + pc(Math.round(o.na * 100), 100) + ' des ' + lab + 's, ' + pc(Math.round(o.nb * 100), 100) + ' des autres ; jamais vus : ' + o.ja + ' des ' + lab + 's, ' + o.jb + ' des autres').join(' ; ') : 'aucune paire ne remplit les deux conditions')); }
dire('');

// ── 7. le camp : qui reçoit le rouge, qui obtient le penalty, selon la confrontation
dire('## 7. Le camp de l\'incident (un seul camp)\n');
for (const [k, lab, verbe] of [['cr', 'rouge', 'reçoit le rouge'], ['cp', 'penalty', 'obtient le penalty']]) {
  const A = D.filter(d => d[k] === 'R1' || d[k] === 'R7'); dire('**' + lab + '** : ' + A.length + ' incidents d\'un seul camp ; R1 ' + verbe + ' ' + A.filter(d => d[k] === 'R1').length + ' fois, R7 ' + A.filter(d => d[k] === 'R7').length + ' fois.');
  const lectures = {
    'l\'attaqué (duel 3)': d => { const x = M.duel(d.L); return x.type === 3 ? x.attaque : null; }, 'l\'attaquant (duel 3)': d => { const x = M.duel(d.L); return x.type === 3 ? x.attaquant : null; },
    'le seul pôle bloqué': d => { const a = M.blocages(d.L, 'R1').length > 0, c = M.blocages(d.L, 'R7').length > 0; return a !== c ? (a ? 'R1' : 'R7') : null; },
    'le seul pôle libre': d => { const a = M.blocages(d.L, 'R1').length > 0, c = M.blocages(d.L, 'R7').length > 0; return a !== c ? (a ? 'R7' : 'R1') : null; },
    'le pôle dont l\'antagoniste est posé (seul)': d => { const a = pose(d, mod(d.L.R1.figure - 3)), c = pose(d, mod(d.L.R7.figure - 3)); return a !== c ? (a ? 'R1' : 'R7') : null; },
    'le moteur (camp actuel)': d => M.incidentVerdict(d.L)[lab === 'rouge' ? 'rouge' : 'penalty'].camp };
  Object.entries(lectures).forEach(([n, f]) => { const S = A.filter(d => f(d)); dire('- ' + n + ' : ' + S.filter(d => f(d) === d[k]).length + ' justes sur ' + S.length + (S.length ? ' (' + pc(S.filter(d => f(d) === d[k]).length, S.length) + ')' : '')); });
  dire(''); }

// ── 8. tous les thèmes à incident, côte à côte
dire('## 8. Tous les thèmes à incident, côte à côte\n');
dire('| Match | Thème | Penalty | Rouge | Duel | Pôles (R1 · R7) | Bloqués | Arrêts | Lot |'); dire('|---|---|---|---|---|---|---|---|---|');
D.filter(d => d.i).sort((a, b) => (b.r - a.r) || (b.p - a.p)).forEach(d => { const x = M.duel(d.L), bl = ['R1', 'R7'].filter(p => M.blocages(d.L, p).length);
  dire('| ' + d.nom + ' ' + d.sc.join('-') + ' | ' + d.t.join('-') + ' | ' + (d.p ? d.pen : '—') + ' | ' + (d.r ? d.rouge : '—') + ' | ' + x.type + (x.type === 3 ? ' (' + x.sous + ')' : x.type === 2 ? ' (' + x.sous + ')' : '') + ' | ' + N(d.L.R1.figure) + ' · ' + N(d.L.R7.figure) + ' | ' + (bl.join(', ') || '—') + ' | ' + M.arrets(d.L).nombre + ' | ' + (d.lot === 'jv' ? 'jamais vu' : 'dév.') + ' |'); });
fs.writeFileSync(path.join(V, 'ETUDE-INCIDENTS-MATRICE-256.md'), out.join('\n') + '\n');

// ── page : la matrice 256 en carte de chaleur (rouge, penalty, incident), chaque case = thèmes avec l'incident / thèmes qui occupent la case
{ const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const carte = (y, lab) => { const base = s(D, y) / D.length; let t = '<table class="mx"><caption>' + lab + ' · moyenne ' + pc(s(D, y), D.length) + ' des ' + D.length + ' thèmes</caption><tr><th class="c">base ↓ · maison →</th>' + [...Array(16)].map((_, i) => '<th>M' + (i + 1) + '</th>').join('') + '</tr>';
    for (let g = 1; g <= 16; g++) { t += '<tr><th class="l">' + g + ' ' + N(g) + '</th>';
      for (let h = 1; h <= 16; h++) { const A = D.filter(d => d.b[h] === g), k = A.filter(d => d[y]).length, n = A.length;
        if (!n) { t += '<td class="v"></td>'; continue; } const ec = k / n - base, al = Math.min(1, Math.abs(ec) * 2.2) * Math.min(1, n / 4);
        t += '<td style="background:' + (ec > 0 ? 'rgba(220,38,38,' : 'rgba(37,99,235,') + al.toFixed(2) + ')" title="' + esc(N(g) + ' en M' + h + ' → ' + N(K.additionner(g, h)) + ' : ' + k + ' sur ' + n + ' thèmes') + '">' + k + '/' + n + '</td>'; }
      t += '</tr>'; } return t + '</table>'; };
  const liste = D.filter(d => d.i).map(d => '<tr><td>' + esc(d.nom + ' ' + d.sc.join('-')) + '</td><td>' + d.t.join('-') + '</td><td>' + (d.p ? '⚽ ' + esc(d.pen) : '—') + '</td><td>' + (d.r ? '🟥 ' + esc(d.rouge) : '—') + '</td><td>' + (d.lot === 'jv' ? 'jamais vu' : 'dév.') + '</td></tr>').join('');
  const css = ':root{--bg:#f6f7f9;--card:#fff;--tx:#111827;--mu:#6b7280;--ln:#e5e7eb}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#0b0f14;--card:#121821;--tx:#e5e7eb;--mu:#9ca3af;--ln:#243041}}:root[data-theme="dark"]{--bg:#0b0f14;--card:#121821;--tx:#e5e7eb;--mu:#9ca3af;--ln:#243041}'
    + '*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--tx);font:14px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}main{max-width:1100px;margin:0 auto;padding:16px}h1{font-size:20px;margin:4px 0}h2{font-size:16px;margin:20px 0 8px}p.s{color:var(--mu);margin:4px 0 10px}'
    + '.w{overflow-x:auto;background:var(--card);border:1px solid var(--ln);border-radius:12px;padding:8px;margin:8px 0}table.mx{border-collapse:collapse;font-size:11px;font-variant-numeric:tabular-nums}table.mx caption{text-align:left;font-weight:700;padding:4px}table.mx th,table.mx td{border:1px solid var(--ln);padding:3px 4px;text-align:center;white-space:nowrap}table.mx th.l{text-align:left}td.v{background:transparent}'
    + 'table.li{border-collapse:collapse;font-size:13px;width:100%}table.li td,table.li th{border-bottom:1px solid var(--ln);padding:4px 6px;text-align:left}';
  const html = '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Incidents et matrice 256</title><style>' + css + '</style></head><body><main>'
    + '<h1>Les incidents exposés à la matrice 256</h1><p class="s">' + D.length + ' matchs joués dont on connaît le penalty et le rouge (' + Dd.length + ' de développement, ' + Dj.length + ' jamais vus). Chaque thème occupe 16 cases : la figure de base (ligne) dans sa maison (colonne). Case : thèmes avec l\'incident / thèmes qui occupent la case. '
    + '<b style="color:#dc2626">Rouge</b> : plus d\'incidents que la moyenne, <b style="color:#2563eb">bleu</b> : moins (l\'intensité tient compte du nombre de thèmes). Aucune case ne tient après la correction pour tests multiples : la carte montre le hasard autant que la structure. Étude complète : validation/ETUDE-INCIDENTS-MATRICE-256.md · généré le ' + new Date().toISOString().slice(0, 10) + '.</p>'
    + '<h2>Rouge</h2><div class="w">' + carte('r', 'Carton rouge') + '</div><h2>Penalty</h2><div class="w">' + carte('p', 'Penalty') + '</div><h2>Un incident (penalty ou rouge)</h2><div class="w">' + carte('i', 'Penalty ou rouge') + '</div>'
    + '<h2>Les ' + s(D, 'i') + ' thèmes à incident</h2><div class="w"><table class="li"><tr><th>Match</th><th>Thème</th><th>Penalty</th><th>Rouge</th><th>Lot</th></tr>' + liste + '</table></div></main></body></html>';
  fs.writeFileSync(path.join(V, 'incidents-matrice-256.html'), html); }
