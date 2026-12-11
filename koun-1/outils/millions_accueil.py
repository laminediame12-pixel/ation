# Accueil du fichier 1 (millions/1.html) allégé. Propriétaire, 2026-12-04 : « On continue le boostage du système sur le fichier 1. Maintenant, on
# réorganise l'interface. Dans la page d'accueil, enlève ces fenêtres ; si possible, supprime-les si elles n'ont pas d'utilité : Σ SOMME DE 8 MAISONS,
# ▣ INDICATEURS & TENDANCES, FIGURES INCIDENTOGÈNES PRÉSENTES, ⌂ MAISONS VULNÉRABLES. Ces écritures, « Analyse complète • 3 couches • 16 figures
# • 4 relations • 256 combinaisons » et « ⚽ Match R1 / R7 : M9 / M15 », qui sont dans la fenêtre en tête : enlève-les aussi. »
# Supprimé, avec le code qui ne servait qu'à cela :
#   a) en-tête : la ligne de présentation et « Match · R1 / R7 » ; le statut du thème (THÈME VALIDÉ) reste, à droite de MILLIONS ;
#   b) Σ SOMME DE 8 MAISONS (sous le thème du contrôle) : son panneau, ses fonctions, son appel dans renderVerdicts et son initialisation. La fenêtre
#      THÈME a les maisons de calcul, qui font la somme des figures des maisons choisies. combineMany8, utilisée par les validations, reste ;
#   c) ▣ INDICATEURS & TENDANCES : résidence, réseau, BTTS, activation et verdict, déjà affichés (verdict global, détail, moteurs 1 à 3) ;
#   d) ♨ FIGURES INCIDENTOGÈNES PRÉSENTES : la liste des signaux du moteur incidents. Le moteur incidents reste, avec son verdict, son indice fort et
#      son résumé ;
#   e) ⌂ MAISONS VULNÉRABLES (deux fenêtres : colonne de gauche et colonne des incidents) : texte fixe (M6 · Terre / Air, M12 · Eau / Feu), sans calcul.
#      Le moteur incidents garde ses maisons vulnérables (INCIDENT_VULNERABLE_HOUSES).
#   f) THÈME — 16 MAISONS, sur téléphone (propriétaire, 2026-12-11 : « enlève les THÈME — 16 MAISONS cases qui s'affichent à l'interface au-dessus
#      du verdict en mode mobile ») : sous 800 px, les colonnes se suivent et la grille des 16 maisons du contrôle du thème passait au-dessus du
#      verdict. Elle est masquée sous 800 px (bloc de style koun-accueil-style) ; sur grand écran, elle reste dans la colonne de gauche. La fenêtre
#      THÈME montre toujours les 16 maisons.
# Chaque retrait porte sur un texte exact. Déjà fait → ignoré ; sinon le texte doit être présent le nombre de fois attendu. À la fin, plus aucune trace
# des fenêtres ni de leurs identifiants dans la page.
import re
D = '/home/user/ation/koun-1/'
P = D + 'millions/1.html'
s = open(P, encoding='utf-8').read()
avant = len(s.encode('utf-8'))

def retire(texte, nom, fois=1):
    global s
    n = s.count(texte)
    if n == 0:
        return
    assert n == fois, '%s : %d occurrence(s), %d attendue(s)' % (nom, n, fois)
    s = s.replace(texte, '')

def retire_re(motif, nom, fois=1, flags=0):
    global s
    n = len(re.findall(motif, s, flags))
    if n == 0:
        return
    assert n == fois, '%s : %d occurrence(s), %d attendue(s)' % (nom, n, fois)
    s = re.sub(motif, '', s, flags=flags)

def remplace(avant_, apres, nom):
    global s
    if apres in s and avant_ not in s:
        return
    assert s.count(avant_) == 1, '%s : %d occurrence(s) du texte d\'origine' % (nom, s.count(avant_))
    s = s.replace(avant_, apres)

def retire_bloc(debut, fin, nom, doit_contenir, max_car):
    """retire s[debut : fin[ (fin exclue) ; le bloc doit contenir doit_contenir et rester court"""
    global s
    if debut not in s:
        return
    assert s.count(debut) == 1, nom + ' : début présent plusieurs fois'
    a = s.index(debut); b = s.index(fin, a)
    bloc = s[a:b]
    assert all(x in bloc for x in doit_contenir) and len(bloc) <= max_car, nom + ' : bloc inattendu (%d caractères)' % len(bloc)
    s = s[:a] + s[b:]

# a) En-tête
retire('  <div class="subtitle">Analyse complète &nbsp;•&nbsp; 3 couches &nbsp;•&nbsp; 16 figures &nbsp;•&nbsp; 4 relations &nbsp;•&nbsp; 256 combinaisons</div>\n', 'ligne de présentation')
retire('<div class="top-match">⚽ &nbsp; Match<b id="topR1R7Status">R1 / R7 : EN ATTENTE</b></div>', 'Match · R1 / R7')
retire("  const r=document.getElementById('topR1R7Status');\n", 'statut R1 / R7 (lecture)')
retire("  if(r){\n    r.textContent=e1?.rot ? `R1 / R7 : M${e1.rot.r1} / M${e1.rot.r7}` : 'R1 / R7 : EN ATTENTE';\n  }\n", 'statut R1 / R7 (écriture)')
retire(" if(document.getElementById('topR1R7Status'))document.getElementById('topR1R7Status').textContent='R1 / R7 : EN ATTENTE';\n", 'statut R1 / R7 (effacement)')
retire('.subtitle{font-size:11px;color:#a8c5d7;border-left:1px solid #164461;padding-left:18px;line-height:1.5}', 'style de la ligne de présentation')
retire('.subtitle{border-left:0;padding-left:0}', 'style de la ligne de présentation (téléphone)')
retire('.top-match{border-left:1px solid #15415e;padding-left:18px;font-size:10px}.top-match b{display:block;color:#42e8ff;font-size:11px;margin-top:2px}', 'style de Match')
# deux éléments dans l'en-tête : MILLIONS à gauche, le statut du thème à droite (sur téléphone, l'un sous l'autre, comme avant)
remplace('.topbar{display:grid;grid-template-columns:1.35fr 1fr 1fr;', '.topbar{display:grid;grid-template-columns:1fr auto;', 'colonnes de l\'en-tête')
remplace(' .topbar{min-height:74px;padding:10px 15px;grid-template-columns:1.35fr 1fr 1fr;gap:16px}', ' .topbar{min-height:74px;padding:10px 15px;grid-template-columns:1fr auto;gap:16px}', 'colonnes de l\'en-tête (écran large)')

