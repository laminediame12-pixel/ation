// INCAPACITÉ DE MARQUAGE CONTRÔLÉE PAR LE THÈME DE VÉRIFICATION (propriétaire, 2026-12-11, en réponse à « L'incapacité de marquage est pour l'instant
// seulement affichée, car sur les matchs joués, 69 des 92 pôles touchés ont quand même marqué » : « Verifie bien leur vérification pour celles qui sont
// valide »). Suite de outils/incapacite_marquage.js (INCAPACITE-MARQUAGE-2026-12-11).
// RÈGLE POSÉE AVANT LES CHIFFRES (2026-12-11, validation/PROTOCOLE.md ; registre INCAPACITE-VERIFIEE-2026-12-11) :
//   · pôle touché dans le thème principal : figure f, front direct f + 4 et miroir f + 8 posés en base dans aucune des 16 maisons (règle du 2026-12-11) ;
//   · thème de vérification : mères = bases de M1, M4, M7, M10 du principal (themeVerification) ; le pôle y garde sa maison et y a la figure g (lecture du
//     moteur, comme pour la migration des pôles) ;
//   · lecture retenue (V1) : l'incapacité est « valide » quand elle se retrouve dans la vérification : front direct g + 4 et miroir g + 8 posés en base dans
//     aucune des 16 maisons de la vérification. Le pôle touché dont l'incapacité est valide ne marque pas ;
//   · lecture secondaire (V2), donnée pour information et non jugée : les mêmes figures que dans le principal, f + 4 et f + 8, absentes aussi des 16 bases
//     de la vérification ;
//   · le vainqueur annoncé garde son but (la victoire passe avant le marquage), comme pour l'incapacité du principal ;
//   · jugement : matchs joués seulement (S13, outils/corpus.js) ; un pôle marque quand son équipe a marqué au moins un but. Sur les pôles dont l'incapacité
//     est valide, hors vainqueur annoncé, « ne marque pas » est comparé à l'annonce actuelle du moteur et à « marque toujours » sur les mêmes pôles.
//     Adoptée dans l'annonce si, sur au moins 15 pôles, elle a plus de justes que les deux ; sinon en observation ;
//   · « celles qui sont valides » se lit aussi à l'envers : parmi les pôles touchés qui n'ont pas marqué (la règle était juste), combien ont une incapacité
//     valide dans la vérification, contre combien parmi ceux qui ont marqué. C'est une description : elle ne décide rien.
// Usage : node outils/incapacite_verification.js [--ecrire]   (--ecrire : validation/ETUDE-INCAPACITE-VERIFICATION.md)
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), C = require('./corpus.js');
const mod = x => ((x - 1) % 16 + 16) % 16 + 1, nom = K.nom;
const pc = (a, b) => b ? Math.round(100 * a / b) + ' %' : '—';
const wilson = (k, n) => { if (!n) return [0, 0]; const z = 1.96, p = k / n, d = 1 + z * z / n, c = p + z * z / (2 * n), e = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)); return [(c - e) / d, (c + e) / d]; };
const wtxt = (k, n) => { const [a, b] = wilson(k, n); return '[' + Math.round(100 * a) + ' ; ' + Math.round(100 * b) + ' %]'; };
const absente = (L, g) => !L.theme.bases.some((x, h) => h >= 1 && h <= 16 && x === g);
const incapable = (L, p) => { const f = L[p].figure, F = mod(f + 4), Mi = mod(f + 8); return absente(L, F) && absente(L, Mi) ? { figure: f, front: F, miroir: Mi } : null; };
const ou = (L, g) => { const h = L.theme.bases.map((x, i) => i >= 1 && i <= 16 && x === g ? i : 0).filter(Boolean); return h.length ? 'M' + h.join(', M') : 'absente'; };
// un pôle : incapacité du principal, sa figure dans la vérification, V1 et V2
function lirePole(L, p) {
  const inc = incapable(L, p); if (!inc) return null;
  const LV = M.lire(M.themeVerification(L).meres), g = LV[p].figure, v1 = incapable(LV, p), v2 = absente(LV, inc.front) && absente(LV, inc.miroir);
  return { inc, LV, g, maisonV: LV[p].maison, v1, v2 };
}

// ---------- 1) les pôles des matchs joués ----------
const POLES = [];
C.matchs().forEach(d => { const L = M.lire(d.m), H = M.hierarchie(L), V = M.verdict(L).decision.resultat, w = V === '1' ? 'R1' : V === '2' ? 'R7' : null;
  ['R1', 'R7'].forEach((p, s) => { const x = lirePole(L, p); if (x) POLES.push(Object.assign(x, { d, L, p, s, vainqueur: w === p, annonce: H[p].marque, marque: d.sc[s] > 0 })); }); });
