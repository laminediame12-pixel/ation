# Boucles paire / impaire en notation 0 / − (2026-12-07)

Propriétaire, avec la feuille « boucles-pair-impair.html » : « Étudie les boucles pour booster le moteur dans la précision du verdict. »

Outil : `node outils/boucles_niveaux.js`. Les lectures ont été écrites avant la mesure.

## 1. Ce que montre la feuille

La notation est : 0 = niveau ouvert (1 point), − = niveau saturé (2 points), dans l'ordre Feu · Air · Eau · Terre. Elle concorde avec les 16 figures du noyau.

- **Feu et Air donnent le front :**
  - A = 0 0 ;
  - B = 0 − ;
  - C = − 0 ;
  - D = − −.
- **L'Air donne la boucle :**
  - impaire (A et C) : Air 0 ;
  - paire (B et D) : Air −.
- **Eau et Terre sont la seule part libre d'une figure dans son front :** les 4 figures d'un front prennent les 4 combinaisons 0 0, 0 −, − 0 et − −.
- **Feu et Air sont déjà dans le verdict :** les trois duels de R1 et R7 (même front, même boucle avec fronts binômes, boucles différentes) les lisent déjà. La part nouvelle à mesurer était donc Eau et Terre des pôles, et la boucle comme niveau Air.

## 2. Mesure sur les 283 matchs joués (verdict actuel : 178)

Avec environ 25 % de nuls, une désignation au hasard serait juste à peu près 37 % du temps.

| Lecture | Désigne | Justes | Meilleur usage |
|---|---|---|---|
| B1 pôle le plus ouvert en Eau · Terre | 174 | 38 % | 167 |
| B2 Terre ouverte | 139 | 37 % | 161 |
| B3 Eau ouverte | 151 | 36 % | 166 |
| B4 boucles différentes : boucle impaire | 152 | 36 % | 163 |
| B5 boucles différentes : boucle paire | 152 | 37 % | 161 |
| B6 résultante la plus ouverte | 206 | 34 % | 168 |
| B7 même front : le plus ouvert en Eau · Terre | 33 | 48 % | 178 (aucun gain) |
| B8 même boucle, binômes : le plus ouvert en Eau · Terre | 42 | 24 % | 174 |

- **Usages testés pour chaque lecture :**
  - remplacer le verdict ;
  - trancher seulement les égalités ;
  - changer en égalité une victoire qu'elle contredit.
- **Aucun usage ne dépasse 178.**
- **Accord avec le moteur :** quand une lecture va dans le sens de la victoire annoncée, cette victoire n'est pas plus souvent juste. Par exemple, pour B1 : 43 justes sur 66 quand elle est d'accord, 46 sur 68 quand elle ne l'est pas.

## 3. En observation

- **B8 inversée :** en même boucle avec fronts binômes, c'est le pôle le **moins** ouvert en Eau · Terre qui l'emporterait. Juste 22 fois sur 42, mais la lecture a été retournée après la mesure.
- **Par lot :** dev 11 sur 18, jamais vus 8 sur 14, nouveaux 3 sur 10.
- **Effet sur le verdict :** 172 au lieu de 178.
- **Conclusion :** à suivre sur les prochains matchs joués ; elle n'entre pas dans le verdict.

## 4. Ce qui est fait

Le verdict ne change pas : aucune lecture ne bat la méthode actuelle (protocole).
