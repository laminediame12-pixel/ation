# Les résultantes comme les bases : binôme qui protège, front qui attaque, prédateur (2026-12-06)

## La demande

Propriétaire, 2026-12-06 : « Le système rate trop. Peux-tu faire [que] toutes les résultantes agissent comme binôme qui protège, qui attaque comme front,
comme prédateur, en suivant le principe de la figure λ en sa maison de repos comme résultante à travers Populus en base. Fais-le et vérifie bien si ça
fonctionne bien en le testant seulement sur 5 thèmes. »

C'est la suite de la règle du 2026-11-28 (« toute résultante agit comme celle de la base », `RESULTANTE-COMME-BASE-2026-11-28` dans `hypotheses.json`).
Jusqu'ici, le moteur ne faisait agir qu'une résultante : la figure λ reproduite par Populus posé en base dans la maison λ. Exemple du propriétaire du
2026-11-27 : « Populus en M11 permet à Conjunctio de bloquer Puella et de protéger Puer ».

## La règle écrite dans le moteur

Elle est dans `moteur4/moteur.js`, fonction `lectureResultantes`, avec l'interrupteur `RESULTANTES_ROLES` et la fonction `presences`.

Une figure est présente dans une maison quand elle y est en base, ou en résultante (M1 à M15). La résultante Populus n'agit pas comme Populus : c'est la
figure de base chez elle, dont l'énergie passe (règle de Populus en résultante). Le verdict entier est refait avec trois rôles :

- **Prédateur.** La résultante A d'une maison bloque la figure A + 3, comme une base (`bloqueurs`, type « résultante »). Comme tout bloqueur, elle n'agit
  que sur ses nœuds (`zoneBlocage`).
- **Binôme qui protège.** Le protecteur g − 6, en base ou en résultante, attaque l'antagoniste g − 3 (car g − 6 + 3 = g − 3). Un bloqueur lui-même bloqué
  ne bloque plus. Deux bloqueurs restent toujours actifs :
  - l'antagoniste posé en M16 (S15 : « M16 bloque toujours ») ;
  - la figure reproduite par Populus, qui est chez elle et qu'on ne bloque pas (S4).

  Le protecteur et le front du binôme comptent aussi dans l'indice de victoire quand ils sont en résultante.
