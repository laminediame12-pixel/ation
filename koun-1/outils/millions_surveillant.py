# Le surveillant dans la page MILLIONS (millions/1.html, le fichier 1). Propriétaire, 2026-12-04 : « ajoute le surveillant fichier 1 ».
# 1) Recopie moteur4/surveillant.js (le même surveillant que koun.html) et son panneau millions/surveillant-koun.js dans un bloc de script placé après
#    les blocs du moteur Koun (outils/millions_verdict.py doit être passé avant : le surveillant lit KOUN_NOYAU et KOUN4).
#    Relancer l'outil après une mise à jour du surveillant ou du module remplace le bloc.
# 2) Retouches de la page (texte exact ; déjà faite → ignorée ; sinon le texte d'origine doit être présent une seule fois) :
#    a) le panneau « 🛡 SURVEILLANT » sous le panneau « MOTEUR KOUN — VERDICT 1N2 » ;
#    b) renderVerdicts lance le surveillant après le panneau Koun : il contrôle le thème calculé et ce que la page affiche.
D = '/home/user/ation/koun-1/'
P = D + 'millions/1.html'
s = open(P, encoding='utf-8').read()
assert '<!--/KOUN-MOTEUR-->\n' in s, 'le moteur Koun doit être recopié avant : python3 outils/millions_verdict.py'

sv = open(D + 'moteur4/surveillant.js', encoding='utf-8').read()
REQ = "var K = NODE ? require('../moteur3/noyau.js') : root.KOUN_NOYAU, M = NODE ? require('./moteur.js') : root.KOUN4;"
assert sv.count(REQ) == 1, 'lecture du noyau et du moteur introuvable dans moteur4/surveillant.js'
sv = sv.replace(REQ, 'var K = root.KOUN_NOYAU, M = root.KOUN4;')
module = open(D + 'millions/surveillant-koun.js', encoding='utf-8').read()
for nom, src in (('surveillant.js', sv), ('surveillant-koun.js', module)):
    assert '</script' not in src.lower() and '<!--' not in src, nom + ' ne peut pas être recopié tel quel dans un script'

DEBUT, FIN = '<!--KOUN-SURVEILLANT-->', '<!--/KOUN-SURVEILLANT-->'
bloc = (DEBUT + '\n<script id="koun-surveillant">\n/* Surveillant recopié par outils/millions_surveillant.py depuis moteur4/surveillant.js et millions/surveillant-koun.js. Ne pas modifier ici. */\n'
        + sv.rstrip() + '\n' + module.rstrip() + '\n</script>\n' + FIN + '\n')
if DEBUT in s:
    a = s.index(DEBUT); b = s.index(FIN, a) + len(FIN) + 1
    s = s[:a] + bloc + s[b:]
else:
    for apres in ('<!--/KOUN-SCHEMAS-->\n', '<!--/KOUN-VALIDATION-->\n', '<!--/KOUN-THEME-->\n', '<!--/KOUN-MOTEUR-->\n'):
        if apres in s:
            i = s.index(apres) + len(apres)
            s = s[:i] + bloc + s[i:]
            break
assert s.index('<!--/KOUN-MOTEUR-->') < s.index(DEBUT)

def retouche(avant, apres, nom):
    global s
    if apres in s:
        return
    n = s.count(avant)
    assert n == 1, '%s : %d occurrence(s) du texte d\'origine' % (nom, n)
    s = s.replace(avant, apres)

PANNEAU_KOUN = ('<section class="card" id="kounPanel"><div class="card-title cyan">✦ MOTEUR KOUN — VERDICT 1N2</div>'
                '<div class="body" id="kounVerdictPanel"><div class="tree">En attente du thème.</div></div></section>\n')
retouche(PANNEAU_KOUN,
         PANNEAU_KOUN + '<section class="card" id="kounSurvPanel"><div class="card-title cyan">🛡 SURVEILLANT</div><div class="body">'
         '<div class="ks-tete"><span class="ks-badge" id="kounSurvBadge">…</span><span class="ks-sous" id="kounSurvSous">En attente du thème.</span></div>'
         '<div class="ks-theme" id="kounSurvTheme"></div>'
         '<details id="kounSurvDetails"><summary>Étapes et consignes du surveillant</summary><div id="kounSurvCorps"></div></details></div></section>\n',
         'a) panneau du surveillant')

APPEL_KOUN = "  try{ if(typeof kounPanelUI==='function') kounPanelUI(theme,e1,e4,integrityOk); }catch(err){ console.warn('KOUN panneau',err); }\n"
retouche(APPEL_KOUN,
         APPEL_KOUN + "  // Propriétaire, 2026-12-04 : le surveillant contrôle le thème calculé et ce que la page affiche (millions/surveillant-koun.js).\n"
         "  try{ if(window.kounSurveillant) kounSurveillant.maj(); }catch(err){ console.warn('KOUN surveillant',err); }\n",
         'b) appel du surveillant dans renderVerdicts')

open(P, 'w', encoding='utf-8').write(s)
print('millions/1.html :', len(s.encode('utf-8')), 'octets')
