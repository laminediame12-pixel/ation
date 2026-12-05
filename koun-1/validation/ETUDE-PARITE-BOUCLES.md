# Parité des boucles dans les 16 maisons (2026-12-04)

Propriétaire : « Dans ce thème, R1 a gagné 6-0 ; le moteur avait indiqué une victoire nette. Peux-tu vérifier, dans l'analyse des duels R1 et R7, pour renforcer la décision du verdict, si dans la circulation des boucles paire et impaire dans les 16 maisons, les résultantes prennent part pour les boucles selon les maisons paires et impaires ? Autrement dit, la boucle paire en maison impaire donne une figure résultante impaire, celle impaire en maison impaire donne paire. Vérifie les effets de cette parité. »

Outil : `node outils/parite_boucles.js` (étude sur les matchs joués), `--theme=a-b-c-d` (lecture d'un thème). Le thème du 6-0 n'est pas dans les données (aucun match 6-0 enregistré) : il reste à le lire avec `--theme` quand ses quatre mères sont connues.

## 1. La loi est exacte

| Base | Maison paire (M2, M4, …, M16) | Maison impaire (M1, M3, …, M15) |
|---|---|---|
| figure paire (boucle paire, fronts B et D) | résultante paire : elle reste dans sa boucle | résultante impaire : elle passe dans la boucle impaire |
| figure impaire (boucle impaire, fronts A et C) | résultante impaire : elle reste dans sa boucle | résultante paire : elle passe dans la boucle paire |

- **Contrôle :** 65 536 thèmes × 16 maisons, aucune exception (en M16, la résultante est la base, et elle garde donc sa parité, comme en maison paire).
- **Pourquoi :**
  - la parité d'une figure est son niveau Air : un point = impaire, deux points = paire (vrai pour les 16 figures) ;
  - la résultante de Mh est la base plus la figure de repos de la maison, c'est-à-dire la figure numéro h ;
  - en Air, 1 + 1 = 2, 1 + 2 = 1, 2 + 2 = 2 ;
  - une maison impaire change donc la parité, une maison paire la garde.

## 2. Ce que la loi fait au duel R1 / R7

R1 est dans la maison du numéro de M1, et R7 six maisons plus loin (65 536 thèmes sur 65 536). Les deux pôles sont donc toujours dans des maisons de même parité, celle de M1 :

- **M1 paire :** R1 et R7 sont en maisons paires, et chacune de leurs deux résultantes garde la boucle de son pôle.
- **M1 impaire :** R1 et R7 sont en maisons impaires, et leurs deux résultantes passent dans l'autre boucle. En boucles différentes, la résultante de R1 prend part pour la boucle de R7, et celle de R7 pour la boucle de R1.

Un pôle ne peut donc jamais garder sa boucle pendant que l'autre la quitte.

## 3. Effets sur les 281 matchs joués

### Les résultantes de chaque boucle ne désignent pas le vainqueur

Ces cinq comptes ont été fixés avant la mesure ; aucun seuil n'est réglé sur les matchs.

| Compte (le pôle désigné est celui de la boucle la mieux servie) | Matchs | Le pôle désigné gagne | nul | perd |
|---|---|---|---|---|
| Boucle majoritaire des 15 résultantes M1–M15 (boucles différentes) | 151 | 54 (36 %) | 41 | 56 |
| Boucle qui gagne aux échanges des maisons impaires | 109 | 36 (33 %) | 34 | 39 |
| Résultantes de sa boucle dans les maisons de sa boucle | 109 | 40 (37 %) | 29 | 40 |
| Résultantes de sa boucle dans son front (fronts différents) | 167 | 66 (40 %) | 41 | 60 |
| Pôle dont la résultante garde sa boucle | 0 | jamais : les deux pôles gardent ou quittent leur boucle ensemble (§ 2) | | |

- **Le pôle désigné** perd presque aussi souvent qu'il gagne, et il en va de même dans chacun des trois lots (dev, jamais vus, nouveaux).
- **Ces comptes ne renforcent pas le verdict.** Quand ils sont d'accord avec la victoire annoncée par le moteur, elle est juste moins souvent qu'en désaccord : 55 % contre 72 % pour la majorité (p = 0,08), 52 % contre 69 % pour les maisons de sa boucle (p = 0,12). Aucun de ces écarts n'est établi.
- **Dans les 33 victoires par 4 buts ou plus**, la boucle majoritaire était celle du perdant 14 fois et celle du vainqueur 11 fois. Exemples : le 7-0 de 8-5-11-7 (victoire nette annoncée), où les quatre comptes désignaient le perdant, et le 8-1 de Paderborn – Schalke, où trois comptes désignaient le perdant et le quatrième personne.

### Les maisons des pôles : une tendance, pas encore une preuve

| Maisons des pôles | Matchs | Verdict juste | Lot dev | Lot jamais vus | Lot nouveaux | Victoires nettes justes | Nuls |
|---|---|---|---|---|---|---|---|
| paires (M1 paire : les résultantes gardent leur boucle) | 128 | 84 (66 %) | 47/60 | 22/36 | 15/32 | **18/19** | 23 % |
| impaires (M1 impaire : les résultantes passent dans l'autre boucle) | 153 | 84 (55 %) | 43/66 | 29/51 | 12/36 | **28/41** (9 nuls, 4 victoires de l'autre) | 27 % |

- **Même sens partout :** l'écart va dans le même sens dans les trois lots, dans les trois duels (même boucle 20/26 contre 32/56, même front 18/29 contre 8/19, boucles différentes 46/73 contre 44/78), pour les victoires comme pour les nuls annoncés.
- **Le hasard peut le produire :** p = 0,087 pour le verdict et p = 0,026 pour les victoires nettes. Sur 27 découpages différents des mêmes matchs (parité de chaque base et de chaque résultante, chaque niveau des mères, etc.), un autre, le niveau Terre de M4, fait un écart du verdict aussi net ; le hasard seul en donnerait environ 2. Pour les victoires nettes, aucun autre découpage ne fait aussi bien, mais le hasard seul en donnerait environ 1, et il n'y a que 60 victoires nettes.

## 4. Ce qui est fait

- **Le verdict ne change pas :** aucune règle n'est ajoutée au moteur.
- **Passé et présent seulement** (règle du surveillant, S13, étape 10) : l'étude ne lit que les matchs joués, avec leur score. Rien n'est gelé ni annoncé pour un match à venir.
- **Erreur corrigée :** la première version de cette note gelait le verdict de 284 matchs de l'archive encore sans score, pour les juger plus tard. Ce gel portait sur le futur et violait la règle. Il est retiré : le fichier du gel est supprimé, et les options `--figer` et `--juger` sont enlevées de l'outil.
- **Pour suivre la tendance :** quand de nouveaux matchs joués, avec leur score, entrent dans le corpus (`outils/corpus.js`), relancer `node outils/parite_boucles.js`. L'étude se refait alors sur l'ensemble des matchs joués connus.
- **Si l'écart tient sur les matchs joués** (verdict et surtout victoire nette plus sûrs quand les résultantes des pôles gardent leur boucle), il pourra être affiché avec le verdict comme lecture de confirmation, avec ses chiffres.
