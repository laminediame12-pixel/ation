// MARQUAGE INÉVITABLE D'UN PÔLE, CHERCHÉ DANS L'ONGLET ÉTUDE (propriétaire, 2026-12-11 : « Maintenant passe dans la fenêtre étude, fouille dedans pour
// renforcer le marquage inévitable d'un pôle, tout en te référant dans l'archive pour celle qui marque »).
// Étude seulement : le verdict et les annonces de marquage du moteur ne changent pas. Matchs joués seulement (S13, outils/corpus.js). Un pôle « marque »
// quand son équipe a marqué au moins un but (R1 = équipe 1, domicile, premier score ; R7 = équipe 2).
// Lectures tirées des sous-onglets de l'onglet ÉTUDE (millions/etude-koun.js), posées avant de regarder les chiffres :
//   · Fonctions des maisons (sous-onglet 11) : la maison de chaque fonction de l'équipe du pôle (équipe, ressources, rythme, défense, attaque, incidents),
//     et l'attaque et la défense adverses, en lecture A (maisons fixes : M1–M6 pour l'équipe 1, M7–M12 pour l'équipe 2) et en lecture B (ancrée sur le
//     pôle : maison du pôle + k) ; sur chacune : actifs de la base, ses quatre niveaux, Eau et Terre saturées dans la résultante, accord avec la figure de
//     repos de la maison, figure chez elle ;
//   · Fixe × mobile (12) : la fonction sous la maison du pôle, son côté, la classe de position (A à D), le pôle chez lui, et les figures du pôle (lui-même,
//     front direct f + 4, miroir f + 8, quatrième f + 12, protecteur f − 6, antagoniste f − 3) posées en base dans l'attaque ou la défense de chaque équipe ;
//   · Fronts (5) : le front de la figure du pôle, et la colonne de ses 4 maisons (et celle de la maison du pôle) : figures du même front, Terre active en
//     base, Terre et Eau saturées en résultante ;
//   · Rotation (9) : le lien des deux pôles (R1 + R7) et la place du front adverse ;
//   · Lecture complète (13), cadres mobile et fixe : domination de chaque fonction, faveur du juge, du juge final et des témoins, score global S, attaque
//     du pôle contre la défense adverse ;
//   · Boucles et canaux (3), Accouplement (4) : le canal du niveau propre du front du pôle dans chaque partie de la boucle de sa maison, et leur somme ;
//   · Gros écarts (14), Carré royal (15), Équilibre (1), Filiation (10) : Puella, le carré, l'équilibre des deux parties, les figures chez elles ;
// puis chaque lecture croisée avec ce que le moteur dit déjà du marquage (annonce « marque », imposé par la victoire, M3+M7+M11 désigne le pôle seul,
// victoire du pôle annoncée) et avec le côté R1, pour renforcer ces annonces.
// Règle posée avant les chiffres : une lecture donne un « marquage inévitable » si le pôle marque au moins 9 fois sur 10 sur le lot dev (au moins 15
// pôles) ET au moins 9 fois sur 10 sur les matchs joués ensuite (jv, nouveau, après ; au moins 15 pôles). « Inévitable » = au moins 9 fois sur 10,
// comme les actions inévitables de outils/liste_archive.js.
// Hasard : les mêmes calculs avec les marquages redistribués au hasard entre les pôles du même lot, du même côté et de même signal du moteur, 200 tirages.
// Jugement dev → suite : une condition est « trouvée sur dev » si elle y tient au moins 9 fois sur 10 et au moins 5 points au-dessus de la part de sa famille.
// L'archive (qui a marqué) : les qualificatifs de la victoire du moteur (nette, appuyée par Populus en M15, assurée), lus pour le vainqueur annoncé ;
// hasard : loi hypergéométrique parmi les vainqueurs annoncés ; la liste des matchs du vainqueur d'une victoire nette, appuyée ou assurée.
// Usage : node outils/marquage_inevitable.js [--ecrire]   (--ecrire : validation/ETUDE-MARQUAGE-INEVITABLE.md)
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), C = require('./corpus.js');
const nom = K.nom, niv = f => K.niveaux(f), act = f => niv(f).filter(v => v === 1).length, mod = x => ((x - 1) % 16 + 16) % 16 + 1, fr = f => (f - 1) % 4;
const NIV = ['Feu', 'Air', 'Eau', 'Terre'], FONCTIONS = ['équipe', 'ressources', 'rythme', 'défense', 'attaque', 'incidents'];
const ROLES = [['le pôle', 0], ['son front direct', 4], ['son miroir', 8], ['la quatrième figure de son front', 12], ['son protecteur', -6], ['son antagoniste', -3]];
const MIG = ['même front', 'front prédateur', 'front protecteur', 'front proie'];
const fonctionDe = h => h <= 12 ? FONCTIONS[(h - 1) % 6] : h <= 14 ? 'témoins' : h === 15 ? 'juge' : 'juge final';
const tranche = (k, a, b) => k <= a ? (a === 0 ? '0' : '0-' + a) : k >= b ? b + '-4' : String(k);
const pc = (a, b) => b ? Math.round(100 * a / b) + ' %' : '—';

