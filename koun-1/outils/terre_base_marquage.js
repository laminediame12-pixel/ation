const _out = []; const _log = console.log; console.log = (...a) => { _out.push(a.join(' ')); _log(...a); }; process.on('exit', () => require('fs').writeFileSync(require('path').join(__dirname, '..', 'validation', 'ETUDE-MARQUAGE-NOEUDS-TERRE.txt'), _out.join('\n') + '\n'));
// Usage : node outils/terre_base_marquage.js → validation/ETUDE-MARQUAGE-NOEUDS-TERRE.txt (même sortie que la console)
// H-BASE-TERRE (proposition du 2026-11-29) vérifiée pour le MARQUAGE : la figure posée en base dans une maison du canal Terre (M4, M8, M12, M13, M14, M15)
// porte ou bloque le marquage du pôle, même sans Terre saturée. Matrice « buts » : maison Terre × figure en base → le pôle concerné a-t-il marqué ?
const fs = require('fs'), path = require('path'), M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), N = K.nom, V = path.join(__dirname, '..', 'validation') + '/', lire = f => JSON.parse(fs.readFileSync(V + f, 'utf8'));
const J = new Map(), aj = (t, sc, nom, lot) => { const k = t.join('-') + '|' + sc.join('-'); if (!J.has(k)) J.set(k, { t, sc, nom, lot }); else if (lot === 'jv') J.get(k).lot = 'jv'; };
lire('scores-reels.json').forEach(x => aj(x.themes, x.score, x.match, 'dev')); lire('themes-18.json').forEach(x => aj(x.themes, x.score.split('-').map(Number), x.match, 'dev'));
aj(lire('lot-2.json')[0].themes[0], lire('lot-2.json')[0].score.split('-').map(Number), 'lot 2', 'dev');
fs.readdirSync(V).filter(f => /^resultats-.*\.json$/.test(f)).forEach(f => lire(f).matchs.forEach(x => aj(x.theme, x.score, x.match, /2026-11-(2[6-9]|30)/.test(f) ? 'jv' : 'dev')));
const T6 = [4, 8, 12, 13, 14, 15], FRONT = { 0: [13], 1: [14], 2: [15], 3: [4, 8, 12] }, BOUCLE = { 0: [13, 15], 2: [13, 15], 1: [4, 8, 12, 14], 3: [4, 8, 12, 14] };
const P = []; [...J.values()].forEach(d => { const L = M.lire(d.t), b = L.theme.bases; ['R1', 'R7'].forEach((p, i) => { const g = L[p].figure, z = (g - 1) % 4, mp = M.marquePole(L, p);
  P.push({ d, p, g, z, b, buts: d.sc[i], marque: d.sc[i] > 0, regle: mp.marque, terreRes: K.niveaux(L.resu(L[p].maison))[3] === 2, front: FRONT[z], boucle: BOUCLE[z] }); }); });
