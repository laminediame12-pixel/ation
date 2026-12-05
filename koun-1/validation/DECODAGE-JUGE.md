# Décodage du juge (M15) et des témoins (M13, M14) (2026-12-05)

Propriétaire :

> « Le nul, si tu parviens à comprendre la transformation du juge en ces figures (Via, Populus, Amissio, Aquisitio, Fortuna Major, Fortuna Minor, Conjunctio, Carcer) uniquement. Le pourquoi le juge admet seulement ces 8 figures pour en rejeter 8. Et aussi les témoins M13 et M14 : pourquoi ils arrivent toujours à donner deux figures dont la somme est toujours dans ces 8 figures admises. Décode ça, pas de façon basique. »

Outil : `node outils/juge_decode.js [--theme=m1-m2-m3-m4]`. Toutes les lois ci-dessous sont vérifiées sur les 65 536 thèmes, sans exception. Les chiffres du nul viennent des 282 matchs joués (S13 : `outils/corpus.js`).

## La grille

- **Les quatre mères posent 16 points :** 4 mères × 4 niveaux (Feu, Air, Eau, Terre). Un niveau simple (1 point) vaut 1, un niveau double (2 points) vaut 0.
- **Les filles sont la même grille lue par niveau :** M5 porte le Feu des quatre mères, M6 l'Air, M7 l'Eau, M8 la Terre. Les mères sont les lignes de la grille, les filles ses colonnes.
- **L'addition compare les niveaux :** égaux → double, différents → simple. Populus est le neutre ; une figure ajoutée à elle-même donne Populus.
- **Une figure est paire quand elle a un nombre pair de niveaux simples,** donc 4, 6 ou 8 points. Ce sont exactement les huit figures admises comme juge.
- **Les huit figures rejetées sont impaires,** avec 1 ou 3 niveaux simples, donc 5 ou 7 points : Puer, Puella, Laetitia, Tristitia, Albus, Rubeus, Caput, Cauda Draconis.
- **Pair + pair = pair, impair + impair = pair, pair + impair = impair.**

## 1. Ce que portent les témoins

- **M13 = M1 + M2 + M3 + M4 :** à chaque niveau, M13 est simple quand la fille de ce niveau est impaire. M13 est la signature des quatre filles.
- **M14 = M5 + M6 + M7 + M8 :** au niveau de rang k, M14 est simple quand la mère k est impaire. M14 est la signature des quatre mères.
- **Les deux témoins lisent les mêmes 16 points,** l'un par colonnes, l'autre par lignes. Le nombre de points simples est le même dans les deux lectures.
- **M13 et M14 ont donc toujours la même parité :**
  - tous deux pairs quand les quatre mères ont ensemble un nombre pair de points ;
  - tous deux impairs sinon.
- **Seules 128 paires de témoins sont possibles,** sur 256. Chacune revient 512 fois.

## 2. Pourquoi le juge n'admet que huit figures

- **À chaque niveau, le juge naît des deux témoins par l'un de trois passages :**
  - 2 + 2 → 2 (plein) ;
  - 1 + 2 → 1 (mixte) ;
  - 1 + 1 → 2 (deux points simples deviennent un double ; on note q le nombre de ces niveaux).
- **Les niveaux simples du juge sont les niveaux mixtes.** Comme les deux témoins ont la même parité, ces niveaux vont toujours par nombre pair : 0, 2 ou 4.
- **Le juge a donc 0 niveau simple (Populus), 2 (six figures) ou 4 (Via) :** exactement les huit figures admises. Une figure à 1 ou 3 niveaux simples ne peut jamais être juge.
- **Chaque juge revient 8 192 fois** sur 65 536.

## 3. Ce que le juge mesure vraiment : les croisements des mères et des filles

- **Le juge compare la mère et la fille de même rang :** M1 et M5, M2 et M6, M3 et M7, M4 et M8. Ce sont les paires qui échangent leurs places entre le thème des mères et celui des filles. Un niveau du juge est simple quand la mère et la fille de ce rang n'ont pas la même parité.
- **Les quatre points de la diagonale ne comptent jamais :** le Feu de M1, l'Air de M2, l'Eau de M3, la Terre de M4. Chacun est à la fois dans la mère et dans la fille du même rang. Changer l'un d'eux ne change jamais le juge.
- **Les 12 autres points vont par six croisements :** le point de la mère j au niveau k fait face au point de la mère k au niveau j. Chaque croisement porte une figure de juge à deux niveaux simples :

| Croisement | Figure |
|---|---|
| Air de M1 / Feu de M2 | Fortuna Minor |
| Eau de M1 / Feu de M3 | Amissio |
| Terre de M1 / Feu de M4 | Carcer |
| Eau de M2 / Air de M3 | Conjunctio |
| Terre de M2 / Air de M4 | Aquisitio |
| Terre de M3 / Eau de M4 | Fortuna Major |

- **Le juge est la somme des croisements en désaccord** (les deux points du croisement différents). Sans aucun désaccord, c'est Populus : les mères et les filles sont alors les mêmes.
- **C'est la vraie raison des huit figures :** chaque désaccord touche deux niveaux à la fois. En ajoutant des figures à deux niveaux simples, on n'obtient jamais 1 ou 3 niveaux simples.
- **La transformation du juge :**
  - changer un point d'un croisement fait passer le juge à sa somme avec la figure du croisement ;
  - changer un point de la diagonale ne le change pas ;
  - le juge se déplace donc toujours entre ses huit figures, sans pouvoir en sortir.
