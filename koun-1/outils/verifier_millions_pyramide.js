// CONTRÔLE DE LA FENÊTRE « PYRAMIDE » DU FICHIER 1 (millions/1.html ; module millions/pyramide-koun.js, recopié par outils/millions_pyramide.py).
// Le vérificateur clique comme le propriétaire et relit ce que la page DESSINE (points des cases), puis le compare à un calcul fait ici sans le module :
//   - repos initial : figure n en Mn ; résultante = base + numéro de la maison (niveaux égaux → 2 points, différents → 1 point), en M16 la base ;
//   - pôles : R1 = maison dont le numéro est la figure de M1, R7 = R1 + 6 (cadres R1 / R7) ;
//   - 40 changements de figure au clic (maison, puis figure), « remettre au repos » d'une maison, bouton REPOS INITIAL ;
//   - bouton THÈME CALCULÉ après le calcul d'un thème : les 16 bases du thème, et la ligne « suit la construction des quatre mères » ;
//   - le thème posé est retrouvé après rechargement de la page ; le bouton Retour d'Android et Échap ferment ; la barre (THÈME) ferme la pyramide ;
//   - 390 px et 1400 px : pas de défilement horizontal ; aucune erreur de page.
// Usage : node outils/verifier_millions_pyramide.js
const { chromium } = require('playwright'), path = require('path'), K = require('../moteur3/noyau.js');
const FIG = K.FIGURES.map(f => f[0]), NIV = K.FIGURES.map(f => f[1].join(''));
const somme = (a, b) => { const x = K.FIGURES[a - 1][1], y = K.FIGURES[b - 1][1]; return NIV.indexOf(x.map((v, i) => v === y[i] ? 2 : 1).join('')) + 1; };
const ecarts = [], ecart = (q, page, att) => ecarts.push(q + ' : page « ' + page + ' », attendu « ' + att + ' »');
let graine = 7; const hasard = n => { graine = (graine * 1103515245 + 12345) % 2147483648; return 1 + graine % n; };

