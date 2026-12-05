// Sabah – Barcelona (1-4) et les thèmes dérivés (propriétaire, 2026-11-28 : « même la vérification a tranché pour Barcelone en M3 Caput, et aussi la somme des thèmes
// en M3 et M10 »). Règles qu'on en tire, mesurées sur les matchs joués : la vérification qui tranche quand aucune règle ne désigne de vainqueur ; le pôle bloqué dans la
// vérification qui perd. Usage : node outils/barcelone_verification.js
const M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), N = K.nom, fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), lire = f => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8'));
const tous = new Map(), aj = (t, s, nom, lot) => { const k = t.join('-'); if (!tous.has(k)) tous.set(k, { m: t, sc: s, nom, lot }); };
lire('validation/scores-reels.json').forEach(x => aj(x.themes, x.score, x.match, 'dev')); lire('validation/themes-18.json').forEach(x => aj(x.themes, x.score.split('-').map(Number), x.match || '?', 'dev'));
aj(lire('validation/lot-2.json')[0].themes[0], lire('validation/lot-2.json')[0].score.split('-').map(Number), 'lot 2', 'dev');
['validation/resultats-aveugles-2026-11-23.json', 'validation/resultats-aveugles-2026-11-25.json', 'validation/resultats-2026-11-25.json'].forEach(f => lire(f).matchs.forEach(x => aj(x.theme, x.score, x.match, 'dev')));
['validation/resultats-2026-11-26.json', 'validation/resultats-2026-11-27.json', 'validation/resultats-2026-11-28.json', 'validation/resultats-lot-29-11-au-03-12.json'].forEach(f => lire(f).matchs.forEach(x => aj(x.theme, x.score, x.match, 'jv')));
const D = [...tous.values()].map(d => { const L = M.lire(d.m), V = M.verdict(L), LV = M.lire(M.themeVerification(L).meres), S = M.lire(M.themeSomme(L).meres);
  return { ...d, v: V.decision.resultat, defaut: /aucun vainqueur appelé/.test(V.decision.raison) && !V.decision.contreBoucles, dV: M.verdict(LV).decision.resultat, dS: M.verdict(S).decision.resultat, r: d.sc[0] > d.sc[1] ? '1' : d.sc[0] < d.sc[1] ? '2' : 'N' }; });
const n = (S, f) => S.filter(f).length;
const Df = D.filter(d => d.defaut);
console.log('Les 23 verdicts sans règle (avantage du domicile) : le domicile a raison ' + n(Df, d => d.r === '1') + ' fois');
[['la vérification', 'dV'], ['le thème somme', 'dS']].forEach(([lab, k]) => { const T = Df.filter(d => d[k] !== 'N');
  console.log('  si ' + lab + ' tranche (victoire, ' + T.length + ' cas) : elle a raison ' + n(T, d => d.r === d[k]) + ' fois · elle désigne R7 dans ' + n(T, d => d[k] === '2') + ' cas, juste ' + n(T, d => d[k] === '2' && d.r === '2') + ' · elle désigne R1 dans ' + n(T, d => d[k] === '1') + ' cas, juste ' + n(T, d => d[k] === '1' && d.r === '1'));
  Df.forEach(d => { if (d[k] === '2') console.log('     ' + (d.nom + ' ' + d.sc.join('-')).padEnd(40) + ' ' + lab + ' → R7 · résultat ' + (d.r === '2' ? 'R7 ✓' : d.r === 'N' ? 'nul' : 'R1 ✗')); }); });
