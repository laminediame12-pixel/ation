# Structure atomique

Cartographie demandée par le propriétaire (2026-12-05) :

> « Maintenant on crée une cartographie du nom de structure atomique. La représentation : trois cercles, petit, moyen et grand. Cercle grand : les 8 premières figures y sont gravées ; le moyen : les 4 suivantes en respectant les dispositions, exemple M1 et M2 donnent M9, M9 doit être entre et sous M1 et M2. Ainsi de suite. »

- **Où la voir :**
  - koun.html, section « Structure atomique », sous le « Cercle des fronts ». Elle suit le thème saisi (vue principale ou vue « thème somme ») ;
  - fichier 1, fenêtre RÉSULTANTE, troisième schéma. Il suit le thème principal de la page.
- **Fabrication :** `node outils/atome_page.js` (koun.html), puis `python3 outils/millions_resultante.py` (fichier 1).
- **Contrôle :** `node outils/verifier_atome.js`.
- **Aucune règle de verdict :** c'est la structure du thème seule.

## Disposition

| Place | Figures | Règle de placement |
|---|---|---|
| Grand cercle | M1 à M8 | 8 places égales. Les mères M1 à M4 occupent la moitié droite, de haut en bas ; les filles M5 à M8 la moitié gauche, de bas en haut. |
| Cercle moyen | M9 à M12 | Chacune entre les deux figures qui la donnent, et en dessous (plus près du centre) : M1 + M2 = M9, M3 + M4 = M10, M5 + M6 = M11, M7 + M8 = M12. |
| Petit cercle | M13, M14 | De la même façon : M9 + M10 = M13 (à droite), M11 + M12 = M14 (à gauche). |
| Noyau | M15 | Au centre, entre M13 et M14 : M13 + M14 = M15. |
| Entre le noyau et M1 | M16 | Sur le rayon de M1, entre le noyau et M1 : M15 + M1 = M16. |

Le texte du propriétaire s'arrête à « ainsi de suite ». La place de M16 est donc un choix, à confirmer : elle suit la règle « entre les deux figures qui la donnent », sur le seul chemin possible entre le centre et M1.

## Ce que montre chaque figure

- **Ses points** gravés dans un rond : Feu, Air, Eau, Terre, de haut en bas, 1 ou 2 points par niveau.
- **La couleur du rond :** le front de la figure (A Feu rouge, B Air jaune, C Eau bleu, D Terre gris).
- **Fond vert :** la figure est chez elle, dans la maison de son numéro.
- **Anneau bleu :** R1. **Anneau rouge :** R7. L'étiquette « Mh » porte aussi R1 ou R7.
- **Traits gris :** les 8 additions, de M1 + M2 → M9 jusqu'à M15 + M1 → M16.

## Toucher une figure

- **Les traits :** orange plein pour les figures d'où elle vient, orange pointillé pour celles qu'elle donne. Par défaut, c'est la maison de R1 qui est choisie.
- **Le texte sous le dessin** donne la figure, son front, sa place et sa dérivation :
  - mère : point de départ du thème ;
  - fille : la ligne de son niveau, prise dans les quatre mères (M5 : Feu, M6 : Air, M7 : Eau, M8 : Terre) ;
  - les autres : l'addition niveau par niveau (niveaux égaux → 2 points, différents → 1 point), par exemple « M1 Fortuna Minor + M2 Albus = M9 Cauda Draconis ».
- **La liste sous le texte** donne les 16 figures, cercle par cercle, avec R1 et R7.

## Contrôles

`node outils/verifier_atome.js` recalcule tout hors des pages, avec le noyau Koun (`moteur3/noyau.js`) : figure de chaque maison, points, couleur du front, fond vert, anneaux de R1 et R7, étiquettes, traits, texte et liste.

- **La disposition :**
  - chaque figure sur son cercle, le grand cercle en 8 pas de 45°, les mères à droite et les filles à gauche ;
  - chaque figure dérivée entre ses deux figures et plus près du centre, M15 au milieu de M13 et M14, M16 sur le rayon de M1 ;
  - aucune figure ni étiquette ne se chevauche, et tout tient dans le cadre.
- **koun.html :**
  - 587 thèmes : les 282 matchs joués, 300 tirés au hasard, 5 particuliers ;
  - 48 gestes (chacune des 16 maisons touchée, sur 3 thèmes) ;
  - 42 calculs de la page, en vue principale et en vue « thème somme ».
- **Fichier 1 :** 151 thèmes. Le dessin est identique à celui de koun.html, et 32 gestes.
- **Mise en page :** aucun débordement à 390 px ni à 1 400 px.
- **Le contrôle lui-même :** il a été essayé sur quatre copies volontairement fausses (une figure déplacée, des points inversés, des étiquettes sur les ronds, un cercle trop grand). Il les signale toutes.
