/* koun — fenêtre « ✎ NOTE » de la page MILLIONS (millions/1.html).
   Demande du propriétaire (2026-12-11) : « Crée un bouton "Note" […] on aura trois sous partie de note : incidents, marquage, victoire. Ici je vais
   pouvoir enregistrer les [notes] pour chaque thème afin de comprendre le comportement de chaque Figure selon le thème […], embellir la partie note
   avec tout les accessoires ou propose des images afin de choisir. »
   - Une note appartient au thème calculé dans la page (les 4 mères) et garde son match (équipes, date, championnat). Chaque sous-partie, INCIDENTS,
     MARQUAGE et VICTOIRE, montre ce que dit le moteur Koun pour ce thème, le résultat du match s'il est connu (score saisi, sinon score de l'archive :
     le match lui-même, comme le surveillant), l'éditeur, puis les notes de ce thème.
   - Accessoires : figures concernées (on touche les maisons du thème : la note garde la maison et sa figure), étiquettes rapides ou libres,
     importance (étoiles), brouillon gardé, modification, suppression avec annulation ; « vos notes sur les figures de ce thème » (ce que les notes de
     tous les thèmes disent de ces figures) ; PAR FIGURE (les notes d'une figure, par sous-partie et par maison) ; CARNET (recherche, export et
     import JSON, ▶ CHARGER pour rouvrir le thème d'une note) ; trois styles au choix (Néon, Carnet, Couleurs), Carnet par défaut.
   - Aucune règle ici : la lecture du moteur vient de KOUN4 (verdict, hierarchie, incidentVerdict, fiabilite), avec les mêmes textes que la page.
   - Stockage dans le navigateur (clé millions_notes) ; dans l'application, l'export passe par le pont KounApp (fichier JSON).
   Recopié dans la page par outils/millions_notes.py. Contrôle : node outils/verifier_millions_notes.js */