const T2 = Df.filter(d => d.dV !== 'N' && d.dV === d.dS); console.log('  vérification et somme d\'accord (' + T2.length + ' cas) : justes ' + n(T2, d => d.r === d.dV));
// même chose avec la décision de vérification que le moteur calcule déjà (sans vérification de la vérification)
const D2 = [...tous.values()].map(d => { const V = M.verdict(M.lire(d.m)); return { ...d, defaut: /aucun vainqueur appelé/.test(V.decision.raison) && !V.decision.contreBoucles, dV: V.verification ? V.verification.decision : null, r: d.sc[0] > d.sc[1] ? '1' : d.sc[0] < d.sc[1] ? '2' : 'N' }; });
const C = D2.filter(d => d.defaut && d.dV === '2');
console.log('\navec la décision de vérification du moteur : sans règle et la vérification annonce R7 → ' + C.length + ' cas, R7 a gagné ' + n(C, d => d.r === '2') + ', nul ' + n(C, d => d.r === 'N') + ', R1 ' + n(C, d => d.r === '1') + ' · ' + C.map(d => d.nom + ' ' + d.sc.join('-') + (d.lot === 'jv' ? ' [jamais vu]' : '')).join(' ; '));
// la vérification tranche-t-elle « nettement » ? (victoire nette dans le thème de vérification)
const D3 = [...tous.values()].map(d => { const L = M.lire(d.m), V = M.verdict(L), VV = M.verdict(M.lire(M.themeVerification(L).meres), true);
  return { ...d, defaut: /aucun vainqueur appelé/.test(V.decision.raison) && !V.decision.contreBoucles, dV: VV.decision.resultat, nette: VV.decision.force === 'nette', r: d.sc[0] > d.sc[1] ? '1' : d.sc[0] < d.sc[1] ? '2' : 'N' }; });
const E1 = D3.filter(d => d.defaut && d.dV !== 'N' && d.nette), E2 = D3.filter(d => d.dV !== 'N' && d.nette);
console.log('\nsans règle et la vérification donne une victoire nette : ' + E1.length + ' cas, elle a raison ' + n(E1, d => d.r === d.dV) + ' · ' + E1.map(d => d.nom + ' ' + d.sc.join('-') + ' → vérif ' + (d.dV === '1' ? 'R1' : 'R7')).join(' ; '));
console.log('tous les matchs où la vérification donne une victoire nette : ' + E2.length + ', elle a raison ' + n(E2, d => d.r === d.dV) + ' · le verdict principal, sur ces matchs : ' + n(E2, d => { const v = M.verdict(M.lire(d.m)).decision.resultat; return v === d.r; }));
// un seul pôle bloqué dans le thème de vérification (blocage du moteur), et le cas où c'est l'autre pôle qui le bloque lui-même
console.log('\nUn seul pôle bloqué dans le thème de vérification :');
const D4 = [...tous.values()].map(d => { const L = M.lire(d.m), V = M.verdict(L), X = M.lire(M.themeVerification(L).meres), b1 = M.bloqueurs(X, X.R1.figure, X.R1.maison), b7 = M.bloqueurs(X, X.R7.figure, X.R7.maison);
  return { ...d, v: V.decision.resultat, defaut: /aucun vainqueur appelé/.test(V.decision.raison) && !V.decision.contreBoucles, b1, b7, par: { R1: b1.some(x => x.figure === X.R7.figure), R7: b7.some(x => x.figure === X.R1.figure) }, r: d.sc[0] > d.sc[1] ? '1' : d.sc[0] < d.sc[1] ? '2' : 'N' }; });
const T = D4.filter(d => (d.b1.length > 0) !== (d.b7.length > 0)), lib = d => d.b1.length ? '2' : '1';
const aff = (lab, S) => console.log('  ' + lab.padEnd(62) + String(S.length).padStart(4) + ' matchs · le pôle libre gagne ' + n(S, d => d.r === lib(d)) + ' · nul ' + n(S, d => d.r === 'N') + ' · le bloqué gagne ' + n(S, d => d.r !== 'N' && d.r !== lib(d)) + ' · jamais vus : libre ' + n(S.filter(d => d.lot === 'jv'), d => d.r === lib(d)) + '/' + n(S, d => d.lot === 'jv'));
aff('tous', T); aff('… le pôle bloqué l\'est par la figure de l\'autre pôle', T.filter(d => d.b1.length ? d.par.R1 : d.par.R7));
aff('… parmi les 23 matchs sans règle', T.filter(d => d.defaut)); aff('… le verdict principal désigne le pôle libre', T.filter(d => d.v === lib(d))); aff('… le verdict principal désigne le pôle bloqué', T.filter(d => d.v !== 'N' && d.v !== lib(d)));
