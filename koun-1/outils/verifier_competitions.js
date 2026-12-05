// Contrôle de la liste des compétitions et des questions à cocher (propriétaire, 2026-12-05), dans koun.html et dans millions/1.html (fichier 1) :
//   · la liste déroulante et les propositions de saisie ont toutes les compétitions d'outils/competitions.js, dans l'ordre, « FIFA simulation » en tête ;
//   · choisir dans la liste remplit le champ ; un nom saisi qui est dans la liste la suit ; un nom libre la laisse sur « — Choisir dans la liste — » ;
//   · koun.html : « FIFA simulation » met le mode de jeu sur « Simulation » ; ?comp= remplit le champ ;
//   · les trois questions ajoutées portent les noms saisis (ou « l'équipe 1 », « l'équipe 2 ») ;
//   · fichier 1 : une question cochée s'écrit dans la question d'intention, décochée s'en retire, suit un nom changé ; « effacer » remet tout à zéro ;
//   · à 390 px, rien ne déborde ; aucune erreur de page.
// Usage : node outils/verifier_competitions.js
const path = require('path'), { chromium } = require('playwright'), { GROUPES, tous } = require('./competitions.js');
const R = path.join(__dirname, '..'), TOUS = tous(); let ecarts = 0;
const veut = (quoi, a, b) => { const ok = JSON.stringify(a) === JSON.stringify(b); if (!ok) { ecarts++; console.log('  ✖ ' + quoi + ' : ' + JSON.stringify(a) + ' au lieu de ' + JSON.stringify(b)); } };
const Q = (a, b) => [(a ? a + ' va-t-il' : 'L’équipe 1 va-t-elle') + ' gagner le match dans le temps réglementaire ?',
  'Un penalty ou un rouge sera-t-il sifflé dans cette rencontre entre ' + (a || 'l’équipe 1') + ' et ' + (b || 'l’équipe 2') + ' ?', 'Nul ou victoire dans cette rencontre ?'];
const liste = (p, sel, dl) => p.evaluate(([sel, dl]) => { const s = document.getElementById(sel);
  return { groupes: [...s.querySelectorAll('optgroup')].map(g => g.label), options: [...s.options].slice(1).map(o => o.value), datalist: [...document.getElementById(dl).options].map(o => o.value), vide: s.options[0].value }; }, [sel, dl]);
