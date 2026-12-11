# Boucles différentes : le système des 4 fronts (2026-12-04)

Propriétaire, sur 9-4-4-8 (Galatasaray – Rizespor, 3-2 pour R1) :

- « Je précise arme et défense : la victoire dépend des 4 forces des fronts, chaque front est attaquant. Exemple : le front B qui attaque le front A est incomplet ; en plus, le front B lui aussi possède dans le thème un prédateur, le front C. Conséquence : la règle « boucles différentes (arme et défense) » ne signifie pas, entre les pôles R1 et R7, que celui qui attaque gagne ; chaque pôle a un protecteur et un prédateur ; un système de 4 fronts non indépendants mais dépendants par une relation de forces. »
- Puis : « Fais l'expérience : si tous mes amis (front du pôle) et protecteurs (front binôme) sont robustes et forts, contrairement à ceux de mon ennemi, là je gagne la bataille facilement. C'est la même chose avec les fronts. »

Le premier message parlait de 9-4-4-3. Le seul thème de Galatasaray qui commence par 9-4-4 est 9-4-4-8, et la description (B attaque A, B incomplet, C prédateur de B) est la sienne.

- **Outil :** `node outils/forces_fronts.js` (`--liste` pour les matchs de l'expérience, un par un ; section 5 pour le thème de vérification). Le moteur n'est pas modifié : l'outil compile une copie de `moteur4/moteur.js` où la règle des boucles prend la lecture essayée, puis compare le verdict complet, toutes étapes comprises, au verdict actuel.
- **Règle du surveillant (S13) :** matchs joués seulement (`outils/corpus.js`, 282 matchs, dont 152 duels de boucles différentes).

## 1. Le système

Le cycle des attaques : A attaque D, D attaque C, C attaque B, B attaque A. Dans un duel de boucles différentes, le front X de l'attaquant attaque le front Y de l'attaqué :

| Pôle | Son prédateur | Son protecteur |
|---|---|---|
| l'attaqué (front Y) | X, l'attaquant | Z = Y + 2, le front de son binôme : il attaque X |
| l'attaquant (front X) | Z | W = X + 2 : il attaque Z |

- **Force d'un front :** le nombre de ses 4 figures présentes dans le thème (base ou résultante). C'est le « incomplet » de l'exemple, et la mesure de l'étude de la boucle de front.
- **Camp d'un pôle :** ses amis (son front) et ses protecteurs (son front binôme), soit 8 figures. Dans les boucles différentes, les deux camps se partagent les 16 figures. Dans les autres duels, R1 et R7 ont le même camp.
- **9-4-4-8 :** R7 (front B) attaque R1 (front A). Forces : A 4, B 2, C 4, D 4. Le prédateur de B est C (protecteur de A), le protecteur de B est D. Camp de R1 (A + C) : 8/8 ; camp de R7 (B + D) : 6/8.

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

## 3. L'expérience des amis et des protecteurs

On prend les 152 duels de boucles différentes joués et on compare les deux camps.

- **Robuste :** les 8 figures du camp sont présentes.
- **Fort :** plus d'emplacements (places occupées en base ou en résultante, sur 31) ou plus de saturation (niveaux saturés des résultantes où se trouvent ses figures, comme les compte le moteur).
- Le résultat est compté pour le camp désigné. Le test (Fisher, sur les matchs décisifs) garde l'avantage du domicile dans les marges.

| Camp désigné | Matchs | Gagne | Nul | Perd | p | Par lot, gagne/nul/perd (dev · jv · nouveau) |
|---|---|---|---|---|---|---|
| **complet (8/8) contre incomplet : l'expérience** | 88 | 32 | 20 | 36 | 0,63 | 17/7/20 · 9/4/8 · 6/9/8 |
| complet et plus d'emplacements (robuste et fort) | 67 | 26 | 15 | 26 | 1,00 | 13/6/14 · 9/4/7 · 4/5/5 |
| complet et plus de saturation (robuste et fort) | 65 | 24 | 17 | 24 | 1,00 | 11/7/14 · 8/4/6 · 5/6/4 |
| le plus fort (emplacements) | 152 | 56 | 41 | 55 | 1,00 | 29/18/27 · 15/11/16 · 12/12/12 |
| le plus fort (saturation) | 149 | 56 | 41 | 52 | 0,85 | 26/18/28 · 16/11/14 · 14/12/10 |
| le plus complet (base ou résultante) | 118 | 45 | 31 | 42 | 0,83 | 22/15/22 · 11/6/11 · 12/10/9 |
| le plus complet (base seulement) | 118 | 51 | 31 | 36 | 0,14 | 26/16/19 · 15/6/8 · 10/9/9 |

| Écart des camps (figures présentes, R1 − R7) | R1 gagne | Nul | R7 gagne |
|---|---|---|---|
| −3 | 1 | 0 | 2 |
| −2 | 6 | 6 | 5 |
| −1 | 14 | 8 | 14 |
| 0 | 12 | 10 | 12 |
| +1 | 11 | 8 | 11 |
| +2 | 10 | 8 | 6 |
| +3 | 3 | 1 | 2 |
| +4 | 0 | 0 | 2 |

- **9-4-4-8 suit l'idée :** le camp de R1 est complet (8/8), celui de R7 ne l'est pas (6/8), et R1 gagne 3-2. Le camp de R7 a pourtant plus d'emplacements (18 contre 13) et plus de saturation (42 contre 28) : ici, c'est la robustesse qui compte, pas le nombre.
- **Les deux matchs les plus déséquilibrés vont contre :** Strasbourg – Brest (8/8 contre 4/8, 0-1) et Marítimo – Nacional (8/8 contre 4/8, 1-2). Dans les deux, c'est le camp à moitié vide qui gagne.
- **« Facilement » :** quand le camp complet gagne, c'est par 1,97 but d'écart en moyenne ; toutes victoires confondues, dans ces duels, l'écart moyen est de 2,22.
- **La variante en base seulement** va dans le sens de l'idée dans les trois lots (51 victoires, 36 défaites). Mais p = 0,14, et c'est l'un des sept comptes essayés : ce n'est pas établi. Dans le moteur, elle fait perdre 10 bons verdicts (lecture SB, § 4).
- Les 88 matchs de l'expérience sont listés au § 7, pour vérification.

## 4. Les lectures du système, essayées dans le moteur

Les quatre premières lectures ont été fixées avant la mesure. N2, S et P2 donnent R1 dans la règle des boucles de 9-4-4-8 ; F1 garde R7. A1 et SB viennent de l'expérience (§ 3) : A1 donne R1, SB garde R7. VR vient du thème de vérification (§ 6) : il garde R7. À égalité, la règle actuelle reste.

| Lecture | Règle des boucles juste (152 duels) | Verdict complet juste (282 matchs) | Verdicts changés | Lots dev · jv · nouveau |
|---|---|---|---|---|
| règle actuelle | 70 | 168 | — | 90/126 · 51/87 · 27/69 |
| N2 : force + protecteur − prédateur | 61 | 156 (−12) | 39 : 10 gagnés, 22 perdus | 80 · 50 · 26 |
| S : boucle contre boucle (X + W contre Y + Z) | 62 | 158 (−10) | 36 : 10 gagnés, 20 perdus | 81 · 50 · 27 |
| P2 : l'exemple tel quel (attaquant incomplet, son prédateur complet → l'attaqué gagne) | 66 | 167 (−1) | 14 : 5 gagnés, 6 perdus | 88 · 53 · 26 |
| F1 : au niveau des figures (arme et défense neutralisées par le protecteur f − 6 de leur cible) | 68 | 162 (−6) | 12 : 3 gagnés, 9 perdus | 88 · 48 · 26 |
| A1 : l'expérience (camp complet contre camp incomplet) | 60 | 160 (−8) | 27 : 7 gagnés, 15 perdus | 81 · 53 · 26 |
| SB : camp contre camp, en base seulement | 65 | 158 (−10) | 38 : 10 gagnés, 20 perdus | 81 · 51 · 26 |
| VR : ce qui reste (le front d'origine le plus complet dans la vérification, § 6) | 71 | 167 (−1) | 27 : 10 gagnés, 11 perdus | 90 · 52 · 25 |

- **N2** est la lecture la plus proche des mots du premier message : chaque pôle vaut sa force, plus celle de son protecteur, moins celle de son prédateur.
- **Sur 9-4-4-8, le verdict resterait R7 :** avec N2, S, P2 ou A1, la règle des boucles donne bien R1. Mais l'étape suivante, l'indice contre les boucles (score de victoire −3), redonne R7.

## 5. Ce que l'on en tire

- **L'expérience ne confirme pas l'idée sur les matchs joués.** Quand un camp est complet et l'autre non, le camp complet gagne 32 fois et perd 36 fois sur 88. Mis dans le moteur, ce critère fait perdre 8 bons verdicts sur 282.
- **Aucune lecture n'améliore le verdict.** La plus proche des mots (N2) perd 12 bons verdicts sur 282, et l'exemple pris tel quel (P2) en perd 1. Aucune ne fait mieux dans le lot nouveau.
- **La règle n'est pas changée.** Le moteur reste tel quel ; aucune consigne n'est ajoutée au surveillant.
- **Ce qui reste ouvert :** la mesure de la force d'un front. Ici, c'est le nombre de figures présentes (aussi essayé : en base seulement, les emplacements, la saturation). Une autre mesure, donnée par le propriétaire, se teste avec le même outil (une lecture de plus dans `LECTURES`). L'expérience est à relancer quand de nouveaux scores entrent dans `outils/corpus.js` ; on juge sur le passé et le présent seulement.

## 6. Le thème de vérification

Propriétaire, sur 9-4-1-11 (Celta Vigo – Villarreal, 1-2), tiré au hasard parmi les 152 duels : « Le thème de la vérification : examine-le. » Puis : « Si on y regarde bien, le front du pôle de R1 dans la vérification est le front prédateur de R1 dans le thème principal. »

Le thème de vérification a pour mères les figures de M1, M4, M7 et M10 du principal ; pour 9-4-1-11, c'est 9-11-15-14.

| 9-4-1-11 | Principal | Vérification |
|---|---|---|
| R1 | Cauda Draconis, front A | Amissio, front B : le front prédateur de A |
| R7 | Fortuna Major, front D | Aquisitio, front C : le front proie de D |
| Forces des fronts A · B · C · D | 4 · 2 · 4 · 3 | 2 · 3 · 4 · 4 |
| Camps du principal : R1 (A + C) · R7 (D + B) | 8/8 · 5/8 | 6/8 · 7/8 |
| Verdict du moteur | 2 (juste) | 1 |

L'observation est juste pour 9-4-1-11. Sur les matchs joués, on situe, pour chaque pôle, son front dans la vérification par rapport à son front dans le principal (R1 gagne / nul / R7 gagne) :

| Front du pôle dans la vérification | R1 (282 matchs) | R7 (282 matchs) |
|---|---|---|
| même front | 66 / 36 / 35 | 49 / 28 / 36 |
| front prédateur | 23 / 16 / 20 | 28 / 10 / 22 |
| front protecteur | 13 / 6 / 8 | 17 / 5 / 11 |
| front proie | 24 / 12 / 23 | 32 / 27 / 17 |

- **R1 dans son front prédateur :** 59 matchs, R1 gagne 23, nul 16, R7 gagne 20. Ailleurs, R1 gagne 103 fois et R7 66 : R1 gagne un peu moins souvent, sans que ce soit établi (p = 0,39). Dans les 152 duels de boucles différentes : 11 / 11 / 12 (p = 0,82).
- **Les camps du principal relus dans la vérification** (duels de boucles différentes, 112 matchs) : le camp le plus complet gagne 46 fois, fait 29 nuls et perd 37 fois (p = 0,38).
- **Deux pistes relevées après coup** (sur les 16 cases regardées), à confirmer sur les prochains matchs joués :
  - R1 qui reste dans son camp (même front ou front protecteur) gagne 79 fois et perd 43 ; R1 qui passe dans l'autre camp gagne 47 fois et perd 43 (p = 0,09). Rien dans les duels de boucles différentes (p = 0,85).
  - **Le nul :** quand R7 passe dans son front proie, il y a 27 nuls sur 76 matchs (36 %), contre 43 sur 206 ailleurs (21 %), p = 0,013. Dans les duels de boucles différentes : 20 nuls sur 46 (43 %) contre 21 sur 106 (20 %), p = 0,005. 9-4-1-11 est dans ce cas et finit pourtant 1-2.
- **R1 qui passe dans le front de son prédateur n'annonce pas sa défaite.** Dans les 21 matchs joués qui ont exactement la configuration de 9-4-1-11 (R1 dans son front prédateur, R7 dans son front proie), R1 gagne 9 fois, fait 8 nuls et perd 4 fois. Dans la configuration miroir (19 matchs) : 8 / 3 / 8.
- **L'attaque renversée** (le principal et la vérification en boucles différentes, avec l'attaquant changé : 39 matchs) : le nouvel attaquant gagne 13 fois, fait 10 nuls et perd 16 fois.

