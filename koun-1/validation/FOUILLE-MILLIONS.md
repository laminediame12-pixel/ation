# Page MILLIONS (1.html) : verdict Koun branché, fouille des outils

Demande du propriétaire (2026-12-04) : « On va migrer notre moteur koun ici dans ce fichier 1.html. On attaque juste pour le moment le moteur du verdict, fouilles pour en tirer les outils. »

- La page reçue est gardée telle quelle dans l'historique (commit « MILLIONS : page 1.html du propriétaire, telle que reçue »).
- La page migrée est `millions/1.html`.
- Toutes les mesures portent sur les **213 matchs joués** (S13) :
  - « dev » : les 126 premiers ;
  - « jv » : les 87 jamais vus, joués du 26 au 28 novembre.
- Chaque thème est lancé dans la page elle-même : on lit ce que chaque outil MILLIONS a calculé, puis on le compare au score réel.

## 1. Le verdict de la page vient du moteur Koun

`outils/millions_verdict.py` recopie trois fichiers dans la page, avant son script principal :

- `moteur3/noyau.js` ;
- `moteur4/moteur.js` (version 4.2.0-revise) ;
- `millions/pont-koun.js`.

Le pont lit les quatre mères de la page et appelle `KOUN4.verdict`. Il remplace la direction du Tribunal par celle du moteur Koun. Il ne contient aucune règle de verdict.

Ce que la page affiche :

