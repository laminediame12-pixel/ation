// Contrôle de la fenêtre THÈME de la page MILLIONS (millions/1.html) après outils/millions_theme.py.
// Pour les 213 thèmes joués et 300 thèmes tirés au hasard, la page est lancée sur le thème (run), la fenêtre est ouverte, puis on lit
// ce qu'elle affiche et on le compare au moteur Koun calculé ici, hors de la page (moteur3/noyau.js, moteur4/moteur.js) :
//   · dans chaque maison, la base et la résultante dessinées (points), les niveaux activés et leur couleur, le cadre R1/R7 ;
//   · les onglets (principal, D1 … Dn, dérivés superposés), chaque thème dérivé affiché seul, et la superposition des dérivés ;
//   · le tableau de la chaîne (mères, place, verdict de chaque thème ; R1 et R7 avec figure, front, migration depuis le thème précédent et relation ;
//     la migration qui referme la boucle, 2026-12-05) et les figures absentes du thème affiché ;
//   · la petite fenêtre du verdict de chaque thème dérivé (nul, ou victoire de l'équipe 1 ou 2 avec les noms saisis), et la liste des verdicts
//     dans la vue superposée : noms saisis pour les thèmes joués, un seul nom pour les thèmes tirés au hasard, aucun pour les cas particuliers.
//   · les maisons de calcul (somme des figures), sous les figures absentes : pour des thèmes joués, tirés au hasard et particuliers, dans la vue du
//     principal, de D1 et de la superposition, chaque combinaison proposée et des choix de maisons au hasard, couche base et couche résultante, cliqués
//     dans la page : même grille et même résultat que l'outil de koun.html cliqué de la même façon sur le même thème ; les maisons choisies restent
//     quand la vue change.
//   · la fenêtre de la migration des pôles (2026-12-05), dans les vues du principal et de D1 seulement : pour R1 et R7, la maison, l'équipe, la figure et le
//     front dans le thème principal puis dans le thème de vérification, la migration et « immobile », recalculés ici (mères M1, M4, M7, M10 ; front = (n − 1) mod 4).
//   · le petit carré rouge (propriétaire, 2026-12-11) : dans les vues du principal (en bas à gauche) et de D1, la vérification (en bas à droite), la maison
//     M(F − 3) où le front direct F = g + 4 d'un pôle est posé (base, ou résultante hors M16), recalculée ici, avec son infobulle et la légende ; aucun
//     carré dans les autres vues.
// Puis la mise en page : aucun débordement horizontal ; le carré rouge dans le coin bas de sa maison, sans toucher les points ; la fenêtre du verdict et celle de la migration ne couvrent aucune maison ni l'une l'autre,
// sur ordinateur (1400 px) et sur téléphone (390 px).
// Aucune erreur de page n'est admise. Usage : node outils/verifier_millions_theme.js
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { chromium } = require('playwright');
const R = path.join(__dirname, '..'), N = require('../moteur3/noyau.js'), M = require('../moteur4/moteur.js');
const lire = f => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8'));
const tous = new Map(), aj = t => { const k = t.join('-'); if (!tous.has(k)) tous.set(k, t); };
lire('validation/scores-reels.json').forEach(x => aj(x.themes)); lire('validation/themes-18.json').forEach(x => aj(x.themes));
aj(lire('validation/lot-2.json')[0].themes[0]);
['resultats-aveugles-2026-11-23', 'resultats-aveugles-2026-11-25', 'resultats-2026-11-25', 'resultats-2026-11-26', 'resultats-2026-11-27', 'resultats-2026-11-28', 'resultats-lot-29-11-au-03-12']
  .forEach(f => lire('validation/' + f + '.json').matchs.forEach(x => aj(x.theme)));
const joues = [...tous.values()];
const hasard = Array.from({ length: 300 }, () => [0, 0, 0, 0].map(() => 1 + crypto.randomInt(16)));
const FIG = N.FIGURES.map(f => f[0]);
const NIV = n => N.niveaux(n).join('');
// Migration des pôles sur toute la chaîne (2026-12-05), recalculée ici : chaîne des dérivés (mères M1, M4, M7, M10 du précédent) jusqu'au retour ; pour chaque
// thème, figure et front de R1 et de R7, migration depuis le thème précédent (« immobile » si la figure ne change pas), relation des deux pôles ; fermeture de la boucle.
const MIGR = ['même front', 'front prédateur', 'front protecteur', 'front proie'], DUEL = ['même front', 'R7 attaque R1', 'fronts binômes', 'R1 attaque R7'];
function chaineAttendue(meres) { const ch = [], vu = new Map(), fz = n => (n - 1) % 4, md = x => ((x % 4) + 4) % 4; let x = meres.slice();
  while (!vu.has(x.join('-'))) { vu.set(x.join('-'), ch.length); ch.push(x); const bb = M.lire(x).theme.bases; x = [bb[1], bb[4], bb[7], bb[10]]; }
  const ret = vu.get(x.join('-')), Ls = ch.map(m => M.lire(m)), n = Ls.length, pas = (a, c, q) => MIGR[md(fz(c[q].figure) - fz(a[q].figure))] + (a[q].figure === c[q].figure ? ' (immobile)' : '');
  return { lignes: Ls.map((Lx, i) => ['R1', 'R7'].map(q => q + ' ' + N.nom(Lx[q].figure) + ' (' + 'ABCD'[fz(Lx[q].figure)] + ')' + (i ? ' · ' + pas(Ls[i - 1], Lx, q) : '')).join('') + DUEL[md(fz(Lx.R7.figure) - fz(Lx.R1.figure))]),
    ferme: 'R1 ' + pas(Ls[n - 1], Ls[ret], 'R1') + ' · R7 ' + pas(Ls[n - 1], Ls[ret], 'R7'), retour: ret ? 'D' + ret : 'le principal' }; }
