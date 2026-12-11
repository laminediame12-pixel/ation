// Contrôle de la barre de navigation de la page MILLIONS (millions/1.html) après outils/millions_barre.py, de 320 à 1920 px de large :
//   · la barre contient tous ses boutons (sous 800 px : trois rangées dans son fond) et la page connaît son bas (--koun-nav-bas) ;
//   · le haut de la page (bandeau) commence sous la barre ;
//   · dans chaque fenêtre (THÈME, CARRÉ, BASE, RÉSULTANTE), le titre et le bouton FERMER sont entiers sous la barre, rien ne les couvre,
//     et un vrai clic sur FERMER ferme la fenêtre ;
//   · sur ordinateur (801 px et plus), rien ne bouge : marge de 76 px pour les fenêtres, 64 px pour la page ;
//   · sur un téléphone émulé (iPhone 13, écran tactile) : toucher un bouton de la barre ouvre sa fenêtre, toucher FERMER la ferme ;
//   · bouton Retour d'Android (kounRetour, appelée par l'application MILLIONS) : il ferme la feuille de choix, puis la fenêtre ouverte, les
//     archives, et répond false quand rien n'est ouvert (l'application se ferme alors).
// Aucune erreur de page n'est admise. Usage : node outils/verifier_millions_barre.js
const path = require('path'), { chromium, devices } = require('playwright');
const R = path.join(__dirname, '..');
const FENETRES = [['THÈME', 'themeWindow', 'openThemeWindow', 'themeWindowClose', 'navTheme'], ['CARRÉ', 'squareWindow', 'openSquareWindow', 'squareWindowClose', 'navSquare'],
  ['BASE', 'baseWindow', 'openBaseWindow', 'baseWindowClose', 'navBase'], ['RÉSULTANTE', 'resultWindow', 'openResultWindow', 'resultWindowClose', 'navResultante']];

