// LES NULS SANS MOTIF VUS PAR LE JUGE M15 (propriétaire, 2026-12-11 : « Essaie de les voir par rapport au juge M15 », après validation/ETUDE-NULS-SANS-MOTIF.md).
// Étude seulement : le verdict ne change pas. Matchs joués seulement (S13). Le juge est lu comme dans validation/DECODAGE-JUGE.md :
//   · le juge (M15 = M13 + M14) est la somme des croisements des mères en désaccord (six croisements, chacun porte une figure de juge) ;
//   · q = nombre de niveaux où les deux témoins sont simples (passage 1 + 1 → 2) ; q = 0 est le « terrain de nul », déjà un motif fort : aucun des 12 nuls
//     sans motif ne l'a, ni le juge Via (toujours q = 0).
// Lectures posées avant de regarder les chiffres : figure du juge et sa classe ; q ; témoins égaux ; nombre et liste des croisements en désaccord ; front du
// juge et sa place par rapport au front de chaque pôle (même front, front prédateur, front protecteur, front proie) ; ressemblance du juge à chaque pôle
// (niveaux égaux) et pôle le plus proche ; juge = figure, antagoniste ou protecteur d'un pôle ; juge = lien R1 + R7 ; juge chez lui (base de la maison
// de même numéro) ; nombre de maisons qui portent le juge en base et en résultante.
// Usage : node outils/nuls_juge.js [--ecrire]   (--ecrire : validation/ETUDE-NULS-JUGE.md)
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js');
const { D, forts: tousForts, MOTIFS } = require('./motifs_nul.js');
// groupe de l'étude du 2026-12-11 : les motifs forts d'alors. Le juge front prédateur, ajouté ensuite aux motifs (issu de validation/ETUDE-NULS-JUGE.md), n'en fait pas partie.
const forts = tousForts.filter(i => MOTIFS[i][0] !== 'jugePredateur');
const nom = K.nom, num = n => K.FIGURES.findIndex(f => f[0] === n) + 1, niv = f => K.niveaux(f), z = f => (f - 1) % 4, mod = x => ((x - 1) % 16 + 16) % 16 + 1;
const MIG = ['même front', 'front prédateur', 'front protecteur', 'front proie'], NIV = ['Feu', 'Air', 'Eau', 'Terre'];
// les six croisements (mère j au niveau k face à la mère k au niveau j) et leur figure (DECODAGE-JUGE.md, § 3)
const CROIS = [[0, 1, 'Fortuna Minor'], [0, 2, 'Amissio'], [0, 3, 'Carcer'], [1, 2, 'Conjunctio'], [1, 3, 'Aquisitio'], [2, 3, 'Fortuna Major']].map(([j, k, n]) => ({ j, k, f: num(n), nom: 'M' + (j + 1) + ' ' + NIV[k] + ' / M' + (k + 1) + ' ' + NIV[j] + ' (' + n + ')' }));

