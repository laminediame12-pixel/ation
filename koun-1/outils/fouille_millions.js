// Fouille des outils de la page MILLIONS (millions/1.html) sur les matchs joués (demande du propriétaire, 2026-12-04 : « fouille pour en tirer les outils »).
// Chaque thème joué est lancé dans la page ; on lit ce que chaque outil MILLIONS a calculé, puis on le compare au score réel.
// Le Tribunal est lu dans e4.tribunal (calcul MILLIONS d'origine, intact après la migration du verdict Koun). Les satellites reçoivent les mêmes entrées qu'avant.
// Seuls les matchs joués comptent (S13). « dev » = les 126 premiers matchs, « jv » = les 87 jamais vus (26, 27 et 28 novembre).
// Usage : node outils/fouille_millions.js [fichier.json]   (le fichier reçoit les sorties brutes de la page)
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const R = path.join(__dirname, '..'), N = require('../moteur3/noyau.js'), M4 = require('../moteur4/moteur.js');
const lire = f => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8')), FIG = N.FIGURES.map(f => f[0]);
// Les 213 matchs joués (même lecture que outils/verdicts_par_regle.js)
const tous = new Map(), aj = (t, s, nom, lot, date) => { const k = t.join('-'); if (!tous.has(k)) tous.set(k, { m: t, sc: s, nom, lot, date: date || null }); };
lire('validation/scores-reels.json').forEach(x => aj(x.themes, x.score, x.match, 'dev', x.date)); lire('validation/themes-18.json').forEach(x => aj(x.themes, x.score.split('-').map(Number), x.match || '?', 'dev'));
aj(lire('validation/lot-2.json')[0].themes[0], lire('validation/lot-2.json')[0].score.split('-').map(Number), 'lot 2', 'dev');
['resultats-aveugles-2026-11-23', 'resultats-aveugles-2026-11-25', 'resultats-2026-11-25'].forEach(f => lire('validation/' + f + '.json').matchs.forEach(x => aj(x.theme, x.score, x.match, 'dev', x.date)));
['resultats-2026-11-26', 'resultats-2026-11-27', 'resultats-2026-11-28', 'resultats-lot-29-11-au-03-12'].forEach(f => lire('validation/' + f + '.json').matchs.forEach(x => aj(x.theme, x.score, x.match, 'jv', x.date)));
const D = [...tous.values()];
// Incidents étiquetés (même lecture que outils/mesure_incidents.js) ; « incertain » est écarté de la mesure
const norm = x => x.toLowerCase().replace(/[^a-zà-ÿ0-9]/g, ''), th = new Map();
lire('validation/scores-reels.json').forEach(x => th.set(norm(x.match), x.themes));
['resultats-aveugles-2026-11-23', 'resultats-aveugles-2026-11-25', 'resultats-2026-11-25'].forEach(f => lire('validation/' + f + '.json').matchs.forEach(x => th.set(norm(x.match), x.theme)));
for (const f of ['themes-25-30-novembre', 'themes-20-25-novembre']) lire('validation/' + f + '.json').forEach(x => { const k = norm(x.equipe1 + ' – ' + x.equipe2); if (!th.has(k)) th.set(k, x.theme.split('-').map(Number)); });
const I = [], vu = new Set();
lire('validation/scores-reels.json').filter(x => x.penalty != null && x.rouge != null).forEach(x => { vu.add(norm(x.match)); I.push({ nom: x.match, m: x.themes, pen: x.penalty, rouge: x.rouge }); });
lire('validation/incidents-2026-11.json').matchs.forEach(([n, pen, rouge]) => { const k = norm(n); if (!vu.has(k) && th.get(k)) I.push({ nom: n, m: th.get(k), pen, rouge }); });

