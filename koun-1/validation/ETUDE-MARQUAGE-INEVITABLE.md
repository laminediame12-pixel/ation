# Marquage inévitable d'un pôle, cherché dans l'onglet ÉTUDE (2026-12-11)

Propriétaire : « Maintenant passe dans la fenêtre étude, fouille dedans pour renforcer le marquage inévitable d'un pôle, tout en te référant dans l'archive pour celle qui marque ».

Outil : `node outils/marquage_inevitable.js --ecrire`. Étude seulement : le verdict et les annonces de marquage ne changent pas. Matchs joués (S13) : 284, soit 568 pôles. Un pôle marque quand son équipe a marqué au moins un but (R1 = équipe 1, R7 = équipe 2).

- **Part des pôles qui marquent :** 426 sur 568 (75 %) ; R1 229 sur 284 (81 %), R7 197 sur 284 (69 %).
- **Règle posée avant les chiffres :** une lecture donne un marquage inévitable si le pôle marque au moins 9 fois sur 10 sur le lot dev (au moins 15 pôles) et au moins 9 fois sur 10 sur les matchs joués ensuite (jv, nouveau, après ; au moins 15 pôles). C'est la définition des actions inévitables de l'archive (`outils/liste_archive.js`).

## 1. Ce que le moteur dit déjà

| Annonce du moteur | dev | matchs suivants | Tous |
|---|---|---|---|
| le moteur annonce « marque » | 175 sur 223 (78 %) | 207 sur 274 (76 %) | 382 sur 497 (77 %) |
| marque imposé par la victoire | 17 sur 18 (94 %) | 18 sur 22 (82 %) | 35 sur 40 (88 %) |
| M3+M7+M11 désigne le pôle seul | 58 sur 63 (92 %) | 53 sur 68 (78 %) | 111 sur 131 (85 %) |
| victoire du pôle annoncée | 92 sur 102 (90 %) | 100 sur 118 (85 %) | 192 sur 220 (87 %) |
| M3+M7+M11 désigne le pôle seul et le moteur annonce « marque » (action inévitable de l'archive jusqu'au 28/11) | 52 sur 55 (95 %) | 48 sur 61 (79 %) | 100 sur 116 (86 %) |

Aucune de ces annonces de marquage n'atteint 9 sur 10 sur les deux parties.

Le verdict qualifie aussi la victoire. Lus pour le vainqueur annoncé (un vainqueur dont la victoire tient a forcément marqué) :

| Vainqueur annoncé | dev | matchs suivants | Tous | 9 sur 10 sur les deux parties | Hasard parmi les 220 vainqueurs annoncés |
|---|---|---|---|---|---|
| vainqueur annoncé, toutes victoires | 92 sur 102 (90 %) | 100 sur 118 (85 %) | 192 sur 220 (87 %) | non | — |
| vainqueur d'une victoire nette | 25 sur 26 (96 %) | 32 sur 34 (94 %) | 57 sur 60 (95 %) | **oui** | p = 0,024 |
| vainqueur d'une victoire appuyée (Populus en M15) | 13 sur 13 (100 %) | 15 sur 16 (94 %) | 28 sur 29 (97 %) | non | p = 0,085 |
| vainqueur d'une victoire assurée | 15 sur 15 (100 %) | 17 sur 18 (94 %) | 32 sur 33 (97 %) | **oui** | p = 0,051 |
| vainqueur d'une victoire appuyée ou assurée | 22 sur 22 (100 %) | 24 sur 25 (96 %) | 46 sur 47 (98 %) | **oui** | p = 0,007 |
| vainqueur d'une victoire nette, appuyée ou assurée | 34 sur 35 (97 %) | 41 sur 44 (93 %) | 75 sur 79 (95 %) | **oui** | p = 0,007 |
| vainqueur des autres victoires (ni nette, ni appuyée, ni assurée) | 58 sur 67 (87 %) | 59 sur 74 (80 %) | 117 sur 141 (83 %) | non | — |

