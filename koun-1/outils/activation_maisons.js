// ACTIVATION DES MAISONS — matrice Figures × Maisons (Eau / Terre), le troisième cas après le blocage et la saturation. Propriétaire, 2026-12-06 : « activé :
// 1 + 1, un niveau actif rencontre un niveau actif ; fais-le ». Étude : validation/ETUDE-BLOCAGE-MAISONS.md (partie « activation »).
// Règle : le numéro de la maison est lu comme la figure de même numéro ; sur chaque canal (Eau, Terre), trois cas seulement :
//   · bloqué : niveaux différents (matrice de blocage) ;
//   · activé : 1 + 1, un niveau actif rencontre un niveau actif (règle de l'activation du propriétaire, 2026-11-26) ;
//   · saturé : 2 + 2, un niveau saturé rencontre un niveau saturé.
// Ce tableau montre l'activation (E, T, E-T, ou zéro) ; c'est la règle de l'activation du propriétaire (2026-11-26), limitée à l'Eau et à la Terre.
// Feu et Air donnent le front (cases vertes), comme dans la matrice de blocage.
//   1. Contrôles : chaque canal est dans un seul des trois cas ; activé ⇔ résultante à 2 points et niveau actif chez la figure ; 64 cases vertes ;
//      la maison de repos active exactement les canaux actifs de la figure ; activé = force d'ancrage sur l'Eau et la Terre (moteur, forceAncrage).
//   2. Lectures sur les matchs joués (S13), écrites avant la mesure :
//      A1. le pôle dans sa maison : buts marqués selon le nombre de canaux activés (0, 1, 2) ;
//      A2. le canal Terre du pôle activé ou non ;
//      A3. l'activation de la boucle : chaque figure du front du pôle posée en base apporte ses canaux activés, poids 2-2-1-1 ; la plus grande donne la
//          victoire, à égalité le verdict du moteur reste (adoptée comme verdict seulement si elle fait mieux que 176 sur 282 ; sinon en observation) ;
//      A4. les lieux actifs du thème : le nombre de maisons où la figure de base active la Terre, et les buts du match.
// Usage : node outils/activation_maisons.js        (--json : les chiffres seuls, pour outils/millions_resultante.py)
const M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), C = require('./corpus.js'), N = K.nom, mod = n => ((n - 1) % 16 + 16) % 16 + 1;
const json = process.argv.includes('--json'), log = (...a) => { if (!json) console.log(...a); };
const res = d => d.sc[0] > d.sc[1] ? '1' : d.sc[0] < d.sc[1] ? '2' : 'N';
let ecarts = 0; const ecart = t => { ecarts++; console.error('  ✖ ' + t); };
const sat = (g, h) => [2, 3].map(l => K.niveaux(g)[l] === 2 && K.niveaux(h)[l] === 2);
const act = (g, h) => [2, 3].map(l => K.niveaux(g)[l] === 1 && K.niveaux(h)[l] === 1);
const blo = (g, h) => [2, 3].map(l => K.niveaux(g)[l] !== K.niveaux(h)[l]);
const nsat = (g, h) => act(g, h).filter(Boolean).length; // canaux activés

// ── 1. Contrôles
log('1. Matrice d\'activation, 16 figures × 16 maisons');
let verts = 0, cases = { 0: 0, 1: 0, 2: 0 };
for (let g = 1; g <= 16; g++) for (let h = 1; h <= 16; h++) {
  const s = sat(g, h), a = act(g, h), b = blo(g, h), r = K.niveaux(K.additionner(g, h));
  [0, 1].forEach(c => { if ((s[c] ? 1 : 0) + (a[c] ? 1 : 0) + (b[c] ? 1 : 0) !== 1) ecart(N(g) + ' en M' + h + ' : canal ' + 'ET'[c] + ' dans plusieurs cas');
    if (a[c] !== (r[c + 2] === 2 && K.niveaux(g)[c + 2] === 1)) ecart(N(g) + ' en M' + h + ' : activation ≠ résultante à 2 points et niveau actif'); });
  if (g !== h && M.forceAncrage(g, h) < nsat(g, h)) ecart(N(g) + ' en M' + h + ' : activation et force d\'ancrage');
  if ((g - 1) % 4 === (h - 1) % 4) verts++; cases[nsat(g, h)]++;
  if (g === h && a.join() !== [2, 3].map(l => K.niveaux(g)[l] === 1).join()) ecart(N(g) + ' : sa maison de repos n\'active pas ses canaux actifs'); }
if (verts !== 64) ecart(verts + ' cases vertes');
log('  chaque canal : bloqué, activé ou saturé (un seul) ; activé = résultante à 2 points avec niveau actif ; cases : ' + cases[0] + ' sans activation, ' + cases[1] + ' à un canal, ' + cases[2] + ' à deux canaux (E-T)');

