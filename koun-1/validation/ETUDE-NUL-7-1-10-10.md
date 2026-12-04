# Thème 7-1-10-10 : comment le moteur a détecté le nul (2026-12-04)

Demande du propriétaire : « 7-1-10-10 : étudie comment le moteur a-t-il détecté ce match nul ».

Le match a fini nul, selon le propriétaire. Ses équipes, sa date et son score ne sont pas encore dans les matchs joués.

Pour relancer l'étude : `node outils/expliquer_verdict.js 7-1-10-10`. L'outil marche pour tout thème.

## Le thème

- Mères : Rubeus, Puer, Carcer, Carcer.
- R1 = Populus en M7 (front D). R7 = Carcer en M13 (front B).
- Duel 1 : même boucle paire, fronts binômes D/B. Chacun a sa boucle antagoniste.

## Le chemin du verdict (étape 5, dans l'ordre des règles)

1. **Appel Terre + coordination : aucun.** Les deux forces désignent des pôles opposés :
   - la Terre des nœuds diagonaux penche pour R7 (1 sur 2 contre 0 sur 2) ;
   - les nœuds de coordination penchent pour R1 (écart 1).
2. **Liaisons M1–M5 et M10–M14 :** une seule est en arrêt (M10–M14), donc la règle ne décide pas.
3. **Domicile.** Sans appel, le moteur pose d'abord la victoire de R1 par défaut.
4. **Règles suivantes, qui ne changent rien :**
   - boucles différentes : non, les deux pôles sont dans la même boucle ;
   - marquage : les deux pôles marquent au même niveau ;
   - égalité n-n : non, R7 est bloqué par son antagoniste en M7.
5. **Vérification : c'est elle qui trouve le nul.** Le thème de vérification prend pour mères les figures de M1, M4, M7 et M10. On recommence ensuite sur ce nouveau thème.

| Thème | Mères | M1, M4, M7, M10 |
|---|---|---|
| 7-1-10-10 (principal) | Rubeus, Puer, Carcer, Carcer | Rubeus, Carcer, Populus, Populus |
| 7-10-16-16 (vérification) | Rubeus, Carcer, Populus, Populus | Rubeus, Populus, Populus, Populus |
| 7-16-16-16 | Rubeus, Populus, Populus, Populus | Rubeus, Populus, Populus, Populus |

7-16-16-16 est sa propre vérification : c'est un point fixe, plus rien ne bouge. Le moteur vérifie les deux exceptions de la règle :

