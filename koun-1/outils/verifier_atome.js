// Contrôle de la cartographie « Structure atomique » (outils/atome_page.js) dans koun.html et dans la fenêtre RÉSULTANTE du fichier 1
// (millions/1.html, outils/millions_resultante.py). Tout est recalculé ici, hors des pages, avec le noyau Koun (moteur3/noyau.js) :
//   · les 16 figures : la figure gravée dans chaque maison (base du thème), ses points niveau par niveau (Feu, Air, Eau, Terre, de haut en bas),
//     la couleur de son front, le fond vert quand elle est chez elle ;
//   · la disposition demandée : M1–M8 sur le grand cercle, tous les 45°, les mères M1–M4 à droite et les filles M5–M8 à gauche ; M9–M12 sur le
//     cercle moyen, M13–M14 sur le petit, M15 au centre ; chaque figure dérivée est entre ses deux figures (angle moyen) et en dessous (plus près
//     du centre) ; M16 (M15 + M1) sur le rayon de M1, entre le noyau et M1 ; aucune figure ni étiquette ne se chevauchent, tout tient dans le cadre ;
//   · les 16 traits de dérivation, les anneaux de R1 (bleu) et de R7 (rouge), les étiquettes « Mh » avec R1 / R7 ;
//   · le texte de la figure touchée (par défaut la maison de R1) : la dérivation, avec l'addition niveau par niveau, et ce qu'elle donne ; la liste ;
//   · les gestes : toucher chaque maison la sélectionne, avec ses traits orange (pleins : d'où elle vient ; pointillés : ce qu'elle donne) ;
//   · koun.html : le calcul de la page (thème de l'adresse, vue principale et vue « thème somme ») met la structure à jour ;
//   · fichier 1 : le dessin est celui de koun.html pour les mêmes mères (préfixes kc ôtés), mis à jour à chaque calcul du thème principal ;
//   · aucun débordement de la page à 390 px et à 1400 px ; aucune erreur de page.
// Usage : node outils/verifier_atome.js
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { chromium } = require('playwright');
const R = path.join(__dirname, '..'), N = require('../moteur3/noyau.js'), M4 = require('../moteur4/moteur.js'), C = require('./corpus.js');
const FIG = N.FIGURES.map(f => f[0]), COL = ['#ef4444', '#eab308', '#3b82f6', '#94a3b8'], FR = 'ABCD', NIV = ['Feu', 'Air', 'Eau', 'Terre'];
// dérivations du thème (ordre de l'addition du noyau : M16 = M15 + M1)
const PAR = { 9: [1, 2], 10: [3, 4], 11: [5, 6], 12: [7, 8], 13: [9, 10], 14: [11, 12], 15: [13, 14], 16: [15, 1] };
N.TRIPLES.forEach(([a, b, c]) => { if (!PAR[c] || [...PAR[c]].sort((x, y) => x - y).join() !== [a, b].sort((x, y) => x - y).join()) throw new Error('dérivation de M' + c); });
const parents = h => h >= 5 && h <= 8 ? [1, 2, 3, 4] : (PAR[h] || []), enfants = h => { const e = []; for (let x = 5; x <= 16; x++) if (parents(x).includes(h)) e.push(x); return e; };
const cercle = h => h <= 8 ? 'grand cercle' : h <= 12 ? 'cercle moyen' : h <= 14 ? 'petit cercle' : h === 15 ? 'noyau' : 'entre le noyau et M1';
const vus = new Map(); C.matchs().forEach(d => vus.set(d.m.join('-'), d.m));
const T = [...vus.values(), ...Array.from({ length: 300 }, () => [0, 0, 0, 0].map(() => 1 + crypto.randomInt(16))), [1, 1, 1, 1], [16, 16, 16, 16], [5, 6, 7, 8], [9, 4, 1, 11], [12, 14, 10, 15]];
const ecarts = [], ko = (t, x) => { if (ecarts.length < 40) ecarts.push(t.join('-') + ' : ' + x); else ecarts.push(''); };

