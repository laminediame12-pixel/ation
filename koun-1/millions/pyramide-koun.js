/* FENÊTRE « PYRAMIDE » DU FICHIER 1 (propriétaire, 2026-12-07 : « Crée un bouton qui ouvre une page pour un thème pyramidal (base et résultante
   visibles), le thème au repos initial, avec la possibilité de modifier les figures dans les maisons en y cliquant »).
   - Thème au repos initial : chaque figure dans sa maison de repos (figure n en Mn). La résultante d'une maison est la base additionnée à la
     figure de même numéro que la maison (noyau : resultantes[h] = base[h] + h) ; au repos, toutes les résultantes sont Populus (n + n),
     et en M16 la résultante est la base (Populus est le neutre).
   - Clic sur une maison : choix de la figure parmi les 16 ; la résultante de la maison est recalculée. Les maisons sont libres (on ne recalcule
     pas M9 à M16 depuis les mères) ; une ligne dit si le thème posé suit la construction des quatre mères.
   - Pôles comme dans le noyau : R1 = maison dont le numéro est la figure de M1, R7 = R1 + 6 ; leur figure est la base de leur maison.
   - Même dessin que la fenêtre THÈME (losanges, 1 ou 2 points par niveau, niveaux activés colorés selon le front de R1 et de R7).
   Recopié dans millions/1.html par outils/millions_pyramide.py. Contrôle : node outils/verifier_millions_pyramide.js */
