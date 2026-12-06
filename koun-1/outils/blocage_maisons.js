// BLOCAGE DES MAISONS — matrice Figures × Maisons (Eau / Terre). Propriétaire, 2026-12-06 (fichier « matrice-blocage-1.html ») : « On travaille sur
// fichier 1 seulement : examine le blocage des maisons pour renforcer le moteur, puis intègre-le à la partie cartographie comme cartographie de blocage de
// maison ». Règle du propriétaire : comparer les niveaux Eau et Terre de la figure à ceux de la maison (le numéro de la maison est lu comme la figure de même
// numéro) ; niveau différent → canal bloqué (E, T, E-T ; « zéro » : aucun blocage). Feu et Air définissent le front, pas ce blocage. Cases vertes : même
// front (maison de repos possible). Étude : validation/ETUDE-BLOCAGE-MAISONS.md.
//   1. Contrôles de la matrice : les 256 cases recalculées par la résultante (figure + maison, Eau/Terre à 1 point), les 4 lignes du propriétaire
//      (Puer, Laetitia, Caput, Albus) relues case par case, les 64 cases vertes, la diagonale.
//   2. Lectures sur les matchs joués (S13 ; outils/corpus.js), écrites avant la mesure :
//      B1. le pôle dans sa maison : buts marqués selon le nombre de canaux bloqués (0, 1, 2) ;
//      B2. le passage de la boucle : chaque figure du front du pôle posée en base passe par 2 − (canaux bloqués) dans sa maison, poids 2-2-1-1
//          (pôle, front direct, miroir, quatrième figure) ; le plus grand passage donne la victoire, à égalité le verdict du moteur reste ;
//      B3. la case verte « zéro » : même front et aucun canal bloqué, c'est la maison de repos (le pôle chez lui, règle S5 du moteur) ;
//      B4. le canal Terre du pôle (la Terre concrétise, cartographie des fronts) : libre ou bloqué.
//   B2 n'est adoptée comme verdict que si elle fait mieux que le moteur (176 justes sur 282) ; sinon elle reste en observation et elle est affichée.
// Usage : node outils/blocage_maisons.js        (--json : les chiffres seuls, pour outils/millions_resultante.py)
const M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), C = require('./corpus.js'), N = K.nom, mod = n => ((n - 1) % 16 + 16) % 16 + 1;
const json = process.argv.includes('--json'), log = (...a) => { if (!json) console.log(...a); };
const res = d => d.sc[0] > d.sc[1] ? '1' : d.sc[0] < d.sc[1] ? '2' : 'N';
let ecarts = 0; const ecart = t => { ecarts++; console.error('  ✖ ' + t); };

// La règle : canaux Eau (niveau 3) et Terre (niveau 4) dont le niveau diffère entre la figure g et la maison h
const canaux = (g, h) => [2, 3].map(l => K.niveaux(g)[l] !== K.niveaux(h)[l]);
const etiquette = (g, h) => { const [e, t] = canaux(g, h); return e && t ? 'E-T' : e ? 'E' : t ? 'T' : 'zéro'; };
const bloques = (g, h) => canaux(g, h).filter(Boolean).length;
const front = n => (n - 1) % 4;

// ── 1. Contrôles de la matrice
log('1. Matrice 16 figures × 16 maisons');
const PROPRIETAIRE = { // fichier du propriétaire : m1 … m16
  1: 'zéro T E E-T E E-T T zéro T zéro E-T E E-T E zéro T', 2: 'T zéro E-T E E-T E zéro T zéro T E E-T E E-T T zéro',
  3: 'E E-T zéro T zéro T E-T E E-T E T zéro T zéro E E-T', 4: 'E-T E T zéro T zéro E E-T E E-T zéro T zéro T E-T E' };
Object.entries(PROPRIETAIRE).forEach(([g, l]) => l.split(' ').forEach((x, i) => { if (etiquette(+g, i + 1) !== x) ecart(N(+g) + ' en M' + (i + 1) + ' : ' + etiquette(+g, i + 1) + ' (propriétaire : ' + x + ')'); }));
let verts = 0;
for (let g = 1; g <= 16; g++) { let z = 0;
  for (let h = 1; h <= 16; h++) { const r = K.niveaux(K.additionner(g, h)), [e, t] = canaux(g, h);
    if ((r[2] === 1) !== e || (r[3] === 1) !== t) ecart(N(g) + ' en M' + h + ' : la résultante ne donne pas les mêmes canaux');
    if (front(g) === front(h)) verts++; if (!e && !t) z++;
    if (!e && !t && front(g) === front(h) && g !== h) ecart(N(g) + ' en M' + h + ' : case verte « zéro » hors de la maison de repos'); }
  if (z !== 4) ecart(N(g) + ' : ' + z + ' maisons sans blocage (attendu 4)'); }
if (verts !== 64) ecart(verts + ' cases vertes (attendu 64)');
log('  4 lignes du propriétaire relues, 256 cases = résultante (Eau/Terre à 1 point), 64 cases vertes, 4 maisons « zéro » par figure, la case verte « zéro » est la maison de repos');

