# Boucle de front incomplète (2026-12-04)

Propriétaire, sur 9-4-4-8 (Galatasaray – Rizespor, 3-2 pour R1 ; le moteur annonçait R7) : « Dans ce thème, la boucle de front du pôle R7 manque deux fronts : étudie-les. »

- **Outil :**
  - `node outils/boucle_de_front.js` : étude sur les matchs joués ;
  - `node outils/boucle_de_front.js --theme=a-b-c-d` : lecture d'un thème.
- **Boucle de front d'un pôle :** les 4 figures de son front, de front direct en front direct (f, f + 4, f + 8, f + 12).
- **Figure présente :** en base (M1 à M16) ou en résultante (M1 à M15), comme pour la validation FI-5. La figure du pôle est toujours en base.
- **Règle du surveillant (S13) :**
  - matchs joués seulement, avec leur score (`outils/corpus.js`, 282 matchs, dont le 3-2 de Galatasaray – Rizespor) ;
  - le match qui a donné l'idée est mis à part : la mesure porte sur les 281 autres ;
  - les comptes ont été fixés avant la mesure.

## 1. Le thème 9-4-4-8

| Pôle | Boucle de front | Absentes |
|---|---|---|
| R1 Cauda Draconis (front A) | Cauda Draconis B M9 · Puer B M13 · Via R M15 · Fortuna Minor B M1, R M14 | aucune : boucle complète |
| R7 Amissio (front B) | Amissio B M15, R M2, M10 · **Carcer** absente · **Puella** absente · Laetitia B M5, M6 | Carcer (son front direct) et Puella |

- **Seules absentes :** Carcer et Puella sont les deux seules figures absentes du thème.
- **Maisons de repos :**
  - M10 (Carcer) porte Fortuna Major en base et Amissio en résultante ;
  - M14 (Puella) porte Caput en base et Fortuna Minor en résultante.
- **Maisons de calcul (fenêtre THÈME) :** les deux figures reviennent comme sommes de bases :
  - Carcer = somme de la diagonale 4-7-10-13 ;
  - Puella = somme du circuit souverain 1-3-5-11-13.
- **Le même manque dans un autre match :** Strasbourg – Brest (3-1-15-1) a aussi Carcer et Puella absentes de la boucle de R7, avec la boucle de R1 complète. R7 a gagné 0-1.

## 2. Fréquence sur les 65 536 thèmes

| Figures absentes de la boucle | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| R1 | 41 112 (63 %) | 20 988 (32 %) | 3 270 (5 %) | 166 (0,3 %) |
| R7 | 41 122 (63 %) | 20 766 (32 %) | 3 468 (5 %) | 180 (0,3 %) |

Le cas de 9-4-4-8 (deux figures absentes ou plus d'un côté, aucune de l'autre) se trouve dans 3 886 thèmes (6 %).

## 3. Les 281 autres matchs joués

Sur ces 281 matchs, R1 gagne 125 fois (44 %), il y a 70 nuls, et R7 gagne 86 fois (31 %).

Chaque compte désigne un pôle (ou personne). Le test porte sur les matchs décisifs, sans les nuls : il compare le pôle désigné, R1 ou R7, au vainqueur. L'avantage du domicile reste dans les marges du tableau.

- Un rapport des cotes au-dessus de 1 veut dire que le pôle désigné gagne plus souvent.
- Un rapport au-dessous de 1 veut dire que c'est l'autre pôle qui gagne plus souvent.

| Compte (pôle désigné) | Matchs | Désigné vainqueur (matchs décisifs) | Rapport des cotes | p | Par lot (dev · jv · nouveau) |
|---|---|---|---|---|---|
| La boucle la plus complète (base ou résultante) | 126 | 39/88 (44 %) | 0,63 | 0,38 | 17/42 · 15/29 · 7/17 |
| Le cas de 9-4-4-8 : boucle complète contre deux absentes ou plus | 17 | 6/12 (50 %) | 1,00 | 1,00 | 3/6 · 3/6 · 0/0 |
| Front direct présent contre front direct absent | 68 | 20/49 (41 %) | 0,44 | 0,22 | 10/26 · 8/16 · 2/7 |
| Variante en base seulement : la boucle la plus complète | 150 | 43/108 (40 %) | 0,39 | 0,020 | 22/54 · 15/35 · 6/19 |

- **Le cas de 9-4-4-8 :**
  - sur les 17 autres matchs, le pôle à la boucle complète gagne 6 fois, fait 5 nuls et perd 6 fois ;
  - les 18 matchs (9-4-4-8 compris) sont listés au § 6.
- **Front direct :**
  - quand le front direct de R1 manque et que celui de R7 est là, R1 gagne quand même 20 matchs sur 33, et R7 seulement 5 ;
  - quand c'est le front direct de R7 qui manque, R1 gagne 15 matchs sur 35.
- **Variante en base :**
  - le rapport des cotes est sous 1 dans les trois lots : 0,36 (dev), 0,47 (jv), 0,17 (nouveau) ;
  - c'est donc le pôle dont le front a le plus de figures absentes des bases qui gagne le plus souvent.
- **Face au verdict du moteur (victoires annoncées), avec la variante en base :**
  - quand le compte est d'accord avec le verdict, le verdict est juste 32 fois sur 61 (52 %) ;
  - quand il ne l'est pas, le verdict est juste 43 fois sur 58 (74 %), p = 0,022 ;
  - avec le compte principal, ces chiffres sont 29/49 (59 %) et 31/45 (69 %), p = 0,39.

