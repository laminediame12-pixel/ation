# Le front de chaque pôle et le marquage (2026-12-11)

Demande du propriétaire (2026-12-11) : « Dans etude au niveau des front etudie pour booster la recherche ».

Lectures posées avant les chiffres dans `millions/fronts-poles-koun.js` (registre FRONTS-POLES-2026-12-11). Le même code fait le calcul dans l'onglet ▦ ÉTUDE de MILLIONS, sous-onglet 5 · Fronts. Descriptif : le verdict et les annonces ne changent pas.

- Unité : un pôle d'un match joué (284 matchs, 568 pôles) ; il marque quand son équipe a marqué au moins un but.
- Le front du pôle (figure f) est sa croix : f, front direct f + 4, miroir f + 8, quatrième f + 12.
- Chaque valeur d'une lecture est comparée à toutes les autres : part qui marque, Wilson à 95 %, test exact de Fisher, correction de Holm dans la famille. Moitiés : lot dev (126 premiers matchs) et matchs suivants.
- Statut : **signal** si p de Holm < 0,05 ; **piste** si p < 0,05, même sens dans les deux moitiés et au moins 15 pôles dans la valeur pour chaque moitié. Les trois pistes du 2026-12-11 sont posées et se jugent sur les matchs à venir (section 4) ; une nouvelle piste se pose de même avant d'être jugée.

## 1. Tous les pôles

- 568 pôles, 426 ont marqué (75 %) ; 38 essais : 3 à p < 0,05 (1,9 attendus par hasard), 0 signal, 3 pistes.

