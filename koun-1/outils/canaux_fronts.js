// ÉTUDE DES CANAUX (propriétaire, 2026-11-29 : « on fait une étude pour renforcer le moteur : vérifie bien comment se comportent les canaux dans les 4 fronts de
// la cartographie, compare avec celui du thème principal »).
// Croix d'un front, exactement comme la cartographie de koun.html (blocN) : haut f, droite f+4, bas f+8, gauche f+12. Canaux Feu, Air, Eau : vertical haut↔bas,
// horizontal gauche↔droite (chaque moitié porte l'état de la résultante de sa maison) ; la Terre dévie : haut→droite, bas→gauche. Un canal est plein quand ses deux
// moitiés sont saturées. Nœuds : plein (les deux lignes saturées et la Terre de la résultante de la maison du nœud saturée : action concrétisée), en puissance (les deux
// lignes saturées, Terre à 1), vide, mixte. Carte des 4 fronts : l'antagoniste en base dans chaque maison ; thème réel : la vraie base du thème.
// Usage : node outils/canaux_fronts.js [--page]   (--page : contrôle en plus, dans koun.html, que les nœuds calculés ici sont ceux que la cartographie dessine)
const fs = require('fs'), os = require('os'), path = require('path'), R = path.join(__dirname, '..'), K = require('../moteur3/noyau.js'), M = require('../moteur4/moteur.js'), N = K.nom;
const mod = n => ((n - 1) % 16 + 16) % 16 + 1, lv = f => K.niveaux(f), add = K.additionner;
let graine = 20261129; const hasard = () => { graine = (graine * 1103515245 + 12345) % 2147483648; return graine / 2147483648; }; // tirages reproductibles

function croix(z, base) {
  const f = z + 1, boite = h => { const b = base(h), r = add(b, h); return { h, b, r, l: lv(r) }; }, sat = (x, i) => x.l[i] === 2;
  const T = boite(f), Dr = boite(f + 4), B = boite(f + 8), G = boite(f + 12);
  const canaux = { vertical: [0, 1, 2].map(i => sat(T, i) + sat(B, i)), horizontal: [0, 1, 2].map(i => sat(G, i) + sat(Dr, i)), terreHD: sat(T, 3) + sat(Dr, 3), terreBG: sat(B, 3) + sat(G, 3) };
  const noeuds = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) noeuds.push({ h: 4 * j + i + 1, c1: sat(j < 2 ? G : Dr, i), c2: sat(i < 2 ? T : B, j) });
  for (let i = 0; i < 3; i++) noeuds.push({ h: 13 + i, c1: sat(Dr, i), c2: sat(T, 3) });
  for (let j = 0; j < 3; j++) noeuds.push({ h: 4 * j + 4, c1: sat(B, j), c2: sat(G, 3) });
  noeuds.forEach(q => { const t = lv(add(base(q.h), q.h))[3] === 2; q.etat = q.c1 && q.c2 ? (t ? 'plein' : 'puissance') : (!q.c1 && !q.c2 ? 'vide' : 'mixte'); });
  const pleins = [];
  [0, 1, 2].forEach(i => { if (canaux.vertical[i] === 2) pleins.push('V' + i); if (canaux.horizontal[i] === 2) pleins.push('H' + i); }); if (canaux.terreHD === 2) pleins.push('THD'); if (canaux.terreBG === 2) pleins.push('TBG');
  const n = e => noeuds.filter(q => q.etat === e).length;
  return { z, boites: { T, Dr, B, G }, canaux, pleins, plein: n('plein'), puissance: n('puissance'), vide: n('vide'), mixte: n('mixte'), noeuds };
}
const carte = [0, 1, 2, 3].map(z => croix(z, h => mod(h - 3))), reel = (z, b) => croix(z, h => b[h]);
const rien = () => {}, out = [], dire = t => { out.push(t); console.log(t); };