# b) Σ SOMME DE 8 MAISONS
retire_bloc('<div class="sum8-panel">', '\n</div>\n<div class="control-mode-panel mode4d"', 'panneau de la somme de 8 maisons', ['Σ SOMME DE 8 MAISONS', 'id="sum-result"'], 4000)
retire_bloc("const SUM8_SLOTS=['sumHouse1'", 'function combineMany8(figs){', 'fonctions de la somme (1)', ['populateSum8HouseSelect', 'sum8RotationOrder'], 2000)
retire_bloc('function sum8Exists(fig,theme)', '\nfunction run(options={}){', 'fonctions de la somme (2)', ['renderSum8Selectors', 'calculateHouseSum8', 'function initSum8(){'], 6000)
retire_re(r"[ \t]*try\{ renderSum8Selectors\(t\); calculateHouseSum8\(t\); \}\n[ \t]*catch\(err\)\{ console\.error\('MILLIONS somme 8',err\); \}\n", 'appel de la somme dans renderVerdicts')
retire('initSum8();\n', 'initialisation de la somme')
retire_re(r'(?m)^\.sum8-panel\{[^\n]*\n', 'styles de la somme')
remplace('.control-theme-cell .mini-dots,.sum8-symbol .mini-dots,.sum8-symbol .dots{margin:4px auto!important}', '.control-theme-cell .mini-dots{margin:4px auto!important}', 'style partagé avec la somme')

# c) ▣ INDICATEURS & TENDANCES
retire_re(r'<section class="card"><div class="card-title cyan">▣ INDICATEURS & TENDANCES</div>.*?</section>\n', 'fenêtre des indicateurs', 1, re.S)
retire_re(r"(?m)^[ \t]*setUI\('ind(?:Res|Rel|Act|Verdict|BTTS)',[^\n]*\n", 'remplissage des indicateurs', 5)
retire('.indicators{display:grid;gap:0}', 'style des indicateurs')
retire('.indicator{display:grid;grid-template-columns:22px 1fr;gap:6px;padding:6px 0;border-bottom:1px solid #123148;font-size:9px}', 'style d\'un indicateur')

# d) ♨ FIGURES INCIDENTOGÈNES PRÉSENTES
retire_re(r'<section class="card"><div class="card-title cyan">♨ FIGURES INCIDENTOGÈNES PRÉSENTES</div>.*?</section>\n', 'fenêtre des figures incidentogènes', 1, re.S)
retire_re(r"[ \t]*setUIHTML\('incidentListMini',sig\.length\n[^\n]*\n[^\n]*\);\n", 'remplissage des figures incidentogènes')

# e) ⌂ MAISONS VULNÉRABLES (deux fenêtres)
retire_re(r'<section class="card"><div class="card-title cyan">⌂ MAISONS VULNÉRABLES</div>.*?</section>\n', 'fenêtres des maisons vulnérables', 2, re.S)

# f) THÈME — 16 MAISONS masqué sur téléphone (le bloc de style est remplacé s'il existe déjà)
STYLE = '<style id="koun-accueil-style">@media(max-width:800px){.control-theme-preview{display:none!important}}</style>\n'
m = re.search(r'<style id="koun-accueil-style">.*?</style>\n', s, re.S)
if m:
    s = s[:m.start()] + STYLE + s[m.end():]
else:
    assert s.count('</head>') == 1
    s = s.replace('</head>', STYLE + '</head>')

# Contrôle : plus aucune trace des fenêtres ni de leurs identifiants ; ce qui sert ailleurs est resté
for x in ('SOMME DE 8 MAISONS', 'INDICATEURS & TENDANCES', 'INCIDENTOGÈNES PRÉSENTES', 'MAISONS VULNÉRABLES', 'Analyse complète', '256 combinaisons', 'topR1R7Status', 'top-match',
          'sum8', 'SUM8', 'sumHouse1', 'sum-result', 'incidentListMini', "'indRes'", "'indRel'", "'indAct'", "'indVerdict'", "'indBTTS'", 'class="subtitle"', 'class="indicator'):
    assert x not in s, 'reste dans la page : ' + x
for x in ('id="controlThemeGrid"', 'id="koun-accueil-style"', 'function combineMany8(figs){', 'id="topThemeStatus"', 'function updateTopValidationStatus(', "setUIHTML('incidentUI'", 'id="strongIndex"', 'id="incidentSummary"', 'INCIDENT_VULNERABLE_HOUSES'):
    assert x in s, 'manque dans la page : ' + x

open(P, 'w', encoding='utf-8').write(s)
print('millions/1.html : %d octets (%d retirés)' % (len(s.encode('utf-8')), avant - len(s.encode('utf-8'))))
