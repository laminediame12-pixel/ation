/* koun — archive des matchs et de leurs thèmes dans la page MILLIONS (millions/1.html).
   Propriétaire, 2026-12-04 : « Ajoute l'archive dans le fichier 1 ».
   Les mêmes lots que l'archive de koun.html (bouton 📁) : date, championnat, équipes (R1 = équipe à domicile), thème valide pour Koun (figure du jour
   comprise) et, quand le match est joué, le score réel avec penalty et rouge. Les données (window.KOUN_ARC) et ce module sont recopiés dans 1.html par
   outils/archive_koun.js, entre les marqueurs KOUN-ARCHIVE : ne rien modifier dans 1.html.
   - Le panneau ▤ ARCHIVES reçoit deux onglets : « ARCHIVE KOUN » (ce module) et « SAUVEGARDÉS » (les thèmes sauvegardés dans la page, inchangés).
   - « ▶ CHARGER » met les quatre mères (numéro Koun → figure : les noms sont les mêmes dans les deux systèmes), les équipes, la date et le championnat
     dans la page, puis relance le calcul. Le verdict Koun lit la date (figure du jour).
   - La validation de la page est celle de Koun (FI-5, millions/validation-koun.js) : chaque thème de l'archive, tiré avec FI-5 pour le jour de son
     match, est validé avec la date du match. Une ligne n'est marquée que si la page refuse le thème (« ✗ THÈME NON VALIDÉ ») ; la ligne du compte
     donne le nombre de thèmes validés par la page.
   - Un score peut être saisi. Il est gardé dans le navigateur (clé koun_archive_scores, la même que koun.html) et s'exporte dans le même fichier JSON.
   - « ⬇ IMAGE » (propriétaire, 2026-12-11 : « Crée le bouton de téléchargement du thème image du thème va avec les score saisie ») télécharge l'image
     du thème (PNG, millions/image-koun.js, recopié avant ce module) avec le score saisi, penalty et rouge compris (sinon le score de l'archive) ;
     dans l'application, le fichier passe par le pont KounApp comme l'export des scores.
   - Le surveillant de la page (millions/surveillant-koun.js) lit le score réel du match calculé (window.KOUN_ARC, window.KOUN_SAI, comme dans koun.html) ;
     il est recalculé quand un score est saisi ou effacé. */
