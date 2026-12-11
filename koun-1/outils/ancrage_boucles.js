// ANCRAGE DES BOUCLES (propriétaire, 2026-12-06 : « un algorithme [qui] dicte [au] moteur la boucle la plus ancrée, solide offensivement et défensivement ;
// Puer en M1 comme base est offensif, comme résultante en M1 il est défensif puisqu'il bloque, et s'il est ancré ailleurs son niveau actif détermine sa force ;
// le front le plus ancré veut dire aussi que son protecteur est au moins résistant pour attaquer […] ; teste-le seulement sur 5 thèmes »).
// Règle (écrite avant toute mesure) : moteur4/moteur.js, lectureAncrage ; étude : validation/ETUDE-ANCRAGE-BOUCLES.md.
//   1. Contrôles du mécanisme sur les 65 536 thèmes : forces recalculées sans les fonctions du moteur, offense, défense, protecteur résistant, qui dicte.
//   2. Le test sur 5 thèmes : les 5 matchs joués les plus récents où la boucle la plus ancrée ne donne pas le verdict du moteur (choisis par la date, pas
//      par le résultat) — l'ancrage de chaque figure des deux boucles, les deux verdicts et le score réel.
//   3. Le bilan sur tous les matchs joués (S13 ; outils/corpus.js), les lectures données pour information, et la piste des buts marqués.
// Usage : node outils/ancrage_boucles.js
const M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), C = require('./corpus.js'), N = K.nom, mod = n => ((n - 1) % 16 + 16) % 16 + 1;
const res = d => d.sc[0] > d.sc[1] ? '1' : d.sc[0] < d.sc[1] ? '2' : 'N', nomV = v => v === 'N' ? 'égalité' : v === '1' ? 'R1' : 'R7';
let ecarts = 0; const ecart = t => { ecarts++; if (ecarts <= 20) console.log('  ✖ ' + t); };

// ── 1. Contrôles du mécanisme (65 536 thèmes)
console.log('1. Mécanisme, sur les 65 536 thèmes');
// force recalculée : 4 dans la maison de repos ; ailleurs, les niveaux actifs de la figure qui rencontrent un niveau actif de la maison (1 + 1 = 2)
const force = (g, h) => g === h ? 4 : [0, 1, 2, 3].filter(l => K.niveaux(g)[l] === 1 && K.niveaux(h)[l] === 1).length;
for (let g = 1; g <= 16; g++) for (let h = 1; h <= 16; h++) { if (M.forceAncrage(g, h) !== force(g, h)) ecart('force de ' + N(g) + ' en M' + h); if (g !== h && force(g, h) > 3) ecart('force de plus de 3 hors de la maison de repos'); }
if (M.forceAncrage(3, 12) !== 2 || M.forceAncrage(3, 6) !== 1 || M.forceAncrage(1, 1) !== 4) ecart('exemples : Caput en M12 (Eau, Terre) 2, Caput en M6 (Eau) 1, Puer en M1 4');
let nEg = 0, nMeme = 0, nArret = 0, nRepos = 0;
for (let q = 0; q < 65536; q++) {
  const meres = [q & 15, (q >> 4) & 15, (q >> 8) & 15, (q >> 12) & 15].map(x => x + 1), L = M.lire(meres), b = L.theme.bases, r = L.theme.resultantes, A = M.lectureAncrage(L, 'moteur');
  ['R1', 'R7'].forEach(p => { const P = L[p].figure; let O = 0, D = 0;
    [P, mod(P + 4), mod(P + 8), mod(P + 12)].forEach((f, i) => { const w = [2, 2, 1, 1][i], pr = mod(f - 6); let ob = 0, dr = 0, fp = 0;
      for (let h = 1; h <= 16; h++) { if (b[h] === f) ob += force(f, h); if (h < 16 && f !== 16 && r[h] === f) dr += force(f, h); if (b[h] === pr) fp += force(pr, h); if (h < 16 && pr !== 16 && r[h] === pr) fp += force(pr, h); }
      if (fp === 0 && ob > 0) nArret++; O += fp > 0 ? w * ob : 0; D += w * dr;
      // la figure reproduite par Populus (Puer en résultante de M1 : Populus en base de M1) a pleine force en défense
      if (b[f] === 16 && f < 16) { nRepos++; if (!A[p].figures[i].resultante.some(x => x.maison === f && x.force === 4)) ecart(meres.join('-') + ' : ' + N(f) + ' reproduite par Populus en M' + f + ' sans pleine force'); } });
    if (O !== A[p].offense || D !== A[p].defense || A[p].ancrage !== O + D) ecart(meres.join('-') + ' ' + p + ' : offense ' + O + ', défense ' + D + ' contre ' + A[p].offense + ', ' + A[p].defense); });
  const d = A.R1.ancrage > A.R7.ancrage ? 'R1' : A.R7.ancrage > A.R1.ancrage ? 'R7' : null;
  if (A.dicte !== d) ecart(meres.join('-') + ' : la boucle qui dicte');
  if (!d) { nEg++; if (A.resultat !== 'moteur') ecart(meres.join('-') + ' : à égalité d\'ancrage, le verdict du moteur ne reste pas'); } else if (A.resultat !== (d === 'R1' ? '1' : '2')) ecart(meres.join('-') + ' : la boucle la plus ancrée ne dicte pas sa victoire');
  if (L.R1.figure === L.R7.figure) { nMeme++; if (d) ecart(meres.join('-') + ' : même figure aux deux pôles, et pourtant une boucle dicte'); }
}
console.log('  égalités d\'ancrage : ' + nEg + ' ; même figure aux deux pôles (toujours égalité) : ' + nMeme + ' ; offenses arrêtées faute de protecteur résistant : ' + nArret + ' ; figures reproduites par Populus (pleine force en défense) : ' + nRepos);
console.log('  écarts : ' + ecarts + '\n');

