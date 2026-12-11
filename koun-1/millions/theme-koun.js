/* koun — fenêtre « THÈME » de la page MILLIONS (millions/1.html).
   Demande du propriétaire (2026-12-04) : « Dans la partie thème on fait la représentation des figures résultantes dans les maisons, ainsi que
   les niveaux d'activation par la base du point 1. Les dérivations aussi. En bas, enlève les fenêtres de R1 et R7, aussi validation et thème
   principal, pour mettre les figures absentes. »
   Tout ce qui est montré est calculé par le moteur Koun (KOUN4) à partir des quatre mères de la page ; ce module ne contient aucune règle.
   · Chaque maison : la base en haut, la résultante sous le trait (figure de la maison + figure de repos de la maison ; en M16, la base).
   · Niveau activé : niveau à 2 points dans la résultante, né d'un niveau à 1 point de la base. Couleur (règle du propriétaire, la même que
     dans koun.html) : bleu si la figure de base est du front de R1, rouge si elle est du front de R7, moitié bleu moitié rouge si R1 et R7
     sont du même front, jaune sinon.
   · Thèmes dérivés (KOUN4.themesDerives) : chacun prend pour mères les figures de M1, M4, M7, M10 du précédent, jusqu'au retour sur un thème
     déjà vu. Chacun s'affiche seul avec la même représentation, ou tous superposés dans les maisons du principal, avec le tableau de la chaîne.
   · En bas : les figures absentes du thème affiché (ni en base ni en résultante), à la place des cases R1, R7, VALIDATION et THÈME PRINCIPAL.
   · Dessous (propriétaire, 2026-12-04 : « Aussi niveau thème Maisons de calcul : somme des figures. En bas où on a les figures absentes ») : l'outil
     « Maisons de calcul : somme des figures » de koun.html, même calcul et mêmes textes, pour le thème affiché : maisons choisies une à une ou par
     combinaison, couche base ou résultante, figure somme, présence dans le thème, équivalence, caractère et lecture de la combinaison.
   · Chaque thème dérivé porte son verdict (moteur Koun) dans une petite fenêtre à droite de la pyramide : nul, ou victoire de l'équipe 1
     (domicile, R1) ou de l'équipe 2 (extérieur, R7), avec les noms saisis dans la page ; la vue superposée liste les verdicts de tous les dérivés.
   · Migration des pôles (propriétaire, 2026-12-05 : « Pour les deux thèmes indique les migrations des pôles de R ») : dans la vue du thème principal
     et dans celle du thème de vérification (D1), une petite fenêtre à gauche de M15 et M16 donne, pour R1 et R7, la figure et le front du pôle dans
     chaque thème et sa migration (KOUN4.migrationPoles) : même front, front prédateur, front protecteur ou front proie ; « immobile » : même figure.
   · Front direct dans la maison antagoniste (propriétaire, 2026-12-11 : « Dans le thème dans une maison antagoniste plus le front direct d'un pôle se
     trouve dans maison mets en bas au coin de la maison un petit carré rouge toute rouge de même dans la vérification ») : dans la vue du thème principal
     et dans celle du thème de vérification (D1), la maison M(f − 3) où le front direct f d'un pôle est posé (base ou résultante) porte un petit carré
     rouge en bas, à gauche dans le principal et à droite dans la vérification (KOUN4.frontMaisonAntagoniste ; l'infobulle dit lequel).
   Recopié dans 1.html par outils/millions_theme.py. */
