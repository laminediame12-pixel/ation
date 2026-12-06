// Contrôle de la cartographie de blocage des maisons (fenêtre RÉSULTANTE de millions/1.html, outils/millions_blocage.py).
// Pour les thèmes joués, 200 thèmes tirés au hasard et quelques thèmes particuliers, la page est lancée sur le thème (run), la fenêtre RÉSULTANTE est
// ouverte, puis :
//   · les 256 cases de la matrice (étiquette, couleur, case verte) sont comparées à la règle du propriétaire recalculée ici avec le noyau Koun ;
//   · les cadres (figure posée en base dans sa maison, R1 bleu, R7 jaune, les deux en zoom ; les autres figures posées : front de R1 bleu clair, front de R7 jaune clair, antagonistes de R1 rouge, de R7 orange) sont comparés au thème : 16 cadres, un par maison ;
//   · la lecture du thème (pôles, boucles, compte des 16 maisons, passage) est comparée au calcul fait ici ;
//   · toucher une case donne sa lecture ; les chiffres des matchs joués affichés sont ceux de outils/blocage_maisons.js --json ;
//   · aucun débordement de page sur ordinateur (1400 px) et sur téléphone (390 px) : la matrice défile dans son cadre.
// Aucune erreur de page n'est admise. Usage : node outils/verifier_millions_blocage.js
const fs = require('fs'), path = require('path'), crypto = require('crypto'), cp = require('child_process'), { chromium } = require('playwright');
const R = path.join(__dirname, '..'), K = require('../moteur3/noyau.js'), C = require('./corpus.js');
const FIG = K.FIGURES.map(f => f[0]), ORDRE = [1, 5, 9, 13, 2, 6, 10, 14, 3, 7, 11, 15, 4, 8, 12, 16], mod = n => ((n - 1) % 16 + 16) % 16 + 1;
const canaux = (g, h) => [2, 3].map(l => K.niveaux(g)[l] !== K.niveaux(h)[l]);
const etiq = (g, h) => { const [e, t] = canaux(g, h); return e && t ? 'E-T' : e ? 'E' : t ? 'T' : 'zéro'; };
const bloq = (g, h) => canaux(g, h).filter(Boolean).length;
const CL = { 'zéro': 'kc-c0', E: 'kc-ce', T: 'kc-ct', 'E-T': 'kc-cet' };
const OBS = JSON.parse(cp.execFileSync('node', [path.join(__dirname, 'blocage_maisons.js'), '--json'], { encoding: 'utf8' }));
const vu = new Set(), themes = [];
const aj = m => { const k = m.join('-'); if (!vu.has(k)) { vu.add(k); themes.push(m); } };
C.matchs().forEach(d => aj(d.m));
for (let i = 0; i < 200; i++) aj([0, 0, 0, 0].map(() => 1 + crypto.randomInt(16)));
[[1, 1, 1, 1], [16, 16, 16, 16], [3, 16, 2, 7], [4, 6, 2, 2], [9, 9, 9, 9]].forEach(aj);

// ce que la page doit montrer pour des mères données
function attendu(m) {
  const th = K.construire(m), b = th.bases, P = K.poles(th), cases = [];
  ORDRE.forEach(g => ORDRE.forEach(h => { const e = etiq(g, h), cl = [CL[e]];
    if ((g - 1) % 4 === (h - 1) % 4) cl.push('kc-vt');
    if (b[h] === g) { if (P.R1.maison === h) cl.push('kc-r1'); else if (P.R7.maison === h) cl.push('kc-r7');
      else { cl.push('kc-po'); const z = (g - 1) % 4, z1 = (P.R1.figure - 1) % 4, z7 = (P.R7.figure - 1) % 4, an = p => (((K.poles(th)[p].figure - 3 - 1) % 16 + 16) % 16) % 4; // front des antagonistes : celui de f − 3
        if (z === z1) cl.push('kc-f1'); if (z === z7) cl.push('kc-f7'); if (z === an('R1')) cl.push('kc-a1'); if (z === an('R7')) cl.push('kc-a7'); } }
    cases.push(g + '/' + h + ':' + (e === 'zéro' ? '0' : e) + ':' + cl.sort().join(',')); }));
  const compte = { 'zéro': 0, E: 0, T: 0, 'E-T': 0 }; for (let h = 1; h <= 16; h++) compte[etiq(b[h], h)]++;
  const pas = {}, poles = {};
  ['R1', 'R7'].forEach(p => { const f = P[p].figure; let s = 0;
    [f, mod(f + 4), mod(f + 8), mod(f + 12)].forEach((g, i) => { for (let k = 1; k <= 16; k++) if (b[k] === g) s += [2, 2, 1, 1][i] * (2 - bloq(g, k)); });
    pas[p] = s; poles[p] = p + ' ' + K.nom(f) + ' en M' + P[p].maison + ' : ' + etiq(f, P[p].maison); });
  return { cases, poles, compte: ['zéro', 'E', 'T', 'E-T'].map(e => e + ' ' + compte[e]).join(' · '), passage: 'R1 ' + pas.R1 + ', R7 ' + pas.R7, cadres: 16 };
}

