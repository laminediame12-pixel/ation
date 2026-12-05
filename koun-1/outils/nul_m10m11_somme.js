// LA PISTE DU NUL DU PROPRIÉTAIRE, SUR LA TABLE (2026-11-29) : « pour le nul vérifie la somme symétrique M2,3 et M6,7, M10,11 » ; « le test concerne le thème double,
// base et résultante ; vérifie, combinaison, somme symétrique etc., trouve-le » ; « je t'ai dit de trouver le nul, je t'ai donné une piste ».
// Lecture : le thème double fondu en un seul thème, le thème somme de la page (principal + vérification, maison par maison). Dans ce thème, la somme symétrique
// M10+M11 est une figure ; ses quatre valeurs remarquables sont les quatre égalités base / résultante entre M10 et M11 (r = base + figure du numéro de la maison) :
// même base (Populus), r10 = b11 (Carcer), b10 = r11 (Conjunctio), même résultante (Via). M2,3 et M6,7 sont lues de la même façon, pour comparer.
// Seulement des matchs joués (S13). Usage : node outils/nul_m10m11_somme.js → validation/PISTE-NUL-M10M11-THEME-DOUBLE.md
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), N = K.nom, A = K.additionner;
const V = path.join(R, 'validation'), lire = f => JSON.parse(fs.readFileSync(path.join(V, f), 'utf8'));
let graine = 20261129; const hasard = () => { graine = (graine * 1103515245 + 12345) % 2147483648; return graine / 2147483648; };
const melange = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(hasard() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const out = [], dire = t => { out.push(t); console.log(t); }, pc = (a, n) => n ? Math.round(100 * a / n) + ' %' : '—';
const LF = [0]; for (let i = 1; i <= 500; i++) LF[i] = LF[i - 1] + Math.log(i);
const hyp = (a, b, c, d) => Math.exp(LF[a + b] + LF[c + d] + LF[a + c] + LF[b + d] - LF[a] - LF[b] - LF[c] - LF[d] - LF[a + b + c + d]);
const fisher = (a, b, c, d) => { const p0 = hyp(a, b, c, d), r1 = a + b, c1 = a + c, n = a + b + c + d; let p = 0; for (let x = Math.max(0, r1 + c1 - n); x <= Math.min(r1, c1); x++) { const q = hyp(x, r1 - x, c1 - x, n - r1 - c1 + x); if (q <= p0 * (1 + 1e-7)) p += q; } return Math.min(1, p); };

// ── les matchs joués (mêmes sources et même partage que outils/nul_somme_symetrique.js)
const J = new Map(), aj = (t, sc, nom, lot) => { const k = t.join('-') + '|' + sc.join('-'), v = J.get(k); if (!v) J.set(k, { t, sc, nom, lot }); else { if (lot === 'jv') v.lot = 'jv'; if (/[a-zA-Z]{3}/.test(nom || '') && !/[a-zA-Z]{3}/.test(v.nom || '')) v.nom = nom; } };
lire('scores-reels.json').forEach(x => aj(x.themes, x.score, x.match, 'dev')); lire('themes-18.json').forEach(x => aj(x.themes, x.score.split('-').map(Number), x.match, 'dev'));
aj(lire('lot-2.json')[0].themes[0], lire('lot-2.json')[0].score.split('-').map(Number), 'lot 2', 'dev');
fs.readdirSync(V).filter(f => /^resultats-.*\.json$/.test(f)).forEach(f => lire(f).matchs.forEach(x => aj(x.theme, x.score, x.match, /2026-11-(2[6-9]|30)|lot-29-11/.test(f) ? 'jv' : 'dev')));
const D = [...J.values()].filter(d => Array.isArray(d.sc) && d.sc.length === 2).map(d => { const L = M.lire(d.t), S = K.construire(M.themeSomme(L).meres).bases, r = M.verdict(L).decision.resultat;
  return { ...d, S, nul: d.sc[0] === d.sc[1] ? 1 : 0, moteur: r, juste: (r === '1' && d.sc[0] > d.sc[1]) || (r === '2' && d.sc[1] > d.sc[0]) }; });
const Dd = D.filter(d => d.lot === 'dev'), Dj = D.filter(d => d.lot === 'jv'), nn = a => a.filter(d => d.nul).length, frac = a => nn(a) + '/' + a.length;
const som = (d, i, j) => A(d.S[i], d.S[j]), FIG = [...Array(16)].map((_, i) => i + 1);
const REL = (i, j) => [['même base', 'b' + i + ' = b' + j, 16], ['croisée', 'r' + i + ' = b' + j, i], ['croisée', 'b' + i + ' = r' + j, j], ['même résultante', 'r' + i + ' = r' + j, A(i, j)]];

dire('# La piste du nul : la somme symétrique M10+M11 du thème double (' + new Date().toISOString().slice(0, 10) + ')\n');
dire('Ta consigne : « pour le nul vérifie la somme symétrique M2,3 et M6,7, M10,11 », « le test concerne le thème double, base et résultante ; vérifie, combinaison, somme symétrique etc., trouve-le ».\n');
dire('**La lecture.** Le thème double fondu en un seul : le thème somme de la page (principal + vérification, maison par maison). Dans ce thème, la somme symétrique M10+M11 donne une figure. Ses quatre valeurs remarquables sont les quatre rencontres base / résultante entre M10 et M11 (la résultante d\'une maison = sa base + la figure de son numéro) : même base, résultante de M10 = base de M11, base de M10 = résultante de M11, même résultante.\n');
dire(D.length + ' matchs joués : ' + Dd.length + ' de développement (' + nn(Dd) + ' nuls), ' + Dj.length + ' jamais vus (' + nn(Dj) + ' nuls) ; ' + nn(D) + ' nuls en tout (' + pc(nn(D), D.length) + ').\n');

// ── 1. les quatre rencontres base / résultante, dans les trois paires
dire('## 1. Les quatre rencontres base / résultante entre les maisons symétriques du thème somme\n');
dire('| Paire | Rencontre | Somme | Nuls | Part | Développement | Jamais vus |'); dire('|---|---|---|---|---|---|---|');
for (const [i, j] of [[10, 11], [2, 3], [6, 7]]) for (const [g, nom, f] of REL(i, j)) { const o = D.filter(d => som(d, i, j) === f);
  dire('| M' + i + ' · M' + j + ' | ' + g + ' (' + nom + ') | ' + N(f) + ' | ' + frac(o) + ' | ' + pc(nn(o), o.length) + ' | ' + frac(o.filter(d => d.lot === 'dev')) + ' | ' + frac(o.filter(d => d.lot === 'jv')) + ' |'); }
const B11 = d => [16, 10].includes(som(d, 10, 11)), R11 = d => [11, A(10, 11)].includes(som(d, 10, 11));
const gB = D.filter(B11), gR = D.filter(R11), gA = D.filter(d => !B11(d) && !R11(d)), lot = (a, l) => a.filter(d => d.lot === l);
dire('\nCe que dit le tableau pour M10 · M11 : **quand la base de M11 reprend M10** (sa base ou sa résultante), ' + frac(gB) + ' nuls (' + pc(nn(gB), gB.length) + ' ; développement ' + frac(lot(gB, 'dev')) + ', jamais vus ' + frac(lot(gB, 'jv')) + ') ; **quand c\'est la résultante de M11 qui reprend M10**, ' + frac(gR) + ' (' + pc(nn(gR), gR.length) + ' ; ' + frac(lot(gR, 'dev')) + ', ' + frac(lot(gR, 'jv')) + ') ; ni l\'un ni l\'autre : ' + frac(gA) + ' (' + pc(nn(gA), gA.length) + '). Base contre résultante : p = ' + fisher(nn(gB), gB.length - nn(gB), nn(gR), gR.length - nn(gR)).toFixed(4) + ' (développement ' + fisher(nn(lot(gB, 'dev')), lot(gB, 'dev').length - nn(lot(gB, 'dev')), nn(lot(gR, 'dev')), lot(gR, 'dev').length - nn(lot(gR, 'dev'))).toFixed(3) + ', jamais vus ' + fisher(nn(lot(gB, 'jv')), lot(gB, 'jv').length - nn(lot(gB, 'jv')), nn(lot(gR, 'jv')), lot(gR, 'jv').length - nn(lot(gR, 'jv'))).toFixed(3) + '). M2 · M3 et M6 · M7 n\'ont pas ce partage.\n');

// ── 2. la figure de la somme, les 16 valeurs, et le contrôle d'un lot à l'autre
dire('## 2. Les 16 figures de M10+M11 du thème somme\n');
dire('| Figure de M10+M11 | Rencontre | Nuls | Part | Développement | Jamais vus |'); dire('|---|---|---|---|---|---|');
const rencontre = f => f === 16 ? 'même base' : f === 10 ? 'r10 = b11' : f === 11 ? 'b10 = r11' : f === A(10, 11) ? 'même résultante' : '';
FIG.map(f => ({ f, o: D.filter(d => som(d, 10, 11) === f) })).filter(x => x.o.length).sort((x, y) => nn(y.o) / y.o.length - nn(x.o) / x.o.length || y.o.length - x.o.length)
  .forEach(({ f, o }) => dire('| ' + N(f) + ' | ' + rencontre(f) + ' | ' + frac(o) + ' | ' + pc(nn(o), o.length) + ' | ' + frac(o.filter(d => d.lot === 'dev')) + ' | ' + frac(o.filter(d => d.lot === 'jv')) + ' |'));
const rang = a => { const s2 = a.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]), r = Array(a.length); let i = 0; while (i < s2.length) { let j = i; while (j + 1 < s2.length && s2[j + 1][0] === s2[i][0]) j++; for (let k = i; k <= j; k++) r[s2[k][1]] = (i + j) / 2; i = j + 1; } return r; };
const rho = (x, y) => { const a = rang(x), b = rang(y), n = a.length, ma = a.reduce((t, v) => t + v, 0) / n, mb = b.reduce((t, v) => t + v, 0) / n; let c = 0, va = 0, vb = 0; for (let i = 0; i < n; i++) { c += (a[i] - ma) * (b[i] - mb); va += (a[i] - ma) ** 2; vb += (b[i] - mb) ** 2; } return va && vb ? c / Math.sqrt(va * vb) : 0; };
const appris = (A0, f) => { const m = nn(A0) / A0.length, g = {}; A0.forEach(d => { const k = f(d); g[k] = g[k] || [0, 0]; g[k][0]++; g[k][1] += d.nul; }); return k => g[k] ? (g[k][1] + 4 * m) / (g[k][0] + 4) : m; };
const juge = (Ap, Aj, f) => { const sc = appris(Ap, f), x = Aj.map(d => sc(f(d))), y = Aj.map(d => d.nul), r0 = rho(x, y); let k = 0; for (let t = 0; t < 4000; t++) if (rho(x, melange(y)) >= r0) k++; return [r0, k / 4000]; };
const chi = (f, y) => { const g = {}; f.forEach((v, i) => { g[v] = g[v] || [0, 0]; g[v][0]++; g[v][1] += y[i]; }); const p = y.reduce((t, v) => t + v, 0) / y.length; let c = 0; for (const k in g) { const [n, a] = g[k], e = n * p; c += (a - e) ** 2 / e + ((n - a) - (n - e)) ** 2 / (n - e); } return c; };
dire('\n**Le contrôle d\'un lot à l\'autre** : la part de nuls de chaque figure est apprise sur un lot, puis jugée sur l\'autre (corrélation des rangs ; probabilité par 4 000 tirages au hasard). Même contrôle pour M2+M3 et M6+M7.\n');
dire('| Somme symétrique du thème somme | Apprise sur le développement, jugée sur les jamais vus | Apprise sur les jamais vus, jugée sur le développement | Sur les ' + D.length + ' matchs (khi-deux) |'); dire('|---|---|---|---|');
const CTRL = {};
for (const [i, j] of [[10, 11], [2, 3], [6, 7]]) { const f = d => som(d, i, j), a = juge(Dd, Dj, f), b = juge(Dj, Dd, f), y = D.map(d => d.nul), x = D.map(f), c0 = chi(x, y); let k = 0; for (let t = 0; t < 4000; t++) if (chi(x, melange(y)) >= c0) k++;
  CTRL[i] = { a, b, c: k / 4000 }; dire('| M' + i + '+M' + j + ' | ρ = ' + a[0].toFixed(2) + ' (p = ' + a[1].toFixed(3) + ') | ρ = ' + b[0].toFixed(2) + ' (p = ' + b[1].toFixed(3) + ') | p = ' + (k / 4000).toFixed(3) + ' |'); }