(async () => {
  const b = await chromium.launch(), erreurs = [], ecarts = [], mesures = [];
  const preparer = async p => {
    p.on('pageerror', e => erreurs.push('pageerror : ' + e.message));
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_|net::/.test(m.text())) erreurs.push('console : ' + m.text()); });
    await p.goto('file://' + path.join(R, 'millions/1.html'), { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => typeof run === 'function' && typeof openResultWindow === 'function' && window.KOUN_NOYAU, null, { timeout: 30000 });
    await p.evaluate(() => { const FIG = KOUN_NOYAU.FIGURES.map(f => f[0]); run({ mothersOverride: [4, 6, 2, 2].map(n => FIG[n - 1]) }); });
  };
  const p = await b.newPage({ viewport: { width: 1400, height: 900 } });
  await preparer(p);
  for (const largeur of [320, 360, 390, 414, 600, 700, 701, 750, 800, 801, 1000, 1150, 1151, 1400, 1920]) {
    await p.setViewportSize({ width: largeur, height: 900 });
    await p.waitForTimeout(50);
    const r = await p.evaluate(F => {
      const nav = document.querySelector('nav.nav'), n = nav.getBoundingClientRect(), it = [...nav.querySelectorAll('.item')].map(x => x.getBoundingClientRect());
      scrollTo(0, 0);
      const cs = getComputedStyle(document.documentElement).getPropertyValue('--koun-nav-bas').trim();
      const out = { nav: { haut: n.top, bas: n.bottom, gauche: n.left, droite: n.right }, var: cs, rangees: new Set(it.map(x => Math.round(x.top))).size,
        horsBas: it.filter(x => x.bottom > n.bottom + 0.5).length, horsCote: it.filter(x => x.left < n.left - 0.5 || x.right > n.right + 0.5).length,
        bandeau: document.querySelector('.topbar').getBoundingClientRect().top, app: getComputedStyle(document.querySelector('.app')).paddingTop, fen: [] };
      for (const [nom, id, ouvrir, fermer] of F) {
        window[ouvrir]();
        const w = document.getElementById(id); w.scrollTop = 0;
        const t = w.querySelector('.theme-window-title').getBoundingClientRect(), f = document.getElementById(fermer).getBoundingClientRect();
        const surF = document.elementFromPoint(f.left + f.width / 2, f.top + f.height / 2), surT = document.elementFromPoint(t.left + 4, t.top + t.height / 2);
        out.fen.push({ nom, id, fermer, marge: getComputedStyle(w).paddingTop, titre: t.top, titreBas: t.bottom, bouton: f.top, cx: f.left + f.width / 2, cy: f.top + f.height / 2,
          boutonLibre: surF === document.getElementById(fermer), titreLibre: !!(surT && w.querySelector('.theme-window-title').contains(surT)) });
        w.classList.remove('open'); w.setAttribute('aria-hidden', 'true');
      }
      return out;
    }, FENETRES);
    const bas = Math.ceil(r.nav.bas), nom = largeur + ' px';
    if (r.var !== bas + 'px') ecarts.push(nom + ' : --koun-nav-bas vaut « ' + r.var + ' », bas de la barre ' + bas + ' px');
    if (r.horsCote) ecarts.push(nom + ' : ' + r.horsCote + ' bouton(s) de la barre dépassent sur le côté');
    if (largeur <= 800 && r.horsBas) ecarts.push(nom + ' : ' + r.horsBas + ' bouton(s) de la barre dépassent de son fond');
    if (r.bandeau < r.nav.bas) ecarts.push(nom + ' : le haut de la page (' + Math.round(r.bandeau) + ' px) est sous la barre (bas ' + bas + ' px)');
    if (largeur >= 801 && r.app !== '64px') ecarts.push(nom + ' : marge du haut de la page ' + r.app + ' au lieu de 64px');
    for (const f of r.fen) {
      if (f.titre < r.nav.bas || f.bouton < r.nav.bas) ecarts.push(nom + ' ' + f.nom + ' : titre (' + Math.round(f.titre) + ' px) ou FERMER (' + Math.round(f.bouton) + ' px) sous la barre (bas ' + bas + ' px)');
      if (!f.boutonLibre) ecarts.push(nom + ' ' + f.nom + ' : quelque chose couvre le bouton FERMER');
      if (!f.titreLibre) ecarts.push(nom + ' ' + f.nom + ' : quelque chose couvre le titre');
      if (largeur >= 801 && f.marge !== '76px') ecarts.push(nom + ' ' + f.nom + ' : marge du haut ' + f.marge + ' au lieu de 76px');
      // vrai clic de souris au milieu de FERMER
      await p.evaluate(o => window[o](), FENETRES.find(x => x[0] === f.nom)[2]);
      await p.evaluate(id => { document.getElementById(id).scrollTop = 0; }, f.id);
      await p.mouse.click(f.cx, f.cy);
      if (await p.evaluate(id => document.getElementById(id).classList.contains('open'), f.id)) ecarts.push(nom + ' ' + f.nom + ' : un clic sur FERMER ne ferme pas la fenêtre');
      await p.evaluate(() => ['closeThemeWindow', 'closeSquareWindow', 'closeBaseWindow', 'closeResultWindow'].forEach(x => window[x]()));
    }
    if ([320, 390, 750, 1400].includes(largeur)) mesures.push(nom + ' : barre ' + Math.round(r.nav.haut) + '→' + bas + ' px (' + r.rangees + ' rangée(s)), haut de la page '
      + Math.round(r.bandeau) + ' px, titre des fenêtres ' + Math.round(r.fen[0].titre) + ' px, FERMER ' + Math.round(r.fen[0].bouton) + ' px');
  }

  // Téléphone émulé, au doigt : toucher un bouton de la barre ouvre sa fenêtre, toucher FERMER la ferme
  const ctx = await b.newContext({ ...devices['iPhone 13'] }), t = await ctx.newPage();
  await preparer(t);
  let touches = 0;
  for (const [nomF, id, , fermer, navId] of FENETRES) {
    try { await t.tap('#' + navId, { timeout: 3000 }); } catch (e) { ecarts.push('iPhone 13 ' + nomF + ' : le bouton de la barre ne se touche pas (' + e.message.split('\n')[0] + ')'); continue; }
    const ouverte = await t.evaluate(i => document.getElementById(i).classList.contains('open'), id);
    if (!ouverte) { ecarts.push('iPhone 13 ' + nomF + ' : toucher le bouton de la barre n\'ouvre pas la fenêtre'); continue; }
    await t.evaluate(i => { document.getElementById(i).scrollTop = 0; }, id);
    // Playwright refuse de toucher un bouton couvert par un autre élément
    try { await t.tap('#' + fermer, { timeout: 3000 }); }
    catch (e) { ecarts.push('iPhone 13 ' + nomF + ' : FERMER ne se touche pas, quelque chose le couvre'); await t.evaluate(() => ['closeThemeWindow', 'closeSquareWindow', 'closeBaseWindow', 'closeResultWindow'].forEach(x => window[x]())); continue; }
    if (await t.evaluate(i => document.getElementById(i).classList.contains('open'), id)) ecarts.push('iPhone 13 ' + nomF + ' : toucher FERMER ne ferme pas la fenêtre');
    else touches++;
  }
  // Bouton Retour d'Android : kounRetour ferme, une par une, ce qui est ouvert
  const retour = await t.evaluate(F => {
    const out = [], $ = id => document.getElementById(id), ouv = id => $(id).classList.contains('open');
    if (kounRetour() !== false) out.push('rien d\'ouvert : kounRetour ne répond pas false');
    for (const [nom, id, ouvrir] of F) {
      window[ouvrir]();
      if (kounRetour() !== true || ouv(id)) out.push(nom + ' : Retour ne ferme pas la fenêtre');
      if (kounRetour() !== false) out.push(nom + ' : après fermeture, Retour devrait laisser l\'application se fermer');
    }
    openResultWindow();
    $('kcGrille').querySelector('g.kc-pk').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    if ($('kcPk').hidden) out.push('feuille de choix non ouverte');
    if (kounRetour() !== true || !$('kcPk').hidden || !ouv('resultWindow')) out.push('Retour devrait fermer la feuille de choix et laisser la fenêtre RÉSULTANTE ouverte');
    if (kounRetour() !== true || ouv('resultWindow')) out.push('second Retour : la fenêtre RÉSULTANTE reste ouverte');
    $('archivePanel').classList.add('open');
    if (kounRetour() !== true || $('archivePanel').classList.contains('open')) out.push('Retour ne ferme pas les archives');
    return out;
  }, FENETRES);
  retour.forEach(e => ecarts.push('Retour : ' + e));
  await b.close();
  console.log('Barre de navigation, de 320 à 1920 px : 15 largeurs, 4 fenêtres à chaque largeur (titre, FERMER, vrai clic)');
  mesures.forEach(x => console.log('  ' + x));
  console.log('  iPhone 13 : ' + touches + ' fenêtres ouvertes par la barre et fermées au doigt ; bouton Retour : feuille, 4 fenêtres et archives fermées une à une');
  console.log('Écarts : ' + ecarts.length); ecarts.slice(0, 30).forEach(e => console.log('  ' + e));
  console.log('Erreurs de page : ' + erreurs.length); [...new Set(erreurs)].slice(0, 20).forEach(e => console.log('  ' + e));
  process.exit(ecarts.length || erreurs.length ? 1 : 0);
})();
