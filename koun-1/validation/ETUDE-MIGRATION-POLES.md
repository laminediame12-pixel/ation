# Migration des pôles entre le thème principal et sa vérification, et le nul (2026-12-04)

Propriétaire, sur 9-4-1-11 (Celta Vigo – Villarreal, 1-2) :

- « Le front du pôle de R1 dans la vérification est le front prédateur de R1 dans le thème principal. »
- « Ça ne sert à rien de trouver quelque chose qui ne sert à rien au moteur. Centre sur cette piste de la migration des pôles dans les deux thèmes, principal et vérification, et surtout le cas du nul : on ne va pas plus loin sans sa résolution. »

## Définitions

- **Outil :** `node outils/migration_poles.js` (le pôle fixé en M1 : section 9 ; Populus en M15 : section 10 ; toute la chaîne des dérivés : section 11).
- **Thème de vérification :** ses mères sont les figures de M1, M4, M7 et M10 du principal. La première mère ne change pas, donc la rotation non plus : chaque pôle garde sa maison dans les deux thèmes (vérifié sur les 282 matchs).
- **Migration d'un pôle :** le front de sa figure dans la vérification, situé par rapport à son front dans le principal. Il y a quatre cas :
  - même front ;
  - front prédateur, celui qui l'attaque ;
  - front protecteur, son front binôme ;
  - front proie, celui qu'il attaque.
- **9-4-1-11 :** R1 passe dans son front prédateur (de A à B), R7 dans son front proie (de D à C).
- **Matchs :** matchs joués seulement (S13 : `outils/corpus.js`, 282 matchs).
- **Affichage (2026-12-05) :** le moteur calcule la migration (`KOUN4.migrationPoles`). koun.html la montre sous la pyramide. Le fichier 1 la montre dans la fenêtre THÈME, vues du thème principal et de D1 (voir `validation/FOUILLE-MILLIONS.md`, § 10).
- **Affichage sur toute la chaîne (2026-12-05) :** le moteur calcule la migration d'un thème dérivé à l'autre (`KOUN4.migrationDerives`). Les deux pages la montrent dans le tableau de la chaîne des dérivés (§ 9 ; `validation/FOUILLE-MILLIONS.md`, § 12).

## 1. La migration et les résultats

| Migration | R1 : R1 gagne / nul / R7 gagne | R7 : R1 gagne / nul / R7 gagne |
|---|---|---|
| même front | 66 / 36 / 35 | 49 / 28 / 36 |
| front prédateur | 23 / 16 / 20 | 28 / 10 / 22 |
| front protecteur | 13 / 6 / 8 | 17 / 5 / 11 |
| front proie | 24 / 12 / 23 | **32 / 27 / 17** |

## 2. Le nul

Une seule migration se détache : **R7 qui passe dans son front proie.**

- **Nuls :** 27 sur 76 matchs (36 %), contre 43 sur 206 ailleurs (21 %), p = 0,013.
- **R7 gagne peu :** seulement 17 fois sur 76.
- **Dans les duels de boucles différentes :** 20 nuls sur 46 (43 %), contre 21 sur 106 (20 %), p = 0,005.
- **Par lot** (R1 gagne / nul / R7 gagne) : dev 15 / 13 / 3, jv 9 / 6 / 8, nouveau 8 / 8 / 6.
- **Les sept autres migrations** donnent entre 15 % et 27 % de nuls.

## 3. Les verdicts du moteur selon la migration

Le moteur a 168 verdicts justes sur 282. Il annonce 62 égalités, dont 31 justes.

| Égalité annoncée | Juste | Sinon | p |
|---|---|---|---|
| **R7 dans son front proie** | **14 sur 19** | 17 sur 43 | 0,026 |
| R1 dans son front prédateur | 8 sur 13 | 23 sur 49 | 0,53 |
| les six autres migrations | de 2 sur 6 à 14 sur 28 | — | ≥ 0,30 |

- **Par lot,** avec R7 dans son front proie contre sans :
  - dev : 8 sur 9, contre 8 sur 15 ;
  - jv : 4 sur 7, contre 8 sur 16 ;
  - nouveau : 2 sur 3, contre 1 sur 12.
- **Par règle d'égalité,** avec R7 dans son front proie contre sans :
  - vérification (point fixe, cycle de 2) : 9 sur 12, contre 5 sur 14 ;
  - n-n : 3 sur 4, contre 6 sur 18 ;
  - somme symétrique : 2 sur 3, contre 4 sur 8 ;
  - pôles bloqués : aucun cas avec R7 dans son front proie, contre 2 sur 3.