const deborde = p => p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
(async () => {
  const b = await chromium.launch(), err = [];
  // ---------- koun.html ----------
  for (const [e1, e2] of [['Arsenal', 'Manchester City'], ['', '']]) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } }); p.on('pageerror', e => err.push('koun : ' + e));
    await p.goto('file://' + R + '/koun.html?theme=7-6-6-15' + (e1 ? '&e1=' + encodeURIComponent(e1) + '&e2=' + encodeURIComponent(e2) : '') + '&comp=' + encodeURIComponent('Ligue 1 (Sénégal)'), { waitUntil: 'load' });
    const L = await liste(p, 'mCompL', 'mCompD');
    veut('koun : groupes', L.groupes, GROUPES.map(g => g[0])); veut('koun : liste', L.options, TOUS); veut('koun : propositions de saisie', L.datalist, TOUS); veut('koun : première ligne vide', L.vide, '');
    veut('koun : ?comp= remplit le champ et la liste', await p.evaluate(() => [document.getElementById('mComp').value, document.getElementById('mCompL').value]), ['Ligue 1 (Sénégal)', 'Ligue 1 (Sénégal)']);
    veut('koun : questions ajoutées (' + (e1 || 'sans noms') + ')', await p.evaluate(() => [4, 5, 6].map(i => document.getElementById('q' + i + 't').textContent)), Q(e1, e2));
    await p.selectOption('#mCompL', 'FIFA simulation');
    veut('koun : FIFA simulation', await p.evaluate(() => [document.getElementById('mComp').value, document.getElementById('mMode').value]), ['FIFA simulation', 'Simulation']);
    for (const [v, l] of [['Premier League', 'Premier League'], ['Belgique', ''], ['Navétanes', 'Navétanes']]) { await p.fill('#mComp', v);
      veut('koun : saisie « ' + v + ' » → liste', await p.evaluate(() => document.getElementById('mCompL').value), l); }
    if (!e1) { await p.fill('#mE1', 'Teungueth FC'); await p.fill('#mE2', 'Jaraaf');
      veut('koun : questions après saisie des noms', await p.evaluate(() => [4, 5, 6].map(i => document.getElementById('q' + i + 't').textContent)), Q('Teungueth FC', 'Jaraaf')); }
    veut('koun : rien ne déborde à 390 px', await deborde(p), false);
    await p.close();
  }
  // ---------- fichier 1 ----------
  const m = await b.newPage({ viewport: { width: 390, height: 844 } }); m.on('pageerror', e => err.push('millions : ' + e));
  await m.goto('file://' + R + '/millions/1.html', { waitUntil: 'domcontentloaded' });
  await m.waitForFunction(() => typeof run === 'function' && window.KOUN4, null, { timeout: 30000 });
  await m.evaluate(() => { if (typeof setControlMode === 'function') setControlMode('4d'); });
  const L = await liste(m, 'infoCompetitionListe', 'competitionsListe');
  veut('fichier 1 : groupes', L.groupes, GROUPES.map(g => g[0])); veut('fichier 1 : liste', L.options, TOUS); veut('fichier 1 : propositions de saisie', L.datalist, TOUS);
  const etat = () => m.evaluate(() => ({ liste: document.getElementById('infoCompetitionListe').value, champ: document.getElementById('infoCompetition').value, intention: document.getElementById('infoIntent').value,
    coches: [1, 2, 3].map(i => document.getElementById('infoQ' + i).checked), q: [1, 2, 3].map(i => document.getElementById('infoQ' + i + 't').textContent), meta: (document.querySelector('.hero-meta') || {}).textContent || '' }));
  let e = await etat(); veut('fichier 1 : questions sans noms', e.q, Q('', '')); veut('fichier 1 : rien de coché', e.coches, [false, false, false]);
  await m.fill('#infoHome', 'Arsenal'); await m.fill('#infoAway', 'Manchester City');
  await m.selectOption('#infoCompetitionListe', 'Premier League'); e = await etat();
  veut('fichier 1 : choix dans la liste', [e.champ, e.liste, e.meta.indexOf('Premier League') >= 0], ['Premier League', 'Premier League', true]);
  veut('fichier 1 : questions avec les noms', e.q, Q('Arsenal', 'Manchester City'));
  await m.fill('#infoIntent', 'Ma question'); await m.check('#infoQ3'); await m.check('#infoQ1'); e = await etat();
  veut('fichier 1 : questions cochées écrites dans l’ordre, avant le texte libre', [e.intention, e.coches], [Q('Arsenal', 'Manchester City')[0] + '\n' + Q('Arsenal', 'Manchester City')[2] + '\nMa question', [true, false, true]]);
  await m.fill('#infoHome', 'Liverpool'); e = await etat();
  veut('fichier 1 : nom changé', [e.intention, e.coches], [Q('Liverpool', 'Manchester City')[0] + '\n' + Q('Liverpool', 'Manchester City')[2] + '\nMa question', [true, false, true]]);
  await m.uncheck('#infoQ1'); await m.check('#infoQ2'); e = await etat();
  veut('fichier 1 : décochée puis cochée', [e.intention, e.coches], [Q('Liverpool', 'Manchester City')[1] + '\n' + Q('Liverpool', 'Manchester City')[2] + '\nMa question', [false, true, true]]);
  await m.fill('#infoIntent', 'Nul ou victoire dans cette rencontre ?'); e = await etat();
  veut('fichier 1 : la question d’intention commande les cases', e.coches, [false, false, true]);
  for (const [v, l] of [['Belgique', ''], ['FIFA simulation', 'FIFA simulation']]) { await m.fill('#infoCompetition', v); veut('fichier 1 : saisie « ' + v + ' » → liste', (await etat()).liste, l); }
  veut('fichier 1 : rien ne déborde à 390 px', await deborde(m), false);
  await m.evaluate(() => clearInformation4D()); e = await etat();
  veut('fichier 1 : effacer', [e.liste, e.champ, e.intention, e.coches], ['', '', '', [false, false, false]]);
  await b.close();
  console.log('Compétitions : ' + TOUS.length + ' en ' + GROUPES.length + ' groupes, dans les deux pages · écarts : ' + ecarts + ' · erreurs de page : ' + (err.length ? err.join(' / ') : 0));
  process.exit(ecarts || err.length ? 1 : 0);
})();
