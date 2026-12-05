// RÈGLES TRADITIONNELLES DU NUL, CHERCHÉES SUR INTERNET (propriétaire, 2026-12-05 : « J'ai épuisé toutes les pistes, peux-tu fouiller sur
// l'internet pour le nul »). Les textes jugent un combat ou un procès en comparant le camp de la maison 1 (le domicile) et celui de la maison 7
// (l'extérieur) ; aucun ne donne de règle propre au nul. Les règles ci-dessous en sont tirées, posées avant les chiffres et traduites en termes koun :
//   A  même figure pour les deux camps (« aucun camp plus fort », astrologie sportive KP) : A1 pôles R1 et R7, A2 maisons M1 et M7 ;
//   B  chaque camp avec sa maison de victoire (le combat est « une question de maison 10 ») : perfection de M1 avec M10 et de M7 avec M4
//      (occupation, conjonction, mutation, translation, sur le cercle des 12 maisons) ; nul quand les deux camps l'ont ou qu'aucun ne l'a ;
//      B2 maison de victoire de l'astrologie KP (M6 pour M1, M12 pour M7) ; Bp même chose pour les pôles (R1 avec R1 + 9, R7 avec R7 + 9, cercle de 16) ;
//   C  témoins et juge (témoin droit M13 = le domicile, témoin gauche M14 = l'extérieur, juge M15) : C1 témoins égaux (juge Populus) ; C3 juge stable ;
//      C4 juge Conjunctio (union) ou Carcer (blocage) ;
//   D  compagnie des maisons (M1 avec M2, M7 avec M8 : même figure, même planète, figures opposées, même tête) : nul quand les deux camps l'ont ou aucun ;
//   E  deux pôles stables (figures « entrantes ») : rien ne bouge ;
//   F  la 3e maison, celle du compromis (KP), occupée par la figure de M1 ou de M7.
// Sections : 0) structure (exacte, 65 536 thèmes) ; 1) les règles une par une ; 2) le verdict des règles qui désignent un vainqueur ; 3) le juge,
// figure par figure ; 4) le juge Via avec le moteur. Matchs joués seulement (S13 : outils/corpus.js). Note : validation/RECHERCHE-INTERNET-NUL.md.
// Usage : node outils/regles_tradition_nul.js [--detail]
const M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), C = require('./corpus.js'), ADD = K.additionner;
const DET = process.argv.includes('--detail'), LOTS = ['dev', 'jv', 'nouveau'], FIL = [5, 6, 7, 8], ANG = [1, 4, 7, 10];
const res = sc => sc[0] > sc[1] ? '1' : sc[0] < sc[1] ? '2' : 'N', fr = f => (f - 1) % 4, rel = (a, b) => ((fr(b) - fr(a)) % 4 + 4) % 4;
const lf = n => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
function fisher(a, b, c, d) { const n = a + b + c + d, r1 = a + b, c1 = a + c, lp = x => lf(r1) + lf(n - r1) + lf(c1) + lf(n - c1) - lf(n) - lf(x) - lf(r1 - x) - lf(c1 - x) - lf(n - r1 - c1 + x);
  const p0 = lp(a); let p = 0; for (let x = Math.max(0, c1 - (n - r1)); x <= Math.min(r1, c1); x++) { const q = lp(x); if (q <= p0 + 1e-9) p += Math.exp(q); } return Math.min(1, p); }
const pf = p => p < 0.001 ? 'p < 0,001' : 'p = ' + p.toFixed(3).replace('.', ','), pc = (a, n) => n ? Math.round(100 * a / n) + ' %' : '—';
const nb = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
// Attributs traditionnels des figures : planète (Agrippa), stable ou mobile (figures « entrantes » ou « sortantes »)
const PLANETE = { 'Fortuna Major': 'Soleil', 'Fortuna Minor': 'Soleil', Via: 'Lune', Populus: 'Lune', Conjunctio: 'Mercure', Albus: 'Mercure', Amissio: 'Vénus', Puella: 'Vénus',
  Puer: 'Mars', Rubeus: 'Mars', Aquisitio: 'Jupiter', Laetitia: 'Jupiter', Carcer: 'Saturne', Tristitia: 'Saturne', Caput: 'Dragon', 'Cauda Draconis': 'Dragon' };
