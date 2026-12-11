# Thème de départ et thème de M13 à M16 (2026-12-05)

Propriétaire :

> « Prends 1 à 4 et 13 à 16 comme deux thèmes. »

Suite de l'étude du thème des filles (`validation/ETUDE-THEME-DES-FILLES.md`).

## Définitions

- **Premier thème :** le thème lui-même, développé à partir de ses mères M1 à M4.
- **Second thème :** le thème développé à partir des figures de M13, M14, M15 et M16 du premier, prises comme mères.
- **Migration d'un pôle :** le front de sa figure dans le second thème, situé par rapport à son front dans le premier. Il y a quatre cas : même front, front prédateur, front protecteur, front proie.
- **Outil :** `node outils/deux_themes.js` (maisons 13-14-15-16 et thème 9-15-11-16 par défaut ; `--maisons=a-b-c-d`, `--theme=…`, `--detail`). Avec `--maisons=5-6-7-8`, il redonne les chiffres du thème des filles.
- **Matchs :** les 282 matchs joués (S13 : `outils/corpus.js`). Le moteur y a 168 verdicts justes.

## 1. La structure (exacte, sur les 65 536 thèmes)

- **Le second thème garde des figures du premier, à d'autres places :**
  - M9 et M3 portent toutes deux le Juge, la figure de M15 du premier thème : il apparaît deux fois ;
  - M13 et M4 portent toutes deux la figure de M16 du premier ;
  - M10 porte la figure de M1 du premier : la première mère revient en M10.
- **Ses autres maisons sont nouvelles :** les filles, M11, M12 et M14 à M16.
- **Sa troisième mère est toujours la somme des deux premières** (M15 = M13 + M14). Le second thème ne peut donc prendre que 1 024 formes, sur 65 536.
- **Les pôles :** R1 du second thème est dans la maison qui porte le numéro de la figure de M13, R7 six maisons plus loin.

## 2. Le thème 9-15-11-16

| | Premier thème (9-15-11-16) | Second thème (5-16-5-12) |
|---|---|---|
| R1 | Carcer (front B), en M9 | Amissio (front B), en M5 |
| R7 | Via (front A), en M15 | Populus (front D), en M11 |
| Verdict | victoire de R7 (moteur, étape boucles) | victoire de R1 (étape marquage) |

- **R1 garde son front** (B).
- **R7 passe dans son front proie** (de A à D), comme dans le thème des filles, où il devient aussi Populus.

## 3. Sur les matchs joués : rien ne se dégage seul

- **Le verdict du second thème seul :** 101 justes sur 282, moins que « toujours le domicile » (126).
- **Quand les deux verdicts annoncent la même victoire :** 54 justes sur 91 (59 %). C'est un peu moins que le moteur seul : 137 victoires justes sur 220 (62 %).
- **Quand le second thème annonce la victoire contraire :** la victoire du moteur tient 48 fois sur 69 (70 %), mais pas dans le lot nouveau (11 sur 22).
- **La migration des pôles ne sépare pas le nul :**

| Migration | R1 : R1 gagne / nul / R7 gagne | Nuls | R7 : R1 gagne / nul / R7 gagne | Nuls |
|---|---|---|---|---|
| même front | 45 / 18 / 18 | 22 % | 31 / 18 / 19 | 26 % |
| front prédateur | 25 / 17 / 25 | 25 % | 35 / 20 / 22 | 26 % |
| front protecteur | 29 / 19 / 14 | 31 % | 20 / 17 / 23 | 28 % |
| front proie | 27 / 16 / 29 | 22 % | 40 / 15 / 22 | 19 % |

  Sur tous les matchs, il y a 25 % de nuls. Aucun écart n'est net (p ≥ 0,22).
- **Règles « → nul » :** les 10 essayées font toutes perdre des verdicts (outil, section 6).

## 4. Avec le thème des filles

Le signal du nul du thème des filles : R7 passe dans son front proie, 55 matchs, 25 nuls (45 %).

- **Si, en plus, R7 passe dans son front prédateur dans le thème de M13 à M16 :** 9 nuls sur 13 (69 %).
  - par lot : dev 6 sur 9, jv 1 sur 1, nouveau 2 sur 3 ;
  - c'est un petit nombre, trouvé après coup : à suivre.
- **Les autres cas n'ajoutent rien** (de 35 % à 50 % de nuls).

## 5. Ce que l'on en tire

- **Le thème de M13 à M16 garde la trace du premier** : le Juge deux fois, M16 deux fois, la première mère en M10.
- **Mais il ne donne pas de signal par lui-même,** ni pour la victoire ni pour le nul.
- **Le signal du nul reste celui du thème des filles** (R7 dans son front proie : 45 % de nuls dans chaque lot). Le thème de M13 à M16 ne peut que le préciser, sur peu de matchs.
- **Rien n'est intégré au moteur.**
- **Suite (2026-12-05) :** le thème de M9 à M12, et la comparaison des quatre seconds thèmes (`validation/ETUDE-THEME-9-12.md`).
