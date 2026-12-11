# Victoires assurées du samedi 5 décembre 2026, de 15 h à 23 h GMT

Demande du propriétaire (2026-12-05) : « Sur match d'aujourd'hui de 15h à 23h donnes moi 7 matchs assurée tu peux fouiller sur l'internet pour récolter les statistiques liées à la geomancie ».

Heures en GMT (heure de Dakar). Un match pas encore joué n'entre dans aucune mesure (S13) : cette liste ne fige rien, elle se juge après les matchs.

## Méthode

1. Les thèmes viennent du lot du 1er au 14 décembre (`validation/themes-1-14-decembre.json`), tirés le 2026-12-04 et jamais retirés. Pour les matchs d'aujourd'hui absents du lot, un thème a été tiré par `node outils/tirage_5_decembre.js` (`validation/themes-5-decembre.json`). La procédure est la même : on tire au hasard jusqu'au premier thème valide (FI-5 avec la figure du samedi), une seule fois par match.
2. Le verdict est celui du moteur (`moteur4/moteur.js`, le même que dans les pages). On garde les matchs dont le verdict porte le qualificatif « victoire assurée ».
3. Les dates et les heures ont été vérifiées sur le web le 2026-12-05. Les matchs qui ne se jouent pas aujourd'hui, ou qui ne commencent pas entre 15 h et 23 h GMT, sont écartés.
4. Le surveillant (`moteur4/surveillant.js`) a été passé sur chaque thème retenu.

## Les victoires assurées dans la fenêtre : 6

| Heure GMT | Match | Compétition | Thème | Verdict | Qualificatifs | Surveillant |
|---|---|---|---|---|---|---|
| 15 h 00 | Wolverhampton – Southampton | Championship | 2-3-11-7 | Victoire Wolverhampton (règle « confirmée ») | appuyée, assurée | 1 point à trancher (S17 : la vérification donne égalité) |
| 15 h 00 | Celtic – St Johnstone | Championnat d'Écosse | 15-16-7-12 | Victoire Celtic (confirmée) | appuyée, assurée | rien |
| 15 h 00 | Dundee – Falkirk | Championnat d'Écosse | 2-10-6-15 | Victoire Dundee (contre-boucles) | nette, assurée | rien |
| 15 h 30 | Willem II – Feyenoord | Pays-Bas | 8-7-4-2 | Victoire Willem II (confirmée) | appuyée, assurée | rien |
| 17 h 00 | Frosinone – Inter | Serie A | 3-1-10-13 | Victoire Frosinone (domicile) | appuyée, assurée | 1 erreur (S14 : seule la règle du domicile désigne le vainqueur) |
| 17 h 00 | ADO La Haye – Excelsior | Pays-Bas | 10-12-3-13 | Victoire ADO La Haye (pôles identiques) | appuyée, assurée | rien |

Celtic – St Johnstone et Dundee – Falkirk sont des tirages du jour. Les quatre autres matchs viennent du lot.

**Juste avant la fenêtre :** Fribourg – Hoffenheim (Bundesliga, 14 h 30 GMT, thème 6-4-8-10).
- Verdict : victoire de Fribourg, règle « contre-boucles ».
- Qualificatifs : nette, contredite, assurée, terrain de nul.
- Surveillant : 1 erreur (S20) et 1 point à trancher (S21 : le thème de vérification annonce Hoffenheim).

## Victoires assurées écartées

- Bristol City – Swansea (Championship) commence à 12 h 30 GMT.
- Ces matchs se jouent le dimanche 6 décembre :
  - Rayo Vallecano – Levante, Getafe – Valencia (Liga) ;
  - Sabadell – Eibar, Girona – Valladolid (Liga 2) ;
  - Bâle – Servette (Suisse) ;
  - Rio Ave – Casa Pia (Portugal) ;
  - Beşiktaş – Samsunspor (Turquie) ;
  - Krasnodar – Rubin Kazan (Russie).

## Dates du lot à corriger (pas encore corrigées dans l'archive)

