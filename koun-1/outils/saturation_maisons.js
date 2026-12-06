// SATURATION DES MAISONS — matrice Figures × Maisons (Eau / Terre), le pendant de la matrice de blocage. Propriétaire, 2026-12-06 : « Fais le même tableau
// mais pour le cas de saturation, […] comme ça on verra les lieux décisifs ». Étude : validation/ETUDE-BLOCAGE-MAISONS.md (partie « saturation »).
// Règle : le numéro de la maison est lu comme la figure de même numéro ; sur chaque canal (Eau, Terre), trois cas seulement :
//   · bloqué : niveaux différents (matrice de blocage) ;
//   · activé : 1 + 1, un niveau actif rencontre un niveau actif (règle de l'activation du propriétaire, 2026-11-26) ;
//   · saturé : 2 + 2, un niveau saturé rencontre un niveau saturé — c'est le cas de saturation de ce tableau (E, T, E-T, ou zéro).
// Feu et Air donnent le front (cases vertes), comme dans la matrice de blocage.
//   1. Contrôles : chaque canal est dans un seul des trois cas ; saturé ⇔ résultante à 2 points et niveau saturé chez la figure ; 64 cases vertes ;
//      la maison de repos sature exactement les canaux saturés de la figure.
//   2. Lectures sur les matchs joués (S13), écrites avant la mesure :
//      S1. le pôle dans sa maison : buts marqués selon le nombre de canaux saturés (0, 1, 2) ;
//      S2. le canal Terre du pôle saturé ou non ;
//      S3. la saturation de la boucle : chaque figure du front du pôle posée en base apporte ses canaux saturés, poids 2-2-1-1 ; la plus grande donne la
//          victoire, à égalité le verdict du moteur reste (adoptée comme verdict seulement si elle fait mieux que 176 sur 282 ; sinon en observation) ;
//      S4. les lieux décisifs du thème : le nombre de maisons où la figure de base sature la Terre, et les buts du match.
// Usage : node outils/saturation_maisons.js        (--json : les chiffres seuls, pour outils/millions_resultante.py)
const M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), C = require('./corpus.js'), N = K.nom, mod = n => ((n - 1) % 16 + 16) % 16 + 1;
const json = process.argv.includes('--json'), log = (...a) => { if (!json) console.log(...a); };
const res = d => d.sc[0] > d.sc[1] ? '1' : d.sc[0] < d.sc[1] ? '2' : 'N';
let ecarts = 0; const ecart = t => { ecarts++; console.error('  ✖ ' + t); };
const sat = (g, h) => [2, 3].map(l => K.niveaux(g)[l] === 2 && K.niveaux(h)[l] === 2);
const act = (g, h) => [2, 3].map(l => K.niveaux(g)[l] === 1 && K.niveaux(h)[l] === 1);
const blo = (g, h) => [2, 3].map(l => K.niveaux(g)[l] !== K.niveaux(h)[l]);
const nsat = (g, h) => sat(g, h).filter(Boolean).length;

// ── 1. Contrôles
log('1. Matrice de saturation, 16 figures × 16 maisons');
let verts = 0, cases = { 0: 0, 1: 0, 2: 0 };
for (let g = 1; g <= 16; g++) for (let h = 1; h <= 16; h++) {
  const s = sat(g, h), a = act(g, h), b = blo(g, h), r = K.niveaux(K.additionner(g, h));
  [0, 1].forEach(c => { if ((s[c] ? 1 : 0) + (a[c] ? 1 : 0) + (b[c] ? 1 : 0) !== 1) ecart(N(g) + ' en M' + h + ' : canal ' + 'ET'[c] + ' dans plusieurs cas');
    if (s[c] !== (r[c + 2] === 2 && K.niveaux(g)[c + 2] === 2)) ecart(N(g) + ' en M' + h + ' : saturation ≠ résultante à 2 points et niveau saturé'); });
  if ((g - 1) % 4 === (h - 1) % 4) verts++; cases[nsat(g, h)]++;
  if (g === h && s.join() !== [2, 3].map(l => K.niveaux(g)[l] === 2).join()) ecart(N(g) + ' : sa maison de repos ne sature pas ses canaux saturés'); }
if (verts !== 64) ecart(verts + ' cases vertes');
log('  chaque canal : bloqué, activé ou saturé (un seul) ; saturé = résultante à 2 points avec niveau saturé ; cases : ' + cases[0] + ' sans saturation, ' + cases[1] + ' à un canal, ' + cases[2] + ' à deux canaux (E-T)');

