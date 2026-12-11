/* koun — recherche « le front de chaque pôle et le marquage » (propriétaire, 2026-12-11 : « Dans etude au niveau des front etudie pour booster la
   recherche », après l'étude de l'incapacité de marquage et de sa vérification).
   Module partagé : outils/etude_fronts_poles.js (Node, écrit validation/ETUDE-FRONTS-POLES.md) et l'onglet ▦ ÉTUDE de MILLIONS (sous-onglet 5 · Fronts,
   recopié dans 1.html par outils/millions_etude.py) font le même calcul avec ce même code. Descriptif : ne touche ni au verdict ni aux annonces.

   LECTURES POSÉES AVANT LES CHIFFRES (2026-12-11, validation/PROTOCOLE.md ; registre FRONTS-POLES-2026-12-11).
   Unité : un pôle d'un match joué (S13 ; R1 = équipe 1, R7 = équipe 2). Il « marque » quand son équipe a marqué au moins un but.
   Le front du pôle, de figure f, est sa croix : f (haut), front direct f + 4 (droite), miroir f + 8 (bas), quatrième f + 12 (gauche) ; les quatre ont la
   même lettre de front (A = 1, 5, 9, 13 · B = 2, 6, 10, 14 · C = 3, 7, 11, 15 · D = 4, 8, 12, 16). « En base » = posée en base dans au moins une des 16
   maisons ; « en résultante » = résultante d'une des maisons M1 à M15 (en M16, la résultante est la base).
     fd      front direct en base : oui / non
     mi      miroir en base : oui / non
     q4      quatrième en base : oui / non
     rep     figure du pôle reproduite, en base dans une autre maison que la sienne : oui / non
     n3      nombre des trois autres figures du front en base : 0 / 1 / 2 / 3
     inc     incapacité de marquage (front direct et miroir absents des bases ; règle du 2026-12-11) : oui / non
     vol     maisons dont la base est une figure du front du pôle (la sienne comprise) : ≤ 2 / 3 / 4 / 5 / ≥ 6
     r3      nombre des trois autres figures du front en résultante : 0 / 1 / 2 / 3
     br3     nombre des trois autres figures du front en base ou en résultante : 0 / 1 / 2 / 3
     v3      thème de vérification (mères M1, M4, M7, M10 ; le pôle y garde sa maison, figure g) : nombre des trois autres figures du front de g en base : 0 à 3
     lien    fronts des deux pôles : même front / le pôle attaque / fronts binômes / le pôle est attaqué (sens du moteur, volumeFronts)
     lettre  front de la figure du pôle : A / B / C / D
     mfront  front de la maison du pôle : A (M1, M5, M9, M13) / B (M2, M6, M10, M14) / C (M3, M7, M11, M15) / D (M4, M8, M12, M16)
   Essais : chaque valeur contre toutes les autres (une seule pour une lecture oui / non). Famille 1 : les 568 pôles (38 essais). Famille 2 : les pôles
   touchés par l'incapacité (sans fd, mi, inc, n3, qui y sont fixés ou redisent q4 : 31 essais), pour séparer ceux qui ne marquent pas des autres.
   Statistique : part qui marque, intervalle de Wilson à 95 %, test exact de Fisher bilatéral (la valeur contre les autres), correction de Holm dans
   chaque famille. Moitiés : lot dev (126 premiers matchs) et matchs suivants (jv, nouveau, après).
   Statut d'un essai : « signal » si p de Holm < 0,05 ; « piste » si p < 0,05, même sens de l'écart dans les deux moitiés, et au moins 15 pôles dans la
   valeur pour chaque moitié ; sinon rien. Une piste n'est qu'une idée à poser avant les chiffres sur les matchs à venir : elle ne décide rien. */
