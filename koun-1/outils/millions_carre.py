# Fenêtre « CARRÉ » de la page MILLIONS (millions/1.html), demande du propriétaire du 2026-12-04 :
# « Le carré des 16 maisons : enlève les noms des figures dans les maisons et aussi les directions haut, bas, etc. ; laisse seulement la figure
#   et les indications des maisons. Et on va appliquer l'activation des figures de R1 et R7 comme dans le thème principal. »
# Chaque maison du carré garde son numéro (M1 … M16) et montre sa figure comme une maison de la pyramide de la fenêtre THÈME : base, trait,
# résultante, niveaux activés colorés selon le front de R1 et de R7 (fonctions kounLectureTheme, kounMaisonHTML, kounMaisonTitre et
# kounLegendeActivation de millions/theme-koun.js). Le nom de la figure, la direction (HAUT, BAS, GAUCHE, DROIT, CENTRE), le code de la figure
# et les étiquettes des côtés du plateau sont retirés. Les axes, les trajectoires et les panneaux sous le carré ne changent pas.
# À passer après outils/millions_verdict.py et outils/millions_theme.py. Chaque retouche : déjà faite → ignorée ; sinon le texte d'origine
# doit être présent une seule fois.
import re
D = '/home/user/ation/koun-1/'
P = D + 'millions/1.html'
s = open(P, encoding='utf-8').read()
assert '<!--/KOUN-THEME-->\n' in s and 'root.kounMaisonHTML' in s, 'la fenêtre THÈME doit être recopiée avant : python3 outils/millions_theme.py'

STYLE = ('<style id="koun-carre-style">'
  '.square-board-wrap{padding:8px 0 4px}'
  '#squareBoard .sq-cell{justify-content:center;gap:2px;padding:5px 3px}#squareBoard .sq-num{margin-bottom:2px}'
  '#squareBoard .k-part{display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;padding:5px 0}'
  '#squareBoard .k-res{border-top:1px solid #2f6688}'
  '#squareBoard .k-pts{width:auto!important;gap:3px;margin:0 auto!important;transform:none}'
  '#squareBoard .k-pts .dot-row{height:8px}#squareBoard .k-pts .dot-row.two{gap:7px!important}#squareBoard .k-pts .dot-row .dot{width:7px;height:7px}'
  '#squareBoard .k-pts .dot.k-act{box-shadow:0 0 6px currentColor}'
  '#squareWindow .k-note{max-width:720px;margin:2px auto 10px}#squareWindow .k-leg{color:#8ea9b8;font-size:9px;line-height:1.8;text-align:center}#squareWindow .k-leg b{color:#dff7ff}'
  '#squareWindow .k-sw{display:inline-block;width:7px;height:7px;transform:rotate(45deg);margin:0 3px 0 2px;vertical-align:0;box-shadow:0 0 5px currentColor}'
  '@media(max-width:700px){.square-board-wrap{padding:4px 0}#squareBoard{gap:5px;padding:6px}#squareBoard .sq-cell{padding:3px 1px;gap:1px}'
  '#squareBoard .sq-num{font-size:7px;margin-bottom:0}#squareBoard .k-part{padding:3px 0}#squareBoard .k-pts{gap:2px}'
  '#squareBoard .k-pts .dot-row{height:5px}#squareBoard .k-pts .dot-row.two{gap:5px!important}#squareBoard .k-pts .dot-row .dot{width:4px;height:4px}}'
  '</style>\n')
m = re.search(r'<style id="koun-carre-style">.*?</style>\n', s, re.S)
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

retouche('<div class="theme-window-sub">4 CASES PAR CÔTÉ · 4 CASES AU CENTRE · LIÉ AU THÈME PRINCIPAL</div>',
         '<div class="theme-window-sub">MOTEUR KOUN · BASE ET RÉSULTANTE DANS CHAQUE MAISON · NIVEAUX ACTIVÉS · LIÉ AU THÈME PRINCIPAL</div>', 'sous-titre du carré')
# Étiquettes des côtés du plateau (directions) retirées ; la légende des niveaux activés est placée sous le carré.
retouche('    <div class="square-board-wrap">\n'
         '      <div class="square-side-label top">CÔTÉ HAUT · M1–M4</div>\n'
         '      <div class="square-side-label right">CÔTÉ DROIT · M8 · M12 · M16</div>\n'
         '      <div class="square-side-label bottom">CÔTÉ BAS · M13–M16</div>\n'
         '      <div class="square-side-label left">CÔTÉ GAUCHE · M5 · M9 · M13</div>\n'
         '      <div id="squareBoard" class="square-board" role="grid" aria-label="Carré des 16 maisons"></div>\n'
         '    </div>\n',
         '    <div class="square-board-wrap">\n'
         '      <div id="squareBoard" class="square-board" role="grid" aria-label="Carré des 16 maisons"></div>\n'
         '    </div>\n'
         '    <div id="kounCarreNote" class="k-note"></div>\n', 'côtés du plateau et légende')
# Maisons : numéro et figure seulement (base, résultante, niveaux activés), calculés par le moteur Koun.
retouche("  out.innerHTML=Array.from({length:16},(_,i)=>{\n"
         "    const h=i+1;\n"
         "    const f=theme[h]||'—';\n",
         "  // Propriétaire, 2026-12-04 : dans chaque maison, seulement la figure et l'indication de la maison (ni nom, ni direction, ni code) ;\n"
         "  // la figure est dessinée comme dans le thème principal : base, résultante sous le trait, niveaux activés colorés (moteur Koun, millions/theme-koun.js).\n"
         "  const KL=typeof kounLectureTheme==='function'?kounLectureTheme(theme):null;\n"
         "  out.innerHTML=Array.from({length:16},(_,i)=>{\n"
         "    const h=i+1;\n"
         "    const f=theme[h]||'—';\n", 'carré : lecture Koun')
retouche("    const codeStr=typeof code==='function'?(code(f)||'—'):'—';\n"
         "    const symbol=typeof dots==='function'?dots(f,true):'';\n"
         "    return `<div class=\"${cls}\" role=\"gridcell\" data-house=\"${h}\">\n"
         "      <div class=\"sq-num\">M${h}</div>\n"
         "      <div class=\"sq-zone\">${squareZoneLabel(h)}</div>\n"
         "      <div class=\"sq-fig\">${f}</div>\n"
         "      <div class=\"sq-symbol\">${symbol}</div>\n"
         "      <div class=\"sq-code\">${codeStr}</div>\n"
         "    </div>`;\n"
         "  }).join('');\n",
         "    const symbol=typeof dots==='function'?dots(f,true):'';\n"
         "    return `<div class=\"${cls}\" role=\"gridcell\" data-house=\"${h}\"${KL?` title=\"${kounMaisonTitre(KL,h)}\"`:''}>\n"
         "      <div class=\"sq-num\">M${h}</div>\n"
         "      ${KL?kounMaisonHTML(KL,h):`<div class=\"sq-symbol\">${symbol}</div>`}\n"
         "    </div>`;\n"
         "  }).join('');\n"
         "  const kn=document.getElementById('kounCarreNote');\n"
         "  if(kn) kn.innerHTML=KL?kounLegendeActivation('cadre vert : centre du carré (M6, M7, M10, M11)'):'';\n", 'carré : maisons')

open(P, 'w', encoding='utf-8').write(s)
print('millions/1.html :', len(s.encode('utf-8')), 'octets')