// matchs joués (passé et présent seulement) : 126 de développement, 35 jamais vus (26, 27 et 28 novembre)
const lire = f => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8')), J = new Map(), nomme = n => /[a-zA-Z]{3}/.test(n || '') && !/préciser/.test(n);
const aj = (t, sc, nom, lot) => { const k = t.join('-') + '|' + sc.join('-'), v = J.get(k); if (!v) J.set(k, { t, sc, nom, lot }); else if (!nomme(v.nom) && nomme(nom)) v.nom = nom; };
lire('validation/scores-reels.json').forEach(x => aj(x.themes, x.score, x.match, 'dev')); lire('validation/themes-18.json').forEach(x => aj(x.themes, x.score.split('-').map(Number), x.match, 'dev'));
aj(lire('validation/lot-2.json')[0].themes[0], lire('validation/lot-2.json')[0].score.split('-').map(Number), 'lot 2', 'dev');
['resultats-aveugles-2026-11-23.json', 'resultats-aveugles-2026-11-25.json', 'resultats-2026-11-25.json'].forEach(f => lire('validation/' + f).matchs.forEach(x => aj(x.theme, x.score, x.match, 'dev')));
fs.readdirSync(path.join(R, 'validation')).filter(f => /^resultats-2026-11-(2[6-9]|30)\.json$/.test(f)).forEach(f => lire('validation/' + f).matchs.forEach(x => aj(x.theme, x.score, x.match, 'jv')));
const D = [...J.values()].map(d => { const L = M.lire(d.t); return { ...d, L, r: d.sc[0] > d.sc[1] ? 'R1' : d.sc[0] < d.sc[1] ? 'R7' : 'N', v: M.verdict(L).decision }; });
const P = []; D.forEach(d => ['R1', 'R7'].forEach((p, i) => { const g = d.L[p].figure, z = (g - 1) % 4, X = reel(z, d.L.theme.bases), k = Math.floor((g - 1) / 4), boite = X.boites[['T', 'Dr', 'B', 'G'][k]];
  P.push({ d, p, g, z, X, buts: d.sc[i], gagne: d.r === p, perd: d.r !== 'N' && d.r !== p, ecart: X.pleins.length - carte[z].pleins.length, chez: d.L.theme.bases[g] === g, boite: lv(boite.r).filter(v => v === 2).length }); }));
const pc = (S, f) => S.length ? Math.round(100 * S.filter(f).length / S.length) + ' %' : '—', moy = (S, f) => (S.reduce((a, x) => a + f(x), 0) / (S.length || 1)).toFixed(2);

dire('# Étude des canaux : les 4 fronts de la cartographie comparés au thème réel (' + new Date().toISOString().slice(0, 10) + ')\n');
dire(D.length + ' matchs joués (' + D.filter(d => d.lot === 'dev').length + ' de développement, ' + D.filter(d => d.lot === 'jv').length + ' jamais vus), ' + P.length + ' pôles. Croix et nœuds calculés comme la cartographie de koun.html.\n');
dire('## 1. La carte des 4 fronts (l\'antagoniste en base dans chaque maison)\n');
dire('| Front | Haut · droite · bas · gauche (résultantes) | Canaux pleins | Nœuds pleins · en puissance · vides · mixtes |'); dire('|---|---|---|---|');
carte.forEach(X => dire('| ' + 'ABCD'[X.z] + ' | ' + [X.boites.T, X.boites.Dr, X.boites.B, X.boites.G].map(b => N(b.r)).join(' · ') + ' | ' + (X.pleins.map(k => k[0] === 'T' ? (k === 'THD' ? 'Terre haut→droite' : 'Terre bas→gauche') : (k[0] === 'V' ? 'vertical ' : 'horizontal ') + ['Feu', 'Air', 'Eau'][+k[1]]).join(', ') || 'aucun') + ' | ' + [X.plein, X.puissance, X.vide, X.mixte].join(' · ') + ' |'));
dire('\nLes fronts A et C ont leurs deux canaux Feu pleins, B ses deux canaux Eau ; D n\'en a aucun. La Terre déviée n\'est jamais pleine dans la carte (une moitié seulement en A, C et D).\n');
dire('## 2. Le thème réel, front par front (moyenne sur les matchs joués ; carte entre parenthèses)\n');
dire('| Front | Canaux pleins | Nœuds pleins (concrétisés) | Nœuds vides |'); dire('|---|---|---|---|');
[0, 1, 2, 3].forEach(z => { const V = D.map(d => reel(z, d.L.theme.bases)); dire('| ' + 'ABCD'[z] + ' | ' + moy(V, x => x.pleins.length) + ' (' + carte[z].pleins.length + ') | ' + moy(V, x => x.plein) + ' (' + carte[z].plein + ') | ' + moy(V, x => x.vide) + ' (' + carte[z].vide + ') |'); });
const garde = (z, X) => carte[z].pleins.filter(k => X.pleins.includes(k)).length; let tot = 0, gard = 0; D.forEach(d => [0, 1, 2].forEach(z => { tot += carte[z].pleins.length; gard += garde(z, reel(z, d.L.theme.bases)); }));
dire('\nLes canaux pleins de la carte (Feu de A et C, Eau de B) restent pleins dans le thème réel ' + Math.round(100 * gard / tot) + ' % du temps, autant que le hasard (25 % : chaque moitié est saturée une fois sur deux) : le thème réel ne suit pas les canaux de la carte, il en ouvre d\'autres, et il a beaucoup moins de nœuds vides (environ 3,7 par front au lieu de 6 à 12).\n');