const Pd = P.filter(x => x.d.lot === 'dev'), Pj = P.filter(x => x.d.lot === 'jv'), pc = (a, n) => n ? Math.round(100 * a / n) + ' %' : '—', taux = A => A.filter(x => x.marque).length / (A.length || 1);
console.log('pôles : ' + P.length + ' (' + Pd.length + ' de développement, ' + Pj.length + ' jamais vus) · marquent ' + pc(P.filter(x => x.marque).length, P.length) + ' · règle actuelle juste ' + pc(P.filter(x => x.regle === x.marque).length, P.length) + ' (dév ' + pc(Pd.filter(x => x.regle === x.marque).length, Pd.length) + ', jamais vus ' + pc(Pj.filter(x => x.regle === x.marque).length, Pj.length) + ')');
// 1. matrice des buts : maison Terre (du front du pôle) × figure en base
console.log('\n1. MATRICE DES BUTS — maison Terre du front du pôle × figure en base : le pôle a marqué / essais (tous les matchs)');
for (const h of T6) { const cel = []; for (let F = 1; F <= 16; F++) { const A = P.filter(x => x.front.includes(h) && x.b[h] === F); if (A.length) cel.push(N(F).slice(0, 10) + ' ' + A.filter(x => x.marque).length + '/' + A.length); } console.log('  M' + String(h).padEnd(3) + cel.join(' · ')); }
// 2. les listes proposées (porteuses / bloqueuses), lues sur les buts : maisons Terre du front, puis de la boucle
const PORT = { 8: [5, 7], 12: [4, 11], 13: [15, 3, 1], 14: [15, 13], 15: [11, 9] }, BLOQ = { 8: [4, 2], 12: [3], 13: [8, 5, 7, 11], 14: [14, 10], 15: [5, 7, 1, 8], 4: [9, 10] };
const compte = (x, hs, L) => hs.filter(h => (L[h] || []).includes(x.b[h])).length;
console.log('\n2. LES LISTES PROPOSÉES lues sur les buts (porteuses : M8 Via, Rubeus ; M12 Albus, Conjunctio ; M13 Aquisitio, Caput, Puer ; M14 Aquisitio, Cauda ; M15 Conjunctio, Fortuna Minor)');
for (const [lab, cle] of [['maisons Terre du front du pôle', 'front'], ['maisons Terre de la boucle du pôle', 'boucle'], ['les six maisons Terre (les deux pôles)', null]]) {
  const hs = x => cle ? x[cle] : T6, A = P.filter(x => compte(x, hs(x), PORT) > 0), B = P.filter(x => compte(x, hs(x), BLOQ) > 0), Cc = P.filter(x => !compte(x, hs(x), PORT) && !compte(x, hs(x), BLOQ));
  console.log('  ' + lab.padEnd(40) + ' porteuse : marque ' + pc(A.filter(x => x.marque).length, A.length) + ' (' + A.length + ') · bloqueuse : ' + pc(B.filter(x => x.marque).length, B.length) + ' (' + B.length + ') · ni l\'une ni l\'autre : ' + pc(Cc.filter(x => x.marque).length, Cc.length) + ' (' + Cc.length + ')'); }
// « même sans Terre saturée » : pôles que la règle actuelle fait NE PAS marquer
const NM = P.filter(x => !x.regle), A0 = NM.filter(x => compte(x, x.boucle, PORT) > 0), B0 = NM.filter(x => compte(x, x.boucle, PORT) === 0);
console.log('  pôles que la règle actuelle ne fait pas marquer (' + NM.length + ', ont marqué ' + pc(NM.filter(x => x.marque).length, NM.length) + ') : avec une porteuse dans leur boucle ' + pc(A0.filter(x => x.marque).length, A0.length) + ' (' + A0.length + '), sans ' + pc(B0.filter(x => x.marque).length, B0.length) + ' (' + B0.length + ')');
// 3. porteuses et bloqueuses apprises sur le développement (écart de 15 points au moins, 5 essais au moins), contrôlées sur les jamais vus
console.log('\n3. PORTEUSES / BLOQUEUSES APPRISES SUR LE DÉVELOPPEMENT, contrôle sur les jamais vus');
for (const cle of ['front', 'boucle']) { const moy = taux(Pd), port = {}, bloq = {};
  for (const h of T6) for (let F = 1; F <= 16; F++) { const A = Pd.filter(x => x[cle].includes(h) && x.b[h] === F); if (A.length < 5) continue; const t = taux(A); if (t >= moy + 0.15) (port[h] = port[h] || []).push(F); if (t <= moy - 0.15) (bloq[h] = bloq[h] || []).push(F); }
  const sc = x => compte(x, x[cle], port) - compte(x, x[cle], bloq);
  for (const [lab, A] of [['développement', Pd], ['jamais vus', Pj]]) { const pos = A.filter(x => sc(x) > 0), neg = A.filter(x => sc(x) < 0), nul = A.filter(x => sc(x) === 0);
    const reg = A.filter(x => x.regle === x.marque).length, comb = A.filter(x => (sc(x) > 0 ? true : sc(x) < 0 ? false : x.regle) === x.marque).length;
    console.log('  ' + cle.padEnd(7) + lab.padEnd(14) + ' passage + : marque ' + pc(pos.filter(x => x.marque).length, pos.length) + ' (' + pos.length + ') · passage − : ' + pc(neg.filter(x => x.marque).length, neg.length) + ' (' + neg.length + ') · 0 : ' + pc(nul.filter(x => x.marque).length, nul.length) + ' (' + nul.length + ') | marquage juste : règle actuelle ' + pc(reg, A.length) + ', passage puis règle ' + pc(comb, A.length)); }
  console.log('     porteuses apprises : ' + Object.entries(port).map(([h, l]) => 'M' + h + ' ' + l.map(N).join(', ')).join(' ; ') + ' | bloqueuses : ' + Object.entries(bloq).map(([h, l]) => 'M' + h + ' ' + l.map(N).join(', ')).join(' ; ')); }