// ---------- 1) les pôles des matchs joués ----------
const POLES = [];
C.matchs().forEach(d => {
  const L = M.lire(d.m), b = L.theme.bases, H = M.hierarchie(L), dec = M.verdict(L).decision, V = dec.resultat, comb = M.lectureCombinaison(L, [3, 7, 11]);
  const equipes = d.nom.indexOf('–') > 0 ? d.nom.split('–').map(x => x.trim()) : null;
  ['R1', 'R7'].forEach((p, s) => {
    const q = s ? 'R1' : 'R7';
    POLES.push({ d, L, b, r: h => L.resu(h), p, s, q, hp: L[p].maison, fp: L[p].figure, hq: L[q].maison, fq: L[q].figure, H: H[p], V, dec, comb,
      equipe: equipes ? equipes[s] : 'équipe ' + (s + 1), buts: d.sc[s], marque: d.sc[s] > 0, dev: d.lot === 'dev' });
  });
});
const N = POLES.length;

// ---------- 2) les lectures de l'onglet ÉTUDE ----------
const LECT = [], lect = (fam, cle, fn) => LECT.push({ fam, cle, fn });
const MESURES = [
  ['actifs de la base', (c, h) => tranche(act(c.b[h]), 1, 3)],
  ...NIV.map((n, l) => [n + ' de la base', (c, h) => niv(c.b[h])[l] === 1 ? 'actif' : 'passif']),
  ['Eau de la résultante', (c, h) => h === 16 ? null : niv(c.r(h))[2] === 2 ? 'saturée' : 'ouverte'],
  ['Terre de la résultante', (c, h) => h === 16 ? null : niv(c.r(h))[3] === 2 ? 'saturée' : 'ouverte'],
  ['accord avec la figure de repos', (c, h) => tranche([0, 1, 2, 3].filter(l => niv(c.b[h])[l] === niv(h)[l]).length, 1, 3)],
  ['figure chez elle', (c, h) => c.b[h] === h ? 'oui' : 'non'],
];
const maisonA = (c, adverse, k) => ((adverse ? 1 - c.s : c.s) * 6) + k + 1, maisonB = (c, adverse, k) => mod((adverse ? c.hq : c.hp) + k);
const FONCTIONS_LUES = [...FONCTIONS.map((f, k) => [false, k, f + ' de son équipe']), [true, 3, 'défense adverse'], [true, 4, 'attaque adverse']];
[['A', maisonA], ['B', maisonB]].forEach(([lec, maison]) => FONCTIONS_LUES.forEach(([adv, k, f]) => MESURES.forEach(([m, fn]) =>
  lect('Fonctions des maisons', 'lecture ' + lec + ' · ' + f + ' (M' + (lec === 'A' ? maisonA({ s: 0 }, adv, k) + '/M' + maisonA({ s: 1 }, adv, k) : 'pôle + ' + (adv ? 'k adverse' : k)) + ') · ' + m, c => fn(c, maison(c, adv, k))))));
// Fixe × mobile
const cote = c => { const h = c.hp; return h <= 12 ? (Math.floor((h - 1) / 6) === c.s ? 'maisons de son équipe' : 'maisons de l\'équipe adverse') : 'témoins et juges'; };
lect('Fixe × mobile', 'fonction sous la maison du pôle', c => fonctionDe(c.hp));
lect('Fixe × mobile', 'côté de la maison du pôle', cote);
lect('Fixe × mobile', 'classe de position (R1 en M1–M6 : A, M7–M10 : B, M11–M12 : C, M13–M16 : D)', c => { const h = c.p === 'R1' ? c.hp : c.hq; return h <= 6 ? 'A' : h <= 10 ? 'B' : h <= 12 ? 'C' : 'D'; });
lect('Fixe × mobile', 'pôle chez lui', c => c.fp === c.hp ? 'oui' : 'non');
[['A', maisonA], ['B', maisonB]].forEach(([lec, maison]) => ROLES.forEach(([role, dec]) => [[false, 4, 'l\'attaque de son équipe'], [false, 3, 'la défense de son équipe'], [true, 3, 'la défense adverse'], [true, 4, 'l\'attaque adverse']].forEach(([adv, k, f]) =>
  lect('Fixe × mobile', 'lecture ' + lec + ' · ' + role + ' posé en base dans ' + f, c => c.b[maison(c, adv, k)] === mod(c.fp + dec) ? 'oui' : 'non'))));