(function (root) {
  'use strict';
  var K = root.KOUN_NOYAU, d = root.document;
  var POS = { 8: [1, 1], 7: [3, 1], 6: [5, 1], 5: [7, 1], 4: [9, 1], 3: [11, 1], 2: [13, 1], 1: [15, 1], 12: [2, 2], 11: [6, 2], 10: [10, 2], 9: [14, 2], 14: [4, 3], 13: [12, 3], 15: [8, 4], 16: [10, 5] };
  var RANGS = [[8, 7, 6, 5, 4, 3, 2, 1], [12, 11, 10, 9], [14, 13], [15], [16]];
  var NIVEAUX = ['Feu', 'Air', 'Eau', 'Terre'], FRONTS = ['A', 'B', 'C', 'D'], CLE = 'koun-pyramide-bases';
  var bases = repos(), choix = null;

  function repos() { var b = [null]; for (var h = 1; h <= 16; h++) b.push(h); return b; }
  function esc(s) { return String(s === null || s === undefined ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function resu(h) { return h === 16 ? bases[16] : K.additionner(bases[h], h); }
  function poles() { var h1 = bases[1], h7 = (h1 + 6 - 1) % 16 + 1; return { R1: { maison: h1, figure: bases[h1] }, R7: { maison: h7, figure: bases[h7] } }; }
  function lecture() { var P = poles(); return { base: function (h) { return bases[h]; }, resu: resu, R1: P.R1, R7: P.R7 }; }
  function actives(b, r) { var vb = K.niveaux(b), vr = K.niveaux(r), a = []; for (var i = 0; i < 4; i++) if (vb[i] === 1 && vr[i] === 2) a.push(i); return a; }
  function classeActivation(b, L) { var z = (b - 1) % 4, z1 = (L.R1.figure - 1) % 4, z7 = (L.R7.figure - 1) % 4; return z === z1 && z === z7 ? 'k-a17' : z === z1 ? 'k-a1' : z === z7 ? 'k-a7' : 'k-aj'; }
  function points(n, act, cl) {
    return '<div class="mini-dots k-pts">' + K.niveaux(n).map(function (x, i) {
      if (x === 1) return '<div class="dot-row one"><span class="dot"></span></div>';
      var c = act && act.indexOf(i) >= 0 ? ' k-act ' + cl : '';
      return '<div class="dot-row two"><span class="dot' + c + '"></span><span class="dot' + c + '"></span></div>';
    }).join('') + '</div>';
  }
  // le thème posé suit-il la construction des quatre mères (M5 à M16 calculées depuis M1 à M4) ?
  function construit() { try { var T = K.construire([bases[1], bases[2], bases[3], bases[4]]).bases; for (var h = 5; h <= 16; h++) if (T[h] !== bases[h]) return h; return 0; } catch (e) { return -1; } }
  function sauver() { try { root.localStorage.setItem(CLE, bases.slice(1).join('-')); } catch (e) { /* stockage indisponible : le thème reste en mémoire */ } }
  function charger() {
    try { var v = root.localStorage.getItem(CLE), t = v && v.split('-').map(Number);
      if (t && t.length === 16 && t.every(function (n) { return n >= 1 && n <= 16 && n % 1 === 0; })) bases = [null].concat(t);
    } catch (e) { /* rien */ }
  }

  function cellule(L, h) {
    var b = bases[h], r = resu(h), p1 = L.R1.maison === h, p7 = L.R7.maison === h, pos = POS[h], act = actives(b, r), mod = b !== h;
    var tip = 'M' + h + ' · base : ' + K.nom(b) + (mod ? '' : ' (au repos)') + ' · résultante : ' + K.nom(r) + (h === 16 ? ' (en M16, la base)' : '') +
      (act.length ? ' · ' + (act.length > 1 ? 'niveaux activés : ' : 'niveau activé : ') + act.map(function (i) { return NIVEAUX[i]; }).join(', ') : '') + ' — cliquez pour changer la figure';
    return '<button type="button" class="pyr-cell k-cell kp-cell' + (p1 ? ' r1' : p7 ? ' r7' : '') + (mod ? ' kp-mod' : '') + (choix === h ? ' kp-sel' : '') + '" data-h="' + h + '" style="grid-column:' + pos[0] + ';grid-row:' + pos[1] + '" title="' + esc(tip) + '" aria-label="' + esc(tip) + '">' +
      '<div class="pyr-num">M' + h + (p1 ? ' <b class="k-t1">R1</b>' : p7 ? ' <b class="k-t7">R7</b>' : '') + '</div>' +
      '<div class="k-part k-base">' + points(b) + '<small class="kp-nom">' + esc(K.nom(b)) + '</small></div>' +
      '<div class="k-part k-res">' + points(r, act, classeActivation(b, L)) + '<small class="kp-nom">' + esc(K.nom(r)) + '</small></div></button>';
  }

  function selecteur() {
    if (!choix) return '';
    var h = choix, b = bases[h], items = [];
    for (var n = 1; n <= 16; n++) {
      var r = h === 16 ? n : K.additionner(n, h);
      items.push('<button type="button" class="kp-fig' + (n === b ? ' on' : '') + (n === h ? ' kp-repos' : '') + '" data-f="' + n + '" title="' + esc(n + ' · ' + K.nom(n) + ' — résultante en M' + h + ' : ' + K.nom(r)) + '">' +
        points(n) + '<span><b>' + n + '</b> ' + esc(K.nom(n)) + '</span><small>front ' + FRONTS[(n - 1) % 4] + (n === h ? ' · repos' : '') + '</small></button>');
    }
    return '<div class="kp-choix" role="dialog" aria-label="Figure de la maison M' + h + '"><div class="kp-choix-t">Figure de <b>M' + h + '</b> — actuelle : ' + esc(K.nom(b)) +
      ' <button type="button" class="btn kp-x" data-act="fermer" aria-label="Fermer">✕</button></div><div class="kp-grille">' + items.join('') + '</div>' +
      '<div class="kp-choix-b"><button type="button" class="btn" data-act="repos-maison">Remettre M' + h + ' au repos (' + esc(K.nom(h)) + ')</button></div></div>';
  }

  function rendre() {
    var w = d.getElementById('pyramideWindow'); if (!w || !K) return;
    var L = lecture(), P = poles(), mods = [], c = construit();
    for (var h = 1; h <= 16; h++) if (bases[h] !== h) mods.push('M' + h + ' ' + K.nom(bases[h]));
    d.getElementById('pyramideKoun').innerHTML = RANGS.map(function (rang) { return '<div class="pyr-row">' + rang.map(function (h) { return cellule(L, h); }).join('') + '</div>'; }).join('');
    d.getElementById('pyramideChoix').innerHTML = selecteur();
    d.getElementById('pyramideEtat').innerHTML =
      '<div><b>' + (mods.length ? mods.length + ' maison' + (mods.length > 1 ? 's' : '') + ' modifiée' + (mods.length > 1 ? 's' : '') : 'Thème au repos initial') + '</b>' +
      (mods.length ? ' : ' + esc(mods.join(' · ')) : ' : chaque figure dans sa maison (figure n en Mn) ; toutes les résultantes sont Populus') + '</div>' +
      '<div>R1 = M' + P.R1.maison + ' · ' + esc(K.nom(P.R1.figure)) + ' (front ' + FRONTS[(P.R1.figure - 1) % 4] + ') · R7 = M' + P.R7.maison + ' · ' + esc(K.nom(P.R7.figure)) + ' (front ' + FRONTS[(P.R7.figure - 1) % 4] + ')</div>' +
      '<div class="' + (c === 0 ? 'k-vert' : 'kp-gris') + '">' + (c === 0 ? 'Ce thème suit la construction des quatre mères (M1 à M4).' : 'Thème libre : M' + c + ' ne suit pas la construction des quatre mères (M1 à M4).') + '</div>';
  }

  function ouvrir() {
    ['closeThemeWindow', 'closeResultWindow', 'closeSquareWindow', 'closeBaseWindow'].forEach(function (f) { if (typeof root[f] === 'function') try { root[f](); } catch (e) { /* rien */ } });
    var w = d.getElementById('pyramideWindow'); if (!w) return;
    rendre(); w.classList.add('open'); w.setAttribute('aria-hidden', 'false');
    var n = d.getElementById('navPyramide'); if (n) n.classList.add('active');
  }
  function fermer() {
    var w = d.getElementById('pyramideWindow'); if (w) { w.classList.remove('open'); w.setAttribute('aria-hidden', 'true'); }
    var n = d.getElementById('navPyramide'); if (n) n.classList.remove('active');
    choix = null;
  }
  function poser(h, f) { if (h >= 1 && h <= 16 && f >= 1 && f <= 16) { bases[h] = f; sauver(); } }

  root.kounPyramide = {
    ouvrir: ouvrir, fermer: fermer, rendre: rendre,
    bases: function () { return bases.slice(1); },
    resultantes: function () { var r = []; for (var h = 1; h <= 16; h++) r.push(resu(h)); return r; },
    poles: poles,
    poser: function (h, f) { poser(+h, +f); rendre(); },
    repos: function () { bases = repos(); choix = null; sauver(); rendre(); },
    themeCalcule: function () {
      var t = root.MILLIONS && root.MILLIONS.last && root.MILLIONS.last.theme; if (!t) return false;
      var b = [null]; for (var h = 1; h <= 16; h++) { var n = K.numero(t[h]); if (!n) return false; b.push(n); }
      bases = b; choix = null; sauver(); rendre(); return true;
    }
  };

  function brancher() {
    charger();
    var w = d.getElementById('pyramideWindow'), nav = d.getElementById('navPyramide');
    if (nav) {
      nav.addEventListener('click', function () { if (w && w.classList.contains('open')) fermer(); else ouvrir(); });
      nav.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nav.click(); } });
    }
    // une autre fenêtre de la barre s'ouvre : la pyramide se ferme
    [].forEach.call(d.querySelectorAll('.nav .item'), function (it) { if (it !== nav) it.addEventListener('click', function () { if (w && w.classList.contains('open')) fermer(); }); });
    if (!w) return;
    w.addEventListener('click', function (e) {
      var t = e.target, cell = t.closest && t.closest('.kp-cell'), fig = t.closest && t.closest('.kp-fig'), act = t.closest && t.closest('[data-act]');
      if (cell) { var h = +cell.getAttribute('data-h'); choix = choix === h ? null : h; rendre(); return; }
      if (fig && choix) { poser(choix, +fig.getAttribute('data-f')); choix = null; rendre(); return; }
      if (!act) return;
      var a = act.getAttribute('data-act');
      if (a === 'fermer') { choix = null; rendre(); }
      else if (a === 'repos-maison' && choix) { poser(choix, choix); choix = null; rendre(); }
      else if (a === 'repos') root.kounPyramide.repos();
      else if (a === 'calcule') { if (!root.kounPyramide.themeCalcule()) { var e2 = d.getElementById('pyramideEtat'); if (e2) e2.insertAdjacentHTML('afterbegin', '<div class="k-warn">Aucun thème calculé : lancez d’abord le thème principal.</div>'); } }
      else if (a === 'quitter') fermer();
    });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && w.classList.contains('open')) { if (choix) { choix = null; rendre(); } else fermer(); } });
    // bouton Retour d'Android (application MILLIONS, window.kounRetour de la barre) : d'abord le choix des figures, puis la fenêtre PYRAMIDE
    var retour = root.kounRetour;
    root.kounRetour = function () {
      if (w.classList.contains('open')) { if (choix) { choix = null; rendre(); } else fermer(); return true; }
      return typeof retour === 'function' ? retour() : false;
    };
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', brancher); else brancher();
})(typeof window !== 'undefined' ? window : this);
