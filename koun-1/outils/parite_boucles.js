// PARITÉ DES BOUCLES DANS LES 16 MAISONS (propriétaire, 2026-12-04) : « dans la circulation des boucles paire et impaire dans les 16 maisons, les résultantes
// prennent part pour les boucles selon les maisons paires et impaires : la boucle paire en maison impaire donne une figure résultante impaire, celle impaire en
// maison impaire donne paire. Vérifie les effets de cette parité », pour renforcer la décision du verdict dans l'analyse des duels R1 et R7.
// 1. La loi, sur les 65 536 thèmes et les 16 maisons.
// 2. Les résultantes de chaque boucle désignent-elles le vainqueur ? Cinq comptes fixés avant la mesure, sur les matchs joués (S13, outils/corpus.js).
// 3. Les maisons des pôles : R1 est dans la maison du numéro de M1, R7 six maisons plus loin ; les deux résultantes gardent leur boucle (maisons paires)
//    ou passent dans l'autre (maisons impaires). Fiabilité du verdict dans chaque cas, lot par lot, puis comparaison avec 51 découpages quelconques des
//    mêmes matchs (ce que le hasard donne).
// Boucle d'une figure = sa parité (impaire : fronts A et C ; paire : B et D). Maisons de la boucle impaire : M1, M3, …, M15 ; de la boucle paire : M2, …, M16.
// Usage : node outils/parite_boucles.js            → l'étude
//         node outils/parite_boucles.js --theme=a-b-c-d → lecture d'un thème
//         node outils/parite_boucles.js --figer   → gèle, pour les matchs de l'archive sans score, le verdict et la parité des maisons des pôles
//                                                    (validation/parite-boucles-figee-2026-12-04.json ; ne remplace pas un gel existant)
//         node outils/parite_boucles.js --juger   → juge le gel avec les scores connus de l'archive (koun.html, relancer outils/archive_koun.js avant)
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
const M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), C = require('./corpus.js');
const par = f => f % 2, NB = q => q ? 'impaire' : 'paire', pc = (a, b) => b ? Math.round(100 * a / b) + ' %' : '—', N = K.nom;
const GEL = path.join(R, 'validation/parite-boucles-figee-2026-12-04.json');
// Fisher exact bilatéral (tableau 2 × 2)
const lf = n => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
function fisher(a, b, c, d) {
  const n = a + b + c + d, r1 = a + b, c1 = a + c, lp = x => lf(r1) + lf(n - r1) + lf(c1) + lf(n - c1) - lf(n) - lf(x) - lf(r1 - x) - lf(c1 - x) - lf(n - r1 - c1 + x);
  const p0 = lp(a); let p = 0; for (let x = Math.max(0, c1 - (n - r1)); x <= Math.min(r1, c1); x++) { const q = lp(x); if (q <= p0 + 1e-9) p += Math.exp(q); } return Math.min(1, p);
}

// ── Lecture d'un thème : ce que font les résultantes pour chaque boucle, et pour chaque pôle.
function lecture(L) {
  const T = L.theme, res = h => (h < 16 ? T.resultantes[h] : T.bases[16]), o = {};
  const imp = [1, 3, 5, 7, 9, 11, 13, 15], pai = [2, 4, 6, 8, 10, 12, 14, 16];
  // échanges en maison impaire : une base paire y donne une résultante impaire (la boucle impaire gagne), une base impaire une résultante paire
  const versImpaire = imp.filter(h => par(T.bases[h]) === 0), versPaire = imp.filter(h => par(T.bases[h]) === 1);
  o.echanges = { versImpaire, versPaire, gagnante: versImpaire.length > versPaire.length ? 1 : versImpaire.length < versPaire.length ? 0 : null };
  // résultantes de chaque boucle (M1 à M15 : 15 maisons, jamais d'égalité) et dans les maisons de sa propre boucle (M16 comptée avec sa base)
  const nImp = [...Array(15)].map((_, i) => res(i + 1)).filter(f => par(f) === 1).length;
  o.resultantes = { impaire: nImp, paire: 15 - nImp, majoritaire: nImp >= 8 ? 1 : 0 };
  o.chezElle = { impaire: imp.filter(h => par(res(h)) === 1).length, paire: pai.filter(h => par(res(h)) === 0).length };
  const pole = p => { const c = L[p], q = par(c.figure), z = (c.figure - 1) % 4, fr = [1, 2, 3, 4].map(i => z + 4 * (i - 1) + 1);
    return { maison: c.maison, figure: c.figure, boucle: q, resultante: res(c.maison), garde: par(res(c.maison)) === q,
      front: fr.filter(h => par(res(h)) === q).length, chezElle: q ? o.chezElle.impaire : o.chezElle.paire }; };
  o.R1 = pole('R1'); o.R7 = pole('R7');
  o.maisonsPoles = par(o.R1.maison) ? 'impaires' : 'paires'; // R7 = R1 + 6 : même parité ; R1 = maison du numéro de M1
  return o;
}

