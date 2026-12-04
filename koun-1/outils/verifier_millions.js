// Contrôle de la page MILLIONS (millions/1.html) après la migration du verdict Koun (outils/millions_verdict.py).
// Pour les 213 thèmes joués et 300 thèmes tirés au hasard : la page est lancée sur le thème (run), puis on compare
//   · le verdict publié (case « VERDICT FINAL ») au verdict du moteur Koun calculé ici, hors de la page (moteur4/moteur.js) ;
//   · les 16 maisons et R1/R7 de la page à ceux du noyau Koun ;
//   · la validation FI-5 affichée à celle du moteur.
// Aucune erreur de page n'est admise. Usage : node outils/verifier_millions.js
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { chromium } = require('playwright');
const R = path.join(__dirname, '..'), N = require('../moteur3/noyau.js'), M = require('../moteur4/moteur.js');
const lire = f => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8'));
const tous = new Map(), aj = (t, date) => { const k = t.join('-'); if (!tous.has(k)) tous.set(k, { m: t, date: date || null }); };
lire('validation/scores-reels.json').forEach(x => aj(x.themes, x.date)); lire('validation/themes-18.json').forEach(x => aj(x.themes));
aj(lire('validation/lot-2.json')[0].themes[0]);
['resultats-aveugles-2026-11-23', 'resultats-aveugles-2026-11-25', 'resultats-2026-11-25', 'resultats-2026-11-26', 'resultats-2026-11-27', 'resultats-2026-11-28', 'resultats-lot-29-11-au-03-12']
  .forEach(f => lire('validation/' + f + '.json').matchs.forEach(x => aj(x.theme, x.date)));
const joues = [...tous.values()];
const hasard = Array.from({ length: 300 }, () => ({ m: [0, 0, 0, 0].map(() => 1 + crypto.randomInt(16)), date: null }));
const FIG = N.FIGURES.map(f => f[0]);

(async () => {
  const b = await chromium.launch(), p = await b.newPage(), erreurs = [];
  p.on('pageerror', e => erreurs.push('pageerror : ' + e.message));
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_|net::/.test(m.text())) erreurs.push('console : ' + m.text()); });
  await p.goto('file://' + path.join(R, 'millions/1.html'), { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => typeof run === 'function' && typeof kounTribunal === 'function' && window.KOUN4, null, { timeout: 30000 });
  const ecarts = [], stats = { themes: 0 }, parLot = {};
  for (const [lot, liste] of [['joués', joues], ['hasard', hasard]]) {
    const pages = await p.evaluate(({ L, FIG }) => L.map(x => {
      const info = document.getElementById('infoDate'); if (info) info.value = x.date || '';
      run({ mothersOverride: x.m.map(n => FIG[n - 1]) });
      const z = window.MILLIONS.last, t = z.theme;
      return { v1n2: document.getElementById('v1n2').textContent.trim(), koun: z.e4.koun && z.e4.koun.resultat, fi: z.e4.koun && z.e4.koun.fiabilite, source: z.e4.source,
        tribunal: z.e4.tribunal && z.e4.tribunal.winner, ok: !!z.integrity.ok, maisons: Array.from({ length: 16 }, (_, i) => t[i + 1]), r1: z.e1.rot.r1, r7: z.e1.rot.r7,
        panneau: (document.getElementById('kounVerdictPanel').innerText || '').split('\n')[0], audit: document.getElementById('finalVerdictAudit').textContent };
    }), { L: liste, FIG });
    pages.forEach((q, i) => {
      const x = liste[i], L = M.lire(x.m), V = M.verdict(L).decision.resultat, T = N.construire(x.m), P = N.poles(T);
      const j = x.date ? new Date(x.date + 'T12:00:00Z').getUTCDay() : undefined, fi = M.fiabilite(L, j), nom = lot + ' ' + x.m.join('-');
      const S = parLot[lot] = parLot[lot] || { themes: 0, publies: 0, accordTribunal: 0 };
      stats.themes++; S.themes++; if (q.ok) S.publies++;
      if ({ R1: '1', R7: '2', N: 'N' }[q.tribunal] === V) S.accordTribunal++;
      if (q.source !== 'KOUN') ecarts.push(nom + ' : source du verdict ' + q.source);
      if (q.koun !== V) ecarts.push(nom + ' : verdict Koun de la page ' + q.koun + ', moteur ' + V);
      if (q.ok && q.v1n2 !== V) ecarts.push(nom + ' : case VERDICT FINAL « ' + q.v1n2 + ' », moteur ' + V);
      if (!q.ok && q.v1n2 !== 'THÈME NON VALIDÉ') ecarts.push(nom + ' : thème non validé par MILLIONS mais la case affiche « ' + q.v1n2 + ' »');
      if (!q.panneau.startsWith(V)) ecarts.push(nom + ' : panneau Koun « ' + q.panneau + ' », moteur ' + V);
      if (q.ok && !q.audit.startsWith('SOURCE : MOTEUR KOUN')) ecarts.push(nom + ' : ligne source « ' + q.audit.slice(0, 60) + ' »');
      if (q.maisons.some((f, h) => f !== FIG[T.bases[h + 1] - 1])) ecarts.push(nom + ' : maisons différentes du noyau');
      if (q.r1 !== P.R1.maison || q.r7 !== P.R7.maison) ecarts.push(nom + ' : R1/R7 de la page M' + q.r1 + '/M' + q.r7 + ', noyau M' + P.R1.maison + '/M' + P.R7.maison);
      if (!q.fi || q.fi.niveau !== fi.niveau || q.fi.total !== fi.total) ecarts.push(nom + ' : FI-5 de la page ' + JSON.stringify(q.fi) + ', moteur ' + JSON.stringify(fi));
    });
  }
  await b.close();
  console.log(stats.themes + ' thèmes lancés dans la page :');
  Object.keys(parLot).forEach(l => { const S = parLot[l]; console.log('  ' + l + ' : ' + S.themes + ' thèmes · validés par MILLIONS (verdict publié) ' + S.publies + ' · le Tribunal MILLIONS donne le même verdict que Koun ' + S.accordTribunal + ' fois'); });
  console.log('Écarts : ' + ecarts.length); ecarts.slice(0, 30).forEach(e => console.log('  ' + e));
  console.log('Erreurs de page : ' + erreurs.length); [...new Set(erreurs)].slice(0, 20).forEach(e => console.log('  ' + e));
  process.exit(ecarts.length || erreurs.length ? 1 : 0);
})();