const compte = (S, f) => S.filter(f).length, regle = S => compte(S, x => !x.marque), actuelle = S => compte(S, x => x.annonce === x.marque), toujours = S => compte(S, x => x.marque);
const lots = ['dev', 'jv', 'nouveau', 'apres'], horsV = POLES.filter(x => !x.vainqueur), vainq = POLES.filter(x => x.vainqueur);
const V1 = horsV.filter(x => x.v1), V2 = horsV.filter(x => x.v2);

const out = [], ecrire = t => { out.push(t); console.log(t); };
ecrire('# Incapacité de marquage contrôlée par le thème de vérification (2026-12-11)');
ecrire('');
ecrire('Demande du propriétaire (2026-12-11), sur « 69 des 92 pôles touchés ont quand même marqué » : « Verifie bien leur vérification pour celles qui sont valide ».');
ecrire('');
ecrire('Règle écrite le 2026-12-11, avant les chiffres (outils/incapacite_verification.js, en tête ; registre INCAPACITE-VERIFIEE-2026-12-11) :');
ecrire('');
ecrire('- pôle touché dans le principal : son front direct (f + 4) et son miroir (f + 8) ne sont posés en base dans aucune des 16 maisons ;');
ecrire('- dans le thème de vérification (mères : M1, M4, M7, M10 du principal), le pôle garde sa maison et y a la figure g ;');
ecrire('- **lecture retenue (V1)** : l\'incapacité est valide quand elle se retrouve dans la vérification (g + 4 et g + 8 absents des 16 bases de la vérification) ; le pôle ne marque pas ;');
ecrire('- lecture secondaire (V2), pour information : les mêmes figures f + 4 et f + 8 sont absentes aussi des 16 bases de la vérification ;');
ecrire('- le vainqueur annoncé garde son but ; jugement sur les matchs joués, hors vainqueur annoncé : adoptée si, sur au moins 15 pôles, « ne marque pas » a plus de justes que l\'annonce actuelle et que « marque toujours ».');
ecrire('');
ecrire('## 1. Les pôles touchés et leur vérification');
ecrire('');
ecrire('| pôles touchés | n | n\'ont pas marqué | ont marqué |');
ecrire('|---|---:|---:|---:|');
[['tous', POLES], ['incapacité valide dans la vérification (V1)', POLES.filter(x => x.v1)], ['non valide dans la vérification (V1)', POLES.filter(x => !x.v1)], ['mêmes figures absentes de la vérification (V2)', POLES.filter(x => x.v2)], ['mêmes figures présentes dans la vérification (V2)', POLES.filter(x => !x.v2)]]
  .forEach(([t, S]) => ecrire('| ' + t + ' | ' + S.length + ' | ' + regle(S) + ' (' + pc(regle(S), S.length) + ') | ' + toujours(S) + ' (' + pc(toujours(S), S.length) + ') |'));
ecrire('');
const nonMarque = POLES.filter(x => !x.marque), marque = POLES.filter(x => x.marque);
ecrire('Lu à l\'envers (« celles qui sont valides ») : parmi les ' + nonMarque.length + ' pôles touchés qui n\'ont pas marqué, ' + compte(nonMarque, x => x.v1) + ' ont une incapacité valide dans la vérification (V1, ' + pc(compte(nonMarque, x => x.v1), nonMarque.length) + ') et ' + compte(nonMarque, x => x.v2) + ' ont les mêmes figures absentes (V2) ; parmi les ' + marque.length + ' qui ont marqué : ' + compte(marque, x => x.v1) + ' (V1, ' + pc(compte(marque, x => x.v1), marque.length) + ') et ' + compte(marque, x => x.v2) + ' (V2).');
ecrire('');
ecrire('## 2. Jugement (hors vainqueur annoncé)');
ecrire('');
ecrire('| lecture | lot | pôles | « ne marque pas » | annonce actuelle | « marque toujours » |');
ecrire('|---|---|---:|---:|---:|---:|');
[['V1 (retenue)', V1], ['V2 (information)', V2], ['incapacité du principal seule', horsV]].forEach(([t, T]) => lots.concat(['tous']).forEach(l => { const S = l === 'tous' ? T : T.filter(x => x.d.lot === l); if (!S.length && l !== 'tous') return;
  ecrire('| ' + t + ' | ' + l + ' | ' + S.length + ' | ' + regle(S) + ' (' + pc(regle(S), S.length) + ') | ' + actuelle(S) + ' (' + pc(actuelle(S), S.length) + ') | ' + toujours(S) + ' (' + pc(toujours(S), S.length) + ') |'); }));
