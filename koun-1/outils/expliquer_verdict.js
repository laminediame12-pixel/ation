// Comment le moteur arrive à son verdict, pour un thème : chemin des règles de l'étape 5 (dans l'ordre où elles agissent), chaîne des vérifications,
// signes qui accompagnent le verdict, surveillant, FI-5 ; puis ce que vaut la règle qui décide sur les matchs joués (S13 : seuls les matchs à score connu).
// Première demande (propriétaire, 2026-12-04) : « 7-1-10-10 : étudie comment le moteur a-t-il détecté ce match nul » (validation/ETUDE-NUL-7-1-10-10.md).
// Usage : node outils/expliquer_verdict.js 7-1-10-10 [AAAA-MM-JJ]   (la date du match donne la figure du jour de FI-5)
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), S = require('../moteur4/surveillant.js');
const lire = f => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8')), N = K.nom;
const m = (process.argv[2] || '').split('-').map(Number), date = process.argv[3] || null;
if (m.length !== 4 || m.some(x => !(x >= 1 && x <= 16))) { console.log('Usage : node outils/expliquer_verdict.js a-b-c-d [AAAA-MM-JJ]'); process.exit(1); }
const res = r => r === '1' ? 'victoire de R1' : r === '2' ? 'victoire de R7' : 'égalité';
const L = M.lire(m), T = L.theme.bases, V = M.verdict(L), d = V.decision, H = M.hierarchie(L), VC = V.victoireConvergence;

console.log('Thème ' + m.join('-') + ' (' + m.map(N).join(', ') + ')');
console.log('  bases : ' + [...Array(16)].map((_, i) => 'M' + (i + 1) + ' ' + N(T[i + 1])).join(' · '));
console.log('  résultantes : ' + [...Array(16)].map((_, i) => 'M' + (i + 1) + ' ' + N(L.resu(i + 1))).join(' · '));
console.log('  R1 : ' + N(L.R1.figure) + ' en M' + L.R1.maison + ' (front ' + L.R1.front + ') · R7 : ' + N(L.R7.figure) + ' en M' + L.R7.maison + ' (front ' + L.R7.front + ')'
  + (V.duel ? ' · duel ' + V.duel.type + ' : ' + V.duel.texte : ''));

// 1. Le chemin des règles
console.log('\n1. Verdict : ' + res(d.resultat) + ', posé par la règle « ' + (S.REGLES[d.etape] || d.etape) + ' »');
const Z = V.m1m10;
console.log('  appel Terre + coordination : ' + (V.v && V.regle !== 'H-M1-M10' ? 'appel → ' + res(V.v) + ' (' + V.raison + ')' : 'aucun appel — ' + V.raison));
console.log('  liaisons M1–M5 et M10–M14 : M1–M5 ' + (Z.m1m5 ? 'en arrêt' : 'libre') + ', M10–M14 ' + (Z.m10m14 ? 'en arrêt' : 'libre') + (Z.deuxArrets ? ' → les deux en arrêt : avantage R1' : ' → pas les deux : la règle ne décide pas'));
console.log('  boucles différentes : ' + (V.boucles && V.boucles.domaine ? 'oui → ' + (V.boucles.gagnant || '—') : 'non (même boucle ou même front)'));
console.log('  égalité n-n : ' + (V.egalite.oui ? 'oui' : 'non') + ' — ' + V.egalite.raison);
if (V.departageFront && V.departageFront.domaine) console.log('  même front : ' + V.departageFront.texte);
console.log('  trace (les règles qui ont posé une décision, dans l\'ordre) : ' + V.etapes.map(e => (S.REGLES[e.etape] || e.etape) + ' → ' + res(e.resultat)).join('  ⟶  '));
console.log('  raison du moteur : ' + d.raison);

// 2. La chaîne des vérifications (mères : figures de M1, M4, M7, M10)
console.log('\n2. Chaîne des vérifications');
let x = m.slice(); const vu = {}; let k = 0;
while (!vu[x.join('-')]) { vu[x.join('-')] = k + 1; const b = K.construire(x).bases, y = [b[1], b[4], b[7], b[10]];
  console.log('  ' + x.join('-').padEnd(12) + '(' + x.map(N).join(', ') + ')  →  M1, M4, M7, M10 = ' + y.map(N).join(', ') + '   verdict de ce thème sans sa vérification : ' + res(M.verdict(M.lire(x), true).decision.resultat));
  x = y; k++; }
