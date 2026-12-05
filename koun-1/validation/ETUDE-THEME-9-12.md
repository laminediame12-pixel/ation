# Thème de départ et thème de M9 à M12 (2026-12-05)

Propriétaire :

> « Teste M9 à M12. »

Suite des études du thème des filles (`validation/ETUDE-THEME-DES-FILLES.md`) et du thème de M13 à M16 (`validation/ETUDE-THEME-13-16.md`).

## Définitions

- **Premier thème :** le thème lui-même, développé à partir de ses mères M1 à M4.
- **Second thème :** le thème développé à partir des figures de M9, M10, M11 et M12 du premier, prises comme mères.
- **Migration d'un pôle :** comme pour les deux études précédentes (même front, front prédateur, front protecteur, front proie).
- **Outil :** `node outils/deux_themes.js --maisons=9-10-11-12`.
- **Matchs :** les 282 matchs joués (S13 : `outils/corpus.js`). Le moteur y a 168 verdicts justes.

## 1. La structure (exacte, sur les 65 536 thèmes)

- **Le second thème reprend le bas du premier :**
  - sa M9 porte la figure de M13 du premier ;
  - sa M10 porte celle de M14 ;
  - sa M13 porte le Juge, la figure de M15 du premier.
- **Ses autres maisons sont nouvelles :** les filles, M11, M12 et M14 à M16.
- **Il ne peut prendre que 4 096 formes,** sur 65 536.
- **Les pôles :** R1 du second thème est dans la maison qui porte le numéro de la figure de M9, R7 six maisons plus loin.

## 2. Le thème 9-15-11-16

| | Premier thème (9-15-11-16) | Second thème (10-11-11-11) |
|---|---|---|
| R1 | Carcer (front B), en M9 | Populus (front D), en M10 |
| R7 | Via (front A), en M15 | Conjunctio (front C), en M16 |
| Verdict | victoire de R7 (moteur, étape boucles) | victoire de R7 (étape confirmée) |

- **Les deux thèmes annoncent la victoire de R7.**
- **Les deux pôles passent dans leur front protecteur :** R1 de B à D, R7 de A à C.
- **Dans les matchs joués,** cette double migration ne tranche pas :
  - 23 matchs, R1 gagne 15, nul 3, R7 gagne 5 ;
  - mais quand le moteur y annonce, comme ici, la victoire de R7 : 8 matchs, 3 / 2 / 3.

## 3. Sur les matchs joués : rien ne se dégage seul

- **Le verdict du second thème seul :** 96 justes sur 282, moins que « toujours le domicile » (126).
- **Quand les deux verdicts annoncent la même victoire :** 49 justes sur 76 (64 %), à peine plus que le moteur seul (62 %), et 8 sur 15 dans le lot nouveau.
- **La migration des pôles ne sépare pas le nul :**

| Migration | R1 : R1 gagne / nul / R7 gagne | Nuls | R7 : R1 gagne / nul / R7 gagne | Nuls |
|---|---|---|---|---|
| même front | 30 / 17 / 29 | 22 % | 32 / 21 / 23 | 28 % |
| front prédateur | 32 / 23 / 20 | 31 % | 25 / 10 / 23 | 17 % |
| front protecteur | 30 / 13 / 17 | 22 % | 37 / 18 / 19 | 24 % |
| front proie | 34 / 17 / 20 | 24 % | 32 / 21 / 21 | 28 % |

  Sur tous les matchs, il y a 25 % de nuls. Aucun écart n'est net (p ≥ 0,17).
- **Règles « → nul » :** les 10 essayées font perdre des verdicts sur le lot dev (outil, section 6).

## 4. Avec le thème des filles

Le signal du nul du thème des filles : R7 passe dans son front proie, 55 matchs, 25 nuls (45 %).

- **Si, en plus, R7 passe dans son front protecteur ou son front proie dans le thème de M9 à M12 :** 15 nuls sur 23 (65 %).
  - par lot : dev 9 sur 14, jv 4 sur 6, nouveau 2 sur 3 ;
  - sinon : 10 nuls sur 32 (31 %) ;
  - deux cas regroupés après coup, sur peu de matchs : à suivre.

## 5. Les quatre seconds thèmes, côte à côte

| Second thème | Formes possibles | Son verdict seul (justes sur 282) | R7 dans son front proie : nuls |
|---|---|---|---|
| **filles (M5 à M8)** | **65 536** | 123 | **45 %** (p = 0,0002), dans chaque lot |
| vérification (M1, M4, M7, M10) | 8 192 | 114 | 36 % (p = 0,013) |
| M9 à M12 | 4 096 | 96 | 28 % (p = 0,44) |
| M13 à M16 | 1 024 | 101 | 19 % (p = 0,22) |

- **Aucun second thème ne bat « toujours le domicile » par son seul verdict.**
- **Le signal du nul suit ce que le second thème garde du premier :**
  - le thème des filles garde tout le thème : les mêmes figures, rangées autrement ;
  - plus le second thème perd de formes, plus le signal s'efface.
- **Ce n'est qu'une observation sur quatre thèmes,** pas une loi.

## 6. Ce que l'on en tire

- **Le thème de M9 à M12 ne donne pas de signal par lui-même.**
- **Le signal du nul reste celui du thème des filles.** Les thèmes de M9 à M12 et de M13 à M16 ne peuvent que le préciser, sur peu de matchs.
- **Rien n'est intégré au moteur.**
