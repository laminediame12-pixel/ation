// Verdicts affichés contre scores réels, par règle du verdict (demande du propriétaire, 2026-11-28 : « il attribue des mauvaises victoires aux deux camps par rapport
// au score réel »). Pour chaque match joué : la règle qui a donné le verdict, le verdict, le score réel. Bilan par règle et liste des victoires données au mauvais camp.
// Usage : node outils/verdicts_par_regle.js
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), M = require('../moteur4/moteur.js');
const lire = f => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8'));
const tous = new Map(), aj = (t, s, nom, lot, date) => { const k = t.join('-'); if (!tous.has(k)) tous.set(k, { m: t, sc: s, nom, lot, date }); };
lire('validation/scores-reels.json').forEach(x => aj(x.themes, x.score, x.match, 'dev', x.date)); lire('validation/themes-18.json').forEach(x => aj(x.themes, x.score.split('-').map(Number), x.match || '?', 'dev'));
aj(lire('validation/lot-2.json')[0].themes[0], lire('validation/lot-2.json')[0].score.split('-').map(Number), 'lot 2', 'dev');
['validation/resultats-aveugles-2026-11-23.json', 'validation/resultats-aveugles-2026-11-25.json', 'validation/resultats-2026-11-25.json'].forEach(f => lire(f).matchs.forEach(x => aj(x.theme, x.score, x.match, 'dev', x.date)));
['validation/resultats-2026-11-26.json', 'validation/resultats-2026-11-27.json', 'validation/resultats-2026-11-28.json', 'validation/resultats-lot-29-11-au-03-12.json'].forEach(f => lire(f).matchs.forEach(x => aj(x.theme, x.score, x.match, 'jv', x.date)));
function regle(V) { const d = V.decision, r = d.raison || '';
  if (d.resultat === 'N') return 'égalité (' + (d.type || 'n-n') + ')';
  if (d.contreBoucles) return 'boucles, indice contre';
  if (V.boucles && V.boucles.domaine && /^boucles différentes|^victoire nette \(.*\) · boucles/.test(r) || /boucles différentes :/.test(r.split(' · indice')[0]) && V.boucles && V.boucles.domaine) return 'boucles, cas « ' + V.boucles.cas + ' »';
  if (/seul R1 marque, par M11/.test(r)) return 'seul R1 marque, par M11 → R7';
  if (/seul R1 marque/.test(r)) return 'seul R1 marque → R1';
  if (/seul R7 marque, mais R1 garde/.test(r)) return 'seul R7 marque → R1 (domicile)';
  if (/aucun vainqueur appelé/.test(r)) return 'aucune règle → R1 (domicile)';
  return 'victoire appelée (' + (V.regle || 'règle') + ')'; }
const D = [...tous.values()].map(d => { const V = M.verdict(M.lire(d.m)), v = V.decision.resultat, r = d.sc[0] > d.sc[1] ? '1' : d.sc[0] < d.sc[1] ? '2' : 'N';
  return { ...d, v, r, regle: regle(V), conf: !!V.decision.confirmee, nette: V.decision.force === 'nette' }; });
const G = {}; D.forEach(d => { (G[d.regle] = G[d.regle] || []).push(d); });
const n = (S, f) => S.filter(f).length, pc = (a, b) => b ? Math.round(100 * a / b) + ' %' : '—';
console.log(D.length + ' matchs joués · verdicts justes ' + n(D, d => d.v === d.r) + ' (' + pc(n(D, d => d.v === d.r), D.length) + ')\n');
console.log('Par règle du verdict :                         matchs   justes   nul alors que victoire annoncée   victoire au mauvais camp');
Object.keys(G).sort((a, b) => G[b].length - G[a].length).forEach(k => { const S = G[k], vic = S.filter(d => d.v !== 'N');
  console.log('  ' + k.padEnd(44) + String(S.length).padStart(5) + '   ' + (n(S, d => d.v === d.r) + ' (' + pc(n(S, d => d.v === d.r), S.length) + ')').padEnd(10) + '   ' + String(n(vic, d => d.r === 'N')).padStart(4) + '                             ' + n(vic, d => d.r !== 'N' && d.r !== d.v)); });
const mauvais = D.filter(d => d.v !== 'N' && d.r !== 'N' && d.r !== d.v);
console.log('\nVictoires données au mauvais camp : ' + mauvais.length + ' (dont confirmées par la vérification : ' + n(mauvais, d => d.conf) + ')');
mauvais.sort((a, b) => a.regle.localeCompare(b.regle)).forEach(d => console.log('  ' + (d.lot === 'jv' ? '[jamais vu] ' : '') + d.nom + ' ' + d.sc.join('-') + ' · annoncé ' + (d.v === '1' ? 'R1' : 'R7') + ' · ' + d.regle));
// Les règles faibles et l'indice de victoire (score de convergence) : l'indice dit-il mieux que la règle ?
console.log('\nRègles faibles, selon l\'indice de victoire (signe par rapport au vainqueur annoncé) :');
D.forEach(d => { const VC = M.victoireConvergence(M.lire(d.m)); d.idx = d.v === 'N' ? 0 : (d.v === '1' ? 1 : -1) * VC.score; });
['aucune règle → R1 (domicile)', 'boucles, cas « deux »', 'boucles, cas « arme »'].forEach(k => { const S = G[k]; console.log('  ' + k + ' :');
  [['indice pour (≥ +1)', d => d.idx >= 1], ['indice nul', d => d.idx === 0], ['indice contre (≤ −1)', d => d.idx <= -1]].forEach(([lab, f]) => { const T = S.filter(f);
    console.log('    ' + lab.padEnd(22) + String(T.length).padStart(3) + ' · le vainqueur annoncé gagne ' + n(T, d => d.r === d.v) + ' · nul ' + n(T, d => d.r === 'N') + ' · l\'autre camp gagne ' + n(T, d => d.r !== 'N' && d.r !== d.v)); }); });
