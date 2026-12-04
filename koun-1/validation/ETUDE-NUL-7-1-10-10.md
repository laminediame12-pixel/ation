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
2026-12-04, chacun avec au moins deux sources concordantes (validation/resultats-verification-29-11-au-03-12.json).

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
- **Ce palier n'est pas encore testé.** Ces chiffres sont mesurés sur les matchs mêmes où un des signes (le point fixe) a été réglé. Les 7 matchs nouveaux
  n'ont que 0 à 2 signes.
- **Dans la règle, avec « aucun appel par forces opposées » : 3 nuls sur 3.** Ce sont Schalke – Stuttgart 0-0, Tottenham – Fulham 1-1 et 7-1-10-10.
  C'est une piste, trop mince pour une règle.

### Ce qu'il faut en retenir

- Le moteur a trouvé le nul de 7-1-10-10 par le point fixe. Mais, seule, la règle est faible depuis son réglage : 4 nuls sur 12.
- 7-1-10-10 est un cas à part : tous les signes d'équilibre y sont réunis en même temps.
- Piste à suivre, sans changer le moteur : le nombre de signes réunis. Chaque nouveau match joué avec 3 signes ou plus dira si le palier tient.

## À faire

- Ajouter le match 7-1-10-10 aux matchs joués : équipes, date et score.
- Chercher les scores des 61 autres matchs du lot joués du 29/11 au 3/12, pour mesurer le palier des signes réunis sur des matchs nouveaux.
- Décider s'il faut afficher le bilan de la règle après son réglage (4 sur 12) à côté de « 12 nuls sur 17 ». C'est un choix du propriétaire, et le moteur
  n'a pas été changé.