const PARNIV = {}; for (let n = 1; n <= 16; n++) PARNIV[NIV(n)] = n;
const sansDerive = [], retourPrincipal = [];
for (let a = 1; a <= 16 && (sansDerive.length < 3 || retourPrincipal.length < 3); a++) for (let b = 1; b <= 16; b++) for (let c = 1; c <= 16; c++) for (let d = 1; d <= 16; d++) {
  const T = M.themesDerives(M.lire([a, b, c, d]));
  if (!T.derives.length && sansDerive.length < 3) sansDerive.push([a, b, c, d]);
  else if (T.derives.length && !T.retour && retourPrincipal.length < 3) retourPrincipal.push([a, b, c, d]);
}
// Cas particuliers : thèmes sans dérivé (point fixe), chaînes qui reviennent sur le principal, chaîne la plus longue (6 dérivés)
const speciaux = [...sansDerive, ...retourPrincipal, [1, 1, 3, 1]];

// Ce que la page affiche, lu dans le DOM (une vue : principal, Dk ou superposition)
function lireVue() {
  const lirePts = el => el ? [...el.children].map(r => r.classList.contains('two') ? '2' : '1').join('') : null;
  const actives = el => el ? [...el.children].map((r, i) => { const d = r.querySelector('.dot.k-act'); return d ? i + ':' + ['k-a1', 'k-a7', 'k-aj', 'k-a17'].find(c => d.classList.contains(c)) : null; }).filter(Boolean) : [];
  const cases = {};
  document.querySelectorAll('#themePyramid .k-cell').forEach(c => {
    const h = +c.dataset.h, b = c.querySelector('.k-base > .k-pts'), r = c.querySelector('.k-res > .k-pts');
    cases[h] = { base: lirePts(b), resu: lirePts(r), act: actives(r), r1: c.classList.contains('r1'), r7: c.classList.contains('r7'),
      supB: [...c.querySelectorAll('.k-base .k-sup .k-sup-f')].map(s => lirePts(s.querySelector('.k-pts')) + (s.classList.contains('k-eq') ? '=' : '')),
      supR: [...c.querySelectorAll('.k-res .k-sup .k-sup-f')].map(s => lirePts(s.querySelector('.k-pts')) + (s.classList.contains('k-eq') ? '=' : '')) };
  });
  return {
    cases, onglets: [...document.querySelectorAll('#kounThemeBar .k-tab')].map(b => b.textContent + (b.classList.contains('on') ? '*' : '')),
    absentes: [...document.querySelectorAll('#themeWindowInfo .k-abs-c b')].map(b => +b.textContent.split(' · ')[0]),
    absTitre: (document.querySelector('#themeWindowInfo .k-abs-t') || {}).textContent || '',
    anciennesCases: document.querySelectorAll('#themeWindowInfo .theme-info-box').length,
    chaine: [...document.querySelectorAll('#kounThemeNote .k-chaine tr.k-lien')].map(tr => [...tr.cells].map(td => td.textContent)),
    fermeture: (x => x ? x.textContent : '')(document.querySelector('#kounThemeNote .k-chaine tr[data-mg="f"]')),
    avert: !!document.querySelector('#kounThemeBar .k-warn'), err: !!document.querySelector('#themePyramid .k-err'),
    verdict: (v => v ? { r: v.dataset.r, txt: v.textContent } : null)(document.querySelector('#themePyramid .k-vd:not(.k-vd-liste)')),
    liste: [...document.querySelectorAll('#themePyramid .k-vd-li')].map(x => ({ r: x.dataset.r, txt: x.textContent })),
    mgFen: document.querySelectorAll('#themePyramid .k-mg').length, migration: [...document.querySelectorAll('#themePyramid .k-mg-p')].map(x => ({ p: x.dataset.p, txt: x.textContent })),
    anta: [...document.querySelectorAll('#themePyramid .k-anta')].map(x => ({ h: +x.closest('.k-cell').dataset.h, cote: x.classList.contains('k-anta-g') ? 'g' : x.classList.contains('k-anta-d') ? 'd' : '?', p: x.dataset.anta || '', t: x.title })),
    leg: (document.querySelector('#kounThemeNote .k-leg') || {}).textContent || ''
  };
}