## 4. Étalonnage

Ici, on recalcule le même compte, sur les mêmes matchs, avec des ensembles quelconques de 4 figures qui contiennent la figure du pôle ({f, f + a, f + b, f + c}). Il y a 455 ensembles, dont la boucle de front. Pour le front direct (f + 4), on prend les 14 autres décalages, de f + 1 à f + 15.

| Compte | Boucle de front | Autres ensembles avec un écart au moins aussi grand | Autres avec un p au moins aussi petit |
|---|---|---|---|
| La boucle la plus complète | 0,63 (p = 0,38) | 73 sur 454 (16 %) | 85 sur 454 (19 %) |
| Variante en base seulement | 0,39 (p = 0,020) | 1 sur 454 | 4 sur 454 |
| Le cas de 9-4-4-8 | 1,00 (p = 1,00) | 454 sur 454 | 454 sur 454 |
| Front direct présent contre absent | 0,44 (p = 0,22) | 0 sur 14 | 0 sur 14 |

## 5. Ce que l'on en tire

- **L'idée n'est pas confirmée.** Un pôle à qui il manque des figures de sa boucle de front ne perd pas plus souvent. Sur les 281 autres matchs, aucun des quatre comptes ne va dans ce sens :
  - le cas de 9-4-4-8 donne autant de victoires que de défaites ;
  - le compte principal ne montre rien (p = 0,38, et 16 % des ensembles quelconques font autant).
- **La tendance va dans l'autre sens, sans être établie :**
  - dans la variante en base, c'est le pôle dont la boucle est la moins complète qui gagne le plus souvent : rapport 0,39, p = 0,020, dans les trois lots ;
  - seul 1 ensemble quelconque sur 454 fait un écart aussi grand ;
  - mais c'est l'un des quatre comptes essayés : avec la correction pour quatre essais, p ≈ 0,08 ;
  - et 9-4-4-8 lui-même va contre cette tendance.
- **Aucune règle n'est ajoutée,** ni au verdict ni au surveillant.
- **Relancer l'étude** (`node outils/boucle_de_front.js`) quand de nouveaux scores entrent dans `outils/corpus.js`. On juge sur le passé et le présent seulement : rien n'est annoncé pour un match à venir.

## 6. Les matchs joués du cas de 9-4-4-8

| Thème | Match | Score | Boucle incomplète (figures absentes) | Pôle désigné | Verdict du moteur |
|---|---|---|---|---|---|
| 9-4-4-8 ★ | Galatasaray – Rizespor | 3-2 | R7 (Carcer, Puella) | R1 : gagne | 2 net (faux) |
| 13-12-8-15 | — | 0-3 | R7 (Populus, Albus) | R1 : perd | 1 (faux) |
| 4-6-7-16 | Paris – Marseille | 5-0 | R7 (Aquisitio, Caput) | R1 : gagne | 1 (juste) |
| 3-15-10-4 | Coventry – Crystal Palace | 3-2 | R7 (Tristitia, Fortuna Major) | R1 : gagne | 1 (juste) |
| 3-1-15-1 | Strasbourg – Brest | 0-1 | R7 (Carcer, Puella) | R1 : perd | 1 (faux) |
| 3-16-2-1 | Schalke – Stuttgart | 0-0 | R7 (Rubeus, Conjunctio) | R1 : nul | N (juste) |
| 2-13-9-16 | Zulte Waregem – Royal Antwerp | 2-2 | R1 (Puer, Via) | R7 : nul | N (juste) |
| 13-10-14-13 | Genk – La Louvière | 3-0 | R7 (Laetitia, Amissio) | R1 : gagne | 1 (juste) |
| 13-7-12-5 | Slavia Prague – Villarreal | 0-1 | R7 (Populus, Tristitia) | R1 : perd | 2 (juste) |
| 11-11-15-1 | OFI Crète – Anderlecht | 1-3 | R7 (Caput, Rubeus) | R1 : perd | 2 net (juste) |
| 13-1-2-3 | Al Fateh – Al Riyadh | 1-0 | R7 (Amissio, Puella) | R1 : gagne | 1 net (juste) |
| 15-3-15-14 | OH Louvain – Courtrai | 2-2 | R7 (Fortuna Major, Populus) | R1 : nul | N (juste) |
| 1-1-6-1 | Marítimo – Nacional | 1-2 | R7 (Tristitia, Fortuna Major) | R1 : perd | 1 net (faux) |
| 9-13-6-7 | PSG – Lorient | 2-0 | R7 (Puella, Laetitia) | R1 : gagne | 1 (juste) |
| 13-13-5-3 | Inter – Genoa | 4-0 | R1 (Amissio, Carcer) | R7 : perd | N (faux) |
| 3-3-10-3 | Lommel – Zulte Waregem | 0-1 | R1 (Puella, Laetitia) | R7 : gagne | 2 (juste) |
| 3-1-8-15 | Vitória Guimarães – Estrela Amadora | 1-1 | R1 (Fortuna Major, Albus) | R7 : nul | 1 net (faux) |
| 1-6-6-3 | Saint-Trond – Genk | 3-3 | R1 (Via, Fortuna Minor) | R7 : nul | 1 (faux) |
