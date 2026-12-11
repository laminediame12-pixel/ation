# Fenêtre « PYRAMIDE » de la page MILLIONS (millions/1.html), demande du propriétaire du 2026-12-07 :
# « Crée un bouton qui ouvre une page pour un thème pyramidal (base et résultante visibles), le thème au repos initial, avec la possibilité
#   de modifier les figures dans les maisons en y cliquant. »
# 1) Recopie millions/pyramide-koun.js dans un bloc de script placé juste après le bloc de la fenêtre THÈME (outils/millions_theme.py avant).
# 2) Ajoute le bouton « △ PYRAMIDE » à la barre (après ARCHIVES ; 10 colonnes sur grand écran) et la fenêtre, placée après la fenêtre THÈME.
# 3) Style : celui des maisons de la fenêtre THÈME, repris pour #pyramideKoun, plus le choix des figures.
# Relancer l'outil remplace le bloc de script et le style ; le bouton et la fenêtre ne sont posés qu'une fois.
import re
D = '/home/user/ation/koun-1/'
P = D + 'millions/1.html'
s = open(P, encoding='utf-8').read()
assert '<!--/KOUN-THEME-->\n' in s, 'la fenêtre THÈME doit être recopiée avant : python3 outils/millions_theme.py'

module = open(D + 'millions/pyramide-koun.js', encoding='utf-8').read()
assert '</script' not in module.lower() and '<!--' not in module, 'pyramide-koun.js ne peut pas être recopié tel quel dans un script'
DEBUT, FIN = '<!--KOUN-PYRAMIDE-->', '<!--/KOUN-PYRAMIDE-->'
bloc = (DEBUT + '\n<script id="koun-pyramide">\n/* Fenêtre PYRAMIDE recopiée par outils/millions_pyramide.py depuis millions/pyramide-koun.js. Ne pas modifier ici. */\n'
        + module.rstrip() + '\n</script>\n' + FIN + '\n')
if DEBUT in s:
    a = s.index(DEBUT); b = s.index(FIN, a) + len(FIN) + 1
    s = s[:a] + bloc + s[b:]
else:
    i = s.index('<!--/KOUN-THEME-->\n') + len('<!--/KOUN-THEME-->\n')
    s = s[:i] + bloc + s[i:]