- **Case « VERDICT FINAL · 1N2 », ligne « SOURCE » et sous-ligne :** le verdict Koun (1, N ou 2), avec l'étape qui décide et l'explication du moteur.
- **Nouveau panneau « MOTEUR KOUN — VERDICT 1N2 » :**
  - R1 et R7 ;
  - l'étape qui décide et l'explication complète ;
  - la trace du moteur (chaque règle qui a posé une décision, dans l'ordre) ;
  - la validation FI-5, avec la figure du jour quand la date du match est saisie ;
  - le verdict du Tribunal MILLIONS, pour l'audit.
- **Tribunal MILLIONS :** toujours calculé et affiché, sous le titre « TRIBUNAL (AUDIT) ».
- **Moteur nul :** il diagnostique le Tribunal, pas le verdict Koun.
- **Règle « nul interdit si R1 et R7 angulaires » :** elle ne s'applique pas au verdict Koun. Le panneau le signale quand le cas se présente.

Ce qui ne change pas :

- **La validation du thème** reste celle de MILLIONS. Un thème qu'elle rejette affiche « THÈME NON VALIDÉ » dans la case du verdict. Le verdict Koun reste lisible dans son panneau, marqué « montré pour l'audit ».
- **Les satellites** (deux équipes marquent, 2,5 buts, score exact, incidents) reçoivent les mêmes entrées qu'avant. Sur les 213 thèmes joués, la page d'origine et la page migrée donnent les mêmes sorties : 0 différence en dehors du verdict.

Contrôle : `node outils/verifier_millions.js` lance 513 thèmes dans la page (les 213 joués et 300 tirés au hasard). Il compare la case du verdict, le panneau, les 16 maisons, R1, R7 et FI-5 au moteur Koun calculé hors de la page. Résultat : **0 écart, 0 erreur de page**.

## 2. Ce qui est commun et ce qui diffère

**Commun aux deux systèmes :**

- les 16 figures (mêmes noms, mêmes points, même ordre) ;
- l'addition ;
- les filles ;
- la filiation de M9 à M16 ;
- la résultante locale ;
- R1 et R7 : R1 est la maison qui porte le numéro de la figure de M1, et R7 est six maisons plus loin.

**Différent :**

| | MILLIONS | Koun |
|---|---|---|
| Binôme | f + 2 en boucle (Caput → Via) | paires 1↔3, 2↔4, 5↔7… (Caput ↔ Puer) |
| Figure du jour | une planète par jour. Mercredi : Albus. Vendredi : Puella. | table FI-5. Mercredi : Conjunctio. Vendredi : Amissio ou Caput. Les autres jours, Koun accepte une seconde figure. |
| Maisons angulaires | 1, 4, 7, 10, 13, 16 | 1, 4, 7, 10 |
| Présence d'une figure (validation) | en base seulement | en base ou en résultante |
| Validation du thème | somme 1-4-7-10, plus somme 2-6-8-12 ou 3-5-9-11, plus binôme de M1 présent. Figure du jour seulement en mode 4D. | FI-5 : binôme de M1 dans une maison angulaire, somme 1-4-7-10 présente, somme 3-5-11-15 présente, figure du jour |

## 3. Résultats sur les 213 matchs joués

Résultats réels :

| | tous | dev | jv |
|---|---|---|---|
| R1 gagne / nul / R7 gagne | 97 / 50 / 66 | 59 / 27 / 40 | 38 / 23 / 26 |
| R1 gagne, parmi les matchs décidés | 60 % | 60 % | 59 % |

### 1N2

Verdicts justes, nul compris :

| | tous | dev | jv |
|---|---|---|---|
| Moteur Koun | **141/213 (66 %)** | 90/126 (71 %) | 51/87 (59 %) |
| Tribunal MILLIONS | 78/213 (37 %) | 50/126 (40 %) | 28/87 (32 %) |
| Toujours R1 (référence) | 97/213 (46 %) | 59/126 (47 %) | 38/87 (44 %) |

- **Désaccords :** le Tribunal et Koun ne donnent pas le même verdict sur 121 matchs. Koun a raison 83 fois, le Tribunal 20 fois, aucun des deux 18 fois.
- **Critère qui décide :** c'est presque toujours le critère 2, « orbite de Front en Base » (161 matchs sur 213). Le Tribunal a alors raison 61 fois.
- **Nuls du Tribunal :** il annonce N 6 fois, et il y a eu 1 nul.

### Les signaux de direction MILLIONS, un par un

On a pris 44 sorties :

- les 12 critères du Tribunal ;
- les 23 couches de la chaîne d'audit ;
- la confrontation R1/R7 ;
- la supériorité de la matrice des relations ;
- le sens du score exact ;
- les 6 lignes de la guerre de meute.

Ces 44 sorties se ramènent à **25 signaux distincts**, car plusieurs sorties sont identiques sur tous les matchs. Par exemple, la couche « Relations » et la ligne « résistance » de la guerre de meute donnent la même chose. **11 sorties ne désignent jamais de camp** sur ces matchs :

- critères 1, 8 et 10 ;
- couches 4, 8, 9, 16, 17, 18 et 22 ;
- la ligne « portée » de la guerre de meute.

Pour chaque signal, on compte les justes parmi les matchs décidés. On compare au « hasard » : le même mélange d'appels R1 et R7, sans lien avec le résultat.

**Aucun signal ne bat le hasard nettement sur les deux lots à la fois.** Les plus hauts et les plus bas :

| Signal | tous | hasard | dev | jv |
|---|---|---|---|---|
| Réactivation (critère 11) | 59 % | 50 % | 63 % | 52 % |
| Présence en Base = Axes | 58 % | 50 % | 63 % | 50 % |
| Filiation (critère 9) | 54 % | 50 % | 54 % | 56 % |
| Convergence (couche 20) | 44 % | 50 % | 40 % | 49 % |
| Guerre de meute : front | 42 % | 49 % | 45 % | 38 % |
| Supériorité (matrice des relations) | 46 % | 50 % | 43 % | 51 % |

### Piste : quatre critères qui jouent à l'envers du verdict Koun

Quatre sorties du Tribunal se lisent à l'envers à côté d'une victoire annoncée par Koun :

- critère 3, « protecteur en Base » ;
- critère 6, « flux paritaire » ;
- critère 7, « pression antagoniste » ;
- couche 20, « convergence ».

Quand elles désignent le camp de Koun, sa victoire est moins souvent juste. L'écart se voit aussi bien quand Koun annonce R1 que quand il annonce R7, ce n'est donc pas un effet du mélange R1/R7.

| Les quatre, à côté d'une victoire Koun | Koun juste / nul / autre camp | tous | dev | jv |
|---|---|---|---|---|
| au moins 2 de plus pour Koun | 33 / 13 / 14 sur 60 | **55 %** | 59 % | 48 % |
| un de plus pour Koun | 13 / 2 / 1 sur 16 | 81 % | 80 % | 83 % |
| autant pour que contre | 26 / 4 / 6 sur 36 | 72 % | 89 % | 53 % |
| plus contre Koun | 41 / 3 / 10 sur 54 | 76 % | 76 % | 75 % |

Par camp annoncé, Koun est juste dans ces proportions :

| Koun annonce | au moins 2 de plus pour Koun | sinon |
|---|---|---|
| R1 | 22/42 | 58/82 |
| R7 | 11/18 | 22/24 |

**Ce n'est qu'une piste.** Les quatre critères ont été choisis en regardant ces mêmes 213 matchs. Ils seront revus quand les matchs de décembre auront été joués. Aucune prédiction n'est figée.

### Nul

- **« Nul interdit si R1 et R7 angulaires » (gate MILLIONS) :** la règle est contredite par 9 nuls sur les 54 matchs où les deux pôles sont angulaires (17 %, contre 26 % ailleurs). Le taux est instable : dev 4/36, jv 5/18.
- **Moteur nul de MILLIONS :**
  - « nul par identité » (R1 = R7) sur 5 matchs : 1 nul ;
  - « nul interdit » sur 1 match : pas de nul.
- **Critère 5, « orbite Front / protecteur en Résultante » :** quand il ne désigne aucun camp, il n'y a presque pas de nuls. On compte 4 nuls sur 48 (dev 3/27, jv 1/21), contre 46 sur 165 quand il désigne un camp. C'est une piste pour le nul, à revoir de la même façon.
- **Réactivation :** quand elle désigne un camp, il y a moins de nuls, 16/96 (17 %) contre 34/117 (29 %). Le résultat est le même sur les deux lots.

### Validation du thème

Depuis le 2026-12-04, la page valide le thème avec FI-5, la validation de Koun (§ 7). Les mesures ci-dessous portent sur l'ancienne validation MILLIONS.

MILLIONS valide 106 thèmes sur 213.

Les 107 rejets ont ces causes (un thème peut en cumuler plusieurs) :

| Cause du rejet | Thèmes |
|---|---|
| Binôme de M1 (f + 2) absent | 69 |
| Somme 1-4-7-10 absente (en base) | 43 |
| Somme 2-6-8-12 absente | 50 |
| Somme 3-5-9-11 absente | 38 |

Comparaison avec FI-5 Koun (avec la figure du jour quand la date du match est connue) :

| FI-5 Koun | MILLIONS | Koun juste |
|---|---|---|
| valide | valide | 56/94 (60 %) |
| valide | **rejeté** | **69/94 (73 %)** |
| non valide | valide | 8/12 |
| non valide | rejeté | 8/13 |

- **MILLIONS rejette la moitié des thèmes valides FI-5.** C'est sur ces thèmes rejetés que le verdict Koun est le plus souvent juste (dev 78 %, jv 67 %).
- **Garder la validation MILLIONS** masquerait donc le verdict Koun là où il marche le mieux.

### Deux équipes marquent, volume, score exact, incidents

**Deux équipes marquent.** C'est arrivé dans 114 matchs sur 213 (54 %). Le satellite ne départage pas :

| Annonce du satellite | Les deux ont marqué |
|---|---|
| OUI | 67/127 (53 %) |
| NON | 47/86 (55 %) |

Équipe par équipe, il n'y a pas non plus de signal :

| | a marqué, annonce oui | a marqué, annonce non |
|---|---|---|
| Équipe 1 | 80 % | 84 % |
| Équipe 2 | 66 % | 72 % |

**2,5 buts.** Le satellite annonce « OVER 4.5 / 5.5 » pour 177 matchs sur 213. Sur ces matchs, il y a eu en réalité 3,25 buts en moyenne, et plus de 4,5 buts dans 23 % des cas seulement.

**Score exact.** L'échelle sature :

- « 7-7 » pour 147 matchs ;
- 13,4 buts annoncés en moyenne, contre 3,2 réels ;
- 0 score exact juste sur 213 ;
- le sens du score n'est juste qu'au niveau du hasard (50 %, hasard 52 %).

**Incidents** (108 matchs étiquetés) :

- Le niveau « Très élevé » est annoncé pour 105 matchs. Il y a eu un penalty dans 36 % des matchs, un rouge dans 20 %.
- La nature « ROUGE » est annoncée 17 fois, pour 3 rouges réels (18 %, comme l'ensemble).
- Le camp indicatif ne départage pas : 11/30 pour le penalty, 10/19 pour le rouge.

## 4. Ce qu'on en tire

**1. Le verdict reste celui de Koun.** Le Tribunal MILLIONS (37 %) fait moins bien que « toujours R1 » (46 %). Il ne s'ajoute pas au verdict Koun.

**2. Deux pistes à revoir sur les matchs joués plus tard :**

- la lecture inverse des critères 3, 6, 7 et de la couche 20 à côté d'une victoire Koun ;
- le critère 5 neutre, avec presque pas de nuls.

**3. La validation est la prochaine étape logique.** La validation MILLIONS rejette la moitié des thèmes FI-5, et ce sont ceux où Koun est le plus souvent juste. La migrer vers FI-5 rendrait le verdict publiable sur tous les thèmes du lot.

**4. Les satellites ne sont pas utilisables en l'état :**

- deux équipes marquent : sans écart ;
- 2,5 buts et score exact : l'échelle sature ;
- incidents : le niveau est presque toujours « Très élevé ».

Les satellites de Koun (marquage, incidents) pourront les remplacer à l'étape suivante.

## 5. Refaire les mesures

| Commande | Ce qu'elle fait |
|---|---|
| `python3 outils/millions_verdict.py` | Recopie le moteur et le pont dans la page. À relancer après chaque mise à jour du moteur. |
| `node outils/verifier_millions.js` | Contrôle la page : affichage = moteur, aucune erreur ; validation de la page = FI-5 du moteur (avec le jour de la date), critères et panneau VALIDATION DU THÈME tels que le moteur les donne. |
| `python3 outils/millions_validation.py` | Recopie la validation Koun (`millions/validation-koun.js`) dans la page et y branche verifyTheme16, le panneau VALIDATION DU THÈME, le statut d'un thème refusé et le message d'échec du tirage 4D (§ 7). À relancer après `millions_verdict.py`. |
| `node outils/fouille_millions.js` | Refait toutes les mesures ci-dessus. |
| `python3 outils/millions_theme.py` | Recopie la fenêtre THÈME (`millions/theme-koun.js`) dans la page : base et résultante dans chaque maison, niveaux activés, thèmes dérivés, figures absentes. À relancer après `millions_verdict.py`. Dessous, les maisons de calcul : somme des figures (§ 7). |
| `node outils/verifier_millions_theme.js` | Contrôle la fenêtre THÈME sur 520 thèmes : chaque maison de chaque vue (principal, D1 à Dn, dérivés superposés), le tableau de la chaîne et les figures absentes sont comparés au moteur ; aucun débordement sur ordinateur ni sur téléphone. Maisons de calcul : 87 thèmes, chaque combinaison proposée et des maisons au hasard, couches base et résultante, cliquées dans la page et dans koun.html : même grille, même résultat (11 220 résultats). |
| `python3 outils/millions_carre.py` | Fenêtre CARRÉ : chaque maison ne garde que son numéro et sa figure (base, résultante, niveaux activés comme dans la fenêtre THÈME) ; noms, directions, codes et étiquettes des côtés retirés. À relancer après `millions_theme.py`. |
| `node outils/verifier_millions_carre.js` | Contrôle la fenêtre CARRÉ sur 513 thèmes : chaque maison comparée au moteur, rien d'autre que le numéro dans la case, axes et figure somme intacts, aucun débordement sur ordinateur ni sur téléphone. |
| `python3 outils/millions_resultante.py` | Fenêtre RÉSULTANTE (bouton de la barre) : fabrique `millions/schemas-koun.js` à partir de koun.html (cercle des fronts, cartographie des fronts : même logique, identifiants et classes préfixés `kc`) et le recopie dans la page, liés au thème principal. À relancer après `millions_carre.py`. |
| `node outils/verifier_millions_resultante.js` | Contrôle la fenêtre RÉSULTANTE sur 519 thèmes : cercle et cartographie (4 fronts, sommes de deux fronts, thème réel) identiques à koun.html pour les mêmes mères, maisons du cercle et figures de la feuille de choix comparées au moteur, gestes (maison touchée, figure choisie, rétablie) refaits dans les deux pages, fenêtres qui se ferment l'une l'autre, aucun débordement sur ordinateur ni sur téléphone. |
| `python3 outils/millions_barre.py` | Barre de navigation sur téléphone : sous 800 px, la barre prend la hauteur de ses trois rangées, et les fenêtres (titre, FERMER) et le haut de la page commencent sous elle (la page mesure son bas). Sur ordinateur, rien ne bouge. Ajoute aussi `kounRetour()`, appelée par le bouton Retour d'Android dans l'application MILLIONS : elle ferme la feuille de choix, les archives ou la fenêtre ouverte. À relancer après `millions_resultante.py`. |
| `node outils/verifier_millions_barre.js` | Contrôle la barre de 320 à 1920 px : boutons dans son fond, haut de la page et titre et FERMER des quatre fenêtres dessous et libres, vrai clic sur FERMER, marges d'ordinateur inchangées ; sur un iPhone 13 émulé, chaque fenêtre s'ouvre et se ferme au doigt. |
| `node outils/archive_koun.js` | Archive des matchs (lots, thèmes valides pour Koun, scores réels) dans koun.html (bouton 📁) et dans la page MILLIONS : onglet « ARCHIVE KOUN » du panneau ▤ ARCHIVES (`millions/archive-koun.js`, voir § 6). À relancer après chaque nouveau résultat ou nouveau lot, puis refaire l'APK. |
| `node outils/verifier_millions_archive.js` | Contrôle l'archive de la page : mêmes données que koun.html ; les 527 lignes chargées une à une (mères, équipes, date, championnat, verdict Koun et FI-5 = moteur, case VERDICT FINAL, validation de la page = FI-5 du moteur, panneau de validation et statut du haut, étiquette seulement si la page refuse le thème, ligne du compte) ; filtres ; saisie, export et effacement d'un score ; onglet des sauvegardes ; de 320 à 1920 px, le panneau sous la barre, sans débordement. |
| `python3 outils/millions_surveillant.py` | Recopie le surveillant (`moteur4/surveillant.js`, le même que koun.html) et son panneau (`millions/surveillant-koun.js`) dans la page, place le panneau « 🛡 SURVEILLANT » sous le panneau du moteur Koun et le lance à la fin de chaque calcul (§ 8). À relancer après `millions_verdict.py` et après chaque mise à jour du surveillant. |
| `node outils/verifier_millions_surveillant.js` | Contrôle le surveillant de la page sur 1 108 thèmes (527 matchs de l'archive avec équipes et date, 281 matchs joués, 300 thèmes au hasard) : chaque consigne, chaque point de dérapage, le duel et la trace égaux au surveillant calculé hors de la page ; S10 respectée (chaque ligne affichée = moteur) ; S11 et S13 sur les scores de l'archive ; un affichage faussé exprès est signalé ; un score saisi pour un match à venir est signalé par S13 ; le panneau tient à 390 et 1 400 px ; aucune erreur de page. |
| `python3 outils/millions_accueil.py` | Accueil allégé : retire de la page les quatre fenêtres et les deux écritures de l'en-tête (§ 9), avec le code qui ne servait qu'à elles, et masque sur téléphone la grille « THÈME — 16 MAISONS ». À relancer après les autres outils de la page ; déjà fait, rien ne change. |
| `node outils/competitions_page.js` | Recopie la liste des compétitions (`outils/competitions.js` : 311 compétitions en 23 groupes, « FIFA simulation » en tête) dans koun.html et dans la page MILLIONS (§ 16). À relancer après une modification de la liste. |
| `node outils/verifier_competitions.js` | Contrôle la liste des compétitions et les trois questions à cocher dans les deux pages : liste et propositions de saisie complètes, choix, saisie libre, « FIFA simulation » → mode « Simulation » (koun.html), questions avec les noms saisis, questions cochées écrites dans la question d'intention (fichier 1), effacement, 390 px, aucune erreur de page. |
| `node outils/millions_statistiques.js` | Onglet « ◷ STATISTIQUES » (§ 17) : recopie dans la page les matchs joués (`outils/corpus.js` : thème, score, nom, lot, date, mi-temps) et l'interface `millions/statistiques-koun.js` (coupon, rejeu, carnet : jeu de simulation en jetons fictifs), entre les marqueurs KOUN-STATISTIQUES. Les verdicts ne sont pas recopiés : la page les calcule avec son moteur. À relancer quand un match joué s'ajoute au corpus ou que l'interface change. |
| `node outils/verifier_millions_statistiques.js [dossier]` | Contrôle l'onglet STATISTIQUES : lectures du coupon = lignes du verdict de koun.html (338 thèmes), rejeu = moteur (1N2 et deux marquent sur les matchs joués), ★ et ≈ du coupon = moteur et aucune sur un thème non validé, coupon simple et combiné, solde, règlement des paris (archive, mi-temps des matchs joués, résultat inscrit), retrait, carnet gardé au rechargement, remise à zéro, 390 px, erreurs de page. Avec un dossier, écrit les captures du coupon, du rejeu et du carnet. |
| `node outils/millions_equipes_web.js` | Boutons « 🌐 ÉTAT DES ÉQUIPES SUR LE WEB » et champ « 📊 5 DERNIERS MATCHS » (§ 18 et 19) : recopie `millions/equipes-web.js` dans la page, entre les marqueurs KOUN-EQUIPES-WEB. À relancer quand le module change, puis refaire l'APK. |
| `node outils/verifier_millions_equipes_web.js [dossier]` | Contrôle les boutons 🌐 et le champ des 5 derniers matchs, avec une API football-data.org simulée (format v4) : place sous les équipes, boutons éteints sans nom, adresses Google qui suivent la saisie, la liste des compétitions et les noms posés par la page ; nouvel onglet dans un navigateur, pont `KounApp.ouvrirWeb` dans l'APK, message sur une ancienne APK ; clé demandée, refusée si mal formée, gardée, effacée ; compétitions reconnues, noms français, équipes trouvées puis gardées (aucune nouvelle demande au second clic), 5 derniers matchs (V/N/D, points, buts, tirs au but), équipe ambiguë ou introuvable, recherche incomplète, limite de demandes, clé refusée, période refusée, pas de connexion, lecture par `fetch` dans un navigateur ; adresses acceptées par le pont Java ; permission INTERNET pour MILLIONS seulement (`aapt`) ; 390 px, erreurs de page. Avec un dossier, écrit les captures du champ (clé, matchs simulés). |
| `node outils/verifier_web_java.js` | Contrôle la classe Java `Web` (lecture de football-data.org dans l'APK) sur la JVM, avec un serveur local : adresses et clés acceptées ou refusées, en-têtes envoyés, texte UTF-8, erreur 429, redirection non suivie, réponse trop longue, serveur absent, chaîne rendue à la page. |
| `node outils/koun_simple.js` | Écrit `koun-simple.html` (§ 21) à partir de koun.html : même page et même moteur, seuls la saisie et le verdict restent visibles. Relancé par `bash android/construire_apk.sh simple HEURES`. |
| `node outils/verifier_koun_simple.js [dossier]` | Contrôle Koun Simple : page à jour ; ce qui se voit (titre, saisie, ligne 🏆 Victoire) ; même verdict que koun.html sur 675 thèmes (archive avec équipes et date, et thèmes au hasard), vue « simple » forcée ; entrée rapide et jet de sable dans la page ; 390 px ; erreurs de page ; application discrète et APK (`aapt`). Avec un dossier, écrit la capture. |
| `node outils/verifier_securite.js` | Contrôle la sécurité des deux applications (§ 20) : classe `Garde` sur la JVM (ressources refusées, règles CSP placées dans la page, adresses du navigateur, fichiers enregistrés) ; les deux pages avec leurs règles CSP dans Chromium (rien de refusé à l'ouverture ni pendant le champ des 5 derniers matchs, téléchargement par le pont, un script glissé dans la page ne joint ni internet ni les fichiers ; témoin sans les règles) ; rien dans les pages que les règles refuseraient ; réglages de `MainActivity` ; manifeste et APK (`aapt` : sauvegarde, connexion en clair, débogage, composants, permissions, `Garde` dans le code). |
| `bash android/construire_apk.sh millions` | Application Android MILLIONS (`android/sortie/millions.apk`, paquet `com.koun.millions`, à côté de Koun) : la page 1.html chiffrée dans une WebView plein écran, sans connexion ni permission, signée avec la clé de Koun. `bash android/construire_apk.sh millions 48` : version utilisable 48 heures. À refaire après chaque changement de 1.html. |

## 6. Archive des matchs dans la page (2026-12-04)

Propriétaire : « Ajoute l'archive dans le fichier 1 ». Le panneau ▤ ARCHIVES a maintenant deux onglets :

- **ARCHIVE KOUN** : la même archive que koun.html, avec les trois lots (20 au 25 novembre, 24 au 30 novembre, 1er au 14 décembre), soit 527 matchs dont 243 avec leur score réel.
  - **Filtres :** lot, date, championnat, équipe.
  - **Ce que montre chaque ligne :** le thème en numéros Koun et en figures, le score réel avec penalty et rouge, et « date à confirmer » quand les sources ne sont pas d'accord sur le jour.
  - **« ▶ CHARGER » :** met les quatre mères, les équipes (R1 = domicile), la date et le championnat dans la page, puis relance le calcul. Le verdict Koun lit la date (figure du jour).
  - **Saisie d'un score :** elle est gardée dans le navigateur (même clé que koun.html) et s'exporte dans le même fichier JSON.
- **SAUVEGARDÉS** : les thèmes sauvegardés avec 💾 SAUVEGARDE, comme avant.

Les thèmes de l'archive sont valides pour Koun. L'ancienne validation de MILLIONS n'en acceptait que 254 sur 527 ; depuis que la page valide avec FI-5 (§ 7), les 527 sont validés avec la date de leur match. Une ligne n'est marquée « ✗ THÈME NON VALIDÉ » que si la page refuse le thème ; la ligne du compte donne le nombre de thèmes validés.

## 7. Validation du thème = validation Koun, et maisons de calcul (2026-12-04)

Propriétaire : « La validation du thème prend celle de koun pour le fichier 1 : figure du jour ; binôme de M1 (présence plus adéquate en axe angulaire ou en 3-5-11-15) ; figure somme de l'axe angulaire (présence plus adéquate en axe angulaire ou 3-5-11-15) ; figure somme de 3-5-11-15 (présence plus adéquate dans cet axe-là ou axe angulaire). Aussi niveau thème : maisons de calcul : somme des figures. En bas, où on a les figures absentes. »

**Validation (`millions/validation-koun.js`, recopié par `outils/millions_validation.py`).** verifyTheme16, que lisent le calcul, le tirage 4D, le statut du haut, la publication du verdict et l'archive, renvoie maintenant FI-5 du moteur Koun :

| Critère | Règle de Koun (valide si tous sont remplis) |
|---|---|
| Figure du jour | présente (base ou résultante), quand la date est saisie ; sans date, non vérifiée, comme dans koun.html ; le tirage 4D exige la date |
| Binôme de M1 | impérativement en maison angulaire (1, 4, 7, 10), en base ou en résultante ; 3-5-11-15 ne compte pas (propriétaire, 2026-12-11) |
| Somme de l'axe angulaire (M1+M4+M7+M10) | présente dans le thème |
| Somme de 3-5-11-15 (M3+M5+M11+M15) | présente dans le thème |

- **Panneau VALIDATION DU THÈME :** les quatre critères avec la figure, ses maisons (B base, R résultante), le résultat, puis pour les deux sommes la « présence plus adéquate » : maisons de la figure dans l'axe angulaire et dans 3-5-11-15 (3-5-11-15 d'abord pour sa propre somme). Cette place est montrée ; elle ne change pas la validation de Koun. Pour le binôme de M1, le panneau montre la « maison angulaire exigée » (depuis le 2026-12-11 ; avant, il proposait aussi 3-5-11-15).
- **Statut d'un thème refusé :** les raisons de Koun, par exemple « binôme de M1 (Via) absent » ou « binôme de M1 (…) hors des maisons angulaires (B M3) ».
- **L'ancienne validation MILLIONS** (axe du verdict ∧ (succédent ∨ cadent) ∧ binôme ∧ figure planétaire du jour) reste dans la page sous le nom verifyTheme16Millions, inutilisée.
- **Sur les 281 thèmes joués** (avec leur date quand elle est connue) : la page valide 255 thèmes ; l'ancienne validation en validait 139. 128 thèmes sont validés en plus, 12 ne le sont plus.
- **Sur les 65 536 thèmes, avec chacun des 7 jours :** FI-5 valide 25,5 % des cas (26,4 % sans la figure du jour). Le binôme de M1 est hors des maisons angulaires dans 52,3 % des thèmes. Si le binôme en 3-5-11-15 validait aussi, la part valide passerait à 47,1 %. Ce n'est pas la règle de Koun, et la page ne l'applique pas : la question est posée au propriétaire.
- **Réponse du propriétaire (2026-12-11) :** « Le binôme de M1, pour la validation du thème, doit impérativement être en maison angulaire, c'est pour éviter les faux thèmes. » La règle de Koun reste donc la seule : 3-5-11-15 ne valide pas le binôme. Aucun thème ne change de validation ; seul le panneau change.
- **Précision du propriétaire (2026-12-11) :** « exiger qu'il soit en maison angulaire par sa base ou résultantes ». C'est la règle du moteur (FI-5 : base ou résultante dans une maison 1, 4, 7 ou 10) ; rien ne change.

**Maisons de calcul : somme des figures (fenêtre THÈME, sous les figures absentes).** C'est l'outil de koun.html, avec le même calcul et les mêmes textes, appliqué au thème affiché (le principal, un dérivé, ou le principal dans la vue superposée) :

- **Choix des maisons :** une à une, ou par combinaison proposée (fronts A à D, angulaire complète, semi-angulaire, circuit souverain, diagonales, moulins), ou par les combinaisons de la liste et leur implication.
- **Couche :** base ou résultante.
- **Résultat :** la figure somme, sa présence dans le thème (maisons en base et en résultante), son équivalence (couche base), son caractère et son rythme, et la lecture de la combinaison avec son implication.
- **Changement de vue ou de thème :** les maisons choisies restent.
- **Contrôle :** `node outils/verifier_millions_theme.js` compare 11 220 résultats à koun.html, avec 0 écart.

## 8. Le surveillant dans la page (2026-12-04)

Propriétaire : « Tu violes la règle du surveillant. On travaille sur le présent et le passé, pas le futur ; en plus, ajoute le surveillant au fichier 1. »

**Le même surveillant que koun.html** (`moteur4/surveillant.js`, version 1.4.1 depuis le 2026-12-05). Il est séparé du moteur : il ne calcule aucun verdict et ne corrige rien. Il vérifie les consignes du propriétaire, étape par étape, sur le thème que la page vient de calculer.

| Étapes | Ce que le surveillant contrôle dans MILLIONS |
|---|---|
| 1 à 8 | thème, pôles, blocages, verdict, lignes du verdict : les mêmes contrôles que dans koun.html |
| 9 (S10) | ce que la page affiche est ce que le moteur calcule : le verdict final 1N2 (les deux cases), et dans le panneau du moteur Koun le verdict, son libellé, les pôles, l'étape qui décide, l'explication, la confirmation, la trace et la validation FI-5 |
| 10 (S11, S13) | le score réel du match, s'il est dans l'archive (même thème, mêmes équipes, même date). On juge sur le passé et le présent seulement : un match à venir n'a pas de score et ne compte pas ; un score inscrit pour un match à venir est une erreur |

- **Le panneau « 🛡 SURVEILLANT »** est sous le panneau du moteur Koun. Il montre :
  - un badge : ✔ aucune erreur, ✖ erreurs, ⚠ à trancher ;
  - le point où le moteur dérape, ou le nombre de consignes respectées et l'étape qui a posé le verdict ;
  - le thème, les équipes et la date contrôlés ;
  - le détail : dérapages, duel de R1 et R7, étapes du verdict, consignes étape par étape.
- **Quand il tourne :** à la fin de chaque calcul de la page, et quand un score est saisi ou effacé dans l'archive.
- **Version 1.4.0 (2026-12-04) :** deux consignes de l'étape 5 ont été ajoutées après 9-4-4-8 (Galatasaray – Rizespor). Le verdict y donnait R7, sans que le surveillant signale rien, et le score a été 3-2 pour R1.
  - **S20** (✖), miroir de S14 : la victoire est donnée à un pôle qui ne marque pas selon sa règle de marquage, alors que l'autre pôle marque.
  - **S21** (⚠, à trancher) : dans un duel de boucles différentes, la vérification annonce l'autre pôle que la victoire donnée.
  - Ces deux consignes signalent, elles ne changent aucun verdict (détail : `validation/CONDITIONS-DU-VERDICT.md`).
  - Sur 9-4-4-8, le panneau montre maintenant S20 ✖, S21 ⚠, et S11 ✖ avec le score 3-2.
- **Version 1.4.1 (2026-12-05) :** le surveillant connaît le qualificatif « victoire appuyée par Populus en M15 ». S10 vérifie que la page l'affiche : le badge dans koun.html, le libellé dans le fichier 1. Voir § 11.
- **Version 1.4.2 (2026-12-05) :** le surveillant connaît le qualificatif « victoire assurée ». S10 vérifie que la page l'affiche : le badge « ✔ Assurée » dans koun.html, « · assurée » dans le libellé du fichier 1. Voir § 13.
- **Équipes et date :** ce sont celles du calcul, celles avec lesquelles le verdict affiché a été calculé.
- **Lignes lues :** les lignes du panneau Koun portent un repère `data-l` (`millions/pont-koun.js`). Le surveillant recalcule chaque ligne depuis le moteur (`attenduMillions`) et la compare au texte affiché.
- **Contrôle :** `node outils/verifier_millions_surveillant.js`, sur 1 109 thèmes : 0 écart, et S10 respectée pour les 1 109. Sur les 244 matchs de l'archive avec leur score, S11 donne 142 verdicts justes et 102 démentis par le score (dont 9-4-4-8, 3-2) ; aucun score n'est inscrit pour un match à venir.
- **koun.html** reçoit la même version du surveillant (`outils/colle_moteur.py`). Son affichage et ses contrôles sont inchangés (`node outils/verifier_affichage.js` : 0 différence).

## 9. Accueil allégé (2026-12-04)

Propriétaire : « On continue le boostage du système sur le fichier 1. Maintenant, on réorganise l'interface. Dans la page d'accueil, enlève ces fenêtres ; si possible, supprime-les si elles n'ont pas d'utilité : Σ SOMME DE 8 MAISONS, ▣ INDICATEURS & TENDANCES, FIGURES INCIDENTOGÈNES PRÉSENTES, ⌂ MAISONS VULNÉRABLES. Ces écritures, « Analyse complète • 3 couches • 16 figures • 4 relations • 256 combinaisons » et « ⚽ Match R1 / R7 : M9 / M15 », qui sont dans la fenêtre en tête : enlève-les aussi. »

Outil : `python3 outils/millions_accueil.py`. Chaque fenêtre est supprimée de la page avec le code qui ne servait qu'à elle.

| Retiré | Ce que c'était | Ce qui reste |
|---|---|---|
| Σ SOMME DE 8 MAISONS (sous le thème du contrôle) | somme des figures de 8 maisons choisies, en mode fixe ou en rotation | les maisons de calcul de la fenêtre THÈME font la somme des figures des maisons choisies ; `combineMany8`, utilisée par les validations, reste |
| ▣ INDICATEURS & TENDANCES | résidence, réseau, BTTS, activation et verdict, recopiés | verdict global, détail 1N2 et BTTS, moteurs 1 à 3 de l'audit |
| ♨ FIGURES INCIDENTOGÈNES PRÉSENTES | liste des signaux du moteur incidents | MOTEUR INCIDENTS (verdict, foyers, couches), INDICE FORT, RÉSUMÉ INCIDENTS |
| ⌂ MAISONS VULNÉRABLES (deux fenêtres : colonne de gauche et colonne des incidents) | texte fixe : M6 · Terre / Air, M12 · Eau / Feu, sans calcul | le moteur incidents garde ses maisons vulnérables (`INCIDENT_VULNERABLE_HOUSES`) |
| En-tête : « Analyse complète • … • 256 combinaisons » et « ⚽ Match R1 / R7 : M… / M… » | ligne fixe, et maisons de R1 et R7 | MILLIONS à gauche, le statut du thème (THÈME VALIDÉ) à droite ; sur téléphone, le statut passe sous MILLIONS. R1 et R7 restent dans le panneau du moteur Koun et dans le détail 1N2 |

- **Chaîne d'outils :** tous les outils de la page relancés après l'allègement la laissent identique. L'outil de la fenêtre RÉSULTANTE accepte maintenant le bloc de la validation entre ceux du thème et des schémas (son contrôle d'ordre bloquait depuis l'ajout de la validation).
- **Page :** aucune erreur ni aucun avertissement dans la console, au téléphone comme sur un écran large, et la page ne déborde pas en largeur.
- **Sur téléphone (2026-12-11) :** propriétaire : « enlève les THÈME — 16 MAISONS cases qui s'affichent à l'interface au-dessus du verdict en mode mobile ».
  - Sous 800 px, les colonnes se suivent : la grille des 16 maisons du contrôle du thème passait au-dessus du verdict. Elle y est masquée (même outil, bloc de style `koun-accueil-style`).
  - Sur grand écran, elle reste dans la colonne de gauche. La fenêtre THÈME montre toujours les 16 maisons.

## 10. Migration des pôles dans la fenêtre THÈME (2026-12-05)

Propriétaire : « Pour les deux thèmes indique les migrations des pôles de R. »

- **Moteur :** `KOUN4.migrationPoles(L)` (`moteur4/moteur.js`). Pour R1 et R7, il donne :
  - la maison, la même dans les deux thèmes ;
  - la figure et son front dans le thème principal, puis dans le thème de vérification ;
  - la migration : même front, front prédateur, front protecteur ou front proie ;
  - « immobile » quand la maison garde la même figure.

  C'est une information seulement : la décision 1N2 n'en dépend pas. L'étude est dans `validation/ETUDE-MIGRATION-POLES.md`.
- **Fichier 1 :** dans la fenêtre THÈME, vues THÈME PRINCIPAL et D1 (thème de vérification), une petite fenêtre « MIGRATION DES PÔLES » à gauche de M15 et M16 (`millions/theme-koun.js`, recopié par `python3 outils/millions_theme.py`). Les autres dérivés et la vue superposée ne l'ont pas.
- **koun.html :** sous la pyramide, en vue simple et en vue double (« Afficher le thème de vérification »).
- **Contrôles :**
  - `node outils/verifier_millions_theme.js` : 588 thèmes, 1 172 fenêtres de migration recalculées hors de la page, 0 écart. La fenêtre ne couvre ni aucune maison ni la fenêtre du verdict, à 1 400 et à 390 px.
  - `node outils/verifier_affichage.js` : 352 thèmes identiques au moteur, en vue principale et en vue somme (où la migration n'est pas affichée).
  - `node outils/verifier_millions.js`, `node outils/verifier_millions_surveillant.js`, `node outils/tester_moteur4.js` et `node outils/constantes.js` : 0 écart.
- **APK :** `koun.apk` et `millions.apk` refaits (version 2026-12-05).

## 11. Victoire appuyée par Populus en M15 (2026-12-05)

Propriétaire : « Oui », pour afficher « victoire appuyée (Populus en M15) » à côté du verdict, sans changer la décision.

- **Moteur :** `V.decision.appuyee`, avec son bilan sur les matchs joués : 22 victoires justes sur 26 ; voir `validation/CONDITIONS-DU-VERDICT.md`.
- **Panneau Koun du fichier 1** (`millions/pont-koun.js`) :
  - le libellé se termine par « · appuyée (Populus en M15) » ;
  - l'explication du moteur donne le bilan ;
  - la trace montre l'étape « victoire appuyée par Populus en M15 (qualificatif) ».
- **Surveillant 1.4.1 :** il connaît cette étape et vérifie le libellé (S10) ; dans koun.html, il vérifie aussi le nouveau badge.
- **Contrôles :**
  - `node outils/verifier_millions.js`, `node outils/verifier_millions_surveillant.js` et `node outils/verifier_affichage.js` : 0 écart ;
  - `node outils/verifier_tout.js` : les 65 536 thèmes ;
  - `node outils/constantes.js` : 31 chiffres à jour.
- **APK :** `koun.apk` et `millions.apk` refaits.

## 12. Migration des pôles sur toute la chaîne des dérivés (2026-12-05)

Propriétaire : « Essaie de voir sur toutes les dérivations jusqu'à la boucle finale, les migrations des pôles R. »

- **Moteur :** `KOUN4.migrationDerives`. Pour chaque thème de la chaîne (principal, D1 … Dn), il donne :
  - la figure et le front de R1 et de R7 (leurs maisons ne changent pas) ;
  - leur relation : même front, R1 attaque R7, R7 attaque R1 ou fronts binômes ;
  - la migration de chaque pôle depuis le thème précédent ;
  - puis la migration qui referme la boucle.
  
  C'est une information : la décision 1N2 n'en dépend pas.
- **Fichier 1, tableau « CHAÎNE DES THÈMES DÉRIVÉS »** (vues des dérivés et vue superposée de la fenêtre THÈME, `millions/theme-koun.js`) :
  - la colonne R1 · R7 donne une ligne par pôle : « R1 Amissio (B) · front prédateur » ;
  - sous ces deux lignes, la relation des pôles ;
  - la ligne « Après Dn » donne la migration qui referme la boucle.
- **koun.html :** le même tableau, dans la vue « thèmes dérivés ».
- **Contrôles :**
  - `node outils/verifier_millions_theme.js` : chaque ligne du tableau et la fermeture de la boucle, recalculées hors du moteur, sur 585 chaînes : 0 écart ;
  - `node outils/verifier_affichage.js` : 80 thèmes dans la vue « thèmes dérivés » de koun.html, 0 écart ;
  - `node outils/verifier_tout.js` : les 65 536 thèmes. Les maisons restent fixes, le premier pas est la migration principal → vérification, et les pas comme la fermeture sont bien calculés.
- **Étude :** `validation/ETUDE-MIGRATION-POLES.md`, § 9.
- **APK :** `koun.apk` et `millions.apk` refaits.

## 13. Victoire assurée (2026-12-05)

Propriétaire : « D'après tout ce qu'on a étudié, fouille pour mettre un ou des cas de victoire assurée sans contestation. »

- **Résultat de la fouille :** aucune victoire n'est sûre à 100 % sur les matchs joués. Deux cas s'en approchent : 29 victoires sur 31, et le vainqueur annoncé n'a perdu qu'une fois (126 premiers et jamais vus 25/25, après le dernier réglage 4/6).
- **Moteur :** `V.decision.assuree`, qualificatif seulement : la décision ne change pas.
  - Cas « appuyee » : Populus en M15 et aucun dérivé n'annonce le perdant, 12 sur 13.
  - Cas « attaque » : victoire nette du pôle attaqué, 17 sur 18.
  - Détail : `validation/CONDITIONS-DU-VERDICT.md` et `validation/ETUDE-VICTOIRE-ASSUREE.md`.
- **Panneau Koun du fichier 1** (`millions/pont-koun.js`) :
  - le libellé se termine par « · assurée » ;
  - l'explication du moteur donne le cas et son bilan ;
  - la trace montre l'étape « victoire assurée (qualificatif) ».
- **koun.html :** badge vert « ✔ Assurée » à côté du verdict, le texte du moteur en infobulle.
- **Surveillant 1.4.2 :** il connaît cette étape et vérifie le libellé et le badge (S10).
- **Contrôles :**
  - `node outils/verifier_millions.js`, `node outils/verifier_millions_surveillant.js`, `node outils/verifier_millions_theme.js` et `node outils/verifier_affichage.js` : 0 écart ;
  - `node outils/verifier_tout.js` : les deux cas recalculés sans le code du moteur, sur les 65 536 thèmes ;
  - `node outils/constantes.js` : 32 chiffres à jour ;
  - `node outils/victoire_assuree.js` : le bilan par cas et par lot.
- **APK :** `koun.apk` et `millions.apk` refaits.

## 14. Structure atomique dans la fenêtre RÉSULTANTE (2026-12-05)

Propriétaire : « Maintenant on crée une cartographie du nom de structure atomique. La représentation : trois cercles, petit, moyen et grand. Cercle grand : les 8 premières figures y sont gravées ; le moyen : les 4 suivantes en respectant les dispositions, exemple M1 et M2 donnent M9, M9 doit être entre et sous M1 et M2. Ainsi de suite. »

- **Le dessin :**
  - grand cercle : M1 à M8 ;
  - cercle moyen : M9 à M12, chacune entre et sous ses deux figures ;
  - petit cercle : M13 et M14 ;
  - noyau : M15 ; M16 (M15 + M1) entre le noyau et M1.
  
  Le détail est dans `moteur3/STRUCTURE-ATOMIQUE.md`.
- **koun.html :** section « Structure atomique », sous le « Cercle des fronts » (`node outils/atome_page.js`).
- **Fenêtre RÉSULTANTE du fichier 1 :**
  - le même dessin, en troisième schéma, avec le thème principal de la page (`python3 outils/millions_resultante.py`) ;
  - titre : « RÉSULTANTE — CERCLE, CARTOGRAPHIE DES FRONTS ET STRUCTURE ATOMIQUE ».
- **Contrôles :**
  - `node outils/verifier_atome.js` : 587 thèmes dans koun.html et 151 dans le fichier 1 (même dessin), gestes, calculs de la page, mise en page 390 et 1 400 px : 0 écart ;
  - `node outils/verifier_millions_resultante.js` et `node outils/verifier_millions_barre.js` : 0 écart.
- **APK :** `koun.apk` et `millions.apk` refaits.


## 15. Égalité de l'axe angulaire et terrain de nul (2026-12-05)

Propriétaire : « Vas y » (réponse à la proposition : intégrer l'axe angulaire du thème des filles au moteur, et afficher le « terrain de nul » comme qualificatif).

- **Moteur, règle « axe angulaire du thème des filles → égalité »** (`axeAngulaireFilles`, étape `axe-angulaire`, après la somme symétrique) :
  - le signal : R7 passe dans son front proie du thème principal à son thème des filles (M5 à M8 prises comme mères) ;
  - le cas : en plus, R7 passe dans son front prédateur de la vérification à la vérification des filles, ou M10 garde son front ;
  - une victoire devient égalité, sauf si la règle A (victoire verrouillée), les pôles identiques ou le départage du même front la gardent ;
  - matchs joués : 16 nuls sur 21 dans ce cas ; 11 victoires changées en égalité, dont 9 nuls ; verdicts justes 168 → 175 (dev +2, jv +1, nouveau +4) ; 2 perdus (Al Kholood – Al Khaleej 2-1, Blackburn 1-0) ;
  - puis la victoire assurée garde aussi la victoire (§ 16) : Blackburn reste une victoire, 176.
- **Moteur, qualificatif « terrain de nul »** (`terrainNul`, `V.decision.terrainNul`) : aucun niveau n'est simple à la fois dans M13 et M14, donc aucun passage 1 + 1 → 2 vers le juge (q = 0 ; le juge Via y est toujours). 29 nuls sur 75 dans ce cas (39 %), 41 sur 207 sinon (20 %). La décision ne change pas. Détail : `validation/DECODAGE-JUGE.md`.
- **Le lot « nouveau » a servi à ce réglage :** le bilan hors réglage repart de zéro (lot « apres » dans `outils/corpus.js`, vide pour l'instant). Avant ce réglage, le moteur avait 27 justes sur 69, contre 29 pour « toujours le domicile ».
- **Panneau Koun du fichier 1** (`millions/pont-koun.js`) :
  - libellé « égalité · axe angulaire des filles » ;
  - « · terrain de nul » à la fin du libellé, pour une égalité comme pour une victoire ;
  - la trace montre les étapes « axe angulaire du thème des filles → égalité » et « terrain de nul (qualificatif) ».
- **koun.html :**
  - le verdict « Égalité (axe angulaire) » ;
  - badge bleu « ≈ Terrain de nul » à côté du verdict, le texte du moteur en infobulle.
- **Surveillant 1.5.0 :**
  - il connaît les deux étapes et vérifie le libellé et le badge (S10) ;
  - nouvelle consigne S22 : l'axe est recalculé à part ; sur les 65 536 thèmes, 4 746 bons, 1 318 à trancher (victoire gardée par une autre règle du propriétaire), 0 erreur ;
  - S8 passe de 3 839 à 4 921 erreurs : comme pour les égalités de la vérification et de la somme, la hiérarchie fait marquer un seul pôle (exemple : Arsenal – Manchester City, 2-2).
- **Contrôles :**
  - `node outils/verifier_tout.js` : l'axe et le terrain de nul recalculés sans le code du moteur, sur les 65 536 thèmes ;
  - `node outils/constantes.js` : 34 chiffres à jour ;
  - `node outils/verifier_affichage.js`, `node outils/verifier_millions.js`, `node outils/verifier_millions_surveillant.js` et `node outils/verifier_millions_theme.js` : 0 écart, aucune erreur de page.
- **APK :** `koun.apk` et `millions.apk` refaits.

## 16. Victoire assurée contre l'axe, liste des compétitions et questions à cocher (2026-12-05)

Propriétaire : « Ok vas » (la victoire assurée garde la victoire contre l'axe angulaire), puis : « au niveau du champ de compétition championnats mets tous les championnats dedans, ainsi que FIFA simulation, et au niveau options question à cocher ajoute les : équipe 1 saisie va-t-il gagner le match dans le temps réglementaire ? Un penalty ou rouge sera-t-il sifflé dans cette rencontre entre équipe 1 et équipe 2 ? Nul ou victoire dans cette rencontre ? »

- **Moteur :**
  - dans un cas de l'axe angulaire, une victoire assurée reste une victoire (`casAssuree`, le même calcul que le qualificatif) ;
  - Blackburn – Charlton 1-0 reste une victoire de R1 : verdicts justes 175 → 176 (dev 92/126, jv 53/87, nouveau 31/69) ;
  - les verdicts des dérivés, lus par le cas « appuyée », sont pris sur deux niveaux (`ASSUREE_NIVEAU`) : sans cela, 6 thèmes se disaient assurés alors qu'un dérivé affiché annonçait le perdant. Détail : `validation/ETUDE-VICTOIRE-ASSUREE.md`, dernière section.
- **Surveillant 1.5.1 :** S22 respectée quand la victoire assurée garde la victoire ; les autres garde-fous restent à trancher (1 182 thèmes au lieu de 1 318).
- **Liste des compétitions** (`outils/competitions.js`, recopiée par `node outils/competitions_page.js`) :
  - 311 compétitions en 23 groupes : « FIFA simulation » en tête, compétitions mondiales et continentales, puis les championnats et coupes par pays (Angleterre, Espagne, Italie, Allemagne, France, Sénégal, toute l'Europe, toute l'Afrique, les Amériques, l'Asie et l'Océanie) ;
  - les noms courts de l'archive (Premier League, Liga, Ligue 1…) sont gardés ;
  - **fichier 1 :** le champ « COMPÉTITION / CHAMPIONNAT » de l'information 4D a une liste déroulante ; la saisie reste libre, avec les mêmes noms proposés en tapant ;
  - **koun.html :** nouveau champ « Compétition / championnat » dans la fiche du match, gardé avec le thème enregistré ; « FIFA simulation » met le mode de jeu sur « Simulation ».
- **Questions à cocher :**
  - « {équipe 1} va-t-il gagner le match dans le temps réglementaire ? » ;
  - « Un penalty ou un rouge sera-t-il sifflé dans cette rencontre entre {équipe 1} et {équipe 2} ? » ;
  - « Nul ou victoire dans cette rencontre ? » ;
  - les noms saisis s'y écrivent ;
  - **koun.html :** sous les trois questions qui existaient, dans « Questions posées au thème » ;
  - **fichier 1 :** sous la question d'intention. Une question cochée s'y écrit, une question décochée s'en retire. Elle suit les noms saisis.
- **Contrôles :**
  - `node outils/verifier_tout.js` : toutes les conditions sur les 65 536 thèmes ;
  - `node outils/constantes.js` : 34 chiffres à jour ;
  - `node outils/verifier_competitions.js` (nouveau) : la liste et les questions dans les deux pages, 0 écart ;
  - `node outils/verifier_affichage.js`, `node outils/verifier_millions.js`, `node outils/verifier_millions_surveillant.js`, `node outils/verifier_millions_theme.js`, `node outils/verifier_millions_archive.js` : 0 écart, aucune erreur de page.
- **APK :** `koun.apk` et `millions.apk` refaits.

## 17. Onglet STATISTIQUES : jeu de simulation en jetons fictifs (2026-12-05)

Propriétaire : « Peux tu insérer au niveau statistique une interface de simulation de l'interface 1xbet, un jeu de simulation ». Sur les quatre maquettes proposées (coupon, rejeu de l'archive, match virtuel en direct, carnet), « Vas y » pour le conseil : le coupon et le carnet, puis le rejeu. Le match virtuel en direct n'est pas construit.

- **Principes :**
  - style générique de site de paris, aux couleurs de MILLIONS : ni le nom, ni le logo, ni les couleurs d'un site réel ;
  - jetons fictifs seulement (10 000 au départ) ; rien ne sort de l'appareil ;
  - affichage = moteur (S10) ; seuls les matchs joués comptent (S13).
- **Ouverture :** le bouton « ◷ STATISTIQUES » de la barre ouvre un panneau, comme ▤ ARCHIVES, à trois onglets : Coupon, Rejeu, Carnet. FERMER ou un autre bouton de la barre le ferme.
- **Coupon :**
  - le match calculé dans la page : mères, équipes, date et championnat de l'information 4D ;
  - 15 marchés en 4 groupes : 1N2, double chance, deux marquent, chaque équipe marque ; total de buts 1,5, 2,5 et 3,5 ; but en 1re mi-temps, chaque équipe en 1re et en 2e mi-temps ; rouge, penalty ;
  - ★ = lecture du moteur Koun de la page, tirée des mêmes fonctions (`verdict`, `hierarchie`, `incidentVerdict`) et avec les mêmes mots que les lignes du verdict de koun.html ; ≈ = lecture « possible » ;
  - pas de ★ sur le total de buts : koun.html dit « pas de verdict » ; l'estimation (≈ x buts) est montrée ;
  - aucune ★ quand Koun ne valide pas le thème (FI-5) : son verdict n'est alors pas publié ;
  - le surveillant de la page est rappelé ; avec une erreur : « lecture à prendre avec prudence » ;
  - sous chaque ★, ce que la même lecture a donné sur les matchs joués, et la cote juste (1 ÷ taux) :
    - 1N2 : par qualificatif ; quand il y en a plusieurs, la cote la plus prudente ;
    - deux marquent, chaque équipe marque ;
    - mi-temps : sur les 101 matchs dont la mi-temps est connue ;
    - pas de bilan pour le rouge et le penalty, qui ne sont pas relevés dans les matchs joués ;
  - les cotes sont saisies par l'utilisateur, dans le coupon ou avec « ✎ Saisir les cotes » sur les issues ; elles sont gardées par match ;
  - simple (une mise par pari) ou combiné (cotes multipliées, une issue par marché et par match) ; la mise est contrôlée contre le solde.
- **Carnet :**
  - les paris validés, gardés dans le navigateur (clés `millions_paris…`) ;
  - réglés tout seuls par le score réel, cherché dans cet ordre :
    1. l'archive de la page, scores saisis compris (même thème, mêmes équipes, même date) ;
    2. les matchs joués (score et mi-temps) ;
    3. sinon, « Inscrire le résultat » ne demande que ce qui manque : score, mi-temps, rouge, penalty ;
  - un penalty ou un rouge marqué « probable » dans l'archive n'est pas pris pour un fait ;
  - un combiné est perdu dès qu'une sélection perd, gagné quand toutes gagnent ; « Retirer » rend la mise d'un pari en attente ;
  - bilan : mises, retours, gain ou perte ; suivre la ★ de Koun ou non ; par marché, par compétition, par règle de Koun (paris 1N2) ;
  - remise à zéro en deux temps.
- **Rejeu :**
  - le verdict du moteur de la page sur les 282 matchs joués (`window.KOUN_JOUES`). Seuls les matchs sont recopiés d'`outils/corpus.js` ; la page calcule les verdicts à l'ouverture, en moins d'une seconde ;
  - marché 1N2 ou deux marquent ; mise et cote réglables ; filtres par lot, verdict, règle et qualificatif ; courbe du solde qui montre le match touché du doigt ;
  - 1N2 : 176/282 justes (62,4 %). À la cote 1,80, le solde passe de 10 000 à 13 480 jetons (+12,3 %) ; il faut une cote au-dessus de 282 ÷ 176 = 1,602 pour gagner, soit 1,61 au moins (à 1,60, le rejeu perd encore 40 jetons) ;
  - deux marquent : 156/282 justes ;
  - par qualificatif : assurée 29/31, appuyée 22/25, nette 46/58, contredite 59/87, terrain de nul 47/75, sans qualificatif 51/100 ;
  - la page le dit :
    - les règles ont été réglées sur ces matchs, le rendement est donc optimiste ;
    - aucun match n'a encore été joué depuis le dernier changement des règles (lot « après » vide) ;
    - la cote est supposée : l'archive n'a pas les cotes réelles.
- **Lectures du coupon sur les matchs joués** (la page les montre sous chaque ★ ; le moteur n'est pas changé) :
  - verdict : 1 juste 96/153 (63 %), N 40/72 (56 %), 2 40/57 (70 %) ;
  - deux marquent : « oui » 122/213 (57 %), « non » 34/69 (49 %) ;
  - R1 marque : « Marque (assuré) » 26/38 (68 %), « Marque » 155/187 (83 %), « Marque possible » 30/33 (91 %), « Ne marque pas » 8/24 (33 %) ;
  - R7 marque : « Marque (assuré) » 27/38 (71 %), « Marque » 121/168 (72 %), « Marque possible » 18/27 (67 %), « Ne marque pas » 20/49 (41 %) ;
  - mi-temps (101 matchs) : but en 1re mi-temps « oui » 43/56 (77 %), « pas de but » 17/45 (38 %) ; R1 marque en 1re 10/23, R7 en 1re 12/19, R1 en 2e 24/41, R7 en 2e 17/39 ;
  - à noter pour le propriétaire :
    - « ne marque pas », « deux marquent : non » et « pas de but en 1re mi-temps » se trompent plus souvent qu'elles ne tombent juste ;
    - pour R1, « Marque (assuré) » tombe juste moins souvent que « Marque » et « Marque possible ».
- **Contrôles :**
  - `node outils/verifier_millions_statistiques.js [dossier]` (nouveau), 0 écart, aucune erreur de page :
    - 338 thèmes (les 282 matchs joués et des thèmes de l'archive) : le coupon les lit exactement comme les lignes du verdict de koun.html ;
    - rejeu = moteur : 176/282 et 156/282 ; solde, rendement et cote de rentabilité aux cotes 1,80 et 2,00 ; à la cote affichée « rentable » (1,61), le solde gagne ; à 1,60, il ne gagne pas ;
    - ★ et ≈ du coupon = moteur ; aucune sur un thème non validé ;
    - coupon simple et combiné, solde ;
    - règlement par l'archive, par la mi-temps des matchs joués, par un résultat inscrit ; retrait ; rechargement ; remise à zéro ;
    - rien ne déborde à 390 px ;
  - les autres contrôles de la page (`verifier_millions*.js`, `verifier_competitions.js`) : 0 écart, aucune erreur de page.
- **APK :** `millions.apk` refait.

## 18. État des équipes sur le web (2026-12-05)

> Mis à jour le même jour par le § 19 : « Face-à-face » ouvre le champ des 5 derniers matchs (la recherche Google du match devient un lien de ce champ), et MILLIONS a maintenant la permission INTERNET pour lire football-data.org. Koun reste sans permission.

Propriétaire : « Il est possible dans le champ de saisie les informations des équipes avoir un bouton accès à l'internet pour récolter les données statistiques des deux équipes concernées c'est-à-dire pour avoir l'état potentiel de l'équipe ».

- **Où :** dans le panneau INFORMATION 4D, sous ÉQUIPE DOMICILE et ÉQUIPE EXTÉRIEURE, la ligne « 🌐 ÉTAT DES ÉQUIPES SUR LE WEB » a trois boutons :
  - « 🌐 Forme : équipe 1 » et « 🌐 Forme : équipe 2 » : recherche Google « nom + football + compétition ». Google y montre en général les derniers résultats, le classement et les prochains matchs ;
  - « 🌐 Face-à-face : équipe 1 – équipe 2 » : recherche « équipe 1 vs équipe 2 » (fiche du match, confrontations, compositions).
- **Comportement :**
  - les boutons suivent la saisie, la liste des compétitions et les noms posés par la page (archive, coupon), qui passent par `updateInformation4D` ;
  - la compétition aide Google à reconnaître l'équipe (Dundee, Inter…). Elle n'est pas ajoutée pour « FIFA simulation » ;
  - sans nom, les boutons sont éteints ; touchés, ils disent ce qu'il faut saisir.
- **Sans permission, l'application reste hors ligne :**
  - dans l'APK, la page ne quitte jamais l'application. Le bouton passe l'adresse au pont `KounApp.ouvrirWeb` (`MainActivity.java`), qui la confie au navigateur du téléphone (intention ACTION_VIEW) ;
  - le pont n'accepte qu'une recherche Google en https ;
  - l'application elle-même ne se connecte pas : le manifeste n'a toujours aucune permission, pas même INTERNET ;
  - dans un navigateur d'ordinateur, le lien s'ouvre dans un nouvel onglet ;
  - une ancienne APK, sans ce pont, affiche : « Cette version de l'application ne sait pas ouvrir le navigateur : installez la nouvelle version de MILLIONS. »
- **Ce que ça ne change pas :** ces données du web ne changent ni le thème, ni la validation, ni le verdict de Koun (affichage = moteur, S10). La note sous les boutons le dit.
- **Pas de données dans la page, pour l'instant :** les afficher dans la page demanderait :
  - un compte et une clé chez un fournisseur de statistiques ;
  - la permission INTERNET dans l'APK.

  Les offres gratuites couvrent surtout les grands championnats. La décision revient au propriétaire.
- **Contrôles :**
  - `node outils/verifier_millions_equipes_web.js [dossier]` (nouveau), 0 écart, aucune erreur de page ;
  - les autres contrôles de la page (`verifier_millions*.js`, `verifier_competitions.js`, `verifier_millions_statistiques.js`) : 0 écart, aucune erreur de page.
- **APK :** `millions.apk` refait (version 26120519), avec le pont `ouvrirWeb`.

## 19. Les 5 derniers matchs des deux équipes (2026-12-05)

Propriétaire : « Créé un champ où affiche la performance des deux équipes sur leurs 5 derniers matchs récents après avoir cliqué bouton Face-à-face des deux équipes ».

- **Où :** « 🌐 Face-à-face » ouvre, sous les boutons, le champ « 📊 5 DERNIERS MATCHS ». Pour chaque équipe :
  - V, N ou D pour chacun des 5 derniers matchs terminés, du plus récent au plus ancien ;
  - le total : victoires, nuls, défaites, points (sur 15), buts marqués et encaissés ;
  - une ligne par match : date, compétition, domicile ou extérieur, adversaire, score vu de l'équipe, résultat. « tab » signale des tirs au but ; le match compte alors comme un nul ;
  - en tête du champ, les points pris par chaque équipe.

  Le champ garde le lien « 🌐 Recherche Google du match » (l'ancien Face-à-face). ✕ le ferme ; il se ferme aussi quand les équipes changent.
- **Source : football-data.org, offre gratuite.** C'est la seule offre gratuite trouvée qui donne la saison en cours :
  - l'offre gratuite d'API-Football refuse la saison en cours ;
  - celle de TheSportsDB ne donne que les matchs à domicile et ne cherche que « Arsenal ».

  Ce que donne football-data.org :
  - 12 compétitions : Premier League, Championship, Liga, Serie A, Bundesliga, Ligue 1, Eredivisie, Liga Portugal, Brésil Série A, Ligue des champions, Euro et Coupe du monde ;
  - pas l'Écosse, la Ligue 2, la Liga 2, la Turquie, la Suisse, la Russie ni l'Afrique ;
  - 10 demandes par minute, usage non commercial, scores différés.
- **La clé :**
  - il faut une clé gratuite : inscription sur football-data.org, la clé arrive par e-mail ;
  - la première fois, le champ explique comment l'obtenir et la demande ; un bouton ouvre la page d'inscription ;
  - elle est gardée sur l'appareil (`localStorage`, `millions_cle_fd`) ; « ⚙ Clé » la change ou l'efface.
- **Comment la page trouve les équipes :**
  - elle lit d'abord la liste de la compétition du panneau. Les noms de la liste des compétitions et de l'archive sont reconnus : « Eredivisie », « Pays-Bas », « Portugal », « Brésil »… ;
  - puis elle lit les autres listes, au plus 6 par clic à cause de la limite de 10 demandes par minute. Si la recherche n'est pas finie, le champ dit « Recherche incomplète » : il faut toucher encore Face-à-face une minute plus tard ;
  - les listes (identifiant et noms seulement) sont gardées 14 jours, les matchs 5 minutes ;
  - les noms français sont acceptés : Fribourg, Bayern Munich, Inter Milan, ADO La Haye, PSG, OM, Rennes… ;
  - hors de la compétition choisie, seuls les mots identiques comptent : Queen's Park n'est pas Queens Park Rangers ;
  - si plusieurs équipes sont possibles (« Manchester »), le champ demande de préciser.
- **Messages du champ :**
  - équipe introuvable ;
  - compétition hors de l'offre gratuite : seuls les matchs des 12 compétitions apparaissent ;
  - limite atteinte : « réessayez dans 33 s » ;
  - clé refusée : le champ redemande la clé ;
  - pas de connexion ;
  - période refusée : la page redemande la saison en cours.
- **Android :**
  - `android/construire_apk.sh` ajoute la permission INTERNET à MILLIONS seulement ; Koun reste sans aucune permission ;
  - la page ne se connecte pas elle-même. Le pont `KounApp.lireWeb` (`MainActivity.java`, classe `Web`) lit l'adresse hors du fil de l'écran et rend la réponse à la page ;
  - le pont n'accepte que l'API football-data.org en https, et une clé faite de lettres et de chiffres ;
  - `ouvrirWeb` accepte aussi le site football-data.org, pour l'inscription ;
  - dans un navigateur d'ordinateur, la page lit par `fetch`. Si le site refuse une page ouverte depuis un fichier, le champ le dit.
- **Ce que ça ne change pas :** ces données ne changent ni le thème, ni la validation, ni le verdict de Koun (S10). La note du champ le dit.
- **Limites :**
  - le vrai football-data.org n'a pas pu être interrogé d'ici, car le réseau est fermé. Les contrôles utilisent une API simulée, au format v4 décrit par le fournisseur ; le premier essai réel se fera sur le téléphone ;
  - si le fournisseur répond autrement, le champ affiche son message.
- **Contrôles :**
  - `node outils/verifier_millions_equipes_web.js [dossier]`, avec l'API simulée : 0 écart, aucune erreur de page ;
  - `node outils/verifier_web_java.js` (nouveau) : la classe Java `Web` sur la JVM, 0 écart ;
  - les autres contrôles de la page (`verifier_millions*.js`, `verifier_competitions.js`, `verifier_millions_statistiques.js`) : 0 écart, aucune erreur de page ;
  - `aapt` : `millions.apk` n'a que la permission INTERNET. Koun, construite pour l'essai puis remise comme avant, n'en a aucune.
- **APK :** `millions.apk` refait, avec le pont `lireWeb` et la permission INTERNET.
- **Sources (2026-12-05) :**
  - [football-data.org : inscription](https://www.football-data.org/client/register) ;
  - [football-data.org : ressource Team, filtres des matchs d'une équipe](https://docs.football-data.org/general/v4/team.html) ;
  - [football-data.org : règles d'usage](https://docs.football-data.org/general/v4/policies.html) ;
  - [API-Football : saison en cours refusée par l'offre gratuite (rapport d'un développeur)](https://github.com/MatrixLabSports/MATRIX-LAB/issues/3) ;
  - [TheSportsDB : documentation (clé gratuite limitée)](https://www.thesportsdb.com/documentation).

## 20. Sécurité des applications (2026-12-05)

Demande du propriétaire : « Peux tu faire pour que personne ne puisse pirater l'application ni mon téléphone ».

- **Ce qui est fait (Koun et MILLIONS, même code Android ; nouvelle classe `Garde`) :**
  - **Page coupée d'internet.** La WebView ne charge rien du réseau (`setBlockNetworkLoads`). Elle refuse toute ressource http, https, ws ou ftp, et tout fichier du téléphone hors de l'application (`shouldInterceptRequest` : réponse vide, code 403). La lecture de football-data.org (MILLIONS) se fait hors de la page, par la classe `Web`, vers cette seule API.
  - **Règles CSP ajoutées à la page** au chargement (balise meta juste après `<head>`, avant tout script). Aucun script, aucune image, aucune police, aucune connexion ne vient d'ailleurs ; seules les données de la page passent (data:, blob:). Un script glissé dans la page ne peut donc rien envoyer.
  - **Fichiers fermés.** Une page ouverte depuis l'application ne lit aucun autre fichier.
  - **Débogage fermé.** Personne ne peut lire ni piloter la page depuis un ordinateur branché au téléphone.
  - **Caméra, micro et position** refusés à la page. Pas de contenu http dans une page https, pas de formulaires mémorisés.
  - **Pont de l'application : trois fonctions seulement.**
    - Le navigateur ne s'ouvre que sur une recherche Google ou le site football-data.org, en https, sans caractère piégé.
    - Un téléchargement n'enregistre qu'un fichier JSON : nom en `.json`, contenu qui commence par `{` ou `[`, au plus 64 Mio. Jamais une application (APK) ni une page qu'on ouvrirait ensuite depuis Téléchargements.
    - Depuis le 2026-12-11 (§ 38), aussi l'image du thème : nom en `.png`, contenu qui commence par la signature PNG et le bloc IHDR, enregistrée dans Images/Koun.
    - Les notes de la fenêtre « ✎ NOTE » (§ 39) s'exportent comme les scores saisis : un fichier JSON `notes-koun-AAAA-MM-JJ.json` dans Téléchargements, rien de plus.
  - **Manifeste :**
    - pas de sauvegarde automatique des données de l'application (`allowBackup="false"`) ;
    - aucune connexion en clair (`usesCleartextTraffic="false"`) ;
    - pas de débogage, une seule activité ;
    - Koun sans permission, MILLIONS avec INTERNET seulement.

    Le script de construction refuse un manifeste ou une APK qui s'en écarte.
  - **Conséquence pour l'utilisateur :** les scores saisis ne suivent plus tout seuls sur un nouveau téléphone. Les exporter avant (fichier JSON).
- **Ce qui reste, et que le propriétaire décide :**
  - **Le dépôt GitHub est public.** Il contient la clé de signature des APK : `android/cle/koun.keystore`, mot de passe « android », demandée le 2026-11-29. Avec elle, n'importe qui peut signer une fausse « mise à jour » de Koun ou de MILLIONS. Le téléphone l'installerait par-dessus la vraie, avec ses données.
  - **Le remède, en deux temps :**
    1. Rendre le dépôt privé.
    2. Changer de clé.
       - `apksigner rotate` (présent ici) fait une rotation de clé (signature v3). Sur Android 9 et plus, la nouvelle version s'installe par-dessus l'ancienne sans perdre les scores. L'ancienne clé ne peut plus signer de mise à jour pour ce téléphone.
       - La nouvelle clé n'entre dans le dépôt qu'une fois celui-ci privé.
  - **Le chiffrement de la page dans l'APK est un brouillage :** la clé est dans l'application. Il gêne la copie, il ne l'empêche pas.
- **Limites :**
  - Pas d'Android ici : la WebView réelle n'est pas lancée. Les règles CSP sont essayées dans Chromium, `Garde` sur la JVM, et les APK sont lues par `aapt`.
  - Aucune application n'est inviolable. Ces mesures ferment les voies connues : page ou fichier piégé, connexion espionnée, débogage, sauvegarde, fausse mise à jour (après le changement de clé).
- **Côté téléphone (conseils au propriétaire) :**
  - Android à jour et Play Protect actif.
  - N'installer que les APK reçues du propriétaire lui-même. Après l'installation, retirer l'autorisation « installer des applis inconnues » à l'application qui a servi.
  - Verrouillage d'écran ; téléphone non « rooté ».
  - Double authentification sur le compte GitHub.
  - Clé football-data.org gardée pour soi.
- **Contrôles :**
  - `node outils/verifier_securite.js` (nouveau) : 0 écart.
    - Témoin : sans les règles CSP, le même script glissé joint bien le serveur simulé.
    - Avec les règles : 0 demande au réseau ; 7 refus notés par la page (4 connexions, 2 images, 1 script).
  - `node outils/verifier_web_java.js` : 0 écart.
  - `node outils/verifier_millions_equipes_web.js` : 0 écart, aucune erreur de page.
- **APK :** `koun.apk` et `millions.apk` refaits (version 26120520).

## 21. Koun Simple : la saisie et le verdict, 3 mois et 15 jours (2026-12-05)

Demande du propriétaire : « fais-moi une version simple qui n'affiche [que le] champ de saisie des informations et le résultat du verdict, prends celui de koun. Mais la durée d'utilisation 3 mois 15 jours, après 3 [mois 15 jours] d'utilisation l'application expire, n'affiche pas d'avertissement sur le temps qui reste ni qui s'écoule ».

- **Page `koun-simple.html`** (`node outils/koun_simple.js`) : c'est koun.html, avec le même moteur et le même code de verdict. Rien n'est recalculé à part.
  - **Visible :**
    - le titre ;
    - **Match** : équipes, lieu, mode, compétition, date, heure, questions ;
    - **Lancement du thème** : sable, choix manuel ou entrée rapide, « Lancer le thème », validation FI-5 ;
    - les quatre mères ;
    - **Verdict** : les deux équipes et la ligne 🏆 Victoire, avec son explication et ses badges (confirmée, appuyée, assurée, terrain de nul).
  - **Masqué (pas retiré) :** le thème dessiné, les maisons de calcul, le surveillant, les autres lignes du verdict (deux marquent, buts…), les analyses et les boutons flottants.
  - **Vue du thème fixée à « simple » :** le verdict porte toujours sur le thème des quatre mères.
- **Application « Koun Simple »** (`com.koun.simple`) : elle s'installe à côté de Koun et de MILLIONS. Icône de Koun sur fond vert. Aucune permission, et les mêmes protections que les autres (§ 20).
- **Durée d'utilisation :** 3 mois et 15 jours à partir de la construction, du 05/12/2026 à 21 h 09 au 20/03/2027 à 21 h 09 (heure GMT).
  - C'est une date fixe : réinstaller l'application ne remet pas le compteur à zéro, et reculer l'horloge du téléphone n'y fait rien.
- **Rien sur le temps qui reste** (`Config.DISCRET`, Koun Simple seulement) :
  - pas de message au démarrage ;
  - pas de date de fin dans le message « l'heure du téléphone a reculé » ;
  - pas de durée dans le nom de version (réglages du téléphone) ni dans le nom du fichier ;
  - le message « utilisable jusqu'au » n'est même pas dans le code de l'APK.
  - À la fin de la période, l'application affiche l'écran « La période d'utilisation est terminée » et ne s'ouvre plus.
  - Koun et MILLIONS gardent leur comportement.
- **Contrôles :**
  - `node outils/verifier_koun_simple.js` : 0 écart. Même verdict que koun.html sur 675 thèmes : 525 de l'archive, avec leurs équipes et leur date, et 150 au hasard. Cela donne 500 victoires, 175 égalités et 459 thèmes avec au moins un badge ;
  - `node outils/verifier_securite.js` : 0 écart, Koun Simple comprise.
- **APK :** `android/sortie/koun-simple.apk` (version 2026-12-05, code 26120521). Pour une nouvelle période : `bash android/construire_apk.sh simple HEURES`. La période part alors de la nouvelle construction.

## 22. Lecture des résultantes à côté du verdict (2026-12-06)

Demande du propriétaire : « Le système rate trop. Peux-tu faire [que] toutes les résultantes agissent comme binôme qui protège, qui attaque comme front, comme prédateur, en suivant le principe de la figure λ en sa maison de repos comme résultante à travers Populus en base. Fais-le et vérifie bien si ça fonctionne bien en le testant seulement sur 5 thèmes. »

- **Moteur** (`lectureResultantes`, voir `validation/ETUDE-RESULTANTES-ROLES.md`) : le verdict est refait en donnant aux résultantes les trois rôles des bases.
  - **Prédateur :** la résultante A bloque A + 3.
  - **Binôme qui protège :** le protecteur g − 6 arrête l'antagoniste g − 3.
  - **Front qui attaque :** l'arme et la défense des boucles différentes sont aussi cherchées en résultante.
- **Résultat sur les 282 matchs joués :** 157 justes, contre 176 pour le verdict du moteur. Là où les deux diffèrent (48 matchs), la lecture a eu raison 11 fois, le verdict 30 fois et aucun des deux 7 fois.
  - Elle ne bat pas le verdict : elle reste **en observation** (`validation/PROTOCOLE.md`), et la décision 1N2 ne change pas.
  - Verdict identique sur les 65 536 thèmes.
- **Affichage :** à la fin de l'explication du verdict, une ligne « lecture des résultantes (règle du 06/12, en observation…) ». Elle dit « même verdict », ou le verdict que donne la lecture avec son bilan.
  - Elle apparaît dans MILLIONS (fichier 1, « Explication du moteur »), dans Koun et dans Koun Simple.
- **Test sur 5 thèmes** (`node outils/resultantes_roles.js`) : ce sont les 5 matchs joués les plus récents où la lecture diffère du verdict.
  - La lecture a raison 1 fois (Sassuolo – Napoli 0-0, égalité trouvée), le verdict 1 fois (Casa Pia – Braga 1-1), et aucun des deux 3 fois.
  - Mécanisme contrôlé sur les 65 536 thèmes : 0 écart.
- **Koun Simple refaite sans rallonger sa période :** la fin reste le 20/03/2027 à 21 h 09 GMT, avec `FIN_UTC="2027-03-20 21:09" bash android/construire_apk.sh simple 2520`.
- **APK :** `koun.apk`, `millions.apk` et `koun-simple.apk` sont refaits (version 2026-12-06, code 26120600). Chacun s'installe par-dessus le précédent : même clé, code plus grand.
- **Contrôles :** 0 écart et aucune erreur de page pour :
  - `outils/resultantes_roles.js` ;
  - `verifier_tout` (65 536 thèmes) ;
  - `verifier_affichage` (352 + 352 + 80 thèmes identiques) ;
  - `verifier_millions` ;
  - `verifier_millions_surveillant` ;
  - `verifier_millions_statistiques` (rejeu 1N2 toujours 176 sur 282) ;
  - `verifier_millions_archive` ;
  - `verifier_koun_simple` ;
  - `verifier_securite` ;
  - `verifier_web_java` ;
  - `verifier_millions_equipes_web`.

  Le rapport du surveillant ne change pas, à part sa date. `outils/constantes.js` ne trouve aucun chiffre périmé.

## 23. Ancrage des boucles à côté du verdict (2026-12-06)

Demande du propriétaire : « Je veux, sur la base du moteur créé, un algorithme qui dicte au moteur la boucle la plus ancrée, solide offensivement et défensivement. Un exemple : Puer en M1 comme base est offensif ; comme résultante en M1, il est défensif puisqu'il bloque ; et s'il est ancré ailleurs, son niveau actif détermine sa force […] Le front le plus ancré signifie aussi que son protecteur est au moins résistant pour attaquer […] Pour gagner du temps, teste-le seulement sur 5 thèmes. »

- **Moteur** (`lectureAncrage`, voir `validation/ETUDE-ANCRAGE-BOUCLES.md`). La règle a été écrite avant toute mesure.
  - **Force :** une figure posée dans sa maison de repos a la pleine force (4). Ailleurs, sa force est le nombre de ses niveaux actifs qui rencontrent un niveau actif de la maison (0 à 3).
  - **Rôles :** en base la figure attaque (offense), en résultante elle bloque (défense).
  - **Boucle d'un camp :** le front de son pôle. Le pôle et son front direct comptent double. Une figure n'attaque que si son protecteur (f − 6) est au moins résistant.
  - **Décision :** la boucle la plus ancrée (offense + défense) dicte la victoire. À égalité d'ancrage, le verdict du moteur reste.
- **Résultat sur les 282 matchs joués :** 117 justes, contre 176 pour le verdict du moteur.
  - Sur les 69 matchs nouveaux, l'ancrage fait 32 justes, le verdict 31.
  - Il ne bat pas le verdict : il reste **en observation** (`validation/PROTOCOLE.md`), et la décision 1N2 ne change pas.
  - Verdict identique sur les 65 536 thèmes.
- **Piste, vue après la mesure :** l'offense suit les buts marqués. Les camps d'offense 7 ou plus marquent 1,73 but par match, ceux d'offense inférieure à 3 en marquent 1,43.
- **Affichage :** à la fin de l'explication du verdict, une ligne « ancrage des boucles (règle du 06/12, en observation…) ». Elle donne l'offense, la défense et l'ancrage de chaque boucle, la boucle qui dicte, les figures dont l'attaque est arrêtée faute de protecteur résistant, le bilan et la piste des buts.
  - Elle apparaît dans MILLIONS (fichier 1, « Explication du moteur »), dans Koun et dans Koun Simple.
- **Test sur 5 thèmes** (`node outils/ancrage_boucles.js`) : ce sont les 5 matchs joués les plus récents où l'ancrage diffère du verdict.
  - L'ancrage a raison 1 fois (Galatasaray – Rizespor 3-2 : victoire de R1 trouvée, le moteur disait R7), le verdict 4 fois.
  - Mécanisme contrôlé sur les 65 536 thèmes : 0 écart.
- **Koun Simple refaite sans rallonger sa période :** la fin reste le 20/03/2027 à 21 h 09 GMT, avec `FIN_UTC="2027-03-20 21:09" bash android/construire_apk.sh simple 2520`.
- **APK :** `koun.apk`, `millions.apk` et `koun-simple.apk` sont refaits (version 2026-12-06, code 26120601). Chacun s'installe par-dessus le précédent : même clé, code plus grand.
- **Contrôles :** 0 écart et aucune erreur de page pour :
  - `outils/ancrage_boucles.js` ;
  - `verifier_tout` (65 536 thèmes) ;
  - `verifier_affichage` ;
  - `verifier_millions` ;
  - `verifier_millions_surveillant` ;
  - `verifier_millions_statistiques` (rejeu 1N2 toujours 176 sur 282) ;
  - `verifier_millions_archive` ;
  - `verifier_koun_simple` ;
  - `verifier_securite` (refait sur les nouveaux APK) ;
  - `verifier_web_java` ;
  - `verifier_millions_equipes_web`.

  Le rapport du surveillant ne change pas. `outils/constantes.js` ne trouve aucun chiffre périmé.

## 24. Cartographie de blocage des maisons (2026-12-06, fichier 1)

Demande du propriétaire, avec son fichier « Matrice de blocage — Figures × Maisons (E/T) » : « On travaille sur le fichier 1 seulement. Examine le blocage
des maisons pour renforcer le moteur. Après, intègre-le à la partie cartographie comme cartographie de blocage de maison. »

- **La règle** (`validation/ETUDE-BLOCAGE-MAISONS.md`) : le numéro de la maison se lit comme la figure de même numéro. Un niveau Eau ou Terre différent de
  celui de la figure bloque ce canal : E, T, E-T ou zéro. Les cases vertes sont celles du même front.
- **La matrice est vérifiée** (`node outils/blocage_maisons.js`, 0 écart). Les 4 lignes du propriétaire sont identiques. Les 256 cases sont celles de la
  résultante, Eau et Terre à 1 point. La seule case verte « zéro » de chaque figure est sa maison de repos.
- **Ce que montrent les 282 matchs joués :**
  - Le pôle chez lui (case verte « zéro », 65 pôles) marque **2,00 buts par match** et gagne **45 %** de ses matchs. Ailleurs, c'est 1,51 et 37 %.
    L'écart se retrouve dans chacun des trois lots : c'est la règle S5 du moteur.
  - Canal Terre du pôle libre : **1,61** but par match ; bloqué : 1,51.
  - Le passage de la boucle (en verdict) donne 119 justes sur 282 : il reste en observation, et la décision 1N2 ne change pas (176).
- **Dans la page :** la fenêtre RÉSULTANTE a un nouveau bloc, « CARTOGRAPHIE DE BLOCAGE DES MAISONS », entre la cartographie des fronts et la structure
  atomique. Il contient :
  - la matrice 16 × 16, avec les couleurs du propriétaire ;
  - le thème principal : un cadre pour chaque figure posée en base, R1 en bleu, R7 en rouge ;
  - la lecture d'une case au toucher ;
  - la lecture des pôles et de leurs boucles ;
  - les chiffres des matchs joués.

  Le bloc est fabriqué par `outils/millions_blocage.py`, que recopie `outils/millions_resultante.py`. Koun et Koun Simple ne changent pas.
- **APK :** seul `millions.apk` est refait (version 2026-12-06, code 26120608). Il s'installe par-dessus le précédent.
- **Contrôles :** 0 écart et aucune erreur de page pour :
  - `verifier_millions_blocage` (486 thèmes, 124 416 cases) ;
  - `verifier_millions_resultante` ;
  - `verifier_millions` ;
  - `verifier_millions_surveillant` ;
  - `verifier_millions_statistiques` (rejeu 1N2 : 176 sur 282) ;
  - `verifier_millions_archive` ;
  - `verifier_millions_equipes_web` ;
  - `verifier_securite`.

## 25. Fiabilité du marquage de chaque équipe dans le verdict (2026-12-06)

Demande du propriétaire : « Ajoute dans le verdict : équipe 1 marque 100 % fiable, équipe 2 marque 45 % fiable. »

- **Moteur :** `fiabiliteMarque` est appelée par `hierarchie`. Pour chaque équipe, l'annonce « marque » ou « ne marque pas » reçoit son pourcentage : la part des matchs joués où la même annonce, dans la même classe, a été juste.
  - La classe combine l'annonce, sa raison, et la case de la matrice de blocage où se trouve le pôle : chez lui, canal Terre libre, ou canal Terre bloqué.
  - Les chiffres sont dans `MARQUE_FIAB_OBS`, tenu par `outils/constantes.js`.
- **Test hors échantillon** (`node outils/fiabilite_marque.js`, 0 écart) : l'erreur quadratique est de 0,1875 avec la maison du pôle, contre 0,1893 pour l'annonce seule.
- **Affichage, fichier 1 :**
  - sous le verdict global, deux cadres : « Équipe 1 MARQUE — 100 % fiable (12 sur 12) » ;
  - dans le panneau Koun, avec la classe ;
  - couleurs : vert à partir de 80 %, jaune en dessous, rose pour « ne marque pas ».

  Sous le verdict global, les cadres n'apparaissent que si le thème est validé (FI-5).
- **Surveillant :** S10 compare ces deux lignes au moteur (`marque1`, `marque7`).
- Le moteur est recollé dans koun.html et Koun Simple, sans changement d'affichage dans ces deux pages. Le verdict 1N2 reste à 176 sur 282.
- **Marquage inévitable (2026-12-11, en observation ; propriétaire : « Oui ») :** quand le moteur annonce une victoire nette, appuyée ou assurée, la fiabilité du vainqueur porte « marquage inévitable ».
  - Sur les matchs joués, ce vainqueur a marqué 75 fois sur 79 : 34 sur 35 sur le lot dev, 41 sur 44 ensuite (`MARQUE_INEVITABLE_OBS`, tenu par `outils/constantes.js`).
  - Dans le panneau Koun, la ligne de l'équipe porte le texte du moteur ; S10 la compare toujours (`marque1`, `marque7`).
  - Sous le verdict global, le cadre du vainqueur ajoute « MARQUAGE INÉVITABLE (en observation : 75 sur 79) » et passe au vert.
  - L'annonce, sa classe de fiabilité et le verdict ne changent pas. Étude : `validation/ETUDE-MARQUAGE-INEVITABLE.md`. Contrôle : `node outils/fiabilite_marque.js`, 0 écart.
- **APK :** `millions.apk` (version 2026-12-06, code 26120609).
- **Contrôles :** 0 écart et aucune erreur de page pour :
  - `fiabilite_marque` et `constantes` ;
  - `verifier_tout` (65 536 thèmes) et `verifier_affichage` ;
  - `verifier_millions`, `verifier_millions_surveillant`, `verifier_millions_statistiques` et `verifier_millions_archive` ;
  - `verifier_koun_simple`, `verifier_web_java`, `verifier_millions_equipes_web` et `verifier_millions_blocage` ;
  - `verifier_securite`.

## 26. Cartographie de saturation des maisons : les lieux décisifs (2026-12-06, fichier 1)

Demande du propriétaire : « Fais le même tableau mais pour le cas de saturation, et fais le fichier 1 APK : comme ça on verra les lieux décisifs. »

- **Règle :** sur chaque canal Eau et Terre, la figure et la maison sont dans un seul de trois cas :
  - bloqué : niveaux différents ;
  - activé : 1 + 1 ;
  - saturé : 2 + 2.

  La nouvelle matrice montre la saturation. Un **lieu décisif** est une maison où la figure de base sature la Terre.
- **Outils :**
  - `outils/saturation_maisons.js` : contrôles de la matrice et lectures S1 à S4, 0 écart ;
  - `outils/millions_saturation.py` : le bloc, recopié par `outils/millions_resultante.py` ; les deux matrices partagent le style `.kc-matrice`.
- **Ce que disent les 282 matchs joués :**
  - le pôle qui sature un canal dans sa maison marque 1,64 but par match et gagne 40 % de ses matchs, contre 1,51 et 36 % sans saturation ;
  - la saturation de la boucle, en verdict, fait 116 sur 282 : elle reste en observation.
- **Contrôles :** 0 écart et aucune erreur de page pour :
  - `verifier_millions_saturation` (483 thèmes, 123 648 cases) ;
  - `verifier_millions_blocage` et `verifier_millions_resultante` ;
  - `verifier_millions` et `verifier_millions_surveillant` ;
  - `verifier_millions_statistiques` (176 sur 282) et `verifier_millions_archive` ;
  - `verifier_millions_equipes_web` et `verifier_securite`.
- **APK :** `millions.apk` (version 2026-12-06, code 26120617).

## 27. Cartographie d'activation des maisons (2026-12-06, fichier 1)

Demande du propriétaire : « Activé : 1 + 1, un niveau actif rencontre un niveau actif ; fais-le. »

- **Règle :** sur chaque canal Eau et Terre, la case est activée quand un niveau actif de la figure rencontre un niveau actif de la maison.
  - Chaque case porte E, T, E-T ou zéro.
  - Un **lieu actif** est une maison où la figure de base active la Terre.
- **Fenêtre RÉSULTANTE :** le bloc « CARTOGRAPHIE D'ACTIVATION DES MAISONS » se place entre le blocage et la saturation. Les trois cas de chaque canal (bloqué, activé, saturé) ont chacun leur tableau.
- **Outils :**
  - `outils/activation_maisons.js` : contrôles et lectures A1 à A4, 0 écart ;
  - `outils/millions_activation.py` : le bloc, recopié par `outils/millions_resultante.py`.
- **Matchs joués :**
  - Terre du pôle activée : 1,65 but par match, contre 1,53 ;
  - Eau et Terre activées : 42 % de victoires ;
  - activation de la boucle, en verdict : 120 sur 282, elle reste en observation.
- **Contrôles :** 0 écart et aucune erreur de page pour :
  - `verifier_millions_activation` (485 thèmes, 124 160 cases) ;
  - `verifier_millions_saturation`, `verifier_millions_blocage` et `verifier_millions_resultante` ;
  - `verifier_millions` et `verifier_millions_surveillant` ;
  - `verifier_millions_statistiques` (176 sur 282) et `verifier_millions_archive` ;
  - `verifier_millions_equipes_web` et `verifier_securite`.
- **APK :** `millions.apk` (version 2026-12-06, code 26120617, même code que la version de la saturation, construite dans la même heure).

## 28. Nul confirmé (2026-12-06, fichier 1, en observation)

Propriétaire : « Oui, vas-y ».

- **Règle (écrite avant d'être jugée) :** quand le moteur annonce une égalité, elle est confirmée si les deux pôles ont le même état de Terre dans leur maison (chez lui, Terre bloquée, Terre activée, Terre saturée).
- **Moteur :** `nulConfirme(L, decision)` dans `moteur4/moteur.js`, rangé dans `V.nulConfirme` ; la décision et l'explication ne changent pas.
- **Matchs joués :** nul confirmé 14 égalités justes sur 19 ; états différents 26 sur 53. Chiffres dans `NUL_CONFIRME_OBS`, tenus par `outils/constantes.js`.
- **Affichage :** badge « ≈ NUL CONFIRMÉ (en observation) » sous le verdict global et ligne `nulconf` du panneau Koun, contrôlée par le surveillant (S10).
- **Surveillant :** consigne S23, qui juge chaque nouveau match joué à égalité confirmée.
- **Contrôles :** `outils/nul_confirme.js` 0 écart ; `verifier_tout`, `verifier_affichage`, `verifier_millions`, `verifier_millions_surveillant`, `verifier_millions_statistiques` (176 sur 282), `verifier_millions_archive`, `verifier_millions_resultante`, `verifier_koun_simple`, `verifier_web_java`, `verifier_millions_equipes_web`, `constantes`, `verifier_securite` : 0 écart.
- **APK :** `millions.apk` (version 2026-12-06, code 26120618).

## 29. Nul levé (2026-12-06, dans le verdict, en cours d'étude)

Propriétaire : thème 11-14-10-8, « 2-1 mais le moteur affiche nul ; trouve la faille », puis « Oui, applique-le ».

- **Faille :** la vérification (cycle de 2, figure de M14 commune) changeait en égalité une victoire juste de R1, alors que le nul n'était pas confirmé et que la lecture des résultantes donnait R1.
- **Règle :** juste après l'étape de vérification, la victoire revient si le nul n'est pas confirmé et si la lecture des résultantes désigne le même vainqueur (étape `nul-leve` de `moteur4/moteur.js`, chiffres `NUL_LEVE_OBS`).
- **Archive :** `validation/resultats-2026-12-06.json` (11-14-10-8, 2-1, équipes et date à préciser), lu par `outils/corpus.js` : 283 matchs joués. Il figure dans le rejeu de l'onglet STATISTIQUES ; la liste 📁 (thèmes tirés par lot) attend les équipes et la date.
- **Verdict :** 178 justes sur 283 (176 sur 282 avant ; + Argentine – Costa Rica 5-0 et ce match).
- **Surveillant :** version 1.7.0, l'étape « nul levé » est rangée après la vérification dans l'ordre des règles et dans l'approche des trois duels.
- **Contrôles :** `verifier_tout` (65 536 thèmes, la règle recalculée à part), `constantes` (39 chiffres), `nul_confirme`, `fiabilite_marque`, `blocage_maisons`, `activation_maisons`, `saturation_maisons`, `verification_fidele` : 0 écart ; les outils d'étude mesurent désormais 283 matchs.
- **APK :** `millions.apk` (version 2026-12-06, code 26120619).

## 30. Cartographies de blocage, d'activation et de saturation : R1 en bleu, R7 en jaune, en zoom (2026-12-06, fichier 1)

Propriétaire : « colorées en bleu pour les figures occupantes les maisons pour R1 et jaune celle R7. Mais R1 et R7 se zoome et se dezoome. »

- Dans les trois matrices de la fenêtre RÉSULTANTE, la case du pôle R1 (sa figure dans sa maison) est en bleu, celle de R7 en jaune (au lieu du rouge, qui se confondait avec les cases E-T).
- Les deux cases s'agrandissent et se resserrent sans cesse (zoom de 1 à 1,35 en 1,4 seconde, avec un halo de leur couleur) ; la légende R1 / R7 bat au même rythme.
- Style commun : `outils/millions_blocage.py` (`.kc-matrice`, animation `kcZoom`), recopié par `outils/millions_resultante.py`.
- Contrôles : `verifier_millions_blocage`, `verifier_millions_activation`, `verifier_millions_saturation`, `verifier_millions_resultante`, `verifier_millions` (aucune erreur de page), `verifier_securite` (0 écart).
- APK : `millions.apk` (version 2026-12-06, code 26120620).

## 31. Cartographies : les figures du thème colorées selon leur rôle (2026-12-06, fichier 1)

Propriétaire : « Les figures du thème principal doivent être dans les cases en les colorant : les figures de front R1 bleu clair et jaune clair R7, et aussi celles antagonistes de R1 rouge et orange celles de R7. »

- Dans les trois matrices (blocage, activation, saturation), chaque figure posée en base dans sa maison est colorée selon son rôle :
  - front de R1 (les 4 figures du front de la figure de R1) : bleu clair ;
  - front de R7 : jaune clair ;
  - antagonistes de R1 (g − 3 pour chaque figure g du front de R1 : ensemble, le front qui attaque celui de R1, front + 1) : rouge ;
  - antagonistes de R7 : orange.
- Une case qui a deux rôles (pôles du même front, ou front de R7 qui est aussi l'antagoniste de R1) porte les deux couleurs en diagonale.
- Les cases des pôles restent pleines (R1 bleu, R7 jaune) et en zoom.
- Les vérificateurs recalculent les rôles à part : `verifier_millions_blocage`, `verifier_millions_activation`, `verifier_millions_saturation`.
- APK : `millions.apk` (version 2026-12-06, code 26120620, reconstruite avec les couleurs des rôles) ; `verifier_securite` : 0 écart.

## 32. Volume de buts par les tableaux des maisons (2026-12-06, mesure)

Propriétaire : « À travers les tableaux, peux-tu renforcer le calcul du volume de buts ? » Outil : `outils/volume_maisons.js` (lectures écrites avant la mesure, chaque match jugé sans lui-même).

| Lecture | Erreur moyenne (buts) | Plus / moins de 2,5 justes | Plus / moins de 3,5 justes |
|---|---|---|---|
| V0 — moyenne des autres matchs | 1,521 | 168 / 283 | 165 / 283 |
| K — moteur Koun (arrêts × M11, Populus) | **1,476** | **173 / 283** | **169 / 283** |
| V1 — tableaux : classe de maison de chaque pôle | 1,526 | 168 / 283 | 169 / 283 |
| V2 — moyenne de K et V1 | 1,495 | 168 / 283 | 168 / 283 |
| V3 — tableaux : maisons du thème à Terre ouverte | 1,529 | 168 / 283 | 165 / 283 |
| M — carte « 2,5 BUTS » du fichier 1 (satellite) | — | 168 / 283 | — |

- Les tableaux ne battent pas le calcul Koun : V1 à V3 restent en observation.
- Signal le plus net des tableaux : un pôle **chez lui** (sa maison de repos) marque 2,00 buts par match (65 pôles), contre 1,36 à 1,71 dans les autres classes.
- La carte « 2,5 BUTS » du fichier 1 annonce « EXTRÊME » (OVER 4.5 / 5.5) sur 234 matchs sur 283, pour 3,23 buts en moyenne : elle dit presque toujours « plus », d'où 168 / 283, comme la moyenne seule.

## 33. Disposition des fronts de R1 et R7 et buts (2026-12-06, mesure)

Propriétaire, sur 15-1-10-3 (Atlético – Betis 5-5, la carte « 2,5 BUTS » annonçait « unilatéral type 0-3 / 0-4 ») : « Regarde la disposition des figures de fronts de R1 et R7. » Outil : `outils/fronts_buts.js` (lectures écrites avant la mesure).

- **Le thème :**
  - le front de R7 (C, Conjunctio) occupe 6 maisons : M1, M4, M5, M13, M14, M16 ;
  - le front de R1 (D, Fortuna Major) n'en occupe que 2 : M7 et M15 ;
  - mais le front de R1 est celui qui attaque le front de R7 (D attaque C) : il a 6 cibles.
  - La carte n'a vu que la masse de R7 ; les deux équipes ont marqué 5 buts.
- **Matchs joués (283)** — buts d'une équipe selon les maisons de son front : 0–2 maisons 1,25 but (51 équipes), 3–4 maisons 1,63 (208), 5 et plus 1,56 (307). Le front qu'elle attaque, le front qui l'attaque et le nombre de maisons colorées ne séparent pas les buts (1,47 à 1,61 ; total 2,89 à 3,25). L'estimation par ces classes (erreur 1,525, 2,5 : 167 sur 283) ne bat pas le calcul Koun (1,476, 173).
- **La mention « unilatéral » de la carte** : annoncée sur 19 matchs joués ; les deux équipes ont marqué dans 11 d'entre eux et le côté annoncé n'a gagné que 9 fois.

## 34. Volume de buts par la disposition des 4 fronts, dans le moteur et sur la carte « 2,5 BUTS » (2026-12-06)

Propriétaire : « La disposition des 4 fronts (283 matchs joués) dans les tableaux montre carrément le motif des buts ; il reste à le faire appliquer au moteur. »

- **Le motif — le sens de l'attaque entre le front de R1 et celui de R7.**
  - On calcule lien = (front de R1 − front de R7 + 4) mod 4. Pour rappel, un front k attaque le front k + 3.

    | Sens | Matchs | Buts | Équipe 1 / équipe 2 | Plus de 2,5 | Plus de 3,5 |
    |---|---|---|---|---|---|
    | Le front de R1 attaque celui de R7 | 88 | 3,44 | 1,94 / 1,50 | 69 % | 53 % |
    | Fronts binômes | 83 | 3,18 | 1,99 / 1,19 | 59 % | 37 % |
    | Même front | 48 | 2,92 | 1,58 / 1,33 | 52 % | 35 % |
    | Le front de R7 attaque celui de R1 | 64 | 2,77 | 1,47 / 1,30 | 52 % | 36 % |

  - Le même ordre se retrouve dans chaque lot (R1 attaque R7 contre R7 attaque R1) :
    - dev : 3,81 contre 3,29 ;
    - jv : 3,07 contre 1,67 ;
    - nouveaux : 3,11 contre 2,78.
- **Moteur (`M.volumeFronts`).**
  - Volume = calcul Koun (`butsEstimes` : arrêts × M11, Populus) + l'écart entre les buts moyens du sens et la moyenne de tous les matchs.
  - Le volume est réparti entre les équipes dans la proportion observée pour ce sens.
  - La ligne (OVER 3.5 / OVER 2.5 / UNDER 2.5 / UNDER 1.5) se lit sur la valeur exacte.
  - Chiffres : `FRONTS_BUTS_OBS`, tenu par `outils/constantes.js`.
- **Mesure (chaque match jugé sans lui-même).**

  | Lecture | Erreur moyenne | Plus / moins de 2,5 | Plus / moins de 3,5 |
  |---|---|---|---|
  | Fronts + Koun | 1,477 | 170 sur 283 | **175 sur 283** |
  | Koun seul | 1,476 | 173 | 169 |
  | Ancienne carte (satellite) | — | 168 | — |

  - Appris sur 213 matchs et jugé sur les 70 nouveaux, l'avantage tient sur le 2,5 : 42 sur 70, contre 40 pour Koun seul.
  - Contrôle : `node outils/fronts_buts.js` (F6). Le moteur retrouve le calcul indépendant sur les 283 matchs.
- **Carte « 2,5 BUTS » du fichier 1.**
  - La carte vient du moteur Koun (`kounVolume25`, `millions/pont-koun.js`). Exemple de détail : « le front de R1 attaque celui de R7 · 3,9 buts attendus (Koun 3,6, fronts +0,32) · équipe 1 2,2 / équipe 2 1,7 · … ».
  - Le satellite d'ouverture reste dans l'objet pour l'audit. La mention « unilatéral » disparaît.
  - Sur les 283 matchs joués, la carte affichée est juste 171 fois sur le 2,5, contre 168 avant (`outils/volume_maisons.js`).
  - Le surveillant (S10) compare la carte et son détail au moteur (`buts`, `butscalc`).
- **15-1-10-3 (Atlético – Betis 5-5) :**
  - le front de R1 (D) attaque celui de R7 (C) ;
  - la carte annonce **OVER 3.5**, 3,9 buts, équipe 1 2,2 / équipe 2 1,7 (avant : « unilatéral 0-3 / 0-4 »).

## 35. Fenêtre « PYRAMIDE » : thème au repos initial, maisons modifiables au clic (2026-12-07, fichier 1)

Propriétaire : « Crée un bouton qui ouvre une page pour un thème pyramidal (base et résultante visibles), le thème au repos initial, avec la possibilité de modifier les figures dans les maisons en y cliquant. »

- **Bouton :** « △ PYRAMIDE », après ARCHIVES dans la barre. Sur grand écran, la barre passe à 10 colonnes ; sur petit écran, elle garde 4 colonnes égales et tient dès 320 px.
- **Thème au repos initial :**
  - chaque figure est dans sa maison de repos (figure n en Mn) ;
  - la résultante d'une maison est sa base additionnée à la figure de même numéro (comme le noyau). Au repos, toutes les résultantes sont donc Populus. En M16, la résultante est la base ;
  - les pôles suivent le noyau : R1 = M1, R7 = M7.
- **Modifier une maison :**
  - un clic sur la maison ouvre le choix des 16 figures (dessin, numéro, nom, front) ;
  - un clic sur une figure change la base, et la résultante est recalculée ;
  - les pôles suivent la figure de M1 (R1 = maison dont le numéro est la figure de M1, R7 = R1 + 6) ;
  - une maison modifiée porte ✎ ; « Remettre au repos » la rend à sa figure.
- **Boutons :**
  - REPOS INITIAL remet les 16 maisons au repos ;
  - THÈME CALCULÉ pose les 16 bases du thème calculé sur la page.
- **Lignes sous la pyramide :**
  - les maisons modifiées ;
  - R1 et R7 (maison, figure, front) ;
  - si le thème posé suit la construction des quatre mères. Les maisons restent libres : M9 à M16 ne sont pas recalculées.
- **Dessin :** même dessin que la fenêtre THÈME (losanges, niveaux activés colorés selon le front de R1 et de R7), avec en plus le nom des figures sur grand écran.
- **Mémoire et fermeture :**
  - le thème posé est gardé dans le navigateur (stockage local) et retrouvé à la réouverture ;
  - Échap et le bouton Retour d'Android ferment d'abord le choix des figures, puis la fenêtre.
- **Fichiers et contrôle :**
  - module `millions/pyramide-koun.js`, recopié par `python3 outils/millions_pyramide.py` (à passer après `outils/millions_theme.py`) ;
  - contrôle : `node outils/verifier_millions_pyramide.js`. Le vérificateur relit les points dessinés et les compare à un calcul indépendant : 40 changements au clic, rechargement, boutons, Retour, 390 et 1400 px.

## 36. Onglet « ▦ ÉTUDE » : les études de la mise à jour « lot 25 » (2026-12-11, fichier 1)

Propriétaire : « Oui, intègre B4 et l'onglet ÉTUDE » (après l'audit `validation/AUDIT-LOT25.md`).

- **Bouton :** « ▦ ÉTUDE », après PYRAMIDE. Sur grand écran, la barre passe à 11 colonnes ; sur petit écran, elle garde 4 colonnes égales (3 rangées). Contrôlée de 320 à 1920 px.
- **Provenance :** le module « koun-etude » de `MillionsKoun_lot25.html` (travaux des lots 10 à 25, 9 et 10 décembre). Il ne lit que le noyau (`KOUN_NOYAU`) et ne touche pas au verdict. Depuis le 2026-12-11, la recherche en tête du sous-onglet Fronts lit aussi, sans les changer, le moteur de la page et les matchs joués (§ 42).
- **Note en tête de l'onglet :** les chiffres, les matchs et le « moteur » cités sont ceux de ces travaux ; le verdict de la page reste celui du moteur Koun actuel (bilan sur les matchs joués : onglet STATISTIQUES).
- **16 sous-onglets :**
  1. Équilibre ;
  2. Vérification ;
  3. Boucles et canaux ;
  4. Accouplement ;
  5. Fronts ;
  6. Décalages ;
  7. Zones d'ombre ;
  8. Résultats ;
  9. Rotation ;
  10. Filiation ;
  11. Fonctions des maisons ;
  12. Fixe × mobile ;
  13. Lecture complète ;
  14. Gros écarts ;
  15. Carré royal ;
  16. Audit du moteur.
- **Laissé de côté :** « 17 · Démarche guidée ». Une fois activé, son module (`KOUN_DEMARCHE`) remplace le verdict et le 1N2 de la page.
- **Fermeture et mémoire :**
  - FERMER, Échap et le bouton Retour d'Android ferment l'onglet ;
  - THÈME et ARCHIVES le ferment aussi, et l'ouvrir ferme PYRAMIDE ;
  - le dernier sous-onglet ouvert est gardé dans le navigateur (`koun_etude_onglet`).
- **Sécurité :** aucun accès réseau, aucun `eval`.
- **Fichiers et contrôle :**
  - module `millions/etude-koun.js`, recopié par `python3 outils/millions_etude.py` (à passer après `outils/millions_pyramide.py`) ;
  - contrôle : `node outils/verifier_millions_etude.js`. Il vérifie :
    - les 16 sous-onglets sans erreur ;
    - les verdicts identiques avant et après l'ouverture ;
    - la fermeture et la mémoire du sous-onglet ;
    - l'affichage à 390 et 1400 px ;
    - aucune requête réseau.

## 37. Carte « BTTS » : moteur Koun (2026-12-11, fichier 1)

Demande du propriétaire : « Corrige la carte BTTS avec le moteur Koun. »

- **Avant :** la carte venait de l'ancien satellite MILLIONS (somme + binôme de chaque équipe). Elle pouvait contredire les cadres « Équipe 1 / 2 MARQUE » du verdict global : sur Lyon – Union Saint-Gilloise (9-4-5-15, 2-2), les deux équipes étaient annoncées marquer et la carte disait NON.
- **Maintenant :** la carte dit OUI quand le moteur Koun annonce que R1 et R7 marquent, NON sinon. C'est la hiérarchie du verdict : le vainqueur annoncé marque par imposition de la victoire, l'autre équipe selon la règle de marquage.
  - Le détail donne l'annonce et la fiabilité de chaque équipe, avec le marquage inévitable quand il y en a un : « Lyon marque (75 % fiable, marquage inévitable) · Union Saint-Gilloise marque (76 % fiable) ».
  - Sous-titre de la carte : « Moteur Koun · R1 et R7 marquent » ; source du détail : « MOTEUR KOUN · R1 ET R7 MARQUENT ».
  - L'ancien satellite reste calculé : son panneau d'audit s'appelle « ANCIEN SATELLITE BTTS (AUDIT) » et dit que la carte vient du moteur Koun. Sans lecture Koun, la carte garde le satellite.
  - Code : `kounBtts` (`millions/pont-koun.js`), branché par `outils/millions_verdict.py` ; `outils/fouille_millions.js` lit toujours l'ancien satellite pour son étude.
- **Surveillant :** S10 compare la carte et son détail au moteur (`btts`, `bttscalc`).
- **Sur les matchs joués (284) :** quand la carte Koun dit OUI, les deux équipes ont marqué 124 fois sur 216 (57 %) ; quand elle dit NON, 35 fois sur 68 (51 %).
  - Sur les 213 matchs de l'étude du satellite (§ 3) : Koun OUI 93/165 (56 %), NON 21/48 (44 %) ; ancien satellite OUI 67/127 (53 %), NON 47/86 (55 %).
- Le verdict, les annonces de marquage et leur fiabilité ne changent pas. APK non construit.

## 38. Image du thème : bouton « ⬇ IMAGE » de l'archive (2026-12-11, fichier 1)

Demande du propriétaire : « Crée le bouton de téléchargement du thème image du thème va avec les score saisie. Propose moi des exemples image pour voir lequel prend. »

- **Choix du style :** quatre exemples ont été proposés (pyramide, grille, carte de match, fiche claire ; commit 5ee90d3). Réponse du propriétaire sur la fiche : « Prend cela mais la couleur du fond change avec cela du premier image ». L'image est donc la fiche, sur le fond sombre de la pyramide.
- **Le bouton :** « ⬇ IMAGE » sur chaque match de l'onglet ARCHIVE KOUN (panneau ▤ ARCHIVES), à côté de « ▶ CHARGER ». Les deux boutons restent côte à côte sur téléphone.
- **L'image (PNG, 1080 × 1350) :**
  - en-tête : championnat, date, les deux équipes (R1 à domicile, R7 à l'extérieur) ;
  - score : le score saisi, avec penalty et rouge s'ils sont saisis ; sinon le score de l'archive ; sinon « Score non saisi » ;
  - les 16 maisons du thème en pyramide, reliées par leurs traits de filiation ; M16 (= M15 + M1) à côté de M15, en pointillé ; R1 et R7 entourés ;
  - pied : le verdict du moteur Koun avec ses qualificatifs (nette, appuyée, assurée), la validation FI-5 pour le jour du match et les 4 mères.
  - Nom du fichier : `koun-theme-<date>-<équipe 1>-<équipe 2>-<score>.png`.
- **Aucune règle dans l'image :** tout vient du moteur (`KOUN4.lire`, `KOUN4.verdict`, `KOUN4.fiabilite`), comme dans la page.
- **Fichiers :**
  - module `millions/image-koun.js` (`KOUN_IMAGE`), recopié dans la page par `node outils/archive_koun.js`, avant l'interface de l'archive ;
  - bouton : `millions/archive-koun.js`.
- **Application Android :** le pont `KounApp.enregistrer` accepte maintenant les images PNG en plus des fichiers JSON (classe `Garde` : nom en `.png` et contenu qui commence par la signature PNG et le bloc IHDR). L'image va dans Images/Koun (Android 10 et plus). Tout autre fichier reste refusé. Cela marchera sur le téléphone à la prochaine construction de l'APK, que décide le propriétaire.
- **Contrôles :**
  - `node outils/verifier_millions_archive.js` : un bouton par ligne ; verdict et FI-5 lus par l'image = moteur pour les 527 matchs de l'archive ; trois images téléchargées (score saisi, match joué, match sans score) avec leurs données, leur nom et tous leurs textes comparés au moteur ;
  - `node outils/verifier_securite.js` : la classe `Garde` sur la JVM (images PNG acceptées, faux PNG, JSON sous un nom en .png et autres fichiers refusés) ; dans la page avec les règles CSP de l'application, l'image passe par le pont (PNG 1080 × 1350).

## 39. Fenêtre « ✎ NOTE » : incidents, marquage, victoire (2026-12-11, fichier 1)

Demande du propriétaire : « Crée un bouton "Note" […] on aura trois sous partie de note : incidents, marquage, victoire. Ici je vais pouvoir enregistrer les [notes] pour chaque thème afin de comprendre le comportement de chaque Figure selon le thème […], embellir la partie note avec tout les accessoires ou propose des images afin de choisir. »

- **Le bouton :** « ✎ NOTE », 12e bouton de la barre, après ÉTUDE. La fenêtre s'ouvre sous la barre. FERMER, Échap, le bouton Retour d'Android et les autres boutons de la barre la ferment ; l'ouvrir ferme ÉTUDE, PYRAMIDE, ARCHIVES et STATISTIQUES.
- **Le thème :** celui qui est calculé dans la page (les 4 mères), avec ses équipes, sa date et son championnat. En haut : les équipes, le score, les 4 mères, R1 et R7 avec leur figure.
- **Les trois sous-parties, INCIDENTS, MARQUAGE et VICTOIRE.** Chacune montre :
  - « Le moteur Koun dit » : les lignes du moteur, avec les mots de la page (Penalty et Rouge ; « X marque (… % fiable) » de la carte BTTS et « Les deux marquent » ; le verdict avec nette, appuyée, assurée, et FI-5 pour le jour du match) ;
  - « Le match » : le score saisi (▤ ARCHIVES, ✎), sinon le score de l'archive, avec penalty et rouge. Chaque ligne porte « ✓ comme le moteur » ou « ≠ autre que le moteur ».
    Penalty et rouge se comparent comme dans les statistiques de la page : un « Oui » du moteur est juste s'il y a eu un penalty (ou un rouge), quel que soit le camp ; un « Non » est juste s'il n'y en a pas eu ; un « Possible » ne se compare pas, ni un incident non renseigné ;
  - « Vos notes sur les figures de ce thème » : ce que les notes de tous les thèmes disent des figures présentes ici (une puce par figure, avec ses maisons dans ce thème et le nombre de notes ; la puce ouvre PAR FIGURE) ;
  - l'éditeur : le texte, les figures concernées (on touche les maisons M1 à M16 ; la note garde la maison et sa figure), des étiquettes rapides ou libres, l'importance (1 à 3 étoiles). Le brouillon est gardé ;
  - les notes de ce thème : étoiles, date, figures, étiquettes, ✎ MODIFIER, suppression avec ANNULER. Une note modifiée garde son match d'origine.
- **PAR FIGURE :** les 16 figures, avec le nombre de notes en tout et par sous-partie. Une figure ouvre ses notes, avec un filtre par sous-partie, ses maisons et ses étiquettes les plus fréquentes, et ▶ CHARGER.
- **CARNET :**
  - toutes les notes, rangées par match ;
  - recherche (texte, équipe, figure, étiquette ; sans tenir compte des accents) et filtre par sous-partie ;
  - ▶ CHARGER rouvre le thème d'une note dans la page ;
  - ⬇ EXPORTER et ⬆ IMPORTER (fichier JSON). L'import ajoute les nouvelles notes et ne remplace une note que par une version plus récente ;
  - le choix du style.
- **Trois styles :** Néon (celui de la page), Carnet (police à empattements, lignes et marge de cahier), Couleurs (fond violet, onglets et étiquettes pleins).
  - **Carnet par défaut** (propriétaire, 2026-12-11 : « Prend le style Carnet par défaut et garde le choix »). Le choix reste dans CARNET et il est gardé.
  - Seul un style choisi est gardé : le style Néon, gardé jusque-là avec l'onglet sans avoir été choisi, laisse la place à Carnet.
- **Aucune règle ici :** tout vient du moteur (`KOUN4.lire`, `verdict`, `hierarchie`, `incidentVerdict`, `fiabilite`). Les notes ne changent ni le moteur ni le verdict : elles servent à observer les figures.
- **Stockage :** dans le navigateur (clés `millions_notes`, `millions_notes_brouillons`, `millions_notes_ui`). Pour garder les notes ailleurs ou les passer d'un appareil à l'autre : ⬇ EXPORTER puis ⬆ IMPORTER.
- **Application Android :** l'export passe par le pont `KounApp.enregistrer` (fichier `notes-koun-AAAA-MM-JJ.json` dans Téléchargements), que la classe `Garde` accepte déjà.
  - APK MILLIONS refait le 2026-12-11 à la demande du propriétaire (« Et crée l'application ») : `bash android/construire_apk.sh millions` → `android/sortie/millions.apk`, version 2026-12-11 (26121108).
  - Il contient tout ce qui précède : la fenêtre ✎ NOTE (style Carnet), l'image du thème (§ 38, enregistrée dans Images/Koun), la carte BTTS du moteur (§ 37), le binôme de M1 en maison angulaire pour FI-5.
  - Même clé de signature qu'avant : il s'installe par-dessus l'ancien, sans perdre les scores saisis ni les notes. Permission : INTERNET seulement. Contrôle de sécurité : 0 écart.
- **Fichiers :**
  - module `millions/notes-koun.js` (`KOUN_NOTES`), recopié dans la page par `python3 outils/millions_notes.py`, à lancer après `outils/millions_etude.py` ;
  - `millions/archive-koun.js` donne `window.kounArchive.charger`, le même chemin que ▶ CHARGER de l'archive.
- **Contrôles :**
  - `node outils/verifier_millions_notes.js` :
    - le bouton et les fermetures ;
    - pour les 527 matchs de l'archive, les lignes du moteur = moteur Koun calculé à part, et le match = score de l'archive ; ligne MARQUAGE = carte BTTS de la page ; le score saisi passe avant ; penalty et rouge saisis (R1, R1 et R7, « Non ») comparés au moteur ;
    - les notes (écrire, modifier en gardant le match d'origine, supprimer, ANNULER), le brouillon, le rechargement, la mémoire des figures, PAR FIGURE, CARNET, ▶ CHARGER, l'export et l'import, les styles, du HTML affiché comme du texte ;
    - de 320 à 1920 px ; aucune requête réseau, aucune erreur de page.
  - `node outils/verifier_securite.js` : avec les règles CSP de l'application, l'export des notes passe par le pont (JSON).
  - `node outils/verifier_millions_etude.js` : ÉTUDE est le 11e bouton, NOTE le 12e.

## 40. Incapacité de marquage (2026-12-11, fichier 1, en observation)

- **Demande du propriétaire :** « Insert l'incapacité de marquage. Si le front direct du pôle et le miroir du pôle sont toutes les deux absentes du thème ce pôle ne marque pas. Exemple ce theme mères 13-13-14-15 ».
- **Règle**, écrite le 2026-12-11 avant les chiffres : le front direct (f + 4) et le miroir (f + 8) du pôle ne sont posés en base dans aucune des 16 maisons. Les résultantes ne comptent pas.
- **Exemple 13-13-14-15 :**
  - R7, Puella en M3 : Laetitia (front direct) et Amissio (miroir) sont absentes ; Amissio n'est que la résultante de M7 → incapacité de marquage.
  - R1, Cauda Draconis en M13 : son front direct Puer est en M6 et M12 → pas touché.
  - Le moteur annonce la victoire de R1 (nette).
- **Mesure sur les 284 matchs joués :**
  - 92 pôles touchés, dont 69 ont marqué (75 %, comme les autres pôles) ;
  - hors vainqueur annoncé (62 pôles), « ne marque pas » est juste 20 fois, contre 42 pour l'annonce actuelle.
  - La règle reste donc **en observation** (protocole) : elle est affichée avec son registre, l'annonce ne change pas.
- **Affichage :**
  - panneau Koun : la ligne de l'équipe se termine par « incapacité de marquage (en observation) : front direct … et miroir … absents du thème ; dans ce cas, le pôle n'a pas marqué 23 fois sur 92 matchs joués » ;
  - sous le verdict global, le cadre de l'équipe ajoute « INCAPACITÉ DE MARQUAGE (en observation : … et … absents ; 23 sur 92) », en orange. La couleur du cadre ne change pas ;
  - carte BTTS et fenêtre ✎ NOTE : « (… % fiable, incapacité de marquage en observation) » ;
  - koun.html : à la fin du détail du marquage du pôle ;
  - vainqueur annoncé touché : il garde son but (la victoire passe avant le marquage), et son texte le dit.
- **Rien d'autre ne change :** verdict, annonces, classes de fiabilité, « deux marquent », buts, mi-temps. Contrôle : 0 écart sur les 65 536 thèmes contre le moteur d'avant.
- **Fichiers :**
  - moteur : `incapaciteMarquage` (moteur4/moteur.js), chiffres `INCAPACITE_MARQUAGE_OBS` tenus par `outils/constantes.js` ;
  - étude : `validation/ETUDE-INCAPACITE-MARQUAGE.md` (`node outils/incapacite_marquage.js --ecrire`) ;
  - registre : `INCAPACITE-MARQUAGE-2026-12-11` (validation/hypotheses.json), à tenir sur les matchs joués après le 2026-12-11.
- **Contrôle par la vérification** (propriétaire, 2026-12-11 : « Verifie bien leur vérification pour celles qui sont valide ») :
  - règle posée avant les chiffres (INCAPACITE-VERIFIEE-2026-12-11) : l'incapacité n'est valide que si elle se retrouve dans le thème de vérification, pour la figure du pôle dans ce thème ;
  - 19 des 92 pôles touchés ont une incapacité valide ; 15 d'entre eux ont marqué (79 %, contre 74 % pour les autres) ;
  - des 23 pôles touchés qui n'ont pas marqué, 4 ont une incapacité valide dans la vérification (17 %), contre 15 des 69 qui ont marqué (22 %) ;
  - hors vainqueur annoncé : 14 pôles (moins de 15) : « ne marque pas » juste 3 fois, l'annonce actuelle 12 ; la règle reste en observation, rien n'est changé ;
  - l'exemple 13-13-14-15 est le thème de vérification de Genk – La Louvière (13-10-14-13, 3-0) : R7 (Puella, M3) est touché dans les deux thèmes et n'a pas marqué ;
  - étude : `validation/ETUDE-INCAPACITE-VERIFICATION.md` (`node outils/incapacite_verification.js --ecrire`).
- **L'application Android** MILLIONS l'a depuis la version 2026-12-11 (26121115), § 43.
- **Contrôles :**
  - `node outils/fiabilite_marque.js` : présence exacte, texte et bilan de l'incapacité sur les matchs joués et 20 000 thèmes ; une règle cassée est détectée ;
  - `node outils/constantes.js` : 43 chiffres, 0 périmé ;
  - `node outils/verifier_affichage.js` : le texte dans koun.html exactement quand le moteur le donne ;
  - suite MILLIONS (verdict, archive, surveillant, statistiques, ÉTUDE, NOTE, barre, pyramide, thème, carré, résultante), `verifier_tout`, `verifier_koun_simple` : 0 écart.

## 41. Carré rouge : front direct d'un pôle dans la maison de son antagoniste (2026-12-11, fichier 1)

- **Demande du propriétaire :** « Dans le thème dans une maison antagoniste plus le front direct d'un pôle se trouve dans maison mets en bas au coin de la maison un petit carré rouge toute rouge de même dans la vérification ».
- **Lecture retenue :** le front direct F = g + 4 d'un pôle (figure g) est posé, en base ou en résultante, dans la maison de son antagoniste, M(F − 3), comme le 💔. Exemple de Rome – Monza (lecture du propriétaire du 2026-12-06) : dans la vérification 3-16-2-7, Rubeus, front direct de R7 (Caput Draconis), est en base de M4, la maison d'Albus.
- **Fenêtre ◈ THÈME :**
  - vue principale : carré rouge en bas à gauche de la maison ;
  - D1 (la vérification) : carré rouge en bas à droite, infobulle « vérification · … » ;
  - autres dérivés et superposition : pas de carré ;
  - légende sous la pyramide quand un carré est possible ;
  - la maison qui porte le carré a un peu plus de marge en bas : sur téléphone, les maisons sont trop étroites pour qu'il tienne à côté des points.
- **Calcul :** `frontMaisonAntagoniste` du moteur (moteur4/moteur.js), appelée par `millions/theme-koun.js`. C'est un repère d'affichage : verdict, annonces, BTTS et notes ne changent pas.
- **Exemple 13-13-14-15 :** aucun carré, ni dans le principal ni dans la vérification 13-15-13-13.
- **L'application Android** MILLIONS l'a depuis la version 2026-12-11 (26121115), § 43.
- **Contrôle :** `node outils/verifier_millions_theme.js` recalcule à part les maisons, le côté, l'infobulle et la légende, et vérifie, sur ordinateur et sur téléphone, que le carré reste dans le coin sans couvrir les points, y compris dans la maison d'un pôle (12-6-1-9, 7-16-3-12).

## 42. ÉTUDE, sous-onglet Fronts : le front de chaque pôle et le marquage (2026-12-11, fichier 1)

- **Demande du propriétaire :** « Dans etude au niveau des front etudie pour booster la recherche » (après l'incapacité de marquage et sa vérification).
- **Où :** en tête du sous-onglet « 5 · Fronts » de l'onglet ▦ ÉTUDE, section « Recherche sur les matchs joués : le front de chaque pôle et le marquage ». Le reste du sous-onglet ne change pas.
- **Ce qu'elle calcule**, en direct, sur les matchs joués de la page (284, `window.KOUN_JOUES`), avec le moteur de la page :
  - le front d'un pôle de figure f est sa croix : f, front direct f + 4, miroir f + 8, quatrième f + 12 ;
  - 13 lectures, posées avant les chiffres : chaque figure du front en base, la figure du pôle reproduite, combien des trois autres en base, en résultante, dans la vérification, l'incapacité, les maisons qui portent le front, le lien des fronts des deux pôles, la lettre du front de la figure et de la maison ;
  - pour chaque valeur, la part des pôles qui marquent contre les autres pôles : test exact de Fisher, correction de Holm, moitiés dev et matchs suivants ;
  - deux tableaux dépliables : les 568 pôles (38 essais) et les 92 pôles touchés par l'incapacité (31 essais).
- **Résultat du 2026-12-11 :**
  - 0 signal après Holm ; 3 essais à p < 0,05 pour 1,9 attendus par hasard ;
  - 3 pistes de même sens sur les deux moitiés : deux des trois autres figures du front en base (80 % des pôles marquent, contre 71 %) ; dans la vérification, aucune des trois en base (56 %, contre 76 %) ; dans la vérification, deux des trois (79 %, contre 72 %) ;
  - parmi les 92 pôles touchés par l'incapacité, aucune lecture du front ne sépare les 23 qui n'ont pas marqué ;
  - les 3 pistes sont posées le 2026-12-11 (registre FRONTS-POLES-PISTES-2026-12-11) et se jugent sur les seuls matchs joués après cette date : au moins 15 pôles avec la valeur, écart dans le sens annoncé, p de Holm sur les trois < 0,05 ; le calcul est la section 4 de `validation/ETUDE-FRONTS-POLES.md`.
- **Descriptif :** ni le verdict ni les annonces ne changent (contrôlé : verdicts identiques avant et après l'ouverture de l'onglet).
- **Fichiers :**
  - module partagé `millions/fronts-poles-koun.js` (définitions en tête), recopié avec l'onglet par `python3 outils/millions_etude.py` ;
  - étude écrite : `validation/ETUDE-FRONTS-POLES.md` (`node outils/etude_fronts_poles.js --ecrire`) ; registre FRONTS-POLES-2026-12-11.
- **Contrôle :** `node outils/verifier_millions_etude.js` compare les 69 essais lus dans la page à ceux de l'outil, sur les mêmes matchs qu'`outils/corpus.js`, et vérifie qu'à 390 px les tableaux dépliés ne font pas défiler la page en largeur.
- **L'application Android** MILLIONS l'a depuis la version 2026-12-11 (26121115), § 43.

## 43. Application MILLIONS refaite (2026-12-11, 26121115)

- **Demande du propriétaire :** « Maintenant crée l'application ».
- `bash android/construire_apk.sh millions` → `android/sortie/millions.apk`, version 2026-12-11 (26121115).
- **Contient**, en plus de la version 26121108 (§ 39) : l'incapacité de marquage et son contrôle par la vérification (§ 40), le carré rouge dans le thème et dans la vérification (§ 41), la recherche « le front de chaque pôle et le marquage » de l'onglet ÉTUDE (§ 42).
- **Même clé de signature** (`android/cle/koun.keystore` inchangée ; certificat SHA-256 d40547630515066350d08efc713b1427fb08dd7b8cd9168bb1e147dfdca448f5, le même que la version 26121108) : l'application s'installe par-dessus l'ancienne sans perdre les scores saisis ni les notes. Permission : INTERNET seulement.
- **Contrôles :** la page chiffrée dans l'APK redonne `millions/1.html` octet pour octet ; `node outils/verifier_securite.js` : 0 écart.
- Les applications Koun et Koun Simple restent à la version 2026-12-06 (26120601).
