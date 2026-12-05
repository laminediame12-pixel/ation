// MIGRATION DES PÔLES ENTRE LE THÈME PRINCIPAL ET SA VÉRIFICATION, ET LE NUL (propriétaire, 2026-12-04, sur 9-4-1-11, Celta Vigo – Villarreal 1-2) :
// « le front du pôle de R1 dans la vérification est le front prédateur de R1 dans le thème principal », puis « ça ne sert à rien de trouver quelque chose qui
// ne sert à rien au moteur. Centre sur cette piste de la migration des pôles dans les deux thèmes, principal et vérification, et surtout le cas du nul ».
// Chaque pôle garde sa maison dans la vérification (mères = M1, M4, M7, M10 du principal : la première mère, donc la rotation, ne change pas). Sa migration est
// le front de sa figure dans la vérification, situé par rapport à son front dans le principal : même front, front prédateur (celui qui l'attaque), front
// protecteur (son front binôme), front proie (celui qu'il attaque). Matchs joués seulement (S13 : outils/corpus.js).
// Sections : 1) la migration et les résultats ; 2) le nul ; 3) les verdicts du moteur selon la migration ; 4) recherche d'une règle « → nul », choisie sur le
// lot dev et contrôlée sur jv et nouveau ; 5) refuser les nuls que la migration n'appuie pas ; 6) signal de victoire nette ; 7) le motif croisé avec les signaux
// du moteur ; 8) chaque pôle dans le front protecteur de l'autre ; 9) le pôle immobile (Puer ou Conjunctio en M1) et la lecture par maison ;
// 10) le principe « Populus en M15 » pour le nul ; 11) la migration sur toute la chaîne des dérivés, jusqu'à la boucle finale.
// Usage : node outils/migration_poles.js
const M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), C = require('./corpus.js');
const res = sc => sc[0] > sc[1] ? '1' : sc[0] < sc[1] ? '2' : 'N', fr = f => (f - 1) % 4, LOTS = ['dev', 'jv', 'nouveau'];
const REL = ['même front', 'front prédateur', 'front protecteur', 'front proie'];
const lf = n => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
function fisher(a, b, c, d) { const n = a + b + c + d, r1 = a + b, c1 = a + c, lp = x => lf(r1) + lf(n - r1) + lf(c1) + lf(n - c1) - lf(n) - lf(x) - lf(r1 - x) - lf(c1 - x) - lf(n - r1 - c1 + x);
  const p0 = lp(a); let p = 0; for (let x = Math.max(0, c1 - (n - r1)); x <= Math.min(r1, c1); x++) { const q = lp(x); if (q <= p0 + 1e-9) p += Math.exp(q); } return Math.min(1, p); }
const pf = p => p.toFixed(3).replace('.', ',');

function migration(L) { const LV = M.lire(M.themeVerification(L).meres), r = p => ((fr(LV[p].figure) - fr(L[p].figure)) % 4 + 4) % 4;
  return { LV, R1: r('R1'), R7: r('R7'), memesMaisons: LV.R1.maison === L.R1.maison && LV.R7.maison === L.R7.maison }; }
const rows = C.matchs().map(d => { const L = M.lire(d.m), G = migration(L), V = M.verdict(L); let avant = null;
  for (let i = V.etapes.length - 1; i >= 0; i--) if (V.etapes[i].resultat !== 'N' && !V.etapes[i].qualificatif) { avant = V.etapes[i].resultat; break; }
  return { d, o: res(d.sc), v: V.decision.resultat, type: V.decision.type || '', avant, boucles: M.boucles(L).domaine, r1: G.R1, r7: G.R7, x1: fr(K.additionner(L.R1.figure, G.LV.R1.figure)),
    x7: fr(K.additionner(L.R7.figure, G.LV.R7.figure)), dm: ((fr(L.R7.figure) - fr(L.R1.figure)) % 4 + 4) % 4, dv: ((fr(G.LV.R7.figure) - fr(G.LV.R1.figure)) % 4 + 4) % 4, memes: G.memesMaisons }; });
const tri = l => { const a = { 1: 0, N: 0, 2: 0 }; l.forEach(x => a[x.o]++); return a; }, f3 = a => a[1] + ' / ' + a.N + ' / ' + a[2];
const nul = l => l.filter(x => x.o === 'N').length;

// 1. La migration
{ const x = rows.find(r => r.d.m.join('-') === '9-4-1-11');
  console.log('1. Migration des pôles (' + rows.length + ' matchs joués ; maisons des pôles identiques dans les deux thèmes : ' + rows.filter(r => r.memes).length + ')');
  console.log('   9-4-1-11 (Celta Vigo – Villarreal, 1-2) : R1 passe dans son ' + REL[x.r1] + ', R7 dans son ' + REL[x.r7]);
  console.log('   R1 gagne / nul / R7 gagne :');
  for (const p of ['r1', 'r7']) console.log('     ' + p.toUpperCase() + ' : ' + REL.map((n, k) => n + ' ' + f3(tri(rows.filter(r => r[p] === k)))).join(' · ')); }

