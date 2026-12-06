// VOLUME DE BUTS PAR LES TABLEAUX DES MAISONS (propriétaire, 2026-12-06 : « À travers les tableaux, peux-tu renforcer le calcul du volume de buts ? »).
// Tableaux : blocage, activation et saturation des maisons (fenêtre RÉSULTANTE du fichier 1). Sur chaque canal Eau / Terre, la figure posée et sa maison
// (lue comme la figure de même numéro) sont bloquées (niveaux différents), activées (1 + 1) ou saturées (2 + 2).
// Lectures écrites AVANT la mesure (protocole). Chaque estimation est jugée match par match SANS le match lui-même (leave-one-out) :
//   V0  référence : la moyenne des buts des autres matchs ;
//   K   le calcul actuel du moteur Koun : butsEstimes (arrêts × M11 plein, correction Populus / figures chez elles) ;
//   M   le calcul actuel de la carte « 2,5 BUTS » du fichier 1 (satellite d'ouverture, lu dans la page) — pour le plus / moins de 2,5 seulement ;
//   V1  chaque équipe marque la moyenne des pôles de même classe de maison : chez lui, ou (état Eau × état Terre) parmi bloqué / activé / saturé ;
//       total = somme des deux équipes ;
//   V2  la moyenne de K et de V1 (les deux lectures se complètent : arrêts et M11 pour le thème, maisons pour les pôles) ;
//   V3  thème entier : buts moyens selon le nombre de maisons du thème dont la figure de base a la Terre ouverte (activée ou saturée) : 0–6, 7–8, 9 et plus.
// Mesures : erreur moyenne sur le total de buts ; plus / moins de 2,5 juste (estimation > 2,5 → plus) ; plus / moins de 3,5.
// Une lecture remplace le calcul actuel seulement si elle fait mieux que K sur l'erreur ET que M sur le 2,5.
// Usage : node outils/volume_maisons.js        (--json : les chiffres seuls)    (--sans-page : sans lire la carte du fichier 1)
const M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), C = require('./corpus.js'), path = require('path');
const json = process.argv.includes('--json'), sansPage = process.argv.includes('--sans-page'), log = (...a) => { if (!json) console.log(...a); };
const etat = (g, h, l) => { const a = K.niveaux(g)[l], b = K.niveaux(h)[l]; return a !== b ? 'b' : a === 1 ? 'a' : 's'; };
const classe = (f, h) => f === h ? 'chez' : etat(f, h, 2) + etat(f, h, 3);

const D = C.matchs().map(d => { const L = M.lire(d.m), b = L.theme.bases; let ouv = 0; for (let h = 1; h <= 16; h++) if (etat(b[h], h, 3) !== 'b') ouv++;
  return { d, tot: d.sc[0] + d.sc[1], cl: ['R1', 'R7'].map(p => classe(L[p].figure, L[p].maison)), k: M.butsEstimes(L).attendus, ouv: ouv <= 6 ? '0-6' : ouv <= 8 ? '7-8' : '9+' }; });
const n = D.length;
const moy = (arr) => arr.length ? arr.reduce((a, x) => a + x, 0) / arr.length : null;

// V1 : moyenne des buts des pôles de même classe, sans le match lui-même (classe de moins de 5 pôles : moyenne de tous les pôles)
const poles = []; D.forEach((x, i) => [0, 1].forEach(j => poles.push({ i, cl: x.cl[j], buts: x.d.sc[j] })));
const v1 = D.map((x, i) => [0, 1].map(j => { const autres = poles.filter(p => p.i !== i), s = autres.filter(p => p.cl === x.cl[j]); return moy((s.length >= 5 ? s : autres).map(p => p.buts)); }).reduce((a, b) => a + b, 0));
const v0 = D.map((x, i) => moy(D.filter((y, k) => k !== i).map(y => y.tot)));
const v3 = D.map((x, i) => { const s = D.filter((y, k) => k !== i && y.ouv === x.ouv); return moy((s.length >= 5 ? s : D.filter((y, k) => k !== i)).map(y => y.tot)); });
const kk = D.map(x => x.k), v2 = D.map((x, i) => (x.k + v1[i]) / 2);

