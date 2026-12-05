# Étude : la victoire assurée (2026-12-05)

Propriétaire : « D'après tout ce qu'on a étudié, fouille pour mettre un ou des cas de victoire assurée sans contestation. »

- **Outil :** `node outils/victoire_assuree.js` donne le bilan par cas et par lot, avec le détail des matchs. Avec `--detail`, il montre aussi les matchs des pistes voisines.
- **Matchs :** les 282 matchs joués (S13). Le moteur y annonce 220 victoires :
  - 102 sur les 126 premiers matchs (lot « dev ») ;
  - 64 sur les matchs jamais vus (lot « jv ») ;
  - 54 sur les matchs joués après le dernier réglage des règles, le 2026-11-29 (lot « nouveau »).
- **Chiffres du moteur :** `ASSUREE_OBS`, tenus à jour par `outils/constantes.js`.

## 1. Réponse

- **Aucune victoire n'est sûre à 100 %** sur les matchs joués.
- **Deux cas s'en approchent.** Ensemble, ils donnent 29 victoires sur 31, et le vainqueur annoncé n'a perdu qu'une fois.
  - 126 premiers et jamais vus : 25 sur 25.
  - Matchs joués après le dernier réglage : 4 sur 6.
- **Ils sont intégrés comme qualificatif « victoire assurée »** : la décision 1N2 ne change pas, la page affiche le badge et le bilan.

| | Victoires justes | Ne perd pas | 126 premiers | Jamais vus | Après réglage |
|---|---|---|---|---|---|
| Cas « appuyee » | 12 sur 13 | 13 | 6/6 | 4/4 | 2/3 |
| Cas « attaque » | 17 sur 18 | 17 | 9/9 | 6/6 | 2/3 |
| **Victoire assurée (les deux cas)** | **29 sur 31** | **30** | 15/15 | 10/10 | 4/6 |
| Autres victoires annoncées | 108 sur 189 | 146 | 59/87 | 29/54 | 20/48 |

Sur les 65 536 thèmes, 6 218 reçoivent le qualificatif (2 444 « appuyee », 3 774 « attaque »), soit une victoire annoncée sur huit environ (48 612 victoires annoncées).

## 2. Les deux cas

### Cas « appuyee » : Populus en M15, et aucun dérivé n'annonce le perdant