// 2. Le nul
{ const a = rows.filter(r => r.r7 === 3), b = rows.filter(r => r.r7 !== 3), a3 = a.filter(r => r.boucles), b3 = b.filter(r => r.boucles);
  console.log('\n2. Le nul : R7 qui passe dans son front proie');
  console.log('   nuls ' + nul(a) + ' sur ' + a.length + ' · ailleurs ' + nul(b) + ' sur ' + b.length + ' · p = ' + pf(fisher(nul(a), a.length - nul(a), nul(b), b.length - nul(b))) + ' · R7 gagne ' + tri(a)[2] + ' fois sur ' + a.length);
  console.log('   par lot (R1 gagne / nul / R7 gagne) : ' + LOTS.map(l => l + ' ' + f3(tri(a.filter(r => r.d.lot === l)))).join(' · '));
  console.log('   duels de boucles différentes : nuls ' + nul(a3) + ' sur ' + a3.length + ' · ailleurs ' + nul(b3) + ' sur ' + b3.length + ' · p = ' + pf(fisher(nul(a3), a3.length - nul(a3), nul(b3), b3.length - nul(b3))));
  console.log('   les autres migrations, part des nuls : ' + ['r1', 'r7'].map(p => REL.map((n, k) => { const l = rows.filter(r => r[p] === k); return p.toUpperCase() + ' ' + n + ' ' + nul(l) + '/' + l.length; }).join(' · ')).join(' · ')); }

// 3. Les verdicts du moteur selon la migration
{ const N = rows.filter(r => r.v === 'N'), j = l => l.filter(r => r.o === r.v).length;
  console.log('\n3. Verdicts du moteur (' + j(rows) + ' justes sur ' + rows.length + ' ; égalités annoncées ' + N.length + ', justes ' + j(N) + ')');
  for (const p of ['r1', 'r7']) REL.forEach((n, k) => { const a = N.filter(r => r[p] === k), b = N.filter(r => r[p] !== k);
    console.log('   égalité annoncée, ' + p.toUpperCase() + ' ' + n.padEnd(16) + ' : juste ' + j(a) + ' fois sur ' + a.length + ' · sinon ' + j(b) + ' sur ' + b.length + ' · p = ' + pf(fisher(j(a), a.length - j(a), j(b), b.length - j(b)))); });
  const a = N.filter(r => r.r7 === 3), b = N.filter(r => r.r7 !== 3);
  console.log('   R7 dans son front proie, par lot : ' + LOTS.map(l => l + ' ' + j(a.filter(r => r.d.lot === l)) + '/' + a.filter(r => r.d.lot === l).length + ' (sinon ' + j(b.filter(r => r.d.lot === l)) + '/' + b.filter(r => r.d.lot === l).length + ')').join(' · '));
  console.log('   par règle d\'égalité : ' + [...new Set(N.map(r => r.type))].map(t => t + ' ' + j(a.filter(r => r.type === t)) + '/' + a.filter(r => r.type === t).length + ' (sinon ' + j(b.filter(r => r.type === t)) + '/' + b.filter(r => r.type === t).length + ')').join(' · '));
  for (const v of ['1', '2']) { const l = rows.filter(r => r.v === v), x = l.filter(r => r.r7 === 3), y = l.filter(r => r.r7 !== 3);
    console.log('   victoire de ' + (v === '1' ? 'R1' : 'R7') + ' annoncée : R7 dans son front proie, juste ' + j(x) + ' fois sur ' + x.length + ' (réel ' + f3(tri(x)) + ') · sinon ' + j(y) + ' sur ' + y.length); } }

// 4. Recherche d'une règle « → nul » tirée de la migration : choisie sur dev, contrôlée sur jv et nouveau. Gain = nuls trouvés − verdicts justes perdus.
{ const fam = { 'migration R1 × R7': r => r.r1 + '-' + r.r7, 'migration de R1': r => r.r1, 'migration de R7': r => r.r7, 'changement (thème somme) R1 × R7': r => r.x1 + '-' + r.x7,
    'changement de R1': r => r.x1, 'changement de R7': r => r.x7, 'relation R1-R7, principal × vérification': r => r.dm + '-' + r.dv, 'relation R1-R7 dans la vérification': r => r.dv };
  const cibles = { '1 ou 2': v => v === '1' || v === '2', '1': v => v === '1', '2': v => v === '2' }, gain = l => nul(l) - l.filter(r => r.o === r.v).length, out = [];
  for (const [fn, f] of Object.entries(fam)) for (const c of [...new Set(rows.map(f))]) for (const [tn, t] of Object.entries(cibles)) {
    const s = rows.filter(r => f(r) === c && t(r.v)); if (s.length < 3) continue;
    out.push({ fn, c, tn, n: s.length, g: LOTS.map(l => gain(s.filter(r => r.d.lot === l))) }); }
  const ch = out.filter(r => r.g[0] >= 2), best = out.slice().sort((a, b) => (b.g[0] + b.g[1] + b.g[2]) - (a.g[0] + a.g[1] + a.g[2]))[0];
  console.log('\n4. Règles « → nul » tirées de la migration : ' + out.length + ' essayées · gain d\'au moins 2 verdicts sur dev : ' + ch.length +
    ' · la meilleure sur les 282 : ' + best.fn + ' = ' + best.c + ', victoire de ' + best.tn + ' annoncée (' + best.n + ' matchs) : gain ' + (best.g[0] + best.g[1] + best.g[2]) + ' (dev ' + best.g[0] + ', jv ' + best.g[1] + ', nouveau ' + best.g[2] + ')');
  ch.forEach(r => console.log('   ' + r.fn + ' = ' + r.c + ' · annoncé ' + r.tn + ' · gain dev ' + r.g[0] + ', jv ' + r.g[1] + ', nouveau ' + r.g[2])); }