### Ce qui reste

Propriétaire : « Tu sais bel et bien ce qui reste. » R1 a quitté son front A pour le front de son prédateur ; dans la vérification, il ne reste dans A que 2 figures sur 4 (Puer et Via absentes). Le front de R7, D, reste complet (4/4). R7 a gagné 1-2.

| Le pôle dont le front d'origine reste le plus complet dans la vérification | Gagne | Nul | Perd | p | Par lot (dev · jv · nouveau) |
|---|---|---|---|---|---|
| duels de boucles différentes (77 matchs désignés) | 36 | 22 | 19 | 0,03 | 21/10/11 · 9/7/4 · 6/5/4 |
| tous les matchs joués (124 désignés) | 53 | 34 | 37 | 0,13 | — |

- **C'est le premier compte du jour qui va nettement dans le sens du propriétaire,** dans les trois lots.
- **Ce n'est pas encore établi :** c'est l'un des nombreux comptes essayés le même jour, et il a été trouvé en suivant 9-4-1-11.
- **Dans le moteur (lecture VR, § 4),** il ne fait pas mieux que la règle actuelle : la règle des boucles passe de 70 à 71 justes, mais le verdict complet de 168 à 167 (27 verdicts changés : 10 gagnés, 11 perdus).
- **À remesurer** à chaque nouveau score entré dans `outils/corpus.js` (`node outils/forces_fronts.js`, section 5).
- Rien n'est changé dans le moteur.