// ── 2. Matchs joués
const T = {}, aj = (k, bu, en) => { const t = T[k] = T[k] || { camps: 0, buts: 0, vic: 0, marque: 0 }; t.camps++; t.buts += bu; if (bu > en) t.vic++; if (bu) t.marque++; };
const lots = {}, L4 = {}; let n = 0, s3 = 0, v = 0;
C.matchs().forEach(d => { n++; const L = M.lire(d.m), b = L.theme.bases, r = res(d), vm = M.verdict(L).decision.resultat; if (vm === r) v++; const sc = {};
  ['R1', 'R7'].forEach((p, i) => { const f = L[p].figure, h = L[p].maison, s = act(f, h), bu = d.sc[i], en = d.sc[1 - i];
    aj('S1-' + nsat(f, h), bu, en); aj(s[1] ? 'S2-sat' : 'S2-non', bu, en); aj(d.lot + (nsat(f, h) === 1 ? '-un' : '-autre'), bu, en);
    let x = 0; [f, mod(f + 4), mod(f + 8), mod(f + 12)].forEach((g, j) => { for (let k = 1; k <= 16; k++) if (b[k] === g) x += [2, 2, 1, 1][j] * nsat(g, k); }); sc[p] = x; });
  const x = sc.R1 > sc.R7 ? '1' : sc.R7 > sc.R1 ? '2' : vm; if (x === r) s3++;
  const l = lots[d.lot] = lots[d.lot] || { n: 0, s3: 0, v: 0 }; l.n++; if (x === r) l.s3++; if (vm === r) l.v++;
  let nT = 0; for (let k = 1; k <= 16; k++) if (act(b[k], k)[1]) nT++; const q = nT <= 2 ? '0-2' : nT <= 4 ? '3-4' : '5+', o = L4[q] = L4[q] || { matchs: 0, buts: 0 }; o.matchs++; o.buts += d.sc[0] + d.sc[1]; });
const bpm = t => (t.buts / t.camps).toFixed(2).replace('.', ','), pc = (a, b) => Math.round(100 * a / b) + ' %';
log('\n2. ' + n + ' matchs joués');
log('  A1 — pôle dans sa maison, selon ses canaux activés : ' + [0, 1, 2].map(k => k + ' : ' + bpm(T['S1-' + k]) + ' buts, ' + pc(T['S1-' + k].vic, T['S1-' + k].camps) + ' de victoires (' + T['S1-' + k].camps + ' pôles)').join(' · '));
['dev', 'jv', 'nouveau'].forEach(l => log('       lot ' + l + ' : un canal activé ' + bpm(T[l + '-un']) + ' (' + T[l + '-un'].camps + '), autres ' + bpm(T[l + '-autre']) + ' (' + T[l + '-autre'].camps + ')'));
log('  A2 — Terre du pôle activée : ' + bpm(T['S2-sat']) + ' buts, ' + pc(T['S2-sat'].vic, T['S2-sat'].camps) + ' (' + T['S2-sat'].camps + ') ; non activée : ' + bpm(T['S2-non']) + ', ' + pc(T['S2-non'].vic, T['S2-non'].camps) + ' (' + T['S2-non'].camps + ')');
log('  A3 — activation de la boucle en verdict : ' + s3 + ' justes, verdict du moteur ' + v + ' ; ' + Object.entries(lots).map(([k, l]) => k + ' ' + l.s3 + '/' + l.v).join(', '));
log('  A4 — lieux actifs (maisons où la base active la Terre) : ' + Object.entries(L4).sort().map(([k, o]) => k + ' maisons : ' + o.matchs + ' matchs, ' + (o.buts / o.matchs).toFixed(2).replace('.', ',') + ' buts').join(' · '));
const OBS = { sur: n, verdict: v, boucle: s3, canaux: [0, 1, 2].map(k => [T['S1-' + k].camps, T['S1-' + k].buts, T['S1-' + k].vic]),
  terre: { sat: [T['S2-sat'].camps, T['S2-sat'].buts, T['S2-sat'].vic], non: [T['S2-non'].camps, T['S2-non'].buts, T['S2-non'].vic] }, lieux: L4 };
const ETUDE = { boucle: 120, un: [186, 287, 65], zero: [344, 541, 133] }; // 283 matchs depuis le 2026-12-06 (étude faite sur 282 : 120, [185, 285, 64], [343, 540, 133])
if (OBS.sur !== 283 || OBS.verdict !== 178 || OBS.boucle !== ETUDE.boucle || OBS.canaux[1].join() !== ETUDE.un.join() || OBS.canaux[0].join() !== ETUDE.zero.join()) ecart('chiffres de l\'étude : ' + JSON.stringify(OBS));
if (json) { process.stdout.write(JSON.stringify(OBS) + '\n'); process.exit(ecarts ? 1 : 0); }
log('\nÉcarts : ' + ecarts); process.exit(ecarts ? 1 : 0);