(function () {
  'use strict';
  var d = document, ARC = window.KOUN_ARC || [], panneau = d.getElementById('archivePanel'), locale = d.getElementById('archiveList');
  if (!panneau || !locale || !ARC.length || !window.KOUN_NOYAU) return;
  var CLE = 'koun_archive_scores', CLE_ONGLET = 'millions_archive_onglet', JOURS = ['DIM', 'LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM'], OP = ['', 'Non', 'R1', 'R7', 'R1 et R7'];
  var SAI = {}, edition = {}, erreurs = {}, VALIDE = {}, PAR_CLE = {}, actif = null, onglet = 'koun';
  try { SAI = JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { SAI = {}; }
  try { if (localStorage.getItem(CLE_ONGLET) === 'local') onglet = 'local'; } catch (e) { /* stockage indisponible : onglet par défaut */ }
  ARC.forEach(function (l) { l.m.forEach(function (x) { var k = cle(x); if (!PAR_CLE[k]) PAR_CLE[k] = x; }); });
  window.KOUN_SAI = function () { return SAI; };

  function $(id) { return d.getElementById(id); }
  function esc(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  // la clé d'un match est celle de koun.html : date|championnat|équipe 1|équipe 2|thème
  function cle(x) { return x.slice(0, 5).join('|'); }
  function jour(dt) { var x = new Date(dt + 'T12:00:00Z'); return isNaN(x.getTime()) ? (dt || 'sans date') : JOURS[x.getUTCDay()] + ' ' + dt.slice(8) + '/' + dt.slice(5, 7); }
  function meres(x) { return x[4].split('-').map(function (n) { return window.KOUN_NOYAU.nom(+n); }); }
  function saisi(k) { var s = SAI[k]; return s && !s.edit && s.score ? s : null; }
  function logo(n) { try { return typeof logoEquipeV7 === 'function' ? logoEquipeV7(n, 16) : ''; } catch (e) { return ''; } }
  function garder() {
    var ok = true;
    try { localStorage.setItem(CLE, JSON.stringify(SAI)); } catch (e) { ok = false; }
    if (window.kounSurveillant) window.kounSurveillant.maj();
    return ok;
  }
  // validation de la page (validation Koun, avec la date du match : figure du jour comprise) : true, false, ou null si elle n'a pas pu être lue
  function validePage(x) {
    var k = x[4] + '|' + x[0];
    if (!(k in VALIDE)) {
      try { VALIDE[k] = !!verifyTheme16(buildTheme(meres(x)), x[0], { requireFigureDuJour: false }).ok; } catch (e) { VALIDE[k] = null; }
    }
    return VALIDE[k];
  }

  var style = d.createElement('style');
  style.id = 'koun-archive-style';
  style.textContent = '#archivePanel .archive-head{flex-wrap:wrap;row-gap:8px}'
    + '.ka-onglets{display:flex;flex-wrap:wrap;gap:6px;min-width:0}'
    + '.ka-onglet{border:1px solid #285b7c;background:#061522;color:#9fc3d8;border-radius:6px;padding:7px 10px;font:inherit;font-size:10px;font-weight:1000;letter-spacing:.04em;cursor:pointer}'
    + '.ka-onglet.on{background:linear-gradient(180deg,#1255b6,#082f70);border-color:#238bff;color:#fff}'
    + '.ka-filtres{flex-basis:100%;display:flex;flex-wrap:wrap;gap:6px}'
    + '.ka-filtres select,.ka-filtres input,.ka-det input,.ka-det select{background:#061522;border:1px solid #285b7c;color:#eaf7ff;border-radius:6px;padding:6px 7px;font:inherit;font-size:10px;font-weight:700}'
    + '.ka-filtres select,.ka-filtres input{flex:1 1 140px;min-width:0}'
    + '.ka-filtres[hidden],#kaVolet[hidden],#archiveList[hidden]{display:none!important}'
    + '.ka-info{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 10px;padding:10px 10px 0;font-size:10px;line-height:1.5;color:#8faabd}'
    + '.ka-liste{padding:4px 10px 10px}'
    + '.ka-jour{margin:12px 2px 6px;font-size:10px;font-weight:1000;letter-spacing:.08em;color:#7ceaff}'
    + '.ka-ligne{display:flex;flex-wrap:wrap;align-items:center;gap:5px 10px;padding:9px 11px;margin-bottom:6px;border:1px solid #164b6a;border-radius:8px;background:rgba(4,18,30,.9)}'
    + '.ka-ligne.on{border-color:#20f39c;box-shadow:inset 0 0 0 1px rgba(32,243,156,.35)}'
    + '.ka-champ{width:118px;flex:none;font-size:9px;font-weight:900;letter-spacing:.04em;text-transform:uppercase;color:#8faabd}'
    + '.ka-match{flex:1 1 200px;min-width:0;font-size:12px;font-weight:900;line-height:1.5;color:#fff;overflow-wrap:anywhere}'
    + '.ka-match img,.ka-match svg,.ka-match span{vertical-align:middle}'
    + '.ka-score{margin-left:8px;font-size:13px;color:#20f39c}'
    + '.ka-theme{flex:none;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:11px;font-weight:700;color:#45e4ff}'
    + '.ka-ligne>.btn{flex:none}.ka-btns{flex:none;display:flex;gap:6px}' // ▶ CHARGER et ⬇ IMAGE restent côte à côte
    + '.ka-det{flex-basis:100%;display:flex;flex-wrap:wrap;align-items:center;gap:5px 10px;font-size:10px;line-height:1.5;color:#b9cfdb}'
    + '.ka-det .btn{padding:5px 8px}.ka-det input{width:78px}'
    + '.ka-mu{color:#8faabd}.ka-pen{color:#ffad18}.ka-rg{color:#ff315e}.ka-non{color:#ffad18}.ka-err{flex-basis:100%;color:#ff6683;font-weight:900}'
    // le panneau commence sous la barre du haut (--koun-nav-bas, mesuré par la barre) : sous 800 px, elle a plusieurs rangées et le panneau cachait ses boutons
    + '#archivePanel{top:max(92px,calc(var(--koun-nav-bas,56px) + 8px));max-height:calc(100vh - max(92px,calc(var(--koun-nav-bas,56px) + 8px)) - 28px)}'
    + '@media(max-width:600px){.ka-champ{width:auto}.ka-match{flex-basis:100%;order:3}.ka-det{order:4}'
    + '#archivePanel{top:max(70px,calc(var(--koun-nav-bas,56px) + 8px));max-height:calc(100vh - max(70px,calc(var(--koun-nav-bas,56px) + 8px)) - 12px)}}';
  d.head.appendChild(style);

  // onglets à la place du titre du panneau, filtres sous les onglets (dans l'en-tête qui reste en haut), volet de l'archive avant la liste des sauvegardes
  var tete = panneau.querySelector('.archive-head'), titre = tete.querySelector('span');
  var onglets = d.createElement('div');
  onglets.className = 'ka-onglets';
  onglets.setAttribute('role', 'tablist');
  onglets.innerHTML = '<button type="button" class="ka-onglet" role="tab" data-onglet="koun">▤ ARCHIVE KOUN</button>'
    + '<button type="button" class="ka-onglet" role="tab" data-onglet="local">💾 SAUVEGARDÉS</button>';
  if (titre) tete.replaceChild(onglets, titre); else tete.insertBefore(onglets, tete.firstChild);
  var filtres = d.createElement('div');
  filtres.className = 'ka-filtres';
  filtres.innerHTML = '<select id="kaLot" aria-label="Lot"></select><select id="kaDate" aria-label="Date"></select>'
    + '<select id="kaChamp" aria-label="Championnat"></select><input id="kaQ" type="search" placeholder="ÉQUIPE…" aria-label="Équipe" autocomplete="off">';
  tete.appendChild(filtres);
  var volet = d.createElement('div');
  volet.id = 'kaVolet';
  volet.innerHTML = '<div class="ka-info"><span id="kaN"></span><button type="button" class="btn" id="kaExp" '
    + 'title="Télécharger les scores saisis (fichier JSON, le même que celui de koun.html)">⬇ SCORES SAISIS</button></div><div id="kaL" class="ka-liste"></div>';
  panneau.insertBefore(volet, locale);

  function options(el, vals, tout, lab) {
    var v = el.value;
    el.innerHTML = '<option value="">' + tout + '</option>' + vals.map(function (x) { return '<option value="' + esc(x) + '">' + esc(lab ? lab(x) : x) + '</option>'; }).join('');
    if (vals.indexOf(v) >= 0) el.value = v;
  }
  function unique(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function lot() { return ARC[+$('kaLot').value || 0]; }
  function remplirFiltres() {
    var m = lot().m;
    options($('kaDate'), unique(m.map(function (x) { return x[0]; })), 'TOUTES LES DATES', jour);
    options($('kaChamp'), unique(m.map(function (x) { return x[1]; })).sort(), 'TOUS LES CHAMPIONNATS');
  }
  $('kaLot').innerHTML = ARC.map(function (l, i) { return '<option value="' + i + '">' + esc(l.lot.toUpperCase()) + ' (' + l.m.length + ')</option>'; }).join('');
  remplirFiltres();

  function incident(nom, v, cl) { return '<span class="' + (v && v !== 'Non' ? cl : 'ka-mu') + '">' + nom + ' ' + esc(v || '?') + '</span>'; }
  function selecteur(f, v) {
    var op = v && OP.indexOf(v) < 0 ? OP.concat([v]) : OP;
    return '<select data-f="' + f + '" aria-label="' + f + '">' + op.map(function (o) { return '<option value="' + esc(o) + '"' + (o === (v || '') ? ' selected' : '') + '>' + esc(o || '?') + '</option>'; }).join('') + '</select>';
  }
  function ligne(x) {
    var k = cle(x), s = saisi(k), sc = s ? s.score : x[5], ed = edition[k], v = validePage(x), noms = meres(x);
    var h = '<div class="ka-ligne' + (k === actif ? ' on' : '') + '" data-k="' + esc(k) + '">'
      + '<span class="ka-champ">' + esc(x[1]) + '</span>'
      + '<span class="ka-match">' + logo(x[2]) + ' ' + esc(x[2]) + ' – ' + logo(x[3]) + ' ' + esc(x[3]) + (sc ? '<b class="ka-score">' + esc(sc) + '</b>' : '') + '</span>'
      + '<span class="ka-theme" title="' + esc(noms.join(' · ')) + '">' + esc(x[4].split('-').join(' · ')) + '</span>'
      + '<span class="ka-btns"><button type="button" class="btn blue" data-charger="1">▶ CHARGER</button>'
      + '<button type="button" class="btn" data-image="1" title="Télécharger l’image du thème avec le score saisi (PNG)">⬇ IMAGE</button></span><div class="ka-det">';
    if (x[8]) h += '<span class="ka-mu" title="sources en désaccord sur le jour : le thème est valide pour chacun des jours possibles">📅 date à confirmer, ou ' + x[8].map(jour).join(', ') + '</span>';
    h += '<span class="ka-mu">' + esc(noms.join(' · ')) + '</span>';
    if (v === false) h += '<span class="ka-non" title="la validation Koun de la page refuse ce thème pour la date du match : la page affichera « thème non validé » et montrera le verdict pour l’audit">✗ THÈME NON VALIDÉ</span>';
    else if (v === null) h += '<span class="ka-non" title="la validation de la page n’a pas pu être lue pour ce thème">? VALIDATION ILLISIBLE</span>';
    if (ed) {
      h += '<input data-f="sc" inputmode="numeric" placeholder="SCORE 2-1" aria-label="score" value="' + esc(ed.score || '') + '">'
        + '<span class="ka-mu">penalty</span>' + selecteur('pen', ed.pen) + '<span class="ka-mu">rouge</span>' + selecteur('rouge', ed.rouge)
        + '<button type="button" class="btn blue" data-garder="1">💾 ENREGISTRER</button>'
        + (s ? '<button type="button" class="btn" data-effacer="1">EFFACER</button>' : '') + '<button type="button" class="btn" data-annuler="1">ANNULER</button>';
    } else if (s) {
      h += incident('penalty', s.pen, 'ka-pen') + incident('rouge', s.rouge, 'ka-rg') + '<span class="ka-mu">score saisi le ' + esc(s.le) + '</span><button type="button" class="btn" data-saisir="1">✎</button>';
    } else if (x[5]) {
      h += incident('penalty', x[6], 'ka-pen') + incident('rouge', x[7], 'ka-rg') + '<button type="button" class="btn" data-saisir="1" title="compléter penalty / rouge">✎</button>';
    } else {
      h += '<button type="button" class="btn" data-saisir="1">✎ SAISIR LE SCORE</button>';
    }
    if (erreurs[k]) h += '<span class="ka-err">' + esc(erreurs[k]) + '</span>';
    return h + '</div></div>';
  }
  function nbSaisis() { var n = 0; Object.keys(SAI).forEach(function (k) { if (PAR_CLE[k] && saisi(k)) n++; }); return n; }
  function maj() { var n = nbSaisis(), b = $('kaExp'); b.textContent = '⬇ SCORES SAISIS (' + n + ')'; b.disabled = !n; }
  function liste() {
    var dt = $('kaDate').value, ch = $('kaChamp').value, q = $('kaQ').value.trim().toLowerCase(), cur = '', h = '', joues = 0, valides = 0;
    var m = lot().m.filter(function (x) { return (!dt || x[0] === dt) && (!ch || x[1] === ch) && (!q || (x[2] + ' ' + x[3]).toLowerCase().indexOf(q) >= 0); });
    m.forEach(function (x) {
      if (x[0] !== cur) { cur = x[0]; h += '<div class="ka-jour">' + jour(cur) + '</div>'; }
      h += ligne(x);
      if (x[5] || saisi(cle(x))) joues++;
      if (validePage(x) === true) valides++;
    });
    $('kaL').innerHTML = h || '<div class="archive-empty">Aucun match.</div>';
    $('kaN').textContent = m.length + ' match' + (m.length > 1 ? 's' : '') + ' · ' + joues + ' avec score · ' + valides + ' thème' + (valides > 1 ? 's' : '')
      + ' validé' + (valides > 1 ? 's' : '') + ' par la page (validation Koun, figure du jour comprise) · R1 = équipe à domicile';
    maj();
  }
  function ligneDe(k) { var r = $('kaL').querySelectorAll('.ka-ligne'); for (var i = 0; i < r.length; i++) if (r[i].getAttribute('data-k') === k) return r[i]; return null; }
  function rafraichir(k, focus) {
    var r = ligneDe(k), x = PAR_CLE[k]; if (!r || !x) { liste(); return; }
    var t = d.createElement('div'); t.innerHTML = ligne(x); var n = t.firstChild; r.parentNode.replaceChild(n, r);
    if (focus) { var i = n.querySelector('input'); if (i) i.focus(); }
    maj();
  }
  function etat(o) {
    onglet = o;
    var b = onglets.querySelectorAll('.ka-onglet');
    for (var i = 0; i < b.length; i++) { var on = b[i].getAttribute('data-onglet') === o; b[i].classList.toggle('on', on); b[i].setAttribute('aria-selected', on ? 'true' : 'false'); }
    filtres.hidden = o !== 'koun'; volet.hidden = o !== 'koun'; locale.hidden = o === 'koun';
  }
  function montrer(o) {
    etat(o);
    try { localStorage.setItem(CLE_ONGLET, o); } catch (e) { /* stockage indisponible */ }
    if (o === 'koun') liste(); else if (typeof renderArchives === 'function') renderArchives();
  }
  etat(onglet);

  function charger(x) {
    var noms = meres(x), st = $('controlStatus');
    try {
      if (typeof setControlMode === 'function') setControlMode('mothers');
      fill(noms);
      var champs = { infoHome: x[2], infoAway: x[3], infoDate: x[0], infoTime: '', infoCompetition: x[1], infoIntent: '' };
      Object.keys(champs).forEach(function (id) { var el = $(id); if (el) el.value = champs[id]; });
      if (typeof updateInformation4D === 'function') updateInformation4D();
      run({ mothersOverride: noms });
      actif = cle(x);
      var msg = 'Match de l’archive chargé : ' + x[2] + ' – ' + x[3] + ' (' + jour(x[0]) + ', ' + x[1] + ') · thème ' + x[4] + ' · moteurs relancés.';
      if (st) { if (/\berror\b/.test(st.className)) st.textContent = msg + ' ' + st.textContent; else { st.className = 'control-status ready'; st.textContent = msg; } }
    } catch (err) {
      console.error('MILLIONS archive Koun', err);
      if (st) { st.className = 'control-status error'; st.textContent = 'Erreur au chargement du match de l’archive : ' + (err.message || err); }
    }
    panneau.classList.remove('open');
    window.scrollTo(0, 0);
  }
  // la fenêtre NOTE (millions/notes-koun.js) rouvre le thème d'une note par le même chemin que ▶ CHARGER : [date, championnat, équipe 1, équipe 2, thème]
  window.kounArchive = { charger: function (x) { charger(x); } };
  function enregistrer(k, r) {
    var t = r.querySelector('[data-f=sc]').value.trim(), m = /^(\d{1,2})[\s\-–—:.,]+(\d{1,2})$/.exec(t);
    var pen = r.querySelector('[data-f=pen]').value || null, rouge = r.querySelector('[data-f=rouge]').value || null;
    if (!m) { edition[k] = { score: t, pen: pen, rouge: rouge }; erreurs[k] = 'Score attendu : deux nombres, par exemple 2-1 (équipe à domicile d’abord).'; rafraichir(k, true); return; }
    SAI[k] = { score: +m[1] + '-' + +m[2], pen: pen, rouge: rouge, le: new Date().toISOString().slice(0, 10) };
    delete edition[k]; delete erreurs[k];
    if (!garder()) erreurs[k] = 'Stockage du navigateur indisponible : le score ne survivra pas à la fermeture de la page.';
    rafraichir(k);
  }
  // l'image du thème avec le score saisi (sinon celui de l'archive), penalty et rouge compris : un fichier PNG (millions/image-koun.js)
  function image(k, x) {
    var s = saisi(k), I = window.KOUN_IMAGE;
    try {
      if (!I) throw new Error('module de l’image absent de la page');
      var m = { meres: x[4].split('-').map(Number), equipe1: x[2], equipe2: x[3], champ: x[1], date: x[0], score: s ? s.score : x[5] || null,
        pen: s ? s.pen : x[6] || null, rouge: s ? s.rouge : x[7] || null, source: s ? 'saisi' : x[5] ? 'archive' : null };
      var nom = I.nomFichier(m);
      I.canvas(m).toBlob(function (b) {
        if (!b) { erreurs[k] = 'Image du thème impossible à créer.'; rafraichir(k); return; }
        var a = d.createElement('a'), u = URL.createObjectURL(b);
        a.href = u; a.download = nom; d.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(u); }, 60000); // l'application lit le fichier par son adresse blob: après le clic
      }, 'image/png');
    } catch (err) {
      console.error('MILLIONS image du thème', err);
      erreurs[k] = 'Image du thème impossible à créer : ' + (err.message || err); rafraichir(k);
    }
  }
  function exporter() {
    var o = [], vu = {};
    ARC.forEach(function (l) {
      l.m.forEach(function (x) {
        var k = cle(x), v = saisi(k);
        if (v && !vu[k]) { vu[k] = 1; o.push({ date: x[0], championnat: x[1], match: x[2] + ' – ' + x[3], theme: x[4], score: v.score, penalty: v.pen, rouge: v.rouge, saisi_le: v.le }); }
      });
    });
    if (!o.length) return;
    var a = d.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(o, null, 1)], { type: 'application/json' }));
    a.download = 'scores-saisis-' + new Date().toISOString().slice(0, 10) + '.json';
    d.body.appendChild(a); a.click(); a.remove();
  }

  onglets.addEventListener('click', function (e) { var b = e.target.closest('.ka-onglet'); if (b) montrer(b.getAttribute('data-onglet')); });
  $('kaLot').addEventListener('change', function () { remplirFiltres(); liste(); });
  $('kaDate').addEventListener('change', liste);
  $('kaChamp').addEventListener('change', liste);
  $('kaQ').addEventListener('input', liste);
  $('kaExp').addEventListener('click', exporter);
  $('kaL').addEventListener('click', function (e) {
    var b = e.target.closest('button'), r = b && b.closest('.ka-ligne'), k = r && r.getAttribute('data-k'), x = k && PAR_CLE[k];
    if (!x) return;
    if (b.hasAttribute('data-charger')) { charger(x); return; }
    if (b.hasAttribute('data-image')) { delete erreurs[k]; image(k, x); return; }
    if (b.hasAttribute('data-saisir')) { var s = saisi(k); edition[k] = { score: s ? s.score : x[5] || '', pen: s ? s.pen : x[6], rouge: s ? s.rouge : x[7] }; delete erreurs[k]; rafraichir(k, true); return; }
    if (b.hasAttribute('data-garder')) { enregistrer(k, r); return; }
    if (b.hasAttribute('data-effacer')) { delete SAI[k]; delete edition[k]; delete erreurs[k]; if (!garder()) erreurs[k] = 'Stockage du navigateur indisponible.'; rafraichir(k); return; }
    if (b.hasAttribute('data-annuler')) { delete edition[k]; delete erreurs[k]; rafraichir(k); }
  });
  // le bouton ▤ ARCHIVES ouvre le panneau (gestionnaire de la page) ; on montre alors l'onglet choisi
  var nav = $('archivesNav');
  if (nav) nav.addEventListener('click', function () { if (panneau.classList.contains('open')) montrer(onglet); });
})();