// 5. Refuser les égalités que la migration n'appuie pas (R7 hors de son front proie) : le verdict d'avant l'égalité revient
{ const l = rows.filter(r => r.v === 'N' && r.r7 !== 3), g = q => q.filter(r => r.avant === r.o).length - nul(q);
  console.log('\n5. Égalités sans R7 dans son front proie, rendues au verdict d\'avant : ' + l.length + ' matchs · gain ' + g(l) + ' (' + LOTS.map(x => x + ' ' + g(l.filter(r => r.d.lot === x))).join(', ') + ')'); }

// 6. Un signal de victoire nette assurée ? (propriétaire : « s'il y a un signal de victoire nette assurée, intègre-le, en attendant »)
{ const W = rows.filter(r => r.v === '1' || r.v === '2').map(r => { const L = M.lire(r.d.m), V = M.verdict(L), w = r.v === '1' ? 'r1' : 'r7', p = r.v === '1' ? 'r7' : 'r1';
    return Object.assign({}, r, { rW: r[w], rP: r[p], nette: V.decision.force === 'nette', conf: V.etapes.some(e => e.etape === 'confirmee') }); });
  const j = l => l.filter(r => r.o === r.v).length, s = l => j(l) + '/' + l.length, lot = l => LOTS.map(x => x + ' ' + s(l.filter(r => r.d.lot === x))).join(', ');
  const camp = r => (r.rW === 0 || r.rW === 2) && (r.rP === 1 || r.rP === 3);
  console.log('\n6. Victoires annoncées (' + s(W) + ' justes) selon la migration du vainqueur annoncé : ' + REL.map((n, k) => n + ' ' + s(W.filter(r => r.rW === k))).join(' · '));
  console.log('   vainqueur dans son camp (même front ou protecteur), perdant dans l\'autre : ' + s(W.filter(camp)) + ' (' + lot(W.filter(camp)) + ') · sinon ' + s(W.filter(r => !camp(r))));
  for (const [n, q] of [['victoire nette', r => r.nette], ['victoire confirmée', r => r.conf]])
    console.log('   ' + n + ' : ' + s(W.filter(q)) + ' · avec le vainqueur hors de son front proie ' + s(W.filter(r => q(r) && r.rW !== 3)) + ' (' + lot(W.filter(r => q(r) && r.rW !== 3)) + ') · vainqueur dans son camp, perdant dans l\'autre ' + s(W.filter(r => q(r) && camp(r))) + ' (' + lot(W.filter(r => q(r) && camp(r))) + ')');
  // cases où un pôle gagne nettement : choisies sur dev (4 matchs au moins, 80 % de victoires d'un pôle), contrôlées sur jv + nouveau
  const ch = []; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) for (const w of ['1', '2']) { const l = rows.filter(r => r.r1 === a && r.r7 === b), dv = l.filter(r => r.d.lot === 'dev'), ct = l.filter(r => r.d.lot !== 'dev');
    if (dv.length >= 4 && dv.filter(r => r.o === w).length / dv.length >= 0.8) ch.push('R1 ' + REL[a] + ', R7 ' + REL[b] + ' → ' + (w === '1' ? 'R1' : 'R7') + ' : dev ' + dv.filter(r => r.o === w).length + '/' + dv.length + ', contrôle ' + ct.filter(r => r.o === w).length + '/' + ct.length); }
  console.log('   cases choisies sur dev : ' + (ch.join(' ; ') || 'aucune'));
  const pp = rows.filter(r => r.r1 === 1 && r.r7 === 1);
  console.log('   R1 et R7 tous deux dans leur front prédateur : ' + f3(tri(pp)) + ' (' + pp.length + ' matchs : ' + LOTS.map(x => x + ' ' + pp.filter(r => r.d.lot === x).length).join(', ') + ') · le moteur en a ' + pp.filter(r => r.o === r.v).length + ' justes');
  pp.forEach(r => console.log('     ' + r.d.m.join('-') + ' · ' + r.d.nom + ' · ' + r.d.sc.join('-') + ' · verdict ' + r.v + ' · ' + r.d.lot)); }

