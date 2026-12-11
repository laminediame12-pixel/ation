# Indication commune des nuls sans motif (2026-12-11)

Propriétaire : « Cherche l'indication commune des 12 nuls sans motif » (suite de `validation/ETUDE-MOTIFS-NUL.md`). Outil : `node outils/nul_sans_motif.js --ecrire`. Étude seulement : le verdict ne change pas.

- **Groupe étudié :** les 12 nuls qu'aucun motif fort ne voit.
- **Témoins :** les 117 matchs sans nul et sans motif fort.
- **Contrôle indépendant :** les 155 autres matchs joués (59 nuls), qui n'ont pas servi à chercher.
- **Lectures :** 6184 lectures composées, base et résultante (4 identités, vraies pour tous les matchs, écartées). Elles couvrent le niveau de chaque somme de maisons (255 sommes distinctes × 4 niveaux, actif ou passif), la figure de chaque somme et les lectures du moteur (pôles, duel, vérification, thèmes dérivés, thème des filles, somme symétrique, témoins et juge, arrêts).

## 1. Ce que ces nuls ont tous en commun

1 lecture est commune aux 12 nuls. Pour comparaison, 12 matchs pris au hasard dans le même groupe en ont 1,3 en moyenne : avoir des lectures en commun ne distingue donc pas ces nuls.

Les lectures communes aux 12 nuls, avec leur part chez les témoins et leur effet sur les autres matchs joués :

| Lecture | Témoins sans nul qui l'ont | Autres matchs : nuls avec la lecture | sans la lecture |
|---|---|---|---|
| pôles bloqués au repos (B4) : aucun | 110 sur 117 (94 %) | 56 sur 139 (40 %) | 3 sur 16 (19 %) |

## 2. Les lectures qui séparent le mieux ces nuls des témoins

Lectures présentes chez au moins 75 % de ces nuls, classées par séparation (p : probabilité d'un tel écart par hasard pour cette lecture seule).

| Lecture | Nuls sans motif | Témoins sans nul | p | Autres matchs : nuls avec la lecture | sans la lecture |
|---|---|---|---|---|---|
| thèmes dérivés à égalité : 1 | 9 sur 12 | 35 sur 117 (30 %) | 3,0e-3 | 19 sur 43 (44 %) | 40 sur 112 (36 %) |
| Terre de M2+M4+M7 passif | 11 sur 12 | 60 sur 117 (51 %) | 6,2e-3 | 34 sur 91 (37 %) | 25 sur 64 (39 %) |
| Terre de M2+M12 passif | 11 sur 12 | 60 sur 117 (51 %) | 6,2e-3 | 34 sur 91 (37 %) | 25 sur 64 (39 %) |
| vérification, cycle : 2 | 9 sur 12 | 39 sur 117 (33 %) | 6,4e-3 | 19 sur 65 (29 %) | 40 sur 90 (44 %) |
| Eau de M3 passif | 9 sur 12 | 40 sur 117 (34 %) | 7,5e-3 | 31 sur 89 (35 %) | 28 sur 66 (42 %) |
| Eau de M7 passif | 9 sur 12 | 40 sur 117 (34 %) | 7,5e-3 | 31 sur 89 (35 %) | 28 sur 66 (42 %) |
| longueur de la boucle des dérivés : 2 | 9 sur 12 | 40 sur 117 (34 %) | 7,5e-3 | 23 sur 75 (31 %) | 36 sur 80 (45 %) |
| Eau de M3+M13 passif | 11 sur 12 | 63 sur 117 (54 %) | 9,6e-3 | 20 sur 69 (29 %) | 39 sur 86 (45 %) |
| Eau de M7+M13 passif | 11 sur 12 | 63 sur 117 (54 %) | 9,6e-3 | 20 sur 69 (29 %) | 39 sur 86 (45 %) |
| Eau de M12+M16 passif | 10 sur 12 | 52 sur 117 (44 %) | 1,0e-2 | 30 sur 74 (41 %) | 29 sur 81 (36 %) |
| Eau de M3+M8+M16 passif | 10 sur 12 | 52 sur 117 (44 %) | 1,0e-2 | 30 sur 74 (41 %) | 29 sur 81 (36 %) |
| Air de M9+M12 passif | 11 sur 12 | 65 sur 117 (56 %) | 1,3e-2 | 29 sur 73 (40 %) | 30 sur 82 (37 %) |

**Hasard.** Avec 12 matchs pris au hasard dans le même groupe (1000 tirages), la meilleure lecture sépare aussi bien ou mieux 68 fois sur 100 (p corrigé ≈ 0,68).

Part de nuls sur les autres matchs joués, toutes lectures confondues : 38 %. Une lecture qui marque vraiment le nul doit y dépasser nettement cette part.

## 3. Conclusion

- Douze matchs ont toujours des lectures en commun : avec les 16 points des quatre mères, n'importe quels 12 thèmes partagent au moins 31 parités. Avoir une lecture commune ne suffit donc pas ; il faut qu'elle sépare ces nuls des autres matchs.
- Ici, aucune lecture ne sépare ces 12 nuls mieux que le hasard : la meilleure, « thèmes dérivés à égalité : 1 » (9 nuls sur 12, 30 % des témoins), est atteinte ou dépassée par 12 matchs pris au hasard 68 fois sur 100. Sur les autres matchs joués, elle donne 44 % de nuls contre 36 % sans elle.
- Ces nuls n'ont donc pas d'indication commune qui leur soit propre dans ces lectures. Comme le propriétaire le dit, le nul a divers motifs : chacun de ces nuls a sans doute le sien, à chercher match par match, comme pour Lyon – Union Saint-Gilloise.