- **Victoires annoncées, avec R7 dans son front proie :**
  - victoire de R7 : juste 6 fois sur 14 (réel 4 / 4 / 6), contre 34 sur 46 sans ;
  - victoire de R1 : juste 24 fois sur 43, contre 73 sur 117 sans.

## 4. Peut-on trouver des nuls de plus ?

Le moteur manque 39 nuls : il en annonce 29 comme victoires de R1 et 10 comme victoires de R7.

- **Règles « → nul » tirées de la migration :** 177 ont été essayées, sur toutes les lectures de la migration :
  - chaque pôle seul, et les deux ensemble ;
  - le changement de figure (le thème somme) ;
  - la relation entre R1 et R7 dans chaque thème.
- **Méthode :** chaque règle est choisie sur le lot dev et contrôlée sur jv et nouveau.
- **Aucune ne gagne 2 verdicts sur dev.** La meilleure sur les 282 en gagne 1, sur 5 matchs.
- **Le motif croisé avec les signaux du moteur** (verdict de la vérification, cycle des vérifications, score de victoire, type de duel, migration de R1, somme symétrique), sur les 57 matchs où il est présent et où le moteur annonce une victoire (13 nuls, 30 verdicts justes) : aucun croisement ne gagne de verdict dans les trois lots (outil, section 7).
- **Refuser les égalités que la migration n'appuie pas** (rendre le verdict d'avant aux 43 égalités sans R7 dans son front proie) fait perdre 3 verdicts : dev −3, jv −5, nouveau +5.

## 5. Un signal de victoire nette assurée ?

Propriétaire : « S'il y a un signal de victoire nette assurée, intègre-le, en attendant. »

Le moteur annonce 220 victoires, dont 137 justes (62 %).

| Le vainqueur annoncé, dans la vérification | Victoires justes |
|---|---|
| reste dans son même front | 69 sur 105 (66 %) |
| passe dans son front prédateur | 27 sur 41 (66 %) |
| passe dans son front protecteur | 17 sur 25 (68 %) |
| passe dans son front proie | 24 sur 49 (49 %) |

- **Vainqueur dans son camp, perdant dans l'autre camp :** 45 justes sur 64 (70 %), contre 92 sur 156. Mais cela ne tient pas dans le lot nouveau : dev 24/27, jv 15/21, nouveau 6/16.
- **Avec la victoire nette** (46 justes sur 61), la migration n'ajoute rien :
  - vainqueur hors de son front proie : 36 sur 47 (nouveau 3/7) ;
  - vainqueur dans son camp et perdant dans l'autre : 12 sur 16.
- **Avec la victoire confirmée** (36 sur 50), même chose : 28 sur 40 avec le vainqueur hors de son front proie, 12 sur 15 avec les camps.
- **Cases choisies sur dev** (4 matchs au moins, un pôle qui gagne 80 % du temps), contrôlées sur jv et nouveau : une seule, R1 et R7 dans leur front protecteur → R1 (dev 4/5, contrôle 1/2).
- **Le seul cas fort :** quand R1 et R7 passent tous deux dans leur front prédateur, R7 gagne 6 fois sur 7. Ce n'est qu'un signal à suivre :
  - 7 matchs seulement, tous des lots jv et nouveau ;
  - trouvé après coup ;
  - le moteur en a 2 justes.

| Thème | Match | Score | Verdict du moteur | Lot |
|---|---|---|---|---|
| 16-7-6-14 | Abha – Al Shabab | 0-1 | N | jv |
| 15-1-5-8 | Birmingham – Bolton | 2-4 | 2 | jv |
| 3-10-9-13 | Al Hazem – Al Nassr | 0-1 | 1 | jv |
| 14-4-11-11 | FC Cincinnati – Nashville | 1-0 | 1 | jv |
| 2-3-9-4 | Fulham – Bournemouth | 1-2 | N | nouveau |
| 3-6-8-5 | Fortuna Sittard – Heerenveen | 1-2 | N | nouveau |
| 3-9-9-4 | Remo – Corinthians | 0-3 | 1 | nouveau |

**Pas de signal de victoire nette assurée dans la migration ; rien n'est intégré.**

## 6. Le pôle fixé en M1

Propriétaire : « Puer en M1 gagne le plus souvent, 90 % des cas. Pourquoi ? Parce que R1 (Puer) ne bouge pas de M1 dans les deux thèmes, principal et vérification. »

