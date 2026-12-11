/* koun — pont vers la page MILLIONS (millions/1.html).
   Le verdict 1N2 de la page vient du moteur Koun (KOUN4.verdict). Le Tribunal MILLIONS (engine4) reste calculé et affiché pour l'audit ;
   les satellites (score exact, incidents) gardent leurs propres entrées ; les cartes « 2,5 BUTS » (2026-12-06) et « BTTS » (2026-12-11) viennent du moteur Koun,
   leurs satellites restent dans l'objet pour l'audit. Le pont ne contient aucune règle de verdict :
   il lit le thème de la page, appelle le moteur et affiche ce que le moteur a calculé.
   Recopié dans 1.html par outils/millions_verdict.py, juste après moteur3/noyau.js et moteur4/moteur.js. */
(function (root) {
  'use strict';
  var K = root.KOUN_NOYAU, M = root.KOUN4;
  // Noms des étapes du moteur (les mêmes que moteur4/surveillant.js)
  var REGLES = {
    appel: 'appel Terre + coordination', m1m10: 'liaisons M1–M5 et M10–M14 en arrêt', domicile: 'aucun appel : avantage du domicile (R1)',
    boucles: 'boucles différentes (arme et défense)', marquage: 'même boucle : le marquage commande', bloques: 'les deux pôles bloqués → égalité',
    'n-n': 'égalité n-n', verification: 'vérification : point fixe ou cycle de 2 → égalité', 'nul-leve': 'nul levé : nul non confirmé et lecture des résultantes → la victoire revient', 'contre-boucles': 'indice contre les boucles',
    'front-direct': 'même front : départage par le front direct', 'poles-identiques': 'pôles identiques : la vérification tranche',
    'somme-symetrique': 'somme symétrique M10/M11 du thème double : la base de M11 reprend M10 → égalité au lieu de R7', 'axe-angulaire': 'axe angulaire du thème des filles → égalité', b4: 'B4 : un seul pôle bloqué au repos (antagoniste reproduit par Populus) → victoire de l\'autre', nette: 'victoire nette (qualificatif)',
    confirmee: 'victoire confirmée et verrouillée par la vérification (règle A)', contredite: 'victoire contredite par la vérification (règle B corrigée, qualificatif)',
    appuyee: 'victoire appuyée par Populus en M15 (qualificatif)', assuree: 'victoire assurée (qualificatif)', 'terrain-nul': 'terrain de nul (qualificatif)'
  };
  var TYPES_N = { bloques: 'pôles bloqués', 'n-n': 'égalité n-n', verification: 'vérification', 'somme-symetrique': 'somme symétrique M10/M11', 'axe-angulaire': 'axe angulaire des filles' };
  var MODES = { MEME_FRONT: 'même front', MEME_BOUCLE: 'même boucle', BOUCLES_DIFFERENTES: 'boucles différentes' };
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

  function cote(r) { return r === '1' ? 'R1' : r === '2' ? 'R7' : 'N'; }
  // Jour de la semaine d'une date « AAAA-MM-JJ » (champ DATE de la page), lu en GMT comme pour les lots ; null sans date.
  function jourDe(date) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date || ''); if (!m) return null;
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12)); return isNaN(d.getTime()) ? null : d.getUTCDay();
  }
  // Les noms et les points des 16 figures sont les mêmes dans les deux systèmes : le numéro Koun d'une figure MILLIONS est son numéro de repos.
  function meres(t) { return [1, 2, 3, 4].map(function (h) { return K.numero(t && t[h]); }); }

  function lire(t, info) {
    if (!K || !M) throw new Error('moteur Koun absent de la page');
    var m = meres(t);
    if (m.some(function (x) { return !x; })) throw new Error('mères inconnues du moteur Koun : ' + [1, 2, 3, 4].map(function (h) { return t && t[h]; }).join(', '));
    var L = M.lire(m), V = M.verdict(L), d = V.decision, j = jourDe(info && info.date), H = M.hierarchie(L);
    return {
      meres: m, version: M.version, mode: L.mode,
      R1: { maison: L.R1.maison, figure: K.nom(L.R1.figure) }, R7: { maison: L.R7.maison, figure: K.nom(L.R7.figure) },
      resultat: d.resultat, winner: cote(d.resultat), type: d.type || null, etape: d.etape, regle: REGLES[d.etape] || d.etape, raison: d.raison || '',
      nette: d.force === 'nette', confirmee: d.confirmee ? d.confirmee.texte : null, contredite: !!d.contredite, appuyee: !!d.appuyee, assuree: !!d.assuree, terrainNul: !!d.terrainNul,
      etapes: (V.etapes || []).map(function (e) { return { etape: e.etape, nom: REGLES[e.etape] || e.etape, resultat: e.resultat, avant: e.avant || null, qualificatif: !!e.qualificatif }; }),
      fiabilite: M.fiabilite(L, j === null ? undefined : j), jour: j === null ? null : JOURS[j],
      equipes: { R1: (info && info.home) || '', R7: (info && info.away) || '' },
      nulConfirme: V.nulConfirme || null, // nul confirmé (2026-12-06, en observation ; moteur, nulConfirme)
      marque: { R1: H.R1.fiabilite, R7: H.R7.fiabilite }, // fiabilité du marquage par équipe (moteur, fiabiliteMarque, 2026-12-06)
      volume: M.volumeFronts(L) // volume de buts par la disposition des 4 fronts (moteur, volumeFronts, 2026-12-06)
    };
  }

  // Carte « 2,5 BUTS » : le volume vient du moteur Koun (disposition des 4 fronts + arrêts × M11 / Populus, M.volumeFronts) ; l'ancien satellite
  // d'ouverture MILLIONS reste dans l'objet (satellite) pour l'audit. Sans lecture Koun, la carte garde le satellite.
  root.kounVolume25 = function (vol, e4) {
    var v = e4 && e4.koun && e4.koun.volume; if (!v) return vol;
    return { available: true, koun: true, label: v.ligne, band: 'FRONTS · ' + v.sensTexte, lineHint: v.ligne, unilateral: false, sideOpen: 'BILATÉRAL', gEst: v.brut, attendus: v.attendus,
      equipe1: v.equipe1, equipe2: v.equipe2, sens: v.sens, calc: v.texte, satellite: vol || null };
  };

  // Carte « BTTS » (propriétaire, 2026-12-11 : « Corrige la carte BTTS avec le moteur Koun ») : « les deux équipes marquent » vient de la hiérarchie du moteur
  // Koun (R1 et R7 marquent ; le vainqueur annoncé marque par imposition de la victoire), comme les cadres « Équipe 1 / 2 MARQUE » du verdict global : la carte
  // ne peut plus les contredire. L'ancien satellite BTTS (somme + binôme) reste dans l'objet (satellite) et dans son panneau d'audit ; sans lecture Koun, la
  // carte garde le satellite. Le détail reprend l'annonce et la fiabilité de chaque équipe (moteur, fiabiliteMarque) ; le surveillant le recalcule (S10 : btts, bttscalc).
  function bttsLigne(f, nom, n) { return (nom || ('Équipe ' + n)) + ' ' + (f.annonce ? 'marque' : 'ne marque pas') + (f.pct === null ? '' : ' (' + f.pct + ' % fiable' + (f.inevitable ? ', marquage inévitable' : '') + (f.incapacite ? ', incapacité de marquage en observation' : '') + ')'); }
  root.kounBtts = function (btts, e4) {
    var k = e4 && e4.koun; if (!k || !k.marque) return btts;
    var f1 = k.marque.R1, f2 = k.marque.R7, oui = !!(f1.annonce && f2.annonce);
    return { available: true, koun: true, yes: oui, label: oui ? 'OUI' : 'NON', team1: !!f1.annonce, team2: !!f2.annonce,
      calc: bttsLigne(f1, k.equipes.R1, 1) + ' · ' + bttsLigne(f2, k.equipes.R7, 2), satellite: btts || null };
  };

  // Remplace la direction du Tribunal par celle du moteur Koun. L'objet du Tribunal reste entier dans e4.tribunal (audit) ;
  // duelForce et duelDirection restent ceux du Tribunal, seule entrée du score exact R1/R7 qui en dépend.
  root.kounTribunal = function (e4m, t, info) {
    var k = null, err = null, e4 = {}, p;
    try { k = lire(t, info); } catch (e) { err = (e && e.message) || String(e); if (root.console) root.console.error('KOUN verdict', e); }
    for (p in (e4m || {})) if (Object.prototype.hasOwnProperty.call(e4m, p)) e4[p] = e4m[p];
    e4.source = 'KOUN'; e4.tribunal = e4m || null; e4.koun = k; e4.kounError = err;
    e4.winner = k ? k.winner : null;
    e4.criterion = k ? 'Moteur Koun · ' + k.regle : 'moteur Koun indisponible : ' + err;
    return e4;
  };

  function esc(s) { return String(s === null || s === undefined ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function libelle(k) {
    var t = k.terrainNul ? ' · terrain de nul' : ''; // terrain de nul (2026-12-05) : sur une victoire comme sur une égalité
    if (k.resultat === 'N') return 'égalité' + (TYPES_N[k.type] ? ' · ' + TYPES_N[k.type] : '') + t;
    var p = k.resultat === '1' ? 'R1' : 'R7', nom = k.equipes[p];
    return 'victoire de ' + p + (nom ? ' (' + nom + ')' : '') + (k.nette ? ' · nette' : '') + (k.appuyee ? ' · appuyée (Populus en M15)' : '') + (k.assuree ? ' · assurée' : '') + t;
  }

  // Panneau « MOTEUR KOUN — VERDICT 1N2 » : ce que le moteur a calculé, sans rien y ajouter.
  // Les attributs data-l marquent les lignes que le surveillant lit pour sa consigne S10 (affichage = moteur ; millions/surveillant-koun.js).
  root.kounPanelUI = function (theme, e1, e4, integrityOk) {
    var host = root.document && root.document.getElementById('kounVerdictPanel'); if (!host) return;
    var G0 = root.document.getElementById('kounMarque'); if (G0) G0.innerHTML = '';
    if (!e4 || e4.source !== 'KOUN') { host.innerHTML = '<div class="tree">En attente du thème.</div>'; return; }
    var k = e4.koun, tm = e4.tribunal || {}, h = [];
    if (!k) { host.innerHTML = '<div class="koun-verdict koun-err"><b>!</b><span>MOTEUR KOUN INDISPONIBLE</span></div><div class="tree">' + esc(e4.kounError) + '</div>'; return; }
    h.push('<div class="koun-verdict koun-' + (k.resultat === 'N' ? 'n' : 'v') + '"><b data-l="k1n2">' + k.resultat + '</b><span data-l="libelle">' + esc(libelle(k)) + '</span></div>');
    // « Équipe 1 marque — 84 % fiable » (propriétaire, 2026-12-06) : l'annonce du moteur pour chaque équipe et sa fiabilité sur les matchs joués
    var lm = function (p, n) { var f = k.marque[p], nom = k.equipes[p]; return 'Équipe ' + n + (nom ? ' (' + nom + ')' : '') + ' ' + f.texte; };
    // marquage inévitable (2026-12-11, en observation ; moteur : fiabilite.inevitable) : le vainqueur d'une victoire nette, appuyée ou assurée est montré sûr
    // incapacité de marquage (2026-12-11, en observation ; moteur : fiabilite.incapacite) : front direct et miroir absents du thème ; la couleur de l'annonce ne change pas
    var cm = function (p) { var f = k.marque[p]; return f.annonce ? (f.pct >= 80 || f.inevitable ? 'koun-mq-h' : 'koun-mq-m') : 'koun-mq-n'; };
    h.push('<div class="koun-mq"><div class="' + cm('R1') + '" data-l="marque1">' + esc(lm('R1', 1)) + '</div><div class="' + cm('R7') + '" data-l="marque7">' + esc(lm('R7', 2)) + '</div></div>');
    if (k.nulConfirme) h.push('<div class="koun-mq"><div class="' + (k.nulConfirme.confirme ? 'koun-nc' : 'koun-mq-n') + '" data-l="nulconf">' + esc(k.nulConfirme.texte) + '</div></div>');
    var G = root.document.getElementById('kounMarque');
    if (G) G.innerHTML = integrityOk ? ['R1', 'R7'].map(function (p, i) { var f = k.marque[p], nom = k.equipes[p];
      return '<div class="' + cm(p) + '"><b>' + esc(nom || ('Équipe ' + (i + 1))) + '</b> ' + (f.annonce ? 'MARQUE' : 'NE MARQUE PAS') + ' — <b>' + f.pct + ' % fiable</b> <small>(' + f.justes + ' sur ' + f.sur + ')</small>' + (f.inevitable ? '<span class="koun-inev">MARQUAGE INÉVITABLE <small>(en observation : ' + f.inevitable.justes + ' sur ' + f.inevitable.sur + ')</small></span>' : '')
        + (f.incapacite ? '<span class="koun-inca">INCAPACITÉ DE MARQUAGE <small>(en observation : ' + esc(K.nom(f.incapacite.front)) + ' et ' + esc(K.nom(f.incapacite.miroir)) + ' absents ; ' + f.incapacite.justes + ' sur ' + f.incapacite.sur + ')</small></span>' : '') + '</div>'; }).join('') + (k.nulConfirme && k.nulConfirme.confirme ? (function (x) { var o = x.obs.exploration.memes, n = x.obs.nouveaux.memes;
      return '<div class="koun-nc koun-nc-g">≈ <b>NUL CONFIRMÉ</b> (en observation) — ' + o.justes + ' sur ' + o.sur + ' <small>(R1 ' + esc(x.R1) + ', R7 ' + esc(x.R7) + ' ; nouveaux matchs : ' + (n.sur ? n.justes + ' sur ' + n.sur : 'aucun encore') + ')</small></div>'; })(k.nulConfirme) : '') : '';
    if (!integrityOk) h.push('<div class="tree koun-warn">Thème non validé par Koun (FI-5) : le verdict est montré pour l’audit, il n’est pas publié.</div>');
    h.push('<div class="tree" data-l="poles">R1 = M' + k.R1.maison + ' · ' + esc(k.R1.figure) + ' &nbsp;·&nbsp; R7 = M' + k.R7.maison + ' · ' + esc(k.R7.figure) + ' &nbsp;·&nbsp; ' + (MODES[k.mode] || k.mode) + '</div>');
    h.push('<div class="tree"><b>Étape qui décide :</b> <span data-l="etape">' + esc(k.regle) + '</span></div>');
    h.push('<div class="tree"><b>Explication du moteur :</b> <span data-l="raison">' + esc(k.raison) + '</span></div>');
    if (k.confirmee) h.push('<div class="tree koun-ok" data-l="conf">✓ ' + esc(k.confirmee) + '</div>');
    h.push('<div class="tree"><b>Trace du moteur</b> (chaque règle qui a posé une décision, dans l’ordre)<ol class="koun-etapes" data-l="trace">' + k.etapes.map(function (e) {
      return '<li' + (e.qualificatif ? ' class="q"' : '') + '>' + esc(e.nom) + ' → <b>' + e.resultat + '</b>' + (e.avant && e.avant !== e.resultat ? ' <small>(avant : ' + e.avant + ')</small>' : '') + '</li>';
    }).join('') + '</ol></div>');
    var fi = k.fiabilite;
    h.push('<div class="tree"><b>Validation Koun (FI-5) :</b> <span data-l="fi5">' + fi.niveau + '/' + fi.total + ' critères' + (k.jour ? ' (figure du jour : ' + k.jour + ')' : ' (sans date : la figure du jour n’est pas vérifiée)') +
      ' → <b class="' + (fi.valide ? 'green' : 'warn') + '">' + (fi.valide ? 'valide' : 'non valide') + '</b></span></div>');
    var tw = tm.winner === 'R1' ? '1' : tm.winner === 'R7' ? '2' : tm.winner === 'N' ? 'N' : '—';
    h.push('<div class="tree"><b>Tribunal MILLIONS (audit, non publié) :</b> ' + tw + ' · ' + esc(tm.criterion || '—') + ' · ' +
      (tw === k.resultat ? '<span class="green">même verdict</span>' : '<span class="warn">verdict différent</span>') + '</div>');
    var a1 = !!(e1 && e1.position && e1.position.R1 && e1.position.R1.angular), a7 = !!(e1 && e1.position && e1.position.R7 && e1.position.R7.angular);
    if (k.resultat === 'N' && a1 && a7) h.push('<div class="tree koun-warn">R1 et R7 sont tous deux angulaires : la règle MILLIONS « nul interdit » n’est pas appliquée au verdict Koun.</div>');
    host.innerHTML = h.join('');
  };
})(typeof window !== 'undefined' ? window : globalThis);
