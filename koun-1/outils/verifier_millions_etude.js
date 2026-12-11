// Contrôle de l'onglet « ▦ ÉTUDE » de la page MILLIONS (millions/1.html ; outils/millions_etude.py, millions/etude-koun.js), repris de la mise à jour
// « lot 25 » (propriétaire, 2026-12-11). Vérifie, réseau coupé :
//   - le bouton « ▦ ÉTUDE » dans la barre (11e, avant « ✎ NOTE ») ; l'onglet s'ouvre, avec la ligne qui situe ces études ; ses 16 sous-onglets (sans la « Démarche guidée »)
//     se dessinent chacun sans erreur ; le sous-onglet choisi revient après un rechargement ;
//   - FERMER, la touche Échap, le bouton Retour d'Android (window.kounRetour) et les autres boutons de la barre le ferment ; l'ouvrir ferme PYRAMIDE ;
//   - affichage seulement : KOUN4.verdict et KOUN4.hierarchie restent les fonctions du moteur, et les verdicts de la page sont les mêmes avant et après ;
//   - à 390 et 1400 px : l'onglet tient dans l'écran, sans défilement horizontal de la page ;
//   - sous-onglet Fronts (2026-12-11) : la recherche « le front de chaque pôle et le marquage » donne les mêmes nombres que outils/etude_fronts_poles.js, sur
//     les mêmes matchs joués qu'outils/corpus.js ; à 390 px, ses tableaux dépliés ne font pas défiler la page en largeur ;
//   - aucune requête réseau, aucune erreur de page.
// Usage : node outils/verifier_millions_etude.js [dossier où écrire les captures]
const { chromium } = require('playwright'), path = require('path'), C = require('./corpus.js');
const R = path.join(__dirname, '..'), CAP = process.argv[2] || null, URL_M = 'file://' + R + '/millions/1.html';
const ATTENDUS = ['1 · Équilibre', '2 · Vérification', '3 · Boucles et canaux', '4 · Accouplement', '5 · Fronts', '6 · Décalages', '7 · Zones d’ombre', '8 · Résultats',
  '9 · Rotation', '10 · Filiation', '11 · Fonctions des maisons', '12 · Fixe × mobile', '13 · Lecture complète', '14 · Gros écarts', '15 · Carré royal', '16 · Audit du moteur'];
