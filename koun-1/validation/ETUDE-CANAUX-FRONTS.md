# Étude des canaux : les 4 fronts de la cartographie comparés au thème réel (2026-11-29)

161 matchs joués (126 de développement, 35 jamais vus), 322 pôles. Croix et nœuds calculés comme la cartographie de koun.html.

## 1. La carte des 4 fronts (l'antagoniste en base dans chaque maison)

| Front | Haut · droite · bas · gauche (résultantes) | Canaux pleins | Nœuds pleins · en puissance · vides · mixtes |
|---|---|---|---|
| A | Conjunctio · Caput · Conjunctio · Caput | vertical Feu, horizontal Feu | 1 · 1 · 6 · 7 |
| B | Puer · Puer · Puer · Puer | vertical Eau, horizontal Eau | 0 · 1 · 8 · 6 |
| C | Caput · Conjunctio · Caput · Conjunctio | vertical Feu, horizontal Feu | 1 · 1 · 6 · 7 |
| D | Via · Cauda Draconis · Via · Cauda Draconis | aucun | 0 · 0 · 12 · 3 |

Les fronts A et C ont leurs deux canaux Feu pleins, B ses deux canaux Eau ; D n'en a aucun. La Terre déviée n'est jamais pleine dans la carte (une moitié seulement en A, C et D).

## 2. Le thème réel, front par front (moyenne sur les matchs joués ; carte entre parenthèses)

| Front | Canaux pleins | Nœuds pleins (concrétisés) | Nœuds vides |
|---|---|---|---|
| A | 1.98 (2) | 1.80 (1) | 3.75 (6) |
| B | 2.04 (2) | 2.06 (0) | 3.69 (8) |
| C | 2.17 (2) | 1.90 (1) | 3.69 (6) |
| D | 1.83 (0) | 1.99 (0) | 3.65 (12) |

Les canaux pleins de la carte (Feu de A et C, Eau de B) restent pleins dans le thème réel 26 % du temps, autant que le hasard (25 % : chaque moitié est saturée une fois sur deux) : le thème réel ne suit pas les canaux de la carte, il en ouvre d'autres, et il a beaucoup moins de nœuds vides (environ 3,7 par front au lieu de 6 à 12).

## 3. Le front du pôle : thème réel comparé à la carte

| Pôle | Son front, comparé à la carte | Pôles | Gagne | Perd | Gagne (dév · jamais vus) |
|---|---|---|---|---|---|
| R1 | perd des canaux pleins | 39 | 36 % | 38 % | 37 % · 33 % |
| R1 | en a autant | 43 | 51 % | 28 % | 53 % · 45 % |
| R1 | en a plus | 79 | 48 % | 29 % | 48 % · 47 % |
| R1 | tous | 161 | 46 % | 31 % | |
| R7 | perd des canaux pleins | 28 | 21 % | 64 % | 25 % · 0 % |
| R7 | en a autant | 43 | 44 % | 28 % | 43 % · 46 % |
| R7 | en a plus | 90 | 28 % | 49 % | 29 % · 22 % |
| R7 | tous | 161 | 31 % | 46 % | |

Un front qui perd des canaux par rapport à la carte fait gagner moins (le sens tient sur les deux lots), un front qui en garde autant fait gagner plus ; « en a plus » ne fait pas mieux que la moyenne.

**La boîte du pôle** (la maison de repos de sa figure, dans la croix de son front) : saturation de sa résultante, et buts du pôle.

| Niveaux saturés | Pôles | Marque | Buts | Gagne |
|---|---|---|---|---|
| 0 | 13 | 85 % | 1.38 | 46 % |
| 1 | 67 | 76 % | 1.52 | 34 % |
| 2 | 107 | 72 % | 1.49 | 37 % |
| 3 | 81 | 74 % | 1.65 | 32 % |
| 4 (figure chez elle : tous ses canaux ouverts) | 54 | 85 % | 2.17 | 54 % |

**Criblage** : corrélation de rang avec le résultat du pôle (+1 victoire, 0 nul, −1 défaite) ; hasard = permutation sur le développement.

| Mesure | Développement (hasard) | Jamais vus |
|---|---|---|
| canaux pleins du front | 0.02 (0.731) | 0.03 |
| écart à la carte | 0.04 (0.482) | 0.02 |
| nœuds pleins (concrétisés) | 0.06 (0.363) | -0.08 |
| nœuds vides (moins = mieux) | 0.09 (0.156) | 0.13 |
| boîte du pôle | 0.07 (0.237) | -0.08 |

## 4. Duel : les canaux départagent-ils les deux pôles ?

| Lecture | Matchs départagés | Justes | Nuls | Faux | Le moteur, sur ces matchs |
|---|---|---|---|---|---|
| plus de canaux pleins | 112 | 43 | 30 | 39 | 75 justes |
| plus de canaux gagnés sur la carte | 117 | 47 | 27 | 43 | 80 justes |
| plus de nœuds concrétisés | 113 | 45 | 29 | 39 | 78 justes |
| moins de nœuds vides | 125 | 54 | 29 | 42 | 85 justes |
| l'autre front perd des canaux sur la carte | 53 | 26 | 14 | 13 | 35 justes |
| seul pôle chez lui (boîte saturée) | 52 | 28 | 9 | 15 | 39 justes |

Aucune lecture des canaux ne départage les pôles aussi bien que le moteur sur les mêmes matchs. Le pôle chez lui ne gagne nettement qu'en même front, où le départage du front direct l'utilise déjà.

## 5. Le moteur lit-il les canaux comme la cartographie ?

- Sur les 65 536 thèmes (3932160 nœuds), le moteur (`noeuds`) donne exactement les états de la cartographie (3932160 sur 3932160), **sauf une distinction** : la carte sépare l'action concrétisée (Terre de la maison du nœud saturée) de l'action en puissance ; le moteur compte les deux « plein ». 49 % de ses nœuds pleins ne sont qu'en puissance.
- Avec cette distinction dans les nœuds de coordination du verdict (en puissance compté comme mixte) : verdicts justes 114 → 113 sur 161 (développement 88 → 87, jamais vus 26 → 26). **Pas de gain : le moteur garde sa lecture.**

## 6. Là où le moteur dérape (S14 : victoire sans justification claire)

- 28 matchs joués ; l'avantage du domicile y est juste 19 fois (3 nuls, 6 victoires de R7).
- En remplaçant le domicile par une lecture des canaux (le domicile gardé à égalité) : canaux pleins 13 · écart à la carte 11 · nœuds concrétisés 12 · nœuds vides 11 · boîte du pôle 8 justes sur 28. **Aucune ne fait mieux que le domicile.**

## Conclusion

- Les canaux du thème réel s'écartent de la carte, mais leur écart ne départage pas les pôles mieux que le moteur : aucune règle des canaux n'est intégrée.
- Ce qui tient sur les deux lots : un front qui perd des canaux par rapport à la carte fait moins gagner son pôle ; la figure chez elle (tous ses canaux ouverts) marque le plus — c'est déjà dans le moteur (S5, départage du même front).
- Le moteur lit les canaux et les nœuds exactement comme la cartographie ; la seule différence (concrétisation par la Terre de la maison du nœud) n'apporte rien au verdict.