(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto('file://' + path.join(R, 'millions/1.html'), { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => typeof run === 'function' && typeof kounTribunal === 'function' && window.KOUN4, null, { timeout: 30000 });
  const cles = [...new Set(D.concat(I).map(d => d.m.join('-')))];
  const S = await p.evaluate(({ L, FIG }) => L.map(k => {
    const m = k.split('-').map(Number); run({ mothersOverride: m.map(n => FIG[n - 1]) });
    const z = window.MILLIONS.last, t = z.theme, e1 = z.e1, e4 = z.e4.tribunal, v = z.integrity, s4 = engineStructure4x4(t);
    const w = x => x === 'R1' || x === 'R7' || x === 'N' ? x : null;
    return { cle: k, koun: z.e4.koun.resultat, tribunal: e4.winner, decisif: e4.decisive ? e4.decisive.name : (e4.sameFigure ? 'identité R1 = R7' : 'aucun (tous neutres)'),
      criteres: e4.rows.map(r => [r.name, w(r.w)]), couches: (e4.layers23 && e4.layers23.layers || []).map(r => [r.n + '. ' + r.name, r.available ? w(r.w) : null]),
      gate: engineVerdictGate(e1, e4).status, aR1: !!(e1.position && e1.position.R1 && e1.position.R1.angular), aR7: !!(e1.position && e1.position.R7 && e1.position.R7.angular),
      valide: !!v.ok, axes: (v.axes && v.axes.rows || []).map(r => [r.name, !!r.exists]), binomeM1: !!(v.validation && v.validation.binomeM1 && v.validation.binomeM1.present),
      nul: engineNulStructurel(t, e1, z.e2, z.e3, e4, z.portee, s4).mechanism, conf: engineConfrontationR1R7(t, e1).advantage,
      sup: (engineRelationMatrixR1R7(t, e1).superiority || {}).winner || null,
      score: z.scoreR1R7 && z.scoreR1R7.available ? [z.scoreR1R7.goals.R1, z.scoreR1R7.goals.R7] : null,
      btts: (b => b && b.available ? { oui: !!b.yes, e1: !!b.team1, e2: !!b.team2 } : null)(z.btts && z.btts.koun ? z.btts.satellite : z.btts), // l'ancien satellite (la carte vient de Koun depuis le 2026-12-11)
      vol: z.volume && z.volume.available ? { label: z.volume.label, g: z.volume.gEst, uni: !!z.volume.unilateral, cote: z.volume.sideOpen || null } : null,
      inc: z.inc ? { niveau: z.inc.niveau, nature: z.inc.nature, camp: z.inc.camp } : null,
      meute: (z.meute && z.meute.vector || []).map(([n, a, c]) => [n, +a > +c ? 'R1' : +a < +c ? 'R7' : 'N']) };
  }), { L: cles, FIG });
  await b.close();
  if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify({ matchs: D.map(d => ({ m: d.m, sc: d.sc, nom: d.nom, lot: d.lot })), incidents: I, sorties: S }));   // sorties brutes de la page, pour d'autres mesures
  const O = {}; S.forEach(s => { O[s.cle] = s; });
  D.forEach(d => { d.o = O[d.m.join('-')]; d.r = d.sc[0] > d.sc[1] ? '1' : d.sc[0] < d.sc[1] ? '2' : 'N'; d.buts = d.sc[0] + d.sc[1]; });
  const LOTS = [['tous', D], ['dev', D.filter(d => d.lot === 'dev')], ['jv', D.filter(d => d.lot === 'jv')]];
  const n = (A, f) => A.filter(f).length, pc = (a, b) => b ? Math.round(100 * a / b) + ' %' : '—', V = { R1: '1', R7: '2', N: 'N' };
  const ligne = (t, f) => console.log('  ' + t.padEnd(58) + LOTS.map(([l, A]) => l + ' ' + f(A)).join('   |   '));
  console.log('Matchs joués : ' + D.length + ' (dev ' + LOTS[1][1].length + ', jv ' + LOTS[2][1].length + ')');
  ligne('Résultats réels : R1 gagne / nul / R7 gagne', A => n(A, d => d.r === '1') + '/' + n(A, d => d.r === 'N') + '/' + n(A, d => d.r === '2'));
  ligne('R1 gagne parmi les matchs décidés', A => pc(n(A, d => d.r === '1'), n(A, d => d.r !== 'N')));

  console.log('\n1N2 (verdicts justes, nul compris)');
  ligne('Moteur Koun', A => n(A, d => d.o.koun === d.r) + '/' + A.length + ' (' + pc(n(A, d => d.o.koun === d.r), A.length) + ')');
  ligne('Tribunal MILLIONS', A => n(A, d => V[d.o.tribunal] === d.r) + '/' + A.length + ' (' + pc(n(A, d => V[d.o.tribunal] === d.r), A.length) + ')');
  ligne('Toujours R1 (référence)', A => n(A, d => d.r === '1') + '/' + A.length + ' (' + pc(n(A, d => d.r === '1'), A.length) + ')');
  ligne('Tribunal, thèmes validés par MILLIONS', A => { const B = A.filter(d => d.o.valide); return n(B, d => V[d.o.tribunal] === d.r) + '/' + B.length + ' (' + pc(n(B, d => V[d.o.tribunal] === d.r), B.length) + ')'; });
  ligne('Koun, thèmes validés par MILLIONS', A => { const B = A.filter(d => d.o.valide); return n(B, d => d.o.koun === d.r) + '/' + B.length + ' (' + pc(n(B, d => d.o.koun === d.r), B.length) + ')'; });
  ligne('Koun, thèmes rejetés par MILLIONS', A => { const B = A.filter(d => !d.o.valide); return n(B, d => d.o.koun === d.r) + '/' + B.length + ' (' + pc(n(B, d => d.o.koun === d.r), B.length) + ')'; });
  ligne('Tribunal = Koun : justes', A => { const B = A.filter(d => V[d.o.tribunal] === d.o.koun); return n(B, d => d.o.koun === d.r) + '/' + B.length; });
  ligne('Tribunal ≠ Koun : Koun juste / Tribunal juste / aucun', A => { const B = A.filter(d => V[d.o.tribunal] !== d.o.koun); return n(B, d => d.o.koun === d.r) + '/' + n(B, d => V[d.o.tribunal] === d.r) + '/' + n(B, d => d.o.koun !== d.r && V[d.o.tribunal] !== d.r) + ' sur ' + B.length; });
  ligne('Tribunal annonce N : nuls réels', A => { const B = A.filter(d => d.o.tribunal === 'N'); return n(B, d => d.r === 'N') + '/' + B.length; });

  // Signal de direction : appels R1 ou R7 ; justes, nuls, faux ; justes parmi les matchs décidés
  // « au hasard » : ce que ferait le même nombre d'appels R1 et R7 s'ils n'avaient aucun lien avec le résultat (part de R1 et de R7 parmi les matchs décidés du lot)
  const dir = (A, f) => { const B = A.filter(d => f(d) === 'R1' || f(d) === 'R7'), j = n(B, d => V[f(d)] === d.r), x = n(B, d => d.r === 'N'), fx = B.length - j - x;
    const C = B.filter(d => d.r !== 'N'), p1 = n(A, d => d.r === '1') / n(A, d => d.r !== 'N'), h = C.length ? (n(C, d => f(d) === 'R1') * p1 + n(C, d => f(d) === 'R7') * (1 - p1)) / C.length : 0;
    return B.length + ' appels : ' + j + ' j, ' + x + ' n, ' + fx + ' f (' + pc(j, j + fx) + ' ; hasard ' + Math.round(100 * h) + ' %)'; };
  console.log('\nTribunal : critère qui décide');
  const dec = {}; D.forEach(d => { (dec[d.o.decisif] = dec[d.o.decisif] || []).push(d); });
  Object.keys(dec).sort((a, b) => dec[b].length - dec[a].length).forEach(k => { const A = dec[k]; console.log('  ' + k.slice(0, 70).padEnd(70) + String(A.length).padStart(4) + ' matchs · Tribunal juste ' + n(A, d => V[d.o.tribunal] === d.r) + ' · Koun juste ' + n(A, d => d.o.koun === d.r)); });
  // Tous les signaux de direction MILLIONS : 12 critères du Tribunal, 23 couches de la chaîne d'audit, confrontation, supériorité, sens du score exact, guerre de meute.
  // Les signaux qui donnent la même sortie sur tous les matchs sont réunis sur une ligne ; ceux qui ne désignent jamais de camp sont comptés à part.
  const SIG = [];
  D[0].o.criteres.forEach(([nom], i) => SIG.push(['critère ' + nom, d => d.o.criteres[i][1]]));
  D[0].o.couches.forEach(([nom], i) => SIG.push(['couche ' + nom, d => d.o.couches[i][1]]));
  SIG.push(['confrontation R1/R7 (X = R1+M4+M13, Y = R7+M10+M14, juge M16)', d => d.o.conf], ['supériorité de la matrice des relations', d => d.o.sup],
    ['sens du score exact R1/R7', d => d.o.score ? (d.o.score[0] > d.o.score[1] ? 'R1' : d.o.score[0] < d.o.score[1] ? 'R7' : 'N') : null]);
  D[0].o.meute.forEach(([nom], i) => SIG.push(['guerre de meute : ' + nom, d => d.o.meute[i][1]]));
  const groupes = new Map(), muets = [];
  SIG.forEach(([nom, f]) => { if (!D.some(d => f(d) === 'R1' || f(d) === 'R7')) { muets.push(nom); return; } const k = D.map(f).join(','); if (!groupes.has(k)) groupes.set(k, [[], f]); groupes.get(k)[0].push(nom); });
  const U = [...groupes.values()].map(([noms, f]) => [noms.join(' = '), f]);
  console.log('\nSignaux de direction MILLIONS : ' + SIG.length + ' sorties, ' + U.length + ' signaux distincts, ' + muets.length + ' ne désignent jamais de camp sur ces matchs (' + muets.join(' ; ') + ')');
  console.log('(appels R1/R7 ; j = justes, n = nuls, f = faux ; % = justes parmi les matchs décidés ; hasard = même mélange d\'appels sans lien avec le résultat)');
  U.forEach(([nom, f]) => { console.log('  ' + nom); ligne('', A => dir(A, f)); });
  console.log('\nComplément au verdict Koun : quand Koun annonce une victoire, verdicts justes selon que le signal désigne le même camp, l\'autre camp, ou aucun');
  ligne('Koun seul (victoires annoncées)', A => { const B = A.filter(d => d.o.koun !== 'N'); return n(B, d => d.o.koun === d.r) + '/' + B.length + ' (' + pc(n(B, d => d.o.koun === d.r), B.length) + ')'; });
  U.forEach(([nom, f]) => { console.log('  ' + nom); ligne('', A => { const B = A.filter(d => d.o.koun !== 'N'), K = d => d.o.koun === '1' ? 'R1' : 'R7', g = (C) => n(C, d => d.o.koun === d.r) + '/' + C.length + ' (' + pc(n(C, d => d.o.koun === d.r), C.length) + ')';
    return 'même camp ' + g(B.filter(d => f(d) === K(d))) + ' · autre camp ' + g(B.filter(d => (f(d) === 'R1' || f(d) === 'R7') && f(d) !== K(d))) + ' · aucun ' + B.filter(d => f(d) !== 'R1' && f(d) !== 'R7').length; }); });
  console.log('\nNul : nuls réels quand le signal ne désigne aucun camp (N), et quand il en désigne un');
  U.forEach(([nom, f]) => { if (!D.some(d => f(d) === 'N')) return; console.log('  ' + nom); ligne('', A => { const B = A.filter(d => f(d) === 'N'), C = A.filter(d => f(d) === 'R1' || f(d) === 'R7');
    return 'N : ' + n(B, d => d.r === 'N') + '/' + B.length + ' (' + pc(n(B, d => d.r === 'N'), B.length) + ') · camp : ' + n(C, d => d.r === 'N') + '/' + C.length + ' (' + pc(n(C, d => d.r === 'N'), C.length) + ')'; }); });
  const neutres = {}; D.forEach(d => { const k = d.o.criteres.filter(c => c[1] === 'R1' || c[1] === 'R7').length; (neutres[k] = neutres[k] || []).push(d); });
  console.log('  critères du Tribunal qui désignent un camp (sur 12) : ' + Object.keys(neutres).sort((a, b) => a - b).map(k => k + ' → ' + n(neutres[k], d => d.r === 'N') + ' nuls/' + neutres[k].length).join(' · '));
  const mix = d => { const c = d.o.criteres.map(x => x[1]); return c.includes('R1') && c.includes('R7'); };
  ligne('  critères partagés (les deux camps désignés) : nuls réels', A => { const B = A.filter(mix), C = A.filter(d => !mix(d)); return n(B, d => d.r === 'N') + '/' + B.length + ' (' + pc(n(B, d => d.r === 'N'), B.length) + ') · sinon ' + n(C, d => d.r === 'N') + '/' + C.length + ' (' + pc(n(C, d => d.r === 'N'), C.length) + ')'; });

  // PISTE (choisie en regardant ces mêmes 213 matchs : ce n'est qu'une piste, à revoir sur des matchs joués plus tard). Quatre critères MILLIONS
  // donnent un résultat inverse quand on les lit à côté du verdict Koun : s'ils désignent le camp de Koun, sa victoire est moins souvent juste.
  const FAM = [['critère 3 · protecteur en Base', d => d.o.criteres[2][1]], ['critère 6 · flux paritaire', d => d.o.criteres[5][1]], ['critère 7 · pression antagoniste', d => d.o.criteres[6][1]], ['couche 20 · convergence', d => d.o.couches[19][1]]];
  D.forEach(d => { if (d.o.koun === 'N') return; const K = d.o.koun === '1' ? 'R1' : 'R7'; d.pour = FAM.filter(([, f]) => f(d) === K).length; d.contre = FAM.filter(([, f]) => (f(d) === 'R1' || f(d) === 'R7') && f(d) !== K).length; });
  console.log('\nPiste : ' + FAM.map(x => x[0]).join(', ') + ' — lus à côté d\'une victoire annoncée par Koun (pour = désignent le camp de Koun, contre = l\'autre camp)');
  [['au moins 2 de plus pour Koun', d => d.contre - d.pour <= -2], ['un de plus pour Koun', d => d.contre - d.pour === -1], ['autant pour que contre', d => d.contre === d.pour], ['plus contre Koun', d => d.contre > d.pour]].forEach(([t, f]) =>
    ligne(t + ' : Koun juste / nul / autre camp', A => { const B = A.filter(d => d.o.koun !== 'N' && f(d)); return n(B, d => d.o.koun === d.r) + '/' + n(B, d => d.r === 'N') + '/' + n(B, d => d.r !== 'N' && d.r !== d.o.koun) + ' sur ' + B.length + ' (' + pc(n(B, d => d.o.koun === d.r), B.length) + ')'; }));
  for (const kc of ['1', '2']) ligne('Koun ' + (kc === '1' ? 'R1' : 'R7') + ' : juste si au moins 2 de plus pour / sinon', A => { const B = A.filter(d => d.o.koun === kc), x = B.filter(d => d.contre - d.pour <= -2), y = B.filter(d => d.contre - d.pour > -2); return n(x, d => d.r === kc) + '/' + x.length + ' / ' + n(y, d => d.r === kc) + '/' + y.length; });

  console.log('\nNul');
  ligne('R1 et R7 angulaires (gate « nul interdit ») : nuls réels', A => { const B = A.filter(d => d.o.aR1 && d.o.aR7); return n(B, d => d.r === 'N') + '/' + B.length + ' (' + pc(n(B, d => d.r === 'N'), B.length) + ')'; });
  ligne('Les autres : nuls réels', A => { const B = A.filter(d => !(d.o.aR1 && d.o.aR7)); return n(B, d => d.r === 'N') + '/' + B.length + ' (' + pc(n(B, d => d.r === 'N'), B.length) + ')'; });
  const mec = {}; D.forEach(d => { (mec[d.o.nul] = mec[d.o.nul] || []).push(d); });
  Object.keys(mec).forEach(k => console.log('  moteur nul « ' + k + ' » : ' + mec[k].length + ' matchs, nuls réels ' + n(mec[k], d => d.r === 'N') + ' (' + pc(n(mec[k], d => d.r === 'N'), mec[k].length) + ')'));

  // FI-5 Koun : avec la figure du jour quand la date du match est connue
  D.forEach(d => { d.fi5 = M4.fiabilite(M4.lire(d.m), d.date ? new Date(d.date + 'T12:00:00Z').getUTCDay() : undefined).valide; });
  console.log('\nValidation MILLIONS sur les thèmes joués, comparée à la validation Koun (FI-5, avec la figure du jour quand la date est connue)');
  for (const [a, b] of [[true, true], [true, false], [false, true], [false, false]]) ligne('FI-5 ' + (a ? 'valide' : 'non valide') + ', MILLIONS ' + (b ? 'valide' : 'rejeté') + ' : Koun juste', A => { const B = A.filter(d => d.fi5 === a && d.o.valide === b); return n(B, d => d.o.koun === d.r) + '/' + B.length + ' (' + pc(n(B, d => d.o.koun === d.r), B.length) + ')'; });
  ligne('Validés par MILLIONS', A => n(A, d => d.o.valide) + '/' + A.length);
  ligne('Rejetés : binôme de M1 (f + 2) absent', A => n(A, d => !d.o.valide && !d.o.binomeM1));
  D[0].o.axes.forEach(([nom], i) => ligne('Rejetés : somme ' + nom + ' absente', A => n(A, d => !d.o.valide && !d.o.axes[i][1])));
  ligne('Nuls réels : validés / rejetés', A => pc(n(A, d => d.o.valide && d.r === 'N'), n(A, d => d.o.valide)) + ' / ' + pc(n(A, d => !d.o.valide && d.r === 'N'), n(A, d => !d.o.valide)));

  console.log('\nLes deux marquent (BTTS)');
  ligne('Réel : les deux marquent', A => n(A, d => d.sc[0] > 0 && d.sc[1] > 0) + '/' + A.length + ' (' + pc(n(A, d => d.sc[0] > 0 && d.sc[1] > 0), A.length) + ')');
  ligne('Satellite OUI : les deux ont marqué', A => { const B = A.filter(d => d.o.btts && d.o.btts.oui); return n(B, d => d.sc[0] > 0 && d.sc[1] > 0) + '/' + B.length + ' (' + pc(n(B, d => d.sc[0] > 0 && d.sc[1] > 0), B.length) + ')'; });
  ligne('Satellite NON : les deux ont marqué', A => { const B = A.filter(d => d.o.btts && !d.o.btts.oui); return n(B, d => d.sc[0] > 0 && d.sc[1] > 0) + '/' + B.length + ' (' + pc(n(B, d => d.sc[0] > 0 && d.sc[1] > 0), B.length) + ')'; });
  ligne('Équipe 1 marque (annonce oui / non) : a marqué', A => { const B = A.filter(d => d.o.btts), y = B.filter(d => d.o.btts.e1), z = B.filter(d => !d.o.btts.e1); return pc(n(y, d => d.sc[0] > 0), y.length) + ' sur ' + y.length + ' / ' + pc(n(z, d => d.sc[0] > 0), z.length) + ' sur ' + z.length; });
  ligne('Équipe 2 marque (annonce oui / non) : a marqué', A => { const B = A.filter(d => d.o.btts), y = B.filter(d => d.o.btts.e2), z = B.filter(d => !d.o.btts.e2); return pc(n(y, d => d.sc[1] > 0), y.length) + ' sur ' + y.length + ' / ' + pc(n(z, d => d.sc[1] > 0), z.length) + ' sur ' + z.length; });

  console.log('\nVolume de buts');
  ligne('Réel : plus de 2,5 buts', A => n(A, d => d.buts >= 3) + '/' + A.length + ' (' + pc(n(A, d => d.buts >= 3), A.length) + ') · moyenne ' + (A.reduce((s, d) => s + d.buts, 0) / A.length).toFixed(2));
  const vol = {}; D.forEach(d => { const k = d.o.vol ? d.o.vol.label : 'indisponible'; (vol[k] = vol[k] || []).push(d); });
  Object.keys(vol).sort((a, b) => vol[b].length - vol[a].length).forEach(k => { const A = vol[k]; console.log('  « ' + k + ' » : ' + A.length + ' matchs · buts réels en moyenne ' + (A.reduce((s, d) => s + d.buts, 0) / A.length).toFixed(2) + ' · plus de 2,5 : ' + pc(n(A, d => d.buts >= 3), A.length) + ' · plus de 4,5 : ' + pc(n(A, d => d.buts >= 5), A.length)); });
  const sc = {}; D.forEach(d => { const k = d.o.score ? d.o.score.join('-') : '—'; sc[k] = (sc[k] || 0) + 1; });
  console.log('  Score exact annoncé : ' + Object.keys(sc).sort((a, b) => sc[b] - sc[a]).slice(0, 8).map(k => k + ' (' + sc[k] + ')').join(', ') + ' · scores exacts justes : ' + n(D, d => d.o.score && d.o.score[0] === d.sc[0] && d.o.score[1] === d.sc[1]) + '/' + D.length +
    ' · buts annoncés en moyenne ' + (D.reduce((s, d) => s + (d.o.score ? d.o.score[0] + d.o.score[1] : 0), 0) / D.length).toFixed(2));

  console.log('\nIncidents (' + I.length + ' matchs étiquetés ; « incertain » écarté)');
  I.forEach(d => { d.o = O[d.m.join('-')]; });
  const oui = v => v && !/^non/i.test(v) && v !== 'incertain', sur = v => v !== 'incertain' && v !== undefined && v !== null;
  const niv = {}; I.forEach(d => { const k = d.o.inc ? d.o.inc.niveau + ' · ' + d.o.inc.nature : '—'; (niv[k] = niv[k] || []).push(d); });
  Object.keys(niv).sort((a, b) => niv[b].length - niv[a].length).forEach(k => { const A = niv[k], P = A.filter(d => sur(d.pen)), Q = A.filter(d => sur(d.rouge));
    console.log('  annonce « ' + k + ' » : ' + A.length + ' matchs · penalty réel ' + n(P, d => oui(d.pen)) + '/' + P.length + ' · rouge réel ' + n(Q, d => oui(d.rouge)) + '/' + Q.length); });
  { const P = I.filter(d => sur(d.pen)), Q = I.filter(d => sur(d.rouge)); console.log('  ensemble : penalty ' + n(P, d => oui(d.pen)) + '/' + P.length + ' (' + pc(n(P, d => oui(d.pen)), P.length) + ') · rouge ' + n(Q, d => oui(d.rouge)) + '/' + Q.length + ' (' + pc(n(Q, d => oui(d.rouge)), Q.length) + ')'); }
  for (const [k, champ] of [['penalty', 'pen'], ['rouge', 'rouge']]) { const A = I.filter(d => oui(d[champ]) && !/R1 et R7|les deux|\(2\) et/.test(d[champ]) && /R1|R7/.test(d[champ]) && d.o.inc && d.o.inc.camp);
    console.log('  camp indicatif contre le camp réel du ' + k + ' (un seul camp) : ' + n(A, d => (d.o.inc.camp === 'M1' ? 'R1' : 'R7') === (d[champ].includes('R1') ? 'R1' : 'R7')) + '/' + A.length); }
})();
