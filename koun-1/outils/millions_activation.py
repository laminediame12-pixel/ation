# Cartographie d'activation des maisons (fenêtre RÉSULTANTE de MILLIONS, millions/1.html, fichier 1 seulement). Propriétaire, 2026-12-06 : « activé : 1 + 1,
# un niveau actif rencontre un niveau actif ; fais-le » (après les cartographies de blocage et de saturation).
# Même matrice que la cartographie de blocage (outils/millions_blocage.py, même style .kc-matrice) : sur chaque canal Eau et Terre, la figure et la maison
# (lue comme la figure de même numéro) sont soit bloquées (niveaux différents), soit activées (1 + 1), soit saturées (2 + 2) ; ce tableau montre la
# activation (E, T, E-T, zéro). Les chiffres des matchs joués viennent de outils/activation_maisons.js --json. Script : KOUN_ACTIVATION.maj(mères).
# Contrôle : node outils/verifier_millions_activation.js
import json
import subprocess

D = '/home/user/ation/koun-1/'
OBS = json.loads(subprocess.run(['node', D + 'outils/activation_maisons.js', '--json'], check=True, capture_output=True, text=True).stdout)


def v(a, b):
    return ('%.2f' % (a / b)).replace('.', ',')


def pc(a, b):
    return '%d %%' % round(100 * a / b)


C, T, LX = OBS['canaux'], OBS['terre'], OBS['lieux']  # 'terre'.'sat' : Terre activée (même format que l'outil de saturation)
OBSERVATIONS = (
    '<div class="kc-bo"><b>Ce que disent les %d matchs joués</b>'
    '<div>✅ <b>Terre activée dans la maison du pôle</b> (%d pôles) : <b>%s buts par match</b> ; sinon (%d pôles) : %s.</div>'
    '<div>✅ <b>Eau et Terre activées toutes les deux</b> (%d pôles) : <b>%s</b> de victoires ; aucune activée (%d pôles) : %s.</div>'
    '<div>📍 <b>Lieux actifs du thème</b> (maisons où la figure de base active la Terre) : %s.</div>'
    '<div>👁 <b>Activation de la boucle</b> (chaque figure du front du pôle posée en base apporte ses canaux activés, poids 2-2-1-1) : %d justes sur %d, '
    'en observation ; la décision reste celle du moteur (%d).</div></div>'
) % (OBS['sur'], T['sat'][0], v(T['sat'][1], T['sat'][0]), T['non'][0], v(T['non'][1], T['non'][0]),
     C[2][0], pc(C[2][2], C[2][0]), C[0][0], pc(C[0][2], C[0][0]),
     ' · '.join('%s maisons : %d matchs, %s buts par match' % (k, LX[k]['matchs'], v(LX[k]['buts'], LX[k]['matchs'])) for k in ('0-2', '3-4', '5+')),
     OBS['boucle'], OBS['sur'], OBS['verdict'])

