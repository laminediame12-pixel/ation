# L'ancrage des boucles : la boucle la plus ancrée en attaque et en défense (2026-12-06)

## La demande

Propriétaire, 2026-12-06 :

> « On a deux boucles, paire et impaire. Dans chaque boucle paire ou impaire, on a deux boucles de front qui se protègent mutuellement contre leur
> antagoniste. Dans chaque boucle de front, deux vont le plus ensemble : le pôle et son front direct. Je veux, sur la base du moteur créé, un algorithme qui
> dicte au moteur la boucle la plus ancrée, solide offensivement et défensivement. Un exemple : Puer en M1 comme base est offensif ; comme résultante en M1, il
> est défensif puisqu'il bloque ; et s'il est ancré ailleurs, son niveau actif détermine sa force. Et cela est corrélatif avec notre nouvelle règle des
> résultantes qui agissent. Le front le plus ancré signifie aussi que son protecteur est au moins résistant pour attaquer, par exemple une figure dans sa
> maison de repos comme résultante, en défense en bloquant. Pour gagner du temps, teste-le seulement sur 5 thèmes. »

C'est la suite de la lecture des résultantes du même jour (`validation/ETUDE-RESULTANTES-ROLES.md`) : une figure agit en base et en résultante.

## La règle, écrite avant toute mesure

Elle est dans `moteur4/moteur.js`, fonctions `forceAncrage`, `ancrageBoucle` et `lectureAncrage`. Elle a été écrite avant la première mesure, comme le
demande le protocole (`validation/PROTOCOLE.md`).

**Force d'une figure posée dans une maison.** La figure est posée en base, ou en résultante de M1 à M15. Comme dans la lecture des résultantes, la résultante
Populus n'agit pas : c'est la figure de base chez elle, dont l'énergie passe.

- Dans sa **maison de repos**, la figure a sa **pleine force : 4**. Sa résultante y est Populus : les 4 niveaux sont saturés. En résultante, c'est Populus
  posé en base dans la maison de la figure qui la reproduit.
- **Ailleurs**, sa force est le nombre de ses niveaux actifs qui rencontrent un niveau actif de la maison (1 + 1 = 2), de 0 à 3. C'est la règle de
  l'activation du propriétaire (2026-11-26 : « Caput en M12 active Eau et Terre », force 2 ; Caput en M6 active l'Eau seulement, force 1).
- **Base = offensive, résultante = défensive** : en base la figure attaque, en résultante elle bloque. Exemple du propriétaire : Puer en M1 en base a la
  pleine force en attaque ; Puer en résultante de M1 (Populus en base de M1) a la pleine force en défense.

**La boucle d'un camp** est le front de son pôle :

| Figure du front | Poids |
|---|---|
| le pôle (f) | 2 |
| son front direct (f + 4) | 2 |
| le miroir (f + 8) | 1 |
| la quatrième figure (f + 12) | 1 |

Le pôle et son front direct comptent double : ce sont « les deux qui vont le plus ensemble ».

- **Offense** = la somme des forces en base, avec les poids. Une figure n'attaque que si son **protecteur** (f − 6, dans le front binôme) est **au moins
  résistant**, c'est-à-dire ancré quelque part, en base ou en résultante, avec une force d'au moins 1.
- **Défense** = la somme des forces en résultante, avec les poids.
- **Ancrage** = offense + défense.

**Ce qu'elle dicte au moteur :** la boucle la plus ancrée donne la victoire de son camp. À égalité d'ancrage, aucune boucle ne dicte et le verdict du moteur
reste.

**Adoption :** comme verdict seulement si elle fait mieux que le verdict du moteur (176 justes sur 282 matchs joués). Sinon, elle reste en observation et elle
est affichée.

## Le mécanisme est vérifié

Outil : `node outils/ancrage_boucles.js`. Résultat : 0 écart.

- **Forces** : la table des 16 figures × 16 maisons est recalculée sans les fonctions du moteur. Elle donne bien Puer en M1 : 4, Caput en M12 : 2, Caput en M6 : 1.
  Hors de sa maison de repos, une figure n'a jamais plus de 3.
