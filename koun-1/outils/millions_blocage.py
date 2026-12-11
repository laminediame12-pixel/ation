# Cartographie de blocage des maisons (fenêtre RÉSULTANTE de MILLIONS, millions/1.html, fichier 1 seulement). Propriétaire, 2026-12-06, avec son fichier
# « matrice-blocage-1.html » : « Examine le blocage des maisons pour renforcer le moteur […], après intègre-le à la partie cartographie comme cartographie
# de blocage de maison ». Règle : les niveaux Eau et Terre de la figure comparés à ceux de la maison (le numéro de la maison lu comme la figure de même
# numéro) ; niveau différent → canal bloqué : E, T, E-T, ou zéro. Feu et Air donnent le front ; case verte : même front (maison de repos possible).
# Ce module fournit à outils/millions_resultante.py le bloc HTML, le style et le script (KOUN_BLOCAGE.maj(mères)). Les chiffres des matchs joués viennent
# de outils/blocage_maisons.js --json (étude : validation/ETUDE-BLOCAGE-MAISONS.md). Contrôle : node outils/verifier_millions_blocage.js
import json
import subprocess

D = '/home/user/ation/koun-1/'
OBS = json.loads(subprocess.run(['node', D + 'outils/blocage_maisons.js', '--json'], check=True, capture_output=True, text=True).stdout)


def v(a, b):
    return ('%.2f' % (a / b)).replace('.', ',')


def pc(a, b):
    return '%d %%' % round(100 * a / b)


R, A, L, T = OBS['repos'], OBS['ailleurs'], OBS['reposLots'], OBS['terre']
lots = ' ; '.join('%s : %s contre %s' % (nom, v(L[k][1], L[k][0]), v(L[k][3], L[k][2]))
                  for k, nom in (('dev', '126 premiers matchs'), ('jv', '87 jamais vus'), ('nouveau', '69 nouveaux')))
OBSERVATIONS = (
    '<div class="kc-bo"><b>Ce que disent les %d matchs joués</b>'
    '<div>✅ <b>Case verte « zéro » = maison de repos.</b> Le pôle chez lui (même front, aucun canal bloqué : %d pôles) marque <b>%s buts par match</b> '
    'et gagne <b>%s</b> de ses matchs ; ailleurs (%d pôles) : %s buts et %s. Il marque davantage dans chacun des trois lots (%s). '
    'C\'est la règle S5 du moteur (« un pôle chez lui n\'est jamais bloqué »), retrouvée par la matrice.</div>'
    '<div>✅ <b>Le canal Terre concrétise.</b> Terre libre dans la maison du pôle : %s buts par match (%d pôles) ; Terre bloquée : %s (%d pôles).</div>'
    '<div>👁 <b>Passage de la boucle</b> (chaque figure du front du pôle posée en base passe par 2 − ses canaux bloqués, poids 2-2-1-1) : '
    '%d justes sur %d, en observation ; la décision reste celle du moteur (%d).</div></div>'
) % (OBS['sur'], R['poles'], v(R['buts'], R['poles']), pc(R['victoires'], R['poles']), A['poles'], v(A['buts'], A['poles']), pc(A['victoires'], A['poles']), lots,
     v(T['libre'][1], T['libre'][0]), T['libre'][0], v(T['bloquee'][1], T['bloquee'][0]), T['bloquee'][0], OBS['passage'], OBS['sur'], OBS['verdict'])

