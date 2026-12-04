// Contrôle de la fenêtre RÉSULTANTE de la page MILLIONS (millions/1.html) après outils/millions_resultante.py.
// Pour les thèmes joués, 300 thèmes tirés au hasard et quelques thèmes particuliers, la page est lancée sur le thème (run), la fenêtre
// RÉSULTANTE est ouverte, puis :
//   · le cercle des fronts et la cartographie des fronts (ses trois cartes : les 4 fronts, les sommes de deux fronts, le thème réel) sont
//     comparés, au caractère près, à ceux de koun.html calculés pour les mêmes mères (seuls les préfixes kc des classes et des
//     identifiants sont ôtés avant la comparaison) ;
//   · les 16 maisons du cercle (« base=résultante », marques [R1] et [R7]) sont comparées au moteur Koun calculé ici, hors de la page,
//     et la ligne du thème doit donner les mères lancées ;
//   · les gestes sont refaits dans les deux pages et comparés : toucher une maison du cercle ; choisir une figure dans une branche de la
//     cartographie (feuille de choix), rétablir cette figure, rétablir toutes les figures ; les 16 figures de la feuille de choix
//     (numéro, nom, points de chaque niveau) sont comparées au moteur, dans les deux pages ;
//   · un nouveau calcul du thème met à jour la fenêtre ouverte ; les fenêtres THÈME, CARRÉ, BASE et le bouton ACCUEIL la ferment ;
//   · aucun débordement, sur ordinateur (1400 px) et sur téléphone (390 px) ; la feuille de choix passe au-dessus de la barre.
// Aucune erreur de page n'est admise. Usage : node outils/verifier_millions_resultante.js
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { chromium } = require('playwright');
const R = path.join(__dirname, '..'), N = require('../moteur3/noyau.js');
const lire = f => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8'));
const tous = new Map(), aj = t => { const k = t.join('-'); if (!tous.has(k)) tous.set(k, t); };
lire('validation/scores-reels.json').forEach(x => aj(x.themes)); lire('validation/themes-18.json').forEach(x => aj(x.themes));
aj(lire('validation/lot-2.json')[0].themes[0]);
['resultats-aveugles-2026-11-23', 'resultats-aveugles-2026-11-25', 'resultats-2026-11-25', 'resultats-2026-11-26', 'resultats-2026-11-27', 'resultats-2026-11-28', 'resultats-lot-29-11-au-03-12']
  .forEach(f => lire('validation/' + f + '.json').matchs.forEach(x => aj(x.theme)));
const joues = [...tous.values()];
const hasard = Array.from({ length: 300 }, () => [0, 0, 0, 0].map(() => 1 + crypto.randomInt(16)));
const speciaux = [[1, 1, 1, 1], [16, 16, 16, 16], [1, 1, 3, 1], [4, 6, 2, 2], [9, 9, 9, 9], [5, 6, 7, 8]];
const FIG = N.FIGURES.map(f => f[0]), MODES = ['fronts', 'sommes', 'reel'];

// Empreinte d'un texte (cyrb53) : on compare les dessins des deux pages sans faire passer des mégaoctets de SVG.
const EMPREINTE = `s=>{let h1=0xdeadbeef,h2=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677)}
  h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
  return s.length+':'+(4294967296*(2097151&h2)+(h1>>>0))}`;
// 1.html : classes kc-… et identifiant kcCfo ramenés aux noms de koun.html
const NORMALISE = `s=>s.replace(/class="kc-/g,'class="').replace(/kcCfo/g,'cfo')`;

