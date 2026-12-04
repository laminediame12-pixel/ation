# Boucles différentes : le système des 4 fronts (2026-12-04)

Propriétaire, sur 9-4-4-8 (Galatasaray – Rizespor, 3-2 pour R1) : « Je précise arme et défense : la victoire dépend des 4 forces des fronts, chaque front est attaquant. Exemple : le front B qui attaque le front A est incomplet ; en plus, le front B lui aussi possède dans le thème un prédateur, le front C. Conséquence : la règle « boucles différentes (arme et défense) » ne signifie pas, entre les pôles R1 et R7, que celui qui attaque gagne ; chaque pôle a un protecteur et un prédateur ; un système de 4 fronts non indépendants mais dépendants par une relation de forces. »

Le message parlait de 9-4-4-3. Le seul thème de Galatasaray qui commence par 9-4-4 est 9-4-4-8, et la description (B attaque A, B incomplet, C prédateur de B) est la sienne.

- **Outil :** `node outils/forces_fronts.js`. Le moteur n'est pas modifié : l'outil compile une copie de `moteur4/moteur.js` où la règle des boucles prend la lecture essayée, puis compare le verdict complet, toutes étapes comprises, au verdict actuel.
- **Règle du surveillant (S13) :** matchs joués seulement (`outils/corpus.js`, 282 matchs, dont 152 duels de boucles différentes).

## 1. Le système

Le cycle des attaques : A attaque D, D attaque C, C attaque B, B attaque A. Dans un duel de boucles différentes, le front X de l'attaquant attaque le front Y de l'attaqué :

| Pôle | Son prédateur | Son protecteur |
|---|---|---|
| l'attaqué (front Y) | X, l'attaquant | Z = Y + 2, le front de son binôme : il attaque X |
| l'attaquant (front X) | Z | W = X + 2 : il attaque Z |

- **Force d'un front :** le nombre de ses 4 figures présentes dans le thème (base ou résultante). C'est le « incomplet » de l'exemple, et la mesure de l'étude de la boucle de front.
- **9-4-4-8 :** R7 (front B) attaque R1 (front A). Forces : A 4, B 2, C 4, D 4. Le prédateur de B est C (protecteur de A), le protecteur de B est D.

## 2. La règle actuelle

Sur les 152 duels joués, voici ce que devient le pôle que la règle désigne :

| Cas | La règle donne | Gagne | Nul | Perd |
|---|---|---|---|---|
| défense dans les Filles | l'attaqué | 17 | 6 | 7 |
| arme et défense posées | l'attaquant | 18 | 15 | 10 |
| arme seule | l'attaquant | 17 | 10 | 19 |
| défense seule | l'attaquant | 9 | 5 | 2 |
| ni arme ni défense | R7 | 9 | 5 | 3 |

Dans le cas « arme seule », l'attaquant perd plus souvent qu'il ne gagne : c'est le point faible connu de la règle.

## 3. Les lectures du système, essayées dans le moteur

Les quatre lectures ont été fixées avant la mesure ; toutes donnent R1 dans la règle des boucles de 9-4-4-8, sauf F1. À égalité de forces, la règle actuelle reste.

| Lecture | Règle des boucles juste (152 duels) | Verdict complet juste (282 matchs) | Verdicts changés | Lots dev · jv · nouveau |
|---|---|---|---|---|
| règle actuelle | 70 | 168 | — | 90/126 · 51/87 · 27/69 |
| N2 : force + protecteur − prédateur | 61 | 156 (−12) | 39 : 10 gagnés, 22 perdus | 80 · 50 · 26 |
| S : boucle contre boucle (X + W contre Y + Z) | 62 | 158 (−10) | 36 : 10 gagnés, 20 perdus | 81 · 50 · 27 |
| P2 : l'exemple tel quel (attaquant incomplet, son prédateur complet → l'attaqué gagne) | 66 | 167 (−1) | 14 : 5 gagnés, 6 perdus | 88 · 53 · 26 |
| F1 : au niveau des figures (arme et défense neutralisées par le protecteur f − 6 de leur cible) | 68 | 162 (−6) | 12 : 3 gagnés, 9 perdus | 88 · 48 · 26 |

- **N2** est la lecture la plus proche des mots : chaque pôle vaut sa force, plus celle de son protecteur, moins celle de son prédateur.
- **Sur 9-4-4-8, le verdict resterait R7 :** avec N2, S ou P2, la règle des boucles donne bien R1. Mais l'étape suivante, l'indice contre les boucles (score de victoire −3), redonne R7.

## 4. Ce que l'on en tire

- **Aucune lecture n'améliore le verdict sur les matchs joués.** La plus proche des mots (N2) perd 12 bons verdicts sur 282. L'exemple pris tel quel (P2) en perd 1. Aucune ne fait mieux dans le lot nouveau.
- **La règle n'est pas changée.** Le moteur reste tel quel ; aucune consigne n'est ajoutée au surveillant.
- **Ce qui reste ouvert :** la mesure de la force d'un front. Ici, c'est le nombre de figures présentes. Une autre mesure, donnée par le propriétaire, se teste avec le même outil (une lecture de plus dans `LECTURES`).
