// Contrôle du surveillant dans la page MILLIONS (millions/1.html ; outils/millions_surveillant.py, millions/surveillant-koun.js).
// La page est lancée sur chaque thème (run), avec ses équipes et sa date, puis on compare son surveillant à moteur4/surveillant.js calculé ici :
//   · les 527 matchs de l'archive (équipes, date ; score réel quand le match est joué : S11 ; S13 : aucun score pour un match à venir),
//     les 281 matchs joués (date quand elle est connue, sans équipes) et 300 thèmes tirés au hasard (sans date ni équipes) ;
//   · chaque consigne a le même état et les mêmes détails, les mêmes points de dérapage, le même duel, la même trace ;
//   · S10 (affichage = moteur) : chaque ligne que MILLIONS affiche (verdict final 1N2, panneau Koun, validation FI-5) est celle que le moteur calcule ;
//   · le panneau : badge, sous-titre (premier point de dérapage), thème contrôlé, détail (10 étapes, trace, dérapages) ;
//   · un affichage faussé exprès est signalé (S10 en erreur), puis le vrai affichage revient ;
//   · un score saisi dans l'archive relance le surveillant : pour un match à venir, S13 le signale ; effacé, tout redevient normal ;
//   · le panneau tient dans l'écran à 390 et 1400 px, détail ouvert ; aucune erreur de page.
// Usage : node outils/verifier_millions_surveillant.js
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { chromium } = require('playwright');
const R = path.join(__dirname, '..'), N = require('../moteur3/noyau.js'), M = require('../moteur4/moteur.js'), S = require('../moteur4/surveillant.js'), C = require('./corpus.js');
const FIG = N.FIGURES.map(f => f[0]);
const joues = C.matchs().map(x => ({ m: x.m, e1: '', e2: '', date: x.date || '' }));
const hasard = Array.from({ length: 300 }, () => ({ m: [0, 0, 0, 0].map(() => 1 + crypto.randomInt(16)), e1: '', e2: '', date: '' }));
const auj = () => { const x = new Date(); return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); };
// le score réel du match (même thème, mêmes équipes, même date), lu dans l'archive de la page comme le fait koun.html
function match(ARC, SAI, m, e1, e2, date) {
  let r = null; const t = m.join('-');
  ARC.forEach(l => l.m.forEach(x => { if (x[4] !== t || x[2] !== e1 || x[3] !== e2 || (date && x[0] !== date)) return; const v = SAI[x.slice(0, 5).join('|')]; r = { date: x[0], score: (v && !v.edit && v.score ? v.score : x[5]) || null }; }));
  return r;
}
const resume = Rs => ({ consignes: Rs.resultats.map(r => r.id + ':' + r.etat + ':' + r.details.join('¦')).join(' ; '), derapages: Rs.derapages.map(d => d.id + '|' + d.etat + '|' + d.point).join(' ; '),
  duel: JSON.stringify(Rs.duel), trace: JSON.stringify(Rs.trace), decide: Rs.decidePar, erreurs: Rs.erreurs, aTrancher: Rs.aTrancher });
function panneauAttendu(Rs, m, e1, e2, date) {
  const ids = []; Rs.derapages.forEach(x => { if (!ids.includes(x.id)) ids.push(x.id); }); const n = Rs.resultats.filter(r => r.etat !== 'na').length, pr = Rs.premier;
  return { badge: Rs.erreurs ? '✖ ' + Rs.erreurs + ' erreur' + (Rs.erreurs > 1 ? 's' : '') : Rs.aTrancher ? '⚠ ' + Rs.aTrancher + ' à trancher' : '✔ Aucune erreur',
    classe: 'ks-badge ' + (Rs.erreurs ? 'ks-x' : Rs.aTrancher ? 'ks-w' : 'ks-o'),
    sous: pr ? 'Le moteur ne respecte pas ' + ids.join(', ') + ' · il dérape : ' + pr.point : n + ' consignes contrôlées sur ce thème, toutes respectées · verdict posé à l’étape « ' + S.REGLES[Rs.decidePar] + ' »',
    theme: 'Thème contrôlé : ' + m.join('-') + ' · ' + (e1 || 'Équipe 1') + ' – ' + (e2 || 'Équipe 2') + ' · ' + (date || 'sans date'),
    etapes: S.ETAPES.length, trace: Rs.trace.length, derapages: Rs.derapages.length };
}

