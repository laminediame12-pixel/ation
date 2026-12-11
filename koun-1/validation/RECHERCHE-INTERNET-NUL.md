# Le nul : ce que l'on trouve sur internet (2026-12-05)

Propriétaire :

> « J'ai épuisé toutes les pistes, peux-tu fouiller sur l'internet pour le nul ? »

## Ce qui a été cherché

- **Sujets :**
  - la géomancie européenne : Agrippa, Cattan, Gérard de Crémone, Fludd, Greer ;
  - la géomancie arabe (raml) et les pratiques ouest-africaines du sable ;
  - l'astrologie horaire des combats et l'astrologie sportive indienne (KP) ;
  - le Yi King et le Qimen Dunjia appliqués au football ;
  - les méthodes statistiques des sites de pronostics.
- **Langues :** français, anglais, arabe et chinois.
- **Limite :** les pages elles-mêmes ne s'ouvrent pas depuis la session. Seuls les extraits donnés par le moteur de recherche ont été lus.

## Ce que disent les sources

- **Aucune méthode géomantique publiée ne traite le football, ni le nul.** Les textes jugent un combat ou un procès entre deux camps, et ils ne prévoient pas de nul.
- **Le combat se lit entre la maison 1 et la maison 7 :**
  - la maison 1 est celui qui demande (ici le domicile), la maison 7 l'adversaire. C'est le cas chez Gérard de Crémone et dans l'astrologie horaire ;
  - la maison 10 est celle de la victoire : un combat est « une question de maison 10 » (Church of Light). Chez Agrippa, une figure placée en maison 10 peut annoncer « la victoire certaine » ;
  - la maison de victoire de l'adversaire est la 10e comptée depuis la 7, c'est-à-dire la maison 4.
- **Les témoins et le juge :** le témoin droit est le camp de celui qui demande, le témoin gauche celui de l'adversaire, le juge leur rapport et l'issue (pages de praticiens).
- **Seule l'astrologie sportive KP parle du nul.** Elle en donne trois indices :
  - aucun des deux camps n'est plus fort ;
  - la 3e maison, celle de la négociation et du compromis, est en jeu ;
  - les deux camps ont des signes mêlés de victoire et de défaite.
- **Outils de lecture de la géomancie :**
  - la « perfection » entre deux maisons : occupation, conjonction, mutation, translation ;
  - la compagnie des maisons : même figure, même planète, figures opposées, même tête ;
  - les figures stables ou mobiles.
- **Hors divination :** les sites de pronostics prévoient le nul par l'équilibre des deux équipes (cotes proches) et par le nombre de buts attendus. Ces données ne sont pas dans le thème.

## Les règles traduites en termes koun, et leur test

Chaque règle est posée avant les chiffres. Le domicile est R1 (ou M1), l'extérieur R7 (ou M7). Outil : `node outils/regles_tradition_nul.js [--detail]`. Matchs : les 282 matchs joués (S13 : `outils/corpus.js`), 70 nuls (25 %).

| Règle du nul | Source | Matchs | R1 gagne / nul / R7 gagne | Nuls | Règle « → nul » dans le moteur |
|---|---|---|---|---|---|
| même figure pour R1 et R7 | KP (aucun camp plus fort) | 7 | 3 / 1 / 3 | 14 % | −2 |
| même figure en M1 et M7 | KP | 13 | 6 / 3 / 4 | 23 % | −6 |
| M1 avec M10 et M7 avec M4 : les deux camps en perfection, ou aucun | maison 10 de la victoire | 146 | 54 / 36 / 56 | 25 % | −54 |
| M1 avec M6 et M7 avec M12 : les deux ou aucun | KP | 192 | 86 / 45 / 61 | 23 % | −71 |
| R1 avec R1 + 9 et R7 avec R7 + 9 : les deux ou aucun | maison 10, sur les pôles | 162 | 70 / 42 / 50 | 26 % | −46 |
| témoins égaux (juge Populus) | témoins et juge | 35 | 22 / 6 / 7 | 17 % | −19 |
| juge stable | figures stables | 149 | 72 / 32 / 45 | 21 % | −62 |
| juge Conjunctio (union) ou Carcer (blocage) | sens des figures | 75 | 29 / 21 / 25 | 28 % | −23 |
| compagnie de M1-M2 et de M7-M8 : les deux ou aucune | compagnie des maisons | 152 | 67 / 42 / 43 | 28 % | −50 |
| deux pôles stables | figures stables | 56 | 26 / 13 / 17 | 23 % | −18 |
| 3e maison occupée par la figure de M1 ou de M7 | KP (compromis) | 66 | 29 / 17 / 20 | 26 % | −24 |

