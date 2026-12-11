/* koun — moteur 4 : le noyau, lu. Aucun verdict.
   Repose sur moteur3/noyau.js (structure exacte, démontrée sur les 65 536 thèmes). Le moteur lit : thème, résultantes, pôles, mode, présences,
   équilibre des deux parties (écarts vérifiés ; écart total nul dans 20 480 thèmes sur 65 536 seulement), validation FI-5. Il ne prédit rien : aucune règle de victoire n'est démontrée
   (voir moteur4/MOTEUR4.md). Une règle n'entre ici que prouvée. */
(function (root) {
  'use strict';
  var K = (typeof require !== 'undefined' && typeof module !== 'undefined') ? require('../moteur3/noyau.js') : root.KOUN_NOYAU;
  var mod = function (n) { return ((n - 1) % 16 + 16) % 16 + 1; };
  var pts = function (n) { return K.niveaux(n); };
  // RÉSULTANTES COMME LES BASES (propriétaire, 2026-12-06 ; en observation : voir lectureResultantes). Interrupteur : faux pour le verdict du moteur, vrai le temps
  // de la lecture des résultantes. presences(L, g) : les maisons où la figure g est présente pour un rôle (protecteur, arme, défense, figures de l'indice de victoire) —
  // en base ; avec l'interrupteur, aussi en résultante (M1–M15 ; la résultante Populus n'agit pas comme Populus : c'est la figure de base chez elle, dont l'énergie passe).
  var RESULTANTES_ROLES = false;
  function presences(L, g) { var b = L.theme.bases, r = L.theme.resultantes, l = []; for (var h = 1; h <= 16; h++) if (b[h] === g || (RESULTANTES_ROLES && h < 16 && g !== 16 && r[h] === g)) l.push(h); return l; }

  function lire(meres) {
    var T = K.construire(meres), b = T.bases, r = T.resultantes, P = K.poles(T);
    var base = function (h) { return b[h]; }, resu = function (h) { return h === 16 ? b[16] : r[h]; };
    var presentEn = function (f, h) { return b[h] === f || resu(h) === f; };
    var chezElle = function (f) { return presentEn(f, f); };
    var pole = function (p) { return { maison: p.maison, figure: p.figure, front: K.front(p.figure), n: p.figure }; };
    var R1 = pole(P.R1), R7 = pole(P.R7);
    var mode = R1.front === R7.front ? 'MEME_FRONT' : (R1.figure % 2 === R7.figure % 2 ? 'MEME_BOUCLE' : 'BOUCLES_DIFFERENTES');
    return { theme: T, R1: R1, R7: R7, mode: mode, chezElle: chezElle, base: base, resu: resu, lien: K.additionner(R1.figure, R7.figure) };
  }

  // Équilibre des deux parties : lignes à deux points (une ligne par maison, tour à tour Feu, Air, Eau, Terre) du côté P1 (M1-M4, M9, M10, M13, M15)
  // moins le côté P2 (M5-M8, M11, M12, M14, M16), en base (ecartBase) et en résultante (ecartRes) ; calcul vérifié sur les 65 536 thèmes (outils/tester_moteur4.js).
  // equilibre = écart total nul : 20 480 thèmes sur 65 536 (31 %), ce n'est pas un invariant. Indicatif : aucune règle du verdict ne le lit (validation/ETUDE-EQUILIBRE-FI5.md).
  function equilibre(L) {
    var X = [1, 2, 3, 4].map(function (h) { return [0, 1, 2, 3].map(function (l) { return pts(L.base(h))[l] === 1 ? 1 : 0; }); });
    var A = [X[0][0] ^ X[1][0], X[2][1] ^ X[3][1], X[0][2] ^ X[1][2] ^ X[2][2] ^ X[3][2], X[0][3] ^ X[1][3] ^ X[2][3] ^ X[3][0] ^ X[3][1] ^ X[3][2]];
    var B = [X[0][0] ^ X[0][1], X[1][2] ^ X[1][3], X[2][0] ^ X[2][1] ^ X[2][2] ^ X[2][3], X[1][3] ^ X[2][3] ^ X[3][0] ^ X[3][1] ^ X[3][2]];
    var rA = [1, 0, 1, 1], rB = [0, 0, 1, 0], s = function (v) { return v.reduce(function (a, c) { return a + c; }, 0); };
    var eb = s(B) - s(A), er = s(B.map(function (v, k) { return v ^ rB[k]; })) - s(A.map(function (v, k) { return v ^ rA[k]; })) + 2 * (X[2][2] - X[3][3]);
    return { ecartBase: eb, ecartRes: er, equilibre: eb + er === 0 };
  }
  // FI-5 : binôme de M1 en maison angulaire ; somme de l'axe angulaire présente (son emplacement est ignoré) ; somme 3-5-11-15 présente ; figure du jour présente (si jour donné).
  // Propriétaire, 2026-12-11 : « Le binôme de M1, pour la validation du thème, doit impérativement être en maison angulaire, c'est pour éviter les faux thèmes. »
  // Une maison angulaire (1, 4, 7, 10) doit le porter, en base ou en résultante ; 3-5-11-15 ne la remplace pas. Précision du propriétaire, même jour :
  // « exiger qu'il soit en maison angulaire par sa base ou résultantes » — c'est cette règle, inchangée.
  // criteres (2026-12-04, pour l'affichage) : pour chaque critère, la figure, ses maisons (base ou résultante) et celles qui sont dans l'axe angulaire ou en 3-5-11-15.
  // Propriétaire, 2026-12-04 : la présence est « plus adéquate en axe angulaire ou en 3-5-11-15 » pour la somme de l'axe angulaire, « dans cet axe-là ou axe
  // angulaire » pour la somme 3-5-11-15 (adequate) ; pour le binôme de M1, seule la maison angulaire compte (2026-12-11). La place adéquate est montrée ;
  // elle ne change pas la validation ci-dessus.
  var FIGURE_DU_JOUR = [[12], [16, 5], [1, 7], [11], [15, 3], [6, 3], [10, 8]], AXE_ANGULAIRE = [1, 4, 7, 10], AXE_3_5_11_15 = [3, 5, 11, 15];
  function fiabilite(L, jour) {
    var ANG = AXE_ANGULAIRE, Q = AXE_3_5_11_15, T = L.theme.bases;
    var maisons = function (f) { var l = []; for (var h = 1; h <= 16; h++) if (T[h] === f || L.resu(h) === f) l.push(h); return l; };
    var somme = function (hs) { return hs.map(function (h) { return T[h]; }).reduce(K.additionner); };
    var m1 = T[1], bin = (m1 - 1) % 4 < 2 ? m1 + 2 : m1 - 2, sa = somme(ANG), sq = somme(Q), aJour = jour !== undefined && jour !== null && jour >= 0 && jour <= 6;
    var enAxe = function (f) { return maisons(f).some(function (h) { return ANG.indexOf(h) >= 0; }); };
    var c = [enAxe(bin), maisons(sa).length > 0, maisons(sq).length > 0];
    if (aJour) c.push(FIGURE_DU_JOUR[jour].some(function (f) { return maisons(f).length > 0; }));
    var n = c.filter(Boolean).length;
    // place d'une figure : ses maisons et la couche de chacune (en M16, la résultante est la base), celles de l'axe angulaire et celles de 3-5-11-15
    var place = function (f) {
      var ms = maisons(f);
      return { figure: f, maisons: ms.map(function (h) { return { maison: h, couche: T[h] !== f ? 'résultante' : h !== 16 && L.resu(h) === f ? 'base et résultante' : 'base' }; }),
        angulaire: ms.filter(function (h) { return ANG.indexOf(h) >= 0; }), axe3_5_11_15: ms.filter(function (h) { return Q.indexOf(h) >= 0; }) };
    };
    var cr = [{ id: 'binome', nom: 'binôme de M1', regle: 'en maison angulaire', figures: [place(bin)], ok: c[0] },
      { id: 'sommeAngulaire', nom: 'somme de l\'axe angulaire (M1+M4+M7+M10)', regle: 'présente', figures: [place(sa)], ok: c[1] },
      { id: 'somme3_5_11_15', nom: 'somme de 3-5-11-15 (M3+M5+M11+M15)', regle: 'présente', figures: [place(sq)], ok: c[2] }];
    cr.forEach(function (x) { var p = x.figures[0]; x.adequate = x.id === 'binome' ? p.angulaire.length > 0 : p.angulaire.length + p.axe3_5_11_15.length > 0; });
    if (aJour) cr.push({ id: 'jour', nom: 'figure du jour', regle: 'présente', jour: jour, figures: FIGURE_DU_JOUR[jour].map(place), ok: c[3] });
    return { niveau: n, total: c.length, valide: n === c.length, criteres: cr };
  }


  // Analyse d'un pôle : pour chaque groupe (front du pôle, front binôme, binôme, antagoniste), emplacements des figures (base ou résultante) et niveaux saturés de la résultante de la maison où elles se trouvent.
  var LETTRES = ['F', 'A', 'E', 'T'];
  function analysePole(L, c) {
    var T = L.theme, b = T.bases, p = c.figure, z = (p - 1) % 4, nsat = function (f) { return K.niveaux(f).filter(function (v) { return v === 2; }).length; };
    function placer(f) {
      var out = [];
      for (var h = 1; h <= 16; h++) {
        var ib = b[h] === f, ir = h < 16 && T.resultantes[h] === f;
        if (ib || ir) { var r = L.resu(h); out.push({ maison: h, couche: ib && ir ? 'base+résultante' : ib ? 'base' : 'résultante', chezElle: h === f, niveaux: K.niveaux(r).map(function (v, i) { return v === 2 ? LETTRES[i] : '.'; }).join(''), satures: nsat(r) }); }
      }
      return out;
    }
    function groupe(nom, figures) {
      var niv = (figures[0] - 1) % 4;   // niveau propre du groupe : le niveau (Feu, Air, Eau, Terre) de son front
      var g = { nom: nom, niveau: LETTRES[niv], figures: figures.map(function (f) { var pl = placer(f); return { figure: f, emplacements: pl, absente: pl.length === 0 }; }), emplacements: 0, chezElle: 0, saturation: 0, absentes: 0, propres: 0 };
      g.figures.forEach(function (x) { if (x.absente) g.absentes++; x.emplacements.forEach(function (e) { g.emplacements++; g.saturation += e.satures; if (e.chezElle) g.chezElle++; if (e.niveaux.charAt(niv) !== '.') g.propres++; }); });
      return g;
    }
    var colonne = function (zz) { return [1, 2, 3, 4].map(function (i) { return zz + 4 * (i - 1) + 1; }); };
    // binôme d'un pôle = son protecteur f − 6 (propriétaire, 2026-11-27 : « Populus en M11 permet à Conjunctio de bloquer Puella et de protéger Puer ») ;
    // il bloque l'antagoniste du pôle. Son front est le même que celui de l'ancien binôme (f ± 2), donc le « front binôme » ne change pas.
    var binome = mod(p - 6);
    return { figure: p, maison: c.maison, front: c.front, saturationMaison: nsat(L.resu(c.maison)),
      front_: groupe('Front ' + K.front(p), colonne(z)), frontBinome: groupe('Front binôme ' + K.front(p + 2), colonne((z + 2) % 4)), binome: groupe('Binôme (protecteur)', [binome]), antagoniste: groupe('Antagoniste', [mod(p - 3)]) };
  }

  // Les 15 nœuds : intersections des canaux dans la croix de chaque front. Nœud (niveau horizontal i, niveau vertical j) = maison 4j + i + 1 (M16 n'a pas de nœud : coin de la Terre).
  // Croix du front f : haut f, droite f+4, bas f+8, gauche f+12 (maisons de repos). Une liaison est saturée quand la résultante de la maison qui la porte est saturée à ce niveau.
  // Moitié gauche : colonnes j = 0, 1 ; moitié droite : j = 2, 3 ; moitié haute : lignes i = 0, 1 ; moitié basse : i = 2, 3. La Terre dévie : colonne 3 = Terre verticale du haut, ligne 3 = Terre horizontale de gauche.
  // Un nœud est « plein » si ses deux liaisons sont saturées, « vide » si aucune ne l'est, « mixte » sinon. « Arrêt » : la maison porte en base son antagoniste (la figure h − 3) ancré chez elle.
  function noeuds(L) {
    var b = L.theme.bases, lv = function (h) { return K.niveaux(L.resu(h)); }, sat = function (h, l) { return lv(h)[l] === 2; };
    var stops = [];
    for (var h = 1; h <= 16; h++) if (b[h] === mod(h - 3)) stops.push({ maison: h, figure: b[h] });
    var fronts = [1, 2, 3, 4].map(function (f) {
      var haut = f, droite = f + 4, bas = f + 8, gauche = f + 12, liste = [], pleins = 0, vides = 0, mixtes = 0;
      for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) {
        if (i === 3 && j === 3) continue;
        var hor, ver;
        if (i < 3 && j < 3) { hor = sat(j < 2 ? gauche : droite, i); ver = sat(i < 2 ? haut : bas, j); }
        else if (j === 3) { hor = sat(droite, i); ver = sat(haut, 3); }
        else { hor = sat(bas, j); ver = sat(gauche, 3); }
        var etat = hor && ver ? 'plein' : !hor && !ver ? 'vide' : 'mixte';
        if (etat === 'plein') pleins++; else if (etat === 'vide') vides++; else mixtes++;
        var mh = 4 * j + i + 1;
        liste.push({ maison: mh, i: i, j: j, etat: etat, arret: b[mh] === mod(mh - 3) });
      }
      return { front: K.front(f), noeuds: liste, pleins: pleins, vides: vides, mixtes: mixtes };
    });
    return { fronts: fronts, arrets: stops, niveaux: LETTRES };
  }

  // Faits du thème : ce que la structure impose et que la simple lecture des placements ne montre pas.
  // 1. relations : pour chaque maison, la relation de sa base avec la maison (neutre = Populus, chez elle, miroir h+8, binôme, miroir du binôme, antagoniste ancré h−3, victime h+3).
  // 2. attaques : entre les groupes des deux pôles, figure k attaque k+3 (cercle des fronts A→D→C→B→A) ; attaquant absent = victime non attaquée ; deux chez elles = double repos.
  // 3. uniques : figures d'un groupe qui n'ont qu'un emplacement, et par quelle relation.
  // 4. liaisons : niveaux saturés des deux côtés entre la maison d'un pôle et sa maison miroir (h+8) et sa maison binôme.
  function faits(L) {
    var T = L.theme, b = T.bases, P = poles(L), nsat = function (f) { return K.niveaux(f).filter(function (v) { return v === 2; }).length; };
    function tags(h, f) {
      var t = [];
      if (f === 16 && h !== 16) t.push('neutre');
      if (f === h) t.push('chez elle');
      if (f === K.miroir(h)) t.push('miroir');
      if (f === K.binome(h)) t.push('binôme');
      if (f === K.miroir(K.binome(h))) t.push('miroir du binôme');
      if (f === mod(h - 3)) t.push('antagoniste ancré');
      if (f === mod(h + 3)) t.push('victime');
      return t;
    }
    var relations = [];
    for (var h = 1; h <= 16; h++) { var t = tags(h, b[h]); if (t.length) relations.push({ maison: h, figure: b[h], relations: t, resultante: L.resu(h) }); }
    function resume(g, f) { var x = g.figures.filter(function (y) { return y.figure === f; })[0]; var pl = x ? x.emplacements : []; return { figure: f, emplacements: pl.length, saturation: pl.reduce(function (a, e) { return a + e.satures; }, 0), chezElle: pl.some(function (e) { return e.chezElle; }) }; }
    var attaques = [];
    [['R1', 'R7'], ['R7', 'R1']].forEach(function (pr) {
      ['front_', 'frontBinome'].forEach(function (gk) {
        var G = P[pr[0]][gk], f0 = (G.figures[0].figure - 1) % 4;
        ['front_', 'frontBinome'].forEach(function (hk) {
          var H = P[pr[1]][hk];
          if ((H.figures[0].figure - 1) % 4 !== (f0 + 3) % 4) return;
          G.figures.forEach(function (x) {
            var k = x.figure, v = mod(k + 3), a = resume(G, k), w = resume(H, v), st;
            if (a.emplacements === 0 && w.emplacements === 0) st = 'les deux absents'; else if (a.emplacements === 0) st = 'attaquant absent : victime non attaquée'; else if (w.emplacements === 0) st = 'victime absente';
            else if (a.chezElle && w.chezElle) st = 'double repos : les deux chez elles'; else st = a.saturation > w.saturation ? 'attaquant plus saturé' : a.saturation < w.saturation ? 'victime plus saturée' : 'égalité';
            attaques.push({ de: pr[0], vers: pr[1], attaquant: a, victime: w, statut: st });
          });
        });
      });
    });
    var uniques = [];
    ['R1', 'R7'].forEach(function (c) { ['front_', 'frontBinome', 'binome', 'antagoniste'].forEach(function (gk) { P[c][gk].figures.forEach(function (x) { if (x.emplacements.length === 1) { var e = x.emplacements[0]; uniques.push({ pole: c, groupe: P[c][gk].nom, figure: x.figure, maison: e.maison, couche: e.couche, relations: tags(e.maison, x.figure) }); } }); }); });
    var liaisons = [];
    [['R1', L.R1], ['R7', L.R7]].forEach(function (pc) {
      var h = pc[1].maison, bn = (h - 1) % 4 < 2 ? h + 2 : h - 2;
      [['miroir', mod(h + 8)], ['binôme', bn]].forEach(function (o) {
        var x = K.niveaux(L.resu(h)), y = K.niveaux(L.resu(o[1])), n = [];
        for (var l = 0; l < 4; l++) if (x[l] === 2 && y[l] === 2) n.push(LETTRES[l]);
        liaisons.push({ pole: pc[0], maison: h, avec: o[0], maisonAvec: o[1], niveaux: n.join('') });
      });
    });
    return { relations: relations, attaques: attaques, uniques: uniques, liaisons: liaisons };
  }

  // Niveaux d'activation et canal (règle posée par le propriétaire) : un pôle a 4 niveaux d'activation (2 points = activé). Son canal est l'élément de son front ;
  // le canal compatible est Feu↔Air, Eau↔Terre. On compte les niveaux activés qui tombent sur son canal ou sur le canal compatible. Même procédé pour son miroir, son binôme et son antagoniste,
  // chacun avec son propre canal. Score 1 : le pôle seul (0 à 2) ; score 4 : pôle + miroir + binôme + antagoniste. H-NIV1 (score 1) et H-NIV4 (score 4) sont réfutées ; les comptes restent comme structure.
  var COMPAT = [1, 0, 3, 2];
  function activation(L) {
    function compte(f) { var z = (f - 1) % 4, lv = K.niveaux(f), n = []; lv.forEach(function (v, i) { if (v === 2 && (i === z || i === COMPAT[z])) n.push(LETTRES[i]); }); return { figure: f, niveaux: lv.map(function (v, i) { return v === 2 ? LETTRES[i] : '.'; }).join(''), canal: LETTRES[z], compatible: LETTRES[COMPAT[z]], coincide: n.join(''), n: n.length }; }
    function pole(c) {
      var p = c.figure, parts = [['pôle', p], ['miroir', K.miroir(p)], ['binôme (protecteur)', mod(p - 6)], ['antagoniste', mod(p - 3)]].map(function (x) { var r = compte(x[1]); r.role = x[0]; return r; });
      return { parts: parts, score1: parts[0].n, score4: parts.reduce(function (a, x) { return a + x.n; }, 0) };
    }
    var a = pole(L.R1), e = pole(L.R7);
    return { R1: a, R7: e };
  }

  // Niveaux connectés du front d'un pôle (structure ; l'hypothèse H-BUTS qui en faisait les buts est réfutée) : dans la croix du front (haut f, droite f+4, bas f+8, gauche f+12), un niveau est connecté quand la liaison
  // entre deux maisons opposées est saturée des deux côtés : Feu, Air, Eau en vertical (haut-bas) ou en horizontal (gauche-droite) ; Terre déviée (haut→droite ou bas→gauche).
  // On compte les niveaux distincts connectés (0 à 4).
  function connexions(L) {
    var sat = function (h, l) { return K.niveaux(L.resu(h))[l] === 2; };
    function front(c) {
      var f = (c.figure - 1) % 4 + 1, haut = f, droite = f + 4, bas = f + 8, gauche = f + 12, liaisons = [], niv = {};
      for (var l = 0; l < 3; l++) {
        if (sat(haut, l) && sat(bas, l)) { liaisons.push(LETTRES[l] + ' vertical M' + haut + '↔M' + bas); niv[l] = 1; }
        if (sat(gauche, l) && sat(droite, l)) { liaisons.push(LETTRES[l] + ' horizontal M' + gauche + '↔M' + droite); niv[l] = 1; }
      }
      if (sat(haut, 3) && sat(droite, 3)) { liaisons.push('T déviée M' + haut + '→M' + droite); niv[3] = 1; }
      if (sat(bas, 3) && sat(gauche, 3)) { liaisons.push('T déviée M' + bas + '→M' + gauche); niv[3] = 1; }
      var lettres = LETTRES.filter(function (x, i) { return niv[i]; }).join('');
      return { front: K.front(c.figure), niveaux: lettres, n: lettres.length, liaisons: liaisons };
    }
    return { R1: front(L.R1), R7: front(L.R7) };
  }

  // Multiplicité : combien de fois une même figure est placée dans le thème (maisons où elle est en base ou en résultante, une maison comptée une fois), et ce qu'elle fait de cette multiplicité.
  // Prédateur : la figure f attaque f+3 ; sa multiplicité s'oppose à celle de sa cible. Proie : elle est attaquée par f−3. Protecteur : f protège f+6, car f attaque f+3, l'attaquant de f+6.
  // La boucle d'un pôle est l'ensemble des 8 figures de même parité que sa figure (deux fronts : B et D pour les pairs, A et C pour les impairs).
  function multiplicite(L) {
    var T = L.theme, b = T.bases, mult = {};
    for (var f = 1; f <= 16; f++) { var c = 0; for (var h = 1; h <= 16; h++) if (b[h] === f || (h < 16 && T.resultantes[h] === f)) c++; mult[f] = c; }
    function boucle(c) {
      var par = c.figure % 2, figures = [], tot = 0, exposees = 0, predateurs = 0;
      for (var f = 1; f <= 16; f++) {
        if (f % 2 !== par) continue;
        var t = mod(f + 3), a = mod(f - 3), p = mod(f + 6), g = mod(f - 6);
        var x = { figure: f, front: K.front(f), m: mult[f], predateur: { cible: t, m: mult[t], libre: mult[f] > 0 && mult[t] === 0 }, proie: { attaquant: a, m: mult[a] }, protecteur: { protege: p, attaquantDuProtege: t, m: mult[t], garde: Math.min(mult[f], mult[t]) }, protegePar: { figure: g, m: mult[g] } };
        x.exposee = mult[f] > 0 && mult[a] > 0 && mult[g] === 0;
        tot += mult[f]; if (x.exposee) exposees++; if (mult[f] > 0 && mult[t] > 0) predateurs++;
        figures.push(x);
      }
      return { figures: figures, total: tot, exposees: exposees, predateurs: predateurs };
    }
    return { mult: mult, R1: boucle(L.R1), R7: boucle(L.R7) };
  }

  // Paralysie par l'antagoniste (lecture du propriétaire). La figure f de la maison h est paralysée quand son antagoniste a = f − 3 est ancré en base de sa maison : la résultante est a + f.
  // Les niveaux paralysés de f sont ceux dont la saturation change entre f et cette résultante : exactement les niveaux à un point de l'antagoniste. Le canal de f (l'élément de son front) est paralysé
  // quand son niveau fait partie des niveaux changés. Exemple : Conjunctio (2112) en M14 change l'Air et l'Eau de Puella.
  function paralysieFigure(f) {
    var a = mod(f - 3), x = K.niveaux(f), r = K.niveaux(K.additionner(a, f)), niv = [];
    for (var i = 0; i < 4; i++) if ((x[i] === 2) !== (r[i] === 2)) niv.push(LETTRES[i]);
    var canal = LETTRES[(f - 1) % 4];
    return { figure: f, antagoniste: a, resultante: K.additionner(a, f), niveaux: niv.join(''), canal: canal, canalParalyse: niv.indexOf(canal) >= 0 };
  }
  function paralysie(L) {
    var b = L.theme.bases, liste = [];
    for (var h = 1; h <= 16; h++) if (b[h] === mod(h - 3)) {
      var p = paralysieFigure(h), m = mod(h + 8), pm = paralysieFigure(m), commun = p.niveaux.split('').filter(function (l) { return pm.niveaux.indexOf(l) >= 0; }).join('');
      p.maison = h; p.front = K.front(h); p.miroir = m; p.niveauxMiroir = pm.niveaux; p.communAvecMiroir = commun; liste.push(p);
    }
    return liste;
  }
  // Liaisons de Terre : la Terre dévie dans la croix de chaque front (haut f → droite f+4, bas f+8 → gauche f+12) et relie ainsi les deux paires de maisons miroir du front.
  // Une liaison est connectée si les deux résultantes sont saturées en Terre ; sinon elle est rompue, et on dit de quel côté.
  function liaisonsTerre(L) {
    var sat = function (h) { return K.niveaux(L.resu(h))[3] === 2; };
    return [1, 2, 3, 4].map(function (f) {
      var lien = function (a, c) { var x = sat(a), y = sat(c); return { de: a, vers: c, etat: x && y ? 'connectée' : (!x && !y ? 'rompue des deux côtés' : (x ? 'rompue en M' + c : 'rompue en M' + a)) }; };
      return { front: K.front(f), liens: [lien(f, f + 4), lien(f + 8, f + 12)] };
    });
  }

  // Saturation de Terre : nombre de maisons dont la résultante est saturée en Terre (total sur les 16 maisons et par front). Structure seule.
  function terreSaturee(L) {
    var sat = function (h) { return K.niveaux(L.resu(h))[3] === 2; }, par = [0, 1, 2, 3].map(function (z) { return [1, 2, 3, 4].filter(function (i) { return sat(z + 4 * (i - 1) + 1); }).length; });
    return { total: par.reduce(function (a, b) { return a + b; }, 0), parFront: par };
  }

  // La formule des buts par la Terre (ceil(T/2)+1) a été réfutée (2-12-4-4 : 4 prévus, 6 réels) et retirée ; le comptage de Terre (terreSaturee) reste comme structure.

  // Interactions par canal (lecture du propriétaire : une figure dans une maison ne vaut rien sans ce qui l'entoure). Pour chaque maison h et chaque niveau l (Feu, Air, Eau, Terre) :
  //   miroir : la résultante de h et celle de sa maison miroir h+8 sont toutes deux saturées à ce niveau ;
  //   binôme : idem avec la maison binôme (couples 1-3, 2-4, 5-7, 6-8, 9-11, 10-12, 13-15, 14-16) ;
  //   paralysie : le niveau de h est saturé et l'antagoniste (f − 3) de sa figure de résultante est placé dans le thème avec ce niveau à un point ;
  //   propre : le niveau saturé est celui de l'élément de la maison.
  // Comptes sur la boucle de chaque pôle (les 8 maisons de ses deux fronts) et sur son front.
  function interactions(L) {
    var T = L.theme, s = function (h, l) { return K.niveaux(L.resu(h))[l] === 2; };
    var presente = function (f) { for (var h = 1; h <= 16; h++) if (T.bases[h] === f || (h < 16 && T.resultantes[h] === f)) return true; return false; };
    var mir = function (h) { return mod(h + 8); }, bin = function (h) { return (h - 1) % 4 < 2 ? h + 2 : h - 2; };
    function compte(maisons) {
      var o = { miroir: [0, 0, 0, 0], binome: [0, 0, 0, 0], paralysie: [0, 0, 0, 0], propre: [0, 0, 0, 0] };
      maisons.forEach(function (h) {
        var f = L.resu(h), a = mod(f - 3);
        for (var l = 0; l < 4; l++) {
          if (!s(h, l)) continue;
          if (s(mir(h), l)) o.miroir[l]++;
          if (s(bin(h), l)) o.binome[l]++;
          if (presente(a) && K.niveaux(a)[l] === 1) o.paralysie[l]++;
          if (l === (h - 1) % 4) o.propre[l]++;
        }
      });
      return o;
    }
    var fr = function (z) { return [1, 2, 3, 4].map(function (i) { return z + 4 * (i - 1) + 1; }); };
    function pole(c) { var z = (c.figure - 1) % 4, z2 = (z + 2) % 4; return { boucle: compte(fr(z).concat(fr(z2))), front: compte(fr(z)) }; }
    var a = pole(L.R1), b = pole(L.R7), eq = a.boucle.binome[2] === b.boucle.binome[2] && a.boucle.binome[2] > 0;
    return { R1: a, R7: b, binomeEauEquilibre: eq };
  }

  // Les deux témoins (M13 et M14) : leurs figures en base et en résultante, leurs niveaux saturés, la somme des niveaux saturés de leurs deux bases.
  function temoins(L) {
    var sat = function (f) { return K.niveaux(f).filter(function (v) { return v === 2; }).length; }, b = L.theme.bases;
    var base = [b[13], b[14]], res = [L.resu(13), L.resu(14)];
    return { base: base, resultante: res, saturesBase: [sat(base[0]), sat(base[1])], saturesResultante: [sat(res[0]), sat(res[1])], totalBase: sat(base[0]) + sat(base[1]), totalResultante: sat(res[0]) + sat(res[1]), juge: { base: b[15], resultante: L.resu(15) } };
  }

  // Figures au repos (règle du propriétaire, H-REPOS) : une figure est « au repos » quand elle est placée dans sa maison de repos (base ou résultante de la maison de même numéro) ;
  // elle n'est pas annulée quand son antagoniste (f − 3) n'est pas lui aussi au repos. Chaque pôle a deux fronts (le front de sa figure et son front binôme) ; il « possède » un front
  // quand au moins une de ses figures y est au repos sans être annulée.
  function repos(L) {
    var T = L.theme, chez = function (f) { return T.bases[f] === f || (f < 16 && T.resultantes[f] === f); };
    function pole(c) {
      var z = (c.figure - 1) % 4, fronts = [z, (z + 2) % 4].map(function (zz) {
        var figs = [1, 2, 3, 4].map(function (i) { return zz + 4 * (i - 1) + 1; }), ok = figs.filter(function (f) { return chez(f) && !chez(mod(f - 3)); });
        return { front: K.front(zz + 1), figures: ok, annulees: figs.filter(function (f) { return chez(f) && chez(mod(f - 3)); }), n: ok.length };
      });
      return { fronts: fronts, deuxFronts: fronts[0].n > 0 && fronts[1].n > 0, total: fronts[0].n + fronts[1].n };
    }
    var a = pole(L.R1), b = pole(L.R7);
    return { R1: a, R7: b, gagnant: a.deuxFronts && !b.deuxFronts ? 'R1' : b.deuxFronts && !a.deuxFronts ? 'R7' : null };
  }
  // VERDICT. Règle du propriétaire, activée à sa demande (H-REPOS) : le pôle qui possède ses deux fronts (le front de sa figure et son front binôme) au repos, sans que l'antagoniste des figures y soit, gagne.
  // Interprétation retenue : un front est « possédé » quand au moins une de ses figures est dans sa maison de repos sans que son antagoniste (f − 3) y soit aussi ; un pôle gagne s'il possède ses deux fronts et l'autre non.
  // Bilan sur 37 matchs (outils/valider.js) : 4 appels, 3 justes, 1 faux ; elle ne se prononce que sur environ un match sur dix. Les anciennes règles (H-CROIX, H-5, H-TEMOINS, H-BIN-E) sont réfutées et retirées.
  // RYTHME (lecture du propriétaire, H-RYTHME, 2 cas) : la figure-somme des bases de 1-5-12-15 (combinaison des buts de première mi-temps) donne le tempo des buts de la première
  // mi-temps : Feu et Air saturés (front D) = rapide, Feu et Air ouverts (front A) = lent, sinon intermédiaire ; classe de la figure : fermante (1 niveau saturé), ouvrante (3),
  // fixe (2, Terre non saturée), mobile (2, Terre saturée), Via (0), Populus (4).
  function rythme(L) { var T = L.theme, f = [1, 5, 12, 15].map(function (h) { return T.bases[h]; }).reduce(K.additionner), n = K.niveaux(f), s = n.filter(function (v) { return v === 2; }).length;
    // Mécanisme (H-MT-MECANISME, 12 matchs sur 13) : but en première mi-temps quand la figure est rapide (hors Populus, toute fermée), ou quand elle est attaquée :
    // son antagoniste (f−3) est en base quelque part sans que son protecteur (f−6) y soit.
    var enBase = function (g) { var r = []; for (var h = 1; h <= 16; h++) if (T.bases[h] === g) r.push(h); return r; }, ant = mod(f - 3), pro = mod(f - 6), ba = enBase(ant), bp = enBase(pro),
      // Correction après Nice–PSG (1-2) : les maisons 1, 5, 12, 15 fabriquent la figure. Un protecteur ancré dans l'une d'elles est pris dans la figure et ne protège pas ;
      // un antagoniste ancré dans l'une d'elles attaque de l'intérieur et rien ne le bloque. L'attaque n'est bloquée que par un protecteur ancré hors de ces maisons,
      // et seulement si aucun antagoniste n'est ancré dedans.
      COMBI = [1, 5, 12, 15], dedans = function (h) { return COMBI.indexOf(h) >= 0; },
      bloquee = ba.length > 0 && bp.some(function (h) { return !dedans(h); }) && !ba.some(dedans),
      vit = n[0] === 2 && n[1] === 2 ? 'rapide' : n[0] === 1 && n[1] === 1 ? 'lente' : 'intermédiaire', rapide = vit === 'rapide' && f !== 16, attaque = ba.length > 0 && !bloquee;
    // Liaison au binôme (2026-11-21, après Napoli–Torino 0-0, demande du propriétaire) : la figure ne fait marquer que si son binôme est relié au thème : le binôme,
    // son antagoniste ou son protecteur est ancré en base quelque part. Binôme isolé = la figure ne transmet pas.
    var bi = K.binome(f), biLie = enBase(bi).length > 0 || enBase(mod(bi - 3)).length > 0 || enBase(mod(bi - 6)).length > 0;
    return { figure: f, classe: s === 0 ? 'tout ouverte' : s === 4 ? 'toute fermée' : s === 1 ? 'fermante' : s === 3 ? 'ouvrante' : n[3] === 2 ? 'mobile' : 'fixe',
      // PUISSANCE (piste, H-MT-MECANISME) : nombre d'ancrages de la figure en base (0 faible, 1 moyenne, 2 ou plus forte) et fronts directs des pôles qu'elle touche (base ou résultante).
      ancrages: enBase(f).length, puissance: enBase(f).length >= 2 ? 'forte' : enBase(f).length === 1 ? 'moyenne' : 'faible',
      touche: ['R1', 'R7'].filter(function (p) { var z = (L[p].figure - 1) % 4; return [0, 1, 2, 3].some(function (i) { var h = z + 4 * i + 1; return T.bases[h] === f || (h < 16 && T.resultantes[h] === f); }); }),
      // MARQUEUR (piste, 7 pôles sur 7) : le pôle dont le front direct contient une maison où la figure ou son protecteur est ancré en base marque en première mi-temps.
      marqueurs: ['R1', 'R7'].filter(function (p) { var z = (L[p].figure - 1) % 4; return [0, 1, 2, 3].some(function (i) { var h = z + 4 * i + 1; return T.bases[h] === f || T.bases[h] === pro; }); }),
      vitesse: vit, front: K.front(f), antagoniste: ant, antagonisteEnBase: ba, protecteur: pro, protecteurEnBase: bp, attaquee: attaque, binome: bi, binomeLie: biLie, butAttendu: (rapide || attaque) && biLie,
      cause: (rapide || attaque) && !biLie ? 'binôme ' + K.nom(bi) + ' isolé (ni lui, ni son antagoniste, ni son protecteur en base) : la figure ne transmet pas' : rapide ? 'figure rapide (Feu et Air saturés)' : attaque ? 'figure attaquée : ' + K.nom(ant) + ' en base de M' + ba.join(', M') + (ba.some(dedans) ? ' (de l\'intérieur de 1-5-12-15)' : '') + (bp.length ? ', protecteur ' + K.nom(pro) + ' pris dans la combinaison (M' + bp.join(', M') + ')' : ', sans son protecteur ' + K.nom(pro)) :
        ba.length ? 'attaque de ' + K.nom(ant) + ' (M' + ba.join(', M') + ') bloquée par le protecteur ' + K.nom(pro) + ' (M' + bp.join(', M') + ')' : f === 16 ? 'Populus, toute fermée' : 'figure ni rapide ni attaquée' }; }
  // DEUXIÈME MI-TEMPS (piste, H-MT2-CANDIDATES, 2026-11-22) : la figure-somme des bases de 4-5-13-15 (même figure que M4+M5+M14). L'équipe dont le front direct porte en base
  // cette figure ou son protecteur (f−6) est désignée pour marquer en deuxième mi-temps : 14 équipes désignées sur 19 l'ont fait, contre 12 sur 39 non désignées.
  function secondeMiTemps(L) { var T = L.theme, f = [4, 5, 13, 15].map(function (h) { return T.bases[h]; }).reduce(K.additionner), pro = mod(f - 6),
      marqueurs = ['R1', 'R7'].filter(function (p) { var z = (L[p].figure - 1) % 4; return [0, 1, 2, 3].some(function (i) { var h = z + 4 * i + 1; return T.bases[h] === f || T.bases[h] === pro; }); });
    return { figure: f, protecteur: pro, marqueurs: marqueurs, obs: { designees: { oui: 43, sur: 88 }, autres: { oui: 49, sur: 114 } } }; } // matchs joués à mi-temps connue (outils/constantes.js)
  // COMBINAISONS ET IMPLICATIONS (2026-11-28, liste demandée par le propriétaire : validation/COMBINAISONS-IMPLICATIONS.md, outils/combinaisons_inevitables.js).
  // Une combinaison se lit comme celle de la première mi-temps : but attendu (figure-somme rapide ou attaquée, binôme lié : même règle que rythme) et pôles désignés
  // (le front de leur figure porte en base la figure-somme ou son protecteur : même règle que secondeMiTemps). Les combinaisons de la liste donnent une implication.
  // « exacte » : la lecture dépend des maisons elles-mêmes (attaque de l'intérieur), seule cette écriture compte ; sinon toute écriture équivalente convient.
  // Chiffres : 126 matchs, puis 34 matchs jamais vus (26 et 27 novembre). M2+M5+M8 (désigné → marque moins souvent) n'y est pas : écart minime sur les jamais vus,
  // et elle peut annoncer le contraire de M3+M7+M11 pour le même pôle.
  var COMBI_LISTE = [
    { maisons: [1, 5, 12, 15], nom: 'Buts premier mi-temps (Buts-H-T-1)', lecture: 'attendu', exacte: true, verdict: true, oui: 'but en 1re mi-temps', non: 'pas de but attendu en 1re mi-temps', statut: 'retenue (ligne de 1re mi-temps du verdict)',
      obs: 'but en 1re mi-temps 21 fois sur 23 quand il est attendu, 3 sur 9 sinon ; 1re des 1820 combinaisons de 4 maisons ; une seule mi-temps jamais vue, manquée (Real Salt Lake – Vancouver, 0-0 à la pause). Aussi : 0 ou 1 but dans le match 4 fois sur 65 quand il est attendu, 18 sur 61 sinon (jamais vus 5 sur 19, sinon 5 sur 16 : non confirmé)' },
    { maisons: [4, 5, 13, 15], nom: 'Buts 2e mi-temps', lecture: 'designe', verdict: true, oui: 'marque en 2e mi-temps', non: 'aucun pôle désigné pour la 2e mi-temps', statut: 'retenue (ligne de 2e mi-temps du verdict)',
      obs: 'le pôle désigné marque en 2e mi-temps 16 fois sur 22, les autres 14 sur 42 ; 6e des 1820 combinaisons de 4 maisons ; jamais vus : 1 sur 2 (Real Salt Lake – Vancouver)' },
    { maisons: [3, 7, 11], nom: 'Marque', lecture: 'designeSeul', oui: 'marque', non: 'aucun pôle désigné seul, pas d\'annonce', statut: 'retenue, hors verdict (figée sur les matchs du 28 au 30 novembre)',
      obs: 'le pôle désigné seul marque 58 fois sur 63, puis 14 sur 16 sur les matchs jamais vus (autres pôles 136 sur 189, puis 37 sur 54) ; manqué : Real Salt Lake (0-1 contre Vancouver)' },
    { maisons: [1, 7, 15, 16], nom: 'Pas de nul', lecture: 'attendu', exacte: true, oui: 'pas de nul', non: 'nul possible', statut: 'faible, hors verdict',
      obs: 'nul 5 fois sur 59 quand le but est attendu, 22 sur 67 sinon ; jamais vus 2 sur 14, sinon 8 sur 21' }];
  function lectureCombinaison(L, maisons) { var T = L.theme, b = T.bases, tri = function (l) { return l.slice().sort(function (x, y) { return x - y; }); }, hs = tri(maisons),
      f = hs.map(function (h) { return b[h]; }).reduce(K.additionner), n = K.niveaux(f), ant = mod(f - 3), pro = mod(f - 6),
      enBase = function (g) { var r = []; for (var h = 1; h <= 16; h++) if (b[h] === g) r.push(h); return r; }, dedans = function (h) { return hs.indexOf(h) >= 0; },
      ba = enBase(ant), bp = enBase(pro), bloquee = ba.length > 0 && bp.some(function (h) { return !dedans(h); }) && !ba.some(dedans),
      rapide = n[0] === 2 && n[1] === 2 && f !== 16, attaquee = ba.length > 0 && !bloquee, bi = K.binome(f),
      biLie = enBase(bi).length > 0 || enBase(mod(bi - 3)).length > 0 || enBase(mod(bi - 6)).length > 0, des = {};
    ['R1', 'R7'].forEach(function (p) { var z = (L[p].figure - 1) % 4, r = []; for (var i = 0; i < 4; i++) { var h = z + 4 * i + 1; if (b[h] === f || b[h] === pro) r.push(h); } des[p] = r; });
    var seul = des.R1.length && !des.R7.length ? 'R1' : des.R7.length && !des.R1.length ? 'R7' : null, mini = equivalences(hs).minimale.join('-'), item = null;
    COMBI_LISTE.forEach(function (c) { if (c.exacte ? tri(c.maisons).join('-') === hs.join('-') : equivalences(c.maisons).minimale.join('-') === mini) item = c; });
    var r = { maisons: hs, figure: f, antagoniste: ant, protecteur: pro, antagonisteEnBase: ba, protecteurEnBase: bp, rapide: rapide, attaquee: attaquee, bloquee: bloquee, binome: bi, binomeLie: biLie,
      attendu: (rapide || attaquee) && biLie, designes: des, designeSeul: seul, liste: item ? { maisons: item.maisons.slice(), nom: item.nom, statut: item.statut, obs: item.obs } : null, implication: null };
    // L'implication suit la hiérarchie du verdict : les combinaisons de mi-temps (verdict: true) ne désignent que des pôles qui marquent et n'annoncent pas de but si
    // aucun pôle ne marque, comme les lignes de mi-temps ; les pistes hors verdict gardent leur annonce et signalent quand le verdict dit autre chose.
    if (item) { var H = hierarchie(L), mq = function (p) { return H[p].marque; }, notes = [];
      if (item.lecture === 'attendu') { var oui = r.attendu && (!item.verdict || mq('R1') || mq('R7'));
        if (r.attendu && !oui) notes.push('but attendu, mais aucun pôle ne marque dans le verdict : pas de but annoncé');
        if (!item.verdict && oui && item.oui === 'pas de nul' && H.decision === 'N') notes.push('le verdict, lui, annonce une égalité');
        r.implication = oui ? item.oui : r.attendu ? 'pas de but annoncé' : item.non; }
      else { var brut = item.lecture === 'designe' ? ['R1', 'R7'].filter(function (p) { return des[p].length; }) : seul ? [seul] : [], poles = item.verdict ? brut.filter(mq) : brut;
        brut.forEach(function (p) { if (!mq(p)) notes.push(item.verdict ? p + ' désigné, mais le verdict ne le fait pas marquer : pas d\'annonce' : 'le verdict, lui, ne fait pas marquer ' + p); });
        r.implication = poles.length ? poles.join(' et ') + ' : ' + item.oui : item.non; }
      r.notes = notes; }
    return r; }
  function combinaisonsListe() { return COMBI_LISTE.map(function (c) { return { maisons: c.maisons.slice(), nom: c.nom, statut: c.statut }; }); }
  // COMBINAISONS DE MAISONS (exact) : la somme des bases d'un ensemble de maisons est une fonction linéaire (XOR) des 16 bits du thème. Les 16 maisons n'ont que 8 maisons
  // indépendantes (M1 à M8) : il n'existe que 256 fonctions de somme distinctes (255 non nulles), chacune égale à une somme de maisons parmi M1..M8. equivalences(maisons) donne
  // la forme sur M1..M8, la plus courte écriture et le nombre de combinaisons qui lui sont équivalentes (256).
  var CAT = null;
  function catalogue() { if (CAT) return CAT;
    var vec = {}, h, l, b, m, v = function (f) { return K.niveaux(f).reduce(function (x, n, i) { return x | ((n === 1 ? 1 : 0) << i); }, 0); },
      fig = function (x) { return K.FIGURES.map(function (f, i) { return i + 1; }).filter(function (i) { return K.niveaux(i).every(function (n, k) { return n === (((x >> k) & 1) ? 1 : 2); }); })[0]; };
    for (h = 1; h <= 16; h++) vec[h] = [0, 0, 0, 0];
    for (b = 0; b < 16; b++) { var meres = [0, 1, 2, 3].map(function (mm) { return fig(mm === (b >> 2) ? (1 << (b & 3)) : 0); }), T = K.construire(meres);
      for (h = 1; h <= 16; h++) { var x = v(T.bases[h]); for (l = 0; l < 4; l++) if ((x >> l) & 1) vec[h][l] |= (1 << b); } }
    var cle = function (hs) { var r = [0, 0, 0, 0]; hs.forEach(function (q) { for (var k = 0; k < 4; k++) r[k] ^= vec[q][k]; }); return r.join(','); }, classes = {}, forme = {};
    for (m = 0; m < 65536; m++) { var hs = []; for (h = 1; h <= 16; h++) if ((m >> (h - 1)) & 1) hs.push(h);
      var k = cle(hs), c = classes[k], mieux = !c || hs.length < c.length; if (c && hs.length === c.length) for (var z = 0; z < hs.length; z++) if (hs[z] !== c[z]) { mieux = hs[z] < c[z]; break; } if (mieux) classes[k] = hs; if (m < 256) forme[k] = hs; }
    CAT = { cle: cle, classes: classes, forme: forme, nb: Object.keys(classes).length }; return CAT; }
  function equivalences(maisons) { var C = catalogue(), k = C.cle(maisons); return { minimale: C.classes[k], forme: C.forme[k], equivalentes: 256, fonctions: C.nb }; }
  // COORDONNÉES (piste H-COORD-VICTOIRE, en observation) : l'état du nœud (plein 2, mixte 1, vide 0) de la coordination base(M1)+base(M7), puis de la résultante de M9,
  // dans le front de chaque pôle. Le pôle dont ces nœuds sont les plus pleins l'emporte (somme des signes des deux écarts, nulle = pas d'appel).
  function coordonnees(L) { var T = L.theme, N = noeuds(L), val = { plein: 2, mixte: 1, vide: 0 }, c1 = K.additionner(T.bases[1], T.bases[7]), c2 = T.resultantes[9], c3 = K.additionner(T.bases[2], T.bases[8]);
    function etat(front, c) { var f = N.fronts.filter(function (x) { return x.front === front; })[0], n = f && f.noeuds.filter(function (x) { return x.maison === c; })[0]; return n ? val[n.etat] : 0; }
    // axe M2+M8 ajouté le 2026-11-21 (criblage des six axes opposés : M1+M7 et M2+M8 sont les seuls à départager mieux que « toujours R1 »)
    var a1 = etat(L.R1.front, c1), b1 = etat(L.R7.front, c1), a2 = etat(L.R1.front, c2), b2 = etat(L.R7.front, c2), a3 = etat(L.R1.front, c3), b3 = etat(L.R7.front, c3), s = Math.sign(a1 - b1) + Math.sign(a2 - b2) + Math.sign(a3 - b3);
    return { coordination: c1, residuM9: c2, axe28: c3, R1: { m1m7: a1, m9: a2, m2m8: a3 }, R7: { m1m7: b1, m9: b2, m2m8: b3 }, ecart: s, gagnant: s > 0 ? 'R1' : s < 0 ? 'R7' : null }; }
  // NŒUDS DIAGONAUX (2026-11-22, H-DIAGONALES-TERRE) : dans le front de la figure du pôle, ses deux nœuds diagonaux, un sur 4-7-10-13 et un sur 1-6-11-16
  // (A : M13 et M1, B : M10 et M6, C : M7 et M11, D : M4 et M16). On compte ceux dont la résultante a la Terre saturée (0 à 2). Ils remplacent dans le verdict
  // la balance de la Terre sur les 4 maisons du front : les deux autres maisons n'apportaient que du bruit (79 matchs : 31 justes, 7 faux contre 30, 13).
  function diagonales(L) { var T = L.theme, rz = function (h) { return h < 16 ? T.resultantes[h] : T.bases[16]; };
    function un(c) { var z = (c.figure - 1) % 4, hs = [[4, 7, 10, 13], [1, 6, 11, 16]].map(function (d) { return d.filter(function (h) { return (h - 1) % 4 === z; })[0]; });
      return { maisons: hs, saturees: hs.filter(function (h) { return K.niveaux(rz(h))[3] === 2; }) }; }
    var a = un(L.R1), b = un(L.R7); return { R1: a, R7: b, ecart: a.saturees.length - b.saturees.length }; }
  // VERDICT DE VICTOIRE (2026-11-22) : Terre des nœuds diagonaux du front de chaque pôle, lue avec les nœuds de coordination, puis H-REPOS.
  // Catégories (lecture) : 1) Terre et coordonnées désignent le même pôle ; 2) H-REPOS ; 3) Terre seule ; 4) coordonnées seules. Depuis le 24/11, seule la catégorie 1 (et M1-M10) appelle la victoire ; 2 à 4 sont des indices.
  // 5) Terre et coordonnées opposées : pas d'appel ; 6) rien : pas d'appel. Résultats observés dans VERDICT_STATS (justes, faux, appels).
  var VERDICT_STATS = { accord: { ok: 34, ko: 16, n: 74 }, repos: { ok: 11, ko: 9, n: 32 }, terre: { ok: 17, ko: 5, n: 27 }, coord: { ok: 21, ko: 15, n: 46 }, oppose: { n: 38 }, rien: { n: 67 } };
  function categorieVerdict(L) { var Q = marquage(L), C = coordonnees(L), R = repos(L), G = diagonales(L), t = Math.sign(G.ecart), c = Math.sign(C.ecart), rp = R.gagnant === 'R1' ? 1 : R.gagnant === 'R7' ? -1 : 0;
    if (t && t === c) return { cat: 'accord', v: t, Q: Q, C: C, G: G };
    if (rp) return { cat: 'repos', v: rp, Q: Q, C: C, G: G };
    if (t && !c) return { cat: 'terre', v: t, Q: Q, C: C, G: G };
    if (c && !t) return { cat: 'coord', v: c, Q: Q, C: C, G: G };
    if (t && c) return { cat: 'oppose', v: 0, Q: Q, C: C, G: G };
    return { cat: 'rien', v: 0, Q: Q, C: C, G: G }; }
  // RELAIS M1–M10 (2026-11-22, H-M1-M10, intégré à la demande du propriétaire, en observation) : M1 (Puer) et M10 (Carcer) sont les seuls nœuds diagonaux
  // dont la maison inverse la Terre ; la résultante de M1 + Puer donne la maison de R1 (exact). Quand le verdict n'a pas d'appel et que les deux liaisons Terre
  // M1–M5 et M10–M14 (parité : 2+2 et 1+1 liées, 1+2 arrêt) sont en arrêt, R1 prend l'avantage. Il ne s'ajoute jamais à un appel existant.
  var M1M10_STATS = { ok: 30, ko: 9, n: 53 };
  function m1m10(L) { var T = L.theme, lien = function (x, y) { return K.niveaux(K.additionner(T.resultantes[x], T.resultantes[y]))[3] === 2; }, a = lien(1, 5), b = lien(10, 14);
    return { m1m5: a, m10m14: b, deuxArrets: !a && !b, stats: M1M10_STATS }; }
  // NOYAU TERRE (règle du propriétaire, Koun-35, 2026-11-25 ; affichage seulement, ne décide pas) : noyau Albus, Tristitia, Fortuna Major, Populus ; mobile Amissio, Carcer, Puella.
  function noyauTerre(L) {
    var NOYAU={4:1,8:1,12:1,16:1}, MOBILE={6:1,10:1,14:1};
    if(!L||!L.theme) return {phase:'inconnu',detail:'pas de thème',scoreN:0,scoreM:0,r1:null,r7:null,trajR1:[],trajR7:[]};
    var b=L.theme.bases||[], figs=[], count={}, scoreN=0, scoreM=0, h, n;
    // toute figure chez elle (posée dans sa propre maison) est saturée : sa résultante est Populus ; elle compte donc comme Populus (correction du propriétaire, 2026-11-25)
    for(h=1;h<=16;h++) if(b[h]) figs.push(b[h]===h?16:b[h]);
    for(h=1;h<=16;h++){ try{n=L.resu(h); if(n) figs.push(n);}catch(e){} }
    figs.forEach(function(n){ if(NOYAU[n]){scoreN++; count[n]=(count[n]||0)+1;} if(MOBILE[n]){scoreM++; count[n]=(count[n]||0)+1;} });
    var phase, detail, best=0, bestN=0;
    var CHEZ={4:'Albus en M4',8:'Tristitia en M8',12:'Fortuna Major en M12',16:'Populus en M16'}, chez=[4,8,12,16].filter(function(x){return b[x]===x;});
    if(chez.length){ phase='équilibre concrétisé'; detail=chez.map(function(x){return CHEZ[x];}).join(', ')+' : figure du noyau chez elle, saturée (résultante Populus)'; }
    else if(scoreM>scoreN){ phase='mobile'; detail='dominance Amissio / Carcer / Puella'; }
    else if(scoreN>0){
      [4,8,12,16].forEach(function(n){ if((count[n]||0)>best){best=count[n]; bestN=n;} });
      if(bestN===8){ phase='équilibre en suspens'; detail='Tristitia dominante (Terre ouverte)'; }
      else if(bestN===16){ phase='équilibre concrétisé'; detail='Populus dominant'; }
      else if(bestN===4){ phase='équilibre stable'; detail='Albus dominant'; }
      else if(bestN===12){ phase='équilibre stable'; detail='Fortuna Major dominante'; }
      else { phase='équilibre'; detail='noyau Terre atteint'; }
    } else { phase='neutre'; detail='ni mobile ni noyau Terre'; }
    function orbit(start){ var o=[], x=start; for(var i=0;i<8;i++){ o.push(x); x=((x-1+6)%16)+1; } return o; }
    function place(fig){ if(!fig) return {fig:null, zone:'—'}; if(NOYAU[fig]) return {fig:fig, zone:'noyau Terre'}; if(MOBILE[fig]) return {fig:fig, zone:'mobile'}; return {fig:fig, zone:'hors cycle'}; }
    var r1f=L.R1&&L.R1.figure, r7f=L.R7&&L.R7.figure;
    return {phase:phase, detail:detail, scoreN:scoreN, scoreM:scoreM, counts:count, r1:place(r1f), r7:place(r7f), trajR1:r1f?orbit(r1f):[], trajR7:r7f?orbit(r7f):[]};
  }
  // VICTOIRE PAR CONVERGENCE (piste 1, 2026-11-25) : chaque signe désigne R1 (+1), R7 (−1) ou personne ; le score est leur somme.
  // Signes : Terre des nœuds diagonaux, nœuds de coordination, M1-M10 (→ R1), figure du pôle chez elle, front du binôme posé, protecteur posé,
  // fronts différents où la figure du pôle est posée. 106 matchs : score ≥ +2 → R1 gagne 28 fois sur 34 ; ≤ −2 → R7 gagne 12 fois sur 17.
  function victoireConvergence(L) { var b = L.theme.bases, F = [], h, pose = function (g) { return presences(L, g).length > 0; },
      fr = function (f) { var z = (f - 1) % 4; return [z + 1, z + 5, z + 9, z + 13]; }, sg = function (a, c) { return a > c ? 1 : a < c ? -1 : 0; }, a1 = L.R1.figure, a7 = L.R7.figure, sig = [];
    var fronts = function (f) { var s = {}; presences(L, f).forEach(function (x) { s[(x - 1) % 4] = 1; }); return Object.keys(s).length; };
    var fb = function (f) { return fr(K.binome(f)).filter(pose).length; };
    sig.push({ n: 'Terre des nœuds diagonaux', v: sg(diagonales(L).ecart, 0) });
    sig.push({ n: 'nœuds de coordination', v: sg(coordonnees(L).ecart, 0) });
    sig.push({ n: 'M1-M10 (deux arrêts)', v: m1m10(L).deuxArrets ? 1 : 0 });
    sig.push({ n: 'figure du pôle chez elle', v: sg(b[a1] === a1 ? 1 : 0, b[a7] === a7 ? 1 : 0) });
    sig.push({ n: 'front du binôme posé', v: sg(fb(a1), fb(a7)) });
    sig.push({ n: 'protecteur posé', v: sg(pose(mod(a1 - 6)) ? 1 : 0, pose(mod(a7 - 6)) ? 1 : 0) });
    sig.push({ n: 'fronts de la figure du pôle', v: sg(fronts(a1), fronts(a7)) });
    var s = sig.reduce(function (t, x) { return t + x.v; }, 0), act = sig.filter(function (x) { return x.v; });
    return { score: s, signes: sig, texte: 'score de victoire ' + (s > 0 ? '+' : '') + s + (act.length ? ' (' + act.map(function (x) { return x.n + ' ' + (x.v > 0 ? 'R1' : 'R7'); }).join(', ') + ')' : '') + ' ; ' + (Math.abs(s) >= 2 ? (s > 0 ? 'R1 a gagné 51 fois sur 79 à +2 ou plus' : 'R7 a gagné 22 fois sur 48 à −2 ou moins') : 'signes faibles') + ' (284 matchs, en observation)' }; }
  // CANAUX TERRE ET MARQUAGE (règle du propriétaire, 2026-11-26 ; outils/marquage_canaux_terre.js) : les maisons du canal Terre vertical (M13, M14, M15)
  // et horizontal (M4, M8, M12) marquent quand un niveau à 1 point de la base y devient 2 points dans la résultante (point rouge), même si la Terre de la
  // résultante n'est pas saturée. Au moins une telle maison (rouge, Terre de la résultante ouverte) → les deux équipes marquent.
  // Mesure d'origine, 117 matchs : oui → les deux marquent 56 fois sur 86 ; non → 10 fois sur 31 (chiffres à jour : CANAUX_OBS, outils/constantes.js). À l'aveugle (37) : 26 justes, contre 18 pour la lecture du témoin M5 + M7 qu'elle remplace.
  var CANAUX_OBS = { oui: { oui: 127, sur: 221 }, non: { oui: 32, sur: 63 } };
  function canauxTerre(L) { var b = L.theme.bases, imp = function (f) { return K.niveaux(f).map(function (v) { return v === 1 ? 1 : 0; }); };
    var m = [13, 14, 15, 4, 8, 12].filter(function (h) { var rb = imp(b[h]), rh = imp(h); return [0, 1, 2, 3].some(function (l) { return rb[l] && rh[l]; }) && K.niveaux(L.theme.resultantes[h])[3] !== 2; });
    return { maisons: m, deuxMarquent: m.length > 0, obs: m.length ? CANAUX_OBS.oui : CANAUX_OBS.non }; }
  // MARQUAGE D'UN PÔLE (règle du propriétaire, 2026-11-26 ; remplace dans la page la lecture par parité et niveau, 37/74 à l'aveugle) :
  // les figures marquantes d'un pôle sont lui-même et son front direct (f + 4 : Puer → Via, Aquisitio → Caput), quand elles sont posées dans une maison
  // des canaux Terre (M4, M8, M12, M13, M14, M15) où elles sont saturées — par un point 1 de la base devenu 2, ou d'elles-mêmes si c'est Populus (saturation
  // totale ; correction du 2026-11-26 : Juventus–Venezia, R1 Populus en M8) — avec la Terre de la résultante ouverte. Sans figure marquante, il ne marque pas.
  // Troisième voie (2026-11-27) : le pôle ou son front direct logé en M11 (Eau × Eau) plein.
  // Observé (126 matchs, mesure du 2026-11-27 après le blocage figure par figure) : dans MARQUE_POLE_OBS (outils/mesure_marquage.js).
  var MARQUE_FRAGILE_OBS = { oui: 11, sur: 22 }; // figure du pôle bloquée par un Populus, matchs joués (outils/constantes.js)
  var MARQUE_POLE_OBS = { assure: { oui: 53, sur: 76 }, marque: { oui: 245, sur: 320 }, possible: { oui: 49, sur: 61 }, non: { oui: 79, sur: 111 } }; // matchs joués (outils/constantes.js) ; au 2026-11-29 (213 matchs), les niveaux ne séparaient presque plus (« non » : 66 % ont marqué)
  // PUISSANCE DE MARQUAGE (2026-11-27, règles du propriétaire). Bonne position d'une figure (le pôle, son front direct f + 4, son miroir f + 8) :
  //   dans un canal Terre (M4, M8, M12, M13, M14, M15 : la boucle Terre de chaque front y passe) : la figure réagit — au moins un 1 de la figure rencontre
  //   un 1 de la maison (1 + 1 = 2), sur n'importe lequel de ses 4 niveaux ; la Terre de la résultante n'est pas exigée ;
  //   Populus en base d'un canal Terre (2 + 2 neutre, aucune réaction) : seulement si la Terre de la résultante est saturée (M4 → Albus, M13 → Cauda) ;
  //   le pôle dans sa propre maison : Terre de la résultante saturée, sauf s'il y est chez lui (résultante Populus, neutre comme M16).
  //   marque avec assurance : le pôle ET son front direct en bonne position ; marque : l'un des deux, ou l'un des deux en M11 plein (Eau saturée) ;
  //   marque possible : seul le miroir (ou la quatrième figure du front) ; ne marque pas : aucun.
  // DUEL DES FRONTS (propriétaire, 2026-11-28 : « chaque camp a des attaquants, les fronts, et des défenseurs, les binômes ») : tout le front attaque — la quatrième
  //   figure (f + 12) compte comme le miroir. 161 matchs, 322 pôles : marquage par la règle 206 → 219 justes, marquage affiché 236 → 239, deux marquent 86 → 89,
  //   verdicts inchangés (110). La saturation de la Terre hors des canaux Terre, essayée aussi, faisait perdre 6 verdicts : non retenue. outils/duel_fronts.js.
  // BLOCAGE DANS LA CHAÎNE (2026-11-27, chaîne du propriétaire : « M1 attaque avec M5 et M2 attaque M5 ») : le pôle est celui qui attaque, son front direct (f + 4) est son
  //   moyen, et chacun a son attaquant (le pôle f − 3, le front direct f + 1, le miroir f + 5 ; voir bloqueurs). Pôle bloqué : il n'attaque plus, même avec son front direct,
  //   il ne marque pas. Front direct bloqué : le pôle marque encore par lui-même. Miroir bloqué : il ne compte plus. Paris – Marseille : Rubeus bloqué (Albus intact en M1,
  //   Albus reproduit par Populus en M4) → ne marque pas. 147 matchs : 79 bons verdicts contre 77 avant la chaîne (76 en lisant le blocage figure par figure).
  //   Depuis le 2026-11-28, chaque bloqueur n'agit que sur ses nœuds (zoneBlocage) : le pôle n'est paralysé que si sa propre maison en fait partie.
  //   Une figure posée chez elle ne peut pas y être bloquée (Populus en résultante laisse passer son énergie, voir bloqueurs).
  function marquePole(L, p) { var b = L.theme.bases, c = L[p], P = c.figure, F = mod(P + 4), Mi = mod(P + 8), Q = mod(P + 12), imp = function (f) { return K.niveaux(f).map(function (v) { return v === 1 ? 1 : 0; }); };
    var bonnes = function (f) { var r = [4, 8, 12, 13, 14, 15].filter(function (h) { var rb = imp(b[h]), rh = imp(h); return b[h] === f && (f === 16 ? K.niveaux(L.theme.resultantes[h])[3] === 2 : [0, 1, 2, 3].some(function (l) { return rb[l] && rh[l]; })); });
      // Essayé (duel des fronts, 2026-11-28) : la saturation de la Terre dans n'importe quelle maison. Marquage 206 → 217 juste sur 322 pôles, mais verdicts
      // 110 → 104 sur 161 (les règles du verdict sont réglées sur ce marquage) : non retenu tant que le verdict n'est pas revu avec lui.
      return r; };
    // le pôle dans sa propre maison, Terre de la résultante saturée (propriétaire, 2026-11-27 : Paris – Marseille, Populus en M4 → Albus)
    var rc = L.theme.resultantes[c.maison], chez = K.niveaux(rc)[3] === 2 && rc !== 16 ? [c.maison] : []; // chez lui (résultante Populus) : neutre, ne compte pas (Atlético – Viking)
    var BL = { pole: bloqueurs(L, P, c.maison), front: bloqueurs(L, F), miroir: bloqueurs(L, Mi), quatrieme: bloqueurs(L, Q) }, e11 = K.niveaux(L.theme.resultantes[11])[2] === 2;
    var bp0 = bonnes(P).concat(chez.filter(function (h) { return bonnes(P).indexOf(h) < 0; })), bf0 = bonnes(F), bm0 = bonnes(Mi), bq0 = bonnes(Q); // tout le front attaque (duel des fronts) : f + 12 compte comme le miroir
    var niv = function (a, f, m, m11) { return a.length && f.length ? 'assure' : a.length || f.length || m11 ? 'marque' : m.length ? 'possible' : 'non'; };
    // chaque bloqueur n'agit que sur ses nœuds (zoneBlocage) ; pôle atteint dans sa propre maison : il n'attaque plus, même avec son front direct
    var ZP = zoneDe(L, BL.pole), ZF = zoneDe(L, BL.front), ZM = zoneDe(L, BL.miroir), ZQ = zoneDe(L, BL.quatrieme), hors = function (Z) { return function (h) { return Z.indexOf(h) < 0; }; };
    var libre = function (pos, fig, Z) { return pos.filter(function (h) { return h === fig || (Z.indexOf(h) < 0 && ZP.indexOf(h) < 0); }); }; // une position chez elle laisse passer l'énergie
    var tout = ZP.indexOf(c.maison) >= 0, bp = tout ? [] : bp0.filter(hors(ZP)), bf = tout ? [] : libre(bf0, F, ZF), bm = tout ? [] : libre(bm0, Mi, ZM), bq = tout ? [] : libre(bq0, Q, ZQ),
      m11 = !tout && ZP.indexOf(11) < 0 && (b[11] === P || (b[11] === F && (ZF.indexOf(11) < 0 || F === 11))) && e11;
    var niveau0 = niv(bp0, bf0, bm0.concat(bq0), (b[11] === P || b[11] === F) && e11), niveau = niv(bp, bf, bm.concat(bq), m11);
    // bloque : ce que le blocage a retiré quand il a fait baisser le niveau (sinon null) ; pôle bloqué = tout le pôle
    var p11 = (b[11] === P || b[11] === F) && e11 ? [11] : [], par = function (bl, pos) { return bl.filter(function (x) { return zoneBlocage(L, x.maison).some(function (n) { return pos.indexOf(n) >= 0; }); }); };
    var perdus = niveau === niveau0 ? [] : tout ? [{ role: 'pôle', figure: P, par: par(BL.pole, [c.maison]), positions: bp0.concat(bf0, p11, bm0, bq0), tout: true }]
      : [['pôle', P, BL.pole, bp0.filter(function (h) { return bp.indexOf(h) < 0; })], ['front direct', F, BL.front.concat(BL.pole), bf0.filter(function (h) { return bf.indexOf(h) < 0; }).concat(b[11] === F && e11 && !m11 ? [11] : [])],
        ['miroir', Mi, BL.miroir.concat(BL.pole), bm0.filter(function (h) { return bm.indexOf(h) < 0; })], ['quatrième figure du front', Q, BL.quatrieme.concat(BL.pole), bq0.filter(function (h) { return bq.indexOf(h) < 0; })]].filter(function (x) { return x[3].length; })
        .map(function (x) { return { role: x[0], figure: x[1], par: par(x[2], x[3]), positions: x[3] }; }).filter(function (x) { return x.par.length; });
    var maisons = bp.concat(bf, m11 ? [11] : [], niveau === 'possible' ? bm.concat(bq) : []).filter(function (h, i, t) { return t.indexOf(h) === i; }).sort(function (x, y) { return x - y; });
    // MARQUAGE FRAGILE (2026-11-28, blocage total du propriétaire : « Populus en base fait la figure de repos de la maison bloquer son adversaire ») : signal, pas une règle.
    var popB = BL.pole.filter(function (x) { return x.type === 'populus'; }), oF = MARQUE_FRAGILE_OBS;
    return { marque: niveau !== 'non', niveau: niveau, niveauSansBlocage: niveau0, bloque: perdus.length ? perdus : null, bloqueurs: BL, zones: { pole: ZP, front: ZF, miroir: ZM, quatrieme: ZQ }, maisons: maisons, positions: { pole: bp, front: bf, miroir: bm, quatrieme: bq, m11: m11 }, avantage: bp.length + bf.length, figures: [P, F, Mi, Q], obs: MARQUE_POLE_OBS[niveau],
      fragile: popB.length ? { texte: 'marquage fragile : la figure du pôle est bloquée par Populus en M' + popB.map(function (x) { return x.maison; }).join(', M') + ' (blocage total) — ' + oF.oui + ' pôles sur ' + oF.sur + ' ont marqué dans ce cas' } : null }; }
  // ESTIMATION DES BUTS (2026-11-27, à la demande du propriétaire) : arrêts × nœud double M11 (Eau × Eau). M11 est plein quand la résultante de M11 a l'Eau
  // saturée (⇔ Eau active en base de M11). 126 matchs (arrêts sur les 16 maisons depuis le 2026-11-27) : arrêt et M11 plein 4,28 buts (43 matchs) ; arrêt, M11 vide 3,39 (36) ;
  // sans arrêt, M11 plein 3,07 (28) ; ni l'un ni l'autre 2,21 (19). Mis à jour sur 213 matchs joués (2026-11-29) : 3,57 (76) ; 3,03 (67) ; 2,90 (40) ; 2,80 (30) — l'écart se resserre. Erreur moyenne, chaque match jugé sans lui-même : 1,514 (1,526 avec les arrêts M1–M15). Chiffres à jour : BUTS_OBS (outils/constantes.js).
  var BUTS_OBS = { AE: { sur: 100, buts: 343, plus25: 67, plus35: 51 }, A: { sur: 86, buts: 269, plus25: 53, plus35: 40 }, E: { sur: 55, buts: 154, plus25: 26, plus35: 15 }, rien: { sur: 43, buts: 122, plus25: 23, plus35: 13 } };
  // POPULUS ET FIGURES CHEZ ELLES (propriétaire, 2026-11-27) : avec Populus en base, les figures posées dans leur maison de repos (M1–M15) font monter les buts ;
  // sans Populus, ils sont déjà nombreux. Écart moyen à la valeur arrêts × M11 sur 126 matchs : avec Populus et 0 chez elle −0,32 (26 matchs), 1 −0,14 (30),
  // 2 et plus +0,65 (13) ; sans Populus +0,07 (57). Erreur moyenne, chaque match jugé sans lui-même : 1,528 (arrêts × M11 seuls : 1,514).
  var POP_CHEZ_OBS = { P0: { ecart: -0.49, sur: 52 }, P1: { ecart: -0.06, sur: 80 }, P2: { ecart: 0.46, sur: 34 }, S: { ecart: 0.12, sur: 118 } }; // matchs joués (outils/constantes.js)
  function butsEstimes(L) { var A = arrets(L), e = K.niveaux(L.theme.resultantes[11])[2] === 2, k = A.nombre ? (e ? 'AE' : 'A') : (e ? 'E' : 'rien'), o = BUTS_OBS[k];
    var b = L.theme.bases, chez = []; for (var h = 1; h <= 15; h++) if (b[h] === h) chez.push(h); var pop = b.slice(1).indexOf(16) >= 0, kp = pop ? 'P' + Math.min(chez.length, 2) : 'S', pc = POP_CHEZ_OBS[kp];
    return { arrets: A, m11Plein: e, cas: k, populus: pop, chezElles: chez, casPopulus: kp, ecartPopulus: pc.ecart, base: Math.round(10 * o.buts / o.sur) / 10, attendus: Math.max(0, Math.round(10 * (o.buts / o.sur + pc.ecart)) / 10), plus25: o.plus25 / o.sur, plus35: o.plus35 / o.sur, obs: o }; }
  // VOLUME DE BUTS PAR LA DISPOSITION DES 4 FRONTS (propriétaire, 2026-12-06, Atlético – Betis 15-1-10-3, 5-5 : « La disposition des 4 fronts (283 matchs
  // joués) dans les tableaux montre carrément le motif des buts ; il reste à le faire appliquer au moteur »). Front d'une figure g : (g − 1) mod 4 ; un front k
  // attaque le front k + 3. Lien = (front de R1 − front de R7 + 4) mod 4 : 0 même front, 1 le front de R1 attaque celui de R7, 2 fronts binômes, 3 le front de R7
  // attaque celui de R1. Sur 283 matchs joués : R1 attaque R7 3,44 buts (88), fronts binômes 3,18 (83), même front 2,92 (48), R7 attaque R1 2,77 (64) ; le même
  // ordre R1 attaque R7 > R7 attaque R1 dans chaque lot (dev 3,81 / 3,29, jv 3,07 / 1,67, nouveaux 3,11 / 2,78). Le volume du moteur = butsEstimes (arrêts × M11,
  // Populus) + l'écart du sens des fronts à la moyenne. Chaque match jugé sans lui-même : erreur 1,477 (Koun seul 1,476), plus / moins de 3,5 : 175 sur 283
  // (Koun seul 169), plus / moins de 2,5 : 170 (Koun seul 173, ancienne carte du fichier 1 168) ; appris sur 213 et jugé sur les 70 nouveaux : 2,5 42 sur 70
  // (Koun seul 40). Chiffres à jour : FRONTS_BUTS_OBS (outils/constantes.js) ; contrôle : outils/fronts_buts.js.
  var FRONTS_BUTS_OBS = { meme: { sur: 48, buts: 140, e1: 76, e2: 64, plus25: 25, plus35: 17, v1: 25, nul: 7, v7: 16 }, r1: { sur: 89, buts: 307, e1: 173, e2: 134, plus25: 62, plus35: 48, v1: 36, nul: 20, v7: 33 }, binomes: { sur: 83, buts: 264, e1: 165, e2: 99, plus25: 49, plus35: 31, v1: 45, nul: 22, v7: 16 }, r7: { sur: 64, buts: 177, e1: 94, e2: 83, plus25: 33, plus35: 23, v1: 21, nul: 22, v7: 21 }, tous: { sur: 284, buts: 888, e1: 508, e2: 380, plus25: 169, plus35: 119, v1: 127, nul: 71, v7: 86 } };
  var SENS_FRONTS = ['meme', 'r1', 'binomes', 'r7'], SENS_TEXTE = { meme: 'même front', r1: 'le front de R1 attaque celui de R7', binomes: 'fronts binômes', r7: 'le front de R7 attaque celui de R1' };
  function volumeFronts(L) { var fr = function (g) { return (g - 1) % 4; }, z1 = fr(L.R1.figure), z7 = fr(L.R7.figure), lien = (z1 - z7 + 4) % 4, sens = SENS_FRONTS[lien];
    var o = FRONTS_BUTS_OBS[sens], T = FRONTS_BUTS_OBS.tous, B = butsEstimes(L), r1 = function (x) { return Math.round(10 * x) / 10; };
    var correction = Math.round(100 * (o.buts / o.sur - T.buts / T.sur)) / 100, brut = Math.max(0, B.attendus + correction), att = r1(brut); // la ligne se lit sur la valeur exacte
    var e1 = r1(brut * o.e1 / o.buts), e2 = r1(att - e1), ligne = brut > 3.5 ? 'OVER 3.5' : brut > 2.5 ? 'OVER 2.5' : brut >= 1.5 ? 'UNDER 2.5' : 'UNDER 1.5';
    var vf = function (x) { return String(x).replace('.', ','); }, pc = function (a) { return Math.round(100 * a / o.sur); };
    return { lien: lien, sens: sens, sensTexte: SENS_TEXTE[sens], fronts: { R1: 'ABCD'[z1], R7: 'ABCD'[z7] }, koun: B.attendus, correction: correction, brut: brut, attendus: att, equipe1: e1, equipe2: e2, ligne: ligne,
      plus25: o.plus25 / o.sur, plus35: o.plus35 / o.sur, obs: o,
      texte: SENS_TEXTE[sens] + ' · ' + vf(att) + ' buts attendus (Koun ' + vf(B.attendus) + ', fronts ' + (correction >= 0 ? '+' : '−') + vf(Math.abs(correction).toFixed(2)) + ') · équipe 1 ' + vf(e1) + ' / équipe 2 ' + vf(e2) +
        ' · matchs joués de ce sens : ' + o.sur + ', ' + vf((o.buts / o.sur).toFixed(2)) + ' buts, plus de 2,5 ' + pc(o.plus25) + ' %, plus de 3,5 ' + pc(o.plus35) + ' %' }; }
  // FIABILITÉ DU MARQUAGE PAR ÉQUIPE (propriétaire, 2026-12-06 : « ajoute dans le verdict : équipe 1 marque 100 % fiable, équipe 2 marque 45 % fiable »),
  // avec le blocage des maisons (matrice Eau/Terre du propriétaire, validation/ETUDE-BLOCAGE-MAISONS.md). Le moteur annonce, pour chaque équipe, « marque » ou
  // « ne marque pas » (hiérarchie : règle de marquage, ou imposé par la victoire) ; sa fiabilité est la part des matchs joués où la même annonce, dans la même
  // classe, a été juste. Classe = annonce × raison (imposé, ou niveau assuré / marque / possible / non) × maison du pôle selon la matrice : chez lui (case verte
  // « zéro », sa maison de repos), canal Terre libre, ou canal Terre bloqué. Une classe de moins de 10 pôles laisse la place à la classe sans la maison, puis à
  // l'annonce seule. Test (2026-12-06) : classes apprises sur les 213 premiers matchs, jugées sur les 70 nouveaux : erreur quadratique 0,1857 contre 0,1873 (sur les 69 d'avant le 06/12 : 0,1875 contre 0,1893)
  // pour l'annonce seule. Chiffres : MARQUE_FIAB_OBS (outils/constantes.js ; matchs joués, S13). Ne change aucune annonce : il la chiffre.
  var MARQUE_FIAB_OBS = { marque: { justes: 382, sur: 497 }, 'marque|assure': { justes: 53, sur: 76 }, 'marque|assure|bloquee': { justes: 14, sur: 21 }, 'marque|assure|chez': { justes: 10, sur: 14 }, 'marque|assure|terre': { justes: 29, sur: 41 }, 'marque|impose': { justes: 35, sur: 40 }, 'marque|impose|bloquee': { justes: 24, sur: 28 }, 'marque|impose|chez': { justes: 7, sur: 7 }, 'marque|impose|terre': { justes: 4, sur: 5 }, 'marque|marque': { justes: 245, sur: 320 }, 'marque|marque|bloquee': { justes: 96, sur: 123 }, 'marque|marque|chez': { justes: 22, sur: 28 }, 'marque|marque|terre': { justes: 127, sur: 169 }, 'marque|possible': { justes: 49, sur: 61 }, 'marque|possible|bloquee': { justes: 37, sur: 49 }, 'marque|possible|chez': { justes: 12, sur: 12 }, non: { justes: 27, sur: 71 }, 'non|non': { justes: 27, sur: 71 }, 'non|non|bloquee': { justes: 20, sur: 57 }, 'non|non|chez': { justes: 2, sur: 4 }, 'non|non|terre': { justes: 5, sur: 10 } };
  function maisonPole(L, p) { var f = L[p].figure, h = L[p].maison; return f === h ? 'chez' : K.niveaux(f)[3] === K.niveaux(h)[3] ? 'terre' : 'bloquee'; }
  function fiabiliteMarque(L, p, X) { var a = X.marque ? 'marque' : 'non', r = X.impose ? 'impose' : X.propre.niveau, h = maisonPole(L, p), cles = [a + '|' + r + '|' + h, a + '|' + r, a], k = null, o = null, i;
    for (i = 0; i < cles.length && !k; i++) if (MARQUE_FIAB_OBS[cles[i]] && (MARQUE_FIAB_OBS[cles[i]].sur >= 10 || i === cles.length - 1)) { k = cles[i]; o = MARQUE_FIAB_OBS[k]; }
    var MAI = { chez: 'pôle chez lui (case verte « zéro »)', terre: 'canal Terre libre dans sa maison', bloquee: 'canal Terre bloqué dans sa maison' };
    if (!o) return { annonce: X.marque, classe: null, maison: h, justes: 0, sur: 0, pct: null, texte: '' };
    var pct = Math.round(100 * o.justes / o.sur), crit = (X.impose ? 'imposé par la victoire' : 'niveau « ' + X.propre.niveau + ' »') + (k === cles[0] ? ', ' + MAI[h] : '');
    return { annonce: X.marque, classe: k, maison: h, justes: o.justes, sur: o.sur, pct: pct,
      texte: (X.marque ? 'marque' : 'ne marque pas') + ' — ' + pct + ' % fiable (' + o.justes + ' sur ' + o.sur + ' matchs joués semblables : ' + crit + ')' }; }
  // MARQUAGE INÉVITABLE (propriétaire, 2026-12-11 : « Oui », à la proposition d'afficher « marquage inévitable » dans la fiabilité du marquage du vainqueur
  // d'une victoire nette, appuyée ou assurée ; en observation ; validation/ETUDE-MARQUAGE-INEVITABLE.md, outils/marquage_inevitable.js). « Inévitable » = au moins
  // 9 fois sur 10 sur le lot dev et sur les matchs suivants (comme les actions inévitables de l'archive). Le vainqueur annoncé d'une victoire nette, appuyée
  // (Populus en M15) ou assurée a marqué au moins un but dans MARQUE_INEVITABLE_OBS des matchs joués ; les 241 lectures de l'onglet ÉTUDE n'y ajoutent rien
  // au-delà du hasard. Affichage seulement : l'annonce « marque » du vainqueur (déjà imposée par la victoire), sa classe de fiabilité et le verdict ne changent pas.
  // Chiffres : MARQUE_INEVITABLE_OBS (outils/constantes.js ; matchs joués, S13 ; dev = lot dev, suite = matchs joués ensuite).
  var MARQUE_INEVITABLE_OBS = { justes: 75, sur: 79, dev: { justes: 34, sur: 35 }, suite: { justes: 41, sur: 44 } };
  function marquageInevitable(V, p) { var d = V.decision, w = d.resultat === '1' ? 'R1' : d.resultat === '2' ? 'R7' : null, q = [], o = MARQUE_INEVITABLE_OBS;
    if (w !== p) return null; if (d.force === 'nette') q.push('nette'); if (d.appuyee) q.push('appuyée'); if (d.assuree) q.push('assurée'); if (!q.length) return null;
    return { qualificatifs: q, justes: o.justes, sur: o.sur, pct: Math.round(100 * o.justes / o.sur), obs: o,
      texte: 'marquage inévitable (en observation) : vainqueur d\'une victoire ' + (q.length > 1 ? q.slice(0, -1).join(', ') + ' et ' + q[q.length - 1] : q[0]) + ' ; le vainqueur d\'une victoire nette, appuyée ou assurée a marqué ' + o.justes + ' fois sur ' + o.sur + ' sur les matchs joués (' + o.dev.justes + ' sur ' + o.dev.sur + ' sur le lot dev, ' + o.suite.justes + ' sur ' + o.suite.sur + ' ensuite)' }; }
  // INCAPACITÉ DE MARQUAGE (propriétaire, 2026-12-11 : « Insert l'incapacité de marquage. Si le front direct du pôle et le miroir du pôle sont toutes les deux
  // absentes du thème ce pôle ne marque pas. Exemple ce theme mères 13-13-14-15 » ; en observation ; validation/ETUDE-INCAPACITE-MARQUAGE.md,
  // outils/incapacite_marquage.js). Règle écrite le 2026-12-11, avant les chiffres : le front direct f + 4 et le miroir f + 8 du pôle ne sont posés en base
  // dans aucune des 16 maisons (les résultantes ne comptent pas : dans l'exemple, Amissio, miroir de Puella, R7 en M3, n'est que la résultante de M7, et le
  // propriétaire la compte absente). Jugée sur les matchs joués : hors vainqueur annoncé, « ne marque pas » y est moins souvent juste que l'annonce actuelle
  // (INCAPACITE_MARQUAGE_OBS.horsVainqueur) ; elle reste donc en observation (protocole). Affichage seulement : l'annonce, sa classe de fiabilité et le verdict
  // ne changent pas, et le vainqueur annoncé garde son but (partie 1 de la hiérarchie). Chiffres : INCAPACITE_MARQUAGE_OBS (outils/constantes.js ; matchs joués,
  // S13 ; justes = pôles touchés qui n'ont pas marqué).
  var INCAPACITE_MARQUAGE_OBS = { justes: 23, sur: 92, horsVainqueur: { justes: 20, sur: 62, annonce: 42 } };
  function incapaciteMarquage(L, p, vainqueur) { var f = L[p].figure, F = mod(f + 4), Mi = mod(f + 8), b = L.theme.bases, o = INCAPACITE_MARQUAGE_OBS, h;
    for (h = 1; h <= 16; h++) if (b[h] === F || b[h] === Mi) return null;
    return { pole: p, figure: f, front: F, miroir: Mi, vainqueur: !!vainqueur, justes: o.justes, sur: o.sur, pct: Math.round(100 * o.justes / o.sur), obs: o,
      texte: 'incapacité de marquage (en observation) : front direct ' + K.nom(F) + ' et miroir ' + K.nom(Mi) + ' absents du thème ; dans ce cas, le pôle n\'a pas marqué '
        + o.justes + ' fois sur ' + o.sur + ' matchs joués' + (vainqueur ? ' ; vainqueur annoncé : il garde son but (la victoire passe avant le marquage)' : '') }; }
  // NUL CONFIRMÉ (propriétaire, 2026-12-06 : « Oui, vas-y », à la proposition : « nul confirmé quand les deux pôles ont le même état de Terre »).
  // Règle écrite le 2026-12-06, avant d'être jugée : quand le moteur annonce une égalité, elle est « confirmée » si les deux pôles ont le même état de Terre
  // dans leur maison (matrices de blocage, d'activation et de saturation, validation/ETUDE-BLOCAGE-MAISONS.md) : chez lui (maison de repos), Terre bloquée
  // (niveaux différents), Terre activée (1 + 1) ou Terre saturée (2 + 2). Vue sur les matchs qui l'ont fait apparaître (les 282 joués au 2026-12-06) :
  // 14 égalités justes sur 19 quand les états sont les mêmes, 26 sur 53 sinon. Elle n'est jugée que sur les matchs joués ensuite (lot « apres » de
  // outils/corpus.js) : NUL_CONFIRME_OBS.nouveaux ; le surveillant la juge sur chaque match dont le score est connu (S23). En observation : la décision ne change pas.
  var NUL_LEVE_OBS = { juste: 2, nul: 0, faux: 0, sur: 2 }; // matchs joués où le nul est levé (outils/constantes.js)
  var NUL_CONFIRME_OBS = { exploration: { memes: { justes: 12, sur: 16 }, differents: { justes: 25, sur: 48 } }, nouveaux: { memes: { justes: 0, sur: 0 }, differents: { justes: 0, sur: 0 } } };
  function etatTerre(L, p) { var f = L[p].figure, h = L[p].maison, a = K.niveaux(f)[3], b = K.niveaux(h)[3]; return f === h ? 'chez lui' : a !== b ? 'Terre bloquée' : a === 1 ? 'Terre activée' : 'Terre saturée'; }
  function nulConfirme(L, d) { if (!d || d.resultat !== 'N') return null;
    var e1 = etatTerre(L, 'R1'), e7 = etatTerre(L, 'R7'), oui = e1 === e7, o = NUL_CONFIRME_OBS, x = o.exploration[oui ? 'memes' : 'differents'], n = o.nouveaux[oui ? 'memes' : 'differents'];
    return { confirme: oui, R1: e1, R7: e7, obs: o,
      texte: (oui ? 'nul confirmé' : 'nul non confirmé') + ' (règle du 06/12, en observation : les deux pôles ont ' + (oui ? 'le même' : 'un') + ' état de Terre' + (oui ? '' : ' différent') + ' dans leur maison — R1 ' + e1 + ', R7 ' + e7 + ') — '
        + x.justes + ' égalités justes sur ' + x.sur + ' dans ce cas sur les matchs qui l\'ont fait apparaître ; nouveaux matchs joués : ' + (n.sur ? n.justes + ' sur ' + n.sur : 'aucun encore') }; }
  // B4 — PÔLE BLOQUÉ PAR SON ANTAGONISTE REPRODUIT AU REPOS (règle du propriétaire du 2026-12-09, étude « énergie des maisons », venue avec la mise à jour
  // « lot 25 » ; intégrée le 2026-12-11, propriétaire : « Oui, intègre B4 » ; validation/AUDIT-LOT25.md) : le pôle de figure g est bloqué quand Populus est posé
  // en base dans la maison de repos de son antagoniste A = g − 3 — l'antagoniste y est reproduit en résultante. Sur une égalité, si un seul des deux pôles
  // est bloqué ainsi, l'autre gagne (étape « b4 » du verdict). Mesurée avant d'être intégrée : verdicts justes 178 → 179 sur les 283 matchs joués (4 égalités
  // devenues des victoires justes, 3 nuls perdus). Chiffres : B4_OBS (outils/constantes.js ; matchs joués où la règle change l'égalité en victoire).
  var B4_OBS = { juste: 4, nul: 3, faux: 0, sur: 7 };
  function b4Bloque(L, p) { var g = L[p].figure, A = mod(g - 3); return { pole: p, figure: g, antagoniste: A, bloque: L.theme.bases[A] === 16 }; }
  // FRONT DIRECT DANS LA MAISON ANTAGONISTE (propriétaire, 2026-12-11 : « Dans le thème dans une maison antagoniste plus le front direct d'un pôle se trouve
  // dans maison mets en bas au coin de la maison un petit carré rouge toute rouge de même dans la vérification »). Lecture seulement, le verdict n'en dépend pas.
  // La maison antagoniste d'une figure f est la maison de repos de son antagoniste, M(f − 3) : c'est le 💔 de la pyramide (« figure dans la maison de son
  // antagoniste », base ou résultante) et la lecture de Rome – Monza (2026-12-06, vérification : « le front du pôle de R7 est directement dans la maison
  // antagoniste » = Rubeus, front direct de Caput, posé en M4, maison d'Albus ; validation/ETUDE-POLES-ZERO-BUT.md). Pour chaque pôle de figure g, son front
  // direct F = g + 4 est cherché dans M(F − 3) = M(g + 1), en base ou en résultante (en M16, la résultante est la base) ; la page marque cette maison d'un
  // petit carré rouge, dans le thème principal et dans le thème de vérification.
  function frontMaisonAntagoniste(L) { var l = [];
    ['R1', 'R7'].forEach(function (p) { var g = L[p].figure, F = mod(g + 4), A = mod(F - 3), couche = L.theme.bases[A] === F ? 'base' : A < 16 && L.theme.resultantes[A] === F ? 'résultante' : null;
      if (couche) l.push({ pole: p, figure: g, front: F, antagoniste: A, maison: A, couche: couche,
        texte: 'front direct de ' + p + ' (' + K.nom(g) + ') : ' + K.nom(F) + ' en ' + couche + ' de M' + A + ', maison ' + (/^[AEIOU]/.test(K.nom(A)) ? 'd\'' : 'de ') + K.nom(A) + ', son antagoniste' }); });
    return l; }
  // HIÉRARCHIE DU VERDICT (2026-11-27, à la demande du propriétaire ; remplace le score prévu). Chaque partie applique SES conditions et ne cède que si
  // elle contredit une partie plus haute :
  //   1. Vainqueur (décision du moteur) → le vainqueur marque.
  //   2. Deux marquent (R1 et R7 marquent tous deux selon la règle de marquage ; M11 plein ne suffit plus, 2026-11-27) → si oui, chaque pôle marque ; si non : le perdant ne marque pas.
  //   3. R1 / R7 marque (règle des figures marquantes) → seulement là où 1 et 2 laissent le choix.
  //   4. Volume de buts (arrêts × M11) → au moins autant de buts que d'équipes qui marquent ; 0 si aucune ne marque.
  //   5. Mi-temps (1-5-12-15, H-MT) → ne désigne que des équipes qui marquent.  Les incidents ne peuvent contredire aucune partie.
  function hierarchie(L) { var V = verdict(L), d = V.decision.resultat, P1 = marquePole(L, 'R1'), P7 = marquePole(L, 'R7'), B = butsEstimes(L), e = B.m11Plein;
    var m = { R1: { marque: P1.marque, propre: P1, impose: null }, R7: { marque: P7.marque, propre: P7, impose: null } };
    // boucles différentes : le vainqueur désigné marque (imposé) — il a marqué 14 fois sur 17 quand la règle de marquage disait le contraire (126 matchs, 2026-11-28) ; le perdant garde sa règle.
    if (V.boucles && V.boucles.domaine && (d === '1' || d === '2')) { var wq = d === '1' ? 'R1' : 'R7'; if (!m[wq].marque) { m[wq].marque = true; m[wq].impose = 'imposé par la victoire (boucles différentes)'; } }
    // LE VAINQUEUR MARQUE (partie 1 de la hiérarchie, 2026-11-28 ; avant : seulement quand aucun pôle ne marquait) : une victoire annoncée impose le but du vainqueur
    // quand sa propre règle de marquage dit le contraire — sans cela le verdict se contredit (une victoire sans but). 126 matchs : 30 vainqueurs imposés, 25 ont marqué.
    else if ((d === '1' || d === '2') && !m[d === '1' ? 'R1' : 'R7'].marque) { var wq2 = d === '1' ? 'R1' : 'R7'; m[wq2].marque = true; m[wq2].impose = 'imposé par la victoire'; }
    var deuxPropre = m.R1.marque && m.R7.marque, imp = m.R1.impose || m.R7.impose, deux = { oui: deuxPropre, raison: deuxPropre ? 'R1 et R7 marquent' + (imp ? ' (le vainqueur par imposition de la victoire)' : ' chacun selon la règle de marquage') : (m.R1.marque ? 'R7' : m.R7.marque ? 'R1' : 'ni R1 ni R7') + ' ne marque pas selon la règle de marquage', impose: false };
    // R1 / R7 marque = la règle de marquage, sur tous les thèmes ; seule exception : le vainqueur annoncé marque toujours (imposé, ci-dessus).
    var n = (m.R1.marque ? 1 : 0) + (m.R7.marque ? 1 : 0), v = B.attendus, aj = null;
    if (d === 'N' && n === 0) { v = 0; aj = 'égalité sans pôle qui marque : 0-0'; } // cohérence : une égalité où personne ne marque ne peut être que 0-0
    else if (v < n) { v = n; aj = n + ' équipes marquent'; }
    // mi-temps : ne désignent que les pôles qui marquent ; pas de but en 1re mi-temps si aucun pôle ne marque (calculé ici, la page ne fait qu'afficher).
    var Y = rythme(L), S = secondeMiTemps(L), mq = function (p) { return m[p].marque; };
    Y.marqueurs = Y.marqueurs.filter(mq); if (!n) Y.butAttendu = false; S.marqueurs = S.marqueurs.filter(mq);
    m.R1.fiabilite = fiabiliteMarque(L, 'R1', m.R1); m.R7.fiabilite = fiabiliteMarque(L, 'R7', m.R7);
    ['R1', 'R7'].forEach(function (p) { var iv = marquageInevitable(V, p), f = m[p].fiabilite; if (iv) { f.inevitable = iv; f.texte += (f.texte ? ' · ' : '') + iv.texte; } }); // marquage inévitable (2026-12-11, en observation)
    ['R1', 'R7'].forEach(function (p) { var ic = incapaciteMarquage(L, p, d === (p === 'R1' ? '1' : '2')), f = m[p].fiabilite; m[p].incapacite = ic; if (ic) { f.incapacite = ic; f.texte += (f.texte ? ' · ' : '') + ic.texte; } }); // incapacité de marquage (2026-12-11, en observation)
    return { decision: d, deux: deux, R1: m.R1, R7: m.R7, buts: { valeur: v, propre: B.attendus, ajuste: aj, detail: B }, mt1: Y, mt2: S }; }
  // Indice contre les boucles (2026-11-28) : 161 matchs, cas où l'indice est à −2 ou moins contre le vainqueur des boucles (mis à jour par la mesure ci-dessous).
  var INDICE_CONTRE_BOUCLES_OBS = { autre: 11, nul: 3, boucles: 2 }; // matchs joués (outils/constantes.js), verdicts finals après la somme symétrique M10/M11
  // Victoire confirmée par la vérification (2026-11-28, renforcée, puis affinée après Al Ettifaq – Al Hilal) : matchs joués, vainqueur annoncé quand ni le thème de
  // vérification ni aucun thème du cycle (2 ou 4) n'annonce le perdant.
  var CONTREDITE_OBS = { gagne: 61, sur: 89, nul: 10, nePerdPas: 71, autres: { gagne: 81, sur: 131 } }; // règle B corrigée : matchs joués (outils/constantes.js)
  var VERIF_CONFIRME_OBS = { gagne: 38, sur: 52, nePerdPas: 44 }; // matchs joués (outils/constantes.js) ; Kifisia – Kalamata 2-2 est passé à l'égalité par la somme symétrique M10/M11
  var POPULUS_M15_OBS = { gagne: 24, sur: 29, nePerdPas: 28, autres: { gagne: 118, sur: 191 } }; // victoire appuyée par Populus en M15 : matchs joués (outils/constantes.js)
  // victoire assurée (2026-12-05) : matchs joués (outils/constantes.js) ; cas 1 : appuyée et aucun dérivé n'annonce l'autre pôle ; cas 2 : victoire nette du pôle attaqué
  var ASSUREE_OBS = { gagne: 30, sur: 33, nePerdPas: 32, appuyee: { gagne: 13, sur: 15, nePerdPas: 15 }, attaque: { gagne: 17, sur: 18, nePerdPas: 17 }, nouveau: { gagne: 0, sur: 1 }, autres: { gagne: 112, sur: 187 }, contredite: { gagne: 10, sur: 10 } };
  // VICTOIRE ASSURÉE ET THÈMES DÉRIVÉS. Son cas « appuyee » lit les verdicts des thèmes dérivés, et la victoire assurée garde la victoire contre l'axe angulaire
  // (propriétaire, 2026-12-05 : « Ok vas ») : le verdict d'un dérivé peut donc dépendre de ses propres dérivés. On les lit par niveaux : au niveau 0, le cas
  // « appuyee » n'est pas cherché ; au niveau k, il lit les dérivés au niveau k − 1 ; le thème affiché est au niveau ASSUREE_PROFONDEUR. ASSUREE_NIVEAU vaut null
  // pour le thème affiché (qualificatif « assurée » calculé), sinon le niveau du verdict en cours. Sur les 65 536 thèmes, les résultats 1N2 sont les mêmes aux
  // niveaux 1, 2 et 3, et le qualificatif « assurée » aux niveaux 2 et 3 ; avec un seul niveau, 6 thèmes se disaient assurés (« aucun dérivé n'annonce le
  // perdant ») alors qu'un dérivé affiché annonçait le perdant (outils/verifier_tout.js).
  var ASSUREE_NIVEAU = null, ASSUREE_PROFONDEUR = 2;
  // THÈME DE VÉRIFICATION ET THÈME SOMME (propriétaire, 2026-11-28) : c'est le moteur qui les calcule, la page ne fait qu'afficher.
  // Vérification : mères = figures de M1, M4, M7, M10. Somme : le principal et sa vérification additionnés maison par maison, qui forment eux-mêmes un thème
  // (vérifié sur les 65 536) : mères M1+M1 = Populus, M2+M4, M3+M7, M4+M10 (= M3) ; R1 y est toujours en M16 et R7 en M6. La page, en vue « thème somme »,
  // donne au moteur les mères du thème somme : tout le verdict affiché est alors calculé sur ce thème.
  function themeVerification(L) { var b = L.theme.bases; return { meres: [b[1], b[4], b[7], b[10]] }; }
  // THÈMES DÉRIVÉS DE L'AXE ANGULAIRE (propriétaire, 2026-11-29 : « intègre la superposition des thèmes dérivés, expose-les ») : chaque thème dérivé a pour mères
  // M1, M4, M7, M10 du précédent ; la chaîne passe par 0 à 2 thèmes puis tourne en boucle de 1, 2 ou 4 (65 536 thèmes). Superposés, les 4 thèmes d'une boucle
  // de 4 donnent Populus dans les 16 maisons ; une boucle de 2, les mères Populus, z, Populus, z (outils/barcelone_boucles.js).
  function themesDerives(L) { var x = L.theme.meres.slice(), vu = {}, ch = [];
    while (!vu[x.join('-')]) { vu[x.join('-')] = ch.length + 1; ch.push(x); x = themeVerification(lire(x)).meres; }
    var d = vu[x.join('-')] - 1, boucle = ch.slice(d), sup = [0, 1, 2, 3].map(function (i) { return boucle.map(function (m) { return m[i]; }).reduce(K.additionner); });
    // derives : tous les thèmes dérivés dans l'ordre, jusqu'à ce que la chaîne revienne sur un thème déjà vu ; retour : 0 = elle revient sur le principal, k = sur le
    // k-ième dérivé. Sur les 65 536 thèmes : retour sur le principal 512, sur le 1er dérivé 3 584, sur le 2e 28 672, sur le 3e 32 768.
    return { derives: ch.slice(1), retour: d, avant: ch.slice(1, d), boucle: boucle, longueur: boucle.length, superposition: sup, annulee: sup.every(function (f) { return f === 16; }) }; }
  function themeSomme(L) { var b = L.theme.bases, v = K.construire(themeVerification(L).meres).bases; return { meres: [1, 2, 3, 4].map(function (h) { return K.additionner(b[h], v[h]); }) }; }
  // MIGRATION DES PÔLES (propriétaire, 2026-12-05 : « Pour les deux thèmes indique les migrations des pôles de R » ; étude : validation/ETUDE-MIGRATION-POLES.md).
  // Chaque pôle garde sa maison dans le thème de vérification : sa première mère est M1 du principal, donc la rotation ne change pas. La migration d'un pôle
  // est le front de sa figure dans la vérification, situé par rapport à son front dans le principal : même front, front prédateur (celui qui l'attaque), front
  // protecteur (son front binôme) ou front proie (celui qu'il attaque). Le pôle est immobile quand sa maison garde la même figure : toujours vrai pour le pôle
  // posé en M1 (Puer en M1 pour R1, Conjunctio en M1 pour R7). Information seulement : la décision 1N2 n'en dépend pas.
  var MIGRATIONS = ['même front', 'front prédateur', 'front protecteur', 'front proie'];
  function migrationPoles(L) { var LV = lire(themeVerification(L).meres), z = function (f) { return (f - 1) % 4; };
    function pole(p) { var a = L[p], b = LV[p], r = ((z(b.figure) - z(a.figure)) % 4 + 4) % 4;
      return { maison: a.maison, maisonVerification: b.maison, principal: { figure: a.figure, front: K.front(a.figure) }, verification: { figure: b.figure, front: K.front(b.figure) },
        relation: r, migration: MIGRATIONS[r], immobile: a.figure === b.figure, fixeEnM1: a.maison === 1 }; }
    return { meresVerification: LV.theme.meres, R1: pole('R1'), R7: pole('R7') }; }
  // MIGRATION DES PÔLES SUR TOUTE LA CHAÎNE DES DÉRIVÉS (propriétaire, 2026-12-05 : « Essaie de voir sur toutes les dérivations jusqu'à la boucle finale, les
  // migrations des pôles R »). M1 ne change pas d'un dérivé à l'autre : R1 et R7 gardent leur maison dans toute la chaîne (vrai pour les 65 536 thèmes). Pour
  // chaque thème (principal, D1 … Dn) : la figure et le front de chaque pôle, la relation de R1 et R7 (même front, l'un attaque l'autre, fronts binômes) et, pour
  // un dérivé, la migration de chaque pôle depuis le thème précédent ; puis le pas qui referme la boucle (Dn → thème de retour). Étude : 282 matchs joués, aucune
  // règle nouvelle pour le nul (validation/ETUDE-MIGRATION-POLES.md, § 9). Information seulement : la décision 1N2 n'en dépend pas.
  var RELATIONS_POLES = ['même front', 'R7 attaque R1', 'fronts binômes', 'R1 attaque R7'];
  function migrationDerives(L) { var TD = themesDerives(L), ch = [L.theme.meres].concat(TD.derives), Ls = ch.map(function (m, i) { return i ? lire(m) : L; }),
      z = function (f) { return (f - 1) % 4; }, n = Ls.length;
    function pas(a, b, p) { var x = a[p].figure, y = b[p].figure, r = ((z(y) - z(x)) % 4 + 4) % 4; return { de: x, vers: y, relation: r, migration: MIGRATIONS[r], immobile: x === y }; }
    function etat(Lx, p) { return { maison: Lx[p].maison, figure: Lx[p].figure, front: K.front(Lx[p].figure) }; }
    var themes = Ls.map(function (Lx, i) { var q = ((z(Lx.R7.figure) - z(Lx.R1.figure)) % 4 + 4) % 4;
      return { id: i ? 'D' + i : 'P', meres: ch[i].slice(), boucle: i >= TD.retour, R1: etat(Lx, 'R1'), R7: etat(Lx, 'R7'), relation: q, duel: RELATIONS_POLES[q],
        depuis: i ? { R1: pas(Ls[i - 1], Lx, 'R1'), R7: pas(Ls[i - 1], Lx, 'R7') } : null }; });
    return { maisons: { R1: L.R1.maison, R7: L.R7.maison }, themes: themes, retour: TD.retour, longueur: TD.longueur,
      fermeture: { de: themes[n - 1].id, vers: themes[TD.retour].id, R1: pas(Ls[n - 1], Ls[TD.retour], 'R1'), R7: pas(Ls[n - 1], Ls[TD.retour], 'R7') } }; }
  // SOMME SYMÉTRIQUE M10/M11 DU THÈME DOUBLE (piste du propriétaire, 2026-11-29 : « pour le nul vérifie la somme symétrique M2,3 et M6,7, M10,11 », « le test concerne
  // le thème double, base et résultante », « je t'ai dit de trouver le nul ») : le thème double fondu en un seul, le thème somme. Quand la base de M11 y reprend M10 (la
  // base de M10 ou sa résultante), les deux maisons symétriques se répondent en base : l'équilibre est fait ; quand c'est la résultante de M11 qui reprend M10, il ne
  // se fait pas. 213 matchs joués (2026-11-29, outils/nul_m10m11_somme.js) : base 18 nuls sur 34, résultante 3 sur 34, ni l'un ni l'autre 29 sur 145 ; la carte des
  // 16 figures de M10+M11 se retrouve d'un lot à l'autre dans les deux sens. M2+M3 et M6+M7 ne donnent rien.
  var SOMME_SYM_OBS = { base: { nuls: 21, sur: 44 }, egalite: { nuls: 8, sur: 10 }, r7: { nuls: 6, sur: 11, r7: 4 }, r1: { justes: 11, sur: 22, nuls: 6 }, resultante: { nuls: 6, sur: 43 }, victoires: { justes: 30, sur: 37 } };
  function sommeSymetrique(L) { var T = K.construire(themeSomme(L).meres), b = T.bases, r = T.resultantes,
      rencontre = b[11] === b[10] ? 'la base de M11 reprend la base de M10' : b[11] === r[10] ? 'la base de M11 reprend la résultante de M10' : r[11] === b[10] ? 'la résultante de M11 reprend la base de M10' : r[11] === r[10] ? 'la résultante de M11 reprend la résultante de M10' : null;
    return { meres: T.meres, m10: { base: b[10], resultante: r[10] }, m11: { base: b[11], resultante: r[11] }, cote: b[11] === b[10] || b[11] === r[10] ? 'base' : r[11] === b[10] || r[11] === r[10] ? 'resultante' : null, rencontre: rencontre, obs: SOMME_SYM_OBS }; }
  // AXE ANGULAIRE DU THÈME DES FILLES (propriétaire, 2026-12-05 : « Vas y » ; études : validation/ETUDE-THEME-DES-FILLES.md, ETUDE-AXE-ANGULAIRE-FILLES.md ;
  // en observation). Le thème des filles prend M5 à M8 du principal comme mères (les filles sont les mères lues niveau par niveau). Signal du nul : R7 y passe
  // dans son front proie (282 matchs joués : 25 nuls sur 55, dans chaque lot). Dans ce signal, deux cas de l'axe angulaire : R7 passe dans son front prédateur
  // de la vérification du principal (mères M1, M4, M7, M10) à celle des filles ; ou M10 garde son front du principal aux filles (le juge M15 a alors l'Eau et la
  // Terre égales : Via, Populus, Fortuna Major ou Fortuna Minor ; validation/DECODAGE-JUGE.md). Ces deux cas : 16 nuls sur 21 matchs joués (trouvé après coup).
  var AXE_OBS = { cas: 21, nuls: 16, regle: { sur: 10, nuls: 9 }, egalite: { sur: 5, nuls: 5 }, gardee: { sur: 6, gagne: 4 } }; // matchs joués (outils/constantes.js)
  function axeAngulaireFilles(L) { var b = L.theme.bases, F = lire([b[5], b[6], b[7], b[8]]), fb = F.theme.bases, Vp = lire([b[1], b[4], b[7], b[10]]), VF = lire([fb[1], fb[4], fb[7], fb[10]]),
      z = function (f) { return (f - 1) % 4; }, rel = function (x, y) { return ((z(y) - z(x)) % 4 + 4) % 4; }, Nm = K.nom, fr = function (f) { return Nm(f) + ', front ' + K.front(f); },
      signal = rel(L.R7.figure, F.R7.figure) === 3, pred = rel(Vp.R7.figure, VF.R7.figure) === 1, m10 = rel(b[10], fb[10]) === 0, oui = signal && (pred || m10);
    var texte = 'axe angulaire du thème des filles (mères ' + F.theme.meres.join('-') + ') : R7 passe de ' + fr(L.R7.figure) + ' à ' + fr(F.R7.figure) + ', son front proie'
      + (pred ? ' ; de la vérification (R7 ' + fr(Vp.R7.figure) + ') à la vérification des filles (R7 ' + fr(VF.R7.figure) + '), R7 passe dans son front prédateur' : '')
      + (m10 ? ' ; M10 garde son front (' + Nm(b[10]) + ' → ' + Nm(fb[10]) + ', front ' + K.front(b[10]) + ')' : '');
    return { meresFilles: F.theme.meres, R7: { principal: L.R7.figure, filles: F.R7.figure, relation: rel(L.R7.figure, F.R7.figure), migration: MIGRATIONS[rel(L.R7.figure, F.R7.figure)] },
      verification: { meres: Vp.theme.meres, R7: Vp.R7.figure }, verificationFilles: { meres: VF.theme.meres, R7: VF.R7.figure, migration: MIGRATIONS[rel(Vp.R7.figure, VF.R7.figure)] },
      m10: { principal: b[10], filles: fb[10], garde: m10 }, signal: signal, predateur: pred, cas: oui ? (pred && m10 ? 'les deux' : pred ? 'predateur' : 'm10') : null, oui: oui, texte: oui ? texte : null, obs: AXE_OBS }; }
  // TERRAIN DE NUL (propriétaire, 2026-12-05 : « Vas y » ; étude : validation/DECODAGE-JUGE.md, § 5 ; en cours d'étude). Le juge M15 naît des témoins M13 et M14
  // niveau par niveau : 2 + 2 → 2, 1 + 2 → 1, 1 + 1 → 2. Terrain de nul : aucun niveau ne passe par 1 + 1 → 2 (q = 0 : aucun rang n'a sa mère et sa fille toutes
  // deux impaires). Le juge Via (deux témoins opposés) y est toujours. 282 matchs joués : 29 nuls sur 75 (39 %), contre 41 sur 207 sinon (20 %), dans chaque lot.
  // Qualificatif seulement : la décision 1N2 ne change pas. Thème principal seulement ; chiffres tenus par outils/constantes.js.
  var TERRAIN_NUL_OBS = { sur: 75, nuls: 29, autres: { sur: 209, nuls: 42 }, via: { sur: 23, nuls: 10 }, victoires: { sur: 51, gagne: 32, nuls: 12 }, egalites: { sur: 24, nuls: 17 } }; // matchs joués (outils/constantes.js)
  function terrainNul(L) { var b = L.theme.bases, un = function (f, l) { return K.niveaux(f)[l] === 1; }, plein = 0, mixte = 0, q = 0;
    for (var l = 0; l < 4; l++) { var x = un(b[13], l), y = un(b[14], l); if (x && y) q++; else if (x || y) mixte++; else plein++; }
    return { m13: b[13], m14: b[14], juge: b[15], plein: plein, mixte: mixte, q: q, oui: q === 0, via: b[15] === 5, obs: TERRAIN_NUL_OBS }; }
  // LES TROIS DUELS DE R1 ET R7 (propriétaire, 2026-11-29 : « réorganise les approches du duel de R1 et R7 »). Boucle impaire : fronts A et C ; boucle paire : B et D.
  // Un front attaque l'autre par l'antagoniste (la figure k attaque k + 3) : A attaque D, D attaque C, C attaque B, B attaque A.
  //  1. MÊME BOUCLE, FRONTS DIFFÉRENTS (A/C ou B/D) : les deux fronts sont binômes ; le duel du pôle se fait en confrontation avec celui de son binôme, mais chacun a
  //     sa propre boucle antagoniste (Puer en A est attaqué par B, Caput en C par D). Approche : appel (Terre + coordination, M1–M10), le marquage commande, égalités.
  //  2. MÊME FRONT : même boucle antagoniste, même niveau. Identiques : la vérification tranche. Miroir (k et k + 8) : chacun a son front direct, la force du front
  //     direct tranche en attendant la vérification ; si elle ne confirme pas, le surveillant le signale. Front direct (l'un est k + 4 de l'autre, Puer et Via) : la
  //     vérification est la lecture qui fait comprendre qui remporte réellement la victoire (le surveillant signale quand elle ne confirme pas le verdict).
  //  3. BOUCLES DIFFÉRENTES : R1 attaque R7 (Puer en A contre Albus en D) ou R7 attaque R1 (Puer en A contre Puella en B). Approche : règle des boucles (arme et
  //     défense), indice contre les boucles, égalités.
  var FR_DUEL = 'ABCD', ATTAQUE_FRONT = { 0: 3, 1: 0, 3: 2, 2: 1 };
  function duel(L) { var g1 = L.R1.figure, g7 = L.R7.figure, z1 = (g1 - 1) % 4, z7 = (g7 - 1) % 4, Nm = K.nom, bcl = function (z) { return z % 2 === 0 ? 'impaire' : 'paire'; },
      par = function (z) { for (var k = 0; k < 4; k++) if (ATTAQUE_FRONT[k] === z) return FR_DUEL[k]; },
      pole = function (g, z) { return { figure: g, front: FR_DUEL[z], boucle: bcl(z), attaquePar: par(z), frontDirect: mod(g + 4) }; }, o = { R1: pole(g1, z1), R7: pole(g7, z7) },
      lab = function (p) { return p + ' (' + Nm(o[p].figure) + ', ' + o[p].front + ')'; };
    if (z1 === z7) { var d = ((g7 - g1) % 16 + 16) % 16; o.type = 2; o.nom = 'même front'; o.sous = d === 0 ? 'identiques' : d === 8 ? 'miroir' : d === 4 ? 'R7 front direct de R1' : 'R1 front direct de R7';
      o.texte = lab('R1') + ' et ' + lab('R7') + ' dans le même front, même boucle antagoniste (' + o.R1.attaquePar + ') : ' + (d === 0 ? 'pôles identiques, la vérification tranche' : d === 8 ? 'en miroir, chacun a son front direct (' + Nm(o.R1.frontDirect) + ', ' + Nm(o.R7.frontDirect) + ') : la force du front direct tranche en attendant la vérification' : (d === 4 ? 'R7 est le front direct de R1' : 'R1 est le front direct de R7') + ', même niveau : la vérification fait comprendre qui remporte'); }
    else if (z1 % 2 === z7 % 2) { o.type = 1; o.nom = 'même boucle, fronts binômes'; o.sous = o.R1.front + '/' + o.R7.front;
      o.texte = lab('R1') + ' et ' + lab('R7') + ' dans la même boucle ' + bcl(z1) + ', fronts binômes : chacun a sa boucle antagoniste (' + o.R1.front + ' attaqué par ' + o.R1.attaquePar + ', ' + o.R7.front + ' par ' + o.R7.attaquePar + ')'; }
    else { o.type = 3; o.nom = 'boucles différentes'; o.attaquant = ATTAQUE_FRONT[z1] === z7 ? 'R1' : 'R7'; o.attaque = o.attaquant === 'R1' ? 'R7' : 'R1'; o.sous = o.attaquant + ' attaque ' + o.attaque;
      o.texte = lab('R1') + ' et ' + lab('R7') + ' dans des boucles différentes : le front de ' + o.attaquant + ' attaque la boucle de front de ' + o.attaque; }
    return o; }
  // DÉPARTAGE DU MÊME FRONT (propriétaire, 2026-11-28, à propos de Club Bruges – Liverpool : « R1 et R7 sont du même front, le départage est que chacun a son
  // front direct ; ici R7 est chez lui et aussi son front direct Cauda en M13 »). Quand R1 et R7 sont dans le même front, chaque pôle compte deux choses : sa figure
  // posée chez elle (dans la maison de son numéro : résultante Populus, l'énergie passe) et son front direct (figure + 4) posé chez lui. Le pôle qui en a le plus
  // l'emporte ; à égalité de points, le départage ne dit rien. Matchs joués (161) : 21 en même front, le départage tranche 4 fois, 4 justes (Union Berlin – Leipzig
  // 1-5, Middlesbrough – Bristol City 2-0, Club Bruges – Liverpool 0-3, Brest – Paris FC 1-0). Lectures plus larges essayées et écartées : front direct seulement posé
  // en base (7 tranchés, 3 justes), pôle chez lui + front direct posé (8 tranchés, 4 justes). En cours d'étude.
  var DEPARTAGE_FRONT_OBS = { tranche: 4, juste: 4 };
  function departageFront(L) { if (L.R1.front !== L.R7.front) return { domaine: false, gagnant: null };
    var b = L.theme.bases, un = function (p) { var g = L[p].figure, fd = mod(g + 4); return { figure: g, chez: b[g] === g, frontDirect: fd, fdChez: b[fd] === fd, points: (b[g] === g ? 1 : 0) + (b[fd] === fd ? 1 : 0) }; },
      a = un('R1'), c = un('R7'), w = a.points > c.points ? '1' : c.points > a.points ? '2' : null,
      d = function (p, x) { return p + ' (' + K.nom(x.figure) + ') ' + (x.chez ? 'chez lui en M' + x.figure : 'pas chez lui') + ', son front direct ' + K.nom(x.frontDirect) + (x.fdChez ? ' chez lui en M' + x.frontDirect : ' pas chez lui'); };
    return { domaine: true, R1: a, R7: c, gagnant: w, texte: 'R1 et R7 dans le même front (' + L.R1.front + ') : départage par le front direct — ' + d('R1', a) + ' ; ' + d('R7', c) }; }
  // MATCHS NOUVEAUX (2026-12-04) : bilan du verdict sur les matchs joués après le dernier changement de ses règles, qui n'ont servi à aucun réglage
  // (outils/corpus.js, lot « apres » ; chiffres tenus par outils/constantes.js). Dernier changement : le 2026-12-11 (B4, règle du propriétaire du 09/12 ; avant : le 06/12, nul levé ; le 2026-12-05, axe angulaire du thème des filles, puis la victoire assurée qui garde la victoire contre lui, réglés
  // aussi sur les 69 matchs joués du 28/11 au 4/12, nouveaux jusque-là : le moteur d'avant y avait 27 justes, « toujours le domicile » 29). Rien n'est affiché
  // tant qu'aucun match n'a été joué depuis. Le verdict l'affiche à côté des chiffres du réglage : l'étape qui décide et
  // le moteur entier, comparé à « toujours le domicile ».
  var NOUVEAUX_OBS = { matchs: 1, justes: 0, domicile: 0, nuls: { poses: 0, justes: 0 }, etapes: { boucles: { justes: 0, sur: 1 } } };
  // RÉSULTANTES COMME LES BASES (propriétaire, 2026-12-06 : « Le système rate trop. Peux-tu faire [que] toutes les résultantes agissent comme binôme qui protège,
  //   qui attaque comme front, comme prédateur, en suivant le principe de la figure λ en sa maison de repos comme résultante à travers Populus en base » ; en
  //   observation ; étude : validation/ETUDE-RESULTANTES-ROLES.md, outils/resultantes_roles.js). Populus posé en base dans la maison λ y donne la figure λ en
  //   résultante, et elle agit (propriétaire, 2026-11-27 : « Populus en M11 permet à Conjunctio de bloquer Puella et de protéger Puer »). La lecture étend ce
  //   principe à toutes les résultantes (interrupteur RESULTANTES_ROLES, voir presences) et refait le verdict entier avec trois rôles :
  //   - prédateur : la résultante A d'une maison (M1–M15) bloque A + 3, comme une base (bloqueurs, type « résultante »), sur ses nœuds comme tout bloqueur ;
  //   - binôme qui protège : le protecteur g − 6, présent en base ou en résultante, attaque l'antagoniste g − 3 ; un bloqueur lui-même bloqué ne bloque plus
  //     (bloqueurs) ; l'indice de victoire compte le protecteur et le front du binôme présents en résultante ;
  //   - attaque de front : dans les boucles différentes, l'arme (front de l'attaquant) et la défense (front du binôme de l'attaqué) sont cherchées en base et en
  //     résultante ; l'indice de victoire compte les fronts où la figure du pôle est présente en résultante.
  //   Matchs joués (RESULTANTES_OBS, outils/constantes.js) : elle ne fait pas mieux que le verdict du moteur ; elle reste donc en observation (validation/
  //   PROTOCOLE.md : une règle n'est adoptée comme verdict que si elle bat les bases de comparaison). Son verdict est affiché à côté ; la décision ne change pas.
  //   Thème principal seulement.
  var RESULTANTES_OBS = { sur: 284, justes: 158, verdict: 179, differe: 45, lecture: 9, moteur: 30, aucun: 6 }; // matchs joués (outils/constantes.js)
  function lectureResultantes(L) { var avant = RESULTANTES_ROLES, V, bl = {}; RESULTANTES_ROLES = true;
    try { V = verdict(L); ['R1', 'R7'].forEach(function (p) { var g = L[p].figure, brut = bloqueurs(L, g, L[p].maison, true), eff = bloqueurs(L, g, L[p].maison);
        bl[p] = { figure: g, antagoniste: mod(g - 3), protecteur: mod(g - 6), bloqueurs: eff, proteges: brut.filter(function (x) { return !eff.some(function (y) { return y.maison === x.maison; }); })
          .map(function (x) { return { maison: x.maison, figure: x.figure, type: x.type, par: bloqueurs(L, x.figure, x.maison, true) }; }) }; }); }
    finally { RESULTANTES_ROLES = avant; }
    var B = V.boucles && V.boucles.domaine ? V.boucles : null;
    return { resultat: V.decision.resultat, type: V.decision.type || null, etape: V.decision.etape, R1: bl.R1, R7: bl.R7, victoireConvergence: V.victoireConvergence.score,
      boucles: B ? { cas: B.cas, gagnant: B.gagnant, attaquant: B.attaquant, arme: B.arme, maisonsArme: B.maisonsArme, defense: B.defense, maisonsDefense: B.maisonsDefense } : null, obs: RESULTANTES_OBS }; }
  // ANCRAGE DES BOUCLES (propriétaire, 2026-12-06 : « un algorithme [qui] dicte [au] moteur la boucle la plus ancrée, solide offensivement et défensivement » ;
  // étude : validation/ETUDE-ANCRAGE-BOUCLES.md). Règle écrite avant toute mesure (protocole) :
  //   force d'une figure g posée dans la maison h, en base ou en résultante (M1–M15 ; la résultante Populus n'agit pas, comme dans la lecture des résultantes) :
  //   dans sa maison de repos (h = g), pleine force, 4 (sa résultante y est Populus : les 4 niveaux saturés ; en résultante, c'est Populus en base dans la
  //   maison g qui la reproduit) ; ailleurs, le nombre de ses niveaux actifs qui rencontrent un niveau actif de la maison (1 + 1 = 2 : règle de l'activation du
  //   2026-11-26, « Caput en M12 active Eau et Terre »), de 0 à 3. « Puer en M1 comme base est offensif ; comme résultante en M1, il est défensif puisqu'il bloque ;
  //   ancré ailleurs, son niveau actif détermine sa force. »
  //   La boucle d'un camp est le front de son pôle : le pôle et son front direct (f + 4) comptent double (« les deux qui vont le plus ensemble »), le miroir
  //   (f + 8) et la quatrième figure (f + 12) comptent une fois. Offense : les forces en base ; une figure n'attaque que si son protecteur (f − 6, dans le front
  //   binôme) est au moins résistant, c'est-à-dire ancré quelque part (base ou résultante) avec une force d'au moins 1. Défense : les forces en résultante.
  //   Ancrage = offense + défense. La boucle la plus ancrée dicte la victoire ; à égalité d'ancrage, aucune ne dicte et le verdict du moteur reste.
  //   Matchs joués : ANCRAGE_OBS (outils/constantes.js). Adoption comme verdict seulement si elle bat le verdict du moteur (validation/PROTOCOLE.md).
  var ANCRAGE_POIDS = [2, 2, 1, 1], ANCRAGE_ROLES = ['pôle', 'front direct', 'miroir', 'quatrième figure'];
  // buts : buts marqués par les camps d'offense 7 ou plus (haut) et inférieure à 3 (bas) — piste vue après la mesure, pas une règle
  var ANCRAGE_OBS = { sur: 284, justes: 117, verdict: 179, differe: 145, ancrage: 34, moteur: 96, aucun: 15, dicte: 255, buts: { haut: { camps: 212, buts: 367 }, bas: { camps: 172, buts: 247 } } }; // matchs joués (outils/constantes.js)
  function forceAncrage(g, h) { if (g === h) return 4; var a = K.niveaux(g), m = K.niveaux(h), n = 0; for (var l = 0; l < 4; l++) if (a[l] === 1 && m[l] === 1) n++; return n; }
  function ancragesFigure(L, g) { var b = L.theme.bases, r = L.theme.resultantes, base = [], res = [], s = function (t) { return t.reduce(function (x, y) { return x + y.force; }, 0); };
    for (var h = 1; h <= 16; h++) { if (b[h] === g) base.push({ maison: h, force: forceAncrage(g, h) }); if (h < 16 && g !== 16 && r[h] === g) res.push({ maison: h, force: forceAncrage(g, h) }); }
    return { figure: g, base: base, resultante: res, offense: s(base), defense: s(res) }; }
  function ancrageBoucle(L, p) { var P = L[p].figure, O = 0, D = 0, fig = [];
    [P, mod(P + 4), mod(P + 8), mod(P + 12)].forEach(function (f, i) { var w = ANCRAGE_POIDS[i], A = ancragesFigure(L, f), Pr = ancragesFigure(L, mod(f - 6)), res = Pr.offense + Pr.defense > 0,
        o = res ? w * A.offense : 0, d = w * A.defense; O += o; D += d;
      fig.push({ role: ANCRAGE_ROLES[i], figure: f, poids: w, base: A.base, resultante: A.resultante, offense: o, defense: d, offenseArretee: res ? 0 : w * A.offense,
        protecteur: { figure: Pr.figure, base: Pr.base, resultante: Pr.resultante, force: Pr.offense + Pr.defense, resistant: res } }); });
    return { pole: p, figure: P, front: 'ABCD'[(P - 1) % 4], offense: O, defense: D, ancrage: O + D, figures: fig }; }
  // enCours : la décision du moteur, qui reste quand les deux boucles sont aussi ancrées l'une que l'autre
  function lectureAncrage(L, enCours) { var a1 = ancrageBoucle(L, 'R1'), a7 = ancrageBoucle(L, 'R7'), d = a1.ancrage > a7.ancrage ? 'R1' : a7.ancrage > a1.ancrage ? 'R7' : null;
    return { R1: a1, R7: a7, dicte: d, ecart: a1.ancrage - a7.ancrage, resultat: d ? (d === 'R1' ? '1' : '2') : (enCours || null), obs: ANCRAGE_OBS }; }
  function verdict(L, sansVerification, profondeur) { var V = verdictBrut(L), Z = m1m10(L), NT = noyauTerre(L); V.noyauTerre = NT; V.m1m10 = Z; V.duel = duel(L);
    if (V.v === null && Z.deuxArrets) { var sz = M1M10_STATS; V.v = '1'; V.force = 'avantage'; V.regle = 'H-M1-M10'; V.statut = sz.ok + ' justes, ' + sz.ko + ' faux sur ' + (sz.ok + sz.ko) + ' appels tranchés'; V.raison = 'liaisons Terre M1–M5 et M10–M14 en arrêt : avantage R1'; }
    // DÉCISION FINALE (priorité aux appels de règles ; égalités possibles via pôles bloqués ou n-n, en cours d'étude depuis 2026-11-27) :
    // la victoire appelée (accord Terre + coordination, ou M1-M10) ; sinon victoire de R1 (domicile). Le score de convergence de victoire reste un indice.
    var VC = victoireConvergence(L); V.victoireConvergence = VC;
    V.decision = V.v ? { resultat: V.v, raison: (V.regle || '') + ' : ' + V.raison + ' · indice : ' + VC.texte } : { resultat: '1', raison: 'aucun vainqueur appelé : avantage du domicile (R1) · indice : ' + VC.texte };
    // TRACE DES ÉTAPES (2026-11-28, pour le surveillant) : chaque règle qui pose une nouvelle décision est inscrite dans V.etapes, dans l'ordre où elle agit.
    // La trace ne change rien au verdict : elle dit seulement quelle étape a décidé, et ce que disait l'étape d'avant.
    var ET = V.etapes = [], vu0 = null, etape = function (id) { if (V.decision !== vu0) { ET.push({ etape: id, resultat: V.decision.resultat, type: V.decision.type || null, avant: vu0 ? vu0.resultat : null }); vu0 = V.decision; } };
    etape(V.v ? (V.regle === 'H-M1-M10' ? 'm1m10' : 'appel') : 'domicile');
    // BOUCLES DIFFÉRENTES (règle du propriétaire, 2026-11-27, en cours d'étude) : R1 et R7 dans des boucles différentes (A/C contre B/D) = le front de l'un
    // attaque l'autre. L'arme de l'attaquant (antagoniste de l'attaqué) est dans son front ; la défense de l'attaqué (antagoniste de l'attaquant) est dans la
    // boucle de son binôme (front de son protecteur). Défense posée dans les Filles (M5–M8) → l'attaqué gagne ; sinon, arme ou défense posée → l'attaquant ;
    // ni arme ni défense posée → R7. Elle commande la victoire dans son domaine (prioritaire sur le marquage qui commande : 8 justes contre 4 sur 18 conflits).
    var BD = boucles(L), Q1 = marquePole(L, 'R1').marque, Q7 = marquePole(L, 'R7').marque; V.boucles = BD;
    if (BD.domaine) { var Nm = K.nom, mh = function (l) { return 'M' + l.join(', M'); }, FRL = 'ABCD', o = BD.obs;
      var txt = BD.cas === 'filles' ? 'la défense de ' + BD.attaque + ' (' + Nm(BD.defense) + ', antagoniste de ' + BD.attaquant + ', boucle de son binôme) est posée dans les Filles (' + mh(BD.maisonsDefense.filter(function (h) { return h >= 5 && h <= 8; })) + ')'
        : BD.cas === 'arme' ? 'l\'arme de ' + BD.attaquant + ' (' + Nm(BD.arme) + ', antagoniste de ' + BD.attaque + ') est posée (' + mh(BD.maisonsArme) + '), sans défense'
        : BD.cas === 'deux' ? 'arme (' + Nm(BD.arme) + ' en ' + mh(BD.maisonsArme) + ') et défense (' + Nm(BD.defense) + ' en ' + mh(BD.maisonsDefense) + ') posées, défense hors des Filles'
        : BD.cas === 'defense' ? 'défense (' + Nm(BD.defense) + ' en ' + mh(BD.maisonsDefense) + ') posée hors des Filles, sans arme' : 'ni arme ni défense posée';
      V.decision = { resultat: BD.gagnant === 'R1' ? '1' : '2', raison: 'boucles différentes : ' + BD.attaquant + ' (' + Nm(L[BD.attaquant].figure) + ', front ' + FRL[(L[BD.attaquant].figure - 1) % 4] + ') attaque ' + BD.attaque + ' (' + Nm(L[BD.attaque].figure) + ', front ' + FRL[(L[BD.attaque].figure - 1) % 4] + ') — ' + txt + ' → victoire de ' + BD.gagnant + ' (' + o.juste + ' justes, ' + o.nul + ' nuls, ' + o.faux + ' faux dans ce cas, sur ' + BOUCLES_OBS.total + ' matchs joués en boucles différentes ; en cours d\'étude) · indice : ' + VC.texte }; }
    // Même boucle — le marquage commande (2026-11-27, propriétaire), CORRIGÉE le 2026-11-28 (la règle « un seul pôle marque, il gagne » faisait 11 justes, 15 faux
    // sur 160 matchs) : seul R1 marque → R1 gagne, sauf s'il marque par M11 plein → R7 gagne (le marqueur par M11 a perdu 7 fois sur 7 ; dans 5 de ces matchs les deux
    // ont marqué) ; seul R7 marque → R1 garde l'avantage du domicile (R1 a gagné 10 fois sur 15, 2 nuls). 31 cas : 21 justes, 5 nuls, 5 faux. Bons verdicts : 126 matchs
    // 70 → 75, 26/11 9 → 12, 27/11 6 → 8 (deux lots jamais vus).
    else if (Q1 !== Q7) { var parM11 = Q1 && marquePole(L, 'R1').positions.m11, w = Q1 && !parM11 ? '1' : Q1 ? '2' : '1';
      V.decision = { resultat: w, raison: (Q1 ? (parM11 ? 'seul R1 marque, par M11 plein : R7 gagne (le seul marqueur par M11 a perdu 3 fois sur 4 ; 284 matchs)' : 'seul R1 marque selon la règle de marquage : R1 gagne') : 'seul R7 marque, mais R1 garde l\'avantage du domicile (R1 a gagné 10 fois sur 15 dans ce cas, 2 nuls ; 284 matchs)') + (w !== (V.v || '1') ? ' (l\'appel « ' + (V.regle || 'avantage du domicile') + ' » désignait ' + ((V.v || '1') === '1' ? 'R1' : 'R7') + ')' : '') + ' · indice : ' + VC.texte }; }
    else if (!Q1 && !Q7) {
      // LES DEUX PÔLES BLOQUÉS (2026-11-27, en cours d'étude ; suite du blocage unique) : hors boucles différentes le marquage commande ; quand aucun pôle ne marque
      // et que les deux figures des pôles sont bloquées, aucun ne prend le dessus : égalité (thème de repos Populus : les deux pôles bloqués par Cauda reproduite en M13).
      // 147 matchs : 1 cas, 1 nul (Tijuana – Pumas 1-1) depuis le blocage par les nœuds (3 cas, 2 nuls, avant).
      var b1 = blocages(L, 'R1'), b7 = blocages(L, 'R7');
      if (b1.length && b7.length) V.decision = { resultat: 'N', type: 'bloques', raison: 'les deux pôles bloqués (R1 en M' + b1.join(', M') + ', R7 en M' + b7.join(', M') + ') et aucun ne marque : égalité (en cours d\'étude : 2 nuls sur 2) · indice : ' + VC.texte };
      else V.decision.raison += ' · aucun pôle ne marque selon la règle de marquage'; }
    etape(BD.domaine ? 'boucles' : Q1 !== Q7 ? 'marquage' : 'bloques');
    // ÉGALITÉ n-n (propriétaire, 2026-11-27 ; en cours d'étude, protocole des 15 essais) : les deux pôles au même niveau de marquage, aucun pôle bloqué, et
    // Populus en base dans la boucle de front d'un pôle → chaque équipe peut marquer le même nombre n de buts. 126 matchs : 11 cas, 5 nuls (45 % ; 21 % en tout ; mesure du 2026-11-28, blocage par les nœuds).
    var EG = egalite(L); V.egalite = EG;
    if (EG.oui) V.decision = { resultat: 'N', type: 'n-n', raison: 'égalité n-n (en cours d\'étude) : ' + EG.raison + ' · indice : ' + VC.texte };
    etape('n-n');
    // THÈME DE VÉRIFICATION (propriétaire, 2026-11-28 : « l'axe angulaire développé en thème de 16 figures montre les zones d'ombre du thème principal » ;
    // en cours d'étude). Mères : les figures de M1, M4, M7, M10. La vérification d'une vérification… : la chaîne garde la première mère (donc les maisons des pôles)
    // et finit toujours sur un point fixe (thème qui est sa propre vérification : mères a, x, Populus, x), un cycle de 2 ou un cycle de 4 thèmes. Nuls selon la
    // longueur du cycle, 160 matchs : point fixe 6/9, cycle de 2 16/65, cycle de 4 15/86. Égalité : point fixe ; ou cycle de 2, vérification qui ne confirme
    // le vainqueur annoncé (aucun des deux thèmes du cycle ne le désigne) et figure de M7 ou de M14 commune au thème et à sa vérification.
    if (!sansVerification && (V.decision.resultat === '1' || V.decision.resultat === '2')) {
      var TV = K.construire(themeVerification(L).meres), LV = lire(TV.meres), dV = verdict(LV, true).decision.resultat,
        communes = [7, 14].filter(function (h) { return TV.bases[h] === L.theme.bases[h]; });
      var vu = {}, x = L.theme.meres, k = 0; while (!vu[x.join('-')]) { vu[x.join('-')] = k + 1; var bx = K.construire(x).bases; x = [bx[1], bx[4], bx[7], bx[10]]; k++; }
      // Point fixe : sauf si la figure répétée du point fixe (mères 2 et 4) est Tristitia — l'équilibre reste en suspens — ou si Populus est en M16 du thème
      // principal — M16 modifie l'équilibre (propriétaire). Les 3 points fixes manqués (Allemagne – Pays-Bas 5-0, Atlético – Dortmund 3-4, Middlesbrough –
      // Bristol City 2-0) ont l'un ou l'autre ; aucun des 6 nuls (2026-11-28, affiné sur ces 9 cas ; sur les 160 matchs, Populus en M16 : 2 nuls sur 11, R1 gagne 7 fois).
      var cycle = k - (vu[x.join('-')] - 1), pf = cycle === 1 && x[1] !== 8 && L.theme.bases[16] !== 16; // un point fixe écarté (Tristitia, Populus en M16) ne revient pas par l'autre voie
      // CYCLE DE 2 (2026-11-28, demande du propriétaire « fouille les cycles de 2 ») : les deux thèmes du cycle ne diffèrent que par l'échange des mères 2 et 4.
      // Aucun des deux ne désigne le vainqueur annoncé, et la figure de M7 ou de M14 est commune au principal et à sa vérification → égalité (65 matchs en cycle de 2 :
      // 6 nuls sur 8 ; avec la seule vérification qui ne confirme pas : 9 sur 16 ; quand le cycle confirme le vainqueur : 2 nuls sur 22).
      var cyc = [x]; for (var ci = 1; ci < cycle; ci++) cyc.push((function (y) { var by = K.construire(y).bases; return [by[1], by[4], by[7], by[10]]; })(cyc[ci - 1]));
      var dC = cycle > 1 ? cyc.map(function (y) { return verdict(lire(y), true).decision.resultat; }) : null, c2 = cycle === 2 ? dC : null,
        mm = cycle === 2 && c2[0] !== V.decision.resultat && c2[1] !== V.decision.resultat && communes.length > 0;
      V.verification = { meres: TV.meres, decision: dV, communes: communes, avant: V.decision.resultat, cycle: cycle, pointFixe: cycle === 1 ? x.slice() : null, pointFixeRetenu: pf, cycle2: c2, verdictsCycle: dC };
      if (pf || mm) V.decision = { resultat: 'N', type: 'verification', raison: (pf ? 'la chaîne des vérifications s\'arrête sur un thème qui est sa propre vérification (point fixe ' + x.join('-') + ') : plus rien ne bouge'
          : 'la chaîne des vérifications oscille entre deux thèmes, et aucun des deux ne désigne ' + (V.decision.resultat === '1' ? 'R1' : 'R7') + ' (ils donnent ' + c2.map(function (v) { return v === 'N' ? 'égalité' : v === '1' ? 'R1' : 'R7'; }).join(' et ') + ') ; la figure de M' + communes.join(' et de M') + ' est la même dans le thème et sa vérification')
          + ' : égalité (en cours d\'étude ; 12 nuls sur 19 dans ces cas, 284 matchs) · indice : ' + VC.texte }; }
    etape('verification');
    // NUL LEVÉ (propriétaire, 2026-12-06 : « Oui, applique-le », après 11-14-10-8, 2-1 pour R1, que la vérification avait changé en égalité). Règle écrite avant
    // la mesure : quand la vérification (point fixe ou cycle de 2) vient de changer une victoire en égalité, la victoire revient si le nul n'est pas confirmé (les deux
    // pôles n'ont pas le même état de Terre dans leur maison) et si la lecture des résultantes désigne le même vainqueur. Les règles suivantes agissent ensuite comme
    // sur toute victoire. Matchs joués : NUL_LEVE_OBS (outils/constantes.js).
    var LR0 = null;
    if (!sansVerification && !profondeur && !RESULTANTES_ROLES && V.decision.type === 'verification' && V.verification && (V.verification.avant === '1' || V.verification.avant === '2')) {
      var eV = V.verification.avant, nL = nulConfirme(L, V.decision); LR0 = lectureResultantes(L);
      if (nL && !nL.confirme && LR0.resultat === eV) { var oL = NUL_LEVE_OBS, pL = eV === '1' ? 'R1' : 'R7';
        V.decision = { resultat: eV, nulLeve: { R1: nL.R1, R7: nL.R7, obs: oL }, raison: 'nul levé (règle du 06/12, en cours d\'étude) : la vérification changeait la victoire de ' + pL + ' en égalité, mais le nul n\'est pas confirmé (R1 '
          + nL.R1 + ', R7 ' + nL.R7 + ') et la lecture des résultantes désigne ' + pL + ' → victoire de ' + pL + ' (matchs joués où la règle s\'applique : ' + oL.juste + ' victoires de ce pôle, ' + oL.nul + ' nuls, ' + oL.faux + ' victoires de l\'autre, sur ' + oL.sur + ') · avant : ' + V.decision.raison };
        etape('nul-leve'); } }
    // INDICE CONTRE LES BOUCLES (2026-11-28, après Real Salt Lake – Vancouver 0-1, où la règle des boucles donnait R1) : quand la victoire des boucles est restée en place
    // et que l'indice de victoire (score de convergence) est à −2 ou moins contre elle, c'est l'autre pôle qui gagne. Appliqué en dernier, sur le verdict principal :
    // la vérification lit le vainqueur des boucles, comme quand elle a été réglée (placé avant elle, la correction ne gagnait que 2 verdicts au lieu de 6). En cours d'étude.
    if (!sansVerification && BD.domaine && V.decision.resultat === (BD.gagnant === 'R1' ? '1' : '2')) { var sB = (BD.gagnant === 'R1' ? 1 : -1) * VC.score, oB = INDICE_CONTRE_BOUCLES_OBS;
      if (sB <= -2) { var vB = BD.gagnant === 'R1' ? '2' : '1'; V.decision = { resultat: vB, contreBoucles: true, raison: 'l\'indice de victoire va contre la règle des boucles (score ' + (VC.score > 0 ? '+' : '') + VC.score + ') : victoire de ' + (vB === '1' ? 'R1' : 'R7') + ' (en cours d\'étude : ' + oB.autre + ' victoires de l\'autre pôle, ' + oB.nul + ' nuls, ' + oB.boucles + ' du vainqueur des boucles sur ' + (oB.autre + oB.nul + oB.boucles) + ' cas) · règle des boucles : ' + V.decision.raison }; } }
    etape('contre-boucles');
    // DÉPARTAGE DU MÊME FRONT (voir departageFront) : il tranche sur tout verdict du même front (une égalité comprise) ; sur les matchs joués, 2 verdicts corrigés
    // (Club Bruges – Liverpool, Union Berlin – Leipzig), aucun perdu. Il lit aussi les thèmes de vérification.
    var DF = departageFront(L); V.departageFront = DF;
    if (DF.gagnant && V.decision.resultat !== DF.gagnant) { var oD = DEPARTAGE_FRONT_OBS; V.decision = { resultat: DF.gagnant, frontDirect: true, avant: V.decision.resultat, raison: DF.texte + ' → victoire de ' + (DF.gagnant === '1' ? 'R1' : 'R7') + ' (en cours d\'étude : ' + oD.juste + ' justes sur ' + oD.tranche + ' matchs joués où ce départage tranche) · avant : ' + V.decision.raison }; }
    else if (DF.gagnant) V.decision.raison += ' · départage du même front : ' + (DF.gagnant === '1' ? 'R1' : 'R7') + ' aussi';
    etape('front-direct');
    // PÔLES IDENTIQUES (propriétaire, 2026-11-28 : « si R1 et R7 sont identiques, la vérification tranche ») : quand les deux pôles sont la même figure, le verdict est
    // celui du thème de vérification (calculé une fois, sans reprendre cette règle à l'intérieur). Matchs joués (161) : 3 cas, la vérification a raison les 3 fois —
    // Aston Villa – Sunderland 0-0 (égalité), Sabah – Barcelona 1-4 et Dinamo Zagreb – Leverkusen 0-2 (R7), où le principal donnait R1. En cours d'étude.
    // Elle ne remplace qu'une victoire : une égalité déjà trouvée (vérification, pôles bloqués, n-n) reste une égalité.
    // Matchs du 28 novembre (jamais vus) : 3 cas de plus — West Ham – Stoke 1-0 et Angers – Lens 2-5, où la vérification se trompe ; Houston – San Jose 3-2, où
    // elle donne Houston mais le moteur garde l'égalité n-n (consigne S6 à trancher). En tout : la vérification juste 4 fois sur 6, le moteur 3.
    if (!sansVerification && !profondeur && L.R1.figure === L.R7.figure && (V.decision.resultat === '1' || V.decision.resultat === '2')) { var Vi = verdict(lire(themeVerification(L).meres), false, 1).decision, avI = V.decision.resultat;
      V.decision = { resultat: Vi.resultat, type: Vi.resultat === 'N' ? 'verification' : undefined, polesIdentiques: true, avant: avI, raison: 'R1 et R7 sont la même figure (' + K.nom(L.R1.figure) + ') : le thème de vérification tranche — ' + (Vi.resultat === 'N' ? 'égalité' : 'victoire de ' + (Vi.resultat === '1' ? 'R1' : 'R7')) + ' (en cours d\'étude : matchs joués, la vérification a eu raison 4 fois sur 7) · vérification : ' + Vi.raison }; }
    etape('poles-identiques');
    // SOMME SYMÉTRIQUE M10/M11 DU THÈME DOUBLE (voir sommeSymetrique ; intégrée le 2026-11-29, en observation) : quand la base de M11 reprend M10 dans le thème somme,
    // une victoire annoncée de R7 devient une égalité (matchs joués : 6 nuls sur 9, R7 n'a gagné que 2 fois) et une égalité annoncée est confirmée (9 nuls sur 11) ;
    // R1, le domicile, garde sa victoire (8 sur 14). Le départage du même front et les pôles identiques gardent leur règle (le surveillant le signale, S19).
    // Verdicts justes sur les matchs joués : 137 → 141 sur 213 (126 premiers 88 → 90, jamais vus 49 → 51). Seulement sur le thème principal.
    if (!sansVerification && !profondeur) { var SS = sommeSymetrique(L), oS = SOMME_SYM_OBS, gS = V.decision.frontDirect || V.decision.polesIdentiques || (V.departageFront && V.departageFront.gagnant === '2'); V.sommeSymetrique = SS;
      if (SS.cote === 'base' && V.decision.resultat === '2' && !gS) V.decision = { resultat: 'N', type: 'somme-symetrique', avant: '2', raison: 'somme symétrique M10/M11 du thème double : dans le thème somme, ' + SS.rencontre + ' (' + K.nom(SS.m11.base) + ') — les deux maisons se répondent en base, l\'équilibre est fait → égalité au lieu de la victoire de R7 (en observation : ' + oS.r7.nuls + ' nuls sur ' + oS.r7.sur + ' matchs joués dans ce cas, R7 n\'a gagné que ' + oS.r7.r7 + ' fois) · avant : ' + V.decision.raison };
      else if (SS.cote === 'base' && V.decision.resultat === 'N') V.decision.raison += ' · somme symétrique M10/M11 du thème double : ' + SS.rencontre + ', l\'équilibre est fait (' + oS.egalite.nuls + ' nuls sur ' + oS.egalite.sur + ' quand le moteur annonce aussi l\'égalité)';
      else if (SS.cote === 'base' && V.decision.resultat === '1') V.decision.raison += ' · somme symétrique M10/M11 du thème double : ' + SS.rencontre + ', mais R1 garde l\'avantage du domicile (' + oS.r1.justes + ' victoires sur ' + oS.r1.sur + ', ' + oS.r1.nuls + ' nuls)';
      else if (SS.cote === 'base') V.decision.raison += ' · somme symétrique M10/M11 du thème double : ' + SS.rencontre + ', mais R7 garde sa règle (' + (V.decision.polesIdentiques ? 'pôles identiques' : 'départage du même front') + ')';
      else if (SS.cote === 'resultante' && V.decision.resultat !== 'N') V.decision.raison += ' · somme symétrique M10/M11 du thème double : ' + SS.rencontre + ', pas d\'équilibre (' + oS.resultante.nuls + ' nuls sur ' + oS.resultante.sur + ' ; la victoire annoncée a tenu ' + oS.victoires.justes + ' fois sur ' + oS.victoires.sur + ')';
      else if (SS.cote === 'resultante') V.decision.raison += ' · la somme symétrique M10/M11 du thème double ne confirme pas l\'égalité (' + SS.rencontre + ' : ' + oS.resultante.nuls + ' nuls sur ' + oS.resultante.sur + ')'; }
    etape('somme-symetrique');
    // victoire que la règle A verrouille (voir plus bas, VICTOIRE CONFIRMÉE) : chaîne des vérifications en cycle de 2 ou de 4, ni le thème de vérification ni
    // aucun thème du cycle n'annonce le perdant
    var verrouA = function () { var r = V.decision.resultat, a = r === '1' ? '2' : '1'; return !!(!sansVerification && V.verification && (V.verification.cycle === 2 || V.verification.cycle === 4) && (r === '1' || r === '2') && V.verification.verdictsCycle && V.verification.verdictsCycle.indexOf(a) < 0 && V.verification.decision !== a); };
    // LES DEUX CAS DE LA VICTOIRE ASSURÉE d'une victoire r du thème principal (voir VICTOIRE ASSURÉE plus bas) ; null hors de ces cas. Le cas « appuyee » demande les
    // verdicts des thèmes dérivés, lus au niveau inférieur (voir ASSUREE_NIVEAU) ; au niveau 0, ce cas n'est pas cherché. Le cas « attaque » ne dépend que du
    // thème : il est cherché à tous les niveaux.
    var memoAss = {}, casAssuree = function (r) { if (r in memoAss) return memoAss[r]; var niv = ASSUREE_NIVEAU === null ? ASSUREE_PROFONDEUR : ASSUREE_NIVEAU;
      var w = r === '1' ? 'R1' : 'R7', l = w === 'R1' ? 'R7' : 'R1', autre = r === '1' ? '2' : '1', oA = ASSUREE_OBS, c = null;
      if (niv >= 1 && L.theme.bases[15] === 16) { var dA, avantN = ASSUREE_NIVEAU; ASSUREE_NIVEAU = niv - 1; try { dA = themesDerives(L).derives.map(function (m) { return verdict(lire(m)).decision.resultat; }); } finally { ASSUREE_NIVEAU = avantN; }
        if (dA.indexOf(autre) < 0) c = { cas: 'appuyee', derives: dA, texte: 'Populus en M15 et aucun des ' + dA.length + ' thèmes dérivés n\'annonce ' + l, obs: oA.appuyee }; }
      if (!c && Math.abs(VC.score) >= 2 && arrets(L).nombre >= 1 && (VC.score > 0) === (r === '1') && V.duel.type === 3 && V.duel.attaque === w)
        c = { cas: 'attaque', texte: 'victoire nette de ' + w + ', le pôle attaqué (le front de ' + l + ' attaque le sien)', obs: oA.attaque };
      return (memoAss[r] = c); };
    // AXE ANGULAIRE DU THÈME DES FILLES (voir axeAngulaireFilles ; propriétaire, 2026-12-05 : « Vas y » ; en observation) : dans ses deux cas, une victoire annoncée
    // devient une égalité, sauf quand une règle du propriétaire la garde (comme pour la somme symétrique) : victoire verrouillée par la vérification (règle A),
    // pôles identiques (la vérification tranche), départage du même front, et victoire assurée (propriétaire, 2026-12-05 : « Ok vas » ; ses deux cas, casAssuree).
    // Une égalité déjà posée reste une égalité. Seulement sur le thème principal. Matchs joués, au moment de l'intégration : verdicts justes 168 → 175 (9 nuls
    // trouvés, 2 victoires justes perdues), puis 176 avec la garde de la victoire assurée (Blackburn – Charlton 1-0 reste une victoire) ; écrite sans garde-fous,
    // la règle gagnait 5 verdicts (validation/ETUDE-AXE-ANGULAIRE-FILLES.md).
    if (!sansVerification && !profondeur) { var AX = axeAngulaireFilles(L), oX = AXE_OBS; V.axeAngulaire = AX;
      if (AX.oui) { var rX = V.decision.resultat, nX = rX === '1' ? 'R1' : 'R7', cX = null,
          gX = rX === 'N' ? null : verrouA() ? 'la victoire est verrouillée par la vérification (règle A)' : V.decision.polesIdentiques ? 'R1 et R7 sont la même figure : la vérification tranche'
            : V.decision.frontDirect || (V.departageFront && V.departageFront.gagnant === rX) ? 'le départage du même front donne ' + nX
            : (cX = casAssuree(rX)) ? 'la victoire est assurée : ' + cX.texte : null;
        if (rX === 'N') V.decision.raison += ' · ' + AX.texte + ' : l\'axe angulaire annonce aussi l\'égalité (' + oX.egalite.nuls + ' nuls sur ' + oX.egalite.sur + ' matchs joués quand le moteur annonce déjà l\'égalité dans ce cas)';
        else if (gX) V.decision.raison += ' · ' + AX.texte + ' : l\'axe angulaire annonce l\'égalité, mais ' + gX + ' ; la victoire reste (' + oX.gardee.gagne + ' victoires sur ' + oX.gardee.sur + ' matchs joués où une règle la garde dans ce cas)';
        else V.decision = { resultat: 'N', type: 'axe-angulaire', avant: rX, raison: AX.texte + ' → égalité au lieu de la victoire de ' + nX + ' (en observation : ' + oX.nuls + ' nuls sur ' + oX.cas + ' matchs joués dans ce cas ; là où la règle change la victoire en égalité, ' + oX.regle.nuls + ' nuls sur ' + oX.regle.sur + ') · avant : ' + V.decision.raison }; } }
    etape('axe-angulaire');
    // B4 (voir b4Bloque ; propriétaire, 2026-12-11 : « Oui, intègre B4 ») : après toutes les règles qui posent une égalité (pôles bloqués, n-n, vérification,
    // somme symétrique, axe angulaire), une égalité devient la victoire du pôle qui n'est pas bloqué, quand un seul des deux l'est. Thème principal et ses
    // thèmes dérivés (verdict complet) ; pas dans les thèmes de vérification ni les pôles identiques. Les qualificatifs qui suivent lisent la nouvelle décision.
    if (!sansVerification && !profondeur && V.decision.resultat === 'N') { var b4a = b4Bloque(L, 'R1'), b4b = b4Bloque(L, 'R7');
      if (b4a.bloque !== b4b.bloque) { var b4x = b4a.bloque ? b4a : b4b, b4w = b4a.bloque ? 'R7' : 'R1', oB4 = B4_OBS;
        V.decision = { resultat: b4w === 'R1' ? '1' : '2', b4: { bloque: b4x.pole, antagoniste: b4x.antagoniste, typeAvant: V.decision.type || null, obs: oB4 }, avant: 'N',
          raison: 'B4 (règle du 09/12) : ' + b4x.pole + ' (' + K.nom(b4x.figure) + ') est bloqué — son antagoniste ' + K.nom(b4x.antagoniste) + ' est reproduit en M' + b4x.antagoniste
            + ', sa maison de repos, par Populus en base ; ' + b4w + ' ne l\'est pas → victoire de ' + b4w + ' au lieu de l\'égalité (matchs joués où la règle s\'applique : '
            + oB4.juste + ' victoires du pôle non bloqué, ' + oB4.nul + ' nuls, ' + oB4.faux + ' victoires du pôle bloqué, sur ' + oB4.sur + ') · avant : ' + V.decision.raison };
        etape('b4'); } }
    if ((V.decision.resultat === '1' || V.decision.resultat === '2') && Math.abs(VC.score) >= 2 && arrets(L).nombre >= 1 && (VC.score > 0) === (V.decision.resultat === '1')) { /* une égalité n'est jamais une « victoire nette » */ V.decision.force = 'nette'; V.decision.raison = 'victoire nette (score de victoire ' + (VC.score > 0 ? '+' : '') + VC.score + ' et ' + arrets(L).nombre + ' arrêt' + (arrets(L).nombre > 1 ? 's' : '') + ') · ' + V.decision.raison; }
    if (V.decision.force === 'nette') ET.push({ etape: 'nette', resultat: V.decision.resultat, qualificatif: true });
    // VICTOIRE CONFIRMÉE PAR LA VÉRIFICATION (2026-11-28, propriétaire « vas-y », puis « renforce-le » ; en cours d'étude). La chaîne des vérifications finit sur un
    // cycle de 2 ou de 4 thèmes, et aucun d'eux n'annonce le perdant (ils annoncent le vainqueur ou une égalité) → victoire confirmée. Qualificatif seulement, la
    // décision ne change pas. Matchs joués : le vainqueur annoncé a gagné 38 fois sur 45 et n'a perdu que 4 fois (jamais vus 7/8 ; cycle de 2 25/29, cycle de 4 13/16) ;
    // autres victoires annoncées 53 sur 87. Première forme (cycle de 2, les deux thèmes annoncent le vainqueur) : 19 sur 22.
    // AFFINÉE (2026-11-28, Al Ettifaq – Al Hilal, où le cycle annonçait Al Ettifaq mais la vérification elle-même Al Hilal) : le thème de vérification — celui qui
    // montre les zones d'ombre du principal — ne doit pas non plus annoncer le perdant. Matchs joués : quand il l'annonce, 9 victoires sur 13 seulement ; sinon
    // 29 sur 32 (126 premiers 26/29, jamais vus 3/3 ; cycle de 2 19/21, cycle de 4 10/11), autres victoires annoncées 62 sur 100.
    // RÈGLE A — VERROUILLÉE (propriétaire, mise à jour 4.2 du 2026-11-29) : la victoire confirmée n'est plus un simple qualificatif ; elle est verrouillée et c'est
    // elle qui pose la décision (étape « confirmee » de la trace). Elle ne change aucun résultat : seulement l'étape qui décide et le texte.
    if (verrouA()) {
      var oC = VERIF_CONFIRME_OBS, gC = V.verification.verdictsCycle.filter(function (r) { return r === V.decision.resultat; }).length;
      V.decision.confirmee = { cycle: V.verification.cycle, pour: gC, texte: 'victoire confirmée et verrouillée par la vérification : le thème de vérification n\'annonce pas ' + (V.decision.resultat === '1' ? 'R7' : 'R1') + ', chaîne de ' + V.verification.cycle + ' thèmes sans contre-verdict (' + gC + ' pour ' + (V.decision.resultat === '1' ? 'R1' : 'R7') + ', ' + (V.verification.cycle - gC) + ' égalité) — ' + oC.gagne + ' victoires sur ' + oC.sur + ' matchs joués dans ce cas, ' + oC.nePerdPas + ' sans défaite' };
      V.decision.verrouille = true; V.decision.type = 'confirmation'; }
    // RÈGLE B CORRIGÉE (propriétaire, 2026-11-29 : « corrige la règle B »). La règle B de la mise à jour 4.2 changeait en égalité toute victoire que la vérification
    // contredit (elle annonce l'autre pôle) : sur les 213 matchs joués, 11 nuls sur 71 (15 %, moins que la moyenne de 23 %), 46 victoires justes perdues, verdicts
    // justes 141 → 109. Aucune des 20 restrictions essayées (boucle, 2e dérivé, thème somme, duel, indice, domicile…) ne gagne, ni sur les 126 premiers ni sur les
    // 87 jamais vus : la contradiction n'annonce pas le nul. Corrigée, elle signale la victoire « contredite » sans la changer — pendant de la règle A : la victoire
    // annoncée a tenu 46 fois sur 71 quand la vérification la contredit, 67 sur 95 sinon.
    if (!sansVerification && V.verification && (V.decision.resultat === '1' || V.decision.resultat === '2') && V.verification.decision === (V.decision.resultat === '1' ? '2' : '1')) {
      var oB = CONTREDITE_OBS; V.decision.contredite = { texte: 'victoire contredite par la vérification : son thème (mères ' + V.verification.meres.join('-') + ') annonce ' + (V.decision.resultat === '1' ? 'R7' : 'R1') + ' — la victoire annoncée a tenu ' + oB.gagne + ' fois sur ' + oB.sur + ' dans ce cas (' + oB.autres.gagne + ' sur ' + oB.autres.sur + ' sans contradiction), ' + oB.nul + ' nuls : la contradiction n\'annonce pas le nul (règle B corrigée)' };
      V.decision.raison += ' · ' + V.decision.contredite.texte; }
    // VICTOIRE APPUYÉE PAR POPULUS EN M15 (proposée le 2026-12-05 ; propriétaire : « Oui » ; en cours d'étude). Populus en M15 : les deux témoins sont identiques
    // (M13 = M14). Trouvée en vérifiant le principe du propriétaire pour le nul, « Populus est en M15 et R1 et R7 chacun a sa front dans les deux thèmes », qui ne
    // donne pas le nul (validation/ETUDE-MIGRATION-POLES.md, § 7) : avec Populus en M15, la victoire annoncée tient bien plus souvent, dans les trois lots de
    // matchs joués. Qualificatif seulement : la décision ne change pas. Thème principal seulement ; chiffres tenus par outils/constantes.js.
    if (!sansVerification && !profondeur && (V.decision.resultat === '1' || V.decision.resultat === '2') && L.theme.bases[15] === 16) {
      var oP = POPULUS_M15_OBS, pP = oP.sur - oP.nePerdPas;
      V.decision.appuyee = { texte: 'victoire appuyée par Populus en M15 (les témoins M13 et M14 sont identiques) : avec Populus en M15, la victoire annoncée a tenu ' + oP.gagne + ' fois sur ' + oP.sur +
        ' sur les matchs joués et le vainqueur annoncé ' + (pP === 0 ? 'n\'a jamais perdu' : pP === 1 ? 'n\'a perdu qu\'une fois' : 'n\'a perdu que ' + pP + ' fois') + ' (' + oP.autres.gagne + ' sur ' + oP.autres.sur + ' sans Populus en M15) — en cours d\'étude' };
      V.decision.raison += ' · ' + V.decision.appuyee.texte; }
    // VICTOIRE ASSURÉE (propriétaire, 2026-12-05 : « D'après tout ce qu'on a étudié, fouille pour mettre un ou des cas de victoire assurée sans contestation » ;
    // en cours d'étude ; validation/ETUDE-VICTOIRE-ASSUREE.md). Aucune victoire n'est sûre à 100 % sur les matchs joués ; ces deux cas, disjoints, sont les plus sûrs
    // trouvés : 25 sur 25 sur les 126 premiers et les jamais vus, 4 sur 6 sur les matchs joués après le dernier réglage (outils/victoire_assuree.js) :
    //   1. victoire appuyée (Populus en M15) et aucun thème dérivé (D1 … Dn, verdict complet du moteur) n'annonce l'autre pôle : 12 sur 13, jamais perdu ;
    //   2. victoire nette du pôle attaqué : duel de boucles différentes, le front du perdant attaque celui du vainqueur, et la victoire est nette : 17 sur 18.
    // Qualificatif seulement : la décision ne change pas. Thème principal seulement ; chiffres tenus par outils/constantes.js. Quand la vérification contredit
    // aussi la victoire (badge « ⚠ Contredite »), le texte le dit avec son bilan : une victoire assurée contredite a tenu 10 fois sur 10.
    if (!sansVerification && !profondeur && ASSUREE_NIVEAU === null && (V.decision.resultat === '1' || V.decision.resultat === '2')) {
      var wA = V.decision.resultat === '1' ? 'R1' : 'R7', lA = wA === 'R1' ? 'R7' : 'R1', oA = ASSUREE_OBS, casA = casAssuree(V.decision.resultat);
      if (casA) { var cA = casA.obs, pA = oA.sur - oA.nePerdPas;
        V.decision.assuree = { cas: casA.cas, derives: casA.derives || null, texte: 'victoire assurée (en cours d\'étude) : ' + casA.texte + ' — ce cas : ' + cA.gagne + ' victoires sur ' + cA.sur + ' sur les matchs joués ; les deux cas de victoire assurée : ' + oA.gagne + ' sur ' + oA.sur +
          ', le vainqueur annoncé ' + (pA === 0 ? 'n\'a jamais perdu' : pA === 1 ? 'n\'a perdu qu\'une fois' : 'n\'a perdu que ' + pA + ' fois') + (oA.nouveau.sur ? ' ; sur les matchs joués après le dernier réglage : ' + oA.nouveau.gagne + ' sur ' + oA.nouveau.sur : '') +
          (V.decision.contredite ? ' ; la vérification annonce ' + lA + ' (victoire contredite), mais une victoire assurée contredite par la vérification a tenu ' + oA.contredite.gagne + ' fois sur ' + oA.contredite.sur + ' sur les matchs joués' : '') + ' ; aucune victoire n\'est sûre à 100 %' };
        V.decision.raison += ' · ' + V.decision.assuree.texte; } }
    // TERRAIN DE NUL (voir terrainNul ; propriétaire, 2026-12-05 : « Vas y » ; en cours d'étude) : qualificatif seulement, sur toute décision (victoire ou égalité).
    if (!sansVerification && !profondeur) { var TN = terrainNul(L), oT = TERRAIN_NUL_OBS, pcT = function (a, n) { return n ? Math.round(100 * a / n) + ' %' : '—'; }; V.terrainNul = TN;
      if (TN.oui) { V.decision.terrainNul = { q: 0, via: TN.via, texte: 'terrain de nul : aucun niveau n\'est simple à la fois dans M13 (' + K.nom(TN.m13) + ') et dans M14 (' + K.nom(TN.m14) + '), aucun passage 1 + 1 → 2 vers le juge (' + K.nom(TN.juge) + ')'
          + (TN.via ? ', les deux témoins sont opposés' : '') + ' — matchs joués : ' + oT.nuls + ' nuls sur ' + oT.sur + ' dans ce cas (' + pcT(oT.nuls, oT.sur) + '), ' + oT.autres.nuls + ' sur ' + oT.autres.sur + ' sinon (' + pcT(oT.autres.nuls, oT.autres.sur) + ')'
          + (TN.via ? ' ; juge Via : ' + oT.via.nuls + ' nuls sur ' + oT.via.sur : '') + (V.decision.resultat === 'N' ? ' ; l\'égalité annoncée y a été juste ' + oT.egalites.nuls + ' fois sur ' + oT.egalites.sur
            : ' ; la victoire annoncée y a tenu ' + oT.victoires.gagne + ' fois sur ' + oT.victoires.sur + ', ' + oT.victoires.nuls + ' nuls') + ' — qualificatif seulement, la décision ne change pas (en cours d\'étude)' };
        V.decision.raison += ' · ' + V.decision.terrainNul.texte; } }
    // RÉSULTANTES COMME LES BASES (voir lectureResultantes ; propriétaire, 2026-12-06 ; en observation) : son verdict est affiché à côté, la décision ne change pas.
    if (!sansVerification && !profondeur && ASSUREE_NIVEAU === null && !RESULTANTES_ROLES) { var LR = LR0 || lectureResultantes(L), oR = RESULTANTES_OBS, nR = function (v) { return v === 'N' ? 'l\'égalité' : v === '1' ? 'R1' : 'R7'; }; V.resultantes = LR;
      LR.meme = LR.resultat === V.decision.resultat;
      LR.texte = 'lecture des résultantes (règle du 06/12, en observation : toutes les résultantes protègent, attaquent et bloquent comme les bases) : ' + (LR.meme ? 'même verdict' : 'elle donne ' + nR(LR.resultat) + ' — là où elle diffère du verdict, sur les matchs joués : elle a eu raison ' + oR.lecture + ' fois, le verdict ' + oR.moteur + ' fois, aucun des deux ' + oR.aucun + ' fois')
        + ' (en tout : ' + oR.justes + ' justes sur ' + oR.sur + ' pour cette lecture, ' + oR.verdict + ' pour le verdict)';
      V.decision.raison += ' · ' + LR.texte; }
    // ANCRAGE DES BOUCLES (voir lectureAncrage ; propriétaire, 2026-12-06 ; en observation) : la boucle la plus ancrée est affichée à côté, la décision ne change pas.
    if (!sansVerification && !profondeur && ASSUREE_NIVEAU === null && !RESULTANTES_ROLES) { var AN = lectureAncrage(L, V.decision.resultat), oA = ANCRAGE_OBS, nA = function (v) { return v === 'N' ? 'l\'égalité' : v === '1' ? 'R1' : 'R7'; },
        bpm = function (o) { return o.camps ? (o.buts / o.camps).toFixed(2).replace('.', ',') : '—'; }, cA = function (p) { var x = AN[p]; return p + ' (' + K.nom(x.figure) + ', front ' + x.front + ') offense ' + x.offense + ', défense ' + x.defense + ', ancrage ' + x.ancrage; },
        arA = []; V.ancrage = AN; AN.meme = AN.resultat === V.decision.resultat;
      ['R1', 'R7'].forEach(function (p) { AN[p].figures.forEach(function (f) { if (f.offenseArretee) arA.push(K.nom(f.figure) + ' (' + f.role + ' de ' + p + ', protecteur ' + K.nom(f.protecteur.figure) + ' sans force)'); }); });
      AN.texte = 'ancrage des boucles (règle du 06/12, en observation : en base une figure attaque, en résultante elle bloque ; pleine force dans sa maison de repos, ailleurs selon ses niveaux actifs ; le pôle et son front direct comptent double ; une figure n\'attaque que si son protecteur est au moins résistant) : '
        + cA('R1') + ' ; ' + cA('R7') + ' — ' + (AN.dicte ? 'la boucle de ' + AN.dicte + ' est la plus ancrée' + (AN.meme ? ', même verdict' : ', elle donne ' + nA(AN.resultat) + ' — là où elle diffère du verdict, sur les matchs joués : elle a eu raison ' + oA.ancrage + ' fois, le verdict ' + oA.moteur + ' fois, aucun des deux ' + oA.aucun + ' fois')
          : 'les deux boucles sont aussi ancrées l\'une que l\'autre : aucune ne dicte, le verdict reste') + (arA.length ? ' ; offense arrêtée faute de protecteur résistant : ' + arA.join(', ') : '')
        + ' (en tout : ' + oA.justes + ' justes sur ' + oA.sur + ' pour cette lecture, ' + oA.verdict + ' pour le verdict ; piste : les camps d\'offense 7 ou plus ont marqué ' + bpm(oA.buts.haut) + ' but par match, ceux d\'offense inférieure à 3 : ' + bpm(oA.buts.bas) + ')';
      V.decision.raison += ' · ' + AN.texte; }
    // NUL CONFIRMÉ (voir nulConfirme ; propriétaire, 2026-12-06 ; en observation) : ne change ni la décision ni l'explication.
    if (!sansVerification && !profondeur) V.nulConfirme = nulConfirme(L, V.decision);
    // DUEL DE TYPE 2 hors pôles identiques (propriétaire, 2026-11-29) : la vérification lit le duel ; elle confirme le verdict ou non (le surveillant le signale, S17).
    if (!sansVerification && !profondeur && V.duel.type === 2 && V.duel.sous !== 'identiques') { var Vd = verdict(lire(themeVerification(L).meres), false, 1).decision.resultat; V.duel.verification = { resultat: Vd, confirme: Vd === V.decision.resultat }; }
    V.decision.duel = V.duel.type; V.decision.raison = 'duel ' + V.duel.type + ' (' + V.duel.nom + (V.duel.type === 1 ? '' : ', ' + V.duel.sous) + ') — ' + V.decision.raison;
    if (V.decision.confirmee) ET.push({ etape: 'confirmee', resultat: V.decision.resultat, qualificatif: !V.decision.verrouille });
    if (V.decision.contredite) ET.push({ etape: 'contredite', resultat: V.decision.resultat, qualificatif: true });
    if (V.decision.appuyee) ET.push({ etape: 'appuyee', resultat: V.decision.resultat, qualificatif: true });
    if (V.decision.assuree) ET.push({ etape: 'assuree', resultat: V.decision.resultat, qualificatif: true });
    if (V.decision.terrainNul) ET.push({ etape: 'terrain-nul', resultat: V.decision.resultat, qualificatif: true });
    V.decision.etape = ET.filter(function (e) { return !e.qualificatif; }).pop().etape; // l'étape qui a posé la décision finale
    // Matchs nouveaux (voir NOUVEAUX_OBS) : thème principal seulement ; la décision ne change pas.
    if (!sansVerification && !profondeur && NOUVEAUX_OBS.matchs) { var oN = NOUVEAUX_OBS, eN = oN.etapes[V.decision.etape];
      V.decision.nouveaux = { etape: eN || null, justes: oN.justes, matchs: oN.matchs, domicile: oN.domicile };
      V.decision.raison += ' · matchs nouveaux, joués après le dernier réglage : ' + (eN ? 'cette étape ' + eN.justes + ' juste' + (eN.justes > 1 ? 's' : '') + ' sur ' + eN.sur : 'cette étape pas encore vue')
        + ' ; le moteur ' + oN.justes + ' justes sur ' + oN.matchs + ' (toujours le domicile : ' + oN.domicile + ')'; }
    return V; }
  // BLOCAGE — une seule définition pour tout le moteur (2026-11-27, chaîne du propriétaire : la figure k attaque k + 3, « M(h+1) attaque M(h+4) », sur les 16 maisons).
  // La figure g est bloquée par son antagoniste A = g − 3 quand A est présent intact :
  //   posé en base et gardant ses points actifs — chacun de ses 1 tombe sur un 2 de la maison, aucune réaction ne le consomme (en M16, filtre final, toujours) ;
  //   ou reproduit par Populus — Populus posé dans la maison A y donne la figure A intacte (thème de repos Populus : chaque maison rend sa figure).
  //   Exemples du propriétaire : Populus en M4 donne Albus, qui bloque Rubeus (Paris – Marseille) ; Populus en M16 bloque Caput.
  // POPULUS (propriétaire, 2026-11-27) : « Populus en résultante laisse passer l'énergie de la figure où résulte Populus, mais aussi Populus en base bloque
  //   l'adversaire de la maison où loge Populus ». Populus en base : la maison rend sa figure, qui bloque son adversaire (ci-dessus). Populus en résultante (la figure
  //   chez elle, thème de repos saturé) : là où elle est chez elle, l'énergie de la figure passe — on ne peut pas l'y bloquer, et elle ne bloque pas (ses 1 rencontrent
  //   ses propres 1). 147 matchs : pôles chez eux que leur antagoniste bloquait, 8 changent de marquage, 6 justes ; lu à l'inverse (la figure chez elle bloque), 10 changent, 2 justes.
  // Le blocage reste à la figure de base (propriétaire) : la figure de la maison ne bloque que reproduite par Populus.
  function bloqueurs(L, g, ici, sansProtection) { var A = mod(g - 3), b = L.theme.bases, r = [];
    if (ici === g) return r; // la figure g posée chez elle (maison ici = g) : résultante Populus, son énergie passe
    for (var h = 1; h <= 16; h++) {
      if (b[h] === A && A !== 16 && K.niveaux(A).every(function (v, l) { return v !== 1 || K.niveaux(h)[l] === 2; })) r.push({ maison: h, figure: A, type: h === 16 ? 'M16' : 'intact' });
      else if (b[h] === 16 && h === A) r.push({ maison: h, figure: A, type: 'populus' });
      else if (RESULTANTES_ROLES && h < 16 && A !== 16 && L.theme.resultantes[h] === A) r.push({ maison: h, figure: A, type: 'resultante' }); // prédateur en résultante
    }
    // binôme qui protège (lecture des résultantes) : le protecteur g − 6, présent en base ou en résultante, attaque A (A + 3 = g − 3) ; un bloqueur lui-même bloqué
    // ne bloque plus. Restent toujours : l'antagoniste en M16 (S15 : « M16 bloque toujours ») et la figure reproduite par Populus (chez elle, on ne la bloque pas).
    if (RESULTANTES_ROLES && !sansProtection) r = r.filter(function (x) { return x.type === 'M16' || x.type === 'populus' || !bloqueurs(L, x.figure, x.maison, true).length; });
    return r; }
  // NŒUDS DU BLOQUEUR (propriétaire, 2026-11-28) : « pour les attaques de front, celui qui bloque bloque pour ses nœuds, aux niveaux actifs en résultante ».
  //   Un bloqueur posé en maison h n'agit que sur les nœuds dont h porte une liaison dans la croix de son front (cela dépend de la maison occupée : haut, droite,
  //   bas ou gauche), aux niveaux à 1 point de la résultante de h. La Terre déviée (rangée M13–M15 du haut, colonne M4–M8–M12 de la gauche) n'est pas comptée,
  //   comme dans l'exemple du propriétaire : Puer en résultante de M1 (haut du front A) bloque Albus sur le Feu et l'Air, en M1, M2, M5 et M6.
  //   147 matchs : pôles en bonne position que ce blocage arrête, 7 sur 12 ont marqué, contre 145 sur 188 pour les autres (blocage partout : 43/58 contre 109/142).
  var PORTE = (function () { var P = {}; for (var h = 1; h <= 16; h++) { var pos = Math.floor((h - 1) / 4), o = [[], [], [], []];
      for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) { if (i === 3 && j === 3) continue; var hor, ver;
        if (i < 3 && j < 3) { hor = [j < 2 ? 3 : 1, i]; ver = [i < 2 ? 0 : 2, j]; } else if (j === 3) { hor = [1, i]; ver = [0, 3]; } else { hor = [2, j]; ver = [3, 3]; }
        var x = 4 * j + i + 1; if (hor[0] === pos) o[hor[1]].push(x); if (ver[0] === pos) o[ver[1]].push(x); }
      P[h] = o; } return P; })(); // P[h][niveau] = nœuds dont la maison h porte la liaison à ce niveau (0 haut, 1 droite, 2 bas, 3 gauche ; même lecture que noeuds)
  function zoneBlocage(L, h) { var r = K.niveaux(L.resu(h)), z = []; for (var l = 0; l < 3; l++) if (r[l] === 1) z = z.concat(PORTE[h][l]); return z; }
  function zoneDe(L, bl) { var z = []; bl.forEach(function (x) { zoneBlocage(L, x.maison).forEach(function (n) { if (z.indexOf(n) < 0) z.push(n); }); }); return z.sort(function (a, c) { return a - c; }); }
  function blocages(L, p) { return bloqueurs(L, L[p].figure, L[p].maison).map(function (x) { return x.maison; }); }
  var EGALITE_OBS = { cas: 23, nuls: 9 };
  function egalite(L) { var b = L.theme.bases, P1 = marquePole(L, 'R1'), P7 = marquePole(L, 'R7'), B1 = blocages(L, 'R1'), B7 = blocages(L, 'R7');
    var boucle = function (f) { var z = (f - 1) % 4; return [z + 1, z + 5, z + 9, z + 13].filter(function (h) { return b[h] === 16; }); }, pb = { R1: boucle(L.R1.figure), R7: boucle(L.R7.figure) };
    var ident = P1.niveau === P7.niveau && !P1.bloque === !P7.bloque, libre = !B1.length && !B7.length, pop = pb.R1.length > 0 || pb.R7.length > 0, oui = ident && libre && pop;
    return { oui: oui, identiques: ident, blocages: { R1: B1, R7: B7 }, populusBoucle: pb, obs: EGALITE_OBS,
      raison: 'pôles au même niveau de marquage (' + P1.niveau + ')' + (libre ? ', aucun pôle bloqué' : ', pôle bloqué par son antagoniste en M' + B1.concat(B7).join(', M')) + (pop ? ', Populus dans la boucle de ' + (pb.R1.length ? 'R1 (M' + pb.R1.join(', M') + ')' : '') + (pb.R1.length && pb.R7.length ? ' et ' : '') + (pb.R7.length ? 'R7 (M' + pb.R7.join(', M') + ')' : '') : ', pas de Populus dans les boucles des pôles') }; }
  var BOUCLES_OBS = { filles: { juste: 17, nul: 6, faux: 7 }, arme: { juste: 17, nul: 11, faux: 19 }, deux: { juste: 18, nul: 15, faux: 10 }, defense: { juste: 9, nul: 5, faux: 2 }, personne: { juste: 9, nul: 5, faux: 3 }, total: 153 }; // matchs joués (outils/constantes.js) ; au 2026-11-29 (213 matchs), le cas « arme » avait plus de faux que de justes
  function boucles(L) { var b = L.theme.bases, f1 = (L.R1.figure - 1) % 4, f7 = (L.R7.figure - 1) % 4, AT = { 0: 3, 1: 0, 3: 2, 2: 1 }, att = AT[f1] === f7 ? 'R1' : AT[f7] === f1 ? 'R7' : null;
    if (!att) return { domaine: false };
    var vic = att === 'R1' ? 'R7' : 'R1';
    var arme = mod(L[vic].figure - 3), defense = mod(L[att].figure - 3), ha = presences(L, arme), hd = presences(L, defense), filles = hd.filter(function (h) { return h >= 5 && h <= 8; });
    var cas = filles.length ? 'filles' : !ha.length && !hd.length ? 'personne' : ha.length && hd.length ? 'deux' : ha.length ? 'arme' : 'defense';
    return { domaine: true, attaquant: att, attaque: vic, arme: arme, maisonsArme: ha, defense: defense, maisonsDefense: hd, cas: cas, gagnant: cas === 'filles' ? vic : cas === 'personne' ? 'R7' : att, obs: BOUCLES_OBS[cas] }; }
  function verdictBrut(L) {
    var K0 = categorieVerdict(L), S = VERDICT_STATS[K0.cat], Q = K0.Q, C = K0.C, cote = K0.v > 0 ? 'R1' : 'R7', v = K0.v ? (K0.v > 0 ? '1' : '2') : null,
      st = S.ok !== undefined ? S.ok + ' justes, ' + S.ko + ' faux sur ' + (S.ok + S.ko) + ' appels tranchés' : '',
      G = K0.G, terre = 'Terre des nœuds diagonaux : R1 ' + G.R1.saturees.length + '/2 (M' + G.R1.maisons.join(', M') + '), R7 ' + G.R7.saturees.length + '/2 (M' + G.R7.maisons.join(', M') + ')', noeuds = 'nœuds de coordination : écart ' + C.ecart;
    if (K0.cat === 'accord') return { v: v, force: 'confirmee', regle: 'H-DIAGONALES-TERRE et H-COORD-VICTOIRE', statut: st, raison: cote + ' : sa Terre et ses nœuds de coordination l\'emportent (' + terre + ' ; ' + noeuds + ')' };
    // Resserrement (2026-11-24, revue sur 106 matchs, à la demande du propriétaire) : seules l'accord Terre + coordination (18 justes, 1 faux ;
    // aveugle 3/0) et H-M1-M10 (dans verdict) appellent. H-REPOS (7/6, aveugle 0/3), la Terre seule (aveugle 5/4) et la coordination seule (8/4, au niveau
    // de « R1 gagne toujours ») ne décident plus : elles restent affichées comme indices.
    if (K0.cat === 'repos' || K0.cat === 'terre' || K0.cat === 'coord') return { v: null, force: null, regle: null, statut: null, indice: { cat: K0.cat, cote: cote, regle: K0.cat === 'repos' ? 'H-REPOS' : K0.cat === 'terre' ? 'H-DIAGONALES-TERRE' : 'H-COORD-VICTOIRE', statut: st }, raison: 'pas d\'appel : seul indice, ' + (K0.cat === 'repos' ? 'H-REPOS (' + cote + ' a ses deux fronts au repos)' : K0.cat === 'terre' ? 'la Terre des nœuds diagonaux (' + terre + ')' : 'les nœuds de coordination (' + noeuds + ')') + ' désigne ' + cote + ', sans l\'accord des deux forces ; à l\'aveugle cet indice seul ne fait pas mieux que le hasard' };
    if (K0.cat === 'oppose') return { v: null, force: null, regle: null, statut: null, raison: 'forces opposées : la Terre des nœuds diagonaux et les nœuds de coordination désignent des pôles différents (' + terre + ' ; ' + noeuds + ')' };
    return { v: null, force: null, regle: null, statut: null, raison: 'aucune force ne se dégage : Terre des nœuds diagonaux et nœuds de coordination à égalité, H-REPOS muet (' + terre + ')' };
  }
  // Lecture comparée : chaque indicateur désigne le pôle favorisé (+1 : R1, −1 : R7, 0 : égal).
  // 1-3 : plus de saturation cumulée dans son front, son front binôme, son binôme ; 4 : moins dans son antagoniste ;
  // 5 : plus d'emplacements (front + front binôme) où le niveau propre du groupe, celui de son front, est saturé.
  function poles(L) {
    var a = analysePole(L, L.R1), e = analysePole(L, L.R7), sg = function (x) { return x > 0 ? 1 : x < 0 ? -1 : 0; };
    var ind = [sg(a.front_.saturation - e.front_.saturation), sg(a.frontBinome.saturation - e.frontBinome.saturation), sg(a.binome.saturation - e.binome.saturation), sg(e.antagoniste.saturation - a.antagoniste.saturation), sg((a.front_.propres + a.frontBinome.propres) - (e.front_.propres + e.frontBinome.propres))];
    var net = ind.every(function (x) { return x > 0; }) ? 'R1' : ind.every(function (x) { return x < 0; }) ? 'R7' : null;
    return { R1: a, R7: e, indicateurs: ind, net: net };
  }
  // CHAÎNE du protecteur : f (la figure du pôle), a = antagoniste (f−3) qui l'attaque, p = protecteur (f−6) qui attaque a. Filiations des trois figures prises deux à deux
  // (somme = XOR exact) : f+a et a+p tombent toujours sur le Circuit Souverain (figures 1-3-5-11-13) ; f+a+(a+p) = f+p. Lecture de structure, pas un verdict.
  function chaine(L) { var T = L.theme, A = K.additionner, chez = function (f) { return T.bases[f] === f || (f < 16 && T.resultantes[f] === f); };
    function un(c) { var f = c.figure, a = mod(f - 3), p = mod(f - 6), s1 = A(f, a), s2 = A(a, p), s3 = A(f, p), circuit = [1, 3, 5, 11, 13];
      return { figure: f, antagoniste: a, protecteur: p, protecteurChezLui: chez(p), antagonisteChezLui: chez(a),
        filiations: [{ de: [f, a], somme: s1, circuit: circuit.indexOf(s1) >= 0 }, { de: [a, p], somme: s2, circuit: circuit.indexOf(s2) >= 0 }, { de: [f, p], somme: s3, circuit: circuit.indexOf(s3) >= 0 }],
        protecteurEstSomme: s1 === p }; }
    return { R1: un(L.R1), R7: un(L.R7) }; }
  // MARQUAGE (signal découvert le 2026-11-20, à confirmer sur des matchs futurs ; ce n'est PAS une règle de verdict). Le front direct d'un pôle (les 4 maisons f, f+4, f+8, f+12) marque
  // par le niveau Terre : on compte, sur ces 4 maisons, celles dont la résultante (maison 16 : la base) a la Terre saturée. n va de 0 à 4. Observé sur 568 pôles-matchs :
  var NIVEAUX_MARQUAGE = { fort: { sur: 258, un: 194, deux: 116, moy: 1.64 }, 'freiné': { sur: 162, un: 123, deux: 77, moy: 1.62 }, faible: { sur: 83, un: 62, deux: 34, moy: 1.55 }, 'bloqué': { sur: 65, un: 47, deux: 18, moy: 1.14 } };
  function marquage(L) { var T = L.theme;
    function un(c) { var z = (c.figure - 1) % 4, hs = [0, 1, 2, 3].map(function (i) { return z + 4 * i + 1; }), n = 0;
      hs.forEach(function (h) { var r = h < 16 ? T.resultantes[h] : T.bases[16]; if (K.niveaux(r)[3] === 2) n++; });
      // CANAUX TERRE (règle sûre du propriétaire, 2026-11-21) : les deux liaisons Terre du front direct (haut → droite et bas → gauche) saturées dans les résultantes =
      // marquage presque inévitable (10 pôles sur 11 ont marqué ; seule exception Strasbourg–Brest 0-1, Strasbourg freiné, sans figure au repos).
      var t = function (h) { var r = h < 16 ? T.resultantes[h] : T.bases[16]; return K.niveaux(r)[3] === 2; }, ct = (t(z + 1) && t(z + 5) ? 1 : 0) + (t(z + 9) && t(z + 13) ? 1 : 0);
      return { front: K.front(z + 1), maisons: hs, n: n, canauxTerre: ct, marqueSur: ct === 2 }; }
    var a = un(L.R1), b = un(L.R7), RP = repos(L);
    // NIVEAU DE MARQUAGE d'une équipe (2026-11-21) : la Terre de son front direct (n) et son blocage (figures au repos sans antagoniste dans ses deux fronts, H-REPOS) lus ensemble.
    // Fréquences observées (568 pôles-matchs) : fort (n >= 2, au moins une figure au repos), freiné (n >= 2, aucune), faible (n <= 1, au moins une), bloqué (n <= 1, aucune).
    [[a, 'R1'], [b, 'R7']].forEach(function (x) { var q = x[0], r = RP[x[1]].total, k = q.n >= 2 ? (r ? 'fort' : 'freiné') : (r ? 'faible' : 'bloqué'), o = NIVEAUX_MARQUAGE[k];
      q.repos = r; q.niveau = k; q.p2n = o.deux / o.sur; q.p1n = o.un / o.sur; q.moyN = o.moy; q.obsN = o.sur; });
    // PARITÉ (paradigme du propriétaire, 2026-11-22, H-PARITE-EB, en observation) : on lit les points impairs (1) et pairs (2), somme = 1+2=1, 1+1=2, 2+2=2.
    // La figure f du pôle, posée dans sa maison, expulse son énergie dans les 15 autres nœuds : E = M16 + f (exact : la somme des 16 bases vaut M16).
    // Pour atteindre son binôme, elle traverse la boucle du front binôme : EB = E + somme des 4 maisons du front de binôme(f). EB à parité équilibrée
    // (exactement 2 niveaux impairs sur 4) : l'énergie passe, le pôle marque. Indépendant de la saturation (vrai dans chaque niveau fort, freiné, faible, bloqué).
    var PARITE_OBS = { equilibre: { oui: 162, sur: 204 }, autre: { oui: 264, sur: 364 } };
    [[a, L.R1], [b, L.R7]].forEach(function (x) { var q = x[0], f = x[1].figure, bf = K.binome(f), z = (bf - 1) % 4, E = K.additionner(T.bases[16], f),
      Fb = [0, 1, 2, 3].map(function (i) { return T.bases[z + 1 + 4 * i]; }).reduce(K.additionner), eb = K.additionner(E, Fb), imp = K.niveaux(eb).filter(function (v) { return v === 1; }).length;
      q.parite = { energie: E, boucleBinome: Fb, figure: eb, impairs: imp, equilibre: imp === 2, obs: imp === 2 ? PARITE_OBS.equilibre : PARITE_OBS.autre }; });
    // deux marquent : produit des deux probabilités (hypothèse d'indépendance : 75 % prédit en moyenne contre 73 % observé sur 37 matchs) ; buts attendus : somme des moyennes par n
    // TÉMOIN M5+M7 (signal post hoc, trouvé par criblage des 255 combinaisons distinctes) : quand la Terre de la figure base(M5)+base(M7) n'est pas saturée, les deux équipes ont marqué
    // dans 20 matchs sur 21 observés ; saturée, dans 9 sur 20.
    // second témoin M4+M10 (ajouté le 2026-11-21) : quand la Terre de M5+M7 est saturée, celle de M4+M10 départage (ouverte 5 sur 9, saturée 4 sur 11).
    var tf = K.additionner(T.bases[5], T.bases[7]), terre = K.niveaux(tf)[3] === 2, t2 = K.additionner(T.bases[4], T.bases[10]), terre2 = K.niveaux(t2)[3] === 2,
      // Binôme de la figure M5+M7 (2026-11-21, propriétaire) : placé chez lui (sa maison de repos) ou chez son antagoniste, il confirme l'état de la figure ;
      // Terre saturée et binôme placé : les deux n'ont jamais marqué (0 sur 5).
      bt = K.binome(tf), hbt = mod(bt - 3), btPlace = T.bases[bt] === bt || (bt < 16 && T.resultantes[bt] === bt) || T.bases[hbt] === bt || (hbt < 16 && T.resultantes[hbt] === bt),
      OBS_TEMOIN = { ouverte: { oui: 90, sur: 150 }, binomePlace: { oui: 17, sur: 39 }, m410ouverte: { oui: 31, sur: 51 }, m410saturee: { oui: 21, sur: 44 } };
    return { R1: a, R7: b, temoin: { figure: tf, terreSaturee: terre, figure2: t2, terre2Saturee: terre2, binome: bt, binomePlace: btPlace, deuxMarquent: !terre, obsPas: !terre ? OBS_TEMOIN.ouverte : btPlace ? OBS_TEMOIN.binomePlace : terre2 ? OBS_TEMOIN.m410saturee : OBS_TEMOIN.m410ouverte }, butsAttendus: butsEstimes(L).attendus, buts: butsEstimes(L), arrets: arrets(L) }; }
  // DÉFENSE (2026-11-22, demande du propriétaire : l'attaque ne sert à rien si la défense est mauvaise) : l'antagoniste du pôle (f−3) posé en base sans son protecteur
  // (f−6) = défense percée ; protecteur posé = défense tenue (attaque bloquée, ou protégée sans attaque) ; ni l'un ni l'autre = calme. Buts encaissés observés (DEFENSE_OBS).
  // Information sur les buts encaissés ; elle n'entre ni dans le verdict ni dans le calcul des buts (qui reste meilleur : 1,30 d'erreur contre 1,34).
  var DEFENSE_OBS = { 'percée': { sur: 143, encaisses: 238 }, 'attaque bloquée': { sur: 200, encaisses: 312 }, 'protégée': { sur: 151, encaisses: 222 }, calme: { sur: 74, encaisses: 116 } };
  function defense(L) { var b = L.theme.bases, pose = function (f) { var o = []; for (var h = 1; h <= 16; h++) if (b[h] === f) o.push(h); return o; };
    function un(c) { var a = mod(c.figure - 3), p = mod(c.figure - 6), A = pose(a), P = pose(p), etat = !A.length ? (P.length ? 'protégée' : 'calme') : (P.length ? 'attaque bloquée' : 'percée'), o = DEFENSE_OBS[etat];
      return { antagoniste: a, protecteur: p, maisonsAntagoniste: A, maisonsProtecteur: P, etat: etat, tenue: etat !== 'percée', encaisseMoyen: Math.round(10 * o.encaisses / o.sur) / 10, obs: o }; }
    return { R1: un(L.R1), R7: un(L.R7) }; }
  // ARRÊTS ET BUTS (2026-11-22, H-ARRETS-BUTS, intégré à la demande du propriétaire, en observation) : un arrêt = l'antagoniste d'une maison (h − 3) posé en base
  // dans cette maison (M1 à M16). Avec au moins un arrêt, le flux stoppé ressort en buts. Remplace l'ancien total (somme des buts moyens des deux niveaux de marquage) :
  // estimation du total, un match laissé de côté : 1,65 d'erreur contre 1,85.
  var ARRETS_OBS = { avec: { sur: 186, buts: 612, plus25: 120, plus35: 91 }, sans: { sur: 98, buts: 276, plus25: 49, plus35: 28 } };
  // M16 comprise (2026-11-27, chaîne du propriétaire « M13 attaque M16 » ; la matrice marque déjà Cauda en M16) : Cauda posée en M16 est un arrêt.
  function arrets(L) { var b = L.theme.bases, l = []; for (var h = 1; h <= 16; h++) if (b[h] === mod(h - 3)) l.push(h);
    var o = l.length ? ARRETS_OBS.avec : ARRETS_OBS.sans;
    return { maisons: l, nombre: l.length, butsAttendus: Math.round(10 * o.buts / o.sur) / 10, plus25: o.plus25 / o.sur, plus35: o.plus35 / o.sur, obs: o }; }
  // INCIDENTS (2026-11-27, à la demande du propriétaire ; en cours d'étude ; remplace la lecture arrêt / blocage). Mesures sur 108 matchs étiquetés
  // (outils/rouges_un_par_un.js, rouge_fausses_alertes.js, camp_du_rouge.js, penaltys_un_par_un.js).
  // ROUGE — veto (match calme) : le front de R7 attaque celui de R1, ou Albus / Puella posé sur son axe du dragon M9-M15 (Albus, la paix) — 2 rouges sur 40.
  //   Sinon trois signes : le dragon en M6/M12 (Rubeus ou Puer posé en base de M6 ou M12, qui y produit Caput ou Cauda), R7 bloqué, R1 bloqué (antagoniste
  //   présent intact : posé en base avec ses points actifs, ou reproduit par Populus — voir bloqueurs). Comptes dans INCIDENT_OBS (outils/mesure_incidents.js).
  //   Camp : un pôle bloqué reçoit le rouge, sauf si son bloqueur est posé dans les Filles (M5–M8) → l'adversaire ; sinon, avec le dragon, le pôle de même
  //   front que la figure martiale ; sinon R7. 19 rouges sur 21.
  // PENALTY — quatre signes : un arrêt avec des fronts de R1 et R7 non alliés, ou le front de R1 qui attaque celui de R7 ; la figure d'un pôle est celle de la
  //   sentence M16 ; le dragon M5-M11 (Laetitia ou Tristitia posé en base de M5 ou M11, qui y produit Caput ou Cauda : l'axe de la joie et de la tristesse,
  //   comme l'axe martial M6-M12 l'est pour le rouge) ; la 4e mère intacte (figure de base de M4 à Eau saturée, sans réaction avec Albus ; Populus exclu).
  //   0 signe 2/21 (peu probable), 1 ou 2 signes 24/69 (possible), 3 ou plus 12/18 (probable) (outils/fouille_penalty.js, fouille_albus_puella.js).
  //   Camp : le pôle dont la figure est en M16 ; sinon le pôle dont le front attaque l'autre ; sinon R1. 25 penalties sur 34.
  var INCIDENT_OBS = { rouge: { veto: { oui: 1, sur: 42 }, 0: { oui: 4, sur: 34 }, 1: { oui: 6, sur: 30 }, 2: { oui: 12, sur: 18 }, camp: { ok: 18, sur: 22 } }, // 124 matchs dont penalty et rouge sont connus (2026-11-29)
    penalty: { faible: { oui: 1, sur: 23 }, possible: { oui: 27, sur: 83 }, probable: { oui: 11, sur: 18 }, camp: { ok: 25, sur: 35 } } };
  // Mise à jour 4.2 du propriétaire (2026-11-29), en attente : le rouge révisé, mesuré sur les mêmes 124 matchs.
  var ROUGE_REVISE = false, INCIDENT_OBS_REVISE = { rouge: { veto: { oui: 0, sur: 32 }, 0: { oui: 4, sur: 34 }, 1: { oui: 7, sur: 37 }, 2: { oui: 12, sur: 21 }, camp: { ok: 18, sur: 22 } } };
  function incidentVerdict(L) { var b = L.theme.bases, f1 = (L.R1.figure - 1) % 4, f7 = (L.R7.figure - 1) % 4, AT = { 0: 3, 1: 0, 3: 2, 2: 1 };
    var rel = f1 === f7 ? 'meme' : AT[f1] === f7 ? 'R1' : AT[f7] === f1 ? 'R7' : 'allies';
    // rouge
    var dragon = [6, 12].filter(function (h) { return b[h] === 7 || b[h] === 1; }), bl = { R1: blocages(L, 'R1'), R7: blocages(L, 'R7') };
    var calme = [9, 15].filter(function (h) { return b[h] === 4 || b[h] === 14; }), sr = (dragon.length ? 1 : 0) + (bl.R7.length ? 1 : 0) + (bl.R1.length ? 1 : 0), nr = rel === 'R7' || calme.length ? 'veto' : Math.min(sr, 2);
    // ROUGE RÉVISÉ (propriétaire, mise à jour 4.2 du 2026-11-29) : veto seulement sans dragon ; probable = (dragon + R7 bloqué) ou (R1 et R7 bloqués) ; possible = un
    // signe au moins ; faible = aucun. EN ATTENTE, désactivé (ROUGE_REVISE) : sur les 124 matchs dont le rouge est connu, probable 12 rouges sur 21 (règle actuelle
    // 12 sur 18), veto 0 sur 32 (actuelle 1 sur 42) ; ses chiffres sont dans INCIDENT_OBS_REVISE. À activer sur décision du propriétaire.
    if (ROUGE_REVISE) { var avecDragon = dragon.length > 0, fort = (avecDragon && bl.R7.length > 0) || (bl.R1.length > 0 && bl.R7.length > 0); nr = (rel === 'R7' || calme.length) && !avecDragon ? 'veto' : fort ? 2 : sr >= 1 ? 1 : 0; }
    var OBS_R = ROUGE_REVISE ? INCIDENT_OBS_REVISE : INCIDENT_OBS;
    var niveauR = nr === 'veto' ? 'improbable' : nr === 2 ? 'probable' : nr === 1 ? 'possible' : 'faible', campR = null, pourquoiR = null, v1 = 0, v7 = 0;
    ['R1', 'R7'].forEach(function (p) { if (!bl[p].length) return; var filles = bl[p].some(function (h) { return h >= 5 && h <= 8; }), c = filles ? (p === 'R1' ? 'R7' : 'R1') : p; if (c === 'R1') v1++; else v7++; });
    if (v1 !== v7) { campR = v1 > v7 ? 'R1' : 'R7'; pourquoiR = 'blocage'; }
    if (!campR && dragon.length) { var meme = function (p) { var z = (L[p].figure - 1) % 4; return dragon.some(function (h) { return (b[h] - 1) % 4 === z; }); }, m1 = meme('R1'), m7 = meme('R7'); if (m1 !== m7) { campR = m1 ? 'R1' : 'R7'; pourquoiR = 'dragon'; } }
    if (!campR) { campR = 'R7'; pourquoiR = 'défaut'; }
    // penalty
    var A = arrets(L), e1 = b[16] === L.R1.figure, e7 = b[16] === L.R7.figure, s16 = e1 && e7 ? 'les deux' : e1 ? 'R1' : e7 ? 'R7' : null;
    var joie = [5, 11].filter(function (h) { return b[h] === 2 || b[h] === 8; }), arretSeul = A.nombre > 0 && rel !== 'allies', sigA = arretSeul || rel === 'R1';
    var mere4 = b[4] !== 16 && ![0, 1, 2, 3].some(function (l) { return K.niveaux(b[4])[l] === 1 && K.niveaux(4)[l] === 1; });
    var sp = (sigA ? 1 : 0) + (s16 ? 1 : 0) + (joie.length ? 1 : 0) + (mere4 ? 1 : 0), niveauP = sp >= 3 ? 'probable' : sp >= 1 ? 'possible' : 'faible';
    var campP = s16 === 'R1' || s16 === 'R7' ? s16 : rel === 'R1' || rel === 'R7' ? rel : 'R1', pourquoiP = s16 === 'R1' || s16 === 'R7' ? 'sentence' : rel === 'R1' || rel === 'R7' ? 'attaque' : 'défaut';
    var niveau = niveauR === 'probable' || niveauP === 'probable' ? 'probable' : niveauR === 'possible' || niveauP === 'possible' ? 'possible' : 'aucun';
    return { niveau: niveau, pole: null, arrets: A.maisons, fronts: rel,
      rouge: { niveau: niveauR, signes: sr, dragon: dragon, bloques: bl, veto: nr === 'veto', vetoAttaque: rel === 'R7', calme: calme, camp: campR, pourquoi: pourquoiR, obs: OBS_R.rouge[nr], obsCamp: OBS_R.rouge.camp },
      penalty: { niveau: niveauP, signes: sp, arret: sigA, arretSeul: arretSeul, attaqueR1: rel === 'R1', sentence: s16, joie: joie, mere4: mere4, camp: campP, pourquoi: pourquoiP, obs: INCIDENT_OBS.penalty[niveauP], obsCamp: INCIDENT_OBS.penalty.camp } }; }
  // INCIDENT : détecteur à six paramètres (signaux post hoc, ajustés sur 7 matchs étiquetés : 5 avec penalty ou rouge, 2 sans ; ce n'est PAS une règle de verdict).
  // Chaque paramètre vaut 1 quand il est actif ; score de 0 à 6 : 3 ou plus = probable, 2 = possible, 0 ou 1 = pas d'indice.
  //  P1 un arrêt (antagoniste ancré en base) relie les fronts directs de R1 et de R7 ; P2 la résultante de M12 est Via, Aquisitio, Caput, Puer ou Fortuna Major ;
  //  P3 la résultante de M6 est Cauda ou Rubeus ; P4 la base de M9 est la figure d'un des deux pôles ; P5 la Terre de la coordination base(M1)+base(M7) n'est pas saturée ;
  //  P6 la coordination base(M6)+base(M12) tombe sur un nœud touchant le canal Terre (maisons 4, 8, 12, 13, 14, 15).
  function incident(L) { var T = L.theme, z1 = (L.R1.figure - 1) % 4, z7 = (L.R7.figure - 1) % 4,
      liens = noeuds(L).arrets.filter(function (a) { var att = (a.figure - 1) % 4, vic = (a.maison - 1) % 4; return (att === z1 && vic === z7) || (att === z7 && vic === z1); }).map(function (a) { return { maison: a.maison, antagoniste: a.figure, sens: (a.figure - 1) % 4 === z1 ? 'R1→R7' : 'R7→R1' }; }),
      c1 = K.additionner(T.bases[1], T.bases[7]), c2 = K.additionner(T.bases[6], T.bases[12]), i2 = (c2 - 1) % 4, j2 = Math.floor((c2 - 1) / 4),
      p = [
        { id: 'P1', actif: liens.length > 0, texte: 'un arrêt relie les fronts de R1 et de R7' + (liens.length ? ' (M' + liens[0].maison + ', ' + liens[0].sens + ')' : '') },
        { id: 'P2', actif: [5, 15, 3, 1, 12].indexOf(T.resultantes[12]) >= 0, texte: 'la résultante de M12 (' + K.nom(T.resultantes[12]) + ') est une figure d\'incident' },
        { id: 'P3', actif: [13, 7].indexOf(T.resultantes[6]) >= 0, texte: 'la résultante de M6 (' + K.nom(T.resultantes[6]) + ') est une figure d\'incident' },
        { id: 'P4', actif: T.bases[9] === L.R1.figure || T.bases[9] === L.R7.figure, texte: 'la base de M9 (' + K.nom(T.bases[9]) + ') est la figure ' + (T.bases[9] === L.R1.figure ? 'de R1 : l\'autre pôle (R7) reçoit' : T.bases[9] === L.R7.figure ? 'de R7 : l\'autre pôle (R1) reçoit' : 'd\'un pôle') },
        { id: 'P5', actif: K.niveaux(c1)[3] !== 2, texte: 'la Terre de M1+M7 (' + K.nom(c1) + ') n\'est pas saturée' },
        { id: 'P6', actif: i2 === 3 || j2 === 3, texte: 'la coordination M6+M12 (' + K.nom(c2) + ', nœud M' + c2 + ') touche la Terre' }],
      score = p.filter(function (x) { return x.actif; }).length;
    // ROUGE (signal post hoc sur 7 matchs) : P6 (coordination M6+M12 sur un nœud de la Terre) est actif dans les 4 matchs avec rouge et dans aucun des 3 sans rouge ;
    // côté : le pôle dont le front a le nœud de la coordination M1+M7 vide (aucune des deux liaisons saturées) reçoit le rouge dans 3 cas sur 4.
    var nd = noeuds(L), etat = function (front) { var f = nd.fronts.filter(function (x) { return x.front === front; })[0], n = f && f.noeuds.filter(function (x) { return x.maison === c1; })[0]; return n ? n.etat : null; },
      e1 = etat(L.R1.front), e7 = etat(L.R7.front),
      cote = e1 === 'vide' && e7 !== 'vide' ? 'R1' : e7 === 'vide' && e1 !== 'vide' ? 'R7' : null;
    return { parametres: p, score: score, niveau: score >= 3 ? 'probable' : score === 2 ? 'possible' : 'aucun', probable: score >= 3, liens: liens,
      rouge: { probable: p[5].actif, coordination: c2, noeudM1M7: c1, etatR1: e1, etatR7: e7, cote: cote }, parite: pariteIncident(L) }; }
  // PARITÉ DE L'INCIDENT (2026-11-22, H-INCIDENT-PARITE, en observation) : l'énergie EB d'un pôle (voir marquage, H-PARITE-EB) à 3 niveaux impairs déborde.
  // Quand un seul des deux pôles est dans ce cas, l'incident se fixe sur lui : il obtient un penalty ou reçoit un rouge. Si les deux le sont, les débordements s'annulent.
  // Observé sur 31 matchs étiquetés (mis à jour le 2026-11-25) : un seul pôle à 3 impairs, incident dans 10 matchs sur 16 ; sinon 3 sur 15. Sur ce pôle : 5 penalties pour lui, 4 rouges contre lui ; penalty et rouge ne se distinguent pas encore.
  var INCIDENT_PARITE_OBS = { seul: { incident: 10, sur: 16 }, autres: { incident: 3, sur: 15 } };
  function pariteIncident(L) { var Q = marquage(L), a = Q.R1.parite.impairs === 3, b = Q.R7.parite.impairs === 3, pole = a !== b ? (a ? 'R1' : 'R7') : null;
    return { pole: pole, impairsR1: Q.R1.parite.impairs, impairsR7: Q.R7.parite.impairs, obs: pole ? INCIDENT_PARITE_OBS.seul : INCIDENT_PARITE_OBS.autres }; }
  var API = { duel: duel, themeVerification: themeVerification, themeSomme: themeSomme, migrationPoles: migrationPoles, migrationDerives: migrationDerives, themesDerives: themesDerives, sommeSymetrique: sommeSymetrique, axeAngulaireFilles: axeAngulaireFilles, terrainNul: terrainNul, lectureCombinaison: lectureCombinaison, combinaisonsListe: combinaisonsListe, boucles: boucles, egalite: egalite, blocages: blocages, bloqueurs: bloqueurs, lectureResultantes: lectureResultantes, lectureAncrage: lectureAncrage, fiabiliteMarque: fiabiliteMarque, maisonPole: maisonPole, nulConfirme: nulConfirme, b4Bloque: b4Bloque, frontMaisonAntagoniste: frontMaisonAntagoniste, etatTerre: etatTerre, ancrageBoucle: ancrageBoucle, forceAncrage: forceAncrage, presences: presences, zoneBlocage: zoneBlocage, hierarchie: hierarchie, butsEstimes: butsEstimes, volumeFronts: volumeFronts, marquePole: marquePole, canauxTerre: canauxTerre, victoireConvergence: victoireConvergence, incidentVerdict: incidentVerdict, arrets: arrets, defense: defense, m1m10: m1m10, diagonales: diagonales, pariteIncident: pariteIncident, secondeMiTemps: secondeMiTemps, rythme: rythme, equivalences: equivalences, coordonnees: coordonnees, incident: incident, marquage: marquage, chaine: chaine,  repos: repos, verdict: verdict, temoins: temoins, interactions: interactions, terreSaturee: terreSaturee, paralysie: paralysie, paralysieFigure: paralysieFigure, liaisonsTerre: liaisonsTerre, multiplicite: multiplicite, connexions: connexions, activation: activation, faits: faits, noeuds: noeuds, poles: poles, version: '4.2.0-revise', lire: lire, fiabilite: fiabilite, equilibre: equilibre, analyser: function (meres, jour) { var L = lire(meres); return { lecture: L, fiabilite: fiabilite(L, jour) }; } };
  root.KOUN4 = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
