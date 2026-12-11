# Fenêtre « ✎ NOTE » de la page MILLIONS (millions/1.html). Propriétaire, 2026-12-11 : « Crée un bouton "Note" […] on aura trois sous partie de
# note : incidents, marquage, victoire. Ici je vais pouvoir enregistrer les [notes] pour chaque thème afin de comprendre le comportement de chaque
# Figure selon le thème ». Le module ne contient aucune règle : il lit le moteur Koun (KOUN4) comme la page.
# 1) Recopie millions/notes-koun.js dans un bloc de script placé juste avant </body>, après les autres blocs (noyau, moteur, barre, fenêtres, archive,
#    statistiques, ÉTUDE) : le module enveloppe window.kounRetour en dernier (le bouton Retour ferme d'abord la fenêtre NOTE).
# 2) Ajoute le bouton « ✎ NOTE » à la barre, après ÉTUDE (12 colonnes sur grand écran ; sur petit écran, 4 colonnes et 3 rangées pleines).
# Relancer l'outil remplace le bloc de script et le style ; le bouton n'est posé qu'une fois. À passer après outils/millions_etude.py.
import re
D = '/home/user/ation/koun-1/'
P = D + 'millions/1.html'
s = open(P, encoding='utf-8').read()
assert 'id="etudeNav"' in s, "l'onglet ÉTUDE doit être recopié avant : python3 outils/millions_etude.py"

module = open(D + 'millions/notes-koun.js', encoding='utf-8').read()
assert '</script' not in module.lower() and '<!--' not in module, 'notes-koun.js ne peut pas être recopié tel quel dans un script'
DEBUT, FIN = '<!--KOUN-NOTES-->', '<!--/KOUN-NOTES-->'
bloc = (DEBUT + '\n<script id="koun-notes">\n/* Fenêtre NOTE recopiée par outils/millions_notes.py depuis millions/notes-koun.js. Ne pas modifier ici. */\n'
        + module.rstrip() + '\n</script>\n' + FIN + '\n')
if DEBUT in s:
    a = s.index(DEBUT); b = s.index(FIN, a) + len(FIN) + 1
    s = s[:a] + bloc + s[b:]
else:
    assert s.count('</body>') == 1
    s = s.replace('</body>', bloc + '</body>')

STYLE = ('<style id="koun-notes-nav-style">'
  # grand écran : une colonne de plus pour le 12e bouton (la règle de outils/millions_etude.py en donnait 11)
  '@media(min-width:801px){.nav{grid-template-columns:repeat(12,1fr)!important}}#notesNav{cursor:pointer}'
  '</style>\n')
m = re.search(r'<style id="koun-notes-nav-style">.*?</style>\n', s, re.S)
if m:
    s = s[:m.start()] + STYLE + s[m.end():]
else:
    assert s.count('</head>') == 1
    s = s.replace('</head>', STYLE + '</head>')

ETU = '<div class="item" id="etudeNav" role="button" tabindex="0">▦ ÉTUDE</div>'
NOTE = '<div class="item" id="notesNav" role="button" tabindex="0">✎ NOTE</div>'
if NOTE not in s:
    assert s.count(ETU + '</nav>') == 1, 'bouton ÉTUDE introuvable en fin de barre'
    s = s.replace(ETU + '</nav>', ETU + NOTE + '</nav>')

open(P, 'w', encoding='utf-8').write(s)
print('millions/1.html : %d octets' % len(s.encode('utf-8')))
