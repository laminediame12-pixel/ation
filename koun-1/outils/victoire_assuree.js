// VICTOIRE ASSURÉE (propriétaire, 2026-12-05 : « D'après tout ce qu'on a étudié, fouille pour mettre un ou des cas de victoire assurée sans contestation »).
// Reproduit le bilan du qualificatif « victoire assurée » du moteur sur les matchs joués (S13, outils/corpus.js) : par cas et par lot, avec le détail des
// matchs ; puis les pistes voisines, non intégrées, qui montrent ce que chaque condition apporte. Les chiffres du moteur (ASSUREE_OBS) sont tenus par
// outils/constantes.js. Note : validation/ETUDE-VICTOIRE-ASSUREE.md. Usage : node outils/victoire_assuree.js [--detail]
const M = require('../moteur4/moteur.js'), C = require('./corpus.js');
const LOTS = ['dev', 'jv', 'nouveau'], res = sc => sc[0] > sc[1] ? '1' : sc[0] < sc[1] ? '2' : 'N', DET = process.argv.includes('--detail');
const W = [];
C.matchs().forEach(d => { const L = M.lire(d.m), V = M.verdict(L), v = V.decision.resultat; if (v !== '1' && v !== '2') return;
  const w = v === '1' ? 'R1' : 'R7', z = q => (L[q].figure - 1) % 4, l = w === 'R1' ? 'R7' : 'R1';
  W.push({ d, v, o: res(d.sc), A: V.decision.assuree ? V.decision.assuree.cas : null, etape: V.decision.etape, appuyee: !!V.decision.appuyee, nette: V.decision.force === 'nette',
    attaque: z('R1') % 2 !== z('R7') % 2 && (z(l) + 3) % 4 === z(w) }); });
const juste = l => l.filter(r => r.o === r.v).length, nePerdPas = l => l.filter(r => r.o !== (r.v === '1' ? '2' : '1')).length;
function ligne(nom, s, detail) {
  console.log('  ' + nom.padEnd(62) + String(juste(s)).padStart(3) + ' sur ' + String(s.length).padEnd(4) + 'ne perd pas ' + String(nePerdPas(s)).padStart(3) + ' · '
    + LOTS.map(x => { const y = s.filter(r => r.d.lot === x); return x + ' ' + juste(y) + '/' + y.length; }).join(', '));
  if (detail) s.forEach(r => console.log('      ' + (r.o === r.v ? '✔' : r.o === 'N' ? '=' : '✖') + ' ' + r.d.m.join('-').padEnd(12) + String(r.d.nom).slice(0, 36).padEnd(37)
    + r.d.sc.join('-').padEnd(6) + 'annoncé ' + r.v + ' · étape ' + r.etape + ' · ' + r.d.lot)); }
console.log(C.matchs().length + ' matchs joués, ' + W.length + ' victoires annoncées par le moteur');
console.log('\n1. Victoire assurée (qualificatif du moteur) — ✔ juste, = nul, ✖ perdu');
ligne('cas « appuyee » : Populus en M15, aucun dérivé n\'annonce le perdant', W.filter(r => r.A === 'appuyee'), true);
ligne('cas « attaque » : victoire nette du pôle attaqué', W.filter(r => r.A === 'attaque'), true);
ligne('les deux cas (victoire assurée)', W.filter(r => r.A));
ligne('   dont vainqueur annoncé R1 (domicile)', W.filter(r => r.A && r.v === '1'));
ligne('   dont vainqueur annoncé R7 (extérieur)', W.filter(r => r.A && r.v === '2'));
ligne('les autres victoires annoncées', W.filter(r => !r.A));
console.log('\n2. Ce que chaque condition apporte (pistes voisines, non intégrées)');
ligne('Populus en M15, mais un dérivé annonce le perdant', W.filter(r => r.appuyee && r.A !== 'appuyee'), DET);
ligne('pôle attaqué annoncé vainqueur, victoire pas nette', W.filter(r => r.attaque && !r.nette), DET);
ligne('victoire nette, pôle attaquant ou duel sans attaque', W.filter(r => r.nette && !r.attaque), DET);
console.log('\n3. À suivre (non intégré)');
ligne('étape m1m10 (toujours R1)', W.filter(r => r.etape === 'm1m10'), true);
ligne('les deux cas ou l\'étape m1m10', W.filter(r => r.A || r.etape === 'm1m10'));
