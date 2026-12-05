# Thème des mères et thème des filles (2026-12-05)

Propriétaire, sur 9-15-11-16 :

> « On tente une chose : les premières figures 1 à 4 et 5 à 8 du même thème, essaie de développer ça en deux thèmes pour voir si quelque chose se dégagera. »

## Définitions

- **Thème des mères :** le thème lui-même, développé à partir de ses mères M1 à M4.
- **Thème des filles :** le thème développé à partir des quatre filles M5 à M8, prises comme mères.
- **Migration d'un pôle :** le front de sa figure dans le thème des filles, situé par rapport à son front dans le thème des mères. Il y a quatre cas, comme pour la vérification (`validation/ETUDE-MIGRATION-POLES.md`) :
  - même front ;
  - front prédateur, celui qui l'attaque ;
  - front protecteur, son front binôme ;
  - front proie, celui qu'il attaque.
- **Outil :** `node outils/theme_filles.js [m1-m2-m3-m4] [--detail]` (thème par défaut : 9-15-11-16).
- **Matchs :** les 282 matchs joués (S13 : `outils/corpus.js`). Le moteur y a 168 verdicts justes.

## 1. La structure (exacte, sur les 65 536 thèmes)

- **Le thème des filles reprend les 15 premières figures du thème des mères, rangées autrement :**
  - les mères et les filles échangent leurs places (M1 ↔ M5, M2 ↔ M6, M3 ↔ M7, M4 ↔ M8) ;
  - M9 ↔ M11, M10 ↔ M12, M13 ↔ M14 ;
  - M15 ne bouge pas.
- **Dans la structure atomique,** c'est le même dessin retourné : la moitié droite (les mères) et la moitié gauche (les filles) échangent leurs places, et le noyau M15 reste au centre.
- **Seule M16 change :** M15 + M5 au lieu de M15 + M1. Elle garde sa figure dans 8 192 thèmes.
- **Le thème des filles du thème des filles** est le thème de départ.
- **Les pôles changent de maison :** R1 va dans la maison qui porte le numéro de la figure de M5, R7 six maisons plus loin.

## 2. Le thème 9-15-11-16

| | Thème des mères (9-15-11-16) | Thème des filles (2-13-4-7) |
|---|---|---|
| R1 | Carcer (front B), en M9 | Cauda Draconis (front A), en M2 |
| R7 | Via (front A), en M15 | Populus (front D), en M8 |
| Verdict | victoire de R7 (moteur, étape boucles) | victoire de R1 |

- **Les deux pôles passent dans leur front proie :** R1 de B à A, R7 de A à D.
- **Le verdict du moteur** reste celui du thème des mères : victoire de R7. R1 attaque R7, mais la défense de R7 (Rubeus) est posée dans les filles, en M8.
- **Dans les matchs joués :**
  - même migration des deux pôles : 21 matchs, R1 gagne 7, nul 7, R7 gagne 7 ;
  - R7 dans son front proie et victoire de R7 annoncée : 13 matchs, R7 gagne 8, nul 4, R1 gagne 1.
- **Lecture :** R7 ne perd presque pas (12 fois sur 13), mais le nul est possible (4 fois sur 13).

## 3. Ce qui ne se dégage pas : le verdict du thème des filles

- **Seul,** il a 123 verdicts justes sur 282, moins que « toujours le domicile » (126). Le moteur en a 168.
- **Quand les deux verdicts annoncent la même victoire :** 80 justes sur 119 (67 %). Cela ne tient pas dans le lot nouveau : 12 sur 25.
- **Quand ils se contredisent :** 37 justes sur 64 ; pas plus de nuls qu'ailleurs (14 sur 64).

## 4. Ce qui se dégage : R7 qui passe dans son front proie annonce le nul

| R7, du thème des mères au thème des filles | Matchs | R1 gagne / nul / R7 gagne | Nuls |
|---|---|---|---|
| même front | 91 | 46 / 19 / 26 | 21 % |
| front prédateur | 61 | 32 / 13 / 16 | 21 % |
| front protecteur | 75 | 32 / 13 / 30 | 17 % |
| **front proie** | **55** | **16 / 25 / 14** | **45 %** |

