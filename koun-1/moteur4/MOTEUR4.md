# Moteur 4 — le noyau, lu

Nouveau moteur, seul moteur du dépôt : `moteur4/moteur.js` sur `moteur3/noyau.js`. Il **ne prédit rien**.

## Ce qu'il contient (exact ou vérifié)
- Thème, bases, résultantes, pôles R1/R7, mode (même front / même boucle / boucles différentes), lien R1+R7 : fonctions exactes des 4 mères.
- Équilibre des deux parties : calcul des écarts vérifié sur les 65 536 thèmes ; l'écart total n'est nul que dans 20 480 thèmes (31 %), ce n'est pas un invariant (validation/ETUDE-EQUILIBRE-FI5.md).
- FI-5 : validation du thème posée par le propriétaire ; elle ne dit rien du résultat. Binôme de M1 en maison angulaire, somme de l'axe angulaire présente (emplacement ignoré), somme 3-5-11-15 présente, figure du jour présente.
  - Précision du propriétaire, 2026-12-11 : « Le binôme de M1, pour la validation du thème, doit impérativement être en maison angulaire, c'est pour éviter les faux thèmes. » Une maison angulaire (1, 4, 7, 10) doit le porter, en base ou en résultante ; 3-5-11-15 ne la remplace pas. Le panneau de la page MILLIONS montre la maison angulaire exigée et ne propose plus 3-5-11-15 comme place adéquate du binôme (`criteres[].adequate`). Aucun thème ne change de validation.
  - Détail (2026-12-04) : `fiabilite(L, jour)` rend aussi `criteres`, un objet par critère (`binome`, `sommeAngulaire`, `somme3_5_11_15`, `jour` quand la date est donnée) : la ou les figures, leurs maisons avec la couche (base, résultante, base et résultante), les maisons de l'axe angulaire (1-4-7-10) et de 3-5-11-15 où elles sont, `ok` et `adequate` (présence dans l'un des deux axes, la place que le propriétaire juge « plus adéquate »). La validation (`niveau`, `total`, `valide`) ne change pas ; la page MILLIONS l'affiche critère par critère (millions/validation-koun.js).
- Contrôle : `node outils/tester_moteur4.js` (65 536 thèmes, 0 écart).

## Analyse d'un thème (`KOUN4.poles`)
Pour chaque pôle : front, front binôme, binôme, antagoniste. Pour chaque figure : emplacements (base, résultante, chez elle) et niveaux saturés de la résultante de la maison où elle se trouve. Cinq indicateurs, chacun désigne R1 ou R7 :
1. saturation cumulée du front ; 2. du front binôme ; 3. du binôme ; 4. de l'antagoniste (moins = mieux) ; 5. emplacements (front + front binôme) où le niveau propre du groupe, celui de son front, est saturé.
« Net » : les cinq désignent le même pôle. C'est une lecture de la structure, pas un verdict ; aucune règle de victoire n'est encore inscrite.

## Les 15 nœuds (`KOUN4.noeuds`)
Intersections des canaux dans la croix de chaque front : nœud (niveau horizontal i, niveau vertical j) = maison 4j + i + 1 ; M16 n'a pas de nœud. Pour chaque front : état de chaque nœud (plein : deux liaisons saturées, vide : aucune, mixte : une) et arrêts (maison qui porte en base son antagoniste h − 3). Recoupé avec la carte en croix de la page sur 40 thèmes × 4 fronts (0 écart).