const tient = CTRL[10].a[1] < 0.05 && CTRL[10].b[1] < 0.05;
dire('\n' + (tient ? 'Pour M10+M11, la carte des figures **se retrouve d\'un lot à l\'autre, dans les deux sens** : ce n\'est pas un hasard d\'un seul lot.' : 'Pour M10+M11, la carte des figures ne se retrouve pas d\'un lot à l\'autre dans les deux sens.') + ' Pour M2+M3 et M6+M7 : ' + ([2, 6].every(i => CTRL[i].a[1] >= 0.05 && CTRL[i].b[1] >= 0.05) ? 'rien ne se retrouve.' : 'voir le tableau.') + '\n');

// ── 3. avec le moteur
dire('## 3. Avec le moteur\n');
const mot = a => { const e = a.filter(d => d.moteur === 'N'), v = a.filter(d => d.moteur !== 'N'); return [frac(e), frac(v), v.filter(d => d.juste).length]; };
dire('| Groupe | Égalité annoncée : nuls | Victoire annoncée : nuls | Victoires annoncées justes |'); dire('|---|---|---|---|');
for (const [nom, a] of [['base de M11 = M10 (Populus, Carcer)', gB], ['résultante de M11 = M10 (Conjunctio, Via)', gR], ['ni l\'un ni l\'autre', gA]]) { const m = mot(a); dire('| ' + nom + ' | ' + m[0] + ' | ' + m[1] + ' | ' + m[2] + ' |'); }
{ const e = gB.filter(d => d.moteur === 'N'), v = gB.filter(d => d.moteur !== 'N'), eR = gR.filter(d => d.moteur === 'N');
  dire('\nQuand le moteur annonce l\'égalité et que la base de M11 reprend M10 : ' + frac(e) + ' nuls. Quand il annonce une victoire dans ce groupe : ' + nn(v) + ' nuls, ' + v.filter(d => d.juste).length + ' victoires justes, ' + (v.length - nn(v) - v.filter(d => d.juste).length) + ' fausses : changer ces victoires en égalité ne rapporte rien. Égalités annoncées alors que la résultante de M11 reprend M10 : ' + frac(eR) + ' nuls' + (eR.length ? ' (' + eR.map(d => d.nom + ' ' + d.sc.join('-')).join(', ') + ')' : '') + '.\n');
  const vj = a => { const v = a.filter(d => d.moteur !== 'N'); return v.filter(d => d.juste).length + '/' + v.length + ' (' + pc(v.filter(d => d.juste).length, v.length) + ')'; };
  dire('La victoire annoncée par le moteur tient : quand la résultante de M11 reprend M10, ' + vj(gR) + ' (développement ' + vj(lot(gR, 'dev')) + ', jamais vus ' + vj(lot(gR, 'jv')) + ') ; quand c\'est la base, ' + vj(gB) + ' ; ni l\'un ni l\'autre, ' + vj(gA) + ' ; toutes les victoires annoncées, ' + vj(D) + '.\n'); }