HTML = (
    '<details class="kc-bloc kc-matrice" id="kcBlocage" open><summary>CARTOGRAPHIE DE BLOCAGE DES MAISONS</summary>'
    '<details class="kc-exp"><summary>Explications</summary><p class="kc-s">Matrice Figures × Maisons (Eau / Terre). Le numéro de la maison se lit comme la '
    'figure de même numéro. On compare les niveaux Eau et Terre de la figure à ceux de la maison : un niveau différent bloque ce canal. Feu et Air donnent '
    'le front, pas ce blocage. Chaque figure a 4 maisons « zéro » ; la seule qui soit aussi de son front (case verte) est sa maison de repos. Le canal '
    'bloqué est aussi le niveau Eau ou Terre à 1 point de la résultante (figure + maison). Le thème principal de la page s\'applique : un cadre marque '
    'chaque figure posée en base dans sa maison, bleu pour le pôle R1, jaune pour le pôle R7 ; les cases des deux pôles s\'agrandissent et se resserrent (zoom) pour se voir d\'un coup d\'œil. Les autres figures du thème sont colorées selon leur rôle : front de R1 en bleu clair, front de R7 en jaune clair, antagonistes de R1 en rouge et antagonistes de R7 en orange (l\'antagoniste d\'une figure g est g − 3 ; ensemble, les antagonistes du front d\'un pôle forment le front qui l\'attaque) ; une case qui a deux rôles porte les deux couleurs.</p></details>'
    '<div class="kc-lg"><span><b style="color:#6b7280">0</b> zéro : aucun blocage</span><span><b style="color:#3b82f6">E</b> Eau bloquée</span>'
    '<span><b style="color:#d97706">T</b> Terre bloquée</span><span><b style="color:#ef4444">E-T</b> Eau et Terre bloquées</span>'
    '<span><i style="background:#1a3d2e"></i>même front (maison de repos possible)</span></div>'
    '<div class="kc-lg"><span class="kc-pl"><i style="border-color:#dff7ff"></i>posée en base</span><span class="kc-pl"><i class="kc-pr1"></i>R1</span>'
    '<span class="kc-pl"><i class="kc-pr7"></i>R7</span></div>'
    '<div class="kc-lg"><span><i class="kc-lf1"></i>front de R1</span><span><i class="kc-lf7"></i>front de R7</span>'
    '<span><i class="kc-la1"></i>antagonistes de R1</span><span><i class="kc-la7"></i>antagonistes de R7</span></div>'
    '<div class="kc-bw"><table class="kc-bm" id="kcBlocTable" aria-label="Matrice de blocage des maisons"></table></div>'
    '<div class="kc-ins" id="kcBlocIns">Touchez une case pour lire le blocage de la figure dans la maison.</div>'
    '<div class="kc-bt" id="kcBlocTheme"></div>' + OBSERVATIONS + '</details>')