(async () => {
  const b = await chromium.launch(), p = await b.newPage(), erreurs = [];
  p.on('pageerror', e => erreurs.push('pageerror : ' + e.message));
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_|net::/.test(m.text())) erreurs.push('console : ' + m.text()); });
  await p.goto('file://' + path.join(R, 'millions/1.html'), { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => typeof run === 'function' && window.KOUN4 && window.KOUN_SURVEILLANT && window.kounSurveillant && window.KOUN_ARC, null, { timeout: 30000 });
  const ARC = await p.evaluate(() => window.KOUN_ARC), AUJ = await p.evaluate(() => { const x = new Date(); return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); });
  const archive = []; ARC.forEach((l, lot) => l.m.forEach(x => archive.push({ m: x[4].split('-').map(Number), e1: x[2], e2: x[3], date: x[0], score: x[5] || null, k: x.slice(0, 5).join('|'), lot })));
  const ecarts = [], stats = { themes: 0, s10ok: 0, s11: { ok: 0, erreur: 0, na: 0 }, s13: { ok: 0, erreur: 0, na: 0 }, badge: { '✔': 0, '✖': 0, '⚠': 0 } };
  const ecart = (nom, quoi, page, attendu) => { if (ecarts.length < 40) ecarts.push(nom + ' — ' + quoi + ' : page « ' + String(page).slice(0, 160) + ' », attendu « ' + String(attendu).slice(0, 160) + ' »'); else ecarts.push(null); };
  // lecture, par le vérificateur, de ce que la page affiche (sans passer par le module)
  const LIRE = () => { const t = el => el ? el.textContent.replace(/\s+/g, ' ').trim() : undefined, P = document.getElementById('kounVerdictPanel'), q = k => P.querySelector('[data-l="' + k + '"]'), A = {};
    A.v1n2 = t(document.getElementById('v1n2')); A.pred = t(document.getElementById('mainPred')); A.buts = t(document.getElementById('vGoals')); A.butscalc = t(document.getElementById('detailGoalsCalc')); A.btts = t(document.getElementById('vBtts')); A.bttscalc = t(document.getElementById('detailBttsCalc'));
    if (q('k1n2')) { ['k1n2', 'libelle', 'poles', 'etape', 'raison', 'fi5', 'marque1', 'marque7', 'nulconf'].forEach(k => { A[k] = t(q(k)); }); A.conf = t(q('conf')) || ''; A.trace = [...q('trace').querySelectorAll('li')].map(t).join(' | '); }
    return A; };
  for (const [lot, liste] of [['archive', archive], ['joués', joues], ['hasard', hasard]]) {
    const pages = await p.evaluate(({ L, FIG, LIRE }) => { const lire = eval('(' + LIRE + ')'); return L.map(x => {
      const champ = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
      champ('infoHome', x.e1); champ('infoAway', x.e2); champ('infoDate', x.date);
      run({ mothersOverride: x.m.map(n => FIG[n - 1]) });
      const z = kounSurveillant.maintenant(), $ = id => document.getElementById(id);
      return { z, affiche: lire(), badge: $('kounSurvBadge').textContent, classe: $('kounSurvBadge').className, sous: $('kounSurvSous').textContent, theme: $('kounSurvTheme').textContent,
        etapes: $('kounSurvCorps').querySelectorAll('.ks-et').length, trace: $('kounSurvCorps').querySelectorAll('ol.ks-t>li').length, derapages: $('kounSurvCorps').querySelectorAll('.ks-d').length };
    }); }, { L: liste, FIG, LIRE: LIRE.toString() });
    pages.forEach((q, i) => {
      const x = liste[i], nom = lot + ' ' + x.m.join('-') + (x.e1 ? ' ' + x.e1 + ' – ' + x.e2 : '') + (x.date ? ' ' + x.date : ''); stats.themes++;
      if (!q.z) { ecart(nom, 'surveillant', 'aucun résultat', 'un contrôle'); return; }
      if (q.z.meres.join('-') !== x.m.join('-') || q.z.e1 !== x.e1 || q.z.e2 !== x.e2 || q.z.date !== x.date) ecart(nom, 'contexte contrôlé', [q.z.meres.join('-'), q.z.e1, q.z.e2, q.z.date].join(' | '), [x.m.join('-'), x.e1, x.e2, x.date].join(' | '));
      // S10 : chaque ligne affichée est celle du moteur (lignes recalculées ici depuis le moteur, sans la page)
      const T = S.attenduMillions(M.lire(x.m), x.e1, x.e2, x.date);
      Object.keys(T).forEach(k => { if (q.affiche[k] !== T[k]) ecart(nom, 'ligne affichée ' + k, q.affiche[k], T[k]); });
      // le surveillant de la page = le surveillant calculé ici (même affichage lu, même match, même jour)
      const mt = match(ARC, {}, x.m, x.e1, x.e2, x.date), Rn = S.controler(x.m, { page: { vue: 'millions', affiche: q.affiche, e1: x.e1, e2: x.e2, date: x.date }, match: mt, aujourdhui: AUJ });
      const a = resume(q.z.resultat), n = resume(Rn); Object.keys(n).forEach(k => { if (a[k] !== n[k]) ecart(nom, 'surveillant ' + k, a[k], n[k]); });
      const s10 = q.z.resultat.resultats.find(r => r.id === 'S10'); if (s10.etat === 'ok') stats.s10ok++; else ecart(nom, 'S10', s10.etat + ' ' + s10.details.join(' ; '), 'ok');
      const s11 = q.z.resultat.resultats.find(r => r.id === 'S11'), s13 = q.z.resultat.resultats.find(r => r.id === 'S13'); stats.s11[s11.etat]++; stats.s13[s13.etat]++;
      if (lot === 'archive') { // score réel connu et match joué : S11 compare ; sinon sans objet ; S13 : jamais de score pour un match à venir
        const vrai = x.score ? (s => s[0] > s[1] ? '1' : s[0] < s[1] ? '2' : 'N')(x.score.split('-').map(Number)) : null, v = M.verdict(M.lire(x.m)).decision.resultat;
        const att11 = vrai ? (vrai === v ? 'ok' : 'erreur') : 'na'; if (s11.etat !== att11) ecart(nom, 'S11', s11.etat, att11);
        const att13 = x.score && x.date > AUJ ? 'erreur' : 'ok'; if (s13.etat !== att13) ecart(nom, 'S13', s13.etat, att13);
      } else if (s11.etat !== 'na') ecart(nom, 'S11 hors archive', s11.etat, 'na');
      const P = panneauAttendu(Rn, x.m, x.e1, x.e2, x.date); Object.keys(P).forEach(k => { if (q[k] !== P[k]) ecart(nom, 'panneau ' + k, q[k], P[k]); });
      stats.badge[q.badge[0]] = (stats.badge[q.badge[0]] || 0) + 1;
    });
  }

  // affichage faussé exprès : S10 doit le signaler (verdict final, puis explication du moteur), puis le vrai affichage revient au calcul suivant
  const x0 = archive.find(x => x.score) || archive[0];
  const faux = await p.evaluate(({ x, FIG }) => {
    const champ = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    champ('infoHome', x.e1); champ('infoAway', x.e2); champ('infoDate', x.date); run({ mothersOverride: x.m.map(n => FIG[n - 1]) });
    const ok = kounSurveillant.maintenant().resultat.resultats.find(r => r.id === 'S10').etat, v = document.getElementById('v1n2'), vrai = v.textContent;
    v.textContent = vrai === '1' ? '2' : '1'; const z1 = kounSurveillant.maintenant().resultat, b1 = document.getElementById('kounSurvBadge').textContent, s1 = document.getElementById('kounSurvSous').textContent;
    v.textContent = vrai; const r = document.querySelector('#kounVerdictPanel [data-l="raison"]'), rv = r.textContent; r.textContent = rv + ' (texte changé)';
    const z2 = kounSurveillant.maintenant().resultat; r.textContent = rv;
    run({ mothersOverride: x.m.map(n => FIG[n - 1]) }); const z3 = kounSurveillant.maintenant().resultat;
    return { ok, s10a: z1.resultats.find(q => q.id === 'S10'), b1, s1, s10b: z2.resultats.find(q => q.id === 'S10'), s10c: z3.resultats.find(q => q.id === 'S10').etat };
  }, { x: x0, FIG });
  const fautes = [];
  if (faux.ok !== 'ok') fautes.push('avant la faute, S10 = ' + faux.ok);
  if (faux.s10a.etat !== 'erreur' || !/verdict final 1N2/.test(faux.s10a.details.join(' ')) || !/^✖/.test(faux.b1) || !/S10/.test(faux.s1)) fautes.push('verdict final faussé non signalé : ' + faux.s10a.etat + ' · ' + faux.b1 + ' · ' + faux.s1);
  if (faux.s10b.etat !== 'erreur' || !/explication du moteur/.test(faux.s10b.details.join(' '))) fautes.push('explication faussée non signalée : ' + faux.s10b.etat);
  if (faux.s10c !== 'ok') fautes.push('après un nouveau calcul, S10 = ' + faux.s10c);

  // score saisi dans l'archive pour un match à venir : le surveillant est relancé et S13 le signale ; score effacé : S13 redevient respectée
  const futur = archive.find(x => !x.score && x.date > AUJ);
  let saisie = 'aucun match à venir dans l\'archive';
  if (futur) {
    saisie = await p.evaluate(async ({ x, FIG }) => {
      const pause = () => new Promise(r => setTimeout(r, 30)), champ = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
      champ('infoHome', x.e1); champ('infoAway', x.e2); champ('infoDate', x.date); run({ mothersOverride: x.m.map(n => FIG[n - 1]) }); await pause();
      const etat = () => { const z = kounSurveillant.dernier().resultat; return z.resultats.find(r => r.id === 'S13').etat + '/' + z.resultats.find(r => r.id === 'S11').etat; }, avant = etat();
      document.getElementById('archivesNav').click(); await pause();
      const o = document.querySelector('.ka-onglet[data-onglet="koun"]'); if (o) o.click();
      const lot = document.getElementById('kaLot'); lot.value = String(x.lot); lot.dispatchEvent(new Event('change'));
      const q = document.getElementById('kaQ'); q.value = x.e1; q.dispatchEvent(new Event('input'));
      const trouver = () => [...document.querySelectorAll('.ka-ligne')].find(l => l.getAttribute('data-k') === x.k), ligne = trouver();
      if (!ligne) return 'ligne de l\'archive introuvable';
      ligne.querySelector('[data-saisir]').click();
      const l2 = trouver();
      l2.querySelector('[data-f=sc]').value = '2-1'; l2.querySelector('[data-garder]').click(); await pause();
      const pendant = etat(), badge = document.getElementById('kounSurvBadge').textContent, sous = document.getElementById('kounSurvSous').textContent;
      trouver().querySelector('[data-saisir]').click(); trouver().querySelector('[data-effacer]').click(); await pause();
      const apres = etat(); document.getElementById('archivePanel').classList.remove('open');
      return { avant, pendant, apres, badge, sous };
    }, { x: futur, FIG });
    if (typeof saisie === 'string') fautes.push('saisie : ' + saisie);
    else {
      if (saisie.avant !== 'ok/na') fautes.push('match à venir sans score : S13/S11 = ' + saisie.avant);
      if (!/^erreur\//.test(saisie.pendant) || !/^✖/.test(saisie.badge) || !/S13/.test(saisie.sous)) fautes.push('score saisi pour un match à venir non signalé : ' + saisie.pendant + ' · ' + saisie.badge + ' · ' + saisie.sous);
      if (saisie.apres !== 'ok/na') fautes.push('score effacé : S13/S11 = ' + saisie.apres);
    }
  }

  // mise en page : le panneau tient dans l'écran, détail ouvert, sur téléphone et sur grand écran
  const mise = [];
  for (const w of [390, 1400]) {
    await p.setViewportSize({ width: w, height: 900 });
    const r = await p.evaluate(({ x, FIG }) => {
      const champ = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
      champ('infoHome', x.e1); champ('infoAway', x.e2); champ('infoDate', x.date); run({ mothersOverride: x.m.map(n => FIG[n - 1]) }); kounSurveillant.maintenant();
      document.getElementById('kounSurvDetails').open = true;
      const pan = document.getElementById('kounSurvPanel').getBoundingClientRect(), large = [...document.querySelectorAll('#kounSurvPanel *')].filter(e => e.getBoundingClientRect().right > Math.ceil(pan.right) + 1).length;
      const k = document.getElementById('kounPanel').getBoundingClientRect();
      return { gauche: pan.left, droite: pan.right, vue: document.documentElement.clientWidth, deborde: document.documentElement.scrollWidth > document.documentElement.clientWidth, large, sousKoun: pan.top >= k.bottom - 1 };
    }, { x: x0, FIG });
    if (r.gauche < 0 || r.droite > r.vue + 1 || r.deborde || r.large || !r.sousKoun) mise.push(w + ' px : ' + JSON.stringify(r));
  }
  await b.close();

  const nE = ecarts.length; console.log('Surveillant de MILLIONS : ' + stats.themes + ' thèmes (archive ' + archive.length + ', joués ' + joues.length + ', hasard ' + hasard.length + ')');
  console.log('  S10 (affichage = moteur) respectée : ' + stats.s10ok + '/' + stats.themes + ' · S11 (score réel) : ' + JSON.stringify(stats.s11) + ' · S13 : ' + JSON.stringify(stats.s13) + ' · badges : ' + JSON.stringify(stats.badge));
  console.log('  affichage faussé exprès : ' + (fautes.filter(f => /faussé|faute|calcul/.test(f)).length ? 'NON SIGNALÉ' : 'signalé par S10, puis le vrai affichage revient'));
  console.log('  score saisi pour un match à venir : ' + (typeof saisie === 'string' ? saisie : 'S13/S11 avant ' + saisie.avant + ', avec le score ' + saisie.pendant + ' (' + saisie.badge + '), score effacé ' + saisie.apres));
  console.log('  mise en page 390 et 1400 px : ' + (mise.length ? mise.join(' · ') : 'le panneau tient dans l\'écran, sous le panneau Koun'));
  ecarts.filter(Boolean).forEach(e => console.log('  ✗ ' + e)); fautes.forEach(f => console.log('  ✗ ' + f)); erreurs.slice(0, 10).forEach(e => console.log('  ✗ ' + e));
  const total = nE + fautes.length + mise.length + erreurs.length;
  console.log(total ? total + ' écart(s)' : '0 écart · aucune erreur de page');
  process.exit(total ? 1 : 0);
})();