function juge(z0) {
  const L = M.lire(z0.m), T = L.theme, b = T.bases, r = T.resultantes, J = b[15], m = T.meres, j1 = L.R1.figure, j7 = L.R7.figure;
  const des = CROIS.filter(c => niv(m[c.j])[c.k] !== niv(m[c.k])[c.j]);
  const somme = des.reduce((f, c) => K.additionner(f, c.f), 16); if (somme !== J) throw new Error('juge ≠ somme des désaccords : ' + z0.m.join('-'));
  const q = [0, 1, 2, 3].filter(l => niv(b[13])[l] === 1 && niv(b[14])[l] === 1).length, simples = niv(J).filter(v => v === 1).length;
  const ress = f => [0, 1, 2, 3].filter(l => niv(J)[l] === niv(f)[l]).length, r1 = ress(j1), r7 = ress(j7);
  const lect = new Map(), pose = (k, v) => lect.set(k, String(v));
  pose('juge', nom(J)); pose('classe du juge', simples === 0 ? 'Populus' : simples === 4 ? 'Via' : 'figure de croisement'); pose('q (1 + 1 → 2)', q); pose('témoins égaux', b[13] === b[14] ? 'oui' : 'non');
  pose('croisements en désaccord', des.length); CROIS.forEach(c => pose('croisement ' + c.nom, des.includes(c) ? 'en désaccord' : 'd\'accord'));
  pose('front du juge', K.front(J)); pose('juge par rapport à R1', MIG[((z(J) - z(j1)) % 4 + 4) % 4]); pose('juge par rapport à R7', MIG[((z(J) - z(j7)) % 4 + 4) % 4]);
  pose('ressemblance juge / R1', r1 + ' niveaux'); pose('ressemblance juge / R7', r7 + ' niveaux'); pose('pôle le plus proche du juge', r1 > r7 ? 'R1' : r7 > r1 ? 'R7' : 'à égale distance');
  pose('juge = figure de R1', J === j1 ? 'oui' : 'non'); pose('juge = figure de R7', J === j7 ? 'oui' : 'non');
  pose('juge = antagoniste de R1', J === mod(j1 - 3) ? 'oui' : 'non'); pose('juge = antagoniste de R7', J === mod(j7 - 3) ? 'oui' : 'non');
  pose('juge = protecteur de R1', J === mod(j1 - 6) ? 'oui' : 'non'); pose('juge = protecteur de R7', J === mod(j7 - 6) ? 'oui' : 'non');
  pose('juge = lien R1 + R7', J === K.additionner(j1, j7) ? 'oui' : 'non'); pose('juge chez lui (base de M' + 'n = juge)', b[J] === J ? 'oui' : 'non');
  const nb = [...Array(14).keys()].map(i => i + 1).filter(h => b[h] === J).length, nr = [...Array(15).keys()].map(i => i + 1).filter(h => r[h] === J).length;
  pose('maisons M1-M14 qui portent le juge en base', Math.min(nb, 2) + (nb >= 2 ? ' ou plus' : '')); pose('maisons qui portent le juge en résultante', Math.min(nr, 2) + (nr >= 2 ? ' ou plus' : ''));
  return { J, q, des: des.map(c => c.f), r1, r7, j1, j7, lect, R1m: L.R1.maison, R7m: L.R7.maison };
}

const sansMotif = x => !forts.some(i => x.motifs[i]);
const tous = D.map(x => ({ ...x, J: juge(x) })), G = tous.filter(sansMotif), cible = G.filter(x => x.nul), temoins = G.filter(x => !x.nul), autres = tous.filter(x => !sansMotif(x));
const nC = cible.length, nG = G.length, pc = (a, b) => b ? Math.round(100 * a / b) + ' %' : '—';
const cles = [...tous[0].J.lect.keys()], valeurs = k => [...new Set(tous.map(x => x.J.lect.get(k)))].sort();

