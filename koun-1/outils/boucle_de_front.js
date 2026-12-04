// BOUCLE DE FRONT INCOMPLÈTE (propriétaire, 2026-12-04, sur 9-4-4-8, Galatasaray – Rizespor, 3-2 pour R1 alors que le moteur annonçait R7) :
// « Dans ce thème, la boucle de front du pôle R7 manque deux fronts : étudie-les. »
// La boucle de front d'un pôle : les 4 figures de son front, de front direct en front direct (f, f + 4, f + 8, f + 12). Dans 9-4-4-8, R7 = Amissio (front B) :
// Laetitia et Amissio sont dans le thème, Carcer (son front direct) et Puella n'y sont ni en base ni en résultante ; la boucle de front de R1 (Cauda Draconis,
// front A) est complète.
// Présence d'une figure : en base (M1 à M16) ou en résultante (M1 à M15), comme pour la validation FI-5. La figure du pôle est toujours là (base de sa maison).
// Comptes fixés avant la mesure (aucun seuil réglé sur les matchs) ; matchs joués seulement (S13 : passé et présent, avec leur score, outils/corpus.js).
// Le match qui a donné l'idée est mis à part : la mesure honnête porte sur les autres.
// Usage : node outils/boucle_de_front.js                 → l'étude
//         node outils/boucle_de_front.js --theme=a-b-c-d → lecture d'un thème
const M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), C = require('./corpus.js');
const N = K.nom, FR = ['A', 'B', 'C', 'D'], mod = n => ((n - 1) % 16 + 16) % 16 + 1, pc = (a, b) => b ? Math.round(100 * a / b) + ' %' : '—';
const lf = n => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
function fisher(a, b, c, d) { // Fisher exact bilatéral (tableau 2 × 2)
  const n = a + b + c + d, r1 = a + b, c1 = a + c, lp = x => lf(r1) + lf(n - r1) + lf(c1) + lf(n - c1) - lf(n) - lf(x) - lf(r1 - x) - lf(c1 - x) - lf(n - r1 - c1 + x);
  const p0 = lp(a); let p = 0; for (let x = Math.max(0, c1 - (n - r1)); x <= Math.min(r1, c1); x++) { const q = lp(x); if (q <= p0 + 1e-9) p += Math.exp(q); } return Math.min(1, p);
}

// Lecture d'un thème : pour chaque pôle, les 4 figures de sa boucle de front et leurs places ; base seule en variante
function lecture(L) {
  const T = L.theme, o = {};
  for (const p of ['R1', 'R7']) {
    const f = L[p].figure, figs = [0, 4, 8, 12].map(k => mod(f + k));
    const place = g => { const b = [], r = []; for (let h = 1; h <= 16; h++) { if (T.bases[h] === g) b.push(h); if (h < 16 && T.resultantes[h] === g) r.push(h); } return { figure: g, base: b, resultante: r }; };
    const P = figs.map(place);
    o[p] = { figure: f, front: FR[(f - 1) % 4], boucle: P, manque: P.filter(x => !x.base.length && !x.resultante.length).map(x => x.figure),
      manqueBase: P.filter(x => !x.base.length).map(x => x.figure), frontDirectAbsent: !P[1].base.length && !P[1].resultante.length };
  }
  return o;
}
// Les comptes : chacun désigne un pôle (R1 ou R7) ou personne
const INDICES = {
  plusComplete: { nom: 'la boucle la plus complète (moins de figures absentes)', f: o => o.R1.manque.length === o.R7.manque.length ? null : o.R1.manque.length < o.R7.manque.length ? 'R1' : 'R7' },
  casProprietaire: { nom: 'deux figures ou plus absentes d\'un côté, boucle complète de l\'autre (le cas de 9-4-4-8)', f: o => o.R1.manque.length === 0 && o.R7.manque.length >= 2 ? 'R1' : o.R7.manque.length === 0 && o.R1.manque.length >= 2 ? 'R7' : null },
  frontDirect: { nom: 'le front direct présent contre le front direct absent', f: o => o.R1.frontDirectAbsent === o.R7.frontDirectAbsent ? null : o.R1.frontDirectAbsent ? 'R7' : 'R1' },
  plusCompleteBase: { nom: 'variante en base seulement : la boucle la plus complète', f: o => o.R1.manqueBase.length === o.R7.manqueBase.length ? null : o.R1.manqueBase.length < o.R7.manqueBase.length ? 'R1' : 'R7' }
};
const resultat = sc => sc[0] > sc[1] ? '1' : sc[0] < sc[1] ? '2' : 'N';
const decrit = (o, p) => o[p].boucle.map(x => N(x.figure) + ' ' + (x.base.length || x.resultante.length ? [x.base.length ? 'B M' + x.base.join(',M') : '', x.resultante.length ? 'R M' + x.resultante.join(',M') : ''].filter(Boolean).join(' ') : 'absente')).join(' · ');