STYLE = (
    '.kc-matrice .kc-s{color:var(--mu);margin:6px 0 10px;font-size:13px}'
    '.kc-matrice details.kc-exp{margin:6px 0;font-size:12.5px;color:var(--mu)}.kc-matrice details.kc-exp>summary{cursor:pointer;font-weight:600;color:var(--ac)}'
    '.kc-matrice .kc-lg{display:flex;gap:6px 14px;flex-wrap:wrap;font-size:12px;color:var(--mu);margin-bottom:8px}'
    '.kc-matrice .kc-lg i{display:inline-block;width:14px;height:14px;border-radius:3px;vertical-align:middle;margin-right:5px}'
    '.kc-matrice .kc-pl{display:inline-flex;align-items:center;gap:5px;font-weight:700}.kc-matrice .kc-pl i{border:3px solid;margin:0}'
    '.kc-matrice .kc-bw{overflow-x:auto;border:1px solid var(--ln);border-radius:10px;background:#04121e;max-width:100%}'
    '.kc-matrice table.kc-bm{border-collapse:collapse;width:100%;min-width:620px;font-size:11.5px;font-family:ui-monospace,Menlo,Consolas,monospace}'
    '.kc-matrice .kc-bm th,.kc-matrice .kc-bm td{border:1px solid var(--ln);padding:4px 2px;text-align:center}'
    '.kc-matrice .kc-bm thead th{background:#082238;color:#c5d0e0;font-weight:700;font-size:10.5px}'
    '.kc-matrice .kc-bm tbody th{background:#082238;text-align:left;white-space:nowrap;padding:3px 6px;font-family:system-ui,sans-serif;font-weight:700}'
    '.kc-matrice .kc-bm tbody th small{color:var(--mu);font-weight:400;margin-left:4px}'
    '.kc-matrice .kc-bm td{cursor:pointer;font-weight:700}.kc-matrice .kc-bm td.kc-vt{background:#1a3d2e}'
    '.kc-matrice .kc-bm td.kc-c0{color:#6b7280}.kc-matrice .kc-bm td.kc-ce{color:#3b82f6}.kc-matrice .kc-bm td.kc-ct{color:#d97706}.kc-matrice .kc-bm td.kc-cet{color:#ef4444}'
    '.kc-matrice .kc-bm td.kc-po{outline:2px solid #dff7ff;outline-offset:-3px}'
    # pôles (propriétaire, 2026-12-06) : R1 en bleu, R7 en jaune, et les deux cases s'agrandissent et se resserrent sans cesse (zoom)
    '.kc-matrice{--kr1:#4f7df5;--kr1t:rgba(79,125,245,.4);--kr7:#facc15;--kr7t:rgba(250,204,21,.34)}'
    '.kc-matrice .kc-bm td.kc-r1,.kc-matrice .kc-bm td.kc-r7{position:relative;z-index:2;outline-offset:-3px;animation:kcZoom 1.4s ease-in-out infinite}'
    '.kc-matrice .kc-bm td.kc-r1{outline:3px solid var(--kr1);background:var(--kr1t);--kz:rgba(79,125,245,.85)}'
    '.kc-matrice .kc-bm td.kc-r7{outline:3px solid var(--kr7);background:var(--kr7t);--kz:rgba(250,204,21,.85)}'
    '.kc-matrice .kc-pr1,.kc-matrice .kc-pr7{animation:kcZoom 1.4s ease-in-out infinite}'
    '.kc-matrice .kc-pl i.kc-pr1{border-color:var(--kr1);background:var(--kr1t);--kz:rgba(79,125,245,.85)}.kc-matrice .kc-pl i.kc-pr7{border-color:var(--kr7);background:var(--kr7t);--kz:rgba(250,204,21,.85)}'
    # rôles des figures du thème posées en base (propriétaire, 2026-12-06) : couleurs pleines, texte sombre ; deux rôles → deux couleurs en diagonale
    '.kc-matrice{--kf1:#93c5fd;--kf7:#fde68a;--ka1:#ef4444;--ka7:#fb923c}'
    '.kc-matrice .kc-bm td.kc-f1,.kc-matrice .kc-bm td.kc-f7,.kc-matrice .kc-bm td.kc-a1,.kc-matrice .kc-bm td.kc-a7{color:#0b1320}'
    '.kc-matrice .kc-bm td.kc-f1{background:var(--kf1)}.kc-matrice .kc-bm td.kc-f7{background:var(--kf7)}.kc-matrice .kc-bm td.kc-a1{background:var(--ka1)}.kc-matrice .kc-bm td.kc-a7{background:var(--ka7)}'
    '.kc-matrice .kc-bm td.kc-f1.kc-f7{background:linear-gradient(135deg,var(--kf1) 50%,var(--kf7) 50%)}.kc-matrice .kc-bm td.kc-a1.kc-a7{background:linear-gradient(135deg,var(--ka1) 50%,var(--ka7) 50%)}'
    '.kc-matrice .kc-bm td.kc-f7.kc-a1{background:linear-gradient(135deg,var(--kf7) 50%,var(--ka1) 50%)}.kc-matrice .kc-bm td.kc-f1.kc-a7{background:linear-gradient(135deg,var(--kf1) 50%,var(--ka7) 50%)}'
    '.kc-matrice .kc-lg i.kc-lf1{background:var(--kf1)}.kc-matrice .kc-lg i.kc-lf7{background:var(--kf7)}.kc-matrice .kc-lg i.kc-la1{background:var(--ka1)}.kc-matrice .kc-lg i.kc-la7{background:var(--ka7)}'
    # pôles : couleur pleine (R1 bleu, R7 jaune), toujours en zoom
    '.kc-matrice .kc-bm td.kc-r1{background:#2563eb;color:#fff}.kc-matrice .kc-bm td.kc-r7{background:#eab308;color:#0b1320}'
    '@keyframes kcZoom{0%,100%{transform:scale(1);box-shadow:0 0 0 0 transparent}50%{transform:scale(1.35);box-shadow:0 0 10px 2px var(--kz)}}'
    '.kc-matrice .kc-bm td.kc-sel{box-shadow:inset 0 0 0 2px var(--ac)}'
    '.kc-matrice .kc-bm .kc-g0{border-left:2px solid #56ddff}'
    '.kc-matrice .kc-ins{font-size:13px;margin-top:8px;border-top:1px dashed var(--ln);padding-top:8px}.kc-matrice .kc-ins b{color:#7ceaff}'
    '.kc-matrice .kc-bt,.kc-matrice .kc-bo{font-size:13px;line-height:1.6;margin-top:8px;border-top:1px dashed var(--ln);padding-top:8px}'
    '.kc-matrice .kc-bt>div,.kc-matrice .kc-bo>div{margin:3px 0}.kc-matrice .kc-bo>b,.kc-matrice .kc-bt>b{color:#7ceaff}'
    '.kc-matrice .kc-e{color:#3b82f6;font-weight:700}.kc-matrice .kc-t{color:#d97706;font-weight:700}.kc-matrice .kc-et{color:#ef4444;font-weight:700}.kc-matrice .kc-z{color:#9ca3af;font-weight:700}'
    '@media(max-width:700px){.kc-matrice .kc-bt,.kc-matrice .kc-bo,.kc-matrice .kc-ins{font-size:12px}}')