// Lecture d'un dessin dans la page (koun.html : atSvg ; fichier 1 : kcAtomeSvg)
function lire({ svg, ins, liste, cls }) {
  const S = document.getElementById(svg), num = (e, a) => +e.getAttribute(a), out = { parts: [], lignes: [], textes: [], vb: S.getAttribute('viewBox') };
  S.querySelectorAll('g.' + cls).forEach(g => { const cs = [...g.querySelectorAll('circle')], main = cs.find(c => c.getAttribute('fill') !== 'none' && num(c, 'r') > 10);
    out.parts.push({ h: +g.dataset.h, f: +g.dataset.f, x: num(main, 'cx'), y: num(main, 'cy'), r: num(main, 'r'), style: main.getAttribute('style'), titre: (g.querySelector('title') || {}).textContent,
      vert: cs.some(c => c !== main && /22,163,74/.test(c.getAttribute('style') || '') && num(c, 'r') < num(main, 'r')),
      anneaux: cs.filter(c => c.getAttribute('fill') === 'none').map(c => ({ stroke: c.getAttribute('stroke'), r: num(c, 'r'), tiret: !!c.getAttribute('stroke-dasharray') })),
      points: cs.filter(c => num(c, 'r') === 3.5).map(c => ({ x: num(c, 'cx'), y: num(c, 'cy') })) }); });
  S.querySelectorAll(':scope > line').forEach(l => out.lignes.push({ x1: num(l, 'x1'), y1: num(l, 'y1'), x2: num(l, 'x2'), y2: num(l, 'y2'), stroke: l.getAttribute('stroke'), tiret: !!l.getAttribute('stroke-dasharray'), fleche: !!l.getAttribute('marker-end') }));
  S.querySelectorAll(':scope > text').forEach(t => { const b = t.getBBox(); out.textes.push({ t: t.textContent, style: t.getAttribute('style'), b: { x: b.x, y: b.y, w: b.width, h: b.height } }); });
  out.ins = document.getElementById(ins).innerText.trim(); out.liste = document.getElementById(liste).innerText.trim();
  return out;
}