## 7. Les 88 matchs de l'expérience

Camp complet contre camp incomplet. « Pour lui » est le résultat du camp complet.

| Thème | Match | Score | Camp R1 · camp R7 | Camp complet | Pour lui | Attaquant | Verdict du moteur | Lot |
|---|---|---|---|---|---|---|---|---|
| 8-5-11-7 | — | 7-0 | 8/8 · 7/8 | R1 | gagne | R7 | 1 | dev |
| 4-7-5-8 | — | 1-0 | 7/8 · 8/8 | R7 | perd | R7 | 2 | dev |
| 12-6-1-9 | — | 1-2 | 8/8 · 7/8 | R1 | perd | R1 | 1 | dev |
| 13-7-3-13 | — | 2-1 | 6/8 · 8/8 | R7 | perd | R1 | 1 | dev |
| 11-13-9-13 | Niger–Maroc | 0-1 | 7/8 · 8/8 | R7 | gagne | R7 | 2 | dev |
| 9-11-8-7 | Allemagne–Pays Bas | 5-0 | 7/8 · 8/8 | R7 | perd | R1 | 1 | dev |
| 12-6-3-2 | Soudan–Sénégal | 2-4 | 6/8 · 8/8 | R7 | gagne | R1 | 2 | dev |
| 1-7-3-4 | Belgique–Italie | 4-1 | 8/8 · 7/8 | R1 | gagne | R1 | 1 | dev |
| 12-10-3-2 | Roma–Bayern Munich | 3-5 | 6/8 · 8/8 | R7 | gagne | R1 | 2 | dev |
| 14-9-16-9 | Zurich–Lucerne | 1-4 | 6/8 · 8/8 | R7 | gagne | R1 | N | dev |
| 5-1-10-10 | Austin–Minnesota | 2-2 | 8/8 · 6/8 | R1 | nul | R1 | N | dev |
| 5-3-16-11 | Orlando City–Cincinnati | 1-3 | 7/8 · 8/8 | R7 | gagne | R7 | 2 | dev |
| 10-11-6-4 | Millwall–QPR | 0-1 | 7/8 · 8/8 | R7 | gagne | R1 | 1 | dev |
| 3-10-10-12 | Chelsea–Leeds | 1-4 | 7/8 · 8/8 | R7 | gagne | R1 | 2 | dev |
| 11-16-4-13 | Southampton–Derby | 2-0 | 8/8 · 6/8 | R1 | gagne | R7 | 1 | dev |
| 10-14-4-13 | Tottenham–Ipswich | 2-0 | 6/8 · 8/8 | R7 | perd | R1 | 1 | dev |
| 1-9-4-15 | Sheffield United–Watford | 4-0 | 7/8 · 8/8 | R7 | perd | R1 | 1 | dev |
| 15-8-4-15 | Celtic–St Mirren | 4-1 | 8/8 · 6/8 | R1 | gagne | R7 | 1 | dev |
| 1-1-11-13 | Falkirk–St Johnstone | 2-1 | 8/8 · 5/8 | R1 | gagne | R1 | 1 | dev |
| 11-1-2-16 | Hibernian–Dundee United | 0-4 | 8/8 · 7/8 | R1 | perd | R7 | N | dev |
| 12-4-16-12 | Alavés–Deportivo | 3-1 | 8/8 · 7/8 | R1 | gagne | R7 | 1 | dev |
| 1-2-13-5 | Real Madrid–Celta | 2-1 | 6/8 · 8/8 | R7 | perd | R1 | 2 | dev |
| 3-1-15-1 | Strasbourg–Brest | 0-1 | 8/8 · 4/8 | R1 | perd | R1 | 1 | dev |
| 11-16-15-15 | Newcastle–Arsenal | 2-2 | 8/8 · 6/8 | R1 | nul | R7 | N | dev |
| 3-16-2-1 | Schalke–Stuttgart | 0-0 | 8/8 · 6/8 | R1 | nul | R7 | N | dev |
| 4-16-11-13 | Leverkusen–Paderborn | 4-0 | 5/8 · 8/8 | R7 | perd | R7 | N | dev |
| 16-1-6-14 | Mönchengladbach–Dortmund | 0-1 | 8/8 · 7/8 | R1 | perd | R7 | 1 | dev |
| 8-7-5-9 | Orlando City–New York Red Bulls | 1-2 | 7/8 · 8/8 | R7 | gagne | R1 | 2 | dev |
| 4-16-15-9 | — | 2-2 | 6/8 · 8/8 | R7 | nul | R7 | N | dev |
| 12-8-10-16 | Lens – Toulouse | 1-1 | 7/8 · 8/8 | R7 | nul | R7 | N | dev |
| 4-15-15-8 | Barcelona – Villarreal | 3-2 | 8/8 · 7/8 | R1 | gagne | R1 | 1 | dev |
| 11-16-12-9 | Racing – Real Sociedad | 3-2 | 8/8 · 6/8 | R1 | gagne | R7 | 1 | dev |
| 2-13-3-4 | Getafe – Atlético | 0-3 | 8/8 · 6/8 | R1 | perd | R1 | 2 | dev |
| 5-13-3-7 | Bologna – Udinese | 1-1 | 8/8 · 6/8 | R1 | nul | R1 | N | dev |
| 3-15-7-11 | Sassuolo – Genoa | 0-2 | 8/8 · 7/8 | R1 | perd | R7 | 2 | dev |
| 9-9-2-13 | Juventus – Venezia | 4-0 | 6/8 · 8/8 | R7 | perd | R1 | N | dev |
| 6-5-15-8 | Werder Brême – Hambourg | 4-0 | 7/8 · 8/8 | R7 | perd | R1 | 1 | dev |
| 2-8-9-4 | Bodø/Glimt – LASK | 1-0 | 7/8 · 8/8 | R7 | perd | R1 | 1 | dev |
| 14-14-8-2 | Real Madrid – PSV | 5-1 | 7/8 · 8/8 | R7 | perd | R7 | 2 | dev |
| 13-12-13-4 | Slovan Bratislava – Betis | 0-2 | 8/8 · 7/8 | R1 | perd | R7 | 2 | dev |
| 13-7-12-5 | Slavia Prague – Villarreal | 0-1 | 8/8 · 6/8 | R1 | perd | R7 | 2 | dev |
| 9-10-12-9 | Inter – Stuttgart | 2-0 | 8/8 · 7/8 | R1 | gagne | R1 | 1 | dev |
| 1-15-11-8 | Shakhtar Donetsk – Fenerbahçe | 0-1 | 8/8 · 7/8 | R1 | perd | R1 | 1 | dev |
| 9-5-13-2 | Sporting – Manchester United | 2-2 | 8/8 · 7/8 | R1 | nul | R1 | 1 | dev |
| 10-14-12-16 | Beşiktaş – Hapoel Beer-Sheva | 2-1 | 8/8 · 6/8 | R1 | gagne | R7 | N | jv |
| 16-3-6-2 | Marseille – Levski Sofia | 1-0 | 7/8 · 8/8 | R7 | perd | R1 | 1 | jv |
| 12-6-15-10 | Viktoria Plzeň – Benfica | 4-0 | 6/8 · 8/8 | R7 | perd | R1 | N | jv |
| 1-9-5-12 | Sparta Prague – AZ Alkmaar | 2-4 | 8/8 · 6/8 | R1 | perd | R1 | 2 | jv |
| 13-1-2-3 | Al Fateh – Al Riyadh | 1-0 | 8/8 · 5/8 | R1 | gagne | R7 | 1 | jv |
| 16-7-6-14 | Abha – Al Shabab | 0-1 | 8/8 · 6/8 | R1 | perd | R1 | N | jv |
| 9-1-13-1 | Levante – Racing Santander | 1-3 | 6/8 · 8/8 | R7 | gagne | R1 | 2 | jv |
| 13-7-6-3 | Venezia – Bologna | 0-0 | 8/8 · 6/8 | R1 | nul | R1 | 1 | jv |
| 1-1-6-1 | Marítimo – Nacional | 1-2 | 8/8 · 4/8 | R1 | perd | R1 | 1 | jv |
| 3-2-10-14 | Manchester United – Brentford | 0-4 | 8/8 · 6/8 | R1 | perd | R1 | N | jv |
| 6-6-6-4 | Lincoln City – Wolverhampton | 0-0 | 8/8 · 6/8 | R1 | nul | R7 | 1 | jv |
| 9-2-6-10 | Derby County – Watford | 0-0 | 6/8 · 8/8 | R7 | nul | R7 | 2 | jv |
| 6-6-9-8 | Le Mans – Lille | 2-1 | 8/8 · 6/8 | R1 | gagne | R7 | 2 | jv |
| 7-2-5-5 | Nice – Troyes | 4-1 | 8/8 · 6/8 | R1 | gagne | R7 | N | jv |
| 3-13-7-14 | Real Madrid – Alavés | 1-2 | 8/8 · 5/8 | R1 | perd | R1 | 1 | jv |
| 13-10-1-2 | Mainz – Union Berlin | 2-1 | 8/8 · 7/8 | R1 | gagne | R7 | N | jv |
| 1-7-4-12 | PSV – Go Ahead Eagles | 4-0 | 7/8 · 8/8 | R7 | perd | R1 | 1 | jv |
| 8-12-8-14 | Arouca – Rio Ave | 0-0 | 6/8 · 8/8 | R7 | nul | R7 | N | jv |
| 10-11-10-6 | Iraklis – Panetolikos | 3-0 | 8/8 · 6/8 | R1 | gagne | R1 | 1 | jv |
| 12-7-15-5 | Al Ettifaq – Al Hilal | 1-3 | 7/8 · 8/8 | R7 | gagne | R1 | 1 | jv |
| 2-12-15-4 | Al Ahli – Al Taawoun | 3-1 | 8/8 · 6/8 | R1 | gagne | R1 | 1 | jv |
| 16-4-10-10 | Sunderland – Tottenham | 0-2 | 8/8 · 6/8 | R1 | perd | R7 | N | nouveau |
| 7-6-6-15 | Arsenal – Manchester City | 2-2 | 8/8 · 7/8 | R1 | nul | R7 | 2 | nouveau |
| 8-2-5-2 | Toulouse – Rennes | 3-2 | 8/8 · 7/8 | R1 | gagne | R1 | 2 | nouveau |
| 3-9-7-12 | Valencia – Osasuna | 1-1 | 6/8 · 8/8 | R7 | nul | R1 | 2 | nouveau |
| 9-4-1-11 | Celta Vigo – Villarreal | 1-2 | 8/8 · 5/8 | R1 | perd | R1 | 2 | nouveau |
| 5-1-2-11 | Espanyol – Getafe | 0-0 | 8/8 · 6/8 | R1 | nul | R1 | 2 | nouveau |
| 1-16-5-3 | Cádiz – Córdoba | 1-3 | 5/8 · 8/8 | R7 | gagne | R1 | 1 | nouveau |
| 13-7-2-1 | Albacete – Tenerife | 4-0 | 8/8 · 7/8 | R1 | gagne | R7 | N | nouveau |
| 16-2-4-14 | Udinese – Fiorentina | 1-0 | 7/8 · 8/8 | R7 | perd | R7 | 2 | nouveau |
| 10-4-13-7 | Sassuolo – Napoli | 0-0 | 7/8 · 8/8 | R7 | nul | R1 | 1 | nouveau |
| 3-9-7-16 | Roma – Monza | 4-0 | 7/8 · 8/8 | R7 | perd | R1 | 1 | nouveau |
| 1-10-12-11 | Fribourg – RB Leipzig | 2-2 | 8/8 · 5/8 | R1 | nul | R1 | 1 | nouveau |
| 11-9-15-8 | Hoffenheim – Augsburg | 0-4 | 8/8 · 7/8 | R1 | perd | R7 | N | nouveau |
| 12-5-1-10 | Royal Antwerp – Anderlecht | 0-1 | 8/8 · 7/8 | R1 | perd | R7 | 2 | nouveau |
| 6-3-5-13 | ADO La Haye – Utrecht | 3-4 | 8/8 · 7/8 | R1 | perd | R1 | 2 | nouveau |
| 2-11-13-7 | NEC Nimègue – Twente | 0-1 | 7/8 · 8/8 | R7 | gagne | R7 | 2 | nouveau |
| 9-9-14-9 | Benfica – Famalicão | 4-0 | 6/8 · 8/8 | R7 | perd | R1 | N | nouveau |
| 13-8-15-10 | Casa Pia – Braga | 1-1 | 8/8 · 7/8 | R1 | nul | R1 | N | nouveau |
| 8-12-10-2 | Tottenham – Fulham | 1-1 | 6/8 · 8/8 | R7 | nul | R7 | N | nouveau |
| 14-10-11-11 | Flamengo – Chapecoense | 0-0 | 8/8 · 7/8 | R1 | nul | R7 | 2 | nouveau |
| 4-13-7-10 | Palmeiras – Coritiba | 1-1 | 8/8 · 7/8 | R1 | nul | R1 | 1 | nouveau |
| 5-13-2-9 | Bragantino – Fluminense | 2-1 | 8/8 · 7/8 | R1 | gagne | R1 | 1 | nouveau |
| 9-4-4-8 ★ | Galatasaray – Rizespor | 3-2 | 8/8 · 6/8 | R1 | gagne | R7 | 2 | nouveau |
