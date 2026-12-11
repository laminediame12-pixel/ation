// INDICATION COMMUNE DES NULS SANS MOTIF (propriétaire, 2026-12-11 : « Cherche l'indication commune des 12 nuls sans motif », après
// validation/ETUDE-MOTIFS-NUL.md). Étude seulement : le verdict ne change pas. Matchs joués seulement (S13).
// Groupe étudié : les nuls qu'aucun motif fort de outils/motifs_nul.js ne voit. Témoins : les matchs sans nul et sans motif fort (même groupe).
// Lectures composées, base et résultante :
//   A. niveau (Feu, Air, Eau, Terre) de chaque somme de maisons, actif ou passif. Les 16 maisons n'ont que 8 maisons indépendantes : il y a 255 sommes
//      distinctes (KOUN4.equivalences), écrites sous leur forme la plus courte. En résultante, chaque somme est décalée d'une figure fixe : ses niveaux sont
//      ceux de la base, inversés ou non ; « actif » et « passif » couvrent donc la base et la résultante ;
//   B. figure de chaque somme de maisons ;
//   C. lectures du moteur : pôles (figure, maison, front, état de Terre, marquage), duel, sens des fronts, lien R1 + R7, verdict, étape et qualificatifs,
//      vérification (cycle, verdict lu en entier), thèmes dérivés, thème des filles, somme symétrique, terrain, arrêts, noyau de Terre.
// Garde-fous :
//   1. Douze matchs ont toujours des lectures en commun : avec 16 points de mères, au moins 31 parités sont les mêmes pour n'importe quels 12 thèmes.
//      Le test est donc : la lecture sépare-t-elle ces nuls des témoins mieux que pour 12 matchs pris au hasard dans le même groupe (1 000 tirages) ?
//   2. Contrôle indépendant : sur les autres matchs joués (ceux qui ont un motif fort), la lecture marque-t-elle aussi les nuls ?
// Usage : node outils/nul_sans_motif.js [--ecrire]   (--ecrire : validation/ETUDE-NULS-SANS-MOTIF.md)
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js');
const { D, forts: tousForts, MOTIFS } = require('./motifs_nul.js');
// groupe de l'étude du 2026-12-11 : les motifs forts d'alors. Le juge front prédateur, ajouté ensuite aux motifs (issu de validation/ETUDE-NULS-JUGE.md), n'en fait pas partie.
const forts = tousForts.filter(i => MOTIFS[i][0] !== 'jugePredateur');
const NIV = ['Feu', 'Air', 'Eau', 'Terre'], nom = K.nom, act = (f, l) => K.niveaux(f)[l] === 1;

// les 255 sommes distinctes : sous-ensembles non vides de M1..M8, écrits sous leur forme la plus courte
const SOMMES = []; for (let k = 1; k < 256; k++) { const hs = [1, 2, 3, 4, 5, 6, 7, 8].filter((h, i) => k & (1 << i)), e = M.equivalences(hs); SOMMES.push({ hs, ecrit: (e.minimale || hs).map(h => 'M' + h).join('+') }); }
const sommeFig = (b, hs) => hs.slice(1).reduce((f, h) => K.additionner(f, b[h]), b[hs[0]]);

