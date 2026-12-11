// Vérifie que koun.html affiche exactement ce que le moteur calcule : pour chaque thème (lot du 24 au 30 + 106 matchs connus + thèmes tirés),
// on ouvre la page avec ?theme=…, on lit les lignes du verdict et on compare avec moteur4/moteur.js :
//   Victoire, Équilibre, Deux marquent, R1 / R7 marque, Rouge, Penalty, Buts, 1re et 2e mi-temps (étiquettes) ;
//   l'explication de la victoire (raison du moteur, et la confirmation par la vérification) et le badge « ✔ Confirmée (vérification) » ;
//   le badge « ✔ Appuyée (Populus en M15) » (2026-12-05) exactement quand le moteur le donne ;
//   le badge « ✔ Assurée » (victoire assurée, 2026-12-05) exactement quand le moteur le donne ;
//   le badge « ≈ Terrain de nul » (2026-12-05) exactement quand le moteur le donne, et l'égalité « axe angulaire » (2026-12-05) ;
//   les explications du marquage : la fréquence observée du niveau, et le signal « marquage fragile » exactement quand le moteur le donne ;
//   l'incapacité de marquage (2026-12-11, en observation) : son texte exactement quand le moteur la donne (front direct et miroir absents du thème) ;
//   le petit carré rouge de la pyramide (2026-12-11) : la maison M(F − 3) où le front direct F = g + 4 d'un pôle est posé (base, ou résultante hors M16),
//   recalculée ici, avec son infobulle ; aucun carré dans la vue « thème somme » ; quatrième passe, vue double : ceux de la vérification, en bas à droite ;
//   pour les 40 premiers thèmes, les « Maisons de calcul » : l'implication de chaque combinaison de la liste et ses remarques en rouge ;
//   et la pyramide : base et résultante de chaque maison (lues dans les points) et les maisons de R1 et R7 ;
//   la migration des pôles sous la pyramide (2026-12-05) : pour R1 et R7, maison, migration, « immobile », figures et fronts dans le thème principal et
//   dans le thème de vérification, recalculés ici (mères M1, M4, M7, M10 ; front = (n − 1) mod 4) ; absente de la vue « thème somme » ;
//   enfin le surveillant de la page : son badge est celui que donne moteur4/surveillant.js, et sa consigne S10 (affichage = moteur) est respectée.
// Troisième passe, vue « thèmes dérivés » (2026-12-05) : la migration de R1 et de R7 sur toute la chaîne, recalculée ici (voir chaineAttendue).
// Deuxième passe, vue « thème somme » : les mêmes lignes doivent être celles que le moteur calcule sur le thème somme (M.themeSomme), avec le titre qui le dit.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), SV = require('../moteur4/surveillant.js');
const MIG = ['même front', 'front prédateur', 'front protecteur', 'front proie'], NUM = {}; for (let f = 1; f <= 16; f++) NUM[K.niveaux(f).join()] = f;
const lire = f => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8'));
// Carré rouge (2026-12-11), recalculé ici : pour chaque pôle de figure g, son front direct F = g + 4 dans la maison de son antagoniste M(F − 3), en base,
// ou en résultante hors M16 ; une maison peut porter les deux pôles (même front direct).
function antaAttendu(Ls) { const m = new Map();
  ['R1', 'R7'].forEach(q => { const g = Ls[q].figure, F = (g + 3) % 16 + 1, A = (F + 12) % 16 + 1, couche = Ls.theme.bases[A] === F ? 'base' : A < 16 && Ls.theme.resultantes[A] === F ? 'résultante' : null; if (!couche) return;
    const e = m.get(A) || { h: A, poles: [], textes: [] }; e.poles.push(q); e.textes.push('front direct de ' + q + ' (' + K.nom(g) + ') : ' + K.nom(F) + ' en ' + couche + ' de M' + A); m.set(A, e); });
  return [...m.values()].sort((a, b) => a.h - b.h); }