// Comptes de parité qui désignent un pôle (R1, R7, ou personne), fixés avant la mesure : aucun seuil n'est réglé sur les matchs.
const INDICES = {
  majorite: { nom: 'boucle majoritaire des résultantes (M1–M15)', f: (o, d) => d.type !== 3 ? null : o.R1.boucle === o.resultantes.majoritaire ? 'R1' : 'R7' },
  echanges: { nom: 'boucle qui gagne aux échanges des maisons impaires', f: (o, d) => d.type !== 3 || o.echanges.gagnante === null ? null : o.R1.boucle === o.echanges.gagnante ? 'R1' : 'R7' },
  chezElle: { nom: 'résultantes de sa boucle dans les maisons de sa boucle', f: (o, d) => d.type !== 3 || o.R1.chezElle === o.R7.chezElle ? null : o.R1.chezElle > o.R7.chezElle ? 'R1' : 'R7' },
  front: { nom: 'résultantes de sa boucle dans son front', f: (o, d) => d.type === 2 || o.R1.front === o.R7.front ? null : o.R1.front > o.R7.front ? 'R1' : 'R7' },
  poleGarde: { nom: 'le pôle dont la résultante garde sa boucle', f: o => o.R1.garde === o.R7.garde ? null : o.R1.garde ? 'R1' : 'R7' }
};

// l'archive de koun.html (bloc ARCHIVE, var ARC=…) : matchs, thèmes et scores connus
function archive() {
  const s = fs.readFileSync(path.join(R, 'koun.html'), 'utf8'), i = s.indexOf('var ARC=', s.indexOf('<!--ARCHIVE-->')) + 8;
  let j = i; for (let p = 0; j < s.length; j++) { const c = s[j]; if (c === '[' || c === '{') p++; else if (c === ']' || c === '}') { p--; if (!p) { j++; break; } } }
  return JSON.parse(s.slice(i, j));
}
const resultat = sc => sc[0] > sc[1] ? '1' : sc[0] < sc[1] ? '2' : 'N';

