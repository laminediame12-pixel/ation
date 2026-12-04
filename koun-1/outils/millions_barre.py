# Barre de navigation de la page MILLIONS (millions/1.html) sur téléphone. Demande du propriétaire du 2026-12-04 (« Oui, corrige les deux »).
# La barre du haut est fixe ; sous 800 px de large, ses neuf boutons passent sur trois rangées (environ 139 px de haut). Elle cachait
# alors le titre et le bouton FERMER des fenêtres THÈME, CARRÉ, BASE et RÉSULTANTE, et le haut de la page. Entre 701 et 800 px, ses
# boutons dépassaient aussi de son fond (hauteur fixée à 48 px).
# Correction :
#   · sous 800 px, la barre prend la hauteur de ses rangées (comme elle le faisait déjà sous 700 px) ;
#   · la page mesure le bas de la barre (--koun-nav-bas) et le contenu des fenêtres et le haut de la page commencent dessous.
#     Sur ordinateur, rien ne bouge : la barre finit à 56 px, et les marges restent celles d'avant (76 px pour les fenêtres, 64 px pour la page).
# Et le bouton Retour d'Android, dans l'application MILLIONS (android/construire_apk.sh millions) : l'application appelle kounRetour(), qui
# ferme ce qui est ouvert (feuille de choix d'une figure, archives, puis la fenêtre RÉSULTANTE, THÈME, CARRÉ ou BASE) et répond true ;
# l'application ne se ferme (et ne perd le thème calculé) que si rien n'est ouvert. Dans un navigateur, la fonction ne sert pas.
# À passer après outils/millions_resultante.py. Chaque bloc est remplacé s'il existe déjà. Contrôle : node outils/verifier_millions_barre.js
import re
D = '/home/user/ation/koun-1/'
P = D + 'millions/1.html'
s = open(P, encoding='utf-8').read()

STYLE = ('<style id="koun-barre-style">'
  '@media(max-width:800px){.nav{width:calc(100vw - 14px);height:auto;top:7px}.nav .item{height:38px}}'
  '.theme-window{padding-top:max(76px,calc(var(--koun-nav-bas,56px) + 14px))}'
  '.app{padding-top:max(64px,calc(var(--koun-nav-bas,56px) + 8px))}'
  '</style>\n')
m = re.search(r'<style id="koun-barre-style">.*?</style>\n', s, re.S)
if m:
    s = s[:m.start()] + STYLE + s[m.end():]
else:
    assert s.count('</head>') == 1
    s = s.replace('</head>', STYLE + '</head>')

SCRIPT = '''<script id="koun-barre">
/* Bas réel de la barre de navigation fixe (trois rangées sur téléphone) : les fenêtres et le haut de la page commencent dessous.
   Fabriqué par outils/millions_barre.py. */
(function () {
  'use strict';
  var nav = document.querySelector('nav.nav'), racine = document.documentElement;
  if (!nav) return;
  function maj() { racine.style.setProperty('--koun-nav-bas', Math.ceil(nav.getBoundingClientRect().bottom) + 'px'); }
  maj();
  window.addEventListener('resize', maj);
  if (window.ResizeObserver) new ResizeObserver(maj).observe(nav);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(maj);
})();
/* Bouton Retour d'Android (application MILLIONS) : ferme ce qui est ouvert, du plus haut au plus bas ; false si rien ne l'est. */
window.kounRetour = function () {
  var d = document, pk = d.getElementById('kcPk'), arc = d.getElementById('archivePanel');
  if (pk && !pk.hidden) { var f = d.getElementById('kcPkClose'); if (f) f.click(); else pk.hidden = true; return true; }
  if (arc && arc.classList.contains('open')) { arc.classList.remove('open'); return true; }
  var fen = [['resultWindow', 'closeResultWindow'], ['themeWindow', 'closeThemeWindow'], ['squareWindow', 'closeSquareWindow'], ['baseWindow', 'closeBaseWindow']];
  for (var i = 0; i < fen.length; i++) {
    var w = d.getElementById(fen[i][0]);
    if (w && w.classList.contains('open') && typeof window[fen[i][1]] === 'function') { window[fen[i][1]](); return true; }
  }
  return false;
};
</script>
'''
b = '<!--KOUN-BARRE-->\n' + SCRIPT + '<!--/KOUN-BARRE-->\n'
m = re.search(r'<!--KOUN-BARRE-->\n.*?<!--/KOUN-BARRE-->\n', s, re.S)
if m:
    s = s[:m.start()] + b + s[m.end():]
else:
    # juste après la barre : le script la mesure dès qu'elle existe
    assert s.count('</nav>\n') == 1, 'barre de navigation introuvable'
    s = s.replace('</nav>\n', '</nav>\n' + b)

open(P, 'w', encoding='utf-8').write(s)
print('millions/1.html :', len(s.encode('utf-8')), 'octets')