- **La structure est juste.** La maison de R1 porte le numéro de la figure de M1, celle de R7 est six maisons plus loin, et la vérification garde M1. Donc :
  - Puer (1) en M1 met R1 en M1 : R1 ne bouge jamais ;
  - Conjunctio (11) en M1 met R7 en M1 : R7 ne bouge jamais. C'est le cas symétrique.

| Cas | Matchs | Le pôle fixé gagne / nul / perd | Par lot (R1 gagne / nul / R7 gagne) | Verdicts justes du moteur |
|---|---|---|---|---|
| Puer en M1 (R1 fixé) | 30 | 13 / 10 / 7 | dev 9/0/4, jv 3/3/2, nouveau 1/7/1 | 15 |
| Conjunctio en M1 (R7 fixé) | 14 | 6 / 4 / 4 | dev 2/1/4, jv 2/2/1, nouveau 0/1/1 | 10 |
| Ensemble | 44 | **19 / 14 / 11** | — | 25 |

- **Ce qui tient :** le pôle fixé perd peu. Il ne perd pas 33 fois sur 44 (75 %), un peu plus qu'attendu : environ 29 d'après les taux habituels. Sur tous les matchs, R1 ne perd pas 196 fois sur 282 et R7 156 fois sur 282.
- **Ce qui ne tient pas :** il ne gagne pas 90 % des cas, mais 19 fois sur 44 (43 %). Un tiers de ses matchs sont des nuls : 14 sur 44, contre 70 sur 282 (25 %) en général.
- **Avec Puer en M1, le nul change selon le lot :** aucun sur les 13 matchs du lot dev, 7 sur les 9 du lot nouveau.
  - Le moteur y annonce la victoire de R1 26 fois : 12 justes, 9 nuls, 5 victoires de R7.
  - Annoncer le nul à la place : dev −8, jv −1, nouveau +6.
- **R7 ne sépare pas le nul de la victoire.** Avec Puer en M1, selon la migration de R7 : même front 7/3/4, front prédateur 1/3/0, front proie 5/4/3.
- **Règle « le pôle fixé ne perd pas »** (défaite annoncée → nul) : Puer −2 verdicts, Conjunctio −4.
- **Tout pôle immobile** (sa maison garde la même figure dans la vérification) :
  - R1 immobile 26 / 19 / 14 (59 matchs, 32 % de nuls), R1 qui bouge 100 / 51 / 72 ;
  - R7 immobile 18 / 12 / 15 (45 matchs), R7 qui bouge 108 / 58 / 71 ;
  - les deux immobiles 3 / 3 / 3 ;
  - les règles « le pôle immobile ne perd pas » font perdre de 4 à 10 verdicts.
- **Lecture par maison** (où la figure du pôle se retrouve dans la vérification) :
  - R1 reste dans sa maison : 32 % de nuls ; part dans une autre maison : 20 % ; disparaît : 29 % ;
  - les deux pôles disparaissent : 8 nuls sur 21 (38 %), mais pas dans tous les lots (dev 2/3/1, jv 3/4/2, nouveau 0/1/5) ;
  - échange des maisons : 4 matchs, 2 nuls.

## 7. Le principe « Populus en M15 » pour le nul

Propriétaire : « Je fais un effort pour établir un principe pour le nul. Vérifie : Populus est en M15, et R1 et R7 ont chacun leur front dans les deux thèmes. »

- **Populus en M15 :** les deux témoins sont identiques (M13 = M14). C'est le cas de 8 192 thèmes sur 65 536.
- **« Chacun a son front dans les deux thèmes »** a été lu de trois façons :
  - (a) chaque pôle garde son front d'un thème à l'autre ;
  - (b) chaque pôle est dans le front de sa maison, dans les deux thèmes ;
  - (c) R1 et R7 sont de fronts différents, dans les deux thèmes.

| Cas | Matchs | R1 gagne / nul / R7 gagne | Nuls | Règle « → nul » (dev, jv, nouveau) |
|---|---|---|---|---|
| Populus en M15, lecture (a) | 11 | 6 / 3 / 2 | 27 % | −2, −2, 0 |
| Populus en M15, lecture (b) | 4 | 4 / 0 / 0 | 0 % | −2, −1, −1 |
| Populus en M15, lecture (c) | 25 | 14 / 6 / 5 | 24 % | −5, −6, 0 |
| Populus en M15 (principal), seul | 35 | 22 / 6 / 7 | **17 %** | −10, −7, −2 |
| Populus en M15 dans les deux thèmes | 6 | 5 / 0 / 1 | 0 % | −2, −1, 0 |
| Tous les matchs | 282 | 126 / 70 / 86 | 25 % | — |