- **25 nuls sur 55 (45 %),** contre 45 sur 227 ailleurs (20 %), p = 0,0002.
- **La même chose dans les trois lots :**
  - dev : 13 nuls sur 29 (45 %), contre 14 % sans ;
  - jv : 7 sur 15 (47 %), contre 22 % ;
  - nouveau : 5 sur 11 (45 %), contre 26 %.
- **R1 gagne alors peu :** 16 fois sur 55 (29 %), contre 48 % ailleurs.
- **R1 :** aucune de ses migrations ne se détache (de 19 % à 30 % de nuls).
- **Fréquence :** 14 336 thèmes sur 65 536 (22 %) ; 55 matchs joués sur 282.
- **C'est le signal du nul le plus fort et le plus stable trouvé jusqu'ici.** Le même signal, entre le thème principal et sa vérification, donne 36 % de nuls (p = 0,013), et moins régulièrement d'un lot à l'autre (dev 42 %, jv 26 %, nouveau 36 %).

## 5. Avec la vérification

| R7 dans son front proie | Matchs | R1 gagne / nul / R7 gagne | Nuls |
|---|---|---|---|
| **dans les deux thèmes (filles et vérification)** | **19** | **6 / 12 / 1** | **63 %** |
| dans le thème des filles seulement | 36 | 10 / 13 / 13 | 36 % |
| dans la vérification seulement | 57 | 26 / 15 / 16 | 26 % |
| ni l'un ni l'autre | 170 | 84 / 30 / 56 | 18 % |

Dans les deux thèmes à la fois, R7 ne gagne qu'une fois sur 19.

## 6. Ce que cela apporte au moteur

- **L'égalité annoncée par le moteur tient :**
  - avec R7 dans son front proie (thème des filles) : juste 12 fois sur 13 (réel 0 / 12 / 1) ;
  - sans : 19 fois sur 49 (p = 0,001) ;
  - par lot : dev 9 sur 10, jv 3 sur 3 ; pas encore de cas dans le lot nouveau ;
  - les 13 viennent de quatre règles du moteur : vérification 6 sur 7, somme symétrique 4 sur 4, n-n 1 sur 1, pôles bloqués 1 sur 1 ;
  - la seule erreur : Zurich – Lucerne, 14-9-16-9, 1-4.
- **La victoire annoncée par le moteur,** avec R7 dans son front proie :
  - le vainqueur annoncé ne perd pas 36 fois sur 42 (86 %), contre 140 sur 178 (79 %) ;
  - mais le nul y est fréquent : 13 fois sur 42.
- **Pas de nuls de plus :**
  - 10 règles « → nul » ont été essayées (une victoire annoncée devient une égalité) ;
  - aucune ne gagne de verdicts dans les trois lots (outil, section 7) ;
  - le moteur annonce déjà la moitié des nuls signalés : 12 sur 25.

## 7. Ce que l'on en tire

- **Les deux thèmes sont les deux faces du même thème.** Les 15 premières figures sont les mêmes, M15 est commun, seule M16 change ; les pôles changent de maison.
- **Ce qui sépare les deux faces, c'est la migration de R7.** Quand il passe dans son front proie, le nul monte à 45 %, dans chaque lot.
- **Usage possible dans le moteur,** sans changer la décision 1N2, comme la victoire appuyée. Rien n'est intégré sans l'accord du propriétaire :
  - un qualificatif « égalité appuyée par le thème des filles » (12 justes sur 13) ;
  - un avertissement « nul possible » sur la victoire annoncée (13 nuls sur 42).
- **À remesurer** à chaque nouveau score.
- **Suite (2026-12-05) :** l'axe angulaire précise le signal. Il y a 16 nuls sur 21 quand R7 passe aussi dans son front prédateur d'une vérification à l'autre, ou quand M10 garde son front (`validation/ETUDE-AXE-ANGULAIRE-FILLES.md`).
- **Suite (2026-12-05) :** le thème de M13 à M16, pris de la même façon, ne donne pas de signal par lui-même (`validation/ETUDE-THEME-13-16.md`, outil générique `outils/deux_themes.js`).
- **Suite (2026-12-05) :** la vérification ne porte pas le signal, ni dans ses propres filles (30 % de nuls), ni dans la vérification des filles (27 %) ; il est propre au thème principal (`validation/ETUDE-FILLES-VERIFICATION.md`).