ecrire('');
const adoptee = V1.length >= 15 && regle(V1) > actuelle(V1) && regle(V1) > toujours(V1);
ecrire(adoptee ? '- **V1 adoptée dans l\'annonce** : ' + regle(V1) + ' justes sur ' + V1.length + ' contre ' + actuelle(V1) + ' pour l\'annonce actuelle et ' + toujours(V1) + ' pour « marque toujours ».'
  : '- **V1 en observation** : ' + regle(V1) + ' justes sur ' + V1.length + ' (« ne marque pas », Wilson ' + wtxt(regle(V1), V1.length) + ') contre ' + actuelle(V1) + ' pour l\'annonce actuelle et ' + toujours(V1) + ' pour « marque toujours »' + (V1.length < 15 ? ' ; moins de 15 pôles : pas de jugement possible' : '') + ' (critère : plus de justes que les deux, sur au moins 15 pôles).');
ecrire('- Vainqueurs annoncés touchés (' + vainq.length + ', gardent leur but) : V1 valide pour ' + compte(vainq, x => x.v1) + ', dont ' + compte(vainq.filter(x => x.v1), x => x.marque) + ' ont marqué.');
ecrire('');
ecrire('## 3. Pôle par pôle (matchs joués)');
ecrire('');
ecrire('| match | thème | score | pôle | figure (principal) | front direct · miroir | vérification | figure (vérification) | front direct · miroir (vérification) | V1 | V2 | annonce actuelle | a marqué |');
ecrire('|---|---|---|---|---|---|---|---|---|---|---|---|---|');
POLES.slice().sort((a, b) => (a.marque - b.marque) || (b.v1 - a.v1)).forEach(x => { const LV = x.LV, F2 = mod(x.g + 4), M2 = mod(x.g + 8);
  ecrire('| ' + x.d.nom + (x.vainqueur ? ' (vainqueur annoncé)' : '') + ' | ' + x.d.m.join('-') + ' | ' + x.d.sc.join('-') + ' | ' + x.p + ' M' + x.L[x.p].maison + ' | ' + nom(x.inc.figure) + ' | ' + nom(x.inc.front) + ' · ' + nom(x.inc.miroir) + ' | ' + LV.theme.meres.join('-') + ' | ' + nom(x.g) + ' (M' + x.maisonV + ') | ' + nom(F2) + ' ' + ou(LV, F2) + ' · ' + nom(M2) + ' ' + ou(LV, M2) + ' | ' + (x.v1 ? 'valide' : '—') + ' | ' + (x.v2 ? 'absentes' : '—') + ' | ' + (x.annonce ? 'marque' : 'ne marque pas') + ' | ' + (x.marque ? 'oui' : '**non**') + ' |'); });
ecrire('');
// ---------- 4) les 65 536 thèmes ----------
let n = 0, p0 = 0, p1 = 0, p2 = 0, t1 = 0;
for (let a = 1; a <= 16; a++) for (let b = 1; b <= 16; b++) for (let c = 1; c <= 16; c++) for (let e = 1; e <= 16; e++) { const L = M.lire([a, b, c, e]); n++; let un = false;
  ['R1', 'R7'].forEach(p => { const x = lirePole(L, p); if (!x) return; p0++; if (x.v1) { p1++; un = true; } if (x.v2) p2++; }); if (un) t1++; }
ecrire('## 4. Les 65 536 thèmes');
ecrire('');
ecrire('- Pôles touchés dans le principal : ' + p0 + ' ; incapacité valide dans la vérification (V1) : ' + p1 + ' (' + pc(p1, p0) + ') dans ' + t1 + ' thèmes ; mêmes figures absentes de la vérification (V2) : ' + p2 + ' (' + pc(p2, p0) + ').');
ecrire('');
ecrire('## 5. Registre');
ecrire('');
ecrire('- À tenir sur les matchs joués après le 2026-12-11 : pôles à incapacité valide (V1, hors vainqueur annoncé) qui ne marquent pas / pôles à incapacité valide.');
console.log('JSON ' + JSON.stringify({ touches: POLES.length, v1: compte(POLES, x => x.v1), v1Marque: compte(POLES.filter(x => x.v1), x => x.marque), v2: compte(POLES, x => x.v2), v2Marque: compte(POLES.filter(x => x.v2), x => x.marque),
  horsV: horsV.length, V1: V1.length, regleV1: regle(V1), actuelleV1: actuelle(V1), toujoursV1: toujours(V1), V2: V2.length, regleV2: regle(V2), actuelleV2: actuelle(V2), toujoursV2: toujours(V2), adoptee, p0, p1, p2, t1 }));
if (process.argv.includes('--ecrire')) fs.writeFileSync(path.join(R, 'validation/ETUDE-INCAPACITE-VERIFICATION.md'), out.join('\n') + '\n');