| lecture | valeur | pôles | marquent | Wilson | autres pôles | écart | p | p de Holm | dev | suivants | statut |
|---|---|---:|---:|---|---:|---:|---:|---:|---|---|---|
| front direct (f + 4) en base | oui | 349 | 269 (77 %) | [72 ; 81 %] | 72 % | +5 pts | 0,164 | 1 | 114/151 (autres 79 %) | 155/198 (autres 65 %) |  |
| miroir (f + 8) en base | oui | 337 | 247 (73 %) | [68 ; 78 %] | 77 % | −4 pts | 0,279 | 1 | 108/142 (autres 78 %) | 139/195 (autres 77 %) |  |
| quatrième (f + 12) en base | oui | 377 | 287 (76 %) | [72 ; 80 %] | 73 % | +3 pts | 0,412 | 1 | 126/162 (autres 76 %) | 161/215 (autres 70 %) |  |
| figure du pôle reproduite (en base dans une autre maison) | oui | 352 | 258 (73 %) | [68 ; 78 %] | 78 % | −4 pts | 0,272 | 1 | 124/159 (autres 75 %) | 134/193 (autres 80 %) |  |
| trois autres figures du front : combien en base | 0 | 27 | 19 (70 %) | [52 ; 84 %] | 75 % | −5 pts | 0,649 | 1 | 10/12 (autres 77 %) | 9/15 (autres 74 %) |  |
| trois autres figures du front : combien en base | 1 | 157 | 111 (71 %) | [63 ; 77 %] | 77 % | −6 pts | 0,159 | 1 | 57/76 (autres 78 %) | 54/81 (autres 76 %) |  |
| trois autres figures du front : combien en base | 2 | 246 | 196 (80 %) | [74 ; 84 %] | 71 % | +8 pts | 0,025 | 0,923 | 90/113 (autres 75 %) | 106/133 (autres 69 %) | **piste** |
| trois autres figures du front : combien en base | 3 | 138 | 100 (72 %) | [64 ; 79 %] | 76 % | −3 pts | 0,431 | 1 | 37/51 (autres 78 %) | 63/87 (autres 74 %) |  |
| incapacité de marquage (front direct et miroir absents) | oui | 92 | 69 (75 %) | [65 ; 83 %] | 75 % | 0 pts | 1 | 1 | 36/44 (autres 76 %) | 33/48 (autres 74 %) |  |
| maisons qui portent en base une figure du front du pôle | ≤ 2 | 51 | 35 (69 %) | [55 ; 80 %] | 76 % | −7 pts | 0,309 | 1 | 20/25 (autres 77 %) | 15/26 (autres 75 %) |  |
| maisons qui portent en base une figure du front du pôle | 3 | 75 | 60 (80 %) | [70 ; 87 %] | 74 % | +6 pts | 0,319 | 1 | 23/28 (autres 76 %) | 37/47 (autres 72 %) |  |
| maisons qui portent en base une figure du front du pôle | 4 | 135 | 102 (76 %) | [68 ; 82 %] | 75 % | +1 pts | 0,91 | 1 | 45/64 (autres 79 %) | 57/71 (autres 71 %) |  |
| maisons qui portent en base une figure du front du pôle | 5 | 140 | 110 (79 %) | [71 ; 85 %] | 74 % | +5 pts | 0,312 | 1 | 55/68 (autres 76 %) | 55/72 (autres 73 %) |  |
| maisons qui portent en base une figure du front du pôle | ≥ 6 | 167 | 119 (71 %) | [64 ; 78 %] | 77 % | −5 pts | 0,202 | 1 | 51/67 (autres 77 %) | 68/100 (autres 76 %) |  |
| trois autres figures du front : combien en résultante | 0 | 26 | 19 (73 %) | [54 ; 86 %] | 75 % | −2 pts | 0,818 | 1 | 5/9 (autres 78 %) | 14/17 (autres 73 %) |  |
| trois autres figures du front : combien en résultante | 1 | 160 | 120 (75 %) | [68 ; 81 %] | 75 % | 0 pts | 1 | 1 | 52/63 (autres 75 %) | 68/97 (autres 75 %) |  |
| trois autres figures du front : combien en résultante | 2 | 257 | 197 (77 %) | [71 ; 81 %] | 74 % | +3 pts | 0,437 | 1 | 90/119 (autres 78 %) | 107/138 (autres 70 %) |  |
| trois autres figures du front : combien en résultante | 3 | 125 | 90 (72 %) | [64 ; 79 %] | 76 % | −4 pts | 0,413 | 1 | 47/61 (autres 77 %) | 43/64 (autres 75 %) |  |
| trois autres figures du front : combien en base ou en résultante | 0 | 0 | 0 (—) | — | 75 % | 0 pts | 1 | 1 | 0/0 (autres 77 %) | 0/0 (autres 73 %) |  |
| trois autres figures du front : combien en base ou en résultante | 1 | 24 | 17 (71 %) | [51 ; 85 %] | 75 % | −4 pts | 0,633 | 1 | 6/9 (autres 77 %) | 11/15 (autres 73 %) |  |
| trois autres figures du front : combien en base ou en résultante | 2 | 162 | 129 (80 %) | [73 ; 85 %] | 73 % | +6 pts | 0,133 | 1 | 66/77 (autres 73 %) | 63/85 (autres 73 %) |  |
| trois autres figures du front : combien en base ou en résultante | 3 | 382 | 280 (73 %) | [69 ; 77 %] | 78 % | −5 pts | 0,215 | 1 | 122/166 (autres 84 %) | 158/216 (autres 74 %) |  |
| vérification : trois autres figures du front du pôle, combien en base | 0 | 34 | 19 (56 %) | [39 ; 71 %] | 76 % | −20 pts | 0,013 | 0,492 | 8/16 (autres 79 %) | 11/18 (autres 74 %) | **piste** |
| vérification : trois autres figures du front du pôle, combien en base | 1 | 174 | 126 (72 %) | [65 ; 79 %] | 76 % | −4 pts | 0,346 | 1 | 60/84 (autres 80 %) | 66/90 (autres 73 %) |  |
| vérification : trois autres figures du front du pôle, combien en base | 2 | 238 | 189 (79 %) | [74 ; 84 %] | 72 % | +8 pts | 0,04 | 1 | 90/104 (autres 70 %) | 99/134 (autres 73 %) | **piste** |
| vérification : trois autres figures du front du pôle, combien en base | 3 | 122 | 92 (75 %) | [67 ; 82 %] | 75 % | +1 pts | 1 | 1 | 36/48 (autres 77 %) | 56/74 (autres 73 %) |  |
| fronts des deux pôles | même front | 96 | 68 (71 %) | [61 ; 79 %] | 76 % | −5 pts | 0,303 | 1 | 23/34 (autres 78 %) | 45/62 (autres 74 %) |  |
| fronts des deux pôles | le pôle attaque | 153 | 118 (77 %) | [70 ; 83 %] | 74 % | +3 pts | 0,514 | 1 | 62/74 (autres 74 %) | 56/79 (autres 74 %) |  |
| fronts des deux pôles | fronts binômes | 166 | 133 (80 %) | [73 ; 85 %] | 73 % | +7 pts | 0,071 | 1 | 55/70 (autres 76 %) | 78/96 (autres 70 %) |  |
| fronts des deux pôles | le pôle est attaqué | 153 | 107 (70 %) | [62 ; 77 %] | 77 % | −7 pts | 0,101 | 1 | 54/74 (autres 79 %) | 53/79 (autres 76 %) |  |
| front de la figure du pôle | A | 135 | 107 (79 %) | [72 ; 85 %] | 74 % | +6 pts | 0,211 | 1 | 44/54 (autres 76 %) | 63/81 (autres 72 %) |  |
| front de la figure du pôle | B | 131 | 91 (69 %) | [61 ; 77 %] | 77 % | −7 pts | 0,107 | 1 | 40/58 (autres 79 %) | 51/73 (autres 74 %) |  |
| front de la figure du pôle | C | 134 | 100 (75 %) | [67 ; 81 %] | 75 % | 0 pts | 0,909 | 1 | 51/68 (autres 78 %) | 49/66 (autres 73 %) |  |
| front de la figure du pôle | D | 168 | 128 (76 %) | [69 ; 82 %] | 75 % | +2 pts | 0,75 | 1 | 59/72 (autres 75 %) | 69/96 (autres 74 %) |  |
| front de la maison du pôle | A | 156 | 126 (81 %) | [74 ; 86 %] | 73 % | +8 pts | 0,052 | 1 | 53/66 (autres 76 %) | 73/90 (autres 70 %) |  |
| front de la maison du pôle | B | 128 | 89 (70 %) | [61 ; 77 %] | 77 % | −7 pts | 0,106 | 1 | 46/60 (autres 77 %) | 43/68 (autres 76 %) |  |
| front de la maison du pôle | C | 156 | 114 (73 %) | [66 ; 79 %] | 76 % | −3 pts | 0,516 | 1 | 46/66 (autres 80 %) | 68/90 (autres 73 %) |  |
| front de la maison du pôle | D | 128 | 97 (76 %) | [68 ; 82 %] | 75 % | +1 pts | 0,908 | 1 | 49/60 (autres 76 %) | 48/68 (autres 74 %) |  |