function lectures(z) {
  const L = M.lire(z.m), V = M.verdict(L), b = L.theme.bases, s = new Set(), ajoute = (k, v) => s.add(k + ' : ' + v);
  SOMMES.forEach(S => { const f = sommeFig(b, S.hs); NIV.forEach((n, l) => s.add(n + ' de ' + S.ecrit + (act(f, l) ? ' actif' : ' passif'))); s.add(S.ecrit + ' = ' + nom(f)); });
  ['R1', 'R7'].forEach(p => { ajoute(p + ', figure', nom(L[p].figure)); ajoute(p + ', maison', 'M' + L[p].maison); ajoute(p + ', front', K.front(L[p].figure)); ajoute(p + ', état de Terre', M.etatTerre(L, p)); });
  const mq = M.marquage(L); ajoute('marquage de R1', mq.R1.niveau); ajoute('marquage de R7', mq.R7.niveau); ajoute('marquage R1 / R7', mq.R1.niveau + ' / ' + mq.R7.niveau);
  ajoute('duel', V.duel.nom + (V.duel.sous ? ' (' + V.duel.sous + ')' : '')); ajoute('sens des fronts', M.volumeFronts(L).sensTexte); ajoute('lien R1 + R7', nom(K.additionner(L.R1.figure, L.R7.figure)));
  ajoute('verdict annoncé', V.decision.resultat === 'N' ? 'égalité' : V.decision.resultat === '1' ? 'R1' : 'R7'); ajoute('étape qui décide', V.decision.etape);
  ['nette', 'confirmee', 'contredite', 'appuyee', 'assuree'].forEach(q => { if (V.decision[q]) s.add('qualificatif : ' + q); });
  if (V.verification) ajoute('vérification, cycle', V.verification.cycle);
  const Vv = M.verdict(M.lire(M.themeVerification(L).meres)); ajoute('thème de vérification lu en entier', Vv.decision.resultat === 'N' ? 'égalité' : Vv.decision.resultat === '1' ? 'R1' : 'R7'); ajoute('thème de vérification, duel', Vv.duel.nom);
  const TD = M.themesDerives(L), dv = TD.derives.map(m => M.verdict(M.lire(m)).decision.resultat); ajoute('thèmes dérivés à égalité', dv.filter(x => x === 'N').length); ajoute('longueur de la boucle des dérivés', TD.longueur);
  const AX = V.axeAngulaire; ajoute('thème des filles, migration de R7', AX.R7.migration); ajoute('vérification des filles, migration de R7', AX.verificationFilles.migration); ajoute('M10 garde son front aux filles', AX.m10.garde ? 'oui' : 'non');
  const SS = M.sommeSymetrique(L); ajoute('somme symétrique', SS.rencontre || 'aucune rencontre');
  const TN = V.terrainNul; ajoute('témoins M13 = M14', TN.m13 === TN.m14 ? 'oui' : 'non'); ajoute('juge M15', nom(TN.juge));
  ajoute('arrêts', Math.min(M.arrets(L).nombre, 2) + (M.arrets(L).nombre >= 2 ? ' ou plus' : '')); ajoute('noyau de Terre', V.noyauTerre.phase);
  ajoute('pôles bloqués au repos (B4)', (M.b4Bloque(L, 'R1').bloque ? 'R1' : '') + (M.b4Bloque(L, 'R7').bloque ? 'R7' : '') || 'aucun');
  return s;
}

const sansMotif = z => !forts.some(i => z.motifs[i]);
const G = D.filter(sansMotif), cible = G.filter(z => z.nul), temoins = G.filter(z => !z.nul), autres = D.filter(z => !sansMotif(z));
const LG = G.map(lectures), LA = autres.map(lectures);
const toutes = new Map(); LG.forEach((s, i) => s.forEach(f => { if (!toutes.has(f)) toutes.set(f, []); toutes.get(f).push(i); }));
// lectures vraies pour tous les matchs (identités du thème, ex. Feu de M1+M5 toujours passif) : elles ne disent rien, on les écarte
const identites = [...toutes.keys()].filter(f => toutes.get(f).length === G.length && LA.every(s => s.has(f))); identites.forEach(f => toutes.delete(f));
const idxCible = G.map((z, i) => z.nul ? i : -1).filter(i => i >= 0), nG = G.length, nC = idxCible.length;

// hypergéométrique : P(X ≥ a), X = nombre de matchs du groupe cible parmi les k matchs du groupe qui ont la lecture
const lf = [0]; for (let i = 1; i <= 400; i++) lf[i] = lf[i - 1] + Math.log(i);
const C2 = (n, k) => k < 0 || k > n ? -Infinity : lf[n] - lf[k] - lf[n - k];
const pQueue = (a, k, n, N) => { let p = 0; for (let x = a; x <= Math.min(k, n); x++) p += Math.exp(C2(k, x) + C2(N - k, n - x) - C2(N, n)); return Math.min(1, p); };

