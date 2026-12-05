// Contrôle des boutons 🌐 « État des équipes sur le web » et du champ « 📊 5 DERNIERS MATCHS » du panneau INFORMATION 4D de MILLIONS
// (millions/1.html ; propriétaire, 2026-12-05).
//   1. La ligne est sous les champs des équipes ; sans nom, les boutons sont éteints et le disent.
//   2. Les adresses Google : la forme de chaque équipe (avec la compétition, sauf une simulation FIFA) et le match ; elles suivent la saisie,
//      la liste des compétitions et les noms posés par la page (updateInformation4D).
//   3. « Forme » : nouvel onglet dans un navigateur, pont KounApp.ouvrirWeb dans l'APK, message sur une ancienne APK.
//   4. « Face-à-face » ouvre le champ des 5 derniers matchs, lus chez football-data.org (API simulée ici, au format v4 du fournisseur) :
//      clé demandée puis gardée ; équipes trouvées dans la liste de la compétition puis dans les autres (au plus 6 listes par clic) ; noms français ;
//      5 derniers matchs terminés, du plus récent au plus ancien, V/N/D, points, buts, tirs au but ; listes et matchs gardés (pas de nouvelle demande) ;
//      équipe ambiguë ou introuvable, compétition hors de l'offre gratuite, limite de 10 demandes par minute, clé refusée, période refusée (saison en cours),
//      pas de connexion, ancienne APK ; dans un navigateur, lecture par fetch (et message si le site la refuse) ; le champ se ferme quand les équipes changent.
//      Le pont Java n'accepte que les adresses que la page produit ; la permission INTERNET est donnée à MILLIONS seulement.
//   5. À 390 px, rien ne déborde ; aucune erreur de page.
// Usage : node outils/verifier_millions_equipes_web.js [dossier où écrire les captures]
const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process'), { chromium } = require('playwright');
const R = path.join(__dirname, '..'), CAP = process.argv[2] || null, URL_M = 'file://' + R + '/millions/1.html';
const BASE = 'https://www.google.com/search?hl=fr&q=', API = 'https://api.football-data.org/v4/', INSCRIPTION = 'https://www.football-data.org/client/register';
const JAVA = fs.readFileSync(path.join(R, 'android/src/com/koun/app/MainActivity.java'), 'utf8');
const WEB = fs.readFileSync(path.join(R, 'android/src/com/koun/app/Web.java'), 'utf8');
const CLE = '0123456789abcdef0123456789abcdef', MAUVAISE = 'ffffffffffffffffffffffffffffffff';
let ecarts = 0; const veut = (quoi, a, b) => { const ok = JSON.stringify(a) === JSON.stringify(b); if (!ok) { ecarts++; console.log('  ✖ ' + quoi + ' : ' + JSON.stringify(a) + ' au lieu de ' + JSON.stringify(b)); } return ok; };
const q = s => BASE + encodeURIComponent(s);

// ---------- l'API simulée (format v4 de football-data.org) ----------
const E = (id, name, shortName, tla) => ({ id, name, shortName, tla });
const WIL = E(676, 'Willem II Tilburg', 'Willem II', 'WIL'), FEY = E(675, 'Feyenoord Rotterdam', 'Feyenoord', 'FEY'), AJA = E(678, 'AFC Ajax', 'Ajax', 'AJA'),
  PSV = E(674, 'PSV', 'PSV', 'PSV'), EXC = E(670, 'SBV Excelsior', 'Excelsior', 'EXC'), ADO = E(1911, 'ADO Den Haag', 'ADO', 'ADO'), CEL = E(732, 'Celtic FC', 'Celtic', 'CEL'),
  FCB = E(5, 'FC Bayern München', 'Bayern', 'FCB'), WOL = E(76, 'Wolverhampton Wanderers FC', 'Wolverhampton', 'WOL'), SOU = E(340, 'Southampton FC', 'Southampton', 'SOU'),
  MUN = E(66, 'Manchester United FC', 'Man United', 'MUN'), MCI = E(65, 'Manchester City FC', 'Man City', 'MCI'), QPR = E(69, 'Queens Park Rangers FC', 'QPR', 'QPR'),
  PSG = E(524, 'Paris Saint-Germain FC', 'PSG', 'PSG'), PFC = E(1045, 'Paris FC', 'Paris FC', 'PFC');