// Ce que le dessin doit montrer pour les mères m, la maison touchée act (par défaut la maison de R1)
function controler(t, D, act0) {
  const th = N.construire(t), b = th.bases, P = N.poles(th), act = act0 || P.R1.maison, pole = h => h === P.R1.maison ? 'R1' : h === P.R7.maison ? 'R7' : '';
  const nm = h => 'M' + h + ' ' + N.nom(b[h]), e = x => ko(t, (act0 ? 'M' + act0 + ' touchée · ' : '') + x);
  if (D.parts.length !== 16) return e(D.parts.length + ' figures');
  const pp = {}; D.parts.forEach(p => { pp[p.h] = p; p.rho = Math.hypot(p.x, p.y); p.ang = Math.atan2(p.y, p.x) * 180 / Math.PI; });
  const moy = (a, c) => { const u = a * Math.PI / 180, v = c * Math.PI / 180; return Math.atan2(Math.sin(u) + Math.sin(v), Math.cos(u) + Math.cos(v)) * 180 / Math.PI; };
  const dAng = (a, c) => Math.abs(((a - c) % 360 + 540) % 360 - 180);
  for (let h = 1; h <= 16; h++) { const p = pp[h], f = b[h], lv = N.niveaux(f);
    if (!p) { e('M' + h + ' absente'); continue; }
    if (p.f !== f) e('M' + h + ' : figure ' + p.f + ' au lieu de ' + f);
    const st = /stroke:([^;]+)/.exec(p.style || ''), fi = /fill:([^;]+)/.exec(p.style || '');
    if (!st || st[1] !== COL[(f - 1) % 4]) e('M' + h + ' : couleur du front');
    if (!fi || fi[1] !== 'var(--card)' || (f === h) !== p.vert) e('M' + h + ' : fond « chez elle » (opaque, voile vert)');
    // points : 4 rangées de haut en bas, 1 ou 2 points selon le niveau, dans le rond
    const ys = [...new Set(p.points.map(q => q.y))].sort((a, c) => a - c);
    if (ys.length !== 4 || ys.some((y, l) => p.points.filter(q => q.y === y).length !== lv[l])) e('M' + h + ' : points de la figure');
    if (p.points.some(q => Math.hypot(q.x - p.x, q.y - p.y) + 3.5 > p.r)) e('M' + h + ' : point hors du rond');
    // anneaux : R1 bleu, R7 rouge ; la maison touchée (hors pôles) en orange tireté
    const bleu = p.anneaux.some(a => a.stroke === '#2563eb'), rouge = p.anneaux.some(a => a.stroke === '#ef4444'), orange = p.anneaux.some(a => a.stroke === '#f97316' && a.tiret);
    if (bleu !== (h === P.R1.maison) || rouge !== (h === P.R7.maison)) e('M' + h + ' : anneau de R1 / R7');
    if (orange !== (h === act && !pole(h))) e('M' + h + ' : anneau de la maison touchée');
    if (!p.titre || p.titre.indexOf(nm(h)) !== 0) e('M' + h + ' : infobulle');
    const lab = D.textes.filter(x => x.t === 'M' + h + (pole(h) ? ' ' + pole(h) : ''));
    if (lab.length !== 1) e('M' + h + ' : étiquette');
    else if ((f === h) !== /16a34a/.test(lab[0].style || '')) e('M' + h + ' : étiquette verte « chez elle »'); }
  if (D.textes.length !== 16) e(D.textes.length + ' étiquettes');
  // disposition : grand cercle tous les 45° (mères à droite, filles à gauche), dérivées entre et sous leurs deux figures, M15 au centre, M16 vers M1
  const g8 = [1, 2, 3, 4, 5, 6, 7, 8];
  if (g8.some(h => Math.abs(pp[h].rho - pp[1].rho) > 0.2) || [10, 11, 12].some(h => Math.abs(pp[h].rho - pp[9].rho) > 0.2) || Math.abs(pp[14].rho - pp[13].rho) > 0.2) e('figures hors de leur cercle');
  if (!(pp[1].rho > pp[9].rho && pp[9].rho > pp[13].rho && pp[13].rho > 0 && pp[15].rho < 0.2)) e('ordre des cercles');
  if (g8.some((h, i) => i && dAng(pp[h].ang, pp[g8[i - 1]].ang + 45) > 0.3)) e('grand cercle : pas de 45° dans l\'ordre M1 … M8');
  if ([1, 2, 3, 4].some(h => pp[h].x <= 0) || [5, 6, 7, 8].some(h => pp[h].x >= 0)) e('mères à droite, filles à gauche');
  for (let c = 9; c <= 14; c++) { const [a, d] = PAR[c];
    if (dAng(pp[c].ang, moy(pp[a].ang, pp[d].ang)) > 0.3) e('M' + c + ' n\'est pas entre M' + a + ' et M' + d);
    if (!(pp[c].rho < Math.min(pp[a].rho, pp[d].rho))) e('M' + c + ' n\'est pas sous M' + a + ' et M' + d); }
  if (Math.hypot((pp[13].x + pp[14].x) / 2 - pp[15].x, (pp[13].y + pp[14].y) / 2 - pp[15].y) > 0.3) e('M15 n\'est pas entre M13 et M14');
  if (dAng(pp[16].ang, pp[1].ang) > 0.3 || !(pp[16].rho > pp[15].rho && pp[16].rho < pp[1].rho)) e('M16 n\'est pas entre le noyau et M1');
  for (let h = 1; h <= 16; h++) for (let k = h + 1; k <= 16; k++) if (Math.hypot(pp[h].x - pp[k].x, pp[h].y - pp[k].y) < pp[h].r + pp[k].r + 4) e('M' + h + ' et M' + k + ' se touchent');
  const vb = D.vb.split(/\s+/).map(Number), dans = (x, y) => x >= vb[0] && y >= vb[1] && x <= vb[0] + vb[2] && y <= vb[1] + vb[3];
  D.textes.forEach(x => { if (!dans(x.b.x, x.b.y) || !dans(x.b.x + x.b.w, x.b.y + x.b.h)) e('étiquette ' + x.t + ' hors du cadre');
    D.parts.forEach(p => { const qx = Math.max(x.b.x, Math.min(p.x, x.b.x + x.b.w)), qy = Math.max(x.b.y, Math.min(p.y, x.b.y + x.b.h)); if (Math.hypot(qx - p.x, qy - p.y) < p.r + (p.anneaux.length ? 6 : 0) - 0.5) e('étiquette ' + x.t + ' sur M' + p.h); }); });
  for (let i = 0; i < D.textes.length; i++) for (let j = i + 1; j < D.textes.length; j++) { const u = D.textes[i].b, v = D.textes[j].b;
    if (u.x < v.x + v.w && v.x < u.x + u.w && u.y < v.y + v.h && v.y < u.y + u.h) e('étiquettes ' + D.textes[i].t + ' et ' + D.textes[j].t + ' se chevauchent'); }
  D.parts.forEach(p => { if (!dans(p.x - p.r - 6, p.y - p.r - 6) || !dans(p.x + p.r + 6, p.y + p.r + 6)) e('M' + p.h + ' hors du cadre'); });
  // traits : un par dérivation (gris), sur la droite des deux centres ; traits orange de la maison touchée
  const surDroite = (l, a, c) => { const A = pp[a], B = pp[c], cr = (x, y) => Math.abs((B.x - A.x) * (y - A.y) - (B.y - A.y) * (x - A.x)) / Math.hypot(B.x - A.x, B.y - A.y);
    return cr(l.x1, l.y1) < 0.6 && cr(l.x2, l.y2) < 0.6 && Math.hypot(l.x1 - A.x, l.y1 - A.y) < Math.hypot(l.x2 - A.x, l.y2 - A.y); };
  const gris = D.lignes.filter(l => l.stroke === '#64748b'), pl = D.lignes.filter(l => l.stroke === '#f97316'), pt = D.lignes.filter(l => l.stroke === '#fb923c');
  if (gris.length !== 16 || Object.keys(PAR).some(c => PAR[c].some(a => !gris.some(l => surDroite(l, a, +c))))) e('traits de dérivation');
  if (pl.length !== parents(act).length || parents(act).some(a => !pl.some(l => surDroite(l, a, act) && l.fleche && !l.tiret))) e('traits orange pleins (d\'où vient M' + act + ')');
  if (pt.length !== enfants(act).length || enfants(act).some(c => !pt.some(l => surDroite(l, act, c) && l.fleche && l.tiret))) e('traits orange pointillés (ce que donne M' + act + ')');
  if (D.lignes.length !== gris.length + pl.length + pt.length) e('traits en trop');
  // texte de la maison touchée et liste
  const f = b[act], po = pole(act), pa = parents(act), en = enfants(act);
  const l1 = 'M' + act + ' · ' + N.nom(f) + ' (' + f + ') · front ' + FR[(f - 1) % 4] + ' · ' + cercle(act) + (po ? ' · ' + po : '') + (f === act ? ' · chez elle' : '');
  const l2 = !pa.length ? 'Mère : point de départ du thème' : act <= 8
    ? 'Fille : ligne ' + NIV[act - 5] + ' des quatre mères (' + pa.map(m => { const v = N.niveaux(b[m])[act - 5]; return 'M' + m + ' : ' + v + (v === 1 ? ' point' : ' points'); }).join(', ') + ') → ' + N.nom(f) + ' ' + N.niveaux(f).join('-')
    : nm(pa[0]) + ' + ' + nm(pa[1]) + ' = ' + nm(act) + ' · ' + NIV.map((n, l) => { const u = N.niveaux(b[pa[0]])[l], v = N.niveaux(b[pa[1]])[l]; return n + ' ' + u + '+' + v + ' → ' + (u === v ? 2 : 1); }).join(' · ');
  if (pa.length === 2 && N.additionner(b[pa[0]], b[pa[1]]) !== f) e('M' + act + ' n\'est pas la somme de ses deux figures');
  const l3 = en.length ? 'Donne ' + en.map(c => 'M' + c + (c <= 8 ? '' : ' (avec M' + parents(c).filter(y => y !== act)[0] + ')')).join(', ') : 'Ne donne aucune autre figure';
  if (D.ins !== [l1, l2, l3].join('\n')) e('texte de M' + act + ' : « ' + D.ins.replace(/\n/g, ' / ').slice(0, 160) + ' »');
  const it = h => nm(h) + (pole(h) ? ' (' + pole(h) + ')' : '');
  const li = ['Grand cercle : ' + g8.map(it).join(' · '), 'Cercle moyen : ' + [9, 10, 11, 12].map(it).join(' · '), 'Petit cercle : ' + [13, 14].map(it).join(' · '), 'Noyau : ' + it(15) + ' · ' + it(16) + ' (M15 + M1)'].join('\n');
  if (D.liste !== li) e('liste des figures');
}