## Ce qu'il ne contient pas, et pourquoi
Aucune règle de verdict n'est démontrée. Retirées :
- **VA-1** : « assurée » est faux (juste 1/2, puis 1/1 ; faux 2 fois sur 4 dans l'audit) ; elle repose aussi sur le barème de force (25 points par niveau, destructeur, intrusion), inventé.
- **MF-2** (3 cas réels) et **MF-3** (1 cas réel) : posées, jamais prouvées.
- Tout le reste de l’ancien moteur (supprimé) : développement, CC-1, « R1 par défaut », pénalité/carton, buts, corners, Over/Under, rythme.

Une règle revient ici quand elle est posée avant les chiffres, testée une fois sur un lot neuf, et confirmée.

## Buts d'après la Terre : formule réfutée, puis marqueur retrouvé sous une autre forme
La formule ceil(T/2)+1 (T = maisons à résultante saturée en Terre) était juste sur 6 matchs hors Via en base de M8 mais a été réfutée à l'aveugle sur 2-12-4-4 (4 buts prévus, 6 réels). Elle est retirée du moteur et du verdict. Le comptage de Terre (`KOUN4.terreSaturee`) reste, comme structure exacte.

## Verdict
Un seul verdict est actif : H-REPOS (règle du propriétaire) : le pôle qui possède ses deux fronts au repos, sans que l'antagoniste y soit, gagne. Les règles H-CROIX, H-5, H-TEMOINS et H-BIN-E sont réfutées sur 22 matchs indépendants. Voir `validation/BILAN.md` ; `node outils/valider.js` refait l'évaluation.


## Indices (version 4.1.0) : lectures de signaux, pas des verdicts
Ces fonctions ne décident rien ; elles affichent des signaux dont le statut est tenu dans `validation/hypotheses.json` (règle du protocole : même exigence pour garder et pour retirer, voir `validation/PROTOCOLE.md`).
- `KOUN4.marquage(L)` : pour chaque pôle, n = maisons du front direct dont la résultante a la Terre saturée, figures au repos sans antagoniste dans ses deux fronts (blocage), et le niveau qui combine les deux : fort, freiné, faible, bloqué (fréquences observées dans `NIVEAUX_MARQUAGE`). Témoins de « deux marquent » : M5+M7, puis M4+M10. Buts attendus = somme des buts moyens des deux niveaux.
- `KOUN4.incident(L)` : détecteur à six paramètres (P1 arrêt reliant les fronts de R1 et R7, P2 résultante de M12 dans la liste, P3 résultante de M6 dans la liste, P4 base de M9 = figure d'un pôle, P5 Terre de M1+M7 non saturée, P6 coordination M6+M12 sur un nœud de la Terre) ; score 0 à 6 : 3 ou plus probable, 2 possible. `rouge` : P6 et côté (nœud M1+M7 vide dans le front du pôle). Ajusté sur 8 matchs étiquetés (5 incidents, 3 RAS) : ce n'est pas un test.
- `KOUN4.chaine(L)` : figure, antagoniste, protecteur du pôle et leurs filiations deux à deux (f+a et a+p sont toujours sur le Circuit Souverain 1-3-5-11-13).
- Contrôle : `node outils/tester_indices.js` (65 536 thèmes).

## Ce que la page affiche (`koun.html`)
Verdict de victoire : H-REPOS seul. Fenêtre du verdict : n et probabilité de marquer 2 buts ou plus par pôle, « Deux marquent » et buts attendus (indices), « Rouge ou penalty » (détecteur à six paramètres). Toutes ces lignes portent l'étiquette « indice non vérifié ».

## Combinaisons de maisons et témoins (exact + signal)
- `KOUN4.equivalences(maisons)` : il n'existe que 256 fonctions de somme distinctes pour les combinaisons de maisons (255 non nulles), parce que les 16 maisons n'ont que 8 maisons indépendantes. Renvoie la forme sur M1..M8 et la plus courte écriture (1-5-12-15 ≡ M1+M6+M13 ≡ M2+M3+M4+M6 ; Circuit souverain ≡ M2+M4+M6). La page l'affiche dans « Maisons de calcul ».
- `KOUN4.marquage(L).temoin` : témoin M5+M7 : Terre de base(M5)+base(M7) non saturée → les deux équipes marquent (20 matchs sur 20), saturée → 9 sur 20. Signal post hoc (H-TEMOIN-M5M7), affiché dans « Deux marquent ».

- `KOUN4.rythme(L)` : figure-somme des bases de 1-5-12-15 (buts de première mi-temps), sa classe (fermante, ouvrante, fixe, mobile) et son rythme (rapide si Feu et Air saturés, front D ; lent si Feu et Air ouverts, front A). Lecture du propriétaire (H-RYTHME), affichée dans la fenêtre du verdict, ligne « Rythme des buts (1re mi-temps) ». Deux cas au corpus : Troyes–Le Havre (rapide, buts à la 3e et à la 19e) et Orlando–Cincinnati (lente, buts à la 26e et à la 43e).

## Nettoyage du 2026-11-21
Retiré parce que plus rien ne le lisait ou parce que ses règles sont réfutées : les fréquences de marquage par n seul (remplacées par les niveaux), le produit « deux marquent » (remplacé par les témoins), et, dans la page, les lectures d'activation, de connexions, de multiplicité, de paralysie, d'interactions, de témoins M15/M16 et de faits. Les lignes Over/Under et Corners, sans règle, sont masquées. L'analyse des pôles montre maintenant ce que lit le verdict (front direct, Terre, figures au repos, niveau, nœuds de coordination), puis les nœuds et la chaîne du protecteur. Les fonctions de structure exacte restent dans le moteur et sont contrôlées.

## Chiffres observés et matchs nouveaux (2026-12-04)
- Les chiffres « observé » écrits dans le moteur portent tous sur les mêmes matchs joués : 281 (`outils/corpus.js`), dont les 68 du lot joués du 28/11 au 3/12. Avant, ils portaient sur 80, 117, 126 ou 213 matchs selon la date de la règle.
- `node outils/constantes.js` les recalcule et signale ceux qui sont périmés ; `--ecrire` les remplace, puis `python3 outils/colle_moteur.py` recopie le moteur dans koun.html (et `python3 outils/millions_verdict.py` dans millions/1.html). Avec `--base=80`, `117`, `126` ou `213`, l'outil retrouve exactement les anciens chiffres : le calcul est le même.
- Restent sur leurs propres données : la 2e mi-temps (matchs à mi-temps connue), les incidents (matchs où penalty et rouge sont connus) et les relevés d'étude des combinaisons (`COMBI_LISTE`).
- `NOUVEAUX_OBS` : bilan du verdict sur les matchs joués après le dernier changement de ses règles (29/11), qui n'ont servi à aucun réglage. Chaque verdict l'affiche : l'étape qui décide et le moteur entier, à côté de « toujours le domicile ». Si une règle du verdict change, vider la liste `NOUVEAUX` d'`outils/corpus.js`.

## Résultantes comme les bases (2026-12-06, en observation)
- Demande du propriétaire : toutes les résultantes agissent comme binôme qui protège, comme front qui attaque et comme prédateur, sur le principe de la figure λ reproduite en résultante par Populus posé en base dans sa maison.
- `KOUN4.lectureResultantes(L)` refait le verdict entier avec l'interrupteur `RESULTANTES_ROLES` allumé. `KOUN4.presences(L, g)` donne les maisons où g est présente : en base, et aussi en résultante (M1–M15) quand l'interrupteur est allumé. La résultante Populus n'agit pas comme Populus.
- Les trois rôles :
  - **prédateur** : la résultante A bloque A + 3 (`bloqueurs`, type « résultante ») ;
  - **binôme qui protège** : le protecteur g − 6, en base ou en résultante, arrête l'antagoniste g − 3. L'antagoniste en M16 et la figure reproduite par Populus bloquent toujours (S15, S4) ;
  - **front qui attaque** : l'arme et la défense des boucles différentes, et les signes de l'indice de victoire, sont cherchés aussi en résultante.
- Bilan sur les 282 matchs joués : 157 justes, contre 176 pour le verdict. Elle reste en observation (`validation/PROTOCOLE.md`).
- Chaque verdict du thème principal affiche sa lecture et son bilan (`RESULTANTES_OBS`, tenu par `outils/constantes.js`). La décision ne change pas : le verdict est identique sur les 65 536 thèmes.
- Contrôle et test sur 5 thèmes : `node outils/resultantes_roles.js`. Étude : `validation/ETUDE-RESULTANTES-ROLES.md`.

## Ancrage des boucles (2026-12-06, en observation)
- Demande du propriétaire : un algorithme qui dicte au moteur la boucle la plus ancrée, solide offensivement et défensivement. En base, une figure attaque ; en résultante, elle bloque ; ancrée ailleurs que chez elle, son niveau actif détermine sa force ; la figure n'attaque que si son protecteur est au moins résistant.
- Règle, écrite avant toute mesure :
  - `KOUN4.forceAncrage(g, h)` donne la force de la figure g posée en maison h : 4 dans sa maison de repos (h = g) ; ailleurs, le nombre de ses niveaux actifs qui rencontrent un niveau actif de la maison (règle de l'activation du 2026-11-26), de 0 à 3 ;
  - `KOUN4.ancrageBoucle(L, p)` lit le front du pôle p : le pôle et son front direct comptent double, le miroir et la quatrième figure une fois. L'offense compte les forces en base, seulement si le protecteur f − 6 de la figure a une force d'au moins 1. La défense compte les forces en résultante (M1–M15, sans la résultante Populus). L'ancrage est la somme des deux ;
  - `KOUN4.lectureAncrage(L, enCours)` : la boucle la plus ancrée dicte la victoire ; à égalité d'ancrage, la décision du moteur (`enCours`) reste.
- Bilan sur les 282 matchs joués : 117 justes, contre 176 pour le verdict ; sur les 69 nouveaux, 32 contre 31. Il reste en observation (`validation/PROTOCOLE.md`).
- Piste, vue après la mesure : l'offense suit les buts marqués (offense 7 ou plus : 1,73 but par match ; moins de 3 : 1,43).
- Chaque verdict du thème principal affiche l'ancrage des deux boucles et son bilan (`ANCRAGE_OBS`, tenu par `outils/constantes.js`). La décision ne change pas : le verdict est identique sur les 65 536 thèmes.
- Contrôle et test sur 5 thèmes : `node outils/ancrage_boucles.js`. Étude : `validation/ETUDE-ANCRAGE-BOUCLES.md`.

## Fiabilité du marquage par équipe (2026-12-06)

Demande du propriétaire : « Ajoute dans le verdict : équipe 1 marque 100 % fiable, équipe 2 marque 45 % fiable. »

- **Fonction :** `fiabiliteMarque(L, p, X)`, appelée par `hierarchie`, qui renvoie `H.R1.fiabilite` et `H.R7.fiabilite`.
- **Ce qu'elle donne :** la part des matchs joués où la même annonce, dans la même classe, a été juste.
- **La classe** combine trois éléments :
  - l'annonce : « marque » ou « ne marque pas » ;
  - sa raison : imposé par la victoire, ou bien le niveau assuré, marque, possible ou non ;
  - la maison du pôle selon la matrice de blocage (`maisonPole`) : chez lui (case verte « zéro »), canal Terre libre, ou canal Terre bloqué.
- **Petites classes :** si une classe a moins de 10 pôles, on prend la classe sans la maison, puis l'annonce seule.
- **Les chiffres** sont dans `MARQUE_FIAB_OBS`, tenu par `outils/constantes.js`.
- **Contrôle :** `node outils/fiabilite_marque.js`, 0 écart.
- **Test hors échantillon** : classes apprises sur les 213 premiers matchs, puis jugées sur les 69 nouveaux.
  - L'erreur quadratique passe de 0,1893 (annonce seule) à 0,1875 (avec la maison du pôle).
- La fonction ne change aucune annonce : elle la chiffre. Le verdict 1N2 est inchangé (176 sur 282).
- **Affichage :** dans MILLIONS (fichier 1), sous le verdict global et dans le panneau Koun. Le surveillant contrôle ces deux lignes (S10 : `marque1`, `marque7`).
- **Marquage inévitable (2026-12-11, en observation) :** propriétaire : « Oui », à la proposition d'afficher « marquage inévitable » dans la fiabilité du marquage du vainqueur d'une victoire nette, appuyée ou assurée.
  - Fonction `marquageInevitable(V, p)`, appelée par `hierarchie` : elle ajoute `H[p].fiabilite.inevitable` (qualificatifs, bilan) et complète `H[p].fiabilite.texte`.
  - Sur les matchs joués, ce vainqueur a marqué 75 fois sur 79 : 34 sur 35 sur le lot dev, 41 sur 44 ensuite. Les chiffres sont dans `MARQUE_INEVITABLE_OBS`, tenu par `outils/constantes.js`.
  - Les 241 lectures de l'onglet ÉTUDE n'y ajoutent rien au-delà du hasard (`validation/ETUDE-MARQUAGE-INEVITABLE.md`).
  - Affichage seulement : l'annonce « marque » du vainqueur (déjà imposée par la victoire), sa classe de fiabilité et le verdict ne changent pas. Contrôle : `node outils/fiabilite_marque.js`, 0 écart.
- **Incapacité de marquage (2026-12-11, en observation) :** propriétaire : « Insert l'incapacité de marquage. Si le front direct du pôle et le miroir du pôle sont toutes les deux absentes du thème ce pôle ne marque pas. Exemple ce theme mères 13-13-14-15 ».
  - Règle écrite avant les chiffres : le front direct f + 4 et le miroir f + 8 ne sont posés en base dans aucune des 16 maisons. Les résultantes ne comptent pas : dans 13-13-14-15, Amissio, miroir de Puella (R7 en M3), n'est que la résultante de M7.
  - Fonction `incapaciteMarquage(L, p, vainqueur)`, appelée par `hierarchie` : elle pose `H[p].incapacite` et `H[p].fiabilite.incapacite`, et ajoute son texte à la fin de `H[p].fiabilite.texte`. Le vainqueur annoncé garde son but (partie 1 de la hiérarchie) : son texte le dit.
  - Sur les matchs joués, 92 pôles touchés, 69 ont marqué (75 %, comme les autres). Hors vainqueur annoncé (62), « ne marque pas » est juste 20 fois, l'annonce actuelle 42 : elle reste en observation (protocole). Chiffres : `INCAPACITE_MARQUAGE_OBS`, tenu par `outils/constantes.js` ; étude : `validation/ETUDE-INCAPACITE-MARQUAGE.md`.
  - Affichage seulement : verdict, annonces, classes, « deux marquent », buts et mi-temps inchangés sur les 65 536 thèmes. Contrôle : `node outils/fiabilite_marque.js`, 0 écart.
  - Contrôle par le thème de vérification (propriétaire, 2026-12-11 : « Verifie bien leur vérification pour celles qui sont valide ») : règle posée avant les chiffres (INCAPACITE-VERIFIEE-2026-12-11), l'incapacité n'est valide que si elle se retrouve dans la vérification, pour la figure du pôle dans ce thème. Sur les 92 pôles touchés, 19 ont une incapacité valide, et 15 d'entre eux ont marqué (79 %, contre 74 % pour les autres) ; hors vainqueur annoncé, 14 pôles, moins de 15 : en observation, rien n'est changé. Étude : `validation/ETUDE-INCAPACITE-VERIFICATION.md` (`node outils/incapacite_verification.js --ecrire`).

## Nul confirmé (2026-12-06, en observation)

- **Fonction :** `nulConfirme(L, decision)`, appelée par `verdict`, qui renvoie `V.nulConfirme` (seulement sur une égalité annoncée).
- **Règle :** l'égalité est confirmée quand les deux pôles ont le même état de Terre dans leur maison (`etatTerre` : chez lui, Terre bloquée, Terre activée, Terre saturée).
- **Matchs joués :** 14 égalités justes sur 19 quand elle est confirmée, 26 sur 53 sinon (`NUL_CONFIRME_OBS`, tenu par `outils/constantes.js`).
- La décision et l'explication ne changent pas. Le surveillant juge les nouveaux matchs (S23) et contrôle l'affichage (S10 : `nulconf`).
- **Contrôle :** `node outils/nul_confirme.js`, 0 écart.

## Nul levé (2026-12-06, dans le verdict, en cours d'étude)

- **Étape :** `nul-leve`, juste après `verification`.
- **Règle :** quand la vérification vient de changer une victoire en égalité, la victoire revient si le nul n'est pas confirmé (`nulConfirme`) et si la lecture des résultantes (`lectureResultantes`) désigne le même vainqueur. `V.decision.nulLeve` garde l'état de Terre des deux pôles.
- **Matchs joués :** `NUL_LEVE_OBS` (2 victoires sur 2 : Argentine – Costa Rica 5-0 et 11-14-10-8 2-1). Verdict : 178 justes sur 283.
- **Contrôle :** `node outils/verifier_tout.js` recalcule la condition à part sur les 65 536 thèmes.

## Volume de buts par la disposition des 4 fronts (2026-12-06)

- **Fonction :** `volumeFronts(L)`.
  - Sens de l'attaque : lien = (front de R1 − front de R7 + 4) mod 4. Valeurs : `meme`, `r1` (R1 attaque R7), `binomes`, `r7` (R7 attaque R1).
  - Volume = `butsEstimes(L).attendus` + (buts moyens du sens − moyenne de tous), d'après `FRONTS_BUTS_OBS`.
  - Sorties : `brut`, `attendus`, `equipe1`, `equipe2`, `ligne`, `texte`.
- **Matchs joués :**
  - R1 attaque R7 : 3,44 buts (88 matchs) ;
  - fronts binômes : 3,18 (83) ;
  - même front : 2,92 (48) ;
  - R7 attaque R1 : 2,77 (64).
- **Mesure (sans le match lui-même) :** plus / moins de 3,5 juste 175 fois sur 283 (Koun seul 169), plus / moins de 2,5 170 fois (Koun seul 173).
- **Affichage :** carte « 2,5 BUTS » du fichier 1, contrôlée par le surveillant (S10, lignes `buts` et `butscalc`).
- **Contrôles :** `node outils/fronts_buts.js` (F6) et `node outils/constantes.js`.

## B4 : pôle bloqué au repos (2026-12-11, dans le verdict)

- **Origine :** règle du propriétaire du 2026-12-09 (travaux « énergie des maisons » de la mise à jour lot 25), intégrée le 2026-12-11 sur sa réponse « Oui, intègre B4 » (`validation/AUDIT-LOT25.md`).
- **Fonction :** `b4Bloque(L, pole)`. Le pôle de figure g est bloqué quand son antagoniste A = g − 3 est reproduit dans sa maison de repos, MA, par Populus en base (`bases[A] === 16`). C'est le bloqueur « populus » déjà lu, sans l'exception de la figure chez elle.
- **Étape :** `b4`, juste après `axe-angulaire`. Quand le verdict final est une égalité et qu'un seul des deux pôles est bloqué, l'autre pôle gagne. `V.decision.b4` garde le pôle bloqué, l'antagoniste et l'étape qui avait donné l'égalité (`typeAvant`). La règle joue sur le thème et sur les thèmes dérivés, pas dans les appels de vérification ni de pôles identiques.
- **Matchs joués :** `B4_OBS` (7 matchs : 4 victoires du pôle libre, 3 nuls, 0 victoire du pôle bloqué), tenu par `outils/constantes.js`. Verdict : 179 justes sur 283 (178 avant) : dev 92, jv 52, nouveau 35.
- **65 536 thèmes :** 2 245 égalités deviennent des victoires. Elles venaient de la vérification (1 627), de l'axe angulaire (309), de la somme symétrique (207), des pôles bloqués (52) et de n-n (50).
- **Contrôles :** `node outils/verifier_tout.js` recalcule la condition à part ; le surveillant la contrôle sur chaque thème (S24) ; `node outils/constantes.js` tient `B4_OBS`.
- **À trancher par le propriétaire :** quand B4 donne la victoire dans un thème où la somme symétrique (S19) ou l'axe angulaire (S22) demande l'égalité, le surveillant le signale. Sur les matchs joués, deux cas, tous deux finis 0-0 : 8-7-16-2 (S19) et 4-15-8-8 (S22, et S17). Si ces deux règles gardaient l'égalité face à B4, le verdict serait de 181 justes sur 283, mais c'est vu après les scores. (Ne pas appliquer B4 aux égalités posées par les étapes somme symétrique et axe angulaire du moteur donnerait 178 : ce n'est pas la même condition.)

## Carré rouge : front direct d'un pôle dans la maison de son antagoniste (2026-12-11, affichage)

- **Demande du propriétaire :** « Dans le thème dans une maison antagoniste plus le front direct d'un pôle se trouve dans maison mets en bas au coin de la maison un petit carré rouge toute rouge de même dans la vérification ».
- **Lecture retenue :** pour chaque pôle de figure g, son front direct F = g + 4 est posé dans la maison de son antagoniste, M(F − 3) = M(g + 1), en base ou en résultante (hors M16), comme le 💔. Précédent : la lecture de Rome – Monza du 2026-12-06 (`validation/ETUDE-POLES-ZERO-BUT.md`), « le front du pôle de R7 est directement dans la maison antagoniste » : dans la vérification 3-16-2-7, Rubeus, front direct de Caput Draconis, est en base de M4, la maison d'Albus.
- **Fonction :** `frontMaisonAntagoniste(L)` rend la liste des cas : pôle, figure, front, maison, couche (base ou résultante) et texte. Repère d'affichage seulement : le verdict, les annonces et le surveillant ne changent pas.
- **Affichage :**
  - petit carré rouge plein, en bas de la maison : à gauche pour le thème principal, à droite pour le thème de vérification ;
  - koun.html : vue simple (principal), vue double (principal et vérification), vue des dérivés (principal) ; pas de carré en vue somme ;
  - MILLIONS, fenêtre THÈME : vue principale (à gauche) et D1, la vérification (à droite) ; pas de carré pour les autres dérivés ni pour la superposition ;
  - infobulle : le texte du moteur, précédé de « vérification · » pour la vérification ; légende sous la pyramide.
- **65 536 thèmes :** 13 029 thèmes ont au moins un carré dans le principal (1 019 en ont deux) : 7 136 cas en base, 6 912 en résultante. 12 824 thèmes en ont dans leur vérification.
- **Contrôles :**
  - `node outils/verifier_affichage.js` : vues simple, somme et double ; maisons, côtés, coins et infobulles recalculés à part ; Rome – Monza donne M4 à droite pour R7 ;
  - `node outils/verifier_millions_theme.js` : vue principale, D1, autres dérivés et superposition ; le carré reste dans le coin sans couvrir les points.
