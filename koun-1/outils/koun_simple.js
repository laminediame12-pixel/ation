// Koun Simple (propriétaire, 2026-12-05 : « fais-moi une version simple qui n'affiche [que le] champ de saisie des informations et le résultat du
// verdict, prends celui de koun ») : écrit koun-simple.html à partir de koun.html.
//   - même page, même moteur, même verdict : rien n'est recalculé ni recopié à la main ;
//   - ne restent visibles que le titre, la saisie (Match : équipes, lieu, mode, compétition, date, heure, questions ; Lancement du thème : sable,
//     mères, entrée rapide ; les quatre mères) et le verdict de Koun (les deux équipes et la ligne 🏆 Victoire avec ses badges) ;
//   - le reste (thème dessiné, maisons de calcul, surveillant, autres lignes du verdict, analyses, boutons flottants) est masqué, pas retiré :
//     la page garde tout son code ;
//   - la vue du thème est fixée à « simple » : le verdict porte toujours sur le thème des quatre mères (une vue « somme » restée dans le stockage
//     du navigateur ne peut pas le changer).
// Usage : node outils/koun_simple.js   → koun-simple.html (à relancer après chaque changement de koun.html, puis refaire l'APK :
//         bash android/construire_apk.sh simple HEURES)
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..');
function fabriquer(s) {
const une = (avant, apres, quoi) => {
  const n = s.split(avant).length - 1;
  if (n !== 1) throw new Error('koun.html : ' + quoi + ' trouvé ' + n + ' fois (1 attendu)');
  s = s.replace(avant, apres);
};
une((/<title>[^<]*<\/title>/.exec(s) || ['<title> absent'])[0], '<title>Koun Simple — moteur 4.2 (révisé)</title>', 'le titre');
une('<div class="vr"><div class="vl">🏆 Victoire', '<div class="vr" id="vVr"><div class="vl">🏆 Victoire', 'la ligne 🏆 Victoire du verdict');
const TETE = '<!--KOUN-SIMPLE-->'
  + '<script>/* Koun Simple : la vue du thème reste « simple » : le verdict porte sur le thème des quatre mères */'
  + 'try{Object.defineProperty(window,"KOUN_VUE",{get:function(){return"simple"},set:function(){},configurable:false})}catch(e){}</script>'
  + '<style id="kounSimple">/* Koun Simple : seulement la saisie des informations et le verdict de Koun */'
  + 'body>:not(h1):not(#match):not(#lanc):not(#meres):not(#vd){display:none!important}'
  + '#vd .vr:not(#vVr),#vd details,#vNote{display:none!important}</style>'
  + '<!--/KOUN-SIMPLE-->';
une('</head>', TETE + '</head>', 'la fin de <head>');
return s;
}
module.exports = { fabriquer };
if (require.main === module) {
  const s = fabriquer(fs.readFileSync(path.join(R, 'koun.html'), 'utf8'));
  fs.writeFileSync(path.join(R, 'koun-simple.html'), s);
  console.log('→ koun-simple.html (' + Buffer.byteLength(s) + ' octets)');
}