dire('## 3. Le front du pôle : thème réel comparé à la carte\n');
dire('| Pôle | Son front, comparé à la carte | Pôles | Gagne | Perd | Gagne (dév · jamais vus) |'); dire('|---|---|---|---|---|---|');
['R1', 'R7'].forEach(p => { const T = P.filter(x => x.p === p); [['perd des canaux pleins', x => x.ecart < 0], ['en a autant', x => x.ecart === 0], ['en a plus', x => x.ecart > 0]].forEach(([lab, f]) => { const S = T.filter(f);
  dire('| ' + p + ' | ' + lab + ' | ' + S.length + ' | ' + pc(S, x => x.gagne) + ' | ' + pc(S, x => x.perd) + ' | ' + pc(S.filter(x => x.d.lot === 'dev'), x => x.gagne) + ' · ' + pc(S.filter(x => x.d.lot === 'jv'), x => x.gagne) + ' |'); });
  dire('| ' + p + ' | tous | ' + T.length + ' | ' + pc(T, x => x.gagne) + ' | ' + pc(T, x => x.perd) + ' | |'); });
dire('\nUn front qui perd des canaux par rapport à la carte fait gagner moins (le sens tient sur les deux lots), un front qui en garde autant fait gagner plus ; « en a plus » ne fait pas mieux que la moyenne.\n');
dire('**La boîte du pôle** (la maison de repos de sa figure, dans la croix de son front) : saturation de sa résultante, et buts du pôle.\n');
dire('| Niveaux saturés | Pôles | Marque | Buts | Gagne |'); dire('|---|---|---|---|---|');
[0, 1, 2, 3, 4].forEach(v => { const S = P.filter(x => x.boite === v); dire('| ' + v + (v === 4 ? ' (figure chez elle : tous ses canaux ouverts)' : '') + ' | ' + S.length + ' | ' + pc(S, x => x.buts > 0) + ' | ' + moy(S, x => x.buts) + ' | ' + pc(S, x => x.gagne) + ' |'); });

// rangs, corrélation de Spearman et permutation (développement), puis le sens sur les jamais vus
const rangs = a => { const s = a.map((v, i) => [v, i]).sort((p, q) => p[0] - q[0]), r = Array(a.length); let i = 0; while (i < s.length) { let j = i; while (j + 1 < s.length && s[j + 1][0] === s[i][0]) j++; for (let k = i; k <= j; k++) r[s[k][1]] = (i + j) / 2; i = j + 1; } return r; };
const corr = (a, b) => { const ra = rangs(a), rb = rangs(b), n = a.length, ma = ra.reduce((x, y) => x + y, 0) / n, mb = rb.reduce((x, y) => x + y, 0) / n; let s = 0, sa = 0, sb = 0; for (let i = 0; i < n; i++) { s += (ra[i] - ma) * (rb[i] - mb); sa += (ra[i] - ma) ** 2; sb += (rb[i] - mb) ** 2; } return sa && sb ? s / Math.sqrt(sa * sb) : 0; };
const perm = (a, b, c0) => { let k = 0; const bb = b.slice(); for (let t = 0; t < 2000; t++) { for (let i = bb.length - 1; i > 0; i--) { const j = Math.floor(hasard() * (i + 1)); [bb[i], bb[j]] = [bb[j], bb[i]]; } if (Math.abs(corr(a, bb)) >= Math.abs(c0)) k++; } return k / 2000; };
const MES = { 'canaux pleins du front': x => x.X.pleins.length, 'écart à la carte': x => x.ecart, 'nœuds pleins (concrétisés)': x => x.X.plein, 'nœuds vides (moins = mieux)': x => -x.X.vide, 'boîte du pôle': x => x.boite };
dire('\n**Criblage** : corrélation de rang avec le résultat du pôle (+1 victoire, 0 nul, −1 défaite) ; hasard = permutation sur le développement.\n');
dire('| Mesure | Développement (hasard) | Jamais vus |'); dire('|---|---|---|');
const res = x => x.gagne ? 1 : x.perd ? -1 : 0, Dv = P.filter(x => x.d.lot === 'dev'), Jv = P.filter(x => x.d.lot === 'jv');
for (const k in MES) { const a = corr(Dv.map(MES[k]), Dv.map(res)); dire('| ' + k + ' | ' + a.toFixed(2) + ' (' + perm(Dv.map(MES[k]), Dv.map(res), a).toFixed(3) + ') | ' + corr(Jv.map(MES[k]), Jv.map(res)).toFixed(2) + ' |'); }