SCRIPT = r'''(function (root) {
  'use strict';
  var d = root.document;
  var ORDRE = [1, 5, 9, 13, 2, 6, 10, 14, 3, 7, 11, 15, 4, 8, 12, 16], FRONTS = ['A', 'B', 'C', 'D'];
  var CLASSE = { 'zéro': 'kc-c0', 'E': 'kc-ce', 'T': 'kc-ct', 'E-T': 'kc-cet' }, SPAN = { 'zéro': 'kc-z', 'E': 'kc-e', 'T': 'kc-t', 'E-T': 'kc-et' };
  var dernier = null;
  function N() { return root.KOUN_NOYAU; }
  function mod(n) { return ((n - 1) % 16 + 16) % 16 + 1; }
  function front(n) { return (n - 1) % 4; }
  // figures du thème posées en base (propriétaire, 2026-12-06) : front de R1 bleu clair, front de R7 jaune clair ; antagonistes (g − 3) des figures du front
  // de R1 rouge, de R7 orange — ensemble, ils forment le front qui attaque celui du pôle (front + 1 : B attaque A, C attaque B, D attaque C, A attaque D)
  function roles(g, P) { var z = front(g), z1 = front(P.R1.figure), z7 = front(P.R7.figure), r = [];
    if (z === z1) r.push('kc-f1'); if (z === z7) r.push('kc-f7'); if (z === (z1 + 1) % 4) r.push('kc-a1'); if (z === (z7 + 1) % 4) r.push('kc-a7'); return r; }
  // la règle du propriétaire : canaux Eau et Terre dont le niveau diffère entre la figure et la maison (lue comme la figure de même numéro)
  function canaux(g, h) { var a = N().niveaux(g), b = N().niveaux(h); return [a[2] !== b[2], a[3] !== b[3]]; }
  function etiquette(g, h) { var c = canaux(g, h); return c[0] && c[1] ? 'E-T' : c[0] ? 'E' : c[1] ? 'T' : 'zéro'; }
  function bloques(g, h) { var c = canaux(g, h); return (c[0] ? 1 : 0) + (c[1] ? 1 : 0); }
  function pts(n) { return N().niveaux(n).join(''); }
  function tag(e) { return '<span class="' + SPAN[e] + '">' + e + '</span>'; }
  function lire(g, h) {
    var e = etiquette(g, h), c = canaux(g, h), K = N(), t = '<b>' + K.nom(g) + ' en M' + h + '</b> : ' + tag(e) + ' — ';
    t += e === 'zéro' ? 'aucun canal bloqué' : (c[0] && c[1] ? 'Eau et Terre bloquées' : c[0] ? 'Eau bloquée' : 'Terre bloquée');
    t += ' (' + K.nom(g) + ' ' + pts(g) + ', maison lue comme ' + K.nom(h) + ' ' + pts(h) + ')';
    t += front(g) === front(h) ? (g === h ? ' · même front : <b>maison de repos</b>, la figure est chez elle' : ' · même front') : ' · front ' + FRONTS[front(g)] + ' dans une maison du front ' + FRONTS[front(h)];
    return t;
  }
  function table(th) {
    var K = N(), b = th ? th.bases : null, P = th ? K.poles(th) : null, h, g, i, j, s = '<thead><tr><th rowspan="2">Figure \\ Maison</th>';
    for (i = 0; i < 4; i++) s += '<th colspan="4" class="kc-g0">Maisons ' + FRONTS[i] + '</th>';
    s += '</tr><tr>';
    for (j = 0; j < 16; j++) s += '<th' + (j % 4 ? '' : ' class="kc-g0"') + '>M' + ORDRE[j] + '</th>';
    s += '</tr></thead><tbody>';
    for (i = 0; i < 16; i++) {
      g = ORDRE[i];
      s += '<tr><th>' + K.nom(g) + '<small>' + FRONTS[front(g)] + '</small></th>';
      for (j = 0; j < 16; j++) {
        h = ORDRE[j];
        var e = etiquette(g, h), cl = [CLASSE[e]];
        if (front(g) === front(h)) cl.push('kc-vt');
        if (j % 4 === 0) cl.push('kc-g0');
        if (b && b[h] === g) { if (P.R1.maison === h) cl.push('kc-r1'); else if (P.R7.maison === h) cl.push('kc-r7'); else cl.push.apply(cl, ['kc-po'].concat(roles(g, P))); }
        s += '<td class="' + cl.join(' ') + '" data-g="' + g + '" data-h="' + h + '">' + (e === 'zéro' ? '0' : e) + '</td>';
      }
      s += '</tr>';
    }
    return s + '</tbody>';
  }
  function themeTexte(th) {
    var K = N(), b = th.bases, P = K.poles(th), h, s = '<b>Le thème principal</b>', compte = { 'zéro': 0, 'E': 0, 'T': 0, 'E-T': 0 }, pas = {};
    for (h = 1; h <= 16; h++) compte[etiquette(b[h], h)]++;
    ['R1', 'R7'].forEach(function (p) {
      var f = P[p].figure, m = P[p].maison, e = etiquette(f, m), l = [], tot = 0;
      [f, mod(f + 4), mod(f + 8), mod(f + 12)].forEach(function (g, i) {
        var w = [2, 2, 1, 1][i], o = [];
        for (var k = 1; k <= 16; k++) if (b[k] === g) { o.push('M' + k + ' ' + tag(etiquette(g, k))); tot += w * (2 - bloques(g, k)); }
        l.push(K.nom(g) + ' : ' + (o.length ? o.join(', ') : 'pas en base'));
      });
      pas[p] = tot;
      s += '<div><b>' + p + ' ' + K.nom(f) + ' en M' + m + '</b> : ' + tag(e) + (f === m ? ' — case verte « zéro » : le pôle est chez lui, dans sa maison de repos'
        : e === 'zéro' ? ' — aucun canal bloqué' : '') + (canaux(f, m)[1] ? '' : ' · canal Terre libre') + '<br><small>Boucle du pôle — ' + l.join(' · ') + ' · passage ' + tot + '</small></div>';
    });
    s += '<div>Les 16 maisons du thème : ' + ['zéro', 'E', 'T', 'E-T'].map(function (e) { return tag(e) + ' ' + compte[e]; }).join(' · ')
      + ' · passage des boucles : R1 ' + pas.R1 + ', R7 ' + pas.R7 + ' (observation)</div>';
    return s;
  }
  function maj(meres) {
    var K = N(), t = d.getElementById('kcBlocTable'), z = d.getElementById('kcBlocTheme'), ins = d.getElementById('kcBlocIns');
    if (!K || !t) return;
    dernier = meres ? K.construire(meres) : null;
    t.innerHTML = table(dernier);
    if (z) z.innerHTML = dernier ? themeTexte(dernier) : '';
    if (ins) ins.innerHTML = 'Touchez une case pour lire le blocage de la figure dans la maison.';
  }
  var t0 = d.getElementById('kcBlocTable');
  if (t0) t0.addEventListener('click', function (ev) {
    var c = ev.target.closest('td[data-g]'), ins = d.getElementById('kcBlocIns');
    if (!c || !ins) return;
    var x = t0.querySelector('td.kc-sel');
    if (x) x.classList.remove('kc-sel');
    c.classList.add('kc-sel');
    ins.innerHTML = lire(+c.getAttribute('data-g'), +c.getAttribute('data-h'));
  });
  root.KOUN_BLOCAGE = { maj: maj, etiquette: etiquette, canaux: canaux, lire: lire };
})(typeof window !== 'undefined' ? window : globalThis);
'''