// ── 2. Matchs joués
const T = {}, aj = (k, bu, en) => { const t = T[k] = T[k] || { camps: 0, buts: 0, vic: 0, marque: 0 }; t.camps++; t.buts += bu; if (bu > en) t.vic++; if (bu) t.marque++; };
const lots = {}, L4 = {}; let n = 0, s3 = 0, v = 0;
C.matchs().forEach(d => { n++; const L = M.lire(d.m), b = L.theme.bases, r = res(d), vm = M.verdict(L).decision.resultat; if (vm === r) v++; const sc = {};
  ['R1', 'R7'].forEach((p, i) => { const f = L[p].figure, h = L[p].maison, s = sat(f, h), bu = d.sc[i], en = d.sc[1 - i];
    aj('S1-' + nsat(f, h), bu, en); aj(s[1] ? 'S2-sat' : 'S2-non', bu, en); aj(d.lot + (nsat(f, h) === 1 ? '-un' : '-autre'), bu, en);
    let x = 0; [f, mod(f + 4), mod(f + 8), mod(f + 12)].forEach((g, j) => { for (let k = 1; k <= 16; k++) if (b[k] === g) x += [2, 2, 1, 1][j] * nsat(g, k); }); sc[p] = x; });
  const x = sc.R1 > sc.R7 ? '1' : sc.R7 > sc.R1 ? '2' : vm; if (x === r) s3++;
  const l = lots[d.lot] = lots[d.lot] || { n: 0, s3: 0, v: 0 }; l.n++; if (x === r) l.s3++; if (vm === r) l.v++;
  let nT = 0; for (let k = 1; k <= 16; k++) if (sat(b[k], k)[1]) nT++; const q = nT <= 2 ? '0-2' : nT <= 4 ? '3-4' : '5+', o = L4[q] = L4[q] || { matchs: 0, buts: 0 }; o.matchs++; o.buts += d.sc[0] + d.sc[1]; });
const bpm = t => (t.buts / t.camps).toFixed(2).replace('.', ','), pc = (a, b) => Math.round(100 * a / b) + ' %';
log('\n2. ' + n + ' matchs joués');
log('  S1 — pôle dans sa maison, selon ses canaux saturés : ' + [0, 1, 2].map(k => k + ' : ' + bpm(T['S1-' + k]) + ' buts, ' + pc(T['S1-' + k].vic, T['S1-' + k].camps) + ' de victoires (' + T['S1-' + k].camps + ' pôles)').join(' · '));
['dev', 'jv', 'nouveau'].forEach(l => log('       lot ' + l + ' : un canal saturé ' + bpm(T[l + '-un']) + ' (' + T[l + '-un'].camps + '), autres ' + bpm(T[l + '-autre']) + ' (' + T[l + '-autre'].camps + ')'));
log('  S2 — Terre du pôle saturée : ' + bpm(T['S2-sat']) + ' buts, ' + pc(T['S2-sat'].vic, T['S2-sat'].camps) + ' (' + T['S2-sat'].camps + ') ; non saturée : ' + bpm(T['S2-non']) + ', ' + pc(T['S2-non'].vic, T['S2-non'].camps) + ' (' + T['S2-non'].camps + ')');
log('  S3 — saturation de la boucle en verdict : ' + s3 + ' justes, verdict du moteur ' + v + ' ; ' + Object.entries(lots).map(([k, l]) => k + ' ' + l.s3 + '/' + l.v).join(', '));
log('  S4 — lieux décisifs (maisons où la base sature la Terre) : ' + Object.entries(L4).sort().map(([k, o]) => k + ' maisons : ' + o.matchs + ' matchs, ' + (o.buts / o.matchs).toFixed(2).replace('.', ',') + ' buts').join(' · '));
const OBS = { sur: n, verdict: v, boucle: s3, canaux: [0, 1, 2].map(k => [T['S1-' + k].camps, T['S1-' + k].buts, T['S1-' + k].vic]),
  terre: { sat: [T['S2-sat'].camps, T['S2-sat'].buts, T['S2-sat'].vic], non: [T['S2-non'].camps, T['S2-non'].buts, T['S2-non'].vic] }, lieux: L4 };
const ETUDE = { boucle: 117, un: [237, 388, 95], zero: [297, 449, 106] }; // 283 matchs depuis le 2026-12-06 (étude faite sur 282 : 116, [236, 386, 94], [296, 448, 106])
if (OBS.sur !== 283 || OBS.verdict !== 178 || OBS.boucle !== ETUDE.boucle || OBS.canaux[1].join() !== ETUDE.un.join() || OBS.canaux[0].join() !== ETUDE.zero.join()) ecart('chiffres de l\'étude : ' + JSON.stringify(OBS));
if (json) { process.stdout.write(JSON.stringify(OBS) + '\n'); process.exit(ecarts ? 1 : 0); }
log('\nÉcarts : ' + ecarts); process.exit(ecarts ? 1 : 0);
