// Fige, avant les matchs, la piste du nul « M10+M11 : même somme dans les deux thèmes » du thème double (principal et vérification ; autrement dit, dans le
// thème somme, M10 et M11 portent la même figure), trouvée le 2026-11-29 par outils/nul_somme_symetrique.js : choisie sur les 126 matchs de développement
// (6 nuls sur 11 contre 21 sur 115), retrouvée sur les 87 jamais vus (4 sur 7 contre 19 sur 80) ; 213 matchs : 10 nuls sur 18 contre 40 sur 195 ; sortie
// d'un criblage de plus de 200 lectures, correction globale 0,20 : non démontrée, à juger ici. Matchs à venir de l'archive : 29 et 30 novembre.
// Le fichier écrit n'est jamais réécrit. Usage : node outils/figer_nul_m10m11_double.js
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), N = K.nom, A = K.additionner;
const SORTIE = path.join(R, 'validation/predictions-nul-m10m11-double-29-30-novembre.json');
if (fs.existsSync(SORTIE)) { console.log('déjà figé : ' + path.relative(R, SORTIE) + ' (jamais réécrit)'); process.exit(0); }
const T = JSON.parse(fs.readFileSync(path.join(R, 'validation/themes-25-30-novembre.json'), 'utf8')).filter(x => x.date >= '2026-11-29');
const matchs = T.map(x => { const m = x.theme.split('-').map(Number), L = M.lire(m), b = L.theme.bases, mv = M.themeVerification(L).meres, v = K.construire(mv).bases, s = K.construire(M.themeSomme(L).meres).bases;
  const piste = A(b[10], b[11]) === A(v[10], v[11]);
  if (piste !== (s[10] === s[11])) throw new Error('équivalence avec le thème somme rompue : ' + x.theme);
  const d = M.verdict(L).decision;
  return { date: x.date, championnat: x.championnat, match: x.equipe1 + ' – ' + x.equipe2, theme: x.theme, verification: mv.join('-'),
    principal: 'M10 ' + N(b[10]) + ' + M11 ' + N(b[11]) + ' = ' + N(A(b[10], b[11])), verif: 'M10 ' + N(v[10]) + ' + M11 ' + N(v[11]) + ' = ' + N(A(v[10], v[11])),
    nul_piste: piste, verdict_moteur: d.resultat === 'N' ? 'égalité' + (d.type ? ' (' + d.type + ')' : '') : d.resultat === '1' ? 'R1' : 'R7', resultat: null }; });
const oui = matchs.filter(x => x.nul_piste);
const doc = { note: 'Prédictions figées le ' + new Date().toISOString() + ' avant les matchs du 29 et du 30 novembre (archive : validation/themes-25-30-novembre.json). Piste du nul (propriétaire, 2026-11-29 : sommes symétriques dans le thème double, base et résultante) : « M10+M11 : même somme dans les deux thèmes », la même condition en base et en résultante, soit M10 = M11 dans le thème somme. Trouvée par criblage (outils/nul_somme_symetrique.js) : développement 6 nuls sur 11 contre 21 sur 115, jamais vus 4 sur 7 contre 19 sur 80, 213 matchs 10 sur 18 contre 40 sur 195, correction globale 0,20. Jugement : part de nuls dans les matchs où la piste est vraie, contre les autres matchs du lot. Rien n\'est intégré au moteur.',
  fige_le: new Date().toISOString(), matchs_piste: oui.length, matchs };
fs.writeFileSync(SORTIE, JSON.stringify(doc, null, 1) + '\n');
console.log(matchs.length + ' matchs figés · nul annoncé par la piste : ' + oui.length + ' · égalité annoncée par le moteur : ' + matchs.filter(x => /égalité/.test(x.verdict_moteur)).length);
oui.forEach(x => console.log('  ' + x.date.slice(8) + '/11 ' + x.championnat.padEnd(18) + x.match.padEnd(36) + x.theme.padEnd(12) + 'moteur : ' + x.verdict_moteur));
