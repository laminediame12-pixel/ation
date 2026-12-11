// RECHERCHE « LE FRONT DE CHAQUE PÔLE ET LE MARQUAGE » (propriétaire, 2026-12-11 : « Dans etude au niveau des front etudie pour booster la recherche »).
// Les lectures, les essais et les statuts sont posés avant les chiffres dans millions/fronts-poles-koun.js (en tête ; registre FRONTS-POLES-2026-12-11) :
// le même module fait le calcul ici et dans l'onglet ▦ ÉTUDE de MILLIONS (sous-onglet 5 · Fronts). Descriptif : ni le verdict ni les annonces ne changent.
// Usage : node outils/etude_fronts_poles.js [--ecrire] [--json]   (--ecrire : validation/ETUDE-FRONTS-POLES.md ; --json : le résultat brut)
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), M = require('../moteur4/moteur.js'), C = require('./corpus.js'), FP = require('../millions/fronts-poles-koun.js');
const matchs = C.matchs().map(d => ({ m: d.m, sc: d.sc, lot: d.lot, nom: d.nom })), E = FP.etude(M, matchs);
if (process.argv.includes('--json')) { console.log(JSON.stringify(E)); process.exit(0); }
const pc = x => x === null ? '—' : Math.round(100 * x) + ' %', pv = p => p < 0.001 ? '< 0,001' : String(Math.round(1000 * p) / 1000).replace('.', ','), sg = x => (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(Math.round(100 * x)) + ' pts';
const out = [], ecrire = t => { out.push(t); console.log(t); };
ecrire('# Le front de chaque pôle et le marquage (2026-12-11)');
ecrire('');
ecrire('Demande du propriétaire (2026-12-11) : « Dans etude au niveau des front etudie pour booster la recherche ».');
ecrire('');
ecrire('Lectures posées avant les chiffres dans `millions/fronts-poles-koun.js` (registre FRONTS-POLES-2026-12-11). Le même code fait le calcul dans l\'onglet ▦ ÉTUDE de MILLIONS, sous-onglet 5 · Fronts. Descriptif : le verdict et les annonces ne changent pas.');
ecrire('');
ecrire('- Unité : un pôle d\'un match joué (' + E.matchs + ' matchs, ' + E.tous.poles + ' pôles) ; il marque quand son équipe a marqué au moins un but.');
ecrire('- Le front du pôle (figure f) est sa croix : f, front direct f + 4, miroir f + 8, quatrième f + 12.');
ecrire('- Chaque valeur d\'une lecture est comparée à toutes les autres : part qui marque, Wilson à 95 %, test exact de Fisher, correction de Holm dans la famille. Moitiés : lot dev (126 premiers matchs) et matchs suivants.');
ecrire('- Statut : **signal** si p de Holm < 0,05 ; **piste** si p < 0,05, même sens dans les deux moitiés et au moins 15 pôles dans la valeur pour chaque moitié. Une piste reste à poser avant les chiffres sur les matchs à venir.');
ecrire('');
[['1. Tous les pôles', E.tous], ['2. Les pôles touchés par l\'incapacité de marquage', E.touches]].forEach(([t, F]) => {
  ecrire('## ' + t);
  ecrire('');
  ecrire('- ' + F.poles + ' pôles, ' + F.marquent + ' ont marqué (' + pc(F.marquent / F.poles) + ') ; ' + F.essais.length + ' essais : ' + F.p05 + ' à p < 0,05 (' + String(F.attendus).replace('.', ',') + ' attendus par hasard), ' + F.signaux + ' signal, ' + F.pistes + ' piste' + (F.pistes > 1 ? 's' : '') + '.');
  ecrire('');
  ecrire('| lecture | valeur | pôles | marquent | Wilson | autres pôles | écart | p | p de Holm | dev | suivants | statut |');
  ecrire('|---|---|---:|---:|---|---:|---:|---:|---:|---|---|---|');
  F.essais.forEach(e => ecrire('| ' + e.titre + ' | ' + e.valeur + ' | ' + e.n + ' | ' + e.k + ' (' + pc(e.part) + ') | [' + Math.round(100 * e.wilson[0]) + ' ; ' + Math.round(100 * e.wilson[1]) + ' %] | ' + pc(e.partAutres) + ' | ' + sg(e.ecart) + ' | ' + pv(e.p) + ' | ' + pv(e.holm) + ' | ' + e.dev.k + '/' + e.dev.n + ' (autres ' + pc(e.dev.autres) + ') | ' + e.suivants.k + '/' + e.suivants.n + ' (autres ' + pc(e.suivants.autres) + ') | ' + (e.statut ? '**' + e.statut + '**' : '') + ' |'));
  ecrire('');
});
const L = [].concat(E.tous.essais.filter(e => e.statut).map(e => ['tous les pôles', e]), E.touches.essais.filter(e => e.statut).map(e => ['pôles touchés', e]));
ecrire('## 3. Ce qui ressort');
ecrire('');
if (!L.length) ecrire('- Aucun signal ni piste : aucune lecture du front ne sépare les pôles qui marquent des autres plus que le hasard.');
L.forEach(([f, e]) => ecrire('- **' + e.statut + '** (' + f + ') : ' + e.titre + ' = ' + e.valeur + ' → ' + e.k + ' sur ' + e.n + ' ont marqué (' + pc(e.part) + ', autres ' + pc(e.partAutres) + ', p = ' + pv(e.p) + ', Holm ' + pv(e.holm) + ') ; dev ' + e.dev.k + '/' + e.dev.n + ', suivants ' + e.suivants.k + '/' + e.suivants.n + '.'));
ecrire('');
ecrire('## 4. Registre');
ecrire('');
ecrire('- Une piste se pose avant les chiffres, puis se juge sur les matchs joués après le 2026-12-11 (protocole : au moins 15 essais indépendants).');
console.log('JSON ' + JSON.stringify({ matchs: E.matchs, tous: { poles: E.tous.poles, essais: E.tous.essais.length, p05: E.tous.p05, signaux: E.tous.signaux, pistes: E.tous.pistes }, touches: { poles: E.touches.poles, essais: E.touches.essais.length, p05: E.touches.p05, signaux: E.touches.signaux, pistes: E.touches.pistes } }));
if (process.argv.includes('--ecrire')) fs.writeFileSync(path.join(R, 'validation/ETUDE-FRONTS-POLES.md'), out.join('\n') + '\n');