// 7. Le motif du nul (R7 dans son front proie) croisé avec les signaux du moteur, là où le moteur annonce une victoire : un croisement décode-t-il des nuls ?
{ const l = rows.filter(r => r.r7 === 3 && r.v !== 'N').map(r => { const L = M.lire(r.d.m), LV = M.lire(M.themeVerification(L).meres), vV = M.verdict(LV, true).decision.resultat;
    return Object.assign({}, r, { vV, cyc: M.themesDerives(L).longueur, sc: Math.abs(M.victoireConvergence(L).score) <= 1 ? '|score| ≤ 1' : '|score| ≥ 2', t: M.duel(L).type,
      ss: (M.sommeSymetrique(L) || {}).cote || 'aucune', acc: vV === r.v ? 'confirme' : vV === 'N' ? 'égalité' : 'contredit' }); });
  const F = { 'verdict de la vérification': r => r.vV, 'vérification contre le verdict': r => r.acc, 'cycle des vérifications': r => r.cyc, 'score de victoire': r => r.sc, 'type de duel': r => r.t,
    'migration de R1': r => REL[r.r1], 'somme symétrique': r => r.ss }, g = q => nul(q) - q.filter(r => r.o === r.v).length;
  let bon = 0; const lignes = [];
  for (const [n, f] of Object.entries(F)) for (const k of [...new Set(l.map(f))]) { const q = l.filter(r => f(r) === k), gl = LOTS.map(x => g(q.filter(r => r.d.lot === x)));
    if (gl.every(x => x >= 0) && gl.some(x => x > 0)) bon++; lignes.push(n + ' = ' + k + ' : ' + q.length + ' matchs, ' + nul(q) + ' nuls, ' + q.filter(r => r.o === r.v).length + ' justes, gain si → nul ' + gl.join(' / ')); }
  console.log('\n7. Motif du nul et victoire annoncée : ' + l.length + ' matchs, ' + nul(l) + ' nuls, ' + l.filter(r => r.o === r.v).length + ' verdicts justes · croisements qui gagnent dans les trois lots : ' + bon);
  lignes.forEach(x => console.log('   ' + x)); }

// 8. Neutralisation : dans la vérification, chaque pôle occupe le front protecteur (binôme) de l'autre pôle du principal (cas de 9-4-1-11)
{ const neutre = rows.filter(r => { const L = M.lire(r.d.m), LV = M.lire(M.themeVerification(L).meres);
    return fr(LV.R1.figure) === (fr(L.R7.figure) + 2) % 4 && fr(LV.R7.figure) === (fr(L.R1.figure) + 2) % 4; });
  console.log('\n8. Chaque pôle dans le front protecteur de l\'autre : ' + neutre.length + ' matchs · R1 gagne / nul / R7 gagne ' + f3(tri(neutre)) + ' · nuls ' + nul(neutre) + '/' + neutre.length +
    ' (ailleurs ' + (nul(rows) - nul(neutre)) + '/' + (rows.length - neutre.length) + ') · par lot ' + LOTS.map(x => x + ' ' + f3(tri(neutre.filter(r => r.d.lot === x)))).join(', ')); }