## 2. Les pôles touchés par l'incapacité de marquage

- 92 pôles, 69 ont marqué (75 %) ; 31 essais : 0 à p < 0,05 (1,55 attendus par hasard), 0 signal, 0 piste.

| lecture | valeur | pôles | marquent | Wilson | autres pôles | écart | p | p de Holm | dev | suivants | statut |
|---|---|---:|---:|---|---:|---:|---:|---:|---|---|---|
| quatrième (f + 12) en base | oui | 65 | 50 (77 %) | [65 ; 85 %] | 70 % | +7 pts | 0,599 | 1 | 26/32 (autres 83 %) | 24/33 (autres 60 %) |  |
| figure du pôle reproduite (en base dans une autre maison) | oui | 63 | 51 (81 %) | [70 ; 89 %] | 62 % | +19 pts | 0,07 | 1 | 25/28 (autres 69 %) | 26/35 (autres 54 %) |  |
| maisons qui portent en base une figure du front du pôle | ≤ 2 | 35 | 24 (69 %) | [52 ; 81 %] | 79 % | −10 pts | 0,324 | 1 | 15/19 (autres 84 %) | 9/16 (autres 75 %) |  |
| maisons qui portent en base une figure du front du pôle | 3 | 19 | 13 (68 %) | [46 ; 85 %] | 77 % | −8 pts | 0,553 | 1 | 5/7 (autres 84 %) | 8/12 (autres 69 %) |  |
| maisons qui portent en base une figure du front du pôle | 4 | 18 | 15 (83 %) | [61 ; 94 %] | 73 % | +10 pts | 0,545 | 1 | 6/7 (autres 81 %) | 9/11 (autres 65 %) |  |
| maisons qui portent en base une figure du front du pôle | 5 | 8 | 7 (88 %) | [53 ; 98 %] | 74 % | +14 pts | 0,674 | 1 | 4/4 (autres 80 %) | 3/4 (autres 68 %) |  |
| maisons qui portent en base une figure du front du pôle | ≥ 6 | 12 | 10 (83 %) | [55 ; 95 %] | 74 % | +10 pts | 0,723 | 1 | 6/7 (autres 81 %) | 4/5 (autres 67 %) |  |
| trois autres figures du front : combien en résultante | 0 | 7 | 4 (57 %) | [25 ; 84 %] | 76 % | −19 pts | 0,361 | 1 | 1/3 (autres 85 %) | 3/4 (autres 68 %) |  |
| trois autres figures du front : combien en résultante | 1 | 19 | 14 (74 %) | [51 ; 88 %] | 75 % | −2 pts | 1 | 1 | 7/8 (autres 81 %) | 7/11 (autres 70 %) |  |
| trois autres figures du front : combien en résultante | 2 | 39 | 33 (85 %) | [70 ; 93 %] | 68 % | +17 pts | 0,089 | 1 | 19/21 (autres 74 %) | 14/18 (autres 63 %) |  |
| trois autres figures du front : combien en résultante | 3 | 27 | 18 (67 %) | [48 ; 81 %] | 78 % | −12 pts | 0,292 | 1 | 9/12 (autres 84 %) | 9/15 (autres 73 %) |  |
| trois autres figures du front : combien en base ou en résultante | 0 | 0 | 0 (—) | — | 75 % | 0 pts | 1 | 1 | 0/0 (autres 82 %) | 0/0 (autres 69 %) |  |
| trois autres figures du front : combien en base ou en résultante | 1 | 16 | 11 (69 %) | [44 ; 86 %] | 76 % | −8 pts | 0,535 | 1 | 4/6 (autres 84 %) | 7/10 (autres 68 %) |  |
| trois autres figures du front : combien en base ou en résultante | 2 | 40 | 32 (80 %) | [65 ; 90 %] | 71 % | +9 pts | 0,467 | 1 | 21/23 (autres 71 %) | 11/17 (autres 71 %) |  |
| trois autres figures du front : combien en base ou en résultante | 3 | 36 | 26 (72 %) | [56 ; 84 %] | 77 % | −5 pts | 0,631 | 1 | 11/15 (autres 86 %) | 15/21 (autres 67 %) |  |
| vérification : trois autres figures du front du pôle, combien en base | 0 | 8 | 6 (75 %) | [41 ; 93 %] | 75 % | 0 pts | 1 | 1 | 2/4 (autres 85 %) | 4/4 (autres 66 %) |  |
| vérification : trois autres figures du front du pôle, combien en base | 1 | 38 | 28 (74 %) | [58 ; 85 %] | 76 % | −2 pts | 0,812 | 1 | 15/19 (autres 84 %) | 13/19 (autres 69 %) |  |
| vérification : trois autres figures du front du pôle, combien en base | 2 | 33 | 25 (76 %) | [59 ; 87 %] | 75 % | +1 pts | 1 | 1 | 16/17 (autres 74 %) | 9/16 (autres 75 %) |  |
| vérification : trois autres figures du front du pôle, combien en base | 3 | 13 | 10 (77 %) | [50 ; 92 %] | 75 % | +2 pts | 1 | 1 | 3/4 (autres 83 %) | 7/9 (autres 67 %) |  |
| fronts des deux pôles | même front | 5 | 5 (100 %) | [57 ; 100 %] | 74 % | +26 pts | 0,326 | 1 | 2/2 (autres 81 %) | 3/3 (autres 67 %) |  |
| fronts des deux pôles | le pôle attaque | 25 | 18 (72 %) | [52 ; 86 %] | 76 % | −4 pts | 0,788 | 1 | 9/12 (autres 84 %) | 9/13 (autres 69 %) |  |
| fronts des deux pôles | fronts binômes | 28 | 23 (82 %) | [64 ; 92 %] | 72 % | +10 pts | 0,433 | 1 | 11/12 (autres 78 %) | 12/16 (autres 66 %) |  |
| fronts des deux pôles | le pôle est attaqué | 34 | 23 (68 %) | [51 ; 81 %] | 79 % | −12 pts | 0,224 | 1 | 14/18 (autres 85 %) | 9/16 (autres 75 %) |  |
| front de la figure du pôle | A | 30 | 25 (83 %) | [66 ; 93 %] | 71 % | +12 pts | 0,304 | 1 | 11/11 (autres 76 %) | 14/19 (autres 66 %) |  |
| front de la figure du pôle | B | 25 | 17 (68 %) | [48 ; 83 %] | 78 % | −10 pts | 0,419 | 1 | 8/11 (autres 85 %) | 9/14 (autres 71 %) |  |
| front de la figure du pôle | C | 14 | 8 (57 %) | [33 ; 79 %] | 78 % | −21 pts | 0,106 | 1 | 6/10 (autres 88 %) | 2/4 (autres 70 %) |  |
| front de la figure du pôle | D | 23 | 19 (83 %) | [63 ; 93 %] | 72 % | +10 pts | 0,413 | 1 | 11/12 (autres 78 %) | 8/11 (autres 68 %) |  |
| front de la maison du pôle | A | 33 | 27 (82 %) | [66 ; 91 %] | 71 % | +11 pts | 0,321 | 1 | 11/14 (autres 83 %) | 16/19 (autres 59 %) |  |
| front de la maison du pôle | B | 19 | 13 (68 %) | [46 ; 85 %] | 77 % | −8 pts | 0,553 | 1 | 10/11 (autres 79 %) | 3/8 (autres 75 %) |  |
| front de la maison du pôle | C | 23 | 15 (65 %) | [45 ; 81 %] | 78 % | −13 pts | 0,267 | 1 | 6/10 (autres 88 %) | 9/13 (autres 69 %) |  |
| front de la maison du pôle | D | 17 | 14 (82 %) | [59 ; 94 %] | 73 % | +9 pts | 0,547 | 1 | 9/9 (autres 77 %) | 5/8 (autres 70 %) |  |

