// Contrôle de l'archive dans la page MILLIONS (millions/1.html : onglet « ARCHIVE KOUN » du panneau ▤ ARCHIVES, recopié par outils/archive_koun.js).
//   · l'archive de la page MILLIONS est celle de koun.html : mêmes lots, mêmes matchs dans le même ordre, mêmes scores ;
//   · chaque lot affiche toutes ses lignes, avec le score connu ; les filtres date, championnat et équipe ne gardent que les bons matchs ;
//   · « ▶ CHARGER » sur chacune des lignes : mères = figures du thème, équipes, date et championnat dans les champs de la page ; verdict Koun de la page
//     = moteur Koun calculé ici (FI-5 avec le jour de la date) ; validation de la page (validation Koun) = FI-5 du moteur, panneau VALIDATION DU THÈME
//     et ligne du compte d'accord ; case VERDICT FINAL ; étiquette « ✗ THÈME NON VALIDÉ » présente seulement quand la page refuse le thème ;
//   · saisie d'un score : erreur sur un score mal écrit, enregistrement gardé après rechargement, export JSON (même format que koun.html), effacement ;
//   · « ⬇ IMAGE » sur chaque ligne (2026-12-11) : lecture du thème par l'image (verdict, FI-5) = moteur Koun pour chaque match de l'archive ; fichier
//     PNG 1080 × 1350 téléchargé sous son nom ; textes dessinés = attendus (équipes, score saisi avec penalty et rouge, sinon score de l'archive, ou
//     « score non saisi » ; 16 maisons, R1 et R7 ; verdict, FI-5, mères) pour un score saisi, un match joué de l'archive et un match sans score ;
//   · onglet « SAUVEGARDÉS » : la liste des thèmes sauvegardés de la page revient, et l'onglet choisi est retrouvé à la réouverture ;
//   · de 320 à 1920 px : le panneau commence sous la barre du haut, tient dans l'écran et ne défile pas en largeur.
// Aucune erreur de page n'est admise. Usage : node outils/verifier_millions_archive.js [--captures=dossier]
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const R = path.join(__dirname, '..'), N = require('../moteur3/noyau.js'), M = require('../moteur4/moteur.js'), FIG = N.FIGURES.map(f => f[0]);
const CAPT = (process.argv.find(a => a.startsWith('--captures=')) || '').slice(11);
// l'archive de koun.html (bloc ARCHIVE, var ARC=…) : la référence
const K = fs.readFileSync(path.join(R, 'koun.html'), 'utf8'), i0 = K.indexOf('var ARC=', K.indexOf('<!--ARCHIVE-->')) + 8;
let j0 = i0; for (let p = 0; j0 < K.length; j0++) { const c = K[j0]; if (c === '[' || c === '{') p++; else if (c === ']' || c === '}') { p--; if (!p) { j0++; break; } } }
const ARC = JSON.parse(K.slice(i0, j0)), cle = x => x.slice(0, 5).join('|'), jourDe = d => new Date(d + 'T12:00:00Z').getUTCDay();
// l'image du thème attendue (millions/image-koun.js) : les textes dessinés, dans l'ordre, calculés ici avec le moteur Koun
const JOURS_L = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
function lectureImage(x) {
  const t = x[4].split('-').map(Number), L = M.lire(t), V = M.verdict(L).decision, fi = M.fiabilite(L, jourDe(x[0]));
  const q = [V.force === 'nette' ? 'nette' : null, V.appuyee ? 'appuyée' : null, V.assuree ? 'assurée' : null].filter(Boolean);
  return { L, t, res: V.resultat, valide: !!fi.valide, verdict: V.resultat === 'N' ? 'égalité' : 'victoire de ' + (V.resultat === '1' ? x[2] : x[3]) + (q.length ? ' (' + q.join(', ') + ')' : '') };
}
function textesImage(x, score, pen, rouge, source) {
  const T = lectureImage(x), sc = /^(\d+)-(\d+)$/.exec(score || ''), inc = [pen && pen !== '?' ? 'penalty : ' + pen : null, rouge && rouge !== '?' ? 'rouge : ' + rouge : null].filter(Boolean);
  const lab = !sc ? 'Score non saisi' : source === 'archive' ? 'Score de l’archive' : 'Score saisi', o = [];
  o.push(x[1] + ' · ' + JOURS_L[jourDe(x[0])] + ' ' + x[0].slice(8) + '/' + x[0].slice(5, 7) + '/' + x[0].slice(0, 4), sc ? sc[1] + ' – ' + sc[2] : '– : –', x[2], x[3], 'R1 · domicile', 'R7 · extérieur',
    sc && inc.length ? lab + ' · ' + inc.join(' · ') : lab);
  for (let h = 1; h <= 16; h++) { o.push('M' + h); if (h === T.L.R1.maison) o.push('R1'); else if (h === T.L.R7.maison) o.push('R7'); o.push(FIG[T.L.theme.bases[h] - 1]); }
  o.push('Verdict Koun : ' + T.res + ' · ' + T.verdict, T.valide ? '✓ thème validé (FI-5)' : '✗ thème non validé (FI-5)', 'Mères : ' + T.t.map(n => FIG[n - 1]).join(' · '), 'MILLIONS · moteur Koun');
  return o;
}
const nomImage = (x, score) => ['koun-theme', x[0], ...[x[2], x[3]].map(e => e.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')),
  score ? score : null].filter(Boolean).join('-') + '.png';
const URL_PAGE = 'file://' + path.join(R, 'millions/1.html');

(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ acceptDownloads: true, viewport: { width: 1280, height: 900 } }), p = await ctx.newPage(), erreurs = [], ecarts = [];
  const suivre = pg => { pg.on('pageerror', e => erreurs.push('pageerror : ' + e.message)); pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_|net::/.test(m.text())) erreurs.push('console : ' + m.text()); }); };
  suivre(p);
  const ouvrir = async pg => { await pg.goto(URL_PAGE, { waitUntil: 'domcontentloaded' }); await pg.waitForFunction(() => typeof run === 'function' && window.KOUN4 && window.KOUN_ARC && document.getElementById('kaL'), null, { timeout: 30000 }); };
  const panneau = async pg => { if (!(await pg.evaluate(() => document.getElementById('archivePanel').classList.contains('open')))) await pg.click('#archivesNav'); };
  await ouvrir(p);

  // 1. mêmes données que koun.html
  const donnees = await p.evaluate(() => window.KOUN_ARC);
  if (JSON.stringify(donnees) !== JSON.stringify(ARC)) ecarts.push('les données de l’archive MILLIONS ne sont pas celles de koun.html');

  // 2. chaque lot, sans filtre : toutes les lignes, dans l'ordre, avec leur score ; puis chaque ligne chargée dans la page
  await p.evaluate(() => { try { localStorage.removeItem('koun_archive_scores'); localStorage.removeItem('millions_archive_onglet'); } catch (e) {} });
  await ouvrir(p); await panneau(p);
  const st = { lignes: 0, valides: 0, nonValides: 0, scores: 0, fiValides: 0 };
  for (let l = 0; l < ARC.length; l++) {
    await panneau(p); await p.selectOption('#kaLot', String(l)); await p.selectOption('#kaDate', ''); await p.selectOption('#kaChamp', ''); await p.fill('#kaQ', '');
    const lignes = await p.evaluate(() => [...document.querySelectorAll('#kaL .ka-ligne')].map(r => ({ k: r.getAttribute('data-k'), sc: (r.querySelector('.ka-score') || {}).textContent || null,
      ok: !!r.querySelector('.ka-ok'), non: !!r.querySelector('.ka-non'), img: [...r.querySelectorAll('[data-image]')].map(b => b.textContent) })));
    const att = ARC[l].m, compte = await p.evaluate(() => document.getElementById('kaN').textContent);
    if (lignes.length !== att.length) ecarts.push('lot ' + ARC[l].lot + ' : ' + lignes.length + ' lignes affichées, ' + att.length + ' attendues');
    att.forEach((x, i) => { const q = lignes[i] || {}; if (q.k !== cle(x)) ecarts.push('lot ' + ARC[l].lot + ' ligne ' + (i + 1) + ' : ' + q.k + ' au lieu de ' + cle(x));
      if (JSON.stringify(q.img) !== JSON.stringify(['⬇ IMAGE'])) ecarts.push(cle(x) + ' : bouton de l’image ' + JSON.stringify(q.img));
      if ((q.sc || null) !== (x[5] || null)) ecarts.push(cle(x) + ' : score affiché ' + q.sc + ', archive ' + x[5]); if (x[5]) st.scores++; });
    const charges = await p.evaluate(() => [...document.querySelectorAll('#kaL .ka-ligne')].map(r => {
      r.querySelector('[data-charger]').click();
      const z = window.MILLIONS.last, g = id => document.getElementById(id), v = id => (g(id) || {}).value;
      return { k: r.getAttribute('data-k'), tagOk: !!r.querySelector('.ka-ok'), tagNon: !!r.querySelector('.ka-non'), meres: [...document.querySelectorAll('#visibleMotherInputs select')].map(s => s.value),
        m: [1, 2, 3, 4].map(i => v('m' + i)), home: v('infoHome'), away: v('infoAway'), date: v('infoDate'), comp: v('infoCompetition'), nomR1: g('homeName').textContent, nomR7: g('awayName').textContent,
        ok: !!(z && z.integrity && z.integrity.ok), koun: z && z.e4 && z.e4.koun && z.e4.koun.resultat, fi: z && z.e4 && z.e4.koun && z.e4.koun.fiabilite, v1n2: g('v1n2').textContent.trim(),
        panneau: (g('kounVerdictPanel').innerText || '').split('\n')[0], statut: g('controlStatus').textContent, ouvert: g('archivePanel').classList.contains('open'),
        validation: (g('axesUI').querySelector('.kv-f') || {}).textContent || null, haut: g('topThemeStatus').textContent };
    }));
    charges.forEach((q, i) => {
      const x = att[i], t = x[4].split('-').map(Number), L = M.lire(t), V = M.verdict(L).decision.resultat, fi = M.fiabilite(L, jourDe(x[0])), noms = t.map(n => FIG[n - 1]), nom = cle(x);
      st.lignes++; if (q.ok) st.valides++; else st.nonValides++; if (fi.valide) st.fiValides++;
      if (q.ok !== fi.valide) ecarts.push(nom + ' : validation de la page ' + (q.ok ? 'validé' : 'non validé') + ', FI-5 du moteur ' + (fi.valide ? 'valide' : 'non valide'));
      const vt = q.ok ? '✓ THÈME VALIDÉ' : '✗ THÈME NON VALIDÉ';
      if (q.validation !== vt || q.haut !== vt) ecarts.push(nom + ' : panneau de validation « ' + q.validation + ' », statut du haut « ' + q.haut + ' », attendu « ' + vt + ' »');
      if (q.meres.join() !== noms.join() || q.m.join() !== noms.join()) ecarts.push(nom + ' : mères ' + q.meres.join(' · ') + ', attendu ' + noms.join(' · '));
      if (q.home !== x[2] || q.away !== x[3] || q.date !== x[0] || q.comp !== x[1]) ecarts.push(nom + ' : champs ' + [q.home, q.away, q.date, q.comp].join(' | '));
      if (q.nomR1 !== x[2] || q.nomR7 !== x[3]) ecarts.push(nom + ' : équipes affichées ' + q.nomR1 + ' – ' + q.nomR7);
      if (q.koun !== V) ecarts.push(nom + ' : verdict Koun de la page ' + q.koun + ', moteur ' + V);
      if (!q.fi || q.fi.niveau !== fi.niveau || q.fi.total !== fi.total) ecarts.push(nom + ' : FI-5 de la page ' + JSON.stringify(q.fi) + ', moteur ' + JSON.stringify(fi));
      if (q.ok && q.v1n2 !== V) ecarts.push(nom + ' : case VERDICT FINAL « ' + q.v1n2 + ' », moteur ' + V);
      if (!q.ok && q.v1n2 !== 'THÈME NON VALIDÉ') ecarts.push(nom + ' : thème non validé mais la case affiche « ' + q.v1n2 + ' »');
      if (!q.panneau.startsWith(V)) ecarts.push(nom + ' : panneau Koun « ' + q.panneau + ' », moteur ' + V);
      if (q.tagOk || q.tagNon === q.ok) ecarts.push(nom + ' : étiquette de validation ' + (q.tagOk ? '✓' : q.tagNon ? '✗' : 'absente') + ', page ' + (q.ok ? 'validé' : 'non validé'));
      if (q.statut.indexOf('Match de l’archive chargé : ' + x[2] + ' – ' + x[3]) !== 0) ecarts.push(nom + ' : statut « ' + q.statut.slice(0, 90) + ' »');
      if (q.ouvert) ecarts.push(nom + ' : le panneau reste ouvert après le chargement');
    });
    const nv = charges.filter(q => q.ok).length, ligneCompte = nv + ' thème' + (nv > 1 ? 's' : '') + ' validé' + (nv > 1 ? 's' : '') + ' par la page (validation Koun, figure du jour comprise)';
    if (compte.indexOf(' · ' + ligneCompte + ' · ') < 0) ecarts.push('lot ' + ARC[l].lot + ' : ligne du compte « ' + compte + ' », attendu « ' + ligneCompte + ' »');
  }
  // la dernière ligne chargée est surlignée à la réouverture
  await panneau(p);
  const surligne = await p.evaluate(() => [...document.querySelectorAll('#kaL .ka-ligne.on')].map(r => r.getAttribute('data-k')));
  const der = ARC[ARC.length - 1].m[ARC[ARC.length - 1].m.length - 1];
  if (surligne.length !== 1 || surligne[0] !== cle(der)) ecarts.push('ligne surlignée après chargement : ' + JSON.stringify(surligne) + ', attendu ' + cle(der));

  // l'image du thème lit le moteur comme la page : verdict et FI-5 de chaque match de l'archive
  const lus = await p.evaluate(() => window.KOUN_ARC.map(l => l.m.map(x => { const T = window.KOUN_IMAGE.lecture({ meres: x[4].split('-').map(Number), date: x[0], equipe1: x[2], equipe2: x[3] });
    return [T.res, T.valide, T.verdict]; })));
  let nImg = 0;
  ARC.forEach((l, a) => l.m.forEach((x, i) => { const T = lectureImage(x), z = (lus[a] || [])[i] || []; nImg++;
    if (JSON.stringify(z) !== JSON.stringify([T.res, T.valide, T.verdict])) ecarts.push(cle(x) + ' : image ' + JSON.stringify(z) + ', moteur ' + JSON.stringify([T.res, T.valide, T.verdict])); }));
  // espion de l'image : données reçues par KOUN_IMAGE.canvas et textes dessinés ; le fichier téléchargé est lu ici
  const imageDe = async sel => {
    await p.evaluate(() => { window.__img = { d: null, t: [] }; if (window.__imgEspion) return; window.__imgEspion = 1;
      const c0 = window.KOUN_IMAGE.canvas; window.KOUN_IMAGE.canvas = d => { window.__img.d = JSON.parse(JSON.stringify(d)); window.__img.t = []; return c0(d); };
      const f0 = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (t) { window.__img.t.push(String(t)); return f0.apply(this, arguments); }; });
    const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 15000 }), p.click(sel + ' [data-image]')]);
    const o = fs.readFileSync(await dl.path()), z = await p.evaluate(() => window.__img);
    return { nom: dl.suggestedFilename(), png: o.slice(0, 8).toString('hex') === '89504e470d0a1a0a' && o.slice(12, 16).toString() === 'IHDR', l: o.readUInt32BE(16), h: o.readUInt32BE(20), d: z.d, t: z.t };
  };
  const verifImage = (quoi, z, x, score, pen, rouge, source) => {
    const dAtt = { meres: x[4].split('-').map(Number), equipe1: x[2], equipe2: x[3], champ: x[1], date: x[0], score: score || null, pen: pen || null, rouge: rouge || null, source: source };
    if (z.nom !== nomImage(x, score) || !z.png || z.l !== 1080 || z.h !== 1350) ecarts.push(quoi + ' : fichier ' + JSON.stringify([z.nom, z.png, z.l, z.h]) + ', attendu ' + nomImage(x, score));
    if (JSON.stringify(z.d) !== JSON.stringify(dAtt)) ecarts.push(quoi + ' : données de l’image ' + JSON.stringify(z.d) + ', attendu ' + JSON.stringify(dAtt));
    const att = textesImage(x, score, pen, rouge, source);
    if (JSON.stringify(z.t) !== JSON.stringify(att)) ecarts.push(quoi + ' : textes de l’image ' + JSON.stringify(z.t).slice(0, 400) + ' ; attendu ' + JSON.stringify(att).slice(0, 400));
  };

  // 3. filtres (lot 1) : date, championnat, équipe
  await p.selectOption('#kaLot', '0');
  const m0 = ARC[0].m, dt = m0[Math.floor(m0.length / 2)][0], ch = m0.find(x => x[0] === dt)[1], eq = m0[3][2].slice(0, 4).toLowerCase();
  const compte = async () => p.evaluate(() => [...document.querySelectorAll('#kaL .ka-ligne')].map(r => r.getAttribute('data-k')));
  for (const [nomF, faire, garde] of [
    ['date ' + dt, async () => { await p.selectOption('#kaDate', dt); }, x => x[0] === dt],
    ['date ' + dt + ' + championnat ' + ch, async () => { await p.selectOption('#kaChamp', ch); }, x => x[0] === dt && x[1] === ch],
    ['championnat ' + ch, async () => { await p.selectOption('#kaDate', ''); }, x => x[1] === ch],
    ['équipe « ' + eq + ' »', async () => { await p.selectOption('#kaChamp', ''); await p.fill('#kaQ', eq); }, x => (x[2] + ' ' + x[3]).toLowerCase().indexOf(eq) >= 0]]) {
    await faire(); const vu = await compte(), att = m0.filter(garde).map(cle);
    if (vu.join('\n') !== att.join('\n') || !att.length) ecarts.push('filtre ' + nomF + ' : ' + vu.length + ' lignes, ' + att.length + ' attendues');
  }
  await p.fill('#kaQ', '');

  // 4. saisie d'un score sur un match sans score, export, rechargement, effacement
  const libre = m0.find(x => !x[5]), kl = cle(libre), ligne = `#kaL .ka-ligne[data-k="${kl.replace(/"/g, '\\"')}"]`;
  await p.selectOption('#kaDate', libre[0]);
  await p.click(ligne + ' [data-saisir]');
  if (!(await p.evaluate(s => document.activeElement === document.querySelector(s + ' input[data-f=sc]'), ligne))) ecarts.push('saisie : le champ du score n’a pas le focus');
  await p.fill(ligne + ' input[data-f=sc]', 'deux-un'); await p.click(ligne + ' [data-garder]');
  if (!(await p.$(ligne + ' .ka-err'))) ecarts.push('saisie : pas de message pour un score mal écrit');
  if ((await p.inputValue(ligne + ' input[data-f=sc]')) !== 'deux-un') ecarts.push('saisie : le score tapé est perdu après le message d’erreur');
  await p.fill(ligne + ' input[data-f=sc]', '2 - 1'); await p.selectOption(ligne + ' select[data-f=pen]', 'R1'); await p.selectOption(ligne + ' select[data-f=rouge]', 'Non');
  await p.click(ligne + ' [data-garder]');
  const auj = new Date().toISOString().slice(0, 10);
  const apres = async () => p.evaluate(s => { const r = document.querySelector(s); return { sc: r && (r.querySelector('.ka-score') || {}).textContent, txt: r && r.querySelector('.ka-det').textContent, exp: document.getElementById('kaExp').textContent, dis: document.getElementById('kaExp').disabled, ls: localStorage.getItem('koun_archive_scores') }; }, ligne);
  let a = await apres();
  if (a.sc !== '2-1' || a.txt.indexOf('penalty R1') < 0 || a.txt.indexOf('rouge Non') < 0 || a.txt.indexOf('score saisi le ' + auj) < 0) ecarts.push('saisie : ligne après enregistrement ' + JSON.stringify(a));
  if (a.exp !== '⬇ SCORES SAISIS (1)' || a.dis) ecarts.push('saisie : bouton d’export « ' + a.exp + ' »' + (a.dis ? ' désactivé' : ''));
  const ls = JSON.parse(a.ls || '{}')[kl];
  if (!ls || ls.score !== '2-1' || ls.pen !== 'R1' || ls.rouge !== 'Non' || ls.le !== auj) ecarts.push('saisie : stockage ' + JSON.stringify(ls));
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#kaExp')]);
  const fichier = JSON.parse(fs.readFileSync(await dl.path(), 'utf8'));
  const attendu = [{ date: libre[0], championnat: libre[1], match: libre[2] + ' – ' + libre[3], theme: libre[4], score: '2-1', penalty: 'R1', rouge: 'Non', saisi_le: auj }];
  if (JSON.stringify(fichier) !== JSON.stringify(attendu) || dl.suggestedFilename() !== 'scores-saisis-' + auj + '.json') ecarts.push('export : ' + dl.suggestedFilename() + ' ' + JSON.stringify(fichier));
  verifImage('image, score saisi', await imageDe(ligne), libre, '2-1', 'R1', 'Non', 'saisi');
  await ouvrir(p); await panneau(p); await p.selectOption('#kaLot', '0'); await p.selectOption('#kaDate', libre[0]);
  a = await apres(); if (a.sc !== '2-1') ecarts.push('saisie : score perdu après rechargement de la page');
  await p.click(ligne + ' [data-saisir]'); await p.click(ligne + ' [data-effacer]');
  a = await apres();
  if (a.sc || a.txt.indexOf('SAISIR LE SCORE') < 0 || !a.dis || JSON.parse(a.ls || '{}')[kl]) ecarts.push('effacement : ' + JSON.stringify(a));
  // un match joué : ✎ montre le score connu, ANNULER revient à la ligne
  const joue = m0.find(x => x[5]) || ARC[1].m.find(x => x[5]), lj = `#kaL .ka-ligne[data-k="${cle(joue).replace(/"/g, '\\"')}"]`;
  await p.selectOption('#kaLot', String(ARC.findIndex(l => l.m.indexOf(joue) >= 0))); await p.selectOption('#kaDate', joue[0]);
  await p.click(lj + ' [data-saisir]');
  if ((await p.inputValue(lj + ' input[data-f=sc]')) !== joue[5]) ecarts.push('match joué : le champ ne reprend pas le score connu ' + joue[5]);
  await p.click(lj + ' [data-annuler]');
  if (await p.$(lj + ' input')) ecarts.push('match joué : ANNULER laisse la saisie ouverte');
  verifImage('image, match joué (score de l’archive)', await imageDe(lj), joue, joue[5], joue[6], joue[7], 'archive');
  const vide = m0.find(x => !x[5]), lv = `#kaL .ka-ligne[data-k="${cle(vide).replace(/"/g, '\\"')}"]`;
  await p.selectOption('#kaLot', '0'); await p.selectOption('#kaDate', vide[0]);
  verifImage('image, match sans score', await imageDe(lv), vide, null, null, null, null);
  if (await p.$('#kaL .ka-err')) ecarts.push('image : message d’erreur affiché ' + await p.textContent('#kaL .ka-err'));

  // 5. onglet SAUVEGARDÉS, mémoire de l'onglet
  await p.click('.ka-onglet[data-onglet="local"]');
  let o = await p.evaluate(() => ({ liste: !document.getElementById('archiveList').hidden, volet: !document.getElementById('kaVolet').hidden, filtres: !document.querySelector('.ka-filtres').hidden, txt: document.getElementById('archiveList').textContent }));
  if (!o.liste || o.volet || o.filtres || !/Aucun thème sauvegardé localement|THÈME #1/.test(o.txt)) ecarts.push('onglet SAUVEGARDÉS : ' + JSON.stringify(o));
  await p.click('#archiveClose'); await p.click('#visibleSave'); await p.click('#archivesNav');
  o = await p.evaluate(() => ({ local: !document.getElementById('archiveList').hidden, n: document.querySelectorAll('#archiveList .archive-item').length }));
  if (!o.local || o.n < 1) ecarts.push('onglet SAUVEGARDÉS : après une sauvegarde ' + JSON.stringify(o));
  await p.click('.ka-onglet[data-onglet="koun"]');
  if (await p.evaluate(() => document.getElementById('kaVolet').hidden)) ecarts.push('retour à l’onglet ARCHIVE KOUN impossible');
  await p.evaluate(() => { try { localStorage.removeItem('MILLIONS_ARCHIVES'); localStorage.removeItem('millions_archive_onglet'); } catch (e) {} });

  // 6. de 320 à 1920 px : le panneau commence sous la barre du haut, tient dans l'écran et ne défile pas en largeur (chaque lot)
  const tel = await ctx.newPage(); suivre(tel);
  for (const [w, h] of [[320, 640], [390, 844], [600, 900], [700, 900], [800, 900], [1024, 768], [1280, 900], [1920, 1080]]) {
    await tel.setViewportSize({ width: w, height: h }); await ouvrir(tel); await panneau(tel);
    for (let l = 0; l < ARC.length; l++) {
      await tel.selectOption('#kaLot', String(l));
      const d = await tel.evaluate(() => { const a = document.getElementById('archivePanel'), r = a.getBoundingClientRect(), n = document.querySelector('.nav').getBoundingClientRect();
        return { sw: a.scrollWidth, cw: a.clientWidth, haut: Math.round(r.top), bas: Math.round(r.bottom), gauche: r.left, droite: r.right, barre: Math.round(n.bottom) }; });
      if (d.sw > d.cw + 1 || d.gauche < 0 || d.droite > w) ecarts.push(w + ' px, lot ' + ARC[l].lot + ' : le panneau déborde en largeur ' + JSON.stringify(d));
      if (d.haut < d.barre || d.bas > h) ecarts.push(w + ' px, lot ' + ARC[l].lot + ' : le panneau ne tient pas entre la barre et le bas de l’écran ' + JSON.stringify(d));
    }
  }
  await tel.setViewportSize({ width: 390, height: 844 }); await ouvrir(tel); await panneau(tel);
  if (CAPT) { fs.mkdirSync(CAPT, { recursive: true }); await tel.selectOption('#kaLot', '1'); await tel.screenshot({ path: path.join(CAPT, 'archive-telephone.png') });
    await panneau(p); await p.selectOption('#kaLot', '1'); await p.screenshot({ path: path.join(CAPT, 'archive-ordinateur.png') }); }
  await b.close();

  console.log('Archive MILLIONS : ' + ARC.map(l => l.lot + ' (' + l.m.length + ')').join(', ') + ' · ' + st.scores + ' scores connus');
  console.log('Image du thème : ' + nImg + ' matchs lus comme le moteur (verdict, FI-5) ; 3 images téléchargées et contrôlées (score saisi, match joué, match sans score)');
  console.log(st.lignes + ' lignes chargées dans la page : ' + st.valides + ' thèmes validés par la page (validation Koun), ' + st.nonValides + ' non validés · FI-5 du moteur avec le jour de la date : ' + st.fiValides + ' valides');
  console.log('Écarts : ' + ecarts.length); ecarts.slice(0, 30).forEach(e => console.log('  ' + e));
  console.log('Erreurs de page : ' + erreurs.length); [...new Set(erreurs)].slice(0, 20).forEach(e => console.log('  ' + e));
  process.exit(ecarts.length || erreurs.length ? 1 : 0);
})();
