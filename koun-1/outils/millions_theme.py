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
  '#themePyramid .k-cell{position:relative}#themePyramid .k-anta{position:absolute;bottom:2px;width:7px;height:7px;background:#ff0000;border-radius:1px;box-shadow:0 0 0 1px rgba(0,0,0,.45)}'
  '#themePyramid .pyr-row .k-cell.k-cell-anta{padding-bottom:9px}#themePyramid .k-anta-g{left:2px}#themePyramid .k-anta-d{right:2px}#themeWindow .k-sw.k-anta-sw{transform:none;background:#ff0000;color:#ff0000;border-radius:1px;box-shadow:none}'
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
  '#themeWindow .k-calc{border:1px solid #164a68;border-radius:8px;background:#061522;padding:8px 10px;margin-top:8px}'
  '#themeWindow .k-calc-t{color:#56ddff;font-size:10px;font-weight:1000;letter-spacing:.06em;margin-bottom:6px}'
  '#themeWindow .k-calc-t small{display:block;color:#8ea9b8;font-weight:400;letter-spacing:0;font-size:9px;margin-top:2px}'
  '#themeWindow .k-calc-pre{display:flex;flex-wrap:wrap;gap:4px;margin:0 0 7px}#themeWindow .k-calc-pre span{flex-basis:100%;color:#8ea9b8;font-size:9px;margin-top:3px}'
  '#themeWindow .k-calc-b{padding:5px 7px;font-size:9px;font-weight:700;color:#cfe3ee}#themeWindow .k-calc-imp{border-color:#8f7410;color:#ffe08a}'
  '#themeWindow .k-calc-c{display:flex;align-items:center;gap:8px;color:#8ea9b8;font-size:10px;margin:0 0 7px}'
  '#themeWindow .k-calc-c select{background:#07141f;color:#eaf8ff;border:1px solid #164a68;border-radius:4px;padding:4px 5px;font-size:10px}'
  '#themeWindow .k-calc-g{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:4px;margin:0 0 7px}'
  '#themeWindow .k-calc-m{border:1px solid #174a68;border-radius:5px;background:#04111c;color:#cfe3ee;font-size:9px;padding:5px 2px;cursor:pointer;text-align:center;line-height:1.35;overflow-wrap:anywhere}'
  '#themeWindow .k-calc-m b{display:block;color:#56ddff;font-size:9px}#themeWindow .k-calc-m.on{background:linear-gradient(180deg,#1255b6,#082f70);border-color:#238bff;color:#fff}#themeWindow .k-calc-m.on b{color:#fff}'
  '#themeWindow .k-calc-o{border-top:1px solid #123a52;padding-top:7px;color:#8ea9b8;font-size:10px;line-height:1.5}'
  '#themeWindow .k-calc-f{display:flex;align-items:center;gap:10px;color:#dff7ff;font-size:12px;font-weight:1000}'
  '#themeWindow .k-calc-f .k-pts{width:auto!important;margin:0!important;gap:3px;flex:0 0 auto}#themeWindow .k-calc-f .k-pts .dot-row{height:7px}'
  '#themeWindow .k-calc-f .k-pts .dot-row.two{gap:6px!important}#themeWindow .k-calc-f .k-pts .dot-row .dot{width:6px;height:6px}'
  '#themeWindow .k-calc-o.pr .k-calc-f .dot{background:#22c55e!important}#themeWindow .k-calc-o.ab .k-calc-f .dot{background:#ff6683!important}'
  '#themeWindow .k-calc-p{font-weight:900}#themeWindow .k-calc-o.pr .k-calc-p{color:#22c55e}#themeWindow .k-calc-o.ab .k-calc-p{color:#ff6683}'
  '#themeWindow .k-calc-s{color:#9eb8c7;font-size:9.5px;margin-top:3px}#themeWindow .k-calc-s b{color:#dff7ff}#themeWindow .k-calc-l{margin-top:6px}'
  '#themeWindow .k-calc-i{border:1px solid #8f7410;border-radius:6px;background:#04111c;padding:6px 8px;margin-top:7px}'
  '#themeWindow .k-calc-it{color:#ffe08a;font-weight:900}#themeWindow .k-calc-n{color:#ff6683;font-weight:700;font-size:9.5px}'
  '#themePyramid .k-vd{align-self:center;justify-self:end;width:100%;max-width:250px;border:1px solid var(--kc);border-radius:8px;background:linear-gradient(145deg,#082236,#03101b);padding:9px 11px;color:#dff7ff;box-shadow:0 0 18px rgba(0,150,255,.12)}'
  '.k-v1{--kc:#ffd42a}.k-v2{--kc:#a9b4ff}.k-vn{--kc:#56ddff}#themePyramid .k-vd-liste{--kc:#2a6f96}'
  '#themePyramid .k-vd-t{font-size:9px;font-weight:1000;letter-spacing:.08em;color:#56ddff;margin-bottom:7px}'
  '#themePyramid .k-vd-l{display:flex;align-items:center;gap:8px;color:var(--kc)}'
  '#themePyramid .k-vd-l b{display:inline-flex;align-items:center;justify-content:center;min-width:28px;height:28px;border:2px solid currentColor;border-radius:6px;font-size:17px;font-weight:1000}'
  '#themePyramid .k-vd-l span{font-size:12px;font-weight:1000;letter-spacing:.06em}'
  '#themePyramid .k-vd-e{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-top:7px;font-size:13px;font-weight:900;color:#fff;overflow-wrap:anywhere}'
  '#themePyramid .k-vd-s{margin-top:4px;font-size:9px;color:#8ea9b8}'
  '#themePyramid .k-vd-li{display:flex;align-items:center;gap:6px;padding:4px 0;border-top:1px solid #123a52;font-size:10px;color:#dff7ff}'
  '#themePyramid .k-vd-li b{min-width:20px;color:#8ea9b8}#themePyramid .k-vd-li i{font-style:normal;font-weight:1000;color:var(--kc);min-width:12px}'
  '#themePyramid .k-vd-li span{display:flex;align-items:center;gap:4px;flex-wrap:wrap;overflow-wrap:anywhere}'
  '#themeWindow .k-chaine td.k-v1{color:#ffd42a}#themeWindow .k-chaine td.k-v2{color:#a9b4ff}'
  '#themeWindow .k-chaine .k-duel{display:block;color:#8ea9b8;font-size:9px;font-weight:400}#themeWindow .k-chaine .k-p1{color:#ffd42a;font-weight:900}#themeWindow .k-chaine .k-p7{color:#a9b4ff;font-weight:900}'
  '#themePyramid .k-mg{align-self:center;justify-self:start;width:100%;max-width:280px;border:1px solid #2a6f96;border-radius:8px;background:linear-gradient(145deg,#082236,#03101b);padding:8px 10px;color:#dff7ff;box-shadow:0 0 18px rgba(0,150,255,.12)}'
  '#themePyramid .k-mg-t{font-size:9px;font-weight:1000;letter-spacing:.08em;color:#56ddff;margin-bottom:5px}#themePyramid .k-mg-t small{display:block;font-size:8px;font-weight:700;letter-spacing:0;color:#8ea9b8}'
  '#themePyramid .k-mg-p{padding:4px 0;border-top:1px solid #123a52}#themePyramid .k-mg-n{font-size:9px;color:#8ea9b8;overflow-wrap:anywhere}#themePyramid .k-mg-n b{font-weight:1000;margin-right:4px}'
  '#themePyramid .k-mg1 .k-mg-n b{color:#ffd42a}#themePyramid .k-mg2 .k-mg-n b{color:#a9b4ff}'
  '#themePyramid .k-mg-f{font-size:10px;font-weight:800;color:#fff;overflow-wrap:anywhere}#themePyramid .k-mg-f i{font-style:normal;color:#56ddff;font-weight:1000}#themePyramid .k-mg-r{font-size:10px;font-weight:1000;color:#56ddff}'
  '@media(max-width:700px){#themePyramid{row-gap:10px}#themePyramid .pyr-row .k-cell{width:calc(100% - 2px);padding:3px 0 4px;border-radius:5px}'
  '#themePyramid .k-cell .pyr-num{font-size:7px}#themePyramid .k-cell .pyr-num b{display:block}'
  '#themePyramid .k-part{padding:3px 0}#themePyramid .k-pts{gap:2px}#themePyramid .k-pts .dot-row{height:5px}#themePyramid .k-pts .dot-row.two{gap:4px!important}#themePyramid .k-pts .dot-row .dot{width:4px;height:4px}#themePyramid .k-petit .dot-row.two{gap:2px!important}'
  '#themePyramid .k-cell-sup .k-part{flex-direction:column;align-items:center}#themePyramid .k-sup{gap:2px 1px}'
  '#themeWindow .k-chaine{padding:7px 6px}#themeWindow .k-chaine table{min-width:0;font-size:9px}#themeWindow .k-chaine th,#themeWindow .k-chaine td{padding:3px 3px}#themeWindow .k-chaine td:nth-child(2){white-space:nowrap}'
  '#themePyramid .k-vd{padding:5px 5px;border-radius:6px}#themePyramid .k-vd-t{font-size:7px;letter-spacing:.03em;margin-bottom:4px}#themePyramid .k-vd-l{gap:4px;flex-wrap:wrap}'
  '#themePyramid .k-vd-l b{min-width:18px;height:18px;font-size:11px;border-width:1px}#themePyramid .k-vd-l span{font-size:8px;letter-spacing:0}#themePyramid .k-vd-e{font-size:9px;gap:3px;margin-top:4px}#themePyramid .k-vd-s{font-size:7px}'
  '#themePyramid .k-vd-li{font-size:8px;gap:3px;flex-wrap:wrap}#themePyramid .k-vd-li b{min-width:0}'
  '#themePyramid .k-mg{padding:5px 5px;border-radius:6px}#themePyramid .k-mg-t{font-size:7px;letter-spacing:.03em;margin-bottom:3px}#themePyramid .k-mg-t small{font-size:6.5px}'
  '#themePyramid .k-mg-p{padding:3px 0}#themePyramid .k-mg-n{font-size:7px}#themePyramid .k-mg-f,#themePyramid .k-mg-r{font-size:7.5px}'
  '#themeWindow .k-tab{padding:6px 8px}#themeWindow .k-abs-g{grid-template-columns:repeat(2,minmax(0,1fr))}#themeWindow .k-abs-c{gap:7px;padding:5px 6px}'
  '#themeWindow .k-calc{padding:7px 6px}#themeWindow .k-calc-g{grid-template-columns:repeat(4,minmax(0,1fr))}#themeWindow .k-calc-b{font-size:8px;padding:5px 6px}}'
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
