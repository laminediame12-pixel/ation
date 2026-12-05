// Contrôle de l'onglet « ◷ STATISTIQUES » de MILLIONS (millions/1.html : jeu de simulation de paris en jetons fictifs, propriétaire, 2026-12-05).
//   1. Lectures du coupon = lignes du verdict de koun.html, thème par thème (les matchs joués et des thèmes de l'archive), mêmes équipes :
//      victoire, deux marquent, R1 et R7 marquent, buts, 1re et 2e mi-temps, rouge, penalty (affichage = moteur, S10).
//   2. Rejeu = moteur : 1N2 et « deux marquent » justes sur les matchs joués (S13), comptés ici avec moteur4/moteur.js ; solde, rendement, cote
//      de rentabilité ; lot « après » ; avertissement d'honnêteté.
//   3. Coupon : les ★ et ≈ sont celles du moteur, aucune ★ sur un thème non validé (FI-5) ; cotes, simple et combiné, mise, solde ; validation →
//      carnet ; règlement par le score de l'archive, par la mi-temps des matchs joués, par un résultat inscrit dans le carnet ; retrait ; le carnet
//      survit au rechargement ; remise à zéro.
//   4. À 390 px, rien ne déborde, dans aucun onglet ; aucune erreur de page.
// Usage : node outils/verifier_millions_statistiques.js [dossier où écrire les captures]
const path = require('path'), fs = require('fs'), { chromium } = require('playwright'), M = require('../moteur4/moteur.js'), C = require('./corpus.js');
const R = path.join(__dirname, '..'), CAP = process.argv[2] || null, URL_M = 'file://' + R + '/millions/1.html';
let ecarts = 0; const veut = (quoi, a, b) => { const ok = JSON.stringify(a) === JSON.stringify(b); if (!ok) { ecarts++; console.log('  ✖ ' + quoi + ' : ' + JSON.stringify(a) + ' au lieu de ' + JSON.stringify(b)); } return ok; };
const res = s => s[0] > s[1] ? '1' : s[0] < s[1] ? '2' : 'N', esp = t => String(t || '').replace(/\s+/g, ' ').trim();
(async () => {
  const b = await chromium.launch(), erreurs = [];
  const suivre = (pg, nom) => { pg.on('pageerror', e => erreurs.push(nom + ' : ' + e.message)); pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_|net::/.test(m.text())) erreurs.push(nom + ' console : ' + m.text()); }); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(); suivre(p, 'millions');
  const ouvrirPage = async () => { await p.goto(URL_M, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => typeof run === 'function' && window.KOUN4 && window.kounStatistiques && window.KOUN_ARC, null, { timeout: 30000 }); };
  await ouvrirPage();
  await p.evaluate(() => { ['millions_paris', 'millions_paris_coupon', 'millions_paris_cotes', 'millions_paris_resultats', 'millions_stats_onglet'].forEach(k => { try { localStorage.removeItem(k); } catch (e) {} }); });
  await ouvrirPage();
  const charger = (t, e1, e2, date, comp) => p.evaluate(([t, e1, e2, date, comp]) => {
    const noms = t.split('-').map(n => KOUN_NOYAU.nom(+n)); if (typeof setControlMode === 'function') setControlMode('mothers'); fill(noms);
    const ch = { infoHome: e1, infoAway: e2, infoDate: date, infoTime: '', infoCompetition: comp, infoIntent: '' }; Object.keys(ch).forEach(id => { const e = document.getElementById(id); if (e) e.value = ch[id]; });
    if (typeof updateInformation4D === 'function') updateInformation4D(); run({ mothersOverride: noms });
  }, [t, e1, e2, date, comp]).then(() => p.waitForTimeout(250));
  const onglet = async o => { await p.click('[data-onglet="' + o + '"]'); await p.waitForTimeout(80); };
  const solde = () => p.evaluate(() => document.getElementById('kstSolde').textContent.replace(/\s+/g, ' ').trim());
  const deborde = () => p.evaluate(() => { const pn = document.getElementById('statsPanel'); return document.documentElement.scrollWidth > innerWidth + 1 || pn.scrollWidth > pn.clientWidth + 1; });
  const capture = async nom => { if (!CAP) return; fs.mkdirSync(CAP, { recursive: true });
    await p.addStyleTag({ content: '#statsPanel.open{max-height:none!important;position:absolute!important;overflow:visible!important}#statsPanel .archive-head{position:static!important}' }); const e = await p.$('#statsPanel'); await e.screenshot({ path: path.join(CAP, nom + '.png') });
    await p.evaluate(() => { const s = [...document.querySelectorAll('style')].pop(); if (s && /max-height:none!important/.test(s.textContent)) s.remove(); }); };

  // ---------- 1. lectures du coupon = lignes du verdict de koun.html ----------
  const joues = [...new Set(C.matchs().map(x => x.m.join('-')))], arc = await p.evaluate(() => [...new Set([].concat(...window.KOUN_ARC.map(l => l.m.map(x => x[4]))))]);
  const themes = [...new Set(joues.concat(arc.filter((t, i) => i % 5 === 0)))];
  const kp = await b.newPage({ viewport: { width: 1280, height: 900 } }); suivre(kp, 'koun');
  await kp.goto('file://' + R + '/koun.html?theme=7-6-6-15&e1=Alpha&e2=Beta', { waitUntil: 'load' });
  const lk = await kp.evaluate(ts => { const o = {}, sel = [...document.querySelectorAll('#meres select')], t = id => (document.getElementById(id) || {}).textContent || '';
    ts.forEach(th => { th.split('-').forEach((v, i) => { sel[i].value = v; }); sel[0].dispatchEvent(new Event('change', { bubbles: true }));
      o[th] = { v: t('vVt'), b: t('vBt'), m1: t('vM1t'), m7: t('vM7t'), buts: t('vTt'), r: t('vRt'), s: t('v2t'), rouge: t('vRt2'), pen: t('vPt') }; }); return o; }, themes);
  await kp.close();
  const lm = await p.evaluate(ts => { const o = {}; ts.forEach(th => { const L = kounStatistiques.lectures(th.split('-').map(Number), 'Alpha', 'Beta');
    o[th] = { v: L['1n2'].tag, b: L.bts.tag, m1: L.m1.tag, m7: L.m7.tag, buts: L.buts, r: L.mt1.tag, s: L.mt2r1.tag, rouge: L.rouge.tag, pen: L.pen.tag }; }); return o; }, themes);
  let diff = 0; themes.forEach(th => { if (JSON.stringify(lm[th]) !== JSON.stringify(lk[th])) { diff++; if (diff <= 4) console.log('  · ' + th + ' : coupon ' + JSON.stringify(lm[th]) + ' / koun.html ' + JSON.stringify(lk[th])); } });
  veut('lectures du coupon = lignes du verdict de koun.html (' + themes.length + ' thèmes)', diff, 0);

  // ---------- 2. rejeu = moteur ----------
  const ms = C.matchs(); let ok1 = 0, okB = 0; const apres = ms.filter(x => x.lot === 'apres').length;
  ms.forEach(x => { const L = M.lire(x.m); if (M.verdict(L).decision.resultat === res(x.sc)) ok1++; if (M.hierarchie(L).deux.oui === (x.sc[0] > 0 && x.sc[1] > 0)) okB++; });
  await p.click('#statsNav'); await p.waitForFunction(() => window.kounStatistiques.bilan(), null, { timeout: 60000 });
  veut('le panneau STATISTIQUES s’ouvre', await p.evaluate(() => document.getElementById('statsPanel').classList.contains('open')), true);
  await onglet('rejeu');
  const kpis = () => p.evaluate(() => [...document.querySelectorAll('#statsCorps .kst-kpi')].map(k => k.querySelector('b').textContent.replace(/\s+/g, ' ')));
  const n = ms.length, attendu = (ok, cote) => { const fin = 10000 + ok * 100 * (cote - 1) - (n - ok) * 100, fr = v => Math.round(Math.abs(v)).toLocaleString('fr-FR').replace(/\s/g, ' '); return [ok + '/' + n, fr(fin), ((fin - 10000) / (100 * n) * 100 > 0 ? '+' : '') + (100 * (fin - 10000) / (100 * n)).toFixed(1).replace('.', ',') + ' %', (Math.floor(100 * n / ok + 1e-9) / 100 + 0.01).toFixed(2).replace('.', ',')]; };
  veut('rejeu 1N2 à la cote 1,80 (verdicts justes, solde, rendement, cote de rentabilité)', await kpis(), attendu(ok1, 1.8));
  const soldeA = async c => { await p.fill('[data-rj="cote"]', c); await p.press('[data-rj="cote"]', 'Enter'); await p.waitForTimeout(80); return +(await kpis())[1].replace(/−/g, '-').replace(/[^\d-]/g, ''); };
  const seuil = (await kpis())[3], sous = (Math.round(100 * parseFloat(seuil.replace(',', '.'))) - 1) / 100;
  veut('rejeu : à la cote « rentable » (' + seuil + '), le solde gagne ; à ' + String(sous).replace('.', ',') + ', il ne gagne pas', [await soldeA(seuil) > 10000, await soldeA(String(sous).replace('.', ',')) > 10000], [true, false]);
  await p.fill('[data-rj="cote"]', '2'); await p.press('[data-rj="cote"]', 'Enter'); await p.waitForTimeout(80);
  veut('rejeu 1N2 à la cote 2,00', await kpis(), attendu(ok1, 2));
  await p.selectOption('[data-rj="marche"]', 'bts'); await p.waitForTimeout(80);
  veut('rejeu « deux marquent » à la cote 2,00', await kpis(), attendu(okB, 2));
  veut('rejeu : la courbe a un point par match', await p.evaluate(() => document.querySelector('#kstChart polyline').getAttribute('points').trim().split(/\s+/).length), n + 1);
  await p.selectOption('[data-rj="marche"]', '1n2'); await p.selectOption('[data-rj="lot"]', 'apres'); await p.waitForTimeout(80);
  veut('rejeu : lot « après »', await p.evaluate(() => /Aucun match joué avec ces filtres/.test(document.getElementById('statsCorps').textContent)), apres === 0);
  await p.selectOption('[data-rj="lot"]', ''); await p.fill('[data-rj="cote"]', '1,8'); await p.press('[data-rj="cote"]', 'Enter'); await p.waitForTimeout(80);
  veut('rejeu : avertissement « optimiste »', await p.evaluate(() => /réglées sur ces matchs joués : ce rendement est optimiste/.test(document.getElementById('statsCorps').textContent)), true);
  const box = await p.$eval('#kstChart svg', s => { const r = s.getBoundingClientRect(); return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 }; }); await p.mouse.move(box.x, box.y);
  veut('rejeu : l’infobulle de la courbe montre un match', await p.evaluate(() => { const t = document.getElementById('kstTip'); return t.style.display === 'block' && /score \d+-\d+ [✓✗]/.test(t.textContent); }), true);
  veut('rejeu : rien ne déborde à 390 px', await deborde(), false);
  await p.mouse.move(5, 5); await capture('statistiques-rejeu');

  // ---------- 3. coupon ----------
  await onglet('coupon');
  await charger('8-9-2-6', 'Tottenham', 'Arsenal', '2026-12-06', 'Premier League');
  const fiTot = await p.evaluate(() => !!(window.MILLIONS.last.integrity && window.MILLIONS.last.integrity.ok));
  const etoiles = async () => { const out = { star: [], approx: [] }; for (const g of ['p', 'b', 'm', 'i']) { await p.click('[data-groupe="' + g + '"]'); await p.waitForTimeout(40);
    const e = await p.evaluate(() => ({ star: [...document.querySelectorAll('.kst-o')].filter(o => o.querySelector('.kst-st:not(.faible)')).map(o => o.dataset.sel), approx: [...document.querySelectorAll('.kst-o')].filter(o => o.querySelector('.kst-st.faible')).map(o => o.dataset.sel) }));
    out.star.push(...e.star); out.approx.push(...e.approx); } await p.click('[data-groupe="p"]'); return out; };
  const attendues = (t, e1, e2) => p.evaluate(([t, e1, e2]) => { const L = kounStatistiques.lectures(t.split('-').map(Number), e1, e2), o = { star: [], approx: [] };
    ['1n2', 'dc', 'bts', 'm1', 'm7', 'ou15', 'ou25', 'ou35', 'mt1', 'mt1r1', 'mt1r7', 'mt2r1', 'mt2r7', 'rouge', 'pen'].forEach(k => { const x = L[k] || {}; if (x.star) o.star.push(k + ':' + x.star); if (x.approx) o.approx.push(k + ':' + x.approx); }); return o; }, [t, e1, e2]);
  const et = await etoiles(), att = await attendues('8-9-2-6', 'Tottenham', 'Arsenal');
  veut('coupon Tottenham – Arsenal : ★ et ≈ = lectures du moteur' + (fiTot ? '' : ' (thème non validé : aucune)'), et, fiTot ? att : { star: [], approx: [] });
  veut('coupon : ligne de Koun', await p.evaluate(() => /Victoire Tottenham/.test(document.getElementById('kstKoun').textContent)), fiTot);
  await p.click('[data-sel="1n2:1"]'); await p.click('[data-sel="bts:oui"]'); await p.click('[data-mode="combine"]');
  await p.fill('[data-jcote="0"]', '3,40'); await p.fill('[data-jcote="1"]', '1,65'); await p.fill('#kstMise', '100');
  veut('coupon combiné : cote totale, mise, gain possible', await p.evaluate(() => [...document.querySelectorAll('#kstTot b')].map(x => x.textContent.replace(/\s/g, ' '))), ['5,61', '100', '561']);
  veut('coupon : la cote saisie s’affiche sur l’issue', await p.evaluate(() => document.querySelector('[data-sel="1n2:1"] .v').textContent), '3,40');
  await p.click('#kstValider'); await p.waitForTimeout(60);
  veut('coupon validé : solde', await solde(), 'Solde 9 900 jetons');
  veut('coupon validé : message', await p.evaluate(() => /1 pari ajouté au carnet/.test(document.getElementById('statsCorps').textContent)), true);
  await capture('statistiques-coupon-vide');
  // coupon simple : deux paris de 50
  await p.click('[data-sel="1n2:N"]'); await p.click('[data-groupe="i"]'); await p.click('[data-sel="pen:non"]'); await p.click('[data-mode="simple"]');
  await p.fill('[data-jcote="0"]', '3,5'); await p.fill('[data-jcote="1"]', '1,38'); await p.fill('#kstMise', '50');
  veut('coupon simple : nombre de paris, mise totale, gain possible', await p.evaluate(() => [...document.querySelectorAll('#kstTot b')].map(x => x.textContent.replace(/\s/g, ' '))), ['2', '100', '244']);
  await p.click('[data-groupe="p"]'); await p.click('[data-cotes="1"]'); await p.waitForTimeout(40);
  veut('saisie des cotes sur les issues : la cote du coupon y est', await p.evaluate(() => (document.querySelector('[data-cote="1n2:N"]') || {}).value), '3,50');
  await p.click('[data-cotes="1"]'); veut('coupon simple : rien ne déborde à 390 px', await deborde(), false);
  await capture('statistiques-coupon');
  await p.click('#kstValider'); await p.waitForTimeout(60);
  veut('coupon simple validé : solde', await solde(), 'Solde 9 800 jetons');
  // match joué : règlement par l'archive (score) et par les matchs joués (mi-temps)
  await charger('9-1-11-11', 'Deportivo', 'Barcelona', '2026-11-29', 'Liga');
  await p.click('[data-sel="1n2:2"]'); await p.click('[data-groupe="m"]'); await p.click('[data-sel="mt1:oui"]'); await p.click('[data-mode="simple"]');
  await p.fill('[data-jcote="0"]', '1,5'); await p.fill('[data-jcote="1"]', '1,3'); await p.fill('#kstMise', '100'); await p.click('#kstValider'); await p.waitForTimeout(60);
  // match hors archive : résultat inscrit dans le carnet, puis un pari retiré
  await charger('9-1-11-11', 'Teungueth FC', 'Jaraaf', '2026-12-07', 'Ligue 1 (Sénégal)');
  await p.click('[data-groupe="p"]'); await p.click('[data-sel="1n2:2"]'); await p.fill('[data-jcote="0"]', '2,10'); await p.fill('#kstMise', '100'); await p.click('#kstValider'); await p.waitForTimeout(60);
  await p.click('[data-sel="bts:oui"]'); await p.fill('[data-jcote="0"]', '1,9'); await p.fill('#kstMise', '100'); await p.click('#kstValider'); await p.waitForTimeout(60);
  await onglet('carnet');
  const etat = () => p.evaluate(() => window.kounStatistiques.carnet().paris.map(x => [x.jambes.map(j => j.match.e1 + '|' + j.k + ':' + j.is).join('+'), x.etat]));
  veut('carnet : règlement par l’archive et les matchs joués', await etat(), [['Teungueth FC|bts:oui', 'attente'], ['Teungueth FC|1n2:2', 'attente'], ['Deportivo|1n2:2', 'gagne'], ['Deportivo|mt1:oui', 'gagne'],
    ['Tottenham|1n2:N', 'attente'], ['Tottenham|pen:non', 'attente'], ['Tottenham|1n2:1+Tottenham|bts:oui', 'attente']]);
  const ids = await p.evaluate(() => window.kounStatistiques.carnet().paris.map(x => x.id));
  await p.click('[data-rembourser="' + ids[0] + '"]'); await p.waitForTimeout(40);
  await p.click('[data-inscrire="' + ids[1] + '"]'); await p.waitForTimeout(40);
  await p.fill('.kst-form [data-f="s1"]', '0'); await p.fill('.kst-form [data-f="s2"]', '2'); await p.click('.kst-form [data-enregistrer]'); await p.waitForTimeout(60);
  veut('carnet : retrait et résultat inscrit', (await etat()).slice(0, 2), [['Teungueth FC|bts:oui', 'rembourse'], ['Teungueth FC|1n2:2', 'gagne']]);
  // solde : 10 000 − 100 − 100 − 200 (+150 +130) − 100 (+210) − 100 (rendu +100)
  veut('carnet : solde', await solde(), 'Solde 9 990 jetons');
  veut('carnet : bilan des paris réglés', await p.evaluate(() => [...document.querySelectorAll('#statsCorps .kst-kpi b')].slice(0, 3).map(x => x.textContent.replace(/\s/g, ' '))), ['300', '490', '+190']);
  veut('carnet : rien ne déborde à 390 px', await deborde(), false);
  await capture('statistiques-carnet');
  // rechargement : le carnet reste
  await ouvrirPage(); await p.click('#statsNav'); await p.waitForTimeout(80);
  veut('carnet gardé après rechargement (onglet, paris, solde)', [await p.evaluate(() => document.querySelector('#statsCorps [data-onglet].on').dataset.onglet), (await etat()).length, await solde()], ['carnet', 7, 'Solde 9 990 jetons']);
  // thème non validé : aucune ★
  const nv = await p.evaluate(() => { const d = new Date('2026-12-07T12:00:00Z').getUTCDay(); for (let a = 1; a <= 16; a++) for (let c = 1; c <= 16; c++) { const m = [a, c, 3, 5]; if (!KOUN4.fiabilite(KOUN4.lire(m), d).valide) return [null, null, 'Alpha', 'Beta', m.join('-')]; } return null; });
  veut('un thème non validé par FI-5 existe pour le contrôle', !!nv, true);
  if (nv) { await onglet('coupon'); await charger(nv[4], 'Alpha', 'Beta', '2026-12-07', 'Liga');
    const okNv = await p.evaluate(() => !!(window.MILLIONS.last.integrity && window.MILLIONS.last.integrity.ok));
    veut('thème non validé (' + nv[4] + ') : la page ne le valide pas', okNv, false);
    veut('thème non validé : aucune ★ ni ≈ dans le coupon', await etoiles(), { star: [], approx: [] });
    veut('thème non validé : le coupon le dit', await p.evaluate(() => /non validé par Koun/.test(document.getElementById('kstKoun').textContent)), true); }
  // remise à zéro
  await onglet('carnet'); await p.click('[data-raz="1"]'); await p.click('[data-raz="1"]'); await p.waitForTimeout(40);
  veut('remise à zéro', [(await etat()).length, await solde()], [0, 'Solde 10 000 jetons']);
  await p.click('#statsClose'); veut('FERMER ferme le panneau', await p.evaluate(() => document.getElementById('statsPanel').classList.contains('open')), false);
  await b.close();
  console.log('STATISTIQUES : ' + themes.length + ' thèmes lus comme koun.html · rejeu 1N2 ' + ok1 + '/' + n + ', deux marquent ' + okB + '/' + n + ' · écarts : ' + ecarts + ' · erreurs de page : ' + (erreurs.length ? erreurs.join(' / ') : 0));
  process.exit(ecarts || erreurs.length ? 1 : 0);
})();
