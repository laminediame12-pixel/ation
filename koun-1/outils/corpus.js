// MATCHS JOUÉS (S13 : seuls les matchs joués, avec leur score, comptent) — une seule définition pour les outils qui la lisent.
// 213 matchs du réglage (lus jusqu'au 28/11 : scores réels, thèmes 18, lot 2, résultats du 23/11 au 28/11) + 68 matchs du lot joués du 28/11 au 3/12
// (validation/resultats-lot-29-11-au-03-12.json, scores cherchés le 2026-12-04) = 281, + Galatasaray – Rizespor 3-2 du 4/12 (score donné par le propriétaire,
// validation/resultats-2026-12-04.json) = 282, + le thème 11-14-10-8, 2-1 (score donné par le propriétaire le 6/12, équipes et date à préciser,
// validation/resultats-2026-12-06.json) = 283, + Lyon – Union Saint-Gilloise 2-2 (9-4-5-15, joué le 10/12, score donné par le propriétaire le 11/12,
// validation/resultats-2026-12-10.json) = 284. Un même thème n'est compté qu'une fois (le premier lu).
// lot : 'dev' (126 premiers), 'jv' (jamais vus, 26/11 au 28/11), 'nouveau' (joués du 28/11 au 4/12, après le changement des règles du verdict du
// 2026-11-29 ; ils ont servi au réglage du 2026-12-05, l'axe angulaire du thème des filles ; 11-14-10-8 a servi au réglage du 2026-12-06, le nul levé ; les 283 ont jugé B4,
// intégrée le 2026-12-11), 'apres' (score arrivé après le dernier changement des règles du verdict, le 2026-12-11 (B4) : les seuls qui n'ont servi à aucun réglage ; fichiers de
// la liste APRES ; 9-4-5-15 a été joué le 10/12, mais B4 ne s'applique pas à son thème : son verdict est le même avant et après).
// Usage : const C = require('./corpus.js'); C.matchs() → 284 ; C.matchs({ nouveaux: false }) → les 213 du réglage.
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
const lire = f => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8'));
const NOUVEAUX = ['resultats-lot-29-11-au-03-12', 'resultats-2026-12-04', 'resultats-2026-12-06'], APRES = ['resultats-2026-12-10'];
function matchs(o) { o = o || {}; const T = new Map(), aj = (t, s, nom, lot, date, mt) => { const k = t.join('-'); if (!T.has(k)) T.set(k, { m: t, sc: s, nom: nom || '?', lot: lot, date: date || null, mt: Array.isArray(mt) ? mt : null }); };
  lire('validation/scores-reels.json').forEach(x => aj(x.themes, x.score, x.match, 'dev', x.date, x.mi_temps));
  lire('validation/themes-18.json').forEach(x => aj(x.themes, x.score.split('-').map(Number), x.match, 'dev'));
  const l2 = lire('validation/lot-2.json')[0]; aj(l2.themes[0], l2.score.split('-').map(Number), 'lot 2', 'dev');
  ['resultats-aveugles-2026-11-23', 'resultats-aveugles-2026-11-25', 'resultats-2026-11-25'].forEach(f => lire('validation/' + f + '.json').matchs.forEach(x => aj(x.theme, x.score, x.match, 'dev', x.date, x.mi_temps)));
  ['resultats-2026-11-26', 'resultats-2026-11-27', 'resultats-2026-11-28'].forEach(f => lire('validation/' + f + '.json').matchs.forEach(x => aj(x.theme, x.score, x.match, 'jv', x.date, x.mi_temps)));
  if (o.nouveaux !== false) NOUVEAUX.forEach(f => lire('validation/' + f + '.json').matchs.forEach(x => aj(x.theme, x.score, x.match, 'nouveau', x.date, x.mi_temps)));
  if (o.nouveaux !== false) APRES.forEach(f => lire('validation/' + f + '.json').matchs.forEach(x => aj(x.theme, x.score, x.match, 'apres', x.date, x.mi_temps)));
  return [...T.values()]; }
module.exports = { matchs: matchs, NOUVEAUX: NOUVEAUX, APRES: APRES };