// Fronts
const colonne = z => [z + 1, z + 5, z + 9, z + 13];
[['du front de sa figure', c => fr(c.fp)], ['du front de sa maison', c => fr(c.hp)]].forEach(([q, zf]) => {
  lect('Fronts', 'colonne ' + q + ' · figures du même front que le pôle', c => tranche(colonne(zf(c)).filter(h => fr(c.b[h]) === fr(c.fp)).length, 0, 2));
  lect('Fronts', 'colonne ' + q + ' · Terre active en base', c => tranche(colonne(zf(c)).filter(h => niv(c.b[h])[3] === 1).length, 1, 3));
  lect('Fronts', 'colonne ' + q + ' · Terre saturée en résultante', c => tranche(colonne(zf(c)).filter(h => niv(h === 16 ? c.b[h] : c.r(h))[3] === 2).length, 1, 3));
  lect('Fronts', 'colonne ' + q + ' · Eau saturée en résultante', c => tranche(colonne(zf(c)).filter(h => niv(h === 16 ? c.b[h] : c.r(h))[2] === 2).length, 1, 3));
});
lect('Fronts', 'front de la figure du pôle', c => 'ABCD'[fr(c.fp)]);
// Rotation
lect('Rotation', 'lien des deux pôles (R1 + R7) · actifs', c => tranche(act(K.additionner(c.fp, c.fq)), 1, 3));
lect('Rotation', 'front adverse vu du pôle', c => MIG[((fr(c.fq) - fr(c.fp)) % 4 + 4) % 4]);
lect('Rotation', 'pôles de même figure', c => c.fp === c.fq ? 'oui' : 'non');

// Lecture complète (13), cadre mobile (Rk = maison R1 + k − 1, comme R7 = R1 + 6) et cadre fixe (Rk = Mk) : domination de chaque fonction (actifs),
// faveur du juge R15, du juge final R16 et des témoins R13 + R14 (ressemblance au pôle et à l'adversaire), score global S, et croisement de l'attaque du
// pôle avec la défense adverse (R5 contre R10, R11 contre R4)
const ress = (f, g) => [0, 1, 2, 3].filter(l => niv(f)[l] === niv(g)[l]).length, signe = x => x > 0 ? 1 : x < 0 ? -1 : 0;
const accordRepos = (c, h) => ress(c.b[h], h);
[['mobile', (c, k) => mod(c.L.R1.maison + k - 1)], ['fixe', (c, k) => k]].forEach(([cadre, Rk]) => {
  const propre = (c, k) => Rk(c, c.s ? k + 6 : k), adverse = (c, k) => Rk(c, c.s ? k : k + 6);
  const D = (c, k) => signe(act(c.b[propre(c, k)]) - act(c.b[adverse(c, k)]));
  const faveur = (c, f) => signe(ress(f, c.fp) - ress(f, c.fq));
  const J15 = c => faveur(c, c.b[Rk(c, 15)]), J16 = c => faveur(c, c.b[Rk(c, 16)]), W = c => faveur(c, K.additionner(c.b[Rk(c, 13)], c.b[Rk(c, 14)]));
  const TXT = { 1: 'le pôle', 0: 'égalité', '-1': 'l\'adversaire' };
  FONCTIONS.forEach((f, i) => lect('Lecture complète', 'cadre ' + cadre + ' · qui domine la fonction « ' + f + ' » (actifs)', c => TXT[D(c, i + 1)]));
  lect('Lecture complète', 'cadre ' + cadre + ' · le juge (R15) favorise', c => TXT[J15(c)]);
  lect('Lecture complète', 'cadre ' + cadre + ' · le juge final (R16) favorise', c => TXT[J16(c)]);
  lect('Lecture complète', 'cadre ' + cadre + ' · les témoins (R13 + R14) favorisent', c => TXT[W(c)]);
  lect('Lecture complète', 'cadre ' + cadre + ' · score global S du point de vue du pôle', c => { const S = [1, 2, 3, 4, 5, 6].reduce((t, k) => t + D(c, k), 0) + J15(c) + J16(c); return S > 0 ? 'pour le pôle' : S < 0 ? 'contre le pôle' : 'nul'; });
  lect('Lecture complète', 'cadre ' + cadre + ' · attaque du pôle contre défense adverse (actifs)', c => ({ 1: 'attaque plus active', 0: 'égalité', '-1': 'défense plus active' })[signe(act(c.b[propre(c, 5)]) - act(c.b[adverse(c, 4)]))]);
  lect('Lecture complète', 'cadre ' + cadre + ' · attaque du pôle contre défense adverse (accord avec le repos)', c => ({ 1: 'attaque plus en accord', 0: 'égalité', '-1': 'défense plus en accord' })[signe(accordRepos(c, propre(c, 5)) - accordRepos(c, adverse(c, 4)))]);
});
// Boucles et canaux (3) et Accouplement (4) : la boucle de la maison du pôle (impaire ou paire), sa partie (M1–M8 ou M9–M16), et le canal du niveau propre
// du front du pôle (A Feu, B Air, C Eau, D Terre) lu sur les 4 maisons de cette partie ; somme des deux parties de ce canal
const partie = (c, deuxieme) => { const pair = c.hp % 2 === 0, d = deuxieme ? 8 : 0; return [1, 3, 5, 7].map(h => h + d + (pair ? 1 : 0)); };
const canal = (c, H) => H.filter(h => niv(c.b[h])[fr(c.fp)] === 1).length;
lect('Boucles et canaux', 'canal du niveau propre du front du pôle, dans la partie de sa maison · actifs', c => tranche(canal(c, partie(c, c.hp > 8)), 1, 3));
lect('Boucles et canaux', 'canal du niveau propre du front du pôle, dans l\'autre partie · actifs', c => tranche(canal(c, partie(c, c.hp <= 8)), 1, 3));
lect('Boucles et canaux', 'somme des deux parties de ce canal · actifs', c => { const A = partie(c, false), B = partie(c, true); return tranche(A.filter((h, i) => niv(c.b[h])[fr(c.fp)] !== niv(c.b[B[i]])[fr(c.fp)]).length, 1, 3); });
// Gros écarts (14), Carré royal (15), Équilibre (1), Filiation (10) : lectures du thème entier
lect('Gros écarts et carré royal', 'Puella posée en base dans le thème', c => c.b.slice(1, 17).indexOf(14) >= 0 ? 'oui' : 'non');
lect('Gros écarts et carré royal', 'Puella dans le carré royal (M1, M4, M10, M14)', c => [1, 4, 10, 14].some(h => c.b[h] === 14) ? 'oui' : 'non');
lect('Gros écarts et carré royal', 'Carcer en M10 ou Puella en M14 (repos du carré)', c => c.b[10] === 10 || c.b[14] === 14 ? 'oui' : 'non');
lect('Équilibre et filiation', 'équilibre des deux parties (base + résultante)', c => M.equilibre(c.L).equilibre ? 'oui' : 'non');
lect('Équilibre et filiation', 'maisons qui portent leur propre figure', c => { let n = 0; for (let h = 1; h <= 16; h++) if (c.b[h] === h) n++; return n >= 2 ? '2 ou plus' : String(n); });
lect('Équilibre et filiation', 'maisons de son équipe (lecture A) qui portent leur propre figure', c => { let n = 0; for (let k = 1; k <= 6; k++) { const h = c.s * 6 + k; if (c.b[h] === h) n++; } return n ? '1 ou plus' : '0'; });