Q = '#pyramideKoun'
STYLE = ('<style id="koun-pyramide-style">'
  '@media(min-width:801px){.nav{grid-template-columns:repeat(10,1fr)!important}}#navPyramide{cursor:pointer}'
  # petits écrans : 4 colonnes égales (le 10e bouton, plus large que RÉSEAU, ne doit pas élargir sa colonne au-delà de la barre)
  '@media(max-width:800px){.nav{grid-template-columns:repeat(4,minmax(0,1fr))!important}.nav .item{min-width:0}}'
  '@media(max-width:380px){.nav .item{letter-spacing:-.02em;font-size:9px;padding-left:2px;padding-right:2px}}@media(max-width:340px){.nav .item{font-size:8.5px}}'
  '#pyramideWindow .kp-bar{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px}#pyramideWindow .kp-bar .btn{padding:6px 10px;font-size:9px;letter-spacing:.05em}'
  '#pyramideWindow .k-cap{color:#9eb8c7;font-size:10px;line-height:1.5;margin:0 0 6px}#pyramideWindow .k-cap b{color:#dff7ff}'
  + Q + '{row-gap:14px}'
  + Q + ' .pyr-row .k-cell{width:calc(100% - 6px);min-height:0;padding:4px 2px 5px;justify-content:flex-start;cursor:pointer;font:inherit;color:inherit}'
  + Q + ' .kp-cell:hover{border-color:#56ddff;box-shadow:0 0 10px rgba(86,221,255,.25)}' + Q + ' .kp-cell:focus-visible{outline:2px solid #56ddff;outline-offset:1px}'
  + Q + ' .kp-cell.kp-mod{background:linear-gradient(145deg,#0b2a3d,#04131f)}' + Q + ' .kp-cell.kp-mod .pyr-num::after{content:" ✎";color:#56ddff}'
  + Q + ' .kp-cell.kp-sel{border-color:#22c55e!important;box-shadow:0 0 12px rgba(34,197,94,.45)}'
  + Q + ' .k-cell .pyr-num{font-size:8px;margin-bottom:1px;white-space:nowrap}' + Q + ' .pyr-num .k-t1,' + Q + ' .pyr-num .k-t7{font-weight:1000}'
  + Q + ' .k-part{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;width:100%;padding:4px 0}' + Q + ' .k-res{border-top:1px solid #2f6688}'
  + Q + ' .k-pts{width:auto!important;gap:3px;margin:0 auto!important;transform:none}' + Q + ' .k-pts .dot-row{height:8px}'
  + Q + ' .k-pts .dot-row.two{gap:7px!important}' + Q + ' .k-pts .dot-row .dot{width:7px;height:7px}' + Q + ' .k-pts .dot.k-act{box-shadow:0 0 6px currentColor}'
  + Q + ' .kp-nom{display:block;font-size:7px;color:#8ea9b8;line-height:1.1;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
  '#pyramideChoix:empty{display:none}#pyramideChoix{position:sticky;bottom:0;z-index:3;margin-top:8px}'
  '#pyramideWindow .kp-choix{border:1px solid #22c55e;border-radius:9px;background:#03121d;padding:8px;box-shadow:0 -6px 24px rgba(0,0,0,.6)}'
  '#pyramideWindow .kp-choix-t{display:flex;align-items:center;gap:8px;color:#dff7ff;font-size:11px;margin-bottom:7px}#pyramideWindow .kp-x{margin-left:auto;padding:3px 9px}'
  '#pyramideWindow .kp-grille{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:5px}'
  '#pyramideWindow .kp-fig{display:flex;flex-direction:column;align-items:center;gap:3px;border:1px solid #174a68;border-radius:7px;background:#061a29;color:#cfe3ee;padding:6px 2px;cursor:pointer;font:inherit;min-width:0}'
  '#pyramideWindow .kp-fig:hover{border-color:#56ddff}#pyramideWindow .kp-fig.on{border-color:#22c55e;background:#0a2a1c}#pyramideWindow .kp-fig.kp-repos small{color:#56ddff}'
  '#pyramideWindow .kp-fig span{font-size:8px;line-height:1.15;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}#pyramideWindow .kp-fig span b{color:#fff}'
  '#pyramideWindow .kp-fig small{font-size:7px;color:#8ea9b8}'
  '#pyramideWindow .kp-fig .k-pts{width:auto!important;gap:3px;margin:0 auto!important}#pyramideWindow .kp-fig .k-pts .dot-row{height:7px}'
  '#pyramideWindow .kp-fig .k-pts .dot-row.two{gap:6px!important}#pyramideWindow .kp-fig .k-pts .dot-row .dot{width:6px;height:6px}'
  '#pyramideWindow .kp-choix-b{margin-top:7px;text-align:right}#pyramideWindow .kp-choix-b .btn{font-size:9px;padding:5px 9px}'
  '#pyramideEtat{border:1px solid #164a68;border-radius:8px;background:#061522;padding:8px 10px;margin-top:8px;color:#cfe3ee;font-size:10px;line-height:1.7}'
  '#pyramideEtat b{color:#dff7ff}#pyramideEtat .k-vert{color:#22c55e;font-weight:900}#pyramideEtat .kp-gris{color:#8ea9b8}#pyramideEtat .k-warn{color:#ff6683;font-weight:900}'
  '#pyramideWindow .k-leg{color:#8ea9b8;font-size:9px;line-height:1.8;text-align:center;margin:6px 0 0}#pyramideWindow .k-leg b{color:#dff7ff}'
  '#pyramideWindow .k-sw{display:inline-block;width:7px;height:7px;transform:rotate(45deg);margin:0 3px 0 2px;vertical-align:0;box-shadow:0 0 5px currentColor}'
  '@media(max-width:700px){' + Q + '{row-gap:10px}' + Q + ' .pyr-row .k-cell{width:calc(100% - 2px);padding:3px 0 4px;border-radius:5px}'
  + Q + ' .k-cell .pyr-num{font-size:7px}' + Q + ' .k-cell .pyr-num b{display:block}' + Q + ' .k-part{padding:3px 0}' + Q + ' .k-pts{gap:2px}'
  + Q + ' .k-pts .dot-row{height:5px}' + Q + ' .k-pts .dot-row.two{gap:4px!important}' + Q + ' .k-pts .dot-row .dot{width:4px;height:4px}' + Q + ' .kp-nom{display:none}'
  '#pyramideWindow .kp-grille{grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}#pyramideWindow .kp-fig span{font-size:8px}}'
  '</style>\n')
