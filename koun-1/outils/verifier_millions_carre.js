// Contrôle de la fenêtre CARRÉ de la page MILLIONS (millions/1.html) après outils/millions_carre.py.
// Pour les 213 thèmes joués et 300 thèmes tirés au hasard, la page est lancée sur le thème (run), la fenêtre CARRÉ est ouverte, puis :
//   · chaque maison ne montre que son numéro (M1 … M16) et sa figure : ni nom, ni direction, ni code ; plus d'étiquettes de côtés ;
//   · la figure dessinée (base, résultante) et les niveaux activés, avec leur couleur (front de R1, de R7, des deux, autre), sont comparés
//     au moteur Koun calculé ici, hors de la page ; le cadre R1/R7 aussi ;
//   · les axes et la figure somme marchent toujours (diagonale M1·M6·M11·M16 : les quatre maisons s'allument, la somme est la bonne) ;
//   · aucun débordement, sur ordinateur (1400 px) et sur téléphone (390 px).
// Aucune erreur de page n'est admise. Usage : node outils/verifier_millions_carre.js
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
const FIG = N.FIGURES.map(f => f[0]), NIV = n => N.niveaux(n).join('');

function lireCarre() {
  const lirePts = el => el ? [...el.children].map(r => r.classList.contains('two') ? '2' : '1').join('') : null;
  const actives = el => el ? [...el.children].map((r, i) => { const d = r.querySelector('.dot.k-act'); return d ? i + ':' + ['k-a1', 'k-a7', 'k-aj', 'k-a17'].find(c => d.classList.contains(c)) : null; }).filter(Boolean) : [];
  const w = document.getElementById('squareWindow'), cases = {};
  w.querySelectorAll('#squareBoard .sq-cell').forEach(c => {
    const h = +c.dataset.house;
    cases[h] = { texte: c.textContent.replace(/\s+/g, ' ').trim(), base: lirePts(c.querySelector('.k-base > .k-pts')), resu: lirePts(c.querySelector('.k-res > .k-pts')),
      act: actives(c.querySelector('.k-res > .k-pts')), r1: c.classList.contains('r1'), r7: c.classList.contains('r7'), centre: c.classList.contains('center') };
  });
  return { cases, retires: w.querySelectorAll('.sq-fig, .sq-zone, .sq-code, .square-side-label').length, legende: (document.getElementById('kounCarreNote') || {}).textContent || '' };
}