// Lecture dans 1.html : thème lancé, fenêtre ouverte, cercle, puis les trois cartes
function lirePage({ L, FIG, MODES, EMPREINTE, NORMALISE, brut }) {
  const em = eval(EMPREINTE), no = eval(NORMALISE), $ = id => document.getElementById(id), sel = $('kcMode');
  const carte = mode => { sel.value = mode; sel.dispatchEvent(new Event('change')); const t = no($('kcGrille').innerHTML); return brut ? t : em(t); };
  return L.map(m => {
    run({ mothersOverride: m.map(n => FIG[n - 1]) }); openResultWindow();
    const svg = no($('kcCercleSvg').innerHTML), ins = no($('kcCercleIns').innerHTML);
    const maisons = [...$('kcCercleSvg').querySelectorAll('text')].map(t => t.textContent).filter(t => /^\d+=\d+/.test(t));
    const r = { theme: $('kcTheme').textContent, vide: !$('kcVide').hidden, ouverte: $('resultWindow').classList.contains('open'),
      cercle: brut ? svg : em(svg), ins: brut ? ins : em(ins), maisons, cartes: MODES.map(carte), nbCartes: 0 };
    carte('fronts'); r.nbCartes = $('kcGrille').querySelectorAll('.kc-fr').length;
    closeResultWindow(); return r;
  });
}
// Même lecture dans koun.html
function lireKoun({ L, MODES, EMPREINTE, brut }) {
  const em = eval(EMPREINTE), $ = id => document.getElementById(id), sel = $('mode');
  $('carto').open = true;
  const carte = mode => { sel.value = mode; sel.dispatchEvent(new Event('change')); const t = $('g').innerHTML; return brut ? t : em(t); };
  return L.map(m => {
    CERCLE.maj(m); CARTO.maj(m);
    const r = { cercle: brut ? $('cfSvg').innerHTML : em($('cfSvg').innerHTML), ins: brut ? $('cfIns').innerHTML : em($('cfIns').innerHTML), cartes: MODES.map(carte) };
    carte('fronts'); return r;
  });
}
const premiereDiff = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return '… ' + a.slice(Math.max(0, i - 60), i + 60) + ' …  ≠  … ' + b.slice(Math.max(0, i - 60), i + 60) + ' …'; };

