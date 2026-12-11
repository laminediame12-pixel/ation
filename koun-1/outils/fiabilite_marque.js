// FIABILITÉ DU MARQUAGE PAR ÉQUIPE (propriétaire, 2026-12-06 : « ajoute dans le verdict : équipe 1 marque 100 % fiable, équipe 2 marque 45 % fiable »).
// Règle : moteur4/moteur.js, fiabiliteMarque (classe = annonce × raison × maison du pôle selon la matrice de blocage ; moins de 10 pôles → classe plus large).
//   1. Le moteur est recalculé ici, sans ses fonctions : classe, pourcentage et texte, sur les 282 matchs joués et 20 000 thèmes tirés au hasard.
//   2. Test hors échantillon : classes apprises sur les 213 premiers matchs (lots dev et jv), jugées sur les 69 nouveaux ; erreur quadratique (Brier)
//      comparée à l'annonce seule, et tableau de calibration (annoncé / réel).
//   3. Les pourcentages que le moteur donne sur les matchs joués.
// Marquage inévitable (propriétaire, 2026-12-11 : « Oui », en observation) : au point 1, le vainqueur annoncé d'une victoire nette, appuyée ou assurée doit
// porter fiabilite.inevitable, avec le bilan recompté ici sur les matchs joués, et lui seul.
// Incapacité de marquage (propriétaire, 2026-12-11, en observation) : au point 1, le pôle dont le front direct f + 4 et le miroir f + 8 ne sont posés en base
// dans aucune des 16 maisons, et lui seul, porte fiabilite.incapacite (et H[p].incapacite), avec le bilan recompté ici sur les matchs joués et son texte
// en dernier ; l'annonce et la classe restent celles de la règle de marquage (elles sont contrôlées ci-dessus sans elle).
// Usage : node outils/fiabilite_marque.js
const M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), C = require('./corpus.js'), crypto = require('crypto');
let ecarts = 0; const ecart = t => { ecarts++; if (ecarts <= 20) console.log('  ✖ ' + t); };
const maison = (f, h) => f === h ? 'chez' : K.niveaux(f)[3] === K.niveaux(h)[3] ? 'terre' : 'bloquee';
const ligne = (L, H, p, i, d) => { const X = H[p]; return { a: X.marque ? 'marque' : 'non', r: X.impose ? 'impose' : X.propre.niveau, h: maison(L[p].figure, L[p].maison), ok: d ? X.marque === (d.sc[i] > 0) : null, lot: d ? d.lot : null, X }; };
const table = S => { const T = {}; S.forEach(x => [x.a + '|' + x.r + '|' + x.h, x.a + '|' + x.r, x.a].forEach(k => { const o = T[k] = T[k] || { justes: 0, sur: 0 }; o.sur++; if (x.ok) o.justes++; })); return T; };
const choix = (T, x) => { const c = [x.a + '|' + x.r + '|' + x.h, x.a + '|' + x.r, x.a]; for (let i = 0; i < 3; i++) if (T[c[i]] && (T[c[i]].sur >= 10 || i === 2)) return c[i]; return null; };

const D = C.matchs().map(d => { const L = M.lire(d.m), H = M.hierarchie(L); return { d, L, H }; });
const lignes = []; D.forEach(({ d, L, H }) => ['R1', 'R7'].forEach((p, i) => lignes.push(ligne(L, H, p, i, d))));
const TOUT = table(lignes);
const quals = dec => [dec.force === 'nette' ? 'nette' : null, dec.appuyee ? 'appuyée' : null, dec.assuree ? 'assurée' : null].filter(Boolean);
const MI = { justes: 0, sur: 0 }; D.forEach(({ d, L }) => { const dec = M.verdict(L).decision; if (dec.resultat === 'N' || !quals(dec).length) return; MI.sur++; if (d.sc[dec.resultat === '1' ? 0 : 1] > 0) MI.justes++; });
const incapable = (L, p) => { const g = L[p].figure, Fd = (g + 3) % 16 + 1, Mi = (g + 7) % 16 + 1; return L.theme.bases.some((x, h) => h >= 1 && h <= 16 && (x === Fd || x === Mi)) ? null : { Fd, Mi }; };
const IC = { justes: 0, sur: 0 }; D.forEach(({ d, L }) => ['R1', 'R7'].forEach((p, i) => { if (!incapable(L, p)) return; IC.sur++; if (!(d.sc[i] > 0)) IC.justes++; }));

