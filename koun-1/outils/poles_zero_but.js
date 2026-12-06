// PÔLES À 0 BUT (propriétaire, 2026-12-06 : « il y a des matchs où un pôle ne marque même pas un but. Ces cas sont des exemples de configurations qui
// confirment la logique de tout ce qu'on veut construire, un système infaillible »). Étude : validation/ETUDE-POLES-ZERO-BUT.md.
//   1. Exploration sur les 213 premiers matchs joués (lots dev et jv) : pour chaque trait du thème (vocabulaire du moteur), la part des pôles à 0 but.
//   2. Les règles écrites avant de lire les 69 matchs nouveaux (Z1, Z2), évaluées une seule fois sur eux (validation/PROTOCOLE.md).
//   3. Le catalogue des pôles à 0 but de tous les matchs joués, avec leur configuration : validation/POLES-ZERO-BUT.md (--ecrire).
// Usage : node outils/poles_zero_but.js [--ecrire]
const fs = require('fs'), path = require('path'), M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), C = require('./corpus.js');
const N = K.nom, mod = n => ((n - 1) % 16 + 16) % 16 + 1, CANAL = [4, 8, 12, 13, 14, 15];
const ECRIRE = process.argv.includes('--ecrire');

// Traits d'un pôle p (q = l'adverse), avec les fonctions du moteur
function traits(L, p) {
  const q = p === 'R1' ? 'R7' : 'R1', b = L.theme.bases, r = L.theme.resultantes, f = L[p].figure, h = L[p].maison, g = L[q].figure, k = L[q].maison;
  const A = mod(f - 3), Pr = mod(f - 6), F = mod(f + 4), Mi = mod(f + 8), Q = mod(f + 12);
  const enBase = x => { const l = []; for (let i = 1; i <= 16; i++) if (b[i] === x) l.push(i); return l; };
  const enRes = x => { const l = []; for (let i = 1; i <= 15; i++) if (r[i] === x && x !== 16) l.push(i); return l; };
  const MP = M.marquePole(L, p), MQ = M.marquePole(L, q), BL = M.bloqueurs(L, f, h), AN = M.lectureAncrage(L, '1'), LR = M.lectureResultantes(L), BD = M.boucles(L);
  const nv = K.niveaux(f), actifs = nv.filter(v => v === 1).length, T = {};
  T['pôle chez lui (figure dans sa maison de repos)'] = f === h;
  T['pôle Populus'] = f === 16;
  T['pôle bloqué (antagoniste intact, M16 ou Populus)'] = BL.length > 0;
  T['pôle bloqué dans sa propre maison (marquage : tout)'] = !!(MP.bloque && MP.bloque.some(x => x.tout));
  T['antagoniste posé en base'] = enBase(A).length > 0;
  T['antagoniste en M16'] = b[16] === A;
  T['antagoniste reproduit par Populus'] = b[A] === 16 && A < 16;
  T['antagoniste en résultante (M1–M15)'] = enRes(A).length > 0;
  T['résultante de la maison du pôle = son antagoniste'] = r[h] === A;
  T['protecteur posé en base'] = enBase(Pr).length > 0;
  T['protecteur en résultante'] = enRes(Pr).length > 0;
  T['protecteur absent (ni base ni résultante)'] = !enBase(Pr).length && !enRes(Pr).length;
  T['front direct posé en base'] = enBase(F).length > 0;
  T['front direct absent (ni base ni résultante)'] = !enBase(F).length && !enRes(F).length;
  T['pôle posé ailleurs aussi en base'] = enBase(f).length > 1;
  T['pôle en résultante quelque part'] = enRes(f).length > 0;
  T['front du pôle : aucune figure en base hors le pôle'] = [F, Mi, Q].every(x => !enBase(x).length);
  T['marquage : ne marque pas'] = MP.niveau === 'non';
  T['marquage : marque avec assurance'] = MP.niveau === 'assure';
  T['marquage abaissé par un blocage'] = MP.niveau !== MP.niveauSansBlocage;
  T['ancrage : offense 0'] = AN[p].offense === 0;
  T['ancrage : offense ≤ 2'] = AN[p].offense <= 2;
  T['ancrage : offense ≥ 7'] = AN[p].offense >= 7;
  T['ancrage : défense 0'] = AN[p].defense === 0;
  T['ancrage adverse : défense ≥ 7'] = AN[q].defense >= 7;
  T['ancrage : protecteur du pôle sans force'] = !AN[p].figures[0].protecteur.resistant;
  T['ancrage : protecteur du front direct sans force'] = !AN[p].figures[1].protecteur.resistant;
  T['ancrage : boucle moins ancrée que l\'adverse'] = AN[p].ancrage < AN[q].ancrage;
  T['résultantes : pôle bloqué quand les résultantes agissent'] = LR[p].bloqueurs.length > 0;
  T['résultantes : bloqué par une résultante (prédateur)'] = LR[p].bloqueurs.some(x => x.type === 'resultante');
  T['Terre de la résultante de la maison du pôle saturée'] = K.niveaux(r[h])[3] === 2;
  T['résultante de la maison du pôle = Populus'] = r[h] === 16;
  T['maison du pôle dans un canal Terre'] = CANAL.includes(h);
  T['figure du pôle : Terre active'] = nv[3] === 1;
  T['figure du pôle : 3 ou 4 niveaux actifs'] = actifs >= 3;
  T['figure du pôle : 0 ou 1 niveau actif'] = actifs <= 1;
  T['M11 plein (Eau de la résultante saturée)'] = K.niveaux(r[11])[2] === 2;
  T['canaux Terre : aucune maison rouge'] = !M.canauxTerre(L).deuxMarquent;
  T['boucles différentes : pôle attaqué'] = !!(BD.domaine && BD.attaque === p);
  T['boucles différentes : pôle attaquant'] = !!(BD.domaine && BD.attaquant === p);
  T['même front que l\'adverse'] = (f - 1) % 4 === (g - 1) % 4;
  T['l\'adverse est son antagoniste (g = f − 3)'] = g === A;
  T['l\'adverse est sa proie (g = f + 3)'] = g === mod(f + 3);
  T['adverse chez lui'] = g === k;
  T['adverse marque avec assurance'] = MQ.niveau === 'assure';
  T['pôle en R7 (extérieur)'] = p === 'R7';
  // ce que le catalogue affiche
  const ou = l => l.length ? 'M' + l.join(', M') : '—', ty = { intact: 'intact', M16: 'en M16', populus: 'reproduit par Populus' };
  const fiche = { pole: p + ' ' + N(f) + ' (M' + h + ')', adverse: N(g) + ' (M' + k + ')',
    antagoniste: N(A) + ' : base ' + ou(enBase(A)) + ' ; résultante ' + ou(enRes(A)) + (b[A] === 16 && A < 16 ? ' ; reproduit par Populus en M' + A : ''),
    bloque: f === h ? 'non (chez lui)' : BL.length ? BL.map(x => N(x.figure) + ' ' + (ty[x.type] || x.type) + ' en M' + x.maison).join(', ') + (MP.bloque && MP.bloque.some(x => x.tout) ? ', jusque dans sa maison' : '') : 'non',
    marquage: MP.niveau + (MP.niveau !== MP.niveauSansBlocage ? ' (sans blocage : ' + MP.niveauSansBlocage + ')' : ''), ancrage: AN[p].offense + ' / ' + AN[p].defense };
  return { T, fiche };
}
const res = d => d.sc[0] > d.sc[1] ? '1' : d.sc[0] < d.sc[1] ? '2' : 'N';
const P = []; C.matchs().forEach(d => { const L = M.lire(d.m); ['R1', 'R7'].forEach((p, i) => { const x = traits(L, p); P.push({ d, p, but: d.sc[i], T: x.T, fiche: x.fiche }); }); });
const pc = (a, n) => n ? Math.round(100 * a / n) + ' %' : '—';
const wilson = (k, n) => { if (!n) return '—'; const z = 1.96, p = k / n, d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d, m = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d; return Math.round(100 * (c - m)) + '–' + Math.round(100 * (c + m)) + ' %'; };

