// MOTIFS DU NUL ET LEUR POIDS (propriétaire, 2026-12-11, après Lyon – Union Saint-Gilloise 2-2 : « Le nul possède divers motifs, à nous de les découvrir et de
// comprendre leur poids dans le thème […] Base et résultante, tout compte ; un bon calcul ne peut passer à côté du nul »).
// Étude seulement : le verdict ne change pas. Seuls les matchs joués comptent (S13, outils/corpus.js).
// 1) Chaque motif du nul que le moteur sait déjà lire (règles du verdict, qualificatifs, lectures en observation) est relevé sur chaque match joué : nombre de
//    matchs, nuls, part de nuls, par lot. Le poids d'un motif est le rapport entre la part de nuls quand il est là et la part de nuls quand il n'y est pas.
// 2) Couverture : combien de nuls ont au moins un motif, et combien de matchs sans nul l'ont aussi.
// 3) Calcul combiné : les poids de tous les motifs sont appris sur une moitié des matchs (lot dev) et jugés sur l'autre (jv, nouveau, après), puis l'inverse.
//    Seul ce jugement sur des matchs qui n'ont pas servi à apprendre dit si la combinaison voit le nul.
// Ajout (propriétaire, 2026-12-11 : « Ajoute le juge front prédateur aux motifs du nul ») : le juge M15 dans le front prédateur de R1, celui qui l'attaque
// (front du juge = front de R1 + 1), trouvé après coup dans validation/ETUDE-NULS-JUGE.md.
// Usage : node outils/motifs_nul.js [--ecrire]   (--ecrire : validation/ETUDE-MOTIFS-NUL.md)
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), M = require('../moteur4/moteur.js'), C = require('./corpus.js');
const res = s => s[0] > s[1] ? '1' : s[0] < s[1] ? '2' : 'N', front = f => (f - 1) % 4; // front 0 à 3 (A à D)

// les motifs : [clé, libellé, fonction(contexte) → vrai / faux]
const MOTIFS = [
  ['verdictN', 'le moteur annonce l\'égalité', c => c.V.decision.resultat === 'N'],
  ['sommeBase', 'somme symétrique : la base de M11 reprend M10 dans le thème somme', c => c.SS.cote === 'base'],
  ['sommeRes', 'somme symétrique : la résultante de M11 reprend M10 (lu comme contraire du nul)', c => c.SS.cote === 'resultante'],
  ['axeSignal', 'thème des filles : R7 passe dans son front proie', c => !!c.V.axeAngulaire.signal],
  ['axeCas', 'axe angulaire du thème des filles (un des deux cas)', c => !!c.V.axeAngulaire.oui],
  ['terrain', 'terrain de nul (témoins et juge)', c => !!c.V.terrainNul.oui],
  ['terrainVia', 'terrain de nul : Via au juge', c => !!c.V.terrainNul.via],
  ['pointFixe', 'vérification : la chaîne finit sur un point fixe', c => !!c.V.verification && c.V.verification.cycle === 1],
  ['cycle2', 'vérification : la chaîne finit sur un cycle de 2', c => !!c.V.verification && c.V.verification.cycle === 2],
  ['verifEntierN', 'le thème de vérification, lu en entier, donne l\'égalité', c => c.vEntier === 'N'],
  ['derives2N', 'au moins 2 des thèmes dérivés donnent l\'égalité', c => c.nDerN >= 2],
  ['annulee', 'la superposition des thèmes dérivés s\'annule', c => !!c.TD.annulee],
  ['terreMeme', 'les deux pôles ont le même état de Terre dans leur maison', c => c.NC.confirme],
  ['polesId', 'pôles identiques (même figure)', c => c.L.R1.figure === c.L.R7.figure],
  ['memeFront', 'duel 1 : même front', c => c.V.duel.type === 1],
  ['memeBoucle', 'duel 2 : même boucle', c => c.V.duel.type === 2],
  ['equilibre', 'équilibre des deux parties (P1 = P2)', c => !!c.EQ.equilibre],
  ['populusM15', 'Populus en M15 (lu comme contraire du nul)', c => c.L.theme.bases[15] === 16],
  ['deuxArrets', 'M1-M5 et M10-M14 : deux arrêts', c => !!c.V.m1m10.deuxArrets],
  ['lyon', 'somme symétrique en base et victoire de R1 posée par les boucles (vu après Lyon)', c => c.SS.cote === 'base' && c.V.decision.resultat === '1' && c.V.decision.etape === 'boucles'],
  ['jugePredateur', 'juge M15 dans le front prédateur de R1, celui qui l\'attaque (vu dans l\'étude du juge)', c => ((front(c.L.theme.bases[15]) - front(c.L.R1.figure)) % 4 + 4) % 4 === 1],
];

