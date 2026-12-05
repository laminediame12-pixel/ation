# Les filles du thème principal et celles de la vérification (2026-12-05)

Propriétaire :

> « Vérifie les filles, thème principal et celui de la vérification. »

## Définitions

- **Signal du nul des filles :** R7 passe dans son front proie, du thème principal à son thème des filles (`validation/ETUDE-THEME-DES-FILLES.md`). Sur les matchs joués : 55 matchs, 25 nuls (45 %).
- **Vérification :** le thème développé à partir des maisons M1, M4, M7 et M10 du principal, prises comme mères.
- **Deux lectures de la demande, toutes deux mesurées :**
  - le thème des filles de la vérification : ses M5 à M8, prises comme mères ;
  - la vérification du thème des filles : ses M1, M4, M7 et M10, prises comme mères.
- **Outil :** `node outils/filles_verification.js [--theme=m1-m2-m3-m4] [--detail]` (thème par défaut : 9-15-11-16).
- **Matchs :** les 282 matchs joués (S13 : `outils/corpus.js`). Le moteur y a 168 verdicts justes.

## 1. La structure (exacte, sur les 65 536 thèmes)

- **Le thème des filles de la vérification suit la règle de tout thème des filles :**
  - il reprend les figures de la vérification, rangées autrement ;
  - son R1 est dans la maison qui porte le numéro de la figure de M5 de la vérification.
- **Il n'est presque jamais la vérification des filles :** ces deux thèmes ne sont les mêmes que dans 64 thèmes.
- **R7 passe dans son front proie :**
  - du principal à ses filles : 14 336 thèmes ;
  - de la vérification à ses filles : 13 824 thèmes ;
  - les deux à la fois : 3 072 thèmes, à peu près ce que donnerait le hasard (3 024). Les deux passages sont indépendants.

## 2. Le thème 9-15-11-16

| Thème | Mères | R1 | R7 |
|---|---|---|---|
| principal | 9-15-11-16 | Carcer (B), en M9 | Via (A), en M15 |
| ses filles | 2-13-4-7 | Cauda Draconis (A), en M2 | Populus (D), en M8 |
| sa vérification | 9-16-4-11 | Fortuna Minor (A), en M9 | Amissio (B), en M15 |
| les filles de la vérification | 2-10-12-16 | Carcer (B), en M2 | Conjunctio (C), en M8 |
| la vérification des filles | 2-7-11-11 | Rubeus (C), en M2 | Populus (D), en M8 |

- **Du principal à ses filles,** R7 passe dans son front proie : c'est le signal.
- **De la vérification à ses filles,** R1 et R7 passent dans leur front prédateur. Ce n'est pas le signal. R1 dans son front prédateur est le cas de la section 4.
- **Le moteur annonce la victoire de R7.** Le thème est dans le cas de M10 de l'axe angulaire et dans le cas de R1 de la section 4 : les deux lectures annoncent plutôt le nul.

## 3. Ce qui ne se dégage pas : la vérification ne porte pas le signal

| R7 passe dans son front proie | Matchs | R1 gagne / nul / R7 gagne | Nuls |
|---|---|---|---|
| **du principal à ses filles (le signal)** | **55** | **16 / 25 / 14** | **45 %** (p < 0,001) |
| du principal à sa vérification (rappel) | 76 | 32 / 27 / 17 | 36 % (p = 0,013) |
| de la vérification à ses filles | 66 | 27 / 20 / 19 | 30 % (p = 0,26) |
| des filles à leur vérification | 52 | 21 / 14 / 17 | 27 % (p = 0,72) |

- Sur tous les matchs, il y a 25 % de nuls.
- **Le signal ne passe ni aux filles de la vérification, ni à la vérification des filles.**
- **Les deux thèmes des filles ensemble :**

| R7 dans son front proie | Matchs | R1 gagne / nul / R7 gagne | Nuls |
|---|---|---|---|
| dans les deux thèmes des filles | 14 | 4 / 8 / 2 | 57 % |
| dans celui du principal seulement | 41 | 12 / 17 / 12 | 41 % |
| dans celui de la vérification seulement | 52 | 23 / 12 / 17 | 23 % |
| ni dans l'un ni dans l'autre | 175 | 87 / 33 / 55 | 19 % |

- **Sans le signal du principal,** le passage dans la vérification ne fait rien : 23 % de nuls.
- **Avec le signal,** il ajoute peu : 57 % au lieu de 41 %, sur 14 matchs. Une règle « → nul » y ferait perdre un verdict.

## 4. Dans le signal du principal : R1, de la vérification à ses filles

| R1, de la vérification à ses filles (signal : 55 matchs) | Matchs | R1 gagne / nul / R7 gagne | Nuls |
|---|---|---|---|
| même front | 23 | 4 / 10 / 9 | 43 % |
| **front prédateur** | **14** | **3 / 10 / 1** | **71 %** |
| front protecteur | 8 | 5 / 2 / 1 | 25 % |
| front proie | 10 | 4 / 3 / 3 | 30 % |

- **Front prédateur : 10 nuls sur 14** (p = 0,032). Par lot : dev 4 sur 6, jv 2 sur 4, nouveau 4 sur 4.
- **Mais 9 de ces 14 matchs sont déjà dans les cas de l'axe angulaire** (`validation/ETUDE-AXE-ANGULAIRE-FILLES.md`). Les 5 autres : 2 / 2 / 1.
- **En règle « → nul » dans le moteur :**
  - l'axe angulaire seul : 21 matchs, 16 nuls, 5 verdicts de plus (dev 0, jv +1, nouveau +4) ;
  - l'axe angulaire et R1 prédateur ensemble : 26 matchs, 18 nuls, 4 verdicts de plus ;
  - R1 prédateur n'ajoute donc rien.
- **Trouvé après coup,** parmi une quinzaine de lectures des thèmes des filles et de la vérification : à suivre.

## 5. Ce que l'on en tire

- **Le signal du nul est propre au thème principal.** R7 y passe dans son front proie vers ses filles (45 % de nuls) ou vers sa vérification (36 %).
- **La vérification ne le porte pas dans ses filles,** et le thème des filles ne le porte pas dans sa vérification.
- **Pour préciser le signal, l'axe angulaire reste la meilleure lecture :** 16 nuls sur 21, 5 verdicts de plus en règle « → nul ».
- **Rien n'est intégré au moteur.**