const EQUIPES = { DED: [WIL, FEY, AJA, PSV, EXC, ADO], PL: [MUN, MCI, WOL], ELC: [SOU, QPR], CL: [CEL, FEY, FCB, PSG], FL1: [PSG, PFC], PD: [], SA: [], BL1: [FCB], PPL: [], BSA: [], EC: [], WC: [] };
let nM = 0;
const M = (utcDate, comp, homeTeam, awayTeam, h, a, score) => ({ id: ++nM, utcDate, status: 'FINISHED', competition: { code: comp, name: comp }, homeTeam, awayTeam,
  score: score || { winner: h > a ? 'HOME_TEAM' : h < a ? 'AWAY_TEAM' : 'DRAW', duration: 'REGULAR', fullTime: { home: h, away: a }, halfTime: { home: 0, away: 0 } } });
const MATCHS = { // dans l'ordre du fournisseur (du plus ancien au plus récent)
  676: [M('2026-10-18T12:15:00Z', 'DED', WIL, PSV, 3, 2), M('2026-10-25T13:30:00Z', 'DED', FEY, WIL, 1, 0),
    M('2026-10-29T17:45:00Z', 'KNVB', WIL, EXC, 5, 4, { winner: 'HOME_TEAM', duration: 'PENALTY_SHOOTOUT', fullTime: { home: 5, away: 4 }, halfTime: { home: 1, away: 0 },
      regularTime: { home: 1, away: 1 }, extraTime: { home: 0, away: 0 }, penalties: { home: 4, away: 3 } }),
    M('2026-11-01T19:00:00Z', 'DED', ADO, WIL, 0, 2), M('2026-11-08T11:15:00Z', 'DED', WIL, EXC, 1, 1), M('2026-11-22T15:45:00Z', 'DED', PSV, WIL, 3, 0),
    M('2026-11-29T13:30:00Z', 'DED', WIL, AJA, 2, 1),
    { id: 999, utcDate: '2026-12-12T15:00:00Z', status: 'SCHEDULED', competition: { code: 'DED' }, homeTeam: WIL, awayTeam: FEY, score: { winner: null, duration: 'REGULAR', fullTime: { home: null, away: null } } }],
  675: [M('2026-11-04T17:45:00Z', 'CL', FEY, FCB, 0, 1), M('2026-11-08T15:45:00Z', 'DED', FEY, ADO, 3, 1), M('2026-11-22T13:30:00Z', 'DED', AJA, FEY, 2, 2),
    M('2026-11-25T20:00:00Z', 'CL', CEL, FEY, 1, 2), M('2026-11-30T15:45:00Z', 'DED', FEY, EXC, 4, 0)],
  76: [M('2026-11-22T15:00:00Z', 'PL', WOL, MUN, 1, 1), M('2026-11-29T15:00:00Z', 'PL', MCI, WOL, 2, 0), M('2026-12-03T19:30:00Z', 'PL', WOL, MUN, 2, 1)],
  732: [M('2026-11-04T20:00:00Z', 'CL', CEL, PSG, 0, 3), M('2026-11-25T20:00:00Z', 'CL', CEL, FEY, 1, 2)],
  1911: [M('2026-11-08T15:45:00Z', 'DED', FEY, ADO, 3, 1), M('2026-11-29T11:15:00Z', 'DED', ADO, PSV, 1, 0)],
  670: [M('2026-11-30T15:45:00Z', 'DED', FEY, EXC, 4, 0)],
  674: [], 678: [], 340: [], 524: [], 1045: []
};
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'X-Auth-Token', 'Access-Control-Allow-Methods': 'GET' };
const requetes = []; let mode = {};
function api(url, cle) {
  requetes.push({ url, cle });
  if (mode.reseau) return { code: 0, body: 'UnknownHostException : api.football-data.org' };
  if (cle === MAUVAISE) return { code: 400, body: { message: 'Your API token is invalid.', errorCode: 400 } };
  const u = new URL(url), p = u.pathname.replace(/^\/v4\//, ''); let m;
  if ((m = /^competitions\/([A-Z0-9]+)\/teams$/.exec(p)) && EQUIPES[m[1]]) {
    return { code: 200, body: { count: EQUIPES[m[1]].length, competition: { code: m[1] }, season: {}, teams: EQUIPES[m[1]].map(t => Object.assign({ squad: [{ name: 'x' }], venue: 'stade' }, t)) } };
  }
  if ((m = /^teams\/(\d+)\/matches$/.exec(p)) && MATCHS[m[1]]) {
    const id = +m[1];
    if (mode.limite === id) return { code: 429, body: { message: 'You reached your request limit. Wait 33 seconds.', errorCode: 429 } };
    if (mode.periode === id && u.searchParams.get('dateFrom')) return { code: 400, body: { message: 'The date range is too wide.', errorCode: 400 } };
    return { code: 200, body: { filters: { status: ['FINISHED'] }, resultSet: { count: MATCHS[id].length }, matches: MATCHS[id] } };
  }
  return { code: 404, body: { message: 'The resource you are looking for does not exist.', errorCode: 404 } };
}
const jour = d => new Date(d).toISOString().slice(0, 10);
const urlMatchs = id => API + 'teams/' + id + '/matches?status=FINISHED&dateFrom=' + jour(Date.now() - 150 * 864e5) + '&dateTo=' + jour(Date.now() + 864e5);
const PONT = 'window.KounApp = { enregistrer: function () {}, ouvrirWeb: function (u) { (window.__ouverts = window.__ouverts || []).push(u); },'
  + ' lireWeb: function (id, url, cle) { window.__api(url, cle).then(function (s) { var r = JSON.parse(s);'
  + ' setTimeout(function () { window.kounReponseWeb(id, r.code, typeof r.body === "string" ? r.body : JSON.stringify(r.body)); }, 5); }); } };';
const AVEC_CLE = 'try { localStorage.setItem("millions_cle_fd", "' + CLE + '"); } catch (e) {}';

(async () => {
  const b = await chromium.launch({ args: ['--lang=fr-FR'], env: Object.assign({}, process.env, { LANG: 'fr_FR.UTF-8', LANGUAGE: 'fr' }) }), erreurs = [];
  const ouvrir = async (init) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: CAP ? 2 : 1, locale: 'fr-FR' });
    await ctx.route('https://www.google.com/**', r => r.fulfill({ status: 200, contentType: 'text/html', body: '<title>recherche</title>' }));
    await ctx.route('https://www.football-data.org/**', r => r.fulfill({ status: 200, contentType: 'text/html', body: '<title>inscription</title>' }));
    await ctx.route('https://api.football-data.org/**', r => {
      const req = r.request();
      if (req.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: CORS });
      const x = api(req.url(), req.headers()['x-auth-token']);
      if (!x.code || mode.refus) return r.abort(mode.refus ? 'accessdenied' : 'internetdisconnected'); // refus du navigateur (CORS) ou pas de réseau : fetch échoue
      return r.fulfill({ status: x.code, contentType: 'application/json', headers: CORS, body: JSON.stringify(x.body) });
    });
    await ctx.exposeFunction('__api', (url, cle) => JSON.stringify(api(url, cle)));
    for (const i of [].concat(init || [])) await ctx.addInitScript(i);
    const p = await ctx.newPage(); p.on('pageerror', e => erreurs.push(e.message));
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_|net::|CORS|Access-Control/.test(m.text())) erreurs.push('console : ' + m.text()); });
    await p.goto(URL_M, { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => typeof run === 'function' && window.kounEquipesWeb && document.getElementById('kewLigne'), null, { timeout: 30000 });
    await p.evaluate(() => { if (typeof setControlMode === 'function') setControlMode('4d'); }); await p.waitForTimeout(60);
    const pages = []; ctx.on('page', x => pages.push(x));
    return { ctx, p, pages };
  };
  const etat = p => p.evaluate(() => [...document.querySelectorAll('#kewLigne .kew-btns [data-kew]')].map(x => ({ t: x.textContent, href: x.getAttribute('href'), off: x.classList.contains('off') })));
  const msg = p => p.evaluate(() => document.getElementById('kewMsg').textContent);
  const noms = async (p, a, c, comp) => { await p.fill('#infoHome', a); await p.fill('#infoAway', c); await p.fill('#infoCompetition', comp || ''); await p.dispatchEvent('#infoCompetition', 'input'); };
  const fini = p => p.waitForFunction(() => { const f = document.getElementById('kewForme'), c = document.getElementById('kewFormeCorps'); return f && !f.hidden && c.innerHTML && !c.querySelector('.kew-f-att'); }, null, { timeout: 15000 });
  const face = async p => { await p.click('#kewLigne [data-kew="m"]'); await fini(p); };
  const forme = p => p.evaluate(() => {
    const f = document.getElementById('kewForme'); if (!f || f.hidden) return null;
    const t = (e, s) => { const x = e.querySelector(s); return x ? x.textContent : ''; };
    return { comp: t(f, '.kew-f-comp'), av: t(f, '.kew-f-av'), cle: !!f.querySelector('#kewCle'), err: [...f.querySelectorAll('.kew-f-corps > .kew-f-err, .kew-cle > .kew-f-err')].map(x => x.textContent),
      eq: [...f.querySelectorAll('.kew-eq')].map(e => ({ nom: t(e, '.kew-eq-t b'), forme: [...e.querySelectorAll('.kew-pills .kew-r')].map(x => x.textContent).join(''), resume: t(e, '.kew-eq-s'),
        lignes: [...e.querySelectorAll('.kew-m')].map(m => [...m.children].map(c => c.textContent).join(' | ')), err: t(e, '.kew-f-err') })) };
  });
  const deborde = p => p.evaluate(() => { const l = document.getElementById('kewLigne'); return document.documentElement.scrollWidth > innerWidth + 1 || l.scrollWidth > l.clientWidth + 1
    || [...l.querySelectorAll('a, button, input, .kew-m > *, .kew-eq-t > *')].some(x => { const r = x.getBoundingClientRect(); return r.width && r.right > innerWidth; }); });
  const chemins = () => requetes.map(x => x.url.replace(API, ''));

  // ---------- 1 et 2 : place, boutons éteints, adresses ----------
  let { ctx, p, pages } = await ouvrir();
  veut('la ligne 🌐 suit le champ ÉQUIPE EXTÉRIEURE', await p.evaluate(() => { const l = document.getElementById('kewLigne'); return !!(l.previousElementSibling && l.previousElementSibling.querySelector('#infoAway')); }), true);
  veut('la ligne est visible en mode Information 4D, le champ des matchs est fermé', await p.evaluate(() => [document.getElementById('kewLigne').getBoundingClientRect().height > 0, document.getElementById('kewForme').hidden]), [true, true]);
  veut('sans nom : trois boutons éteints, sans adresse', (await etat(p)).map(x => [x.off, x.href]), [[true, null], [true, null], [true, null]]);
  await p.click('[data-kew="a"]'); await p.waitForTimeout(80);
  veut('sans nom : le bouton le dit', await msg(p), 'Saisissez le nom de l’équipe.');
  await p.click('[data-kew="m"]'); await p.waitForTimeout(80);
  veut('sans nom : le face-à-face le dit, le champ reste fermé', [await msg(p), await forme(p)], ['Saisissez les deux équipes.', null]);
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
  veut('compétitions reconnues pour football-data.org', await p.evaluate(() => ['Eredivisie', 'Pays-Bas', 'Championnat des Pays-Bas (Eredivisie)', 'Premier League', 'Championship', 'Championship (Écosse)',
    'Ligue 1', 'Ligue 1 (Sénégal)', 'Liga', 'Liga 2', 'Portugal', 'Championnat du Brésil (Série A)', 'Ligue des champions', 'FIFA simulation', ''].map(c => {
    document.getElementById('infoCompetition').value = c; return kounEquipesWeb.codeCompetition(); })), ['DED', 'DED', 'DED', 'PL', 'ELC', '', 'FL1', '', 'PD', '', 'PPL', 'BSA', 'CL', '', '']);
  veut('noms français face aux noms du fournisseur', await p.evaluate(() => {
    const L = [{ id: 1, name: 'Paris Saint-Germain FC', shortName: 'PSG', tla: 'PSG' }, { id: 2, name: 'Paris FC', shortName: 'Paris FC', tla: 'PFC' }, { id: 3, name: 'Olympique Lyonnais', shortName: 'Lyon', tla: 'OL' },
      { id: 4, name: 'Manchester United FC', shortName: 'Man United', tla: 'MUN' }, { id: 5, name: 'Manchester City FC', shortName: 'Man City', tla: 'MCI' }, { id: 6, name: 'FC Internazionale Milano', shortName: 'Inter', tla: 'INT' },
      { id: 7, name: 'AC Milan', shortName: 'Milan', tla: 'MIL' }, { id: 8, name: 'ADO Den Haag', shortName: 'ADO', tla: 'ADO' }, { id: 9, name: 'SC Freiburg', shortName: 'Freiburg', tla: 'SCF' },
      { id: 10, name: 'Queens Park Rangers FC', shortName: 'QPR', tla: 'QPR' }, { id: 11, name: 'PSV', shortName: 'PSV', tla: 'PSV' }, { id: 12, name: 'FC Bayern München', shortName: 'Bayern', tla: 'FCB' },
      { id: 13, name: 'Stade Rennais FC 1901', shortName: 'Stade Rennais', tla: 'REN' }];
    const r = (n, s) => { const x = kounEquipesWeb.chercher(n, L, s); return x ? (x.equipe ? x.equipe.id : 'ambigu') : null; };
    return [r('Paris FC'), r('PSG'), r('Paris Saint-Germain'), r('Lyon'), r('OL'), r('Manchester United'), r('Man Utd'), r('Manchester'), r('Inter'), r('Inter Milan'), r('Milan'),
      r('ADO La Haye'), r('Fribourg'), r('Queen’s Park', true), r('PSV Eindhoven'), r('Bayern Munich', true), r('Rennes'), r('Celtic')];
  }), [2, 1, 1, 3, 3, 4, 4, 'ambigu', 6, 6, 7, 8, 9, null, 11, 12, 13, null]);
  await ctx.close();

  // ---------- 3 : « Forme » dans un navigateur, dans l'APK, dans une ancienne APK ----------
  ({ ctx, p, pages } = await ouvrir());
  await noms(p, 'Celtic', 'St Johnstone');
  const [onglet] = await Promise.all([ctx.waitForEvent('page'), p.click('[data-kew="a"]')]);
  await onglet.waitForLoadState('domcontentloaded').catch(() => {});
  veut('navigateur : la forme s’ouvre dans un nouvel onglet, la page reste', [onglet.url(), p.url()], [q('Celtic football'), URL_M]);
  await ctx.close();
  ({ ctx, p, pages } = await ouvrir(PONT));
  await noms(p, 'Willem II', 'Feyenoord', 'Eredivisie');
  for (const k of ['a', 'b']) { await p.click('.kew-btns [data-kew="' + k + '"]'); await p.waitForTimeout(60); }
  veut('APK : les deux recherches de forme passent par le pont, sans onglet', [await p.evaluate(() => window.__ouverts || []), pages.length, p.url()],
    [[q('Willem II football Eredivisie'), q('Feyenoord football Eredivisie')], 0, URL_M]);
  await ctx.close();
  ({ ctx, p, pages } = await ouvrir('window.KounApp = { enregistrer: function () {} };'));
  await p.fill('#infoHome', 'Celtic'); await p.click('[data-kew="a"]'); await p.waitForTimeout(80);
  veut('ancienne APK : message, pas de navigation', [/nouvelle version de MILLIONS/.test(await msg(p)), pages.length, p.url()], [true, 0, URL_M]);
  await ctx.close();

  // ---------- 4 : le champ des 5 derniers matchs, dans l'APK (pont KounApp.lireWeb) ----------
  ({ ctx, p, pages } = await ouvrir(PONT));
  await noms(p, 'Willem II', 'Feyenoord', 'Eredivisie');
  requetes.length = 0;
  await face(p);
  let F = await forme(p);
  veut('sans clé : le champ demande la clé, rien n’est lu', [!!F && F.cle, requetes.length, await p.evaluate(() => document.getElementById('kewFormeCorps').textContent.includes('football-data.org'))], [true, 0, true]);
  if (CAP) {
    fs.mkdirSync(CAP, { recursive: true });
    await p.evaluate(() => document.getElementById('kewForme').scrollIntoView({ block: 'center' }));
    await (await p.$('#kewLigne')).screenshot({ path: path.join(CAP, 'equipes-web-cle.png') });
  }
  await p.click('#kewForme [data-kew="i"]'); await p.waitForTimeout(60);
  await p.click('#kewForme [data-kew="g"]'); await p.waitForTimeout(60);
  veut('APK : inscription et recherche Google du match passent par le pont', await p.evaluate(() => (window.__ouverts || []).slice(-2)), [INSCRIPTION, q('Willem II vs Feyenoord')]);
  await p.fill('#kewCle', 'abc'); await p.click('#kewForme [data-kew-act="enregistrer"]'); await p.waitForTimeout(60);
  F = await forme(p);
  veut('clé mal formée : refusée, pas gardée', [F.cle, /ne ressemble pas/.test(F.err.join(' ')), await p.evaluate(() => localStorage.getItem('millions_cle_fd'))], [true, true, null]);
  await p.fill('#kewCle', ' ' + CLE + ' '); await p.click('#kewForme [data-kew-act="enregistrer"]'); await fini(p);
  F = await forme(p);
  veut('clé gardée sur l’appareil', await p.evaluate(() => localStorage.getItem('millions_cle_fd')), CLE);
  veut('demandes : liste de la compétition puis matchs des deux équipes, avec la clé', [requetes.map(x => x.url), requetes.every(x => x.cle === CLE)],
    [[API + 'competitions/DED/teams', urlMatchs(676), urlMatchs(675)], true]);
  const WEB_OK = u => u.startsWith(API) && /^[\x21-\x7e]+$/.test(u) && !/[#\\@]|\.\./.test(u);
  veut('le pont Java accepte ces adresses (même règle que Web.autorisee)', [requetes.every(x => WEB_OK(x.url)), new RegExp('FOOTBALL_DATA = "' + API.replace(/[.]/g, '\\.') + '"').test(WEB)], [true, true]);
  veut('Willem II – Feyenoord : 5 derniers matchs, du plus récent au plus ancien', F, { comp: 'Points pris : Willem II 8/15 · Feyenoord 10/15', av: '', cle: false, err: [], eq: [
    { nom: 'Willem II', forme: 'VDNVN', resume: '2 V · 2 N · 1 D · 8 pts sur 15 · buts 6–6', lignes: ['29/11 | DED | dom. | Ajax | 2–1 | V', '22/11 | DED | ext. | PSV | 0–3 | D',
      '08/11 | DED | dom. | Excelsior | 1–1 | N', '01/11 | DED | ext. | ADO | 2–0 | V', '29/10 | KNVB | dom. | Excelsior | 1–1 tab ✓ | N'], err: '' },
    { nom: 'Feyenoord', forme: 'VVNVD', resume: '3 V · 1 N · 1 D · 10 pts sur 15 · buts 11–5', lignes: ['30/11 | DED | dom. | Excelsior | 4–0 | V', '25/11 | CL | ext. | Celtic | 2–1 | V',
      '22/11 | DED | ext. | Ajax | 2–2 | N', '08/11 | DED | dom. | ADO | 3–1 | V', '04/11 | CL | dom. | Bayern | 0–1 | D'], err: '' }] });
  veut('liste de la compétition gardée (sans les effectifs)', await p.evaluate(() => { const o = JSON.parse(localStorage.getItem('millions_fd_equipes_DED')); return [o.e.length, Object.keys(o.e[0]).sort().join(','), Date.now() - o.t < 60000]; }),
    [6, 'id,name,shortName,tla', true]);
  veut('à 390 px, le champ ouvert ne déborde pas', await deborde(p), false);
  if (CAP) {
    fs.mkdirSync(CAP, { recursive: true });
    await p.evaluate(() => { document.activeElement && document.activeElement.blur && document.activeElement.blur(); document.getElementById('kewForme').scrollIntoView({ block: 'center' }); });
    await (await p.$('#kewLigne')).screenshot({ path: path.join(CAP, 'equipes-web-forme.png') });
  }
  requetes.length = 0; await face(p);
  veut('second clic : rien n’est redemandé (liste et matchs gardés)', [requetes.length, (await forme(p)).eq.map(e => e.forme)], [0, ['VDNVN', 'VVNVD']]);
  await p.click('#kewForme [data-kew-act="fermer"]');
  veut('✕ ferme le champ', await forme(p), null);
  await face(p);
  await p.fill('#infoAway', 'Ajax');
  veut('équipe changée : le champ se ferme', await forme(p), null);
  await noms(p, 'Willem II', 'Feyenoord', 'Eredivisie'); await face(p);
  await p.evaluate(() => { document.getElementById('infoHome').value = 'PSV'; updateInformation4D(); });
  veut('noms posés par la page : le champ se ferme', await forme(p), null);

  // équipe ambiguë ; équipe trouvée avec moins de 5 matchs
  await noms(p, 'Manchester', 'Wolverhampton', 'Premier League'); requetes.length = 0; await face(p);
  F = await forme(p);
  veut('Manchester : plusieurs équipes possibles ; Wolverhampton : 3 matchs trouvés', [F.comp, F.eq.map(e => [e.nom, e.err || e.resume])],
    ['', [['Manchester', 'Plusieurs équipes possibles : Man United, Man City. Précisez le nom.'], ['Wolverhampton', '1 V · 1 N · 1 D · 4 pts sur 9 · buts 3–4 · 3 matchs trouvés']]]);
  veut('demandes : liste PL, matchs de Wolverhampton seulement', chemins(), ['competitions/PL/teams', urlMatchs(76).replace(API, '')]);

  // compétition hors de l'offre gratuite : recherche dans les autres listes, au plus 6 par clic, mots identiques seulement
  await noms(p, 'Celtic', 'St Johnstone', 'Championnat d’Écosse (Premiership)'); requetes.length = 0; await face(p);
  F = await forme(p);
  veut('Écosse, 1er clic : 6 listes lues, recherche incomplète', [chemins(), F.eq.map(e => e.err), /Recherche incomplète : 4 compétitions pas encore lues/.test(F.err.join(' ')), /n’est pas dans l’offre gratuite/.test(F.av)],
    [['ELC', 'PD', 'SA', 'BL1', 'FL1', 'PPL'].map(c => 'competitions/' + c + '/teams'), ['Pas encore trouvée : recherche incomplète.', 'Pas encore trouvée : recherche incomplète.'], true, true]);
  requetes.length = 0; await face(p);
  F = await forme(p);
  veut('Écosse, 2e clic : la suite des listes ; Celtic trouvé (Ligue des champions), St Johnstone introuvable', [chemins(), F.eq.map(e => [e.nom, e.err || e.forme]), F.err],
    [['competitions/BSA/teams', 'competitions/CL/teams', 'competitions/EC/teams', 'competitions/WC/teams', urlMatchs(732).replace(API, '')],
      [['Celtic', 'DD'], ['St Johnstone', 'Équipe introuvable dans les 12 compétitions de l’offre gratuite de football-data.org.']], []]);

  // limite de 10 demandes par minute ; période refusée → saison en cours
  mode = { limite: 340 };
  await noms(p, 'Wolverhampton', 'Southampton', 'Championship'); requetes.length = 0; await face(p);
  F = await forme(p);
  veut('limite atteinte : message pour l’équipe touchée, l’autre affichée', F.eq.map(e => [e.nom, e.err || e.forme]),
    [['Wolverhampton', 'VDN'], ['Southampton', 'Limite de football-data.org atteinte (10 demandes par minute) : réessayez dans 33 s.']]);
  mode = { periode: 1911 };
  await noms(p, 'ADO La Haye', 'Excelsior', 'Pays-Bas'); requetes.length = 0; await face(p);
  F = await forme(p);
  veut('période refusée : nouvelle demande sans dates (saison en cours)', [chemins().filter(c => c.startsWith('teams/1911')), F.eq.map(e => [e.nom, e.forme])],
    [[urlMatchs(1911).replace(API, ''), 'teams/1911/matches?status=FINISHED'], [['ADO', 'VD'], ['Excelsior', 'D']]]);

  // pas de connexion ; clé refusée
  mode = { reseau: true };
  await noms(p, 'PSV', 'Ajax', 'Eredivisie'); await face(p);
  F = await forme(p);
  veut('pas de connexion : message par équipe', F.eq.map(e => e.err), Array(2).fill('Pas de réponse de football-data.org : vérifiez la connexion internet du téléphone. (UnknownHostException : api.football-data.org)'));
  mode = {};
  await p.evaluate(k => localStorage.setItem('millions_cle_fd', k), MAUVAISE);
  await noms(p, 'Paris FC', 'PSG', 'Ligue 1'); await face(p);
  F = await forme(p);
  veut('clé refusée : le champ redemande la clé', [F.cle, F.err], [true, ['Clé refusée par football-data.org : vérifiez-la (⚙ Clé).']]);
  await p.click('#kewForme [data-kew-act="effacer"]');
  veut('« Effacer la clé »', [await p.evaluate(() => localStorage.getItem('millions_cle_fd')), (await forme(p)).err], [null, ['Clé effacée.']]);
  await p.fill('#kewCle', CLE); await p.click('#kewForme [data-kew-act="enregistrer"]'); await fini(p);
  F = await forme(p);
  veut('Paris FC – PSG : les deux équipes de Paris ne sont pas confondues', [F.eq.map(e => [e.nom, e.err]), chemins().slice(-2).map(c => c.split('/')[1]).sort()],
    [[['Paris FC', 'Aucun match terminé trouvé ces derniers mois.'], ['PSG', 'Aucun match terminé trouvé ces derniers mois.']], ['1045', '524']]);
  veut('à 390 px, rien ne déborde', await deborde(p), false);
  // le pont Java (MainActivity.ouvrirWeb) ne passe au navigateur que les adresses que Garde.adresseNavigateur accepte (voir outils/verifier_securite.js)
  const GARDE = fs.readFileSync(path.join(R, 'android/src/com/koun/app/Garde.java'), 'utf8');
  const prefixes = ((GARDE.split('static boolean adresseNavigateur')[1] || '').split('for (')[0] || '').match(/startsWith\("[^"]+"\)/g) || [];
  veut('le pont Java ouvre la recherche Google et le site football-data.org (inscription), rien d’autre',
    [/^\s*if \(!Garde\.adresseNavigateur\(url\)\) return;$/.test((JAVA.split('public void ouvrirWeb')[1] || '').split('\n')[1] || ''), prefixes],
    [true, ['startsWith("https://www.google.com/search?")', 'startsWith("https://www.football-data.org/")']]);
  veut('le pont Java lit football-data.org hors du fil de l’écran', [/public void lireWeb\(final String id, final String url, final String cle\)/.test(JAVA), /Web\.autorisee\(url\)/.test(JAVA), /new Thread/.test(JAVA), /kounReponseWeb/.test(JAVA)], [true, true, true, true]);
  await ctx.close();

  // ---------- 4 bis : ancienne APK ; navigateur (fetch) ----------
  ({ ctx, p, pages } = await ouvrir(['window.KounApp = { enregistrer: function () {} };', AVEC_CLE]));
  await noms(p, 'Willem II', 'Feyenoord', 'Eredivisie'); await face(p);
  veut('ancienne APK : le champ dit d’installer la nouvelle version', (await forme(p)).err, ['Cette version de l’application ne sait pas lire internet : installez la nouvelle version de MILLIONS.']);
  await ctx.close();
  ({ ctx, p, pages } = await ouvrir(AVEC_CLE));
  await noms(p, 'Willem II', 'Feyenoord', 'Eredivisie'); requetes.length = 0; await face(p);
  F = await forme(p);
  veut('navigateur : lecture par fetch, même champ', [requetes.length, requetes.every(x => x.cle === CLE), F.eq.map(e => e.forme), F.comp], [3, true, ['VDNVN', 'VVNVD'], 'Points pris : Willem II 8/15 · Feyenoord 10/15']);
  const [onglet2] = await Promise.all([ctx.waitForEvent('page'), p.click('#kewForme [data-kew="g"]')]);
  veut('navigateur : la recherche Google du match s’ouvre dans un nouvel onglet', onglet2.url(), q('Willem II vs Feyenoord'));
  mode = { refus: true };
  await noms(p, 'PSV', 'Ajax', 'Eredivisie'); await face(p);
  veut('navigateur : réponse refusée par le navigateur → message', (await forme(p)).eq.map(e => /Le navigateur n’a pas pu lire football-data\.org/.test(e.err)), [true, true]);
  mode = {};
  await ctx.close();

  // ---------- permission INTERNET : MILLIONS seulement ----------
  const MAN = fs.readFileSync(path.join(R, 'android/AndroidManifest.xml'), 'utf8'), SCRIPT = fs.readFileSync(path.join(R, 'android/construire_apk.sh'), 'utf8');
  veut('manifeste commun sans permission ; la construction ajoute INTERNET à MILLIONS seulement', [/<uses-permission/.test(MAN), /if \[ "\$APP" = millions \]; then\n\s*sed -i [^\n]*android\.permission\.INTERNET/.test(SCRIPT)], [false, true]);
  let aapt = null; try { aapt = execFileSync('sh', ['-c', 'command -v aapt'], { encoding: 'utf8' }).trim(); } catch (e) {}
  if (aapt) {
    const perms = f => fs.existsSync(f) ? execFileSync(aapt, ['dump', 'permissions', f], { encoding: 'utf8' }).split('\n').filter(l => /uses-permission/.test(l)).map(l => (l.match(/'([^']+)'/) || [])[1]) : null;
    veut('millions.apk : la seule permission est INTERNET', perms(path.join(R, 'android/sortie/millions.apk')), ['android.permission.INTERNET']);
    const k = perms(path.join(R, 'android/sortie/koun.apk'));
    if (k) veut('koun.apk : aucune permission', k, []);
  }

  await b.close();
  if (erreurs.length) { console.log('  erreurs de page :'); erreurs.slice(0, 5).forEach(e => console.log('   · ' + e)); }
  console.log('ÉQUIPES SUR LE WEB : écarts : ' + ecarts + ' · erreurs de page : ' + erreurs.length);
  process.exit(ecarts || erreurs.length ? 1 : 0);
})();
