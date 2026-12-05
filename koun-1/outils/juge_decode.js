// DÉCODAGE DU JUGE (M15) ET DES TÉMOINS (M13, M14) (propriétaire, 2026-12-05 : « Le nul, si tu parviens à comprendre la transformation du juge en
// ces figures (Via, Populus, Amissio, Aquisitio, Fortuna Major, Fortuna Minor, Conjunctio, Carcer) uniquement. Le pourquoi le juge admet seulement ces
// 8 figures pour en rejeter 8. Et aussi les témoins M13 et M14 : pourquoi ils arrivent toujours à donner deux figures dont la somme est toujours dans
// ces 8 figures admises. Décode ça, pas de façon basique. »)
// La grille : les quatre mères forment 16 points (mère × niveau) ; un niveau simple (1 point) vaut 1, double (2 points) vaut 0 ; l'addition est la
// comparaison niveau par niveau (égaux → double, différents → simple). Les filles sont la même grille lue par niveau (en colonnes).
// Sections : 0) les preuves (exactes, sur les 65 536 thèmes) ; 1) le thème donné, décodé ; 2) le nul selon le juge, sur les matchs joués ;
// 3) le juge et les cas de l'axe angulaire. Matchs joués seulement (S13 : outils/corpus.js). Note : validation/DECODAGE-JUGE.md.
// Usage : node outils/juge_decode.js [--theme=m1-m2-m3-m4]   (thème par défaut : 9-15-11-16)
const M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), C = require('./corpus.js'), ADD = K.additionner;
const THEME = ((process.argv.find(a => a.startsWith('--theme=')) || '--theme=9-15-11-16').slice(8)).split('-').map(Number);
const res = sc => sc[0] > sc[1] ? '1' : sc[0] < sc[1] ? '2' : 'N', fr = f => (f - 1) % 4, rel = (a, b) => ((fr(b) - fr(a)) % 4 + 4) % 4, LOTS = ['dev', 'jv', 'nouveau'];
const NIV = K.NIVEAUX, POP = K.numero('Populus'), ANG = [1, 4, 7, 10], nb = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const pt = (f, l) => K.niveaux(f)[l] === 1 ? 1 : 0, simples = f => [0, 1, 2, 3].reduce((s, l) => s + pt(f, l), 0), pair = f => simples(f) % 2 === 0;
const fig = bits => K.FIGURES.findIndex(F => F[1].join() === bits.map(x => x ? 1 : 2).join()) + 1;
const pc = (a, n) => n ? Math.round(100 * a / n) + ' %' : '—';
// Les six croisements : le point de la mère j au niveau k fait face au point de la mère k au niveau j ; chacun porte la figure simple aux niveaux j et k
const CROIS = []; for (let j = 0; j < 4; j++) for (let k = j + 1; k < 4; k++) CROIS.push({ j, k, figure: fig([0, 1, 2, 3].map(l => l === j || l === k ? 1 : 0)) });
// Les trois passages, niveau par niveau, des deux témoins au juge : 2+2 → 2 (plein), 1+2 → 1 (mixte), 1+1 → 2 (q : deux points simples deviennent un double)
const points = f => 8 - simples(f);
function passages(b) { let plein = 0, mixte = 0, q = 0; for (let l = 0; l < 4; l++) { const x = pt(b[13], l), y = pt(b[14], l); if (x && y) q++; else if (x || y) mixte++; else plein++; } return { plein, mixte, q }; }
function decoder(meres) { const A = meres.map(f => [0, 1, 2, 3].map(l => pt(f, l))), des = CROIS.filter(c => A[c.j][c.k] !== A[c.k][c.j]);
  return { A, des, juge: des.reduce((s, c) => ADD(s, c.figure), POP), lignes: A.map(r => r.reduce((s, v) => s ^ v, 0)), colonnes: [0, 1, 2, 3].map(l => A.reduce((s, r) => s ^ r[l], 0)) }; }