dire('\n## 4. Duel : les canaux départagent-ils les deux pôles ?\n');
dire('| Lecture | Matchs départagés | Justes | Nuls | Faux | Le moteur, sur ces matchs |'); dire('|---|---|---|---|---|---|');
const duel = (lab, f) => { const W = D.map(d => { const a = P.find(x => x.d === d && x.p === 'R1'), c = P.find(x => x.d === d && x.p === 'R7'), v = f(a) - f(c); return v ? { d, c: v > 0 ? 'R1' : 'R7' } : null; }).filter(Boolean), mt = x => (x.d.v.resultat === '1' ? 'R1' : x.d.v.resultat === '2' ? 'R7' : 'N') === x.d.r;
  dire('| ' + lab + ' | ' + W.length + ' | ' + W.filter(x => x.d.r === x.c).length + ' | ' + W.filter(x => x.d.r === 'N').length + ' | ' + W.filter(x => x.d.r !== 'N' && x.d.r !== x.c).length + ' | ' + W.filter(mt).length + ' justes |'); };
duel('plus de canaux pleins', x => x.X.pleins.length); duel('plus de canaux gagnés sur la carte', x => x.ecart); duel('plus de nœuds concrétisés', x => x.X.plein); duel('moins de nœuds vides', x => -x.X.vide);
duel('l\'autre front perd des canaux sur la carte', x => x.ecart < 0 ? -1 : 0); duel('seul pôle chez lui (boîte saturée)', x => x.boite === 4 ? 1 : 0);
dire('\nAucune lecture des canaux ne départage les pôles aussi bien que le moteur sur les mêmes matchs. Le pôle chez lui ne gagne nettement qu\'en même front, où le départage du front direct l\'utilise déjà.\n');

dire('## 5. Le moteur lit-il les canaux comme la cartographie ?\n');
let n = 0, ok = 0, pu = 0, pl = 0;
for (let a = 1; a <= 16; a++) for (let b = 1; b <= 16; b++) for (let c = 1; c <= 16; c++) for (let e = 1; e <= 16; e++) { const L = M.lire([a, b, c, e]), E = M.noeuds(L);
  E.fronts.forEach((F, z) => { const X = reel(z, L.theme.bases); F.noeuds.forEach(q => { const y = X.noeuds.find(r => r.h === q.maison); n++; if ((y.etat === 'puissance' ? 'plein' : y.etat) === q.etat) ok++; if (y.etat === 'puissance') pu++; if (y.etat === 'plein') pl++; }); }); }
dire('- Sur les 65 536 thèmes (' + n + ' nœuds), le moteur (`noeuds`) donne exactement les états de la cartographie (' + ok + ' sur ' + n + '), **sauf une distinction** : la carte sépare l\'action concrétisée (Terre de la maison du nœud saturée) de l\'action en puissance ; le moteur compte les deux « plein ». ' + Math.round(100 * pu / (pl + pu)) + ' % de ses nœuds pleins ne sont qu\'en puissance.');
// le verdict avec la concrétisation de la carte dans les nœuds de coordination (copie du moteur, en dehors du dépôt)
const src = fs.readFileSync(path.join(R, 'moteur4/moteur.js'), 'utf8').replace("require('../moteur3/noyau.js')", 'require(' + JSON.stringify(path.join(R, 'moteur3/noyau.js')) + ')');
const avant = "    function etat(front, c) { var f = N.fronts.filter(function (x) { return x.front === front; })[0], n = f && f.noeuds.filter(function (x) { return x.maison === c; })[0]; return n ? val[n.etat] : 0; }";
if (src.indexOf(avant) >= 0) { const tmp = path.join(os.tmpdir(), 'koun-moteur-carto-' + process.pid + '.js');
  fs.writeFileSync(tmp, src.replace(avant, "    function etat(front, c) { var f = N.fronts.filter(function (x) { return x.front === front; })[0], n = f && f.noeuds.filter(function (x) { return x.maison === c; })[0]; if (!n) return 0; if (n.etat === 'plein' && K.niveaux(L.resu(c))[3] !== 2) return 1; return val[n.etat]; }"));
  const M2 = require(tmp), j = (MM, lot) => D.filter(d => !lot || d.lot === lot).filter(d => { const v = MM.verdict(MM.lire(d.t)).decision.resultat; return (v === '1' ? 'R1' : v === '2' ? 'R7' : 'N') === d.r; }).length;
  dire('- Avec cette distinction dans les nœuds de coordination du verdict (en puissance compté comme mixte) : verdicts justes ' + j(M) + ' → ' + j(M2) + ' sur ' + D.length + ' (développement ' + j(M, 'dev') + ' → ' + j(M2, 'dev') + ', jamais vus ' + j(M, 'jv') + ' → ' + j(M2, 'jv') + '). **Pas de gain : le moteur garde sa lecture.**');
  fs.unlinkSync(tmp); }

