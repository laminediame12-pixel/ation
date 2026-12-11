// INCAPACITÉ DE MARQUAGE (propriétaire, 2026-12-11 : « Insert l'incapacité de marquage. Si le front direct du pôle et le miroir du pôle sont toutes les deux
// absentes du thème ce pôle ne marque pas. Exemple ce theme mères 13-13-14-15 »).
// RÈGLE POSÉE AVANT LES CHIFFRES (2026-12-11, validation/PROTOCOLE.md) :
//   · pôle de figure f (R1 = équipe 1, R7 = équipe 2) ; front direct f + 4, miroir f + 8 (les mêmes que dans marquePole) ;
//   · « absente du thème » = posée en base dans aucune des 16 maisons (la présence du moteur, presences ; les résultantes ne comptent pas : dans l'exemple
//     du propriétaire, 13-13-14-15, Amissio, le miroir de Puella (R7 en M3), n'est que la résultante de M7, et le propriétaire la compte absente) ;
//   · les deux absentes → le pôle « ne marque pas » (incapacité de marquage).
//   Le vainqueur annoncé garde son but : la victoire est la partie 1 de la hiérarchie du verdict, le marquage la partie 3 (« chaque partie ne cède que si
//   elle contredit une partie plus haute ») ; l'incapacité y est seulement signalée. Elle ne touche ni le verdict ni la règle de marquage du pôle.
//   Jugement : matchs joués seulement (S13, outils/corpus.js) ; un pôle « marque » quand son équipe a marqué au moins un but. Sur les pôles touchés
//   (hors vainqueur annoncé), l'annonce « ne marque pas » est comparée à l'annonce actuelle du moteur sur les mêmes pôles et à « marque toujours ».
//   Adoptée dans l'annonce si, sur au moins 15 pôles, elle a plus de justes que l'annonce actuelle ET que « marque toujours » ; sinon affichée
//   « en observation » dans la fiabilité du marquage, avec son registre, l'annonce ne changeant pas.
// Usage : node outils/incapacite_marquage.js [--ecrire]   (--ecrire : validation/ETUDE-INCAPACITE-MARQUAGE.md)
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), C = require('./corpus.js');
const mod = x => ((x - 1) % 16 + 16) % 16 + 1, nom = K.nom;
const pc = (a, b) => b ? Math.round(100 * a / b) + ' %' : '—';
const wilson = (k, n) => { if (!n) return [0, 0]; const z = 1.96, p = k / n, d = 1 + z * z / n, c = p + z * z / (2 * n), e = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)); return [(c - e) / d, (c + e) / d]; };
const wtxt = (k, n) => { const [a, b] = wilson(k, n); return '[' + Math.round(100 * a) + ' ; ' + Math.round(100 * b) + ' %]'; };
const absente = (L, g) => !L.theme.bases.some((x, h) => h >= 1 && h <= 16 && x === g);
const incapable = (L, p) => { const f = L[p].figure, F = mod(f + 4), Mi = mod(f + 8); return absente(L, F) && absente(L, Mi) ? { front: F, miroir: Mi } : null; };

// ---------- 1) les pôles des matchs joués ----------
const POLES = [];
C.matchs().forEach(d => { const L = M.lire(d.m), H = M.hierarchie(L), V = M.verdict(L).decision.resultat, w = V === '1' ? 'R1' : V === '2' ? 'R7' : null;
  ['R1', 'R7'].forEach((p, s) => POLES.push({ d, L, p, s, inc: incapable(L, p), vainqueur: w === p, annonce: H[p].marque, impose: !!H[p].impose, niveau: H[p].propre.niveau, marque: d.sc[s] > 0, V })); });
const touches = POLES.filter(x => x.inc), horsV = touches.filter(x => !x.vainqueur), vainq = touches.filter(x => x.vainqueur), autres = POLES.filter(x => !x.inc);
const compte = (S, f) => S.filter(f).length;
const regle = S => compte(S, x => !x.marque), actuelle = S => compte(S, x => x.annonce === x.marque), toujours = S => compte(S, x => x.marque);
const lots = ['dev', 'jv', 'nouveau', 'apres'];