- la figure répétée est Populus, et non Tristitia (qui laisserait l'équilibre en suspens) ;
- M16 du thème principal est Tristitia, et non Populus (qui modifierait l'équilibre).

Le point fixe est donc retenu. L'égalité remplace la victoire de R1.

## Pourquoi la chaîne se fige

- **Populus est le neutre de l'addition** géomantique : a + Populus = a.
- **Le thème principal porte Populus en M7 et en M10.** En M7, c'est la figure de R1. Ces deux maisons sont parmi les quatre maisons angulaires que la vérification prend comme mères.
- **La chaîne se fige en deux pas :**
  - dès le premier pas, deux mères sur quatre sont Populus ;
  - au second pas, il y en a trois ;
  - ensuite, plus rien ne bouge.
- **La première mère, Rubeus, reste en place** tout au long de la chaîne.

Un point fixe a toujours la forme a-x-Populus-x. Ici, x = Populus.

- Dans les 213 matchs joués, les points fixes retenus avaient x = Fortuna Minor, Laetitia ou Puer.
- La forme a-Populus-Populus-Populus n'avait encore jamais été rencontrée.

## Les signes qui accompagnent le verdict

Dans le même sens que l'égalité :

- le thème de vérification 7-10-16-16 donne lui-même l'égalité ;
- l'indice de victoire vaut 0 :
  - deux signes pour R1 : nœuds de coordination, protecteur posé ;
  - deux signes pour R7 : Terre des nœuds diagonaux, fronts de la figure du pôle ;
- les deux pôles marquent : « deux marquent » oui, environ 3,4 buts ;
- le surveillant ne signale aucune erreur.

À côté :

- le noyau Terre est en phase mobile (Amissio, Carcer et Puella dominent), mais le verdict ne le lit pas ;
- FI-5 est incomplet : 3/4, ou 2/4 un dimanche. Le binôme de Rubeus, Via, n'est nulle part dans le thème.
- l'équilibre est rompu (écart 2).

Le moteur a vu le nul malgré ces deux indicateurs.

## Ce que vaut la règle, sur les matchs joués (S13)

Base : 213 matchs, dont 50 nuls (23 %).

- **La vérification a posé l'égalité 17 fois : 12 nuls.**
  - Point fixe : 5 nuls sur 6.
  - Cycle de 2 : 7 nuls sur 11.
- **11 chaînes finissent sur un point fixe : 7 nuls.**
  - Points fixes retenus : 7, dont 6 nuls.
  - Points fixes écartés (Tristitia répétée ou Populus en M16) : 4, dont 1 nul (Preston – Norwich 1-1).
- **Les nuls posés par la règle sont tous à petit score :** 0-0, 1-1 ou 2-2.

**Attention au réglage.** Les deux parties de la règle ont été réglées le 28/11 au matin, sur les matchs joués jusqu'au 27/11 :

- exceptions du point fixe : 04 h 03 UTC ;
- cycle de 2 : 04 h 16 UTC.

| Matchs | Égalités posées | Justes |
|---|---|---|
| Jusqu'au 27/11 (ont servi au réglage) | 13 | 11 |
| 28/11 (53 matchs joués après le réglage) | 4 | 1 |

Les quatre égalités posées le 28/11 :

- point fixe : Wrexham – Portsmouth 1-0, raté ;
- cycle de 2 : Arouca – Rio Ave 0-0, juste ;
- cycle de 2 : Manchester United – Brentford 0-4, raté ;
- cycle de 2 : Mainz – Union Berlin 2-1, raté.

Si le match 7-1-10-10 a été joué après le 28/11, c'est le deuxième point fixe venu après le réglage, et le premier juste : 1 sur 2. C'est trop peu pour conclure : la règle reste en cours d'étude.

## Suite de l'étude (2026-12-04)

Pour relancer : `node outils/etude_nul_verification.js`.

### La règle sur des matchs nouveaux

Les thèmes du 29/11 au 3/12 étaient déjà dans les lots, mais sans score. Dans 7 de ces matchs, la règle pose l'égalité. Leurs scores ont été cherchés le
2026-12-04, chacun avec au moins deux sources concordantes (validation/resultats-lot-29-11-au-03-12.json, avec les 61 autres matchs du lot).

Avec les 4 matchs du 28/11 déjà dans le corpus et le nul du propriétaire, cela fait 12 égalités posées après le réglage :

| | Égalités posées | Nuls |
|---|---|---|
| Matchs du réglage (jusqu'au 27/11) | 13 | 11 |
| Après le réglage (du 28/11 au 3/12, et 7-1-10-10) | 12 | 4 |

- **Point fixe : 5 sur 5 au réglage, 2 sur 5 après.**
  - Justes : Tottenham – Fulham 1-1 et 7-1-10-10.
  - Ratés : Wrexham – Portsmouth 1-0, Sunderland – Tottenham 0-2, Almería – Sporting Gijón 1-0.
- **Cycle de 2 : 6 sur 8 au réglage, 2 sur 7 après.**
  - Justes : Arouca – Rio Ave 0-0, Casa Pia – Braga 1-1.
  - Ratés : Manchester United – Brentford 0-4, Mainz – Union Berlin 2-1, Fulham – Bournemouth 1-2, Dortmund – Leverkusen 1-2, Albacete – Tenerife 4-0.

Après le réglage, la règle donne 4 nuls sur 12 (33 %), à peine plus que les 23 % de nuls de l'ensemble. Elle a retenu les cas sur lesquels elle a été
réglée plutôt qu'un mécanisme. Le chiffre affiché par le moteur, « 12 nuls sur 17 », mélange les deux périodes : 11 des 12 nuls datent du réglage.

### Les signes de 7-1-10-10, un par un (213 matchs joués)

| Signe | Nuls quand il est là | Quand il manque |
|---|---|---|
| indice de victoire 0 | 24 % | 23 % |
| thème de vérification → égalité | 25 % | 23 % |
| aucun appel (forces opposées) | 25 % | 23 % |
| deux pôles au même niveau de marquage | 30 % | 20 % (p = 0,09) |
| Populus en maison angulaire | 39 % | 20 % (p = 0,03) |
| chaîne sur point fixe | 64 % | 21 % (réglé sur ces matchs) |
| noyau Terre mobile (contre le nul) | 18 % | 24 % |

Seuls, la plupart de ces signes ne disent rien. « Populus en maison angulaire » est le plus net, mais il ne passe pas le seuil corrigé pour 7 essais
(environ 0,007).

### Réunis, ils disent davantage

Voici le taux de nul selon le nombre de signes « pour » réunis, sur les 213 matchs joués :

| Signes réunis | Matchs | Nuls |
|---|---|---|
| 0 | 72 | 15 % |
| 1 | 87 | 24 % |
| 2 | 46 | 28 % |
| 3 | 6 | 3 |
| 4 | 2 | 2 |

- **3 signes ou plus : 5 nuls sur 8.**
- **7-1-10-10 en réunit 6 sur 6,** du jamais vu : le plus haut des 213 matchs était 4. C'est la convergence la plus forte jamais observée vers le nul.
- **Ces chiffres sont mesurés sur les matchs du réglage.** Un des signes, le point fixe, a été réglé sur ces mêmes matchs. Sur des matchs nouveaux, le
  palier ne tient pas : voir la section suivante.
- **Dans la règle, avec « aucun appel par forces opposées » : 3 nuls sur 3.** Ce sont Schalke – Stuttgart 0-0, Tottenham – Fulham 1-1 et 7-1-10-10.
  C'est une piste, trop mince pour une règle.

### Sur les 68 matchs nouveaux du lot (hors échantillon)

Les scores des 61 autres matchs du lot joués du 28/11 au 3/12 ont été cherchés le 2026-12-04, chacun avec au moins deux sources concordantes. Avec les 7 de
la règle, cela fait 68 matchs nouveaux, qui n'ont servi à régler aucune règle (validation/resultats-lot-29-11-au-03-12.json). Les chiffres de cette section
les comparent aux 213 matchs du réglage ; ils ont ensuite été ajoutés aux matchs joués (voir « Ajout aux matchs joués »).

- 20 nuls sur 68 (29 %), contre 23 % dans les 213.
- La règle de vérification pose l'égalité dans 7 de ces matchs, les mêmes que plus haut. Son bilan après le réglage ne change pas : 4 sur 12.
- Notés à part dans le fichier :
  - Ceuta – Granada : le lot met Ceuta en premier, mais Granada recevait. Le score est noté dans le sens du lot (1-3).
  - Saint-Trond – Genk : 3-3, et non 2-3 comme le donnait une première liste de buteurs (but contre son camp à la 90+4e).
  - Plusieurs dates du lot sont corrigées, jamais les thèmes : matchs du samedi 28/11 en Liga 2, MLS du 28/11 au soir, Brésil du 2/12 au soir.

**Le palier des signes réunis ne tient pas.**

| Signes réunis | 213 matchs du réglage | 68 matchs nouveaux |
|---|---|---|
| 0 | 15 % | 9 sur 24 (38 %) |
| 1 | 24 % | 7 sur 31 (23 %) |
| 2 | 28 % | 4 sur 11 (36 %) |
| 3 ou plus | 5 sur 8 | 0 sur 2 |

- Les deux matchs à 3 signes sont des victoires : Eibar – Burgos 3-0 et Union Saint-Gilloise – La Gantoise 3-1.
- Avec 2 signes ou plus : 4 nuls sur 13 (31 %), à peine plus que les 29 % de nuls de ces matchs.
- Les matchs sans aucun signe font le plus de nuls (38 %).
- Seul, aucun signe ne sépare les nuls des autres matchs (p toujours au-dessus de 0,2). « Populus en maison angulaire », le plus net sur les 213 (39 %
  contre 20 %), donne ici 31 % contre 29 %.

**Le verdict du moteur sur les mêmes matchs.** Ces 68 matchs sont aussi le premier test du moteur entier sur des matchs nouveaux. Ses règles ont changé pour
la dernière fois le 29/11, avant que ces scores soient connus.

| | 213 matchs du réglage | 68 matchs nouveaux |
|---|---|---|
| Verdicts justes (1, N ou 2) | 141 (66 %) | 27 (40 %) |
| Toujours « victoire du domicile » | 97 (46 %) | 28 (41 %) |
| Égalités posées : justes | 28 sur 47 | 3 sur 15 |
| Victoires posées : justes | 113 sur 166 | 24 sur 53 |

- L'écart entre 66 % et 40 % n'est pas dû au hasard (p = 0,0002).
- Sur ces 68 matchs, le moteur ne fait pas mieux que de toujours donner la victoire au domicile.
- Les étapes qui décident le plus souvent baissent toutes :
  - boucles différentes : 62 % → 7 sur 17 ;
  - victoire confirmée par la vérification : 84 % → 4 sur 12 ;
  - vérification → égalité : 71 % → 2 sur 7 ;
  - marquage : 65 % → 2 sur 6.
- Seul le domicile par défaut, qui n'a pas été réglé, tient : 6 sur 9.
- Sans Ceuta – Granada, le bilan reste à 40 % (27 sur 67).

### Ce qu'il faut en retenir

- Le moteur a trouvé le nul de 7-1-10-10 par le point fixe. Mais, seule, la règle est faible depuis son réglage : 4 nuls sur 12.
- 7-1-10-10 est un cas à part : tous les signes d'équilibre y sont réunis en même temps.
- Le palier des signes réunis, testé sur 68 matchs nouveaux, ne tient pas : 0 nul sur 2 à 3 signes, 4 sur 13 à 2 signes ou plus.
- Le moteur entier passe de 66 % de verdicts justes sur les matchs du réglage à 40 % sur les matchs nouveaux : le niveau de « toujours le domicile ».
  - Les règles retiennent les matchs sur lesquels elles ont été réglées, plutôt qu'un mécanisme qui se répète.
  - Les chiffres affichés par le moteur, comme « 12 nuls sur 17 », viennent tous des matchs du réglage.
- 68 matchs, c'est encore peu, mais l'écart est net.

## Ajout aux matchs joués (2026-12-04)

Le propriétaire a répondu « Maintenant » au choix proposé. L'option recommandée a été appliquée : ajouter les 68 matchs et afficher le bilan hors
échantillon.

- **Les matchs joués sont maintenant 281** (outils/corpus.js). Les outils qui lisaient les 213 lisent aussi les 68.
- **Tous les chiffres « observé » du moteur portent sur ces 281 matchs.** Avant, ils portaient sur 80, 117, 126 ou 213 matchs selon la date de la règle.
  - outils/constantes.js les recalcule ; sur les anciennes bases, il retrouve exactement les anciens chiffres.
  - Restent sur leurs propres données : la 2e mi-temps, les incidents et les relevés d'étude des combinaisons.
- **Exemples de chiffres affichés qui changent :**

| Chiffre affiché | 213 matchs | 281 matchs |
|---|---|---|
| Vérification → égalité | 12 nuls sur 17 | 14 nuls sur 24 |
| Victoire confirmée par la vérification | 32 sur 38 | 36 sur 50 |
| Victoire contredite par la vérification | 46 sur 71 | 60 sur 94 |
| Indice de victoire à +2 ou plus | R1 43 fois sur 62 | 51 fois sur 78 |
| 2e mi-temps : pôle désigné / autres | 32 sur 49 / 30 sur 73 | 43 sur 88 / 49 sur 114 |

- **Chaque verdict affiche aussi son bilan sur les matchs nouveaux** (NOUVEAUX_OBS) : celui de l'étape qui décide, puis celui du moteur entier (27 justes
  sur 68), à côté de « toujours le domicile » (28). Exemple pour 7-1-10-10 : « cette étape 2 justes sur 7 ».
- **Aucun verdict ne change :** mêmes résultats et mêmes étapes sur les 556 thèmes contrôlés. La page affiche exactement ce que calcule le moteur (351
  thèmes, deux vues, aucune erreur de page).
- Les 68 matchs restent « nouveaux » tant qu'aucune règle du verdict ne change. Si une règle change, ils ne pourront plus servir de test : il faudra
  d'autres matchs nouveaux.

## À faire

- Ajouter le match 7-1-10-10 aux matchs joués : équipes, date et score.
- Continuer la mesure sur les matchs du lot joués après le 3/12, sans régler le moteur entre-temps : ils s'ajouteront aux matchs nouveaux.
- Les prédictions figées avant les matchs du 28 au 30/11 (outils/figer_*.js) peuvent maintenant être jugées avec les scores des 68 matchs.