(function (root) {
  'use strict';
  var d = root.document, K = root.KOUN_NOYAU, M = root.KOUN4;
  if (!d || !d.body || !K || !M || d.getElementById('notesPanel')) return;

  var CLE = 'millions_notes', CLE_UI = 'millions_notes_ui', CLE_BR = 'millions_notes_brouillons';
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var MAX_TEXTE = 4000, MAX_TAG = 40, MAX_TAGS = 16, MAX_IMPORT = 5 * 1024 * 1024;
  // icônes dessinées (les mêmes sur téléphone et sur ordinateur)
  var ICO = {
    incidents: '<svg class="no-ico" viewBox="0 0 16 16" aria-hidden="true"><rect x="3.2" y="1.6" width="7.4" height="10.6" rx="1.3" transform="rotate(-10 7 7)" fill="currentColor" opacity=".45"/><rect x="5.6" y="3.2" width="7.4" height="10.6" rx="1.3" transform="rotate(9 9 8)" fill="currentColor"/></svg>',
    marquage: '<svg class="no-ico" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.4" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 4.9l2.5 1.8-.95 2.95h-3.1L5.5 6.7z" fill="currentColor"/><path d="M8 1.6v3.3M10.5 6.7l3.1-1M9.55 9.65l1.9 2.7M6.45 9.65l-1.9 2.7M5.5 6.7l-3.1-1" stroke="currentColor" stroke-width="1.1"/></svg>',
    victoire: '<svg class="no-ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.2 1.8h7.6v3.4a3.8 3.8 0 0 1-7.6 0z" fill="currentColor"/><path d="M4.2 3H2v1.4a2.3 2.3 0 0 0 2.4 2.3M11.8 3H14v1.4a2.3 2.3 0 0 1-2.4 2.3" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M7 8.6h2v3H7zM4.8 12.2h6.4v2H4.8z" fill="currentColor"/></svg>',
    figures: '<svg class="no-ico" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="2.4" r="1.5" fill="currentColor"/><circle cx="5" cy="6.1" r="1.5" fill="currentColor"/><circle cx="11" cy="6.1" r="1.5" fill="currentColor"/><circle cx="8" cy="9.8" r="1.5" fill="currentColor"/><circle cx="5" cy="13.5" r="1.5" fill="currentColor"/><circle cx="11" cy="13.5" r="1.5" fill="currentColor"/></svg>',
    carnet: '<svg class="no-ico" viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="1.5" width="10.5" height="13" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M5.8 5h5M5.8 8h5M5.8 11h3.2" stroke="currentColor" stroke-width="1.3"/><path d="M1.8 4h2.4M1.8 8h2.4M1.8 12h2.4" stroke="currentColor" stroke-width="1.3"/></svg>',
    poubelle: '<svg class="no-ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 4h11M6 4V2.4h4V4M4 4l.8 10h6.4L12 4" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M6.6 6.5v5M9.4 6.5v5" stroke="currentColor" stroke-width="1.2"/></svg>'
  };
  var CATS = [
    { id: 'incidents', titre: 'INCIDENTS', nom: 'incidents', aide: 'Ex. : penalty pour R1 à la 70e ; la sentence (M16) portait la figure de R1…',
      tags: ['penalty pour R1', 'penalty pour R7', 'rouge contre R1', 'rouge contre R7', 'aucun incident', 'penalty manqué', 'VAR', 'blessure'] },
    { id: 'marquage', titre: 'MARQUAGE', nom: 'marquage', aide: 'Ex. : R7 a marqué malgré l’annonce ; Puer en M15…',
      tags: ['R1 marque', 'R1 ne marque pas', 'R7 marque', 'R7 ne marque pas', 'les deux marquent', '0-0', 'but tardif', 'contre son camp'] },
    { id: 'victoire', titre: 'VICTOIRE', nom: 'victoire', aide: 'Ex. : victoire nette annoncée, match nul ; Populus en M15…',
      tags: ['victoire R1', 'nul', 'victoire R7', 'verdict confirmé', 'verdict non confirmé', 'large victoire', 'victoire courte', 'remontée'] }
  ];
  var ONGLETS = ['incidents', 'marquage', 'victoire', 'figures', 'carnet'];
  var STYLES = [['neon', 'Néon'], ['carnet', 'Carnet'], ['couleurs', 'Couleurs']];
  var STYLE_DEFAUT = 'carnet'; // propriétaire, 2026-12-11 : « Prend le style Carnet par défaut et garde le choix »

  // ---------- outils ----------
  function $(id) { return d.getElementById(id); }
  function esc(s) { return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' }[c]; }); }
  function lireLS(cle) { try { var v = root.localStorage.getItem(cle); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function ecrireLS(cle, v) { try { root.localStorage.setItem(cle, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function maintenant() { return new Date().toISOString(); }
  function deux(n) { return (n < 10 ? '0' : '') + n; }
  function entier(x, a, b) { return typeof x === 'number' && x >= a && x <= b && x % 1 === 0; }
  function jourDe(date) { // comme millions/pont-koun.js : lu en GMT
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date || ''); if (!m) return null;
    var x = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12)); return isNaN(x.getTime()) ? null : x.getUTCDay();
  }
  function dateFr(date) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date || ''); if (!m) return ''; var j = jourDe(date); return (j === null ? '' : JOURS[j] + ' ') + m[3] + '/' + m[2] + '/' + m[1]; }
  function quand(iso) { var t = new Date(iso); return isNaN(t.getTime()) ? '' : deux(t.getDate()) + '/' + deux(t.getMonth() + 1) + '/' + t.getFullYear() + ' · ' + deux(t.getHours()) + ':' + deux(t.getMinutes()); }
  function plat(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function cat(id) { for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i]; return null; }
  function nouvelId() { return 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function unique(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function dateIso(x) { return typeof x === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(x) && !isNaN(new Date(x).getTime()) ? x : null; }
  function parDate(a, b) { return a.modifie < b.modifie ? 1 : a.modifie > b.modifie ? -1 : 0; }
  // la figure : Feu, Air, Eau, Terre de haut en bas ; un point = niveau actif, deux points = niveau passif
  function svgFig(f, cl) {
    var n = K.niveaux(f), s = '<svg class="no-svg' + (cl ? ' ' + cl : '') + '" viewBox="0 0 22 30" aria-hidden="true">';
    for (var i = 0; i < 4; i++) { var y = 4 + i * 7.3; s += n[i] === 1 ? '<circle cx="11" cy="' + y + '" r="2.5"/>' : '<circle cx="6" cy="' + y + '" r="2.5"/><circle cx="16" cy="' + y + '" r="2.5"/>'; }
    return s + '</svg>';
  }

  // ---------- le thème ----------
  var LECTURES = {};
  function lecture(theme) { // les 16 maisons et les pôles d'un thème (moteur Koun)
    var k = theme.join('-');
    if (!LECTURES[k]) { var L = M.lire(theme); LECTURES[k] = { L: L, b: L.theme.bases, R1: L.R1.maison, R7: L.R7.maison }; }
    return LECTURES[k];
  }
  function role(theme, h) { var x = lecture(theme); return h === x.R1 ? 'R1' : h === x.R7 ? 'R7' : ''; }
  // le thème calculé dans la page (window.MILLIONS.last), avec les équipes, la date et le championnat du calcul
  function courant() {
    var last = root.MILLIONS && root.MILLIONS.last; if (!last || !last.theme) return null;
    var t = [1, 2, 3, 4].map(function (h) { return K.numero(last.theme[h]); });
    if (t.some(function (x) { return !entier(x, 1, 16); })) return null;
    var i = last.information4D || {}, s = function (x) { return String(x || '').trim(); }, dt = s(i.date);
    return { theme: t, e1: s(i.home), e2: s(i.away), date: /^\d{4}-\d{2}-\d{2}$/.test(dt) ? dt : '', champ: s(i.competition) };
  }
  // ce que dit le moteur Koun : mêmes fonctions et mêmes textes que la page (verdict, cartes BTTS, lignes Penalty et Rouge, FI-5 avec le jour)
  function moteur(T) {
    var L = M.lire(T.theme), dc = M.verdict(L).decision, H = M.hierarchie(L), I = M.incidentVerdict(L), j = jourDe(T.date), F = M.fiabilite(L, j === null ? undefined : j);
    var nm = function (p) { return p === 'R1' ? (T.e1 || 'Équipe 1') : (T.e2 || 'Équipe 2'); };
    var q = [dc.force === 'nette' ? 'nette' : null, dc.appuyee ? 'appuyée' : null, dc.assuree ? 'assurée' : null].filter(Boolean);
    var marque = function (p) { var f = H[p].fiabilite; return nm(p) + ' ' + (f.annonce ? 'marque' : 'ne marque pas') + (f.pct === null || f.pct === undefined ? '' : ' (' + f.pct + ' % fiable' + (f.inevitable ? ', marquage inévitable' : '') + (f.incapacite ? ', incapacité de marquage en observation' : '') + ')'); };
    // penalty et rouge comme dans les statistiques de la page : « oui » (probable), « non », ou null (possible : pas de comparaison)
    var annonce = function (x, veto) { return veto ? 'non' : x.niveau === 'probable' ? 'oui' : x.niveau === 'possible' ? null : 'non'; };
    return {
      resultat: dc.resultat, valide: !!F.valide, marque: { R1: !!H.R1.fiabilite.annonce, R7: !!H.R7.fiabilite.annonce }, inc: { pen: annonce(I.penalty), rouge: annonce(I.rouge, I.rouge.veto) },
      victoire: [dc.resultat === 'N' ? 'Égalité' : 'Victoire de ' + nm(dc.resultat === '1' ? 'R1' : 'R7') + (q.length ? ' (' + q.join(', ') + ')' : ''),
        F.valide ? '✓ thème validé (FI-5)' : '✗ thème non validé (FI-5)'],
      marquage: [marque('R1'), marque('R7'), 'Les deux marquent : ' + (H.R1.fiabilite.annonce && H.R7.fiabilite.annonce ? 'oui' : 'non')],
      incidents: ['Penalty : ' + (I.penalty.niveau === 'probable' ? 'Oui — pour ' + nm(I.penalty.camp) : I.penalty.niveau === 'possible' ? 'Possible pour ' + nm(I.penalty.camp) : 'Non'),
        'Rouge : ' + (I.rouge.veto ? 'Non' : I.rouge.niveau === 'probable' ? 'Oui — contre ' + nm(I.rouge.camp) : I.rouge.niveau === 'possible' ? 'Possible contre ' + nm(I.rouge.camp) : 'Non')]
    };
  }
  // le résultat du match lui-même (même thème, mêmes équipes, même date), comme le surveillant : score saisi, sinon score de l'archive
  function resultat(T) {
    if (!T.e1 || !T.e2) return null;
    var t = T.theme.join('-'), A = root.KOUN_ARC || [], SA = typeof root.KOUN_SAI === 'function' ? root.KOUN_SAI() : {}, r = null;
    A.forEach(function (l) {
      l.m.forEach(function (x) {
        if (x[4] !== t || x[2] !== T.e1 || x[3] !== T.e2 || (T.date && x[0] !== T.date)) return;
        var v = SA[x.slice(0, 5).join('|')], s = v && !v.edit && v.score ? v : null, sc = s ? s.score : x[5];
        if (sc) r = { score: sc, pen: (s ? s.pen : x[6]) || null, rouge: (s ? s.rouge : x[7]) || null, source: s ? 'saisi' : 'archive' };
      });
    });
    return r;
  }
  function issue(sc) { var m = /^(\d+)-(\d+)$/.exec(sc || ''); if (!m) return null; var a = +m[1], b = +m[2]; return { a: a, b: b, r: a > b ? '1' : a < b ? '2' : 'N' }; }
  function incident(v, T) {
    if (!v || v === '?') return 'non renseigné';
    var n = { 'R1': 'R1 (' + (T.e1 || 'équipe 1') + ')', 'R7': 'R7 (' + (T.e2 || 'équipe 2') + ')', 'R1 et R7': 'R1 et R7 (les deux équipes)', 'Non': 'non' };
    return n[v] || v;
  }

  // ---------- les notes ----------
  // une note propre (lecture du navigateur, import) : thème de 4 mères, sous-partie connue, texte borné, maisons 1 à 16 (la figure est relue dans le thème)
  function propre(n) {
    if (!n || typeof n !== 'object') return null;
    var C = cat(n.cat), t = Array.isArray(n.theme) ? n.theme.map(Number) : null;
    if (!C || !t || t.length !== 4 || t.some(function (x) { return !entier(x, 1, 16); })) return null;
    var b = lecture(t).b, ch = function (x, l) { return typeof x === 'string' ? x.trim().slice(0, l) : ''; };
    var mais = unique((Array.isArray(n.figures) ? n.figures : []).map(function (f) { return f && +f.m; }).filter(function (h) { return entier(h, 1, 16); })).sort(function (x, y) { return x - y; });
    var tags = unique((Array.isArray(n.tags) ? n.tags : []).filter(function (x) { return typeof x === 'string' && x.trim(); }).map(function (x) { return x.trim().slice(0, MAX_TAG); })).slice(0, MAX_TAGS);
    var texte = typeof n.texte === 'string' ? n.texte.slice(0, MAX_TEXTE) : '';
    if (!texte.trim() && !mais.length && !tags.length) return null;
    var cree = dateIso(n.cree) || maintenant();
    return { id: typeof n.id === 'string' && /^[A-Za-z0-9_-]{4,40}$/.test(n.id) ? n.id : nouvelId(), cat: C.id, theme: t,
      date: /^\d{4}-\d{2}-\d{2}$/.test(n.date || '') ? n.date : '', champ: ch(n.champ, 80), e1: ch(n.e1, 80), e2: ch(n.e2, 80), texte: texte,
      figures: mais.map(function (h) { return { m: h, f: b[h] }; }), tags: tags, etoiles: entier(+n.etoiles, 0, 3) ? +n.etoiles : 0, cree: cree, modifie: dateIso(n.modifie) || cree };
  }
  function chargerNotes() {
    var v = lireLS(CLE), l = v && Array.isArray(v.notes) ? v.notes : [], vu = {}, o = [];
    l.map(propre).filter(Boolean).forEach(function (n) { if (vu[n.id] === undefined) { vu[n.id] = o.length; o.push(n); } else if (n.modifie > o[vu[n.id]].modifie) o[vu[n.id]] = n; });
    return o;
  }
  var notes = chargerNotes();
  function garder() {
    var ok = ecrireLS(CLE, { format: 'notes-koun', version: 1, notes: notes });
    if (!ok) toast('Stockage du navigateur indisponible : les notes ne survivront pas à la fermeture de la page. Exportez-les (CARNET).');
    return ok;
  }
  function indexDe(id) { for (var i = 0; i < notes.length; i++) if (notes[i].id === id) return i; return -1; }
  function noteDe(id) { var i = indexDe(id); return i < 0 ? null : notes[i]; }
  function duTheme(T, c) { var k = T.theme.join('-'); return notes.filter(function (n) { return (!c || n.cat === c) && n.theme.join('-') === k; }); }
  function memeMatch(n, T) { return n.e1 === T.e1 && n.e2 === T.e2 && n.date === T.date; }
  function matchTexte(n) { return [n.e1 && n.e2 ? n.e1 + ' – ' + n.e2 : null, n.champ || null, n.date ? dateFr(n.date) : null, 'thème ' + n.theme.join(' · ')].filter(Boolean).join(' · '); }
  function compter() { // par figure : nombre de notes qui la touchent, en tout et par sous-partie
    var c = {}; for (var f = 1; f <= 16; f++) c[f] = { tot: 0, incidents: 0, marquage: 0, victoire: 0 };
    notes.forEach(function (n) { unique(n.figures.map(function (x) { return x.f; })).forEach(function (f) { c[f].tot++; c[f][n.cat]++; }); });
    return c;
  }

  // ---------- état de la fenêtre (gardé dans le navigateur) ----------
  var ui = lireLS(CLE_UI) || {};
  var onglet = ONGLETS.indexOf(ui.onglet) >= 0 ? ui.onglet : 'incidents';
  // le style n'est gardé que s'il a été choisi (bouton Style du CARNET) : avant le 2026-12-11, le style par défaut était gardé sans avoir été choisi
  var choix = ui.choix === true && STYLES.some(function (s) { return s[0] === ui.style; }), style = choix ? ui.style : STYLE_DEFAUT;
  var figureSel = entier(ui.figure, 1, 16) ? ui.figure : null, filtreCat = '', recherche = '';
  function garderUi() { ecrireLS(CLE_UI, { onglet: onglet, style: choix ? style : null, choix: choix, figure: figureSel }); }
  // brouillons : un par match et par sous-partie (texte, maisons, étiquettes, étoiles ; id de la note en cours de modification)
  var brouillons = lireLS(CLE_BR) || {}, tBr = null;
  if (typeof brouillons !== 'object' || Array.isArray(brouillons)) brouillons = {};
  function cleBr(T, c) { return [T.theme.join('-'), T.e1, T.e2, T.date, c].join('|'); }
  function brouillon(T, c) {
    var b = brouillons[cleBr(T, c)];
    if (!b || typeof b !== 'object') b = brouillons[cleBr(T, c)] = {};
    if (typeof b.texte !== 'string') b.texte = '';
    b.maisons = Array.isArray(b.maisons) ? unique(b.maisons.map(Number).filter(function (h) { return entier(h, 1, 16); })) : [];
    b.tags = Array.isArray(b.tags) ? unique(b.tags.filter(function (x) { return typeof x === 'string' && x.trim(); }).map(function (x) { return x.trim().slice(0, MAX_TAG); })).slice(0, MAX_TAGS) : [];
    b.etoiles = entier(+b.etoiles, 0, 3) ? +b.etoiles : 0;
    if (typeof b.id !== 'string' || !noteDe(b.id)) b.id = null;
    return b;
  }
  function vide(b) { return !b.id && !b.texte.trim() && !b.maisons.length && !b.tags.length && !b.etoiles; }
  function garderBr() {
    clearTimeout(tBr); tBr = null;
    Object.keys(brouillons).forEach(function (k) { var b = brouillons[k]; if (!b || (!b.id && !String(b.texte || '').trim() && !(b.maisons || []).length && !(b.tags || []).length && !b.etoiles)) delete brouillons[k]; });
    ecrireLS(CLE_BR, brouillons);
  }
  function garderBrBientot() { clearTimeout(tBr); tBr = setTimeout(garderBr, 400); }

  // ---------- rendu ----------
  function bandeau(T) {
    if (!T) return '<div class="no-bandeau"><p class="no-mu">Aucun thème calculé dans la page : chargez un match (▤ ARCHIVES → ▶ CHARGER) ou posez les quatre mères, puis rouvrez ✎ NOTE. Le carnet et la vue par figure restent ouverts à toutes vos notes.</p></div>';
    var x = lecture(T.theme), R = resultat(T);
    return '<div class="no-bandeau">'
      + '<div class="no-b1"><b>' + esc(T.e1 || 'Équipe 1') + '</b><span class="no-vs">' + (R ? esc(R.score.replace('-', ' – ')) : '–') + '</span><b>' + esc(T.e2 || 'Équipe 2') + '</b></div>'
      + '<div class="no-b2">' + esc([T.champ, dateFr(T.date)].filter(Boolean).join(' · ')) + (R ? ' · <span class="no-src">' + (R.source === 'saisi' ? 'score saisi' : 'score de l’archive') + '</span>' : '') + '</div>'
      + '<div class="no-b3"><span class="no-num">' + T.theme.join(' · ') + '</span><span class="no-pole no-r1">R1 = M' + x.R1 + ' · ' + svgFig(x.L.R1.figure) + esc(K.nom(x.L.R1.figure)) + '</span>'
      + '<span class="no-pole no-r7">R7 = M' + x.R7 + ' · ' + svgFig(x.L.R7.figure) + esc(K.nom(x.L.R7.figure)) + '</span></div></div>';
  }
  function onglets(T) {
    var n = function (c) { return T ? duTheme(T, c).length : 0; };
    return '<div class="no-onglets" role="tablist"><div class="no-o3">' + CATS.map(function (C) {
      var on = onglet === C.id;
      return '<button type="button" role="tab" class="no-o no-c-' + C.id + (on ? ' on' : '') + '" aria-selected="' + on + '" data-o="' + C.id + '">' + ICO[C.id] + '<span>' + C.titre + '</span><i>' + n(C.id) + '</i></button>';
    }).join('') + '</div><div class="no-o2">'
      + '<button type="button" role="tab" class="no-o no-outil' + (onglet === 'figures' ? ' on' : '') + '" aria-selected="' + (onglet === 'figures') + '" data-o="figures">' + ICO.figures + '<span>PAR FIGURE</span></button>'
      + '<button type="button" role="tab" class="no-o no-outil' + (onglet === 'carnet' ? ' on' : '') + '" aria-selected="' + (onglet === 'carnet') + '" data-o="carnet">' + ICO.carnet + '<span>CARNET</span><i>' + notes.length + '</i></button></div></div>';
  }
  function lignes(l) { return '<ul class="no-lignes">' + l.map(function (y) { return '<li>' + (typeof y === 'string' ? esc(y) : esc(y[0]) + (y[1] === null ? '' : ' <span class="no-cmp ' + (y[1] ? 'ok' : 'ko') + '">' + (y[1] ? '✓ comme le moteur' : '≠ autre que le moteur') + '</span>')) + '</li>'; }).join('') + '</ul>'; }
  function carteMoteur(Lm, c) { return '<section class="no-carte no-moteur"><h4>Le moteur Koun dit</h4>' + lignes(Lm[c]) + '</section>'; }
  function carteMatch(T, R, Lm, c) {
    var h = '<section class="no-carte no-match"><h4>Le match</h4>';
    if (!R) return h + '<p class="no-mu">Score pas encore connu : saisissez-le dans ▤ ARCHIVES (✎) pour le comparer au moteur.</p></section>';
    var x = issue(R.score), e1 = T.e1 || 'Équipe 1', e2 = T.e2 || 'Équipe 2', l = [['Score : ' + R.score + ' (' + (R.source === 'saisi' ? 'score saisi' : 'score de l’archive') + ')', null]];
    if (c === 'victoire' && x) l.push([x.r === 'N' ? 'Égalité' : 'Victoire de ' + (x.r === '1' ? e1 : e2), x.r === Lm.resultat]);
    if (c === 'marquage' && x) { l.push([e1 + (x.a > 0 ? ' a marqué' : ' n’a pas marqué'), (x.a > 0) === Lm.marque.R1]); l.push([e2 + (x.b > 0 ? ' a marqué' : ' n’a pas marqué'), (x.b > 0) === Lm.marque.R7]); }
    if (c === 'incidents') { // un penalty ou un rouge saisi (R1, R7, R1 et R7) ou « Non », comparé à l'annonce du moteur comme dans les statistiques de la page
      var eu = function (v) { if (!v || v === '?') return null; v = String(v); if (/^non$/i.test(v)) return false; return /^R[17]/.test(v) && !/probable/.test(v) ? true : null; };
      var cmp = function (v, a) { var e = eu(v); return e === null || a === null ? null : e === (a === 'oui'); };
      l.push(['Penalty : ' + incident(R.pen, T), cmp(R.pen, Lm.inc.pen)]); l.push(['Rouge : ' + incident(R.rouge, T), cmp(R.rouge, Lm.inc.rouge)]);
    }
    return h + lignes(l) + '</section>';
  }
  // ce que les notes (de tous les thèmes) disent des figures de ce thème, dans cette sous-partie
  function memoire(T, c) {
    var x = lecture(T.theme), C = cat(c), par = {}, ordre = [], mais = {}, h, f;
    notes.forEach(function (n) { if (n.cat !== c) return; unique(n.figures.map(function (y) { return y.f; })).forEach(function (g) { par[g] = (par[g] || 0) + 1; }); });
    for (h = 1; h <= 16; h++) { f = x.b[h]; if (!mais[f]) { mais[f] = []; ordre.push(f); } mais[f].push(h); }
    var puces = ordre.filter(function (g) { return par[g]; }).map(function (g) {
      return '<button type="button" class="no-mem" data-voir="' + g + '" data-cat="' + c + '" title="Voir les notes de ' + esc(K.nom(g)) + '">' + svgFig(g) + '<span>' + esc(K.nom(g)) + ' <small>' + mais[g].map(function (m) { var p = role(T.theme, m); return 'M' + m + (p ? ' ' + p : ''); }).join(', ') + '</small></span><b>' + par[g] + '</b></button>';
    });
    return '<section class="no-carte no-memo no-c-' + c + '"><h4>Vos notes sur les figures de ce thème · ' + C.nom + '</h4>'
      + (puces.length ? '<div class="no-mems">' + puces.join('') + '</div>' : '<p class="no-mu">Aucune note ' + (c === 'incidents' ? 'd’incidents' : c === 'marquage' ? 'de marquage' : 'de victoire') + ' sur ces figures pour l’instant. En écrivant, touchez les maisons concernées : chaque figure gardera ce que vous avez observé.</p>')
      + '</section>';
  }
  function etoiles(n) { var s = ''; for (var i = 1; i <= 3; i++) s += '<button type="button" class="no-et' + (n >= i ? ' on' : '') + '" data-et="' + i + '" aria-pressed="' + (n >= i) + '" aria-label="importance ' + i + ' sur 3">' + (n >= i ? '★' : '☆') + '</button>'; return s; }
  function editeur(T, c) {
    var b = brouillon(T, c), C = cat(c), x = lecture(T.theme), maisons = '', h;
    for (h = 1; h <= 16; h++) {
      var f = x.b[h], p = role(T.theme, h), on = b.maisons.indexOf(h) >= 0;
      maisons += '<button type="button" class="no-mai' + (on ? ' on' : '') + (p ? ' no-' + p.toLowerCase() : '') + '" data-mai="' + h + '" aria-pressed="' + on + '" title="M' + h + ' · ' + esc(K.nom(f)) + (p ? ' · ' + p : '') + '">'
        + '<b>M' + h + (p ? '<i>' + p + '</i>' : '') + '</b>' + svgFig(f) + '<span>' + esc(K.nom(f)) + '</span></button>';
    }
    var tags = C.tags.concat(b.tags.filter(function (t) { return C.tags.indexOf(t) < 0; })).map(function (t) { var on = b.tags.indexOf(t) >= 0; return '<button type="button" class="no-tag' + (on ? ' on' : '') + '" data-tag="' + esc(t) + '" aria-pressed="' + on + '">' + esc(t) + '</button>'; }).join('');
    var modif = !!b.id;
    return '<section class="no-carte no-ed no-c-' + c + '" id="noEd"><h4>' + ICO[c] + (modif ? 'Modifier la note du ' + esc(quand(noteDe(b.id).cree)) : 'Nouvelle note · ' + C.nom) + '</h4>'
      + '<textarea id="noTexte" rows="4" maxlength="' + MAX_TEXTE + '" placeholder="' + esc(C.aide) + '" aria-label="Texte de la note">' + esc(b.texte) + '</textarea>'
      + '<div class="no-lab">Figures concernées <small>touchez les maisons du thème</small></div><div class="no-mais">' + maisons + '</div>'
      + '<div class="no-lab">Étiquettes</div><div class="no-tags">' + tags
      + '<span class="no-libre"><input id="noTagLibre" maxlength="' + MAX_TAG + '" placeholder="autre étiquette…" aria-label="Autre étiquette"><button type="button" class="no-tag no-plus" data-act="tag-libre" aria-label="Ajouter l’étiquette">＋</button></span></div>'
      + '<div class="no-bas"><span class="no-ets" role="group" aria-label="Importance">' + etoiles(b.etoiles) + '</span><span class="no-esp"></span>'
      + (vide(b) ? '' : '<button type="button" class="no-b" data-act="annuler">' + (modif ? 'ANNULER' : 'EFFACER') + '</button>')
      + '<button type="button" class="no-b no-ok" data-act="garder">' + (modif ? 'METTRE À JOUR' : 'ENREGISTRER LA NOTE') + '</button></div></section>';
  }
  function carte(n, o) {
    o = o || {};
    var C = cat(n.cat), et = n.etoiles ? '<span class="no-etoiles" aria-label="importance ' + n.etoiles + ' sur 3">' + '★★★'.slice(0, n.etoiles) + '<span class="no-et0">' + '★★★'.slice(n.etoiles) + '</span></span>' : '';
    var figs = n.figures.map(function (f) { var p = role(n.theme, f.m); return '<span class="no-fchip' + (p ? ' no-' + p.toLowerCase() : '') + '">' + svgFig(f.f) + '<b>M' + f.m + (p ? ' ' + p : '') + '</b>' + esc(K.nom(f.f)) + '</span>'; }).join('');
    var tags = n.tags.map(function (t) { return '<span class="no-tchip">' + esc(t) + '</span>'; }).join('');
    return '<article class="no-note no-c-' + n.cat + '" data-id="' + esc(n.id) + '"><header>'
      + (o.cat ? '<span class="no-nc">' + ICO[n.cat] + C.titre + '</span>' : '') + et + '<span class="no-quand">' + esc(quand(n.modifie)) + '</span></header>'
      + (o.match ? '<div class="no-nm">' + esc(matchTexte(n)) + '</div>' : '')
      + (n.texte ? '<p class="no-texte">' + esc(n.texte) + '</p>' : '')
      + (figs || tags ? '<div class="no-chips">' + figs + tags + '</div>' : '')
      + '<footer>' + (o.charger ? '<button type="button" class="no-b" data-act="charger">▶ CHARGER</button>' : '') + (o.modifier ? '<button type="button" class="no-b" data-act="modifier">✎ MODIFIER</button>' : '')
      + '<button type="button" class="no-b no-sup" data-act="supprimer" aria-label="Supprimer la note" title="Supprimer la note">' + ICO.poubelle + '</button></footer></article>';
  }
  function liste(T, c) {
    var l = duTheme(T, c).sort(parDate);
    return '<section class="no-liste"><h4 class="no-h">Notes de ce thème · ' + cat(c).nom + ' <i>' + l.length + '</i></h4>'
      + (l.length ? l.map(function (n) { return carte(n, { modifier: true, match: !memeMatch(n, T) }); }).join('') : '<p class="no-mu">Aucune note encore pour ce thème.</p>') + '</section>';
  }
  function vueCategorie(T, c) {
    if (!T) return '';
    var Lm = moteur(T);
    return '<div class="no-duo">' + carteMoteur(Lm, c) + carteMatch(T, resultat(T), Lm, c) + '</div>' + memoire(T, c) + editeur(T, c) + liste(T, c);
  }
  function filtres() {
    return '<span class="no-filtres" role="group" aria-label="Sous-partie">' + [['', 'TOUTES']].concat(CATS.map(function (C) { return [C.id, C.titre]; })).map(function (x) {
      return '<button type="button" class="no-tag' + (x[0] ? ' no-c-' + x[0] : '') + (filtreCat === x[0] ? ' on' : '') + '" data-fc="' + x[0] + '" aria-pressed="' + (filtreCat === x[0]) + '">' + (x[0] ? ICO[x[0]] : '') + x[1] + '</button>';
    }).join('') + '</span>';
  }
  function vueFigures() {
    var c = compter(), t = '', f;
    for (f = 1; f <= 16; f++) {
      t += '<button type="button" class="no-fg' + (f === figureSel ? ' on' : '') + (c[f].tot ? '' : ' vide') + '" data-fig="' + f + '" aria-pressed="' + (f === figureSel) + '">' + svgFig(f, 'grand')
        + '<b>' + esc(K.nom(f)) + '</b><span class="no-fg-n">' + c[f].tot + '</span><span class="no-fg-c">' + CATS.map(function (C) { return '<i class="no-c-' + C.id + '">' + ICO[C.id] + c[f][C.id] + '</i>'; }).join('') + '</span></button>';
    }
    return '<p class="no-intro">Chaque figure garde ce que vos notes disent d’elle, dans tous les thèmes. Touchez une figure.</p><div class="no-figs">' + t + '</div>' + (figureSel ? detailFigure(figureSel) : '');
  }
  function detailFigure(f) {
    var toutes = notes.filter(function (n) { return n.figures.some(function (x) { return x.f === f; }); }), l = toutes.filter(function (n) { return !filtreCat || n.cat === filtreCat; }).sort(parDate);
    var mais = {}, tg = {};
    l.forEach(function (n) {
      n.figures.forEach(function (x) { if (x.f !== f) return; var p = role(n.theme, x.m), k = 'M' + x.m + (p ? ' (' + p + ')' : ''); mais[k] = (mais[k] || 0) + 1; });
      n.tags.forEach(function (t) { tg[t] = (tg[t] || 0) + 1; });
    });
    var tri = function (o) { return Object.keys(o).sort(function (a, b) { return o[b] - o[a] || (a < b ? -1 : 1); }); };
    var h = '<section class="no-carte no-detail"><div class="no-dt">' + svgFig(f, 'grand') + '<div><h4>' + esc(K.nom(f)) + '</h4><p class="no-mu">' + toutes.length + ' note' + (toutes.length > 1 ? 's' : '') + ' en tout'
      + (filtreCat ? ' · ' + l.length + ' en ' + cat(filtreCat).nom : '') + '</p></div></div>' + filtres();
    if (l.length) h += '<p class="no-resume"><b>Maisons :</b> ' + esc(tri(mais).map(function (k) { return k + ' ×' + mais[k]; }).join(' · ')) + '</p>'
      + (Object.keys(tg).length ? '<p class="no-resume"><b>Étiquettes :</b> ' + esc(tri(tg).slice(0, 8).map(function (k) { return k + ' ×' + tg[k]; }).join(' · ')) + '</p>' : '');
    h += '</section>';
    if (!l.length) return h + '<p class="no-mu">Aucune note ' + (filtreCat ? 'dans cette sous-partie ' : '') + 'sur ' + esc(K.nom(f)) + ' pour l’instant.</p>';
    return h + CATS.filter(function (C) { return !filtreCat || C.id === filtreCat; }).map(function (C) {
      var g = l.filter(function (n) { return n.cat === C.id; });
      return g.length ? '<h5 class="no-g no-c-' + C.id + '">' + ICO[C.id] + C.titre + ' <i>' + g.length + '</i></h5>' + g.map(function (n) { return carte(n, { match: true, charger: true }); }).join('') : '';
    }).join('');
  }
  function texteRecherche(n) {
    return plat([n.texte, n.e1, n.e2, n.champ, n.date, dateFr(n.date), n.tags.join(' '), n.theme.join('-'), cat(n.cat).nom].concat(n.figures.map(function (x) { return 'M' + x.m + ' ' + K.nom(x.f); })).join(' '));
  }
  function carnetListe() {
    if (!notes.length) return '<p class="no-mu">Aucune note pour l’instant. Ouvrez un thème, puis écrivez dans INCIDENTS, MARQUAGE ou VICTOIRE.</p>';
    var q = plat(recherche.trim()), l = notes.filter(function (n) { return (!filtreCat || n.cat === filtreCat) && (!q || texteRecherche(n).indexOf(q) >= 0); }).sort(parDate);
    if (!l.length) return '<p class="no-mu">Aucune note ne correspond.</p>';
    var groupes = [], par = {};
    l.forEach(function (n) { var k = [n.theme.join('-'), n.e1, n.e2, n.date].join('|'); if (!par[k]) { par[k] = { n: n, l: [] }; groupes.push(par[k]); } par[k].l.push(n); });
    return '<p class="no-mu no-compte">' + l.length + ' note' + (l.length > 1 ? 's' : '') + (l.length < notes.length ? ' sur ' + notes.length : '') + '</p>' + groupes.map(function (g) {
      return '<div class="no-groupe"><div class="no-gt"><span>' + esc(matchTexte(g.n)) + '</span><button type="button" class="no-b" data-act="charger" data-id="' + esc(g.n.id) + '">▶ CHARGER</button></div>'
        + g.l.map(function (n) { return carte(n, { cat: true }); }).join('') + '</div>';
    }).join('');
  }
  function vueCarnet() {
    return '<div class="no-outils"><input type="search" id="noQ" value="' + esc(recherche) + '" placeholder="Chercher : texte, équipe, figure, étiquette…" aria-label="Chercher dans les notes" autocomplete="off">' + filtres() + '</div>'
      + '<div class="no-io"><button type="button" class="no-b" data-act="exporter"' + (notes.length ? '' : ' disabled') + '>⬇ EXPORTER (' + notes.length + ')</button><button type="button" class="no-b" data-act="importer">⬆ IMPORTER</button>'
      + '<span class="no-styles" role="group" aria-label="Style de la fenêtre"><span class="no-mu">Style</span>' + STYLES.map(function (s) {
        return '<button type="button" class="no-b' + (style === s[0] ? ' on' : '') + '" data-style="' + s[0] + '" aria-pressed="' + (style === s[0]) + '">' + s[1] + '</button>';
      }).join('') + '</span></div><div id="noCarnetListe">' + carnetListe() + '</div>';
  }
  function rendre() {
    var T = courant();
    panneau.setAttribute('data-style', style);
    $('notesTitre').textContent = '✎ NOTE' + (T ? ' — ' + (T.e1 && T.e2 ? T.e1 + ' – ' + T.e2 : 'thème ' + T.theme.join('-')) : '');
    var vue = onglet === 'figures' ? vueFigures() : onglet === 'carnet' ? vueCarnet() : vueCategorie(T, onglet);
    corps.innerHTML = bandeau(T) + onglets(T) + '<div class="no-vue no-v-' + onglet + '">' + vue + '</div>';
  }

  // ---------- actions ----------
  var tToast = null, actionToast = null;
  function toast(msg, action, fn) {
    var z = $('noToast'); if (!z) return;
    clearTimeout(tToast); actionToast = fn || null;
    z.innerHTML = '<div class="no-toast" role="status"><span>' + esc(msg) + '</span>' + (action ? '<button type="button" class="no-b" data-act="toast">' + esc(action) + '</button>' : '') + '</div>';
    tToast = setTimeout(function () { z.innerHTML = ''; actionToast = null; }, action ? 9000 : 4500);
  }
  function enregistrer(T, c) {
    var b = brouillon(T, c), el = $('noTexte'), texte = (el ? el.value : b.texte).slice(0, MAX_TEXTE).replace(/\s+$/, '');
    if (!texte.trim() && !b.maisons.length && !b.tags.length) { toast('Écrivez la note, ou touchez une maison ou une étiquette.'); if (el) el.focus(); return; }
    var x = lecture(T.theme), now = maintenant(), i = b.id ? indexDe(b.id) : -1, a = i >= 0 ? notes[i] : null;
    var n = { id: a ? a.id : nouvelId(), cat: c, theme: a ? a.theme.slice() : T.theme.slice(), date: a ? a.date : T.date, champ: a ? a.champ : T.champ, e1: a ? a.e1 : T.e1, e2: a ? a.e2 : T.e2,
      texte: texte, figures: b.maisons.slice().sort(function (p, q) { return p - q; }).map(function (h) { return { m: h, f: x.b[h] }; }), tags: b.tags.slice(), etoiles: b.etoiles,
      cree: a ? a.cree : now, modifie: now };
    if (a) notes[i] = n; else notes.push(n);
    delete brouillons[cleBr(T, c)];
    garder(); garderBr(); rendre();
    toast(a ? 'Note mise à jour.' : 'Note enregistrée dans ' + cat(c).nom + '.');
  }
  function supprimer(id) {
    var i = indexDe(id); if (i < 0) return;
    var n = notes.splice(i, 1)[0];
    Object.keys(brouillons).forEach(function (k) { if (brouillons[k] && brouillons[k].id === id) brouillons[k].id = null; });
    garder(); garderBr(); rendre();
    toast('Note supprimée.', 'ANNULER', function () { if (indexDe(n.id) < 0) { notes.splice(Math.min(i, notes.length), 0, n); garder(); rendre(); toast('Note rétablie.'); } });
  }
  function modifier(id, T) {
    var n = noteDe(id); if (!n || !T) return;
    brouillons[cleBr(T, n.cat)] = { id: n.id, texte: n.texte, maisons: n.figures.map(function (f) { return f.m; }), tags: n.tags.slice(), etoiles: n.etoiles };
    onglet = n.cat; garderUi(); garderBr(); rendre();
    var ed = $('noEd'), ta = $('noTexte');
    if (ed && ed.scrollIntoView) ed.scrollIntoView({ block: 'start' });
    if (ta) ta.focus();
  }
  function chargerTheme(id) {
    var n = noteDe(id), A = root.kounArchive;
    if (!n) return;
    if (!A || typeof A.charger !== 'function') { toast('Chargement impossible : l’archive de la page est absente.'); return; }
    fermer();
    A.charger([n.date, n.champ, n.e1, n.e2, n.theme.join('-')]);
  }
  function exporter() {
    if (!notes.length) return;
    var a = d.createElement('a'), u = URL.createObjectURL(new Blob([JSON.stringify({ format: 'notes-koun', version: 1, exporte: maintenant(), notes: notes }, null, 1)], { type: 'application/json' }));
    a.href = u; a.download = 'notes-koun-' + maintenant().slice(0, 10) + '.json';
    d.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 60000); // l'application lit le fichier par son adresse blob: après le clic
  }
  // fusion d'un fichier de notes : les nouvelles notes sont ajoutées, une note déjà là n'est remplacée que par une version plus récente
  function fusionner(txt) {
    var o; try { o = JSON.parse(txt); } catch (e) { o = null; }
    var l = Array.isArray(o) ? o : o && Array.isArray(o.notes) ? o.notes : null;
    if (!l) { toast('Ce fichier n’est pas un fichier de notes (JSON).'); return null; }
    var r = { nouvelles: 0, majs: 0, presentes: 0, refusees: 0 };
    l.forEach(function (x) {
      var n = propre(x); if (!n) { r.refusees++; return; }
      var i = indexDe(n.id);
      if (i < 0) { notes.push(n); r.nouvelles++; } else if (n.modifie > notes[i].modifie) { notes[i] = n; r.majs++; } else r.presentes++;
    });
    garder(); rendre();
    toast(r.nouvelles + ' nouvelle' + (r.nouvelles > 1 ? 's' : '') + ' · ' + r.majs + ' mise' + (r.majs > 1 ? 's' : '') + ' à jour · ' + r.presentes + ' déjà là' + (r.refusees ? ' · ' + r.refusees + ' refusée' + (r.refusees > 1 ? 's' : '') : ''));
    return r;
  }
  function importer() {
    var vieux = $('noImport'); if (vieux) vieux.remove(); // un choix de fichier annulé auparavant
    var inp = d.createElement('input');
    inp.type = 'file'; inp.id = 'noImport'; inp.accept = 'application/json,.json'; inp.style.display = 'none';
    d.body.appendChild(inp);
    inp.addEventListener('change', function () {
      var f = inp.files && inp.files[0]; inp.remove();
      if (!f) return;
      if (f.size > MAX_IMPORT) { toast('Fichier trop gros pour un fichier de notes.'); return; }
      var r = new FileReader();
      r.onload = function () { fusionner(String(r.result)); };
      r.onerror = function () { toast('Lecture du fichier impossible.'); };
      r.readAsText(f);
    });
    inp.click();
  }
  function ajouterTag(T) {
    var el = $('noTagLibre'), t = el ? el.value.trim().slice(0, MAX_TAG) : '';
    if (!t || !T) return;
    var b = brouillon(T, onglet);
    if (b.tags.indexOf(t) < 0) { if (b.tags.length >= MAX_TAGS) { toast('Au plus ' + MAX_TAGS + ' étiquettes par note.'); return; } b.tags.push(t); }
    garderBr(); rendre();
    var i = $('noTagLibre'); if (i) i.focus();
  }

  // ---------- la fenêtre ----------
  var style0 = d.createElement('style');
  style0.id = 'koun-notes-style';
  style0.textContent = [
    // couleurs de chaque style (variables) ; « Néon » reprend la page
    '#notesPanel{--n-fond:linear-gradient(145deg,#051625,#020a12);--n-tete:rgba(4,20,34,.98);--n-carte:rgba(6,26,42,.9);--n-champ:#061522;--n-bord:#164b6a;--n-bord2:#285b7c;--n-tx:#eaf8ff;--n-mu:#8faabd;--n-ac:#56ddff;--n-sur:#04121c;'
      + '--n-inc:#ff5e78;--n-inc-bg:rgba(255,94,120,.12);--n-mar:#20f39c;--n-mar-bg:rgba(32,243,156,.1);--n-vic:#ffd52b;--n-vic-bg:rgba(255,213,43,.1);--n-r1:#6b8ff0;--n-r7:#e06666;'
      + '--n-police:Inter,Roboto,Arial,sans-serif;--n-rayon:10px;--n-cat:var(--n-ac);--n-cat-bg:rgba(86,221,255,.08)}',
    '#notesPanel[data-style=carnet]{--n-fond:radial-gradient(130% 90% at 50% -25%,#123451 0,#03101c 42%,#01050b 100%);--n-tete:rgba(3,16,28,.97);--n-carte:rgba(10,36,56,.5);--n-champ:rgba(1,8,15,.72);--n-bord:rgba(234,248,255,.2);--n-bord2:rgba(234,248,255,.38);--n-tx:#eef7fc;--n-mu:#9fb3c0;--n-ac:#d9ecf7;--n-sur:#06121b;'
      + '--n-inc:#f0a092;--n-inc-bg:rgba(240,160,146,.09);--n-mar:#9be0b9;--n-mar-bg:rgba(155,224,185,.08);--n-vic:#ecd08a;--n-vic-bg:rgba(236,208,138,.09);--n-r1:#8ba6f5;--n-r7:#ee8a8a;'
      + '--n-police:Georgia,"Times New Roman",serif;--n-rayon:3px;border-color:rgba(234,248,255,.55);outline:1px solid rgba(234,248,255,.22);outline-offset:-7px}',
    '#notesPanel[data-style=couleurs]{--n-fond:linear-gradient(165deg,#101a3d 0,#1a0f33 52%,#070812 100%);--n-tete:rgba(17,20,50,.97);--n-carte:rgba(255,255,255,.055);--n-champ:rgba(0,0,0,.32);--n-bord:rgba(255,255,255,.13);--n-bord2:rgba(255,255,255,.26);--n-tx:#fff;--n-mu:#bcb8dc;--n-ac:#ab9dff;--n-sur:#120c26;'
      + '--n-inc:#ff6a4d;--n-inc-bg:rgba(255,106,77,.2);--n-mar:#27e3a1;--n-mar-bg:rgba(39,227,161,.16);--n-vic:#ffc832;--n-vic-bg:rgba(255,200,50,.17);--n-r1:#7f9cff;--n-r7:#ff7d8a;--n-rayon:16px;border-color:#5b4bd6;box-shadow:0 0 40px rgba(120,90,255,.3),0 20px 60px rgba(0,0,0,.65)}',
    '#notesPanel .no-c-incidents{--n-cat:var(--n-inc);--n-cat-bg:var(--n-inc-bg)}#notesPanel .no-c-marquage{--n-cat:var(--n-mar);--n-cat-bg:var(--n-mar-bg)}#notesPanel .no-c-victoire{--n-cat:var(--n-vic);--n-cat-bg:var(--n-vic-bg)}',
    // la fenêtre : sous la barre du haut (--koun-nav-bas), dans l'écran
    '#notesPanel{width:min(980px,calc(100vw - 28px));top:max(92px,calc(var(--koun-nav-bas,56px) + 8px));max-height:calc(100vh - max(92px,calc(var(--koun-nav-bas,56px) + 8px)) - 28px);background:var(--n-fond);color:var(--n-tx);font-family:var(--n-police);font-size:12px;line-height:1.45;overflow-x:hidden}',
    '#notesPanel .no-tete{background:var(--n-tete);border-bottom-color:var(--n-bord);color:var(--n-ac);font-family:var(--n-police);flex-wrap:nowrap}#notesPanel .no-tete>span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;letter-spacing:.05em}',
    '#notesPanel .no-in{padding:12px 14px 6px}#notesPanel .no-ico{width:14px;height:14px;flex:none;vertical-align:-2px}#notesPanel .no-svg{width:11px;height:15px;flex:none;vertical-align:middle}#notesPanel .no-svg circle{fill:currentColor}#notesPanel .no-svg.grand{width:20px;height:27px}',
    '#notesPanel .no-mu{color:var(--n-mu)}#notesPanel p{margin:6px 0}',
    // bandeau du thème
    '#notesPanel .no-bandeau{text-align:center;padding:2px 0 10px}#notesPanel .no-b1{display:flex;align-items:center;justify-content:center;gap:12px;font-size:17px;line-height:1.25}#notesPanel .no-b1 b{flex:1 1 0;min-width:0;overflow-wrap:anywhere}#notesPanel .no-b1 b:first-child{text-align:right}#notesPanel .no-b1 b:last-child{text-align:left}',
    '#notesPanel .no-vs{flex:none;font-size:24px;font-weight:900;color:var(--n-tx);padding:0 4px;text-shadow:0 0 14px rgba(86,221,255,.45)}#notesPanel .no-b2{margin-top:2px;color:var(--n-mu);font-size:11px}#notesPanel .no-src{color:var(--n-ac)}',
    '#notesPanel .no-b3{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 12px;margin-top:7px;font-size:11px}#notesPanel .no-num{font-family:ui-monospace,Menlo,Consolas,monospace;font-weight:700;color:var(--n-ac)}#notesPanel .no-pole{display:inline-flex;align-items:center;gap:4px;font-weight:700}',
    '#notesPanel .no-r1{color:var(--n-r1)}#notesPanel .no-r7{color:var(--n-r7)}',
    // onglets : les trois sous-parties, puis PAR FIGURE et CARNET
    '#notesPanel .no-onglets{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 10px}#notesPanel .no-o3{flex:3 1 420px;display:grid;grid-template-columns:repeat(3,1fr);gap:6px}#notesPanel .no-o2{flex:1 1 220px;display:grid;grid-template-columns:1fr 1fr;gap:6px}',
    '#notesPanel .no-o{display:flex;align-items:center;justify-content:center;gap:6px;min-width:0;border:1px solid var(--n-bord);background:var(--n-champ);color:var(--n-mu);border-radius:var(--n-rayon);padding:9px 6px;font:inherit;font-size:11px;font-weight:900;letter-spacing:.04em;cursor:pointer}',
    '#notesPanel .no-o span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#notesPanel .no-o i{font-style:normal;flex:none;padding:0 6px;border-radius:999px;background:rgba(255,255,255,.08);font-size:10px;line-height:16px}',
    '#notesPanel .no-o.no-c-incidents,#notesPanel .no-o.no-c-marquage,#notesPanel .no-o.no-c-victoire{color:var(--n-cat)}#notesPanel .no-o.on{border-color:var(--n-cat);color:var(--n-cat);background:var(--n-cat-bg);box-shadow:inset 0 -3px 0 var(--n-cat)}',
    '#notesPanel .no-o.no-outil.on{--n-cat:var(--n-ac);--n-cat-bg:rgba(255,255,255,.06)}',
    // cartes
    '#notesPanel .no-carte{border:1px solid var(--n-bord);border-radius:var(--n-rayon);background:var(--n-carte);padding:10px 12px;margin:0 0 10px}',
    '#notesPanel h4{display:flex;align-items:center;gap:6px;margin:0 0 6px;font-size:10.5px;font-weight:900;letter-spacing:.07em;text-transform:uppercase;color:var(--n-cat,var(--n-ac))}#notesPanel .no-moteur h4,#notesPanel .no-match h4{color:var(--n-ac)}',
    '#notesPanel .no-duo{display:grid;grid-template-columns:1fr 1fr;gap:10px}#notesPanel .no-lignes{margin:0;padding-left:18px}#notesPanel .no-lignes li{margin:3px 0;font-size:12.5px}',
    '#notesPanel .no-cmp{display:inline-block;margin-left:4px;padding:0 7px;border-radius:999px;font-size:10px;font-weight:800;border:1px solid}#notesPanel .no-cmp.ok{color:var(--n-mar);border-color:var(--n-mar)}#notesPanel .no-cmp.ko{color:var(--n-vic);border-color:var(--n-vic)}',
    // mémoire des figures
    '#notesPanel .no-memo{border-style:dashed}#notesPanel .no-mems{display:flex;flex-wrap:wrap;gap:6px}#notesPanel .no-mem{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--n-cat);border-radius:999px;background:var(--n-cat-bg);color:var(--n-tx);padding:4px 6px 4px 10px;font:inherit;font-size:11.5px;cursor:pointer}',
    '#notesPanel .no-mem small{color:var(--n-mu);font-size:10px}#notesPanel .no-mem b{min-width:20px;padding:0 6px;border-radius:999px;background:var(--n-cat);color:var(--n-sur);font-size:10.5px;text-align:center}#notesPanel .no-mem .no-svg{color:var(--n-cat)}',
    // éditeur
    '#notesPanel .no-ed{border-color:var(--n-cat);box-shadow:inset 3px 0 0 var(--n-cat)}#notesPanel textarea{display:block;box-sizing:border-box;width:100%;min-height:92px;resize:vertical;margin:2px 0 8px;background:var(--n-champ);border:1px solid var(--n-bord2);border-radius:8px;color:var(--n-tx);padding:8px 10px;font:inherit;font-size:13.5px;line-height:1.55}',
    '#notesPanel textarea:focus,#notesPanel input:focus{outline:2px solid var(--n-cat,var(--n-ac));outline-offset:1px}#notesPanel .no-lab{margin:8px 0 5px;font-size:10px;font-weight:900;letter-spacing:.06em;text-transform:uppercase;color:var(--n-mu)}#notesPanel .no-lab small{text-transform:none;letter-spacing:0;font-weight:600;margin-left:6px}',
    '#notesPanel .no-mais{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:5px}#notesPanel .no-mai{display:flex;flex-direction:column;align-items:center;gap:2px;min-width:0;padding:5px 2px 4px;border:1px solid var(--n-bord);border-radius:8px;background:var(--n-champ);color:var(--n-tx);font:inherit;cursor:pointer}',
    '#notesPanel .no-mai b{display:flex;gap:3px;font-size:10px;color:var(--n-mu)}#notesPanel .no-mai b i{font-style:normal}#notesPanel .no-mai.no-r1 b i{color:var(--n-r1)}#notesPanel .no-mai.no-r7 b i{color:var(--n-r7)}#notesPanel .no-mai.no-r1{border-color:var(--n-r1)}#notesPanel .no-mai.no-r7{border-color:var(--n-r7)}',
    '#notesPanel .no-mai span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9.5px}#notesPanel .no-mai.on{background:var(--n-cat-bg);border-color:var(--n-cat);box-shadow:inset 0 0 0 1px var(--n-cat);color:var(--n-cat)}#notesPanel .no-mai.on b{color:var(--n-cat)}',
    '#notesPanel .no-tags,#notesPanel .no-filtres{display:flex;flex-wrap:wrap;gap:5px;align-items:center}#notesPanel .no-tag{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--n-bord2);border-radius:999px;padding:5px 10px;background:transparent;color:var(--n-mu);font:inherit;font-size:11px;font-weight:700;cursor:pointer}',
    '#notesPanel .no-tag.on{background:var(--n-cat);border-color:var(--n-cat);color:var(--n-sur)}#notesPanel .no-filtres .no-tag:not(.no-c-incidents):not(.no-c-marquage):not(.no-c-victoire).on{--n-cat:var(--n-ac)}',
    '#notesPanel .no-libre{display:inline-flex;gap:4px}#notesPanel .no-libre input{width:130px;min-width:0;background:var(--n-champ);border:1px solid var(--n-bord2);border-radius:999px;color:var(--n-tx);padding:5px 10px;font:inherit;font-size:11px}#notesPanel .no-plus{padding:5px 9px}',
    '#notesPanel .no-bas{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:10px}#notesPanel .no-esp{flex:1}#notesPanel .no-et{background:none;border:0;padding:0 2px;color:var(--n-vic);font-size:22px;line-height:1;cursor:pointer}#notesPanel .no-et:not(.on){color:var(--n-mu);opacity:.7}',
    '#notesPanel .no-b{display:inline-flex;align-items:center;justify-content:center;gap:5px;border:1px solid var(--n-bord2);background:var(--n-champ);color:var(--n-tx);border-radius:8px;padding:7px 11px;font:inherit;font-size:10.5px;font-weight:900;letter-spacing:.03em;cursor:pointer}#notesPanel .no-b:disabled{opacity:.45;cursor:default}',
    '#notesPanel .no-b.on{border-color:var(--n-ac);color:var(--n-ac);box-shadow:inset 0 0 0 1px var(--n-ac)}#notesPanel .no-ok{background:var(--n-cat);border-color:var(--n-cat);color:var(--n-sur);padding:9px 16px}',
    // notes
    '#notesPanel .no-h{margin:14px 0 4px}#notesPanel .no-h i,#notesPanel .no-g i{font-style:normal;padding:0 7px;border-radius:999px;background:rgba(255,255,255,.08);color:var(--n-tx)}',
    '#notesPanel .no-note{border:1px solid var(--n-bord);border-left:4px solid var(--n-cat);border-radius:var(--n-rayon);background:linear-gradient(110deg,var(--n-cat-bg),transparent 55%),var(--n-carte);padding:9px 11px 7px;margin:8px 0}',
    '#notesPanel .no-note header{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;font-size:10.5px;color:var(--n-mu)}#notesPanel .no-nc{display:inline-flex;align-items:center;gap:5px;font-weight:900;letter-spacing:.05em;color:var(--n-cat)}#notesPanel .no-quand{margin-left:auto}',
    '#notesPanel .no-etoiles{color:var(--n-vic);letter-spacing:1px;font-size:13px}#notesPanel .no-et0{color:var(--n-mu);opacity:.35}#notesPanel .no-nm{margin-top:3px;font-size:11px;font-weight:700;color:var(--n-ac);overflow-wrap:anywhere}',
    '#notesPanel .no-texte{margin:6px 0;white-space:pre-wrap;overflow-wrap:anywhere;font-size:13.5px;line-height:1.55}#notesPanel .no-chips{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0 2px}',
    '#notesPanel .no-fchip{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--n-bord2);border-radius:999px;padding:2px 9px 2px 6px;font-size:11px}#notesPanel .no-fchip b{font-size:10px;color:var(--n-mu)}#notesPanel .no-fchip.no-r1{border-color:var(--n-r1)}#notesPanel .no-fchip.no-r7{border-color:var(--n-r7)}',
    '#notesPanel .no-tchip{border-radius:999px;padding:2px 9px;font-size:11px;font-weight:700;background:var(--n-cat-bg);color:var(--n-cat);border:1px solid var(--n-cat)}',
    '#notesPanel .no-note footer{display:flex;justify-content:flex-end;gap:6px;margin-top:4px}#notesPanel .no-note footer .no-b{padding:5px 9px}#notesPanel .no-sup{color:var(--n-mu)}',
    // par figure
    '#notesPanel .no-intro{color:var(--n-mu);margin:0 0 8px}#notesPanel .no-figs{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:6px;margin-bottom:12px}',
    '#notesPanel .no-fg{position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;min-width:0;padding:8px 3px 6px;border:1px solid var(--n-bord);border-radius:var(--n-rayon);background:var(--n-carte);color:var(--n-tx);font:inherit;cursor:pointer}',
    '#notesPanel .no-fg b{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10.5px}#notesPanel .no-fg.vide{opacity:.55}#notesPanel .no-fg.on{border-color:var(--n-ac);box-shadow:inset 0 0 0 1px var(--n-ac);opacity:1}',
    '#notesPanel .no-fg-n{position:absolute;top:4px;right:5px;font-size:10px;font-weight:900;color:var(--n-ac)}#notesPanel .no-fg-c{display:flex;gap:4px;font-size:9.5px}#notesPanel .no-fg-c i{display:inline-flex;align-items:center;gap:1px;font-style:normal;color:var(--n-cat)}#notesPanel .no-fg-c .no-ico{width:10px;height:10px}',
    '#notesPanel .no-dt{display:flex;align-items:center;gap:10px;margin-bottom:6px}#notesPanel .no-dt h4{font-size:14px;color:var(--n-tx);margin:0}#notesPanel .no-dt p{margin:0}#notesPanel .no-resume{font-size:11.5px;margin:6px 0 0}',
    '#notesPanel .no-g{display:flex;align-items:center;gap:6px;margin:14px 0 2px;font-size:11px;letter-spacing:.06em;color:var(--n-cat)}',
    // carnet
    '#notesPanel .no-outils{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px}#notesPanel .no-outils input{flex:1 1 220px;min-width:0;background:var(--n-champ);border:1px solid var(--n-bord2);border-radius:8px;color:var(--n-tx);padding:8px 10px;font:inherit;font-size:12.5px}',
    '#notesPanel .no-io{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:6px}#notesPanel .no-styles{display:inline-flex;flex-wrap:wrap;gap:4px;align-items:center;margin-left:auto}#notesPanel .no-styles>.no-mu{margin-right:2px;font-size:10.5px}',
    '#notesPanel .no-groupe{margin:12px 0}#notesPanel .no-gt{display:flex;align-items:center;gap:8px;padding-bottom:4px;border-bottom:1px solid var(--n-bord);font-size:11.5px;font-weight:800;color:var(--n-ac)}#notesPanel .no-gt span{flex:1;min-width:0;overflow-wrap:anywhere}#notesPanel .no-gt .no-b{flex:none;padding:5px 9px}',
    // message en bas de la fenêtre
    '#notesPanel .no-toast-zone{position:sticky;bottom:0;padding:0 12px 10px;pointer-events:none}#notesPanel .no-toast{pointer-events:auto;display:flex;align-items:center;gap:10px;max-width:560px;margin:0 auto;padding:9px 12px;border-radius:10px;background:var(--n-tete);border:1px solid var(--n-ac);color:var(--n-tx);font-size:12px;box-shadow:0 8px 24px rgba(0,0,0,.55)}#notesPanel .no-toast span{flex:1}',
    // style « Carnet » : lignes de cahier, double cadre ; style « Couleurs » : onglets pleins, cartes en couleur
    '#notesPanel[data-style=carnet] textarea,#notesPanel[data-style=carnet] .no-texte{background-image:repeating-linear-gradient(to bottom,transparent 0,transparent 23px,rgba(234,248,255,.09) 23px,rgba(234,248,255,.09) 24px);line-height:24px;background-attachment:local}',
    '#notesPanel[data-style=carnet] textarea{padding-left:34px;background-image:linear-gradient(90deg,transparent 24px,rgba(240,120,110,.45) 24px,rgba(240,120,110,.45) 25px,transparent 25px),repeating-linear-gradient(to bottom,transparent 0,transparent 23px,rgba(234,248,255,.09) 23px,rgba(234,248,255,.09) 24px)}',
    '#notesPanel[data-style=carnet] .no-note{padding-left:34px;background-image:linear-gradient(90deg,transparent 22px,rgba(240,120,110,.4) 22px,rgba(240,120,110,.4) 23px,transparent 23px)}#notesPanel[data-style=carnet] .no-vs{text-shadow:none}',
    '#notesPanel[data-style=carnet] .no-texte{padding:0 2px;font-style:italic}#notesPanel[data-style=carnet] h4,#notesPanel[data-style=carnet] .no-o,#notesPanel[data-style=carnet] .no-lab{letter-spacing:.12em;font-weight:700}#notesPanel[data-style=carnet] .no-note{border-left-width:2px;background-color:var(--n-carte)}',
    '#notesPanel[data-style=carnet] .no-o.on{box-shadow:inset 0 -2px 0 var(--n-cat)}#notesPanel[data-style=carnet] .no-b1{font-size:20px}#notesPanel[data-style=carnet] .no-vs{font-size:28px}',
    '#notesPanel[data-style=couleurs] .no-o.on{background:var(--n-cat);color:var(--n-sur);box-shadow:0 6px 18px var(--n-cat-bg)}#notesPanel[data-style=couleurs] .no-o.on i{background:rgba(0,0,0,.18);color:var(--n-sur)}',
    '#notesPanel[data-style=couleurs] .no-note{border:0;border-top:4px solid var(--n-cat);background:linear-gradient(160deg,var(--n-cat-bg),rgba(255,255,255,.03) 70%)}#notesPanel[data-style=couleurs] .no-ed{background:linear-gradient(160deg,var(--n-cat-bg),rgba(255,255,255,.02) 60%)}',
    '#notesPanel[data-style=couleurs] .no-bandeau{background:linear-gradient(135deg,rgba(171,157,255,.2),rgba(255,106,77,.12) 60%,rgba(255,200,50,.1));border:1px solid rgba(171,157,255,.35);border-radius:16px;padding:12px 8px;margin-bottom:10px}',
    '#notesPanel[data-style=couleurs] .no-ed h4{display:inline-flex;background:var(--n-cat);color:var(--n-sur);border-radius:999px;padding:4px 12px}#notesPanel[data-style=couleurs] .no-moteur{background:linear-gradient(160deg,rgba(171,157,255,.16),rgba(255,255,255,.04))}',
    '#notesPanel[data-style=couleurs] .no-tchip{background:var(--n-cat);color:var(--n-sur)}#notesPanel[data-style=couleurs] .no-b1{font-size:19px}#notesPanel[data-style=couleurs] .no-vs{font-size:28px;text-shadow:none;background:linear-gradient(90deg,var(--n-inc),var(--n-vic));-webkit-background-clip:text;background-clip:text;color:transparent}',
    // téléphone
    '@media(max-width:600px){#notesPanel{top:max(70px,calc(var(--koun-nav-bas,56px) + 8px));max-height:calc(100vh - max(70px,calc(var(--koun-nav-bas,56px) + 8px)) - 12px)}',
    '#notesPanel .no-in{padding:10px 10px 4px}#notesPanel .no-duo{grid-template-columns:1fr}#notesPanel .no-mais,#notesPanel .no-figs{grid-template-columns:repeat(4,minmax(0,1fr))}#notesPanel .no-o3,#notesPanel .no-o2{flex-basis:100%}',
    '#notesPanel .no-o{font-size:10px;padding:9px 4px}#notesPanel .no-o3 .no-o{position:relative;flex-direction:column;gap:3px;padding:9px 2px 7px;letter-spacing:.02em}#notesPanel .no-o3 .no-o i{position:absolute;top:3px;right:3px}#notesPanel[data-style] .no-b1{font-size:15px}#notesPanel[data-style] .no-vs{font-size:24px}#notesPanel .no-b1{font-size:15px}#notesPanel .no-styles{margin-left:0}#notesPanel .no-ok{flex:1 1 100%}}'
  ].join('');
  d.head.appendChild(style0);

  var panneau = d.createElement('section');
  panneau.className = 'archive-panel'; panneau.id = 'notesPanel'; panneau.setAttribute('data-style', style);
  panneau.setAttribute('aria-label', 'Note : incidents, marquage et victoire du thème');
  panneau.innerHTML = '<div class="archive-head no-tete"><span id="notesTitre">✎ NOTE</span><button class="btn" id="notesClose" type="button">FERMER</button></div>'
    + '<div class="no-in" id="notesCorps"></div><div class="no-toast-zone" id="noToast" aria-live="polite"></div>';
  d.body.appendChild(panneau);
  var corps = $('notesCorps'), nav = $('notesNav');

  function estOuvert() { return panneau.classList.contains('open'); }
  function fermer() {
    if (tBr) garderBr();
    panneau.classList.remove('open');
    if (nav) nav.classList.remove('active');
  }
  function ouvrir() {
    ['archivePanel', 'statsPanel'].forEach(function (i) { var p = $(i); if (p) p.classList.remove('open'); });
    ['closeThemeWindow', 'closeResultWindow', 'closeSquareWindow', 'closeBaseWindow'].forEach(function (f) { if (typeof root[f] === 'function') { try { root[f](); } catch (e) { /* fenêtre déjà fermée */ } } });
    [root.kounPyramide, root.KOUN_ETUDE].forEach(function (o) { if (o && typeof o.fermer === 'function') { try { o.fermer(); } catch (e) { /* fenêtre déjà fermée */ } } });
    rendre(); panneau.classList.add('open'); panneau.scrollTop = 0;
    if (nav) nav.classList.add('active');
  }

  panneau.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button') : null;
    if (!b || !panneau.contains(b)) return;
    var T = courant(), c = cat(onglet) ? onglet : null, art = b.closest('.no-note'), id = art ? art.getAttribute('data-id') : b.getAttribute('data-id'), br;
    if (b.id === 'notesClose') { fermer(); return; }
    if (b.hasAttribute('data-o')) { onglet = b.getAttribute('data-o'); garderUi(); rendre(); return; }
    if (b.hasAttribute('data-mai') && T && c) {
      var h = +b.getAttribute('data-mai'); br = brouillon(T, c);
      var i = br.maisons.indexOf(h); if (i < 0) br.maisons.push(h); else br.maisons.splice(i, 1);
      b.classList.toggle('on', i < 0); b.setAttribute('aria-pressed', String(i < 0)); garderBr(); return;
    }
    if (b.hasAttribute('data-tag') && T && c) {
      var t = b.getAttribute('data-tag'); br = brouillon(T, c);
      var j = br.tags.indexOf(t); if (j < 0) { if (br.tags.length >= MAX_TAGS) { toast('Au plus ' + MAX_TAGS + ' étiquettes par note.'); return; } br.tags.push(t); } else br.tags.splice(j, 1);
      b.classList.toggle('on', j < 0); b.setAttribute('aria-pressed', String(j < 0)); garderBr(); return;
    }
    if (b.hasAttribute('data-et') && T && c) {
      var k = +b.getAttribute('data-et'); br = brouillon(T, c); br.etoiles = br.etoiles === k ? k - 1 : k; garderBr();
      var g = b.parentNode; if (g) g.innerHTML = etoiles(br.etoiles); return;
    }
    if (b.hasAttribute('data-fig')) { var f = +b.getAttribute('data-fig'); figureSel = figureSel === f ? null : f; garderUi(); rendre(); return; }
    if (b.hasAttribute('data-voir')) { figureSel = +b.getAttribute('data-voir'); filtreCat = b.getAttribute('data-cat') || ''; onglet = 'figures'; garderUi(); rendre(); panneau.scrollTop = 0; return; }
    if (b.hasAttribute('data-fc')) { filtreCat = b.getAttribute('data-fc'); rendre(); return; }
    if (b.hasAttribute('data-style')) { style = b.getAttribute('data-style'); choix = true; garderUi(); rendre(); return; }
    var a = b.getAttribute('data-act');
    if (a === 'garder' && T && c) enregistrer(T, c);
    else if (a === 'annuler' && T && c) { delete brouillons[cleBr(T, c)]; garderBr(); rendre(); }
    else if (a === 'tag-libre') ajouterTag(T);
    else if (a === 'modifier' && id) modifier(id, T);
    else if (a === 'supprimer' && id) supprimer(id);
    else if (a === 'charger' && id) chargerTheme(id);
    else if (a === 'exporter') exporter();
    else if (a === 'importer') importer();
    else if (a === 'toast') { var fn = actionToast; actionToast = null; $('noToast').innerHTML = ''; if (fn) fn(); }
  });
  panneau.addEventListener('input', function (e) {
    var T;
    if (e.target.id === 'noTexte' && (T = courant()) && cat(onglet)) { brouillon(T, onglet).texte = e.target.value.slice(0, MAX_TEXTE); garderBrBientot(); }
    else if (e.target.id === 'noQ') { recherche = e.target.value; var l = $('noCarnetListe'); if (l) l.innerHTML = carnetListe(); }
  });
  panneau.addEventListener('keydown', function (e) { if (e.target.id === 'noTagLibre' && e.key === 'Enter') { e.preventDefault(); ajouterTag(courant()); } });

  if (nav) {
    nav.addEventListener('click', function () { if (estOuvert()) fermer(); else ouvrir(); });
    nav.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (estOuvert()) fermer(); else ouvrir(); } });
  }
  // une autre fenêtre de la barre s'ouvre : la note se ferme (le brouillon est gardé)
  [].forEach.call(d.querySelectorAll('nav.nav .item'), function (it) { if (it !== nav) it.addEventListener('click', function () { if (estOuvert()) fermer(); }); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && estOuvert()) fermer(); });
  // la page se ferme ou l'application passe en arrière-plan : le brouillon en attente est gardé tout de suite
  root.addEventListener('pagehide', function () { if (tBr) garderBr(); });
  d.addEventListener('visibilitychange', function () { if (d.visibilityState === 'hidden' && tBr) garderBr(); });
  var retour = root.kounRetour; // bouton Retour d'Android (application MILLIONS) : d'abord la fenêtre NOTE, puis ce qui était déjà géré
  root.kounRetour = function () { if (estOuvert()) { fermer(); return true; } return typeof retour === 'function' ? retour() : false; };

  root.KOUN_NOTES = { ouvrir: ouvrir, fermer: fermer, rendre: rendre, courant: courant, moteur: moteur, resultat: resultat, compter: compter, fusionner: fusionner,
    notes: function () { return JSON.parse(JSON.stringify(notes)); }, CATS: CATS, STYLES: STYLES, STYLE_DEFAUT: STYLE_DEFAUT };
})(typeof window !== 'undefined' ? window : this);