- **Sur les 65 536 thèmes**, l'offense, la défense, le protecteur résistant et la boucle qui dicte sont recalculés à la main : 0 écart.
  - 30 976 fois, une figure de boucle est reproduite par Populus dans sa maison de repos : elle a toujours la pleine force en défense ;
  - 78 662 fois, l'offense d'une figure est arrêtée parce que son protecteur n'a aucune force ;
  - 6 991 thèmes ont deux boucles aussi ancrées l'une que l'autre : le verdict du moteur reste. Parmi eux, 3 584 ont la même figure aux deux pôles.
- **Verdict du moteur** : identique sur les 65 536 thèmes (décision, étape et type). Le texte ne change que par la ligne ajoutée.

## Le test sur 5 thèmes

Les 5 thèmes sont les 5 matchs joués les plus récents où la boucle la plus ancrée ne donne pas le verdict du moteur. Ils sont choisis par la date, pas par
le résultat. Pour chaque camp : offense + défense = ancrage.

| Match | Boucle de R1 | Boucle de R7 | Ancrage | Verdict | Score réel | Qui a raison |
|---|---|---|---|---|---|---|
| Galatasaray – Rizespor 3-2 (04/12) | Cauda Draconis : 6 + 3 = 9 | Amissio : 2 + 4 = 6 | R1 | R7 | R1 | l'ancrage |
| Tottenham – Fulham 1-1 (03/12) | Cauda Draconis : 0 + 19 = 19 | Carcer : 6 + 10 = 16 | R1 | égalité | égalité | le verdict |
| Newcastle – Manchester United 2-1 (02/12) | Amissio : 0 + 4 = 4 | Fortuna Minor : 10 + 12 = 22 | R7 | R1 | R1 | le verdict |
| Santos – Botafogo 4-0 (02/12) | Caput : 9 + 5 = 14 | Cauda Draconis : 20 + 0 = 20 | R7 | R1 | R1 | le verdict |
| Palmeiras – Coritiba 1-1 (02/12) | Carcer : 0 + 4 = 4 | Puer : 13 + 14 = 27 | R7 | égalité | égalité | le verdict |

Ce que l'on y voit :
- **Galatasaray – Rizespor** : l'ancrage trouve la victoire de R1, que le moteur donnait à R7. Le pôle de R1, Cauda Draconis, n'attaque pas, car son protecteur
  Rubeus n'a pas de force. Mais son front direct Puer en M13 (protecteur Conjunctio, force 5) et Fortuna Minor en M1 portent l'attaque. Le pôle de R7, Amissio,
  n'a pas de protecteur résistant non plus : son protecteur est Populus, absent de M16.
- **Tottenham – Fulham** : toute la boucle de R1 est en défense (19), aucune attaque. Le match finit 1-1.
- **Santos – Botafogo** : Cauda Draconis est chez elle en M13 (pleine force) et donne 20 en attaque à R7. Mais R1 gagne 4-0.

Sur ces 5 thèmes, l'ancrage a raison 1 fois et le verdict 4 fois.

## Le bilan sur les matchs joués (S13)

| | Ancrage des boucles | Verdict du moteur |
|---|---|---|
| 282 matchs joués | 117 justes | 176 justes |
| 126 premiers | 53 | 92 |
| 87 jamais vus | 32 | 53 |
| 69 nouveaux (28/11 – 4/12) | **32** | 31 |

Sur les 69 matchs les plus récents, l'ancrage fait un juste de plus que le verdict. Ces matchs n'ont servi à régler aucune des deux règles.

En tout, une boucle dicte dans 254 matchs, et les deux boucles sont aussi ancrées l'une que l'autre dans 28. Les deux verdicts diffèrent sur 150 matchs :
l'ancrage a raison 37 fois, le verdict 96 fois, aucun des deux 17 fois. La liste des 150 matchs est donnée par l'outil. Ces chiffres sont tenus par
`outils/constantes.js` dans `ANCRAGE_OBS`.

