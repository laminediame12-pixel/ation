// « Équilibre OK » ou « ⚠ Équilibre rompu » (ligne de validation de koun.html) : le moteur rate-t-il plus, le surveillant signale-t-il plus ?
// Question du propriétaire (2026-12-04) : « le moteur rate ou le surveillant signale une contradiction si la validation est FI-5 4/4 · Équilibre OK,
// par rapport à FI-5 4/4 · ⚠ Équilibre rompu ». Seuls les matchs joués comptent (S13) : les 213 matchs à score connu (même lecture que
// outils/fouille_millions.js). FI-5 est pris comme la page le donne : sur le thème principal, avec la figure du jour (date du match).
// Mesures :
//   1. ce que compte M.equilibre, sur les 65 536 thèmes (sens des deux écarts, part des thèmes en équilibre) ;
//   2. FI-5 4/4, Équilibre OK contre rompu : verdict raté (S11), nuls réels, consignes du surveillant en erreur ✖ ou à trancher ⚠ (structure du thème) ;
//      la même chose sur tous les matchs joués, et en vue « thème somme » (verdict et surveillant du thème somme ; depuis la correction du 2026-12-04,
//      la ligne de validation donne FI-5 et l'équilibre du thème principal dans les deux vues) ;
//   3. règle par règle : verdicts justes selon l'équilibre ;
//   4. le sens du déséquilibre (côté M1-M4… contre côté M5-M8…) et le résultat réel.
// p = test exact de Fisher bilatéral (OK contre rompu). Usage : node outils/mesure_equilibre.js
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), M = require('../moteur4/moteur.js'), S = require('../moteur4/surveillant.js'), K = require('../moteur3/noyau.js');
const lire = f => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8'));
const tous = new Map(), aj = (t, s, nom, lot, date) => { const k = t.join('-'); if (!tous.has(k)) tous.set(k, { m: t, sc: s, nom, lot, date: date || null }); };
lire('validation/scores-reels.json').forEach(x => aj(x.themes, x.score, x.match, 'dev', x.date)); lire('validation/themes-18.json').forEach(x => aj(x.themes, x.score.split('-').map(Number), x.match || '?', 'dev'));
aj(lire('validation/lot-2.json')[0].themes[0], lire('validation/lot-2.json')[0].score.split('-').map(Number), 'lot 2', 'dev');
['resultats-aveugles-2026-11-23', 'resultats-aveugles-2026-11-25', 'resultats-2026-11-25'].forEach(f => lire('validation/' + f + '.json').matchs.forEach(x => aj(x.theme, x.score, x.match, 'dev', x.date)));
['resultats-2026-11-26', 'resultats-2026-11-27', 'resultats-2026-11-28', 'resultats-lot-29-11-au-03-12'].forEach(f => lire('validation/' + f + '.json').matchs.forEach(x => aj(x.theme, x.score, x.match, 'jv', x.date)));
const D = [...tous.values()];
const AUJ = new Date().toISOString().slice(0, 10);

// 1. Ce que compte l'équilibre : lignes à deux points, une ligne par maison tour à tour (Feu, Air, Eau, Terre), dans deux moitiés fixes du thème
const P1 = [1, 2, 3, 4, 9, 10, 13, 15], P2 = [5, 6, 7, 8, 11, 12, 14, 16];
const compte = (part, f) => part.reduce((s, h, i) => s + (K.niveaux(f(h))[i % 4] === 2 ? 1 : 0), 0);
let n0 = 0, sensB = 0, sensR = 0;
for (let q = 0; q < 65536; q++) {
  const m = [q & 15, (q >> 4) & 15, (q >> 8) & 15, (q >> 12) & 15].map(x => x + 1), L = M.lire(m), e = M.equilibre(L);
  if (e.equilibre) n0++;
  if (e.ecartBase === compte(P1, L.base) - compte(P2, L.base)) sensB++;
  if (e.ecartRes === compte(P1, L.resu) - compte(P2, L.resu)) sensR++;
}
console.log('1. M.equilibre sur les 65 536 thèmes');
console.log('  écart base = lignes à deux points côté P1 (M' + P1.join(', M') + ') moins côté P2 (M' + P2.join(', M') + ') : ' + sensB + ' thèmes sur 65 536');
console.log('  écart résultante = même comptage sur les résultantes : ' + sensR + ' thèmes sur 65 536');
console.log('  écart total nul (« Équilibre OK ») : ' + n0 + ' thèmes (' + (100 * n0 / 65536).toFixed(1) + ' %) ; « rompu » : ' + (65536 - n0) + ' (' + (100 * (65536 - n0) / 65536).toFixed(1) + ' %)');
console.log('  l\'équilibre n\'entre dans aucune règle du verdict (moteur4/moteur.js) ni dans aucune consigne du surveillant (moteur4/surveillant.js)');