const STABLES = new Set(['Populus', 'Carcer', 'Fortuna Major', 'Aquisitio', 'Albus', 'Tristitia', 'Puella', 'Caput']), VIA = K.numero('Via');
const stable = f => STABLES.has(K.nom(f)), tete = f => K.niveaux(f)[0];
const compagnie = (a, b) => a === b || PLANETE[K.nom(a)] === PLANETE[K.nom(b)] || b === ADD(a, VIA) || tete(a) === tete(b);
// Perfection entre deux maisons x et y : occupation, conjonction, mutation, translation (cercle de 12 maisons, ou de 16 pour les pôles)
function perfection(b, x, y, H) { const w = h => ((h - 1) % H + H) % H + 1, ad = h => [w(h - 1), w(h + 1)], fx = b[x], fy = b[y];
  if (fx === fy) return 'occupation';
  if (ad(y).some(h => b[h] === fx) || ad(x).some(h => b[h] === fy)) return 'conjonction';
  for (let k = 1; k <= H; k++) { const k2 = w(k + 1); if ([k, k2].includes(x) && [k, k2].includes(y)) continue; if ((b[k] === fx && b[k2] === fy) || (b[k] === fy && b[k2] === fx)) return 'mutation'; }
  return ad(x).some(h => ad(y).map(g => b[g]).includes(b[h])) ? 'translation' : null; }
const duel = (p1, p7) => ({ egal: !!p1 === !!p7, v: p1 && !p7 ? '1' : p7 && !p1 ? '2' : 'N' });
function regles(L) { const b = L.theme.bases, r1 = L.R1.maison, r7 = L.R7.maison, w16 = h => ((h - 1) % 16 + 16) % 16 + 1;
  const B = duel(perfection(b, 1, 10, 12), perfection(b, 7, 4, 12)), B2 = duel(perfection(b, 1, 6, 12), perfection(b, 7, 12, 12)), Bp = duel(perfection(b, r1, w16(r1 + 9), 16), perfection(b, r7, w16(r7 + 9), 16));
  const c1 = compagnie(b[1], b[2]), c7 = compagnie(b[7], b[8]);
  return { A1: L.R1.figure === L.R7.figure, A2: b[1] === b[7], B: B.egal, Bv: B.v, B2: B2.egal, B2v: B2.v, Bp: Bp.egal, Bpv: Bp.v, C1: b[13] === b[14], C3: stable(b[15]),
    C4: ['Conjunctio', 'Carcer'].includes(K.nom(b[15])), D: c1 === c7, Dv: c1 && !c7 ? '1' : c7 && !c1 ? '2' : 'N', E: stable(L.R1.figure) && stable(L.R7.figure), F: b[3] === b[1] || b[3] === b[7] }; }
const REGLES = [['A1', 'même figure pour R1 et R7'], ['A2', 'même figure en M1 et M7'], ['B', 'M1-M10 et M7-M4 : perfection des deux camps ou d\'aucun'],
  ['B2', 'M1-M6 et M7-M12 (KP) : les deux camps ou aucun'], ['Bp', 'pôles avec R1 + 9 et R7 + 9 : les deux ou aucun'], ['C1', 'témoins égaux (juge Populus)'],
  ['C3', 'juge stable'], ['C4', 'juge Conjunctio ou Carcer'], ['D', 'compagnie de M1-M2 et M7-M8 : les deux ou aucune'], ['E', 'deux pôles stables'], ['F', '3e maison occupée par M1 ou M7']];

// 0. La structure
{ let n = 0, via = 0, opp = 0; const freq = {}; REGLES.forEach(([k]) => freq[k] = 0);
  for (let x = 0; x < 65536; x++) { const m = [1 + (x & 15), 1 + ((x >> 4) & 15), 1 + ((x >> 8) & 15), 1 + ((x >> 12) & 15)], T = K.construire(m), b = T.bases, P = K.poles(T); n++;
    if (b[15] === VIA) { via++; if (b[14] === ADD(b[13], VIA)) opp++; }
    const g = regles({ theme: T, R1: P.R1, R7: P.R7 }); REGLES.forEach(([k]) => { if (g[k]) freq[k]++; }); }
  console.log('0. La structure (exacte, ' + nb(n) + ' thèmes)');
  console.log('   juge Via : ' + nb(via) + ' thèmes ; les deux témoins y sont des figures opposées (chaque niveau inversé) : ' + nb(opp) + ' sur ' + nb(via));
  console.log('   fréquence des règles : ' + REGLES.map(([k]) => k + ' ' + nb(freq[k])).join(', ')); }

// Les matchs joués
const rows = C.matchs().map(d => { const L = M.lire(d.m), b = L.theme.bases, D = M.verdict(L).decision, F = M.lire(FIL.map(h => b[h])), V = M.lire(ANG.map(h => b[h])), VF = M.lire(ANG.map(h => F.theme.bases[h]));
  const signal = rel(L.R7.figure, F.R7.figure) === 3, axe = signal && (rel(V.R7.figure, VF.R7.figure) === 1 || rel(b[10], F.theme.bases[10]) === 0);
  return Object.assign(regles(L), { d, lot: d.lot, o: res(d.sc), a: D.resultat, etape: D.etape, b, signal, axe }); });
