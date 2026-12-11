# Validation du thème de la page MILLIONS (millions/1.html) = validation Koun (FI-5), demande du propriétaire du 2026-12-04 :
# « La validation du thème prend celle de koun pour le fichier 1 : figure du jour ; binôme de M1 (présence plus adéquate en axe angulaire ou en 3-5-11-15) ;
#   figure somme de l'axe angulaire (présence plus adéquate en axe angulaire ou 3-5-11-15) ; figure somme de 3-5-11-15 (présence plus adéquate dans cet axe-là
#   ou axe angulaire) ».
# Propriétaire, 2026-12-11 : « Le binôme de M1, pour la validation du thème, doit impérativement être en maison angulaire, c'est pour éviter les faux thèmes. »
#   Le panneau montre la maison angulaire exigée pour le binôme ; la « présence plus adéquate » ne reste que pour les deux sommes.
# 1) Recopie millions/validation-koun.js dans un bloc de script placé après le moteur Koun et la fenêtre THÈME (outils/millions_verdict.py doit être passé avant).
#    Relancer l'outil après une mise à jour du module remplace le bloc.
# 2) Retouches de la page (texte exact ; déjà faite → ignorée ; sinon le texte d'origine doit être présent une seule fois) :
#    a) verifyTheme16, la validation lue partout dans la page (calcul, tirage 4D, statut du haut, archive), renvoie la validation Koun ;
#       l'ancienne validation MILLIONS est gardée sous le nom verifyTheme16Millions, inutilisée ;
#    b) le panneau VALIDATION DU THÈME (zone des axes) montre les quatre critères de Koun et la place de chaque figure ;
#    c) le statut d'un thème non validé donne les raisons de Koun ;
#    d) le message d'échec du tirage 4D nomme les critères de Koun.
D = '/home/user/ation/koun-1/'
P = D + 'millions/1.html'
s = open(P, encoding='utf-8').read()
assert '<!--/KOUN-MOTEUR-->\n' in s, 'le moteur Koun doit être recopié avant : python3 outils/millions_verdict.py'

module = open(D + 'millions/validation-koun.js', encoding='utf-8').read()
assert '</script' not in module.lower() and '<!--' not in module, 'validation-koun.js ne peut pas être recopié tel quel dans un script'
DEBUT, FIN = '<!--KOUN-VALIDATION-->', '<!--/KOUN-VALIDATION-->'
bloc = (DEBUT + '\n<script id="koun-validation">\n/* Validation du thème recopiée par outils/millions_validation.py depuis millions/validation-koun.js. Ne pas modifier ici. */\n'
        + module.rstrip() + '\n</script>\n' + FIN + '\n')
if DEBUT in s:
    a = s.index(DEBUT); b = s.index(FIN, a) + len(FIN) + 1
    s = s[:a] + bloc + s[b:]
else:
    apres = '<!--/KOUN-THEME-->\n' if '<!--/KOUN-THEME-->\n' in s else '<!--/KOUN-MOTEUR-->\n'
    i = s.index(apres) + len(apres)
    s = s[:i] + bloc + s[i:]
# le bloc doit précéder le script principal de la page, qui appelle verifyTheme16
assert s.index(DEBUT) < s.index('function verifyTheme16(')

def retouche(avant, apres, nom):
    global s
    if apres in s:
        return
    n = s.count(avant)
    assert n == 1, '%s : %d occurrence(s) du texte d\'origine' % (nom, n)
    s = s.replace(avant, apres)

retouche("function verifyTheme16(t, dateStr='', options={}){\n const requireFigureDuJour = options.requireFigureDuJour === true;",
         "// Propriétaire, 2026-12-04 : la validation du thème de la page est celle de Koun (FI-5) : figure du jour, binôme de M1 en maison angulaire,\n"
         "// somme de l'axe angulaire présente, somme de 3-5-11-15 présente (millions/validation-koun.js, recopié par outils/millions_validation.py).\n"
         "function verifyTheme16(t, dateStr='', options={}){ return kounValidationTheme(t, dateStr, options); }\n"
         "// Ancienne validation MILLIONS (axe du verdict ∧ (succédent ∨ cadent) ∧ binôme de M1 ∧ figure planétaire du jour) : gardée pour mémoire, inutilisée.\n"
         "function verifyTheme16Millions(t, dateStr='', options={}){\n const requireFigureDuJour = options.requireFigureDuJour === true;",
         'a) verifyTheme16')

nouveau = (" // Propriétaire, 2026-12-04 : panneau de la validation Koun (FI-5) : les quatre critères, les maisons de chaque figure, la place la plus adéquate.\n"
           " const validationHtml=kounValidationHTML(integrity);\n")
if nouveau not in s:
    i = s.index('function axisUI(t,integrity){')
    j = s.index('\n const validationHtml=`', i)
    k = s.index('`;\n', j) + 3
    assert j - i < 200, 'axisUI : ligne du panneau de validation introuvable'
    assert 'VALIDATION DU THÈME · CONDITIONS' in s[j + 1:k], 'axisUI : panneau d\'origine introuvable'
    s = s[:j + 1] + nouveau + s[k:]

retouche("     const msg='THÈME NON VALIDÉ — '+(reasons.join(' · ')||'conditions structurelles incomplètes')+' · calcul poursuivi pour contrôle manuel.';",
         "     const raisonsKoun=effectiveIntegrity.raisons&&effectiveIntegrity.raisons.length?effectiveIntegrity.raisons:reasons;\n"
         "     const msg='THÈME NON VALIDÉ — '+(raisonsKoun.join(' · ')||'conditions structurelles incomplètes')+' · calcul poursuivi pour contrôle manuel.';",
         'c) statut du thème non validé')

retouche("`✗ Aucun thème validé après ${maxAttempts} essais aléatoires (Verdict ∧ (Succ∨Cad) ∧ binôme M1 ∧ figure du jour).`",
         "`✗ Aucun thème validé après ${maxAttempts} essais aléatoires (validation Koun : binôme de M1 en maison angulaire ∧ somme de l’axe angulaire ∧ somme de 3-5-11-15 ∧ figure du jour).`",
         'd) échec du tirage 4D')

retouche("// Mode Mères : CALCULER LE THÈME valide axes + binôme de M1 sans exiger la Figure du jour.\n"
         "// Mode Information 4D : CALCULER LE THÈME / LANCER L’ANALYSE délègue au tirage 4D,\n"
         "// qui exige les conditions structurelles + la Figure du jour, puis restitue le thème.",
         "// Validation Koun (FI-5) : binôme de M1 en maison angulaire, sommes de l'axe angulaire et de 3-5-11-15 présentes, figure du jour quand la date est saisie.\n"
         "// Mode Information 4D : CALCULER LE THÈME / LANCER L’ANALYSE délègue au tirage 4D,\n"
         "// qui exige la date (figure du jour) et tous les critères de Koun, puis restitue le thème.",
         'commentaire des modes')

open(P, 'w', encoding='utf-8').write(s)
print('millions/1.html :', len(s.encode('utf-8')), 'octets')