- **Les huit juges vont en trois paires de figures opposées,** une pour chaque façon de couper les quatre niveaux en deux paires. Chaque paire fait Via ; Populus et Via ferment l'ensemble :
  - Fortuna Minor et Fortuna Major : le haut (Feu, Air) contre le bas (Eau, Terre) ;
  - Carcer et Conjunctio : le dehors (Feu, Terre) contre le dedans (Air, Eau) ;
  - Amissio et Aquisitio : en alternance (Feu, Eau contre Air, Terre).
- **Chaque front koun a deux juges :** A Via et Fortuna Minor, B Amissio et Carcer, C Conjunctio et Aquisitio, D Fortuna Major et Populus.
- **Deux faits déjà vus s'expliquent :**
  - M15 ne bouge pas du thème des mères au thème des filles : retourner la grille ne change pas ses désaccords ;
  - M10 ne garde son front du principal aux filles que si le juge a l'Eau et la Terre égales : Via, Populus, Fortuna Major ou Fortuna Minor (16 384 thèmes sur 16 384).

## 4. Le thème 9-15-11-16

- **Les quatre mères sont paires :** Fortuna Minor, Aquisitio, Conjunctio, Populus.
- **Les quatre filles sont impaires :** Laetitia, Cauda Draconis, Albus, Rubeus.
- **Les témoins et le juge :** M14 = Populus (aucune mère impaire), M13 = Via (toutes les filles impaires), juge Via.
- **Trois croisements sont en désaccord,** tous autour de M2 : Fortuna Minor + Conjunctio + Aquisitio = Via.
- **Les quatre passages sont mixtes,** donc q = 0. Le juge a 4 points : 4 + 8 − 8.

## 5. Ce que cela dit du nul

### Le juge

| Niveaux simples du juge | Matchs | R1 gagne / nul / R7 gagne | Nuls |
|---|---|---|---|
| 0 (Populus) | 35 | 22 / 6 / 7 | 17 % |
| 2 (les six figures de croisement) | 224 | 99 / 54 / 71 | 24 % |
| **4 (Via)** | **23** | **5 / 10 / 8** | **43 %** |

- **La montée se voit dans chaque lot :** dev 13 → 21 → 44 %, jv 20 → 27 → 33 %, nouveau 20 → 27 → 50 % (tendance sur les 282 matchs : p = 0,033).
- **Hors du signal des filles, elle tient :** 13 → 20 → 31 %.
- **Dans le signal, Via reste en tête :** 71 %, contre 41 % pour les six figures. Populus n'y a que 4 matchs.
- **Lecture :** plus la mère et la fille de même rang s'opposent en parité, plus le nul monte.

### Le passage 1 + 1 → 2

| q (niveaux 1 + 1 → 2) | Matchs | R1 gagne / nul / R7 gagne | Nuls |
|---|---|---|---|
| **0** | **75** | **26 / 29 / 20** | **39 %** |
| 1 | 136 | 60 / 30 / 46 | 22 % |
| 2 | 52 | 29 / 8 / 15 | 15 % |
| 3 ou 4 | 19 | 11 / 3 / 5 | 16 % |

- **q = 0 : 29 nuls sur 75 (39 %),** contre 41 sur 207 (20 %), p = 0,002.
- **Par lot :** dev 36 %, jv 29 %, nouveau 52 %. Sur tous les matchs de chaque lot, il y a 21 %, 26 % et 29 % de nuls.
- **Hors du signal des filles, q = 0 double le nul :** 33 % contre 16 % (p = 0,011), dans chaque lot :
  - dev : 28 % contre 10 % ;
  - jv : 29 % contre 21 % ;
  - nouveau : 44 % contre 19 %.
- **Lecture :**
  - q = 0 veut dire qu'aucun rang n'a sa mère et sa fille toutes deux impaires ;
  - le juge a alors exactement les points des deux témoins moins 8 : chaque niveau perd deux points ;
  - le juge Via est toujours q = 0, ses quatre passages étant mixtes.

### Avec le moteur

- **Ni q = 0 ni le juge Via ne font une règle :** en règle « → nul », q = 0 ferait perdre 15 verdicts, le juge Via 4. Les victoires que le moteur y annonce tiennent plus souvent que le nul n'arrive.
- **L'axe angulaire reste la seule règle « → nul » qui gagne** (+5 sans garde-fous ; +8 tel qu'intégré, avec la garde de la victoire assurée). Le juge l'explique en partie : dans le signal, les cas de l'axe couvrent 67 % des thèmes à juge Via ou Fortuna Minor, contre 25 à 28 % pour Amissio, Carcer, Conjunctio et Aquisitio.
- **Usage possible, au choix du propriétaire :** un qualificatif « terrain de nul » (q = 0, ou juge Via), sans changer la décision 1N2.
- **Trouvé après coup :** à confirmer sur les prochains matchs.
- **À la date de l'étude, rien n'était intégré au moteur** (voir la ligne suivante).
- **Intégré (2026-12-05 ; propriétaire : « Vas y ») :** le qualificatif « terrain de nul » (q = 0 ; le juge Via y est toujours), sans changer la décision 1N2. Sur les matchs joués, avec la règle de l'axe angulaire intégrée le même jour : victoires annoncées sur ce terrain 30 justes sur 49 (12 nuls), égalités annoncées 17 justes sur 26. Détail : `validation/CONDITIONS-DU-VERDICT.md`, § 1.