// hypergéométrique P(X ≥ a)
const lf = [0]; for (let i = 1; i <= 400; i++) lf[i] = lf[i - 1] + Math.log(i);
const C2 = (n, k) => k < 0 || k > n ? -Infinity : lf[n] - lf[k] - lf[n - k], pQueue = (a, k, n, N) => { let p = 0; for (let x = a; x <= Math.min(k, n); x++) p += Math.exp(C2(k, x) + C2(N - k, n - x) - C2(N, n)); return Math.min(1, p); };
const LECT = []; cles.forEach(k => valeurs(k).forEach(v => { const I = G.map((x, i) => x.J.lect.get(k) === v ? i : -1).filter(i => i >= 0); if (I.length && I.length < nG) LECT.push({ k, v, I }); }));
const evaluer = cib => { const enC = new Uint8Array(nG); cib.forEach(i => { enC[i] = 1; }); return LECT.map(l => { let a = 0; l.I.forEach(i => { a += enC[i]; }); return { ...l, a, p: pQueue(a, l.I.length, cib.length, nG) }; }); };
const idxC = G.map((x, i) => x.nul ? i : -1).filter(i => i >= 0), reel = evaluer(idxC).filter(r => r.a >= Math.ceil(0.5 * nC)).sort((x, y) => x.p - y.p);
let g = 13; const alea = () => { g = (g * 1103515245 + 12345) % 2147483648; return g / 2147483648; };
const T = 2000; let pire = 0; const pMin = reel.length ? reel[0].p : 1;
for (let t = 0; t < T; t++) { const idx = [...Array(nG).keys()]; for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(alea() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  const e = evaluer(idx.slice(0, nC)).filter(r => r.a >= Math.ceil(0.5 * nC)); if (e.length && Math.min(...e.map(r => r.p)) <= pMin) pire++; }
const ctrl = (k, v, Z) => { const A = Z.filter(x => x.J.lect.get(k) === v); return { n: A.length, nuls: A.filter(x => x.nul).length }; };

const out = [], dire = s => out.push(s);
dire('# Les nuls sans motif vus par le juge M15 (2026-12-11)\n');
dire('Propriétaire : « Essaie de les voir par rapport au juge M15 » (suite de `validation/ETUDE-NULS-SANS-MOTIF.md`). Outil : `node outils/nuls_juge.js --ecrire`. Étude seulement : le verdict ne change pas. Le juge est lu comme dans `validation/DECODAGE-JUGE.md` : il est la somme des croisements des mères en désaccord ; q compte les niveaux où les deux témoins sont simples.\n');
dire('Aucun de ces nuls n\'a q = 0 ni le juge Via : ce « terrain de nul » est déjà un motif fort, et ils ont été choisis sans motif fort.\n');
dire('## 1. Le juge de chacun des ' + nC + ' nuls\n');
dire('| Match | Score | Juge | q | Croisements en désaccord | Juge / R1 | Juge / R7 | Niveaux communs juge–R1 / juge–R7 |'); dire('|---|---|---|---|---|---|---|---|');
cible.forEach(x => { const J = x.J; dire('| ' + x.m.join('-') + ' · ' + x.nom + ' | ' + x.sc.join('-') + ' | ' + nom(J.J) + ' | ' + J.q + ' | ' + (J.des.length ? J.des.map(nom).join(' + ') : 'aucun') + ' | ' + J.lect.get('juge par rapport à R1') + ' (' + nom(J.j1) + ') | ' + J.lect.get('juge par rapport à R7') + ' (' + nom(J.j7) + ') | ' + J.r1 + ' / ' + J.r7 + ' |'); });
dire('\n## 2. Ce que le juge de ces nuls a de commun\n');
dire('Lectures du juge présentes chez au moins la moitié de ces nuls, comparées aux ' + temoins.length + ' matchs sans nul et sans motif fort (même groupe), puis contrôlées sur les ' + autres.length + ' autres matchs joués (' + autres.filter(x => x.nul).length + ' nuls, ' + pc(autres.filter(x => x.nul).length, autres.length) + '), qui n\'ont pas servi à chercher.\n');
dire('| Lecture | Nuls sans motif | Témoins sans nul | p | Autres matchs : part de nuls avec la lecture | sans la lecture |'); dire('|---|---|---|---|---|---|');
reel.slice(0, 12).forEach(r => { const c = ctrl(r.k, r.v, autres), nA = autres.filter(x => x.nul).length; dire('| ' + r.k + ' : ' + r.v + ' | ' + r.a + ' sur ' + nC + ' | ' + (r.I.length - r.a) + ' sur ' + temoins.length + ' (' + pc(r.I.length - r.a, temoins.length) + ') | ' + r.p.toExponential(1).replace('.', ',') + ' | ' + c.nuls + ' sur ' + c.n + ' (' + pc(c.nuls, c.n) + ') | ' + (nA - c.nuls) + ' sur ' + (autres.length - c.n) + ' (' + pc(nA - c.nuls, autres.length - c.n) + ') |'); });
dire('\n**Hasard.** ' + LECT.length + ' lectures du juge. Avec 12 matchs pris au hasard dans le même groupe (' + T + ' tirages), la meilleure lecture sépare aussi bien ou mieux ' + Math.round(100 * pire / T) + ' fois sur 100 (p corrigé ≈ ' + (pire / T).toFixed(2).replace('.', ',') + ').');

// 3) le juge sur tous les matchs joués : lectures qui portent le nul (au moins 15 matchs), par lot
dire('\n## 3. Le juge et le nul sur les ' + tous.length + ' matchs joués\n');
dire('Part de nuls selon chaque lecture du juge (au moins 15 matchs ; ' + pc(tous.filter(x => x.nul).length, tous.length) + ' de nuls en tout). Seules les lectures qui s\'écartent de 10 points ou plus sont montrées.\n');
dire('| Lecture | Matchs | Nuls | dev | jv | nouveau et après |'); dire('|---|---|---|---|---|---|');
const base = tous.filter(x => x.nul).length / tous.length, lots = [x => x.lot === 'dev', x => x.lot === 'jv', x => x.lot === 'nouveau' || x.lot === 'apres'];
const vus = new Set(); // une lecture qui retient exactement les mêmes matchs qu'une autre déjà montrée (ex. juge Via et classe Via) n'est pas répétée
cles.forEach(k => valeurs(k).forEach(v => { const A = tous.filter(x => x.J.lect.get(k) === v), a = A.filter(x => x.nul).length, sig = A.map(x => x.m.join('-')).join('|'); if (A.length < 15 || Math.abs(a / A.length - base) < 0.10 || vus.has(sig)) return; vus.add(sig);
  dire('| ' + k + ' : ' + v + ' | ' + A.length + ' | ' + a + ' (' + pc(a, A.length) + ') | ' + lots.map(f => { const Z = A.filter(f); return pc(Z.filter(x => x.nul).length, Z.length) + ' (' + Z.length + ')'; }).join(' | ') + ' |'); }));
// 4) conclusion (chiffres recalculés)
const st = (k, v) => { const A = tous.filter(x => x.J.lect.get(k) === v); return { n: A.length, a: A.filter(x => x.nul).length }; };
const juges = {}; cible.forEach(x => { const n = nom(x.J.J); juges[n] = (juges[n] || 0) + 1; });
const fp = st('juge par rapport à R1', 'front prédateur'), op = st('ressemblance juge / R7', '0 niveaux'), eg = st('juge = figure de R1', 'oui'), li = st('juge = lien R1 + R7', 'oui');
dire('\n## 4. Conclusion\n');
dire('- **Les ' + nC + ' nuls sans motif n\'ont pas de juge commun :** ' + Object.entries(juges).sort((x, y) => y[1] - x[1]).map(([n, k]) => n + ' ' + k).join(', ') + '. Leur q vaut 1 chez ' + cible.filter(x => x.J.q === 1).length + ' d\'entre eux, et chez ' + pc(temoins.filter(x => x.J.q === 1).length, temoins.length) + ' des matchs sans nul du même groupe. Aucune lecture du juge ne les sépare mieux que le hasard (p corrigé ≈ ' + (pire / T).toFixed(2).replace('.', ',') + ').');
dire('- **Sur tous les matchs joués, le juge porte des pistes nouvelles,** trouvées après coup :');
dire('  - juge dans le front prédateur de R1 (le front qui attaque celui de R1) : ' + fp.a + ' nuls sur ' + fp.n + ' (' + pc(fp.a, fp.n) + ') ;');
dire('  - juge opposé à R7 (aucun niveau commun) : ' + op.a + ' nul sur ' + op.n + ', dans les trois lots ;');
dire('  - juge égal à la figure de R1 : ' + eg.a + ' nuls sur ' + eg.n + ' (' + pc(eg.a, eg.n) + ') ; juge égal au lien R1 + R7 : ' + li.a + ' sur ' + li.n + ' (' + pc(li.a, li.n) + ').');
dire('- ' + LECT.length + ' lectures ont été essayées : ces pistes restent en observation, à juger sur les prochains matchs joués.');
const texte = out.join('\n') + '\n';
if (process.argv.includes('--ecrire')) { fs.writeFileSync(path.join(R, 'validation/ETUDE-NULS-JUGE.md'), texte); console.log('validation/ETUDE-NULS-JUGE.md écrit'); } else console.log(texte);
