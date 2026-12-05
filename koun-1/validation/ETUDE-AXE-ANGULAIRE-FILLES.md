# L'axe angulaire du thème des filles, par rapport à celui du principal (2026-12-05)

Propriétaire :

> « Le signal du nul reste celui du thème des filles. Vérifie son axe angulaire par rapport à celui du principal. »

## Définitions

- **Signal du nul des filles :** R7 passe dans son front proie, du thème principal au thème des filles (`validation/ETUDE-THEME-DES-FILLES.md`). Sur les matchs joués : 55 matchs, 25 nuls (45 %).
- **Axe angulaire :** M1, M4, M7, M10. Développé en thème, c'est la vérification (mères M1, M4, M7, M10).
- **Trois lectures de l'axe ont été comparées, entre le principal et le thème des filles :**
  - l'axe maison par maison ;
  - la somme de l'axe ;
  - les deux thèmes angulaires, c'est-à-dire la vérification du principal et la vérification des filles, avec la migration des pôles de l'une à l'autre.
- **Outil :** `node outils/axe_angulaire_filles.js [--theme=m1-m2-m3-m4] [--detail]`.
- **Matchs :** les 282 matchs joués (S13 : `outils/corpus.js`). Le moteur y a 168 verdicts justes.

## 1. La structure (exacte, sur les 65 536 thèmes)

- **L'axe angulaire des filles** porte les figures de M5, M8, M3 et M12 du principal.
- **Les sommes de l'axe :**
  - principal : M1 + M3 + M7 ;
  - filles : M3 + M5 + M7 ;
  - elles sont égales dans 8 192 thèmes, quand M1 et M5 portent la même figure.
- **La somme des filles n'est jamais dans le front protecteur de celle du principal.** C'est parce que M1 et M5 ont toujours le même niveau Feu.
- **Dans les 14 336 thèmes du signal :**
  - R7 passe aussi dans son front prédateur, d'une vérification à l'autre, dans 3 872 thèmes ;
  - M10 garde son front dans 3 072 thèmes.

## 2. Le thème 9-15-11-16

| | Principal (9-15-11-16) | Filles (2-13-4-7) |
|---|---|---|
| Axe angulaire | Fortuna Minor (A), Populus (D), Albus (D), Conjunctio (C) | Laetitia (B), Rubeus (C), Conjunctio (C), Conjunctio (C) |
| Somme de l'axe | Laetitia (B) | Fortuna Minor (A) |
| Vérification | 9-16-4-11 : R7 Amissio (B), en M15 | 2-7-11-11 : R7 Populus (D), en M8 |

- **Le signal des filles est là :** R7 passe de Via (front A) à Populus (front D), son front proie.
- **M10 garde son front :** Conjunctio dans les deux thèmes. C'est le second cas de la section 3, avec 8 nuls sur 9 matchs joués.
- **D'une vérification à l'autre,** R7 passe d'Amissio (B) à Populus (D), son front protecteur. Ce n'est donc pas le premier cas.
- **Le moteur annonce la victoire de R7.** L'axe angulaire annonce plutôt le nul.

## 3. Ce qui se dégage : dans le signal, l'axe angulaire dit quand le nul tombe

| Dans le signal des filles (55 matchs) | Matchs | R1 gagne / nul / R7 gagne | Nuls |
|---|---|---|---|
| **R7 passe aussi dans son front prédateur, de la vérification du principal à celle des filles** | **15** | **2 / 11 / 2** | **73 %** |
| **M10 garde son front, du principal aux filles** | **9** | **1 / 8 / 0** | **89 %** |
| l'un ou l'autre | 21 | 3 / 16 / 2 | 76 % |
| le reste du signal | 34 | 13 / 9 / 12 | 26 % |

- **Nuls par lot :**
  - premier cas : dev 5 sur 8, jv 4 sur 5, nouveau 2 sur 2 ;
  - M10 : dev 2 sur 2, jv 3 sur 4, nouveau 3 sur 3.
- **Hors du signal, ces deux lectures ne font rien :** 26 % et 19 % de nuls.
- **Le moteur, dans l'un ou l'autre cas :**
  - il est juste 11 fois sur 21 ;
  - il annonce 6 égalités, toutes justes ;
  - il annonce 15 victoires : 5 justes et 10 nuls.
- **Une règle « → nul » dans l'un ou l'autre cas** aurait gagné 10 nuls et perdu 5 victoires, soit 5 verdicts de plus :
  - par lot : dev 0, jv +1, nouveau +4 ;
  - le moteur passerait de 168 à 173 justes.
- **Ces deux cas ont été trouvés après coup,** parmi une trentaine de lectures de l'axe. Il faut les confirmer sur les prochains matchs.

## 4. Ce qui ne se dégage pas

- **La somme de l'axe :** aucun écart (de 20 % à 30 % de nuls sur tous les matchs).
- **Les maisons M1, M4 et M7 :** rien de net.
- **R1, d'une vérification à l'autre :** rien de net.

## 5. Ce que l'on en tire

- **Le signal du nul des filles se précise par l'axe angulaire.** Il y a 16 nuls sur 21 quand, en plus :
  - R7 passe dans son front prédateur d'une vérification à l'autre ;
  - ou M10 garde son front.
- **Usage possible dans le moteur,** au choix du propriétaire :
  - une règle « → égalité », en observation ; elle aurait gagné 5 verdicts ;
  - ou un simple qualificatif, sans changer la décision 1N2.
- **À la date de l'étude, rien n'était intégré au moteur** (voir plus bas).
- **Suite (2026-12-05) :** dans le signal, R1 qui passe dans son front prédateur de la vérification à ses filles donne 10 nuls sur 14, mais 9 de ces matchs sont déjà dans les deux cas ci-dessus : il n'ajoute rien (`validation/ETUDE-FILLES-VERIFICATION.md`).
- **Intégré au moteur (2026-12-05 ; propriétaire : « Vas y ») :** règle « → égalité », en observation, placée après la somme symétrique. Comme pour la somme symétrique, la victoire reste quand la règle A (victoire verrouillée), les pôles identiques ou le départage du même front la gardent : le surveillant le signale à trancher (S22). Matchs joués : 11 victoires changées en égalité (9 nuls), verdicts justes 168 → 175 (sans les garde-fous : +5). Puis la victoire assurée garde aussi la victoire (propriétaire : « Ok vas ») : Blackburn – Charlton 1-0 reste une victoire, 176. Détail : `validation/CONDITIONS-DU-VERDICT.md`, § 1 g.