// Carré rouge (2026-12-11), recalculé ici : pour chaque pôle de figure g, son front direct F = g + 4 dans la maison de son antagoniste M(F − 3), en base,
// ou en résultante hors M16 ; une maison peut porter les deux pôles (même front direct).
function antaAttendu(Ls) { const m = new Map();
  ['R1', 'R7'].forEach(q => { const g = Ls[q].figure, F = (g + 3) % 16 + 1, A = (F + 12) % 16 + 1, couche = Ls.base(A) === F ? 'base' : A < 16 && Ls.resu(A) === F ? 'résultante' : null; if (!couche) return;
    const e = m.get(A) || { h: A, poles: [], textes: [] }; e.poles.push(q); e.textes.push('front direct de ' + q + ' (' + N.nom(g) + ') : ' + N.nom(F) + ' en ' + couche + ' de M' + A); m.set(A, e); });
  return [...m.values()].sort((a, b) => a.h - b.h); }
function controlerAnta(nom, q, Ls, cote, ecarts) {
  const att = cote ? antaAttendu(Ls) : [], lu = q.anta.slice().sort((a, b) => a.h - b.h);
  if (lu.map(x => 'M' + x.h + x.cote + ' ' + x.p).join(', ') !== att.map(x => 'M' + x.h + cote + ' ' + x.poles.join(' ')).join(', ')) ecarts.push(nom + ' : carrés rouges « ' + lu.map(x => 'M' + x.h + x.cote + ' ' + x.p).join(', ') + ' », attendus « ' + att.map(x => 'M' + x.h + cote + ' ' + x.poles.join(' ')).join(', ') + ' »');
  lu.forEach(x => { const a = att.find(y => y.h === x.h); if (a && !(a.textes.every(t => x.t.includes(t)) && (cote === 'd') === x.t.startsWith('vérification · '))) ecarts.push(nom + ' : infobulle du carré rouge M' + x.h + ' « ' + x.t + ' »'); });
  const leg = cote ? 'carré rouge en bas ' + (cote === 'd' ? 'à droite' : 'à gauche') + ' : front direct d’un pôle dans la maison de son antagoniste (base ou résultante)' : null;
  if (leg ? !q.leg.includes(leg) : q.leg.includes('carré rouge')) ecarts.push(nom + ' : légende du carré rouge « ' + q.leg.slice(-140) + ' »');
  return lu.length; }

// Textes attendus du verdict : l'équipe 1 (domicile) est R1, l'équipe 2 (extérieur) est R7 ; sans nom saisi, « équipe 1 », « équipe 2 »
const nomEq = (E, c) => E[c === '1' ? 0 : 1] || 'équipe ' + c;
const texteVerdict = (r, E) => r === 'N' ? 'N · nul' : r + ' · victoire de ' + nomEq(E, r);
function controlerFenetre(nom, q, V, E, ecarts) {
  if (!q.verdict) { ecarts.push(nom + ' : pas de fenêtre de verdict'); return; }
  if (q.verdict.r !== V) ecarts.push(nom + ' : fenêtre de verdict ' + q.verdict.r + ', moteur ' + V);
  const att = V === 'N' ? ['MATCH NUL', nomEq(E, '1') + ' – ' + nomEq(E, '2')] : ['VICTOIRE', nomEq(E, V), 'équipe ' + V + ' · ' + (V === '1' ? 'domicile · R1' : 'extérieur · R7')];
  att.forEach(t => { if (!q.verdict.txt.includes(t)) ecarts.push(nom + ' : la fenêtre de verdict « ' + q.verdict.txt + ' » ne contient pas « ' + t + ' »'); });
}

// Fenêtre de la migration des pôles, recalculée ici : chaque pôle garde sa maison ; relation = front dans la vérification − front dans le principal (mod 4).
const MIG = ['même front', 'front prédateur', 'front protecteur', 'front proie'];
function controlerMigration(nom, q, L0, E, ecarts) {
  const b = L0.theme.bases, LV = M.lire([b[1], b[4], b[7], b[10]]), fz = n => (n - 1) % 4, FR = 'ABCD';
  if (q.mgFen !== 1 || q.migration.length !== 2) { ecarts.push(nom + ' : fenêtre de la migration ' + q.mgFen + ', ' + q.migration.length + ' lignes'); return; }
  ['R1', 'R7'].forEach((p, i) => {
    const a = L0[p].figure, v = LV[p].figure, h = L0[p].maison, rel = ((fz(v) - fz(a)) % 4 + 4) % 4, t = q.migration[i];
    if (LV[p].maison !== h) ecarts.push(nom + ' : ' + p + ' change de maison dans la vérification');
    const att = [p + 'M' + h + ' · ' + nomEq(E, p === 'R1' ? '1' : '2'), N.nom(a) + ' ' + FR[fz(a)] + ' → ' + N.nom(v) + ' ' + FR[fz(v)], MIG[rel] + (a === v ? ' · immobile' : '')];
    if (t.p !== p || att.some(x => !t.txt.includes(x)) || (a !== v && t.txt.includes('immobile'))) ecarts.push(nom + ' : migration « ' + t.txt + ' », attendue « ' + att.join(' | ') + ' »');
  });
}