// 9. Le pôle immobile (propriétaire, 2026-12-04 : « Puer en M1 gagne le plus souvent, 90 % des cas : R1 (Puer) ne bouge pas de M1 dans les deux thèmes, principal
// et vérification »). La vérification garde M1 du principal : un pôle en M1 ne bouge jamais ; ailleurs, un pôle est immobile quand sa maison garde la même figure.
{ const I = rows.map(r => { const L = M.lire(r.d.m), LV = M.lire(M.themeVerification(L).meres);
    return Object.assign({}, r, { s1: L.R1.figure === LV.R1.figure, s7: L.R7.figure === LV.R7.figure, puer: L.theme.bases[1] === 1, h1: L.R1.maison }); });
  const puer = I.filter(r => r.puer);
  console.log('\n9. Puer en M1 : ' + puer.length + ' matchs (R1 y est toujours en M1 : ' + puer.filter(r => r.h1 === 1).length + ') · R1 gagne / nul / R7 gagne ' + f3(tri(puer)) + ' · par lot ' + LOTS.map(x => x + ' ' + f3(tri(puer.filter(r => r.d.lot === x)))).join(', '));
  for (const [n, f] of [['R1 immobile', r => r.s1], ['R1 bouge', r => !r.s1], ['R7 immobile', r => r.s7], ['R7 bouge', r => !r.s7], ['les deux immobiles', r => r.s1 && r.s7]]) console.log('   ' + n + ' : ' + f3(tri(I.filter(f))) + ' (' + I.filter(f).length + ')');
  const g = (q, w) => q.filter(r => r.o === w).length - q.filter(r => r.o === r.v).length;
  console.log('   règle « le pôle immobile ne perd pas » : victoire de R7 annoncée avec R1 immobile → nul ' + g(I.filter(r => r.v === '2' && r.s1), 'N') + ', → R1 ' + g(I.filter(r => r.v === '2' && r.s1), '1') +
    ' · victoire de R1 annoncée avec R7 immobile → nul ' + g(I.filter(r => r.v === '1' && r.s7), 'N') + ', → R7 ' + g(I.filter(r => r.v === '1' && r.s7), '2') + ' · les deux immobiles, victoire annoncée → nul ' + g(I.filter(r => r.v !== 'N' && r.s1 && r.s7), 'N'));
  console.log('   Puer en M1, selon la migration de R7 : ' + REL.map((n, k) => n + ' ' + f3(tri(puer.filter(r => r.r7 === k)))).join(' · ') + ' · le moteur : ' + puer.filter(r => r.o === r.v).length + ' justes sur ' + puer.length +
    ' (lot nouveau : ' + puer.filter(r => r.d.lot === 'nouveau' && r.o === r.v).length + ' sur ' + puer.filter(r => r.d.lot === 'nouveau').length + ')');
  puer.forEach(r => console.log('     ' + r.d.m.join('-') + ' · ' + r.d.nom + ' · ' + r.d.sc.join('-') + ' · verdict ' + r.v + ' · ' + r.d.lot));
  // Le cas symétrique : la maison de R1 est le numéro de la figure de M1, celle de R7 six maisons plus loin. Conjunctio (11) en M1 met R7 en M1 : R7 ne bouge jamais.
  const conj = I.filter(r => r.d.m[0] === 11), lot3 = l => LOTS.map(x => x + ' ' + f3(tri(l.filter(r => r.d.lot === x)))).join(', '), juste = l => l.filter(r => r.o === r.v).length + ' sur ' + l.length;
  console.log('   Conjunctio en M1 (R7 en M1, ne bouge jamais) : ' + conj.length + ' matchs · R1 gagne / nul / R7 gagne ' + f3(tri(conj)) + ' · par lot ' + lot3(conj) + ' · le moteur : ' + juste(conj) + ' justes');
  const fg = tri(puer)[1] + tri(conj)[2], fn = tri(puer).N + tri(conj).N, fp = tri(puer)[2] + tri(conj)[1];
  console.log('   le pôle fixé en M1, les deux cas : gagne ' + fg + ' · nul ' + fn + ' · perd ' + fp + ' (sur ' + (fg + fn + fp) + ') · ne perd pas ' + (fg + fn) + ' fois sur ' + (fg + fn + fp) +
    ' · ailleurs, R1 ne perd pas ' + rows.filter(r => r.o !== '2').length + ' fois sur 282 et R7 ' + rows.filter(r => r.o !== '1').length + ' fois sur 282');
  const pv = puer.filter(r => r.v === '1');
  console.log('   Puer en M1, victoire de R1 annoncée (' + pv.length + ' matchs : ' + f3(tri(pv)) + ') → nul : ' + LOTS.map(x => { const q = pv.filter(r => r.d.lot === x); return x + ' ' + (q.filter(r => r.o === 'N').length - q.filter(r => r.o === '1').length); }).join(', ') +
    ' · le pôle fixé ne perd pas (défaite annoncée → nul) : Puer ' + g(puer.filter(r => r.v === '2'), 'N') + ', Conjunctio ' + g(conj.filter(r => r.v === '1'), 'N'));
  // Lecture par maison : où la figure du pôle dans le principal se retrouve-t-elle dans la vérification ?
  const O = I.map(r => { const L = M.lire(r.d.m), B = M.lire(M.themeVerification(L).meres).theme.bases, ou = f => [...Array(16).keys()].map(i => i + 1).filter(h => B[h] === f);
    return Object.assign({}, r, { o1: ou(L.R1.figure), o7: ou(L.R7.figure), h7: L.R7.maison }); });
  const parMaison = [['R1 reste dans sa maison', r => r.o1.includes(r.h1)], ['R1 part dans une autre maison', r => r.o1.length && !r.o1.includes(r.h1)], ['R1 disparaît', r => !r.o1.length],
    ['R7 reste dans sa maison', r => r.o7.includes(r.h7)], ['R7 part dans une autre maison', r => r.o7.length && !r.o7.includes(r.h7)], ['R7 disparaît', r => !r.o7.length],
    ['les deux disparaissent', r => !r.o1.length && !r.o7.length], ['échange des maisons', r => r.o1.includes(r.h7) && r.o7.includes(r.h1)]];
  console.log('   lecture par maison (la figure du pôle dans la vérification) :');
  parMaison.forEach(([n, f]) => { const l = O.filter(f); console.log('     ' + n + ' : ' + f3(tri(l)) + ' (' + l.length + ', nuls ' + Math.round(100 * nul(l) / l.length) + ' %) · par lot ' + lot3(l)); }); }

