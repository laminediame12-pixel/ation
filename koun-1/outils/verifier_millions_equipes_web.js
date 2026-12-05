// Contrôle des boutons 🌐 « État des équipes sur le web » du panneau INFORMATION 4D de MILLIONS (millions/1.html ; propriétaire, 2026-12-05).
//   1. La ligne est sous les champs des équipes ; sans nom, les boutons sont éteints et le disent.
//   2. Les adresses : recherche Google de la forme de chaque équipe (avec la compétition, sauf une simulation FIFA) et du match des deux équipes ;
//      elles suivent la saisie, la liste des compétitions et les noms posés par la page (updateInformation4D).
//   3. Dans un navigateur, le lien s'ouvre dans un nouvel onglet ; dans l'APK, il passe par le pont KounApp.ouvrirWeb (aucun onglet dans la page) ;
//      une ancienne APK sans ce pont affiche un message. Le pont Java n'accepte que les adresses que la page produit.
//   4. À 390 px, rien ne déborde ; aucune erreur de page.
// Usage : node outils/verifier_millions_equipes_web.js [dossier où écrire la capture]
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const R = path.join(__dirname, '..'), CAP = process.argv[2] || null, URL_M = 'file://' + R + '/millions/1.html';
const BASE = 'https://www.google.com/search?hl=fr&q=', JAVA = fs.readFileSync(path.join(R, 'android/src/com/koun/app/MainActivity.java'), 'utf8');
let ecarts = 0; const veut = (quoi, a, b) => { const ok = JSON.stringify(a) === JSON.stringify(b); if (!ok) { ecarts++; console.log('  ✖ ' + quoi + ' : ' + JSON.stringify(a) + ' au lieu de ' + JSON.stringify(b)); } return ok; };
const q = s => BASE + encodeURIComponent(s);
(async () => {
  const b = await chromium.launch({ args: ['--lang=fr-FR'], env: Object.assign({}, process.env, { LANG: 'fr_FR.UTF-8', LANGUAGE: 'fr' }) }), erreurs = [];
  const ouvrir = async (init) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: CAP ? 2 : 1, locale: 'fr-FR' });
    await ctx.route('https://www.google.com/**', r => r.fulfill({ status: 200, contentType: 'text/html', body: '<title>recherche</title>' }));
    if (init) await ctx.addInitScript(init);
    const p = await ctx.newPage(); p.on('pageerror', e => erreurs.push(e.message));
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_|net::/.test(m.text())) erreurs.push('console : ' + m.text()); });
    await p.goto(URL_M, { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => typeof run === 'function' && window.kounEquipesWeb && document.getElementById('kewLigne'), null, { timeout: 30000 });
    await p.evaluate(() => { if (typeof setControlMode === 'function') setControlMode('4d'); }); await p.waitForTimeout(60);
    const pages = []; ctx.on('page', x => pages.push(x));
    return { ctx, p, pages };
  };
  const etat = p => p.evaluate(() => [...document.querySelectorAll('#kewLigne [data-kew]')].map(x => ({ t: x.textContent, href: x.getAttribute('href'), off: x.classList.contains('off') })));
  const msg = p => p.evaluate(() => document.getElementById('kewMsg').textContent);

  // ---------- 1 et 2 : place, boutons éteints, adresses ----------
  let { ctx, p, pages } = await ouvrir();
  veut('la ligne 🌐 suit le champ ÉQUIPE EXTÉRIEURE', await p.evaluate(() => { const l = document.getElementById('kewLigne'); return !!(l.previousElementSibling && l.previousElementSibling.querySelector('#infoAway')); }), true);
  veut('la ligne est visible en mode Information 4D', await p.evaluate(() => document.getElementById('kewLigne').getBoundingClientRect().height > 0), true);
  veut('sans nom : trois boutons éteints, sans adresse', (await etat(p)).map(x => [x.off, x.href]), [[true, null], [true, null], [true, null]]);
  await p.click('[data-kew="a"]'); await p.waitForTimeout(80);
  veut('sans nom : le bouton le dit', await msg(p), 'Saisissez le nom de l’équipe.');
  await p.click('[data-kew="m"]'); await p.waitForTimeout(80);
  veut('sans nom : le face-à-face le dit', await msg(p), 'Saisissez les deux équipes.');
  veut('sans nom : aucun onglet ouvert', pages.length, 0);

  await p.fill('#infoHome', 'Celtic'); await p.fill('#infoAway', 'St Johnstone');
  veut('saisie : libellés et adresses (sans compétition)', await etat(p), [
    { t: '🌐 Forme : Celtic', href: q('Celtic football'), off: false },
    { t: '🌐 Forme : St Johnstone', href: q('St Johnstone football'), off: false },
    { t: '🌐 Face-à-face : Celtic – St Johnstone', href: q('Celtic vs St Johnstone'), off: false }]);
  await p.selectOption('#infoCompetitionListe', 'Championnat d’Écosse (Premiership)'); await p.waitForTimeout(80);
  veut('compétition choisie dans la liste : elle entre dans la recherche de chaque équipe', (await etat(p)).map(x => x.href),
    [q('Celtic football Championnat d’Écosse Premiership'), q('St Johnstone football Championnat d’Écosse Premiership'), q('Celtic vs St Johnstone')]);
  await p.selectOption('#infoCompetitionListe', 'FIFA simulation'); await p.waitForTimeout(80);
  veut('simulation FIFA : pas de compétition dans la recherche', (await etat(p)).map(x => x.href), [q('Celtic football'), q('St Johnstone football'), q('Celtic vs St Johnstone')]);
  await p.evaluate(() => { const ch = { infoHome: 'Saint-Étienne', infoAway: 'Nancy', infoCompetition: 'Ligue 2' }; Object.keys(ch).forEach(i => { document.getElementById(i).value = ch[i]; }); updateInformation4D(); });
  veut('noms posés par la page (updateInformation4D) : les boutons suivent', (await etat(p)).map(x => [x.t, x.href]), [
    ['🌐 Forme : Saint-Étienne', q('Saint-Étienne football Ligue 2')], ['🌐 Forme : Nancy', q('Nancy football Ligue 2')], ['🌐 Face-à-face : Saint-Étienne – Nancy', q('Saint-Étienne vs Nancy')]]);
  veut('updateInformation4D rend toujours les informations 4D', await p.evaluate(() => { const i = updateInformation4D(); return !!i && i.home === 'Saint-Étienne' && i.away === 'Nancy'; }), true);

  // ---------- 3a : navigateur, nouvel onglet ----------
  await p.fill('#infoHome', 'Celtic'); await p.fill('#infoAway', 'St Johnstone'); await p.fill('#infoCompetition', ''); await p.dispatchEvent('#infoCompetition', 'input');
  const [onglet] = await Promise.all([ctx.waitForEvent('page'), p.click('[data-kew="m"]')]);
  await onglet.waitForLoadState('domcontentloaded').catch(() => {});
  veut('navigateur : le face-à-face s’ouvre dans un nouvel onglet', onglet.url(), q('Celtic vs St Johnstone'));
  veut('navigateur : la page de MILLIONS reste ouverte', p.url(), URL_M);
  veut('à 390 px, rien ne déborde', await p.evaluate(() => { const l = document.getElementById('kewLigne'); return document.documentElement.scrollWidth > innerWidth + 1 || l.scrollWidth > l.clientWidth + 1 || [...l.querySelectorAll('[data-kew]')].some(x => x.getBoundingClientRect().right > innerWidth); }), false);
  if (CAP) {
    fs.mkdirSync(CAP, { recursive: true });
    await p.selectOption('#infoCompetitionListe', 'Championnat d’Écosse (Premiership)'); await p.fill('#infoDate', '2026-12-05'); await p.fill('#infoTime', '15:00'); await p.waitForTimeout(80);
    await p.evaluate(() => { document.activeElement && document.activeElement.blur && document.activeElement.blur(); document.getElementById('kewLigne').scrollIntoView({ block: 'center' }); });
    const e = await p.$('#mode4DPanel'); await e.screenshot({ path: path.join(CAP, 'equipes-web.png') });
  }
  await ctx.close();

  // ---------- 3b : APK, pont KounApp.ouvrirWeb ----------
  ({ ctx, p, pages } = await ouvrir('window.KounApp = { ouvrirWeb: function (u) { (window.__ouverts = window.__ouverts || []).push(u); }, enregistrer: function () {} };'));
  await p.fill('#infoHome', 'Willem II'); await p.fill('#infoAway', 'Feyenoord'); await p.fill('#infoCompetition', 'Eredivisie'); await p.dispatchEvent('#infoCompetition', 'input');
  for (const k of ['a', 'b', 'm']) { await p.click('[data-kew="' + k + '"]'); await p.waitForTimeout(60); }
  const ouverts = await p.evaluate(() => window.__ouverts || []);
  veut('APK : les trois recherches passent par le pont', ouverts, [q('Willem II football Eredivisie'), q('Feyenoord football Eredivisie'), q('Willem II vs Feyenoord')]);
  veut('APK : aucun onglet, la page ne quitte pas l’application', [pages.length, p.url()], [0, URL_M]);
  const prefixe = (JAVA.match(/url\.startsWith\("([^"]+)"\)/) || [])[1];
  veut('le pont Java accepte exactement les adresses de la page', !!prefixe && ouverts.every(u => u.startsWith(prefixe)) && BASE.startsWith(prefixe), true);
  veut('le pont Java ouvre le navigateur (ACTION_VIEW) sans permission', [/public void ouvrirWeb\(String url\)/.test(JAVA), /Intent\.ACTION_VIEW/.test(JAVA),
    /uses-permission/.test(fs.readFileSync(path.join(R, 'android/AndroidManifest.xml'), 'utf8'))], [true, true, false]);
  await ctx.close();

  // ---------- 3c : ancienne APK sans le pont ----------
  ({ ctx, p, pages } = await ouvrir('window.KounApp = { enregistrer: function () {} };'));
  await p.fill('#infoHome', 'Celtic'); await p.click('[data-kew="a"]'); await p.waitForTimeout(80);
  veut('ancienne APK : message, pas de navigation', [/nouvelle version de MILLIONS/.test(await msg(p)), pages.length, p.url()], [true, 0, URL_M]);
  await ctx.close();

  await b.close();
  if (erreurs.length) { console.log('  erreurs de page :'); erreurs.slice(0, 5).forEach(e => console.log('   · ' + e)); }
  console.log('ÉQUIPES SUR LE WEB : écarts : ' + ecarts + ' · erreurs de page : ' + erreurs.length);
  process.exit(ecarts || erreurs.length ? 1 : 0);
})();