// ce que le moteur dit déjà (partenaires des croisements) et le côté
const MOTEUR = [
  ['le moteur annonce « marque »', c => !!c.H.marque],
  ['marque imposé par la victoire', c => !!c.H.marque && !!c.H.impose],
  ['M3+M7+M11 désigne le pôle seul', c => c.comb.designeSeul === c.p],
  ['victoire du pôle annoncée', c => c.V === (c.p === 'R1' ? '1' : '2')],
  ['côté R1 (domicile)', c => c.p === 'R1'],
];
// les qualificatifs de la victoire (verdict du moteur), lus pour le vainqueur annoncé : un vainqueur dont la victoire tient a forcément marqué
const gagne = c => c.V === (c.p === 'R1' ? '1' : '2'), nette = c => c.dec.force === 'nette', appuyee = c => !!c.dec.appuyee, assuree = c => !!c.dec.assuree;
const QUALIF = [
  ['vainqueur annoncé, toutes victoires', c => gagne(c)],
  ['vainqueur d\'une victoire nette', c => gagne(c) && nette(c)],
  ['vainqueur d\'une victoire appuyée (Populus en M15)', c => gagne(c) && appuyee(c)],
  ['vainqueur d\'une victoire assurée', c => gagne(c) && assuree(c)],
  ['vainqueur d\'une victoire appuyée ou assurée', c => gagne(c) && (appuyee(c) || assuree(c))],
  ['vainqueur d\'une victoire nette, appuyée ou assurée', c => gagne(c) && (nette(c) || appuyee(c) || assuree(c))],
  ['vainqueur des autres victoires (ni nette, ni appuyée, ni assurée)', c => gagne(c) && !nette(c) && !appuyee(c) && !assuree(c)],
];
const INEVITABLE = QUALIF[5];
// loi hypergéométrique : probabilité que n vainqueurs pris au hasard parmi N (dont E n'ont pas marqué) comptent e échecs ou moins
const LF = [0]; for (let i = 1; i <= 2 * 568; i++) LF[i] = LF[i - 1] + Math.log(i);
const lC = (n, k) => k < 0 || k > n ? -Infinity : LF[n] - LF[k] - LF[n - k];
const hyperBas = (N, E, n, e) => { let s = 0; for (let x = 0; x <= e; x++) s += Math.exp(lC(E, x) + lC(N - E, n - x) - lC(N, n)); return Math.min(1, s); };