// 10. Principe du propriétaire pour le nul (2026-12-05) : « Populus est en M15 et R1 et R7 chacun a sa front dans les deux thèmes ». Populus en M15 : les deux
// témoins sont identiques (M13 = M14 ; 8 192 thèmes sur 65 536). Trois lectures de « chacun a sa front » : (a) chaque pôle garde son front d'un thème à l'autre ;
// (b) chaque pôle est dans le front de sa maison, dans les deux thèmes ; (c) R1 et R7 sont de fronts différents dans les deux thèmes.
{ const P = rows.map(r => { const L = M.lire(r.d.m), LV = M.lire(M.themeVerification(L).meres), z = n => (n - 1) % 4;
    return Object.assign({}, r, { p15: L.theme.bases[15] === 16, p15v: LV.theme.bases[15] === 16, a: r.r1 === 0 && r.r7 === 0,
      b: ['R1', 'R7'].every(p => z(L[p].figure) === z(L[p].maison) && z(LV[p].figure) === z(L[p].maison)), c: z(L.R1.figure) !== z(L.R7.figure) && z(LV.R1.figure) !== z(LV.R7.figure) }); });
  const lot3 = l => LOTS.map(x => x + ' ' + f3(tri(l.filter(r => r.d.lot === x)))).join(', ');
  const gainN = l => LOTS.map(x => { const q = l.filter(r => r.d.lot === x && r.v !== 'N'); return x + ' ' + (nul(q) - q.filter(r => r.o === r.v).length); }).join(', ');
  console.log('\n10. Principe du propriétaire pour le nul : « Populus est en M15 et R1 et R7 chacun a sa front dans les deux thèmes »');
  for (const [n, f] of [['Populus en M15 (principal)', r => r.p15], ['Populus en M15 (vérification)', r => r.p15v], ['Populus en M15 dans les deux thèmes', r => r.p15 && r.p15v],
    ['(a) Populus en M15, chaque pôle garde son front', r => r.p15 && r.a], ['(b) Populus en M15, chaque pôle dans le front de sa maison', r => r.p15 && r.b],
    ['(c) Populus en M15, R1 et R7 de fronts différents', r => r.p15 && r.c], ['(a) seul : chaque pôle garde son front, avec ou sans Populus en M15', r => r.a]]) {
    const l = P.filter(f); console.log('   ' + n + ' : ' + f3(tri(l)) + ' (' + l.length + ' matchs, nuls ' + Math.round(100 * nul(l) / l.length) + ' %) · par lot ' + lot3(l) +
      ' · moteur ' + l.filter(r => r.o === r.v).length + ' justes · règle « → nul » : ' + gainN(l)); }
  console.log('   ailleurs : nuls ' + nul(P.filter(r => !r.p15)) + ' sur ' + P.filter(r => !r.p15).length + ' sans Populus en M15 · tous les matchs ' + nul(P) + ' sur ' + P.length);
  const av = P.filter(r => r.v !== 'N'), q = av.filter(r => r.p15), o = av.filter(r => !r.p15), j = x => x.filter(r => r.o === r.v).length, j1 = x => x.filter(r => r.v === '1');
  const w = P.filter(r => r.p15), wo = P.filter(r => !r.p15), g1 = x => x.filter(r => r.o === '1').length;
  console.log('   Populus en M15, R1 gagne ' + g1(w) + ' sur ' + w.length + ' contre ' + g1(wo) + ' sur ' + wo.length + ' · p = ' + pf(fisher(g1(w), w.length - g1(w), g1(wo), wo.length - g1(wo))));
  console.log('   victoire annoncée par le moteur, avec Populus en M15 : juste ' + j(q) + ' sur ' + q.length + ' contre ' + j(o) + ' sur ' + o.length + ' · p = ' + pf(fisher(j(q), q.length - j(q), j(o), o.length - j(o))) +
    ' · le vainqueur annoncé ne perd pas ' + q.filter(r => r.o !== (r.v === '1' ? '2' : '1')).length + ' fois sur ' + q.length + ' · R1 annoncé ' + j(j1(q)) + ' sur ' + j1(q).length + ', R7 annoncé ' + j(q.filter(r => r.v === '2')) + ' sur ' + q.filter(r => r.v === '2').length);
  console.log('     par lot : ' + LOTS.map(x => x + ' ' + j(q.filter(r => r.d.lot === x)) + '/' + q.filter(r => r.d.lot === x).length + ' contre ' + j(o.filter(r => r.d.lot === x)) + '/' + o.filter(r => r.d.lot === x).length).join(' · '));
  const nq = P.filter(r => r.p15 && r.v === 'N'); console.log('   égalité annoncée avec Populus en M15 : juste ' + nq.filter(r => r.o === 'N').length + ' sur ' + nq.length + ' (réel ' + f3(tri(nq)) + ')'); }

