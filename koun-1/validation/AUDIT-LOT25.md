# Audit de la mise à jour « MillionsKoun_lot25.html » (2026-12-11)

Fichier audité : `MillionsKoun_lot25.html` (1,54 Mo), reçu le 2026-12-11. Page de référence : `millions/1.html` du dépôt (1,60 Mo, moteur actuel).
Mesures : les 283 matchs joués (`outils/corpus.js` : lots dev 126, jv 87, nouveau 70) et les 244 matchs notés de l'archive du lot 25 (tous compris dans les 283).

## 1. Provenance

- Le fichier part de notre version du **5 décembre** (« 5 derniers matchs ») :
  - le moteur est le plus proche de celle-ci ;
  - les schémas sont identiques à ceux de cette période.
- Il y ajoute une autre série de travaux : « lots » 5 à 25, datés des 9 et 10 décembre (prédéclarations `lot24/…`, `lot25/…`).
- Nos travaux des 6 et 7 décembre n'y sont pas (voir §5).

## 2. Verdict sur les matchs joués

| Moteur | Justes / 283 | dev / 126 | jv / 87 | nouveau / 70 | Archive du lot 25 (244) |
|---|---|---|---|---|---|
| Dépôt (moteur actuel) | **178** | 93 | 53 | 32 | **150** |
| Dépôt au 5 décembre (base du lot 25) | 176 | 92 | 53 | 31 | — |
| Lot 25, réglages par défaut | **159** | 80 | 45 | 34 | **135** |

- Dans la page du lot 25, l'affichage suit exactement son propre moteur : 283 sur 283 (règle S10 respectée).
- **Origine de l'écart.** L'« audit lot 24 » a éteint six de nos règles. Voici le gain de chacune une fois rallumée dans le moteur du lot 25 :

  | Règle rallumée | Gain |
  |---|---|
  | axe angulaire des filles | +10 (dont +4 sur le lot nouveau) |
  | marquage | +4 |
  | front direct | +3 |
  | somme symétrique | +3 |
  | pôles identiques | +1 |
  | M1–M10 | 0 |

- **Contrôle.** Avec toutes nos règles rallumées et ses essais éteints, le moteur du lot 25 donne 176, exactement notre version du 5 décembre. Les +2 de nul levé et de nul confirmé (6 décembre) le portent à 178.

## 3. Règles nouvelles du lot 25, mesurées une à une

**Corrections dites « démontrées » sur l'archive de 244 matchs.** Elles reposent sur 11, 18 et 11 cas, et sont déjà éteintes par défaut dans le lot 25.

| Correction | Sur la base du 5 décembre (283 matchs) | Sur sa propre archive (244 matchs, réglages par défaut) |
|---|---|---|
| boucle de dérivation 1 → nul | −3 | 0 |
| fronts B contre C → nul | −9 | −3 |
| M11 Conjunctio → nul interdit | +1 | 0 |

La correction M11 Conjunctio ne touche qu'un seul match sur notre moteur (9-3-7-4, 3-1). Elle a été tirée de ces mêmes matchs : elle reste en observation.

**Essais.** Ce sont vos règles du 9 décembre, issues de l'étude « énergie des maisons ». Effet de chacune sur la base du 5 décembre :

| Essai | Effet |
|---|---|
| seuils de saturation | −16 |
| fermeture des maisons | −3 |
| poussée | −1 |
| blocage du porteur | −1 |
| canal = maison, fermeture nul, fermeture 0-0, H-repos séparé | 0 |
| **B4** | **+1** |

**B4 sur le moteur actuel.** Rappel de la règle : sur une égalité, si un seul pôle a son antagoniste en résultante de sa maison de repos (Populus en base), l'autre pôle gagne.
- Résultat : **179/283**.
- Par lot : dev 92, jv 52, nouveau 35.
- 7 matchs touchés : 4 justes, 3 faux (deux 0-0 et un 1-1 perdus).
- C'est la seule nouveauté qui bat la méthode actuelle, d'un point. Elle n'entre qu'avec votre accord.

## 4. Noyau : définition du binôme changée

- Lot 25 : `binôme = n + 2` (non réciproque). Dépôt : + Amissio ou + Puella selon le bloc.
- Les deux définitions diffèrent pour 8 figures sur 16 (3, 4, 7, 8, 11, 12, 15, 16). Le front du binôme reste le même.
- **Verdict.** Inchangé sur les 283 matchs : vérifié en remettant notre binôme dans le moteur du lot 25.
- **Lectures affichées qui changent :**

  | Lecture | Thèmes touchés sur 283 |
  |---|---|
  | relations « binôme » et « miroir du binôme » | 256 |
  | rythme | 146 |
  | marquage | 107 |

- **À trancher par vous.** L'en-tête de notre `outils/verifier_tout.js` décrit lui aussi « binôme = n + 2 (non réciproque) », alors que notre noyau utilise Amissio et Puella depuis sa création. Le noyau du lot 25 n'a pas été revérifié sur les 65 536 thèmes dans ce fichier.

## 5. Fonctions perdues par rapport au dépôt