Hasard : probabilité que le même nombre de vainqueurs, pris au hasard parmi les 220 vainqueurs annoncés (dont 28 n'ont pas marqué), compte aussi peu d'équipes sans but (loi hypergéométrique ; 5 qualificatifs essayés, emboîtés).

Par lot, le vainqueur d'une victoire nette, appuyée ou assurée :

| Lot | Pôles | Ont marqué |
|---|---|---|
| dev (126 premiers matchs) | 35 | 34 sur 35 (97 %) |
| jamais vus (26/11 au 28/11) | 26 | 24 sur 26 (92 %) |
| nouveau (joués du 28/11 au 4/12, et un score donné le 6/12) | 17 | 16 sur 17 (94 %) |
| après (score arrivé après le dernier changement des règles, 11/12) | 1 | 1 sur 1 (100 %) |

D'où viennent ces qualificatifs :

- **Victoire nette :** score de victoire d'au moins 2 dans le sens de la décision et au moins un arrêt, jamais sur une égalité. Définie le 2026-11-25, avant les matchs jamais vus ; les règles de la décision ont changé depuis.
- **Victoire appuyée :** Populus en M15 (les témoins M13 et M14 sont identiques). Proposée le 2026-12-05, trouvée sur les trois lots joués alors (dev, jamais vus, nouveau).
- **Victoire assurée :** ses deux cas, la victoire appuyée sans thème dérivé qui annonce le perdant, et la victoire nette du pôle attaqué. Posée le 2026-12-05, trouvée sur les lots dev et jamais vus.
- Seule la victoire nette a été posée avant les matchs suivants ; pour l'appuyée et l'assurée, les deux parties montrent que le marquage tient partout, sans épreuve à l'aveugle.

## 2. Les lectures de l'onglet ÉTUDE

Lectures posées avant les chiffres, d'après les sous-onglets : Fonctions des maisons 144, Fixe × mobile 52, Fronts 9, Rotation 3, Lecture complète 24, Boucles et canaux 3, Gros écarts et carré royal 3, Équilibre et filiation 3 (241 lectures). Chaque valeur d'une lecture est essayée seule, puis avec chacun des signaux du § 1 et avec le côté R1 : 3384 conditions.

## 3. Trouvées sur le lot dev, jugées sur les matchs suivants

Pour chaque famille, les conditions qui tiennent sur le lot dev seul au moins 9 fois sur 10 et au moins 5 points au-dessus de la part de leur famille sur dev (au moins 15 pôles), puis celles d'entre elles qui tiennent encore au moins 9 fois sur 10 sur les matchs suivants (au moins 15 pôles), qui n'ont pas servi à les choisir. Le hasard redistribue les marquages entre pôles du même lot, du même côté et de même signal du moteur (200 tirages) : il dit combien de conditions tiendraient sans lecture de l'onglet ÉTUDE.

| Famille | Part de la famille sur dev | Seuil sur dev | Trouvées sur dev | Tiennent 9 sur 10 ensuite | Hasard : tiennent en moyenne | tirages qui en donnent autant ou plus |
|---|---|---|---|---|---|---|
| lecture seule | 194 sur 252 (77 %) | 90 % | 3 | 0 | 0,1 | 200 sur 200 |
| avec « le moteur annonce « marque » » | 175 sur 223 (78 %) | 90 % | 7 | 1 | 0,2 | 35 sur 200 |
| avec « marque imposé par la victoire » | 17 sur 18 (94 %) | 99 % | 5 | 0 | 0,0 | 200 sur 200 |
| avec « M3+M7+M11 désigne le pôle seul » | 58 sur 63 (92 %) | 97 % | 32 | 0 | 1,0 | 200 sur 200 |
| avec « victoire du pôle annoncée » | 92 sur 102 (90 %) | 95 % | 34 | 4 | 5,0 | 134 sur 200 |
| avec « côté R1 (domicile) » | 104 sur 126 (83 %) | 90 % | 18 | 0 | 0,3 | 200 sur 200 |

## 4. Les conditions qui tiennent 9 fois sur 10 sur les deux parties

Une condition qui retient exactement les mêmes pôles qu'une autre n'est pas répétée. Le hasard est tiré comme au § 3.

| Famille | Conditions | Hasard : en moyenne | 95 % des tirages | tirages qui en donnent autant ou plus |
|---|---|---|---|---|
| lecture seule | 0 | 0,1 | 1 ou moins | 200 sur 200 |
| avec « le moteur annonce « marque » » | 1 | 0,2 | 1 ou moins | 35 sur 200 |
| avec « marque imposé par la victoire » | 0 | 0,3 | 1 ou moins | 200 sur 200 |
| avec « M3+M7+M11 désigne le pôle seul » | 4 | 6,6 | 11 ou moins | 171 sur 200 |
| avec « victoire du pôle annoncée » | 17 | 23,3 | 34 ou moins | 177 sur 200 |
| avec « côté R1 (domicile) » | 0 | 0,3 | 2 ou moins | 200 sur 200 |

| Condition | Avec | dev | matchs suivants | Tous |
|---|---|---|---|---|
| cadre mobile · qui domine la fonction « rythme » (actifs) : l'adversaire | victoire du pôle annoncée | 36 sur 37 (97 %) | 39 sur 40 (98 %) | 75 sur 77 (97 %) |
| lecture B · rythme de son équipe (Mpôle + 2) · accord avec la figure de repos : 0-1 | M3+M7+M11 désigne le pôle seul | 21 sur 22 (95 %) | 17 sur 18 (94 %) | 38 sur 40 (95 %) |
| cadre mobile · qui domine la fonction « équipe » (actifs) : égalité | victoire du pôle annoncée | 28 sur 30 (93 %) | 22 sur 23 (96 %) | 50 sur 53 (94 %) |
| lecture B · défense de son équipe (Mpôle + 3) · actifs de la base : 2 | victoire du pôle annoncée | 43 sur 45 (96 %) | 38 sur 41 (93 %) | 81 sur 86 (94 %) |
| lecture A · équipe de son équipe (M1/M7) · actifs de la base : 0-1 | victoire du pôle annoncée | 24 sur 25 (96 %) | 24 sur 26 (92 %) | 48 sur 51 (94 %) |
| cadre mobile · qui domine la fonction « équipe » (actifs) : égalité | M3+M7+M11 désigne le pôle seul | 16 sur 17 (94 %) | 16 sur 17 (94 %) | 32 sur 34 (94 %) |
| lecture B · défense adverse (Mpôle + k adverse) · accord avec la figure de repos : 3-4 | victoire du pôle annoncée | 35 sur 37 (95 %) | 27 sur 29 (93 %) | 62 sur 66 (94 %) |
| lecture A · rythme de son équipe (M3/M9) · figure chez elle : oui | le moteur annonce « marque » | 16 sur 17 (94 %) | 15 sur 16 (94 %) | 31 sur 33 (94 %) |
| cadre mobile · le juge (R15) favorise : égalité | victoire du pôle annoncée | 20 sur 22 (91 %) | 24 sur 25 (96 %) | 44 sur 47 (94 %) |
| lecture B · équipe de son équipe (Mpôle + 0) · figure chez elle : oui | victoire du pôle annoncée | 19 sur 21 (90 %) | 21 sur 22 (95 %) | 40 sur 43 (93 %) |
| lecture A · rythme de son équipe (M3/M9) · actifs de la base : 3-4 | victoire du pôle annoncée | 28 sur 29 (97 %) | 37 sur 41 (90 %) | 65 sur 70 (93 %) |
| colonne du front de sa maison · Terre active en base : 3-4 | victoire du pôle annoncée | 26 sur 28 (93 %) | 25 sur 27 (93 %) | 51 sur 55 (93 %) |
| cadre mobile · qui domine la fonction « incidents » (actifs) : le pôle | victoire du pôle annoncée | 30 sur 32 (94 %) | 31 sur 34 (91 %) | 61 sur 66 (92 %) |
| lecture B · ressources de son équipe (Mpôle + 1) · actifs de la base : 3-4 | victoire du pôle annoncée | 31 sur 34 (91 %) | 42 sur 45 (93 %) | 73 sur 79 (92 %) |
| lecture B · incidents de son équipe (Mpôle + 5) · Terre de la base : actif | victoire du pôle annoncée | 57 sur 61 (93 %) | 49 sur 54 (91 %) | 106 sur 115 (92 %) |
| lecture A · rythme de son équipe (M3/M9) · accord avec la figure de repos : 2 | victoire du pôle annoncée | 34 sur 37 (92 %) | 35 sur 38 (92 %) | 69 sur 75 (92 %) |
| lecture B · rythme de son équipe (Mpôle + 2) · Eau de la résultante : ouverte | M3+M7+M11 désigne le pôle seul | 27 sur 30 (90 %) | 28 sur 30 (93 %) | 55 sur 60 (92 %) |
| lecture B · incidents de son équipe (Mpôle + 5) · Air de la base : actif | M3+M7+M11 désigne le pôle seul | 23 sur 25 (92 %) | 31 sur 34 (91 %) | 54 sur 59 (92 %) |
| cadre mobile · qui domine la fonction « ressources » (actifs) : le pôle | victoire du pôle annoncée | 34 sur 37 (92 %) | 41 sur 45 (91 %) | 75 sur 82 (91 %) |
| lecture A · incidents de son équipe (M6/M12) · accord avec la figure de repos : 0-1 | victoire du pôle annoncée | 30 sur 33 (91 %) | 36 sur 40 (90 %) | 66 sur 73 (90 %) |
| colonne du front de sa figure · Terre saturée en résultante : 3-4 | victoire du pôle annoncée | 38 sur 42 (90 %) | 37 sur 41 (90 %) | 75 sur 83 (90 %) |
| lecture B · défense de son équipe (Mpôle + 3) · Eau de la résultante : ouverte | victoire du pôle annoncée | 38 sur 42 (90 %) | 45 sur 50 (90 %) | 83 sur 92 (90 %) |

## 5. Dans l'archive : l'équipe qui marque

Le vainqueur d'une victoire nette, appuyée ou assurée a marqué 75 fois sur 79 (95 %). Match par match, dans l'ordre de l'archive :

| Match | Lot | Score | Pôle | Équipe | Victoire | A marqué |
|---|---|---|---|---|---|---|
| 8-5-11-7 | dev | 7-0 | R1 | équipe 1 | nette, assurée | ✓ 7 |
| 5-14-6-14 | dev | 3-1 | R1 | équipe 1 | appuyée | ✓ 3 |
| 2026-02-22 · 4-1-6-7 · Los Angeles–Inter Miami | dev | 3-0 | R1 | Los Angeles | nette | ✓ 3 |
| 9-11-8-7 · Allemagne–Pays Bas | dev | 5-0 | R1 | Allemagne | nette | ✓ 5 |
| 1-7-3-4 · Belgique–Italie | dev | 4-1 | R1 | Belgique | nette | ✓ 4 |
| 12-10-3-2 · Roma–Bayern Munich | dev | 3-5 | R7 | Bayern Munich | nette, assurée | ✓ 5 |
| 12-14-10-15 · Liverpool–Manchester City | dev | 6-2 | R1 | Liverpool | nette, appuyée, assurée | ✓ 6 |
| 2026-02-27 · 6-8-8-11 · Al Hazem–Al Ettifaq | dev | 3-1 | R1 | Al Hazem | nette, assurée | ✓ 3 |
| 2026-02-23 · 10-2-12-3 · Potosí–Bolívar | dev | 1-3 | R1 | Potosí | appuyée | ✓ 1 |
| 2026-11-20 · 1-3-15-4 · équipes à préciser | dev | 4-2 | R1 | équipe 1 | nette, appuyée, assurée | ✓ 4 |
| 2026-02-18 · 2-12-4-4 · Bayern Munich–Hoffenheim | dev | 5-1 | R1 | Bayern Munich | nette, appuyée | ✓ 5 |
| 2026-02-22 · 3-10-3-1 · Tigres UANL–Pachuca | dev | 1-2 | R1 | Tigres UANL | nette | ✓ 1 |
| 2026-11-20 · 16-1-8-14 · Troyes–Le Havre | dev | 3-1 | R1 | Troyes | nette, appuyée | ✓ 3 |
| 2026-11-20 · 5-3-16-11 · Orlando City–Cincinnati | dev | 1-3 | R7 | Cincinnati | nette | ✓ 3 |
| 1-2-6-15 · équipes à préciser | dev | 5-0 | R1 | équipe 1 | nette | ✓ 5 |
| 2026-11-21 · 16-7-12-8 · Dundee–Hearts | dev | 0-8 | R7 | Hearts | nette, assurée | ✓ 8 |
| 2026-11-20 · 8-7-8-14 · Athletic–Espanyol | dev | 0-1 | R7 | Espanyol | appuyée | ✓ 1 |
| 2026-11-20 · 9-10-5-1 · Cercle Bruges–Westerlo | dev | 1-0 | R1 | Cercle Bruges | nette | ✓ 1 |
| 2026-11-21 · 3-11-13-1 · Bournemouth–Nottingham Forest | dev | 2-0 | R1 | Bournemouth | nette | ✓ 2 |
| 2026-11-21 · 3-10-10-12 · Chelsea–Leeds | dev | 1-4 | R7 | Leeds | nette, assurée | ✓ 4 |
| 2026-11-21 · 3-15-10-4 · Coventry–Crystal Palace | dev | 3-2 | R1 | Coventry | appuyée | ✓ 3 |
| 2026-11-21 · 14-12-3-16 · Stoke–Birmingham | dev | 1-0 | R1 | Stoke | nette | ✓ 1 |
| 2026-11-21 · 16-2-15-10 · Middlesbrough–Bristol City | dev | 2-0 | R1 | Middlesbrough | appuyée, assurée | ✓ 2 |
| 2026-11-21 · 1-9-4-15 · Sheffield United–Watford | dev | 4-0 | R1 | Sheffield United | nette | ✓ 4 |
| 2026-11-21 · 15-8-4-15 · Celtic–St Mirren | dev | 4-1 | R1 | Celtic | nette, assurée | ✓ 4 |
| 2026-11-21 · 12-4-16-12 · Alavés–Deportivo | dev | 3-1 | R1 | Alavés | nette, assurée | ✓ 3 |
| 2026-11-21 · 11-4-1-13 · Rayo Vallecano–Valencia | dev | 0-1 | R7 | Valencia | appuyée, assurée | ✓ 1 |
| 2026-11-21 · 10-7-7-13 · Lazio–Lecce | dev | 3-0 | R1 | Lazio | appuyée, assurée | ✓ 3 |
| 2026-02-22 · 8-7-5-9 · Orlando City–New York Red Bulls | dev | 1-2 | R7 | New York Red Bulls | nette, assurée | ✓ 2 |
| 4-10-7-9 · Kilmarnock – Aberdeen | dev | 2-4 | R7 | Aberdeen | nette | ✓ 4 |
| 3-8-10-4 · Monaco – Auxerre | dev | 1-1 | R1 | Monaco | appuyée | ✓ 1 |
| 11-16-12-9 · Racing – Real Sociedad | dev | 3-2 | R1 | Racing | nette, assurée | ✓ 3 |
| 2-2-5-9 · Augsburg – Mainz | dev | 3-1 | R1 | Augsburg | nette | ✓ 3 |
| 6-5-15-8 · Werder Brême – Hambourg | dev | 4-0 | R1 | Werder Brême | appuyée, assurée | ✓ 4 |
| 2026-11-25 · 1-15-11-8 · Shakhtar Donetsk – Fenerbahçe | dev | 0-1 | R1 | Shakhtar Donetsk | nette | **✗ 0** |
| 2026-11-26 · 7-1-4-7 · Celta Vigo – Bournemouth | jamais vus | 1-2 | R7 | Bournemouth | appuyée | ✓ 2 |
| 2026-11-26 · 16-3-6-2 · Marseille – Levski Sofia | jamais vus | 1-0 | R1 | Marseille | appuyée, assurée | ✓ 1 |
| 2026-11-26 · 5-10-4-11 · Hoffenheim – Sturm Graz | jamais vus | 3-1 | R1 | Hoffenheim | nette, appuyée | ✓ 3 |
| 2026-11-26 · 1-2-4-11 · Juventus – Omonia | jamais vus | 4-1 | R1 | Juventus | nette | ✓ 4 |
| 2026-11-26 · 11-11-15-1 · OFI Crète – Anderlecht | jamais vus | 1-3 | R7 | Anderlecht | nette | ✓ 3 |
| 2026-11-26 · 13-1-2-3 · Al Fateh – Al Riyadh | jamais vus | 1-0 | R1 | Al Fateh | nette, assurée | ✓ 1 |
| 2026-11-26 · 1-8-3-4 · Al Faisaly – Al Diriyah | jamais vus | 2-2 | R1 | Al Faisaly | nette | ✓ 2 |
| 2026-11-27 · 4-6-2-2 · Nottingham Forest – Chelsea | jamais vus | 3-2 | R1 | Nottingham Forest | nette | ✓ 3 |
| 2026-11-27 · 12-9-8-11 · Southampton – Middlesbrough | jamais vus | 2-0 | R1 | Southampton | nette, assurée | ✓ 2 |
| 2026-11-27 · 9-1-13-1 · Levante – Racing Santander | jamais vus | 1-3 | R7 | Racing Santander | nette, assurée | ✓ 3 |
| 2026-11-27 · 8-7-16-2 · Leganés – Sabadell | jamais vus | 0-0 | R7 | Sabadell | appuyée, assurée | **✗ 0** |
| 2026-11-27 · 1-1-6-1 · Marítimo – Nacional | jamais vus | 1-2 | R1 | Marítimo | nette | ✓ 1 |
| 2026-11-27 · 5-4-1-16 · Al Ittihad – NEOM | jamais vus | 1-0 | R1 | Al Ittihad | nette | ✓ 1 |
| 2026-11-28 · 5-12-1-16 · Ipswich – Aston Villa | jamais vus | 2-2 | R1 | Ipswich | nette | ✓ 2 |
| 2026-11-28 · 3-8-10-1 · Blackburn – Charlton | jamais vus | 1-0 | R1 | Blackburn | nette, assurée | ✓ 1 |
| 2026-11-28 · 9-8-3-1 · Millwall – Burnley | jamais vus | 0-1 | R7 | Burnley | appuyée | ✓ 1 |
| 2026-11-28 · 8-7-2-4 · West Bromwich – Bristol City | jamais vus | 1-0 | R1 | West Bromwich | appuyée, assurée | ✓ 1 |
| 2026-11-28 · 15-1-5-8 · Birmingham – Bolton | jamais vus | 2-4 | R7 | Bolton | nette, assurée | ✓ 4 |
| 2026-11-28 · 1-12-10-13 · Frosinone – Parma | jamais vus | 3-0 | R1 | Frosinone | nette, appuyée, assurée | ✓ 3 |
| 2026-11-28 · 3-6-2-3 · Westerlo – La Louvière | jamais vus | 0-2 | R7 | La Louvière | nette, assurée | ✓ 2 |
| 2026-11-28 · 5-8-13-12 · Charleroi – Beveren | jamais vus | 0-0 | R1 | Charleroi | nette | **✗ 0** |
| 2026-11-28 · 1-7-4-12 · PSV – Go Ahead Eagles | jamais vus | 4-0 | R1 | PSV | nette | ✓ 4 |
| 2026-11-28 · 2-12-15-4 · Al Ahli – Al Taawoun | jamais vus | 3-1 | R1 | Al Ahli | nette | ✓ 3 |
| 2026-11-28 · 14-7-13-13 · Columbus – Inter Miami | jamais vus | 1-0 | R1 | Columbus | appuyée | ✓ 1 |
| 2026-11-28 · 2-1-4-10 · Charlotte – Chicago | jamais vus | 2-1 | R1 | Charlotte | nette, appuyée, assurée | ✓ 2 |
| 2026-11-28 · 3-9-15-8 · Philadelphie – New England | jamais vus | 1-0 | R1 | Philadelphie | nette | ✓ 1 |
| 2026-11-29 · 9-4-1-11 · Celta Vigo – Villarreal | nouveau | 1-2 | R7 | Villarreal | nette, assurée | ✓ 2 |
| 2026-11-29 · 1-16-5-3 · Cádiz – Córdoba | nouveau | 1-3 | R1 | Cádiz | nette | ✓ 1 |
| 2026-11-28 · 13-7-2-1 · Albacete – Tenerife | nouveau | 4-0 | R1 | Albacete | nette, appuyée, assurée | ✓ 4 |
| 2026-11-29 · 3-9-7-16 · Roma – Monza | nouveau | 4-0 | R1 | Roma | nette | ✓ 4 |
| 2026-11-29 · 14-6-14-4 · Gil Vicente – Estoril | nouveau | 4-1 | R1 | Gil Vicente | nette | ✓ 4 |
| 2026-12-02 · 5-16-5-7 · Chelsea – Crystal Palace | nouveau | 2-1 | R1 | Chelsea | nette | ✓ 2 |
| 2026-12-02 · 9-4-3-15 · Liverpool – Sunderland | nouveau | 2-1 | R1 | Liverpool | nette, assurée | ✓ 2 |
| 2026-12-02 · 15-7-14-9 · Manchester City – Leeds | nouveau | 2-0 | R1 | Manchester City | appuyée, assurée | ✓ 2 |
| 2026-12-02 · 1-10-15-3 · Bournemouth – Brighton | nouveau | 0-0 | R1 | Bournemouth | nette | **✗ 0** |
| 2026-12-02 · 11-5-15-1 · Brentford – Arsenal | nouveau | 1-1 | R7 | Arsenal | nette, appuyée | ✓ 1 |
| 2026-12-02 · 8-4-15-6 · Newcastle – Manchester United | nouveau | 2-1 | R1 | Newcastle | appuyée, assurée | ✓ 2 |
| 2026-12-02 · 7-14-13-5 · Santos – Botafogo | nouveau | 4-0 | R1 | Santos | appuyée | ✓ 4 |
| 2026-12-02 · 5-13-2-9 · Bragantino – Fluminense | nouveau | 2-1 | R1 | Bragantino | nette | ✓ 2 |
| 2026-12-02 · 6-7-6-4 · Bahia – Atlético-MG | nouveau | 2-1 | R7 | Atlético-MG | nette, assurée | ✓ 1 |
| 2026-12-02 · 1-3-6-13 · Athletico-PR – São Paulo | nouveau | 1-1 | R1 | Athletico-PR | nette | ✓ 1 |
| 2026-12-04 · 9-4-4-8 · Galatasaray – Rizespor | nouveau | 3-2 | R7 | Rizespor | nette | ✓ 2 |
| 11-14-10-8 · équipes et date à préciser (11-14-10-8) | nouveau | 2-1 | R1 | équipe 1 | appuyée | ✓ 2 |
| 2026-12-10 · 9-4-5-15 · Lyon – Union Saint-Gilloise | après | 2-2 | R1 | Lyon | nette, appuyée, assurée | ✓ 2 |

## 6. Conclusion

- **Onglet ÉTUDE :** ses 241 lectures, seules ou avec les annonces du moteur, ne renforcent pas le marquage au-delà du hasard (§ 3 et § 4).
- **Archive :** le marquage inévitable est déjà dans le verdict. Le vainqueur d'une victoire nette, appuyée ou assurée a marqué 34 sur 35 (97 %) sur le lot dev et 41 sur 44 (93 %) sur les matchs suivants, soit au moins 9 fois sur 10 sur les deux parties (hasard parmi les vainqueurs annoncés : p = 0,007).
- La victoire nette, posée avant les matchs suivants, y tient 32 sur 34 (94 %).
- Équipes sans but malgré ce qualificatif : Shakhtar Donetsk (Shakhtar Donetsk – Fenerbahçe, 0-1, victoire nette) ; Sabadell (Leganés – Sabadell, 0-0, victoire appuyée, assurée) ; Charleroi (Charleroi – Beveren, 0-0, victoire nette) ; Bournemouth (Bournemouth – Brighton, 0-0, victoire nette). 3 de ces 4 matchs ont fini 0-0.
- Le marquage du vainqueur suit sa victoire : ce n'est pas une nouvelle règle, c'est le bilan de l'archive pour ces victoires.
- **Réponse du propriétaire (2026-12-11) : « Oui ».** Le moteur affiche « marquage inévitable » dans la fiabilité du marquage de ce vainqueur, avec son bilan sur les matchs joués (`hierarchie` → `fiabilite.inevitable`, chiffres `MARQUE_INEVITABLE_OBS`), en observation ; l'annonce et le verdict ne changent pas.