const arg = n => (process.argv.find(a => a.startsWith('--' + n + '=')) || '').slice(n.length + 3);
if (arg('theme')) {
  const m = arg('theme').split('-').map(Number), L = M.lire(m), V = M.verdict(L), o = lecture(L), d = V.duel;
  console.log('Thème ' + m.join('-') + ' : R1 = M' + o.R1.maison + ' ' + N(o.R1.figure) + ' (boucle ' + NB(o.R1.boucle) + '), R7 = M' + o.R7.maison + ' ' + N(o.R7.figure) + ' (boucle ' + NB(o.R7.boucle) + ') · ' + d.nom);
  console.log('Verdict : ' + V.decision.resultat + (V.decision.force ? ' (' + V.decision.force + ')' : ''));
  console.log('Pôles en maisons ' + o.maisonsPoles + ' : R1 ' + N(o.R1.figure) + ' → résultante ' + N(o.R1.resultante) + ' (' + (o.R1.garde ? 'garde' : 'quitte') + ' sa boucle), R7 ' + N(o.R7.figure) + ' → ' + N(o.R7.resultante) + ' (' + (o.R7.garde ? 'garde' : 'quitte') + ' sa boucle)');
  console.log('Échanges des maisons impaires : vers la boucle impaire ' + (o.echanges.versImpaire.length ? 'M' + o.echanges.versImpaire.join(', M') : 'aucun') + ' · vers la paire ' + (o.echanges.versPaire.length ? 'M' + o.echanges.versPaire.join(', M') : 'aucun'));
  console.log('Résultantes M1–M15 : impaires ' + o.resultantes.impaire + ', paires ' + o.resultantes.paire + ' · dans les maisons de leur boucle : impaire ' + o.chezElle.impaire + '/8, paire ' + o.chezElle.paire + '/8');
  Object.keys(INDICES).forEach(k => console.log('  ' + INDICES[k].nom + ' : ' + (INDICES[k].f(o, d) || 'personne')));
  process.exit(0);
}
if (process.argv.includes('--figer')) {
  if (fs.existsSync(GEL)) { console.log('gel déjà fait : ' + path.relative(R, GEL) + ' (il ne se remplace pas)'); process.exit(1); }
  const liste = [];
  archive().forEach(l => l.m.forEach(x => { if (x[5]) return; const t = x[4].split('-').map(Number), L = M.lire(t), V = M.verdict(L), o = lecture(L);
    liste.push({ date: x[0], championnat: x[1], equipe1: x[2], equipe2: x[3], theme: x[4], maisonsPoles: o.maisonsPoles, R1: 'M' + o.R1.maison, R7: 'M' + o.R7.maison,
      verdict: V.decision.resultat, force: V.decision.force || null, duel: V.duel.nom }); }));
  fs.writeFileSync(GEL, JSON.stringify({ fige_le: new Date().toISOString(), moteur: M.version,
    hypothese: 'Pôles en maisons paires (M1 paire : les résultantes de R1 et de R7 gardent leur boucle) : verdict plus souvent juste, surtout la victoire nette, ' +
      'qu’en maisons impaires (M1 impaire : les deux résultantes passent dans l’autre boucle). Matchs joués au 2026-12-04 : 84/128 (66 %) contre 84/153 (55 %) ; ' +
      'victoires nettes 18/19 contre 28/41. Non établi : 5 des 51 découpages quelconques des mêmes matchs font un écart aussi grand.',
    matchs: liste }, null, 1) + '\n');
  console.log(liste.length + ' matchs sans score gelés dans ' + path.relative(R, GEL));
  process.exit(0);
}
if (process.argv.includes('--juger')) {
  const G = JSON.parse(fs.readFileSync(GEL, 'utf8')), sc = {};
  archive().forEach(l => l.m.forEach(x => { if (x[5]) sc[x.slice(0, 5).join('|')] = x[5].split('-').map(Number); }));
  const g = { paires: { n: 0, j: 0, net: 0, netj: 0 }, impaires: { n: 0, j: 0, net: 0, netj: 0 } };
  G.matchs.forEach(x => { const s = sc[[x.date, x.championnat, x.equipe1, x.equipe2, x.theme].join('|')]; if (!s) return; const c = g[x.maisonsPoles], ok = resultat(s) === x.verdict;
    c.n++; if (ok) c.j++; if (x.force === 'nette') { c.net++; if (ok) c.netj++; } });
  console.log('Gel du ' + G.fige_le.slice(0, 16).replace('T', ' ') + ' UTC : ' + G.matchs.length + ' matchs, ' + (g.paires.n + g.impaires.n) + ' joués à ce jour');
  ['paires', 'impaires'].forEach(k => console.log('  pôles en maisons ' + k + ' : verdict juste ' + g[k].j + '/' + g[k].n + ' (' + pc(g[k].j, g[k].n) + ') · victoires nettes ' + g[k].netj + '/' + g[k].net));
  if (g.paires.n && g.impaires.n) console.log('  écart : p = ' + fisher(g.paires.j, g.paires.n - g.paires.j, g.impaires.j, g.impaires.n - g.impaires.j).toFixed(3));
  process.exit(0);
}

