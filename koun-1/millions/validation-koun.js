/* koun — validation du thème de la page MILLIONS (millions/1.html) : celle de Koun.
   Propriétaire, 2026-12-04 : « La validation du thème prend celle de koun pour le fichier 1 : figure du jour ; binôme de M1 (présence plus adéquate en axe
   angulaire ou en 3-5-11-15) ; figure somme de l'axe angulaire (présence plus adéquate en axe angulaire ou 3-5-11-15) ; figure somme de 3-5-11-15 (présence
   plus adéquate dans cet axe-là ou axe angulaire) ».
   Propriétaire, 2026-12-11 : « Le binôme de M1, pour la validation du thème, doit impérativement être en maison angulaire, c'est pour éviter les faux thèmes. »
   · La validation est celle du moteur Koun (KOUN4.fiabilite, FI-5), la même que dans koun.html et que pour les lots de l'archive : binôme de M1 en maison
     angulaire, somme de l'axe angulaire présente, somme de 3-5-11-15 présente, figure du jour présente quand la date est saisie (jour de la semaine de la date,
     figures du jour de Koun). Sans date, la figure du jour n'est pas vérifiée, comme dans koun.html.
   · Une figure est présente si elle est en base ou en résultante dans une des 16 maisons.
   · Le panneau VALIDATION DU THÈME montre, pour chaque critère, la figure et ses maisons. Pour les deux sommes, il montre aussi si leur présence est à la
     place que le propriétaire juge la plus adéquate (axe angulaire ou 3-5-11-15) ; cette place ne change pas la validation de Koun. Pour le binôme de M1, il
     montre la maison angulaire exigée : 3-5-11-15 ne la remplace pas (2026-12-11).
   · verifyTheme16, la validation de la page, renvoie ce résultat avec les champs que la page lit (ok, complete, invalid, axes, validation, validationRules) :
     publication du verdict, tirage 4D, statut du haut, archive. L'ancienne validation MILLIONS reste dans la page sous le nom verifyTheme16Millions, inutilisée.
   Recopié dans 1.html par outils/millions_validation.py, après le moteur Koun. */