// 1. le moteur recalculé
console.log('1. Moteur recalculé');
const controle = (L, H) => ['R1', 'R7'].forEach(p => { const x = ligne(L, H, p), k = choix(TOUT, x), F = H[p].fiabilite;
  if (F.classe !== k) return ecart(L.theme.meres.join('-') + ' ' + p + ' : classe ' + F.classe + ' (attendu ' + k + ')');
  const o = TOUT[k], pct = Math.round(100 * o.justes / o.sur); if (F.pct !== pct || F.justes !== o.justes || F.sur !== o.sur) ecart(L.theme.meres.join('-') + ' ' + p + ' : ' + F.pct + ' %');
  if (F.annonce !== H[p].marque || !F.texte.startsWith((H[p].marque ? 'marque' : 'ne marque pas') + ' — ' + pct + ' % fiable (' + o.justes + ' sur ' + o.sur + ' ')) ecart(L.theme.meres.join('-') + ' ' + p + ' : texte ' + F.texte);
  const dec = M.verdict(L).decision, q = quals(dec), attendu = (dec.resultat === '1' ? 'R1' : dec.resultat === '2' ? 'R7' : null) === p && q.length > 0;
  if (!!F.inevitable !== attendu) return ecart(L.theme.meres.join('-') + ' ' + p + ' : marquage inévitable ' + !!F.inevitable + ' (attendu ' + attendu + ')');
  if (attendu && (F.inevitable.justes !== MI.justes || F.inevitable.sur !== MI.sur || F.inevitable.qualificatifs.join(',') !== q.join(',') || F.texte.indexOf(' · marquage inévitable (en observation) : vainqueur d\'une victoire ') < 0
    || F.texte.indexOf('a marqué ' + MI.justes + ' fois sur ' + MI.sur + ' sur les matchs joués') < 0)) ecart(L.theme.meres.join('-') + ' ' + p + ' : marquage inévitable ' + F.texte);
  const ic = incapable(L, p), w = (dec.resultat === '1' ? 'R1' : dec.resultat === '2' ? 'R7' : null) === p;
  if (!!F.incapacite !== !!ic || (H[p].incapacite || null) !== (F.incapacite || null)) return ecart(L.theme.meres.join('-') + ' ' + p + ' : incapacité de marquage ' + !!F.incapacite + ' (attendu ' + !!ic + ')');
  if (ic) { const t = 'incapacité de marquage (en observation) : front direct ' + K.nom(ic.Fd) + ' et miroir ' + K.nom(ic.Mi) + ' absents du thème ; dans ce cas, le pôle n\'a pas marqué ' + IC.justes + ' fois sur ' + IC.sur + ' matchs joués'
      + (w ? ' ; vainqueur annoncé : il garde son but (la victoire passe avant le marquage)' : '');
    if (F.incapacite.justes !== IC.justes || F.incapacite.sur !== IC.sur || F.incapacite.vainqueur !== w || F.incapacite.front !== ic.Fd || F.incapacite.miroir !== ic.Mi || !(F.texte === t || F.texte.endsWith(' · ' + t)))
      ecart(L.theme.meres.join('-') + ' ' + p + ' : incapacité de marquage ' + F.texte); } });
D.forEach(({ L, H }) => controle(L, H));
for (let i = 0; i < 20000; i++) { const L = M.lire([0, 0, 0, 0].map(() => 1 + crypto.randomInt(16))); controle(L, M.hierarchie(L)); }
console.log('  ' + C.matchs().length + ' matchs joués et 20 000 thèmes au hasard : écarts ' + ecarts + ' (dont le marquage inévitable : vainqueur d\'une victoire nette, appuyée ou assurée, ' + MI.justes + ' sur ' + MI.sur + ' sur les matchs joués ; l\'incapacité de marquage : ' + IC.justes + ' pôles sur ' + IC.sur + ' n\'ont pas marqué)');

// 2. hors échantillon
const train = lignes.filter(x => x.lot !== 'nouveau'), test = lignes.filter(x => x.lot === 'nouveau'), TA = table(train);
const pr = (T, k) => T[k].justes / T[k].sur, brier = f => test.reduce((s, x) => s + (f(x) - (x.ok ? 1 : 0)) ** 2, 0) / test.length;
const bA = brier(x => pr(TA, x.a)), bC = brier(x => pr(TA, choix(TA, x)));
console.log('\n2. Hors échantillon : appris sur ' + train.length + ' pôles (213 premiers matchs), jugé sur ' + test.length + ' (69 nouveaux)');
console.log('  erreur quadratique : annonce seule ' + bA.toFixed(4) + ', classe avec la maison du pôle ' + bC.toFixed(4) + (bC < bA ? ' (meilleure)' : ''));
const B = {}; test.forEach(x => { const q = pr(TA, choix(TA, x)), k = q >= .85 ? 'a. 85 % et plus' : q >= .75 ? 'b. 75 à 84 %' : q >= .5 ? 'c. 50 à 74 %' : 'd. moins de 50 %'; const o = B[k] = B[k] || [0, 0, 0]; o[0]++; o[1] += x.ok ? 1 : 0; o[2] += q; });
Object.keys(B).sort().forEach(k => console.log('  ' + k.slice(3).padEnd(14) + B[k][0] + ' pôles : annoncé ' + Math.round(100 * B[k][2] / B[k][0]) + ' %, réel ' + Math.round(100 * B[k][1] / B[k][0]) + ' %'));
const att = { bA: '0.1873', bC: '0.1857' }; // 70 nouveaux depuis le 2026-12-06 (11-14-10-8 ajouté ; avant : 0,1893 / 0,1875 sur 69) if (bA.toFixed(4) !== att.bA || bC.toFixed(4) !== att.bC) ecart('chiffres du test : ' + bA.toFixed(4) + ' / ' + bC.toFixed(4) + ' (moteur : ' + att.bA + ' / ' + att.bC + ')');

// 3. les pourcentages du moteur
console.log('\n3. Les pourcentages du moteur (matchs joués) :');
const vus = {}; lignes.forEach(x => { const k = choix(TOUT, x); vus[k] = (vus[k] || 0) + 1; });
Object.keys(vus).sort((a, b) => pr(TOUT, b) - pr(TOUT, a)).forEach(k => console.log('  ' + (k.replace(/\|/g, ' · ')).padEnd(28) + Math.round(100 * pr(TOUT, k)) + ' % (' + TOUT[k].justes + ' sur ' + TOUT[k].sur + ') — donné à ' + vus[k] + ' pôles'));
console.log('\nÉcarts : ' + ecarts); process.exit(ecarts ? 1 : 0);
