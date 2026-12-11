// Contrôle de la fenêtre « ✎ NOTE » de la page MILLIONS (millions/1.html ; outils/millions_notes.py, millions/notes-koun.js), demandée par le
// propriétaire le 2026-12-11 (« trois sous partie de note : incidents, marquage, victoire […] pour chaque thème afin de comprendre le comportement de
// chaque Figure »). Vérifie, réseau coupé :
//   - le bouton « ✎ NOTE » en fin de barre (12e, après ÉTUDE), à la souris et au clavier ; FERMER, Échap, le bouton Retour d'Android (window.kounRetour)
//     et les autres boutons de la barre ferment la fenêtre ; l'ouvrir ferme ÉTUDE, PYRAMIDE et ARCHIVES ; sans thème calculé, la fenêtre le dit ;
//   - ce que dit le moteur : pour chacun des matchs de l'archive, les lignes VICTOIRE, MARQUAGE et INCIDENTS de la fenêtre = moteur Koun calculé ici, avec
//     les mots de la page (verdict, FI-5 avec le jour de la date, lignes « marque » de la carte BTTS, lignes Penalty et Rouge) ; pour des matchs chargés, la
//     ligne MARQUAGE = détail de la carte BTTS de la page ; le match = score saisi, sinon score de l'archive (le match lui-même) ;
//   - les notes : écrire (texte, maisons, étiquettes, étoiles), garder, modifier (le match d'origine et la date de création restent), supprimer et
//     ANNULER ; brouillon gardé à la fermeture, quand l'application passe en arrière-plan et au rechargement ; compteurs des onglets ; « vos notes sur les figures de ce thème » ; PAR FIGURE
//     (compte par figure et par sous-partie = notes, détail filtré) ; CARNET (recherche sans accents, filtre) ; ▶ CHARGER rouvre le thème d'une note ;
//   - export JSON (nom, contenu) et import (fusion : nouvelles, mises à jour, déjà là, refusées ; fichier qui n'est pas du JSON refusé) ;
//   - les trois styles (Néon, Carnet, Couleurs) : Carnet par défaut (propriétaire, 2026-12-11), le style choisi gardé au rechargement ; un style gardé
//     sans avoir été choisi (avant le 2026-12-11, le défaut Néon était gardé avec l'onglet) ne compte pas ;
//   - un texte ou une étiquette avec du HTML reste du texte ;
//   - affichage seulement : KOUN4.verdict et KOUN4.hierarchie restent les fonctions du moteur ;
//   - de 320 à 1920 px : la fenêtre commence sous la barre, tient dans l'écran, sans défilement horizontal ; les onglets se lisent en entier ;
//   - aucune requête réseau, aucune erreur de page.
// Usage : node outils/verifier_millions_notes.js
const fs = require('fs'), os = require('os'), path = require('path'), { chromium } = require('playwright');
const R = path.join(__dirname, '..'), N = require('../moteur3/noyau.js'), M = require('../moteur4/moteur.js'), FIG = N.FIGURES.map(f => f[0]);
const URL_PAGE = 'file://' + path.join(R, 'millions/1.html'), jourDe = d => new Date(d + 'T12:00:00Z').getUTCDay();
const plat = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// ce que la fenêtre doit dire, calculé ici avec le moteur Koun et les mots de la page (verdict de koun.html, carte BTTS bttsLigne, lignes Penalty et Rouge)
function attendu(t, e1, e2, date) {
  const L = M.lire(t), d = M.verdict(L).decision, H = M.hierarchie(L), I = M.incidentVerdict(L), F = M.fiabilite(L, date ? jourDe(date) : undefined);
  const nm = p => p === 'R1' ? (e1 || 'Équipe 1') : (e2 || 'Équipe 2');
  const q = [d.force === 'nette' ? 'nette' : null, d.appuyee ? 'appuyée' : null, d.assuree ? 'assurée' : null].filter(Boolean);
  const bt = (f, nom) => nom + ' ' + (f.annonce ? 'marque' : 'ne marque pas') + (f.pct === null ? '' : ' (' + f.pct + ' % fiable' + (f.inevitable ? ', marquage inévitable' : '') + (f.incapacite ? ', incapacité de marquage en observation' : '') + ')');
  const annonce = (x, veto) => veto ? 'non' : x.niveau === 'probable' ? 'oui' : x.niveau === 'possible' ? null : 'non'; // comme regler() des statistiques
  return {
    resultat: d.resultat, valide: !!F.valide, marque: { R1: !!H.R1.fiabilite.annonce, R7: !!H.R7.fiabilite.annonce }, inc: { pen: annonce(I.penalty), rouge: annonce(I.rouge, I.rouge.veto) },
    victoire: [d.resultat === 'N' ? 'Égalité' : 'Victoire de ' + nm(d.resultat === '1' ? 'R1' : 'R7') + (q.length ? ' (' + q.join(', ') + ')' : ''), F.valide ? '✓ thème validé (FI-5)' : '✗ thème non validé (FI-5)'],
    marquage: [bt(H.R1.fiabilite, nm('R1')), bt(H.R7.fiabilite, nm('R7')), 'Les deux marquent : ' + (H.R1.fiabilite.annonce && H.R7.fiabilite.annonce ? 'oui' : 'non')],
    incidents: ['Penalty : ' + (I.penalty.niveau === 'probable' ? 'Oui — pour ' + nm(I.penalty.camp) : I.penalty.niveau === 'possible' ? 'Possible pour ' + nm(I.penalty.camp) : 'Non'),
      'Rouge : ' + (I.rouge.veto ? 'Non' : I.rouge.niveau === 'probable' ? 'Oui — contre ' + nm(I.rouge.camp) : I.rouge.niveau === 'possible' ? 'Possible contre ' + nm(I.rouge.camp) : 'Non')]
  };
}
const bases = t => M.lire(t).theme.bases;

