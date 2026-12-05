// Recopie dans la page MILLIONS (millions/1.html) les boutons 🌐 « État des équipes sur le web » du panneau INFORMATION 4D (propriétaire, 2026-12-05 :
// « un bouton accès à l'internet pour récolter les données statistiques des deux équipes ») : millions/equipes-web.js, entre les marqueurs
// KOUN-EQUIPES-WEB, juste avant </body>. Les boutons ouvrent une recherche Google dans le navigateur ; la page ne se connecte pas elle-même.
// Idempotent : le bloc est remplacé à chaque passage. Usage : node outils/millions_equipes_web.js
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), PM = path.join(R, 'millions/1.html'), MOD = fs.readFileSync(path.join(R, 'millions/equipes-web.js'), 'utf8');
const MA = '<!--KOUN-EQUIPES-WEB-->', MB = '<!--/KOUN-EQUIPES-WEB-->';
const bloc = MA + '\n<script id="koun-equipes-web">\n/* Boutons 🌐 des équipes recopiés par outils/millions_equipes_web.js depuis millions/equipes-web.js. Ne pas modifier ici. */\n' + MOD + '\n</script>\n' + MB + '\n';
let m = fs.readFileSync(PM, 'utf8');
if (m.indexOf(MA) >= 0) { const a = m.indexOf(MA), b = m.indexOf(MB, a) + MB.length + 1; m = m.slice(0, a) + bloc + m.slice(b); }
else { const i = m.lastIndexOf('</body>'); if (i < 0) throw new Error('</body> introuvable dans millions/1.html'); m = m.slice(0, i) + bloc + m.slice(i); }
fs.writeFileSync(PM, m);
console.log('boutons 🌐 des équipes recopiés dans millions/1.html ·', Buffer.byteLength(m), 'octets');