dire('\n## 6. Là où le moteur dérape (S14 : victoire sans justification claire)\n');
const I = D.filter(d => d.v.resultat !== 'N' && (d.v.etape === 'domicile' || (d.v.etape === 'marquage' && d.v.resultat === '1' && !M.marquePole(d.L, 'R1').marque && M.marquePole(d.L, 'R7').marque)));
dire('- ' + I.length + ' matchs joués ; l\'avantage du domicile y est juste ' + I.filter(d => d.r === 'R1').length + ' fois (' + I.filter(d => d.r === 'N').length + ' nuls, ' + I.filter(d => d.r === 'R7').length + ' victoires de R7).');
const meilleur = Object.entries({ 'canaux pleins': x => x.X.pleins.length, 'écart à la carte': x => x.ecart, 'nœuds concrétisés': x => x.X.plein, 'nœuds vides': x => -x.X.vide, 'boîte du pôle': x => x.boite }).map(([k, f]) => [k, I.filter(d => { const a = f(P.find(x => x.d === d && x.p === 'R1')), c = f(P.find(x => x.d === d && x.p === 'R7')); return (a >= c ? 'R1' : 'R7') === d.r; }).length]);
dire('- En remplaçant le domicile par une lecture des canaux (le domicile gardé à égalité) : ' + meilleur.map(([k, v]) => k + ' ' + v).join(' · ') + ' justes sur ' + I.length + '. **Aucune ne fait mieux que le domicile.**');

dire('\n## Conclusion\n');
dire('- Les canaux du thème réel s\'écartent de la carte, mais leur écart ne départage pas les pôles mieux que le moteur : aucune règle des canaux n\'est intégrée.');
dire('- Ce qui tient sur les deux lots : un front qui perd des canaux par rapport à la carte fait moins gagner son pôle ; la figure chez elle (tous ses canaux ouverts) marque le plus — c\'est déjà dans le moteur (S5, départage du même front).');
dire('- Le moteur lit les canaux et les nœuds exactement comme la cartographie ; la seule différence (concrétisation par la Terre de la maison du nœud) n\'apporte rien au verdict.');
fs.writeFileSync(path.join(R, 'validation/ETUDE-CANAUX-FRONTS.md'), out.join('\n') + '\n');

if (process.argv.includes('--page')) { const { chromium } = require('playwright');
  (async () => { const b = await chromium.launch(), p = await b.newPage(); let bon = 0, mal = 0;
    for (const t of ['3-4-7-14', '10-3-3-14', '1-1-1-1', '4-6-7-16', '12-5-16-13', '6-9-2-8']) { await p.goto('file://' + path.join(R, 'koun.html') + '?theme=' + t); await p.waitForTimeout(250); await p.evaluate(() => { document.getElementById('carto').open = true; }); await p.waitForTimeout(150);
      for (const mode of ['fronts', 'reel']) { const pg = await p.evaluate(m => { const s = document.getElementById('mode'); s.value = m; s.dispatchEvent(new Event('change')); return [...document.querySelectorAll('#g .fr')].map(fr => [...fr.querySelectorAll('circle[data-h]')].map(c => c.getAttribute('data-h') + ':' + c.getAttribute('data-etat')).sort().join(',')); }, mode);
        const bases = K.construire(t.split('-').map(Number)).bases; [0, 1, 2, 3].forEach(z => { const X = mode === 'fronts' ? carte[z] : reel(z, bases); if (X.noeuds.map(q => q.h + ':' + q.etat).sort().join(',') === pg[z]) bon++; else mal++; }); } }
    console.log('\ncontrôle dans koun.html : ' + bon + ' fronts identiques à la cartographie, ' + mal + ' différents'); await b.close(); process.exit(mal ? 1 : 0); })(); }