// ---------- 3) les conditions : lecture = valeur, seule ou avec un signal du moteur ----------
const VAL = LECT.map(l => POLES.map(c => { const v = l.fn(c); return v === null || v === undefined ? null : String(v); }));
const CONDS = [];
LECT.forEach((l, i) => { const vs = [...new Set(VAL[i].filter(v => v !== null))].sort(); if (vs.length < 2) return;
  vs.forEach(v => { const I = []; VAL[i].forEach((x, j) => { if (x === v) I.push(j); }); CONDS.push({ fam: l.fam, txt: l.cle + ' : ' + v, I, avec: null });
    MOTEUR.forEach(([t, f]) => CONDS.push({ fam: l.fam, txt: l.cle + ' : ' + v, I: I.filter(j => f(POLES[j])), avec: t })); }); });
const Y = POLES.map(c => c.marque ? 1 : 0), DEV = POLES.map(c => c.dev);
const compter = (I, y) => { let a = 0, n = 0, a2 = 0, n2 = 0; I.forEach(j => { if (DEV[j]) { n++; a += y[j]; } else { n2++; a2 += y[j]; } }); return { a, n, a2, n2 }; };
const SEUIL = 0.9, MIN = 15, passe = k => k.n >= MIN && k.n2 >= MIN && k.a >= SEUIL * k.n && k.a2 >= SEUIL * k.n2;
CONDS.forEach(c => { c.k = compter(c.I, Y); c.ok = passe(c.k); });
const retenues = CONDS.filter(c => c.ok);
// une condition dont les pôles sont exactement ceux d'une autre déjà retenue n'est pas répétée
const vus = new Set(), uniques = retenues.sort((x, y) => (y.k.a2 + y.k.a) / (y.k.n2 + y.k.n) - (x.k.a2 + x.k.a) / (x.k.n2 + x.k.n) || (y.k.n + y.k.n2) - (x.k.n + x.k.n2)).filter(c => { const s = c.I.join(','); if (vus.has(s)) return false; vus.add(s); return true; });

// familles : la lecture seule, ou avec un des signaux du moteur (ou le côté R1)
const FAMILLES = [null, ...MOTEUR.map(x => x[0])], signal = fam => fam ? MOTEUR.find(x => x[0] === fam)[1] : null;
const uniquesDe = (L, y) => { const vu = new Set(); let n = 0; L.forEach(c => { if (passe(y ? compter(c.I, y) : c.k)) { const s = c.I.join(','); if (!vu.has(s)) { vu.add(s); n++; } } }); return n; };
// jugement honnête : conditions trouvées sur le lot dev seul (au moins 9 sur 10, au moins MIN pôles), jugées ensemble sur les matchs suivants
// seuil sur dev : au moins 9 sur 10 et au moins 5 points au-dessus de la part de la famille sur dev (sinon, dans une famille déjà à 90 %, presque tout passe)
const SEUIL_DEV = {}; FAMILLES.forEach(fam => { const f = signal(fam); let a = 0, n = 0; POLES.forEach((c, j) => { if (DEV[j] && (!f || f(c))) { n++; a += Y[j]; } });
  SEUIL_DEV[fam || 'seule'] = { base: { a, n }, seuil: Math.max(SEUIL, a / n + 0.05) }; });
const surDev = (k, fam) => k.n >= MIN && k.a >= SEUIL_DEV[fam || 'seule'].seuil * k.n;
const honnete = (fam, y) => { const D = CONDS.filter(c => c.avec === fam && surDev(y ? compter(c.I, y) : c.k, fam));
  const tiennent = D.filter(c => { const k = y ? compter(c.I, y) : c.k; return k.n2 >= MIN && k.a2 >= SEUIL * k.n2; }).length;
  return { trouvees: D.length, tiennent }; };
// hasard : marquages redistribués au hasard entre les pôles du même lot (dev / suite), du même côté et, pour une famille croisée, de même signal du moteur
// (le signal garde ainsi son propre effet ; seul l'apport de la lecture de l'onglet ÉTUDE est mis à l'épreuve)
let g = 11; const alea = () => { g = (g * 1103515245 + 12345) % 2147483648; return g / 2147483648; };
const T = 200, HASARD = {};
FAMILLES.forEach(fam => { const f = signal(fam), groupes = {}; POLES.forEach((c, j) => { const k = (c.dev ? 'd' : 's') + c.s + (f ? (f(c) ? '+' : '-') : ''); (groupes[k] = groupes[k] || []).push(j); });
  const L = CONDS.filter(c => c.avec === fam), n = [], ti = [];
  for (let t = 0; t < T; t++) { const y = Y.slice(); Object.values(groupes).forEach(G => { const v = G.map(j => Y[j]); for (let i = v.length - 1; i > 0; i--) { const k = Math.floor(alea() * (i + 1)); [v[i], v[k]] = [v[k], v[i]]; } G.forEach((j, i) => { y[j] = v[i]; }); });
    n.push(uniquesDe(L, y)); ti.push(honnete(fam, y).tiennent); }
  HASARD[fam || 'seule'] = { n, ti }; });

module.exports = { POLES, CONDS, uniques, MOTEUR, QUALIF, INEVITABLE, honnete };
if (require.main !== module) return;

