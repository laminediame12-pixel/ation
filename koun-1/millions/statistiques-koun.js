/* koun — onglet « ◷ STATISTIQUES » de la page MILLIONS (millions/1.html) : un jeu de simulation de paris, en jetons fictifs.
   Propriétaire, 2026-12-05 : « Peux tu insérer au niveau statistique une interface de simulation […] un jeu de simulation » ; sur les maquettes,
   le coupon, le carnet et le rejeu de l'archive sont retenus (« Vas y »). Aucun argent réel : 10 000 jetons au départ, rien ne sort de l'appareil.
   - COUPON : les marchés du match calculé dans la page (window.MILLIONS.last : thème, équipes, date, championnat). ★ = lecture du moteur Koun de la
     page (window.KOUN4), tirée des mêmes fonctions et avec les mêmes mots que les lignes du verdict de koun.html (victoire, deux marquent, R1 et R7
     marquent, buts, 1re et 2e mi-temps, rouge, penalty) ; ≈ = lecture « possible ». Aucune ★ quand Koun ne valide pas le thème (FI-5) : son
     verdict n'est alors pas publié. Sous une ★, ce que la même lecture a donné sur les matchs joués (S13 : seuls les matchs joués comptent) et la
     cote juste (1 ÷ taux observé). Les cotes sont saisies par l'utilisateur. Coupon simple ou combiné ; un coupon validé va dans le carnet.
   - REJEU : le verdict du moteur de la page sur les matchs joués (window.KOUN_JOUES, recopiés d'outils/corpus.js), mise et cote réglables, courbe
     du solde, bilan par qualificatif, par verdict et par règle. Les règles ont été réglées sur ces matchs : la page dit que le rendement est optimiste.
   - CARNET : les paris validés, gardés dans le navigateur (clé millions_paris). Réglés tout seuls par le score réel de l'archive (window.KOUN_ARC,
     scores saisis compris) ou des matchs joués, sinon par le résultat inscrit dans le carnet. Bilan par marché, compétition et règle de Koun.
   Recopié dans 1.html par outils/millions_statistiques.js, entre les marqueurs KOUN-STATISTIQUES : ne rien modifier dans 1.html. */