const cycle = k - (vu[x.join('-')] - 1), Vf = V.verification;
console.log('  ' + (cycle === 1 ? 'point fixe ' + x.join('-') + ' : ce thème est sa propre vérification, plus rien ne bouge' : 'cycle de ' + cycle + ' thèmes'));
if (cycle === 1) console.log('  exceptions : figure répétée ' + N(x[1]) + (x[1] === 8 ? ' = Tristitia (suspens) → point fixe écarté' : ' (pas Tristitia)') + ' ; M16 du thème principal ' + N(T[16]) + (T[16] === 16 ? ' = Populus → point fixe écarté' : ' (pas Populus)')
  + ' → point fixe ' + (Vf && Vf.pointFixeRetenu ? 'retenu' : 'écarté'));
if (Vf) console.log('  verdict avant la vérification : ' + res(Vf.avant) + ' ; thème de vérification ' + Vf.meres.join('-') + ' : ' + res(Vf.decision) + (Vf.communes.length ? ' ; figure commune en M' + Vf.communes.join(' et M') : ''));
console.log('  Populus est le neutre de l\'addition (a + Populus = a) : ' + [...Array(16)].every((_, i) => K.additionner(i + 1, 16) === i + 1) + ' ; Populus dans le thème principal : M'
  + [...Array(16)].map((_, i) => i + 1).filter(h => T[h] === 16).join(', M'));

// 3. Les signes qui accompagnent le verdict
console.log('\n3. Signes');
console.log('  indice de victoire ' + VC.score + ' : ' + VC.signes.filter(s => s.v).map(s => s.n + ' → ' + (s.v > 0 ? 'R1' : 'R7')).join(', '));
console.log('  R1 marque : ' + (H.R1.marque ? 'oui' : 'non') + ' (' + H.R1.propre.niveau + ') · R7 marque : ' + (H.R7.marque ? 'oui' : 'non') + ' (' + H.R7.propre.niveau + ') · deux marquent : ' + (H.deux.oui ? 'oui' : 'non') + ' · buts ≈ ' + H.buts.valeur);
console.log('  noyau Terre : phase ' + V.noyauTerre.phase + ' (' + V.noyauTerre.detail + ')');
const C = S.controler(m, {});
console.log('  surveillant : ' + (C.erreurs ? C.erreurs + ' erreur(s)' : 'aucune erreur') + (C.aTrancher ? ', ' + C.aTrancher + ' à trancher' : '') + (C.derapages.length ? ' — ' + C.derapages.map(x => x.id + ' ' + x.texte).join(' ; ') : ''));
const jour = date ? new Date(date + 'T12:00:00').getDay() : null, F = M.fiabilite(L, jour), E = M.equilibre(L), J = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
console.log('  FI-5 ' + F.niveau + '/' + F.total + (date ? ' (' + date + ')' : ' (sans date ; selon le jour : ' + J.map((j, i) => j + ' ' + M.fiabilite(L, i).niveau + '/4').join(', ') + ')') + ' · équilibre ' + (E.equilibre ? 'OK' : 'rompu (écart ' + (E.ecartBase + E.ecartRes) + ')'));

// 4. Ce que vaut la règle qui décide, sur les matchs joués
const tous = new Map(), aj = (t, s, nom, lot, dt) => { const c = t.join('-'); if (!tous.has(c)) tous.set(c, { m: t, sc: s, nom, lot, date: dt || null }); };
lire('validation/scores-reels.json').forEach(x => aj(x.themes, x.score, x.match, 'dev', x.date)); lire('validation/themes-18.json').forEach(x => aj(x.themes, x.score.split('-').map(Number), x.match || '?', 'dev'));
aj(lire('validation/lot-2.json')[0].themes[0], lire('validation/lot-2.json')[0].score.split('-').map(Number), 'lot 2', 'dev');
['resultats-aveugles-2026-11-23', 'resultats-aveugles-2026-11-25', 'resultats-2026-11-25'].forEach(f => lire('validation/' + f + '.json').matchs.forEach(x => aj(x.theme, x.score, x.match, 'dev', x.date)));
['resultats-2026-11-26', 'resultats-2026-11-27', 'resultats-2026-11-28', 'resultats-lot-29-11-au-03-12'].forEach(f => lire('validation/' + f + '.json').matchs.forEach(x => aj(x.theme, x.score, x.match, 'jv', x.date)));
const D = [...tous.values()]; D.forEach(z => { z.r = z.sc[0] > z.sc[1] ? '1' : z.sc[0] < z.sc[1] ? '2' : 'N'; z.V = M.verdict(M.lire(z.m));
  let y = z.m.slice(); const w = {}; let q = 0; while (!w[y.join('-')]) { w[y.join('-')] = q + 1; const b = K.construire(y).bases; y = [b[1], b[4], b[7], b[10]]; q++; }
  z.cycle = q - (w[y.join('-')] - 1); z.pf = z.cycle === 1 ? y : null; z.pfRetenu = !!z.pf && y[1] !== 8 && K.construire(z.m).bases[16] !== 16; });