// ---------- 4) le document ----------
const out = [], dire = s => out.push(s), f2 = (a, n) => a + ' sur ' + n + ' (' + pc(a, n) + ')';
const base = { tous: compter(POLES.map((c, j) => j), Y) }, cote1 = compter(POLES.map((c, j) => j).filter(j => POLES[j].s === 0), Y), cote7 = compter(POLES.map((c, j) => j).filter(j => POLES[j].s === 1), Y);
dire('# Marquage inévitable d\'un pôle, cherché dans l\'onglet ÉTUDE (2026-12-11)\n');
dire('Propriétaire : « Maintenant passe dans la fenêtre étude, fouille dedans pour renforcer le marquage inévitable d\'un pôle, tout en te référant dans l\'archive pour celle qui marque ».\n');
dire('Outil : `node outils/marquage_inevitable.js --ecrire`. Étude seulement : le verdict et les annonces de marquage ne changent pas. Matchs joués (S13) : ' + (N / 2) + ', soit ' + N + ' pôles. Un pôle marque quand son équipe a marqué au moins un but (R1 = équipe 1, R7 = équipe 2).\n');
dire('- **Part des pôles qui marquent :** ' + f2(base.tous.a + base.tous.a2, N) + ' ; R1 ' + f2(cote1.a + cote1.a2, cote1.n + cote1.n2) + ', R7 ' + f2(cote7.a + cote7.a2, cote7.n + cote7.n2) + '.');
dire('- **Règle posée avant les chiffres :** une lecture donne un marquage inévitable si le pôle marque au moins 9 fois sur 10 sur le lot dev (au moins ' + MIN + ' pôles) et au moins 9 fois sur 10 sur les matchs joués ensuite (jv, nouveau, après ; au moins ' + MIN + ' pôles). C\'est la définition des actions inévitables de l\'archive (`outils/liste_archive.js`).\n');

dire('## 1. Ce que le moteur dit déjà\n');
dire('| Annonce du moteur | dev | matchs suivants | Tous |');
dire('|---|---|---|---|');
MOTEUR.slice(0, 4).forEach(([t, f]) => { const k = compter(POLES.map((c, j) => j).filter(j => f(POLES[j])), Y); dire('| ' + t + ' | ' + f2(k.a, k.n) + ' | ' + f2(k.a2, k.n2) + ' | ' + f2(k.a + k.a2, k.n + k.n2) + ' |'); });
{ const k = compter(POLES.map((c, j) => j).filter(j => MOTEUR[0][1](POLES[j]) && MOTEUR[2][1](POLES[j])), Y); dire('| M3+M7+M11 désigne le pôle seul et le moteur annonce « marque » (action inévitable de l\'archive jusqu\'au 28/11) | ' + f2(k.a, k.n) + ' | ' + f2(k.a2, k.n2) + ' | ' + f2(k.a + k.a2, k.n + k.n2) + ' |'); }
dire('\nAucune de ces annonces de marquage n\'atteint 9 sur 10 sur les deux parties.\n');
dire('Le verdict qualifie aussi la victoire. Lus pour le vainqueur annoncé (un vainqueur dont la victoire tient a forcément marqué) :\n');
const IW = POLES.map((c, j) => j).filter(j => gagne(POLES[j])), EW = IW.filter(j => !Y[j]).length, fmtP = x => x < 0.001 ? '< 0,001' : '= ' + x.toFixed(3).replace('.', ',');
dire('| Vainqueur annoncé | dev | matchs suivants | Tous | 9 sur 10 sur les deux parties | Hasard parmi les ' + IW.length + ' vainqueurs annoncés |');
dire('|---|---|---|---|---|---|');
const QK = QUALIF.map(([t, f], i) => { const I = IW.filter(j => f(POLES[j])), k = compter(I, Y), e = I.length - k.a - k.a2, pH = i > 0 && i < QUALIF.length - 1 ? hyperBas(IW.length, EW, I.length, e) : null;
  dire('| ' + t + ' | ' + f2(k.a, k.n) + ' | ' + f2(k.a2, k.n2) + ' | ' + f2(k.a + k.a2, k.n + k.n2) + ' | ' + (passe(k) ? '**oui**' : 'non') + ' | ' + (pH === null ? '—' : 'p ' + fmtP(pH)) + ' |'); return { t, I, k, e, pH }; });