// 0. Les preuves
{ const ok = { m13: 0, m14: 0, meme: 0, pair: 0, somme: 0, diag: 0, croise: 0, m10: 0 }; let n = 0, nm10 = 0; const parJuge = {}, paires = new Set(), parQ = {};
  for (let x = 0; x < 65536; x++) { const m = [1 + (x & 15), 1 + ((x >> 4) & 15), 1 + ((x >> 8) & 15), 1 + ((x >> 12) & 15)], b = K.construire(m).bases, D = decoder(m); n++;
    if ([0, 1, 2, 3].every(l => pt(b[13], l) === D.colonnes[l])) ok.m13++;
    if ([0, 1, 2, 3].every(l => pt(b[14], l) === D.lignes[l])) ok.m14++;
    if (pair(b[13]) === pair(b[14])) ok.meme++; if (pair(b[15])) ok.pair++; if (D.juge === b[15]) ok.somme++;
    parJuge[K.nom(b[15])] = (parJuge[K.nom(b[15])] || 0) + 1; paires.add(b[13] + '-' + b[14]);
    // un point changé : sur la diagonale, le juge ne bouge pas ; sur un croisement, il bouge de la figure du croisement
    const j = x & 3, k = (x >> 2) & 3, chg = (mm, a, l) => { const v = K.niveaux(mm[a]); v[l] = 3 - v[l]; const c = mm.slice(); c[a] = K.FIGURES.findIndex(F => F[1].join() === v.join()) + 1; return c; };
    if (K.construire(chg(m, j, j)).bases[15] === b[15]) ok.diag++;
    if (j !== k) { const c = CROIS.find(c => (c.j === Math.min(j, k) && c.k === Math.max(j, k))); if (K.construire(chg(m, j, k)).bases[15] === ADD(b[15], c.figure)) ok.croise++; } else ok.croise++;
    // M10 garde son front du principal aux filles → le juge a l'Eau et la Terre égales
    const f = K.construire([5, 6, 7, 8].map(h => b[h])).bases; if (rel(b[10], f[10]) === 0) { nm10++; if (pt(b[15], 2) === pt(b[15], 3)) ok.m10++; }
    // les trois passages des témoins au juge, niveau par niveau ; niveaux mixtes toujours en nombre pair ; points : P15 = P13 + P14 − 8 + 2q
    const w = passages(b); if (w.mixte % 2 === 0) ok.mixte = (ok.mixte || 0) + 1; if (points(b[15]) === points(b[13]) + points(b[14]) - 8 + 2 * w.q) ok.points = (ok.points || 0) + 1;
    parQ[w.q] = (parQ[w.q] || 0) + 1; }
  console.log('0. Les preuves (exactes, ' + nb(n) + ' thèmes)');
  console.log('   M13 = parité de chaque fille, niveau par niveau (simple = fille impaire) : ' + nb(ok.m13) + ' ; M14 = parité de chaque mère : ' + nb(ok.m14));
  console.log('   M13 et M14 ont la même parité : ' + nb(ok.meme) + ' ; le juge est pair : ' + nb(ok.pair) + ' ; paires de témoins possibles : ' + paires.size + ' sur 256');
  console.log('   juge = somme des croisements en désaccord : ' + nb(ok.somme) + ' ; ' + Object.entries(parJuge).map(([k, v]) => k + ' ' + nb(v)).join(', '));
  console.log('   un point de la diagonale changé, le juge ne bouge pas : ' + nb(ok.diag) + ' ; un point d\'un croisement changé, le juge bouge de la figure du croisement : ' + nb(ok.croise));
  console.log('   croisements : ' + CROIS.map(c => NIV[c.k] + ' de M' + (c.j + 1) + ' / ' + NIV[c.j] + ' de M' + (c.k + 1) + ' → ' + K.nom(c.figure)).join(' ; '));
  console.log('   M10 garde son front du principal aux filles (' + nb(nm10) + ' thèmes) : le juge a l\'Eau et la Terre égales dans ' + nb(ok.m10));
  console.log('   passages des témoins au juge (2+2 → 2, 1+2 → 1, 1+1 → 2) : niveaux 1+2 en nombre pair ' + nb(ok.mixte) + ' ; points du juge = points de M13 + points de M14 − 8 + 2q ' + nb(ok.points)
    + ' (q = niveaux 1+1 → 2) ; ' + Object.entries(parQ).map(([k, v]) => 'q ' + k + ' : ' + nb(v)).join(', ')); }

