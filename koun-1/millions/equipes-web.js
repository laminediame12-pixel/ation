/* Boutons 🌐 « État des équipes sur le web » du panneau INFORMATION 4D (propriétaire, 2026-12-05 : « Il est possible dans le champ de saisie les
   informations des équipes avoir un bouton accès à l'internet pour récolter les données statistiques des deux équipes concernées c'est-à-dire pour
   avoir l'état potentiel de l'équipe »).
   Sous les champs ÉQUIPE DOMICILE et ÉQUIPE EXTÉRIEURE, trois boutons ouvrent dans le navigateur du téléphone une recherche Google :
   la forme de chaque équipe (derniers résultats, classement, prochains matchs) et le match des deux équipes (face-à-face, compositions).
   L'application ne se connecte pas elle-même : dans l'APK, le pont KounApp.ouvrirWeb confie l'adresse au navigateur ; dans un navigateur,
   le lien s'ouvre dans un nouvel onglet. Ces données du web ne changent ni le thème ni le verdict de Koun (affichage = moteur).
   Recopié dans 1.html par outils/millions_equipes_web.js, entre les marqueurs KOUN-EQUIPES-WEB. */
(function (root) {
  'use strict';
  var doc = root.document, $ = function (i) { return doc.getElementById(i); };
  var BASE = 'https://www.google.com/search?hl=fr&q=';
  var propre = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };

  // la compétition aide Google à reconnaître l'équipe (Dundee, Inter…) ; pas pour une simulation FIFA
  function competition() {
    var c = propre(($('infoCompetition') || {}).value);
    return /simulation/i.test(c) ? '' : propre(c.replace(/[()]/g, ' '));
  }
  function adresses() {
    var a = propre(($('infoHome') || {}).value), b = propre(($('infoAway') || {}).value), c = competition();
    return {
      a: a, b: b,
      ua: a ? BASE + encodeURIComponent(a + ' football' + (c ? ' ' + c : '')) : '',
      ub: b ? BASE + encodeURIComponent(b + ' football' + (c ? ' ' + c : '')) : '',
      um: a && b ? BASE + encodeURIComponent(a + ' vs ' + b) : ''
    };
  }

  function style() {
    if ($('koun-equipes-web-style')) return;
    var s = doc.createElement('style'); s.id = 'koun-equipes-web-style';
    s.textContent = '.kew-btns{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:1px}'
      + '.kew-b{display:block;text-align:center;text-decoration:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;letter-spacing:0}'
      + '.kew-b[data-kew="m"]{grid-column:1/-1}'
      + '.kew-b.off{opacity:.45;cursor:default}'
      + '.kew-note{color:#6f94a7;font-size:7px;font-weight:600;letter-spacing:0;line-height:1.35}'
      + '.kew-msg{color:#ffd45b;font-size:8px;font-weight:700;letter-spacing:0;min-height:0}.kew-msg:empty{display:none}';
    doc.head.appendChild(s);
  }

  function ligne() {
    var x = $('infoAway'), lab = x && x.closest ? x.closest('label') : null;
    if (!lab || $('kewLigne')) return $('kewLigne');
    var d = doc.createElement('div');
    d.className = 'control-field control-field-wide kew'; d.id = 'kewLigne';
    d.innerHTML = '<span>🌐 ÉTAT DES ÉQUIPES SUR LE WEB</span>'
      + '<div class="kew-btns"><a class="btn kew-b" data-kew="a" target="_blank" rel="noopener noreferrer"></a>'
      + '<a class="btn kew-b" data-kew="b" target="_blank" rel="noopener noreferrer"></a>'
      + '<a class="btn kew-b" data-kew="m" target="_blank" rel="noopener noreferrer"></a></div>'
      + '<div class="kew-note">Forme, classement et face-à-face s’ouvrent dans le navigateur (recherche Google). Ces données ne changent ni le thème ni le verdict de Koun.</div>'
      + '<div class="kew-msg" id="kewMsg" role="status"></div>';
    lab.parentNode.insertBefore(d, lab.nextSibling);
    d.addEventListener('click', cliquer);
    return d;
  }

  function majBoutons() {
    var d = ligne(); if (!d) return;
    var U = adresses(), L = { a: [U.ua, U.a ? 'Forme : ' + U.a : 'Forme de l’équipe domicile'], b: [U.ub, U.b ? 'Forme : ' + U.b : 'Forme de l’équipe extérieure'],
      m: [U.um, U.a && U.b ? 'Face-à-face : ' + U.a + ' – ' + U.b : 'Face-à-face des deux équipes'] };
    [].forEach.call(d.querySelectorAll('[data-kew]'), function (b) {
      var k = b.getAttribute('data-kew'), url = L[k][0], t = '🌐 ' + L[k][1];
      if (b.textContent !== t) b.textContent = t;
      b.title = t;
      if (url) { b.setAttribute('href', url); b.classList.remove('off'); b.removeAttribute('aria-disabled'); }
      else { b.removeAttribute('href'); b.classList.add('off'); b.setAttribute('aria-disabled', 'true'); }
    });
  }

  function dire(t) { var m = $('kewMsg'); if (m) m.textContent = t || ''; }

  function cliquer(ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest('[data-kew]') : null; if (!b) return;
    majBoutons();
    var url = b.getAttribute('href');
    if (!url) { ev.preventDefault(); dire(b.getAttribute('data-kew') === 'm' ? 'Saisissez les deux équipes.' : 'Saisissez le nom de l’équipe.'); return; }
    var app = root.KounApp;
    if (app) {
      // dans l'application, la page ne quitte jamais l'écran : le navigateur du téléphone ouvre la recherche
      ev.preventDefault();
      if (typeof app.ouvrirWeb === 'function') {
        try { app.ouvrirWeb(url); dire(''); } catch (e) { dire('Le navigateur n’a pas pu s’ouvrir : ' + (e && e.message || e)); }
      } else dire('Cette version de l’application ne sait pas ouvrir le navigateur : installez la nouvelle version de MILLIONS.');
      return;
    }
    dire(''); // dans un navigateur : le lien s'ouvre dans un nouvel onglet
  }

  function brancher() {
    style(); if (!ligne()) return;
    majBoutons();
    ['infoHome', 'infoAway', 'infoCompetition'].forEach(function (i) { var e = $(i); if (e) { e.addEventListener('input', majBoutons); e.addEventListener('change', majBoutons); } });
    var s = $('infoCompetitionListe'); if (s) s.addEventListener('change', function () { setTimeout(majBoutons, 0); });
    // les noms posés par la page (archive, coupon, fill) passent par updateInformation4D : on suit
    var u = root.updateInformation4D;
    if (typeof u === 'function' && !u.__kew) {
      var v = function () { var r = u.apply(this, arguments); try { majBoutons(); } catch (e) {} return r; };
      v.__kew = 1; root.updateInformation4D = v;
    }
  }

  root.kounEquipesWeb = { adresses: adresses, maj: majBoutons, competition: competition };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', brancher); else brancher();
})(window);