// ── 2. et 3. Matchs joués
const D = C.matchs().map(d => { const L = M.lire(d.m), V = M.verdict(L); return { d, L, V, A: V.ancrage, v: V.decision.resultat, x: V.ancrage.resultat, r: res(d) }; });
const diff = D.filter(o => o.v !== o.x), parDate = diff.slice().sort((a, c) => (c.d.date || '') < (a.d.date || '') ? -1 : (c.d.date || '') > (a.d.date || '') ? 1 : 0);
const pos = l => l.length ? l.map(x => 'M' + x.maison + ' (' + x.force + ')').join(', ') : '—';
console.log('2. Test sur 5 thèmes : les 5 matchs joués les plus récents où la boucle la plus ancrée ne donne pas le verdict du moteur');
const j5 = { ancrage: 0, moteur: 0, aucun: 0 };
parDate.slice(0, 5).forEach((o, i) => { const k = o.x === o.r ? 'ancrage' : o.v === o.r ? 'moteur' : 'aucun'; j5[k]++;
  console.log('  ' + (i + 1) + '. ' + o.d.nom + ' ' + o.d.sc.join('-') + ' (' + o.d.date + ', mères ' + o.d.m.join('-') + ')');
  ['R1', 'R7'].forEach(p => { const B = o.A[p]; console.log('     ' + p + ' ' + N(B.figure) + ' (front ' + B.front + ') : offense ' + B.offense + ', défense ' + B.defense + ' → ancrage ' + B.ancrage);
    B.figures.forEach(f => console.log('       ' + (f.role + ' ×' + f.poids).padEnd(22) + N(f.figure).padEnd(15) + ' base ' + pos(f.base) + ' ; résultante ' + pos(f.resultante) + ' ; protecteur ' + N(f.protecteur.figure) + ', force ' + f.protecteur.force
      + (f.protecteur.resistant ? '' : ' : pas résistant' + (f.offenseArretee ? ', offense ' + f.offenseArretee + ' arrêtée' : '')))); });
  console.log('     boucle la plus ancrée : ' + (o.A.dicte || 'aucune') + ' → ' + nomV(o.x) + ' · verdict du moteur : ' + nomV(o.v) + ' (' + o.V.decision.etape + ') · score réel : ' + nomV(o.r) + ' → '
    + (k === 'ancrage' ? 'l\'ancrage a raison' : k === 'moteur' ? 'le verdict a raison' : 'aucun des deux')); });
