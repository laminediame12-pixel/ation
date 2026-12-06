// NUL CONFIRMÉ (propriétaire, 2026-12-06 : « Oui, vas-y »). Règle écrite avant d'être jugée : moteur4/moteur.js, nulConfirme ; étude :
// validation/ETUDE-BLOCAGE-MAISONS.md (partie « nul confirmé »). En observation : la décision ne change pas.
//   1. Sur les 65 536 thèmes : l'état de Terre de chaque pôle et la confirmation sont recalculés ici sans les fonctions du moteur ; nulConfirme n'existe
//      que sur une égalité ; la décision et l'explication du verdict ne contiennent rien de la règle.
//   2. Les matchs joués : exploration (matchs qui ont fait apparaître la règle) et nouveaux (lot « apres », joués ensuite), comparés à NUL_CONFIRME_OBS.
//   3. Le surveillant (S23) : sur un match à égalité confirmée, un score nul est respecté, un autre score est « à trancher » ; hors égalité confirmée, sans objet.
// Usage : node outils/nul_confirme.js
const M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), C = require('./corpus.js'), S = require('../moteur4/surveillant.js');
let ecarts = 0; const ecart = t => { ecarts++; if (ecarts <= 20) console.log('  ✖ ' + t); };
const etat = (f, h) => f === h ? 'chez lui' : K.niveaux(f)[3] !== K.niveaux(h)[3] ? 'Terre bloquée' : K.niveaux(f)[3] === 1 ? 'Terre activée' : 'Terre saturée';

console.log('1. Les 65 536 thèmes');
let nN = 0, nC = 0; const parEtat = {};
for (let q = 0; q < 65536; q++) {
  const m = [q & 15, (q >> 4) & 15, (q >> 8) & 15, (q >> 12) & 15].map(x => x + 1), L = M.lire(m), V = M.verdict(L), x = V.nulConfirme, d = V.decision;
  if (/nul confirmé|nul non confirmé/.test(d.raison)) ecart(m.join('-') + ' : la règle est entrée dans l\'explication');
  if (d.resultat !== 'N') { if (x) ecart(m.join('-') + ' : nulConfirme hors égalité'); continue; }
  nN++; const e1 = etat(L.R1.figure, L.R1.maison), e7 = etat(L.R7.figure, L.R7.maison);
  if (!x || x.R1 !== e1 || x.R7 !== e7 || x.confirme !== (e1 === e7)) { ecart(m.join('-') + ' : ' + JSON.stringify(x && [x.R1, x.R7, x.confirme]) + ' attendu ' + [e1, e7, e1 === e7]); continue; }
  if (x.confirme) { nC++; parEtat[e1] = (parEtat[e1] || 0) + 1; }
}
console.log('  égalités annoncées : ' + nN + ', dont confirmées : ' + nC + ' (' + Object.entries(parEtat).map(([k, v]) => k + ' ' + v).join(', ') + ') ; écarts : ' + ecarts);

console.log('\n2. Matchs joués');
const T = { exploration: { memes: [0, 0], differents: [0, 0] }, nouveaux: { memes: [0, 0], differents: [0, 0] } }, liste = [];
C.matchs().forEach(d => { const L = M.lire(d.m), x = M.verdict(L).nulConfirme; if (!x) return; const nul = d.sc[0] === d.sc[1], o = T[d.lot === 'apres' ? 'nouveaux' : 'exploration'][x.confirme ? 'memes' : 'differents'];
  o[1]++; if (nul) o[0]++; if (x.confirme) liste.push((nul ? '+ ' : '· ') + d.nom + ' ' + d.sc.join('-') + ' (R1 ' + x.R1 + ', R7 ' + x.R7 + ') [' + d.lot + ']'); });
const O = M.nulConfirme(M.lire([1, 1, 1, 1]), { resultat: 'N' }).obs;
['exploration', 'nouveaux'].forEach(k => ['memes', 'differents'].forEach(e => { const a = T[k][e], b = O[k][e];
  console.log('  ' + k + ', états ' + (e === 'memes' ? 'identiques' : 'différents') + ' : ' + a[0] + ' égalités justes sur ' + a[1]);
  if (a[0] !== b.justes || a[1] !== b.sur) ecart('NUL_CONFIRME_OBS.' + k + '.' + e + ' : ' + b.justes + '/' + b.sur + ' (recalcul : ' + a.join('/') + ') — node outils/constantes.js --ecrire'); }));
console.log('  les égalités confirmées (+ nul réel, · autre score) :'); liste.forEach(l => console.log('   ' + l));

console.log('\n3. Surveillant, consigne S23');
const ex = C.matchs().filter(d => { const x = M.verdict(M.lire(d.m)).nulConfirme; return x && x.confirme; });
const juge = (m, score) => { const R = S.controler(m, { match: { date: '2026-12-01', score: score }, aujourdhui: '2026-12-06', seulement: ['match'] }); return R.resultats.find(r => r.id === 'S23'); };
if (ex.length) { const m = ex[0].m, a = juge(m, '1-1'), b = juge(m, '2-0');
  console.log('  ' + ex[0].nom + ' : score 1-1 → ' + (a && a.etat) + ' ; score 2-0 → ' + (b && b.etat));
  if (!a || a.etat !== 'ok' || !b || b.etat !== 'atrancher') ecart('S23 : ' + JSON.stringify([a, b])); }
const hors = C.matchs().find(d => !M.verdict(M.lire(d.m)).nulConfirme); const c = hors && juge(hors.m, '1-1');
if (!c || c.etat !== 'na') ecart('S23 hors égalité confirmée : ' + JSON.stringify(c)); else console.log('  hors égalité confirmée : sans objet');
console.log('\nÉcarts : ' + ecarts); process.exit(ecarts ? 1 : 0);