const n = (A, f) => A.filter(f).length, cas = A => A.map(z => z.nom + ' ' + z.sc.join('-') + (z.date ? ' (' + z.date + ')' : '')).join(' ; ');
const ici = D.find(z => z.m.join('-') === m.join('-'));
console.log('\n4. Matchs joués (' + D.length + ', ' + n(D, z => z.r === 'N') + ' nuls)' + (ici ? ' — ce thème y est : ' + ici.nom + ' ' + ici.sc.join('-') : ' — ce thème n\'y est pas encore'));
const meme = D.filter(z => z.V.decision.etape === d.etape), juste = A => n(A, z => z.V.decision.resultat === z.r);
console.log('  la règle « ' + (S.REGLES[d.etape] || d.etape) + ' » a posé le verdict ' + meme.length + ' fois : ' + juste(meme) + ' justes (126 premiers ' + juste(meme.filter(z => z.lot === 'dev')) + '/' + n(meme, z => z.lot === 'dev')
  + ', jamais vus ' + juste(meme.filter(z => z.lot === 'jv')) + '/' + n(meme, z => z.lot === 'jv') + ')');
console.log('  cas, par date (✔ juste, ✖ raté) : ' + meme.slice().sort((p, q) => (p.date || '').localeCompare(q.date || '')).map(z => (z.V.decision.resultat === z.r ? '✔ ' : '✖ ') + z.nom + ' '
  + z.sc.join('-') + ' (' + (z.date || 'sans date') + ')').join(' ; '));
if (d.etape === 'verification') {
  const pf = meme.filter(z => z.V.verification && z.V.verification.pointFixeRetenu), c2 = meme.filter(z => !(z.V.verification && z.V.verification.pointFixeRetenu));
  console.log('    point fixe : ' + juste(pf) + '/' + pf.length + ' — ' + cas(pf));
  console.log('    cycle de 2 : ' + juste(c2) + '/' + c2.length);
  const tousPF = D.filter(z => z.pf), ret = tousPF.filter(z => z.pfRetenu);
  console.log('  chaînes qui finissent sur un point fixe (quel que soit le verdict) : ' + tousPF.length + ' matchs, ' + n(tousPF, z => z.r === 'N') + ' nuls ; points fixes retenus : ' + ret.length + ', '
    + n(ret, z => z.r === 'N') + ' nuls ; écartés (Tristitia répétée ou Populus en M16) : ' + cas(tousPF.filter(z => !z.pfRetenu)));
  console.log('  points fixes retenus que la vérification n\'a pas eu à trancher (déjà égalité avant elle) : ' + cas(ret.filter(z => z.V.decision.etape !== 'verification')));
  console.log('  formes des points fixes retenus (a-x-Populus-x) : ' + [...new Set(ret.map(z => 'x = ' + N(z.pf[1])))].join(', ') + (cycle === 1 ? ' ; ce thème : x = ' + N(x[1]) : ''));
  console.log('  scores des nuls posés par la règle : ' + meme.filter(z => z.r === 'N').map(z => z.sc.join('-')).join(', '));
}
const ch = z => z.V.etapes.map(e => e.etape), c0 = ch({ V }), memeChemin = D.filter(z => ch(z).join('>') === c0.join('>')),
  memeBouts = D.filter(z => ch(z)[0] === c0[0] && ch(z)[ch(z).length - 1] === c0[c0.length - 1]);
console.log('  même chemin exact (' + c0.map(e => S.REGLES[e] || e).join(' ⟶ ') + ') : ' + memeChemin.length + ' match(s), ' + juste(memeChemin) + ' juste(s) — ' + cas(memeChemin));
if (c0.length > 1) console.log('  même départ et même règle finale (« ' + (S.REGLES[c0[0]] || c0[0]) + ' », puis « ' + (S.REGLES[c0[c0.length - 1]] || c0[c0.length - 1]) + ' » décide) : ' + memeBouts.length + ' matchs, ' + juste(memeBouts) + ' justes — ' + cas(memeBouts));