- **Aucune règle ne sépare le nul :** de 14 % à 28 % de nuls, contre 25 % sur tous les matchs. Aucun écart n'est net (p ≥ 0,21).
- **Leurs verdicts de victoire sont faibles :** quand un seul camp a sa maison de victoire, la règle est juste 50 fois sur 136 (37 %), le moteur 78 fois sur les mêmes matchs.

## Une seule lecture s'en approche : le juge Via

- **Juge Via, c'est-à-dire deux témoins opposés,** chaque niveau inversé de l'un à l'autre (exact, sur les 8 192 thèmes à juge Via) : 23 matchs, 10 nuls (43 %), p = 0,042.
- **Par lot :** dev 4 sur 9, jv 2 sur 6, nouveau 4 sur 8.
- **C'est l'inverse des témoins égaux** (juge Populus) : 6 nuls sur 35 (17 %). Le moteur s'en sert déjà pour appuyer la victoire.
- **Mais le moteur annonce déjà l'égalité dans 6 de ces 23 matchs** (5 justes). En règle « → nul », on perdrait 4 verdicts.
- **Ajouté à l'axe angulaire,** il fait perdre les 5 verdicts que l'axe gagne seul (0 au lieu de +5).
- **Trouvé parmi huit figures de juge** essayées après coup : un écart de cette taille peut venir du hasard.

## Ce que l'on en tire

- **Internet n'a pas de règle du nul pour la géomancie.** Les règles que l'on peut tirer des textes ne séparent pas le nul dans vos matchs.
- **Ce que koun a déjà trouvé va plus loin :** le signal du thème des filles (45 % de nuls dans chaque lot), précisé par l'axe angulaire (16 nuls sur 21, 5 verdicts de plus en règle « → nul »).
- **Hors du thème,** le nul se prévoit avec des données que le moteur n'a pas : l'équilibre des deux équipes, le nombre de buts attendus.
- **Rien n'est intégré au moteur.**

## Sources (extraits lus par le moteur de recherche)

- Agrippa, *Of Geomancy* : https://hermetics.net/media-library/occultism/henry-cornelius-agrippa-geomancy/ et https://www.princeton.edu/~ezb/geomancy/agrippa.html
- Gérard de Crémone, *Astronomical Geomancy* : https://hermetics.net/media-library/astrology/gerard-cremonensis-astronomical-geomancy/
- Church of Light, *Questions Relating to the Last Six Houses* : https://www.light.org/Questions-Last-Six-Houses-SL091.cfm
- Astrologie sportive KP : https://jagannathhora.com/sports-prediction-kp-1st-7th-house/
- Perfection, figures stables et mobiles : https://www.princeton.edu/~ezb/geomancy/geostep.html
- Compagnie des maisons : https://mail.serenapowers.com/geomancy3.html et https://serenapowers.com/geomancy.html
- Témoins et juge : https://age-of-taurus.neocities.org/content/divination/geomancy/interpretation et https://collegeofgeomancy.com/readings
- Le nul dans les pronostics statistiques : https://en.wikipedia.org/wiki/Statistical_association_football_predictions et https://www.thesportsbank.net/the-bank/analytical-draw-prediction-sports-betting/