// Les combinaisons proposées par les maisons de calcul (fenêtre THÈME de millions/theme-koun.js, comme koun.html) : où une figure absente revient comme somme
const PRE = [['front A 1-5-9-13', [1, 5, 9, 13]], ['front B 2-6-10-14', [2, 6, 10, 14]], ['front C 3-7-11-15', [3, 7, 11, 15]], ['front D 4-8-12-16', [4, 8, 12, 16]],
  ['angulaire complète 1-4-7-10-13-16', [1, 4, 7, 10, 13, 16]], ['semi-angulaire 1-4-7-10', [1, 4, 7, 10]], ['circuit souverain 1-3-5-11-13', [1, 3, 5, 11, 13]],
  ['diagonale 1-6-11-16', [1, 6, 11, 16]], ['diagonale 4-7-10-13', [4, 7, 10, 13]], ['moulin 3-5-14-12', [3, 5, 14, 12]], ['moulin 2-9-15-8', [2, 9, 15, 8]]];
const arg = n => (process.argv.find(a => a.startsWith('--' + n + '=')) || '').slice(n.length + 3);
if (arg('theme')) {
  const m = arg('theme').split('-').map(Number), L = M.lire(m), o = lecture(L), V = M.verdict(L).decision;
  const absentes = []; for (let g = 1; g <= 16; g++) { let la = false; for (let h = 1; h <= 16; h++) if (L.base(h) === g || (h < 16 && L.resu(h) === g)) la = true; if (!la) absentes.push(g); }
  console.log('Thème ' + m.join('-') + ' · verdict du moteur : ' + V.resultat + (V.force ? ' (' + V.force + ')' : '') + ' · figures absentes du thème : ' + (absentes.map(g => g + ' ' + N(g)).join(', ') || 'aucune'));
  for (const p of ['R1', 'R7']) {
    console.log('  ' + p + ' ' + N(o[p].figure) + ' (front ' + o[p].front + ') : ' + decrit(o, p) + ' → ' + (o[p].manque.length ? o[p].manque.length + ' absente(s) : ' + o[p].manque.map(N).join(', ') : 'boucle complète'));
    const z = (o[p].figure - 1) % 4; console.log('    maisons de repos du front ' + o[p].front + ' : ' + [1, 5, 9, 13].map(h => h + z).map(h => 'M' + h + ' B ' + N(L.base(h)) + (h < 16 ? ' / R ' + N(L.resu(h)) : '')).join(' · '));
    o[p].manque.forEach(g => { const ou = []; PRE.forEach(([nom, hs]) => { if (hs.map(h => L.base(h)).reduce(K.additionner) === g) ou.push(nom + ' (base)'); if (hs.every(h => h < 16) && hs.map(h => L.resu(h)).reduce(K.additionner) === g) ou.push(nom + ' (résultante)'); });
      console.log('    ' + N(g) + ' (repos M' + g + ') revient comme somme des maisons de calcul : ' + (ou.join(', ') || 'aucune des combinaisons proposées')); });
  }
  Object.keys(INDICES).forEach(k => console.log('  ' + INDICES[k].nom + ' : ' + (INDICES[k].f(o) || 'personne')));
  process.exit(0);
}

