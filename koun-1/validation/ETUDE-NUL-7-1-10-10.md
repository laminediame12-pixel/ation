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

## À faire

Ajouter le match aux matchs joués : équipes, date et score.