// ── 1. La loi : parité de la résultante = parité de la base, changée en maison impaire, gardée en maison paire (M16 : la résultante est la base).
// Raison : la parité d'une figure est son niveau Air (un point = impaire) ; la résultante de Mh est base + figure de repos h ; en Air, 1+1 = 2, 1+2 = 1, 2+2 = 2.
let exceptions = 0, air = 0, poles = 0;
for (let f = 1; f <= 16; f++) if ((K.niveaux(f)[1] === 1) !== (par(f) === 1)) air++;
for (let x = 0; x < 65536; x++) {
  const m = [1 + (x & 15), 1 + ((x >> 4) & 15), 1 + ((x >> 8) & 15), 1 + ((x >> 12) & 15)], T = K.construire(m), P = K.poles(T);
  for (let h = 1; h <= 16; h++) { const r = h < 16 ? T.resultantes[h] : T.bases[16], att = h < 16 ? par(T.bases[h]) ^ (h % 2) : par(T.bases[16]); if (par(r) !== att) exceptions++; }
  if (P.R1.maison === T.bases[1] && P.R7.maison === (P.R1.maison + 5) % 16 + 1) poles++;
}
console.log('1. La loi');
console.log('  parité d\'une figure = son niveau Air (un point = impaire) : ' + (air ? air + ' exceptions' : 'vrai pour les 16 figures'));
console.log('  65 536 thèmes × 16 maisons : résultante de même parité que la base en maison paire, de parité contraire en maison impaire : ' + (exceptions ? exceptions + ' exceptions' : '0 exception'));
console.log('  R1 dans la maison du numéro de M1, R7 = R1 + 6 (même parité) : ' + poles + ' thèmes sur 65 536');

// ── 2. Les matchs joués
const D = C.matchs(), LL = D.map(d => { const L = M.lire(d.m), V = M.verdict(L); return { d, L, V, o: lecture(L), duel: V.duel, r: resultat(d.sc), v: V.decision.resultat, nette: V.decision.force === 'nette' }; });
const types = { 1: 0, 2: 0, 3: 0 }; LL.forEach(x => types[x.duel.type]++);
const justes = LL.filter(x => x.v === x.r).length, dom = LL.filter(x => x.r === '1').length, nuls = LL.filter(x => x.r === 'N').length;
console.log('\n2. ' + LL.length + ' matchs joués : même boucle (fronts binômes) ' + types[1] + ', même front ' + types[2] + ', boucles différentes ' + types[3]);
console.log('  verdict du moteur juste ' + justes + '/' + LL.length + ' (' + pc(justes, LL.length) + ') · domicile gagne ' + dom + ' (' + pc(dom, LL.length) + ') · nuls ' + nuls);
const LOTS = ['dev', 'jv', 'nouveau'], cpt = () => ({ n: 0, gagne: 0, nul: 0, perd: 0 }), add = (c, w, r) => { c.n++; if (r === 'N') c.nul++; else if ((w === 'R1') === (r === '1')) c.gagne++; else c.perd++; };
const fmt = c => c.n ? 'gagne ' + c.gagne + ', nul ' + c.nul + ', perd ' + c.perd + ' sur ' + c.n + ' (gagne ' + pc(c.gagne, c.n) + ')' : '—';
Object.keys(INDICES).forEach(k => {
  const I = INDICES[k], tout = cpt(), parLot = {}, accord = { n: 0, j: 0 }, desaccord = { n: 0, j: 0 };
  LL.forEach(x => {
    const w = I.f(x.o, x.duel); if (!w) return;
    add(tout, w, x.r); add(parLot[x.d.lot] = parLot[x.d.lot] || cpt(), w, x.r);
    if (x.v === '1' || x.v === '2') { const c = (w === 'R1') === (x.v === '1') ? accord : desaccord; c.n++; if (x.v === x.r) c.j++; }
  });
  console.log('\n  ' + I.nom + ' : désigne un pôle dans ' + tout.n + ' matchs');
  if (!tout.n) { console.log('    jamais : R1 et R7 sont toujours dans des maisons de même parité (R7 = R1 + 6), leurs résultantes gardent ou quittent leur boucle ensemble'); return; }
  console.log('    pôle désigné : ' + fmt(tout) + ' · ' + LOTS.map(l => l + ' ' + ((parLot[l] || cpt()).gagne) + '/' + ((parLot[l] || cpt()).n)).join(', '));
  console.log('    verdict du moteur (victoire) quand le compte est d\'accord : juste ' + accord.j + '/' + accord.n + ' (' + pc(accord.j, accord.n) + ') · en désaccord : ' + desaccord.j + '/' + desaccord.n +
    ' (' + pc(desaccord.j, desaccord.n) + ') · p = ' + fisher(accord.j, accord.n - accord.j, desaccord.j, desaccord.n - desaccord.j).toFixed(3));
});

