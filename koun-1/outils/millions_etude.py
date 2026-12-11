# Onglet « ▦ ÉTUDE » de la page MILLIONS (millions/1.html), repris de la mise à jour « MillionsKoun_lot25.html » (propriétaire, 2026-12-11 :
# « Oui, intègre B4 et l'onglet ÉTUDE » ; validation/AUDIT-LOT25.md). Affichage seulement : le module lit KOUN_NOYAU ; depuis le 2026-12-11, la
# recherche du sous-onglet Fronts (millions/fronts-poles-koun.js) lit aussi KOUN4 et KOUN_JOUES, sans rien changer.
# 1) Recopie millions/fronts-poles-koun.js puis millions/etude-koun.js dans un bloc de script placé juste avant </body>, après tous les autres blocs : le noyau, la barre, les fenêtres,
#    l'archive et les statistiques sont alors en place ; le module enveloppe window.kounRetour en dernier (le bouton Retour ferme d'abord l'onglet ÉTUDE).
# 2) Ajoute le bouton « ▦ ÉTUDE » à la barre, après PYRAMIDE (11 colonnes sur grand écran ; 4 colonnes sur petit écran, réglées par
#    outils/millions_pyramide.py, qui donnent 3 rangées).
# Relancer l'outil remplace le bloc de script et le style ; le bouton n'est posé qu'une fois.
import re
D = '/home/user/ation/koun-1/'
P = D + 'millions/1.html'
s = open(P, encoding='utf-8').read()
assert 'id="navPyramide"' in s, 'la fenêtre PYRAMIDE doit être recopiée avant : python3 outils/millions_pyramide.py'

# Le module partagé de la recherche « le front de chaque pôle et le marquage » (2026-12-11) passe avant : l'onglet le lit (window.KOUN_FRONTS_POLES).
partage = open(D + 'millions/fronts-poles-koun.js', encoding='utf-8').read()
module = open(D + 'millions/etude-koun.js', encoding='utf-8').read()
assert '</script' not in (partage + module).lower() and '<!--' not in partage + module, 'les modules ne peuvent pas être recopiés tels quels dans un script'
module = partage.rstrip() + '\n' + module
DEBUT, FIN = '<!--KOUN-ETUDE-->', '<!--/KOUN-ETUDE-->'
bloc = (DEBUT + '\n<script id="koun-etude">\n/* Onglet ÉTUDE recopié par outils/millions_etude.py depuis millions/etude-koun.js. Ne pas modifier ici. */\n'
        + module.rstrip() + '\n</script>\n' + FIN + '\n')
if DEBUT in s:
    a = s.index(DEBUT); b = s.index(FIN, a) + len(FIN) + 1
    s = s[:a] + bloc + s[b:]
else:
    assert s.count('</body>') == 1
    s = s.replace('</body>', bloc + '</body>')

STYLE = ('<style id="koun-etude-style">'
  # grand écran : une colonne de plus pour le 11e bouton (la règle de outils/millions_pyramide.py en donnait 10)
  '@media(min-width:801px){.nav{grid-template-columns:repeat(11,1fr)!important}}#etudeNav{cursor:pointer}'
  '</style>\n')
m = re.search(r'<style id="koun-etude-style">.*?</style>\n', s, re.S)
if m:
    s = s[:m.start()] + STYLE + s[m.end():]
else:
    assert s.count('</head>') == 1
    s = s.replace('</head>', STYLE + '</head>')

NAV = '<div class="item" id="navPyramide" role="button" tabindex="0">△ PYRAMIDE</div>'
ETU = '<div class="item" id="etudeNav" role="button" tabindex="0">▦ ÉTUDE</div>'
if ETU not in s:
    assert s.count(NAV + '</nav>') == 1, 'bouton PYRAMIDE introuvable en fin de barre'
    s = s.replace(NAV + '</nav>', NAV + ETU + '</nav>')

open(P, 'w', encoding='utf-8').write(s)
print('millions/1.html : %d octets' % len(s.encode('utf-8')))