// Le coin se mesure au bord intérieur de la maison : la bordure des maisons des pôles est plus épaisse (3 px au lieu de 2).
const lireCarres = () => [...document.querySelectorAll('#py .ht .sq')].map(x => { const c = x.closest('.ht'), a = x.getBoundingClientRect(), z0 = c.getBoundingClientRect(), s = getComputedStyle(c), pr = x.classList.contains('sqp');
  const z = { top: z0.top + parseFloat(s.borderTopWidth), left: z0.left + parseFloat(s.borderLeftWidth), right: z0.right - parseFloat(s.borderRightWidth), bottom: z0.bottom - parseFloat(s.borderBottomWidth) };
  return { h: +c.dataset.h, c: pr ? 'p' : x.classList.contains('sqv') ? 'v' : '?', vis: getComputedStyle(x).display !== 'none' && a.width > 0, p: x.dataset.anta || '', t: x.title,
    coin: a.top >= z.top && a.left >= z.left - 0.5 && a.right <= z.right + 0.5 && a.bottom <= z.bottom + 0.5 && z.bottom - a.bottom <= 4 && (pr ? a.left - z.left <= 4 : z.right - a.right <= 4) }; }).sort((a, b) => a.h - b.h || (a.c < b.c ? -1 : 1));
// Migration des pôles sur toute la chaîne, recalculée ici : chaîne des dérivés (mères M1, M4, M7, M10 du précédent) jusqu'au retour ; pour chaque thème, figure et
// front de R1 et de R7, migration depuis le thème précédent (« immobile » si la figure ne change pas) et relation des deux pôles ; puis la fermeture de la boucle.
const DUEL = ['même front', 'R7 attaque R1', 'fronts binômes', 'R1 attaque R7'];
function chaineAttendue(meres) { const ch = [], vu = new Map(), fz = n => (n - 1) % 4, md = x => ((x % 4) + 4) % 4; let x = meres.slice();
  while (!vu.has(x.join('-'))) { vu.set(x.join('-'), ch.length); ch.push(x); const bb = M.lire(x).theme.bases; x = [bb[1], bb[4], bb[7], bb[10]]; }
  const ret = vu.get(x.join('-')), Ls = ch.map(m => M.lire(m)), n = Ls.length, pas = (a, c, q) => MIG[md(fz(c[q].figure) - fz(a[q].figure))] + (a[q].figure === c[q].figure ? ' (immobile)' : '');
  return { lignes: Ls.map((Lx, i) => ['R1', 'R7'].map(q => q + ' ' + K.nom(Lx[q].figure) + ' (' + 'ABCD'[fz(Lx[q].figure)] + ')' + (i ? ' · ' + pas(Ls[i - 1], Lx, q) : '')).join('') + DUEL[md(fz(Lx.R7.figure) - fz(Lx.R1.figure))]),
    ferme: 'R1 ' + pas(Ls[n - 1], Ls[ret], 'R1') + ' · R7 ' + pas(Ls[n - 1], Ls[ret], 'R7'), retour: ret ? 'D' + ret : 'le principal' }; }