const evaluer = cib => { const enC = new Uint8Array(nG); cib.forEach(i => { enC[i] = 1; }); let best = { p: 2 };
  const R = []; for (const [f, I] of toutes) { let a = 0; I.forEach(i => { a += enC[i]; }); if (a < Math.ceil(0.75 * cib.length)) continue; const p = pQueue(a, I.length, cib.length, nG);
    R.push({ f, a, k: I.length, p }); if (p < best.p) best = R[R.length - 1]; } return { R, best }; };
const reel = evaluer(idxCible);

// hasard : 12 matchs pris au hasard dans le même groupe (1 000 tirages) — meilleure séparation obtenue
let g = 11; const alea = () => { g = (g * 1103515245 + 12345) % 2147483648; return g / 2147483648; };
const T = 1000, meilleurs = [], couverts = [];
for (let t = 0; t < T; t++) { const idx = [...Array(nG).keys()]; for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(alea() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  const e = evaluer(idx.slice(0, nC)); meilleurs.push(e.best.p); couverts.push(e.R.filter(r => r.a === nC).length); }
const pCorr = meilleurs.filter(p => p <= reel.best.p).length / T;
const commun = reel.R.filter(r => r.a === nC), communHasard = couverts.reduce((a, c) => a + c, 0) / T;

// contrôle indépendant sur les autres matchs joués (avec un motif fort)
const nulsA = autres.filter(z => z.nul).length, ctrl = f => { const I = LA.map((s, i) => s.has(f) ? i : -1).filter(i => i >= 0), a = I.filter(i => autres[i].nul).length; return { k: I.length, a }; };
const pc = (a, b) => b ? Math.round(100 * a / b) + ' %' : '—';
const top = reel.R.sort((x, y) => x.p - y.p || y.a - x.a).slice(0, 12);

const out = [], dire = s => out.push(s);
dire('# Indication commune des nuls sans motif (2026-12-11)\n');
dire('Propriétaire : « Cherche l\'indication commune des 12 nuls sans motif » (suite de `validation/ETUDE-MOTIFS-NUL.md`). Outil : `node outils/nul_sans_motif.js --ecrire`. Étude seulement : le verdict ne change pas.\n');
dire('- **Groupe étudié :** les ' + nC + ' nuls qu\'aucun motif fort ne voit.');
dire('- **Témoins :** les ' + temoins.length + ' matchs sans nul et sans motif fort.');
dire('- **Contrôle indépendant :** les ' + autres.length + ' autres matchs joués (' + nulsA + ' nuls), qui n\'ont pas servi à chercher.');
dire('- **Lectures :** ' + toutes.size + ' lectures composées, base et résultante (' + identites.length + ' identités, vraies pour tous les matchs, écartées). Elles couvrent le niveau de chaque somme de maisons (255 sommes distinctes × 4 niveaux, actif ou passif), la figure de chaque somme et les lectures du moteur (pôles, duel, vérification, thèmes dérivés, thème des filles, somme symétrique, témoins et juge, arrêts).\n');
dire('## 1. Ce que ces nuls ont tous en commun\n');
dire((commun.length === 1 ? '1 lecture est commune' : commun.length + ' lectures sont communes') + ' aux ' + nC + ' nuls. Pour comparaison, 12 matchs pris au hasard dans le même groupe en ont ' + communHasard.toFixed(1).replace('.', ',') + ' en moyenne : avoir des lectures en commun ne distingue donc pas ces nuls.');
if (commun.length) { dire('\nLes lectures communes aux ' + nC + ' nuls, avec leur part chez les témoins et leur effet sur les autres matchs joués :\n'); dire('| Lecture | Témoins sans nul qui l\'ont | Autres matchs : nuls avec la lecture | sans la lecture |'); dire('|---|---|---|---|');
  commun.sort((x, y) => x.k - y.k).slice(0, 15).forEach(r => { const c = ctrl(r.f); dire('| ' + r.f + ' | ' + (r.k - r.a) + ' sur ' + temoins.length + ' (' + pc(r.k - r.a, temoins.length) + ') | ' + c.a + ' sur ' + c.k + ' (' + pc(c.a, c.k) + ') | ' + (nulsA - c.a) + ' sur ' + (autres.length - c.k) + ' (' + pc(nulsA - c.a, autres.length - c.k) + ') |'); }); }
dire('\n## 2. Les lectures qui séparent le mieux ces nuls des témoins\n');
dire('Lectures présentes chez au moins 75 % de ces nuls, classées par séparation (p : probabilité d\'un tel écart par hasard pour cette lecture seule).\n');
dire('| Lecture | Nuls sans motif | Témoins sans nul | p | Autres matchs : nuls avec la lecture | sans la lecture |'); dire('|---|---|---|---|---|---|');
top.forEach(r => { const c = ctrl(r.f); dire('| ' + r.f + ' | ' + r.a + ' sur ' + nC + ' | ' + (r.k - r.a) + ' sur ' + temoins.length + ' (' + pc(r.k - r.a, temoins.length) + ') | ' + r.p.toExponential(1).replace('.', ',') + ' | ' + c.a + ' sur ' + c.k + ' (' + pc(c.a, c.k) + ') | ' + (nulsA - c.a) + ' sur ' + (autres.length - c.k) + ' (' + pc(nulsA - c.a, autres.length - c.k) + ') |'); });
dire('\n**Hasard.** Avec 12 matchs pris au hasard dans le même groupe (' + T + ' tirages), la meilleure lecture sépare aussi bien ou mieux ' + Math.round(100 * pCorr) + ' fois sur 100 (p corrigé ≈ ' + pCorr.toFixed(2).replace('.', ',') + ').');
dire('\nPart de nuls sur les autres matchs joués, toutes lectures confondues : ' + pc(nulsA, autres.length) + '. Une lecture qui marque vraiment le nul doit y dépasser nettement cette part.');
const best = top[0], cb = best ? ctrl(best.f) : null;
dire('\n## 3. Conclusion\n');
dire('- Douze matchs ont toujours des lectures en commun : avec les 16 points des quatre mères, n\'importe quels 12 thèmes partagent au moins 31 parités. Avoir une lecture commune ne suffit donc pas ; il faut qu\'elle sépare ces nuls des autres matchs.');
dire('- Ici, ' + (pCorr >= 0.05 ? 'aucune lecture ne sépare ces ' + nC + ' nuls mieux que le hasard' : 'la meilleure lecture sépare ces nuls mieux que le hasard') + ' : la meilleure, « ' + best.f + ' » (' + best.a + ' nuls sur ' + nC + ', ' + pc(best.k - best.a, temoins.length) + ' des témoins), est atteinte ou dépassée par 12 matchs pris au hasard ' + Math.round(100 * pCorr) + ' fois sur 100. Sur les autres matchs joués, elle donne ' + pc(cb.a, cb.k) + ' de nuls contre ' + pc(nulsA - cb.a, autres.length - cb.k) + ' sans elle.');
dire('- Ces nuls n\'ont donc pas d\'indication commune qui leur soit propre dans ces lectures. Comme le propriétaire le dit, le nul a divers motifs : chacun de ces nuls a sans doute le sien, à chercher match par match, comme pour Lyon – Union Saint-Gilloise.');
const texte = out.join('\n') + '\n';
if (process.argv.includes('--ecrire')) { fs.writeFileSync(path.join(R, 'validation/ETUDE-NULS-SANS-MOTIF.md'), texte); console.log('validation/ETUDE-NULS-SANS-MOTIF.md écrit'); } else console.log(texte);