// Chaque match joué : FI-5 (jour du match), équilibre du thème principal et du thème somme, verdict, surveillant
D.forEach(d => {
  d.jour = d.date ? new Date(d.date + 'T12:00:00').getDay() : null;   // comme la page : 0 = dimanche
  d.r = d.sc[0] > d.sc[1] ? '1' : d.sc[0] < d.sc[1] ? '2' : 'N';
  const L = M.lire(d.m), e = M.equilibre(L); d.fi = M.fiabilite(L, d.jour); d.eq = e.equilibre; d.ecart = e.ecartBase + e.ecartRes;
  d.v = M.verdict(L).decision; d.juste = d.v.resultat === d.r;
  const ms = M.themeSomme(L).meres, Ls = M.lire(ms); d.vS = M.verdict(Ls).decision.resultat; d.justeS = d.vS === d.r;
  const surv = m => S.controler(m, { match: { date: d.date, score: d.sc.join('-') }, aujourdhui: AUJ }).resultats.filter(x => x.ou === 'theme');
  const s0 = surv(d.m), s1 = surv(ms);
  d.err = s0.filter(x => x.etat === 'erreur').map(x => x.id); d.tr = s0.filter(x => x.etat === 'atrancher').map(x => x.id);
  d.errS = s1.filter(x => x.etat === 'erreur').map(x => x.id); d.trS = s1.filter(x => x.etat === 'atrancher').map(x => x.id);
});
const lf = n => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
const fisher = (a, b, c, d) => { const n = a + b + c + d, r1 = a + b, c1 = a + c, p0 = x => Math.exp(lf(r1) + lf(n - r1) + lf(c1) + lf(n - c1) - lf(n) - lf(x) - lf(r1 - x) - lf(c1 - x) - lf(n - r1 - c1 + x));
  const obs = p0(a); let p = 0; for (let x = Math.max(0, c1 - (n - r1)); x <= Math.min(r1, c1); x++) { const q = p0(x); if (q <= obs * (1 + 1e-9)) p += q; } return Math.min(1, p); };
const pc = (a, b) => b ? Math.round(100 * a / b) + ' %' : '—';
const cmp = (titre, A, B, f) => { const a = A.filter(f).length, b = B.filter(f).length;
  console.log('  ' + titre.padEnd(46) + 'OK ' + (a + '/' + A.length + ' (' + pc(a, A.length) + ')').padEnd(15) + 'rompu ' + (b + '/' + B.length + ' (' + pc(b, B.length) + ')').padEnd(16) + 'p = ' + fisher(a, A.length - a, b, B.length - b).toFixed(2)); };
