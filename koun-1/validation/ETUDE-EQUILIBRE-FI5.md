# « FI-5 4/4 · Équilibre OK » contre « FI-5 4/4 · ⚠ Équilibre rompu » (2026-12-04)

Question du propriétaire : « le moteur rate ou le surveillant signale une contradiction si la validation est FI-5 4/4 · Équilibre OK, par rapport à
FI-5 4/4 · ⚠ Équilibre rompu. Tu peux vérifier pourquoi ».

Mesure : `node outils/mesure_equilibre.js`. Seuls les matchs joués comptent (S13). FI-5 est pris comme la page le donne : sur le thème principal,
avec la figure du jour du match.

## Ce que compte l'équilibre

`M.equilibre` compte les lignes à deux points dans deux moitiés fixes du thème, en base et en résultante. Il lit une ligne par maison, tour à tour :
Feu, Air, Eau puis Terre.

- Côté P1 : M1, M2, M3, M4, M9, M10, M13, M15.
- Côté P2 : M5, M6, M7, M8, M11, M12, M14, M16.

« Équilibre OK » veut dire que les deux côtés comptent autant de lignes à deux points.

- Le calcul des écarts est exact sur les 65 536 thèmes.
- L'écart total n'est nul que dans 20 480 thèmes (31,3 %). « Rompu » est donc le cas courant (45 056 thèmes, 68,8 %) et non une anomalie.
  - L'infobulle de koun.html dit le contraire : « invariant d'équilibre violé (ne devrait jamais arriver) ».
  - « Équation vérifiée », dans moteur4/moteur.js et MOTEUR4.md, signifie seulement que le calcul des écarts est vérifié, et non que leur somme est nulle.
- Aucune règle du verdict et aucune consigne du surveillant ne lit l'équilibre. Seule la ligne de validation de la page l'affiche.
- Les pôles bougent : R1 et R7 se trouvent en M8/M14, M9/M15, M5/M11, M7/M13, etc. Les côtés P1 et P2 ne sont donc pas les camps de R1 et de R7.
- Le sens de l'écart ne dit pas non plus qui gagne. Sur les 213 matchs, R1 remporte un match décidé :
  - dans 55 % des cas quand P1 est plus chargé ;
  - dans 64 % des cas à l'équilibre ;
  - dans 60 % des cas quand P2 est plus chargé.

  Les lots dev et jv donnent des ordres inverses.

## Mesure sur les 143 matchs joués en FI-5 4/4 (thème principal)

| | Équilibre OK (42) | Équilibre rompu (101) | p (Fisher) |
|---|---|---|---|
| le moteur rate (S11) | 16 (38 %) | 36 (36 %) | 0,85 |
| le surveillant signale ✖ ou ⚠ (structure) | 12 (29 %) | 27 (27 %) | 0,84 |
| raté ou signalé | 21 (50 %) | 54 (53 %) | 0,72 |
| nul réel | 8 (19 %) | 27 (27 %) | 0,40 |

Les deux groupes sont pareils, et les deux lots vont dans le même sens. Les taux de ratés sont les suivants :

| Lot | Équilibre OK | Équilibre rompu |
|---|---|---|
| dev | 31 % | 28 % |
| jv | 42 % | 41 % |

Sur les 213 matchs joués, le moteur rate 30 % des matchs avec Équilibre OK et 35 % avec Équilibre rompu (p = 0,53).

## D'où vient l'impression

Le seul écart vient de la règle « domicile » (aucun appel : victoire de R1 par défaut).

- En FI-5 4/4 avec Équilibre OK, elle a posé 5 verdicts, tous ratés :
  - Lille – Lyon 0-1 ;
  - Olympiacos – Milan 2-4 ;
  - Cambuur – Sparta 2-2 ;
  - Moreirense – Santa Clara 0-2 ;
  - Vitória – Estrela 1-1.
- Le surveillant avait signalé chacun de ces 5 verdicts par S14 (« victoire sans justification claire ») avant même le score.
- Avec Équilibre rompu, la même règle a posé 7 verdicts, dont 5 justes. S14 les avait signalés aussi.

La contradiction tient donc à la règle « domicile », que S14 signale à chaque fois, et non à l'équilibre.

Sur les 213 matchs, la règle « domicile » est juste 10 fois sur 22 (45 %). C'est le taux de « toujours R1 ».

Faut-il y voir un lien entre l'équilibre et la règle « domicile » ?

- En FI-5 4/4, l'écart est de 0/5 juste contre 5/7 (p = 0,028).
- Sur les 213 matchs, il n'est plus que de 2/7 contre 8/15 (p = 0,38). Les deux verdicts « domicile » justes avec Équilibre OK sont des matchs sans date, que FI-5 juge sur 3 critères.
- C'est l'écart le plus fort sur 26 comparaisons (13 règles × 2 ensembles). Une fois les comparaisons multiples prises en compte, il n'est pas significatif : le seuil corrigé est d'environ 0,002.

C'est une piste à suivre sur les prochains matchs joués, pas une règle.

## Vue « thème somme »

Dans cette vue, la ligne de validation mêle deux thèmes : FI-5 vient du thème principal, l'équilibre du thème somme.
