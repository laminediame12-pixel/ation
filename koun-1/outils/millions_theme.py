# Fenêtre « THÈME » de la page MILLIONS (millions/1.html), demande du propriétaire du 2026-12-04 :
# « Dans la partie thème on fait la représentation des figures résultantes dans les maisons, ainsi que les niveaux d'activation par la base
#   du point 1. Les dérivations aussi. En bas, enlève les fenêtres de R1 et R7, aussi validation et thème principal, pour mettre les figures absentes. »
# 1) Recopie millions/theme-koun.js dans un bloc de script placé juste après le bloc du moteur Koun (outils/millions_verdict.py doit être passé avant).
#    Relancer l'outil après une mise à jour du module remplace le bloc ; le style est remplacé de la même façon.
# 2) Branche la fenêtre : renderThemeWindow() appelle kounThemeWindowUI() à la place de l'ancienne pyramide (base seule) et des quatre cases
#    R1, R7, VALIDATION, THÈME PRINCIPAL ; la barre des vues et les notes sont placées autour de la pyramide.
# Chaque retouche cherche un texte exact de la page : déjà faite → ignorée ; sinon le texte d'origine doit être présent une seule fois.
import re
D = '/home/user/ation/koun-1/'
P = D + 'millions/1.html'
s = open(P, encoding='utf-8').read()
assert '<!--/KOUN-MOTEUR-->\n' in s, 'le moteur Koun doit être recopié avant : python3 outils/millions_verdict.py'

module = open(D + 'millions/theme-koun.js', encoding='utf-8').read()
assert '</script' not in module.lower() and '<!--' not in module, 'theme-koun.js ne peut pas être recopié tel quel dans un script'
DEBUT, FIN = '<!--KOUN-THEME-->', '<!--/KOUN-THEME-->'
bloc = (DEBUT + '\n<script id="koun-theme">\n/* Fenêtre THÈME recopiée par outils/millions_theme.py depuis millions/theme-koun.js. Ne pas modifier ici. */\n'
        + module.rstrip() + '\n</script>\n' + FIN + '\n')
if DEBUT in s:
    a = s.index(DEBUT); b = s.index(FIN, a) + len(FIN) + 1
    s = s[:a] + bloc + s[b:]
else:
    i = s.index('<!--/KOUN-MOTEUR-->\n') + len('<!--/KOUN-MOTEUR-->\n')
    s = s[:i] + bloc + s[i:]