const QI = QK[QUALIF.indexOf(INEVITABLE)], QN = QK[1];
dire('\nHasard : probabilité que le même nombre de vainqueurs, pris au hasard parmi les ' + IW.length + ' vainqueurs annoncés (dont ' + EW + ' n\'ont pas marqué), compte aussi peu d\'équipes sans but (loi hypergéométrique ; ' + (QUALIF.length - 2) + ' qualificatifs essayés, emboîtés).\n');
dire('Par lot, le ' + INEVITABLE[0] + ' :\n');
dire('| Lot | Pôles | Ont marqué |');
dire('|---|---|---|');
const LOTS = [['dev', 'dev (126 premiers matchs)'], ['jv', 'jamais vus (26/11 au 28/11)'], ['nouveau', 'nouveau (joués du 28/11 au 4/12, et un score donné le 6/12)'], ['apres', 'après (score arrivé après le dernier changement des règles, 11/12)']];
LOTS.forEach(([l, t]) => { const I = QI.I.filter(j => POLES[j].d.lot === l), a = I.filter(j => Y[j]).length; dire('| ' + t + ' | ' + I.length + ' | ' + (I.length ? f2(a, I.length) : '—') + ' |'); });
dire('\nD\'où viennent ces qualificatifs :\n');
dire('- **Victoire nette :** score de victoire d\'au moins 2 dans le sens de la décision et au moins un arrêt, jamais sur une égalité. Définie le 2026-11-25, avant les matchs jamais vus ; les règles de la décision ont changé depuis.');
dire('- **Victoire appuyée :** Populus en M15 (les témoins M13 et M14 sont identiques). Proposée le 2026-12-05, trouvée sur les trois lots joués alors (dev, jamais vus, nouveau).');
dire('- **Victoire assurée :** ses deux cas, la victoire appuyée sans thème dérivé qui annonce le perdant, et la victoire nette du pôle attaqué. Posée le 2026-12-05, trouvée sur les lots dev et jamais vus.');
dire('- Seule la victoire nette a été posée avant les matchs suivants ; pour l\'appuyée et l\'assurée, les deux parties montrent que le marquage tient partout, sans épreuve à l\'aveugle.\n');

dire('## 2. Les lectures de l\'onglet ÉTUDE\n');
const parFam = {}; LECT.forEach(l => { parFam[l.fam] = (parFam[l.fam] || 0) + 1; });
dire('Lectures posées avant les chiffres, d\'après les sous-onglets : ' + Object.entries(parFam).map(([f, n]) => f + ' ' + n).join(', ') + ' (' + LECT.length + ' lectures). Chaque valeur d\'une lecture est essayée seule, puis avec chacun des signaux du § 1 et avec le côté R1 : ' + CONDS.length + ' conditions.\n');

dire('## 3. Trouvées sur le lot dev, jugées sur les matchs suivants\n');
dire('Pour chaque famille, les conditions qui tiennent sur le lot dev seul au moins 9 fois sur 10 et au moins 5 points au-dessus de la part de leur famille sur dev (au moins ' + MIN + ' pôles), puis celles d\'entre elles qui tiennent encore au moins 9 fois sur 10 sur les matchs suivants (au moins ' + MIN + ' pôles), qui n\'ont pas servi à les choisir. Le hasard redistribue les marquages entre pôles du même lot, du même côté et de même signal du moteur (' + T + ' tirages) : il dit combien de conditions tiendraient sans lecture de l\'onglet ÉTUDE.\n');
dire('| Famille | Part de la famille sur dev | Seuil sur dev | Trouvées sur dev | Tiennent 9 sur 10 ensuite | Hasard : tiennent en moyenne | tirages qui en donnent autant ou plus |');
dire('|---|---|---|---|---|---|---|');
const HON = {};
FAMILLES.forEach(fam => { const h = honnete(fam), k = fam || 'seule', H = HASARD[k].ti, sd = SEUIL_DEV[k], Hz = H.filter(x => x >= h.tiennent).length; HON[k] = { h, p: Hz / T };
  dire('| ' + (fam ? 'avec « ' + fam + ' »' : 'lecture seule') + ' | ' + f2(sd.base.a, sd.base.n) + ' | ' + Math.round(100 * sd.seuil) + ' % | ' + h.trouvees + ' | ' + h.tiennent + ' | ' + (H.reduce((a, b) => a + b, 0) / T).toFixed(1).replace('.', ',') + ' | ' + Hz + ' sur ' + T + ' |'); });

dire('\n## 4. Les conditions qui tiennent 9 fois sur 10 sur les deux parties\n');
dire('Une condition qui retient exactement les mêmes pôles qu\'une autre n\'est pas répétée. Le hasard est tiré comme au § 3.\n');
dire('| Famille | Conditions | Hasard : en moyenne | 95 % des tirages | tirages qui en donnent autant ou plus |');
dire('|---|---|---|---|---|');
const P4 = {};
FAMILLES.forEach(fam => { const k = fam || 'seule', reel = uniques.filter(c => c.avec === fam).length, H = HASARD[k].n, mo = H.reduce((a, b) => a + b, 0) / T, t95 = H.slice().sort((a, b) => a - b)[Math.floor(0.95 * T)]; P4[k] = H.filter(x => x >= reel).length / T;
  dire('| ' + (fam ? 'avec « ' + fam + ' »' : 'lecture seule') + ' | ' + reel + ' | ' + mo.toFixed(1).replace('.', ',') + ' | ' + t95 + ' ou moins | ' + H.filter(x => x >= reel).length + ' sur ' + T + ' |'); });