| Fonction (dépôt) | État dans le lot 25 |
|---|---|
| nul levé, nul confirmé (verdict, +2) | absents |
| volume 4 fronts : carte « 2,5 BUTS » à 171/283 au lieu de 168 | absent |
| résultantes comme bases, ancrage, fiabilité du marquage | absents |
| cartographies de blocage, d'activation et de saturation (fenêtre RÉSULTANTE) | absentes |
| fenêtre △ PYRAMIDE (modification des maisons) | le bouton est présent mais n'ouvre rien ; la fenêtre « ÉDITEUR DE THÈME » existe dans la page sans aucun script qui la dessine ou l'ouvre |
| logos réels des équipes (≈ 480 Ko) | retirés ; le fichier `crests.json` annoncé n'est chargé nulle part |

## 6. Ajouts du lot 25

- **Onglet ▦ ÉTUDE.** 17 sous-onglets : 16 études (de l'équilibre actif et passif des 16 maisons du thème de repos à l'audit du moteur) et la démarche guidée. Il est affiché seulement et ne change pas le moteur.
- **Module DÉMARCHE (lot 25).** Lecture guidée en 8 étapes. Il est éteint par défaut (`KOUN_DEMARCHE_ACTIF = false`).
- **Autres blocs de lecture :**
  - extension de Hadamard ;
  - canaux de saturation ;
  - indice de marquage ;
  - fermeture ;
  - poussée.
- **Statistiques.** La ligne de penalty est complétée (lot 4). Le surveillant connaît les nouvelles étapes.

## 7. Archive

| Constat | Nombre |
|---|---|
| matchs identiques | 446 |
| mêmes matchs renommés (ex. Atlético → Atlético Madrid, Séville, Saint-Trond), avec migration des scores saisis (lot 4) | 23 |
| scores modifiés | 0 |
| matchs notés perdus | 0 |
| **matchs à venir (9 au 14 décembre) avec un autre thème que le vôtre** (ex. Arsenal – Real Madrid 11-2-10-16 → 3-6-2-4) ; aucun n'a encore de score ; la source de ces thèmes n'est pas indiquée | **55** |
| match absent : Lincoln City – Norwich (12 décembre, sans score) | 1 |
| nouveaux matchs dans le lot « 9 au 20 décembre » | 51 |
| **nouveaux matchs dans le lot « 12-13 décembre (ajout Grok Bot, tirage 4D) »** : thèmes tirés au hasard (`Math.random` jusqu'à un thème validé), et non vos lancers | **19** |

- Atlético – Betis (15-1-10-3) est conservé.
- Aucun score daté après le 11 décembre : la règle S13 est respectée.

## 8. Sécurité et fonctionnement

- **Exécution complète réseau coupé :** 283 thèmes et tous les onglets.
  - 0 tentative de connexion ;
  - 0 erreur de page.
- **Appel réseau :** un seul `fetch`, dans le bloc équipes, inchangé par rapport au dépôt.
- **Code dynamique :** ni `eval` ni `new Function`.
- **Onglets qui s'ouvrent normalement :** THÈME, CARRÉ, BASE, RÉSULTANTE, STATISTIQUES, ARCHIVES et ÉTUDE.

## 9. Recommandation

1. **Base à garder :** la page actuelle du dépôt (178/283). Le lot 25 tel quel perd 19 matchs justes et les fonctions du §5.
2. **Reprises possibles sans toucher au verdict :**
   - l'onglet ÉTUDE ;
   - le module DÉMARCHE (éteint) ;
   - l'unification des noms d'équipes, avec migration des scores ;
   - les 51 nouveaux matchs, une fois leurs thèmes confirmés.
3. **À ne pas reprendre :**
   - les réglages de l'« audit lot 24 » ;
   - les essais seuils, fermeture et poussée ;
   - les corrections « démontrées » ;
   - les 19 thèmes « Grok Bot ».
4. **À votre décision :**
   - B4 (179/283) ;
   - la définition du binôme ;
   - lesquels des deux thèmes sont vos lancers, pour les 55 matchs à venir.

## 10. Suite donnée (2026-12-11)

Propriétaire : « Oui, intègre B4 et l'onglet ÉTUDE ».

- **B4 :** dans le verdict, étape `b4` après l'axe angulaire. Résultat : 179 justes sur 283 (dev 92, jv 52, nouveau 35). Détail : `moteur4/MOTEUR4.md`, section B4.
  - Contrôles : le surveillant (S24) et `outils/verifier_tout.js` (65 536 thèmes, 0 écart).
  - À trancher : sur deux matchs joués finis 0-0, B4 donne la victoire alors que la somme symétrique (8-7-16-2, S19) ou l'axe angulaire (4-15-8-8, S22) demande l'égalité. Garder l'égalité dans ces cas donnerait 181, mais c'est vu après les scores.
- **Onglet ÉTUDE :** dans la page MILLIONS, avec ses 16 études. Détail : `validation/FOUILLE-MILLIONS.md` § 36.
  - Le sous-onglet « Démarche guidée » est laissé de côté : son module, une fois activé, remplace le verdict et le 1N2 de la page.
- **Pas encore repris :** le module DÉMARCHE, l'unification des noms d'équipes et les 51 nouveaux matchs. La définition du binôme et le choix des lancers restent à votre décision.