const D = C.matchs().map(d => {
  const L = M.lire(d.m), V = M.verdict(L), TD = M.themesDerives(L), dv = TD.derives.map(m => M.verdict(M.lire(m)).decision.resultat);
  const c = { d, L, V, TD, SS: M.sommeSymetrique(L), EQ: M.equilibre(L), NC: M.nulConfirme(L, { resultat: 'N' }), vEntier: M.verdict(M.lire(M.themeVerification(L).meres)).decision.resultat,
    nDerN: dv.filter(x => x === 'N').length, b1: M.b4Bloque(L, 'R1').bloque, b7: M.b4Bloque(L, 'R7').bloque };
  return { m: d.m, nom: d.nom, sc: d.sc, lot: d.lot, nul: res(d.sc) === 'N', verdict: V.decision.resultat, motifs: MOTIFS.map(x => !!x[2](c)) };
});
const N = D.length, NUL = D.filter(x => x.nul).length, pc = (a, b) => b ? Math.round(100 * a / b) + ' %' : '—';
const LOTS = [['dev', x => x.lot === 'dev'], ['jv', x => x.lot === 'jv'], ['nouveau et après', x => x.lot === 'nouveau' || x.lot === 'apres']];
// poids de chaque motif sur tous les matchs joués, puis les motifs « forts » (poids 1,5 ou plus, au moins 5 matchs ; lecture après coup)
const poids = MOTIFS.map((x, i) => { const A = D.filter(z => z.motifs[i]), a = A.filter(z => z.nul).length, B = D.filter(z => !z.motifs[i]), b = B.filter(z => z.nul).length;
  return { cle: x[0], n: A.length, nuls: a, w: A.length && B.length && b ? (a / A.length) / (b / B.length) : null, parLot: LOTS.map(([, f]) => { const Z = A.filter(f); return Z.filter(z => z.nul).length + ' / ' + Z.length; }) }; });
const forts = poids.map((p, i) => p.w !== null && p.w >= 1.5 && p.n >= 5 ? i : -1).filter(i => i >= 0);
// lu par outils/nul_sans_motif.js et outils/nuls_juge.js : les mêmes matchs ; leur groupe garde les motifs forts d'avant l'ajout du juge front prédateur
module.exports = { MOTIFS, D, forts, poids };
if (require.main !== module) return;
const out = [], dire = s => out.push(s);

dire('# Motifs du nul et leur poids (2026-12-11)\n');
dire('Propriétaire, après Lyon – Union Saint-Gilloise 2-2 : « Le nul possède divers motifs, à nous de les découvrir et de comprendre leur poids dans le thème […] Base et résultante, tout compte ; un bon calcul ne peut passer à côté du nul ».\n');
dire('Ajout du propriétaire, le même jour : « Ajoute le juge front prédateur aux motifs du nul ». Ce motif vient de `validation/ETUDE-NULS-JUGE.md` (§ 3).\n');
dire('Outil : `node outils/motifs_nul.js --ecrire`. Étude seulement : le verdict ne change pas. Matchs joués (S13) : ' + N + ', dont ' + NUL + ' nuls (' + pc(NUL, N) + ').\n');

// 1) poids de chaque motif
dire('## 1. Chaque motif, seul\n');
dire('Poids = part de nuls quand le motif est là ÷ part de nuls quand il n\'y est pas (1 = aucun effet). Par lot : nuls / matchs avec le motif.\n');
dire('| Motif | Matchs | Nuls | Part de nuls | Poids | dev | jv | nouveau et après |');
dire('|---|---|---|---|---|---|---|---|');
poids.forEach((p, i) => dire('| ' + MOTIFS[i][1] + ' | ' + p.n + ' | ' + p.nuls + ' | ' + pc(p.nuls, p.n) + ' | ' + (p.w === null ? '—' : p.w.toFixed(2).replace('.', ',')) + ' | ' + p.parLot.join(' | ') + ' |'));