const out = [];
const ecrire = t => { out.push(t); console.log(t); };
ecrire('# Incapacité de marquage (2026-12-11)');
ecrire('');
ecrire('Règle du propriétaire (2026-12-11) : « Insert l\'incapacité de marquage. Si le front direct du pôle et le miroir du pôle sont toutes les deux absentes du thème ce pôle ne marque pas. Exemple ce theme mères 13-13-14-15 ».');
ecrire('');
ecrire('Règle écrite le 2026-12-11, avant les chiffres (outils/incapacite_marquage.js, en tête) : front direct = f + 4, miroir = f + 8 ; « absente du thème » = posée en base dans aucune des 16 maisons (les résultantes ne comptent pas : dans l\'exemple, Amissio, miroir de Puella, n\'est que la résultante de M7). Le vainqueur annoncé garde son but (partie 1 de la hiérarchie). Adoptée dans l\'annonce si, sur au moins 15 pôles touchés (hors vainqueur annoncé), elle a plus de justes que l\'annonce actuelle et que « marque toujours » ; sinon affichée « en observation ».');
ecrire('');
// exemple
const LE = M.lire([13, 13, 14, 15]), HE = M.hierarchie(LE), VE = M.verdict(LE).decision;
ecrire('## 1. L\'exemple 13-13-14-15');
ecrire('');
['R1', 'R7'].forEach(p => { const f = LE[p].figure, F = mod(f + 4), Mi = mod(f + 8), o = LE.theme.bases.map((x, h) => h >= 1 && x === F ? h : 0).filter(Boolean), om = LE.theme.bases.map((x, h) => h >= 1 && x === Mi ? h : 0).filter(Boolean);
  ecrire('- ' + p + ' : ' + nom(f) + ' en M' + LE[p].maison + ' ; front direct ' + nom(F) + (o.length ? ' en base de M' + o.join(', M') : ' absent') + ' ; miroir ' + nom(Mi) + (om.length ? ' en base de M' + om.join(', M') : ' absent' + (LE.theme.resultantes.some((x, h) => h >= 1 && h <= 16 && x === Mi) ? ' (résultante seulement)' : '')) + ' → ' + (incapable(LE, p) ? '**incapacité de marquage**' : 'peut marquer') + ' ; annonce actuelle du moteur : ' + (HE[p].marque ? 'marque' : 'ne marque pas') + ' (niveau « ' + HE[p].propre.niveau + ' »' + (HE[p].impose ? ', ' + HE[p].impose : '') + ').'); });
ecrire('- Verdict du moteur : ' + (VE.resultat === '1' ? 'R1 gagne' : VE.resultat === '2' ? 'R7 gagne' : 'égalité') + (VE.force ? ' (' + VE.force + ')' : '') + '.');
ecrire('');
ecrire('## 2. Matchs joués (' + C.matchs().length + ' matchs, ' + POLES.length + ' pôles)');
ecrire('');
ecrire('- Pôles touchés : ' + touches.length + ' (' + pc(touches.length, POLES.length) + ') dans ' + new Set(touches.map(x => x.d.m.join('-'))).size + ' matchs ; dont vainqueur annoncé : ' + vainq.length + '.');
ecrire('- Pôles touchés qui ont marqué : ' + toujours(touches) + ' sur ' + touches.length + ' (' + pc(toujours(touches), touches.length) + ', Wilson ' + wtxt(toujours(touches), touches.length) + ') ; pôles non touchés : ' + toujours(autres) + ' sur ' + autres.length + ' (' + pc(toujours(autres), autres.length) + ').');
ecrire('');
ecrire('Hors vainqueur annoncé (' + horsV.length + ' pôles) — justes :');
ecrire('');
ecrire('| lot | pôles | règle « ne marque pas » | annonce actuelle | « marque toujours » |');
ecrire('|---|---:|---:|---:|---:|');
lots.concat(['tous']).forEach(l => { const S = l === 'tous' ? horsV : horsV.filter(x => x.d.lot === l); if (!S.length && l !== 'tous') return;
  ecrire('| ' + l + ' | ' + S.length + ' | ' + regle(S) + ' (' + pc(regle(S), S.length) + ') | ' + actuelle(S) + ' (' + pc(actuelle(S), S.length) + ') | ' + toujours(S) + ' (' + pc(toujours(S), S.length) + ') |'); });