(async () => {
  const b = await chromium.launch(), erreurs = [], URL = 'file://' + path.join(__dirname, '..', 'millions/1.html');
  const ctx = await b.newContext({ viewport: { width: 1400, height: 1000 } }), p = await ctx.newPage(); p.on('pageerror', e => erreurs.push(String(e)));
  const charger = async () => { await p.goto(URL, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.kounPyramide && typeof run === 'function'); };
  // ce que la page dessine : pour chaque maison, les niveaux de la base et de la résultante (1 ou 2 points par rangée), et le pôle marqué
  const dessin = () => p.evaluate(() => [...document.querySelectorAll('#pyramideKoun .kp-cell')].map(c => {
    const lv = s => [...c.querySelectorAll(s + ' .k-pts .dot-row')].map(r => r.querySelectorAll('.dot').length).join('');
    return { h: +c.dataset.h, base: lv('.k-base'), res: lv('.k-res'), r1: c.classList.contains('r1'), r7: c.classList.contains('r7'), mod: c.classList.contains('kp-mod') }; }));
  const controle = async (bases, quoi) => {
    const D = await dessin(); if (D.length !== 16) return ecart(quoi + ' — maisons dessinées', D.length, 16);
    const h1 = bases[0], h7 = (h1 + 5) % 16 + 1;
    D.forEach(c => { const f = bases[c.h - 1], r = c.h === 16 ? f : somme(f, c.h);
      if (c.base !== NIV[f - 1]) ecart(quoi + ' M' + c.h + ' base', c.base, NIV[f - 1] + ' (' + FIG[f - 1] + ')');
      if (c.res !== NIV[r - 1]) ecart(quoi + ' M' + c.h + ' résultante', c.res, NIV[r - 1] + ' (' + FIG[r - 1] + ')');
      if (c.r1 !== (c.h === h1) || c.r7 !== (c.h === h7)) ecart(quoi + ' M' + c.h + ' pôle', (c.r1 ? 'R1' : '') + (c.r7 ? 'R7' : ''), c.h === h1 ? 'R1' : c.h === h7 ? 'R7' : '—');
      if (c.mod !== (f !== c.h)) ecart(quoi + ' M' + c.h + ' marque ✎', c.mod, f !== c.h); });
  };
  await charger(); await p.evaluate(() => { try { localStorage.clear(); } catch (e) {} kounPyramide.repos(); });
  await p.click('#navPyramide');
  if (!await p.evaluate(() => document.getElementById('pyramideWindow').classList.contains('open'))) ecart('bouton PYRAMIDE', 'fenêtre fermée', 'ouverte');
  const repos = [...Array(16)].map((_, i) => i + 1); await controle(repos, 'repos initial');
  if (!/Thème au repos initial/.test(await p.textContent('#pyramideEtat'))) ecart('repos : état', await p.textContent('#pyramideEtat'), 'Thème au repos initial');
  // 40 changements au clic
  const cur = repos.slice();
  for (let i = 0; i < 40; i++) {
    const h = hasard(16), f = hasard(16);
    await p.click('#pyramideKoun .kp-cell[data-h="' + h + '"]');
    if (!await p.$('#pyramideChoix .kp-fig[data-f="' + f + '"]')) { ecart('choix des figures (M' + h + ')', 'absent', '16 figures'); break; }
    await p.click('#pyramideChoix .kp-fig[data-f="' + f + '"]'); cur[h - 1] = f;
    if ((await p.innerHTML('#pyramideChoix')).trim()) ecart('après le choix', 'sélecteur ouvert', 'fermé');
  }
  await controle(cur, '40 changements');
  const nm = cur.filter((f, i) => f !== i + 1).length, et = await p.textContent('#pyramideEtat');
  if (!et.includes(nm + ' maison')) ecart('nombre de maisons modifiées', et.slice(0, 60), nm);
  // remettre une maison au repos
  const hm = cur.findIndex((f, i) => f !== i + 1) + 1;
  if (hm > 0) { await p.click('#pyramideKoun .kp-cell[data-h="' + hm + '"]'); await p.click('#pyramideChoix [data-act="repos-maison"]'); cur[hm - 1] = hm; await controle(cur, 'M' + hm + ' remise au repos'); }
  // rechargement : le thème posé est retrouvé
  await charger(); await p.click('#navPyramide'); await controle(cur, 'après rechargement');
  // REPOS INITIAL
  await p.click('#pyramideWindow [data-act="repos"]'); await controle(repos, 'bouton REPOS INITIAL');
  // THÈME CALCULÉ (thème du propriétaire 15-1-10-3)
  await p.evaluate(F => run({ mothersOverride: [15, 1, 10, 3].map(n => F[n - 1]) }), FIG);
  if (await p.evaluate(() => document.getElementById('pyramideWindow').classList.contains('open'))) await p.click('#pyramideWindow [data-act="quitter"]');
  await p.click('#navPyramide'); await p.click('#pyramideWindow [data-act="calcule"]');
  const T = K.construire([15, 1, 10, 3]).bases.slice(1); await controle(T, 'thème calculé 15-1-10-3');
  if (!/suit la construction des quatre mères/.test(await p.textContent('#pyramideEtat'))) ecart('thème calculé : construction', await p.textContent('#pyramideEtat'), 'suit la construction');
  // bouton Retour d'Android (kounRetour) : le choix des figures, puis la fenêtre ; ensuite rien d'autre n'est ouvert
  await p.click('#pyramideKoun .kp-cell[data-h="3"]');
  const ret = await p.evaluate(() => { const o = () => document.getElementById('pyramideWindow').classList.contains('open'), c = () => !!document.querySelector('#pyramideChoix .kp-choix');
    const a = [kounRetour(), o(), c()], z = [kounRetour(), o(), c()]; return a.concat(z, [kounRetour()]); });
  if (ret.join() !== 'true,true,false,true,false,false,false') ecart('bouton Retour', ret.join(), 'true,true,false,true,false,false,false');
  // Échap, puis la barre ferme la pyramide
  await p.click('#navPyramide'); await p.keyboard.press('Escape');
  if (await p.evaluate(() => document.getElementById('pyramideWindow').classList.contains('open'))) ecart('Échap', 'ouverte', 'fermée');
  await p.click('#navPyramide'); await p.click('#navTheme');
  const ouv = await p.evaluate(() => [document.getElementById('pyramideWindow').classList.contains('open'), document.getElementById('themeWindow').classList.contains('open')]);
  if (ouv[0] || !ouv[1]) ecart('THÈME depuis la pyramide', 'pyramide ' + ouv[0] + ', thème ' + ouv[1], 'pyramide fermée, thème ouvert');
  // largeurs
  for (const w of [390, 1400]) { await p.setViewportSize({ width: w, height: 900 }); await p.evaluate(() => closeThemeWindow()); await p.click('#navPyramide');
    await p.click('#pyramideKoun .kp-cell[data-h="5"]');
    const sw = await p.evaluate(() => [document.documentElement.scrollWidth, document.getElementById('pyramideWindow').scrollWidth]);
    if (sw[0] > w || sw[1] > w) ecart('largeur ' + w + ' px', sw.join(' / '), '≤ ' + w);
    await p.click('#pyramideChoix [data-act="fermer"]'); await p.click('#pyramideWindow [data-act="quitter"]'); }
  await b.close();
  console.log('PYRAMIDE : repos initial, 40 changements au clic, remise au repos, rechargement, REPOS INITIAL, THÈME CALCULÉ, bouton Retour, Échap, barre, 390 / 1400 px');
  ecarts.slice(0, 30).forEach(x => console.log('  ✖ ' + x));
  console.log('écarts : ' + ecarts.length + ' · erreurs de page : ' + (erreurs.length ? erreurs.join(' | ') : 0));
  process.exit(ecarts.length || erreurs.length ? 1 : 0);
})();