m = re.search(r'<style id="koun-pyramide-style">.*?</style>\n', s, re.S)
if m:
    s = s[:m.start()] + STYLE + s[m.end():]
else:
    assert s.count('</head>') == 1
    s = s.replace('</head>', STYLE + '</head>')

def retouche(avant, apres, nom):
    global s
    if apres in s:
        return
    n = s.count(avant)
    assert n == 1, '%s : %d occurrence(s) du texte d\'origine' % (nom, n)
    s = s.replace(avant, apres)

NAV = '<div class="item" id="archivesNav" role="button" tabindex="0">▤ ARCHIVES</div>'
retouche(NAV + '</nav>', NAV + '<div class="item" id="navPyramide" role="button" tabindex="0">△ PYRAMIDE</div></nav>', 'bouton PYRAMIDE')

SW = lambda c: '<i class="k-sw ' + c + '"></i>'
FENETRE = ('<section class="theme-window" id="pyramideWindow" aria-hidden="true"><div class="theme-window-inner"><div class="theme-window-head"><div>'
  '<div class="theme-window-title">△ PYRAMIDE — THÈME AU REPOS INITIAL</div>'
  '<div class="theme-window-sub">BASE ET RÉSULTANTE DANS CHAQUE MAISON · CLIQUEZ UNE MAISON POUR CHANGER SA FIGURE</div></div>'
  '<button class="btn blue" type="button" data-act="quitter">FERMER</button></div>'
  '<div class="kp-bar"><button class="btn" type="button" data-act="repos">↺ REPOS INITIAL</button><button class="btn" type="button" data-act="calcule">◈ THÈME CALCULÉ</button></div>'
  '<div class="k-cap">Au repos, chaque figure est dans sa maison (figure n en M<i>n</i>). La <b>résultante</b> d’une maison est sa base additionnée à la figure de même numéro que la maison ; '
  'au repos, toutes les résultantes sont Populus. Cliquez une maison, puis une figure : la base change et la résultante est recalculée. R1 = maison dont le numéro est la figure de M1, R7 = R1 + 6.</div>'
  '<div id="pyramideKoun" class="theme-pyramid"></div><div id="pyramideChoix"></div><div id="pyramideEtat"></div>'
  '<div class="k-leg">Haut de chaque case : <b>base</b> · sous le trait : <b>résultante</b> (en M16, la base) · <b>niveau activé</b> : 2 points dans la résultante nés d’un niveau à 1 point de la base, coloré selon le front de la figure de base — '
  + SW('k-a1') + ' front de R1 · ' + SW('k-a7') + ' front de R7 · ' + SW('k-a17') + ' R1 et R7 du même front · ' + SW('k-aj') + ' autre front · cadre <span class="k-t1">jaune</span> : R1 · cadre <span class="k-t7">violet</span> : R7 · ✎ maison modifiée</div>'
  '</div></section>\n')
m = re.search(r'<section class="theme-window" id="pyramideWindow".*?</section>\n', s, re.S)
if m:
    s = s[:m.start()] + FENETRE + s[m.end():]
else:
    i = s.index('<section class="theme-window" id="themeWindow"')
    j = s.index('</section>\n', i) + len('</section>\n')
    s = s[:j] + FENETRE + s[j:]

open(P, 'w', encoding='utf-8').write(s)
print('millions/1.html : %d octets' % len(s.encode('utf-8')))