// 4. l'idée de fond : une figure du front du pôle (lui, front direct, miroir, quatrième) LOGÉE dans un nœud Terre, sans condition de saturation
console.log('\n4. FIGURE DU FRONT DU PÔLE LOGÉE DANS UN NŒUD TERRE (M4, M8, M12, M13, M14, M15), saturée ou non');
const mod = n => ((n - 1) % 16 + 16) % 16 + 1, loge = x => T6.filter(h => [0, 4, 8, 12].some(k => x.b[h] === mod(x.g + k)));
const satRes = (x, h) => K.niveaux(K.additionner(x.b[h], h))[3] === 2;
for (const [lab, A] of [['tous', P], ['développement', Pd], ['jamais vus', Pj]]) { const a = A.filter(x => loge(x).length), z = A.filter(x => !loge(x).length), s1 = A.filter(x => loge(x).some(h => satRes(x, h))), s0 = A.filter(x => loge(x).length && !loge(x).some(h => satRes(x, h)));
  console.log('  ' + lab.padEnd(14) + ' logée : marque ' + pc(a.filter(x => x.marque).length, a.length) + ' (' + a.length + ') · aucune : ' + pc(z.filter(x => x.marque).length, z.length) + ' (' + z.length + ') · logée avec Terre saturée en résultante ' + pc(s1.filter(x => x.marque).length, s1.length) + ' (' + s1.length + ') · logée sans Terre saturée ' + pc(s0.filter(x => x.marque).length, s0.length) + ' (' + s0.length + ')'); }
const NM2 = P.filter(x => !x.regle); const la = NM2.filter(x => loge(x).length), ln = NM2.filter(x => !loge(x).length);
console.log('  pôles que la règle actuelle ne fait pas marquer : figure du front logée dans un nœud Terre ' + pc(la.filter(x => x.marque).length, la.length) + ' (' + la.length + '), aucune ' + pc(ln.filter(x => x.marque).length, ln.length) + ' (' + ln.length + ')');
// 5. la figure logée : avec réaction (1 + 1 = 2, condition de la règle actuelle) ou intacte (ses 1 tombent sur des 2 de la maison)
console.log('\n5. FIGURE DU FRONT LOGÉE DANS UN NŒUD TERRE : avec réaction (règle actuelle) ou intacte');
const imp = f => K.niveaux(f).map(v => v === 1 ? 1 : 0), reagit = (f, h) => f === 16 ? false : imp(f).some((v, l) => v && imp(h)[l]);
const cat = x => { const L = loge(x); if (!L.length) return 'aucune'; const r = L.some(h => reagit(x.b[h], h)), i = L.some(h => !reagit(x.b[h], h)); return r && i ? 'les deux' : r ? 'avec réaction' : 'intacte seulement'; };
for (const [lab, A] of [['tous', P], ['développement', Pd], ['jamais vus', Pj]]) { const o = {}; A.forEach(x => { const c = cat(x); o[c] = o[c] || [0, 0]; o[c][1]++; if (x.marque) o[c][0]++; });
  console.log('  ' + lab.padEnd(14) + ' ' + ['avec réaction', 'les deux', 'intacte seulement', 'aucune'].map(c => c + ' ' + (o[c] ? pc(o[c][0], o[c][1]) + ' (' + o[c][1] + ')' : '—')).join(' · ')); }
// 6. règles comparées : marquage juste (le pôle marque ou non), sur les deux lots
console.log('\n6. RÈGLES COMPARÉES (marquage juste)');
const regles = { 'toujours « marque »': x => true, 'règle actuelle': x => x.regle, 'une figure du front logée (avec ou sans réaction)': x => loge(x).length > 0, 'règle actuelle ou figure logée': x => x.regle || loge(x).length > 0 };
for (const [k, f] of Object.entries(regles)) console.log('  ' + k.padEnd(52) + ' tous ' + pc(P.filter(x => f(x) === x.marque).length, P.length) + ' · dév ' + pc(Pd.filter(x => f(x) === x.marque).length, Pd.length) + ' · jamais vus ' + pc(Pj.filter(x => f(x) === x.marque).length, Pj.length) + ' · annonce « ne marque pas » ' + P.filter(x => !f(x)).length + ' fois, juste ' + pc(P.filter(x => !f(x) && !x.marque).length, P.filter(x => !f(x)).length));