- **Front qui attaque.** Dans les boucles différentes, l'arme (dans le front de l'attaquant) et la défense (dans le front du binôme de l'attaqué) sont
  cherchées en base et en résultante. Dans l'indice de victoire, les fronts de la figure du pôle comptent aussi en résultante.

Le verdict du moteur ne change pas : la lecture des résultantes est affichée à côté (voir la décision plus bas).

## Le mécanisme est vérifié

Outil : `node outils/resultantes_roles.js`. Résultat : 0 écart.

- **Sur les 65 536 thèmes :**
  - Populus en base dans la maison λ donne toujours λ en résultante ;
  - interrupteur éteint, aucune résultante n'agit.
- **Sur 1 024 thèmes, une lecture complète par thème :**
  - chaque résultante antagoniste d'un pôle compte contre lui (624 fois) ;
  - un pôle chez lui n'est jamais bloqué (S5) ;
  - un bloqueur n'est arrêté que par le protecteur du pôle (404 fois), jamais en M16 ni quand il est reproduit par Populus (S15, S4) ;
  - S4 et S15 tiennent dans la lecture ;
  - l'interrupteur revient éteint après chaque lecture.
- **Verdict du moteur :** identique à celui d'avant la règle sur les 65 536 thèmes (décision et étape). Le texte ne change que par la ligne ajoutée.
- **Pages et applications :** 0 écart pour les contrôles de Koun, de MILLIONS, de Koun Simple et de la sécurité (liste dans `FOUILLE-MILLIONS.md`, § 22).
  Le rapport du surveillant ne change pas, à part sa date.

## Le test sur 5 thèmes

Les 5 thèmes sont les 5 matchs joués les plus récents où la lecture des résultantes ne donne pas le verdict du moteur. Ils sont choisis par la date, pas
par le résultat.

| Match | Ce que font les résultantes | Verdict du moteur | Lecture des résultantes | Score réel | Qui a raison |
|---|---|---|---|---|---|
| Espanyol – Getafe (30/11) | Les deux pôles sont protégés : Carcer (M7) est arrêté par Rubeus, Fortuna Minor (M8) par Amissio. Indice de victoire 1 → 4. | R7 | R1 | 0-0 | aucun |
| Casa Pia – Braga (30/11) | Arme Fortuna Major en résultante de M1 et M9. Défense Fortuna Minor en résultante de M7 (dans les Filles) et M12. Cas « deux » → « filles ». | égalité | R7 | 1-1 | le verdict |
| Fulham – Bournemouth (29/11) | R7 (Rubeus) est bloqué par Albus en résultante de M12 (prédateur). | égalité | R1 | 1-2 | aucun |
| Valencia – Osasuna (29/11) | R1 est protégé : Albus en résultante de M13 est arrêté par Puer en M7. Défense en résultante : cas « arme » → « deux ». | R7 | R1 | 1-1 | aucun |
| Sassuolo – Napoli (29/11) | R1 (Amissio) est bloqué par Caput en résultante de M9 (prédateur). Indice de victoire 2 → −2. | R1 | égalité | 0-0 | la lecture |

Sur ces 5 thèmes : la lecture a raison 1 fois, le verdict 1 fois, aucun des deux 3 fois.

## Le bilan sur les matchs joués (S13)

| | Lecture des résultantes | Verdict du moteur |
|---|---|---|
| 282 matchs joués | 157 justes | 176 justes |
| 126 premiers | 80 | 92 |
| 87 jamais vus | 48 | 53 |
| 69 nouveaux (28/11 – 4/12) | 29 | 31 |

Les deux diffèrent sur 48 matchs : la lecture a raison 11 fois, le verdict 30 fois, aucun des deux 7 fois. Ces chiffres sont tenus par
`outils/constantes.js` dans `RESULTANTES_OBS`, et la liste des 48 matchs est donnée par l'outil.

Les 11 matchs où la lecture a raison :
- Argentine – Costa Rica 5-0 ;
- Rome – Chelsea 4-3 ;
- Millwall – QPR 0-1 ;
- Real Madrid – Celta 2-1 ;
- Monaco – Auxerre 1-1 ;
- Beşiktaş – Hapoel Beer-Sheva 2-1 ;
- Betis – Rayo Vallecano 0-1 ;
- Stuttgart – Eintracht Francfort 2-2 ;
- Al Ettifaq – Al Hilal 1-3 ;
- Sassuolo – Napoli 0-0 ;
- LAFC – St. Louis 4-1.

L'outil sort cette liste à partir des matchs joués : elle suit les nouveaux matchs.

### Chaque rôle seul

Pour chaque ligne, un seul rôle est donné aux résultantes, le reste suit le moteur. Base de comparaison : le verdict du moteur, 176 justes sur 282.

| Rôle donné aux résultantes | Justes | Verdicts changés |
|---|---|---|
| Prédateur seul | 171 | 23 (5 justes de plus, 10 de moins) |
| Prédateur + binôme qui protège | 173 | 9 (2 de plus, 5 de moins) |
| Front qui attaque : arme seule | 175 | 4 |
| Défense dans les boucles seule | 168 | 25 |
| Indice de victoire seul | 169 | 17 |
| Tous les rôles | 157 | 48 |

Le binôme qui protège sert bien de contrepoids au prédateur : sans protection, les mêmes rôles faisaient 154 au lieu de 157.

### Pourquoi la lecture ne fait pas mieux

Avec les résultantes, chaque figure a 31 places au lieu de 16. Les figures des rôles sont donc présentes presque partout :
- dans les boucles différentes, le cas « personne » (ni arme ni défense) passe de 17 matchs à 1 ;
- le cas « filles » passe de 30 à 59.

Or les règles du verdict ont été observées sur les bases : quand la défense est dans les Filles, l'attaqué gagnait 17 fois sur 30 en base, et 24 fois sur
59 avec les résultantes.

## La décision

Le protocole (`validation/PROTOCOLE.md`) dit qu'une règle n'est adoptée comme verdict que si elle bat les bases de comparaison. Cette lecture ne bat pas
le verdict du moteur (157 contre 176). Elle reste donc **en observation** :
- elle est calculée pour chaque thème principal ;
- elle est affichée à la fin de l'explication du verdict, avec son bilan ;
- la décision 1N2 ne change pas.

Elle apparaît dans Koun, dans Koun Simple et dans MILLIONS (fichier 1). Exemple : « lecture des résultantes (règle du 06/12, en observation : toutes les
résultantes protègent, attaquent et bloquent comme les bases) : elle donne l'égalité — là où elle diffère du verdict, sur les matchs joués : elle a eu
raison 11 fois, le verdict 30 fois, aucun des deux 7 fois (en tout : 157 justes sur 282 pour cette lecture, 176 pour le verdict) ».

Les matchs joués à partir de maintenant diront si elle doit monter au verdict. Il suffira alors de rendre la décision de `lectureResultantes`.

## Fichiers

- `moteur4/moteur.js` : `RESULTANTES_ROLES`, `presences`, `bloqueurs` (prédateur en résultante, binôme qui protège), `boucles` (arme et défense),
  `victoireConvergence`, `lectureResultantes`, `RESULTANTES_OBS`.
- `outils/resultantes_roles.js` : contrôles du mécanisme, test sur 5 thèmes, bilan et liste des matchs.
- `outils/constantes.js` : `RESULTANTES_OBS`.
- `validation/hypotheses.json` : `RESULTANTES-ROLES-2026-12-06`.