// ── 1. Exploration (213 premiers matchs)
const E = P.filter(x => x.d.lot === 'dev' || x.d.lot === 'jv'), zE = E.filter(x => x.but === 0).length;
console.log('1. Exploration, 213 premiers matchs : ' + E.length + ' pôles, ' + zE + ' à 0 but (' + pc(zE, E.length) + ')');
const noms = Object.keys(P[0].T), stE = f => { const S = E.filter(f); return { n: S.length, z: S.filter(x => x.but === 0).length }; };
const rang = noms.map(k => ({ k, ...stE(x => x.T[k]) })).sort((a, c) => c.z / (c.n || 1) - a.z / (a.n || 1));
rang.slice(0, 8).forEach(x => console.log('   ' + pc(x.z, x.n).padStart(5) + ' (' + x.z + ' sur ' + x.n + ')  ' + x.k));
console.log('   … aucun trait seul ne dépasse 50 % ; ' + noms.length + ' traits essayés, et ' + (2 * noms.length) * (2 * noms.length - 2) / 2 + ' paires (voir l\'étude)');

// ── 2. Règles écrites avant de lire les 69 nouveaux, évaluées une fois
const pop = x => x.T['antagoniste reproduit par Populus'] && !x.T['pôle chez lui (figure dans sa maison de repos)'], tout = x => x.T['pôle bloqué dans sa propre maison (marquage : tout)'];
const REG = [['Z1 : Populus reproduit l\'antagoniste ET bloqué dans sa maison', x => pop(x) && tout(x)], ['Z2 : l\'une ou l\'autre', x => pop(x) || tout(x)], ['   a : antagoniste reproduit par Populus', pop], ['   b : bloqué dans sa propre maison', tout]];
const T69 = P.filter(x => x.d.lot === 'nouveau'), z69 = T69.filter(x => x.but === 0).length;
console.log('\n2. Règles écrites avant de lire les 69 nouveaux (' + T69.length + ' pôles, ' + z69 + ' à 0 but : ' + pc(z69, T69.length) + ')');
const bilan = {};
REG.forEach(([nom, f]) => { const a = E.filter(f), t = T69.filter(f), za = a.filter(x => x.but === 0).length, zt = t.filter(x => x.but === 0).length; bilan[nom] = { a: [za, a.length], t: [zt, t.length], cas: t };
  console.log('   ' + nom.padEnd(62) + ' 213 premiers : ' + za + ' sur ' + a.length + ' · 69 nouveaux : ' + zt + ' sur ' + t.length + ' (Wilson ' + wilson(zt, t.length) + ')');
  t.forEach(x => console.log('      ' + (x.but === 0 ? '0 but ' : x.but + ' but' + (x.but > 1 ? 's' : '')).padEnd(7) + ' ' + x.d.nom + ' ' + x.d.sc.join('-') + ' (' + x.p + ')')); });
