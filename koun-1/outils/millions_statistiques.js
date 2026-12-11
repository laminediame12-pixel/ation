// Recopie dans la page MILLIONS (millions/1.html) l'onglet « ◷ STATISTIQUES » : un jeu de simulation de paris en jetons fictifs (propriétaire,
// 2026-12-05 : coupon, carnet et rejeu de l'archive). Le bloc contient les matchs joués (window.KOUN_JOUES, lus dans outils/corpus.js : thème,
// score, nom, lot, date, mi-temps ; S13 : seuls les matchs joués comptent) et l'interface millions/statistiques-koun.js, entre les marqueurs
// KOUN-STATISTIQUES, juste avant </body>. Les verdicts ne sont pas recopiés : la page les calcule avec son propre moteur (affichage = moteur).
// Idempotent : le bloc est remplacé à chaque passage. Usage : node outils/millions_statistiques.js
const fs = require('fs'), path = require('path'), C = require('./corpus.js');
const R = path.join(__dirname, '..'), PM = path.join(R, 'millions/1.html'), MOD = fs.readFileSync(path.join(R, 'millions/statistiques-koun.js'), 'utf8');
const J = C.matchs().map(x => [x.m.join('-'), x.sc, x.nom, x.lot, x.date || '', x.mt || null]);
const MA = '<!--KOUN-STATISTIQUES-->', MB = '<!--/KOUN-STATISTIQUES-->';
const bloc = MA + '\n<script id="koun-statistiques">\n/* Onglet STATISTIQUES recopié par outils/millions_statistiques.js (matchs joués : outils/corpus.js) depuis millions/statistiques-koun.js (interface). Ne pas modifier ici. */\n'
  + 'window.KOUN_JOUES = ' + JSON.stringify(J).replace(/</g, '\\u003c') + ';\n' + MOD + '\n</script>\n' + MB + '\n';
let m = fs.readFileSync(PM, 'utf8');
if (m.indexOf(MA) >= 0) { const a = m.indexOf(MA), b = m.indexOf(MB, a) + MB.length + 1; m = m.slice(0, a) + bloc + m.slice(b); }
else { const i = m.lastIndexOf('</body>'); if (i < 0) throw new Error('</body> introuvable dans millions/1.html'); m = m.slice(0, i) + bloc + m.slice(i); }
fs.writeFileSync(PM, m);
console.log('onglet STATISTIQUES recopié dans millions/1.html :', J.length, 'matchs joués ·', Buffer.byteLength(m), 'octets');