## 3. Ce qui ressort

- **piste** (tous les pôles) : trois autres figures du front : combien en base = 2 → 196 sur 246 ont marqué (80 %, autres 71 %, p = 0,025, Holm 0,923) ; dev 90/113, suivants 106/133.
- **piste** (tous les pôles) : vérification : trois autres figures du front du pôle, combien en base = 0 → 19 sur 34 ont marqué (56 %, autres 76 %, p = 0,013, Holm 0,492) ; dev 8/16, suivants 11/18.
- **piste** (tous les pôles) : vérification : trois autres figures du front du pôle, combien en base = 2 → 189 sur 238 ont marqué (79 %, autres 72 %, p = 0,04, Holm 1) ; dev 90/104, suivants 99/134.

## 4. Pistes posées le 2026-12-11 (registre FRONTS-POLES-PISTES-2026-12-11)

- Posées avant les chiffres des matchs à venir ; jugées seulement sur les matchs joués datés après le 2026-12-11 (les 284 matchs ci-dessus ne comptent pas).
- Une piste est confirmée si au moins 15 pôles ont la valeur, si l'écart va dans le sens annoncé et si son p de Holm (test exact de Fisher, correction sur les trois pistes) est < 0,05 ; sinon elle reste en observation. Confirmée, elle ne change pas le verdict : elle devient une règle à proposer au propriétaire, jugée selon validation/PROTOCOLE.md.
- Matchs joués après le 2026-12-11 : 0 pour l'instant.

| piste | lecture | sens annoncé | pôles | marquent | autres pôles | p | p de Holm | verdict |
|---|---|---|---:|---:|---:|---:|---:|---|
| P1 | trois autres figures du front : combien en base = 2 | marque plus | 0 | 0 (—) | — | — | — | à juger (moins de 15 pôles) |
| P2 | vérification : trois autres figures du front du pôle, combien en base = 0 | marque moins | 0 | 0 (—) | — | — | — | à juger (moins de 15 pôles) |
| P3 | vérification : trois autres figures du front du pôle, combien en base = 2 | marque plus | 0 | 0 (—) | — | — | — | à juger (moins de 15 pôles) |
