// Matchs du samedi 5 décembre 2026, de 15 h à 23 h GMT, absents du lot du 1er au 14 décembre (propriétaire, 2026-12-05 : « Sur match
// d'aujourd'hui de 15h à 23h donne-moi 7 matchs assurée, tu peux fouiller sur l'internet »). Calendriers trouvés sur le web le 2026-12-05 ;
// sources, heures et dates corrigées du lot : validation/MATCHS-5-DECEMBRE.md.
// Même procédure que les lots : pour chaque match, thèmes tirés au hasard (crypto) jusqu'au premier valide (FI-5 avec la figure du jour).
// On ne retire jamais un thème : les matchs déjà dans le fichier sont gardés tels quels, seuls les nouveaux matchs de la liste sont tirés.
// Heures en GMT (heure de Dakar). Un match pas encore joué n'entre dans aucune mesure (S13).
// Usage : node outils/tirage_5_decembre.js → validation/themes-5-decembre.json
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const M = require('../moteur4/moteur.js'), LOT = require('../validation/themes-1-14-decembre.json');
const F = path.join(__dirname, '../validation/themes-5-decembre.json'), DATE = '2026-12-05', J = new Date(DATE + 'T12:00:00Z').getUTCDay();
const JOURS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const C = [
  ['Championnat d’Écosse (Premiership)', 'Aberdeen', 'Dundee United', '15:00'],
  ['Championnat d’Écosse (Premiership)', 'Celtic', 'St Johnstone', '15:00'],
  ['Championnat d’Écosse (Premiership)', 'Motherwell', 'Kilmarnock', '15:00'],
  ['Championnat d’Écosse (Premiership)', 'Dundee', 'Falkirk', '15:00'],
  ['Championnat d’Écosse (Premiership)', 'St Mirren', 'Hearts', '17:30'],
  ['Championship (Écosse)', 'Morton', 'Inverness', '15:00'],
  ['Championship (Écosse)', 'Partick Thistle', 'Dunfermline', '15:00'],
  ['Championship (Écosse)', 'Queen’s Park', 'Arbroath', '15:00'],
  ['Championship (Écosse)', 'Stenhousemuir', 'Ayr United', '15:00'],
  ['Ligue 2', 'Saint-Étienne', 'Nancy', '19:45'],
];
const cle = x => x.date + '|' + x.equipe1 + '|' + x.equipe2;
const out = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, 'utf8')) : [], deja = new Set(out.map(cle));
// contrôle avant tirage : une équipe joue une seule fois ce jour-là, ici et dans le lot du 1er au 14 décembre
const jouent = new Map();
LOT.filter(x => x.date === DATE || (x.autres_dates || []).includes(DATE)).forEach(x => [x.equipe1, x.equipe2].forEach(e => jouent.set(e, 'lot')));
for (const [c, e1, e2] of C) for (const e of [e1, e2]) { if (jouent.has(e)) throw new Error(e + ' joue déjà le ' + DATE + ' (' + jouent.get(e) + ')'); jouent.set(e, c); }
let n0 = 0;
for (const [c, e1, e2, h] of C) {
  const x = { date: DATE, championnat: c, equipe1: e1, equipe2: e2 };
  if (deja.has(cle(x))) continue;
  let t, n = 0;
  do { t = [0, 1, 2, 3].map(() => 1 + crypto.randomInt(16)); n++; } while (!M.fiabilite(M.lire(t), J).valide);
  out.push(Object.assign(x, { jour: JOURS[J], heure_gmt: h, theme: t.join('-'), essais: n })); n0++;
}
fs.writeFileSync(F, JSON.stringify(out, null, 1) + '\n');
console.log(n0, 'thème(s) tiré(s) ·', out.length - n0, 'gardé(s) tel(s) quel(s) ·', out.length, 'matchs dans validation/themes-5-decembre.json');
