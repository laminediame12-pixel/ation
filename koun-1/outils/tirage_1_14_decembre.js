// Lot du 1er au 14 décembre 2026 (propriétaire, 2026-11-30 : « un lot du 1er au 14 décembre … on ajoute aussi Portugal, Brésil, Argentine, Turquie, Australie,
// Russie, Suisse ; fouille sur l'internet pour les matchs à venir »). Calendriers trouvés sur le web le 2026-11-30 ; sources et trous : validation/LOT-1-14-DECEMBRE.md.
// Même procédure que les lots précédents : pour chaque match, thèmes tirés au hasard (crypto) jusqu'au premier valide (FI-5 avec la figure du jour).
// Dates en heure GMT, comme dans les lots précédents : la dernière journée du Brasileirão (mercredi 2 à 21 h 30 à Brasília) tombe le jeudi 3 à 0 h 30 GMT.
// Date pas encore fixée entre deux jours (sources en désaccord) : 'A|B|autre date'. Le thème est alors tiré valide pour CHACUN des jours possibles,
// pour qu'il reste valide quel que soit le jour du match ; on ne retire jamais un thème, seule la date sera corrigée quand elle sera connue.
// Un match n'est pas encore joué : il n'entre dans aucune mesure (S13) ; ce lot ne fige aucune prédiction.
// Usage : node outils/tirage_1_14_decembre.js → validation/themes-1-14-decembre.json (ne retire pas si le fichier existe)
const fs = require('fs'), crypto = require('crypto'), S = __dirname + '/../validation/', F = S + 'themes-1-14-decembre.json';
const M = require('../moteur4/moteur.js');
const JOURS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const C = {
  'Premier League': {
    '2026-12-01': ['Coventry|Ipswich|2026-12-02'],
    '2026-12-02': ['Chelsea|Crystal Palace', 'Hull City|Nottingham Forest', 'Liverpool|Sunderland', 'Manchester City|Leeds', 'Bournemouth|Brighton', 'Aston Villa|Everton', 'Brentford|Arsenal', 'Newcastle|Manchester United'],
    '2026-12-03': ['Tottenham|Fulham'],
    '2026-12-05': ['Chelsea|Liverpool', 'Aston Villa|Crystal Palace', 'Bournemouth|Hull City', 'Leeds|Ipswich', 'Manchester United|Coventry', 'Nottingham Forest|Brighton', 'Brentford|Manchester City'],
    '2026-12-06': ['Everton|Fulham', 'Newcastle|Sunderland', 'Tottenham|Arsenal'],
    '2026-12-12': ['Fulham|Brentford', 'Ipswich|Newcastle', 'Liverpool|Leeds', 'Manchester City|Chelsea'],
    '2026-12-13': ['Arsenal|Bournemouth', 'Brighton|Everton', 'Sunderland|Nottingham Forest', 'Coventry|Aston Villa', 'Crystal Palace|Manchester United'],
    '2026-12-14': ['Hull City|Tottenham'],
  },
  'Championship': {
    '2026-12-04': ['Sheffield United|West Ham|2026-12-05'],
    '2026-12-05': ['Bolton|Blackburn', 'Bristol City|Swansea', 'Middlesbrough|Derby County', 'Watford|Millwall', 'Cardiff|Lincoln City', 'Charlton|Birmingham', 'Norwich|Wrexham', 'Portsmouth|West Bromwich', 'Stoke City|QPR', 'Wolverhampton|Southampton'],
    '2026-12-06': ['Burnley|Preston'],
    '2026-12-08': ['Birmingham|Watford', 'Blackburn|Norwich', 'Millwall|Sheffield United', 'QPR|Wolverhampton', 'Swansea|Bolton', 'West Bromwich|Cardiff', 'West Ham|Middlesbrough', 'Wrexham|Charlton'],
    '2026-12-09': ['Derby County|Bristol City', 'Lincoln City|Stoke City', 'Preston|Portsmouth', 'Southampton|Burnley'],
    '2026-12-11': ['Bolton|Wrexham|2026-12-12'],
    '2026-12-12': ['Stoke City|West Bromwich', 'Preston|Middlesbrough', 'Wolverhampton|Millwall', 'Cardiff|Southampton', 'Sheffield United|Burnley', 'West Ham|Bristol City', 'Charlton|Swansea', 'Blackburn|Derby County', 'Lincoln City|Norwich', 'Portsmouth|Birmingham', 'QPR|Watford'],
  },
  'Ligue 1': {
    '2026-12-04': ['Toulouse|PSG'],
    '2026-12-05': ['Lille|Auxerre', 'Strasbourg|Lorient', 'Paris FC|Le Mans', 'Monaco|Angers', 'Lens|Le Havre'],
    '2026-12-06': ['Troyes|Lyon', 'Rennes|Brest', 'Marseille|Nice|2026-12-05'],
    '2026-12-11': ['Auxerre|Toulouse'],
    '2026-12-12': ['PSG|Paris FC', 'Nice|Lens', 'Le Havre|Le Mans', 'Brest|Troyes', 'Angers|Strasbourg'],
    '2026-12-13': ['Lorient|Lille', 'Rennes|Monaco', 'Lyon|Marseille'],
  },
  'Liga': {
    '2026-12-04': ['Alavés|Espanyol'],
    '2026-12-05': ['Racing Santander|Deportivo', 'Rayo Vallecano|Levante', 'Villarreal|Real Sociedad', 'Barcelona|Celta Vigo'],
    '2026-12-06': ['Osasuna|Elche', 'Athletic|Real Madrid', 'Getafe|Valencia', 'Atlético|Betis'],
    '2026-12-07': ['Séville|Málaga'],
    '2026-12-11': ['Elche|Séville'],
    '2026-12-12': ['Levante|Alavés', 'Villarreal|Rayo Vallecano', 'Málaga|Barcelona', 'Betis|Racing Santander'],
    '2026-12-13': ['Atlético|Valencia', 'Deportivo|Athletic', 'Real Sociedad|Getafe', 'Real Madrid|Osasuna'],
    '2026-12-14': ['Espanyol|Celta Vigo'],
  },
  'Liga 2': {
    '2026-12-05': ['Real Sociedad B|Leganés', 'Sabadell|Eibar', 'Andorra|Oviedo|2026-12-06', 'Tenerife|Eldense'],
    '2026-12-06': ['Celta Fortuna|Mallorca', 'Castellón|Almería', 'Ceuta|Albacete', 'Burgos|Cádiz|2026-12-05', 'Sporting Gijón|Granada|2026-12-05', 'Girona|Valladolid|2026-12-05'],
    '2026-12-07': ['Córdoba|Las Palmas'],
    '2026-12-11': ['Almería|Albacete'],
    '2026-12-13': ['Valladolid|Tenerife|2026-12-12', 'Granada|Girona|2026-12-12', 'Cádiz|Sabadell|2026-12-12', 'Mallorca|Burgos|2026-12-12', 'Eibar|Sporting Gijón|2026-12-12'],
    '2026-12-14': ['Eldense|Andorra'],
  },
  'Serie A': {
    '2026-12-04': ['Bologna|Roma'],
    '2026-12-05': ['Monza|Como', 'Frosinone|Inter', 'Napoli|Lecce'],
    '2026-12-06': ['Genoa|Torino', 'Lazio|Atalanta', 'Juventus|Udinese', 'AC Milan|Parma'],
    '2026-12-07': ['Venezia|Sassuolo', 'Fiorentina|Cagliari'],
    '2026-12-11': ['Udinese|Frosinone'],
    '2026-12-12': ['Cagliari|Venezia', 'Lecce|Sassuolo', 'Como|Bologna'],
    '2026-12-13': ['Lazio|Roma', 'Inter|Torino', 'Parma|Fiorentina', 'Napoli|AC Milan'],
    '2026-12-14': ['Atalanta|Genoa', 'Juventus|Monza'],
  },
  'Bundesliga': {
    '2026-12-04': ['Bayern|Paderborn|2026-12-05'],
    '2026-12-05': ['RB Leipzig|Mainz|2026-12-04', 'Leverkusen|Mönchengladbach', 'Fribourg|Hoffenheim', 'Augsburg|Cologne', 'Union Berlin|Hambourg', 'Eintracht Francfort|Werder Brême'],
    '2026-12-06': ['Schalke 04|Dortmund', 'Elversberg|Stuttgart'],
    '2026-12-11': ['Hambourg|Schalke 04'],
    '2026-12-12': ['Dortmund|Augsburg', 'Stuttgart|Union Berlin', 'Cologne|RB Leipzig', 'Paderborn|Elversberg', 'Mönchengladbach|Eintracht Francfort'],
    '2026-12-13': ['Mainz|Fribourg', 'Hoffenheim|Bayern', 'Werder Brême|Leverkusen|2026-12-12'],
  },
  'Belgique': {
    '2026-12-11': ['Genk|OH Louvain'],
    '2026-12-12': ['Courtrai|Lommel', 'La Louvière|Royal Antwerp', 'Zulte Waregem|Standard', 'Beveren|Cercle Bruges'],
    '2026-12-13': ['Anderlecht|Charleroi', 'Club Bruges|Westerlo', 'Malines|Union Saint-Gilloise', 'La Gantoise|Saint-Trond'],
  },
  'Pays-Bas': {
    '2026-12-04': ['Telstar|Groningue'],
    '2026-12-05': ['Willem II|Feyenoord', 'Sparta Rotterdam|NEC Nimègue', 'AZ Alkmaar|PSV', 'Fortuna Sittard|PEC Zwolle'],
    '2026-12-06': ['Heerenveen|Cambuur', 'Ajax|Utrecht', 'Go Ahead Eagles|Twente', 'ADO La Haye|Excelsior'],
    '2026-12-12': ['Utrecht|Fortuna Sittard', 'Heerenveen|Go Ahead Eagles', 'PEC Zwolle|Excelsior', 'Twente|Sparta Rotterdam|2026-12-11'],
    '2026-12-13': ['PSV|Telstar', 'Groningue|Feyenoord', 'Willem II|ADO La Haye', 'AZ Alkmaar|NEC Nimègue', 'Ajax|Cambuur'],
  },
  'Portugal': {
    '2026-12-04': ['Sporting|Marítimo'],
    '2026-12-05': ['Nacional|Benfica', 'Santa Clara|FC Porto', 'Braga|Arouca'],
    '2026-12-06': ['Rio Ave|Casa Pia', 'Estrela Amadora|Gil Vicente', 'Estoril|Vitória Guimarães', 'Famalicão|Académico Viseu'],
    '2026-12-07': ['Alverca|Moreirense'],
    '2026-12-11': ['Académico Viseu|Arouca'],
    '2026-12-12': ['Estoril|Santa Clara', 'Marítimo|Rio Ave', 'Gil Vicente|Sporting'],
    '2026-12-13': ['Casa Pia|Nacional', 'Moreirense|Famalicão', 'Vitória Guimarães|Alverca', 'FC Porto|Estrela Amadora'],
    '2026-12-14': ['Benfica|Braga'],
  },
  'Turquie': {
    '2026-12-04': ['Galatasaray|Rizespor'],
    '2026-12-05': ['Konyaspor|Gaziantep', 'Amedspor|Alanyaspor', 'Başakşehir|Fenerbahçe'],
    '2026-12-06': ['Erzurumspor|Kocaelispor', 'Beşiktaş|Samsunspor', 'Gençlerbirliği|Eyüpspor', 'Trabzonspor|Çorum'],
    '2026-12-07': ['Kasımpaşa|Göztepe'],
    '2026-12-11': ['Çorum|Amedspor'],
    '2026-12-12': ['Erzurumspor|Kasımpaşa', 'Alanyaspor|Samsunspor', 'Eyüpspor|Galatasaray'],
    '2026-12-13': ['Kocaelispor|Gençlerbirliği', 'Rizespor|Başakşehir', 'Göztepe|Konyaspor', 'Fenerbahçe|Trabzonspor'],
    '2026-12-14': ['Gaziantep|Beşiktaş'],
  },
  'Russie': {
    '2026-12-04': ['Dynamo Makhatchkala|Krylia Sovetov'],
    '2026-12-05': ['Akron Togliatti|Orenbourg', 'Rodina Moscou|CSKA Moscou', 'Zénith|Baltika', 'Akhmat Grozny|Lokomotiv Moscou'],
    '2026-12-06': ['Fakel Voronej|Rostov', 'Spartak Moscou|Dynamo Moscou', 'Krasnodar|Rubin Kazan'],
  },
  'Brésil': {
    '2026-12-03': ['Flamengo|Chapecoense', 'Vasco|Vitória', 'Santos|Botafogo', 'Palmeiras|Coritiba', 'Bragantino|Fluminense', 'Cruzeiro|Internacional', 'Grêmio|Mirassol', 'Remo|Corinthians', 'Bahia|Atlético-MG', 'Athletico-PR|São Paulo'],
  },
  'Australie': {
    '2026-12-05': ['Western Sydney|Perth Glory'],
    '2026-12-06': ['Wellington Phoenix|Adelaide United', 'Sydney FC|Melbourne Victory'],
    '2026-12-11': ['Adelaide United|Macarthur', 'Perth Glory|Melbourne City'],
    '2026-12-12': ['Auckland FC|Sydney FC', 'Central Coast Mariners|Brisbane Roar', 'Melbourne Victory|Newcastle Jets'],
    '2026-12-13': ['Western Sydney|Wellington Phoenix'],
  },
  'Suisse': {
    '2026-12-05': ['Thoune|Lucerne', 'Vaduz|Young Boys', 'Zurich|Lugano'],
    '2026-12-06': ['Bâle|Servette|2026-12-05', 'Lausanne-Sport|Sion', 'Saint-Gall|Grasshopper'],
    '2026-12-12': ['Saint-Gall|Vaduz', 'Young Boys|Lausanne-Sport', 'Zurich|Grasshopper'],
    '2026-12-13': ['Lucerne|Servette|2026-12-12', 'Lugano|Thoune', 'Sion|Bâle'],
  },
  'Ligue des champions': {
    '2026-12-08': ['Viking|Feyenoord', 'Villarreal|Sabah', 'AEK|Galatasaray', 'Roma|Sporting', 'Aston Villa|PSG', 'Barcelona|Manchester City', 'Bayern|Slavia Prague', 'Manchester United|Leipzig', 'Napoli|Club Bruges'],
    '2026-12-09': ['Betis|Como', 'Slovan Bratislava|Shakhtar Donetsk', 'Arsenal|Real Madrid', 'Dortmund|Inter', 'LASK|Fenerbahçe', 'Liverpool|Porto', 'PSV|Atlético', 'Lens|Bodø/Glimt', 'Stuttgart|Lille'],
  },
  'Europa League': {
    '2026-12-10': ['AZ Alkmaar|Sturm Graz', 'Ararat-Armenia|NEC Nimègue', 'Hapoel Beer-Sheva|Juventus', 'Jagiellonia|Crystal Palace', 'Marseille|Celta Vigo', 'Omonia|Celtic', 'Anderlecht|Hoffenheim', 'Rennes|Dinamo Zagreb', 'Celje|Olympiacos', 'AC Milan|Sunderland', 'Bournemouth|Viktoria Plzeň', 'Leverkusen|Beşiktaş', 'Salzbourg|Sparta Prague', 'Lech Poznań|Ferencváros', 'Lyon|Union Saint-Gilloise', 'Levski Sofia|Lillestrøm', 'Real Sociedad|Torreense', 'Benfica|OFI Crète'],
  },
};
if (fs.existsSync(F)) { console.log('thèmes déjà tirés et figés : validation/themes-1-14-decembre.json (on ne retire pas)'); process.exit(0); }
// contrôle avant tirage : chaque équipe joue au plus une fois par date de chaque championnat, et une seule fois par jour toutes compétitions confondues
const vus = new Map();
for (const [c, jours] of Object.entries(C)) for (const [d, ms] of Object.entries(jours)) for (const m of ms) for (const e of m.split('|').slice(0, 2)) {
  const k = d + '|' + e; if (vus.has(k)) throw new Error(e + ' joue deux fois le ' + d + ' (' + vus.get(k) + ' et ' + c + ')'); vus.set(k, c);
}
const out = [];
for (const [c, jours] of Object.entries(C)) for (const [d, ms] of Object.entries(jours)) for (const m of ms) {
  const [e1, e2, ...autres] = m.split('|'), js = [d, ...autres].map(x => new Date(x + 'T12:00:00Z').getUTCDay()); let t, n = 0;
  do { t = [0, 1, 2, 3].map(() => 1 + crypto.randomInt(16)); n++; } while (!js.every(j => M.fiabilite(M.lire(t), j).valide));
  const x = { date: d, championnat: c, equipe1: e1, equipe2: e2, jour: JOURS[js[0]], theme: t.join('-'), essais: n };
  if (autres.length) { x.autres_dates = autres; x.valide_aussi = js.slice(1).map(j => JOURS[j]); }
  out.push(x);
}
fs.writeFileSync(F, JSON.stringify(out, null, 1));
const parC = {}; out.forEach(x => parC[x.championnat] = (parC[x.championnat] || 0) + 1);
console.log(out.length, 'thèmes tirés, tous valides (FI-5 avec la figure du jour) ;', out.filter(x => x.autres_dates).length, 'à date pas encore fixée (valides pour chaque jour possible)');
console.log(Object.entries(parC).map(([c, n]) => c + ' ' + n).join(' · '));