// 1. Le thème qui a donné l'idée
const ORIGINE = '9-4-4-8';
{ const L = M.lire([9, 4, 4, 8]), o = lecture(L);
  console.log('1. Le thème 9-4-4-8 (Galatasaray – Rizespor, 3-2 ; le moteur annonçait R7)');
  for (const p of ['R1', 'R7']) console.log('  ' + p + ' ' + N(o[p].figure) + ' (front ' + o[p].front + ') : ' + decrit(o, p)); }

// 2. Sur les 65 536 thèmes : combien de figures de la boucle de front manquent
{ const n = { R1: [0, 0, 0, 0], R7: [0, 0, 0, 0] }; let cas = 0;
  for (let x = 0; x < 65536; x++) { const m = [1 + (x & 15), 1 + ((x >> 4) & 15), 1 + ((x >> 8) & 15), 1 + ((x >> 12) & 15)], o = lecture(M.lire(m));
    n.R1[o.R1.manque.length]++; n.R7[o.R7.manque.length]++; if (INDICES.casProprietaire.f(o)) cas++; }
  console.log('\n2. Les 65 536 thèmes : figures absentes de la boucle de front (0 / 1 / 2 / 3)');
  ['R1', 'R7'].forEach(p => console.log('  ' + p + ' : ' + n[p].map((v, i) => i + ' → ' + v + ' (' + pc(v, 65536) + ')').join(' · ')));
  console.log('  le cas de 9-4-4-8 (deux absentes ou plus d\'un côté, aucune de l\'autre) : ' + cas + ' thèmes (' + pc(cas, 65536) + ')'); }

// 3. Les matchs joués
const presence = (L, base) => { const T = L.theme, s = new Set(); for (let h = 1; h <= 16; h++) { s.add(T.bases[h]); if (!base && h < 16) s.add(T.resultantes[h]); } return s; };
const tous = C.matchs().map(d => { const L = M.lire(d.m), V = M.verdict(L), pres = presence(L, false), presB = presence(L, true);
  if (!presB.has(L.R1.figure) || !presB.has(L.R7.figure)) throw new Error('figure du pôle absente des bases : ' + d.m.join('-'));
  return { d, o: lecture(L), r: resultat(d.sc), v: V.decision.resultat, nette: V.decision.force === 'nette', f: { R1: L.R1.figure, R7: L.R7.figure }, pres, presB }; });