function juge(est) { let e = 0, o25 = 0, o35 = 0; D.forEach((x, i) => { e += Math.abs(est[i] - x.tot); if ((est[i] > 2.5) === (x.tot > 2.5)) o25++; if ((est[i] > 3.5) === (x.tot > 3.5)) o35++; });
  return { erreur: +(e / n).toFixed(3), plus25: o25, plus35: o35 }; }
const R = { sur: n, V0: juge(v0), K: juge(kk), V1: juge(v1), V2: juge(v2), V3: juge(v3) };

// classes de V1 sur tous les matchs (pour l'affichage)
const CL = {}; poles.forEach(p => { const o = CL[p.cl] = CL[p.cl] || { poles: 0, buts: 0 }; o.poles++; o.buts += p.buts; }); R.classes = CL;

(async () => {
  if (!sansPage) { // M : la carte « 2,5 BUTS » du fichier 1
    const { chromium } = require('playwright'), FIG = K.FIGURES.map(f => f[0]), b = await chromium.launch(), p = await b.newPage();
    await p.goto('file://' + path.join(__dirname, '..', 'millions/1.html'), { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => typeof run === 'function');
    const lab = await p.evaluate(({ T, FIG }) => T.map(m => { run({ mothersOverride: m.map(n => FIG[n - 1]) }); const v = window.MILLIONS && window.MILLIONS.last && window.MILLIONS.last.volume; return v ? [v.label, v.band, v.lineHint] : null; }), { T: D.map(x => x.d.m), FIG });
    await b.close();
    // plus de 2,5 annoncé : OVER 2.5 / 3.5 / 4.5, ou unilatéral 3,5 / 4,5 ; moins : UNDER 1.5 / 2.5 ; « 2,5 asymétrique » (type 2-0 / 3-1) : plus
    let o25 = 0, lus = 0, T = {}; lab.forEach((l, i) => { if (!l) return; lus++; const plus = !/UNDER/.test(l[0]); if (plus === (D[i].tot > 2.5)) o25++; const t = T[l[1]] = T[l[1]] || { matchs: 0, buts: 0, plus25: 0 }; t.matchs++; t.buts += D[i].tot; if (D[i].tot > 2.5) t.plus25++; });
    R.M = { lus, plus25: o25, bandes: T };
  }
  if (json) { process.stdout.write(JSON.stringify(R) + '\n'); return; }
  log(n + ' matchs joués — erreur moyenne sur le total de buts, plus / moins de 2,5 et de 3,5 justes (chaque match jugé sans lui-même)');
  [['V0', 'moyenne des autres matchs'], ['K', 'calcul actuel du moteur Koun (arrêts × M11)'], ['V1', 'tableaux : classe de maison de chaque pôle'], ['V2', 'moyenne de K et V1'], ['V3', 'tableaux : maisons du thème à Terre ouverte']]
    .forEach(([k, t]) => log('  ' + k.padEnd(3) + t.padEnd(46) + ' erreur ' + R[k].erreur.toFixed(3) + ' · 2,5 : ' + R[k].plus25 + '/' + n + ' · 3,5 : ' + R[k].plus35 + '/' + n));
  if (R.M) { log('  M  carte « 2,5 BUTS » du fichier 1 (affichée)       2,5 : ' + R.M.plus25 + '/' + R.M.lus); Object.entries(R.M.bandes).forEach(([k, t]) => log('       ' + k.padEnd(44) + ' ' + t.matchs + ' matchs, ' + (t.buts / t.matchs).toFixed(2) + ' buts, plus de 2,5 : ' + t.plus25)); }
  log('\nClasses de maison des pôles (V1) :'); Object.entries(CL).sort((a, b) => b[1].buts / b[1].poles - a[1].buts / a[1].poles).forEach(([k, o]) => log('  ' + k.padEnd(5) + o.poles + ' pôles, ' + (o.buts / o.poles).toFixed(2) + ' buts'));
})();
