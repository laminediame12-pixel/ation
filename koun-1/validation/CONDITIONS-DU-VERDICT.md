# Conditions de chaque partie du verdict (état du moteur au 2026-11-27)

Ordre de priorité : 1 Vainqueur → 2 Deux marquent → 3 R1 / R7 marque → 4 Volume de buts → 5 Mi-temps. Les incidents sont à part.

**Chaîne d'attaque (propriétaire, 2026-11-27)** : Mh attaque avec M(h+4) et M(h+1) attaque M(h+4), sur les 16 maisons. La figure g attaque g + 3 ; elle attaque avec son front direct g + 4, qui a son propre attaquant g + 1.
**Blocage — une seule définition pour tout le moteur (`bloqueurs`)** : la figure g est bloquée par son antagoniste g − 3 présent intact, soit **posé en base avec ses points actifs** (chacun de ses 1 tombe sur un 2 de la maison ; en M16 toujours), soit **reproduit par Populus** posé dans sa maison (Populus en M4 donne Albus, qui bloque Rubeus ; Populus en M16 bloque Caput). **Populus (propriétaire)** : « Populus en résultante laisse passer l'énergie de la figure où résulte Populus, mais aussi Populus en base bloque l'adversaire de la maison où loge Populus ». Populus en base : la maison rend sa figure, qui bloque son adversaire. Populus en résultante (la figure posée chez elle) : son énergie passe — on ne peut pas l'y bloquer, et elle ne bloque pas. Thème saturé (chaque figure chez elle) : rien n'est bloqué ; thème Populus : tout est bloqué, sauf Populus chez lui en M16. 147 matchs : pôles chez eux que leur antagoniste bloquait, 8 changent de marquage, 6 justes (lu à l'inverse, la figure chez elle qui bloque : 2 justes sur 10). Seule la figure de base bloque ; la figure de la maison ne bloque que reproduite par Populus.
La règle de marquage (partie 3) s'applique telle quelle à tous les thèmes, avec une seule exception où la partie 1 commande : le vainqueur annoncé marque toujours (imposé quand sa règle dit le contraire ; 126 matchs : 30 vainqueurs imposés, 25 ont marqué). En même boucle, si un seul pôle marque, c'est lui qui gagne.

**Vue « thème somme » (propriétaire, 2026-11-28)** : le moteur calcule le thème de vérification (`themeVerification` : mères M1, M4, M7, M10) et le thème somme (`themeSomme` : principal + vérification, maison par maison, qui est lui-même un thème — mères Populus, M2+M4, M3+M7, M3 ; vérifié sur les 65 536). En vue « thème somme », la page donne au moteur les mères du thème somme : le verdict affiché (titre « Verdict du thème somme »), l'analyse des pôles, les maisons de calcul, le cercle et la cartographie sont tous calculés sur ce thème, avec les mêmes conditions que ci-dessous. Contrôlé par `outils/verifier_affichage.js` (deuxième passe).

**Surveillant (propriétaire, 2026-11-28 : « un algo de contrôle à l'intérieur du système ; je donne les instructions sur quoi il veillera »)** : `moteur4/surveillant.js`, séparé du moteur ; il ne calcule aucun verdict, il vérifie les consignes du propriétaire, étape par étape (10 étapes, du thème aux matchs joués). Le moteur inscrit dans `V.etapes` chaque règle qui pose une décision, dans l'ordre (la trace ne change aucun résultat : sorties identiques sur les 65 536 thèmes) ; `V.decision.etape` est l'étape qui a posé le verdict final. Dans la page : panneau « 🛡 Surveillant » en tête du verdict (✔ / ✖ / ⚠ et le détail). Sur tout le système : `node outils/surveillant.js` → `validation/RAPPORT-SURVEILLANT.md`.

## 1. Vainqueur (`verdict` → `decision`)
**Les trois duels de R1 et R7 (propriétaire, 2026-11-29 : « réorganise les approches du duel de R1 et R7 »)** — le moteur dit d'abord de quel duel il s'agit (`duel`, `V.duel`, en tête de l'explication de la victoire), puis applique l'approche de ce duel. Boucle impaire : A et C ; paire : B et D. A attaque D, D attaque C, C attaque B, B attaque A (la figure k attaque k + 3).

| Duel | Cas | Approche (règles qui peuvent poser le verdict) | Matchs joués |
|---|---|---|---|
| 1. Même boucle, fronts binômes (A/C ou B/D) | Puer (A) et Caput (C) : A attaqué par B, C par D ; chacun a sa boucle antagoniste | appel (Terre + coordination, M1–M10), sinon domicile ; le marquage commande ; égalités (pôles bloqués, n-n, vérification) | 47, 35 justes |
| 2. Même front | identiques (Barcelone) · front direct (Puer et Via, même niveau) · miroir (k et k + 8, chacun son front direct) | identiques : la vérification tranche ; miroir : la force du front direct tranche, en attendant la vérification ; front direct : la vérification fait comprendre qui gagne ; sinon les règles de la même boucle | 21, 16 justes |
| 3. Boucles différentes | Puer (A) et Albus (D) : R1 attaque R7 · Puer (A) et Puella (B) : R7 attaque R1 | règle des boucles (arme et défense), indice contre les boucles ; égalités (n-n, vérification) | 93, 63 justes |

Le surveillant contrôle que chaque verdict vient de l'approche de son duel (S18) et, dans le même front hors pôles identiques, signale quand la vérification ne confirme pas le verdict (S17). Matchs joués : la vérification ne confirme pas 11 fois ; le verdict y est juste 9 fois. La vérification seule y serait juste 6 fois sur 18 : elle signale, elle ne décide pas. 65 536 thèmes : verdicts inchangés par la réorganisation.

Depuis le 2026-12-04 (propriétaire, sur 9-4-4-8, Galatasaray – Rizespor, 3-2 pour R1 alors que le verdict donnait R7 : « oui, ajoute-les »), le surveillant signale aussi deux cas. Il ne change aucun verdict.

| Consigne | Ce qu'elle signale | 65 536 thèmes | Matchs joués où elle se déclenche |
|---|---|---|---|
| **S20** (✖, miroir de S14) | victoire donnée à un pôle qui ne marque pas selon sa règle de marquage, alors que l'autre marque, quelle que soit la règle qui décide | 4 733 | 27 : verdict juste 18 fois, nul 3, faux 6 |
| **S21** (⚠, à trancher) | duel de boucles différentes : la vérification annonce l'autre pôle que la victoire donnée | 10 159 | 54 : verdict juste 34 fois, nul 10, faux 10 |

Les anciennes règles du nul ont été supprimées le 2026-11-27 ; seules l'égalité n-n (d), l'égalité des pôles bloqués (c'') et l'égalité par le thème de vérification (e) peuvent donner un nul.
**a. Victoire appelée** (une seule des deux voies) :
- **Accord** : dans le front de chaque pôle, ses deux nœuds diagonaux (A : M13, M1 · B : M10, M6 · C : M7, M11 · D : M4, M16) ; on compte ceux dont la résultante a la Terre saturée.
  Le pôle qui en a le plus est désigné **et** les nœuds de coordination (base M1 + base M7, résultante de M9, base M2 + base M8, lus dans le front de chaque pôle) désignent le même pôle → victoire de ce pôle.
- **M1-M10** (seulement si l'accord n'appelle pas) : les liaisons Terre M1–M5 et M10–M14 (somme des résultantes) sont toutes deux en arrêt (Terre impaire) → victoire de R1.

**b. Sinon → victoire de R1** (avantage du domicile).
**d. Égalité n-n (en cours d'étude)** : les deux pôles au même niveau de marquage, **aucun pôle bloqué** (blocage : définition unique ci-dessus), et **Populus en base dans la boucle de front d'un pôle** (maisons f, f + 4, f + 8, f + 12) → chaque équipe peut marquer n buts. 126 matchs : 11 cas, 5 nuls.
**c. Boucles différentes** (R1 et R7 l'un en A/C, l'autre en B/D : le front de l'un attaque l'autre ; règle du propriétaire, en cours d'étude) — prioritaire sur a, b et c' :
- l'**arme** de l'attaquant = l'antagoniste de l'attaqué (figure du front de l'attaquant) ; la **défense** de l'attaqué = l'antagoniste de l'attaquant (figure de la boucle de son binôme, front de son protecteur f − 6) ;
- défense posée dans les **Filles (M5–M8)** → l'attaqué gagne (12 justes, 3 nuls, 3 faux sur 87) ; sinon arme ou défense posée → l'attaquant gagne (arme seule 15/5/9 ; les deux, défense hors Filles 9/8/5 ; défense seule hors Filles 4/2/0) ; ni arme ni défense → R7 (7/4/1).
- Le vainqueur désigné marque (imposé) : il a marqué 14 fois sur 17 quand la règle de marquage disait le contraire.
- **Indice contre les boucles** (2026-11-28, après Real Salt Lake – Vancouver 0-1, où la règle donnait R1 ; en cours d'étude) : si la victoire des boucles reste en place après la vérification (partie e) et que l'indice de victoire (score de convergence) est à −2 ou moins contre elle, **l'autre pôle gagne**. 161 matchs : 10 cas, 7 victoires de l'autre pôle, 2 nuls, 1 du vainqueur des boucles ; verdicts justes 104 → 110 (126 premiers matchs 80 → 85, jamais vus 24 → 25). Placée avant la vérification, elle n'en gagnait que 2.
- Arme et défense jouent par leur **présence** en base (attaque entre fronts) : lues avec le blocage strict, la règle tombe à 47 justes contre 62 ; la présence est gardée.

**c'. Même boucle — le marquage commande (corrigée le 2026-11-28)** : si un seul pôle marque selon la partie 3 : **seul R1 marque → R1 gagne**, sauf s'il marque **par M11 plein → R7 gagne** (le seul marqueur par M11 a perdu 7 fois sur 7) ; **seul R7 marque → R1 garde l'avantage du domicile** (R1 a gagné 10 fois sur 15, 2 nuls). Avant la correction : 11 justes, 5 nuls, 15 faux ; après : 21 justes, 5 nuls, 5 faux. Bons verdicts : 126 matchs 70 → 75, 26/11 9 → 12, 27/11 6 → 8.
**c''. Les deux pôles bloqués (en cours d'étude)** : hors boucles différentes, aucun pôle ne marque et les deux figures des pôles sont bloquées → égalité (147 matchs : 1 cas, 1 nul — Tijuana – Pumas 1-1 ; 3 cas et 2 nuls avec le blocage partout).
**e. Égalité par le thème de vérification (propriétaire, 2026-11-28 ; en cours d'étude)** : le thème de vérification a pour mères les figures de M1, M4, M7, M10 du thème principal (l'axe angulaire développé en 16 figures ; il montre les zones d'ombre du principal). La vérification d'une vérification… : la chaîne garde la première mère, donc les maisons des pôles, et finit toujours sur un **point fixe** (un thème qui est sa propre vérification : mères a, x, Populus, x), un cycle de 2 ou un cycle de 4 thèmes. Nuls selon la fin de la chaîne (160 matchs) : point fixe 6 sur 9, cycle de 2 16 sur 65, cycle de 4 15 sur 86.
- **Point fixe → égalité** (plus rien ne bouge), **sauf** si la figure répétée du point fixe (mères 2 et 4) est **Tristitia** (l'équilibre reste en suspens) ou si **Populus est en M16** du thème principal (M16 modifie l'équilibre). Les 3 points fixes manqués ont l'un ou l'autre, aucun des 6 nuls ; affiné sur ces 9 cas (sur les 160 matchs, Populus en M16 : 2 nuls sur 11, R1 gagne 7 fois).
- **Cycle de 2** (les deux thèmes du cycle ne diffèrent que par l'échange des mères 2 et 4) : **aucun des deux thèmes du cycle ne désigne le vainqueur annoncé et la figure de M7 ou de M14 est commune au thème et à sa vérification → égalité** (65 matchs en cycle de 2 : 6 nuls sur 8 ; quand le cycle confirme le vainqueur : 2 nuls sur 22).
- Égalités décidées par cette règle : 13, dont 11 nuls (85 %). Bons verdicts : 95 sans cette règle, 104 avec (126 matchs 80, 26/11 13, 27/11 11 ; 105 avec l'ancienne voie du cycle de 2, moins précise : 14 nuls sur 21). Toutes égalités annoncées : 19 nuls sur 29. Exemples : Leganés – Sabadell 0-0 et Groningue – Willem II 1-1 (points fixes), Lyon – Lillestrøm 0-0.
**e'. Même front — départage par le front direct (règle du propriétaire, 2026-11-28, à propos de Club Bruges – Liverpool ; en cours d'étude)** : « R1 et R7 sont du même front, le départage est que chacun a son front direct ; ici R7 est chez lui et aussi son front direct Cauda en M13 ». Quand R1 et R7 sont dans le même front, chaque pôle compte deux choses : sa figure posée chez elle (dans la maison de son numéro : résultante Populus, l'énergie passe) et son front direct (figure + 4) posé chez lui. Le pôle qui en a le plus gagne, sur tout verdict du même front (une égalité comprise) ; à égalité de points, rien ne change. Le départage lit aussi les thèmes de vérification : pour Club Bruges – Liverpool, la vérification (3-14-1-5) donne Liverpool, Fortuna Minor chez elle en M9 et son front direct Cauda chez lui en M13. Matchs joués : 21 en même front, le départage tranche 4 fois, 4 justes ; verdicts 112 → 114 (Club Bruges – Liverpool 0-3, Union Berlin – Leipzig 1-5), aucun perdu. Lectures plus larges écartées (front direct seulement posé : 7 tranchés, 3 justes).
Le surveillant contrôle cette règle (S16), le blocage par M16 (S15 : « M16 bloque toujours, car elle n'a pas de résultante, elle se reflète elle-même ») et les victoires sans justification claire (S14 : avantage du domicile seul, ou victoire de R1 qui ne marque pas quand seul R7 marque) ; voir `validation/RAPPORT-SURVEILLANT.md`.
**f. Pôles identiques (règle du propriétaire, 2026-11-28 ; en cours d'étude)** : quand R1 et R7 sont la même figure, le verdict est celui du thème de vérification (victoire ou égalité). Matchs joués : 3 cas, la vérification a eu raison les 3 fois (Aston Villa – Sunderland 0-0, Sabah – Barcelona 1-4, Dinamo Zagreb – Leverkusen 0-2) ; verdicts justes 110 → 112 sur 161 (jamais vus 25 → 26).

**g. Égalité par l'axe angulaire du thème des filles** (2026-12-05 ; propriétaire : « Vas y » ; en observation). Placée après la somme symétrique, sur le thème principal seulement.
- **Le thème des filles** prend M5 à M8 du principal comme mères. Signal du nul : R7 y passe dans son front proie (282 matchs joués : 25 nuls sur 55, dans chaque lot ; `validation/ETUDE-THEME-DES-FILLES.md`).
- **Les deux cas de l'axe angulaire, dans ce signal** (`validation/ETUDE-AXE-ANGULAIRE-FILLES.md`) :
  - R7 passe dans son front prédateur, de la vérification du principal (mères M1, M4, M7, M10) à la vérification des filles ;
  - ou M10 garde son front du principal aux filles. Le juge M15 a alors l'Eau et la Terre égales : Via, Populus, Fortuna Major ou Fortuna Minor (`validation/DECODAGE-JUGE.md`).
  - Ensemble : 21 matchs joués, 16 nuls.
- **La règle :** dans ces cas, une victoire annoncée devient une égalité ; une égalité déjà posée reste.
- **Les garde-fous**, comme pour la somme symétrique : la victoire reste quand une règle du propriétaire la garde (victoire verrouillée par la vérification, règle A ; pôles identiques ; départage du même front). Le surveillant le signale à trancher (S22).
- **La victoire assurée garde aussi la victoire** (2026-12-05 ; propriétaire : « Ok vas ») : ses deux cas, Populus en M15 sans dérivé qui annonce le perdant, ou victoire nette du pôle attaqué. Le propriétaire l'a décidé : S22 est respectée, rien à trancher. Sur les 65 536 thèmes, elle garde 373 victoires (77 cas « appuyée », 296 cas « attaque ») ; la règle change 2 850 victoires en égalité.
- **Matchs joués :**
  - 10 victoires changées en égalité : 9 nuls (Sevilla – Betis, Manchester City – Napoli, Sunderland – Jagiellonia, Derby County – Watford, Vitória Guimarães – Estrela Amadora, Arsenal – Manchester City, PEC Zwolle – AZ Alkmaar, Portland – FC Dallas, Palmeiras – Coritiba) et 1 victoire juste perdue (Al Kholood – Al Khaleej 2-1) ;
  - 6 égalités déjà annoncées : 6 nuls ;
  - 5 victoires gardées : Falkirk – St Johnstone 2-1 et Rayo Vallecano – Valencia 0-1 (règle A), Club Bruges – Liverpool 0-3 (départage du même front), Blackburn – Charlton 1-0 (victoire assurée, cas « attaque »), toutes justes ; Bolton – Portsmouth 1-1 (règle A), un nul ;
  - verdicts justes : 168 → 176 (126 premiers +2, jamais vus +2, matchs du 28/11 au 4/12 +4), dont 175 → 176 par la garde de la victoire assurée. Sans les garde-fous, la règle gagnait 5 verdicts.
- **Limites :**
  - trouvée après coup, sur ces mêmes matchs ;
  - les 69 matchs du 28/11 au 4/12 ont servi à ce réglage : ils ne sont plus des matchs nouveaux. Avant lui, le moteur y avait 27 verdicts justes, « toujours le domicile » 29 ;
  - le bilan des matchs nouveaux repart de zéro (lot « apres » d'`outils/corpus.js`).
- **Affichage :**
  - koun.html : « Égalité (axe angulaire) » ;
  - fichier 1 : « égalité · axe angulaire des filles » dans le libellé du panneau Koun ;
  - dans les deux pages : le texte du moteur dans l'explication (thème des filles, migrations de R7, M10) et l'étape « axe-angulaire » dans la trace.
- **Contrôles :**
  - surveillant 1.5.1 : S22 (la règle agit ; la victoire assurée la garde, c'est respecté ; les autres garde-fous sont à trancher : 1 182 thèmes), S18 (l'étape appartient aux approches des trois duels), S10 (affichage) ;
  - `outils/verifier_tout.js` recalcule les cas depuis le noyau seul, sur les 65 536 thèmes ;
  - `outils/constantes.js` tient les chiffres (AXE_OBS).

**Qualificatif « victoire confirmée (vérification) »** (2026-11-28, renforcé le même jour ; en cours d'étude ; la décision ne change pas) : la chaîne des vérifications finit sur un cycle de 2 ou de 4 thèmes et aucun de ces thèmes n'annonce le perdant (ils annoncent le vainqueur ou une égalité). Matchs joués : 45 cas, le vainqueur annoncé a gagné 38 fois et n'a perdu que 4 fois (jamais vus 7/8 ; cycle de 2 25/29, cycle de 4 13/16) ; autres victoires annoncées 53 sur 87. Première forme (cycle de 2, les deux thèmes d'accord) : 19 sur 22. **Affinée** (après Al Ettifaq – Al Hilal, où le cycle annonçait Al Ettifaq et la vérification elle-même Al Hilal) : le thème de vérification ne doit pas non plus annoncer le perdant — quand il l'annonce, 9 victoires sur 13 seulement ; sinon 29 sur 32 (126 premiers 26/29, jamais vus 3/3 ; cycle de 2 19/21, cycle de 4 10/11), autres victoires annoncées 62 sur 100. Affiché « ✔ Confirmée (vérification) » à côté de la ligne Victoire.

**Qualificatif « victoire nette »** (jamais sur une égalité) : score de convergence de victoire |≥ 2| dans le sens de la décision et au moins un arrêt.

**Qualificatif « victoire appuyée (Populus en M15) »** (2026-12-05 ; propriétaire : « Oui » ; en cours d'étude ; la décision ne change pas). Il est donné quand une victoire est annoncée et que M15 du thème est Populus, c'est-à-dire quand les témoins M13 et M14 sont identiques.
- **Matchs joués :** la victoire annoncée a tenu 22 fois sur 26, et le vainqueur annoncé n'a perdu qu'une fois. Sans Populus en M15 : 115 sur 194. Les chiffres sont tenus par `outils/constantes.js`.
- **Origine :** trouvé en vérifiant le principe du propriétaire pour le nul, « Populus est en M15, et R1 et R7 ont chacun leur front dans les deux thèmes ». Ce principe ne donne pas le nul (`validation/ETUDE-MIGRATION-POLES.md`, § 7).
- **Affichage :**
  - koun.html : badge « ✔ Appuyée (Populus en M15) » à côté du verdict ;
  - fichier 1 : « · appuyée (Populus en M15) » dans le libellé du panneau Koun ;
  - dans les deux pages, le texte du moteur s'ajoute à l'explication, et l'étape « appuyee » à la trace.
- **Contrôles :**
  - le surveillant 1.4.1 vérifie que la page l'affiche (S10) ;
  - `outils/verifier_tout.js` vérifie, sur les 65 536 thèmes, qu'il suit exactement sa condition et ne pose jamais la décision.

**Qualificatif « victoire assurée »** (2026-12-05 ; propriétaire : « D'après tout ce qu'on a étudié, fouille pour mettre un ou des cas de victoire assurée sans contestation » ; en cours d'étude ; la décision ne change pas). Aucune victoire n'est sûre à 100 % sur les matchs joués. Le qualificatif est donné dans les deux cas les plus sûrs trouvés, qui ne se recouvrent pas :
- **Cas « appuyee » :** la victoire est appuyée par Populus en M15, et aucun thème de la chaîne des dérivés (verdict complet de chaque dérivé) n'annonce le perdant. Matchs joués : 12 victoires sur 13, le vainqueur annoncé n'a jamais perdu (un nul : Brentford – Arsenal 1-1).
- **Cas « attaque » :** victoire nette du pôle attaqué. R1 et R7 sont dans des boucles différentes, le front du perdant attaque celui du vainqueur, et la victoire est nette. Matchs joués : 17 victoires sur 18 (une défaite : Bahia – Atlético-MG 2-1).
- **Les deux cas :** 29 victoires sur 31, le vainqueur annoncé n'a perdu qu'une fois.
  - 126 premiers 15/15, jamais vus 10/10, matchs joués après le dernier réglage 4/6.
  - Autres victoires annoncées : 108 sur 189.
  - Si un thème est dans les deux cas, c'est le cas « appuyee » qui est nommé.
  - Quand la vérification contredit aussi la victoire, le texte le dit : une victoire assurée contredite a tenu 10 fois sur 10.
  - Les chiffres sont tenus par `outils/constantes.js`.
- **Affichage :**
  - koun.html : badge « ✔ Assurée » à côté du verdict, le texte du moteur en infobulle ;
  - fichier 1 : « · assurée » dans le libellé du panneau Koun ;
  - dans les deux pages, le texte du moteur s'ajoute à l'explication, et l'étape « assuree » à la trace.
- **Contrôles :**
  - le surveillant 1.4.2 vérifie que la page l'affiche (S10) ;
  - `outils/verifier_tout.js` recalcule les deux cas sans le code du moteur, sur les 65 536 thèmes, et vérifie que le qualificatif ne pose jamais la décision.
- **Étude :** `validation/ETUDE-VICTOIRE-ASSUREE.md` ; outil : `node outils/victoire_assuree.js`.
- **Depuis l'axe angulaire (2026-12-05) :**
  - Blackburn – Charlton 1-0 (cas « attaque ») était passé à l'égalité ; depuis que la victoire assurée garde la victoire contre l'axe (propriétaire : « Ok vas »), il reste une victoire. Les deux cas font 29 victoires sur 31 (cas « attaque » : 17 sur 18) ; autres victoires annoncées : 107 sur 179 ;
  - les matchs du 28/11 au 4/12 ont servi au réglage : le texte ne cite plus de matchs joués après le dernier réglage, tant qu'aucun n'a été joué ;
  - victoire appuyée (Populus en M15) : Vitória Guimarães – Estrela Amadora 1-1 est passé à l'égalité ; 22 victoires sur 25, le vainqueur annoncé n'a perdu qu'une fois (114 sur 185 sans Populus en M15, depuis la garde de la victoire assurée).

**Qualificatif « terrain de nul »** (2026-12-05 ; propriétaire : « Vas y » ; en cours d'étude ; la décision ne change pas). Donné sur toute décision, victoire ou égalité, quand aucun niveau n'est simple à la fois dans M13 et dans M14.
- **Ce que cela veut dire :**
  - des témoins au juge, aucun niveau ne passe par 1 + 1 → 2 (`validation/DECODAGE-JUGE.md`) ;
  - aucun rang n'a sa mère et sa fille toutes deux impaires ;
  - le juge Via (témoins opposés) y est toujours.
- **Matchs joués :**
  - 29 nuls sur 75 (39 %), contre 41 sur 207 sinon (20 %) ; juge Via : 10 nuls sur 23 ;
  - par lot : 126 premiers 36 %, jamais vus 29 %, matchs du 28/11 au 4/12 52 % ;
  - hors du signal des filles : 33 % contre 16 %.
- **Le moteur sur ce terrain** (avec l'axe angulaire) : victoires annoncées 30 justes sur 49, 12 nuls ; égalités annoncées 17 justes sur 26.
- **Pourquoi un qualificatif et pas une règle :** en règle « → égalité », il ferait perdre 18 verdicts (12 nuls trouvés, 30 victoires justes perdues). Les victoires annoncées y tiennent plus souvent que le nul n'arrive.
- **Affichage :**
  - koun.html : badge « ≈ Terrain de nul » à côté du verdict, le texte du moteur en infobulle ;
  - fichier 1 : « · terrain de nul » dans le libellé du panneau Koun ;
  - dans les deux pages, le texte du moteur s'ajoute à l'explication, et l'étape « terrain-nul » (qualificatif) à la trace.
- **Contrôles :**
  - le surveillant 1.5.0 vérifie que la page l'affiche (S10) ;
  - `outils/verifier_tout.js` recalcule la condition depuis le noyau seul, sur les 65 536 thèmes (elle couvre 20 992 thèmes), et vérifie que le qualificatif ne pose jamais la décision ;
  - `outils/constantes.js` tient les chiffres (TERRAIN_NUL_OBS).

## 2. Deux marquent (`hierarchie` → `deux`)
**Oui** seulement si R1 **et** R7 marquent selon la règle de marquage (partie 3). Sinon Non.
Ce qu'elle impose : Oui → les deux pôles marquent ; Non → le perdant ne marque pas.

## 3. R1 / R7 marque (`marquePole`)
**Duel des fronts (propriétaire, 2026-11-28)** : tout le front attaque — la quatrième figure du front (f + 12) compte comme le miroir (« marque possible » si elle seule est en bonne position). 161 matchs : marquage par la règle 206 → 219 justes sur 322 pôles, marquage affiché 236 → 239, deux marquent 86 → 89, verdicts inchangés. La saturation de la Terre hors des canaux Terre, essayée aussi, faisait perdre 6 verdicts : non retenue. **Marquage fragile** (signal, pas une règle) : la figure du pôle bloquée par un Populus (blocage total) — 8 pôles sur 15 ont marqué.
Bonne position d'une figure (le pôle, son front direct f + 4, son miroir f + 8) :
- en base dans un **canal Terre** (M4, M8, M12, M13, M14, M15) et elle **réagit** : un 1 de la figure rencontre un 1 de la maison (1 + 1 = 2), sur l'un de ses 4 niveaux ;
- **Populus** en base d'un canal Terre (2 + 2 neutre) : seulement si la Terre de la résultante est saturée (M4, M13) ;
- le **pôle dans sa propre maison** avec la Terre de la résultante saturée, **sauf s'il y est chez lui** (résultante Populus : neutre, ne compte pas).

Verdict :
- **Marque (assuré)** : le pôle et son front direct en bonne position.
- **Marque** : le pôle ou son front direct, ou l'un d'eux en **M11** avec l'Eau de la résultante saturée.
- **Marque possible** : seul le miroir.
- **Ne marque pas** : aucun des trois.
- **Blocage dans la chaîne** (« M1 attaque avec M5 et M2 attaque M5 ») : le pôle est celui qui attaque, son front direct est son moyen ; chacun a son attaquant — le pôle f − 3, le front direct f + 1, le miroir f + 5 (définition unique du blocage). **Pôle bloqué** : il n'attaque plus, même avec son front direct → ne marque pas. **Front direct bloqué** : le pôle marque encore par lui-même. **Miroir bloqué** : il ne compte plus. Paris – Marseille : Rubeus bloqué (Albus intact en M1, Albus reproduit par Populus en M4) → ne marque pas.
- Une figure posée chez elle n'y est pas bloquée (Populus en résultante laisse passer son énergie).
- **Nœuds du bloqueur (propriétaire, 2026-11-28)** : « pour les attaques de front, celui qui bloque bloque pour ses nœuds, aux niveaux actifs en résultante ». Un bloqueur posé en maison h n'agit que sur les nœuds dont h porte une liaison dans la croix de son front (selon qu'elle est haut, droite, bas ou gauche), aux niveaux à 1 point de la résultante de h ; la Terre déviée n'est pas comptée (exemple du propriétaire : Puer en résultante de M1 bloque Albus sur le Feu et l'Air, en M1, M2, M5, M6). Le pôle n'est paralysé (il n'attaque plus, même avec son front direct) que si sa propre maison est parmi ces nœuds ; sinon seules ses positions touchées tombent. Pôles en bonne position arrêtés ainsi : 7 sur 12 ont marqué, contre 145 sur 188 pour les autres (avec le blocage partout : 43/58 contre 109/142).
- Pour le rouge et l'égalité, « pôle bloqué » reste la présence de l'antagoniste intact (lu par les nœuds, le camp du rouge tombe de 19 à 14 justes sur 21).
- Observé (126 matchs, 252 pôles) : assuré 17/25, marque 115/147, possible 13/16, ne marque pas 49/64 ont marqué.
- Elle ne cède qu'au vainqueur des boucles différentes, qui marque.

## 4. Volume de buts (`butsEstimes`)
Arrêt = l'antagoniste d'une maison (h − 3) posé en base dans cette maison (M1 à M16 : Cauda en M16 comprise, chaîne « M13 attaque M16 »). M11 plein = Eau saturée dans la résultante de M11.
| Arrêt | M11 | Buts attendus |
|---|---|---|
| oui | plein | 4,3 |
| oui | vide | 3,4 |
| non | plein | 3,1 |
| non | vide | 2,2 |
Puis **Populus et figures chez elles** (figure posée en base dans sa propre maison, M1–M15), ajouté à la valeur :
| Thème | Écart |
|---|---|
| Populus en base, 0 figure chez elle | −0,3 |
| Populus en base, 1 figure chez elle | −0,1 |
| Populus en base, 2 figures ou plus chez elles | +0,7 |
| Sans Populus | +0,1 |
Elle cède : au moins autant de buts que d'équipes qui marquent ; une égalité où aucun pôle ne marque donne 0 but (0-0).

## 5. Mi-temps
- **1re mi-temps (`rythme`)** : figure = somme des bases de **M1, M5, M12, M15**. But attendu si la figure est **rapide** (Feu et Air saturés, hors Populus)
  **ou attaquée** (son antagoniste f − 3 posé en base, attaque non bloquée : bloquée seulement par un protecteur f − 6 posé hors de M1, M5, M12, M15 et sans antagoniste dans ces maisons),
  **et** son binôme relié au thème (le binôme, son antagoniste ou son protecteur posé en base). Équipe désignée : celle dont le front porte la figure ou son protecteur en base.
- **2e mi-temps (`secondeMiTemps`)** : figure = somme des bases de **M4, M5, M13, M15** ; équipe désignée : celle dont le front porte en base cette figure ou son protecteur.
- Elles cèdent : ne désignent que des équipes qui marquent ; pas de but en 1re mi-temps si aucune équipe ne marque.

## Incidents (`incidentVerdict`) — indépendants, en cours d'étude (108 matchs étiquetés)
**Rouge**
- Veto (match calme) : le front de R7 attaque celui de R1, **ou Albus / Puella posé sur son axe du dragon M9-M15** (Albus, la paix) → pas de rouge (2 rouges sur 40).
- Sinon, trois signes : **dragon en M6/M12** (Rubeus ou Puer posé en base de M6 ou M12, qui y produit Caput ou Cauda) ; **R7 bloqué** ; **R1 bloqué** (définition unique du blocage).
  0 signe : peu probable (5/30) · 1 signe : possible (6/25) · 2 signes ou plus : probable (9/13).
- Camp : le pôle bloqué reçoit le rouge, **sauf si son bloqueur est posé dans les Filles (M5–M8)** → l'adversaire ; sinon, avec le dragon, le pôle de même front que la figure martiale ; sinon R7. Juste 19 fois sur 21.

**Penalty**
- Signes : **un arrêt avec des fronts de R1 et R7 non alliés, ou le front de R1 qui attaque celui de R7** ; **la figure d'un pôle est celle de la sentence M16** ; **le dragon M5-M11** (Laetitia ou Tristitia posé en base de M5 ou M11, qui y produit Caput ou Cauda — l'axe de la joie et de la tristesse, comme M6-M12 l'axe martial du rouge).
- Quatrième signe : **la 4e mère intacte** — la figure de base de M4 (maison de repos d'Albus) a l'Eau saturée et ne réagit pas avec Albus (Populus exclu) ; Fortuna Minor ou Aquisitio en 4e mère y produisent le dragon (7 penalties sur 11).
  0 signe : peu probable (2/21) · 1 ou 2 signes : possible (24/69) · 3 signes ou plus : probable (12/18).
- Camp : le pôle dont la figure est en M16 ; sinon le pôle dont le front attaque l'autre ; sinon R1. Juste 25 fois sur 34.