(async () => {
  const b = await chromium.launch(), erreurs = [], ecarts = [];
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  p.on('pageerror', e => erreurs.push('pageerror : ' + e.message));
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_|net::/.test(m.text())) erreurs.push('console : ' + m.text()); });
  await p.goto('file://' + path.join(R, 'millions/1.html'), { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => typeof run === 'function' && typeof openResultWindow === 'function' && window.KOUN_BLOCAGE);
  const lus = await p.evaluate(({ L, FIG }) => L.map(m => {
    run({ mothersOverride: m.map(n => FIG[n - 1]) }); openResultWindow();
    const t = document.getElementById('kcBlocTable'), z = document.getElementById('kcBlocTheme');
    const cases = [...t.querySelectorAll('td[data-g]')].map(c => c.dataset.g + '/' + c.dataset.h + ':' + c.textContent + ':' + [...c.classList].filter(x => x !== 'kc-g0').sort().join(','));
    const txt = z.textContent;
    closeResultWindow();
    return { cases, txt, cadres: t.querySelectorAll('td.kc-po, td.kc-r1, td.kc-r7').length };
  }), { L: themes, FIG });
  lus.forEach((l, i) => { const a = attendu(themes[i]), k = themes[i].join('-');
    if (l.cases.length !== 256) ecarts.push(k + ' : ' + l.cases.length + ' cases');
    a.cases.forEach((c, j) => { if (l.cases[j] !== c) ecarts.push(k + ' : case ' + c + ' lue ' + l.cases[j]); });
    if (l.cadres !== a.cadres) ecarts.push(k + ' : ' + l.cadres + ' cadres');
    Object.values(a.poles).forEach(x => { if (!l.txt.includes(x)) ecarts.push(k + ' : « ' + x + ' » absent'); });
    if (!l.txt.includes(a.compte)) ecarts.push(k + ' : compte des maisons « ' + a.compte + ' » absent');
    if (!l.txt.includes('passage des boucles : ' + a.passage)) ecarts.push(k + ' : passage « ' + a.passage + ' » absent'); });

  // toucher une case, chiffres affichés
  const geste = await p.evaluate(({ FIG }) => { run({ mothersOverride: [3, 16, 2, 7].map(n => FIG[n - 1]) }); openResultWindow();
    const c = document.querySelector('#kcBlocTable td[data-g="1"][data-h="4"]'); c.click();
    const a = document.getElementById('kcBlocIns').textContent, sel = c.classList.contains('kc-sel');
    document.querySelector('#kcBlocTable td[data-g="3"][data-h="3"]').click();
    const r = document.getElementById('kcBlocIns').textContent, o = document.querySelector('#kcBlocage .kc-bo').textContent; closeResultWindow(); return { a, sel, r, o }; }, { FIG });
  if (!geste.sel || !/Puer en M4 : E-T — Eau et Terre bloquées \(Puer 1121, maison lue comme Albus 2212\)/.test(geste.a)) ecarts.push('case Puer/M4 : ' + geste.a);
  if (!/Caput en M3 : zéro — aucun canal bloqué.*maison de repos/.test(geste.r)) ecarts.push('case Caput/M3 : ' + geste.r);
  const v = (a, c) => (a / c).toFixed(2).replace('.', ',');
  [OBS.sur + ' matchs joués', v(OBS.repos.buts, OBS.repos.poles) + ' buts par match', Math.round(100 * OBS.repos.victoires / OBS.repos.poles) + ' %',
   v(OBS.terre.libre[1], OBS.terre.libre[0]) + ' buts par match', OBS.passage + ' justes sur ' + OBS.sur, '(' + OBS.verdict + ')']
    .forEach(x => { if (!geste.o.includes(x)) ecarts.push('observations : « ' + x + ' » absent'); });

  // mise en page
  const mesures = [];
  for (const [nom, vp] of [['ordinateur', { width: 1400, height: 1000 }], ['téléphone', { width: 390, height: 844 }]]) {
    await p.setViewportSize(vp);
    const r = await p.evaluate(({ FIG }) => { run({ mothersOverride: [4, 6, 2, 2].map(n => FIG[n - 1]) }); openResultWindow();
      const w = document.getElementById('resultWindow'), inner = w.querySelector('.theme-window-inner').getBoundingClientRect(), bl = document.getElementById('kcBlocage');
      const hors = [...bl.querySelectorAll('.kc-bw, .kc-lg, .kc-ins, .kc-bt, .kc-bo')].filter(e => { const z = e.getBoundingClientRect(); return z.left < inner.left - 0.5 || z.right > inner.right + 0.5; }).map(e => e.className);
      const bw = bl.querySelector('.kc-bw'), out = { page: document.documentElement.scrollWidth - innerWidth, fen: w.scrollWidth - w.clientWidth, hors, defile: bw.scrollWidth > bw.clientWidth, largeur: Math.round(bw.getBoundingClientRect().width) };
      closeResultWindow(); return out; }, { FIG });
    mesures.push(nom + ' : matrice ' + r.largeur + ' px' + (r.defile ? ', défile dans son cadre' : ''));
    if (r.page > 0 || r.fen > 0 || r.hors.length) ecarts.push(nom + ' : débordement ' + JSON.stringify(r));
  }
  await b.close();
  console.log(themes.length + ' thèmes lancés dans la page : ' + (themes.length * 256) + ' cases comparées à la règle, ' + (themes.length * 16) + ' cadres, lecture des pôles et des boucles');
  mesures.forEach(x => console.log('  ' + x));
  console.log('Écarts : ' + ecarts.length); ecarts.slice(0, 30).forEach(e => console.log('  ' + e));
  console.log('Erreurs de page : ' + erreurs.length); [...new Set(erreurs)].slice(0, 20).forEach(e => console.log('  ' + e));
  process.exit(ecarts.length || erreurs.length ? 1 : 0);
})();