const T = new Set(); lire('validation/themes-25-30-novembre.json').forEach(x => T.add(x.theme));
lire('validation/scores-reels.json').forEach(x => T.add(x.themes.join('-'))); lire('validation/resultats-aveugles-2026-11-23.json').matchs.forEach(x => T.add(x.theme.join('-')));
for (let i = 0; i < 100; i++) T.add([0, 1, 2, 3].map(() => 1 + Math.floor(Math.random() * 16)).join('-'));
(async () => { const b = await chromium.launch(), err = [], bilan = [];
  for (const somme of [false, true]) { const p = await b.newPage(); p.on('pageerror', x => err.push(x.message)); if (somme) await p.addInitScript(() => { try { localStorage.setItem('koun_vue', 'somme'); } catch (e) {} }); let ok = 0, ko = [], k = 0, calc = 0;
  for (const t0 of T) { k++; await p.goto('file://' + path.join(R, 'koun.html') + '?theme=' + t0 + '&e1=EQ1&e2=EQ2');
    const t = somme ? M.themeSomme(M.lire(t0.split('-').map(Number))).meres.join('-') : t0, titre = await p.evaluate(() => document.querySelector('#vd h2').textContent.trim());
    const aff = await p.evaluate(() => { const g = i => document.getElementById(i).textContent.trim(), c = document.getElementById('vVc');
      return { v: g('vVt'), e: g('vEt'), b: g('vBt'), m1: g('vM1t'), m7: g('vM7t'), bt: g('vTt'), r: g('vRt'), s: g('v2t'), i: g('vPt'), rouge: g('vRt2'), vs: document.getElementById('vVs').textContent, conf: c && !c.hidden ? c.textContent.trim() : '', pop: (q => q && !q.hidden ? q.textContent.trim() : '')(document.getElementById('vVp')), ass: (q => q && !q.hidden ? q.textContent.trim() : '')(document.getElementById('vVa')), nul: (q => q && !q.hidden ? q.textContent.trim() : '')(document.getElementById('vVn')), m1s: document.getElementById('vM1s').textContent, m7s: document.getElementById('vM7s').textContent }; });
    const LL = M.lire(t.split('-').map(Number)), V = M.verdict(LL), att = V.decision.resultat === 'N' ? (V.decision.type === 'bloques' ? 'Égalité (pôles bloqués)' : V.decision.type === 'contradiction' ? 'Égalité (contradiction vérif.)' : V.decision.type === 'verification' ? 'Égalité (vérification)' : V.decision.type === 'somme-symetrique' ? 'Égalité (somme symétrique)' : V.decision.type === 'axe-angulaire' ? 'Égalité (axe angulaire)' : V.decision.type === 'n-n' ? 'Égalité (n-n)' : 'Égalité') : 'Victoire ' + (V.decision.resultat === '1' ? 'EQ1' : 'EQ2');
    const H = M.hierarchie(LL), bm = H.deux.oui ? 'Oui' : 'Non', tg = X => X.impose ? (X.marque ? 'Marque' : 'Ne marque pas') : ({ assure: 'Marque (assuré)', marque: 'Marque', possible: 'Marque possible', non: 'Ne marque pas' })[X.propre.niveau], q1 = tg(H.R1), q7 = tg(H.R7);
    const nm = q => q === 'R1' ? 'EQ1' : 'EQ2', I = M.incidentVerdict(LL), r1 = H.mt1.butAttendu ? 'But : ' + (H.mt1.marqueurs.length ? H.mt1.marqueurs.map(nm).join(' et ') : 'équipe non déterminée') : 'Pas de but', r2 = H.mt2.marqueurs.length ? 'But : ' + H.mt2.marqueurs.map(nm).join(' et ') : 'Équipe non désignée', ri = I.penalty.niveau === 'probable' ? 'Oui — pour ' + nm(I.penalty.camp) : I.penalty.niveau === 'possible' ? 'Possible pour ' + nm(I.penalty.camp) : 'Non', rr = I.rouge.veto ? 'Non' : I.rouge.niveau === 'probable' ? 'Oui — contre ' + nm(I.rouge.camp) : I.rouge.niveau === 'possible' ? 'Possible contre ' + nm(I.rouge.camp) : 'Non';
    const ecarts = [], veut = (nom, a, b2) => { if (a !== b2) ecarts.push(nom + ' : page « ' + String(a).slice(0, 90) + ' », moteur « ' + String(b2).slice(0, 90) + ' »'); };
    veut('titre', titre, somme ? 'Verdict du thème somme (' + t + ')' : 'Verdict'); veut('victoire', aff.v, att); veut('équilibre', aff.e, V.noyauTerre.phase); veut('deux marquent', aff.b, bm);
    veut('R1 marque', aff.m1, q1); veut('R7 marque', aff.m7, q7); veut('buts', aff.bt, '≈ ' + String(H.buts.valeur).replace('.', ',') + ' buts'); veut('1re mi-temps', aff.r, r1); veut('2e mi-temps', aff.s, r2); veut('penalty', aff.i, ri); veut('rouge', aff.rouge, rr);
    veut('explication de la victoire', aff.vs, V.decision.raison + (V.decision.confirmee ? ' · ' + V.decision.confirmee.texte : '')); veut('badge appuyée (Populus en M15)', aff.pop, V.decision.appuyee ? '✔ Appuyée (Populus en M15)' : ''); veut('badge assurée', aff.ass, V.decision.assuree ? '✔ Assurée' : ''); veut('badge terrain de nul', aff.nul, V.decision.terrainNul ? '≈ Terrain de nul' : ''); veut('badge confirmée / contredite', aff.conf, V.decision.confirmee ? '✔ Confirmée (vérification)' : V.decision.contredite ? '⚠ Contredite (vérification)' : '');
    [['R1', aff.m1s], ['R7', aff.m7s]].forEach(([q, s]) => { const P = H[q].propre; veut(q + ' : fréquence observée', s.includes(' · observé : ' + P.obs.oui + ' pôles sur ' + P.obs.sur + ' ont marqué dans ce cas'), true);
      veut(q + ' : marquage fragile', P.fragile ? s.includes(P.fragile.texte) : !s.includes('marquage fragile'), true);
      veut(q + ' : incapacité de marquage', H[q].incapacite ? s.includes(' · ' + H[q].incapacite.texte) : !s.includes('incapacité de marquage'), true); });
    { const sq = await p.evaluate('(' + lireCarres.toString() + ')()'), att = somme ? [] : antaAttendu(LL);
      veut('carrés rouges (front direct dans la maison antagoniste)', sq.map(x => 'M' + x.h + x.c + (x.vis ? '' : ' caché') + (x.coin ? '' : ' hors du coin') + ' ' + x.p).join(', '), att.map(x => 'M' + x.h + 'p ' + x.poles.join(' ')).join(', '));
      sq.forEach(x => { const a = att.find(y => y.h === x.h); if (a) veut('infobulle du carré rouge M' + x.h, a.textes.every(t => x.t.includes(t)) && !x.t.startsWith('vérification'), true); }); }
    if (k <= 40) { const cells = await p.evaluate(() => [...document.querySelectorAll('#py .ht')].map(c => { const lv = pt => pt ? [...pt.querySelectorAll(':scope > i')].map(i => i.querySelectorAll('b').length).join() : null;
        return { h: +c.getAttribute('data-h'), b: lv(c.querySelector(':scope > .dd > .pt')), r: lv(c.querySelector(':scope > .rs > .dd > .pt')), p1: c.classList.contains('p1'), p7: c.classList.contains('p7') }; }));
      veut('pyramide : nombre de maisons', cells.length, 16); cells.forEach(c => { veut('pyramide M' + c.h + ' base', NUM[c.b], LL.theme.bases[c.h]); veut('pyramide M' + c.h + ' résultante', NUM[c.r], c.h === 16 ? LL.theme.bases[16] : LL.theme.resultantes[c.h]); veut('pyramide M' + c.h + ' pôles', (c.p1 ? 'R1' : '') + (c.p7 ? 'R7' : ''), (LL.R1.maison === c.h ? 'R1' : '') + (LL.R7.maison === c.h ? 'R7' : '')); }); }
    { const mg = await p.evaluate(() => [...document.querySelectorAll('#mgr .abc')].map(x => x.textContent)), L0 = M.lire(t0.split('-').map(Number)), bb = L0.theme.bases, LV = M.lire([bb[1], bb[4], bb[7], bb[10]]), fz = n => (n - 1) % 4;
      if (somme) veut('migration des pôles dans la vue somme', mg.length, 0);
      else { veut('migration des pôles : cartes', mg.length, 2); ['R1', 'R7'].forEach((q, i) => { const a = L0[q].figure, v = LV[q].figure, rel = ((fz(v) - fz(a)) % 4 + 4) % 4;
        veut('migration ' + q, (mg[i] || '').replace(/^→/, ''), q + ' · M' + L0[q].maison + ' · ' + MIG[rel] + (a === v ? ' · immobile' : '') + K.nom(a) + ' (front ' + 'ABCD'[fz(a)] + ') → ' + K.nom(v) + ' (front ' + 'ABCD'[fz(v)] + ')'); }); } }
    if (k <= 40) { calc++; const imp = await p.evaluate(() => { document.getElementById('calc').open = true; const out = [];
        document.querySelectorAll('#cPre button.imp').forEach(bt => { bt.click(); const x = document.querySelector('#cOut .res.imp .t'), n = document.querySelector('#cOut .res.imp .sm[style*="d92d20"]'); out.push({ t: x ? x.textContent : '', n: n ? n.textContent : '' }); }); return out; });
      M.combinaisonsListe().forEach((c, i) => { const r = M.lectureCombinaison(LL, c.maisons); veut('implication ' + c.maisons.join('-'), (imp[i] || {}).t, 'Implication (' + c.nom + ') : ' + r.implication); veut('remarques ' + c.maisons.join('-'), (imp[i] || {}).n, r.notes.join(' · ')); }); }
    const sv = await p.evaluate(() => { const R = SURV.maintenant(), s10 = R && R.resultats.filter(r => r.id === 'S10')[0]; return { tag: document.getElementById('vSt').textContent.trim(), s10: s10 ? s10.etat : null, d: s10 ? s10.details.join(' ; ') : '', der: R.derapages.map(x => x.id + '|' + x.point).join(' ; '), sous: document.getElementById('vSs').textContent }; });
    const RS = SV.controler(t.split('-').map(Number), { page: { affiche: Object.assign({ titre }, aff), e1: 'EQ1', e2: 'EQ2', somme } }), tagS = RS.erreurs ? '✖ ' + RS.erreurs + ' erreur' + (RS.erreurs > 1 ? 's' : '') : RS.aTrancher ? '⚠ ' + RS.aTrancher + ' à trancher' : '✔ Aucune erreur';
    veut('surveillant : affichage = moteur (S10)', sv.s10 + (sv.d ? ' — ' + sv.d : ''), 'ok'); veut('surveillant : badge', sv.tag, tagS);
    // le point où le moteur dérape : la page dit les mêmes consignes et les mêmes points que le surveillant calculé ici, et le premier point dans son sous-titre
    veut('surveillant : points de dérapage', sv.der, RS.derapages.map(x => x.id + '|' + x.point).join(' ; ')); veut('surveillant : premier point affiché', RS.premier ? sv.sous.includes(RS.premier.point) : !/dérape/.test(sv.sous), true);
    if (!ecarts.length) ok++; else ko.push(t0 + (somme ? ' (somme ' + t + ')' : '') + ' → ' + ecarts.join(' ; ')); }
  bilan.push(ko.length); console.log((somme ? 'vue thème somme · ' : 'vue principale · ') + T.size + ' thèmes (dont ' + calc + ' avec les maisons de calcul) : ' + ok + ' identiques, ' + ko.length + ' différents' + (ko.length ? '\n  ' + ko.slice(0, 10).join('\n  ') : '')); await p.close(); }
  // Troisième passe, vue « thèmes dérivés » (2026-12-05) : le tableau de la chaîne montre, pour chaque thème, R1 et R7 (figure, front, migration depuis le thème
  // précédent) et leur relation, puis la migration qui referme la boucle ; comparé au recalcul ci-dessus, sur 80 thèmes.
  { const p = await b.newPage(); p.on('pageerror', x => err.push(x.message)); await p.addInitScript(() => { try { localStorage.setItem('koun_vue', 'derives'); } catch (e) {} });
    let ok = 0, k = 0; const ko = [];
    for (const t0 of T) { if (++k > 80) break; await p.goto('file://' + path.join(R, 'koun.html') + '?theme=' + t0 + '&e1=EQ1&e2=EQ2');
      const l = await p.evaluate(() => [...document.querySelectorAll('#py .drt tr[data-mg]')].map(tr => tr.dataset.mg === 'f' ? tr.textContent : tr.cells[3].textContent));
      const A = chaineAttendue(t0.split('-').map(Number)), ec = [], f = l[l.length - 1] || '';
      if (l.length !== A.lignes.length + 1) ec.push('tableau de ' + l.length + ' lignes pour ' + (A.lignes.length + 1));
      A.lignes.forEach((x, i) => { if (l[i] !== x) ec.push((i ? 'D' + i : 'principal') + ' : page « ' + l[i] + ' », attendu « ' + x + ' »'); });
      if (!f.includes('revient sur ' + A.retour + ' ') || !f.endsWith('migration qui referme la boucle : ' + A.ferme)) ec.push('fermeture : page « ' + f + ' », attendu « ' + A.ferme + ' »');
      if (ec.length) ko.push(t0 + ' → ' + ec.join(' ; ')); else ok++; }
    bilan.push(ko.length); console.log('vue thèmes dérivés · ' + (k - (k > 80 ? 1 : 0)) + ' thèmes : migration des pôles sur toute la chaîne, ' + ok + ' identiques, ' + ko.length + ' différents' + (ko.length ? '\n  ' + ko.slice(0, 10).join('\n  ') : '')); await p.close(); }
  // Quatrième passe, vue double (« Afficher le thème de vérification », 2026-12-11) : les carrés rouges du principal (en bas à gauche) et ceux de la vérification
  // (en bas à droite), recalculés ici (vérification : mères M1, M4, M7, M10), visibles, dans le coin de leur maison, avec leur infobulle ; Rome – Monza
  // (3-9-7-16 : Rubeus, front direct de Caput, en M4, maison d'Albus, dans la vérification), son thème de vérification, trois thèmes où le carré tombe dans
  // la maison d'un pôle (bordure plus épaisse ; 12-9-8-11 : deux carrés de la vérification en M12) et 60 thèmes.
  { const p = await b.newPage(); p.on('pageerror', x => err.push(x.message)); await p.addInitScript(() => { try { localStorage.setItem('koun_vue', 'double'); } catch (e) {} });
    let ok = 0, n = 0; const ko = [], liste = [...new Set(['3-9-7-16', '3-16-2-7', '12-6-1-9', '12-9-8-11', '3-6-8-5'].concat([...T].slice(0, 60)))];
    for (const t0 of liste) { await p.goto('file://' + path.join(R, 'koun.html') + '?theme=' + t0 + '&e1=EQ1&e2=EQ2');
      const sq = await p.evaluate('(' + lireCarres.toString() + ')()'), LL = M.lire(t0.split('-').map(Number)), bb = LL.theme.bases, LV = M.lire([bb[1], bb[4], bb[7], bb[10]]), ec = [];
      const att = antaAttendu(LL).map(x => Object.assign({ c: 'p' }, x)).concat(antaAttendu(LV).map(x => Object.assign({ c: 'v' }, x))).sort((a, b) => a.h - b.h || (a.c < b.c ? -1 : 1));
      const lu = sq.map(x => 'M' + x.h + x.c + ' ' + x.p).join(', '), at = att.map(x => 'M' + x.h + x.c + ' ' + x.poles.join(' ')).join(', ');
      if (lu !== at) ec.push('carrés « ' + lu + ' », attendus « ' + at + ' »');
      sq.forEach(x => { const a = att.find(y => y.h === x.h && y.c === x.c); if (!x.vis || !x.coin) ec.push('M' + x.h + x.c + ' : carré ' + (x.vis ? 'hors de son coin' : 'caché'));
        if (a && !(a.textes.every(t => x.t.includes(t)) && (x.c === 'v') === x.t.startsWith('vérification · '))) ec.push('M' + x.h + x.c + ' : infobulle « ' + x.t + ' »'); });
      if (t0 === '3-9-7-16' && lu !== 'M4v R7') ec.push('Rome – Monza : « ' + lu + ' » au lieu de Rubeus en M4 dans la vérification');
      n += sq.length; if (ec.length) ko.push(t0 + ' → ' + ec.join(' ; ')); else ok++; }
    bilan.push(ko.length); console.log('vue double · ' + liste.length + ' thèmes : ' + n + ' carrés rouges (front direct dans la maison antagoniste, principal et vérification), ' + ok + ' identiques, ' + ko.length + ' différents' + (ko.length ? '\n  ' + ko.slice(0, 10).join('\n  ') : '')); await p.close(); }
  console.log('erreurs de page : ' + (err.length ? err.slice(0, 3) : 'aucune'));
  await b.close(); process.exit(bilan.some(x => x) || err.length ? 1 : 0); })();
