// DISPOSITION DES FRONTS DE R1 ET R7 ET BUTS (propriétaire, 2026-12-06, sur 15-1-10-3, Atlético – Betis 5-5, où la carte « 2,5 BUTS » annonçait
// « unilatéral type 0-3 / 0-4 » : « Regarde la disposition des figures de fronts de R1 et R7 »).
// Comptes sur les 16 maisons du thème (figure de base) ; front d'une figure g : (g − 1) mod 4. Un front k attaque le front k + 3 (A attaque D, D attaque C…),
// donc le front qui attaque k est k + 1 (les antagonistes, g − 3). Pour chaque équipe (R1 = équipe 1, R7 = équipe 2) :
//   propre  : maisons occupées par le front de son pôle ;
//   cible   : maisons occupées par le front que son front attaque (k + 3) ;
//   menace  : maisons occupées par le front qui attaque le sien (k + 1, ses antagonistes).
// Lectures écrites AVANT la mesure (matchs joués, S13) :
//   F1  une équipe marque d'autant plus que son front occupe de maisons (propre : 0–2, 3–4, 5 et plus) ;
//   F2  une équipe marque d'autant plus que le front qu'elle attaque est présent (cible : 0–2, 3–4, 5 et plus) — ses buts ont des cibles ;
//   F3  une équipe encaisse d'autant plus que le front qui l'attaque est présent (menace : 0–2, 3–4, 5 et plus) ;
//   F4  le total de buts monte avec les maisons colorées dans les tableaux (fronts des deux pôles et leurs antagonistes, sans doublon) : 0–9, 10–12, 13–16 ;
//   F5  estimation par équipe : moyenne des équipes de même classe (propre × cible), sans le match lui-même ; total = somme — comparée au calcul Koun
//       (erreur moyenne 1,476, plus / moins de 2,5 : 173 sur 283, outils/volume_maisons.js) ; elle ne le remplace que si elle fait mieux sur les deux.
// Usage : node outils/fronts_buts.js
const M = require('../moteur4/moteur.js'), C = require('./corpus.js');
const fr = g => (g - 1) % 4, cl3 = n => n <= 2 ? '0-2' : n <= 4 ? '3-4' : '5+', cl4 = n => n <= 9 ? '0-9' : n <= 12 ? '10-12' : '13-16';
const lignes = [], T = {};
C.matchs().forEach(d => { const L = M.lire(d.m), b = L.theme.bases, nb = z => { let c = 0; for (let h = 1; h <= 16; h++) if (fr(b[h]) === z) c++; return c; };
  const z1 = fr(L.R1.figure), z7 = fr(L.R7.figure), col = new Set([z1, z7, (z1 + 1) % 4, (z7 + 1) % 4]); let colorees = 0; for (let h = 1; h <= 16; h++) if (col.has(fr(b[h]))) colorees++;
  const eq = [z1, z7].map((z, i) => ({ propre: nb(z), cible: nb((z + 3) % 4), menace: nb((z + 1) % 4), buts: d.sc[i], encaisses: d.sc[1 - i] }));
  lignes.push({ d, eq, colorees, tot: d.sc[0] + d.sc[1] }); });
const aj = (k, v) => { const o = T[k] = T[k] || { n: 0, s: 0 }; o.n++; o.s += v; };
lignes.forEach(l => { l.eq.forEach(e => { aj('F1 ' + cl3(e.propre), e.buts); aj('F2 ' + cl3(e.cible), e.buts); aj('F3 ' + cl3(e.menace), e.encaisses); }); aj('F4 ' + cl4(l.colorees), l.tot); });
console.log(lignes.length + ' matchs joués');
[['F1', 'buts marqués selon les maisons de son front'], ['F2', 'buts marqués selon le front qu\'il attaque'], ['F3', 'buts encaissés selon le front qui l\'attaque'], ['F4', 'total selon les maisons colorées']].forEach(([k, t]) =>
  console.log('  ' + k + ' — ' + t + ' : ' + Object.keys(T).filter(x => x.startsWith(k + ' ')).sort().map(x => x.slice(3) + ' : ' + (T[x].s / T[x].n).toFixed(2) + ' (' + T[x].n + ')').join(' · ')));
// F5
const eqs = []; lignes.forEach((l, i) => l.eq.forEach(e => eqs.push({ i, k: cl3(e.propre) + '|' + cl3(e.cible), buts: e.buts })));
let err = 0, o25 = 0; lignes.forEach((l, i) => { const est = l.eq.map(e => { const a = eqs.filter(x => x.i !== i), s = a.filter(x => x.k === cl3(e.propre) + '|' + cl3(e.cible)), u = s.length >= 5 ? s : a; return u.reduce((t, x) => t + x.buts, 0) / u.length; }).reduce((a, b) => a + b, 0);
  err += Math.abs(est - l.tot); if ((est > 2.5) === (l.tot > 2.5)) o25++; });
console.log('  F5 — estimation propre × cible : erreur ' + (err / lignes.length).toFixed(3) + ' · 2,5 : ' + o25 + '/' + lignes.length + ' (calcul Koun : 1,476 · 173)');
// le thème du propriétaire
{ const L = M.lire([15, 1, 10, 3]), b = L.theme.bases, nb = z => { let c = 0; for (let h = 1; h <= 16; h++) if (fr(b[h]) === z) c++; return c; }, z1 = fr(L.R1.figure), z7 = fr(L.R7.figure);
  console.log('\n15-1-10-3 (Atlético – Betis 5-5) : R1 propre ' + nb(z1) + ', cible ' + nb((z1 + 3) % 4) + ', menace ' + nb((z1 + 1) % 4) + ' · R7 propre ' + nb(z7) + ', cible ' + nb((z7 + 3) % 4) + ', menace ' + nb((z7 + 1) % 4)); }