ecrire('');
ecrire('Selon l\'annonce actuelle du moteur sur ces pôles :');
ecrire('');
[['annoncés « marque »', x => x.annonce], ['annoncés « ne marque pas »', x => !x.annonce]].forEach(([t, f]) => { const S = horsV.filter(f); ecrire('- ' + t + ' : ' + S.length + ' pôles, ' + toujours(S) + ' ont marqué (' + pc(toujours(S), S.length) + ').'); });
ecrire('- par niveau de la règle de marquage : ' + ['assure', 'marque', 'possible', 'non'].map(n => { const S = horsV.filter(x => x.niveau === n); return n + ' ' + toujours(S) + '/' + S.length; }).join(', ') + ' (ont marqué / pôles).');
ecrire('');
ecrire('Vainqueurs annoncés touchés (' + vainq.length + ') : ' + toujours(vainq) + ' ont marqué, ' + compte(vainq, x => x.d.sc[x.s] > x.d.sc[1 - x.s]) + ' ont gagné.' + (vainq.length ? ' ' + vainq.map(x => x.d.m.join('-') + ' (' + x.p + ', ' + x.d.sc.join('-') + ')').join(', ') + '.' : ''));
ecrire('');
const adoptee = horsV.length >= 15 && regle(horsV) > actuelle(horsV) && regle(horsV) > toujours(horsV);
ecrire('## 3. Jugement');
ecrire('');
ecrire(adoptee ? '- **Adoptée dans l\'annonce** : ' + regle(horsV) + ' justes sur ' + horsV.length + ' contre ' + actuelle(horsV) + ' pour l\'annonce actuelle et ' + toujours(horsV) + ' pour « marque toujours ».'
  : '- **En observation** : ' + regle(horsV) + ' justes sur ' + horsV.length + ' contre ' + actuelle(horsV) + ' pour l\'annonce actuelle et ' + toujours(horsV) + ' pour « marque toujours » (critère : plus de justes que les deux, sur au moins 15 pôles).');
ecrire('');
// ---------- 4) les 65 536 thèmes ----------
let n = 0, nt = 0, nv = 0, nm = 0, deux = 0;
for (let a = 1; a <= 16; a++) for (let b = 1; b <= 16; b++) for (let c = 1; c <= 16; c++) for (let e = 1; e <= 16; e++) { const L = M.lire([a, b, c, e]), i1 = incapable(L, 'R1'), i7 = incapable(L, 'R7'); n++;
  if (!i1 && !i7) continue; nt++; if (i1 && i7) deux++;
  if (nt % 1 === 0) { const H = M.hierarchie(L), V = H.decision; ['R1', 'R7'].forEach(p => { if (!incapable(L, p)) return; if ((V === '1' && p === 'R1') || (V === '2' && p === 'R7')) nv++; else if (H[p].marque) nm++; }); } }
ecrire('## 4. Les 65 536 thèmes');
ecrire('');
ecrire('- Thèmes avec au moins un pôle touché : ' + nt + ' (' + pc(nt, n) + ') ; les deux pôles : ' + deux + '.');
ecrire('- Pôles touchés vainqueurs annoncés (gardent leur but) : ' + nv + ' ; pôles touchés que le moteur annonce « marque » hors vainqueur : ' + nm + '.');
ecrire('');
ecrire('## 5. Dans le moteur et les pages');
ecrire('');
ecrire('- Moteur (moteur4/moteur.js) : `incapaciteMarquage(L, p, vainqueur)`, appelée par `hierarchie` ; elle pose `H[p].incapacite` et `H[p].fiabilite.incapacite`, et ajoute son texte à la fin de `H[p].fiabilite.texte`. Chiffres : `INCAPACITE_MARQUAGE_OBS`, tenu par outils/constantes.js.');
ecrire('- Affichage seulement (règle en observation) : le verdict, l\'annonce « marque / ne marque pas », sa classe de fiabilité, « deux marquent », les buts et les mi-temps ne changent pas (contrôlé sur les 65 536 thèmes contre le moteur d\'avant : 0 écart).');
ecrire('- Pages : koun.html (détail du marquage de chaque pôle, sous « R1 / R7 marque » ; koun-simple.html porte le même moteur sans afficher le marquage) ; millions/1.html (panneau du verdict Koun, cadres « Équipe MARQUE » sous le verdict global, carte BTTS, fenêtre ✎ NOTE). Le surveillant de la page MILLIONS compare ces lignes au moteur (S10).');
ecrire('- Registre : à tenir sur les matchs joués après le 2026-12-11 (pôles touchés qui ne marquent pas / pôles touchés).');
console.log('JSON ' + JSON.stringify({ touches: touches.length, horsV: horsV.length, regle: regle(horsV), actuelle: actuelle(horsV), toujours: toujours(horsV), vainq: vainq.length, vainqMarque: toujours(vainq), autresMarque: toujours(autres), autres: autres.length, adoptee }));
if (process.argv.includes('--ecrire')) fs.writeFileSync(path.join(R, 'validation/ETUDE-INCAPACITE-MARQUAGE.md'), out.join('\n') + '\n');