| Match | Date du lot | Date trouvée |
|---|---|---|
| ADO La Haye – Excelsior | 6 décembre | samedi 5 décembre, 17 h 00 GMT |
| Rayo Vallecano – Levante | 5 décembre | dimanche 6 décembre |
| Sabadell – Eibar | 5 décembre | dimanche 6 décembre |
| Girona – Valladolid | 6 ou 5 décembre | dimanche 6 décembre |
| Bâle – Servette | 6 ou 5 décembre | dimanche 6 décembre, 13 h 00 GMT |

Les thèmes de ces cinq matchs sont valides le samedi comme le dimanche (FI-5), donc leurs verdicts ne changent pas. Comme le veut la procédure du lot, seule la date sera corrigée.

## Tirages du jour (`validation/themes-5-decembre.json`)

| Heure GMT | Match | Thème | Verdict | Qualificatifs |
|---|---|---|---|---|
| 15 h 00 | Aberdeen – Dundee United | 7-8-7-4 | 1 | contredite |
| 15 h 00 | Celtic – St Johnstone | 15-16-7-12 | 1 | appuyée, **assurée** |
| 15 h 00 | Motherwell – Kilmarnock | 16-3-6-10 | 1 | contredite, appuyée |
| 15 h 00 | Dundee – Falkirk | 2-10-6-15 | 1 | nette, **assurée** |
| 17 h 30 | St Mirren – Hearts | 3-16-1-11 | 1 | — |
| 15 h 00 | Morton – Inverness | 3-4-8-13 | 1 | contredite |
| 15 h 00 | Partick Thistle – Dunfermline | 9-8-3-15 | 2 | contredite |
| 15 h 00 | Queen's Park – Arbroath | 14-7-8-16 | 1 | nette, appuyée |
| 15 h 00 | Stenhousemuir – Ayr United | 12-16-12-12 | 1 | terrain de nul |
| 19 h 45 | Saint-Étienne – Nancy | 14-16-4-14 | N | — |

Les autres pistes n'ont pas donné de match à heure fiable dans la fenêtre :
- Coupe d'Angleterre : date seule, sans heure ;
- Pologne et Autriche : heures non fixées ;
- 2. Bundesliga : matchs à 12 h GMT ;
- Serie B : sources contradictoires ;
- MLS : Vancouver joue à 23 h 30 GMT ;
- Argentine : demi-finales le dimanche ;
- Sénégal : rien trouvé pour aujourd'hui.

## Limites

- Sur les 282 matchs joués, la « victoire assurée » est tombée juste 29 fois sur 31. Mais la règle a été réglée sur ces mêmes matchs, et aucun match n'a été joué depuis : son taux sur des matchs nouveaux n'est pas connu.
- Koun ne regarde ni la forme ni le niveau des équipes. Il annonce Willem II contre Feyenoord et Frosinone contre l'Inter.
- Quelques heures diffèrent selon les sources. Celtic – St Johnstone est aussi annoncé à 18 h 00 GMT, et Frosinone – Inter le dimanche à 14 h 00 GMT dans une seule source. Le site du club Inter donne le samedi à 18 h, heure italienne.
- Ces matchs ne sont pas encore dans l'archive des pages. Pour voir la lecture complète, il faut saisir les mères du thème dans MILLIONS ou dans koun.html.

## Sources

