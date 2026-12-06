# Les pôles qui ne marquent pas : ce que montrent les thèmes (2026-12-06)

## La demande

Propriétaire, 2026-12-06 : « Les faits sont évidents, palpables et clairs dans les thèmes : il y a des matchs où un pôle ne marque même pas un but. Ces cas
sont des exemples de configurations qui confirment la logique de tout ce qu'on veut construire, un système infaillible. »

## Ce que fait aujourd'hui le moteur

Le marquage du moteur (`marquePole`) annonce « ne marque pas » pour 111 pôles des 282 matchs joués. Parmi eux, 32 n'ont vraiment pas marqué : 29 %, à peine
plus que les 25 % de tous les pôles. Le moteur ne reconnaît donc pas bien les pôles qui ne marquent pas.

## La méthode

L'objectif est de partir des cas réels sans se tromper soi-même. Avec 46 traits et 4 140 paires essayées, une configuration peut tomber juste par hasard sur
quelques matchs.

1. **Exploration** sur les 213 premiers matchs seulement (lots dev et jv : 426 pôles, dont 111 à 0 but, soit 26 %). Chaque trait du thème est pris dans le
   vocabulaire du moteur : blocage, antagoniste, protecteur, front direct, marquage, ancrage, résultantes, canaux Terre, boucles. Pour chaque trait, on
   compte la part des pôles à 0 but.
2. **Règles écrites** à partir de l'exploration, avant de lire les 69 matchs nouveaux.
3. **Évaluation unique** sur les 69 matchs nouveaux (138 pôles, dont 31 à 0 but, soit 22 %).

Outil : `node outils/poles_zero_but.js`. Contrôle des chiffres de cette étude : 0 écart.

## Ce que l'exploration a trouvé (213 premiers matchs)

| Trait du pôle | Pôles à 0 but quand il est là |
|---|---|
| antagoniste reproduit par Populus (règle S4) | 9 sur 18 (50 %) |
| bloqué jusque dans sa propre maison | 9 sur 20 (45 %) |
| aucune autre figure de son front posée en base | 8 sur 20 (40 %) |
| marquage abaissé par un blocage | 10 sur 27 (37 %) |
| bloqué (antagoniste intact, en M16 ou reproduit par Populus) | 31 sur 92 (34 %) |
| pour comparer : tous les pôles | 111 sur 426 (26 %) |

Aucun trait seul ne dépasse 50 %. Parmi les 3 815 paires d'au moins 8 pôles, la meilleure fait 6 sur 8, ce que le hasard donne facilement quand on essaie autant
de paires.

## Les règles écrites avant le test, et le test

| Règle (le pôle ne marque pas) | 213 premiers matchs | 69 nouveaux |
|---|---|---|
| **Z1** : antagoniste reproduit par Populus ET blocage jusque dans sa maison | 3 sur 3 | 0 sur 2 |
| **Z2** : l'un ou l'autre | 15 sur 35 (43 %) | 3 sur 8 (38 %) |
| a : antagoniste reproduit par Populus | 9 sur 18 (50 %) | 2 sur 4 (50 %) |
| b : bloqué jusque dans sa maison | 9 sur 20 (45 %) | 1 sur 6 (17 %) |

- **Z1 est réfutée** comme règle infaillible. Rome, dans cette configuration, a marqué 4 buts contre Monza (4-0), et Dortmund 1 but contre Leverkusen.
- **La branche a tient** : 50 % sur les premiers matchs, 50 % sur les nouveaux. Sur tous les matchs joués, cela fait 11 pôles à 0 but sur 22, deux fois le
  taux habituel. C'est la règle S4 du propriétaire (« Populus en base bloque l'adversaire de la maison où loge Populus »). Le moteur l'affiche déjà, comme
  « marquage fragile » (`MARQUE_FRAGILE_OBS`).
- **La branche b** ne se confirme pas sur les nouveaux : 1 sur 6.

## Le catalogue

`validation/POLES-ZERO-BUT.md` liste les 142 pôles à 0 but des 282 matchs joués, du plus récent au plus ancien. Pour chacun, on y trouve :
- le pôle (figure et maison) et l'adverse ;
- son antagoniste, et où il est posé ;
- ce qui le bloque selon le moteur ;
- le marquage du moteur ;
- l'ancrage de sa boucle.

Le catalogue compare aussi chaque trait chez les pôles à 0 but et chez les pôles qui ont marqué. Chaque trait se trouve des deux côtés : aucune configuration
du moteur n'est présente chez les uns et absente chez les autres.

## La suite

Le propriétaire voit dans ces cas une configuration évidente. Dès qu'il la nomme sur quelques matchs du catalogue, elle sera écrite telle quelle dans le
moteur, avant toute mesure, puis testée sur les matchs qui ne l'ont pas inspirée.

## Fichiers

- `outils/poles_zero_but.js` : exploration, règles Z1 et Z2 et leur test, catalogue (`--ecrire`).
- `validation/POLES-ZERO-BUT.md` : le catalogue.
- `validation/hypotheses.json` : `POLES-ZERO-BUT-2026-12-06`.