(async () => {
  const b = await chromium.launch(), erreurs = [], ecarts = [];
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  p.on('pageerror', e => erreurs.push('pageerror : ' + e.message));
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_|net::/.test(m.text())) erreurs.push('console : ' + m.text()); });
  await p.goto('file://' + path.join(R, 'millions/1.html'), { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => typeof run === 'function' && typeof kounMaisonHTML === 'function' && window.KOUN4, null, { timeout: 30000 });
  let n = 0, actives = 0;
  for (const [lot, liste] of [['joués', joues], ['hasard', hasard]]) {
    const pages = await p.evaluate(({ L, FIG, src }) => {
      const lireCarre = eval('(' + src + ')');
      return L.map(m => { run({ mothersOverride: m.map(n => FIG[n - 1]) }); openSquareWindow(); const r = lireCarre(); closeSquareWindow(); return r; });
    }, { L: liste, FIG, src: lireCarre.toString() });
    pages.forEach((q, i) => {
      const m = liste[i], L = M.lire(m), nom = lot + ' ' + m.join('-'), fz = x => (x - 1) % 4, z1 = fz(L.R1.figure), z7 = fz(L.R7.figure);
      n++;
      if (q.retires) ecarts.push(nom + ' : ' + q.retires + ' nom(s), direction(s) ou code(s) encore affichés');
      if (!/niveau activé/.test(q.legende)) ecarts.push(nom + ' : légende des niveaux activés absente');
      for (let h = 1; h <= 16; h++) {
        const c = q.cases[h], bh = L.base(h), rh = L.resu(h);
        if (!c) { ecarts.push(nom + ' : M' + h + ' absente du carré'); continue; }
        if (c.texte !== 'M' + h) ecarts.push(nom + ' : M' + h + ' affiche « ' + c.texte + ' » au lieu du seul numéro de la maison');
        if (c.base !== NIV(bh)) ecarts.push(nom + ' : M' + h + ' base dessinée ' + c.base + ', moteur ' + NIV(bh));
        if (c.resu !== NIV(rh)) ecarts.push(nom + ' : M' + h + ' résultante dessinée ' + c.resu + ', moteur ' + NIV(rh));
        const z = fz(bh), cl = z === z1 && z === z7 ? 'k-a17' : z === z1 ? 'k-a1' : z === z7 ? 'k-a7' : 'k-aj';
        const att = N.niveaux(bh).map((x, j) => x === 1 && N.niveaux(rh)[j] === 2 ? j + ':' + cl : null).filter(Boolean);
        actives += att.length;
        if (c.act.join(' ') !== att.join(' ')) ecarts.push(nom + ' : M' + h + ' niveaux activés ' + c.act.join(' ') + ', attendus ' + att.join(' '));
        if (c.r1 !== (L.R1.maison === h) || c.r7 !== (L.R7.maison === h)) ecarts.push(nom + ' : M' + h + ' cadre R1/R7');
        if (c.centre !== [6, 7, 10, 11].includes(h)) ecarts.push(nom + ' : M' + h + ' cadre du centre');
      }
    });
  }
  // Les axes et la figure somme : diagonale F→T (M1, M6, M11, M16), puis effacement
  const axe = await p.evaluate(FIG => {
    run({ mothersOverride: [4, 6, 2, 2].map(n => FIG[n - 1]) }); openSquareWindow();
    document.querySelector('#squareAxisBar .axis-btn[data-axis="diag1"]').click();
    const allumees = [...document.querySelectorAll('#squareBoard .sq-cell.ax-diag1')].map(c => +c.dataset.house);
    const somme = document.getElementById('squareSumBody').textContent.replace(/\s+/g, ' ').trim();
    document.querySelector('#squareAxisBar .axis-btn[data-axis="clear"]').click();
    const apres = document.querySelectorAll('#squareBoard .sq-cell.ax-diag1').length;
    closeSquareWindow(); return { allumees, somme, apres };
  }, FIG);
  const Lx = M.lire([4, 6, 2, 2]), s4 = [1, 6, 11, 16].map(h => N.niveaux(Lx.base(h))).reduce((a, v) => a.map((x, j) => (x + v[j]) % 2 === 0 ? 2 : 1));
  const nomSomme = N.nom(Array.from({ length: 16 }, (_, i) => i + 1).find(k => NIV(k) === s4.join('')));
  if (axe.allumees.join(',') !== '1,6,11,16') ecarts.push('axe diagonale F→T : maisons allumées ' + axe.allumees.join(','));
  if (!axe.somme.includes(nomSomme)) ecarts.push('figure somme de la diagonale F→T : « ' + axe.somme.slice(0, 120) + ' », attendu ' + nomSomme);
  if (axe.apres) ecarts.push('effacement des axes : ' + axe.apres + ' maisons encore allumées');

  // Mise en page : aucune figure hors de sa case, aucun débordement de la fenêtre
  const mesures = [];
  for (const [nomE, vp] of [['ordinateur', { width: 1400, height: 1000 }], ['téléphone', { width: 390, height: 844 }]]) {
    await p.setViewportSize(vp);
    for (const m of [[1, 1, 3, 1], [4, 6, 2, 2], [12, 3, 7, 9], [16, 16, 16, 16]]) {
      const r = await p.evaluate(({ m, FIG }) => {
        run({ mothersOverride: m.map(n => FIG[n - 1]) }); openSquareWindow();
        const w = document.getElementById('squareWindow'), cells = [...document.querySelectorAll('#squareBoard .sq-cell')], bd = document.getElementById('squareBoard').getBoundingClientRect();
        const deb = cells.filter(c => { const z = c.getBoundingClientRect(); return c.scrollHeight > c.clientHeight + 1 || c.scrollWidth > c.clientWidth + 1 || [...c.querySelectorAll('.k-pts')].some(x => { const a = x.getBoundingClientRect(); return a.left < z.left || a.right > z.right || a.top < z.top || a.bottom > z.bottom; }); }).map(c => 'M' + c.dataset.house);
        const out = { fenetre: w.scrollWidth - w.clientWidth, deb, carre: Math.round(bd.width) + '×' + Math.round(bd.height), cellule: Math.round(cells[0].getBoundingClientRect().width) + '×' + Math.round(cells[0].getBoundingClientRect().height) };
        closeSquareWindow(); return out;
      }, { m, FIG });
      mesures.push(nomE + ' ' + m.join('-') + ' : carré ' + r.carre + ' px, maison ' + r.cellule + ' px');
      if (r.fenetre > 0) ecarts.push(nomE + ' ' + m.join('-') + ' : la fenêtre déborde de ' + r.fenetre + ' px');
      if (r.deb.length) ecarts.push(nomE + ' ' + m.join('-') + ' : figures qui sortent de leur case ' + r.deb.join(' '));
    }
  }
  await b.close();
  console.log(n + ' thèmes lancés dans la page, ' + (n * 16) + ' maisons du carré comparées au moteur, ' + actives + ' niveaux activés');
  console.log('  axe diagonale F→T : maisons ' + axe.allumees.join(',') + ' · figure somme attendue ' + nomSomme);
  mesures.forEach(x => console.log('  ' + x));
  console.log('Écarts : ' + ecarts.length); ecarts.slice(0, 30).forEach(e => console.log('  ' + e));
  console.log('Erreurs de page : ' + erreurs.length); [...new Set(erreurs)].slice(0, 20).forEach(e => console.log('  ' + e));
  process.exit(ecarts.length || erreurs.length ? 1 : 0);
})();