const autres = tous.filter(x => x.d.m.join('-') !== ORIGINE), LOTS = ['dev', 'jv', 'nouveau'];
const r1 = autres.filter(x => x.r === '1').length, r7 = autres.filter(x => x.r === '2').length, nuls = autres.filter(x => x.r === 'N').length;
console.log('\n3. ' + autres.length + ' matchs joués (hors 9-4-4-8) : R1 gagne ' + r1 + ' (' + pc(r1, autres.length) + '), nul ' + nuls + ', R7 gagne ' + r7 + ' (' + pc(r7, autres.length) + ')');
const cpt = () => ({ n: 0, gagne: 0, nul: 0, perd: 0 }), add = (c, w, r) => { c.n++; if (r === 'N') c.nul++; else if ((w === 'R1') === (r === '1')) c.gagne++; else c.perd++; };
const fmt = c => c.n ? 'gagne ' + c.gagne + ', nul ' + c.nul + ', perd ' + c.perd + ' sur ' + c.n + ' (gagne ' + pc(c.gagne, c.n) + ')' : 'aucun match';
// Le test d'association : matchs décisifs (sans les nuls), pôle désigné R1 ou R7 contre vainqueur R1 ou R7. L'avantage du domicile reste dans les marges du tableau.
// rapport des cotes > 1 : le pôle désigné gagne plus souvent que l'autre ; < 1 : c'est l'autre pôle qui gagne plus souvent.
function association(desig, liste) {
  let a = 0, b = 0, c = 0, d = 0;
  (liste || autres).forEach(x => { if (x.r === 'N') return; const w = desig(x); if (!w) return; if (w === 'R1') { if (x.r === '1') a++; else b++; } else { if (x.r === '1') c++; else d++; } });
  return { a, b, c, d, n: a + b + c + d, gagne: a + d, or: ((a + .5) * (d + .5)) / ((b + .5) * (c + .5)), p: fisher(a, b, c, d) };
}
const fa = t => 'pôle désigné vainqueur ' + t.gagne + '/' + t.n + ' matchs décisifs (' + pc(t.gagne, t.n) + ') · rapport des cotes ' + t.or.toFixed(2) + ' · p = ' + t.p.toFixed(3);
const bilan = {};
Object.keys(INDICES).forEach(k => {
  const I = INDICES[k], tout = cpt(), cote = { R1: cpt(), R7: cpt() }, lot = {}, accord = { n: 0, j: 0 }, desaccord = { n: 0, j: 0, contre: [] };
  autres.forEach(x => { const w = I.f(x.o); if (!w) return; add(tout, w, x.r); add(cote[w], w, x.r); add(lot[x.d.lot] = lot[x.d.lot] || cpt(), w, x.r);
    if (x.v === '1' || x.v === '2') { const ok = x.v === x.r, c = (w === 'R1') === (x.v === '1') ? accord : desaccord; c.n++; if (ok) c.j++; } });
  bilan[k] = { tout, cote, accord, desaccord, asso: association(x => I.f(x.o)) };
  console.log('\n  ' + I.nom + ' : désigne un pôle dans ' + tout.n + ' matchs');
  if (!tout.n) return;
  console.log('    pôle désigné : ' + fmt(tout) + ' · lots ' + LOTS.map(l => l + ' ' + ((lot[l] || cpt()).gagne) + '/' + ((lot[l] || cpt()).n)).join(', '));
  console.log('    association : ' + fa(bilan[k].asso) + ' · par lot : ' + LOTS.map(l => { const t = association(x => I.f(x.o), autres.filter(x => x.d.lot === l)); return l + ' ' + t.gagne + '/' + t.n; }).join(', '));
  console.log('    désigné R1 : ' + fmt(cote.R1) + ' (R1 gagne ' + pc(r1, autres.length) + ' en tout) · désigné R7 : ' + fmt(cote.R7) + ' (R7 gagne ' + pc(r7, autres.length) + ' en tout)');
  console.log('    victoire annoncée par le moteur, juste quand le compte est d\'accord : ' + accord.j + '/' + accord.n + ' (' + pc(accord.j, accord.n) + ') · en désaccord : ' + desaccord.j + '/' + desaccord.n + ' (' + pc(desaccord.j, desaccord.n) + ')' +
    (accord.n && desaccord.n ? ' · p = ' + fisher(accord.j, accord.n - accord.j, desaccord.j, desaccord.n - desaccord.j).toFixed(3) : ''));
});

// 4. Les matchs du cas de 9-4-4-8, un par un
console.log('\n4. Les matchs joués du cas de 9-4-4-8 (deux figures absentes ou plus d\'un côté, boucle complète de l\'autre)');
tous.filter(x => INDICES.casProprietaire.f(x.o)).forEach(x => { const w = INDICES.casProprietaire.f(x.o), p = w === 'R1' ? 'R7' : 'R1';
  console.log('  ' + (x.d.m.join('-') === ORIGINE ? '★ ' : '  ') + x.d.m.join('-') + ' ' + x.d.nom + ' ' + x.d.sc.join('-') + ' · boucle incomplète : ' + p + ' (' + x.o[p].manque.map(N).join(', ') + ') · désigné ' + w +
    ' : ' + (x.r === 'N' ? 'nul' : (w === 'R1') === (x.r === '1') ? 'gagne ✓' : 'perd ✗') + ' · verdict du moteur ' + x.v + (x.nette ? ' net' : '') + (x.v === x.r ? ' (juste)' : ' (faux)')); });

