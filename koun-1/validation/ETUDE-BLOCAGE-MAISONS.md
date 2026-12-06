# Le blocage des maisons : la matrice Figures × Maisons, Eau et Terre (2026-12-06)

## La demande

Propriétaire, 2026-12-06, avec son fichier « Matrice de blocage — Figures × Maisons (E/T) » :

> « On travaille sur le fichier 1 seulement. Examine le blocage des maisons pour renforcer le moteur. Après, intègre-le à la partie cartographie comme
> cartographie de blocage de maison. »

## La règle du propriétaire

- Le numéro de la maison se lit comme la figure de même numéro : M4 se lit comme Albus (2212).
- On compare les niveaux **Eau** et **Terre** de la figure à ceux de la maison. Un niveau différent **bloque** ce canal : **E**, **T**, **E-T**, ou **zéro**
  (aucun blocage).
- Feu et Air donnent le front, pas ce blocage. Les **cases vertes** sont celles du même front (maison de repos possible).

Exemple : Puer (1121) en M4 (Albus, 2212) a Eau et Terre bloquées, soit E-T. En M1, M8, M10 et M15, Puer n'a aucun canal bloqué.

## La matrice est vérifiée

Outil : `node outils/blocage_maisons.js`. Résultat : 0 écart.

- Les 4 lignes du fichier du propriétaire (Puer, Laetitia, Caput, Albus) sont relues case par case : elles sont identiques.
- Les 256 cases sont aussi celles de la **résultante** : le canal bloqué est le niveau Eau ou Terre à 1 point de la résultante (figure + maison).
- La matrice compte 64 cases vertes. Chaque figure a 4 maisons « zéro ». **La seule case verte « zéro » de chaque figure est sa maison de repos** : même
  front et mêmes Eau et Terre, donc la même figure.

## Les lectures, écrites avant la mesure, sur les 282 matchs joués (S13)

| Lecture | Ce qu'on mesure |
|---|---|
| B1 | le pôle dans sa maison : buts marqués selon le nombre de canaux bloqués (0, 1, 2) |
| B2 | le passage de la boucle : chaque figure du front du pôle posée en base passe par 2 − ses canaux bloqués, avec les poids 2-2-1-1 (pôle, front direct, miroir, quatrième figure) ; le plus grand passage donne la victoire, et à égalité le verdict du moteur reste |
| B3 | la case verte « zéro » : le pôle dans sa maison de repos |
| B4 | le canal Terre du pôle : libre ou bloqué (la Terre concrétise, comme dans la cartographie des fronts) |

## Ce que montrent les matchs

### La case verte « zéro » : le pôle chez lui marque davantage

| Pôle | Pôles | Buts marqués par match | Victoires | Matchs à 0 but |
|---|---|---|---|---|
| chez lui (case verte « zéro ») | 65 | **2,00** | **45 %** | 18 % |
| ailleurs | 499 | 1,51 | 37 % | 26 % |

L'écart se retrouve dans chacun des trois lots :

| Lot | Chez lui | Ailleurs |
|---|---|---|
| 126 premiers matchs | 2,32 | 1,64 |
| 87 jamais vus | 1,82 | 1,33 |
| 69 nouveaux | 1,59 | 1,49 |

La matrice retrouve ainsi la règle S5 du moteur : « un pôle chez lui n'est jamais bloqué ».

### Le canal Terre concrétise

| Canal Terre du pôle | Pôles | Buts marqués par match |
|---|---|---|
| libre | 288 | **1,61** |
| bloqué | 276 | 1,51 |

### Le nombre de canaux bloqués

| Canaux bloqués du pôle | Pôles | Buts marqués par match |
|---|---|---|
| 0 | 150 | 1,65 |
| 1 | 257 | 1,49 |
| 2 | 157 | 1,60 |

### Le passage de la boucle, en verdict

Le passage de la boucle donne 119 justes sur 282 (lots : 58, 35, 26). Le verdict du moteur en donne 176. Selon le protocole, le passage reste **en
observation** : il est affiché, et la décision 1N2 ne change pas.

## La cartographie de blocage des maisons dans le fichier 1

Dans MILLIONS (fichier 1 seulement), la fenêtre **RÉSULTANTE** a maintenant un bloc **« CARTOGRAPHIE DE BLOCAGE DES MAISONS »**, entre la cartographie des
fronts et la structure atomique. Il contient :

- **La matrice 16 × 16**, rangée comme celle du propriétaire.
  - Les lignes sont les figures, par front : A, B, C, D.
  - Les colonnes sont les maisons A (M1, M5, M9, M13), B, C et D.
  - Couleurs du fichier du propriétaire : E bleu, T orange, E-T rouge, zéro gris (« 0 »), fond vert pour le même front.
- **Le thème principal**, appliqué à la matrice.
  - Un cadre blanc marque chaque figure posée en base dans sa maison (16 cadres).
  - Le pôle R1 a un cadre bleu, le pôle R7 un cadre rouge.