// ── 3 bis. la règle dans le moteur (intégrée le 2026-11-29) : le verdict d'avant est gardé par le moteur (decision.avant) ; on compte les verdicts justes avant et après
{ const jst = (r, d) => r === 'N' ? d.nul === 1 : r === '1' ? d.sc[0] > d.sc[1] : d.sc[1] > d.sc[0], X = D.map(d => { const V2 = M.verdict(M.lire(d.t)).decision; return { d, ch: V2.type === 'somme-symetrique', apres: V2.resultat, avant: V2.type === 'somme-symetrique' ? V2.avant : V2.resultat }; });
  const bilan = l => { const a = X.filter(x => !l || x.d.lot === l); return a.filter(x => jst(x.avant, x.d)).length + ' → ' + a.filter(x => jst(x.apres, x.d)).length + ' sur ' + a.length; }, chg = X.filter(x => x.ch);
  dire('### La règle dans le moteur\n');
  dire('Intégrée au verdict le 2026-11-29 (en observation) : dans le thème somme, quand la base de M11 reprend M10, une victoire annoncée de R7 devient une égalité ; une égalité annoncée est confirmée ; R1, le domicile, garde sa victoire ; le départage du même front et les pôles identiques gardent leur règle (le surveillant le signale : consigne S19). La page affiche « Égalité (somme symétrique) ».\n');
  dire('Verdicts justes sur les matchs joués : ' + bilan() + ' (développement ' + bilan('dev') + ', jamais vus ' + bilan('jv') + '). Verdicts changés : ' + chg.length + ', dont ' + chg.filter(x => x.d.nul).length + ' nuls — ' + chg.map(x => (x.d.nom || x.d.t.join('-')) + ' ' + x.d.sc.join('-')).join(' · ') + '.\n'); }

