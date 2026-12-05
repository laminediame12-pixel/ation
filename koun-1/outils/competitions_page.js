// Recopie la liste des compétitions (outils/competitions.js) dans koun.html et dans millions/1.html (fichier 1), entre les marques
// /* COMPETITIONS:DEBUT */ et /* COMPETITIONS:FIN */. Usage : node outils/competitions_page.js
const fs = require('fs'), path = require('path'), { GROUPES, tous } = require('./competitions.js');
const R = path.join(__dirname, '..'), donnees = JSON.stringify(GROUPES), re = /\/\* COMPETITIONS:DEBUT \*\/[\s\S]*?\/\* COMPETITIONS:FIN \*\//;
for (const f of ['koun.html', 'millions/1.html']) {
  const p = path.join(R, f), s = fs.readFileSync(p, 'utf8'), n = (s.match(new RegExp(re.source, 'g')) || []).length;
  if (n !== 1) { console.error(f + ' : ' + n + ' emplacements de la liste (1 attendu)'); process.exit(1); }
  const t = s.replace(re, () => '/* COMPETITIONS:DEBUT */' + donnees + '/* COMPETITIONS:FIN */');
  fs.writeFileSync(p, t);
  console.log(f + ' : ' + GROUPES.length + ' groupes, ' + tous().length + ' compétitions · ' + t.length + ' octets');
}