// Comparaison d'une vue au moteur
function controler(nom, q, Ls, D, ecarts) {
  const fz = n => (n - 1) % 4, z1 = fz(Ls.R1.figure), z7 = fz(Ls.R7.figure);
  for (let h = 1; h <= 16; h++) {
    const c = q.cases[h], b = Ls.base(h), r = Ls.resu(h);
    if (!c) { ecarts.push(nom + ' : M' + h + ' absente de la pyramide'); continue; }
    if (c.base !== NIV(b)) ecarts.push(nom + ' : M' + h + ' base dessinée ' + c.base + ', moteur ' + NIV(b) + ' (' + N.nom(b) + ')');
    if (c.resu !== NIV(r)) ecarts.push(nom + ' : M' + h + ' résultante dessinée ' + c.resu + ', moteur ' + NIV(r) + ' (' + N.nom(r) + ')');
    const z = fz(b), cl = z === z1 && z === z7 ? 'k-a17' : z === z1 ? 'k-a1' : z === z7 ? 'k-a7' : 'k-aj';
    const att = N.niveaux(b).map((x, i) => x === 1 && N.niveaux(r)[i] === 2 ? i + ':' + cl : null).filter(Boolean);
    if (c.act.join(' ') !== att.join(' ')) ecarts.push(nom + ' : M' + h + ' niveaux activés ' + c.act.join(' ') + ', attendus ' + att.join(' '));
    if (c.r1 !== (Ls.R1.maison === h) || c.r7 !== (Ls.R7.maison === h && Ls.R1.maison !== h)) ecarts.push(nom + ' : M' + h + ' cadre R1/R7');
    const sb = D ? D.map(x => NIV(x.base(h)) + (x.base(h) === b ? '=' : '')) : [], sr = D ? D.map(x => NIV(x.resu(h)) + (x.resu(h) === r ? '=' : '')) : [];
    if (c.supB.join(' ') !== sb.join(' ') || c.supR.join(' ') !== sr.join(' ')) ecarts.push(nom + ' : M' + h + ' superposition ' + c.supB.join(',') + ' / ' + c.supR.join(',') + ', attendue ' + sb.join(',') + ' / ' + sr.join(','));
  }
  const pres = new Set(); for (let h = 1; h <= 16; h++) { pres.add(Ls.base(h)); pres.add(Ls.resu(h)); }
  const ab = []; for (let n = 1; n <= 16; n++) if (!pres.has(n)) ab.push(n);
  if (q.absentes.join(',') !== ab.join(',')) ecarts.push(nom + ' : figures absentes ' + q.absentes.join(',') + ', moteur ' + ab.join(','));
  if (q.anciennesCases) ecarts.push(nom + ' : les anciennes cases R1/R7/VALIDATION/THÈME PRINCIPAL sont encore là');
  if (q.avert) ecarts.push(nom + ' : avertissement « maisons différentes du moteur »');
  if (q.err) ecarts.push(nom + ' : erreur du moteur dans la fenêtre');
}