// ── 2. Matchs joués
const T = {}, aj = (k, bu, en) => { const t = T[k] = T[k] || { camps: 0, buts: 0, enc: 0, vic: 0, zero: 0 }; t.camps++; t.buts += bu; t.enc += en; if (bu > en) t.vic++; if (!bu) t.zero++; };
const lots = {}; let n = 0, b2 = 0, v = 0;
C.matchs().forEach(d => { n++; const L = M.lire(d.m), b = L.theme.bases, r = res(d), vm = M.verdict(L).decision.resultat; if (vm === r) v++;
  const pas = {};
  ['R1', 'R7'].forEach((p, i) => { const f = L[p].figure, h = L[p].maison, bu = d.sc[i], en = d.sc[1 - i], [e, t] = canaux(f, h);
    aj('B1-' + bloques(f, h), bu, en);
    aj(f === h ? 'B3-repos' : 'B3-ailleurs', bu, en); aj(d.lot + (f === h ? '-repos' : '-ailleurs'), bu, en);
    aj(t ? 'B4-bloquee' : 'B4-libre', bu, en);
    let s = 0; [f, mod(f + 4), mod(f + 8), mod(f + 12)].forEach((g, j) => { for (let k = 1; k <= 16; k++) if (b[k] === g) s += [2, 2, 1, 1][j] * (2 - bloques(g, k)); });
    pas[p] = s; });
  const x = pas.R1 > pas.R7 ? '1' : pas.R7 > pas.R1 ? '2' : vm; if (x === r) b2++;
  const l = lots[d.lot] = lots[d.lot] || { n: 0, b2: 0, v: 0 }; l.n++; if (x === r) l.b2++; if (vm === r) l.v++; });
const bpm = t => (t.buts / t.camps).toFixed(2).replace('.', ','), pc = (a, b) => Math.round(100 * a / b);
log('\n2. ' + n + ' matchs joués');
log('  B1 — pôle dans sa maison, buts marqués par match : ' + [0, 1, 2].map(k => k + (k > 1 ? ' canaux bloqués ' : ' canal bloqué ') + bpm(T['B1-' + k]) + ' (' + T['B1-' + k].camps + ' pôles)').join(' · '));
log('  B2 — passage de la boucle en verdict : ' + b2 + ' justes, verdict du moteur ' + v + ' ; ' + Object.entries(lots).map(([k, l]) => k + ' ' + l.b2 + '/' + l.v).join(', '));
const R = T['B3-repos'], A = T['B3-ailleurs'];
log('  B3 — case verte « zéro » (le pôle chez lui) : ' + R.camps + ' pôles, ' + bpm(R) + ' buts par match, ' + pc(R.vic, R.camps) + ' % de victoires, ' + pc(R.zero, R.camps) + ' % à 0 but ; ailleurs : ' + A.camps + ' pôles, ' + bpm(A) + ', ' + pc(A.vic, A.camps) + ' %, ' + pc(A.zero, A.camps) + ' %');
['dev', 'jv', 'nouveau'].forEach(l => log('       lot ' + l + ' : chez lui ' + bpm(T[l + '-repos']) + ' (' + T[l + '-repos'].camps + '), ailleurs ' + bpm(T[l + '-ailleurs']) + ' (' + T[l + '-ailleurs'].camps + ')'));
log('  B4 — canal Terre du pôle : libre ' + bpm(T['B4-libre']) + ' buts par match (' + T['B4-libre'].camps + ' pôles), bloqué ' + bpm(T['B4-bloquee']) + ' (' + T['B4-bloquee'].camps + ')');

const OBS = { sur: n, verdict: v, passage: b2,
  repos: { poles: R.camps, buts: R.buts, victoires: R.vic, zero: R.zero }, ailleurs: { poles: A.camps, buts: A.buts, victoires: A.vic, zero: A.zero },
  reposLots: Object.fromEntries(['dev', 'jv', 'nouveau'].map(l => [l, [T[l + '-repos'].camps, T[l + '-repos'].buts, T[l + '-ailleurs'].camps, T[l + '-ailleurs'].buts]])),
  terre: { libre: [T['B4-libre'].camps, T['B4-libre'].buts], bloquee: [T['B4-bloquee'].camps, T['B4-bloquee'].buts] },
  canaux: [0, 1, 2].map(k => [T['B1-' + k].camps, T['B1-' + k].buts]) };
// chiffres de l'étude (validation/ETUDE-BLOCAGE-MAISONS.md)
const ETUDE = { sur: 283, verdict: 178, passage: 120, repos: [65, 130, 29], terre: [289, 467, 277, 417] }; // 283 matchs depuis le 2026-12-06 (nul levé ; étude faite sur 282 : 176, 119, terre 288/465, 276/416)
if (OBS.sur !== ETUDE.sur || OBS.verdict !== ETUDE.verdict || OBS.passage !== ETUDE.passage || OBS.repos.poles !== ETUDE.repos[0] || OBS.repos.buts !== ETUDE.repos[1] || OBS.repos.victoires !== ETUDE.repos[2]
  || OBS.terre.libre.join() !== ETUDE.terre.slice(0, 2).join() || OBS.terre.bloquee.join() !== ETUDE.terre.slice(2).join()) ecart('chiffres de l\'étude : ' + JSON.stringify(OBS));
if (json) { process.stdout.write(JSON.stringify(OBS) + '\n'); process.exit(ecarts ? 1 : 0); }
log('\nÉcarts : ' + ecarts); process.exit(ecarts ? 1 : 0);
