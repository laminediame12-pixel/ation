# Incapacité de marquage (2026-12-11)

Règle du propriétaire (2026-12-11) : « Insert l'incapacité de marquage. Si le front direct du pôle et le miroir du pôle sont toutes les deux absentes du thème ce pôle ne marque pas. Exemple ce theme mères 13-13-14-15 ».

Règle écrite le 2026-12-11, avant les chiffres (outils/incapacite_marquage.js, en tête) : front direct = f + 4, miroir = f + 8 ; « absente du thème » = posée en base dans aucune des 16 maisons (les résultantes ne comptent pas : dans l'exemple, Amissio, miroir de Puella, n'est que la résultante de M7). Le vainqueur annoncé garde son but (partie 1 de la hiérarchie). Adoptée dans l'annonce si, sur au moins 15 pôles touchés (hors vainqueur annoncé), elle a plus de justes que l'annonce actuelle et que « marque toujours » ; sinon affichée « en observation ».

## 1. L'exemple 13-13-14-15

- R1 : Cauda Draconis en M13 ; front direct Puer en base de M6, M12 ; miroir Via absent → peut marquer ; annonce actuelle du moteur : marque (niveau « assure »).
- R7 : Puella en M3 ; front direct Laetitia absent ; miroir Amissio absent (résultante seulement) → **incapacité de marquage** ; annonce actuelle du moteur : marque (niveau « marque »).
- Verdict du moteur : R1 gagne (nette).

## 2. Matchs joués (284 matchs, 568 pôles)

- Pôles touchés : 92 (16 %) dans 83 matchs ; dont vainqueur annoncé : 30.
- Pôles touchés qui ont marqué : 69 sur 92 (75 %, Wilson [65 ; 83 %]) ; pôles non touchés : 357 sur 476 (75 %).

Hors vainqueur annoncé (62 pôles) — justes :

| lot | pôles | règle « ne marque pas » | annonce actuelle | « marque toujours » |
|---|---:|---:|---:|---:|
| dev | 29 | 8 (28 %) | 19 (66 %) | 21 (72 %) |
| jv | 23 | 11 (48 %) | 16 (70 %) | 12 (52 %) |
| nouveau | 10 | 1 (10 %) | 7 (70 %) | 9 (90 %) |
| tous | 62 | 20 (32 %) | 42 (68 %) | 42 (68 %) |

Selon l'annonce actuelle du moteur sur ces pôles :

- annoncés « marque » : 46 pôles, 34 ont marqué (74 %).
- annoncés « ne marque pas » : 16 pôles, 8 ont marqué (50 %).
- par niveau de la règle de marquage : assure 0/0, marque 32/44, possible 2/2, non 8/16 (ont marqué / pôles).

Vainqueurs annoncés touchés (30) : 27 ont marqué, 23 ont gagné. 5-14-6-14 (R1, 3-1), 9-11-8-7 (R1, 5-0), 6-11-14-11 (R1, 6-4), 1-3-15-4 (R1, 4-2), 5-10-11-11 (R1, 1-0), 8-7-8-14 (R7, 0-1), 1-2-13-5 (R7, 2-1), 1-7-5-13 (R7, 0-1), 8-7-5-9 (R7, 1-2), 13-10-14-13 (R1, 3-0), 1-12-13-12 (R1, 3-0), 3-15-7-11 (R7, 0-2), 2-2-5-9 (R1, 3-1), 2-8-9-4 (R1, 1-0), 13-7-12-5 (R7, 0-1), 7-1-4-7 (R7, 1-2), 5-10-4-11 (R1, 3-1), 8-7-16-2 (R7, 0-0), 2-2-5-16 (R1, 3-0), 5-12-1-16 (R1, 2-2), 9-7-11-15 (R1, 0-1), 1-12-10-13 (R1, 3-0), 2-1-4-10 (R1, 2-1), 15-7-12-13 (R1, 0-2), 1-6-6-3 (R1, 3-3), 3-4-1-12 (R1, 3-1), 2-11-13-7 (R7, 0-1), 9-4-3-15 (R1, 2-1), 8-4-15-6 (R1, 2-1), 9-4-4-8 (R7, 3-2).

## 3. Jugement

- **En observation** : 20 justes sur 62 contre 42 pour l'annonce actuelle et 42 pour « marque toujours » (critère : plus de justes que les deux, sur au moins 15 pôles).

## 4. Les 65 536 thèmes

- Thèmes avec au moins un pôle touché : 18463 (28 %) ; les deux pôles : 2593.
- Pôles touchés vainqueurs annoncés (gardent leur but) : 6765 ; pôles touchés que le moteur annonce « marque » hors vainqueur : 10702.

## 5. Dans le moteur et les pages

- Moteur (moteur4/moteur.js) : `incapaciteMarquage(L, p, vainqueur)`, appelée par `hierarchie` ; elle pose `H[p].incapacite` et `H[p].fiabilite.incapacite`, et ajoute son texte à la fin de `H[p].fiabilite.texte`. Chiffres : `INCAPACITE_MARQUAGE_OBS`, tenu par outils/constantes.js.
- Affichage seulement (règle en observation) : le verdict, l'annonce « marque / ne marque pas », sa classe de fiabilité, « deux marquent », les buts et les mi-temps ne changent pas (contrôlé sur les 65 536 thèmes contre le moteur d'avant : 0 écart).
- Pages : koun.html (détail du marquage de chaque pôle, sous « R1 / R7 marque » ; koun-simple.html porte le même moteur sans afficher le marquage) ; millions/1.html (panneau du verdict Koun, cadres « Équipe MARQUE » sous le verdict global, carte BTTS, fenêtre ✎ NOTE). Le surveillant de la page MILLIONS compare ces lignes au moteur (S10).
- Registre : à tenir sur les matchs joués après le 2026-12-11 (pôles touchés qui ne marquent pas / pôles touchés).