// 2) couverture par les motifs qui portent le nul (les motifs « forts »)
const avec = D.filter(z => forts.some(i => z.motifs[i]));
dire('\n## 2. Couverture des nuls\n');
dire('Motifs de poids 1,5 ou plus (au moins 5 matchs) : ' + forts.map(i => MOTIFS[i][1]).join(' ; ') + '.\n');
dire('- Nuls qui ont au moins un de ces motifs : ' + avec.filter(z => z.nul).length + ' sur ' + NUL + '.');
dire('- Matchs sans nul qui en ont au moins un : ' + avec.filter(z => !z.nul).length + ' sur ' + (N - NUL) + '.');
dire('- Part de nuls quand au moins un motif est là : ' + pc(avec.filter(z => z.nul).length, avec.length) + ' ; quand aucun n\'y est : ' + pc(D.filter(z => z.nul && !forts.some(i => z.motifs[i])).length, N - avec.length) + '.');
const nb = k => D.filter(z => forts.filter(i => z.motifs[i]).length === k);
dire('- Par nombre de motifs présents : ' + [0, 1, 2, 3].map(k => { const Z = k < 3 ? nb(k) : D.filter(z => forts.filter(i => z.motifs[i]).length >= 3); return (k < 3 ? k : '3 ou plus') + ' → ' + Z.filter(z => z.nul).length + ' nuls sur ' + Z.length + ' (' + pc(Z.filter(z => z.nul).length, Z.length) + ')'; }).join(' ; ') + '.');
dire('\nChaque motif fort, seul ou avec au moins un autre motif fort :\n');
dire('| Motif fort | Seul : nuls / matchs | Avec un autre ou plus : nuls / matchs |');
dire('|---|---|---|');
const nbForts = z => forts.filter(j => z.motifs[j]).length, case_ = Z => Z.length ? Z.filter(z => z.nul).length + ' / ' + Z.length + ' (' + pc(Z.filter(z => z.nul).length, Z.length) + ')' : '—';
forts.forEach(i => { const A = D.filter(z => z.motifs[i]); dire('| ' + MOTIFS[i][1] + ' | ' + case_(A.filter(z => nbForts(z) === 1)) + ' | ' + case_(A.filter(z => nbForts(z) > 1)) + ' |'); });
dire('\nCes motifs sont choisis après coup, sur les mêmes matchs : la couverture est optimiste. Le jugement honnête est celui du § 3.');

// 3) calcul combiné : poids appris sur une moitié, jugés sur l'autre
const apprendre = A => { const n1 = A.filter(z => z.nul).length, n0 = A.length - n1; return MOTIFS.map((x, i) => { const a1 = A.filter(z => z.nul && z.motifs[i]).length, a0 = A.filter(z => !z.nul && z.motifs[i]).length;
  return { oui: Math.log(((a1 + 0.5) / (n1 + 1)) / ((a0 + 0.5) / (n0 + 1))), non: Math.log(((n1 - a1 + 0.5) / (n1 + 1)) / ((n0 - a0 + 0.5) / (n0 + 1))) }; }); };