- **Le principe ne donne pas le nul :** 3 nuls sur 11 matchs dans la lecture (a), autant qu'ailleurs. Aucune lecture ne fait mieux.
- **Populus en M15 va contre le nul :** 6 nuls sur 35 matchs (17 %), et R1 gagne 22 fois (p = 0,028).
- **Il appuie la victoire annoncée par le moteur.** Avec Populus en M15, la victoire annoncée est juste 22 fois sur 26 (85 %), contre 115 sur 194 sans (p = 0,016) :
  - le vainqueur annoncé ne perd que 1 fois sur 26 ;
  - victoire de R1 annoncée : 18 justes sur 21 ; victoire de R7 : 4 sur 5 ;
  - par lot : dev 11/13 (contre 63/89), jv 8/9 (contre 31/55), nouveau 3/4 (contre 21/50) ;
  - trouvé en vérifiant le principe, donc après coup, et sur 26 matchs : à suivre.
  - **intégré le 2026-12-05** (propriétaire : « Oui ») comme qualificatif « victoire appuyée (Populus en M15) », sans changer la décision (`validation/CONDITIONS-DU-VERDICT.md`).
- **L'égalité annoncée avec Populus en M15** n'est juste que 3 fois sur 9 (réel 4 / 3 / 2).

## 8. Ce que l'on en tire

- **La migration ne trouve pas de nuls de plus.** Les nuls qu'elle signale (R7 dans son front proie), le moteur les annonce déjà : 14 des 27.
- **Elle dit quelles égalités du moteur tiennent :**
  - avec R7 dans son front proie, l'égalité annoncée est juste 14 fois sur 19, dans les trois lots ;
  - sans, elle ne l'est que 17 fois sur 43, et 1 fois sur 12 dans le lot nouveau.
- **Elle affaiblit la victoire annoncée de R7 :** 6 justes sur 14 quand R7 passe dans son front proie.
- **Usage possible dans le moteur :** un qualificatif, sans changer la décision 1N2, comme « victoire nette » ou « victoire confirmée » :
  - « égalité appuyée par la migration » ;
  - « victoire de R7 fragile ».
- **Le propriétaire a demandé un signal de victoire nette assurée (§ 5) : il n'y en a pas.** Le moteur n'est pas changé.
- **Le principe « Populus en M15 » (§ 7) ne donne pas le nul.** Populus en M15 appuie au contraire la victoire annoncée par le moteur : 22 justes sur 26. C'est le signal de victoire le plus net trouvé ici, mais il a été trouvé après coup. Il est intégré le 2026-12-05, avec l'accord du propriétaire, comme qualificatif « victoire appuyée (Populus en M15) » ; la décision 1N2 ne change pas, et son bilan est remesuré à chaque nouveau score.
- **Le pôle fixé en M1 (§ 6) perd peu, mais fait un tiers de nuls.** Ce qui départage sa victoire du nul ne se trouve ni dans la migration de l'autre pôle, ni dans la lecture par maison : rien n'est intégré.
- **Sur toute la chaîne des dérivés (§ 9), la migration n'apporte rien de plus.** Le signal du nul est au premier pas. Ce que dit la boucle finale, le moteur le trouve déjà par ses règles de vérification.
- **Le même signal, entre le thème des mères et le thème des filles (2026-12-05),** est plus fort et plus régulier : 45 % de nuls dans chaque lot, et l'égalité du moteur juste 12 fois sur 13 (`validation/ETUDE-THEME-DES-FILLES.md`).
- **À remesurer** à chaque nouveau score : on juge sur le passé et le présent seulement.

## 9. Sur toute la chaîne des dérivés, jusqu'à la boucle finale (2026-12-05)

Propriétaire : « Essaie de voir sur toutes les dérivations jusqu'à la boucle finale, les migrations des pôles R. »

**La chaîne.** Chaque dérivé prend pour mères les figures de M1, M4, M7 et M10 du précédent. La chaîne s'arrête quand elle revient sur un thème déjà vu, et la boucle finale compte 1 thème (point fixe), 2 ou 4.

**Ce qui reste fixe :**
- M1 ne change jamais, donc R1 et R7 gardent leur maison dans toute la chaîne (vrai pour les 65 536 thèmes) ;
- seule leur figure change, donc leur front aussi.