// 11. Migration des pôles sur toute la chaîne des dérivés, jusqu'à la boucle finale (propriétaire, 2026-12-05 : « Essaie de voir sur toutes les dérivations jusqu'à
// la boucle finale, les migrations des pôles R »). Chaque dérivé prend pour mères M1, M4, M7, M10 du précédent ; M1 ne change pas, donc les deux pôles gardent leur
// maison dans toute la chaîne et seule leur figure change. Calcul du moteur : migrationDerives (un pas = la migration depuis le thème précédent ; le dernier pas
// referme la boucle). Règles et signaux choisis sur dev, contrôlés sur jv et nouveau.
{ const Z = rows.map(r => { const G = M.migrationDerives(M.lire(r.d.m)), T = G.themes, bo = T.filter(x => x.boucle);
    const pas = q => T.slice(1).map(x => x.depuis[q].relation).concat([G.fermeture[q].relation]), garde = q => T.every(x => x[q].front === T[0][q].front);
    return Object.assign({}, r, { G, l: G.longueur, g1: garde('R1'), g7: garde('R7'), p1: pas('R1'), p7: pas('R7'), rb: [...new Set(bo.map(x => x.relation))].sort().join(''),
      maisons: T.every(x => x.R1.maison === T[0].R1.maison && x.R7.maison === T[0].R7.maison) }); });
  const lot3 = l => LOTS.map(x => x + ' ' + f3(tri(l.filter(r => r.d.lot === x)))).join(', '), pc = l => l.length ? Math.round(100 * nul(l) / l.length) + ' %' : '—', j = l => l.filter(r => r.o === r.v).length;
  const ligne = (n, l) => console.log('   ' + n + ' : ' + f3(tri(l)) + ' (' + l.length + ' matchs, nuls ' + pc(l) + ') · par lot ' + lot3(l) + ' · moteur ' + j(l) + ' justes');
  console.log('\n11. Migration des pôles sur toute la chaîne des dérivés, jusqu\'à la boucle finale (' + Z.length + ' matchs ; pôles dans la même maison sur toute la chaîne : ' + Z.filter(r => r.maisons).length + ')');
  const x = Z.find(r => r.d.m.join('-') === '9-4-1-11');
  console.log('   9-4-1-11 (Celta Vigo – Villarreal, 1-2), fronts de R1 / R7 : ' + x.G.themes.map(t => t.id + ' ' + t.R1.front + '/' + t.R7.front).join(' → ') + ' → retour sur ' + x.G.fermeture.vers +
    ' · R1 : ' + x.p1.map(k => REL[k]).join(', ') + ' · R7 : ' + x.p7.map(k => REL[k]).join(', '));
  console.log('   R1 gagne / nul / R7 gagne (nuls sur les 282 : ' + nul(Z) + ', ' + pc(Z) + ') :');
  ligne('R1 garde son front dans toute la chaîne', Z.filter(r => r.g1)); ligne('R7 garde son front dans toute la chaîne', Z.filter(r => r.g7)); ligne('les deux gardent leur front', Z.filter(r => r.g1 && r.g7));
  ligne('R7 passe dans son front proie au premier pas', Z.filter(r => r.p7[0] === 3)); ligne('R7 passe dans son front proie plus loin seulement', Z.filter(r => r.p7[0] !== 3 && r.p7.slice(1).includes(3)));
  [1, 2, 4].forEach(k => ligne('boucle finale de ' + k + (k === 1 ? ' (point fixe : les pôles ne bougent plus)' : ''), Z.filter(r => r.l === k)));
  console.log('   relation de R1 et R7, la même dans tous les thèmes de la boucle finale :');
  [['0', 'même front'], ['3', 'R1 attaque R7'], ['1', 'R7 attaque R1'], ['2', 'fronts binômes']].forEach(([k, n]) => ligne('  ' + n, Z.filter(r => r.rb === k)));
  const bd = Z.filter(r => /^[13]+$/.test(r.rb)), ail = Z.filter(r => !/^[13]+$/.test(r.rb));
  ligne('  boucles différentes dans toute la boucle (l\'un attaque l\'autre)', bd);
  console.log('     ailleurs, nuls ' + nul(ail) + ' sur ' + ail.length + ' · p = ' + pf(fisher(nul(bd), bd.length - nul(bd), nul(ail), ail.length - nul(ail))));
  const a3 = Z.filter(r => r.rb === '3'), N3 = a3.filter(r => r.v === 'N');
  console.log('   R1 attaque R7 dans toute la boucle : le moteur y annonce ' + N3.length + ' égalités (' + j(N3) + ' justes ; règles : ' + [...new Set(N3.map(r => r.type))].join(', ') + ') et ' + (a3.length - N3.length) + ' victoires (' + j(a3.filter(r => r.v !== 'N')) + ' justes)');
  const pf0 = Z.filter(r => r.l === 1);
  console.log('   point fixe, selon la relation des pôles : ' + [['3', 'R1 attaque R7'], ['0', 'même front'], ['1', 'R7 attaque R1'], ['2', 'fronts binômes']].map(([k, n]) => n + ' ' + f3(tri(pf0.filter(r => r.rb === k)))).join(' · '));
  const m0 = pf0.filter(r => r.rb === '0' && r.v === 'N');
  console.log('     même front : ' + m0.length + ' égalités annoncées, ' + j(m0) + ' justes ; le verdict d\'avant l\'égalité était juste ' + m0.filter(r => r.avant === r.o).length + ' fois (' + m0.map(r => r.d.nom + ' ' + r.d.sc.join('-') + ', ' + r.d.lot).join(' ; ') + ')');
  // règles « → nul » sur les victoires annoncées et égalités rendues au verdict d'avant, tirées des pas de la chaîne
  const fam = { 'pas de R1': r => r.p1.join(''), 'pas de R7': r => r.p7.join(''), 'pas dans la boucle, R1 / R7': r => r.p1.slice(-r.l).sort().join('') + '/' + r.p7.slice(-r.l).sort().join(''),
    'deuxième pas, R1 × R7': r => r.p1[1] + '-' + r.p7[1], 'relation dans la boucle': r => r.rb, 'boucle finale': r => r.l, 'R1 garde son front': r => r.g1, 'R7 garde son front': r => r.g7 };
  const cibles = { '1 ou 2': v => v === '1' || v === '2', '1': v => v === '1', '2': v => v === '2' }, gain = l => nul(l) - j(l), g2 = l => l.filter(r => r.avant === r.o).length - nul(l), o1 = [], o2 = [];
  for (const [fn, f] of Object.entries(fam)) for (const c of [...new Set(Z.map(f))]) {
    for (const [tn, t] of Object.entries(cibles)) { const q = Z.filter(r => f(r) === c && t(r.v)); if (q.length >= 3) o1.push({ fn, c, tn, n: q.length, g: LOTS.map(l => gain(q.filter(r => r.d.lot === l))) }); }
    const q = Z.filter(r => f(r) === c && r.v === 'N' && r.avant); if (q.length >= 3) o2.push({ fn, c, n: q.length, g: LOTS.map(l => g2(q.filter(r => r.d.lot === l))) }); }
  const tient = y => y.g[0] >= 2 && y.g[1] >= 0 && y.g[2] >= 0 && y.g[1] + y.g[2] > 0;
  console.log('   règles « → nul » tirées de la chaîne : ' + o1.length + ' essayées · gain d\'au moins 2 sur dev : ' + o1.filter(y => y.g[0] >= 2).length + ' · qui gagnent aussi sur jv et nouveau : ' + o1.filter(tient).length);
  o1.filter(y => y.g[0] >= 2).forEach(y => console.log('     ' + y.fn + ' = ' + y.c + ', victoire de ' + y.tn + ' annoncée (' + y.n + ' matchs) : gain dev ' + y.g[0] + ', jv ' + y.g[1] + ', nouveau ' + y.g[2]));
  console.log('   égalités annoncées rendues au verdict d\'avant : ' + o2.length + ' essayées · gain d\'au moins 2 sur dev : ' + o2.filter(y => y.g[0] >= 2).length + ' · qui gagnent aussi sur jv et nouveau : ' + o2.filter(tient).length);
  // victoires annoncées : le vainqueur annoncé et le perdant, pas à pas
  const W = Z.filter(r => r.v !== 'N').map(r => Object.assign({}, r, { pw: r.v === '1' ? r.p1 : r.p7, pp: r.v === '1' ? r.p7 : r.p1, gw: r.v === '1' ? r.g1 : r.g7 }));
  const fw = { 'premier pas du vainqueur annoncé': r => REL[r.pw[0]], 'premier pas du perdant': r => REL[r.pp[0]], 'deuxième pas du vainqueur': r => REL[r.pw[1]], 'deuxième pas du perdant': r => REL[r.pp[1]],
    'le vainqueur garde son front partout': r => r.gw, 'pas du vainqueur dans la boucle': r => r.pw.slice(-r.l).sort().join(''), 'relation dans la boucle': r => r.rb };
  let nb = 0; const bons = [];
  for (const [fn, f] of Object.entries(fw)) for (const c of [...new Set(W.map(f))]) {
    const dv = W.filter(r => r.d.lot === 'dev' && f(r) === c), dO = W.filter(r => r.d.lot === 'dev' && f(r) !== c), ct = W.filter(r => r.d.lot !== 'dev' && f(r) === c), cO = W.filter(r => r.d.lot !== 'dev' && f(r) !== c);
    if (dv.length < 5) continue; nb++; const pd = fisher(j(dv), dv.length - j(dv), j(dO), dO.length - j(dO));
    if (pd < 0.05 && j(dv) / dv.length > j(dO) / dO.length) bons.push(fn + ' = ' + c + ' : dev ' + j(dv) + '/' + dv.length + ' (p = ' + pf(pd) + '), contrôle ' + j(ct) + '/' + ct.length + ' contre ' + j(cO) + '/' + cO.length); }
  console.log('   victoires annoncées (' + j(W) + '/' + W.length + ' justes) : ' + nb + ' signaux essayés · plus sûrs sur dev (p < 0,05) : ' + (bons.length ? bons.join(' ; ') : 'aucun')); }