(async () => {
  const b = await chromium.launch(), ecarts = [], erreurs = [], reseau = [], E = t => ecarts.push(t);
  const ouvrirPage = async (largeur) => {
    const ctx = await b.newContext({ viewport: { width: largeur, height: largeur < 600 ? 844 : 900 } }), p = await ctx.newPage();
    await ctx.route('**/*', r => { const u = r.request().url(); if (/^(file|data|blob|about):/.test(u)) return r.continue(); reseau.push(u); return r.abort(); });
    p.on('pageerror', e => erreurs.push(largeur + ' px · pageerror : ' + e.message));
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_|net::/.test(m.text())) erreurs.push(largeur + ' px · console : ' + m.text()); });
    await p.goto(URL_M, { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => typeof run === 'function' && window.KOUN4 && window.KOUN_ETUDE && document.getElementById('etudePanel'), null, { timeout: 30000 });
    return { ctx, p };
  };
  const etat = p => p.evaluate(() => { const e = document.getElementById('etudePanel'), r = e.getBoundingClientRect(), cs = getComputedStyle(e);
    return { ouvert: e.classList.contains('open') && cs.display !== 'none', g: r.left, dr: r.right, l: innerWidth, defile: document.documentElement.scrollWidth > innerWidth + 1,
      onglet: (e.querySelector('.etu-sub button.on') || {}).textContent || null, n: e.querySelectorAll('.etu-sub button[data-et]').length }; });
  const themes = C.matchs().filter((d, i) => i % 14 === 0).map(d => d.m);
  const verdicts = p => p.evaluate(T => T.map(m => { const L = KOUN4.lire(m); return KOUN4.verdict(L).decision.resultat + '/' + KOUN4.hierarchie(L).buts.valeur; }).join(' '), themes);

  // ── 1400 px : tout le parcours
  { const { ctx, p } = await ouvrirPage(1400);
    await p.evaluate(() => { window.__kv = KOUN4.verdict; window.__kh = KOUN4.hierarchie; });
    const avant = await verdicts(p);
    // ÉTUDE est le 11e bouton de la barre ; depuis le 2026-12-11, « ✎ NOTE » le suit (outils/millions_notes.py, contrôlé par outils/verifier_millions_notes.js)
    const nav = await p.evaluate(() => { const it = [...document.querySelectorAll('nav.nav .item')], e = it[10] || {}; return { n: it.length, onze: e.id, texte: (e.textContent || '').trim() }; });
    if (nav.onze !== 'etudeNav' || nav.texte !== '▦ ÉTUDE') E('barre : le 11e bouton est « ' + nav.texte + ' » (' + nav.onze + ')');
    if (nav.n !== 12) E('barre : ' + nav.n + ' boutons au lieu de 12');
    await p.click('#etudeNav'); await p.waitForTimeout(300);
    let s = await etat(p); if (!s.ouvert) E('le bouton ÉTUDE n\'ouvre pas l\'onglet');
    const note = await p.evaluate(() => (document.getElementById('etudeNote') || {}).textContent || '');
    if (!/lot 25/.test(note) || !/moteur Koun actuel/.test(note)) E('la ligne qui situe les études manque');
    const noms = await p.evaluate(() => [...document.querySelectorAll('#etudePanel .etu-sub button[data-et]')].map(x => x.textContent.trim()));
    if (JSON.stringify(noms) !== JSON.stringify(ATTENDUS)) E('sous-onglets : ' + JSON.stringify(noms));
    for (let i = 0; i < noms.length; i++) { const avantE = erreurs.length;
      await p.evaluate(i => document.querySelectorAll('#etudePanel .etu-sub button[data-et]')[i].click(), i); await p.waitForTimeout(120);
      const r = await p.evaluate(() => { const c = document.getElementById('etudeCorps'); return { t: c.innerText.length, on: (c.querySelector('.etu-sub button.on') || {}).textContent }; });
      if (r.on !== noms[i]) E('sous-onglet « ' + noms[i] + ' » : il n\'est pas marqué comme choisi');
      if (r.t < 300) E('sous-onglet « ' + noms[i] + ' » : contenu vide (' + r.t + ' caractères)');
      if (erreurs.length > avantE) E('sous-onglet « ' + noms[i] + ' » : ' + erreurs.slice(avantE).join(' / '));
      if (CAP && i === 0) await p.screenshot({ path: path.join(CAP, 'etude-1400.png') }); }
    // lecture complète : le bouton qui lit le thème saisi
    await p.evaluate(() => { const F = KOUN_NOYAU.FIGURES.map(f => Array.isArray(f) ? f[0] : f); run({ mothersOverride: [15, 1, 10, 3].map(n => F[n - 1]) }); });
    await p.evaluate(() => [...document.querySelectorAll('#etudePanel .etu-sub button[data-et]')].find(x => x.getAttribute('data-et') === 'lecture').click());
    const lec = await p.evaluate(() => { const b = document.querySelector('#etudePanel [data-lec]'); if (!b) return 'bouton absent'; b.click(); return document.getElementById('etudeCorps').innerText.length; });
    if (typeof lec !== 'number' || lec < 300) E('lecture complète : ' + lec);
    // sous-onglet gardé au rechargement
    await p.evaluate(() => [...document.querySelectorAll('#etudePanel .etu-sub button[data-et]')].find(x => x.getAttribute('data-et') === 'fronts').click());
    // recherche « le front de chaque pôle et le marquage » (2026-12-11), en tête du sous-onglet Fronts : les mêmes nombres que outils/etude_fronts_poles.js
    await p.waitForTimeout(150);
    const FPn = require('../millions/fronts-poles-koun.js').etude(require('../moteur4/moteur.js'), C.matchs().map(d => ({ m: d.m, sc: d.sc, lot: d.lot, nom: d.nom })));
    const lus = await p.evaluate(() => { const z = document.getElementById('etuFrontsPoles'); if (!z) return null;
      return { joues: (window.KOUN_JOUES || []).length, lignes: [...z.querySelectorAll('table[data-famille] tr[data-l]')].map(r => [r.closest('table').dataset.famille, r.dataset.l, r.dataset.v, +r.dataset.n, +r.dataset.k, +r.dataset.p, +r.dataset.holm, r.dataset.statut]),
        pistes: [...z.querySelectorAll('ul.etu-z li')].length }; });
    const attFP = [].concat(...[['tous', FPn.tous], ['touches', FPn.touches]].map(([f, F]) => F.essais.map(e => [f, e.lecture, e.valeur, e.n, e.k, +e.p.toFixed(6), +e.holm.toFixed(6), e.statut])));
    if (!lus) E('Fronts : la recherche « le front de chaque pôle et le marquage » manque');
    else { if (lus.joues !== C.matchs().length) E('Fronts : ' + lus.joues + ' matchs joués dans la page, ' + C.matchs().length + ' dans outils/corpus.js');
      if (JSON.stringify(lus.lignes) !== JSON.stringify(attFP)) E('Fronts : la recherche diffère de outils/etude_fronts_poles.js (' + lus.lignes.length + ' lignes lues, ' + attFP.length + ' attendues)');
      const nRes = 1 + Math.max(1, FPn.tous.signaux + FPn.tous.pistes + FPn.touches.signaux + FPn.touches.pistes);
      if (lus.pistes !== nRes) E('Fronts : « Ce qui ressort » a ' + lus.pistes + ' lignes au lieu de ' + nRes); }
    console.log('Fronts : recherche « le front de chaque pôle et le marquage » · ' + (lus ? lus.lignes.length : 0) + ' essais lus, ' + attFP.length + ' calculés par outils/etude_fronts_poles.js');
    // fermetures
    await p.click('#etudeClose'); s = await etat(p); if (s.ouvert) E('FERMER ne ferme pas l\'onglet');
    await p.click('#etudeNav'); await p.keyboard.press('Escape'); s = await etat(p); if (s.ouvert) E('Échap ne ferme pas l\'onglet');
    await p.click('#etudeNav'); const rt = await p.evaluate(() => [window.kounRetour(), document.getElementById('etudePanel').classList.contains('open'), window.kounRetour()]);
    if (JSON.stringify(rt) !== JSON.stringify([true, false, false])) E('bouton Retour : ' + JSON.stringify(rt) + ', attendu [true,false,false]');
    await p.click('#etudeNav'); await p.click('#navTheme'); await p.waitForTimeout(200); s = await etat(p); if (s.ouvert) E('le bouton THÈME ne ferme pas l\'onglet ÉTUDE');
    await p.evaluate(() => { if (typeof closeThemeWindow === 'function') closeThemeWindow(); });
    await p.click('#navPyramide'); await p.waitForTimeout(200); await p.click('#etudeNav'); await p.waitForTimeout(200);
    const py = await p.evaluate(() => document.getElementById('pyramideWindow').classList.contains('open')); s = await etat(p);
    if (py || !s.ouvert) E('ouvrir ÉTUDE depuis PYRAMIDE : PYRAMIDE ' + (py ? 'reste ouverte' : 'fermée') + ', ÉTUDE ' + (s.ouvert ? 'ouverte' : 'fermée'));
    await p.click('#archivesNav'); await p.waitForTimeout(200); s = await etat(p); if (s.ouvert) E('le bouton ARCHIVES ne ferme pas l\'onglet ÉTUDE');
    // affichage seulement
    const apres = await verdicts(p), memes = await p.evaluate(() => KOUN4.verdict === window.__kv && KOUN4.hierarchie === window.__kh);
    if (avant !== apres) E('les verdicts de la page changent après l\'onglet ÉTUDE');
    if (!memes) E('KOUN4.verdict ou KOUN4.hierarchie a été remplacé');
    // rechargement : le sous-onglet « Fronts » revient
    await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.KOUN_ETUDE, null, { timeout: 30000 });
    await p.click('#etudeNav'); s = await etat(p); if (s.onglet !== '5 · Fronts') E('après rechargement, sous-onglet « ' + s.onglet + ' » au lieu de « 5 · Fronts »');
    if (s.g < 0 || s.dr > s.l + 1 || s.defile) E('1400 px : l\'onglet sort de l\'écran (' + Math.round(s.g) + ' → ' + Math.round(s.dr) + ' sur ' + s.l + ')');
    console.log('1400 px : barre de ' + nav.n + ' boutons · ' + noms.length + ' sous-onglets dessinés · verdicts de la page identiques avant et après : ' + (avant === apres) + ' · moteur intact : ' + memes);
    await ctx.close(); }

  // ── 390 px : l'onglet tient dans l'écran, chaque sous-onglet sans défilement horizontal de la page
  { const { ctx, p } = await ouvrirPage(390);
    await p.click('#etudeNav'); await p.waitForTimeout(300); let pire = null;
    const n = await p.evaluate(() => document.querySelectorAll('#etudePanel .etu-sub button[data-et]').length);
    for (let i = 0; i < n; i++) { await p.evaluate(i => { document.querySelectorAll('#etudePanel .etu-sub button[data-et]')[i].click(); document.querySelectorAll('#etudePanel details').forEach(x => { x.open = true; }); }, i); await p.waitForTimeout(80);
      const s = await etat(p); if (s.g < 0 || s.dr > s.l + 1 || s.defile) pire = pire || (s.onglet + ' : ' + Math.round(s.g) + ' → ' + Math.round(s.dr) + ' sur ' + s.l + (s.defile ? ', la page défile en largeur' : '')); }
    if (pire) E('390 px : ' + pire);
    if (CAP) { await p.evaluate(() => document.querySelectorAll('#etudePanel .etu-sub button[data-et]')[0].click()); await p.waitForTimeout(150); await p.screenshot({ path: path.join(CAP, 'etude-390.png') }); }
    console.log('390 px : ' + n + ' sous-onglets parcourus' + (pire ? ' · ' + pire : ', l\'onglet tient dans l\'écran'));
    await ctx.close(); }

  await b.close();
  if (reseau.length) E('requêtes réseau : ' + [...new Set(reseau)].slice(0, 5).join(', '));
  ecarts.forEach(t => console.log('ÉCART : ' + t)); erreurs.forEach(t => console.log('ERREUR : ' + t));
  console.log('ÉTUDE : écarts : ' + ecarts.length + ' · erreurs de page : ' + erreurs.length + ' · requêtes réseau : ' + reseau.length);
  process.exit(ecarts.length || erreurs.length ? 1 : 0);
})();