**Un pas** est la migration d'un pôle depuis le thème précédent. Le dernier pas referme la boucle.

**9-4-1-11** (Celta Vigo – Villarreal, 1-2) :
- R1 passe dans son front prédateur à chaque dérivé (A → B → C → D), puis la boucle le ramène dans son front proie (D → C) ;
- R7 passe deux fois dans son front proie (D → C → B), puis ne bouge plus.

**Les résultats.** Outil : section 11. « Moteur » = verdicts justes du moteur sur ces matchs.

| Cas | Matchs | R1 gagne / nul / R7 gagne | Nuls | Moteur |
|---|---|---|---|---|
| R7 passe dans son front proie au premier pas | 76 | 32 / 27 / 17 | **36 %** | 44 |
| R7 n'y passe que plus loin dans la chaîne | 123 | 59 / 20 / 44 | 16 % | 75 |
| R1 garde son front dans toute la chaîne | 42 | 21 / 12 / 9 | 29 % | 24 |
| R7 garde son front dans toute la chaîne | 31 | 11 / 10 / 10 | 32 % | 21 |
| Les deux gardent leur front | 8 | 3 / 2 / 3 | 25 % | 5 |
| Boucle finale de 1 (point fixe : les pôles ne bougent plus) | 14 | 4 / 8 / 2 | **57 %** | 11 |
| Boucle finale de 2 | 123 | 53 / 32 / 38 | 26 % | 72 |
| Boucle finale de 4 | 145 | 69 / 30 / 46 | 21 % | 85 |
| Dans toute la boucle finale : R1 et R7 dans le même front | 13 | 8 / 1 / 4 | 8 % | 8 |
| Dans toute la boucle finale : R1 attaque R7 | 13 | 3 / 8 / 2 | **62 %** | 11 |
| Dans toute la boucle finale : R7 attaque R1 | 13 | 7 / 2 / 4 | 15 % | 6 |
| Dans toute la boucle finale : fronts binômes | 29 | 15 / 9 / 5 | 31 % | 19 |
| Dans toute la boucle finale : boucles différentes (l'un attaque l'autre) | 44 | 16 / 17 / 11 | 39 % (ailleurs 22 %, p = 0,035) | 26 |
| Tous les matchs | 282 | 126 / 70 / 86 | 25 % | 168 |

**Ce que l'on en tire.**
- **Le signal du nul est au premier pas.** Quand R7 passe dans son front proie dès la vérification, il y a 36 % de nuls ; quand il n'y passe que plus loin, 16 %. Les pas suivants n'ajoutent rien.
- **La boucle finale parle, mais le moteur l'entend déjà :**
  - point fixe, quand plus rien ne bouge : 8 nuls sur 14. C'est la règle « vérification : point fixe → égalité » du moteur (2026-11-28) ;
  - R1 qui attaque R7 dans toute la boucle : 8 nuls sur 13. Le moteur y annonce 10 égalités (8 justes, par la vérification et n-n) et 3 victoires (3 justes), soit 11 justes sur 13 ;
  - R1 et R7 dans le même front dans toute la boucle : 1 nul sur 13.
- **Aucune règle nouvelle :**
  - 200 règles « → nul » tirées des pas de la chaîne ont été essayées : aucune ne gagne 2 verdicts sur le lot dev ;
  - 35 façons de rendre une égalité annoncée au verdict d'avant : aucune ne gagne aussi sur jv et nouveau ;
  - victoire annoncée : seul le premier pas ressort sur dev (vainqueur qui garde son front, 40 justes sur 47). Au contrôle, il ne tient pas : 29 sur 58, contre 34 sur 60 ailleurs.
- **À suivre :** le point fixe où R1 et R7 sont dans le même front.
  - 0 nul sur 3. Le moteur y a annoncé 2 égalités, fausses toutes les deux : Sunderland – Tottenham 0-2 et Almería – Sporting Gijón 1-0, lot nouveau.
  - Le verdict d'avant l'égalité était juste les deux fois.
  - Ce sont deux cas, vus après coup : rien n'est changé.
- **Affichage.** Le tableau de la chaîne des dérivés montre, pour chaque thème : R1 et R7 (figure, front, migration depuis le thème précédent), leur relation, et la migration qui referme la boucle. Le calcul vient du moteur (`KOUN4.migrationDerives`).
  - koun.html : vue « thèmes dérivés » ;
  - fichier 1 : fenêtre THÈME, vues des dérivés et vue superposée.