STYLE = ('<style id="koun-theme-style">'
  '#themeWindow .k-bar{margin:0 0 2px}#themeWindow .k-tabs{display:flex;flex-wrap:wrap;gap:5px;margin:0 0 7px}'
  '#themeWindow .k-tab{flex:0 0 auto;padding:6px 10px;font-size:9px;letter-spacing:.05em;color:#9fd8f0}'
  '#themeWindow .k-tab.on{background:linear-gradient(180deg,#1255b6,#082f70);border-color:#238bff;color:#fff}'
  '#themeWindow .k-cap{color:#9eb8c7;font-size:10px;line-height:1.5;margin:0 0 4px}#themeWindow .k-cap b{color:#dff7ff}'
  '#themeWindow .k-warn{color:#ff6683;font-weight:900}#themeWindow .k-vert{color:#22c55e;font-weight:900}'
  '#themePyramid{row-gap:14px}'
  '#themePyramid .pyr-row .k-cell{width:calc(100% - 6px);min-height:0;padding:4px 2px 5px;justify-content:flex-start}'
  '#themePyramid .k-cell .pyr-num{font-size:8px;margin-bottom:1px;white-space:nowrap}#themePyramid .pyr-num .k-t1,#themePyramid .pyr-num .k-t7{font-weight:1000}'
  '#themePyramid .k-part{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;width:100%;padding:4px 0}'
  '#themePyramid .k-res{border-top:1px solid #2f6688}'
  '#themePyramid .k-pts{width:auto!important;gap:3px;margin:0 auto!important;transform:none}'
  '#themePyramid .k-pts .dot-row{height:8px}#themePyramid .k-pts .dot-row.two{gap:7px!important}#themePyramid .k-pts .dot-row .dot{width:7px;height:7px}'
  '#themePyramid .k-pts .dot.k-act{box-shadow:0 0 6px currentColor}'
  '.k-a1{background:#3b82f6!important;color:#3b82f6}.k-a7{background:#ef4444!important;color:#ef4444}.k-aj{background:#eab308!important;color:#eab308}'
  '.k-a17{background:linear-gradient(135deg,#3b82f6 50%,#ef4444 50%)!important;color:#a855f7}'
  '.k-t1{color:#ffd42a}.k-t7{color:#a9b4ff}'
  '#themePyramid .k-cell-sup .k-part{flex-direction:row;align-items:flex-start;gap:5px}'
  '#themePyramid .k-sup{display:grid;grid-template-columns:repeat(2,auto);gap:3px;align-content:start}#themePyramid .k-sup-f{display:block;line-height:0}'
  '#themePyramid .k-petit{gap:1px!important}#themePyramid .k-petit .dot-row{height:4px!important}#themePyramid .k-petit .dot-row.two{gap:2px!important}'
  '#themePyramid .k-petit .dot-row .dot{width:3px!important;height:3px!important;background:#7f93a1!important}'
  '#themePyramid .k-eq .k-petit .dot-row .dot{background:#22c55e!important}'
  '#themeWindow .k-note{margin:2px 0 8px}#themeWindow .k-leg{color:#8ea9b8;font-size:9px;line-height:1.8;text-align:center;margin:0 0 8px}#themeWindow .k-leg b{color:#dff7ff}'
  '#themeWindow .k-sw{display:inline-block;width:7px;height:7px;transform:rotate(45deg);margin:0 3px 0 2px;vertical-align:0;box-shadow:0 0 5px currentColor}'
  '#themeWindow .k-chaine,#themeWindow .k-abs{border:1px solid #164a68;border-radius:8px;background:#061522;padding:8px 10px}'
  '#themeWindow .k-chaine{margin:0 0 8px;overflow-x:auto}'
  '#themeWindow .k-chaine-t,#themeWindow .k-abs-t{color:#56ddff;font-size:10px;font-weight:1000;letter-spacing:.06em;margin-bottom:6px}'
  '#themeWindow .k-chaine-t small,#themeWindow .k-abs-t small{display:block;color:#8ea9b8;font-weight:400;letter-spacing:0;font-size:9px;margin-top:2px}'
  '#themeWindow .k-chaine table{border-collapse:collapse;width:100%;min-width:560px;font-size:10px;color:#cfe3ee}'
  '#themeWindow .k-chaine th,#themeWindow .k-chaine td{border-bottom:1px solid #123a52;padding:4px 6px;text-align:left;vertical-align:top}'
  '#themeWindow .k-chaine th{color:#8ea9b8;font-weight:900;font-size:9px}#themeWindow .k-chaine tr.k-lien{cursor:pointer}'
  '#themeWindow .k-chaine tr.k-lien:hover td{background:rgba(35,139,255,.07)}#themeWindow .k-chaine tr.on td{background:rgba(35,139,255,.16)}'
  '#themeWindowInfo.k-info{display:block}'
  '#themeWindow .k-abs-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px}'
  '#themeWindow .k-abs-c{display:flex;align-items:center;gap:10px;border:1px solid #174a68;border-left-width:4px;border-radius:6px;padding:6px 8px;color:#dff7ff;font-size:10px;background:#04111c}'
  '#themeWindow .k-abs-c .k-pts{width:auto!important;margin:0!important;gap:3px;flex:0 0 auto}'
  '#themeWindow .k-abs-c .k-pts .dot-row{height:7px}#themeWindow .k-abs-c .k-pts .dot-row.two{gap:6px!important}#themeWindow .k-abs-c .k-pts .dot-row .dot{width:6px;height:6px}'
  '#themeWindow .k-abs-c small{display:block;color:#8ea9b8;font-size:9px;margin-top:2px}#themeWindow .k-abs-vide{color:#22c55e;font-size:10px}'
  '#themeWindow .k-err{color:#ff6683;text-align:center;padding:30px;font-weight:900;grid-column:1/-1}'
  '@media(max-width:700px){#themePyramid{row-gap:10px}#themePyramid .pyr-row .k-cell{width:calc(100% - 2px);padding:3px 0 4px;border-radius:5px}'
  '#themePyramid .k-cell .pyr-num{font-size:7px}#themePyramid .k-cell .pyr-num b{display:block}'
  '#themePyramid .k-part{padding:3px 0}#themePyramid .k-pts{gap:2px}#themePyramid .k-pts .dot-row{height:5px}#themePyramid .k-pts .dot-row.two{gap:4px!important}#themePyramid .k-pts .dot-row .dot{width:4px;height:4px}#themePyramid .k-petit .dot-row.two{gap:2px!important}'
  '#themePyramid .k-cell-sup .k-part{flex-direction:column;align-items:center}#themePyramid .k-sup{gap:2px 1px}'
  '#themeWindow .k-chaine{padding:7px 6px}#themeWindow .k-chaine table{min-width:0;font-size:9px}#themeWindow .k-chaine th,#themeWindow .k-chaine td{padding:3px 3px}#themeWindow .k-chaine td:nth-child(2){white-space:nowrap}'
  '#themeWindow .k-tab{padding:6px 8px}#themeWindow .k-abs-g{grid-template-columns:repeat(2,minmax(0,1fr))}#themeWindow .k-abs-c{gap:7px;padding:5px 6px}}'
  '</style>')