dire('');
if (uniques.length) {
  dire('| Condition | Avec | dev | matchs suivants | Tous |');
  dire('|---|---|---|---|---|');
  uniques.slice(0, 40).forEach(c => dire('| ' + c.txt + ' | ' + (c.avec || '—') + ' | ' + f2(c.k.a, c.k.n) + ' | ' + f2(c.k.a2, c.k.n2) + ' | ' + f2(c.k.a + c.k.a2, c.k.n + c.k.n2) + ' |'));
  if (uniques.length > 40) dire('\n(' + (uniques.length - 40) + ' autres conditions, moins fréquentes ou moins sûres.)');
}

// 5) l'archive : l'équipe qui marque, pour le vainqueur d'une victoire nette, appuyée ou assurée
dire('\n## 5. Dans l\'archive : l\'équipe qui marque\n');
dire('Le ' + INEVITABLE[0] + ' a marqué ' + f2(QI.k.a + QI.k.a2, QI.I.length).replace(' sur ', ' fois sur ') + '. Match par match, dans l\'ordre de l\'archive :\n');
dire('| Match | Lot | Score | Pôle | Équipe | Victoire | A marqué |');
dire('|---|---|---|---|---|---|---|');
const LOT = { dev: 'dev', jv: 'jamais vus', nouveau: 'nouveau', apres: 'après' }, quals = x => [nette(x) ? 'nette' : null, appuyee(x) ? 'appuyée' : null, assuree(x) ? 'assurée' : null].filter(Boolean).join(', ');
const nomMatch = x => (x.d.date ? x.d.date + ' · ' : '') + x.d.m.join('-') + (x.d.nom.replace(/·/g, '-') === x.d.m.join('-') ? '' : ' · ' + x.d.nom);
QI.I.forEach(j => { const x = POLES[j]; dire('| ' + nomMatch(x) + ' | ' + LOT[x.d.lot] + ' | ' + x.d.sc.join('-') + ' | ' + x.p + ' | ' + x.equipe + ' | ' + quals(x) + ' | ' + (x.marque ? '✓ ' + x.buts : '**✗ 0**') + ' |'); });

dire('\n## 6. Conclusion\n');
const signif = FAMILLES.filter(fam => { const k = fam || 'seule'; return HON[k].p < 0.05 || P4[k] < 0.05; });
dire(signif.length ? '- **Onglet ÉTUDE :** ses ' + LECT.length + ' lectures dépassent le hasard seulement ' + signif.map(fam => fam ? 'avec « ' + fam + ' »' : 'seules').join(', ') + ' (§ 3 et § 4).'
  : '- **Onglet ÉTUDE :** ses ' + LECT.length + ' lectures, seules ou avec les annonces du moteur, ne renforcent pas le marquage au-delà du hasard (§ 3 et § 4).');
dire('- **Archive :** le marquage inévitable est déjà dans le verdict. Le ' + INEVITABLE[0] + ' a marqué ' + f2(QI.k.a, QI.k.n) + ' sur le lot dev et ' + f2(QI.k.a2, QI.k.n2) + ' sur les matchs suivants' + (passe(QI.k) ? ', soit au moins 9 fois sur 10 sur les deux parties' : '') + ' (hasard parmi les vainqueurs annoncés : p ' + fmtP(QI.pH) + ').');
dire('- La victoire nette, posée avant les matchs suivants, y tient ' + f2(QN.k.a2, QN.k.n2) + '.');
const echecs = QI.I.filter(j => !Y[j]).map(j => POLES[j]);
const zero = echecs.filter(x => x.d.sc[0] === 0 && x.d.sc[1] === 0).length;
dire('- ' + (echecs.length ? 'Équipes sans but malgré ce qualificatif : ' + echecs.map(x => x.equipe + ' (' + x.d.nom + ', ' + x.d.sc.join('-') + ', victoire ' + quals(x) + ')').join(' ; ') + '.' + (zero ? ' ' + (zero === echecs.length ? 'Tous ces matchs' : zero + ' de ces ' + echecs.length + ' matchs') + ' ont fini 0-0.' : '') : 'Aucune équipe sans but avec ce qualificatif.'));
dire('- Le marquage du vainqueur suit sa victoire : ce n\'est pas une nouvelle règle, c\'est le bilan de l\'archive pour ces victoires.');
dire('- **Réponse du propriétaire (2026-12-11) : « Oui ».** Le moteur affiche « marquage inévitable » dans la fiabilité du marquage de ce vainqueur, avec son bilan sur les matchs joués (`hierarchie` → `fiabilite.inevitable`, chiffres `MARQUE_INEVITABLE_OBS`), en observation ; l\'annonce et le verdict ne changent pas.');

const texte = out.join('\n') + '\n';
if (process.argv.includes('--ecrire')) { fs.writeFileSync(path.join(R, 'validation/ETUDE-MARQUAGE-INEVITABLE.md'), texte); console.log('validation/ETUDE-MARQUAGE-INEVITABLE.md écrit'); } else console.log(texte);