// Grandes victoires (4 buts d'écart ou plus) : ce que disait chaque compte (✓ le vainqueur, ✗ le perdant, · personne)
const grandes = LL.filter(x => Math.abs(x.d.sc[0] - x.d.sc[1]) >= 4), bilanG = {};
console.log('\n  victoires par 4 buts ou plus : ' + grandes.length + ' matchs');
grandes.forEach(x => { const w = x.r === '1' ? 'R1' : 'R7', marques = Object.keys(INDICES).filter(k => k !== 'poleGarde').map(k => { const z = INDICES[k].f(x.o, x.duel), c = z ? (z === w ? '✓' : '✗') : '·';
    (bilanG[k] = bilanG[k] || { '✓': 0, '✗': 0, '·': 0 })[c]++; return k + ' ' + c; });
  console.log('    ' + x.d.m.join('-') + ' ' + x.d.nom + ' ' + x.d.sc.join('-') + ' · ' + x.duel.nom + ' · verdict ' + x.v + (x.nette ? ' net' : '') + ' · maisons des pôles ' + x.o.maisonsPoles + ' · ' + marques.join(' ')); });
console.log('    bilan : ' + Object.keys(bilanG).map(k => k + ' ' + bilanG[k]['✓'] + ' ✓ / ' + bilanG[k]['✗'] + ' ✗').join(' · '));

// ── 3. Les maisons des pôles (parité de M1) : les deux résultantes gardent leur boucle (paires) ou passent dans l'autre (impaires)
const grp = k => ({ k, n: 0, j: 0, dom: 0, nul: 0, net: 0, netj: 0, netNul: 0, netInv: 0, lot: {}, type: {} });
const G = { paires: grp('paires'), impaires: grp('impaires') };
LL.forEach(x => { const g = G[x.o.maisonsPoles], ok = x.v === x.r; g.n++; if (ok) g.j++; if (x.r === '1') g.dom++; if (x.r === 'N') g.nul++;
  const l = g.lot[x.d.lot] = g.lot[x.d.lot] || { n: 0, j: 0 }; l.n++; if (ok) l.j++;
  const t = g.type[x.duel.type] = g.type[x.duel.type] || { n: 0, j: 0 }; t.n++; if (ok) t.j++;
  if (x.nette) { g.net++; if (ok) g.netj++; else if (x.r === 'N') g.netNul++; else g.netInv++; } });
const P = G.paires, I = G.impaires, pv = fisher(P.j, P.n - P.j, I.j, I.n - I.j), pn = fisher(P.netj, P.net - P.netj, I.netj, I.net - I.netj);
console.log('\n3. Les maisons des pôles (R1 en maison du numéro de M1, R7 = R1 + 6)');
[P, I].forEach(g => console.log('  ' + (g.k === 'paires' ? 'maisons paires (M1 paire : les résultantes de R1 et R7 gardent leur boucle)' : 'maisons impaires (M1 impaire : les deux résultantes passent dans l\'autre boucle)') + ' : ' + g.n + ' matchs\n' +
  '    verdict juste ' + g.j + '/' + g.n + ' (' + pc(g.j, g.n) + ') · ' + LOTS.map(l => 'lot ' + l + ' ' + (g.lot[l] || { j: 0 }).j + '/' + (g.lot[l] || { n: 0 }).n).join(', ') +
  ' · duels ' + [1, 2, 3].map(t => t + ' : ' + (g.type[t] || { j: 0 }).j + '/' + (g.type[t] || { n: 0 }).n).join(', ') + '\n' +
  '    victoires nettes justes ' + g.netj + '/' + g.net + ' (fausses : ' + g.netNul + ' nuls, ' + g.netInv + ' victoires de l\'autre) · domicile gagne ' + pc(g.dom, g.n) + ' · nuls ' + pc(g.nul, g.n)));