m = re.search(r'<style id="koun-theme-style">.*?</style>', s, re.S)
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

retouche('<div class="theme-window-sub">THÈME LIÉ AU THÈME PRINCIPAL · FIGURES + SYMBOLES DES POINTS</div>',
         '<div class="theme-window-sub">MOTEUR KOUN · BASE ET RÉSULTANTE DANS CHAQUE MAISON · NIVEAUX ACTIVÉS · THÈMES DÉRIVÉS · FIGURES ABSENTES</div>', 'sous-titre de la fenêtre')
retouche('<div id="themePyramid" class="theme-pyramid"></div><div id="themeWindowInfo" class="theme-window-info"></div>',
         '<div id="kounThemeBar" class="k-bar"></div><div id="themePyramid" class="theme-pyramid"></div><div id="kounThemeNote" class="k-note"></div><div id="themeWindowInfo" class="theme-window-info"></div>', 'zones de la fenêtre')

# renderThemeWindow : l'ancienne pyramide (base seule) et les quatre cases du bas sont remplacées par l'appel au module.
APPEL = ("  // Propriétaire, 2026-12-04 : chaque maison montre la base et la résultante avec les niveaux activés, les thèmes dérivés aussi ; en bas,\n"
         "  // les figures absentes à la place des cases R1, R7, VALIDATION et THÈME PRINCIPAL. Tout est calculé par le moteur Koun (millions/theme-koun.js).\n"
         "  kounThemeWindowUI(theme,out,info);\n")
if APPEL not in s:
    corps = re.compile(r"  // Disposition exacte récupérée de l'ancien moteur V8 :\n.*?\n  if\(info\)info\.innerHTML=`<div class=\"theme-info-box\"><b>R1</b>[^\n]*\n", re.S)
    trouves = corps.findall(s)
    assert len(trouves) == 1 and 'THÈME PRINCIPAL' in trouves[0] and 'VALIDATION' in trouves[0], 'renderThemeWindow : corps d\'origine introuvable'
    i = s.index('function renderThemeWindow(){')
    assert i < s.index(trouves[0]) < s.index('function openThemeWindow(')
    s = s.replace(trouves[0], APPEL)

open(P, 'w', encoding='utf-8').write(s)
print('millions/1.html :', len(s.encode('utf-8')), 'octets')