// 1. Le thème donné
{ const D = decoder(THEME), b = K.construire(THEME).bases, f = [5, 6, 7, 8].map(h => b[h]);
  console.log('\n1. Le thème ' + THEME.join('-'));
  THEME.forEach((m, i) => console.log('   M' + (i + 1) + ' ' + K.nom(m).padEnd(15) + K.niveaux(m).join(' ') + '  ' + (pair(m) ? 'paire' : 'impaire').padEnd(9) + '· fille M' + (i + 5) + ' ' + K.nom(f[i]).padEnd(15) + K.niveaux(f[i]).join(' ') + '  ' + (pair(f[i]) ? 'paire' : 'impaire')));
  console.log('   M13 ' + K.nom(b[13]) + ' (parités des filles) · M14 ' + K.nom(b[14]) + ' (parités des mères) · juge ' + K.nom(b[15]));
  console.log('   croisements en désaccord : ' + (D.des.length ? D.des.map(c => NIV[c.k] + ' de M' + (c.j + 1) + ' / ' + NIV[c.j] + ' de M' + (c.k + 1) + ' → ' + K.nom(c.figure)).join(' ; ') : 'aucun') + ' · somme : ' + K.nom(D.juge));
  const w = passages(b); console.log('   passages des témoins au juge : ' + w.plein + ' plein (2+2), ' + w.mixte + ' mixte (1+2), q = ' + w.q + ' (1+1) · points : ' + points(b[13]) + ' + ' + points(b[14]) + ' − 8 + ' + 2 * w.q + ' = ' + points(b[15])); }

// Les matchs joués
const rows = C.matchs().map(d => { const L = M.lire(d.m), b = L.theme.bases, F = M.lire([5, 6, 7, 8].map(h => b[h])), V = M.lire(ANG.map(h => b[h])), VF = M.lire(ANG.map(h => F.theme.bases[h]));
  const signal = rel(L.R7.figure, F.R7.figure) === 3, axe = signal && (rel(V.R7.figure, VF.R7.figure) === 1 || rel(b[10], F.theme.bases[10]) === 0);
  return { d, lot: d.lot, o: res(d.sc), a: M.verdict(L).decision.resultat, juge: b[15], s: simples(b[15]), q: passages(b).q, signal, axe }; });
const juste = l => l.filter(x => x.o === x.a).length;
const conv = l => { let t = 0; const s = LOTS.map(x => { const v = l.filter(r => r.lot === x && r.a !== 'N'), g = nul(v) - juste(v); t += g; return x + ' ' + (g > 0 ? '+' : g < 0 ? '−' : '') + Math.abs(g); });
  return (t > 0 ? '+' : t < 0 ? '−' : '') + Math.abs(t) + ' (' + s.join(', ') + ')'; };
const tri = l => { const a = { 1: 0, N: 0, 2: 0 }; l.forEach(x => a[x.o]++); return a[1] + ' / ' + a.N + ' / ' + a[2]; }, nul = l => l.filter(x => x.o === 'N').length;
const parLot = l => LOTS.map(x => { const s = l.filter(r => r.lot === x); return x + ' ' + nul(s) + '/' + s.length + ' (' + pc(nul(s), s.length) + ')'; }).join(', ');
// 2. Le nul selon le juge
console.log('\n2. Le nul selon le nombre de rangs où la mère et la fille s\'opposent en parité (niveaux simples du juge)');
const CL = [[0, 'aucun (Populus)'], [2, 'deux (les six figures de croisement)'], [4, 'les quatre (Via)']];
CL.forEach(([k, t]) => { const a = rows.filter(r => r.s === k); console.log('   ' + t.padEnd(40) + String(a.length).padEnd(5) + tri(a).padEnd(16) + 'nuls ' + pc(nul(a), a.length).padEnd(6) + parLot(a)); });
{ const xs = rows.map(r => r.s / 2), ys = rows.map(r => r.o === 'N' ? 1 : 0), n = xs.length, mx = xs.reduce((s, v) => s + v, 0) / n, p = ys.reduce((s, v) => s + v, 0) / n;
  let T = 0, W = 0; xs.forEach((x, i) => { T += (x - mx) * ys[i]; W += (x - mx) ** 2; }); const z = T / Math.sqrt(p * (1 - p) * W);
  const erf = x => { const t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; };
  console.log('   la montée (test de tendance) : z = ' + z.toFixed(2).replace('.', ',') + ', p = ' + (1 - erf(Math.abs(z) / Math.SQRT2)).toFixed(3).replace('.', ',')); }