const tri = l => { const a = { 1: 0, N: 0, 2: 0 }; l.forEach(x => a[x.o]++); return a[1] + ' / ' + a.N + ' / ' + a[2]; };
const nul = l => l.filter(x => x.o === 'N').length, juste = (l, k) => l.filter(x => x.o === x[k || 'a']).length;
const parLot = (l, f) => LOTS.map(x => { const s = l.filter(r => r.lot === x); return x + ' ' + f(s) + '/' + s.length; }).join(', ');
const conv = l => { let t = 0; const s = LOTS.map(x => { const v = l.filter(r => r.lot === x && r.a !== 'N'), g = nul(v) - juste(v); t += g; return x + ' ' + (g > 0 ? '+' : g < 0 ? '−' : '') + Math.abs(g); });
  return (t > 0 ? '+' : t < 0 ? '−' : '') + Math.abs(t) + ' (' + s.join(', ') + ')'; };
console.log('\n' + rows.length + ' matchs joués, ' + nul(rows) + ' nuls (' + pc(nul(rows), rows.length) + ') · par lot : ' + parLot(rows, nul));

// 1. Les règles une par une
console.log('\n1. Les règles du nul (R1 gagne / nul / R7 gagne ; nuls quand la règle dit « nul », puis ailleurs ; règle « → nul » dans le moteur)');
REGLES.forEach(([k, t]) => { const a = rows.filter(r => r[k]), b = rows.filter(r => !r[k]);
  console.log('   ' + (k + ' ' + t).padEnd(60) + String(a.length).padEnd(5) + tri(a).padEnd(15) + pc(nul(a), a.length).padEnd(6) + 'ailleurs ' + pc(nul(b), b.length).padEnd(6)
    + pf(fisher(nul(a), a.length - nul(a), nul(b), b.length - nul(b))).padEnd(11) + parLot(a, nul).padEnd(36) + '→ nul ' + conv(a)); });

// 2. Le verdict des règles qui désignent un vainqueur
console.log('\n2. Quand une seule des deux maisons de victoire (ou une seule compagnie) répond : le verdict de la règle seule');
[['Bv', 'B (M10 et M4)'], ['B2v', 'B2 (M6 et M12)'], ['Bpv', 'Bp (pôles)'], ['Dv', 'D (compagnie)']].forEach(([k, t]) => { const v = rows.filter(r => r[k] !== 'N');
  console.log('   ' + t.padEnd(18) + 'juste ' + juste(v, k) + ' sur ' + v.length + ' (' + pc(juste(v, k), v.length) + ') · ' + parLot(v, s => juste(s, k)) + ' · le moteur sur les mêmes matchs : ' + juste(v) + ' sur ' + v.length); });

// 3. Le juge, figure par figure
console.log('\n3. Le juge (M15), figure par figure');
for (let f = 1; f <= 16; f++) { const a = rows.filter(r => r.b[15] === f), b = rows.filter(r => r.b[15] !== f); if (!a.length) continue;
  console.log('   ' + K.nom(f).padEnd(16) + String(a.length).padEnd(5) + tri(a).padEnd(15) + 'nuls ' + pc(nul(a), a.length).padEnd(6) + pf(fisher(nul(a), a.length - nul(a), nul(b), b.length - nul(b))).padEnd(11) + parLot(a, nul)); }

// 4. Le juge Via avec le moteur
const JV = rows.filter(r => r.b[15] === VIA), U = rows.filter(r => r.axe || r.b[15] === VIA);
console.log('\n4. Juge Via (témoins opposés) : ' + JV.length + ' matchs, ' + tri(JV) + ', nuls ' + pc(nul(JV), JV.length));
console.log('   le moteur y est juste ' + juste(JV) + ' fois ; il annonce ' + JV.filter(r => r.a === 'N').length + ' égalités (' + JV.filter(r => r.a === 'N' && r.o === 'N').length + ' justes) ; règle « → nul » : ' + conv(JV));
console.log('   dans le signal des filles : ' + JV.filter(r => r.signal).length + ' matchs (' + tri(JV.filter(r => r.signal)) + '), dont ' + JV.filter(r => r.axe).length + ' dans les cas de l\'axe angulaire');
console.log('   axe angulaire ou juge Via : ' + U.length + ' matchs, ' + tri(U) + ' ; règle « → nul » : ' + conv(U) + ' (l\'axe seul : ' + conv(rows.filter(r => r.axe)) + ')');
if (DET) JV.forEach(r => console.log('     ' + (r.o === r.a ? '✔' : r.o === 'N' ? '=' : '✖') + ' ' + r.d.m.join('-').padEnd(12) + String(r.d.nom).slice(0, 32).padEnd(33) + r.d.sc.join('-').padEnd(6)
  + 'annoncé ' + r.a + ' (étape ' + r.etape + ')' + (r.signal ? ' · signal des filles' : '') + (r.axe ? ' · axe angulaire' : '') + ' · ' + r.lot));
