# Migration des pôles entre le thème principal et sa vérification, et le nul (2026-12-04)

Propriétaire, sur 9-4-1-11 (Celta Vigo – Villarreal, 1-2) :

- « Le front du pôle de R1 dans la vérification est le front prédateur de R1 dans le thème principal. »
- « Ça ne sert à rien de trouver quelque chose qui ne sert à rien au moteur. Centre sur cette piste de la migration des pôles dans les deux thèmes, principal et vérification, et surtout le cas du nul : on ne va pas plus loin sans sa résolution. »

## Définitions

- **Outil :** `node outils/migration_poles.js`.
- **Thème de vérification :** ses mères sont les figures de M1, M4, M7 et M10 du principal. La première mère ne change pas, donc la rotation non plus : chaque pôle garde sa maison dans les deux thèmes (vérifié sur les 282 matchs).
- **Migration d'un pôle :** le front de sa figure dans la vérification, situé par rapport à son front dans le principal. Il y a quatre cas :
  - même front ;
  - front prédateur, celui qui l'attaque ;
  - front protecteur, son front binôme ;
  - front proie, celui qu'il attaque.
- **9-4-1-11 :** R1 passe dans son front prédateur (de A à B), R7 dans son front proie (de D à C).
- **Matchs :** matchs joués seulement (S13 : `outils/corpus.js`, 282 matchs).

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
- **Refuser les égalités que la migration n'appuie pas** (rendre le verdict d'avant aux 43 égalités sans R7 dans son front proie) fait perdre 3 verdicts : dev −3, jv −5, nouveau +5.

## 5. Ce que l'on en tire

- **La migration ne trouve pas de nuls de plus.** Les nuls qu'elle signale (R7 dans son front proie), le moteur les annonce déjà : 14 des 27.
- **Elle dit quelles égalités du moteur tiennent :**
  - avec R7 dans son front proie, l'égalité annoncée est juste 14 fois sur 19, dans les trois lots ;
  - sans, elle ne l'est que 17 fois sur 43, et 1 fois sur 12 dans le lot nouveau.
- **Elle affaiblit la victoire annoncée de R7 :** 6 justes sur 14 quand R7 passe dans son front proie.
- **Usage possible dans le moteur :** un qualificatif, sans changer la décision 1N2, comme « victoire nette » ou « victoire confirmée » :
  - « égalité appuyée par la migration » ;
  - « victoire de R7 fragile ».
- **En attente de l'accord du propriétaire ;** le moteur n'est pas changé.
- **À remesurer** à chaque nouveau score : on juge sur le passé et le présent seulement.
