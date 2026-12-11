/* koun — le surveillant dans la page MILLIONS (millions/1.html, le fichier 1).
   Propriétaire, 2026-12-04 : « On travaille sur le présent et le passé, pas le futur ; en plus, ajoute le surveillant au fichier 1 ».
   Le surveillant est celui de koun.html (moteur4/surveillant.js, recopié juste avant ce module). Il est séparé du moteur : il ne calcule aucun verdict et ne
   corrige rien. Il vérifie les consignes du propriétaire, étape par étape, sur le thème que la page vient de calculer :
   - étapes 1 à 8 : thème, pôles, blocages, verdict et ses lignes (les mêmes contrôles que dans koun.html) ;
   - étape 9 (S10) : ce que la page MILLIONS affiche (verdict final 1N2, panneau du moteur Koun, validation FI-5) est ce que le moteur calcule ;
   - étape 10 : le score réel du match, s'il est dans l'archive (même thème, mêmes équipes, même date). On juge sur le passé et le présent seulement (S13) :
     un match à venir n'a pas de score et ne compte dans aucune mesure.
   Panneau « 🛡 SURVEILLANT » sous le panneau du moteur Koun : badge (✔ aucune erreur, ✖ erreurs, ⚠ à trancher), le point où le moteur dérape, puis le
   détail (dérapages, duel, étapes du verdict, consignes étape par étape). Il est recalculé à chaque calcul de la page (fin de renderVerdicts) et quand un
   score est saisi ou effacé dans l'archive. Les équipes et la date sont celles du calcul (window.MILLIONS.last), comme le verdict affiché.
   Recopié dans 1.html par outils/millions_surveillant.py, entre les marqueurs KOUN-SURVEILLANT : ne rien modifier dans 1.html. */