const noter = (W, z) => z.motifs.reduce((s, m, i) => s + (m ? W[i].oui : W[i].non), 0);
const auc = Z => { const p = Z.filter(z => z.nul), q = Z.filter(z => !z.nul); let s = 0; p.forEach(a => q.forEach(b => { s += a.s > b.s ? 1 : a.s === b.s ? 0.5 : 0; })); return s / (p.length * q.length); };
dire('\n## 3. Calcul combiné, jugé sur des matchs qui n\'ont pas servi à apprendre les poids\n');
dire('Chaque motif reçoit un poids (présent ou absent) appris sur une moitié des matchs ; le score d\'un match est la somme de ses poids. On juge sur l\'autre moitié : part de nuls dans le tiers des matchs au score le plus haut, et AUC (0,5 = hasard, 1 = parfait).\n');
dire('| Appris sur | Jugé sur | Matchs | Nuls | Tiers le plus haut | Les deux autres tiers | AUC |');
dire('|---|---|---|---|---|---|---|');
const moities = [['dev', D.filter(z => z.lot === 'dev')], ['jv, nouveau et après', D.filter(z => z.lot !== 'dev')]];
const jugements = [];
[[0, 1], [1, 0]].forEach(([a, b]) => { const W = apprendre(moities[a][1]), Z = moities[b][1].map(z => ({ nul: z.nul, s: noter(W, z) })).sort((x, y) => y.s - x.s), t = Math.round(Z.length / 3), H = Z.slice(0, t), Bs = Z.slice(t);
  const A = auc(Z); jugements.push(A);
  dire('| ' + moities[a][0] + ' | ' + moities[b][0] + ' | ' + Z.length + ' | ' + Z.filter(z => z.nul).length + ' | ' + H.filter(z => z.nul).length + ' sur ' + H.length + ' (' + pc(H.filter(z => z.nul).length, H.length) + ') | ' + Bs.filter(z => z.nul).length + ' sur ' + Bs.length + ' (' + pc(Bs.filter(z => z.nul).length, Bs.length) + ') | ' + A.toFixed(2).replace('.', ',') + ' |'); });

// 3 bis) effet sur le verdict, sur la moitié non apprise : le tiers au score le plus haut reçoit l'égalité, le reste garde le verdict du moteur
dire('\n**Effet sur le verdict (jugé sur la moitié non apprise).** Si le tiers des matchs au score le plus haut recevait l\'égalité et que les autres gardaient le verdict du moteur :\n');
[[0, 1], [1, 0]].forEach(([a, b]) => { const W = apprendre(moities[a][1]), Z = moities[b][1].map(z => ({ ...z, s: noter(W, z) })), tri = Z.map(z => z.s).sort((x, y) => y - x), seuil = tri[Math.round(Z.length / 3) - 1];
  const avant = Z.filter(z => (z.nul ? 'N' : null) === z.verdict || (!z.nul && z.verdict === (z.sc[0] > z.sc[1] ? '1' : '2'))).length;
  const apres = Z.filter(z => { const v = z.s >= seuil ? 'N' : z.verdict, r = z.sc[0] > z.sc[1] ? '1' : z.sc[0] < z.sc[1] ? '2' : 'N'; return v === r; }).length;
  dire('- appris sur ' + moities[a][0] + ', jugé sur ' + moities[b][0] + ' (' + Z.length + ' matchs) : ' + apres + ' justes au lieu de ' + avant + '.'); });
const Wl = apprendre(moities[0][1]), Zl = moities[1][1].map(z => ({ m: z.m, s: noter(Wl, z) })).sort((x, y) => y.s - x.s), rl = Zl.findIndex(z => z.m.join('-') === '9-4-5-15');

// hasard : mêmes calculs avec les nuls tirés au hasard (même nombre), 400 tirages
let g = 7, alea = () => { g = (g * 1103515245 + 12345) % 2147483648; return g / 2147483648; }, depasse = 0, T = 400;
for (let k = 0; k < T; k++) { const Y = D.map(z => z.nul).sort(() => alea() - 0.5), Dm = D.map((z, i) => ({ ...z, nul: Y[i] })), Mo = [Dm.filter(z => z.lot === 'dev'), Dm.filter(z => z.lot !== 'dev')];
  const m = [[0, 1], [1, 0]].map(([a, b]) => { const W = apprendre(Mo[a]); return auc(Mo[b].map(z => ({ nul: z.nul, s: noter(W, z) }))); }); if ((m[0] + m[1]) / 2 >= (jugements[0] + jugements[1]) / 2) depasse++; }
dire('\nHasard (les nuls redistribués au hasard entre les matchs, ' + T + ' tirages) : une AUC moyenne au moins aussi bonne arrive ' + depasse + ' fois sur ' + T + ' (p ≈ ' + (depasse / T).toFixed(3).replace('.', ',') + ').');

