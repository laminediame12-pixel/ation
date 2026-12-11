// Contrôle de la page MILLIONS (millions/1.html) après la migration du verdict Koun (outils/millions_verdict.py).
// Pour les 213 thèmes joués et 300 thèmes tirés au hasard : la page est lancée sur le thème (run), puis on compare
//   · le verdict publié (case « VERDICT FINAL ») au verdict du moteur Koun calculé ici, hors de la page (moteur4/moteur.js) ;
//   · les 16 maisons et R1/R7 de la page à ceux du noyau Koun ;
//   · la validation FI-5 affichée à celle du moteur ;
//   · la validation de la page (validation Koun, millions/validation-koun.js) : thème validé = FI-5 du moteur avec le jour de la date ; critères de la page
//     = critères du moteur ; panneau VALIDATION DU THÈME (figure du jour, binôme de M1, sommes de l'axe angulaire et de 3-5-11-15, maisons de chaque figure,
//     maison angulaire exigée du binôme, place la plus adéquate des deux sommes, résultat) et statut du haut tels que le moteur les donne.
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
const FIG = N.FIGURES.map(f => f[0]), JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
// panneau VALIDATION DU THÈME attendu, écrit à partir des critères du moteur
const lieux = p => p.maisons.map(x => (x.couche === 'base' ? 'B' : x.couche === 'résultante' ? 'R' : 'B+R') + ' M' + x.maison).join(', ');
function panneauAttendu(fi, j) {
  const c = {}; fi.criteres.forEach(x => { c[x.id] = x; }); const nom = n => FIG[n - 1], l = [], a = [];
  if (c.jour) l.push(['FIGURE DU JOUR · ' + JOURS[j] + ' · ' + c.jour.figures.map(p => nom(p.figure)).join(' ou '),
    c.jour.ok ? '✓ PRÉSENTE · ' + c.jour.figures.filter(p => p.maisons.length).map(p => nom(p.figure) + ' ' + lieux(p)).join(' · ') : '✗ ABSENTE']);
  else l.push(['FIGURE DU JOUR · sans date', '↷ NON VÉRIFIÉE (DATE NON SAISIE)']);
  const b = c.binome.figures[0];
  l.push(['BINÔME DE M1 · ' + nom(b.figure) + (b.maisons.length ? ' · ' + lieux(b) : ''), c.binome.ok ? '✓ EN MAISON ANGULAIRE' : b.maisons.length ? '✗ HORS MAISON ANGULAIRE' : '✗ ABSENT']);
  const ad = (x, axes, q1) => { const p = x.figures[0]; if (!p.maisons.length) return; const A = p.angulaire.map(h => 'M' + h).join(', '), Q = p.axe3_5_11_15.map(h => 'M' + h).join(', '), o = [];
    const pa = A ? A + ' (angulaire)' : '', pq = Q ? Q + ' (3-5-11-15)' : ''; (q1 ? [pq, pa] : [pa, pq]).forEach(t => { if (t) o.push(t); });
    a.push('présence plus adéquate (' + axes + ') : ' + (o.length ? '✓ ' + o.join(' · ') : '— hors de ces axes')); };
  // binôme de M1 : maison angulaire exigée (propriétaire, 2026-12-11), 3-5-11-15 ne la remplace pas
  if (b.maisons.length) a.push('maison angulaire exigée (1, 4, 7, 10) : ' + (b.angulaire.length ? '✓ ' + b.angulaire.map(h => 'M' + h).join(', ') : '✗ aucune'));
  [['sommeAngulaire', 'SOMME DE L’AXE ANGULAIRE', 'M1+M4+M7+M10', 'axe angulaire ou 3-5-11-15', false], ['somme3_5_11_15', 'SOMME DE 3-5-11-15', 'M3+M5+M11+M15', '3-5-11-15 ou axe angulaire', true]].forEach(z => {
    const x = c[z[0]], p = x.figures[0]; l.push([z[1] + ' · ' + z[2] + ' = ' + nom(p.figure) + (p.maisons.length ? ' · ' + lieux(p) : ''), x.ok ? '✓ PRÉSENTE' : '✗ ABSENTE']); ad(x, z[3], z[4]); });
  return { titre: 'VALIDATION DU THÈME · KOUN (FI-5) · ' + fi.niveau + '/' + fi.total + ' CRITÈRES', lignes: l, adequation: a, fin: fi.valide ? '✓ THÈME VALIDÉ' : '✗ THÈME NON VALIDÉ' };
}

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
        panneau: (document.getElementById('kounVerdictPanel').innerText || '').split('\n')[0], audit: document.getElementById('finalVerdictAudit').textContent,
        criteres: z.integrity.koun && z.integrity.koun.criteres, haut: document.getElementById('topThemeStatus').textContent, kv: (function (k) { return k && {
          titre: k.querySelector('.kv-t').textContent, lignes: [...k.querySelectorAll('.kv-l')].map(r => [...r.children].map(c => c.textContent)),
          adequation: [...k.querySelectorAll('.kv-a')].map(r => r.textContent), fin: k.querySelector('.kv-f').textContent }; })(document.querySelector('#axesUI .kv')) };
    }), { L: liste, FIG });
    pages.forEach((q, i) => {
      const x = liste[i], L = M.lire(x.m), V = M.verdict(L).decision.resultat, T = N.construire(x.m), P = N.poles(T);
      const j = x.date ? new Date(x.date + 'T12:00:00Z').getUTCDay() : undefined, fi = M.fiabilite(L, j), nom = lot + ' ' + x.m.join('-');
      const S = parLot[lot] = parLot[lot] || { themes: 0, publies: 0, accordTribunal: 0, valides: 0 };
      stats.themes++; S.themes++; if (q.ok) S.publies++;
      if ({ R1: '1', R7: '2', N: 'N' }[q.tribunal] === V) S.accordTribunal++;
      if (q.source !== 'KOUN') ecarts.push(nom + ' : source du verdict ' + q.source);
      if (q.koun !== V) ecarts.push(nom + ' : verdict Koun de la page ' + q.koun + ', moteur ' + V);
      if (q.ok && q.v1n2 !== V) ecarts.push(nom + ' : case VERDICT FINAL « ' + q.v1n2 + ' », moteur ' + V);
      if (!q.ok && q.v1n2 !== 'THÈME NON VALIDÉ') ecarts.push(nom + ' : thème non validé mais la case affiche « ' + q.v1n2 + ' »');
      if (q.ok !== fi.valide) ecarts.push(nom + ' : validation de la page ' + (q.ok ? 'validé' : 'non validé') + ', FI-5 du moteur ' + (fi.valide ? 'valide' : 'non valide'));
      if (JSON.stringify(q.criteres) !== JSON.stringify(fi.criteres)) ecarts.push(nom + ' : critères de validation de la page différents de ceux du moteur');
      const pa = panneauAttendu(fi, j);
      if (JSON.stringify(q.kv) !== JSON.stringify(pa)) ecarts.push(nom + ' : panneau VALIDATION DU THÈME ' + JSON.stringify(q.kv) + ', attendu ' + JSON.stringify(pa));
      if (q.haut !== pa.fin) ecarts.push(nom + ' : statut du haut « ' + q.haut + ' », attendu « ' + pa.fin + ' »');
      if (fi.valide) S.valides++;
      if (!q.panneau.startsWith(V)) ecarts.push(nom + ' : panneau Koun « ' + q.panneau + ' », moteur ' + V);
      if (q.ok && !q.audit.startsWith('SOURCE : MOTEUR KOUN')) ecarts.push(nom + ' : ligne source « ' + q.audit.slice(0, 60) + ' »');
      if (q.maisons.some((f, h) => f !== FIG[T.bases[h + 1] - 1])) ecarts.push(nom + ' : maisons différentes du noyau');
      if (q.r1 !== P.R1.maison || q.r7 !== P.R7.maison) ecarts.push(nom + ' : R1/R7 de la page M' + q.r1 + '/M' + q.r7 + ', noyau M' + P.R1.maison + '/M' + P.R7.maison);
      if (!q.fi || q.fi.niveau !== fi.niveau || q.fi.total !== fi.total) ecarts.push(nom + ' : FI-5 de la page ' + JSON.stringify(q.fi) + ', moteur ' + JSON.stringify(fi));
    });
  }
  await b.close();
  console.log(stats.themes + ' thèmes lancés dans la page :');
  Object.keys(parLot).forEach(l => { const S = parLot[l]; console.log('  ' + l + ' : ' + S.themes + ' thèmes · validés par la page, validation Koun (verdict publié) ' + S.publies + ' · FI-5 du moteur valide ' + S.valides + ' · le Tribunal MILLIONS donne le même verdict que Koun ' + S.accordTribunal + ' fois'); });
  console.log('Écarts : ' + ecarts.length); ecarts.slice(0, 30).forEach(e => console.log('  ' + e));
  console.log('Erreurs de page : ' + erreurs.length); [...new Set(erreurs)].slice(0, 20).forEach(e => console.log('  ' + e));
  process.exit(ecarts.length || erreurs.length ? 1 : 0);
})();