(function (root) {
  'use strict';
  var K = root.KOUN_NOYAU, M = root.KOUN4;
  // Disposition de la pyramide de la page : M8 → M1 en haut, M12 → M9, M14 et M13, M15, puis M16 décalé à droite de M15.
  var POS = { 8: [1, 1], 7: [3, 1], 6: [5, 1], 5: [7, 1], 4: [9, 1], 3: [11, 1], 2: [13, 1], 1: [15, 1], 12: [2, 2], 11: [6, 2], 10: [10, 2], 9: [14, 2], 14: [4, 3], 13: [12, 3], 15: [8, 4], 16: [10, 5] };
  var RANGS = [[8, 7, 6, 5, 4, 3, 2, 1], [12, 11, 10, 9], [14, 13], [15], [16]];
  var NIVEAUX = ['Feu', 'Air', 'Eau', 'Terre'];
  var COULEUR_FRONT = ['#ef4444', '#eab308', '#3b82f6', '#94a3b8'];
  // Vue affichée : 'P' thème principal, '1' … 'n' thème dérivé Dn, 'S' dérivés superposés. Retour au principal quand les mères changent.
  var etat = { vue: 'P', cle: null };

  function esc(s) { return String(s === null || s === undefined ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function noms(m) { return m.map(function (n) { return K.nom(n); }).join(', '); }
  function pluriel(n, mot) { return n + ' ' + mot + (n > 1 ? 's' : ''); }

  // Équipes saisies dans la page : l'équipe 1 (domicile) est R1, l'équipe 2 (extérieur) est R7. Sans nom saisi : « équipe 1 », « équipe 2 ».
  function equipes() {
    var d = root.document, v = function (id) { var e = d.getElementById(id); return e && e.value ? e.value.trim() : ''; };
    return { '1': v('infoHome'), '2': v('infoAway') };
  }
  function nomEquipe(E, c) { return E[c] || 'équipe ' + c; }
  // Blason ou drapeau de l'équipe, dessiné par la page (logoEquipeV7) ; rien sans nom saisi.
  function blason(nom, px) { try { return nom && typeof root.logoEquipeV7 === 'function' ? root.logoEquipeV7(nom, px) : ''; } catch (e) { return ''; } }
  function verdictTexte(r, E) { return r === 'N' ? 'N · nul' : r + ' · victoire de ' + nomEquipe(E, r); }
  function classeVerdict(r) { return r === '1' ? 'k-v1' : r === '2' ? 'k-v2' : 'k-vn'; }
  // Demande du propriétaire (2026-12-04) : « chaque thème dérivé doit s'accompagner du verdict du thème de dérivation : à droite, une petite fenêtre
  // pour indiquer nul ou victoire de l'équipe 1 ou 2, avec les noms des équipes saisies ». La fenêtre occupe la place libre de la pyramide, à droite
  // de M15 et M16. Le verdict est celui du moteur Koun (KOUN4.verdict) appliqué au thème dérivé.
  var PLACE_VERDICT = 'grid-column:12 / span 4;grid-row:4 / span 2';
  function fenetreVerdict(id, Lx, E) {
    var r = M.verdict(Lx).decision.resultat, c;
    if (r === 'N') c = '<div class="k-vd-l"><b>N</b><span>MATCH NUL</span></div><div class="k-vd-e">' + esc(nomEquipe(E, '1')) + ' – ' + esc(nomEquipe(E, '2')) + '</div>';
    else c = '<div class="k-vd-l"><b>' + r + '</b><span>VICTOIRE</span></div><div class="k-vd-e">' + blason(E[r], 22) + '<span>' + esc(nomEquipe(E, r)) + '</span></div>' +
      '<div class="k-vd-s">équipe ' + r + ' · ' + (r === '1' ? 'domicile · R1' : 'extérieur · R7') + '</div>';
    return '<div class="k-vd ' + classeVerdict(r) + '" data-r="' + r + '" style="' + PLACE_VERDICT + '"><div class="k-vd-t">VERDICT · ' + id + '</div>' + c + '</div>';
  }
  function fenetreVerdicts(D, E) {
    return '<div class="k-vd k-vd-liste" style="' + PLACE_VERDICT + '"><div class="k-vd-t">VERDICTS DES DÉRIVÉS</div>' + D.map(function (x) {
      var r = M.verdict(x.L).decision.resultat;
      return '<div class="k-vd-li ' + classeVerdict(r) + '" data-r="' + r + '"><b>' + x.id + '</b><i>' + r + '</i><span>' + (r === 'N' ? 'nul' : blason(E[r], 16) + esc(nomEquipe(E, r))) + '</span></div>';
    }).join('') + '</div>';
  }

  // Fenêtre MIGRATION DES PÔLES : chaque pôle garde sa maison dans le thème de vérification ; sa migration est le front de sa figure dans la vérification,
  // situé par rapport à son front dans le principal. Calcul du moteur (KOUN4.migrationPoles) ; la fenêtre occupe la place libre à gauche de M15 et M16.
  var PLACE_MIGRATION = 'grid-column:1 / span 6;grid-row:4 / span 2';
  function fenetreMigration(L0, E) {
    var G = M.migrationPoles(L0);
    function ligne(p) {
      var x = G[p], a = x.principal, b = x.verification, eq = p === 'R1' ? '1' : '2';
      return '<div class="k-mg-p k-mg' + eq + '" data-p="' + p + '" title="' + esc(p + ' (' + nomEquipe(E, eq) + ') en M' + x.maison + ' : ' + K.nom(a.figure) + ', front ' + a.front + ', dans le thème principal ; ' +
        K.nom(b.figure) + ', front ' + b.front + ', dans le thème de vérification') + '"><div class="k-mg-n"><b>' + p + '</b>M' + x.maison + ' · ' + esc(nomEquipe(E, eq)) + '</div>' +
        '<div class="k-mg-f">' + esc(K.nom(a.figure)) + ' <i>' + a.front + '</i> → ' + esc(K.nom(b.figure)) + ' <i>' + b.front + '</i></div>' +
        '<div class="k-mg-r">' + esc(x.migration) + (x.immobile ? ' · immobile' : '') + '</div></div>';
    }
    return '<div class="k-mg" style="' + PLACE_MIGRATION + '"><div class="k-mg-t">MIGRATION DES PÔLES<small>thème principal → thème de vérification</small></div>' + ligne('R1') + ligne('R7') + '</div>';
  }

  // Niveaux activés d'une maison : niveaux à 1 point dans la base et à 2 points dans la résultante (indices 0 à 3 : Feu, Air, Eau, Terre).
  function actives(b, r) { var vb = K.niveaux(b), vr = K.niveaux(r), a = []; for (var i = 0; i < 4; i++) if (vb[i] === 1 && vr[i] === 2) a.push(i); return a; }
  // Couleur d'un niveau activé : front de la figure de base comparé aux fronts des figures de R1 et de R7 (front = (numéro − 1) mod 4).
  function classeActivation(b, L) {
    var z = (b - 1) % 4, z1 = (L.R1.figure - 1) % 4, z7 = (L.R7.figure - 1) % 4;
    return z === z1 && z === z7 ? 'k-a17' : z === z1 ? 'k-a1' : z === z7 ? 'k-a7' : 'k-aj';
  }
  // Une figure en points, avec le dessin de la page (losanges, 1 point centré ou 2 points par niveau) ; « act » : niveaux activés, colorés par « cl ».
  function points(n, act, cl, petit) {
    return '<div class="mini-dots k-pts' + (petit ? ' k-petit' : '') + '">' + K.niveaux(n).map(function (x, i) {
      if (x === 1) return '<div class="dot-row one"><span class="dot"></span></div>';
      var c = act && act.indexOf(i) >= 0 ? ' k-act ' + cl : '';
      return '<div class="dot-row two"><span class="dot' + c + '"></span><span class="dot' + c + '"></span></div>';
    }).join('') + '</div>';
  }

  // Infobulle d'une maison : noms de la base et de la résultante, niveaux activés.
  function infobulle(L, h) {
    var b = L.base(h), r = L.resu(h), act = actives(b, r);
    return 'M' + h + ' · base : ' + K.nom(b) + ' · résultante : ' + K.nom(r) + (h === 16 ? ' (en M16, la base)' : '') +
      (act.length ? ' · ' + (act.length > 1 ? 'niveaux activés : ' : 'niveau activé : ') + act.map(function (i) { return NIVEAUX[i]; }).join(', ') : '');
  }
  // Une maison : base, trait, résultante ; en vue superposée, les figures des dérivés (D1 … Dn) à côté de celles du principal.
  function cellule(L, h, D, AN) {
    var b = L.base(h), r = L.resu(h), p1 = L.R1.maison === h, p7 = L.R7.maison === h, pos = POS[h], act = actives(b, r), tip = infobulle(L, h), sq = carre(AN, h);
    function sup(k) {
      if (!D) return '';
      return '<div class="k-sup">' + D.map(function (x) {
        var n = k === 'b' ? x.L.base(h) : x.L.resu(h), eq = n === (k === 'b' ? b : r);
        return '<span class="k-sup-f' + (eq ? ' k-eq' : '') + '" title="' + x.id + ' : ' + esc(K.nom(n)) + (eq ? ' (comme le principal)' : '') + '">' + points(n, null, '', true) + '</span>';
      }).join('') + '</div>';
    }
    return '<div class="pyr-cell k-cell' + (p1 ? ' r1' : p7 ? ' r7' : '') + (D ? ' k-cell-sup' : '') + (sq ? ' k-cell-anta' : '') + '" data-h="' + h + '" style="grid-column:' + pos[0] + ';grid-row:' + pos[1] + '" title="' + esc(tip) + '">' +
      '<div class="pyr-num">M' + h + (p1 ? ' <b class="k-t1">R1</b>' : p7 ? ' <b class="k-t7">R7</b>' : '') + '</div>' + sq +
      '<div class="k-part k-base">' + points(b) + sup('b') + '</div>' +
      '<div class="k-part k-res">' + points(r, act, classeActivation(b, L)) + sup('r') + '</div></div>';
  }
  function pyramide(L, D, fenetre, AN) {
    return RANGS.map(function (rang) { return '<div class="pyr-row">' + rang.map(function (h) { return cellule(L, h, D, AN); }).join('') + '</div>'; }).join('') + (fenetre || '');
  }
  // Petit carré rouge de la maison antagoniste où un pôle a son front direct (AN : { liste : KOUN4.frontMaisonAntagoniste, cote : 'g' principal, 'd' vérification }).
  // La maison qui le porte (k-cell-anta) a un peu plus de marge en bas : sur téléphone, les maisons sont trop étroites pour qu'il tienne à côté des points.
  function carre(AN, h) {
    var x = AN ? AN.liste.filter(function (y) { return y.maison === h; }) : [];
    return x.length ? '<i class="k-anta k-anta-' + AN.cote + '" data-anta="' + x.map(function (y) { return y.pole; }).join(' ') + '" title="' + esc((AN.cote === 'd' ? 'vérification · ' : '') + x.map(function (y) { return y.texte; }).join(' ; ')) + '"></i>' : '';
  }

  function legende(suite) {
    var sw = function (c) { return '<i class="k-sw ' + c + '"></i>'; };
    return '<div class="k-leg">Haut de chaque case : <b>base</b> · sous le trait : <b>résultante</b> (en M16, la base) · <b>niveau activé</b> : 2 points dans la résultante nés d’un niveau à 1 point de la base, coloré selon le front de la figure de base — ' +
      sw('k-a1') + ' front de R1 · ' + sw('k-a7') + ' front de R7 · ' + sw('k-a17') + ' R1 et R7 du même front · ' + sw('k-aj') + ' autre front · cadre <span class="k-t1">jaune</span> : R1 · cadre <span class="k-t7">violet</span> : R7' + (suite ? ' · ' + suite : '') + '</div>';
  }

  // Fenêtre CARRÉ (demande du propriétaire, 2026-12-04 : « enlève les noms des figures dans les maisons et aussi les directions ; laisse seulement
  // la figure et les indications des maisons ; applique l'activation des figures de R1 et R7 comme dans le thème principal ») : la page appelle ces
  // trois fonctions pour dessiner chaque maison du carré comme une maison de la pyramide (base, trait, résultante, niveaux activés).
  root.kounLectureTheme = function (theme) {
    if (!K || !M) return null;
    var m = [1, 2, 3, 4].map(function (h) { return K.numero(theme && theme[h]); });
    return m.some(function (x) { return !x; }) ? null : M.lire(m);
  };
  root.kounMaisonHTML = function (L, h) {
    var b = L.base(h), r = L.resu(h);
    return '<div class="k-part k-base">' + points(b) + '</div><div class="k-part k-res">' + points(r, actives(b, r), classeActivation(b, L)) + '</div>';
  };
  root.kounMaisonTitre = function (L, h) { return esc(infobulle(L, h)); };
  root.kounLegendeActivation = legende;

  // Figures absentes : ni en base ni en résultante dans les 16 maisons du thème affiché.
  function absentes(L, titre) {
    var pres = {}, ab = [], h, n;
    for (h = 1; h <= 16; h++) { pres[L.base(h)] = 1; pres[L.resu(h)] = 1; }
    for (n = 1; n <= 16; n++) if (!pres[n]) ab.push(n);
    return '<div class="k-abs"><div class="k-abs-t">FIGURES ABSENTES · ' + esc(titre) + '<small>ni en base ni en résultante · ' + pluriel(ab.length, 'figure') + '</small></div><div class="k-abs-g">' +
      (ab.length ? ab.map(function (n) {
        return '<div class="k-abs-c" style="border-left-color:' + COULEUR_FRONT[(n - 1) % 4] + '">' + points(n) + '<div><b>' + n + ' · ' + esc(K.nom(n)) + '</b><small>front ' + K.front(n) + ' · repos M' + n + '</small></div></div>';
      }).join('') : '<div class="k-abs-vide">Les 16 figures sont présentes.</div>') + '</div></div>';
  }

  // Maisons de calcul : somme des figures. L'outil de koun.html (même calcul, mêmes textes), placé sous les figures absentes, pour le thème affiché
  // (principal ou dérivé ; le principal dans la vue superposée). Les maisons choisies et la couche restent quand la vue ou le thème change, comme dans koun.html.
  var PRE = [['Front A (Feu) : 1-5-9-13', [1, 5, 9, 13]], ['Front B (Air) : 2-6-10-14', [2, 6, 10, 14]], ['Front C (Eau) : 3-7-11-15', [3, 7, 11, 15]], ['Front D (Terre) : 4-8-12-16', [4, 8, 12, 16]],
    ['Angulaire complète : 1-4-7-10-13-16', [1, 4, 7, 10, 13, 16]], ['Semi-angulaire : 1-4-7-10', [1, 4, 7, 10]], ['Circuit souverain : 1-3-5-11-13', [1, 3, 5, 11, 13]],
    ['Diagonale 1-6-11-16', [1, 6, 11, 16]], ['Diagonale 4-7-10-13', [4, 7, 10, 13]], ['Moulin : 3-5-14-12', [3, 5, 14, 12]], ['Moulin : 2-9-15-8', [2, 9, 15, 8]]];
  var IMP = M && M.combinaisonsListe ? M.combinaisonsListe() : [];
  var calc = { sel: {}, couche: 'base', L: null, titre: '' };
  function calcSource(h) { return calc.couche === 'res' ? calc.L.resu(h) : calc.L.base(h); }
  function calcGrille() {
    var g = '', h, f;
    for (h = 1; h <= 16; h++) {
      f = calcSource(h);
      g += '<button type="button" class="k-calc-m' + (calc.sel[h] ? ' on' : '') + '" data-h="' + h + '" aria-pressed="' + !!calc.sel[h] + '" onclick="kounCalcMaison(' + h + ')"><b>M' + h + '</b>' + f + '·' + esc(K.nom(f).split(' ')[0]) + '</button>';
    }
    return g;
  }
  // Lecture de la combinaison (couche base) : KOUN4.lectureCombinaison, avec les textes de koun.html.
  function calcLecture(LL, hs) {
    var C = M.lectureCombinaison(LL, hs), N = K.nom, mh = function (l) { return 'M' + l.join(', M'); };
    var at = C.rapide ? 'figure rapide' : C.attaquee ? 'figure attaquée par ' + N(C.antagoniste) + ' (base de ' + mh(C.antagonisteEnBase) + ')' :
      C.antagonisteEnBase.length ? 'attaque de ' + N(C.antagoniste) + ' bloquée par le protecteur ' + N(C.protecteur) + ' (' + mh(C.protecteurEnBase) + ')' : 'figure ni rapide ni attaquée';
    var ds = ['R1', 'R7'].filter(function (p) { return C.designes[p].length; }).map(function (p) {
      return p + ' (' + C.designes[p].map(function (h) { return 'M' + h + ' ' + N(LL.theme.bases[h]); }).join(', ') + ')';
    }).join(' · ') || 'aucun';
    var h = '<div class="k-calc-s k-calc-l"><b>Lecture</b> : ' + esc(at) + ' · binôme ' + esc(N(C.binome)) + (C.binomeLie ? ' lié' : ' isolé') + ' → but attendu : <b>' + (C.attendu ? 'oui' : 'non') +
      '</b> · pôles désignés (front portant ' + esc(N(C.figure)) + ' ou son protecteur ' + esc(N(C.protecteur)) + ') : ' + esc(ds) + '</div>';
    if (C.liste) h += '<div class="k-calc-i"><div class="k-calc-it">Implication (' + esc(C.liste.nom) + ') : ' + esc(C.implication) + '</div>' +
      (C.notes.length ? '<div class="k-calc-n">' + esc(C.notes.join(' · ')) + '</div>' : '') + '<div class="k-calc-s">' + esc(C.liste.obs) + ' · ' + esc(C.liste.statut) + '</div></div>';
    return h;
  }
  // Résultat : figure somme des maisons choisies (couche base ou résultante), sa présence dans le thème, son équivalence, son caractère, la lecture.
  function calcSortie() {
    var L = calc.L, res = calc.couche === 'res', hs = Object.keys(calc.sel).map(Number).sort(function (a, b) { return a - b; }), h;
    if (hs.length < 2) return { cl: '', html: 'Sélectionnez au moins deux maisons.' };
    var f = hs.map(calcSource).reduce(K.additionner), B = [], R = [], loc = [];
    for (h = 1; h <= 16; h++) { if (L.base(h) === f) B.push(h); if (h !== 16 && L.resu(h) === f) R.push(h); }
    var pr = B.length + R.length > 0;
    if (B.length) loc.push('Base : M' + B.join(', M'));
    if (R.length) loc.push('Résultante : M' + R.join(', M'));
    var o = '<div class="k-calc-f">' + f + ' — ' + esc(K.nom(f)) + ' ' + points(f) + '</div><div class="k-calc-s">' + (res ? 'Résultantes' : 'Bases') + ' : ' +
      hs.map(function (x) { return 'M' + x; }).join(' + ') + '</div><div class="k-calc-p">' + (pr ? 'Présente dans le thème (' + loc.join(' · ') + ')' : 'Absente du thème') + '</div>';
    if (!res) {
      var E = M.equivalences(hs);
      o += '<div class="k-calc-s">Équivalente (même figure dans tout thème) à M' + E.forme.join(' + M') + ' (forme sur M1 à M8) · la plus courte : M' + E.minimale.join(' + M') +
        ' · il n\'existe que ' + E.fonctions + ' combinaisons distinctes (255 non nulles)</div>';
    }
    var n = K.niveaux(f), s = n.filter(function (v) { return v === 2; }).length,
      cl = s === 0 ? 'tout ouverte (Via)' : s === 4 ? 'toute fermée (Populus)' : s === 1 ? 'fermante' : s === 3 ? 'ouvrante' : (n[3] === 2 ? 'mobile (Terre saturée)' : 'fixe (Terre non saturée)'),
      vi = n[0] === 2 && n[1] === 2 ? 'rapide (Feu et Air saturés, front D)' : n[0] === 1 && n[1] === 1 ? 'lente (Feu et Air ouverts, front A)' : 'intermédiaire (front ' + 'ABCD'.charAt((f - 1) % 4) + ')';
    o += '<div class="k-calc-s">Figure ' + cl + ' · rythme ' + vi + ' · lecture du propriétaire, à vérifier avec les minutes des buts</div>';
    o += res ? '<div class="k-calc-s">Lecture et implications : couche Base.</div>' : calcLecture(L, hs);
    return { cl: pr ? 'pr' : 'ab', html: o };
  }
  function calcBloc() {
    if (!calc.L) return '';
    var s = calcSortie();
    return '<div class="k-calc" id="kounCalc"><div class="k-calc-t">MAISONS DE CALCUL : SOMME DES FIGURES · ' + esc(calc.titre) +
      '<small>choisissez au moins deux maisons, ou une combinaison ; la somme est calculée sur la couche choisie</small></div><div class="k-calc-pre">' +
      PRE.map(function (p, i) { return '<button type="button" class="btn k-calc-b" onclick="kounCalcChoix(\'p\',' + i + ')">' + p[0] + '</button>'; }).join('') +
      '<span>Combinaisons de la liste et leur implication :</span>' +
      IMP.map(function (c, i) { return '<button type="button" class="btn k-calc-b k-calc-imp" onclick="kounCalcChoix(\'c\',' + i + ')">' + esc(c.nom) + ' : ' + c.maisons.join('-') + '</button>'; }).join('') +
      '</div><div class="k-calc-c">Couche : <select aria-label="couche" onchange="kounCalcCouche(this.value)"><option value="base"' + (calc.couche === 'base' ? ' selected' : '') + '>Base</option><option value="res"' +
      (calc.couche === 'res' ? ' selected' : '') + '>Résultante</option></select><button type="button" class="btn k-calc-b" onclick="kounCalcEffacer()">Effacer</button></div>' +
      '<div class="k-calc-g" id="kounCalcGrid">' + calcGrille() + '</div><div class="k-calc-o' + (s.cl ? ' ' + s.cl : '') + '" id="kounCalcOut">' + s.html + '</div></div>';
  }
  function calcMaj() {
    var d = root.document, g = d && d.getElementById('kounCalcGrid'), o = d && d.getElementById('kounCalcOut');
    if (!g || !o || !calc.L) return;
    var s = calcSortie();
    g.innerHTML = calcGrille(); o.className = 'k-calc-o' + (s.cl ? ' ' + s.cl : ''); o.innerHTML = s.html;
  }
  root.kounCalcMaison = function (h) { h = +h; if (calc.sel[h]) delete calc.sel[h]; else if (h >= 1 && h <= 16) calc.sel[h] = 1; calcMaj(); };
  root.kounCalcChoix = function (t, i) { var c = t === 'c' ? IMP[+i] && IMP[+i].maisons : PRE[+i] && PRE[+i][1]; if (!c) return; calc.sel = {}; c.forEach(function (h) { calc.sel[h] = 1; }); calcMaj(); };
  root.kounCalcCouche = function (v) { calc.couche = v === 'res' ? 'res' : 'base'; calcMaj(); };
  root.kounCalcEffacer = function () { calc.sel = {}; calcMaj(); };

  // Tableau de la chaîne des dérivés (le même que dans koun.html) ; une ligne cliquée affiche ce thème. Migration des pôles sur toute la chaîne (propriétaire,
  // 2026-12-05 : « Essaie de voir sur toutes les dérivations jusqu'à la boucle finale, les migrations des pôles R ») : figure et front de R1 et de R7 dans chaque
  // thème, leur relation, leur migration depuis le thème précédent et celle qui referme la boucle (calcul du moteur : KOUN4.migrationDerives).
  function chaine(L0, TD, E) {
    var b0 = L0.theme.bases, nD = TD.derives.length, lignes = [['Principal', L0.theme.meres, 0]].concat(TD.derives.map(function (m, i) { return ['D' + (i + 1), m, i + 1]; })), G = M.migrationDerives(L0),
      pc = function (p, x, d) { return '<div data-p="' + p + '"><span class="k-p' + p.charAt(1) + '">' + p + '</span> ' + esc(K.nom(x.figure)) + ' (' + x.front + ')' + (d ? ' · ' + d.migration + (d.immobile ? ' (immobile)' : '') : '') + '</div>'; },
      mg = function (d) { return 'R1 ' + d.R1.migration + (d.R1.immobile ? ' (immobile)' : '') + ' · R7 ' + d.R7.migration + (d.R7.immobile ? ' (immobile)' : ''); };
    var h = '<div class="k-chaine"><div class="k-chaine-t">CHAÎNE DES THÈMES DÉRIVÉS<small>chaque dérivé prend pour mères les figures de M1, M4, M7 et M10 du précédent · R1 reste en M' + G.maisons.R1 + ' et R7 en M' + G.maisons.R7 +
      ' dans toute la chaîne ; la migration situe le front de chaque pôle par rapport au thème précédent</small></div><table><tr><th>Thème</th><th>Mères</th><th>Place</th><th>R1 · R7<small class="k-duel">figure (front) · migration depuis le thème précédent</small></th><th>Verdict du moteur</th><th>Même figure de base que le principal</th></tr>';
    lignes.forEach(function (x, i) {
      var Lx = i ? M.lire(x[1]) : L0, d = M.verdict(Lx).decision.resultat, eq = [], k, v = i ? String(i) : 'P', t = G.themes[i];
      for (k = 1; k <= 16; k++) if (i && Lx.theme.bases[k] === b0[k]) eq.push('M' + k);
      h += '<tr class="k-lien' + (etat.vue === v ? ' on' : '') + '" data-mg="' + i + '" onclick="kounThemeVue(\'' + v + '\')"><td><b>' + x[0] + '</b></td><td title="' + esc(noms(x[1])) + '">' + x[1].join('-') + '</td><td>' + (x[2] >= TD.retour ? 'boucle' : 'avant la boucle') +
        '</td><td>' + pc('R1', t.R1, t.depuis && t.depuis.R1) + pc('R7', t.R7, t.depuis && t.depuis.R7) + '<small class="k-duel">' + t.duel + '</small></td><td class="' + classeVerdict(d) + '">' + esc(verdictTexte(d, E)) + '</td><td>' + (i ? (eq.join(' ') || 'aucune') : '—') + '</td></tr>';
    });
    h += '<tr data-mg="f"><td><b>Après ' + (nD ? 'D' + nD : 'le principal') + '</b></td><td colspan="5">la chaîne revient sur ' + (TD.retour ? 'D' + TD.retour : 'le principal') + ' : boucle de ' + TD.longueur + ' · migration qui referme la boucle : ' + mg(G.fermeture) + '</td></tr>';
    h += '<tr><td><b>Boucle superposée</b></td><td>' + TD.superposition.join('-') + '</td><td colspan="4">' + (TD.annulee ? 'Populus dans les 16 maisons : les ' + TD.longueur + ' thèmes de la boucle s’annulent' :
      TD.longueur === 2 ? 'mères Populus, z, Populus, z (vrai pour toutes les boucles de 2)' : 'le thème de la boucle lui-même (il est sa propre vérification)') + '</td></tr></table></div>';
    return h;
  }

  // Zone placée avant (barre) ou après (notes) la pyramide ; créée si la page ne l'a pas.
  function zone(id, out, avant) {
    var d = root.document, z = d.getElementById(id);
    if (!z) { z = d.createElement('div'); z.id = id; out.parentNode.insertBefore(z, avant ? out : out.nextSibling); }
    return z;
  }

  root.kounThemeWindowUI = function (theme, out, info) {
    var bar = zone('kounThemeBar', out, true), note = zone('kounThemeNote', out, false);
    try {
      if (!K || !M) throw new Error('moteur Koun absent de la page');
      var m = [1, 2, 3, 4].map(function (h) { return K.numero(theme && theme[h]); });
      if (m.some(function (x) { return !x; })) throw new Error('mères inconnues du moteur Koun : ' + [1, 2, 3, 4].map(function (h) { return theme && theme[h]; }).join(', '));
      if (m.join('-') !== etat.cle) { etat.cle = m.join('-'); etat.vue = 'P'; }
      var L0 = M.lire(m), TD = M.themesDerives(L0), nD = TD.derives.length, h, ecart = [];
      if (etat.vue === 'S' ? !nD : etat.vue !== 'P' && !(+etat.vue >= 1 && +etat.vue <= nD)) etat.vue = 'P';
      for (h = 1; h <= 16; h++) if (K.numero(theme[h]) !== L0.base(h)) ecart.push('M' + h);
      var vue = etat.vue, k = +vue || 0, L = k ? M.lire(TD.derives[k - 1]) : L0,
        D = vue === 'S' ? TD.derives.map(function (x, i) { return { L: M.lire(x), id: 'D' + (i + 1) }; }) : null;

      var onglets = [['P', 'THÈME PRINCIPAL', 'le thème de la page']];
      TD.derives.forEach(function (x, i) { onglets.push([String(i + 1), 'D' + (i + 1), (i ? 'dérivé de D' + i : 'thème de vérification, dérivé du principal') + ' · mères ' + x.join('-')]); });
      if (nD) onglets.push(['S', 'DÉRIVÉS SUPERPOSÉS', 'D1 à D' + nD + ' dans les maisons du principal']);
      var cap;
      if (vue === 'P') cap = '<b>Thème principal</b> · mères ' + m.join('-') + ' : ' + esc(noms(m)) + ' · ' + (nD ? pluriel(nD, 'thème') + ' dérivé' + (nD > 1 ? 's' : '') + ' (D1' + (nD > 1 ? ' à D' + nD : '') +
        '), puis la chaîne revient sur ' + (TD.retour ? 'D' + TD.retour : 'le principal') + ' : boucle de ' + TD.longueur : 'aucun thème dérivé : le thème de vérification (figures de M1, M4, M7, M10) est le thème lui-même');
      else if (vue === 'S') cap = '<b>Dérivés superposés</b> · dans chaque maison, à côté de la figure du principal : D1' + (nD > 1 ? ' à D' + nD : '') + ' dans l’ordre, deux par ligne · <span class="k-vert">en vert</span> : même figure que le principal';
      else {
        var mk = TD.derives[k - 1];
        cap = '<b>D' + k + '</b>' + (k === 1 ? ' (thème de vérification)' : '') + ' · mères ' + mk.join('-') + ' : ' + esc(noms(mk)) + ' = figures de M1, M4, M7, M10 ' + (k === 1 ? 'du principal' : 'de D' + (k - 1)) +
          ' · ' + (k >= TD.retour ? 'dans la boucle' : 'avant la boucle') + ' · son verdict est dans la fenêtre à droite de la pyramide';
      }
      bar.className = 'k-bar';
      bar.innerHTML = '<div class="k-tabs">' + onglets.map(function (o) {
        return '<button type="button" class="btn k-tab' + (o[0] === vue ? ' on' : '') + '" aria-pressed="' + (o[0] === vue) + '" title="' + esc(o[2]) + '" onclick="kounThemeVue(\'' + o[0] + '\')">' + o[1] + '</button>';
      }).join('') + '</div><div class="k-cap">' + cap + '</div>' +
        (ecart.length ? '<div class="k-cap k-warn">⚠ Maisons de la page différentes du moteur Koun : ' + ecart.join(' ') + ' (la fenêtre montre le calcul du moteur)</div>' : '');
      var E = equipes(), AN = vue === 'P' || k === 1 ? { liste: M.frontMaisonAntagoniste(L), cote: k === 1 ? 'd' : 'g' } : null;
      out.innerHTML = pyramide(L, D, (vue === 'P' || k === 1 ? fenetreMigration(L0, E) : '') + (k ? fenetreVerdict('D' + k, L, E) : D ? fenetreVerdicts(D, E) : ''), AN);
      note.className = 'k-note';
      note.innerHTML = legende(AN ? '<i class="k-sw k-anta-sw"></i> carré rouge en bas ' + (AN.cote === 'd' ? 'à droite' : 'à gauche') + ' : front direct d’un pôle dans la maison de son antagoniste (base ou résultante)' : '') + (vue !== 'P' ? chaine(L0, TD, E) : '');
      calc.L = vue === 'S' ? L0 : L; calc.titre = k ? 'D' + k : 'THÈME PRINCIPAL';
      if (info) { info.className = 'theme-window-info k-info'; info.innerHTML = absentes(calc.L, calc.titre) + calcBloc(); }
    } catch (e) {
      calc.L = null;
      out.innerHTML = '<div class="k-err">Moteur Koun : ' + esc((e && e.message) || e) + '</div>'; bar.innerHTML = ''; note.innerHTML = ''; if (info) info.innerHTML = '';
      if (root.console) root.console.error('KOUN thème', e);
    }
  };
  root.kounThemeVue = function (v) { etat.vue = String(v); if (typeof root.renderThemeWindow === 'function') root.renderThemeWindow(); };
})(typeof window !== 'undefined' ? window : globalThis);