(async () => {
  const b = await chromium.launch(), erreurs = [], ecarts = [];
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  p.on('pageerror', e => erreurs.push('pageerror : ' + e.message));
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_|net::/.test(m.text())) erreurs.push('console : ' + m.text()); });
  await p.goto('file://' + path.join(R, 'millions/1.html'), { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => typeof run === 'function' && typeof kounThemeWindowUI === 'function' && window.KOUN4, null, { timeout: 30000 });
  let vues = 0;
  const stats = { themes: 0, derives: {}, absentes: {}, actives: 0, fenetres: 0, migrations: 0, chaines: 0, carres: 0 };
  const EQUIPES = { 'spéciaux': ['', ''], 'joués': ['Barcelone', 'Real Madrid'], 'hasard': ['Al Ahly', ''] };
  for (const [lot, liste] of [['spéciaux', speciaux], ['joués', joues], ['hasard', hasard]]) {
    const E = EQUIPES[lot];
    const pages = await p.evaluate(({ L, FIG, src, E }) => {
      const lireVue = eval('(' + src + ')');
      document.getElementById('infoHome').value = E[0]; document.getElementById('infoAway').value = E[1];
      return L.map(m => {
        run({ mothersOverride: m.map(n => FIG[n - 1]) }); openThemeWindow();
        const r = { P: lireVue() }, nD = r.P.onglets.filter(o => /^D\d/.test(o)).length;
        for (let k = 1; k <= nD; k++) { kounThemeVue(String(k)); r['D' + k] = lireVue(); }
        if (nD) { kounThemeVue('S'); r.S = lireVue(); }
        kounThemeVue('P'); r.retour = lireVue().onglets.find(o => o.endsWith('*'));
        return r;
      });
    }, { L: liste, FIG, src: lireVue.toString(), E });
    pages.forEach((r, i) => {
      const m = liste[i], L0 = M.lire(m), TD = M.themesDerives(L0), nD = TD.derives.length, nom = lot + ' ' + m.join('-');
      stats.themes++; stats.derives[nD] = (stats.derives[nD] || 0) + 1;
      const att = ['THÈME PRINCIPAL*'].concat(TD.derives.map((x, k) => 'D' + (k + 1))).concat(nD ? ['DÉRIVÉS SUPERPOSÉS'] : []);
      if (r.P.onglets.join('|') !== att.join('|')) ecarts.push(nom + ' : onglets ' + r.P.onglets.join('|') + ', attendus ' + att.join('|'));
      controler(nom + ' principal', r.P, L0, null, ecarts); vues++; stats.carres += controlerAnta(nom + ' principal', r.P, L0, 'g', ecarts);
      if (r.P.verdict || r.P.liste.length) ecarts.push(nom + ' : fenêtre de verdict dans la vue du thème principal');
      controlerMigration(nom + ' principal', r.P, L0, E, ecarts); stats.migrations++;
      if (!/THÈME PRINCIPAL/.test(r.P.absTitre)) ecarts.push(nom + ' : titre des figures absentes « ' + r.P.absTitre + ' »');
      const pres = new Set(); for (let h = 1; h <= 16; h++) { pres.add(L0.base(h)); pres.add(L0.resu(h)); } stats.absentes[16 - pres.size] = (stats.absentes[16 - pres.size] || 0) + 1;
      for (let h = 1; h < 16; h++) stats.actives += N.niveaux(L0.base(h)).filter((x, j) => x === 1 && N.niveaux(L0.resu(h))[j] === 2).length;
      const LD = TD.derives.map(x => M.lire(x));
      LD.forEach((Lk, k) => {
        const q = r['D' + (k + 1)];
        if (!q) { ecarts.push(nom + ' : vue D' + (k + 1) + ' non affichée'); return; }
        controler(nom + ' D' + (k + 1), q, Lk, null, ecarts); vues++; stats.carres += controlerAnta(nom + ' D' + (k + 1), q, Lk, k === 0 ? 'd' : null, ecarts);
        controlerFenetre(nom + ' D' + (k + 1), q, M.verdict(Lk).decision.resultat, E, ecarts); stats.fenetres++;
        if (k === 0) { controlerMigration(nom + ' D1', q, L0, E, ecarts); stats.migrations++; }
        else if (q.mgFen) ecarts.push(nom + ' D' + (k + 1) + ' : fenêtre de la migration hors des deux thèmes');
        if (!q.onglets.includes('D' + (k + 1) + '*')) ecarts.push(nom + ' : onglet D' + (k + 1) + ' non marqué');
        if (!q.absTitre.includes('D' + (k + 1))) ecarts.push(nom + ' : titre des figures absentes de D' + (k + 1) + ' « ' + q.absTitre + ' »');
      });
      if (nD) {
        controler(nom + ' superposition', r.S, L0, LD, ecarts); vues++; controlerAnta(nom + ' superposition', r.S, L0, null, ecarts);
        const lignes = [L0].concat(LD), meres = [m].concat(TD.derives), CA = chaineAttendue(m);
        if (r.S.verdict) ecarts.push(nom + ' : fenêtre d\'un seul verdict dans la vue superposée');
        if (r.S.mgFen) ecarts.push(nom + ' : fenêtre de la migration dans la vue superposée');
        if (r.S.liste.length !== nD) ecarts.push(nom + ' : liste des verdicts des dérivés, ' + r.S.liste.length + ' lignes pour ' + nD + ' dérivés');
        r.S.liste.forEach((x, k) => { const V = LD[k] && M.verdict(LD[k]).decision.resultat, t = V === 'N' ? 'nul' : nomEq(E, V);
          if (x.r !== V || !x.txt.startsWith('D' + (k + 1) + V) || !x.txt.includes(t)) ecarts.push(nom + ' : liste des verdicts, ligne « ' + x.txt + ' », moteur D' + (k + 1) + ' ' + V + ' ' + t); });
        if (r.S.chaine.length !== lignes.length) ecarts.push(nom + ' : tableau de la chaîne, ' + r.S.chaine.length + ' lignes');
        r.S.chaine.forEach((c, k) => {
          const v = M.verdict(lignes[k]).decision.resultat, place = k >= TD.retour ? 'boucle' : 'avant la boucle';
          if (c[1] !== meres[k].join('-') || c[2] !== place || c[4] !== texteVerdict(v, E)) ecarts.push(nom + ' : ligne ' + c[0] + ' du tableau ' + c.join(' | ') + ', moteur ' + meres[k].join('-') + ' ' + place + ' ' + v);
          if (c[3] !== CA.lignes[k]) ecarts.push(nom + ' : ligne ' + c[0] + ', pôles « ' + c[3] + ' », attendu « ' + CA.lignes[k] + ' »');
        });
        if (!r.S.fermeture.includes('revient sur ' + CA.retour + ' ') || !r.S.fermeture.endsWith('migration qui referme la boucle : ' + CA.ferme)) ecarts.push(nom + ' : fermeture de la boucle « ' + r.S.fermeture + ' », attendu « ' + CA.ferme + ' »');
        stats.chaines++;
      }
      if (r.retour !== 'THÈME PRINCIPAL*') ecarts.push(nom + ' : retour au principal');
    });
  }
  // Changement de thème : la vue revient au principal
  const remise = await p.evaluate(FIG => { run({ mothersOverride: [4, 6, 2, 2].map(n => FIG[n - 1]) }); openThemeWindow(); kounThemeVue('2'); run({ mothersOverride: [12, 3, 7, 9].map(n => FIG[n - 1]) }); return document.querySelector('#kounThemeBar .k-tab.on').textContent; }, FIG);
  if (remise !== 'THÈME PRINCIPAL') ecarts.push('changement de thème : la vue reste sur « ' + remise + ' »');

  // Maisons de calcul : la page et koun.html, cliquées de la même façon sur le même thème, donnent la même grille et le même résultat.
  const kp = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  kp.on('pageerror', e => erreurs.push('koun.html pageerror : ' + e.message));
  await kp.goto('file://' + path.join(R, 'koun.html'), { waitUntil: 'domcontentloaded' });
  await kp.waitForFunction(() => window.CALC && window.KOUN4, null, { timeout: 30000 });
  const nPre = 11, nImp = M.combinaisonsListe().length, hasardMaisons = n => { const t = new Set(); while (t.size < n) t.add(1 + crypto.randomInt(16)); return [...t]; };
  const choix = [];
  for (let i = 0; i < nPre; i++) choix.push({ t: 'p', i }); for (let i = 0; i < nImp; i++) choix.push({ t: 'c', i });
  [1, 2, 3, 5, 8, 16].forEach(n => choix.push({ h: hasardMaisons(n) })); choix.push({ h: [] });
  const norm = t => t.replace(/\s+/g, ' ').trim().replace('Sélectionne au moins deux maisons.', 'Sélectionnez au moins deux maisons.');
  const statsCalc = { themes: 0, resultats: 0 };
  const lotCalc = speciaux.concat(joues.slice(0, 40), hasard.slice(0, 40));
  for (const m of lotCalc) {
    const L0 = M.lire(m), TD = M.themesDerives(L0), nom = 'calcul ' + m.join('-');
    const vuesC = [['P', m, 'THÈME PRINCIPAL']].concat(TD.derives.length ? [['1', TD.derives[0], 'D1'], ['S', m, 'THÈME PRINCIPAL']] : []);
    const page = await p.evaluate(({ m, FIG, vuesC, choix }) => {
      run({ mothersOverride: m.map(n => FIG[n - 1]) }); openThemeWindow();
      const lire = () => ({ g: document.getElementById('kounCalcGrid').textContent, o: document.getElementById('kounCalcOut').textContent,
        cl: document.getElementById('kounCalcOut').className, on: [...document.querySelectorAll('#kounCalcGrid .on')].map(x => +x.dataset.h) });
      const r = {};
      for (const [v] of vuesC) {
        kounThemeVue(v);
        const info = document.getElementById('themeWindowInfo'), enfants = [...info.children].map(x => x.className);
        const z = { titre: document.querySelector('#kounCalc .k-calc-t').firstChild.textContent, ordre: enfants.join(' '), debut: lire().on, res: [] };
        for (const couche of ['base', 'res']) {
          const sel = document.querySelector('#kounCalc select'); sel.value = couche; sel.dispatchEvent(new Event('change'));
          for (const c of choix) {
            if (c.t) document.querySelectorAll('#kounCalc .k-calc-pre button')[c.t === 'p' ? c.i : 11 + c.i].click();
            else { [...document.querySelectorAll('#kounCalc .k-calc-c button')].find(x => x.textContent === 'Effacer').click(); c.h.forEach(h => document.querySelector('#kounCalcGrid button[data-h="' + h + '"]').click()); }
            z.res.push(lire());
          }
        }
        r[v] = z;
      }
      closeThemeWindow(); return r;
    }, { m, FIG, vuesC, choix });
    statsCalc.themes++;
    let dernier = null;
    for (const [v, mv, titre] of vuesC) {
      const z = page[v];
      if (z.titre !== 'MAISONS DE CALCUL : SOMME DES FIGURES · ' + titre) ecarts.push(nom + ' vue ' + v + ' : titre « ' + z.titre + ' »');
      if (z.ordre !== 'k-abs k-calc') ecarts.push(nom + ' vue ' + v + ' : bas de la fenêtre « ' + z.ordre + ' », attendu les figures absentes puis les maisons de calcul');
      if (dernier && z.debut.join() !== dernier.join()) ecarts.push(nom + ' vue ' + v + ' : maisons choisies perdues au changement de vue (' + z.debut.join(',') + ' au lieu de ' + dernier.join(',') + ')');
      const ref = await kp.evaluate(({ mv, choix }) => {
        CALC.maj(mv);
        const r = [], lay = document.getElementById('cLay');
        for (const couche of ['base', 'res']) {
          lay.value = couche; lay.onchange();
          for (const c of choix) {
            if (c.t) document.querySelector(c.t === 'p' ? '#cPre button[data-i="' + c.i + '"]' : '#cPre button[data-c="' + c.i + '"]').click();
            else { document.getElementById('cClr').click(); c.h.forEach(h => document.querySelector('#cGrid .hp[data-h="' + h + '"]').click()); }
            const o = document.getElementById('cOut');
            r.push({ g: document.getElementById('cGrid').textContent, o: o.textContent, cl: o.className, on: [...document.querySelectorAll('#cGrid .hp.on')].map(x => +x.getAttribute('data-h')) });
          }
        }
        return r;
      }, { mv, choix });
      ref.forEach((k, i) => {
        const q = z.res[i], c = choix[i % choix.length], quoi = nom + ' vue ' + v + ' couche ' + (i < choix.length ? 'base' : 'résultante') + ' ' + (c.t ? c.t + c.i : 'maisons ' + c.h.join(','));
        statsCalc.resultats++;
        if (norm(q.g) !== norm(k.g)) ecarts.push(quoi + ' : grille « ' + norm(q.g) + ' », koun.html « ' + norm(k.g) + ' »');
        if (norm(q.o) !== norm(k.o)) ecarts.push(quoi + ' : résultat « ' + norm(q.o) + ' », koun.html « ' + norm(k.o) + ' »');
        const pr = x => /\bpr\b/.test(x) ? 'présente' : /\bab\b/.test(x) ? 'absente' : 'aucun';
        if (pr(q.cl) !== pr(k.cl)) ecarts.push(quoi + ' : présence ' + pr(q.cl) + ', koun.html ' + pr(k.cl));
        if (q.on.join() !== k.on.slice().sort((x, y) => x - y).join()) ecarts.push(quoi + ' : maisons choisies ' + q.on.join(',') + ', koun.html ' + k.on.join(','));
      });
      dernier = z.res[z.res.length - 1].on;
    }
  }
  await kp.close();

  // Mise en page, ordinateur et téléphone : aucun débordement, dans chaque vue
  const mesures = [];
  for (const [nomE, vp] of [['ordinateur', { width: 1400, height: 1000 }], ['téléphone', { width: 390, height: 844 }]]) {
    await p.setViewportSize(vp);
    for (const m of [[1, 1, 3, 1], [4, 6, 2, 2], [12, 3, 7, 9], [3, 9, 7, 16], [3, 16, 2, 7], [12, 6, 1, 9], [7, 16, 3, 12]]) { // les deux derniers : carré rouge dans la maison d'un pôle
      const r = await p.evaluate(({ m, FIG }) => {
        run({ mothersOverride: m.map(n => FIG[n - 1]) }); openThemeWindow();
        const out = [], vues = ['P'].concat([...document.querySelectorAll('#kounThemeBar .k-tab')].slice(1).map((b, i, a) => i === a.length - 1 && /SUPER/.test(b.textContent) ? 'S' : String(i + 1)));
        for (const v of vues) {
          kounThemeVue(v);
          const w = document.getElementById('themeWindow'), cells = [...document.querySelectorAll('#themePyramid .k-cell')];
          const deb = cells.filter(c => c.scrollWidth > c.clientWidth + 1 || [...c.querySelectorAll('.k-pts')].some(x => { const a = x.getBoundingClientRect(), z = c.getBoundingClientRect(); return a.left < z.left - 1 || a.right > z.right + 1; })).map(c => 'M' + c.dataset.h);
          const fv = document.querySelector('#themePyramid .k-vd'), fr = fv && fv.getBoundingClientRect(), py = document.getElementById('themePyramid').getBoundingClientRect();
          const couvre = fr ? cells.filter(c => { const z = c.getBoundingClientRect(); return fr.left < z.right && fr.right > z.left && fr.top < z.bottom && fr.bottom > z.top; }).map(c => 'M' + c.dataset.h) : [];
          if (fr && (fr.left < py.left - 1 || fr.right > py.right + 1 || fv.scrollWidth > fv.clientWidth + 1)) couvre.push('hors de la pyramide');
          const fm = document.querySelector('#themePyramid .k-mg'), mr = fm && fm.getBoundingClientRect(), sur = (u, z) => u.left < z.right && u.right > z.left && u.top < z.bottom && u.bottom > z.top;
          const couvreM = mr ? cells.filter(c => sur(mr, c.getBoundingClientRect())).map(c => 'M' + c.dataset.h) : [];
          if (mr && fr && sur(mr, fr)) couvreM.push('la fenêtre du verdict');
          if (mr && (mr.left < py.left - 1 || mr.right > py.right + 1 || fm.scrollWidth > fm.clientWidth + 1 || [...fm.querySelectorAll('div')].some(x => x.scrollWidth > x.clientWidth + 1))) couvreM.push('hors de la pyramide ou texte qui déborde');
          const kc = document.getElementById('kounCalc'), calc = kc ? kc.scrollWidth - kc.clientWidth + [...kc.querySelectorAll('.k-calc-m,.k-calc-b')].filter(x => x.scrollWidth > x.clientWidth + 1).length : -1;
          // coin mesuré au bord intérieur de la maison (la bordure des maisons des pôles peut être plus épaisse)
          const sq = [...document.querySelectorAll('#themePyramid .k-anta')].map(x => { const c = x.closest('.k-cell'), a = x.getBoundingClientRect(), z0 = c.getBoundingClientRect(), s = getComputedStyle(c), g = x.classList.contains('k-anta-g');
            const z = { top: z0.top + parseFloat(s.borderTopWidth), left: z0.left + parseFloat(s.borderLeftWidth), right: z0.right - parseFloat(s.borderRightWidth), bottom: z0.bottom - parseFloat(s.borderBottomWidth) };
            const coin = a.width >= 5 && a.top >= z.top && a.left >= z.left - 0.5 && a.right <= z.right + 0.5 && a.bottom <= z.bottom + 0.5 && z.bottom - a.bottom <= 4 && (g ? a.left - z.left <= 4 : z.right - a.right <= 4);
            const touche = [...c.querySelectorAll('.dot')].some(d => { const e = d.getBoundingClientRect(); return e.width && a.left < e.right && a.right > e.left && a.top < e.bottom && a.bottom > e.top; });
            return 'M' + c.dataset.h + (coin ? '' : ' hors du coin') + (touche ? ' sur les points' : ''); });
          out.push({ v, page: document.documentElement.scrollWidth - window.innerWidth, fenetre: w.scrollWidth - w.clientWidth, deb, couvre, verdict: !!fv, haut: Math.round(py.height), calc, couvreM, migration: !!fm, sq });
        }
        closeThemeWindow(); return out;
      }, { m, FIG });
      r.forEach(x => {
        mesures.push(nomE + ' ' + m.join('-') + ' ' + x.v + ' : pyramide ' + x.haut + ' px' + (x.sq.length ? ', carré rouge ' + x.sq.join(' ') : ''));
        x.sq.filter(s => / hors du coin| sur les points/.test(s)).forEach(s => ecarts.push(nomE + ' ' + m.join('-') + ' vue ' + x.v + ' : carré rouge ' + s));
        if (x.fenetre > 0) ecarts.push(nomE + ' ' + m.join('-') + ' vue ' + x.v + ' : la fenêtre déborde de ' + x.fenetre + ' px');
        if (x.calc !== 0) ecarts.push(nomE + ' ' + m.join('-') + ' vue ' + x.v + ' : maisons de calcul ' + (x.calc < 0 ? 'absentes' : 'qui débordent (' + x.calc + ')'));
        if (x.deb.length) ecarts.push(nomE + ' ' + m.join('-') + ' vue ' + x.v + ' : figures qui sortent de leur case ' + x.deb.join(' '));
        if (x.couvre.length) ecarts.push(nomE + ' ' + m.join('-') + ' vue ' + x.v + ' : la fenêtre du verdict couvre ' + x.couvre.join(' '));
        if (x.verdict !== (x.v !== 'P')) ecarts.push(nomE + ' ' + m.join('-') + ' vue ' + x.v + ' : fenêtre du verdict ' + (x.verdict ? 'présente' : 'absente'));
        if (x.couvreM.length) ecarts.push(nomE + ' ' + m.join('-') + ' vue ' + x.v + ' : la fenêtre de la migration couvre ' + x.couvreM.join(' '));
        if (x.migration !== (x.v === 'P' || x.v === '1')) ecarts.push(nomE + ' ' + m.join('-') + ' vue ' + x.v + ' : fenêtre de la migration ' + (x.migration ? 'présente' : 'absente'));
      });
    }
  }
  await b.close();
  console.log(stats.themes + ' thèmes lancés dans la page, ' + vues + ' vues de la fenêtre comparées au moteur, ' + stats.fenetres + ' fenêtres de verdict des dérivés, ' + stats.migrations + ' fenêtres de la migration des pôles, ' + stats.chaines + ' chaînes avec la migration des pôles sur tous les dérivés, ' + stats.carres + ' carrés rouges (principal et D1)');
  console.log('  thèmes dérivés par thème : ' + JSON.stringify(stats.derives) + ' · figures absentes par thème : ' + JSON.stringify(stats.absentes) + ' · niveaux activés (M1 à M15, thèmes principaux) : ' + stats.actives);
  console.log('Maisons de calcul : ' + statsCalc.themes + ' thèmes, ' + statsCalc.resultats + ' résultats comparés à koun.html (combinaisons proposées et maisons au hasard, couches base et résultante)');
  mesures.forEach(x => console.log('  ' + x));
  console.log('Écarts : ' + ecarts.length); ecarts.slice(0, 30).forEach(e => console.log('  ' + e));
  console.log('Erreurs de page : ' + erreurs.length); [...new Set(erreurs)].slice(0, 20).forEach(e => console.log('  ' + e));
  process.exit(ecarts.length || erreurs.length ? 1 : 0);
})();
