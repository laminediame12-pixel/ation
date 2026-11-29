// LE NUL ET LES SOMMES SYMÉTRIQUES (propriétaire, 2026-11-29 : « pour le nul vérifie la somme symétrique M2,3 et M6,7, M10,11 ; une vérification rigoureuse »).
// Les deux maisons du milieu de chaque rangée : S1 = M2 + M3 (mères), S2 = M6 + M7 (filles), S3 = M10 + M11 (nièces).
// Rigueur : 1) l'algèbre exacte sur les 65 536 thèmes (fréquence attendue de chaque condition) ; 2) des conditions posées AVANT de regarder les matchs,
// jugées sur les 126 matchs de développement puis contrôlées sur les 87 jamais vus (26 au 28 novembre) ; 3) un criblage complet, avec correction pour tests
// multiples et permutations ; 4) ce que la condition ajoute aux égalités que le moteur annonce déjà. Usage : node outils/nul_somme_symetrique.js
// → validation/ETUDE-NUL-SOMME-SYMETRIQUE.md
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), N = K.nom, A = K.additionner;
const V = path.join(R, 'validation'), lire = f => JSON.parse(fs.readFileSync(path.join(V, f), 'utf8'));
let graine = 20261129; const hasard = () => { graine = (graine * 1103515245 + 12345) % 2147483648; return graine / 2147483648; };
const melange = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(hasard() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const out = [], dire = t => { out.push(t); console.log(t); }, pc = (a, n) => n ? Math.round(100 * a / n) + ' %' : '—';
const sommes = b => [A(b[2], b[3]), A(b[6], b[7]), A(b[10], b[11])], lv = f => K.niveaux(f), NV = ['Feu', 'Air', 'Eau', 'Terre'];

// ── les conditions posées avant de regarder les matchs (S = [S1, S2, S3])
const COND = {
  'M2+M3 = M6+M7': S => S[0] === S[1], 'M6+M7 = M10+M11': S => S[1] === S[2], 'M2+M3 = M10+M11': S => S[0] === S[2],
  'les trois sommes égales': S => S[0] === S[1] && S[1] === S[2], 'au moins deux sommes égales': S => S[0] === S[1] || S[1] === S[2] || S[0] === S[2],
  'les trois sommes s\'annulent (S1 + S2 + S3 = Populus)': S => A(A(S[0], S[1]), S[2]) === 16,
  'une somme au moins vaut Populus (deux maisons symétriques identiques)': S => S.includes(16),
  'les trois sommes dans le même front': S => (S[0] - 1) % 4 === (S[1] - 1) % 4 && (S[1] - 1) % 4 === (S[2] - 1) % 4,
  'les trois sommes ont la même Terre': S => lv(S[0])[3] === lv(S[1])[3] && lv(S[1])[3] === lv(S[2])[3],
  'les trois sommes ont la Terre saturée': S => S.every(s => lv(s)[3] === 2) };

// ── 1. algèbre exacte
dire('# Le nul et les sommes symétriques M2+M3, M6+M7, M10+M11 (' + new Date().toISOString().slice(0, 10) + ')\n');
dire('Les deux maisons du milieu de chaque rangée : S1 = M2 + M3 (mères), S2 = M6 + M7 (filles), S3 = M10 + M11 (nièces).\n');
dire('## 1. Algèbre exacte (65 536 thèmes)\n');
const F65 = {}; Object.keys(COND).forEach(k => F65[k] = 0);
for (let a = 1; a <= 16; a++) for (let b = 1; b <= 16; b++) for (let c = 1; c <= 16; c++) for (let d = 1; d <= 16; d++) { const S = sommes(K.construire([a, b, c, d]).bases); for (const k in COND) if (COND[k](S)) F65[k]++; }
dire('Chaque somme prend les 16 figures, chacune dans 4 096 thèmes. M2+M3 et M6+M7 sont liées par la construction (les filles sont les lignes des mères) : elles sont égales une fois sur 8, deux fois plus souvent que par hasard.\n');
dire('| Condition | Thèmes (sur 65 536) | Part |'); dire('|---|---|---|');
for (const k in COND) dire('| ' + k + ' | ' + F65[k] + ' | ' + (F65[k] / 65536 * 100).toFixed(1).replace('.', ',') + ' % |');

// ── 2. les matchs joués
const J = new Map(), aj = (t, sc, nom, lot) => { const k = t.join('-') + '|' + sc.join('-'), v = J.get(k); if (!v) J.set(k, { t, sc, nom, lot }); else { if (lot === 'jv') v.lot = 'jv'; if (/[a-zA-Z]{3}/.test(nom || '') && !/[a-zA-Z]{3}/.test(v.nom || '')) v.nom = nom; } };
lire('scores-reels.json').forEach(x => aj(x.themes, x.score, x.match, 'dev')); lire('themes-18.json').forEach(x => aj(x.themes, x.score.split('-').map(Number), x.match, 'dev'));
aj(lire('lot-2.json')[0].themes[0], lire('lot-2.json')[0].score.split('-').map(Number), 'lot 2', 'dev');
fs.readdirSync(V).filter(f => /^resultats-.*\.json$/.test(f)).forEach(f => lire(f).matchs.forEach(x => aj(x.theme, x.score, x.match, /2026-11-(2[6-9]|30)/.test(f) ? 'jv' : 'dev')));
const D = [...J.values()].map(d => { const L = M.lire(d.t), V2 = M.verdict(L); return { ...d, S: sommes(L.theme.bases), nul: d.sc[0] === d.sc[1] ? 1 : 0, moteur: V2.decision.resultat }; });
const Dd = D.filter(d => d.lot === 'dev'), Dj = D.filter(d => d.lot === 'jv'), nuls = A0 => A0.filter(d => d.nul).length;
dire('\n## 2. Les matchs joués\n');
dire(D.length + ' matchs : ' + Dd.length + ' de développement (' + nuls(Dd) + ' nuls, ' + pc(nuls(Dd), Dd.length) + '), ' + Dj.length + ' jamais vus (' + nuls(Dj) + ' nuls, ' + pc(nuls(Dj), Dj.length) + ').\n');
const LF = [0]; for (let i = 1; i <= 500; i++) LF[i] = LF[i - 1] + Math.log(i);
const hyp = (a, b, c, d) => Math.exp(LF[a + b] + LF[c + d] + LF[a + c] + LF[b + d] - LF[a] - LF[b] - LF[c] - LF[d] - LF[a + b + c + d]);
const fisher = (a, b, c, d) => { const p0 = hyp(a, b, c, d), r1 = a + b, c1 = a + c, n = a + b + c + d; let p = 0; for (let x = Math.max(0, r1 + c1 - n); x <= Math.min(r1, c1); x++) { const q = hyp(x, r1 - x, c1 - x, n - r1 - c1 + x); if (q <= p0 * (1 + 1e-7)) p += q; } return Math.min(1, p); };
const tab = (A0, f) => { let a = 0, b = 0, c = 0, d = 0; A0.forEach(x => { const v = f(x.S); if (v && x.nul) a++; else if (v) b++; else if (x.nul) c++; else d++; }); return { a, b, c, d, p: fisher(a, b, c, d) }; };
const txt = t => t.a + '/' + (t.a + t.b) + ' (' + pc(t.a, t.a + t.b) + ') contre ' + t.c + '/' + (t.c + t.d) + ' (' + pc(t.c, t.c + t.d) + ')';
dire('### Les conditions posées avant de regarder les matchs\n');
dire('| Condition | Développement : nuls avec / sans | p | Jamais vus : nuls avec / sans | p | Même sens |'); dire('|---|---|---|---|---|---|');
const RES = {}; for (const [k, f] of Object.entries(COND)) { const td = tab(Dd, f), tj = tab(Dj, f), sd = Math.sign(td.a / (td.a + td.b || 1) - td.c / (td.c + td.d || 1)), sj = Math.sign(tj.a / (tj.a + tj.b || 1) - tj.c / (tj.c + tj.d || 1)); RES[k] = { td, tj, sd, sj };
  dire('| ' + k + ' | ' + txt(td) + ' | ' + td.p.toFixed(3) + ' | ' + txt(tj) + ' | ' + tj.p.toFixed(3) + ' | ' + (td.a + td.b && tj.a + tj.b ? (sd === sj && sd !== 0 ? 'oui' : 'non') : '—') + ' |'); }
const bon = Object.entries(RES).filter(([, r]) => r.td.p < 0.05 && r.sd > 0 && r.sj > 0 && r.tj.p < 0.1);
dire('\nConditions qui annoncent plus de nuls sur le développement (p < 0,05) ET sur les jamais vus (p < 0,1) : ' + (bon.length ? bon.map(([k]) => k).join(' ; ') : 'aucune') + '.\n');

// ── 3. criblage complet : chaque somme = une figure, chaque niveau saturé, niveaux égaux entre deux sommes ; correction et permutations
dire('### Criblage complet (toutes les lectures des trois sommes)\n');
const CR = {}; [0, 1, 2].forEach(i => { const lab = ['M2+M3', 'M6+M7', 'M10+M11'][i];
  for (let F = 1; F <= 16; F++) CR[lab + ' = ' + N(F)] = S => S[i] === F;
  for (let l = 0; l < 4; l++) CR[lab + ' : ' + NV[l] + ' saturé'] = S => lv(S[i])[l] === 2; });
[[0, 1], [1, 2], [0, 2]].forEach(([i, j]) => { for (let l = 0; l < 4; l++) CR[['M2+M3', 'M6+M7', 'M10+M11'][i] + ' et ' + ['M2+M3', 'M6+M7', 'M10+M11'][j] + ' : même ' + NV[l]] = S => lv(S[i])[l] === lv(S[j])[l]; });
CR['nombre de niveaux saturés des trois sommes ≥ 7'] = S => S.reduce((t, s) => t + lv(s).filter(v => v === 2).length, 0) >= 7;
CR['nombre de niveaux saturés des trois sommes ≤ 5'] = S => S.reduce((t, s) => t + lv(s).filter(v => v === 2).length, 0) <= 5;
const ks = Object.keys(CR), rows = ks.map(k => { const td = tab(Dd, CR[k]), tj = tab(Dj, CR[k]); return { k, td, tj }; }).filter(o => o.td.a + o.td.b >= 5);
const ps = rows.map(o => o.td.p), ordre = ps.map((p, i) => [p, i]).sort((x, y) => x[0] - y[0]); let m = 1; const q = Array(ps.length); for (let k = ordre.length - 1; k >= 0; k--) { m = Math.min(m, ordre[k][0] * ps.length / (k + 1)); q[ordre[k][1]] = m; }
rows.forEach((o, i) => o.q = q[i]); rows.sort((x, y) => x.td.p - y.td.p);
let hm = 0; const T = 300; for (let t = 0; t < T; t++) { const y = melange(Dd.map(d => d.nul)), P = Dd.map((d, i) => ({ S: d.S, nul: y[i] })); hm += ks.filter(k => { const r = tab(P, CR[k]); return r.a + r.b >= 5 && r.p < 0.05; }).length; }
const sel = rows.filter(o => o.td.p < 0.05), rep = sel.filter(o => { const sd = o.td.a / (o.td.a + o.td.b) - o.td.c / (o.td.c + o.td.d), sj = o.tj.a + o.tj.b && o.tj.c + o.tj.d ? o.tj.a / (o.tj.a + o.tj.b) - o.tj.c / (o.tj.c + o.tj.d) : 0; return Math.sign(sd) === Math.sign(sj) && sj !== 0; });
dire(rows.length + ' lectures présentes dans au moins 5 matchs de développement ; ' + sel.length + ' à p < 0,05 (le hasard en donne ' + (hm / T).toFixed(1) + ' en moyenne) ; après correction (taux de fausses découvertes 10 %) : ' + rows.filter(o => o.q < 0.1).length + ' ; sur les jamais vus, ' + rep.length + ' sur ' + sel.length + ' gardent le même sens (le hasard : la moitié).\n');
sel.slice(0, 8).forEach(o => dire('- ' + o.k + ' : développement ' + txt(o.td) + ', p = ' + o.td.p.toFixed(3) + ' · jamais vus ' + txt(o.tj)));

// ── 3 bis. les deux tendances, examinées de près : saturation des trois sommes (relation graduée, test de tendance par lot) et M2+M3 = M6+M7 sur tous les matchs
{ const satT = S => S.reduce((t, x) => t + lv(x).filter(v => v === 2).length, 0);
  dire('\n### Les deux tendances, de près\n');
  dire('**Niveaux saturés des trois sommes** (0 à 12) et part de nuls :\n');
  for (const [lab, A0] of [['développement', Dd], ['jamais vus', Dj], ['tous', D]]) { const g = {}; A0.forEach(d => { const k = Math.min(Math.max(satT(d.S), 4), 9); g[k] = g[k] || [0, 0]; g[k][1]++; g[k][0] += d.nul; }); dire('- ' + lab + ' : ' + Object.keys(g).sort((a, b) => a - b).map(k => (k == 4 ? '≤ 4' : k == 9 ? '≥ 9' : k) + ' → ' + g[k][0] + '/' + g[k][1]).join(' · ')); }
  const rang = a => { const s2 = a.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]), r = Array(a.length); let i = 0; while (i < s2.length) { let j = i; while (j + 1 < s2.length && s2[j + 1][0] === s2[i][0]) j++; for (let k = i; k <= j; k++) r[s2[k][1]] = (i + j) / 2; i = j + 1; } return r; };
  const rho = (x, y) => { const a = rang(x), b = rang(y), n = a.length, ma = a.reduce((t, v) => t + v, 0) / n, mb = b.reduce((t, v) => t + v, 0) / n; let c = 0, va = 0, vb = 0; for (let i = 0; i < n; i++) { c += (a[i] - ma) * (b[i] - mb); va += (a[i] - ma) ** 2; vb += (b[i] - mb) ** 2; } return c / Math.sqrt(va * vb); };
  const tend = A0 => { const x = A0.map(d => satT(d.S)), y = A0.map(d => d.nul), r0 = rho(x, y); let k = 0; for (let t = 0; t < 5000; t++) if (rho(x, melange(y)) >= r0) k++; return [r0, k / 5000]; };
  const td = tend(Dd), tj = tend(Dj); dire('\nTest de tendance (plus de saturation → plus de nuls) : développement ρ = ' + td[0].toFixed(2) + ' (p = ' + td[1].toFixed(2) + ') ; jamais vus ρ = ' + tj[0].toFixed(2) + ' (p = ' + tj[1].toFixed(2) + '). La relation n\'est pas régulière (creux à 6 niveaux) : le seuil de 7 sort du criblage, il n\'est pas démontré.');
  const f = d => d.S[0] === d.S[1], a = D.filter(d => f(d) && d.nul).length, b = D.filter(d => f(d) && !d.nul).length, c = D.filter(d => !f(d) && d.nul).length, e = D.filter(d => !f(d) && !d.nul).length;
  dire('\n**M2+M3 = M6+M7**, sur les ' + D.length + ' matchs : ' + a + ' nuls sur ' + (a + b) + ' (' + pc(a, a + b) + ') contre ' + c + ' sur ' + (c + e) + ' (' + pc(c, c + e) + ') ; p = ' + fisher(a, b, c, e).toFixed(2) + '. Même sens sur les deux lots, mais trop peu de matchs pour conclure.'); }