// 5. Étalonnage : la boucle de front (f, f + 4, f + 8, f + 12) contre les autres ensembles de 4 figures qui contiennent la figure du pôle ({f, f + a, f + b, f + c},
//    455 en tout, la boucle de front comprise) ; pour le front direct (f + 4), contre les 15 décalages f + 1 … f + 15. Même compte, mêmes matchs : si beaucoup
//    d'ensembles quelconques donnent un écart aussi grand, l'écart de la boucle de front n'a rien de propre au front.
const ENS = []; for (let a = 1; a < 16; a++) for (let b = a + 1; b < 16; b++) for (let c = b + 1; c < 16; c++) ENS.push([0, a, b, c]);
const manqueS = (x, p, S, base) => S.filter(k => !(base ? x.presB : x.pres).has(mod(x.f[p] + k))).length;
const COMPTES = {
  plusComplete: (S, base) => x => { const m1 = manqueS(x, 'R1', S, base), m7 = manqueS(x, 'R7', S, base); return m1 === m7 ? null : m1 < m7 ? 'R1' : 'R7'; },
  casProprietaire: S => x => { const m1 = manqueS(x, 'R1', S), m7 = manqueS(x, 'R7', S); return m1 === 0 && m7 >= 2 ? 'R1' : m7 === 0 && m1 >= 2 ? 'R7' : null; }
};
const lo = t => Math.abs(Math.log(t.or)), FRONT = '0,4,8,12';
console.log('\n5. Étalonnage (matchs décisifs hors 9-4-4-8)');
function etalonne(nom, ref, autresT) {
  const n = autresT.length, plusFort = autresT.filter(t => lo(t) >= lo(ref) - 1e-12).length, pPlus = autresT.filter(t => t.p <= ref.p + 1e-12).length,
    sens = autresT.filter(t => (t.or < 1) === (ref.or < 1)).length, p05 = autresT.filter(t => t.p < 0.05).length;
  console.log('  ' + nom + ' : boucle de front rapport des cotes ' + ref.or.toFixed(2) + ', p = ' + ref.p.toFixed(3));
  console.log('    les ' + n + ' autres : écart au moins aussi grand ' + plusFort + ' (' + pc(plusFort, n) + ') · p au moins aussi petit ' + pPlus + ' (' + pc(pPlus, n) + ') · même sens ' + sens + ' (' + pc(sens, n) + ') · p < 0,05 : ' + p05 + ' (' + pc(p05, n) + ')');
}
for (const [nom, cle, base] of [['la boucle la plus complète', 'plusComplete', false], ['la boucle la plus complète, en base seulement', 'plusComplete', true], ['le cas de 9-4-4-8', 'casProprietaire', false]]) {
  const T = ENS.map(S => ({ S: S.join(','), t: association(COMPTES[cle](S, base)) })), ref = T.find(z => z.S === FRONT).t;
  etalonne(nom, ref, T.filter(z => z.S !== FRONT).map(z => z.t));
}
{ const D = []; for (let k = 1; k < 16; k++) D.push({ k, t: association(x => { const a1 = !x.pres.has(mod(x.f.R1 + k)), a7 = !x.pres.has(mod(x.f.R7 + k)); return a1 === a7 ? null : a1 ? 'R7' : 'R1'; }) });
  etalonne('le front direct (f + 4) présent contre absent', D.find(z => z.k === 4).t, D.filter(z => z.k !== 4).map(z => z.t)); }