// contrôle : les chiffres de l'étude
let ecarts = 0; const ok = (nom, a, t) => { const x = bilan[nom]; if (x.a.join('/') !== a || x.t.join('/') !== t) { ecarts++; console.log('   ✖ ' + nom + ' : ' + x.a.join('/') + ' et ' + x.t.join('/') + ' (étude : ' + a + ' et ' + t + ')'); } };
ok(REG[0][0], '3/3', '0/2'); ok(REG[1][0], '15/35', '3/8'); ok(REG[2][0], '9/18', '2/4'); ok(REG[3][0], '9/20', '1/6');

// ── 3. Catalogue des pôles à 0 but (tous les matchs joués) et part de chaque trait chez les pôles à 0 but et chez les autres
const Z = P.filter(x => x.but === 0), S = P.filter(x => x.but > 0);
console.log('\n3. Tous les matchs joués : ' + P.length + ' pôles, ' + Z.length + ' à 0 but (' + pc(Z.length, P.length) + ')');
const parts = noms.map(k => ({ k, z: Z.filter(x => x.T[k]).length, s: S.filter(x => x.T[k]).length })).map(x => ({ ...x, ecart: x.z / Z.length - x.s / S.length })).sort((a, c) => Math.abs(c.ecart) - Math.abs(a.ecart));
parts.slice(0, 6).forEach(x => console.log('   ' + x.k + ' : ' + pc(x.z, Z.length) + ' des pôles à 0 but, ' + pc(x.s, S.length) + ' des autres'));
if (ECRIRE) {
  const parDate = Z.slice().sort((a, c) => (c.d.date || '') < (a.d.date || '') ? -1 : (c.d.date || '') > (a.d.date || '') ? 1 : 0), md = [];
  md.push('# Pôles à 0 but : le catalogue (2026-12-06)', '',
    'Fichier écrit par `node outils/poles_zero_but.js --ecrire`. Étude : `validation/ETUDE-POLES-ZERO-BUT.md`.', '',
    '**' + Z.length + ' pôles n\'ont marqué aucun but, sur ' + P.length + ' pôles (' + C.matchs().length + ' matchs joués).** Pour chacun : le pôle (figure et maison), son antagoniste (où il est posé),',
    'ce qui le bloque selon le moteur, le marquage du moteur et l\'ancrage de sa boucle (offense / défense).', '',
    '## Les configurations : chez les pôles à 0 but et chez les autres', '',
    'Une configuration qui rendrait le système infaillible serait présente chez les pôles à 0 but et absente chez les autres. Les 10 traits qui séparent le plus :', '',
    '| Trait du thème | Pôles à 0 but (' + Z.length + ') | Pôles qui ont marqué (' + S.length + ') |', '|---|---|---|');
  parts.slice(0, 10).forEach(x => md.push('| ' + x.k + ' | ' + pc(x.z, Z.length) + ' | ' + pc(x.s, S.length) + ' |'));
  md.push('', 'Chaque trait se trouve des deux côtés. Le plus parlant est l\'antagoniste reproduit par Populus (votre règle S4) : quand il bloque le pôle, celui-ci ne marque pas une fois sur deux — ' + Z.filter(x => x.T['antagoniste reproduit par Populus'] && !x.T['pôle chez lui (figure dans sa maison de repos)']).length
    + ' pôles à 0 but, ' + S.filter(x => x.T['antagoniste reproduit par Populus'] && !x.T['pôle chez lui (figure dans sa maison de repos)']).length + ' pôles qui ont marqué.', '',
    '## Les ' + Z.length + ' pôles, du plus récent au plus ancien', '', '| Date | Match | Score | Pôle sans but | Adverse | Antagoniste | Bloqué par | Marquage | Ancrage (off. / déf.) |', '|---|---|---|---|---|---|---|---|---|');
  parDate.forEach(x => md.push('| ' + (x.d.date || '—') + ' | ' + x.d.nom + ' | ' + x.d.sc.join('-') + ' | ' + x.fiche.pole + ' | ' + x.fiche.adverse + ' | ' + x.fiche.antagoniste + ' | ' + x.fiche.bloque + ' | ' + x.fiche.marquage + ' | ' + x.fiche.ancrage + ' |'));
  md.push('', 'Marquage du moteur : « assure » (marque avec assurance), « marque », « possible », « non » (ne marque pas).', '');
  fs.writeFileSync(path.join(__dirname, '..', 'validation', 'POLES-ZERO-BUT.md'), md.join('\n'));
  console.log('   → validation/POLES-ZERO-BUT.md (' + Z.length + ' pôles)');
}
console.log('\nÉcarts : ' + ecarts); process.exit(ecarts ? 1 : 0);