(function (root) {
  'use strict';
  var d = root.document;
  if (!d || !d.body || d.getElementById('statsPanel')) return;
  var DEPART = 10000, CLE = 'millions_paris', CLE_COUPON = 'millions_paris_coupon', CLE_COTES = 'millions_paris_cotes', CLE_RES = 'millions_paris_resultats', CLE_ONGLET = 'millions_stats_onglet';
  var JOURS = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
  var NQ = { assuree: 'assurée', appuyee: 'appuyée', nette: 'nette', contredite: 'contredite', 'terrain-nul': 'terrain de nul', aucun: 'sans qualificatif' };
  var NR = { confirmee: 'confirmée', 'n-n': 'n-n', appel: 'appel', domicile: 'domicile', boucles: 'boucles', 'somme-symetrique': 'somme symétrique', verification: 'vérification', 'nul-leve': 'nul levé',
    bloques: 'pôles bloqués', marquage: 'marquage', 'contre-boucles': 'contre-boucles', m1m10: 'M1-M10', 'front-direct': 'front direct', 'axe-angulaire': 'axe angulaire', 'poles-identiques': 'pôles identiques', b4: 'B4' };
  var TYPE_N = { bloques: 'pôles bloqués', contradiction: 'contradiction vérif.', verification: 'vérification', 'somme-symetrique': 'somme symétrique', 'axe-angulaire': 'axe angulaire', 'n-n': 'n-n' };
  var LOTS = { dev: 'réglage', jv: 'jamais vus (26–28/11)', nouveau: 'nouveaux (28/11–4/12)', apres: 'après le dernier changement des règles' };
  var GROUPES = [['p', 'Principaux'], ['b', 'Buts'], ['m', 'Mi-temps'], ['i', 'Incidents']];
  var ON = [['oui', 'Oui'], ['non', 'Non']];
  // Les marchés du coupon : clé, groupe, nom, issues. Le règlement (regler) ne lit que le score, la mi-temps, le rouge et le penalty.
  var MARCHES = [
    { k: '1n2', g: 'p', nom: function () { return 'Résultat (temps réglementaire)'; }, court: '1N2', issues: function (a, b) { return [['1', '1 ' + a], ['N', 'N'], ['2', '2 ' + b]]; } },
    { k: 'dc', g: 'p', nom: function () { return 'Double chance'; }, court: 'Double chance', issues: function () { return [['1N', '1N'], ['12', '12'], ['N2', 'N2']]; } },
    { k: 'bts', g: 'p', nom: function () { return 'Les deux équipes marquent'; }, court: 'Deux marquent', issues: function () { return ON; } },
    { k: 'm1', g: 'p', nom: function (a) { return a + ' marque'; }, court: 'R1 marque', issues: function () { return ON; } },
    { k: 'm7', g: 'p', nom: function (a, b) { return b + ' marque'; }, court: 'R7 marque', issues: function () { return ON; } },
    { k: 'ou15', g: 'b', nom: function () { return 'Total de buts 1,5'; }, court: 'Buts 1,5', issues: function () { return [['plus', 'Plus de 1,5'], ['moins', 'Moins de 1,5']]; } },
    { k: 'ou25', g: 'b', nom: function () { return 'Total de buts 2,5'; }, court: 'Buts 2,5', issues: function () { return [['plus', 'Plus de 2,5'], ['moins', 'Moins de 2,5']]; } },
    { k: 'ou35', g: 'b', nom: function () { return 'Total de buts 3,5'; }, court: 'Buts 3,5', issues: function () { return [['plus', 'Plus de 3,5'], ['moins', 'Moins de 3,5']]; } },
    { k: 'mt1', g: 'm', nom: function () { return 'But en 1re mi-temps'; }, court: 'But 1re MT', issues: function () { return ON; } },
    { k: 'mt1r1', g: 'm', nom: function (a) { return a + ' marque en 1re mi-temps'; }, court: 'R1 marque 1re MT', issues: function () { return ON; } },
    { k: 'mt1r7', g: 'm', nom: function (a, b) { return b + ' marque en 1re mi-temps'; }, court: 'R7 marque 1re MT', issues: function () { return ON; } },
    { k: 'mt2r1', g: 'm', nom: function (a) { return a + ' marque en 2e mi-temps'; }, court: 'R1 marque 2e MT', issues: function () { return ON; } },
    { k: 'mt2r7', g: 'm', nom: function (a, b) { return b + ' marque en 2e mi-temps'; }, court: 'R7 marque 2e MT', issues: function () { return ON; } },
    { k: 'rouge', g: 'i', nom: function () { return 'Carton rouge'; }, court: 'Rouge', issues: function () { return ON; } },
    { k: 'pen', g: 'i', nom: function () { return 'Penalty'; }, court: 'Penalty', issues: function () { return ON; } }];
  var PAR_K = {}; MARCHES.forEach(function (m) { PAR_K[m.k] = m; });
  var LUS = ['bts', 'm1', 'm7', 'mt1', 'mt1r1', 'mt1r7', 'mt2r1', 'mt2r7']; // marchés dont la lecture se juge sur les matchs joués (score et mi-temps)

  function $(i) { return d.getElementById(i); }
  function esc(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function lire(k, def) { try { var v = JSON.parse(root.localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } }
  function ecrire(k, v) { try { root.localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function fr(n) { var s = String(Math.round(Math.abs(n))), o = ''; while (s.length > 3) { o = ' ' + s.slice(-3) + o; s = s.slice(0, -3); } return (Math.round(n) < 0 ? '−' : '') + s + o; }
  function sig(n) { return (Math.round(n) > 0 ? '+' : '') + fr(n); }
  function dec(x, n) { return x.toFixed(n === undefined ? 2 : n).replace('.', ','); }
  function pc(a, b) { return b ? Math.round(100 * a / b) + ' %' : '—'; }
  function nombre(v) { var x = parseFloat(String(v == null ? '' : v).replace(',', '.').replace(/\s/g, '')); return isFinite(x) ? x : null; }
  function res(s) { return s[0] > s[1] ? '1' : s[0] < s[1] ? '2' : 'N'; }
  function score(t) { if (Array.isArray(t)) return t.length === 2 ? t : null; var m = /^\s*(\d+)\s*[-–:]\s*(\d+)\s*$/.exec(String(t || '')); return m ? [+m[1], +m[2]] : null; }
  function dateCourte(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? JOURS[new Date(+m[1], +m[2] - 1, +m[3]).getDay()] + ' ' + m[3] + '/' + m[2] : ''; }
  function nq(q) { return NQ[q] || q; }
  function nr(r) { return NR[r] || r; }

  // ---------- lectures du moteur (mêmes fonctions et mêmes mots que les lignes du verdict de koun.html) ----------
  function lectures(m, n1, n2) {
    var M = root.KOUN4, L = M.lire(m), V = M.verdict(L), H = M.hierarchie(L), I = M.incidentVerdict(L), R = {}, dec0 = V.decision, et, q;
    var nP = function (p) { return p === 'R1' ? n1 : n2; };
    et = V.etapes.filter(function (e) { return !e.qualificatif; }); q = V.etapes.filter(function (e) { return e.qualificatif; }).map(function (e) { return e.etape; });
    R.v = { d: dec0.resultat, regle: et.length ? et[et.length - 1].etape : '?', q: q };
    R['1n2'] = { star: dec0.resultat, tag: dec0.resultat === 'N' ? 'Égalité' + (TYPE_N[dec0.type] ? ' (' + TYPE_N[dec0.type] + ')' : '') : 'Victoire ' + nP(dec0.resultat === '1' ? 'R1' : 'R7') };
    R.dc = {};
    R.bts = { star: H.deux.oui ? 'oui' : 'non', tag: H.deux.oui ? 'Oui' : 'Non' };
    ['R1', 'R7'].forEach(function (c) {
      var X = H[c], tag = X.impose ? (X.marque ? 'Marque' : 'Ne marque pas') : ({ assure: 'Marque (assuré)', marque: 'Marque', possible: 'Marque possible', non: 'Ne marque pas' })[X.propre.niveau];
      R[c === 'R1' ? 'm1' : 'm7'] = tag === 'Marque possible' ? { approx: 'oui', tag: tag, court: 'possible' } : { star: tag === 'Ne marque pas' ? 'non' : 'oui', tag: tag };
    });
    var bv = H.buts.valeur; R.buts = '≈ ' + String(bv).replace('.', ',') + ' buts';
    ['ou15', 'ou25', 'ou35'].forEach(function (k) { R[k] = { tag: 'pas de verdict (' + R.buts + ')' }; });
    var Y = H.mt1, S = H.mt2;
    R.mt1 = { star: Y.butAttendu ? 'oui' : 'non', tag: Y.butAttendu ? 'But : ' + (Y.marqueurs.length ? Y.marqueurs.map(nP).join(' et ') : 'équipe non déterminée') : 'Pas de but' };
    ['R1', 'R7'].forEach(function (c) {
      var k1 = c === 'R1' ? 'mt1r1' : 'mt1r7', k2 = c === 'R1' ? 'mt2r1' : 'mt2r7';
      R[k1] = Y.butAttendu && Y.marqueurs.indexOf(c) >= 0 ? { star: 'oui', tag: 'désignée (' + R.mt1.tag + ')' } : { tag: Y.butAttendu ? 'non désignée (' + R.mt1.tag + ')' : 'Pas de but en 1re mi-temps' };
      R[k2] = S.marqueurs.indexOf(c) >= 0 ? { star: 'oui', tag: 'But : ' + S.marqueurs.map(nP).join(' et ') } : { tag: S.marqueurs.length ? 'But : ' + S.marqueurs.map(nP).join(' et ') : 'Équipe non désignée' };
    });
    var Rg = I.rouge, P = I.penalty;
    var tR = Rg.veto ? 'Non' : Rg.niveau === 'probable' ? 'Oui — contre ' + nP(Rg.camp) : Rg.niveau === 'possible' ? 'Possible contre ' + nP(Rg.camp) : 'Non';
    R.rouge = tR === 'Non' ? { star: 'non', tag: tR } : Rg.niveau === 'probable' ? { star: 'oui', tag: tR } : { approx: 'oui', tag: tR, court: 'possible contre ' + nP(Rg.camp) };
    var tP = P.niveau === 'probable' ? 'Oui — pour ' + nP(P.camp) : P.niveau === 'possible' ? 'Possible pour ' + nP(P.camp) : 'Non';
    R.pen = P.niveau === 'probable' ? { star: 'oui', tag: tP } : P.niveau === 'possible' ? { approx: 'oui', tag: tP, court: 'possible pour ' + nP(P.camp) } : { star: 'non', tag: tP };
    return R;
  }

  // Règlement d'une issue par les faits du match : vrai (gagné), faux (perdu), null (fait inconnu : score, mi-temps, rouge ou penalty).
  function regler(k, is, F) {
    var s = F.sc, h = F.mt, l = { ou15: 1.5, ou25: 2.5, ou35: 3.5 }[k];
    if (!s) return null;
    if (k === '1n2') return is === res(s);
    if (k === 'dc') return is.indexOf(res(s)) >= 0;
    if (k === 'bts') return (s[0] > 0 && s[1] > 0) === (is === 'oui');
    if (k === 'm1') return (s[0] > 0) === (is === 'oui');
    if (k === 'm7') return (s[1] > 0) === (is === 'oui');
    if (l) return (s[0] + s[1] > l) === (is === 'plus');
    if (k === 'rouge') return F.rouge == null ? null : F.rouge === (is === 'oui');
    if (k === 'pen') return F.pen == null ? null : F.pen === (is === 'oui');
    if (!h) return null;
    if (k === 'mt1') return (h[0] + h[1] > 0) === (is === 'oui');
    if (k === 'mt1r1') return (h[0] > 0) === (is === 'oui');
    if (k === 'mt1r7') return (h[1] > 0) === (is === 'oui');
    if (k === 'mt2r1') return (s[0] - h[0] > 0) === (is === 'oui');
    if (k === 'mt2r7') return (s[1] - h[1] > 0) === (is === 'oui');
    return null;
  }
  function classe(k, x) { if (!x || !(x.star || x.approx)) return null; return k === 'm1' || k === 'm7' ? x.tag : (x.star ? '★' : '≈') + (x.star || x.approx); }

  // ---------- bilan des matchs joués : calculé une fois, par paquets, quand l'onglet s'ouvre ----------
  var BILAN = null, enCours = false, attente = [];
  function aj(o, k, j) { (o[k] = o[k] || [0, 0])[0] += j ? 1 : 0; o[k][1]++; }
  function calculerBilan(fini) {
    if (BILAN) { if (fini) fini(); return; }
    if (fini) attente.push(fini);
    if (enCours || !root.KOUN4) return;
    enCours = true;
    var J = root.KOUN_JOUES || [], i = 0, recs = [];
    (function pas() {
      try {
        for (var fin = Math.min(J.length, i + 20); i < fin; i++) {
          var x = J[i], R = lectures(x[0].split('-').map(Number), 'R1', 'R7');
          recs.push({ i: i, theme: x[0], sc: x[1], nom: x[2], lot: x[3], date: x[4] || '', mt: x[5] || null, R: R });
        }
      } catch (e) { enCours = false; var p0 = $('kstProg'); if (p0) p0.textContent = 'Calcul impossible : ' + (e && e.message || e); return; }
      var p = $('kstProg'); if (p) p.textContent = 'Verdicts du moteur sur les matchs joués : ' + i + ' / ' + J.length + '…';
      if (i < J.length) { setTimeout(pas, 0); return; }
      var Q = {}, V = {}, RG = {}, CL = {}, ok = 0;
      recs.forEach(function (r) {
        var F = { sc: r.sc, mt: r.mt }, R = r.R;
        r.juste = R.v.d === res(r.sc); if (r.juste) ok++;
        r.btsJuste = regler('bts', R.bts.star, F);
        aj(V, R.v.d, r.juste); aj(RG, R.v.regle, r.juste); (R.v.q.length ? R.v.q : ['aucun']).forEach(function (q) { aj(Q, q, r.juste); });
        LUS.forEach(function (k) { var x = R[k], c = classe(k, x), j; if (!c) return; j = regler(k, x.star || x.approx, F); if (j !== null) aj(CL, k + '|' + c, j); });
      });
      BILAN = { recs: recs, Q: Q, V: V, RG: RG, CL: CL, ok: ok };
      enCours = false;
      var a = attente; attente = []; a.forEach(function (f) { f(); });
    })();
  }

  // ---------- état gardé dans le navigateur ----------
  var CARNET = lire(CLE, null); if (!CARNET || !Array.isArray(CARNET.paris)) CARNET = { paris: [] };
  var COUPON = lire(CLE_COUPON, null); if (!COUPON || !Array.isArray(COUPON.jambes)) COUPON = { jambes: [], mode: 'simple', mise: 100 };
  var COTES = lire(CLE_COTES, {}) || {}, RESULTATS = lire(CLE_RES, {}) || {};
  var onglet = lire(CLE_ONGLET, 'coupon'); if (['coupon', 'rejeu', 'carnet'].indexOf(onglet) < 0) onglet = 'coupon';
  var groupe = 'p', modeCotes = false, filtre = 'tous', ouvert = {}, raz = false, message = '';
  var RJ = { marche: '1n2', mise: 100, cote: 1.8, lot: '', regle: '', q: '', verdict: '' };
  function sauver() { ecrire(CLE, CARNET); }
  function cleMatch(m) { return [m.date || '', m.e1 || '', m.e2 || '', m.theme].join('|'); }
  function solde() {
    return CARNET.paris.reduce(function (s, p) { return s - p.mise + (p.etat === 'gagne' ? p.mise * p.cote : p.etat === 'rembourse' ? p.mise : 0); }, DEPART);
  }

  // ---------- le match calculé dans la page ----------
  function matchCourant() {
    var last = root.MILLIONS && root.MILLIONS.last, K = root.KOUN_NOYAU;
    if (!last || !last.theme || !K || !root.KOUN4) return null;
    var m = [1, 2, 3, 4].map(function (h) { return K.numero(last.theme[h]); });
    if (m.some(function (x) { return !(x >= 1 && x <= 16); })) return null;
    var info = last.information4D || {}, e1 = String(info.home || '').trim(), e2 = String(info.away || '').trim();
    return { m: m, theme: m.join('-'), e1: e1, e2: e2, n1: e1 || 'Équipe 1', n2: e2 || 'Équipe 2', date: String(info.date || '').trim(),
      comp: String(info.competition || '').trim(), valide: !!(last.integrity && last.integrity.ok), koun: last.e4 && last.e4.koun || null };
  }
  function surveillant() { var b = $('kounSurvBadge'), t = b && b.textContent.trim(); if (!t) return null; return { texte: t, etat: /ks-x/.test(b.className) ? 'x' : /ks-w/.test(b.className) ? 'w' : 'o' }; }

  // ---------- les faits d'un match : archive (scores saisis compris), matchs joués, puis résultat inscrit dans le carnet ----------
  function incident(v) { if (v == null || v === '') return null; v = String(v); if (/^non$/i.test(v)) return false; return /^R[17]/.test(v) && !/probable/.test(v) ? true : null; }
  function faits(mt) {
    var F = { sc: null, mt: null, rouge: null, pen: null, source: '' }, SA = {}, n1 = (mt.e1 || '').toLowerCase(), n2 = (mt.e2 || '').toLowerCase();
    try { SA = root.KOUN_SAI ? root.KOUN_SAI() || {} : {}; } catch (e) { SA = {}; }
    (root.KOUN_ARC || []).forEach(function (l) {
      (l.m || []).forEach(function (x) {
        if (x[4] !== mt.theme || x[2] !== mt.e1 || x[3] !== mt.e2 || (mt.date && x[0] !== mt.date)) return;
        var v = SA[x.slice(0, 5).join('|')], ok = v && !v.edit, s = score(ok && v.score ? v.score : x[5]);
        if (s) { F.sc = s; F.source = 'archive'; }
        var p = incident(ok && v.pen != null && v.pen !== '' ? v.pen : x[6]), r = incident(ok && v.rouge != null && v.rouge !== '' ? v.rouge : x[7]);
        if (p !== null) F.pen = p; if (r !== null) F.rouge = r;
      });
    });
    (root.KOUN_JOUES || []).forEach(function (x) {
      if (x[0] !== mt.theme) return;
      var nom = String(x[2] || '').toLowerCase(), memeDate = mt.date && x[4] && mt.date === x[4], memesNoms = n1 && n2 && nom.indexOf(n1) >= 0 && nom.indexOf(n2) >= 0;
      if (!memeDate && !memesNoms) return;
      if (!F.sc) { F.sc = x[1]; F.source = 'matchs joués'; }
      if (!F.mt && x[5]) F.mt = x[5];
    });
    var S = RESULTATS[cleMatch(mt)];
    if (S) { if (!F.sc && S.sc) { F.sc = S.sc; F.source = 'carnet'; } if (!F.mt && S.mt) F.mt = S.mt; if (F.rouge == null && S.rouge != null) F.rouge = S.rouge; if (F.pen == null && S.pen != null) F.pen = S.pen; }
    return F;
  }
  // Règle les paris en attente dont les faits sont connus. Combiné : perdu dès qu'une sélection perd, gagné quand toutes gagnent.
  function reglerTout() {
    var change = false;
    CARNET.paris.forEach(function (p) {
      if (p.etat !== 'attente') return;
      var perdu = false, inconnu = false;
      p.jambes.forEach(function (j) { var F = faits(j.match), r = regler(j.k, j.is, F); j.res = r === null ? null : { ok: r, sc: F.sc, mt: F.mt, source: F.source }; if (r === false) perdu = true; if (r === null) inconnu = true; });
      if (perdu || !inconnu) { p.etat = perdu ? 'perdu' : 'gagne'; p.regleLe = new Date().toISOString(); change = true; }
    });
    if (change) sauver();
  }

  // ---------- panneau, style, navigation ----------
  var style = d.createElement('style');
  style.id = 'koun-statistiques-style';
  style.textContent = '#statsPanel{--k-tx:#eaf8ff;--k-mu:#8ea9b8;--k-lb:#78cce8;--k-ac:#19bce9;--k-ac2:#56ddff;--k-r1:#6b8ff0;--k-r7:#e06666;--k-st:#f5c04a;--k-win:#34d399;--k-loss:#ff6683;--k-ln:#164967;--k-tile:#0a2438;'
    + 'color:var(--k-tx);font-family:Inter,Roboto,Arial,sans-serif;font-size:11px;line-height:1.4;top:max(92px,calc(var(--koun-nav-bas,56px) + 8px));max-height:calc(100vh - max(92px,calc(var(--koun-nav-bas,56px) + 8px)) - 28px)}'
    + '@media(max-width:600px){#statsPanel{top:max(70px,calc(var(--koun-nav-bas,56px) + 8px));max-height:calc(100vh - max(70px,calc(var(--koun-nav-bas,56px) + 8px)) - 12px)}}'
    + '#statsPanel *{box-sizing:border-box}.kst-in{padding:10px 12px 16px;max-width:640px;margin:0 auto}'
    + '.kst-band{display:flex;justify-content:space-between;align-items:center;gap:8px;border:1px dashed #1d6f96;border-radius:8px;padding:6px 9px;font-size:10.5px;color:#a8dfff;margin-bottom:8px}.kst-band b{color:var(--k-st)}.kst-solde{white-space:nowrap;font-weight:900;color:var(--k-tx);font-size:12px}'
    + '.kst-sub{display:flex;gap:5px;margin-bottom:9px}.kst-sub button{flex:1;font:inherit;font-size:11px;font-weight:800;padding:8px 0;border-radius:7px;border:1px solid var(--k-ln);color:var(--k-mu);background:transparent;cursor:pointer}'
    + '.kst-sub button.on{border-color:var(--k-ac);color:var(--k-tx);background:rgba(25,188,233,.16)}'
    + '.kst-card{background:linear-gradient(145deg,rgba(4,20,34,.98),rgba(2,10,18,.98));border:1px solid #0873b6;border-radius:10px;padding:10px;margin-bottom:9px}'
    + '.kst-h{font-size:10.5px;font-weight:900;color:var(--k-lb);letter-spacing:.05em;text-transform:uppercase;margin-bottom:7px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}'
    + '.kst-kd{font-size:9.5px;color:var(--k-mu);font-weight:700;text-transform:none;letter-spacing:0}.kst-vide{color:var(--k-mu);text-align:center;padding:16px 8px;font-size:11.5px}'
    + '.kst-comp{font-size:10.5px;color:var(--k-mu)}.kst-teams{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:6px;margin:7px 0}.kst-team{font-size:15px;font-weight:900;overflow-wrap:anywhere}.kst-team.r{text-align:right}.kst-vs{font-size:9.5px;color:var(--k-mu)}'
    + '.kst-dot{display:inline-block;width:8px;height:8px;border-radius:50%;margin:0 5px;vertical-align:1px}.kst-dot.r1{background:var(--k-r1)}.kst-dot.r7{background:var(--k-r7)}'
    + '.kst-koun{font-size:11px;line-height:1.5;background:rgba(245,192,74,.08);border:1px solid rgba(245,192,74,.4);border-radius:7px;padding:6px 8px;color:#ffe7ad}.kst-koun b{color:#fff3d1}.kst-warn{color:#ffb4c1}.kst-okt{color:#9ff0c9}'
    + '.kst-mtabs{display:flex;gap:6px;flex-wrap:wrap;margin:2px 0 8px}.kst-mtabs button{font:inherit;font-size:11px;font-weight:800;color:var(--k-mu);background:transparent;border:0;border-bottom:2px solid transparent;padding:3px 4px;cursor:pointer}.kst-mtabs button.on{color:var(--k-tx);border-bottom-color:var(--k-ac)}'
    + '.kst-mtabs .kst-ed{margin-left:auto;border:1px solid var(--k-ln);border-radius:999px;padding:3px 9px;font-size:10px}.kst-mtabs .kst-ed.on{border-color:var(--k-ac);color:var(--k-tx);background:rgba(25,188,233,.16)}'
    + '.kst-mk{margin-bottom:10px}.kst-mk:last-child{margin-bottom:0}.kst-t{font-size:10.5px;color:#b8d6e4;margin-bottom:5px;display:flex;justify-content:space-between;gap:8px}.kst-t .kst-kd{text-align:right;color:#e8cf8f}'
    + '.kst-odds{display:grid;gap:6px}.kst-odds.c2{grid-template-columns:1fr 1fr}.kst-odds.c3{grid-template-columns:1fr 1fr 1fr}'
    + '.kst-o{position:relative;display:flex;justify-content:space-between;align-items:center;gap:4px;min-height:36px;background:var(--k-tile);border:1px solid var(--k-ln);border-radius:6px;padding:6px 8px;font-size:11.5px;cursor:pointer;user-select:none}'
    + '.kst-o .l{color:#cfe9f6;min-width:0;overflow-wrap:break-word}'
    + '.kst-odds.c3 .kst-o{flex-direction:column;align-items:stretch;justify-content:center;gap:3px}.kst-odds.c3 .kst-o .l{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:11px}.kst-odds.c3 .kst-o .v,.kst-odds.c3 .kst-o .kst-ci{align-self:flex-end}.kst-o .v{font-weight:900}.kst-o.sel{border-color:var(--k-ac);background:rgba(25,188,233,.22);box-shadow:inset 0 0 0 1px rgba(86,221,255,.35)}'
    + '.kst-o:focus-visible{outline:2px solid var(--k-ac2);outline-offset:1px}'
    + '.kst-st{position:absolute;top:-8px;right:-3px;font-size:9.5px;font-weight:900;color:#01111c;background:var(--k-st);border-radius:999px;padding:0 5px;line-height:14px;max-width:96%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.kst-st.faible{background:#061a2a;color:var(--k-st);border:1px solid var(--k-st);font-weight:700;font-size:8.5px}'
    + '.kst-kl{font-size:10px;color:#ffe7ad;margin-top:5px;line-height:1.45}'
    + '.kst-ci{width:58px;flex:none;font:inherit;font-size:12px;font-weight:900;text-align:right;color:var(--k-tx);background:#04121e;border:1px solid var(--k-ln);border-radius:5px;padding:4px 5px}.kst-ci:focus{border-color:var(--k-ac);outline:0}'
    + '.kst-slip{border-color:var(--k-ac2);box-shadow:0 0 18px rgba(25,188,233,.16)}'
    + '.kst-sr{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:11.5px;padding:7px 0;border-bottom:1px solid #123a55}.kst-sr small{color:var(--k-mu);font-size:10px}.kst-sc{display:flex;align-items:center;gap:6px;flex:none}'
    + '.kst-x{font:inherit;font-weight:900;color:var(--k-mu);background:transparent;border:1px solid var(--k-ln);border-radius:5px;padding:3px 7px;cursor:pointer}.kst-stk{color:var(--k-st);font-weight:900}'
    + '.kst-toggle{display:inline-flex;border:1px solid var(--k-ln);border-radius:999px;overflow:hidden;text-transform:none;letter-spacing:0}.kst-toggle button{font:inherit;font-size:10px;padding:3px 10px;color:var(--k-mu);background:transparent;border:0;cursor:pointer}.kst-toggle button.on{background:var(--k-ac);color:#01111c;font-weight:900}'
    + '.kst-tot{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px}.kst-tot div{background:var(--k-tile);border:1px solid var(--k-ln);border-radius:6px;padding:5px;text-align:center;font-size:9.5px;color:var(--k-mu)}.kst-tot b{display:block;font-size:14px;color:var(--k-tx)}'
    + '.kst-mise{display:flex;align-items:center;gap:7px;margin-top:8px;font-size:11px;color:#b8d6e4}.kst-mise input{width:80px;font:inherit;font-size:13px;font-weight:900;color:var(--k-tx);background:#04121e;border:1px solid var(--k-ln);border-radius:5px;padding:5px 6px;text-align:right}'
    + '.kst-btn{display:block;width:100%;margin-top:9px;font:inherit;font-weight:900;font-size:11.5px;letter-spacing:.06em;color:#01111c;background:linear-gradient(180deg,#56ddff,#19bce9);border:0;border-radius:7px;padding:10px;cursor:pointer}.kst-btn[disabled]{opacity:.45;cursor:not-allowed}'
    + '.kst-btn2{font:inherit;font-size:10.5px;font-weight:800;color:var(--k-ac2);background:transparent;border:1px solid var(--k-ac);border-radius:999px;padding:4px 10px;cursor:pointer}.kst-btn2.rouge{color:var(--k-loss);border-color:var(--k-loss)}'
    + '.kst-note{font-size:10px;color:var(--k-mu);line-height:1.5;margin-top:7px}.kst-msg{font-size:10.5px;margin-top:7px;color:#9ff0c9}.kst-msg.err{color:var(--k-loss)}'
    + '.kst-alerte{border:1px solid rgba(255,102,131,.45);background:rgba(255,102,131,.07);border-radius:8px;padding:8px 9px;color:#ffc9d3;font-size:10.5px;line-height:1.5}'
    + '.kst-ctrl{display:flex;flex-wrap:wrap;gap:5px}.kst-ctrl label{display:flex;align-items:center;gap:4px;border:1px solid var(--k-ln);border-radius:6px;padding:3px 6px;background:#081f31;font-size:10px;color:var(--k-mu)}'
    + '.kst-ctrl select,.kst-ctrl input{font:inherit;font-size:11px;font-weight:800;color:var(--k-tx);background:transparent;border:0;max-width:150px}.kst-ctrl input{width:52px}.kst-ctrl option{background:#061a2a;color:#eaf8ff}'
    + '.kst-kpis{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px}.kst-kpis.k3{grid-template-columns:1fr 1fr 1fr}.kst-kpi{background:var(--k-tile);border:1px solid var(--k-ln);border-radius:7px;padding:6px 8px}'
    + '.kst-kpi span{font-size:9.5px;color:var(--k-mu)}.kst-kpi b{display:block;font-size:16px;margin-top:1px}.kst-kpi i{font-style:normal;font-size:9.5px;color:var(--k-lb)}'
    + '.kst-chart{position:relative}.kst-chart svg{display:block;width:100%;height:auto;touch-action:pan-y}.kst-ax{font-size:9px;fill:#8ea9b8;font-family:Inter,Arial,sans-serif}.kst-dl{font-size:11px;font-weight:900;fill:#eaf8ff;stroke:#061a2a;stroke-width:3px;paint-order:stroke;font-family:Inter,Arial,sans-serif}'
    + '.kst-tip{position:absolute;top:4px;pointer-events:none;background:#04121e;border:1px solid var(--k-ac);border-radius:6px;padding:5px 7px;font-size:10px;line-height:1.4;color:var(--k-tx);max-width:210px;display:none;z-index:2}'
    + '.kst-br{display:grid;grid-template-columns:minmax(70px,30%) 1fr 84px 32px;gap:6px;align-items:center;font-size:10.5px;margin:5px 0}.kst-br.hd{margin:0;color:var(--k-mu);font-size:9.5px}'
    + '.kst-bl{color:#cfe9f6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kst-bt{position:relative;height:8px;background:var(--k-tile);border-radius:4px}.kst-bt i{position:absolute;left:0;top:0;bottom:0;background:var(--k-ac);border-radius:4px}'
    + '.kst-bt em{position:absolute;top:-3px;bottom:-3px;width:0;border-left:1px dashed #eaf8ff}.kst-bv{text-align:right;font-variant-numeric:tabular-nums}.kst-bc{text-align:right;color:var(--k-lb);font-variant-numeric:tabular-nums}'
    + '.kst-chips{display:flex;flex-wrap:wrap;gap:5px}.kst-ch{border:1px solid var(--k-ln);border-radius:999px;padding:3px 9px;font-size:10.5px;color:#cfe9f6;background:#081f31}.kst-ch b{color:var(--k-tx)}'
    + '.kst-sh{font-size:10px;color:var(--k-lb);font-weight:800;margin:8px 0 5px}'
    + '.kst-filt{display:flex;gap:5px;flex-wrap:wrap;margin:9px 0 4px}.kst-filt button{font:inherit;font-size:10px;border:1px solid var(--k-ln);border-radius:999px;padding:3px 10px;color:var(--k-mu);background:transparent;cursor:pointer}.kst-filt button.on{border-color:var(--k-ac);color:var(--k-tx);background:rgba(25,188,233,.16)}'
    + '.kst-pr{display:grid;grid-template-columns:64px 1fr auto;gap:8px;padding:8px 0;border-bottom:1px solid #102f45;font-size:10.5px;line-height:1.45}.kst-pr:last-child{border-bottom:0}'
    + '.kst-pd{color:var(--k-tx);font-weight:800}.kst-pd span{color:var(--k-mu);font-weight:600;font-size:9.5px;overflow-wrap:anywhere}.kst-pm b{color:var(--k-tx)}.kst-pk{color:#e8cf8f;font-size:9.5px}.kst-po{text-align:right;color:#b8d6e4;white-space:nowrap}'
    + '.kst-rs{display:inline-block;margin-top:2px;font-weight:900;font-size:10px;border-radius:5px;padding:1px 6px}.kst-rs.ok{color:var(--k-win);background:rgba(52,211,153,.1)}.kst-rs.ko{color:var(--k-loss);background:rgba(255,102,131,.1)}.kst-rs.at{color:var(--k-st);background:rgba(245,192,74,.1)}.kst-rs.rb{color:var(--k-mu);background:rgba(142,169,184,.12)}'
    + '.kst-act{grid-column:1/-1;display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}'
    + '.kst-form{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;background:#081f31;border:1px solid var(--k-ln);border-radius:7px;padding:7px 8px;font-size:10.5px;color:#b8d6e4}'
    + '.kst-form input{width:38px;font:inherit;font-size:12px;font-weight:900;text-align:center;color:var(--k-tx);background:#04121e;border:1px solid var(--k-ln);border-radius:5px;padding:3px}.kst-form select{font:inherit;font-size:11px;color:var(--k-tx);background:#04121e;border:1px solid var(--k-ln);border-radius:5px;padding:2px 4px}'
    + '.kst-leg{font-size:10px;color:#b8d6e4}';
  d.head.appendChild(style);

  var panneau = d.createElement('section');
  panneau.className = 'archive-panel';
  panneau.id = 'statsPanel';
  panneau.setAttribute('aria-label', 'Statistiques : jeu de simulation');
  panneau.innerHTML = '<div class="archive-head"><span>◷ STATISTIQUES — JEU DE SIMULATION</span><button class="btn" id="statsClose" type="button">FERMER</button></div><div class="kst-in" id="statsCorps"></div>';
  d.body.appendChild(panneau);
  var corps = $('statsCorps');

  var nav = null;
  [].forEach.call(d.querySelectorAll('nav.nav .item'), function (it) { if (/STATISTIQUES/.test(it.textContent)) nav = it; });
  if (nav) { nav.id = 'statsNav'; nav.setAttribute('role', 'button'); nav.setAttribute('tabindex', '0'); }
  function estOuvert() { return panneau.classList.contains('open'); }
  function ouvrir() {
    ['archivePanel'].forEach(function (i) { var p = $(i); if (p) p.classList.remove('open'); });
    ['closeThemeWindow', 'closeResultWindow', 'closeSquareWindow', 'closeBaseWindow'].forEach(function (f) { if (typeof root[f] === 'function') { try { root[f](); } catch (e) { /* fenêtre déjà fermée */ } } });
    panneau.classList.add('open'); rendre();
    calculerBilan(function () { if (estOuvert()) rendre(); });
  }
  function fermer() { panneau.classList.remove('open'); }
  if (nav) {
    nav.addEventListener('click', function () { if (estOuvert()) fermer(); else ouvrir(); });
    nav.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (estOuvert()) fermer(); else ouvrir(); } });
  }
  [].forEach.call(d.querySelectorAll('nav.nav .item'), function (it) { if (it !== nav) it.addEventListener('click', fermer); });
  $('statsClose').addEventListener('click', fermer);

  // ---------- rendu ----------
  function rendre() {
    if (!corps) return;
    reglerTout();
    var h = '<div class="kst-band"><span>🎮 Simulation · <b>jetons fictifs</b>, aucun pari réel</span><span class="kst-solde" id="kstSolde">Solde ' + fr(solde()) + ' jetons</span></div>'
      + '<div class="kst-sub" role="tablist">' + [['coupon', 'Coupon'], ['rejeu', 'Rejeu'], ['carnet', 'Carnet']].map(function (o) {
        return '<button type="button" role="tab" aria-selected="' + (onglet === o[0]) + '" data-onglet="' + o[0] + '" class="' + (onglet === o[0] ? 'on' : '') + '">' + o[1] + (o[0] === 'carnet' ? ' (' + CARNET.paris.length + ')' : '') + '</button>';
      }).join('') + '</div>';
    h += onglet === 'coupon' ? vueCoupon() : onglet === 'rejeu' ? vueRejeu() : vueCarnet();
    corps.innerHTML = h;
    if (onglet === 'coupon') majTotaux();
    if (onglet === 'rejeu') brancherCourbe();
  }

  // ---------- COUPON ----------
  function vueCoupon() {
    var c = matchCourant();
    if (!c) return '<div class="kst-card"><div class="kst-vide">En attente du thème : choisissez les quatre mères (◈ THÈME) ou chargez un match (▤ ARCHIVES). Le coupon lit le verdict de Koun du match calculé.</div></div>' + vueBulletin();
    var R, sv = surveillant(), pub = c.valide, h = '';
    try { R = lectures(c.m, c.n1, c.n2); } catch (e) { return '<div class="kst-card"><div class="kst-vide">Moteur Koun indisponible : ' + esc(e && e.message || e) + '</div></div>' + vueBulletin(); }
    h += '<div class="kst-card"><div class="kst-comp">' + esc([c.comp || 'compétition non saisie', dateCourte(c.date), 'thème ' + c.theme].filter(Boolean).join(' · ')) + '</div>'
      + '<div class="kst-teams"><div class="kst-team"><i class="kst-dot r1"></i>' + esc(c.n1) + '</div><div class="kst-vs">R1 · R7</div><div class="kst-team r">' + esc(c.n2) + '<i class="kst-dot r7"></i></div></div>'
      + '<div class="kst-koun" id="kstKoun">' + (pub ? '★ Koun : <b>' + esc(R['1n2'].tag) + '</b>' + R.v.q.map(function (q) { return ' · ' + esc(nq(q)); }).join('') + ' · étape « ' + esc(nr(R.v.regle)) + ' »'
        : '<span class="kst-warn">Thème non validé par Koun (FI-5) : son verdict n’est pas publié, le coupon ne montre aucune ★.</span>')
      + (sv ? '<br><span class="' + (sv.etat === 'o' ? 'kst-okt' : 'kst-warn') + '">🛡 Surveillant : ' + esc(sv.texte) + (sv.etat === 'x' ? ' — lecture à prendre avec prudence' : '') + '</span>' : '')
      + (c.koun && c.koun.resultat && c.koun.resultat !== R.v.d ? '<br><span class="kst-warn">Écart avec le panneau Koun (' + esc(c.koun.resultat) + ') : à signaler.</span>' : '') + '</div></div>';
    h += '<div class="kst-mtabs">' + GROUPES.map(function (g) { return '<button type="button" data-groupe="' + g[0] + '" class="' + (groupe === g[0] ? 'on' : '') + '">' + g[1] + '</button>'; }).join('')
      + '<button type="button" class="kst-ed' + (modeCotes ? ' on' : '') + '" data-cotes="1">✎ Saisir les cotes</button></div>';
    h += '<div class="kst-card">' + MARCHES.filter(function (mk) { return mk.g === groupe; }).map(function (mk) { return vueMarche(mk, c, R, pub); }).join('') + '</div>';
    h += vueBulletin();
    h += '<div class="kst-note">Cotes : saisies par vous (✎), ou la « cote juste » tirée des matchs joués. ★ = lecture du moteur Koun, la même que la ligne du verdict dans Koun ; ≈ = lecture « possible ». Jeu de simulation : jetons fictifs.</div>';
    return h;
  }
  function vueMarche(mk, c, R, pub) {
    var x = R[mk.k] || {}, iss = mk.issues(c.n1, c.n2), cle = cleMatch(c), cotes = COTES[cle] || {}, droite = '';
    if (pub && mk.k !== '1n2' && mk.k !== 'dc' && x.tag) droite = 'Koun : ' + x.tag;
    var h = '<div class="kst-mk"><div class="kst-t"><span>' + esc(mk.nom(c.n1, c.n2)) + '</span><span class="kst-kd">' + esc(droite) + '</span></div><div class="kst-odds c' + iss.length + '">';
    iss.forEach(function (o) {
      var id = mk.k + ':' + o[0], sel = COUPON.jambes.some(function (j) { return j.cle === cle && j.k === mk.k && j.is === o[0]; }), ct = cotes[id];
      var star = pub && x.star === o[0], approx = pub && x.approx === o[0];
      h += '<div class="kst-o' + (sel ? ' sel' : '') + '" role="button" tabindex="0" aria-pressed="' + sel + '" data-sel="' + id + '"><span class="l">' + esc(o[1]) + '</span>'
        + (modeCotes ? '<input class="kst-ci" inputmode="decimal" aria-label="cote ' + esc(o[1]) + '" data-cote="' + id + '" value="' + (ct ? dec(ct) : '') + '" placeholder="cote">' : '<span class="v">' + (ct ? dec(ct) : '—') + '</span>')
        + (star ? '<span class="kst-st" title="lecture du moteur Koun">★</span>' : approx ? '<span class="kst-st faible">≈ ' + esc(x.court || 'possible') + '</span>' : '') + '</div>';
    });
    return h + '</div>' + (pub ? observe(mk.k, x, R) : '') + '</div>';
  }
  function observe(k, x, R) {
    if (k === 'dc' || /^ou/.test(k)) return '';
    if (!BILAN) return '<div class="kst-kl">Bilan sur les matchs joués : calcul en cours…</div>';
    if (k === '1n2') {
      var qs = R.v.q.length ? R.v.q : ['aucun'], parts = [], pire = 0;
      qs.forEach(function (q) { var s = BILAN.Q[q]; if (!s) return; parts.push('«\u00a0' + nq(q) + '\u00a0» : ' + s[0] + '/' + s[1] + ' justes (' + pc(s[0], s[1]) + ')'); if (s[0]) pire = Math.max(pire, s[1] / s[0]); });
      return parts.length ? '<div class="kst-kl">★ Sur les matchs joués, verdicts de Koun ' + parts.join(' · ') + (pire ? ' → cote juste ≈ ' + dec(pire) + (parts.length > 1 ? ' (la plus prudente)' : '') : '') + '</div>' : '';
    }
    var c = classe(k, x); if (!c) return '';
    if (k === 'rouge' || k === 'pen') return '<div class="kst-kl">Pas de bilan : le rouge et le penalty ne sont pas relevés dans les matchs joués.</div>';
    var s = BILAN.CL[k + '|' + c];
    if (!s) return '<div class="kst-kl">Pas encore de match joué avec cette lecture.</div>';
    return '<div class="kst-kl">' + (x.star ? '★' : '≈') + ' Sur les matchs joués' + (/^mt/.test(k) ? ' dont la mi-temps est connue' : '') + ', même lecture : ' + s[0] + '/' + s[1] + ' justes (' + pc(s[0], s[1]) + ')' + (s[0] ? ' → cote juste ≈ ' + dec(s[1] / s[0]) : '') + '</div>';
  }
  function vueBulletin() {
    var J = COUPON.jambes, h = '<div class="kst-card kst-slip" id="kstSlip">';
    if (!J.length) return h + '<div class="kst-h"><span>Coupon</span></div><div class="kst-note">Touchez une issue pour l’ajouter au coupon, puis saisissez sa cote.' + (message ? '</div><div class="kst-msg">' + esc(message) : '') + '</div></div>';
    h += '<div class="kst-h"><span>Coupon (' + J.length + ' sélection' + (J.length > 1 ? 's' : '') + ')</span><span class="kst-toggle"><button type="button" data-mode="simple" class="' + (COUPON.mode === 'simple' ? 'on' : '') + '">Simple</button><button type="button" data-mode="combine" class="' + (COUPON.mode === 'combine' ? 'on' : '') + '">Combiné</button></span></div>';
    J.forEach(function (j, n) {
      h += '<div class="kst-sr"><span><b>' + esc(j.libelle) + '</b> · ' + esc(j.marche) + (j.koun.lecture ? ' <span class="kst-stk">' + j.koun.lecture + '</span>' : '') + '<br><small>' + esc(j.match.n1 + ' – ' + j.match.n2 + (j.match.date ? ' · ' + dateCourte(j.match.date) : '')) + '</small></span>'
        + '<span class="kst-sc"><input class="kst-ci" inputmode="decimal" aria-label="cote" data-jcote="' + n + '" value="' + (j.cote ? dec(j.cote) : '') + '" placeholder="cote"><button type="button" class="kst-x" data-retirer="' + n + '" aria-label="retirer la sélection">✕</button></span></div>';
    });
    return h + '<div class="kst-tot" id="kstTot"></div><label class="kst-mise"><span id="kstMiseNom">Mise</span> <input inputmode="numeric" id="kstMise" value="' + esc(COUPON.mise) + '"> jetons</label>'
      + '<button type="button" class="kst-btn" id="kstValider">VALIDER LE COUPON · JETONS FICTIFS</button><div class="kst-msg" id="kstMsg">' + esc(message) + '</div>'
      + '<div class="kst-note">Le pari se règle tout seul quand le score réel est connu (archive, scores saisis) ; sinon, inscrivez le résultat dans le carnet.</div></div>';
  }
  // Le coupon est-il jouable ? Renvoie les montants ou la raison du refus.
  function etatCoupon() {
    var J = COUPON.jambes, mise = Math.floor(nombre(COUPON.mise) || 0), r = { ok: false, raison: '', cote: null, mise: 0, gain: 0 };
    if (!J.length) { r.raison = 'Coupon vide.'; return r; }
    if (J.some(function (j) { return !(j.cote >= 1.01); })) { r.raison = 'Saisissez une cote (au moins 1,01) pour chaque sélection.'; return r; }
    if (!(mise >= 1)) { r.raison = 'Saisissez une mise d’au moins 1 jeton.'; return r; }
    if (COUPON.mode === 'combine') {
      if (J.length < 2) { r.raison = 'Un combiné demande au moins deux sélections.'; return r; }
      var vu = {}; if (J.some(function (j) { var k = j.cle + '#' + j.k; if (vu[k]) return true; vu[k] = 1; return false; })) { r.raison = 'Un combiné ne prend qu’une issue par marché et par match.'; return r; }
      r.cote = J.reduce(function (p, j) { return p * j.cote; }, 1); r.mise = mise; r.gain = mise * r.cote;
    } else { r.mise = mise * J.length; r.gain = J.reduce(function (s, j) { return s + mise * j.cote; }, 0); }
    if (r.mise > solde() + 1e-9) { r.raison = 'Solde insuffisant (' + fr(solde()) + ' jetons).'; return r; }
    r.ok = true; return r;
  }
  function majTotaux() {
    var t = $('kstTot'), b = $('kstValider'), m = $('kstMsg'), nm = $('kstMiseNom'); if (!t) return;
    var r = etatCoupon(), simple = COUPON.mode !== 'combine';
    if (nm) nm.textContent = simple && COUPON.jambes.length > 1 ? 'Mise par pari' : 'Mise';
    t.innerHTML = '<div>' + (simple ? 'Paris' : 'Cote totale') + '<b>' + (simple ? COUPON.jambes.length : r.cote ? dec(r.cote) : '—') + '</b></div><div>Mise totale<b>' + (r.mise ? fr(r.mise) : '—') + '</b></div><div>Gain possible<b>' + (r.gain ? fr(r.gain) : '—') + '</b></div>';
    if (b) b.disabled = !r.ok;
    if (m && !message) { m.className = 'kst-msg err'; m.textContent = r.ok ? '' : r.raison; }
  }
  function jambeDe(c, k, is) {
    var mk = PAR_K[k], R = lectures(c.m, c.n1, c.n2), x = R[k] || {}, lib = (mk.issues(c.n1, c.n2).filter(function (o) { return o[0] === is; })[0] || [is, is])[1];
    var pub = c.valide, lecture = pub && x.star === is ? '★' : pub && x.approx === is ? '≈' : '';
    return { cle: cleMatch(c), match: { date: c.date, comp: c.comp, e1: c.e1, e2: c.e2, n1: c.n1, n2: c.n2, theme: c.theme }, k: k, is: is, libelle: lib, marche: mk.court === 'R1 marque' ? c.n1 + ' marque' : mk.court === 'R7 marque' ? c.n2 + ' marque' : mk.nom(c.n1, c.n2),
      cote: (COTES[cleMatch(c)] || {})[k + ':' + is] || null, koun: { lecture: lecture, tag: x.tag || (k === '1n2' ? R['1n2'].tag : ''), regle: R.v.regle, q: R.v.q, valide: pub } };
  }
  function basculer(id) {
    var c = matchCourant(); if (!c) return;
    var k = id.split(':')[0], is = id.slice(k.length + 1), cle = cleMatch(c), J = COUPON.jambes, i;
    for (i = 0; i < J.length; i++) if (J[i].cle === cle && J[i].k === k) break;
    if (i < J.length && J[i].is === is) J.splice(i, 1);
    else if (i < J.length) J[i] = jambeDe(c, k, is);
    else J.push(jambeDe(c, k, is));
    message = ''; ecrire(CLE_COUPON, COUPON); rendre();
  }
  function valider() {
    var r = etatCoupon(); if (!r.ok) { majTotaux(); return; }
    var J = COUPON.jambes, mise = Math.floor(nombre(COUPON.mise)), now = new Date().toISOString(), id = function () { return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); };
    var nets = function (j) { var o = JSON.parse(JSON.stringify(j)); delete o.res; return o; };
    if (COUPON.mode === 'combine') CARNET.paris.unshift({ id: id(), cree: now, type: 'combine', mise: mise, cote: r.cote, jambes: J.map(nets), etat: 'attente' });
    else J.slice().reverse().forEach(function (j) { CARNET.paris.unshift({ id: id(), cree: now, type: 'simple', mise: mise, cote: j.cote, jambes: [nets(j)], etat: 'attente' }); });
    var n = COUPON.mode === 'combine' ? 1 : J.length;
    sauver(); COUPON.jambes = []; ecrire(CLE_COUPON, COUPON);
    message = n + ' pari' + (n > 1 ? 's' : '') + ' ajouté' + (n > 1 ? 's' : '') + ' au carnet · ' + fr(r.mise) + ' jetons misés.';
    rendre();
  }
  function poserCote(id, v, c) {
    var x = nombre(v), cle = cleMatch(c); COTES[cle] = COTES[cle] || {};
    if (x >= 1.01 && x <= 1000) COTES[cle][id] = Math.round(x * 100) / 100; else delete COTES[cle][id];
    var cles = Object.keys(COTES); if (cles.length > 60) cles.slice(0, cles.length - 60).forEach(function (k) { delete COTES[k]; });
    ecrire(CLE_COTES, COTES);
    COUPON.jambes.forEach(function (j) { if (j.cle === cle && j.k + ':' + j.is === id) j.cote = COTES[cle][id] || null; });
    ecrire(CLE_COUPON, COUPON);
  }

  // ---------- REJEU ----------
  function vueRejeu() {
    var J = root.KOUN_JOUES || [];
    if (!BILAN) return '<div class="kst-card"><div class="kst-vide" id="kstProg">Verdicts du moteur sur les ' + J.length + ' matchs joués : calcul…</div></div>';
    var bts = RJ.marche === 'bts', recs = BILAN.recs.filter(function (r) {
      return (!RJ.lot || r.lot === RJ.lot) && (!RJ.regle || r.R.v.regle === RJ.regle) && (!RJ.q || (r.R.v.q.length ? r.R.v.q : ['aucun']).indexOf(RJ.q) >= 0) && (!RJ.verdict || r.R.v.d === RJ.verdict);
    });
    var mise = RJ.mise, cote = RJ.cote, s = DEPART, courbe = [s], ok = 0, n = recs.length, apres = BILAN.recs.filter(function (r) { return r.lot === 'apres'; }).length;
    recs.forEach(function (r) { var j = bts ? r.btsJuste : r.juste; if (j) ok++; s += j ? mise * (cote - 1) : -mise; courbe.push(s); });
    var opt = function (v, t, cur) { return '<option value="' + esc(v) + '"' + (v === cur ? ' selected' : '') + '>' + esc(t) + '</option>'; };
    var compte = function (f) { return BILAN.recs.filter(f).length; };
    var h = '<div class="kst-card"><div class="kst-h"><span>' + (bts ? 'Deux marquent' : '1N2') + ' de Koun sur les matchs joués</span><span class="kst-kd">' + n + ' match' + (n > 1 ? 's' : '') + '</span></div><div class="kst-ctrl">'
      + '<label>Marché <select data-rj="marche">' + opt('1n2', '1N2', RJ.marche) + opt('bts', 'Deux marquent', RJ.marche) + '</select></label>'
      + '<label>Mise <input data-rj="mise" inputmode="numeric" value="' + mise + '"></label><label>Cote <input data-rj="cote" inputmode="decimal" value="' + dec(cote) + '"></label>'
      + '<label>Lot <select data-rj="lot">' + opt('', 'tous (' + BILAN.recs.length + ')', RJ.lot) + Object.keys(LOTS).map(function (l) { return opt(l, LOTS[l] + ' (' + compte(function (r) { return r.lot === l; }) + ')', RJ.lot); }).join('') + '</select></label>'
      + '<label>Verdict <select data-rj="verdict">' + opt('', 'tous', RJ.verdict) + ['1', 'N', '2'].map(function (v) { return opt(v, v, RJ.verdict); }).join('') + '</select></label>'
      + '<label>Règle <select data-rj="regle">' + opt('', 'toutes', RJ.regle) + Object.keys(BILAN.RG).sort(function (a, b) { return BILAN.RG[b][1] - BILAN.RG[a][1]; }).map(function (g) { return opt(g, nr(g) + ' (' + BILAN.RG[g][1] + ')', RJ.regle); }).join('') + '</select></label>'
      + '<label>Qualificatif <select data-rj="q">' + opt('', 'tous', RJ.q) + Object.keys(BILAN.Q).map(function (q) { return opt(q, nq(q) + ' (' + BILAN.Q[q][1] + ')', RJ.q); }).join('') + '</select></label></div>';
    if (!n) return h + '<div class="kst-vide">Aucun match joué avec ces filtres' + (RJ.lot === 'apres' ? ' : aucun match n’a encore été joué depuis le dernier changement des règles du verdict.' : '.') + '</div></div>' + alerte(apres);
    var fin = courbe[courbe.length - 1], rend = 100 * (fin - DEPART) / (mise * n);
    h += '<div class="kst-kpis"><div class="kst-kpi"><span>Lectures justes</span><b>' + ok + '/' + n + '</b><i>' + dec(100 * ok / n, 1) + ' %</i></div><div class="kst-kpi"><span>Solde final</span><b>' + fr(fin) + '</b><i>départ ' + fr(DEPART) + ' · mises ' + fr(mise * n) + '</i></div>'
      + '<div class="kst-kpi"><span>Rendement</span><b>' + (rend > 0 ? '+' : '') + dec(rend, 1) + ' %</b><i>à la cote ' + dec(cote) + '</i></div><div class="kst-kpi"><span>Rentable à partir de la cote</span><b>' + (ok ? dec(Math.floor(100 * n / ok + 1e-9) / 100 + 0.01) : '—') + '</b><i>' + (ok ? 'au-dessus de\u00a0' + dec(n / ok, 3) + ' (' + n + '\u00a0÷\u00a0' + ok + ')' : 'aucune lecture juste') + '</i></div></div></div>';
    h += '<div class="kst-card"><div class="kst-h"><span>Solde fictif, match après match</span><span class="kst-kd">min ' + fr(Math.min.apply(null, courbe)) + ' · max ' + fr(Math.max.apply(null, courbe)) + '</span></div>' + courbeSvg(courbe, recs, bts) + '<div class="kst-note">Touchez la courbe pour voir le match.</div></div>';
    var moy = ok / n;
    if (bts) {
      var L = {}; recs.forEach(function (r) { aj(L, r.R.bts.star === 'oui' ? 'Oui' : 'Non', r.btsJuste); });
      h += '<div class="kst-card"><div class="kst-h"><span>Par lecture</span></div>' + barres(L, ['Oui', 'Non'].filter(function (k) { return L[k]; }), function (k) { return 'Koun : ' + k; }, moy) + '</div>';
    } else {
      var Q = {}, V = {}, RG = {};
      recs.forEach(function (r) { aj(V, r.R.v.d, r.juste); aj(RG, r.R.v.regle, r.juste); (r.R.v.q.length ? r.R.v.q : ['aucun']).forEach(function (q) { aj(Q, q, r.juste); }); });
      var oq = Object.keys(Q).sort(function (a, b) { return Q[b][0] / Q[b][1] - Q[a][0] / Q[a][1]; }), org = Object.keys(RG).sort(function (a, b) { return RG[b][1] - RG[a][1]; }).slice(0, 8);
      h += '<div class="kst-card"><div class="kst-h"><span>Par qualificatif</span></div>' + barres(Q, oq, nq, moy) + '<div class="kst-note">« cote » = cote juste : au-dessus, le pari rapporte sur ces matchs. Un match peut porter plusieurs qualificatifs.</div></div>';
      h += '<div class="kst-card"><div class="kst-h"><span>Par verdict</span></div><div class="kst-chips">' + ['1', 'N', '2'].filter(function (v) { return V[v]; }).map(function (v) { return '<span class="kst-ch">' + v + ' · <b>' + V[v][0] + '/' + V[v][1] + '</b> · ' + pc(V[v][0], V[v][1]) + '</span>'; }).join('') + '</div>'
        + '<div class="kst-h" style="margin-top:10px"><span>Par règle du verdict</span><span class="kst-kd">' + (org.length < Object.keys(RG).length ? 'les 8 plus fréquentes' : '') + '</span></div>' + barres(RG, org, nr, moy) + '</div>';
    }
    return h + alerte(apres);
  }
  function alerte(apres) {
    return '<div class="kst-alerte">⚠ Les règles du verdict ont été réglées sur ces matchs joués : ce rendement est optimiste. '
      + (apres ? apres + ' match' + (apres > 1 ? 's ont' : ' a') + ' été joué' + (apres > 1 ? 's' : '') + ' depuis le dernier changement des règles : le lot « après » est le seul test honnête.' : 'Aucun match n’a encore été joué depuis le dernier changement des règles du verdict.')
      + ' Cote supposée : l’archive n’a pas les cotes réelles.</div>';
  }
  function barres(o, ordre, nom, moy) {
    return '<div class="kst-br hd"><span></span><span>trait : moyenne ' + dec(100 * moy, 1) + ' %</span><span class="kst-bv">justes</span><span class="kst-bc">cote</span></div>' + ordre.map(function (k) {
      var a = o[k][0], b = o[k][1];
      return '<div class="kst-br"><span class="kst-bl" title="' + esc(nom(k)) + '">' + esc(nom(k)) + '</span><span class="kst-bt"><i style="width:' + (100 * a / b).toFixed(1) + '%"></i><em style="left:' + (100 * moy).toFixed(1) + '%"></em></span>'
        + '<span class="kst-bv">' + a + '/' + b + ' · ' + pc(a, b) + '</span><span class="kst-bc">' + (a ? dec(b / a) : '—') + '</span></div>';
    }).join('');
  }
  var COURBE = null;
  function courbeSvg(courbe, recs, bts) {
    var W = 360, H = 130, PX = 40, PY = 10, n = courbe.length - 1, mn = Math.min.apply(null, courbe), mx = Math.max.apply(null, courbe);
    var pas = [100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000].filter(function (p) { return (mx - mn) / p <= 5; })[0] || 100000;
    var y0 = Math.floor(Math.min(mn, DEPART) / pas) * pas, y1 = Math.ceil(Math.max(mx, DEPART) / pas) * pas; if (y1 === y0) y1 = y0 + pas;
    var x = function (i) { return PX + (W - PX - 10) * (n ? i / n : 0); }, y = function (v) { return PY + (H - 2 * PY) * (1 - (v - y0) / (y1 - y0)); }, g = '';
    for (var v = y0; v <= y1 + 1e-9; v += pas) g += '<line x1="' + PX + '" x2="' + (W - 10) + '" y1="' + y(v).toFixed(1) + '" y2="' + y(v).toFixed(1) + '" stroke="' + (v === DEPART ? '#3a7ea6' : '#164967') + '" stroke-width="1"' + (v === DEPART ? ' stroke-dasharray="3 3"' : '') + '/><text x="' + (PX - 4) + '" y="' + (y(v) + 3).toFixed(1) + '" text-anchor="end" class="kst-ax">' + fr(v) + '</text>';
    var pts = courbe.map(function (v, i) { return x(i).toFixed(1) + ',' + y(v).toFixed(1); }).join(' '), f = courbe[n];
    COURBE = { courbe: courbe, recs: recs, bts: bts, x: x, y: y, W: W, n: n, PX: PX };
    return '<div class="kst-chart" id="kstChart"><svg viewBox="0 0 ' + W + ' ' + (H + 14) + '" role="img" aria-label="Solde fictif après chaque match joué">' + g
      + '<line id="kstCross" x1="0" x2="0" y1="' + PY + '" y2="' + (H - PY) + '" stroke="#56ddff" stroke-width="1" visibility="hidden"/>'
      + '<polyline points="' + pts + '" fill="none" stroke="#19bce9" stroke-width="2" stroke-linejoin="round"/><circle id="kstPt" r="4" fill="#19bce9" stroke="#061a2a" stroke-width="2" cx="' + x(n).toFixed(1) + '" cy="' + y(f).toFixed(1) + '"/>'
      + '<text x="' + (x(n) - 6).toFixed(1) + '" y="' + (y(f) - 8).toFixed(1) + '" text-anchor="end" class="kst-dl">' + fr(f) + '</text>'
      + '<text x="' + PX + '" y="' + (H + 10) + '" class="kst-ax">match 1</text><text x="' + (W - 10) + '" y="' + (H + 10) + '" text-anchor="end" class="kst-ax">match ' + n + '</text></svg><div class="kst-tip" id="kstTip"></div></div>';
  }
  function brancherCourbe() {
    var ch = $('kstChart'); if (!ch || !COURBE) return;
    var svg = ch.querySelector('svg'), tip = $('kstTip'), cr = $('kstCross'), pt = $('kstPt'), C = COURBE;
    function montrer(ev) {
      var r = svg.getBoundingClientRect(), vx = (ev.clientX - r.left) / r.width * C.W, i = Math.round((vx - C.PX) / (C.W - C.PX - 10) * C.n);
      i = Math.max(1, Math.min(C.n, i)); var m = C.recs[i - 1], s = C.courbe[i], j = C.bts ? m.btsJuste : m.juste;
      cr.setAttribute('x1', C.x(i)); cr.setAttribute('x2', C.x(i)); cr.setAttribute('visibility', 'visible'); pt.setAttribute('cx', C.x(i)); pt.setAttribute('cy', C.y(s));
      tip.innerHTML = '<b>' + i + ' · ' + esc(m.nom) + '</b><br>' + (m.date ? esc(dateCourte(m.date)) + ' · ' : '') + 'thème ' + esc(m.theme) + '<br>Koun : ' + (C.bts ? 'deux marquent ' + (m.R.bts.star === 'oui' ? 'Oui' : 'Non') : esc(m.R.v.d) + ' (' + esc(nr(m.R.v.regle)) + ')')
        + ' · score ' + m.sc.join('-') + ' ' + (j ? '✓' : '✗') + '<br>solde ' + fr(s);
      tip.style.display = 'block'; var px = C.x(i) / C.W * r.width; tip.style.left = Math.max(0, Math.min(r.width - tip.offsetWidth, px - tip.offsetWidth / 2)) + 'px';
    }
    function cacher() { tip.style.display = 'none'; cr.setAttribute('visibility', 'hidden'); var n = C.n; pt.setAttribute('cx', C.x(n)); pt.setAttribute('cy', C.y(C.courbe[n])); }
    svg.addEventListener('pointermove', montrer); svg.addEventListener('pointerdown', montrer); svg.addEventListener('pointerleave', cacher);
  }

  // ---------- CARNET ----------
  function vueCarnet() {
    var P = CARNET.paris, regles = P.filter(function (p) { return p.etat === 'gagne' || p.etat === 'perdu'; }), att = P.filter(function (p) { return p.etat === 'attente'; });
    var mises = regles.reduce(function (s, p) { return s + p.mise; }, 0), retours = regles.reduce(function (s, p) { return s + (p.etat === 'gagne' ? p.mise * p.cote : 0); }, 0), gagnes = regles.filter(function (p) { return p.etat === 'gagne'; }).length;
    var h = '<div class="kst-card"><div class="kst-h"><span>Mes paris</span><span class="kst-kd">' + regles.length + ' réglé' + (regles.length > 1 ? 's' : '') + ' · ' + att.length + ' en attente' + (att.length ? ' (' + fr(att.reduce(function (s, p) { return s + p.mise; }, 0)) + ')' : '') + '</span></div>'
      + '<div class="kst-kpis k3"><div class="kst-kpi"><span>Mises réglées</span><b>' + fr(mises) + '</b></div><div class="kst-kpi"><span>Retours</span><b>' + fr(retours) + '</b></div><div class="kst-kpi"><span>Bilan</span><b>' + sig(retours - mises) + '</b><i>' + gagnes + '/' + regles.length + ' gagnés</i></div></div>';
    if (!P.length) return h + '<div class="kst-vide">Aucun pari pour l’instant : validez un coupon (onglet Coupon).</div></div>';
    h += '<div class="kst-filt">' + [['tous', 'Tous'], ['gagne', 'Gagnés'], ['perdu', 'Perdus'], ['attente', 'En attente']].map(function (f) { return '<button type="button" data-filtre="' + f[0] + '" class="' + (filtre === f[0] ? 'on' : '') + '">' + f[1] + '</button>'; }).join('') + '</div>';
    var liste = P.filter(function (p) { return filtre === 'tous' || p.etat === filtre; });
    h += liste.length ? liste.map(lignePari).join('') : '<div class="kst-vide">Aucun pari dans ce filtre.</div>';
    h += '</div>' + bilanCarnet(P) + '<div class="kst-card"><div class="kst-h"><span>Remettre le jeu à zéro</span></div><div class="kst-note">Efface tous les paris du carnet et rend ' + fr(DEPART) + ' jetons.</div>'
      + '<div style="margin-top:7px;display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="kst-btn2 rouge" data-raz="1">' + (raz ? 'Confirmer l’effacement' : 'Remettre à zéro') + '</button>' + (raz ? '<button type="button" class="kst-btn2" data-raz="0">Annuler</button>' : '') + '</div></div>';
    return h;
  }
  function lignePari(p) {
    var j0 = p.jambes[0], m = j0.match, badge, act = '', cmb = p.type === 'combine';
    if (p.etat === 'gagne') badge = '<span class="kst-rs ok">✓ ' + (cmb ? '' : j0.res && j0.res.sc ? j0.res.sc.join('-') + ' · ' : '') + sig(p.mise * p.cote - p.mise) + '</span>';
    else if (p.etat === 'perdu') badge = '<span class="kst-rs ko">✗ ' + (cmb ? '' : j0.res && j0.res.sc ? j0.res.sc.join('-') + ' · ' : '') + '−' + fr(p.mise) + '</span>';
    else if (p.etat === 'rembourse') badge = '<span class="kst-rs rb">retiré · rendu</span>';
    else badge = '<span class="kst-rs at">⏳ en attente</span>';
    var jambe = function (j) {
      var r = j.res, st = r ? (r.ok ? ' <span class="kst-rs ok">✓</span>' : ' <span class="kst-rs ko">✗</span>') : '';
      var kt = j.koun && j.koun.valide && j.koun.tag ? 'Koun : ' + j.koun.tag + (j.k === '1n2' ? ' · ' + nr(j.koun.regle) + (j.koun.q && j.koun.q.length ? ' · ' + j.koun.q.map(nq).join(', ') : '') : '') : '';
      return esc(j.libelle) + ' · ' + esc(j.marche) + (j.koun && j.koun.lecture ? ' <span class="kst-stk">' + j.koun.lecture + '</span>' : '')
        + (kt ? '<br><span class="kst-pk">' + esc(kt) + '</span>' : '') + (cmb ? ' @' + dec(j.cote) + st : '');
    };
    var corpsP = cmb ? '<b>Combiné (' + p.jambes.length + ')</b>' + p.jambes.map(function (j) { return '<div class="kst-leg">' + esc(j.match.n1 + ' – ' + j.match.n2) + ' : ' + jambe(j) + '</div>'; }).join('')
      : '<b>' + esc(m.n1 + ' – ' + m.n2) + '</b><br>' + jambe(j0);
    if (p.etat === 'attente') {
      var manque = besoins(p);
      act = '<div class="kst-act">' + (manque ? '<button type="button" class="kst-btn2" data-inscrire="' + p.id + '">Inscrire le résultat</button>' : '') + '<button type="button" class="kst-btn2 rouge" data-rembourser="' + p.id + '">Retirer (rendre la mise)</button></div>';
      if (ouvert[p.id] && manque) act += formulaire(p, manque);
    }
    return '<div class="kst-pr"><div class="kst-pd">' + esc(m.date ? m.date.slice(8, 10) + '/' + m.date.slice(5, 7) : '—') + '<br><span>' + esc(m.comp || '') + '</span></div><div class="kst-pm">' + corpsP + '</div>'
      + '<div class="kst-po">' + dec(p.cote) + ' · ' + fr(p.mise) + '<br>' + badge + '</div>' + act + '</div>';
  }
  // Ce qu'il manque pour régler un pari, match par match : score, mi-temps, rouge, penalty.
  function besoins(p) {
    var out = {}, n = 0;
    p.jambes.forEach(function (j) {
      if (j.res) return;
      var F = faits(j.match), cle = cleMatch(j.match), b = out[cle] || { match: j.match, sc: false, mt: false, rouge: false, pen: false };
      if (!F.sc) b.sc = true; if (/^mt/.test(j.k) && !F.mt) b.mt = true; if (j.k === 'rouge' && F.rouge == null) b.rouge = true; if (j.k === 'pen' && F.pen == null) b.pen = true;
      if (b.sc || b.mt || b.rouge || b.pen) { out[cle] = b; n++; }
    });
    return n ? out : null;
  }
  function formulaire(p, manque) {
    return Object.keys(manque).map(function (cle) {
      var b = manque[cle], S = RESULTATS[cle] || {}, id = p.id + '|' + cle, v = function (a, i) { return a ? a[i] : ''; };
      var oui = function (nom, val) { return '<label>' + nom + ' <select data-f="' + nom.toLowerCase() + '"><option value="">?</option><option value="oui"' + (val === true ? ' selected' : '') + '>Oui</option><option value="non"' + (val === false ? ' selected' : '') + '>Non</option></select></label>'; };
      return '<div class="kst-form" data-form="' + esc(id) + '"><b>' + esc(b.match.n1 + ' – ' + b.match.n2) + '</b>'
        + (b.sc ? '<label>Score <input data-f="s1" inputmode="numeric" value="' + v(S.sc, 0) + '"> – <input data-f="s2" inputmode="numeric" value="' + v(S.sc, 1) + '"></label>' : '')
        + (b.mt ? '<label>Mi-temps <input data-f="h1" inputmode="numeric" value="' + v(S.mt, 0) + '"> – <input data-f="h2" inputmode="numeric" value="' + v(S.mt, 1) + '"></label>' : '')
        + (b.rouge ? oui('Rouge', S.rouge) : '') + (b.pen ? oui('Penalty', S.pen) : '')
        + '<button type="button" class="kst-btn2" data-enregistrer="' + esc(id) + '">Enregistrer</button></div>';
    }).join('');
  }
  function enregistrer(id) {
    var f = null; [].forEach.call(corps.querySelectorAll('[data-form]'), function (x) { if (x.getAttribute('data-form') === id) f = x; }); if (!f) return;
    var cle = id.slice(id.indexOf('|') + 1), S = RESULTATS[cle] || {}, val = function (n) { var e = f.querySelector('[data-f="' + n + '"]'); return e ? e.value.trim() : null; }, ent = function (t) { return /^\d{1,2}$/.test(t) ? +t : null; };
    var s1 = ent(val('s1')), s2 = ent(val('s2')), h1 = ent(val('h1')), h2 = ent(val('h2')), r = val('rouge'), pn = val('penalty');
    if (val('s1') !== null) { if (s1 === null || s2 === null) { alerteForm(f, 'Score : deux nombres entiers.'); return; } S.sc = [s1, s2]; }
    if (val('h1') !== null) { if (h1 === null || h2 === null) { alerteForm(f, 'Mi-temps : deux nombres entiers.'); return; } S.mt = [h1, h2]; }
    var sc = S.sc || faits(matchDeCle(cle)).sc;
    if (S.mt && sc && (S.mt[0] > sc[0] || S.mt[1] > sc[1])) { alerteForm(f, 'La mi-temps ne peut pas dépasser le score final.'); return; }
    if (r) S.rouge = r === 'oui'; if (pn) S.pen = pn === 'oui';
    S.le = new Date().toISOString(); RESULTATS[cle] = S; ecrire(CLE_RES, RESULTATS);
    delete ouvert[id.slice(0, id.indexOf('|'))]; rendre();
  }
  function matchDeCle(cle) { var a = cle.split('|'); return { date: a[0], e1: a[1], e2: a[2], theme: a[3] }; }
  function alerteForm(f, t) { var e = f.querySelector('.kst-msg'); if (!e) { e = d.createElement('div'); e.className = 'kst-msg err'; f.appendChild(e); } e.textContent = t; }
  function bilanCarnet(P) {
    var regles = P.filter(function (p) { return p.etat === 'gagne' || p.etat === 'perdu'; }); if (!regles.length) return '';
    var M = {}, C = {}, RG = {}, K = {};
    regles.forEach(function (p) {
      var g = p.etat === 'gagne';
      if (p.type === 'combine') { aj(M, 'Combiné', g); return; }
      var j = p.jambes[0]; aj(M, (PAR_K[j.k] || {}).court || j.k, g); aj(C, j.match.comp || 'sans compétition', g);
      if (j.k === '1n2' && j.koun && j.koun.valide) aj(RG, nr(j.koun.regle), g);
      aj(K, j.koun && j.koun.lecture === '★' ? 'avec la ★ de Koun' : j.koun && j.koun.lecture === '≈' ? 'sur un ≈ de Koun' : 'sans lecture de Koun', g);
    });
    var puces = function (o) { return Object.keys(o).map(function (k) { return '<span class="kst-ch">' + esc(k) + ' <b>' + o[k][0] + '/' + o[k][1] + '</b></span>'; }).join('') || '<span class="kst-kd">—</span>'; };
    return '<div class="kst-card"><div class="kst-h"><span>Bilan</span><span class="kst-kd">gagnés / réglés</span></div>'
      + '<div class="kst-sh">Suivre Koun ou non (paris simples)</div><div class="kst-chips">' + puces(K) + '</div>'
      + '<div class="kst-sh">Par marché</div><div class="kst-chips">' + puces(M) + '</div><div class="kst-sh">Par compétition (paris simples)</div><div class="kst-chips">' + puces(C) + '</div>'
      + '<div class="kst-sh">Par règle de Koun (paris 1N2 simples)</div><div class="kst-chips">' + puces(RG) + '</div></div>';
  }

  // ---------- événements ----------
  function relancer(e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.target.click(); } }
  corps.addEventListener('keydown', function (e) { if (e.target.classList && e.target.classList.contains('kst-o')) relancer(e); });
  corps.addEventListener('click', function (e) {
    var t = e.target, b = t.closest ? t.closest('[data-onglet],[data-groupe],[data-cotes],[data-sel],[data-mode],[data-retirer],[data-filtre],[data-inscrire],[data-rembourser],[data-enregistrer],[data-raz],#kstValider') : null;
    if (!b || t.tagName === 'INPUT' || t.tagName === 'SELECT') return;
    if (b.hasAttribute('data-onglet')) { onglet = b.getAttribute('data-onglet'); ecrire(CLE_ONGLET, onglet); message = ''; raz = false; rendre(); return; }
    if (b.hasAttribute('data-groupe')) { groupe = b.getAttribute('data-groupe'); rendre(); return; }
    if (b.hasAttribute('data-cotes')) { modeCotes = !modeCotes; rendre(); return; }
    if (b.hasAttribute('data-sel')) { if (!modeCotes || t === b || !t.closest('.kst-ci')) basculer(b.getAttribute('data-sel')); return; }
    if (b.hasAttribute('data-mode')) { COUPON.mode = b.getAttribute('data-mode'); ecrire(CLE_COUPON, COUPON); message = ''; rendre(); return; }
    if (b.hasAttribute('data-retirer')) { COUPON.jambes.splice(+b.getAttribute('data-retirer'), 1); ecrire(CLE_COUPON, COUPON); message = ''; rendre(); return; }
    if (b.id === 'kstValider') { valider(); return; }
    if (b.hasAttribute('data-filtre')) { filtre = b.getAttribute('data-filtre'); rendre(); return; }
    if (b.hasAttribute('data-inscrire')) { var i = b.getAttribute('data-inscrire'); ouvert[i] = !ouvert[i]; rendre(); return; }
    if (b.hasAttribute('data-rembourser')) { CARNET.paris.forEach(function (p) { if (p.id === b.getAttribute('data-rembourser') && p.etat === 'attente') { p.etat = 'rembourse'; p.regleLe = new Date().toISOString(); } }); sauver(); rendre(); return; }
    if (b.hasAttribute('data-enregistrer')) { enregistrer(b.getAttribute('data-enregistrer')); return; }
    if (b.hasAttribute('data-raz')) {
      if (b.getAttribute('data-raz') === '0') { raz = false; rendre(); return; }
      if (!raz) { raz = true; rendre(); return; }
      CARNET = { paris: [] }; sauver(); RESULTATS = {}; ecrire(CLE_RES, RESULTATS); raz = false; filtre = 'tous'; rendre(); return;
    }
  });
  corps.addEventListener('input', function (e) {
    var t = e.target, c;
    if (t.hasAttribute('data-cote') && (c = matchCourant())) { poserCote(t.getAttribute('data-cote'), t.value, c); majCoteAffichee(t.getAttribute('data-cote')); message = ''; majTotaux(); return; }
    if (t.hasAttribute('data-jcote')) {
      var j = COUPON.jambes[+t.getAttribute('data-jcote')], x = nombre(t.value); if (!j) return;
      j.cote = x >= 1.01 && x <= 1000 ? Math.round(x * 100) / 100 : null;
      COTES[j.cle] = COTES[j.cle] || {}; if (j.cote) COTES[j.cle][j.k + ':' + j.is] = j.cote; else delete COTES[j.cle][j.k + ':' + j.is];
      ecrire(CLE_COTES, COTES); ecrire(CLE_COUPON, COUPON); majCoteAffichee(j.k + ':' + j.is); message = ''; majTotaux(); return;
    }
    if (t.id === 'kstMise') { COUPON.mise = t.value; ecrire(CLE_COUPON, COUPON); message = ''; majTotaux(); return; }
  });
  // la cote affichée sur l'issue suit la cote saisie dans le coupon (sans redessiner : le champ garde la main)
  function majCoteAffichee(id) {
    var c = matchCourant(), ct = c && (COTES[cleMatch(c)] || {})[id];
    [].forEach.call(corps.querySelectorAll('[data-sel]'), function (x) { if (x.getAttribute('data-sel') !== id) return; var v = x.querySelector('.v'); if (v) v.textContent = ct ? dec(ct) : '—'; });
  }
  corps.addEventListener('change', function (e) {
    var t = e.target, k = t.getAttribute('data-rj'); if (!k) return;
    if (k === 'mise') { var m = Math.floor(nombre(t.value) || 0); RJ.mise = m >= 1 ? m : 100; }
    else if (k === 'cote') { var c = nombre(t.value); RJ.cote = c >= 1.01 && c <= 100 ? Math.round(c * 100) / 100 : 1.8; }
    else RJ[k] = t.value;
    rendre();
  });

  // Le coupon suit le match calculé : la page redessine le panneau Koun et le surveillant à chaque calcul.
  var tRendu = null;
  function plusTard() { clearTimeout(tRendu); tRendu = setTimeout(function () { if (estOuvert() && onglet === 'coupon' && !(d.activeElement && corps.contains(d.activeElement) && d.activeElement.tagName === 'INPUT')) rendre(); }, 120); }
  if (root.MutationObserver) ['kounVerdictPanel', 'kounSurvBadge'].forEach(function (i) { var x = $(i); if (x) new MutationObserver(plusTard).observe(x, { childList: true, subtree: true, characterData: true }); });

  root.kounStatistiques = { ouvrir: ouvrir, fermer: fermer, rendre: rendre, bilan: function () { return BILAN; }, calculer: calculerBilan, lectures: lectures, regler: regler, faits: faits, solde: solde, carnet: function () { return CARNET; } };
})(window);