- **Une lecture au toucher.** Toucher une case donne la lecture de la figure dans cette maison, par exemple : « Puer en M4 : E-T — Eau et Terre bloquées
  (Puer 1121, maison lue comme Albus 2212) ».
- **La lecture du thème**, sous la matrice :
  - chaque pôle et son blocage, avec la mention « case verte zéro » quand il est chez lui ;
  - la boucle de chaque pôle : chaque figure de son front et ses maisons, avec le passage ;
  - le compte des 16 maisons du thème (zéro, E, T, E-T).
- **Les chiffres des matchs joués** : la case verte « zéro », le canal Terre, et le passage de la boucle (en observation).

Exemple : Rome – Monza 4-0 (mères 3-16-2-7).
- La boucle de R1 (Laetitia) a un passage de 10, avec Laetitia en M7 et Puella en M14 en « zéro ».
- La boucle de R7 (Caput) a un passage de 4.
- Le passage va au camp qui a gagné.

## Dans le verdict : la fiabilité du marquage de chaque équipe

Propriétaire, 2026-12-06 : « Ajoute dans le verdict : équipe 1 marque 100 % fiable, équipe 2 marque 45 % fiable. »

La matrice entre maintenant dans le moteur (`fiabiliteMarque`, dans `hierarchie`).

**Comment le chiffre est calculé**
- Pour chaque équipe, le moteur annonce « marque » ou « ne marque pas ».
- La fiabilité est la part des matchs joués où la même annonce, dans la même classe, a été juste.
- La classe combine l'annonce, sa raison (imposé par la victoire, ou le niveau assuré, marque, possible ou non) et la case de la matrice où est posé le pôle :
  - chez lui, sur la case verte « zéro » ;
  - canal Terre libre ;
  - canal Terre bloqué.
- Si une classe a moins de 10 pôles, on prend une classe plus large.

**Les pourcentages du moteur sur les 282 matchs joués**

| Annonce et classe | Fiabilité | Pôles |
|---|---|---|
| marque, niveau possible, pôle chez lui (case verte « zéro ») | **100 %** (12 sur 12) | 12 |
| marque, imposé par la victoire | 89 % (34 sur 38) | 12 |
| marque, imposé par la victoire, canal Terre bloqué | 88 % (23 sur 26) | 26 |
| marque, niveau marque, pôle chez lui | 79 % (22 sur 28) | 28 |
| marque, niveau marque, canal Terre bloqué | 78 % (95 sur 122) | 122 |
| marque, niveau possible, canal Terre bloqué | 75 % (36 sur 48) | 48 |
| marque, niveau marque, canal Terre libre | 75 % (125 sur 167) | 167 |
| marque, niveau assuré (selon la maison) | 67 à 71 % | 76 |
| ne marque pas (selon la maison) | 36 à 50 % | 73 |

**Le test hors échantillon** (`node outils/fiabilite_marque.js`)
- Les classes sont apprises sur les 213 premiers matchs, puis jugées sur les 69 nouveaux.
- Avec la maison du pôle, l'erreur quadratique est meilleure : 0,1875, contre 0,1893 pour l'annonce seule.
- Sur ces 69 matchs, les annonces de 50 à 84 % tombent juste dans 74 à 82 % des cas.

**Où le voir dans MILLIONS**
- Sous le verdict global : « Équipe 1 MARQUE — 100 % fiable (12 sur 12) ».
- Dans le panneau Koun, avec la classe.

Exemple : Middlesbrough – Bristol City 2-0 (mères 16-2-15-10).
- « Équipe 1 marque — 100 % fiable » : le pôle de l'équipe 1, Populus, est chez lui en M16 ; il a marqué 2 buts.
- « Équipe 2 ne marque pas — 50 % fiable » : elle n'a pas marqué.

La décision 1N2 du moteur reste la même (176 justes sur 282). Ce qui est nouveau, c'est que chaque annonce de but porte maintenant son chiffre.

## Contrôles

- `node outils/blocage_maisons.js` : la matrice et les chiffres de cette étude ; 0 écart.
- `node outils/verifier_millions_blocage.js` : la page est lancée sur 486 thèmes (les matchs joués, 200 thèmes au hasard et quelques thèmes particuliers).
  - 124 416 cases sont comparées à la règle, ainsi que les cadres, la lecture des pôles et des boucles, le toucher et les chiffres affichés.
  - Sur téléphone (390 px), la matrice défile dans son cadre et la page ne déborde pas.
  - 0 écart, aucune erreur de page.

## Fichiers

- `outils/blocage_maisons.js` : la matrice, ses contrôles, les lectures B1 à B4 (`--json` donne les chiffres).
- `outils/millions_blocage.py` : le bloc, son style et son script (`KOUN_BLOCAGE`), recopiés par `outils/millions_resultante.py`.
- `outils/verifier_millions_blocage.js` : le contrôle de la page.
- `outils/fiabilite_marque.js` : la fiabilité du marquage (moteur recalculé, test hors échantillon, pourcentages).
- `validation/hypotheses.json` : `BLOCAGE-MAISONS-2026-12-06`, `FIABILITE-MARQUE-2026-12-06`.