(function (root, fabrique) { var E = fabrique(); if (typeof module !== 'undefined' && module.exports) module.exports = E; else root.KOUN_FRONTS_POLES = E; })(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';
  function mod(n) { return ((n - 1) % 16 + 16) % 16 + 1; }
  var LECTURES = [
    { id: 'fd', titre: 'front direct (f + 4) en base', valeurs: ['oui', 'non'], binaire: true },
    { id: 'mi', titre: 'miroir (f + 8) en base', valeurs: ['oui', 'non'], binaire: true },
    { id: 'q4', titre: 'quatrième (f + 12) en base', valeurs: ['oui', 'non'], binaire: true },
    { id: 'rep', titre: 'figure du pôle reproduite (en base dans une autre maison)', valeurs: ['oui', 'non'], binaire: true },
    { id: 'n3', titre: 'trois autres figures du front : combien en base', valeurs: ['0', '1', '2', '3'] },
    { id: 'inc', titre: 'incapacité de marquage (front direct et miroir absents)', valeurs: ['oui', 'non'], binaire: true },
    { id: 'vol', titre: 'maisons qui portent en base une figure du front du pôle', valeurs: ['≤ 2', '3', '4', '5', '≥ 6'] },
    { id: 'r3', titre: 'trois autres figures du front : combien en résultante', valeurs: ['0', '1', '2', '3'] },
    { id: 'br3', titre: 'trois autres figures du front : combien en base ou en résultante', valeurs: ['0', '1', '2', '3'] },
    { id: 'v3', titre: 'vérification : trois autres figures du front du pôle, combien en base', valeurs: ['0', '1', '2', '3'] },
    { id: 'lien', titre: 'fronts des deux pôles', valeurs: ['même front', 'le pôle attaque', 'fronts binômes', 'le pôle est attaqué'] },
    { id: 'lettre', titre: 'front de la figure du pôle', valeurs: ['A', 'B', 'C', 'D'] },
    { id: 'mfront', titre: 'front de la maison du pôle', valeurs: ['A', 'B', 'C', 'D'] }
  ];
  var SANS_FAMILLE2 = { fd: 1, mi: 1, inc: 1, n3: 1 };
  function enBase(L, g) { for (var h = 1; h <= 16; h++) if (L.theme.bases[h] === g) return true; return false; }
  function enResultante(L, g) { for (var h = 1; h <= 15; h++) if (L.theme.resultantes[h] === g) return true; return false; }
  // Les valeurs des 13 lectures pour le pôle p du thème L (M : le moteur KOUN4).
  function lire(M, L, p) {
    var f = L[p].figure, h0 = L[p].maison, autres = [mod(f + 4), mod(f + 8), mod(f + 12)], front = [f].concat(autres), b = L.theme.bases, rep = false, vol = 0;
    for (var h = 1; h <= 16; h++) { if (h !== h0 && b[h] === f) rep = true; if (front.indexOf(b[h]) >= 0) vol++; }
    var nB = autres.filter(function (g) { return enBase(L, g); }).length, nR = autres.filter(function (g) { return enResultante(L, g); }).length,
      nBR = autres.filter(function (g) { return enBase(L, g) || enResultante(L, g); }).length;
    var LV = M.lire(M.themeVerification(L).meres), g = LV[p].figure, nV = [mod(g + 4), mod(g + 8), mod(g + 12)].filter(function (x) { return enBase(LV, x); }).length;
    var s = M.volumeFronts(L).sens, moi = p === 'R1' ? 'r1' : 'r7', lien = s === 'meme' ? 'même front' : s === 'binomes' ? 'fronts binômes' : s === moi ? 'le pôle attaque' : 'le pôle est attaqué';
    var oui = function (x) { return x ? 'oui' : 'non'; };
    return { fd: oui(enBase(L, autres[0])), mi: oui(enBase(L, autres[1])), q4: oui(enBase(L, autres[2])), rep: oui(rep), n3: String(nB),
      inc: oui(!enBase(L, autres[0]) && !enBase(L, autres[1])), vol: vol <= 2 ? '≤ 2' : vol >= 6 ? '≥ 6' : String(vol), r3: String(nR), br3: String(nBR), v3: String(nV),
      lien: lien, lettre: 'ABCD'[(f - 1) % 4], mfront: 'ABCD'[(h0 - 1) % 4] };
  }
  // Statistiques
  function wilson(k, n) { if (!n) return [0, 0]; var z = 1.96, q = k / n, d = 1 + z * z / n, c = q + z * z / (2 * n), e = z * Math.sqrt(q * (1 - q) / n + z * z / (4 * n * n)); return [(c - e) / d, (c + e) / d]; }
  var LF = [0]; function lf(n) { while (LF.length <= n) LF.push(LF[LF.length - 1] + Math.log(LF.length)); return LF[n]; }
  // test exact de Fisher bilatéral : a = marquent dans la valeur, b = ne marquent pas dans la valeur, c, d : les autres pôles
  function fisher(a, b, c, d) {
    var r1 = a + b, r2 = c + d, c1 = a + c, n = r1 + r2, lo = Math.max(0, c1 - r2), hi = Math.min(r1, c1);
    var pr = function (x) { return Math.exp(lf(r1) + lf(r2) + lf(c1) + lf(n - c1) - lf(n) - lf(x) - lf(r1 - x) - lf(c1 - x) - lf(r2 - c1 + x)); };
    var p0 = pr(a), s = 0; for (var x = lo; x <= hi; x++) { var q = pr(x); if (q <= p0 * (1 + 1e-9)) s += q; } return Math.min(1, s);
  }
  function holm(ps) { var o = ps.map(function (p, i) { return [p, i]; }).sort(function (x, y) { return x[0] - y[0]; }), m = ps.length, r = new Array(m), mx = 0;
    o.forEach(function (x, j) { mx = Math.max(mx, Math.min(1, (m - j) * x[0])); r[x[1]] = mx; }); return r; }
  // matchs : [{ m: [4 mères], sc: [buts 1, buts 2], lot, nom }]
  function etude(M, matchs) {
    var P = [];
    matchs.forEach(function (d) { var L = M.lire(d.m); ['R1', 'R7'].forEach(function (p, s) { P.push({ v: lire(M, L, p), marque: d.sc[s] > 0, dev: d.lot === 'dev', d: d, p: p }); }); });
    function famille(S, ids) {
      var E = [];
      LECTURES.forEach(function (Lc) { if (ids && !ids[Lc.id]) return; (Lc.binaire ? [Lc.valeurs[0]] : Lc.valeurs).forEach(function (val) {
        var dedans = S.filter(function (x) { return x.v[Lc.id] === val; }), hors = S.filter(function (x) { return x.v[Lc.id] !== val; });
        var k = dedans.filter(function (x) { return x.marque; }).length, n = dedans.length, kh = hors.filter(function (x) { return x.marque; }).length, nh = hors.length;
        var moitie = function (dv) { var a = dedans.filter(function (x) { return x.dev === dv; }), o = hors.filter(function (x) { return x.dev === dv; }), ka = a.filter(function (x) { return x.marque; }).length, ko = o.filter(function (x) { return x.marque; }).length;
          return { n: a.length, k: ka, part: a.length ? ka / a.length : null, autres: o.length ? ko / o.length : null }; };
        var dev = moitie(true), suiv = moitie(false), ecart = n && nh ? k / n - kh / nh : 0;
        var sens = function (m) { return m.part === null || m.autres === null ? 0 : Math.sign(m.part - m.autres); };
        E.push({ lecture: Lc.id, titre: Lc.titre, valeur: val, n: n, k: k, part: n ? k / n : null, wilson: wilson(k, n), nAutres: nh, kAutres: kh, partAutres: nh ? kh / nh : null, ecart: ecart,
          p: n && nh ? fisher(k, n - k, kh, nh - kh) : 1, dev: dev, suivants: suiv, memeSens: sens(dev) !== 0 && sens(dev) === sens(suiv) && sens(dev) === Math.sign(ecart) });
      }); });
      var H = holm(E.map(function (e) { return e.p; }));
      E.forEach(function (e, i) { e.holm = H[i]; e.statut = e.holm < 0.05 ? 'signal' : e.p < 0.05 && e.memeSens && e.dev.n >= 15 && e.suivants.n >= 15 ? 'piste' : ''; });
      var k = S.filter(function (x) { return x.marque; }).length;
      return { poles: S.length, marquent: k, essais: E, p05: E.filter(function (e) { return e.p < 0.05; }).length, attendus: Math.round(5 * E.length) / 100,
        signaux: E.filter(function (e) { return e.statut === 'signal'; }).length, pistes: E.filter(function (e) { return e.statut === 'piste'; }).length };
    }
    var ids2 = {}; LECTURES.forEach(function (Lc) { if (!SANS_FAMILLE2[Lc.id]) ids2[Lc.id] = 1; });
    var touches = P.filter(function (x) { return x.v.inc === 'oui'; });
    return { matchs: matchs.length, tous: famille(P, null), touches: famille(touches, ids2) };
  }
  return { LECTURES: LECTURES, lire: lire, etude: etude, wilson: wilson, fisher: fisher, holm: holm };
});