(function (root) {
  'use strict';
  var K = root.KOUN_NOYAU, M = root.KOUN4;
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var VERT = '#32f4a5', ROUGE = '#ff6683', JAUNE = '#ffd52b';

  function esc(s) { return String(s === null || s === undefined ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // jour de la semaine d'une date « AAAA-MM-JJ », lu en GMT comme pour les lots (le même calcul que le pont du verdict) ; null sans date lisible
  function jourDe(date) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date || ''); if (!m) return null;
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12)); return isNaN(d.getTime()) ? null : d.getUTCDay();
  }
  function couche(x) { return (x.couche === 'base' ? 'B' : x.couche === 'résultante' ? 'R' : 'B+R') + ' M' + x.maison; }
  function lieux(p) { return p.maisons.map(couche).join(', '); }
  function nomsFigures(c) { return c.figures.map(function (p) { return K.nom(p.figure); }).join(' ou '); }
  function maisonsDe(c) { var o = []; c.figures.forEach(function (p) { p.maisons.forEach(function (x) { if (o.indexOf(x.maison) < 0) o.push(x.maison); }); }); return o.sort(function (a, b) { return a - b; }); }

  // raison du refus, critère par critère (statut de la page)
  function raison(c) {
    var p = c.figures[0], n = K.nom(p.figure);
    if (c.id === 'binome') return p.maisons.length ? 'binôme de M1 (' + n + ') hors des maisons angulaires (' + lieux(p) + ')' : 'binôme de M1 (' + n + ') absent';
    if (c.id === 'sommeAngulaire') return 'somme de l’axe angulaire (' + n + ') absente';
    if (c.id === 'somme3_5_11_15') return 'somme de 3-5-11-15 (' + n + ') absente';
    return 'figure du jour (' + JOURS[c.jour] + ' : ' + nomsFigures(c) + ') absente';
  }

  root.kounValidationTheme = function (t, dateStr, options) {
    options = options || {};
    var invalid = [], h, raisons = [];
    for (h = 1; h <= 16; h++) if (!t || !t[h] || !K.numero(t[h])) invalid.push({ house: h, figure: (t && t[h]) || '—' });
    var complete = !!t && Object.keys(t).length === 16;
    var r = { ok: false, complete: complete, invalid: invalid, raisons: raisons, axes: { rows: [], allSumsExist: false, verdictAxis: null },
      validation: { binomeM1: { figure: null, houses: [], present: false, verdictHouses: [] }, figureDuJour: { date: dateStr || null, planet: null, figure: null, houses: [], present: null }, allAxisSumsExist: false },
      validationRules: { source: 'KOUN FI-5', binomeM1EnMaisonAngulaire: true, sommeAxeAngulairePresente: true, somme3_5_11_15Presente: true, figureDuJourMustExist: false, presenceAdequate: 'axe angulaire ou 3-5-11-15' },
      koun: null };
    if (invalid.length) { raisons.push('codes invalides M' + invalid.map(function (x) { return x.house; }).join(', M')); return r; }
    var m = [1, 2, 3, 4].map(function (h) { return K.numero(t[h]); }), L = M.lire(m), j = jourDe(dateStr), fi = M.fiabilite(L, j === null ? undefined : j), c = {};
    fi.criteres.forEach(function (x) { c[x.id] = x; });
    // tirage 4D sans date : la figure du jour est exigée mais ne peut pas être vérifiée
    var sansDate = options.requireFigureDuJour === true && j === null;
    fi.criteres.forEach(function (x) { if (!x.ok) raisons.push(raison(x)); });
    if (sansDate) raisons.push('date absente : la figure du jour ne peut pas être vérifiée');
    r.ok = complete && fi.valide && !sansDate;
    var b = c.binome.figures[0], sa = c.sommeAngulaire, sq = c.somme3_5_11_15;
    r.axes.rows = [{ name: 'SOMME DE L’AXE ANGULAIRE', houses: [1, 4, 7, 10], figures: [1, 4, 7, 10].map(function (h) { return t[h]; }), sum: K.nom(sa.figures[0].figure), exists: sa.ok },
      { name: 'SOMME DE 3-5-11-15', houses: [3, 5, 11, 15], figures: [3, 5, 11, 15].map(function (h) { return t[h]; }), sum: K.nom(sq.figures[0].figure), exists: sq.ok }];
    r.axes.allSumsExist = sa.ok && sq.ok; r.axes.verdictAxis = r.axes.rows[0];
    r.validation.binomeM1 = { figure: K.nom(b.figure), houses: b.maisons.map(function (x) { return x.maison; }), present: b.maisons.length > 0, verdictHouses: b.angulaire.slice() };
    r.validation.allAxisSumsExist = r.axes.allSumsExist;
    if (c.jour) r.validation.figureDuJour = { date: dateStr, planet: JOURS[j], figure: nomsFigures(c.jour), houses: maisonsDe(c.jour), present: c.jour.ok };
    r.validationRules.figureDuJourMustExist = j !== null || options.requireFigureDuJour === true;
    r.koun = { fiabilite: fi, criteres: fi.criteres, jour: j, nomJour: j === null ? null : JOURS[j] };
    return r;
  };

  // Panneau « VALIDATION DU THÈME » (zone des axes de la page) : les quatre critères de Koun, la place de chaque figure, le résultat.
  function ligne(titre, detail, etat, couleur) {
    return '<div class="kv-l"><span><b>' + titre + '</b>' + (detail ? ' · ' + detail : '') + '</span><span style="color:' + couleur + '">' + etat + '</span></div>';
  }
  function adequation(c, axes) {
    var p = c.figures[0], a = p.angulaire.map(function (h) { return 'M' + h; }), q = p.axe3_5_11_15.map(function (h) { return 'M' + h; }), o = [];
    if (!p.maisons.length) return '';
    if (c.id === 'somme3_5_11_15') { if (q.length) o.push(q.join(', ') + ' (3-5-11-15)'); if (a.length) o.push(a.join(', ') + ' (angulaire)'); }
    else { if (a.length) o.push(a.join(', ') + ' (angulaire)'); if (q.length) o.push(q.join(', ') + ' (3-5-11-15)'); }
    return '<div class="kv-a">présence plus adéquate (' + axes + ') : ' + (o.length ? '<b style="color:' + VERT + '">✓ ' + o.join(' · ') + '</b>' : '<span>— hors de ces axes</span>') + '</div>';
  }
  // binôme de M1 : la maison angulaire est exigée (propriétaire, 2026-12-11) ; 3-5-11-15 ne la remplace pas
  function exigee(c) {
    var p = c.figures[0], a = p.angulaire.map(function (h) { return 'M' + h; });
    if (!p.maisons.length) return '';
    return '<div class="kv-a">maison angulaire exigée (1, 4, 7, 10) : ' + (a.length ? '<b style="color:' + VERT + '">✓ ' + a.join(', ') + '</b>' : '<b style="color:' + ROUGE + '">✗ aucune</b>') + '</div>';
  }
  root.kounValidationHTML = function (integrity) {
    var k = integrity && integrity.koun;
    if (!k) return '<div class="kv"><div class="kv-t">VALIDATION DU THÈME · KOUN (FI-5)</div><div class="kv-f" style="color:' + ROUGE + '">✗ THÈME NON VALIDÉ' +
      (integrity && integrity.raisons && integrity.raisons.length ? ' — ' + esc(integrity.raisons.join(' · ')) : '') + '</div></div>';
    var c = {}, fi = k.fiabilite, h = '';
    k.criteres.forEach(function (x) { c[x.id] = x; });
    if (c.jour) {
      var pj = c.jour.figures.filter(function (p) { return p.maisons.length; }).map(function (p) { return K.nom(p.figure) + ' ' + lieux(p); });
      h += ligne('FIGURE DU JOUR', esc(k.nomJour) + ' · ' + esc(nomsFigures(c.jour)), c.jour.ok ? '✓ PRÉSENTE · ' + esc(pj.join(' · ')) : '✗ ABSENTE', c.jour.ok ? VERT : ROUGE);
    } else {
      var exige = integrity.validationRules && integrity.validationRules.figureDuJourMustExist;
      h += ligne('FIGURE DU JOUR', 'sans date', exige ? '✗ DATE ABSENTE' : '↷ NON VÉRIFIÉE (DATE NON SAISIE)', exige ? ROUGE : JAUNE);
    }
    var b = c.binome.figures[0];
    h += ligne('BINÔME DE M1', esc(K.nom(b.figure)) + (b.maisons.length ? ' · ' + esc(lieux(b)) : ''),
      c.binome.ok ? '✓ EN MAISON ANGULAIRE' : b.maisons.length ? '✗ HORS MAISON ANGULAIRE' : '✗ ABSENT', c.binome.ok ? VERT : ROUGE) + exigee(c.binome);
    [['sommeAngulaire', 'SOMME DE L’AXE ANGULAIRE', 'M1+M4+M7+M10', 'axe angulaire ou 3-5-11-15'], ['somme3_5_11_15', 'SOMME DE 3-5-11-15', 'M3+M5+M11+M15', '3-5-11-15 ou axe angulaire']].forEach(function (s) {
      var x = c[s[0]], p = x.figures[0];
      h += ligne(s[1], s[2] + ' = ' + esc(K.nom(p.figure)) + (p.maisons.length ? ' · ' + esc(lieux(p)) : ''), x.ok ? '✓ PRÉSENTE' : '✗ ABSENTE', x.ok ? VERT : ROUGE) + adequation(x, s[3]);
    });
    var ok = !!integrity.ok;
    return '<div class="kv"><div class="kv-t">VALIDATION DU THÈME · KOUN (FI-5) · ' + fi.niveau + '/' + fi.total + ' CRITÈRES</div>' + h +
      '<div class="kv-f" style="color:' + (ok ? VERT : ROUGE) + '">' + (ok ? '✓ THÈME VALIDÉ' : '✗ THÈME NON VALIDÉ') + '</div>' +
      (ok ? '' : '<div class="kv-r">' + esc(integrity.raisons.join(' · ')) + '</div>') + '</div>';
  };

  var d = root.document;
  if (d && d.head && !d.getElementById('koun-validation-style')) {
    var st = d.createElement('style');
    st.id = 'koun-validation-style';
    st.textContent = '.kv{border:1px solid #164a68;border-radius:6px;padding:7px;margin-bottom:9px;background:#061522}'
      + '.kv-t{font-size:10px;color:#56ddff;font-weight:1000;margin-bottom:5px}'
      + '.kv-l{display:flex;justify-content:space-between;flex-wrap:wrap;gap:2px 8px;padding:3px 0 2px;border-top:1px solid #102b3c;font-size:8px;line-height:1.45}'
      + '.kv-l>span:last-child{font-weight:900;text-align:right;margin-left:auto}'
      + '.kv-a{font-size:7.5px;line-height:1.45;color:#8ea8bb;padding:0 0 3px 8px}'
      + '.kv-f{margin-top:6px;text-align:center;font-size:9px;font-weight:1000}'
      + '.kv-r{margin-top:3px;text-align:center;font-size:7.5px;line-height:1.45;color:#ff9db0}';
    d.head.appendChild(st);
  }
})(typeof window !== 'undefined' ? window : globalThis);