(async () => {
  const b = await chromium.launch(), err = [], K = 'file://' + path.join(R, 'koun.html'), F1 = 'file://' + path.join(R, 'millions', '1.html');
  const IDK = { svg: 'atSvg', ins: 'atIns', liste: 'atListe', cls: 'ap' }, IDM = { svg: 'kcAtomeSvg', ins: 'kcAtomeIns', liste: 'kcAtomeListe', cls: 'kc-ap' };
  const bilan = {};
  // 1. koun.html : chaque thème dessiné par la page, puis contrôlé ; empreinte du dessin pour la comparaison avec le fichier 1
  const p = await b.newPage(); p.on('pageerror', x => err.push('koun : ' + x.message));
  await p.goto(K + '?theme=9-4-1-11', { waitUntil: 'load' }); await p.waitForFunction(() => window.ATOME);
  await p.evaluate(() => { document.getElementById('atome').open = true; }); // ouverte : textes et mesures des étiquettes
  const dessinK = {};
  for (const t of T) { const D = await p.evaluate(([t, I, lireS]) => { ATOME.maj(t); const D = eval('(' + lireS + ')')(I); D.svg = document.getElementById('atSvg').innerHTML; return D; }, [t, IDK, lire.toString()]);
    dessinK[t.join('-')] = D.svg; delete D.svg; controler(t, D); }
  bilan.koun = T.length;
  // 2. koun.html : toucher chacune des 16 maisons
  for (const t of [[9, 4, 1, 11], [12, 14, 10, 15], [1, 1, 1, 1]]) { await p.evaluate(t => ATOME.maj(t), t);
    for (let h = 1; h <= 16; h++) { await p.click('#atSvg g.ap[data-h="' + h + '"]'); controler(t, await p.evaluate(([I, s]) => eval('(' + s + ')')(I), [IDK, lire.toString()]), h); } }
  // 3. koun.html : le calcul de la page met la structure à jour (thème de l'adresse ; vue principale et vue « thème somme »)
  let calc = 0;
  for (const somme of [false, true]) { const q = await b.newPage(); q.on('pageerror', x => err.push('koun : ' + x.message));
    if (somme) await q.addInitScript(() => { try { localStorage.setItem('koun_vue', 'somme'); } catch (e) {} });
    for (const t of T.slice(0, somme ? 12 : 30)) { await q.goto(K + '?theme=' + t.join('-'), { waitUntil: 'load' });
      const m = somme ? M4.themeSomme(M4.lire(t)).meres : t; controler(m, await q.evaluate(([I, s]) => { document.getElementById('atome').open = true; return eval('(' + s + ')')(I); }, [IDK, lire.toString()])); calc++; }
    await q.close(); }
  bilan.calcul = calc;
  // 4. fichier 1 : fenêtre RÉSULTANTE ouverte, thème principal lancé ; le dessin doit être celui de koun.html
  const m1 = await b.newPage(); m1.on('pageerror', x => err.push('fichier 1 : ' + x.message));
  await m1.goto(F1, { waitUntil: 'domcontentloaded' }); await m1.waitForFunction(() => typeof run === 'function' && window.KOUN_ATOME && typeof openResultWindow === 'function', null, { timeout: 30000 });
  let nM = 0, ouvert = 0;
  for (const t of T.filter((x, i) => i % 4 === 0 || i >= T.length - 5)) {
    const D = await m1.evaluate(([t, FIG, I, s, premier]) => { run({ mothersOverride: t.map(n => FIG[n - 1]) }); if (premier) openResultWindow();
      const D = eval('(' + s + ')')(I); D.svg = document.getElementById('kcAtomeSvg').innerHTML.replace(/class="kc-ap"/g, 'class="ap"').replace(/kcAto/g, 'ato');
      D.ouvert = document.getElementById('resultWindow').classList.contains('open'); return D; }, [t, FIG, IDM, lire.toString(), nM === 0]);
    if (D.svg !== dessinK[t.join('-')]) ko(t, 'fichier 1 : dessin différent de celui de koun.html');
    if (D.ouvert) ouvert++; delete D.svg; delete D.ouvert; controler(t, D); nM++; }
  if (ouvert !== nM) ecarts.push('fichier 1 : la fenêtre RÉSULTANTE s\'est fermée pendant les calculs');
  for (const t of [[9, 4, 1, 11], [16, 16, 16, 16]]) { await m1.evaluate(([t, FIG]) => run({ mothersOverride: t.map(n => FIG[n - 1]) }), [t, FIG]);
    for (let h = 1; h <= 16; h++) { await m1.click('#kcAtomeSvg g.kc-ap[data-h="' + h + '"]'); controler(t, await m1.evaluate(([I, s]) => eval('(' + s + ')')(I), [IDM, lire.toString()]), h); } }
  bilan.fichier1 = nM;
  // 5. mise en page : aucun débordement, sur téléphone et sur ordinateur
  for (const w of [390, 1400]) {
    const q = await b.newPage({ viewport: { width: w, height: 900 } }); q.on('pageerror', x => err.push('koun : ' + x.message));
    await q.goto(K + '?theme=9-4-1-11', { waitUntil: 'load' }); await q.evaluate(() => { document.getElementById('atome').open = true; });
    const k = await q.evaluate(() => ({ page: document.documentElement.scrollWidth, svg: document.getElementById('atSvg').getBoundingClientRect().width, det: document.getElementById('atome').getBoundingClientRect().width }));
    if (k.page > w || k.svg < 0.9 * Math.min(k.det - 24, 620)) ecarts.push('koun.html à ' + w + ' px : débordement ou dessin trop petit ' + JSON.stringify(k));
    const r = await b.newPage({ viewport: { width: w, height: 900 } }); r.on('pageerror', x => err.push('fichier 1 : ' + x.message));
    await r.goto(F1, { waitUntil: 'domcontentloaded' }); await r.waitForFunction(() => typeof run === 'function' && window.KOUN_ATOME, null, { timeout: 30000 });
    const j = await r.evaluate(FIG => { run({ mothersOverride: [9, 4, 1, 11].map(n => FIG[n - 1]) }); openResultWindow(); const W = document.getElementById('resultWindow');
      return { page: document.documentElement.scrollWidth, fen: W.scrollWidth - W.clientWidth, svg: document.getElementById('kcAtomeSvg').getBoundingClientRect().width }; }, FIG);
    if (j.page > w || j.fen > 0 || j.svg < 200) ecarts.push('fichier 1 à ' + w + ' px : débordement ou dessin trop petit ' + JSON.stringify(j));
    await q.close(); await r.close(); }
  await b.close();
  console.log('koun.html : ' + bilan.koun + ' thèmes dessinés et contrôlés, 48 gestes, ' + bilan.calcul + ' calculs de la page (vue principale et thème somme)');
  console.log('fichier 1 : ' + bilan.fichier1 + ' thèmes dans la fenêtre RÉSULTANTE, même dessin que koun.html, 32 gestes ; mise en page 390 et 1400 px');
  const ec = ecarts.filter(Boolean); console.log('Écarts : ' + ecarts.length); ec.forEach(x => console.log('  ' + x));
  console.log('Erreurs de page : ' + err.length); err.slice(0, 10).forEach(x => console.log('  ' + x));
  process.exit(ecarts.length || err.length ? 1 : 0);
})();