console.log('  écart du verdict : p = ' + pv.toFixed(3) + ' · écart des victoires nettes : p = ' + pn.toFixed(3));
// Ce que donne le hasard : 51 découpages quelconques des mêmes matchs (parité de chaque base et de chaque résultante, chaque niveau des mères, parité des figures
// de R1 et R7, R1 dans les maisons 1 à 8). La parité des maisons des pôles est l'un d'eux sous quatre noms (parité de M1, de sa résultante, son niveau Air).
const S = {};
for (let h = 1; h <= 16; h++) S['base M' + h + ' impaire'] = x => par(x.L.theme.bases[h]) === 1;
for (let h = 1; h <= 15; h++) S['résultante M' + h + ' impaire'] = x => par(x.L.theme.resultantes[h]) === 1;
for (let l = 0; l < 4; l++) for (let h = 1; h <= 4; h++) S['mère M' + h + ' ' + ['Feu', 'Air', 'Eau', 'Terre'][l] + ' à un point'] = x => K.niveaux(x.L.theme.bases[h])[l] === 1;
S['figure de R1 impaire'] = x => par(x.L.R1.figure) === 1; S['figure de R7 impaire'] = x => par(x.L.R7.figure) === 1; S['R1 en M1 à M8'] = x => x.L.R1.maison <= 8;
// découpages identiques (même partage des matchs, ou partage inversé) comptés une fois ; la parité de M1 est l'un d'eux
const sig = f => { const b = LL.map(x => !!f(x)); return b[0] ? b.map(v => v ? 1 : 0).join('') : b.map(v => v ? 0 : 1).join(''); };
const vus = {}, refM1 = sig(x => par(x.L.theme.bases[1]) === 1);
Object.keys(S).forEach(k => { const g = sig(S[k]); (vus[g] = vus[g] || []).push(k); });
const essais = Object.keys(vus).map(g => { const f = S[vus[g][0]]; let a = 0, an = 0, b = 0, bn = 0, na = 0, nan = 0, nb = 0, nbn = 0;
  LL.forEach(x => { const ok = x.v === x.r; if (f(x)) { an++; if (ok) a++; if (x.nette) { nan++; if (ok) na++; } } else { bn++; if (ok) b++; if (x.nette) { nbn++; if (ok) nb++; } } });
  return { noms: vus[g], m1: g === refM1, p: fisher(a, an - a, b, bn - b), pn: nan && nbn ? fisher(na, nan - na, nb, nbn - nb) : 1 }; });
const autresV = essais.filter(e => !e.m1 && e.p <= pv + 1e-9), autresN = essais.filter(e => !e.m1 && e.pn <= pn + 1e-9), nE = essais.length;
console.log('  ce que donne le hasard : ' + Object.keys(S).length + ' découpages quelconques des mêmes matchs, ' + nE + ' différents (la parité de M1 en est un, sous ' + essais.find(e => e.m1).noms.length + ' noms) ;');
console.log('    écart du verdict au moins aussi net (p ≤ ' + pv.toFixed(3) + ') : ' + (autresV.length ? autresV.map(e => e.noms[0]).join(', ') : 'aucun autre') + ' ; le hasard seul en donnerait environ ' + (nE * pv).toFixed(1));
console.log('    écart des victoires nettes au moins aussi net (p ≤ ' + pn.toFixed(3) + ') : ' + (autresN.length ? autresN.map(e => e.noms[0]).join(', ') : 'aucun autre') + ' ; le hasard seul en donnerait environ ' + (nE * pn).toFixed(1));