HTML = (
    '<details class="kc-bloc kc-matrice" id="kcActivation" open><summary>CARTOGRAPHIE D\'ACTIVATION DES MAISONS</summary>'
    '<details class="kc-exp"><summary>Explications</summary><p class="kc-s">Même matrice que la cartographie de blocage : le numéro de la maison se lit comme '
    'la figure de même numéro, et l\'on compare les niveaux Eau et Terre. Sur chaque canal, il n\'y a que trois cas : bloqué (niveaux différents), activé '
    '(1 + 1, un niveau actif rencontre un niveau actif) ou saturé (2 + 2, un niveau saturé rencontre un niveau saturé). Ce tableau montre l\'activation. '
    'Un canal activé est à 2 points dans la résultante (figure + maison), comme un canal saturé : l\'activation est la rencontre de deux niveaux actifs ; '
    'c\'est la règle de l\'activation (2026-11-26) et la force d\'ancrage, sur l\'Eau et la Terre. Dans sa maison de repos, une figure active tous ses canaux actifs. Le thème principal s\'applique : un cadre marque chaque figure posée en base dans '
    'sa maison, bleu pour le pôle R1, jaune pour le pôle R7 ; les cases des deux pôles s\'agrandissent et se resserrent (zoom) pour se voir d\'un coup d\'œil. Les autres figures du thème sont colorées selon leur rôle : front de R1 en bleu clair, front de R7 en jaune clair, antagonistes de R1 en rouge et antagonistes de R7 en orange (l\'antagoniste d\'une figure g est g − 3 ; ensemble, les antagonistes du front d\'un pôle forment le front qui l\'attaque) ; une case qui a deux rôles porte les deux couleurs ; une case activant la Terre et posée dans le thème est un lieu actif.</p></details>'
    '<div class="kc-lg"><span><b style="color:#6b7280">0</b> zéro : aucune activation</span><span><b style="color:#3b82f6">E</b> Eau activée</span>'
    '<span><b style="color:#d97706">T</b> Terre activée</span><span><b style="color:#ef4444">E-T</b> Eau et Terre activées</span>'
    '<span><i style="background:#1a3d2e"></i>même front</span></div>'
    '<div class="kc-lg"><span class="kc-pl"><i style="border-color:#dff7ff"></i>posée en base</span><span class="kc-pl"><i class="kc-pr1"></i>R1</span>'
    '<span class="kc-pl"><i class="kc-pr7"></i>R7</span></div>'
    '<div class="kc-lg"><span><i class="kc-lf1"></i>front de R1</span><span><i class="kc-lf7"></i>front de R7</span>'
    '<span><i class="kc-la1"></i>antagonistes de R1</span><span><i class="kc-la7"></i>antagonistes de R7</span></div>'
    '<div class="kc-bw"><table class="kc-bm" id="kcActTable" aria-label="Matrice d\'activation des maisons"></table></div>'
    '<div class="kc-ins" id="kcActIns">Touchez une case pour lire l\'activation de la figure dans la maison.</div>'
    '<div class="kc-bt" id="kcActTheme"></div>' + OBSERVATIONS + '</details>')