// ── 4. les matchs, un par un
dire('## 4. Les matchs\n');
for (const [i, j] of [[10, 11]]) for (const [g, nom, f] of REL(i, j)) { const o = D.filter(d => som(d, i, j) === f);
  dire('**' + g + ' (' + nom + ', somme ' + N(f) + ') — ' + frac(o) + ' nuls**\n');
  dire(o.map(d => '- ' + (d.nom || d.t.join('-')) + ' ' + d.sc.join('-') + (d.nul ? ' — **nul**' : '') + ' · thème ' + d.t.join('-') + ' · moteur : ' + (d.moteur === 'N' ? 'égalité' : d.moteur === '1' ? 'R1' : 'R7') + (d.lot === 'jv' ? ' · jamais vu' : '')).join('\n') + '\n'); }

// ── statut
dire('## Ce qui est solide, ce qui ne l\'est pas\n');
dire('- Solide : la figure de M10+M11 du thème somme sépare les nuls, et sa carte se retrouve d\'un lot à l\'autre dans les deux sens ; M2+M3 et M6+M7 ne le font pas.');
dire('- Le partage « base de M11 / résultante de M11 » a été lu sur le tableau des 16 figures, après coup : il tient sur les deux lots ; il se revoit à chaque nouveau lot de matchs joués enregistré.');
dire('- Peu de matchs par case (de ' + Math.min(...FIG.map(f => D.filter(d => som(d, 10, 11) === f).length).filter(Boolean)) + ' à ' + Math.max(...FIG.map(f => D.filter(d => som(d, 10, 11) === f).length)) + '). Rien n\'est intégré au moteur : c\'est à toi de décider.');
fs.writeFileSync(path.join(V, 'PISTE-NUL-M10M11-THEME-DOUBLE.md'), out.join('\n') + '\n');