(async () => {
  const b = await chromium.launch(), ecarts = [], erreurs = [], reseau = [], E = t => ecarts.push(t);
  const veut = (nom, obtenu, voulu) => { const a = JSON.stringify(obtenu), v = JSON.stringify(voulu); if (a !== v) E(nom + ' : ' + a.slice(0, 400) + ' au lieu de ' + v.slice(0, 400)); };
  const ouvrirPage = async (largeur, hauteur, init) => {
    const ctx = await b.newContext({ viewport: { width: largeur, height: hauteur || (largeur < 600 ? 844 : 900) }, acceptDownloads: true }), p = await ctx.newPage();
    await ctx.route('**/*', r => { const u = r.request().url(); if (/^(file|data|blob|about):/.test(u)) return r.continue(); reseau.push(u); return r.abort(); });
    p.on('pageerror', e => erreurs.push(largeur + ' px · pageerror : ' + e.message));
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_|net::/.test(m.text())) erreurs.push(largeur + ' px · console : ' + m.text()); });
    if (init) await ctx.addInitScript(init);
    await p.goto(URL_PAGE, { waitUntil: 'domcontentloaded' });
    await attendre(p);
    return { ctx, p };
  };
  const attendre = p => p.waitForFunction(() => typeof run === 'function' && window.KOUN4 && window.KOUN_NOTES && window.kounArchive && document.getElementById('notesPanel'), null, { timeout: 30000 });
  const ouvert = p => p.evaluate(() => { const e = document.getElementById('notesPanel'); return e.classList.contains('open') && getComputedStyle(e).display !== 'none'; });
  const charger = (p, x) => p.evaluate(x => kounArchive.charger(x), x).then(() => p.waitForTimeout(250));
  const ouvrirNote = async p => { if (!await ouvert(p)) await p.click('#notesNav'); await p.waitForTimeout(60); };
  const onglet = async (p, o) => { await p.click('#notesPanel [data-o="' + o + '"]'); await p.waitForTimeout(60); };
  const textes = (p, sel) => p.evaluate(s => [...document.querySelectorAll(s)].map(e => e.textContent.replace(/\s+/g, ' ').trim()), sel);
  const notes = p => p.evaluate(() => KOUN_NOTES.notes());
  const toast = p => p.evaluate(() => (document.querySelector('#noToast .no-toast span') || {}).textContent || '');

  // ── 1. la barre, ouverture et fermeture, sans thème puis avec un match de l'archive
  const { ctx, p } = await ouvrirPage(1280);
  await p.evaluate(() => { window.__kv = KOUN4.verdict; window.__kh = KOUN4.hierarchie; });
  const ARC = await p.evaluate(() => KOUN_ARC.reduce((o, l) => o.concat(l.m), []));
  const nav = await p.evaluate(() => [...document.querySelectorAll('nav.nav .item')].map(e => e.id + ' ' + e.textContent.trim()));
  veut('barre : les deux derniers boutons', nav.slice(-2), ['etudeNav ▦ ÉTUDE', 'notesNav ✎ NOTE']);
  veut('barre : nombre de boutons', nav.length, 12);
  await p.click('#notesNav'); await p.waitForTimeout(150);
  if (!await ouvert(p)) E('le bouton NOTE n’ouvre pas la fenêtre');
  const vide = await p.evaluate(() => document.getElementById('notesCorps').textContent);
  if (!/Aucun thème calculé dans la page/.test(vide)) E('sans thème calculé, la fenêtre ne le dit pas');
  veut('style par défaut : Carnet', await p.evaluate(() => [document.getElementById('notesPanel').getAttribute('data-style'), KOUN_NOTES.STYLE_DEFAUT, getComputedStyle(document.getElementById('notesPanel')).fontFamily.indexOf('Georgia') >= 0]), ['carnet', 'carnet', true]);
  for (const o of ['incidents', 'marquage', 'victoire', 'figures', 'carnet']) await onglet(p, o); // aucun onglet ne casse sans thème
  await onglet(p, 'incidents');
  await p.click('#notesNav'); if (await ouvert(p)) E('le bouton NOTE ne referme pas la fenêtre');
  await p.focus('#notesNav'); await p.keyboard.press('Enter'); if (!await ouvert(p)) E('Entrée sur le bouton NOTE n’ouvre pas la fenêtre');
  await p.click('#notesClose'); if (await ouvert(p)) E('FERMER ne ferme pas la fenêtre');
  await p.click('#notesNav'); await p.keyboard.press('Escape'); if (await ouvert(p)) E('Échap ne ferme pas la fenêtre');
  await p.click('#notesNav'); veut('bouton Retour d’Android : ferme la fenêtre', await p.evaluate(() => [window.kounRetour(), document.getElementById('notesPanel').classList.contains('open')]), [true, false]);
  await p.click('#notesNav'); await p.click('#navTheme'); await p.waitForTimeout(150); if (await ouvert(p)) E('le bouton THÈME ne ferme pas la fenêtre NOTE');
  await p.evaluate(() => typeof closeThemeWindow === 'function' && closeThemeWindow());
  for (const [bouton, fen] of [['#etudeNav', 'etudePanel'], ['#navPyramide', 'pyramideWindow'], ['#archivesNav', 'archivePanel']]) {
    await p.click(bouton); await p.waitForTimeout(150);
    const avant = await p.evaluate(f => document.getElementById(f).classList.contains('open'), fen);
    await p.click('#notesNav'); await p.waitForTimeout(150);
    const apres = await p.evaluate(f => document.getElementById(f).classList.contains('open'), fen);
    if (!avant) E(bouton + ' n’ouvre pas ' + fen); if (apres) E('ouvrir NOTE ne ferme pas ' + fen); if (!await ouvert(p)) E('NOTE ne s’ouvre pas après ' + bouton);
    await p.click(bouton); await p.waitForTimeout(150); if (await ouvert(p)) E(bouton + ' ne ferme pas la fenêtre NOTE');
    await p.evaluate(f => { const w = document.getElementById(f); if (w.classList.contains('open')) { if (f === 'etudePanel') KOUN_ETUDE.fermer(); else if (f === 'pyramideWindow') kounPyramide.fermer(); else w.classList.remove('open'); } }, fen);
  }

  // ── 2. ce que dit le moteur, pour chacun des matchs de l'archive ; le match lui-même (score de l'archive)
  const lus = await p.evaluate(A => A.map(x => { const T = { theme: x[4].split('-').map(Number), e1: x[2], e2: x[3], date: x[0], champ: x[1] }; return [KOUN_NOTES.moteur(T), KOUN_NOTES.resultat(T)]; }), ARC);
  let nLus = 0;
  ARC.forEach((x, i) => {
    const t = x[4].split('-').map(Number), a = attendu(t, x[2], x[3], x[0]), [m, r] = lus[i];
    let rv = null; ARC.forEach(y => { if (y[4] === x[4] && y[2] === x[2] && y[3] === x[3] && y[0] === x[0] && y[5]) rv = { score: y[5], pen: y[6] || null, rouge: y[7] || null, source: 'archive' }; });
    const k = x[0] + ' ' + x[2] + ' – ' + x[3] + ' (' + x[4] + ')';
    veut(k + ' · moteur', m, a); veut(k + ' · match', r, rv); nLus++;
  });
  if (nLus < 500) E('archive : ' + nLus + ' matchs lus seulement');

  // ── 3. un match chargé : la fenêtre et la page disent la même chose
  const lyon = ARC.find(x => x[0] === '2026-12-10' && x[2] === 'Lyon'), tL = lyon[4].split('-').map(Number), aL = attendu(tL, lyon[2], lyon[3], lyon[0]), bL = bases(tL);
  for (const x of [lyon].concat(ARC.filter((y, i) => i % 53 === 7))) {
    await charger(p, x);
    const T = await p.evaluate(() => KOUN_NOTES.courant());
    veut('match chargé ' + x[2] + ' – ' + x[3] + ' : thème courant', T, { theme: x[4].split('-').map(Number), e1: x[2], e2: x[3], date: x[0], champ: x[1] });
    const a = attendu(x[4].split('-').map(Number), x[2], x[3], x[0]), btts = await p.evaluate(() => document.getElementById('detailBttsCalc').textContent.trim());
    veut('match chargé ' + x[2] + ' – ' + x[3] + ' : MARQUAGE = carte BTTS de la page', a.marquage.slice(0, 2).join(' · '), btts);
  }
  await charger(p, lyon);
  await p.click('#notesNav'); await p.waitForTimeout(120);
  const band = await p.evaluate(() => document.querySelector('#notesPanel .no-bandeau').textContent.replace(/\s+/g, ' '));
  for (const s of ['Lyon', '2 – 2', 'Union Saint-Gilloise', 'Europa League', 'jeudi 10/12/2026', 'score de l’archive', '9 · 4 · 5 · 15', 'R1 = M9', FIG[bL[9] - 1], 'R7 = M15', FIG[bL[15] - 1]])
    if (band.indexOf(s) < 0) E('bandeau : « ' + s + ' » absent (' + band + ')');
  veut('titre de la fenêtre', await p.evaluate(() => document.getElementById('notesTitre').textContent), '✎ NOTE — Lyon – Union Saint-Gilloise');
  for (const c of ['incidents', 'marquage', 'victoire']) {
    await onglet(p, c);
    veut('onglet ' + c + ' : Le moteur Koun dit', await textes(p, '#notesPanel .no-moteur li'), aL[c]);
    const lm = ['Score : 2-2 (score de l’archive)'];
    if (c === 'victoire') lm.push('Égalité ' + (aL.resultat === 'N' ? '✓ comme le moteur' : '≠ autre que le moteur'));
    if (c === 'marquage') lm.push('Lyon a marqué ' + (aL.marque.R1 ? '✓ comme le moteur' : '≠ autre que le moteur'), 'Union Saint-Gilloise a marqué ' + (aL.marque.R7 ? '✓ comme le moteur' : '≠ autre que le moteur'));
    if (c === 'incidents') lm.push('Penalty : non renseigné', 'Rouge : non renseigné');
    veut('onglet ' + c + ' : Le match', await textes(p, '#notesPanel .no-match li'), lm);
    veut('onglet ' + c + ' : 16 maisons dans l’éditeur', await p.evaluate(() => [...document.querySelectorAll('#notesPanel .no-mai')].map(e => e.getAttribute('data-mai') + ':' + e.querySelector('span').textContent + ':' + ((e.querySelector('b i') || {}).textContent || ''))),
      bL.slice(1).map((f, i) => (i + 1) + ':' + FIG[f - 1] + ':' + (i + 1 === 9 ? 'R1' : i + 1 === 15 ? 'R7' : '')));
  }

  // ── 4. écrire, garder, modifier, supprimer, annuler
  await onglet(p, 'marquage');
  await p.click('#notesPanel [data-act="garder"]');
  if (!/Écrivez la note/.test(await toast(p)) || (await notes(p)).length) E('une note vide est gardée, ou le message manque');
  await p.fill('#noTexte', 'Les deux ont marqué, comme annoncé.');
  await p.click('#notesPanel [data-mai="9"]'); await p.click('#notesPanel [data-mai="15"]'); await p.click('#notesPanel [data-mai="3"]'); await p.click('#notesPanel [data-mai="3"]');
  await p.click('#notesPanel [data-tag="les deux marquent"]'); await p.fill('#noTagLibre', 'Europa'); await p.press('#noTagLibre', 'Enter');
  await p.click('#notesPanel [data-et="3"]'); await p.click('#notesPanel [data-et="3"]'); // deux fois la 3e étoile : 2 étoiles
  await p.click('#notesPanel [data-act="garder"]'); await p.waitForTimeout(80);
  let l = await notes(p);
  veut('note gardée', l.map(n => [n.cat, n.theme, n.e1, n.e2, n.date, n.champ, n.texte, n.figures, n.tags, n.etoiles]),
    [['marquage', tL, 'Lyon', 'Union Saint-Gilloise', '2026-12-10', 'Europa League', 'Les deux ont marqué, comme annoncé.', [{ m: 9, f: bL[9] }, { m: 15, f: bL[15] }], ['les deux marquent', 'Europa'], 2]]);
  if (!/Note enregistrée/.test(await toast(p))) E('pas de message après l’enregistrement');
  veut('note gardée dans le navigateur', await p.evaluate(() => JSON.parse(localStorage.getItem('millions_notes')).notes.length), 1);
  veut('compteurs des onglets', await p.evaluate(() => ['incidents', 'marquage', 'victoire', 'carnet'].map(o => document.querySelector('#notesPanel [data-o="' + o + '"] i').textContent)), ['0', '1', '0', '1']);
  veut('éditeur vidé après l’enregistrement', await p.evaluate(() => [document.getElementById('noTexte').value, document.querySelectorAll('#notesPanel .no-mai.on, #notesPanel .no-tags .no-tag.on, #notesPanel .no-et.on').length]), ['', 0]);
  const id1 = l[0].id, cree1 = l[0].cree;
  await p.waitForTimeout(20);
  await p.click('#notesPanel .no-liste .no-note[data-id="' + id1 + '"] [data-act="modifier"]'); await p.waitForTimeout(60);
  veut('modifier : l’éditeur reprend la note', await p.evaluate(() => [document.getElementById('noTexte').value, [...document.querySelectorAll('#notesPanel .no-mai.on')].map(e => +e.dataset.mai), [...document.querySelectorAll('#notesPanel .no-tags .no-tag.on')].map(e => e.dataset.tag), document.querySelectorAll('#notesPanel .no-et.on').length, /^Modifier la note/.test(document.querySelector('#noEd h4').textContent)]),
    ['Les deux ont marqué, comme annoncé.', [9, 15], ['les deux marquent', 'Europa'], 2, true]);
  await p.fill('#noTexte', 'Les deux ont marqué (2-2), comme annoncé.'); await p.click('#notesPanel [data-act="garder"]'); await p.waitForTimeout(60);
  l = await notes(p);
  veut('modifier : même note, texte changé, création gardée', [l.length, l[0].id, l[0].texte, l[0].cree, l[0].modifie > l[0].cree], [1, id1, 'Les deux ont marqué (2-2), comme annoncé.', cree1, true]);
  // une note du même thème prise sur un autre match : elle se modifie depuis ce match et garde son propre match
  await p.evaluate(t => KOUN_NOTES.fusionner(JSON.stringify([{ id: 'autreMatch1', cat: 'marquage', theme: t, e1: 'Équipe A', e2: 'Équipe B', date: '2026-01-03', champ: 'Essai', texte: 'autre match', figures: [{ m: 2 }], tags: [], etoiles: 0, cree: '2026-01-03T10:00:00.000Z', modifie: '2026-01-03T10:00:00.000Z' }])), tL);
  await onglet(p, 'marquage');
  const autre = await p.evaluate(() => { const a = document.querySelector('#notesPanel .no-liste .no-note[data-id="autreMatch1"]'); return a ? a.querySelector('.no-nm').textContent : null; });
  if (!autre || autre.indexOf('Équipe A – Équipe B') < 0) E('note du même thème sur un autre match : son match n’est pas affiché (' + autre + ')');
  await p.click('#notesPanel .no-note[data-id="autreMatch1"] [data-act="modifier"]'); await p.fill('#noTexte', 'autre match, modifiée'); await p.click('#notesPanel [data-act="garder"]');
  veut('note d’un autre match modifiée : son match reste', (await notes(p)).filter(n => n.id === 'autreMatch1').map(n => [n.e1, n.e2, n.date, n.champ, n.texte]), [['Équipe A', 'Équipe B', '2026-01-03', 'Essai', 'autre match, modifiée']]);
  // supprimer, ANNULER ; supprimer pour de bon
  await p.click('#notesPanel .no-note[data-id="' + id1 + '"] [data-act="supprimer"]'); await p.waitForTimeout(60);
  veut('supprimer', (await notes(p)).map(n => n.id), ['autreMatch1']);
  await p.click('#noToast [data-act="toast"]'); await p.waitForTimeout(60);
  veut('ANNULER rétablit la note à sa place', (await notes(p)).map(n => n.id), [id1, 'autreMatch1']);
  await p.click('#notesPanel .no-note[data-id="autreMatch1"] [data-act="supprimer"]'); await p.waitForTimeout(60);
  veut('supprimer pour de bon', (await notes(p)).map(n => n.id), [id1]);
  // HTML dans le texte et dans une étiquette : reste du texte
  await onglet(p, 'incidents');
  const xss = '<img src=x onerror="window.__xss=1">penalty <b>gras</b>';
  await p.fill('#noTexte', xss); await p.fill('#noTagLibre', '<i>tag</i>'); await p.press('#noTagLibre', 'Enter'); await p.click('#notesPanel [data-act="garder"]'); await p.waitForTimeout(80);
  veut('HTML dans une note : affiché comme du texte', await p.evaluate(() => [window.__xss, document.querySelectorAll('#notesPanel img, #notesPanel .no-texte b, #notesPanel .no-tchip i').length,
    (document.querySelector('#notesPanel .no-liste .no-texte') || {}).textContent, [...document.querySelectorAll('#notesPanel .no-liste .no-tchip')].map(e => e.textContent)]), [undefined, 0, xss, ['<i>tag</i>']]);
  // brouillon : gardé à la fermeture et au rechargement
  await onglet(p, 'victoire');
  veut('affichage seulement : fonctions du moteur inchangées (barre, lectures, notes)', await p.evaluate(() => KOUN4.verdict === window.__kv && KOUN4.hierarchie === window.__kh), true);
  await p.fill('#noTexte', 'brouillon de victoire');
  veut('brouillon gardé tout de suite quand l’application passe en arrière-plan', await p.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); delete document.visibilityState;
    return Object.values(JSON.parse(localStorage.getItem('millions_notes_brouillons') || '{}')).map(x => x.texte); }), ['brouillon de victoire']);
  await p.click('#notesPanel [data-mai="3"]'); await p.click('#notesPanel [data-tag="nul"]');
  await p.click('#notesClose'); await p.click('#notesNav'); await p.waitForTimeout(60);
  const br = () => p.evaluate(() => [document.getElementById('noTexte').value, [...document.querySelectorAll('#notesPanel .no-mai.on')].map(e => +e.dataset.mai), [...document.querySelectorAll('#notesPanel .no-tags .no-tag.on')].map(e => e.dataset.tag)]);
  veut('brouillon gardé à la fermeture', await br(), ['brouillon de victoire', [3], ['nul']]);
  await p.reload({ waitUntil: 'domcontentloaded' }); await attendre(p); await charger(p, lyon); await p.click('#notesNav'); await p.waitForTimeout(60);
  veut('après rechargement : onglet gardé', await p.evaluate(() => document.querySelector('#notesPanel .no-o.on').getAttribute('data-o')), 'victoire');
  veut('après rechargement : brouillon gardé', await br(), ['brouillon de victoire', [3], ['nul']]);
  veut('après rechargement : notes gardées', (await notes(p)).map(n => n.cat), ['marquage', 'incidents']);
  await p.click('#notesPanel [data-act="annuler"]'); veut('EFFACER vide le brouillon', await br(), ['', [], []]);

  // ── 5. notes d'autres thèmes : mémoire des figures, PAR FIGURE, CARNET, ▶ CHARGER
  const autres = ARC.filter(x => x[4] !== lyon[4] && x[5]).filter((x, i) => i % 9 === 0).slice(0, 12).map((x, i) => {
    const t = x[4].split('-').map(Number), L = M.lire(t);
    return { id: 'arc' + i, cat: ['incidents', 'marquage', 'victoire'][i % 3], theme: t, date: x[0], champ: x[1], e1: x[2], e2: x[3], texte: (i === 4 ? 'Réserve : ' : 'Score ') + x[5],
      figures: [{ m: L.R1.maison }, { m: L.R7.maison }, { m: 1 + (i % 16) }], tags: i % 2 ? ['VAR'] : [], etoiles: i % 4, cree: '2026-12-0' + (1 + i % 9) + 'T10:00:00.000Z', modifie: '2026-12-0' + (1 + i % 9) + 'T10:00:00.000Z' };
  });
  veut('fusion de notes d’autres thèmes', await p.evaluate(l => KOUN_NOTES.fusionner(JSON.stringify({ format: 'notes-koun', version: 1, notes: l })), autres), { nouvelles: autres.length, majs: 0, presentes: 0, refusees: 0 });
  l = await notes(p);
  const figsDe = n => [...new Set(n.figures.map(x => x.f))];
  veut('figures relues dans le thème de chaque note', l.every(n => n.figures.every(x => x.f === bases(n.theme)[x.m])), true);
  for (const c of ['incidents', 'marquage', 'victoire']) {
    await onglet(p, c);
    const att = []; const vu = {};
    for (let h = 1; h <= 16; h++) { const f = bL[h]; if (vu[f]) continue; vu[f] = 1; const n = l.filter(z => z.cat === c && figsDe(z).includes(f)).length; if (n) att.push(f + ':' + n); }
    veut('onglet ' + c + ' : vos notes sur les figures de ce thème', await p.evaluate(() => [...document.querySelectorAll('#notesPanel .no-mem')].map(e => e.getAttribute('data-voir') + ':' + e.querySelector('b').textContent)), att);
  }
  // une puce de la mémoire ouvre PAR FIGURE sur cette figure et cette sous-partie
  await onglet(p, 'marquage');
  const puce = await p.evaluate(() => { const e = document.querySelector('#notesPanel .no-mem'); return e ? +e.getAttribute('data-voir') : null; });
  if (puce) {
    await p.click('#notesPanel .no-mem'); await p.waitForTimeout(60);
    const v = await p.evaluate(() => [document.querySelector('#notesPanel .no-o.on').getAttribute('data-o'), (document.querySelector('#notesPanel .no-fg.on') || {}).getAttribute && document.querySelector('#notesPanel .no-fg.on').getAttribute('data-fig'),
      [...document.querySelectorAll('#notesPanel .no-vue .no-note')].map(e => e.getAttribute('data-id'))]);
    veut('puce de la mémoire : PAR FIGURE, la figure, les notes de marquage', v, ['figures', String(puce), l.filter(n => n.cat === 'marquage' && figsDe(n).includes(puce)).sort((a, z) => a.modifie < z.modifie ? 1 : a.modifie > z.modifie ? -1 : 0).map(n => n.id)]);
  } else E('aucune puce dans « vos notes sur les figures de ce thème »');
  await onglet(p, 'figures');
  veut('PAR FIGURE : nombre de notes par figure et par sous-partie', await p.evaluate(() => [...document.querySelectorAll('#notesPanel .no-fg')].map(e => [e.querySelector('.no-fg-n').textContent].concat([...e.querySelectorAll('.no-fg-c i')].map(i => i.textContent)).join('/'))),
    FIG.map((x, i) => { const f = i + 1, z = l.filter(n => figsDe(n).includes(f)); return [z.length].concat(['incidents', 'marquage', 'victoire'].map(c => z.filter(n => n.cat === c).length)).join('/'); }));
  veut('PAR FIGURE : compte du module', await p.evaluate(() => KOUN_NOTES.compter()[16]), (() => { const z = l.filter(n => figsDe(n).includes(16)); return { tot: z.length, incidents: z.filter(n => n.cat === 'incidents').length, marquage: z.filter(n => n.cat === 'marquage').length, victoire: z.filter(n => n.cat === 'victoire').length }; })());
  const fTop = FIG.map((x, i) => i + 1).sort((a, z) => l.filter(n => figsDe(n).includes(z)).length - l.filter(n => figsDe(n).includes(a)).length)[0];
  if (await p.evaluate(() => !!document.querySelector('#notesPanel .no-fg.on'))) await p.click('#notesPanel .no-fg.on');
  await p.click('#notesPanel [data-fig="' + fTop + '"]'); await p.click('#notesPanel .no-detail [data-fc="victoire"]'); await p.waitForTimeout(60);
  veut('PAR FIGURE : détail filtré sur VICTOIRE', await p.evaluate(() => [...document.querySelectorAll('#notesPanel .no-vue .no-note')].map(e => e.getAttribute('data-id')).sort()), l.filter(n => n.cat === 'victoire' && figsDe(n).includes(fTop)).map(n => n.id).sort());
  await p.click('#notesPanel .no-detail [data-fc=""]');
  await onglet(p, 'carnet');
  const cherche = async q => { await p.fill('#noQ', q); await p.waitForTimeout(40); return p.evaluate(() => [...document.querySelectorAll('#noCarnetListe .no-note')].map(e => e.getAttribute('data-id')).sort()); };
  const deCarnet = n => plat([n.texte, n.e1, n.e2, n.champ, n.date, n.tags.join(' '), n.theme.join('-')].concat(n.figures.map(x => 'M' + x.m + ' ' + FIG[x.f - 1])).join(' '));
  veut('CARNET : recherche sans accents (« reserve »)', await cherche('reserve'), l.filter(n => deCarnet(n).includes('reserve')).map(n => n.id).sort());
  veut('CARNET : recherche « var »', await cherche('VAR'), l.filter(n => deCarnet(n).includes('var')).map(n => n.id).sort());
  veut('CARNET : recherche d’une équipe', await cherche('lyon'), l.filter(n => deCarnet(n).includes('lyon')).map(n => n.id).sort());
  await cherche(''); await p.click('#notesPanel .no-outils [data-fc="incidents"]');
  veut('CARNET : filtre INCIDENTS', await p.evaluate(() => [...document.querySelectorAll('#noCarnetListe .no-note')].map(e => e.getAttribute('data-id')).sort()), l.filter(n => n.cat === 'incidents').map(n => n.id).sort());
  await p.click('#notesPanel .no-outils [data-fc=""]');
  // ▶ CHARGER : le thème et le match de la note reviennent dans la page
  const cible = autres[5];
  await p.click('#noCarnetListe [data-act="charger"][data-id="' + cible.id + '"]'); await p.waitForTimeout(300);
  veut('▶ CHARGER : fenêtre fermée, thème et match de la note dans la page', [await ouvert(p), await p.evaluate(() => KOUN_NOTES.courant())], [false, { theme: cible.theme, e1: cible.e1, e2: cible.e2, date: cible.date, champ: cible.champ }]);
  await charger(p, lyon); await p.click('#notesNav');

  // ── 6. export et import
  await onglet(p, 'carnet');
  const [tel] = await Promise.all([p.waitForEvent('download'), p.click('#notesPanel [data-act="exporter"]')]);
  const fic = path.join(os.tmpdir(), 'notes-koun-controle-' + process.pid + '.json'); await tel.saveAs(fic);
  const ex = JSON.parse(fs.readFileSync(fic, 'utf8')); fs.unlinkSync(fic);
  veut('export : nom du fichier', tel.suggestedFilename(), 'notes-koun-' + new Date().toISOString().slice(0, 10) + '.json');
  veut('export : contenu', [ex.format, ex.version, ex.notes], ['notes-koun', 1, await notes(p)]);
  const importer = async (nom, texte) => {
    const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('#notesPanel [data-act="importer"]')]);
    await fc.setFiles({ name: nom, mimeType: 'application/json', buffer: Buffer.from(texte) }); await p.waitForTimeout(250);
    return toast(p);
  };
  const n0 = ex.notes.find(n => n.id === id1), vieux = Object.assign({}, ex.notes.find(n => n.id === 'arc1'), { texte: 'ancienne version', modifie: '2025-01-01T00:00:00.000Z' });
  const neuf = Object.assign({}, n0, { texte: 'version plus récente', modifie: '2030-01-01T00:00:00.000Z' });
  const fichier = { format: 'notes-koun', version: 1, notes: [neuf, vieux, { id: 'importee1', cat: 'victoire', theme: [1, 2, 3, 4], texte: 'importée', figures: [{ m: 1 }, { m: 99 }], tags: ['nul'], etoiles: 9 }, { id: 'mauvaise', cat: 'victoire', theme: [0, 2, 3, 4], texte: 'x' }, { cat: 'autre', theme: [1, 2, 3, 4], texte: 'x' }] };
  veut('import : message', await importer('notes.json', JSON.stringify(fichier)), '1 nouvelle · 1 mise à jour · 1 déjà là · 2 refusées');
  l = await notes(p);
  veut('import : note plus récente prise, ancienne ignorée, nouvelle ajoutée et nettoyée', [l.find(n => n.id === id1).texte, l.find(n => n.id === 'arc1').texte, (z => [z.figures, z.etoiles, z.tags])(l.find(n => n.id === 'importee1'))],
    ['version plus récente', autres[1].texte, [[{ m: 1, f: bases([1, 2, 3, 4])[1] }], 0, ['nul']]]);
  veut('import : un fichier qui n’est pas du JSON', await importer('photo.json', 'pas du json'), 'Ce fichier n’est pas un fichier de notes (JSON).');

  // ── 7. les trois styles, gardés au rechargement
  for (const [s, police] of [['carnet', /Georgia/], ['couleurs', /Inter/], ['neon', /Inter/]]) {
    await onglet(p, 'carnet'); await p.click('#notesPanel [data-style="' + s + '"]'); await p.waitForTimeout(40);
    const v = await p.evaluate(() => { const e = document.getElementById('notesPanel'); return [e.getAttribute('data-style'), getComputedStyle(e).fontFamily, JSON.parse(localStorage.getItem('millions_notes_ui')).style]; });
    if (v[0] !== s || v[2] !== s || !police.test(v[1])) E('style ' + s + ' : ' + JSON.stringify(v));
    if (s === 'carnet') { await p.reload({ waitUntil: 'domcontentloaded' }); await attendre(p); await p.click('#notesNav'); veut('style gardé au rechargement', await p.evaluate(() => document.getElementById('notesPanel').getAttribute('data-style')), 'carnet'); }
  }
  await p.evaluate(() => { window.__kv = KOUN4.verdict; window.__kh = KOUN4.hierarchie; });
  await charger(p, lyon); await ouvrirNote(p); for (const o of ['incidents', 'marquage', 'victoire', 'figures', 'carnet']) await onglet(p, o);
  veut('affichage seulement : fonctions du moteur inchangées après usage de la fenêtre', await p.evaluate(() => KOUN4.verdict === window.__kv && KOUN4.hierarchie === window.__kh), true);
  await ctx.close();

  // ── 8. score saisi (archive ▤) : il passe avant celui de l'archive ; penalty et rouge comparés à l'annonce du moteur comme dans les statistiques
  //       de la page (un penalty ou un rouge, quel que soit le camp, ou « Non » ; un « Possible » du moteur ne se compare pas)
  const juge = (eu, a) => a === null ? '' : ' ' + (eu === (a === 'oui') ? '✓ comme le moteur' : '≠ autre que le moteur');
  for (const [pen, rouge, lp, lr, eu] of [['R1', 'R1 et R7', 'R1 (Lyon)', 'R1 et R7 (les deux équipes)', true], ['Non', 'Non', 'non', 'non', false]]) {
    const x = lyon, k = x.slice(0, 5).join('|');
    const { ctx, p } = await ouvrirPage(1280, 900, `try { localStorage.setItem('koun_archive_scores', JSON.stringify({ ${JSON.stringify(k)}: { score: '3-1', pen: ${JSON.stringify(pen)}, rouge: ${JSON.stringify(rouge)}, le: '2026-12-11' } })); } catch (e) {}`);
    await charger(p, x); await p.click('#notesNav'); await onglet(p, 'incidents');
    veut('score saisi (penalty ' + pen + ', rouge ' + rouge + ') : le match', await textes(p, '#notesPanel .no-match li'),
      ['Score : 3-1 (score saisi)', 'Penalty : ' + lp + juge(eu, aL.inc.pen), 'Rouge : ' + lr + juge(eu, aL.inc.rouge)]);
    await onglet(p, 'victoire');
    veut('score saisi : victoire', (await textes(p, '#notesPanel .no-match li'))[1], 'Victoire de Lyon ' + (aL.resultat === '1' ? '✓ comme le moteur' : '≠ autre que le moteur'));
    await ctx.close();
  }

  // ── 8 bis. style gardé dans le navigateur : seulement s'il a été choisi
  for (const [ui, att] of [[{ onglet: 'marquage', style: 'neon', figure: null }, 'carnet'], [{ style: 'couleurs', choix: true }, 'couleurs'], [{ style: 'neon', choix: true }, 'neon'], [{ style: 'autre', choix: true }, 'carnet']]) {
    const { ctx, p } = await ouvrirPage(1280, 900, `try { localStorage.setItem('millions_notes_ui', ${JSON.stringify(JSON.stringify(ui))}); } catch (e) {}`);
    veut('style à l’ouverture avec ' + JSON.stringify(ui), await p.evaluate(() => document.getElementById('notesPanel').getAttribute('data-style')), att);
    await ctx.close();
  }

  // ── 9. de 320 à 1920 px : sous la barre, dans l'écran, sans défilement horizontal, onglets lisibles
  for (const w of [320, 390, 600, 800, 1280, 1920]) {
    const { ctx, p } = await ouvrirPage(w, w < 600 ? 844 : 900, `try { localStorage.setItem('millions_notes', ${JSON.stringify(JSON.stringify({ format: 'notes-koun', version: 1, notes: [{ id: 'mise1', cat: 'marquage', theme: tL, date: lyon[0], champ: lyon[1], e1: lyon[2], e2: lyon[3], texte: 'Une note assez longue pour remplir la carte : ' + 'mot '.repeat(60) + 'x'.repeat(150), figures: [{ m: 9 }, { m: 15 }, { m: 1 }, { m: 2 }], tags: ['les deux marquent', 'une étiquette assez longue', 'VAR'], etoiles: 3 }] }))}); } catch (e) {}`);
    await charger(p, lyon); await p.click('#notesNav'); await p.waitForTimeout(100);
    for (const o of ['incidents', 'marquage', 'victoire', 'figures', 'carnet']) {
      await onglet(p, o); if (o === 'figures') await p.click('#notesPanel [data-fig="16"]');
      const r = await p.evaluate(() => {
        const e = document.getElementById('notesPanel'), q = e.getBoundingClientRect(), nb = document.querySelector('nav.nav').getBoundingClientRect().bottom;
        const coupes = [...e.querySelectorAll('.no-o span')].filter(s => s.scrollWidth > s.clientWidth + 1).map(s => s.textContent);
        const larges = [...e.querySelectorAll('#notesCorps *')].filter(z => { const b = z.getBoundingClientRect(); return b.width && (b.right > q.right + 1 || b.left < q.left - 1); }).slice(0, 3).map(z => z.className || z.tagName);
        return { g: q.left, d: q.right, haut: q.top, bas: q.bottom, nb, l: innerWidth, h: innerHeight, defile: document.documentElement.scrollWidth > innerWidth + 1, dedans: e.scrollWidth > e.clientWidth + 1, coupes, larges };
      });
      const k = w + ' px · ' + o + ' : ';
      if (r.g < 0 || r.d > r.l) E(k + 'la fenêtre sort de l’écran (' + Math.round(r.g) + ' → ' + Math.round(r.d) + ')');
      if (r.haut < r.nb - 0.5) E(k + 'la fenêtre passe sur la barre (' + Math.round(r.haut) + ' < ' + Math.round(r.nb) + ')');
      if (r.bas > r.h + 0.5) E(k + 'la fenêtre dépasse le bas de l’écran');
      if (r.defile || r.dedans) E(k + 'défilement horizontal' + (r.dedans ? ' dans la fenêtre' : ''));
      if (r.coupes.length) E(k + 'onglets coupés : ' + r.coupes.join(', '));
      if (r.larges.length) E(k + 'éléments plus larges que la fenêtre : ' + r.larges.join(', '));
    }
    await ctx.close();
  }

  await b.close();
  if (reseau.length) E('requêtes réseau : ' + [...new Set(reseau)].slice(0, 5).join(', '));
  erreurs.forEach(e => E(e));
  console.log('Fenêtre ✎ NOTE (millions/1.html) : ' + nLus + ' matchs de l’archive lus comme le moteur ; notes, brouillons, figures, carnet, export et import, styles, affichage de 320 à 1920 px.');
  if (ecarts.length) { console.log(ecarts.length + ' écart(s) :'); ecarts.slice(0, 60).forEach(e => console.log('  - ' + e)); process.exit(1); }
  console.log('0 écart, 0 erreur de page, 0 requête réseau.');
})().catch(e => { console.error(e); process.exit(2); });