const bloc = (titre, E, somme) => {
  const eq = d => d.eq, juste = d => somme ? d.justeS : d.juste, err = d => somme ? d.errS : d.err, tr = d => somme ? d.trS : d.tr, v = d => somme ? d.vS : d.v.resultat;
  const A = E.filter(eq), B = E.filter(d => !eq(d));
  console.log('\n' + titre + ' : ' + E.length + ' matchs (Équilibre OK ' + A.length + ', rompu ' + B.length + ')');
  cmp('moteur rate (verdict ≠ résultat réel, S11)', A, B, d => !juste(d));
  cmp('  dont nul réel annoncé victoire', A, B, d => d.r === 'N' && !juste(d));
  cmp('  dont victoire réelle manquée', A, B, d => d.r !== 'N' && !juste(d));
  cmp('résultat réel nul', A, B, d => d.r === 'N');
  cmp('le moteur annonce l\'égalité', A, B, d => v(d) === 'N');
  cmp('surveillant ✖ erreur (structure du thème)', A, B, d => err(d).length > 0);
  cmp('surveillant ⚠ à trancher (structure du thème)', A, B, d => tr(d).length > 0);
  cmp('surveillant ✖ ou ⚠', A, B, d => err(d).length + tr(d).length > 0);
  cmp('moteur rate OU surveillant ✖ ou ⚠', A, B, d => !juste(d) || err(d).length + tr(d).length > 0);
};
const q4 = D.filter(d => d.fi.total === 4 && d.fi.niveau === 4);
console.log('\n2. Matchs joués : ' + D.length + ' ; avec date (FI-5 sur 4 critères) : ' + D.filter(d => d.jour !== null).length + ' ; FI-5 4/4 : ' + q4.length);
bloc('FI-5 4/4, thème principal (ce que la page montre par défaut)', q4, false);
['dev', 'jv'].forEach(l => bloc('  lot ' + l + ' (FI-5 4/4)', q4.filter(d => d.lot === l), false));
bloc('Tous les matchs joués, thème principal', D, false);
bloc('FI-5 4/4, vue « thème somme » (FI-5 et équilibre du principal, verdict et surveillant du thème somme)', q4, true);
const det = (E, f) => { const o = {}; E.forEach(d => f(d).forEach(id => { o[id] = (o[id] || 0) + 1; })); return Object.entries(o).map(([k, v]) => k + ' ×' + v).join(', ') || 'aucune'; };
console.log('\n  consignes en erreur, FI-5 4/4 : OK ' + det(q4.filter(d => d.eq), d => d.err) + ' | rompu ' + det(q4.filter(d => !d.eq), d => d.err));
console.log('  consignes à trancher, FI-5 4/4 : OK ' + det(q4.filter(d => d.eq), d => d.tr) + ' | rompu ' + det(q4.filter(d => !d.eq), d => d.tr));

// 3. Règle par règle (la règle qui pose le verdict)
const tab = (titre, E) => { console.log('\n3. ' + titre + ' (' + E.length + ' matchs) : verdicts justes, Équilibre OK | rompu');
  [...new Set(E.map(d => d.v.etape))].map(g => { const A = E.filter(d => d.v.etape === g && d.eq), B = E.filter(d => d.v.etape === g && !d.eq), a = A.filter(d => d.juste).length, b = B.filter(d => d.juste).length;
    return { n: A.length + B.length, t: '  ' + g.padEnd(18) + ('OK ' + a + '/' + A.length).padEnd(11) + ('rompu ' + b + '/' + B.length).padEnd(14) + 'p = ' + fisher(a, A.length - a, b, B.length - b).toFixed(3) }; })
    .sort((x, y) => y.n - x.n).forEach(x => console.log(x.t)); };
tab('FI-5 4/4', q4);
tab('Tous les matchs joués', D);
console.log('  (13 règles × 2 groupes : un p isolé vers 0,03 est attendu par hasard ; seuil corrigé ≈ 0,002)');
console.log('  règle « domicile » en FI-5 4/4 et Équilibre OK : ' + q4.filter(d => d.v.etape === 'domicile' && d.eq).map(d => d.nom + ' ' + d.sc.join('-') + (d.juste ? ' juste' : ' raté')).join(' ; '));

// 4. Le sens du déséquilibre et le résultat réel
console.log('\n4. Résultat réel selon le sens de l\'écart total (côté P1 moins côté P2), matchs joués');
const sens = (titre, E) => { const n = x => E.filter(d => d.r === x).length;
  console.log('  ' + titre.padEnd(26) + String(E.length).padStart(3) + ' matchs : R1 gagne ' + n('1') + ', nul ' + n('N') + ', R7 gagne ' + n('2') + ' (R1 ' + pc(n('1'), n('1') + n('2')) + ' des matchs décidés)'); };
[['tous', D], ['dev', D.filter(d => d.lot === 'dev')], ['jv', D.filter(d => d.lot === 'jv')]].forEach(([l, E]) => {
  console.log(' ' + l); sens('côté P1 plus chargé', E.filter(d => d.ecart > 0)); sens('équilibre (écart 0)', E.filter(d => d.ecart === 0)); sens('côté P2 plus chargé', E.filter(d => d.ecart < 0)); });
console.log('  les pôles bougent (R1/R7 en M' + [...new Set(D.map(d => { const L = M.lire(d.m); return L.R1.maison + '/M' + L.R7.maison; }))].slice(0, 6).join(', M') + '…) : les moitiés P1 et P2 ne sont pas les camps de R1 et de R7');