SCRIPT = r'''(function (root) {
  'use strict';
  var d = root.document;
  var ORDRE = [1, 5, 9, 13, 2, 6, 10, 14, 3, 7, 11, 15, 4, 8, 12, 16], FRONTS = ['A', 'B', 'C', 'D'];
  var CLASSE = { 'zéro': 'kc-c0', 'E': 'kc-ce', 'T': 'kc-ct', 'E-T': 'kc-cet' }, SPAN = { 'zéro': 'kc-z', 'E': 'kc-e', 'T': 'kc-t', 'E-T': 'kc-et' };
  function N() { return root.KOUN_NOYAU; }
  function mod(n) { return ((n - 1) % 16 + 16) % 16 + 1; }
  function front(n) { return (n - 1) % 4; }
  // figures du thème posées en base (propriétaire, 2026-12-06) : front de R1 bleu clair, front de R7 jaune clair ; antagonistes (g − 3) des figures du front
  // de R1 rouge, de R7 orange — ensemble, ils forment le front qui attaque celui du pôle (front + 1 : B attaque A, C attaque B, D attaque C, A attaque D)
  function roles(g, P) { var z = front(g), z1 = front(P.R1.figure), z7 = front(P.R7.figure), r = [];
    if (z === z1) r.push('kc-f1'); if (z === z7) r.push('kc-f7'); if (z === (z1 + 1) % 4) r.push('kc-a1'); if (z === (z7 + 1) % 4) r.push('kc-a7'); return r; }
  // sur chaque canal (Eau, Terre) : bloqué (niveaux différents), activé (1 + 1) ou saturé (2 + 2)
  function etat(g, h, l) { var a = N().niveaux(g)[l], b = N().niveaux(h)[l]; return a !== b ? 'bloqué' : a === 1 ? 'activé' : 'saturé'; }
  function canaux(g, h) { return [etat(g, h, 2) === 'activé', etat(g, h, 3) === 'activé']; }
  function etiquette(g, h) { var c = canaux(g, h); return c[0] && c[1] ? 'E-T' : c[0] ? 'E' : c[1] ? 'T' : 'zéro'; }
  function actives(g, h) { var c = canaux(g, h); return (c[0] ? 1 : 0) + (c[1] ? 1 : 0); }
  function pts(n) { return N().niveaux(n).join(''); }
  function tag(e) { return '<span class="' + SPAN[e] + '">' + e + '</span>'; }
  function lire(g, h) {
    var e = etiquette(g, h), K = N(), t = '<b>' + K.nom(g) + ' en M' + h + '</b> : ' + tag(e) + ' — Eau ' + etat(g, h, 2) + ', Terre ' + etat(g, h, 3);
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
    var K = N(), b = th.bases, P = K.poles(th), h, s = '<b>Le thème principal</b>', compte = { 'zéro': 0, 'E': 0, 'T': 0, 'E-T': 0 }, sc = {}, lieux = [];
    for (h = 1; h <= 16; h++) { compte[etiquette(b[h], h)]++; if (canaux(b[h], h)[1]) lieux.push('M' + h + ' ' + K.nom(b[h])); }
    ['R1', 'R7'].forEach(function (p) {
      var f = P[p].figure, m = P[p].maison, e = etiquette(f, m), l = [], tot = 0;
      [f, mod(f + 4), mod(f + 8), mod(f + 12)].forEach(function (g, i) {
        var w = [2, 2, 1, 1][i], o = [];
        for (var k = 1; k <= 16; k++) if (b[k] === g) { o.push('M' + k + ' ' + tag(etiquette(g, k))); tot += w * actives(g, k); }
        l.push(K.nom(g) + ' : ' + (o.length ? o.join(', ') : 'pas en base'));
      });
      sc[p] = tot;
      s += '<div><b>' + p + ' ' + K.nom(f) + ' en M' + m + '</b> : ' + tag(e) + ' — Eau ' + etat(f, m, 2) + ', Terre ' + etat(f, m, 3) + (f === m ? ' · le pôle est chez lui, dans sa maison de repos' : '')
        + '<br><small>Boucle du pôle — ' + l.join(' · ') + ' · activation ' + tot + '</small></div>';
    });
    s += '<div>📍 Lieux actifs (la figure de base active la Terre) : ' + (lieux.length ? lieux.join(', ') : 'aucun') + '</div>';
    s += '<div>Les 16 maisons du thème : ' + ['zéro', 'E', 'T', 'E-T'].map(function (e) { return tag(e) + ' ' + compte[e]; }).join(' · ')
      + ' · activation des boucles : R1 ' + sc.R1 + ', R7 ' + sc.R7 + ' (observation)</div>';
    return s;
  }
  function maj(meres) {
    var K = N(), t = d.getElementById('kcActTable'), z = d.getElementById('kcActTheme'), ins = d.getElementById('kcActIns');
    if (!K || !t) return;
    var th = meres ? K.construire(meres) : null;
    t.innerHTML = table(th);
    if (z) z.innerHTML = th ? themeTexte(th) : '';
    if (ins) ins.innerHTML = 'Touchez une case pour lire l\'activation de la figure dans la maison.';
  }
  var t0 = d.getElementById('kcActTable');
  if (t0) t0.addEventListener('click', function (ev) {
    var c = ev.target.closest('td[data-g]'), ins = d.getElementById('kcActIns');
    if (!c || !ins) return;
    var x = t0.querySelector('td.kc-sel');
    if (x) x.classList.remove('kc-sel');
    c.classList.add('kc-sel');
    ins.innerHTML = lire(+c.getAttribute('data-g'), +c.getAttribute('data-h'));
  });
  root.KOUN_ACTIVATION = { maj: maj, etiquette: etiquette, canaux: canaux, etat: etat, lire: lire };
})(typeof window !== 'undefined' ? window : globalThis);
'''