(async () => {
  const b = await chromium.launch(), erreurs = [], ecarts = [];
  const ouvrir = async (f, nom) => {
    const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
    p.on('pageerror', e => erreurs.push(nom + ' pageerror : ' + e.message));
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_|net::/.test(m.text())) erreurs.push(nom + ' console : ' + m.text()); });
    await p.goto('file://' + path.join(R, f), { waitUntil: 'domcontentloaded' });
    return p;
  };
  const p = await ouvrir('millions/1.html', '1.html'), k = await ouvrir('koun.html', 'koun.html');
  await p.waitForFunction(() => typeof run === 'function' && window.KOUN_CERCLE && window.KOUN_CARTO && typeof openResultWindow === 'function', null, { timeout: 30000 });
  await k.waitForFunction(() => window.CERCLE && window.CARTO, null, { timeout: 30000 });

  // Avant tout calcul, la fenêtre annonce qu'il n'y a pas de thème (si la page n'en a pas calculé un toute seule)
  const depart = await p.evaluate(() => { const sans = !(window.MILLIONS && MILLIONS.last && MILLIONS.last.theme); openResultWindow();
    const r = { sans, vide: !document.getElementById('kcVide').hidden, corps: !document.getElementById('kcCorps').hidden }; closeResultWindow(); return r; });
  if (depart.sans && (!depart.vide || depart.corps)) ecarts.push('sans thème calculé : le message « Aucun thème calculé » n\'est pas montré seul');

  let n = 0, cartes = 0;
  for (const [lot, liste] of [['joués', joues], ['hasard', hasard], ['particuliers', speciaux]]) {
    const arg = { L: liste, FIG, MODES, EMPREINTE, NORMALISE, brut: false };
    const [pp, kk] = [await p.evaluate(lirePage, arg), await k.evaluate(lireKoun, arg)];
    for (let i = 0; i < liste.length; i++) {
      const m = liste[i], q = pp[i], r = kk[i], nom = lot + ' ' + m.join('-'), T = N.construire(m), P = N.poles(T);
      n++;
      if (!q.ouverte || q.vide) ecarts.push(nom + ' : fenêtre fermée ou sans thème');
      const attendu = 'Thème principal · mères ' + m.join('-') + ' : ' + m.map(x => N.nom(x)).join(', ');
      if (q.theme !== attendu) ecarts.push(nom + ' : ligne du thème « ' + q.theme + ' »');
      if (q.cercle !== r.cercle) ecarts.push(nom + ' : cercle des fronts différent de koun.html');
      if (q.ins !== r.ins) ecarts.push(nom + ' : texte sous le cercle différent de koun.html');
      MODES.forEach((md, j) => { cartes++; if (q.cartes[j] !== r.cartes[j]) ecarts.push(nom + ' : cartographie « ' + md + ' » différente de koun.html'); });
      if (q.nbCartes !== 4) ecarts.push(nom + ' : ' + q.nbCartes + ' fronts dessinés');
      // les 16 maisons du cercle, au moteur : « base=résultante » (M16 : sa base), [R1], [R7]
      for (let h = 1; h <= 16; h++) {
        const bh = T.bases[h], rh = h === 16 ? T.bases[16] : T.resultantes[h];
        const att = bh + '=' + rh + (h === P.R1.maison ? ' [R1]' : h === P.R7.maison ? ' [R7]' : '');
        const lu = (q.maisons[h - 1] || '').replace(' 💔', '');
        if (lu !== att) ecarts.push(nom + ' : M' + h + ' du cercle « ' + lu + ' », moteur « ' + att + ' »');
      }
    }
  }
  // Détail des premiers écarts de dessin, s'il y en a
  const dessins = ecarts.filter(e => /différente? de koun/.test(e)).slice(0, 3);
  for (const e of dessins) {
    const m = e.split(' : ')[0].split(' ').pop().split('-').map(Number), arg = { L: [m], FIG, MODES, EMPREINTE, NORMALISE, brut: true };
    const [q] = await p.evaluate(lirePage, arg), [r] = await k.evaluate(lireKoun, arg);
    const champ = /cercle/.test(e) ? 'cercle' : /sous le cercle/.test(e) ? 'ins' : null;
    ecarts.push('  détail ' + m.join('-') + ' : ' + (champ ? premiereDiff(q[champ], r[champ]) : premiereDiff(q.cartes.join('|'), r.cartes.join('|'))));
  }

  // Gestes, refaits dans les deux pages : toucher une maison du cercle, choisir une figure dans la cartographie, rétablir
  const gestes = []; let figuresFeuille = 0;
  for (const m of [[4, 6, 2, 2], [1, 1, 3, 1], [12, 3, 7, 9]]) {
    for (const [mode, ck, br, w, f] of [['fronts', 'f0', 'top', 'b', 7], ['sommes', 'AC', 'left', 'r', 12], ['reel', 'r2', 'bot', 'h', 3]]) {
      const qa = await p.evaluate(({ m, FIG, mode, ck, br, w, f, NORMALISE }) => {
        const no = eval(NORMALISE), $ = id => document.getElementById(id), out = {};
        run({ mothersOverride: m.map(n => FIG[n - 1]) }); openResultWindow();
        $('kcCercleSvg').querySelector('g.kc-m[data-h="9"]').dispatchEvent(new MouseEvent('click', { bubbles: true }));
        out.cercle = no($('kcCercleSvg').innerHTML) + '|' + no($('kcCercleIns').innerHTML);
        const s = $('kcMode'); s.value = mode; s.dispatchEvent(new Event('change'));
        const g = $('kcGrille').querySelector('g.kc-pk[data-ck="' + ck + '"][data-k="' + br + '"][data-w="' + w + '"]');
        out.branche = !!g; if (!g) return out;
        g.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        out.feuille = !$('kcPk').hidden; out.titre = $('kcPkT').textContent; out.boutons = $('kcPkG').querySelectorAll('.kc-pkb').length;
        out.figures = [...$('kcPkG').querySelectorAll('.kc-pkb')].map(x => ({ f: +x.dataset.f, texte: x.textContent.trim(),
          pts: [...x.querySelectorAll('.kc-pkd > span')].map(r => r.querySelectorAll('i').length).join('') }));
        $('kcPkG').querySelector('.kc-pkb[data-f="' + f + '"]').click();
        out.feuilleFermee = $('kcPk').hidden; out.choisie = no($('kcGrille').innerHTML);
        $('kcGrille').querySelector('g.kc-pk[data-ck="' + ck + '"][data-k="' + br + '"][data-w="' + w + '"]').dispatchEvent(new MouseEvent('click', { bubbles: true }));
        $('kcPkRaz').click(); out.retablie = no($('kcGrille').innerHTML);
        $('kcGrille').querySelector('g.kc-pk[data-ck="' + ck + '"][data-k="' + br + '"][data-w="' + w + '"]').dispatchEvent(new MouseEvent('click', { bubbles: true }));
        $('kcPkClose').click(); out.fermee = $('kcPk').hidden;
        $('kcGrille').querySelector('g.kc-pk[data-ck="' + ck + '"][data-k="' + br + '"][data-w="' + w + '"]').dispatchEvent(new MouseEvent('click', { bubbles: true }));
        $('kcPkG').querySelector('.kc-pkb[data-f="' + f + '"]').click(); $('kcRaz').click(); out.toutRetabli = no($('kcGrille').innerHTML);
        s.value = 'fronts'; s.dispatchEvent(new Event('change'));
        // remettre le cercle sur R1 pour les thèmes suivants : la maison touchée reste choisie, comme dans koun.html
        closeResultWindow(); return out;
      }, { m, FIG, mode, ck, br, w, f, NORMALISE });
      const ka = await k.evaluate(({ m, mode, ck, br, w, f }) => {
        const $ = id => document.getElementById(id), out = {};
        $('carto').open = true; CERCLE.maj(m); CARTO.maj(m);
        $('cfSvg').querySelector('g.m[data-h="9"]').dispatchEvent(new MouseEvent('click', { bubbles: true }));
        out.cercle = $('cfSvg').innerHTML + '|' + $('cfIns').innerHTML;
        const s = $('mode'); s.value = mode; s.dispatchEvent(new Event('change'));
        const q = () => $('g').querySelector('g.pk[data-ck="' + ck + '"][data-k="' + br + '"][data-w="' + w + '"]');
        q().dispatchEvent(new MouseEvent('click', { bubbles: true })); out.titre = $('pkT').textContent;
        out.figures = [...$('pkG').querySelectorAll('.pkb')].map(x => ({ f: +x.dataset.f, texte: x.textContent.trim(),
          pts: [...x.querySelectorAll('.pkd > span')].map(r => r.querySelectorAll('i').length).join('') }));
        $('pkG').querySelector('.pkb[data-f="' + f + '"]').click(); out.choisie = $('g').innerHTML;
        q().dispatchEvent(new MouseEvent('click', { bubbles: true })); $('pkRaz').click(); out.retablie = $('g').innerHTML;
        q().dispatchEvent(new MouseEvent('click', { bubbles: true })); $('pkClose').click();
        q().dispatchEvent(new MouseEvent('click', { bubbles: true })); $('pkG').querySelector('.pkb[data-f="' + f + '"]').click(); $('cartoRaz').click(); out.toutRetabli = $('g').innerHTML;
        s.value = 'fronts'; s.dispatchEvent(new Event('change')); return out;
      }, { m, mode, ck, br, w, f });
      const nom = m.join('-') + ' ' + mode + ' ' + br + '/' + w + ' → ' + f;
      if (!qa.branche) { ecarts.push(nom + ' : branche introuvable dans la cartographie'); continue; }
      if (qa.cercle !== ka.cercle) ecarts.push(nom + ' : maison M9 touchée, cercle différent de koun.html');
      if (!qa.feuille || qa.boutons !== 16) ecarts.push(nom + ' : feuille de choix non ouverte ou sans ses 16 figures');
      if (qa.titre !== ka.titre) ecarts.push(nom + ' : titre de la feuille « ' + qa.titre + ' », koun.html « ' + ka.titre + ' »');
      // chaque figure de la feuille de choix, dans les deux pages : son numéro, son nom et ses points, niveau par niveau, au moteur
      for (const [page, figs] of [['1.html', qa.figures], ['koun.html', ka.figures]]) {
        if (!figs || figs.length !== 16) ecarts.push(nom + ' : ' + page + ', feuille de choix sans ses 16 figures');
        (figs || []).forEach(x => {
          figuresFeuille++;
          if (x.texte !== x.f + ' · ' + N.nom(x.f)) ecarts.push(nom + ' : ' + page + ', feuille de choix, figure ' + x.f + ' écrite « ' + x.texte + ' »');
          if (x.pts !== N.niveaux(x.f).join('')) ecarts.push(nom + ' : ' + page + ', feuille de choix, figure ' + x.f + ' dessinée ' + x.pts + ', moteur ' + N.niveaux(x.f).join(''));
        });
      }
      if (!qa.feuilleFermee || !qa.fermee) ecarts.push(nom + ' : la feuille de choix ne se ferme pas');
      if (qa.choisie !== ka.choisie) ecarts.push(nom + ' : figure choisie, carte différente de koun.html');
      if (qa.choisie === qa.retablie) ecarts.push(nom + ' : la figure choisie ne change pas la carte');
      if (qa.retablie !== ka.retablie) ecarts.push(nom + ' : figure rétablie, carte différente de koun.html');
      if (qa.toutRetabli !== ka.toutRetabli || qa.toutRetabli !== qa.retablie) ecarts.push(nom + ' : « Rétablir les figures » ne ramène pas la carte d\'origine');
      gestes.push(nom);
    }
  }

  // Mise à jour avec le thème, fenêtres qui se ferment l'une l'autre, bouton de la barre
  const liens = await p.evaluate(FIG => {
    const $ = id => document.getElementById(id), ouv = id => $(id).classList.contains('open'), out = [];
    run({ mothersOverride: [4, 6, 2, 2].map(n => FIG[n - 1]) });
    $('navResultante').click();
    if (!ouv('resultWindow') || !$('navResultante').classList.contains('active')) out.push('le bouton RÉSULTANTE n\'ouvre pas la fenêtre');
    run({ mothersOverride: [12, 3, 7, 9].map(n => FIG[n - 1]) });
    if (!/mères 12-3-7-9 /.test($('kcTheme').textContent)) out.push('nouveau calcul du thème : la fenêtre ouverte n\'est pas mise à jour (« ' + $('kcTheme').textContent + ' »)');
    for (const [f, id] of [['openThemeWindow', 'themeWindow'], ['openSquareWindow', 'squareWindow'], ['openBaseWindow', 'baseWindow']]) {
      openResultWindow(); window[f]();
      if (ouv('resultWindow') || $('navResultante').classList.contains('active')) out.push(f + ' laisse la fenêtre RÉSULTANTE ouverte');
      if (!ouv(id)) out.push(f + ' : sa fenêtre ne s\'ouvre pas');
      openResultWindow();
      if (ouv(id)) out.push('RÉSULTANTE laisse ' + id + ' ouverte');
    }
    $('navAccueil').click(); if (ouv('resultWindow')) out.push('ACCUEIL laisse la fenêtre RÉSULTANTE ouverte');
    openResultWindow(); $('resultWindowClose').click(); if (ouv('resultWindow')) out.push('FERMER ne ferme pas la fenêtre');
    $('navResultante').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    if (!ouv('resultWindow')) out.push('touche Entrée sur RÉSULTANTE : la fenêtre ne s\'ouvre pas');
    closeResultWindow(); return out;
  }, FIG);
  liens.forEach(e => ecarts.push(e));

  // Mise en page : rien ne déborde ; la feuille de choix est entière et au-dessus de la barre de navigation
  const mesures = [];
  for (const [nomE, vp] of [['ordinateur', { width: 1400, height: 1000 }], ['téléphone', { width: 390, height: 844 }]]) {
    await p.setViewportSize(vp);
    for (const m of [[4, 6, 2, 2], [16, 16, 16, 16], [12, 3, 7, 9]]) {
      for (const mode of MODES) {
        const r = await p.evaluate(({ m, FIG, mode }) => {
          const $ = id => document.getElementById(id);
          run({ mothersOverride: m.map(n => FIG[n - 1]) }); openResultWindow();
          const s = $('kcMode'); s.value = mode; s.dispatchEvent(new Event('change'));
          const w = $('resultWindow'), inner = w.querySelector('.theme-window-inner').getBoundingClientRect();
          const hors = [...w.querySelectorAll('#kcCercleSvg, .kc-fr, .kc-fr svg, .kc-bar, .kc-lg, .kc-lg2, .kc-ins')].filter(e => {
            const z = e.getBoundingClientRect(); return z.left < inner.left - 0.5 || z.right > inner.right + 0.5; }).map(e => e.id || e.className.baseVal || e.className);
          const cer = $('kcCercleSvg').getBoundingClientRect(), fr = [...w.querySelectorAll('.kc-fr')].map(e => e.getBoundingClientRect());
          const out = { deb: w.scrollWidth - w.clientWidth, page: document.documentElement.scrollWidth - innerWidth, hors,
            cercle: Math.round(cer.width) + '×' + Math.round(cer.height), cartes: fr.length, colonnes: new Set(fr.map(z => Math.round(z.left))).size, carte: fr.length ? Math.round(fr[0].width) : 0 };
          // feuille de choix
          const g = $('kcGrille').querySelector('g.kc-pk');
          g.dispatchEvent(new MouseEvent('click', { bubbles: true }));
          const sh = $('kcPk').querySelector('.kc-sh').getBoundingClientRect(), t = $('kcPkT').getBoundingClientRect();
          const dessus = document.elementFromPoint(t.left + Math.min(20, t.width / 2), t.top + t.height / 2);
          out.feuille = { gauche: sh.left, droite: innerWidth - sh.right, haut: sh.top, bas: innerHeight - sh.bottom, devant: !!(dessus && $('kcPk').contains(dessus)) };
          $('kcPkClose').click(); s.value = 'fronts'; s.dispatchEvent(new Event('change')); closeResultWindow();
          return out;
        }, { m, FIG, mode });
        const nom = nomE + ' ' + m.join('-') + ' ' + mode;
        if (mode === 'fronts') mesures.push(nomE + ' ' + m.join('-') + ' : cercle ' + r.cercle + ' px, ' + r.cartes + ' fronts sur ' + r.colonnes + ' colonne(s), carte de ' + r.carte + ' px');
        if (r.deb > 0) ecarts.push(nom + ' : la fenêtre déborde de ' + r.deb + ' px');
        if (r.hors.length) ecarts.push(nom + ' : sort du cadre : ' + r.hors.join(' '));
        if (r.colonnes !== (nomE === 'téléphone' ? 1 : 2)) ecarts.push(nom + ' : ' + r.colonnes + ' colonne(s) de cartes');
        const f = r.feuille;
        if (f.gauche < -0.5 || f.droite < -0.5 || f.haut < -0.5 || f.bas < -0.5) ecarts.push(nom + ' : la feuille de choix sort de l\'écran ' + JSON.stringify(f));
        if (!f.devant) ecarts.push(nom + ' : la feuille de choix est cachée (barre de navigation devant)');
      }
    }
  }
  await b.close();
  console.log(n + ' thèmes lancés dans la page : cercle des fronts et ' + cartes + ' cartes comparés à koun.html, ' + (n * 16) + ' maisons du cercle comparées au moteur');
  console.log('  gestes refaits dans les deux pages : ' + gestes.length + ' (maison touchée, figure choisie, rétablie, tout rétabli) ; '
    + figuresFeuille + ' figures de la feuille de choix comparées au moteur');
  mesures.forEach(x => console.log('  ' + x));
  console.log('Écarts : ' + ecarts.length); ecarts.slice(0, 30).forEach(e => console.log('  ' + e));
  console.log('Erreurs de page : ' + erreurs.length); [...new Set(erreurs)].slice(0, 20).forEach(e => console.log('  ' + e));
  process.exit(ecarts.length || erreurs.length ? 1 : 0);
})();