- Wolverhampton – Southampton :
  - [Football Web Pages (Championship, 5 décembre)](https://www.footballwebpages.co.uk/championship/20261205) ;
  - [ESPN (calendrier de Southampton)](https://www.espn.com/soccer/team/fixtures/_/id/376/southampton) ;
  - [Southampton FC : Burnley le 9 décembre](https://www.southamptonfc.com/en/news/article/six-saints-fixtures-selected-for-sky-sports-coverage).
- Bristol City – Swansea : [Football Predictions](https://footballpredictions.com/footballpredictions/championshippredictions/bristol-city-vs-swansea-prediction-05-12-2026/).
- Celtic – St Johnstone, Dundee – Falkirk, St Mirren – Hearts et les autres matchs d'Écosse :
  - [Sky Sports (live Celtic – St Johnstone)](https://www.skysports.com/football/live-blog/13618492/celtic-vs-st-johnstone-live-scottish-premiership-score-updates-news-and-line-ups) ;
  - [Sky Sports (calendrier Premiership)](https://www.skysports.com/scottish-premiership-scores-fixtures) ;
  - [Betfred](https://insights.betfred.com/football/competitions/scotland/premiership/) ;
  - [TNT Sports (18 h 00 pour Celtic)](https://www.tntsports.co.uk/football/scottish-premiership/2026-2027/celtic-st.-johnstone_mtc21881841/live-table.shtml) ;
  - [Football Web Pages (Championship écossais)](https://www.footballwebpages.co.uk/scottish-championship/20261205).
- Willem II – Feyenoord : [Ziggo](https://www.ziggo.nl/entertainment/sport/voetbal/eredivisie/willem-ii-feyenoord-rotterdam-05-12-2026), [Football Predictions](https://footballpredictions.com/footballpredictions/netherlands-eredivisie-predictions/willem-ii-vs-feyenoord-prediction-05-12-2026/).
- Frosinone – Inter : [Inter](https://www.inter.it/it/notizie/frosinone-inter-dove-vederla-in-tv-serie-a-2026-27), [Sport-Flash](https://www.sport-flash.com/sports/football/it/events/serie-a-2026-2027/frosinone-inter-milan), [Fantacalcio (dimanche)](https://www.fantacalcio.it/serie-a/calendario/14/2026-27/frosinone-inter/18087).
- ADO La Haye – Excelsior : [Sportschau](https://www.sportschau.de/live-und-ergebnisse/fussball/niederlande-eredivisie/ma12126202/ado-den-haag_sbv-excelsior/blitztabelle), [Sofascore](https://www.sofascore.com/excelsior-ado-den-haag/qjbsrjb).
- Fribourg – Hoffenheim : [Bundesliga](https://www.bundesliga.com/en/bundesliga/matchday/2026-2027/12/sport-club-freiburg-vs-tsg-hoffenheim/liveticker), [Sportschau](https://www.sportschau.de/fussball/bundesliga/sc-freiburg-gegen-tsg-hoffenheim,audiostream-sc-freiburg-gegen-tsg-hoffenheim-100.html).
- Saint-Étienne – Nancy : [LFP (programmation TV)](https://ligue1.com/fr/articles/l1_article_5918-programmation-tv-j14-1).
- Matchs du dimanche :
  - [LaLiga (Rayo – Levante)](https://www.laliga.com/partido/temporada-2026-2027-laliga-ea-sports-rayo-vallecano-levante-ud-15) ;
  - [LaLiga (Girona – Valladolid)](https://www.laliga.com/es-FR/partido/temporada-2026-2027-laliga-hypermotion-girona-fc-real-valladolid-cf-17) ;
  - [Foot Mercato (Sabadell – Eibar)](https://www.footmercato.net/live/2006142703133096232-sabadell-vs-eibar) ;
  - [Fichajes (Getafe – Valencia)](https://www.fichajes.com/directo/2836068757255848254-getafe-vs-valencia) ;
  - [Blick](https://www.blick.ch/sport/fussball/superleague/das-fcb-inside-der-16-runde-jonas-omlin-und-akpe-victory-fehlen/mk9y9yh) et [Sofascore (Bâle – Servette)](https://www.sofascore.com/football/match/basel-servette-fc/YYsbab) ;
  - [Foresportia (Rio Ave – Casa Pia)](https://www.foresportia.com/es/pronostico/primeira-liga/rio-ave-fc-casa-pia-ac-2026-12-06/) ;
  - [Sporx (Beşiktaş – Samsunspor)](https://www.sporx.com/besiktas-samsunspor-maci-istatistik-5904828) ;
  - [Canal 26 (demi-finales argentines)](https://www.canal26.com/deportes/2026/12/01/dias-horarios-y-arbitros-confirmados-la-lpf-definio-el-cronograma-para-las-semifinales-del-torneo-clausura/).