dire('\nRéserve : plusieurs motifs (somme symétrique, thème des filles, terrain de nul, juge front prédateur) ont été trouvés ou réglés sur ces mêmes matchs. Le partage en deux moitiés juge les poids, pas le choix des motifs : les chiffres du § 3 restent un peu optimistes. Seuls les prochains matchs joués les confirmeront.');

// 4) le dernier match
const ly = D.find(z => z.m.join('-') === '9-4-5-15');
if (ly) dire('\n## 4. Lyon – Union Saint-Gilloise (9-4-5-15, 2-2)\n\nMotifs présents : ' + MOTIFS.filter((x, i) => ly.motifs[i]).map(x => x[1]).join(' ; ') + '.\n\nCalcul combiné (poids appris sur le lot dev, sans Lyon) : Lyon est ' + (rl + 1) + 'e sur ' + Zl.length + ' matchs jugés' + (rl < Math.round(Zl.length / 3) ? ', dans le tiers le plus haut : le calcul aurait vu le nul.' : ', hors du tiers le plus haut.'));


// 5) les nuls qu'aucun motif fort ne voit, et ce qu'ils partagent en base et en résultante
const K = require('../moteur3/noyau.js'), Z0 = D.filter(z => !forts.some(i => z.motifs[i])), n0 = Z0.filter(z => z.nul), a0 = Z0.filter(z => !z.nul);
const traits = mm => { const T = K.construire(mm), b = T.bases, r = T.resultantes, s = new Set();
  for (let h = 1; h <= 16; h++) { s.add('base de M' + h + ' : ' + K.nom(b[h])); s.add('résultante de M' + h + ' : ' + K.nom(r[h])); if (h < 16 && b[h] === r[h]) s.add('base de M' + h + ' = sa résultante'); }
  for (let i = 1; i <= 16; i++) for (let j = 1; j <= 16; j++) { if (i < j && b[i] === b[j]) s.add('base de M' + i + ' = base de M' + j); if (i < j && i !== 16 && j !== 16 && r[i] === r[j]) s.add('résultante de M' + i + ' = résultante de M' + j);
    if (i !== j && j !== 16 && b[i] === r[j]) s.add('base de M' + i + ' = résultante de M' + j); }
  return s; };
const compte = Z => { const c = new Map(); Z.forEach(z => traits(z.m).forEach(f => c.set(f, (c.get(f) || 0) + 1))); return c; };
const cN0 = compte(n0), cA0 = compte(a0), nTraits = new Set([...cN0.keys(), ...cA0.keys()]).size;
const communs = [...cN0.entries()].filter(([, n]) => n >= Math.ceil(0.6 * n0.length)).map(([f, n]) => ({ f, n, a: cA0.get(f) || 0 })).sort((x, y) => y.n - x.n);
dire('\n## 5. Les nuls qu\'aucun motif fort ne voit\n');
dire(n0.length + ' nuls sur ' + NUL + ' n\'ont aucun des motifs du § 2 :\n');
n0.forEach(z => dire('- ' + z.m.join('-') + ' · ' + z.nom + ' ' + z.sc.join('-') + ' (lot ' + z.lot + ', verdict ' + (z.verdict === 'N' ? 'égalité' : z.verdict === '1' ? 'R1' : 'R7') + ')'));
dire('\nCriblage simple, base et résultante (' + nTraits + ' traits : figure de chaque maison, égalités entre maisons, base = résultante ; M16 exclue, sa résultante est sa base) : ' +
  (communs.length ? communs.slice(0, 8).map(x => x.f + ' (' + x.n + ' nuls sur ' + n0.length + ', ' + x.a + ' autres matchs sans motif sur ' + a0.length + ')').join(' ; ') : 'aucun trait n\'est commun à 60 % de ces nuls ou plus') + '. Leur indication commune, s\'il y en a une, est donc dans une lecture plus composée (combinaisons de maisons, niveaux, thèmes dérivés).');

const texte = out.join('\n') + '\n';
if (process.argv.includes('--ecrire')) { fs.writeFileSync(path.join(R, 'validation/ETUDE-MOTIFS-NUL.md'), texte); console.log('validation/ETUDE-MOTIFS-NUL.md écrit'); } else console.log(texte);