(function (root) {
  'use strict';
  var d = root.document, S = root.KOUN_SURVEILLANT, K = root.KOUN_NOYAU, ET = { ok: '✔', erreur: '✖', atrancher: '⚠', na: '—' }, dernier = null, t0 = null;
  function $(i) { return d.getElementById(i); }
  function esc(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function texte(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : undefined; }
  function auj() { var x = new Date(); return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }

  // Ce que la page affiche, ligne par ligne, sous les clés de la consigne S10 pour MILLIONS (LIGNES_MILLIONS du surveillant).
  // Les lignes du panneau Koun portent un attribut data-l (millions/pont-koun.js) ; une ligne absente n'est pas comparée, sauf la confirmation (absente = « »).
  function affiche() {
    var P = $('kounVerdictPanel'), q = function (k) { return P ? P.querySelector('[data-l="' + k + '"]') : null; }, A = {}, x;
    if ((x = texte($('v1n2'))) !== undefined) A.v1n2 = x;
    if ((x = texte($('mainPred'))) !== undefined) A.pred = x;
    if ((x = texte($('vGoals'))) !== undefined) A.buts = x; // carte « 2,5 BUTS » (2026-12-06)
    if ((x = texte($('detailGoalsCalc'))) !== undefined) A.butscalc = x;
    if ((x = texte($('vBtts'))) !== undefined) A.btts = x; // carte « BTTS » (2026-12-11)
    if ((x = texte($('detailBttsCalc'))) !== undefined) A.bttscalc = x;
    if (q('k1n2')) {
      ['k1n2', 'libelle', 'poles', 'etape', 'raison', 'fi5', 'marque1', 'marque7', 'nulconf'].forEach(function (k) { var v = texte(q(k)); if (v !== undefined) A[k] = v; });
      A.conf = texte(q('conf')) || '';
      var ol = q('trace'); if (ol) A.trace = [].map.call(ol.querySelectorAll('li'), texte).join(' | ');
    }
    return A;
  }

  // Le score réel : seulement celui du match lui-même (même thème, mêmes équipes, même date), comme dans koun.html ; jamais celui d'un autre match du même thème.
  function match(m, e1, e2, date) {
    var t = m.join('-'), A = root.KOUN_ARC || [], SA = root.KOUN_SAI ? root.KOUN_SAI() : {}, r = null;
    A.forEach(function (l) {
      l.m.forEach(function (x) {
        if (x[4] !== t || x[2] !== e1 || x[3] !== e2 || (date && x[0] !== date)) return;
        var v = SA[x.slice(0, 5).join('|')], sc = v && !v.edit && v.score ? v.score : x[5];
        r = { date: x[0], score: sc || null };
      });
    });
    return r;
  }

  function attente(msg) {
    var b = $('kounSurvBadge'); if (!b) return;
    b.className = 'ks-badge'; b.textContent = '…';
    $('kounSurvSous').textContent = msg; $('kounSurvTheme').textContent = ''; $('kounSurvCorps').innerHTML = '';
  }

  function rendre(R, m, e1, e2, date) {
    var n1 = e1 || 'Équipe 1', n2 = e2 || 'Équipe 2', b = $('kounSurvBadge'), pr = R.premier, ids = [];
    var n = R.resultats.filter(function (r) { return r.etat !== 'na'; }).length;
    R.derapages.forEach(function (x) { if (ids.indexOf(x.id) < 0) ids.push(x.id); });
    b.className = 'ks-badge ' + (R.erreurs ? 'ks-x' : R.aTrancher ? 'ks-w' : 'ks-o');
    b.textContent = R.erreurs ? '✖ ' + R.erreurs + ' erreur' + (R.erreurs > 1 ? 's' : '') : R.aTrancher ? '⚠ ' + R.aTrancher + ' à trancher' : '✔ Aucune erreur';
    // le point où le moteur dérape (propriétaire, 2026-11-29 : « le surveillant doit dire ce que le moteur ne respecte pas, le point où il dérape »)
    $('kounSurvSous').textContent = pr ? 'Le moteur ne respecte pas ' + ids.join(', ') + ' · il dérape : ' + pr.point
      : n + ' consignes contrôlées sur ce thème, toutes respectées · verdict posé à l’étape « ' + S.REGLES[R.decidePar] + ' »';
    $('kounSurvTheme').textContent = 'Thème contrôlé : ' + m.join('-') + ' · ' + n1 + ' – ' + n2 + ' · ' + (date || 'sans date');
    var nm = function (r) { return r === '1' ? 'victoire de ' + n1 + ' (R1)' : r === '2' ? 'victoire de ' + n2 + ' (R7)' : 'égalité'; };
    var h = R.derapages.length ? '<p class="ks-s"><b>Ce que le moteur ne respecte pas, et où il dérape</b></p>' + R.derapages.map(function (x) {
      return '<div class="ks-d ks-e-' + x.etat + '"><i>' + ET[x.etat] + '</i> <b>' + x.id + '</b> ' + esc(x.mots)
        + '<div><span class="ks-m">la consigne :</span> ' + esc(x.regle) + '</div><div><span class="ks-m">le moteur :</span> ' + esc(x.texte) + '</div>'
        + '<div><span class="ks-m">il dérape :</span> <b>' + esc(x.point) + '</b></div></div>';
    }).join('') : '<p class="ks-s">✔ <b>Le moteur respecte toutes les consignes contrôlées sur ce thème.</b></p>';
    // le duel de R1 et R7 (propriétaire, 2026-11-29) : son type, son approche, et pour le même front ce que dit la vérification
    if (R.duel) h += '<p class="ks-s"><b>Le duel : type ' + R.duel.type + ' — ' + esc(R.duel.approche) + '</b><br><span class="ks-m">' + esc(R.duel.texte)
      + (R.duel.verification ? ' · la vérification donne ' + esc(nm(R.duel.verification.resultat))
        + (R.duel.verification.confirme ? ' : elle confirme le verdict ✔' : ' : elle ne confirme pas le verdict ⚠') : '') + '</span></p>';
    h += '<p class="ks-s"><b>Étapes du verdict pour ce thème</b> <span class="ks-m">dans l’ordre ; la dernière qui pose une décision l’emporte</span></p><ol class="ks-t">'
      + R.trace.map(function (x) {
        return '<li>' + esc(x.nom) + (x.qualificatif ? '' : ' → ' + esc(nm(x.resultat))
          + (x.avant && x.avant !== x.resultat ? ' <span class="ks-m">(remplace : ' + esc(nm(x.avant)) + ')</span>' : x.avant ? ' <span class="ks-m">(même décision, nouvelle raison)</span>' : ''))
          + x.derapages.map(function (y) { return ' <b class="ks-e-' + y.etat + '">' + ET[y.etat] + ' ' + y.id + ' : il dérape ici</b>'; }).join('') + '</li>';
      }).join('') + '</ol>';
    h += '<p class="ks-s"><b>Consignes, étape par étape</b> <span class="ks-m">✔ respectée · ✖ erreur · ⚠ à trancher par vous · — sans objet ici</span></p>';
    S.ETAPES.forEach(function (E) {
      var L = R.resultats.filter(function (r) { return r.etape === E.id; });
      h += '<div class="ks-et"><b>Étape ' + E.id + ' — ' + esc(E.nom) + '</b> <span class="ks-m">' + esc(E.texte) + '</span>' + (L.length ? L.map(function (r) {
        return '<div class="ks-c ks-e-' + r.etat + '"><i>' + ET[r.etat] + '</i> <b>' + r.id + '</b> ' + esc(r.mots) + ' — ' + esc(r.regle)
          + (r.etat === 'na' && r.ou === 'archive' ? ' <span class="ks-m">(contrôlée sur toute l’archive par l’outil du surveillant)</span>' : '')
          + (r.details.length ? '<ul>' + r.details.slice(0, 4).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') + '</div>';
      }).join('') : '<div class="ks-c ks-e-na">aucune consigne pour l’instant : à vous de dire sur quoi le surveillant veille ici</div>') + '</div>';
    });
    $('kounSurvCorps').innerHTML = h;
  }

  function maj() {
    if (!$('kounSurvBadge')) return null;
    if (!S || !K || !root.KOUN4) { attente('Surveillant indisponible : le moteur Koun n’est pas dans la page.'); return null; }
    var last = root.MILLIONS && root.MILLIONS.last;
    if (!last || !last.theme) { attente('En attente du thème.'); return null; }
    var t = last.theme, m = [1, 2, 3, 4].map(function (h) { return K.numero(t[h]); });
    if (m.some(function (x) { return !(x >= 1 && x <= 16); })) { attente('Mères inconnues du moteur Koun : le surveillant ne peut pas contrôler ce thème.'); return null; }
    var info = last.information4D || {}, e1 = String(info.home || '').trim(), e2 = String(info.away || '').trim(), date = String(info.date || '').trim();
    var R = S.controler(m, { page: { vue: 'millions', affiche: affiche(), e1: e1, e2: e2, date: date }, match: match(m, e1, e2, date), aujourdhui: auj() });
    rendre(R, m, e1, e2, date);
    dernier = { meres: m, e1: e1, e2: e2, date: date, resultat: R };
    return dernier;
  }

  // Le surveillant passe après l'affichage : il est appelé à la fin de renderVerdicts et lancé juste après (le calcul de la page est alors terminé).
  function bientot() { clearTimeout(t0); t0 = setTimeout(maj, 0); }
  root.kounSurveillant = { maj: bientot, maintenant: function () { clearTimeout(t0); return maj(); }, dernier: function () { return dernier; } };

  if (d && d.head && !d.getElementById('koun-surveillant-style')) {
    var st = d.createElement('style');
    st.id = 'koun-surveillant-style';
    st.textContent = '#kounSurvPanel{border-color:#20f39c}'
      + '.ks-tete{display:flex;align-items:center;gap:6px 10px;flex-wrap:wrap}'
      + '.ks-badge{flex:none;padding:3px 9px;border:2px solid #4c6b80;border-radius:999px;font-size:11px;font-weight:900;color:#cfe3ee;white-space:nowrap}'
      + '.ks-badge.ks-o{border-color:#21f39c;color:#4bffb0}.ks-badge.ks-x{border-color:#ff315e;color:#ff5e78}.ks-badge.ks-w{border-color:#ffd52b;color:#ffe16a}'
      + '.ks-sous{flex:1 1 220px;min-width:0;font-size:10px;font-weight:700;color:#dff7ec;overflow-wrap:anywhere}'
      + '.ks-theme{margin-top:4px;font-size:9px;color:#8ea8bb;overflow-wrap:anywhere}'
      + '#kounSurvDetails{margin-top:6px;border-top:1px solid #12425f;padding-top:5px}'
      + '#kounSurvDetails>summary{cursor:pointer;font-size:10px;font-weight:800;color:#56ddff}'
      + '#kounSurvCorps{font-size:9.5px;line-height:1.45;color:#aabfca;overflow-wrap:anywhere}'
      + '#kounSurvCorps .ks-s{margin:8px 0 4px}#kounSurvCorps .ks-m{color:#8ea8bb}'
      + '#kounSurvCorps ol.ks-t{margin:2px 0 6px 18px;padding:0}#kounSurvCorps .ks-et{border-top:1px solid #12425f;padding:6px 0}'
      + '#kounSurvCorps .ks-c{margin:4px 0 2px 8px}#kounSurvCorps .ks-c ul{margin:2px 0 2px 16px;padding:0}'
      + '#kounSurvCorps i{font-style:normal;font-weight:900}#kounSurvCorps .ks-e-ok i{color:#20f39c}'
      + '#kounSurvCorps .ks-e-erreur{color:#ff5e78}#kounSurvCorps .ks-e-atrancher{color:#ffd52b}#kounSurvCorps .ks-e-na{color:#6f8796}'
      + '#kounSurvCorps .ks-d{margin:4px 0 6px;padding:6px 8px;border-left:3px solid #ff315e;background:rgba(255,49,94,.08);border-radius:4px}'
      + '#kounSurvCorps .ks-d.ks-e-erreur,#kounSurvCorps .ks-d.ks-e-atrancher{color:#dceaf0}'
      + '#kounSurvCorps .ks-d.ks-e-atrancher{border-left-color:#ffd52b;background:rgba(255,213,43,.08)}'
      + '#kounSurvCorps .ks-d>i{color:#ff5e78}#kounSurvCorps .ks-d.ks-e-atrancher>i{color:#ffd52b}#kounSurvCorps .ks-d div{margin-top:2px}';
    d.head.appendChild(st);
  }
  if (root.addEventListener) root.addEventListener('load', bientot);
})(typeof window !== 'undefined' ? window : globalThis);