Lectures données pour information, annoncées avant la mesure :

| Lecture | Justes sur 282 |
|---|---|
| offense seule | 111 |
| défense seule | 122 |
| égalité d'ancrage lue comme égalité | 110 |
| pour comparer : toujours R1 (domicile) | 126 |

### Ce qui marche : l'offense suit les buts marqués (piste)

Pour chaque camp des 282 matchs (564 camps), on compare son offense aux buts qu'il a marqués :

| Offense du camp | Camps | Buts marqués par match | Buts encaissés par match |
|---|---|---|---|
| 7 ou plus | 211 | **1,73** | 1,54 |
| de 3 à 6 | 182 | 1,49 | 1,59 |
| moins de 3 | 171 | 1,43 | 1,56 |

- Plus la boucle est ancrée en base, plus le camp marque.
- Le lien tient pour R1 seul et pour R7 seul. Il n'est donc pas l'effet du domicile.
- Si l'on mélange les buts à l'intérieur de chaque camp, le hasard ne fait aussi bien que dans 0,7 % des mélanges.

Cette relation a été vue **après** la mesure : elle n'était pas dans la règle écrite. C'est donc une **piste**, à confirmer sur les matchs à venir.

La défense (les résultantes) ne suit pas les buts encaissés.

### Pourquoi le verdict d'ancrage ne fait pas mieux

- **Les nuls.** Une boucle dicte une victoire dans 254 matchs sur 282 : l'ancrage ne donne presque jamais l'égalité. Sur les 70 nuls réels, le verdict du
  moteur en trouve 40, l'ancrage 3.
- **Les victoires.** Quand une boucle dicte et que le match a un vainqueur (191 matchs), l'ancrage a raison 103 fois et le verdict 125 fois.

## La décision

L'ancrage des boucles ne bat pas le verdict du moteur (117 contre 176). Selon le protocole, il reste donc **en observation** :
- il est calculé pour chaque thème principal ;
- il est affiché à la fin de l'explication du verdict, avec son bilan et la piste des buts ;
- la décision 1N2 ne change pas.

Il apparaît dans Koun, dans Koun Simple et dans MILLIONS (fichier 1). Exemple pour Galatasaray – Rizespor :

> « ancrage des boucles (règle du 06/12, en observation : en base une figure attaque, en résultante elle bloque ; pleine force dans sa maison de repos,
> ailleurs selon ses niveaux actifs ; le pôle et son front direct comptent double ; une figure n'attaque que si son protecteur est au moins résistant) :
> R1 (Cauda Draconis, front A) offense 6, défense 3, ancrage 9 ; R7 (Amissio, front B) offense 2, défense 4, ancrage 6 — la boucle de R1 est la plus ancrée,
> elle donne R1 — là où elle diffère du verdict, sur les matchs joués : elle a eu raison 37 fois, le verdict 96 fois, aucun des deux 17 fois ; offense arrêtée
> faute de protecteur résistant : Cauda Draconis (pôle de R1, protecteur Rubeus sans force) (en tout : 117 justes sur 282 pour cette lecture, 176 pour le
> verdict ; piste : les camps d'offense 7 ou plus ont marqué 1,73 but par match, ceux d'offense inférieure à 3 : 1,43) »

Les matchs joués à partir de maintenant diront si la piste des buts se confirme. S'il le faut, elle pourra servir au nombre de buts, et non au vainqueur.

## Fichiers

- `moteur4/moteur.js` : `forceAncrage`, `ancrageBoucle`, `lectureAncrage`, `ANCRAGE_OBS`, la ligne du verdict.
- `outils/ancrage_boucles.js` : contrôles du mécanisme, test sur 5 thèmes, bilan, piste des buts et liste des matchs.
- `outils/constantes.js` : `ANCRAGE_OBS`.
- `validation/hypotheses.json` : `ANCRAGE-BOUCLES-2026-12-06`.
