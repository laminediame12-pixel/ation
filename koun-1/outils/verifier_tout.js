// Vérifie que chaque condition intégrée s'applique à TOUS les thèmes (les 65 536 combinaisons de mères), sans exception (boucles différentes : règle du propriétaire) :
//   aucun plantage ; R1 / R7 marque = la règle de marquage (le vainqueur annoncé marque toujours, imposé si sa règle dit le contraire) ; un seul pôle marque → R1 gagne, sauf R1 seul par M11 plein → R7 ; deux marquent = les deux pôles marquent ;
//   mi-temps : seulement des pôles qui marquent ; buts ≥ nombre de pôles qui marquent ; même front : le départage par le front direct ;
//   migration des pôles sur toute la chaîne des dérivés : maisons fixes, premier pas = principal → vérification, pas et fermeture de la boucle ;
//   victoire assurée : le qualificatif exactement dans ses deux cas, recalculés sans le code du moteur ;
//   axe angulaire du thème des filles (règle « → égalité ») et terrain de nul (qualificatif) : recalculés depuis le noyau seul ;
//   B4 (2026-12-11) : une égalité finale seulement quand les deux pôles sont bloqués de la même façon (Populus en base dans la maison de repos de l'antagoniste), et
//   l'étape « b4 » exactement quand un seul l'est, avec la victoire de l'autre ; recalculé depuis le noyau seul. Usage : node outils/verifier_tout.js
const M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), err = {}, e = (k, t) => { err[k] = err[k] || { n: 0, ex: t }; err[k].n++; }; let n = 0;
for (let a = 1; a <= 16; a++) for (let b = 1; b <= 16; b++) for (let c = 1; c <= 16; c++) for (let d = 1; d <= 16; d++) { const t = [a, b, c, d], s = t.join('-'); n++;
  let L, H; try { L = M.lire(t); H = M.hierarchie(L); M.verdict(L); M.incidentVerdict(L); } catch (x) { e('plantage : ' + x.message, s); continue; }
  const p1 = M.marquePole(L, 'R1').marque, p7 = M.marquePole(L, 'R7').marque;
  const BD = M.boucles(L), V = M.verdict(L), w = H.decision === '1' ? 'R1' : H.decision === '2' ? 'R7' : null;
  // marquage : la règle partout ; seule exception, le vainqueur des boucles différentes marque (imposé)
  for (const [p, q] of [['R1', p1], ['R7', p7]]) { const ok = H[p].marque === q ? !H[p].impose : (p === w && H[p].marque && !q && /imposé par la victoire/.test(H[p].impose || '')); if (!ok) e('marquage remplacé hors de l\'exception des boucles différentes', s); }
  // décision : boucles différentes → la règle du propriétaire (sauf égalité, ou indice à −2 ou moins contre son vainqueur : l'autre pôle) ; même boucle → un seul pôle marque, il gagne
  if (BD.domaine) { if (H.decision !== 'N' && w !== BD.gagnant && !V.decision.contreBoucles && !V.decision.b4) e('boucles différentes : la décision n\'est pas celle de la règle', s);
    if (V.decision.contreBoucles && ((BD.gagnant === 'R1' ? 1 : -1) * M.victoireConvergence(L).score > -2 || w === BD.gagnant)) e('indice contre les boucles sans indice à −2 contre le vainqueur des boucles', s); if (w && !H[w].marque) e('boucles différentes : le vainqueur ne marque pas', s); }
  else if (p1 !== p7 && V.decision.type !== 'verification' && V.decision.type !== 'somme-symetrique' && V.decision.type !== 'axe-angulaire' && !V.decision.polesIdentiques && !V.decision.frontDirect && !V.decision.b4 && H.decision !== (p1 && !M.marquePole(L, 'R1').positions.m11 ? '1' : p1 ? '2' : '1')) e('même boucle : un seul pôle marque, la règle corrigée n\'est pas appliquée', s);
  if (H.decision === 'N' && !V.egalite.oui && V.decision.type !== 'bloques' && V.decision.type !== 'verification' && V.decision.type !== 'somme-symetrique' && V.decision.type !== 'axe-angulaire') e('égalité annoncée sans la condition d\'égalité', s);
  // somme symétrique M10/M11 du thème double (2026-11-29) : base de M11 qui reprend M10 dans le thème somme → jamais R7, sauf départage du même front ou pôles identiques
  { const SS = M.sommeSymetrique(L), gS = V.decision.frontDirect || V.decision.polesIdentiques || (V.departageFront && V.departageFront.gagnant === '2');
    if (SS.cote === 'base' && V.decision.resultat === '2' && !gS && !V.decision.b4) e('somme symétrique : la base de M11 reprend M10, mais victoire de R7', s);
    if (V.decision.type === 'somme-symetrique' && (SS.cote !== 'base' || V.decision.avant !== '2')) e('égalité « somme symétrique » sans sa condition', s); }
  // victoire confirmée (2026-11-28, renforcée puis affinée) : exactement quand la chaîne est en cycle de 2 ou de 4, qu'aucun thème du cycle n'annonce le perdant et que la vérification elle-même ne l'annonce pas
  { const cf = !!(V.verification && (V.verification.cycle === 2 || V.verification.cycle === 4) && V.decision.resultat !== 'N' && !V.verification.verdictsCycle.includes(V.decision.resultat === '1' ? '2' : '1') && V.verification.decision !== (V.decision.resultat === '1' ? '2' : '1')); if (cf !== !!V.decision.confirmee) e('victoire confirmée hors de sa condition', s); }
  // égalité « vérification » (2026-11-28) : le thème de vérification ne confirme pas le vainqueur et la figure de M7 ou de M14 est commune aux deux thèmes
  { const X = V.verification, pfOk = X && X.cycle === 1 && X.pointFixe[1] !== 8 && L.theme.bases[16] !== 16, cond = X && X.avant !== 'N' && (pfOk || (X.cycle === 2 && X.communes.length && X.cycle2 && X.cycle2[0] !== X.avant && X.cycle2[1] !== X.avant));
    if (V.decision.type === 'verification' && !cond && !V.decision.polesIdentiques) e('égalité « vérification » sans sa condition', s);
    // pôles identiques (2026-11-28) : une victoire annoncée devient le verdict du thème de vérification (une égalité reste une égalité)
    if (L.R1.figure === L.R7.figure && V.decision.polesIdentiques && V.decision.resultat !== M.verdict(M.lire(M.themeVerification(L).meres), false, 1).decision.resultat) e('pôles identiques : le verdict n\'est pas celui de la vérification', s);
    if (L.R1.figure === L.R7.figure && (V.decision.resultat === '1' || V.decision.resultat === '2') && !V.decision.polesIdentiques) e('pôles identiques : victoire sans passer par la vérification', s);
    // nul levé (2026-12-06) : la victoire revient quand les deux pôles n'ont pas le même état de Terre dans leur maison (recalculé ici) et que la lecture des résultantes
    // désigne le vainqueur d'avant la vérification
    const tT = p => { const f = L[p].figure, h = L[p].maison, a = K.niveaux(f)[3], b = K.niveaux(h)[3]; return f === h ? 'chez' : a !== b ? 'bloquee' : a === 1 ? 'activee' : 'saturee'; },
      leve = !!(cond && tT('R1') !== tT('R7') && M.lectureResultantes(L).resultat === X.avant), aLeve = V.etapes.some(x => x.etape === 'nul-leve');
    if (leve !== aLeve) e('nul levé : l\'étape ne suit pas sa condition', s);
    if (cond && V.decision.resultat !== 'N' && !V.decision.frontDirect && !aLeve && !V.decision.b4) e('condition de l\'égalité « vérification » remplie, mais pas d\'égalité', s); }
  // égalité « pôles bloqués » (2026-11-27) : hors boucles différentes, aucun pôle ne marque et les deux pôles sont bloqués
  if (V.decision.type === 'bloques' && (BD.domaine || p1 || p7 || !M.blocages(L, 'R1').length || !M.blocages(L, 'R7').length)) e('égalité « pôles bloqués » sans sa condition', s);
  if (!BD.domaine && !p1 && !p7 && M.blocages(L, 'R1').length && M.blocages(L, 'R7').length && H.decision !== 'N' && !V.decision.frontDirect && !V.decision.b4) e('les deux pôles bloqués sans marquer, mais pas d\'égalité', s);
  if (H.decision === 'N' && p1 !== p7 && V.decision.type !== 'verification' && V.decision.type !== 'somme-symetrique' && V.decision.type !== 'axe-angulaire') e('égalité alors qu\'un seul pôle marque', s);
  // départage du même front (2026-11-28) : R1 et R7 dans le même front, l'un a plus de points (figure chez elle, front direct chez lui) → il gagne ; jamais hors du même front
  { const mf = L.R1.front === L.R7.front, b = L.theme.bases, pt = p => { const g = L[p].figure, fd = ((g + 3) % 16) + 1; return (b[g] === g ? 1 : 0) + (b[fd] === fd ? 1 : 0); }, w = mf && pt('R1') !== pt('R7') ? (pt('R1') > pt('R7') ? '1' : '2') : null;
    if (w && V.decision.resultat !== w) e('même front : le départage par le front direct n\'est pas appliqué', s); if (V.decision.frontDirect && !w) e('départage du front direct hors de sa condition', s); }
  // règle B corrigée (2026-11-29) : « contredite » exactement quand la victoire finale est annoncée à l'opposé par le thème de vérification ; jamais avec « confirmée »
  { const ct = !!(V.verification && V.decision.resultat !== 'N' && V.verification.decision === (V.decision.resultat === '1' ? '2' : '1'));
    if (ct !== !!V.decision.contredite) e('victoire contredite : le signal ne suit pas sa condition', s); if (V.decision.contredite && V.decision.confirmee) e('victoire à la fois confirmée et contredite', s); }
  // victoire appuyée par Populus en M15 (2026-12-05) : exactement quand une victoire est annoncée et que M15 est Populus ; qualificatif, jamais une étape qui décide
  if (!!V.decision.appuyee !== ((V.decision.resultat === '1' || V.decision.resultat === '2') && L.theme.bases[15] === 16)) e('victoire appuyée (Populus en M15) : le signal ne suit pas sa condition', s);
  if (V.decision.etape === 'appuyee') e('victoire appuyée : le qualificatif pose la décision', s);
  // victoire assurée (2026-12-05, qualificatif) : recalculée ici sans le code du moteur. Cas « appuyee » : victoire, Populus en M15 et aucun thème dérivé (verdict
  // complet) n'annonce le perdant ; sinon cas « attaque » : victoire nette (indice à ±2 ou plus du côté du vainqueur et au moins un arrêt), R1 et R7 dans des
  // boucles différentes et le front du perdant attaque celui du vainqueur (le front k attaque k + 3). Jamais une étape qui décide.
  { const r = V.decision.resultat, vic = r === '1' || r === '2', wq = r === '1' ? 'R1' : 'R7', lq = wq === 'R1' ? 'R7' : 'R1', zz = q => (L[q].figure - 1) % 4;
    let cas = null;
    if (vic && L.theme.bases[15] === 16 && !M.themesDerives(L).derives.some(m => M.verdict(M.lire(m)).decision.resultat === (r === '1' ? '2' : '1'))) cas = 'appuyee';
    const sc = M.victoireConvergence(L).score, nette = vic && Math.abs(sc) >= 2 && M.arrets(L).nombre >= 1 && (sc > 0) === (r === '1');
    if (!cas && nette && zz('R1') % 2 !== zz('R7') % 2 && (zz(lq) + 3) % 4 === zz(wq)) cas = 'attaque';
    if ((V.decision.assuree ? V.decision.assuree.cas : null) !== cas) e('victoire assurée : le qualificatif ne suit pas sa condition', s);
    if (V.decision.assuree && V.decision.raison.indexOf(V.decision.assuree.texte) < 0) e('victoire assurée : texte absent de l\'explication', s);
    if (V.decision.etape === 'assuree') e('victoire assurée : le qualificatif pose la décision', s); }
  // axe angulaire du thème des filles (2026-12-05, règle « → égalité ») : recalculé ici depuis le noyau seul. Thème des filles : M5 à M8 comme mères ; ses cas :
  // R7 passe dans son front proie du principal aux filles, et R7 passe dans son front prédateur de la vérification du principal à celle des filles, ou M10 garde
  // son front. Dans ses cas, jamais de victoire, sauf règle A (verrouillée), pôles identiques, départage du même front ou victoire assurée (recalculée plus
  // haut) ; l'étape « axe-angulaire » seulement là.
  { const bz = m => K.construire(m).bases, r7 = x => x[((x[1] + 5) % 16) + 1], fz = f => (f - 1) % 4, rl = (x, y) => ((fz(y) - fz(x)) % 4 + 4) % 4;
    const B = bz(t), F = bz([B[5], B[6], B[7], B[8]]), Vp = bz([B[1], B[4], B[7], B[10]]), VF = bz([F[1], F[4], F[7], F[10]]), d = V.decision;
    const cas = rl(r7(B), r7(F)) === 3 && (rl(r7(Vp), r7(VF)) === 1 || rl(B[10], F[10]) === 0), garde = d.verrouille || d.polesIdentiques || d.frontDirect || (V.departageFront && V.departageFront.gagnant === d.resultat) || !!d.assuree;
    if (cas !== !!(V.axeAngulaire && V.axeAngulaire.oui)) e('axe angulaire : le cas du moteur ne suit pas sa condition', s);
    if (cas && d.resultat !== 'N' && !garde && !d.b4) e('axe angulaire : cas de l\'axe, victoire sans règle qui la garde', s);
    if (d.type === 'axe-angulaire' && (!cas || !d.avant || d.avant === 'N')) e('égalité « axe angulaire » sans sa condition', s);
    if (V.etapes.some(x => x.etape === 'axe-angulaire') !== (d.type === 'axe-angulaire' || !!(d.b4 && d.b4.typeAvant === 'axe-angulaire'))) e('axe angulaire : étape de la trace sans l\'égalité de l\'axe', s); }
  // B4 (2026-12-11) : recalculé ici depuis le noyau seul — le pôle de figure g est bloqué quand Populus est en base dans la maison g − 3 (son antagoniste,
  // reproduit au repos) ; l'égalité finale n'est possible que si les deux pôles sont dans le même état, et l'étape « b4 » change une égalité en victoire du pôle libre
  { const B = K.construire(t).bases, bq = p => B[((L[p].figure - 4) % 16 + 16) % 16 + 1] === 16, q1 = bq('R1'), q7 = bq('R7'), iB = V.etapes.findIndex(x => x.etape === 'b4'), d = V.decision;
    if (d.resultat === 'N' && q1 !== q7) e('B4 : égalité alors qu\'un seul pôle est bloqué', s);
    if (iB >= 0 && (q1 === q7 || V.etapes[iB].avant !== 'N' || V.etapes[iB].resultat !== (q1 ? '2' : '1') || d.resultat !== V.etapes[iB].resultat || !d.b4)) e('B4 : étape sans sa condition ou sans la victoire du pôle libre', s);
    if (!!d.b4 !== (iB >= 0)) e('B4 : décision et trace en désaccord', s); }
  // terrain de nul (2026-12-05, qualificatif) : recalculé ici depuis le noyau — aucun niveau simple à la fois dans M13 et dans M14 ; sur toute décision ; jamais une étape qui décide
  { const B = K.construire(t).bases, q = [0, 1, 2, 3].filter(l => K.niveaux(B[13])[l] === 1 && K.niveaux(B[14])[l] === 1).length;
    if (!!V.decision.terrainNul !== (q === 0)) e('terrain de nul : le qualificatif ne suit pas sa condition', s);
    if (V.decision.terrainNul && V.decision.raison.indexOf(V.decision.terrainNul.texte) < 0) e('terrain de nul : texte absent de l\'explication', s);
    if (V.decision.etape === 'terrain-nul') e('terrain de nul : le qualificatif pose la décision', s); }
  // migration des pôles sur toute la chaîne des dérivés (2026-12-05) : les pôles gardent leur maison dans toute la chaîne ; le premier pas est la migration
  // principal → vérification ; chaque pas est la différence des fronts (mod 4) ; la boucle se referme sur le thème de retour ; information seulement
  { const G = M.migrationDerives(L), TD = M.themesDerives(L), P = M.migrationPoles(L), fz = f => (f - 1) % 4, md = x => ((x % 4) + 4) % 4, nT = G.themes.length;
    if (nT !== TD.derives.length + 1 || G.fermeture.vers !== G.themes[TD.retour].id || G.fermeture.de !== G.themes[nT - 1].id) e('migration sur la chaîne : thèmes ou retour', s);
    if (G.themes.some(x => x.R1.maison !== L.R1.maison || x.R7.maison !== L.R7.maison)) e('migration sur la chaîne : un pôle change de maison', s);
    if (nT > 1 && (G.themes[1].depuis.R1.migration !== P.R1.migration || G.themes[1].depuis.R7.migration !== P.R7.migration)) e('migration sur la chaîne : premier pas différent de la migration principal → vérification', s);
    G.themes.forEach((x, i) => { if (x.relation !== md(fz(x.R7.figure) - fz(x.R1.figure))) e('migration sur la chaîne : relation R1-R7', s);
      if (i) ['R1', 'R7'].forEach(q => { const d = x.depuis[q], y = G.themes[i - 1][q].figure; if (d.relation !== md(fz(x[q].figure) - fz(y)) || d.immobile !== (x[q].figure === y)) e('migration sur la chaîne : pas mal calculé', s); }); });
    ['R1', 'R7'].forEach(q => { const d = G.fermeture[q]; if (d.de !== G.themes[nT - 1][q].figure || d.vers !== G.themes[TD.retour][q].figure) e('migration sur la chaîne : fermeture de la boucle', s); }); }
  if (H.deux.oui !== (H.R1.marque && H.R7.marque)) e('« deux marquent » différent du marquage final', s);
  if (H.mt1.marqueurs.concat(H.mt2.marqueurs).some(p => !H[p].marque)) e('mi-temps : but pour un pôle qui ne marque pas', s);
  if (H.buts.valeur < (p1 ? 1 : 0) + (p7 ? 1 : 0)) e('buts < pôles qui marquent', s); }
console.log(n + ' thèmes vérifiés'); const k = Object.keys(err); if (!k.length) console.log('toutes les conditions s\'appliquent à tous les thèmes'); else k.forEach(x => console.log('  ' + err[x].n + '  ' + x + '   ex. ' + err[x].ex));
process.exit(k.length ? 1 : 0);