console.log('  sur ces 5 : l\'ancrage a raison ' + j5.ancrage + ' fois, le verdict ' + j5.moteur + ' fois, aucun des deux ' + j5.aucun + ' fois\n');
const n = f => D.filter(f).length, o = M.lectureAncrage(M.lire([1, 1, 1, 1])).obs;
console.log('3. Tous les matchs joués (' + D.length + ') : ancrage ' + n(x => x.x === x.r) + ' justes, verdict du moteur ' + n(x => x.v === x.r) + ' justes, toujours R1 ' + n(x => x.r === '1') + ' ; une boucle dicte ' + n(x => x.A.dicte) + ' fois ; les deux diffèrent ' + diff.length
  + ' fois : l\'ancrage a raison ' + n(x => x.v !== x.x && x.x === x.r) + ', le verdict ' + n(x => x.v !== x.x && x.v === x.r) + ', aucun ' + n(x => x.v !== x.x && x.x !== x.r && x.v !== x.r));
['dev', 'jv', 'nouveau', 'apres'].forEach(l => { const S = D.filter(x => x.d.lot === l); if (S.length) console.log('   lot ' + l + ' (' + S.length + ') : ancrage ' + S.filter(x => x.x === x.r).length + ', verdict ' + S.filter(x => x.v === x.r).length); });
const sg = (a, c) => a > c ? '1' : a < c ? '2' : null;
console.log('   pour information : offense seule ' + n(x => (sg(x.A.R1.offense, x.A.R7.offense) || x.v) === x.r) + ' justes, défense seule ' + n(x => (sg(x.A.R1.defense, x.A.R7.defense) || x.v) === x.r) + ', égalité d\'ancrage lue comme égalité ' + n(x => (x.A.dicte ? x.x : 'N') === x.r));
const B = { haut: [0, 0, 0], milieu: [0, 0, 0], bas: [0, 0, 0] };
D.forEach(x => ['R1', 'R7'].forEach((p, i) => { const of = x.A[p].offense, k = of >= 7 ? 'haut' : of < 3 ? 'bas' : 'milieu'; B[k][0]++; B[k][1] += x.d.sc[i]; B[k][2] += x.d.sc[1 - i]; }));
console.log('   piste (vue après la mesure) — buts par match selon l\'offense du camp : ' + Object.entries(B).map(([k, v]) => k + ' ' + v[0] + ' camps, marqués ' + (v[1] / v[0]).toFixed(2) + ', encaissés ' + (v[2] / v[0]).toFixed(2)).join(' · '));
if (o.sur !== D.length || o.justes !== n(x => x.x === x.r) || o.verdict !== n(x => x.v === x.r) || o.buts.haut.camps !== B.haut[0] || o.buts.haut.buts !== B.haut[1] || o.buts.bas.camps !== B.bas[0] || o.buts.bas.buts !== B.bas[1]) ecart('ANCRAGE_OBS du moteur pas à jour : node outils/constantes.js --ecrire');
console.log('\n   Matchs où les deux diffèrent (verdict → ancrage, score) :');
diff.forEach(x => console.log('   ' + (x.x === x.r ? '+' : x.v === x.r ? '−' : '·') + ' ' + x.d.nom + ' ' + x.d.sc.join('-') + ' [' + x.d.lot + '] : ' + nomV(x.v) + ' → ' + nomV(x.x) + ' (ancrage ' + x.A.R1.ancrage + ' contre ' + x.A.R7.ancrage + ')'));
console.log('   (+ l\'ancrage a raison, − le verdict a raison, · aucun des deux)');
console.log('\nÉcarts : ' + ecarts); process.exit(ecarts ? 1 : 0);