- **Condition :**
  - la victoire est appuyée par Populus en M15 (les témoins M13 et M14 sont identiques) ;
  - aucun thème de la chaîne des dérivés (D1 … Dn, jusqu'à la boucle finale) n'annonce le perdant. Chaque dérivé est lu avec le verdict complet du moteur.
- **Bilan :** 12 victoires sur 13. Le vainqueur annoncé n'a jamais perdu.
- **Le seul écart :** Brentford – Arsenal 1-1 (R7 annoncé ; lot après réglage).
- **Exemple :** Liverpool – Manchester City 6-2 (12-14-10-15). Aucun des 4 thèmes dérivés n'annonce R7.
- **Ce qu'apporte le filtre des dérivés :** avec Populus en M15 mais un dérivé qui annonce le perdant, la victoire tient 10 fois sur 13, avec une défaite (Potosí – Bolívar 1-3).

### Cas « attaque » : victoire nette du pôle attaqué

- **Condition :**
  - R1 et R7 sont dans des boucles différentes (duel de type 3) ;
  - le front du perdant attaque celui du vainqueur (le front k attaque k + 3) ;
  - la victoire est nette : indice de convergence à 2 ou plus du côté du vainqueur, et au moins un arrêt.
- **Bilan :** 17 victoires sur 18.
- **Le seul écart :** Bahia – Atlético-MG 2-1 (R7 annoncé ; lot après réglage). C'est la seule défaite des deux cas.
- **Exemple :** Celta Vigo – Villarreal 1-2 (9-4-1-11).
- **Les deux conditions comptent :**
  - pôle attaqué annoncé vainqueur, mais victoire pas nette : 11 sur 19 ;
  - victoire nette, mais le vainqueur n'est pas le pôle attaqué : 29 sur 43.

### Les deux cas ensemble

- **Aucun recouvrement :** aucun match joué n'est dans les deux cas. Si un thème l'est, c'est le cas « appuyee » qui est nommé.
- **Par pôle :**
  - vainqueur annoncé R1 (domicile) : 20 sur 20 ;
  - vainqueur annoncé R7 (extérieur) : 9 sur 11. Les deux écarts sont des victoires annoncées à l'extérieur, toutes deux sur le lot après réglage.
- **Avec le badge « ⚠ Contredite (vérification) » :** il arrive qu'une victoire assurée soit aussi contredite par le thème de vérification, par exemple Celta Vigo – Villarreal. Sur les matchs joués, une victoire assurée contredite a tenu 10 fois sur 10 (cas « appuyee » 1/1, cas « attaque » 9/9). Le texte du qualificatif le dit dans ce cas.

## 3. Méthode

1. **Les signaux étudiés jusqu'ici, sur chaque victoire annoncée :**
   - les qualificatifs (nette, confirmée, contredite, appuyée) et l'étape qui décide ;
   - la vérification et son cycle, l'indice de convergence ;
   - le marquage des deux pôles, « deux marquent », le nombre de buts ;
   - le duel des fronts (type, attaquant) et les migrations des pôles ;
   - la chaîne des dérivés (longueur de la boucle) et le thème somme ;
   - la fiabilité, le penalty, le rouge, la phase du noyau Terre, Populus en M16.
2. **L'unanimité.** On a regardé si la victoire est plus sûre quand tout le moteur dit la même chose.

   | Test d'unanimité | Victoires justes | 126 premiers | Jamais vus | Après réglage |
   |---|---|---|---|---|
   | Toutes les victoires annoncées | 137 sur 220 | 74/102 | 39/64 | 24/54 |
   | Toutes les étapes du moteur disent le même vainqueur | 96 sur 154 | 51/71 | 30/50 | 15/33 |
   | Tous les dérivés annoncent le même vainqueur | 28 sur 38 | 17/17 | 7/10 | 4/11 |
   | Toute la boucle finale annonce le même vainqueur | 45 sur 72 | 25/33 | 12/19 | 8/20 |
   | Le thème somme annonce le même vainqueur | 35 sur 62 | 20/30 | 9/18 | 6/14 |
   | Étapes et dérivés unanimes | 25 sur 32 | 14/14 | 7/9 | 4/9 |

   L'unanimité des dérivés est parfaite sur les 126 premiers (17 sur 17), mais elle tombe à 4 sur 11 sur les matchs joués après le dernier réglage. Le lot après réglage affaiblit tous les signaux. On n'a donc gardé que des cas qui tiennent aussi hors des 126 premiers.
3. **La recherche systématique.** 100 conditions et toutes leurs paires ont été testées.
   - Aucune ne donne 100 %.
   - 6 paires tiennent au moins à 80 % dans chacun des trois lots. La meilleure fait 18 sur 20 (victoire appuyée et pôle vainqueur qui migre).
   - Les deux cas retenus font mieux au total : 29 sur 31, sans aucune défaite sur les 126 premiers et les jamais vus. Sur le lot après réglage, chacun fait 2 sur 3.
4. **Le choix.** On a retenu les cas avec le moins d'échecs, qui ne se recouvrent pas et qui s'expliquent par les règles déjà étudiées : Populus en M15 et la chaîne des dérivés, le duel des fronts et la victoire nette.

## 4. À suivre (non intégré)

- **L'étape m1m10.** Quand elle décide, la victoire tient 11 fois sur 13 et le vainqueur annoncé n'a jamais perdu.
  - Elle annonce toujours R1 (le domicile).
  - Ses deux écarts sont des nuls hors des 126 premiers : Sunderland – Jagiellonia 1-1 et Mallorca – Castellón 0-0.
  - Avec les deux cas : 39 sur 43.
  - Elle n'est pas intégrée : c'est une étape qui décide, pas un qualificatif, et elle a moins de recul hors des 126 premiers (jamais vus 4/5, après réglage 2/3).
- **Le bilan sera remesuré à chaque score saisi.** Les deux écarts actuels sont sur le lot après réglage, et les deux sur des victoires annoncées à l'extérieur. Si d'autres écarts de ce genre arrivent, le cas « attaque » devra être revu pour R7.

## 5. Intégration

- **Moteur :** `V.decision.assuree = { cas, derives, texte }`.
  - Le calcul est fait sur le thème principal seulement.
  - Les verdicts des dérivés sont calculés sans qualificatif « assurée ». Depuis que la victoire assurée garde la victoire contre l'axe angulaire, ils sont lus par niveaux (`ASSUREE_NIVEAU`, voir la fin).
  - Le texte s'ajoute à l'explication de la victoire, et l'étape « assuree » (qualificatif) à la trace. Elle ne pose jamais la décision.
- **koun.html :** badge vert « ✔ Assurée » à côté du verdict, avec le texte du moteur en infobulle.
- **Fichier 1 :** le libellé du panneau Koun se termine par « · assurée ».
- **Surveillant 1.4.2 :** il connaît l'étape « assuree » et vérifie que la page l'affiche (S10).
- **Contrôles :**
  - `node outils/verifier_tout.js` recalcule les deux cas sans le code du moteur, sur les 65 536 thèmes : 0 écart ;
  - `node outils/verifier_affichage.js` vérifie le badge, et `node outils/verifier_millions_surveillant.js` le libellé : 0 écart ;
  - `node outils/constantes.js` : 32 chiffres à jour.

## Suite (2026-12-05) : après l'axe angulaire du thème des filles

- **Blackburn – Charlton 1-0** (cas « attaque ») est dans un cas de l'axe angulaire : le moteur annonçait l'égalité. Les deux cas faisaient 28 victoires sur 30 (cas « attaque » : 16 sur 17). Voir la section suivante.
- **Les matchs du 28/11 au 4/12** ont servi à ce réglage : ils ne comptent plus comme matchs joués après le dernier réglage.

## Suite (2026-12-05) : la victoire assurée garde la victoire contre l'axe angulaire

Propriétaire : « Ok vas » (à la proposition : « la victoire assurée peut aussi protéger la victoire contre l'axe : Blackburn redeviendrait juste »).

- **La règle :** dans un cas de l'axe angulaire, une victoire assurée reste une victoire, comme celles que la règle A, les pôles identiques ou le départage du même front gardent.
- **Matchs joués :**
  - Blackburn – Charlton 1-0 reste une victoire de R1 : verdicts justes 175 → 176 ;
  - les deux cas font de nouveau 29 victoires sur 31 (cas « attaque » : 17 sur 18) ;
  - ce réglage est fait sur les mêmes matchs ; il ne prouve rien de neuf.
- **Sur les 65 536 thèmes :** l'axe angulaire change 2 850 victoires en égalité ; la victoire assurée en garde 373 (77 cas « appuyée », 296 cas « attaque »).
- **Les thèmes dérivés, lus par niveaux** (`ASSUREE_NIVEAU`, `ASSUREE_PROFONDEUR = 2` dans `moteur4/moteur.js`) :
  - le cas « appuyée » lit les verdicts des dérivés, et ces verdicts peuvent maintenant dépendre de leur propre victoire assurée ;
  - avec un seul niveau, 6 thèmes se disaient assurés (« aucun dérivé n'annonce le perdant ») alors qu'un dérivé affiché annonçait le perdant (exemple : 2-8-3-8, dont le 2e dérivé 2-11-12-7 annonce R7) ;
  - lus sur deux niveaux, les résultats 1N2 sont les mêmes aux niveaux 1, 2 et 3 sur les 65 536 thèmes, et le qualificatif « assurée » aux niveaux 2 et 3 : plus aucune contradiction (`node outils/verifier_tout.js`).
- **Surveillant 1.5.1 :** S22 est respectée quand la victoire assurée garde la victoire ; les autres garde-fous restent à trancher (1 318 → 1 182 thèmes).