// ── 4. ce que cela ajoute au moteur : les égalités qu'il annonce, et les nuls qu'il manque
dire('\n## 3. Avec le moteur\n');
const eg = D.filter(d => d.moteur === 'N'), vic = D.filter(d => d.moteur !== 'N');
dire('- Le moteur annonce une égalité dans ' + eg.length + ' matchs, ' + nuls(eg) + ' nuls (' + pc(nuls(eg), eg.length) + ') ; une victoire dans ' + vic.length + ' matchs, dont ' + nuls(vic) + ' nuls qu\'il manque.');
for (const k of ['M2+M3 = M6+M7', 'au moins deux sommes égales', 'les trois sommes s\'annulent (S1 + S2 + S3 = Populus)', 'une somme au moins vaut Populus (deux maisons symétriques identiques)']) { const f = COND[k], v1 = vic.filter(d => f(d.S)), v0 = vic.filter(d => !f(d.S));
  dire('- Victoires annoncées et « ' + k + ' » : ' + nuls(v1) + ' nuls sur ' + v1.length + ' (' + pc(nuls(v1), v1.length) + ') ; sans : ' + nuls(v0) + ' sur ' + v0.length + ' (' + pc(nuls(v0), v0.length) + ').'); }
dire('\n## Conclusion\n');
dire('- Aucune lecture des sommes symétriques n\'annonce le nul de façon démontrée : rien ne tient sur les deux lots, rien ne passe la correction pour tests multiples, et le criblage complet donne autant de signaux que le hasard.');
dire('- Deux tendances vont dans le bon sens sans être prouvées : M2+M3 = M6+M7, et les trois sommes très saturées. Elles ne sont pas intégrées au moteur.');
fs.writeFileSync(path.join(V, 'ETUDE-NUL-SOMME-SYMETRIQUE.md'), out.join('\n') + '\n');