['dans le signal des filles', 'hors du signal'].forEach((t, i) => { const B = rows.filter(r => r.signal === (i === 0));
  console.log('   ' + t + ' : ' + CL.map(([k]) => { const a = B.filter(r => r.s === k); return nul(a) + '/' + a.length + ' (' + pc(nul(a), a.length) + ')'; }).join(' → ')); });
{ const V = rows.filter(r => r.s === 4), vic = V.filter(r => r.a !== 'N'); console.log('   juge Via : le moteur annonce ' + V.filter(r => r.a === 'N').length + ' égalités (' + V.filter(r => r.a === 'N' && r.o === 'N').length + ' justes) et ' + vic.length + ' victoires, dont ' + nul(vic) + ' nuls');
  const tv = rows.filter(r => r.a !== 'N'); console.log('   (sur tous les matchs, les victoires annoncées finissent en nul ' + nul(tv) + ' fois sur ' + tv.length + ', ' + pc(nul(tv), tv.length) + ')'); }
console.log('\n   le nul selon q (niveaux où les deux témoins sont simples : 1+1 → 2)');
[[0, 'q = 0'], [1, 'q = 1'], [2, 'q = 2'], [3, 'q = 3 ou 4']].forEach(([k, t]) => { const a = rows.filter(r => k === 3 ? r.q >= 3 : r.q === k);
  console.log('   ' + t.padEnd(12) + String(a.length).padEnd(5) + tri(a).padEnd(16) + 'nuls ' + pc(nul(a), a.length).padEnd(6) + parLot(a)); });
[['hors du signal des filles', false], ['dans le signal', true]].forEach(([t, s]) => { const B = rows.filter(r => r.signal === s), a = B.filter(r => r.q === 0), b = B.filter(r => r.q > 0);
  console.log('   ' + t + ' : q = 0 ' + tri(a) + ' (' + pc(nul(a), a.length) + ') · q > 0 ' + tri(b) + ' (' + pc(nul(b), b.length) + ') · q = 0 par lot : ' + parLot(a) + ' · q > 0 par lot : ' + parLot(b)); });
console.log('   règle « → nul » : q = 0 ' + conv(rows.filter(r => r.q === 0)) + ' · juge Via ' + conv(rows.filter(r => r.s === 4)) + ' · axe angulaire ' + conv(rows.filter(r => r.axe)));

// 3. Le juge et les cas de l'axe angulaire
console.log('\n3. Dans le signal des filles, part des cas de l\'axe angulaire selon le juge (exact, 65 536 thèmes)');
{ const T = {}; for (let x = 0; x < 65536; x++) { const m = [1 + (x & 15), 1 + ((x >> 4) & 15), 1 + ((x >> 8) & 15), 1 + ((x >> 12) & 15)], P = K.construire(m), b = P.bases, Fm = K.construire([5, 6, 7, 8].map(h => b[h])), f = Fm.bases;
    if (rel(K.poles(P).R7.figure, K.poles(Fm).R7.figure) !== 3) continue; const VA = K.poles(K.construire(ANG.map(h => b[h]))), VB = K.poles(K.construire(ANG.map(h => f[h])));
    const k = K.nom(b[15]); T[k] = T[k] || [0, 0]; T[k][0]++; if (rel(VA.R7.figure, VB.R7.figure) === 1 || rel(b[10], f[10]) === 0) T[k][1]++; }
  Object.entries(T).sort((a, b) => b[1][1] / b[1][0] - a[1][1] / a[1][0]).forEach(([k, v]) => console.log('   ' + k.padEnd(15) + 'signal ' + nb(v[0]).padEnd(7) + 'cas de l\'axe ' + nb(v[1]).padEnd(7) + pc(v[1], v[0]))); }
{ const S = rows.filter(r => r.signal); console.log('   sur les matchs joués, dans le signal : ' + CL.map(([k, t]) => { const a = S.filter(r => r.s === k); return 'juge à ' + k + ' niveaux simples : ' + a.filter(r => r.axe).length + ' cas de l\'axe sur ' + a.length; }).join(' ; ')); }
