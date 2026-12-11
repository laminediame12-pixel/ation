// CHIFFRES OBSERVÉS ÉCRITS DANS LE MOTEUR (moteur4/moteur.js) : recalculés sur les matchs joués (S13 ; outils/corpus.js) et comparés au texte du moteur.
// Usage : node outils/constantes.js            → contrôle sur tous les matchs joués (sortie 1 si un chiffre est périmé)
//         node outils/constantes.js --ecrire   → remplace les chiffres périmés dans moteur4/moteur.js (puis : python3 outils/colle_moteur.py pour koun.html)
//         node outils/constantes.js --base=80|117|126|213 → refait chaque calcul sur son ancienne base : sur le moteur d'avant le 2026-12-04, il retrouvait
//           exactement les chiffres écrits (contrôle du calcul lui-même).
// Depuis le 2026-12-04, tous ces chiffres portent sur les mêmes matchs joués (avant : 80, 117, 126 ou 213 selon la date de la règle). Restent sur leurs
// propres données : la 2e mi-temps (tous les matchs à mi-temps connue), la parité de l'incident (scores réels où penalty et rouge sont connus) et INCIDENT_OBS
// (124 matchs à incidents connus, non contrôlé ici ; les 68 matchs du lot n'ont pas d'incidents cherchés).
// NOUVEAUX_OBS : le verdict sur les matchs nouveaux, joués après le dernier changement des règles du verdict (2026-12-11, B4), affiché avec chaque verdict
// (lot 'apres' d'outils/corpus.js, liste APRES). Si une règle du verdict change, ces matchs ne sont plus nouveaux pour elle : les passer dans un lot du réglage
// et vider la liste APRES jusqu'aux prochains matchs joués (ainsi le 2026-12-05 : les 69 du lot 'nouveau' ont servi à l'axe angulaire du thème des filles).
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), M = require('../moteur4/moteur.js'), C = require('./corpus.js');
const lire = f => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8')), FM = path.join(R, 'moteur4/moteur.js');
let src = fs.readFileSync(FM, 'utf8');
const ECRIRE = process.argv.includes('--ecrire'), base = (process.argv.find(a => a.startsWith('--base=')) || '--base=tous').slice(7);
const ancien80 = () => { const T = new Map(), aj = (t, s) => { const k = t.join('-'); if (!T.has(k)) T.set(k, { m: t, sc: s }); };
  lire('validation/scores-reels.json').forEach(x => aj(x.themes, x.score)); lire('validation/themes-18.json').forEach(x => aj(x.themes, x.score.split('-').map(Number)));
  const l2 = lire('validation/lot-2.json')[0]; aj(l2.themes[0], l2.score.split('-').map(Number)); return T; };
const BASES = {
  80: () => [...ancien80().values()],
  117: () => { const T = ancien80(); ['resultats-aveugles-2026-11-23', 'resultats-aveugles-2026-11-25'].forEach(f => lire('validation/' + f + '.json').matchs.forEach(x => { const k = x.theme.join('-'); if (!T.has(k)) T.set(k, { m: x.theme, sc: x.score }); })); return [...T.values()]; },
  126: () => C.matchs({ nouveaux: false }).filter(d => d.lot === 'dev'),
  213: () => C.matchs({ nouveaux: false }),
  tous: () => C.matchs() };
if (!BASES[base]) { console.log('base inconnue : ' + base); process.exit(2); }
const D = BASES[base](), N = D.length, res = d => d.sc[0] > d.sc[1] ? '1' : d.sc[0] < d.sc[1] ? '2' : 'N';
const cle = k => /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(k) ? k : "'" + k + "'", fmt = o => typeof o === 'object' ? '{ ' + Object.entries(o).map(([k, v]) => cle(k) + ': ' + fmt(v)).join(', ') + ' }' : String(o);
const OBJ = n => new RegExp('\\b' + n + ' = \\{(?:[^{}]|\\{(?:[^{}]|\\{[^{}]*\\})*\\})*\\}', 'g'), cst = (n, o) => n + ' = ' + fmt(o), r2 = x => Number(x.toFixed(2));
const CH = []; // { nom, avant (ancienne base), re (où le chiffre est écrit), val (ce qu'il doit dire) }
const ch = (nom, avant, re, val) => { if (base === 'tous' ? true : String(avant) === base) CH.push({ nom, re, val }); };
const LL = D.map(d => { const L = M.lire(d.m); return { d, L, V: M.verdict(L), r: res(d) }; });

// — chiffres d'origine sur 80 matchs (scores réels, thèmes 18, lot 2)
{ const O = []; LL.forEach(({ d, L }) => { const q = M.marquage(L); O.push(q.R1.n, q.R7.n); }); ch('nombre de pôles-matchs', 80, /\d+ pôles-matchs/g, O.length + ' pôles-matchs'); }
{ const t = { ouverte: { oui: 0, sur: 0 }, binomePlace: { oui: 0, sur: 0 }, m410ouverte: { oui: 0, sur: 0 }, m410saturee: { oui: 0, sur: 0 } };
  LL.forEach(({ d, L }) => { const q = M.marquage(L).temoin, k = !q.terreSaturee ? 'ouverte' : q.binomePlace ? 'binomePlace' : q.terre2Saturee ? 'm410saturee' : 'm410ouverte'; t[k].sur++; if (d.sc[0] > 0 && d.sc[1] > 0) t[k].oui++; });
  ch('témoins M5+M7 et M4+M10', 80, OBJ('OBS_TEMOIN'), cst('OBS_TEMOIN', t)); }
{ const VS = {}; ['accord', 'repos', 'terre', 'coord'].forEach(k => VS[k] = { ok: 0, ko: 0, n: 0 }); VS.oppose = { n: 0 }; VS.rien = { n: 0 };
  LL.forEach(({ d, L }) => { const C2 = M.coordonnees(L), Rp = M.repos(L), t = Math.sign(M.diagonales(L).ecart), c = Math.sign(C2.ecart), rp = Rp.gagnant === 'R1' ? 1 : Rp.gagnant === 'R7' ? -1 : 0, r = Math.sign(d.sc[0] - d.sc[1]);
    let k, v; if (t && t === c) { k = 'accord'; v = t; } else if (rp) { k = 'repos'; v = rp; } else if (t && !c) { k = 'terre'; v = t; } else if (c && !t) { k = 'coord'; v = c; } else if (t && c) { k = 'oppose'; v = 0; } else { k = 'rien'; v = 0; }
    VS[k].n++; if (v && r) { if (v === r) VS[k].ok++; else VS[k].ko++; } });
  ch('VERDICT_STATS', 80, OBJ('VERDICT_STATS'), cst('VERDICT_STATS', VS)); }
{ const NV = {}; ['fort', 'freiné', 'faible', 'bloqué'].forEach(k => NV[k] = { sur: 0, un: 0, deux: 0, moy: 0 });
  LL.forEach(({ d, L }) => { const Rp = M.repos(L), q = M.marquage(L); [['R1', 0], ['R7', 1]].forEach(([p, i]) => { const k = q[p].n >= 2 ? (Rp[p].total ? 'fort' : 'freiné') : (Rp[p].total ? 'faible' : 'bloqué'), g = d.sc[i]; NV[k].sur++; if (g >= 1) NV[k].un++; if (g >= 2) NV[k].deux++; NV[k].moy += g; }); });
  Object.values(NV).forEach(o => { o.moy = r2(o.moy / o.sur); }); ch('NIVEAUX_MARQUAGE', 80, OBJ('NIVEAUX_MARQUAGE'), cst('NIVEAUX_MARQUAGE', NV)); }
{ const pa = { equilibre: { oui: 0, sur: 0 }, autre: { oui: 0, sur: 0 } }; LL.forEach(({ d, L }) => { const q = M.marquage(L); [['R1', 0], ['R7', 1]].forEach(([p, i]) => { const o = q[p].parite.equilibre ? pa.equilibre : pa.autre; o.sur++; if (d.sc[i] > 0) o.oui++; }); });
  ch('PARITE_OBS', 80, OBJ('PARITE_OBS'), cst('PARITE_OBS', pa)); }
{ const mz = { ok: 0, ko: 0, n: 0 }; LL.forEach(({ d, V }) => { if (V.regle !== 'H-M1-M10') return; mz.n++; const r = Math.sign(d.sc[0] - d.sc[1]); if (r > 0) mz.ok++; else if (r < 0) mz.ko++; });
  ch('M1M10_STATS', 80, OBJ('M1M10_STATS'), cst('M1M10_STATS', mz)); }
{ const df = {}; ['percée', 'attaque bloquée', 'protégée', 'calme'].forEach(k => df[k] = { sur: 0, encaisses: 0 }); LL.forEach(({ d, L }) => { const F = M.defense(L); [['R1', 1], ['R7', 0]].forEach(([p, i]) => { const o = df[F[p].etat]; o.sur++; o.encaisses += d.sc[i]; }); });
  ch('DEFENSE_OBS', 80, OBJ('DEFENSE_OBS'), cst('DEFENSE_OBS', df)); }
{ const ar = { avec: { sur: 0, buts: 0, plus25: 0, plus35: 0 }, sans: { sur: 0, buts: 0, plus25: 0, plus35: 0 } }; LL.forEach(({ d, L }) => { const o = M.arrets(L).nombre ? ar.avec : ar.sans, g = d.sc[0] + d.sc[1]; o.sur++; o.buts += g; if (g > 2.5) o.plus25++; if (g > 3.5) o.plus35++; });
  ch('ARRETS_OBS', 80, OBJ('ARRETS_OBS'), cst('ARRETS_OBS', ar)); }
// — 117 matchs (80 + aveugles du 23 et du 25/11) et 126 matchs (premiers matchs de développement)
{ const c = { oui: { oui: 0, sur: 0 }, non: { oui: 0, sur: 0 } }; LL.forEach(({ d, L }) => { const o = M.canauxTerre(L).deuxMarquent ? c.oui : c.non; o.sur++; if (d.sc[0] > 0 && d.sc[1] > 0) o.oui++; });
  ch('CANAUX_OBS', 117, OBJ('CANAUX_OBS'), cst('CANAUX_OBS', c)); }
{ const e = { cas: 0, nuls: 0 }; LL.forEach(({ d, L, r }) => { if (M.egalite(L).oui) { e.cas++; if (r === 'N') e.nuls++; } }); ch('EGALITE_OBS', 126, OBJ('EGALITE_OBS'), cst('EGALITE_OBS', e)); }
// — 213 matchs (jusqu'au 28/11)
{ const p = [0, 0], m = [0, 0]; LL.forEach(({ V, r }) => { const s = V.victoireConvergence.score; if (s >= 2) { p[1]++; if (r === '1') p[0]++; } if (s <= -2) { m[1]++; if (r === '2') m[0]++; } });
  ch('indice de victoire +2', 213, /R1 a gagné \d+ fois sur \d+ à \+2 ou plus/g, 'R1 a gagné ' + p[0] + ' fois sur ' + p[1] + ' à +2 ou plus');
  ch('indice de victoire −2', 213, /R7 a gagné \d+ fois sur \d+ à −2 ou moins/g, 'R7 a gagné ' + m[0] + ' fois sur ' + m[1] + ' à −2 ou moins');
  ch('indice de victoire, matchs', 213, /\(\d+ matchs, en observation\)/g, '(' + N + ' matchs, en observation)'); }
{ const fr = { oui: 0, sur: 0 }, mp = {}; ['assure', 'marque', 'possible', 'non'].forEach(k => mp[k] = { oui: 0, sur: 0 });
  LL.forEach(({ d, L }) => ['R1', 'R7'].forEach((p, i) => { const q = M.marquePole(L, p), g = d.sc[i] > 0 ? 1 : 0; if (q.fragile) { fr.sur++; fr.oui += g; } mp[q.niveau].sur++; mp[q.niveau].oui += g; }));
  ch('MARQUE_FRAGILE_OBS', 213, OBJ('MARQUE_FRAGILE_OBS'), cst('MARQUE_FRAGILE_OBS', fr)); ch('MARQUE_POLE_OBS', 213, OBJ('MARQUE_POLE_OBS'), cst('MARQUE_POLE_OBS', mp)); }
{ const bu = {}, pc = {}; ['AE', 'A', 'E', 'rien'].forEach(k => bu[k] = { sur: 0, buts: 0, plus25: 0, plus35: 0 }); ['P0', 'P1', 'P2', 'S'].forEach(k => pc[k] = { s: 0, n: 0 });
  const cas = LL.map(({ d, L }) => { const B = M.butsEstimes(L), g = d.sc[0] + d.sc[1], o = bu[B.cas]; o.sur++; o.buts += g; if (g > 2.5) o.plus25++; if (g > 3.5) o.plus35++; return [B.cas, B.casPopulus, g]; });
  cas.forEach(([k, kp, g]) => { pc[kp].s += g - bu[k].buts / bu[k].sur; pc[kp].n++; }); const P = {}; Object.keys(pc).forEach(k => P[k] = { ecart: r2(pc[k].s / pc[k].n), sur: pc[k].n });
  ch('BUTS_OBS', 213, OBJ('BUTS_OBS'), cst('BUTS_OBS', bu)); ch('POP_CHEZ_OBS', 213, OBJ('POP_CHEZ_OBS'), cst('POP_CHEZ_OBS', P)); }
{ const ib = { autre: 0, nul: 0, boucles: 0 }, ct = { gagne: 0, sur: 0, nul: 0, nePerdPas: 0, autres: { gagne: 0, sur: 0 } }, vf = { gagne: 0, sur: 0, nePerdPas: 0 }, ve = { nuls: 0, sur: 0 };
  const ss = { base: { nuls: 0, sur: 0 }, egalite: { nuls: 0, sur: 0 }, r7: { nuls: 0, sur: 0, r7: 0 }, r1: { justes: 0, sur: 0, nuls: 0 }, resultante: { nuls: 0, sur: 0 }, victoires: { justes: 0, sur: 0 } };
  const m11 = { perdu: 0, sur: 0 }, s7 = { gagne: 0, sur: 0, nul: 0 }, bo = {}, dfr = { tranche: 0, juste: 0 }; ['filles', 'arme', 'deux', 'defense', 'personne'].forEach(k => bo[k] = { juste: 0, nul: 0, faux: 0 });
  LL.forEach(({ L, V, r }) => { const dec = V.decision;
    if (dec.etape === 'contre-boucles') { if (r === dec.resultat) ib.autre++; else if (r === 'N') ib.nul++; else ib.boucles++; }
    if (dec.contredite) { ct.sur++; if (r === dec.resultat) ct.gagne++; if (r === 'N') ct.nul++; } else if (dec.resultat !== 'N') { ct.autres.sur++; if (r === dec.resultat) ct.autres.gagne++; }
    if (dec.confirmee) { vf.sur++; if (r === dec.resultat) vf.gagne++; if (r === dec.resultat || r === 'N') vf.nePerdPas++; }
    if (dec.etape === 'verification') { ve.sur++; if (r === 'N') ve.nuls++; }
    const SS = V.sommeSymetrique, eS = V.etapes.find(e => e.etape === 'somme-symetrique'), av = eS ? eS.avant : dec.resultat;
    if (SS && SS.cote === 'base') { ss.base.sur++; if (r === 'N') ss.base.nuls++;
      if (eS) { ss.r7.sur++; if (r === 'N') ss.r7.nuls++; if (r === '2') ss.r7.r7++; } else if (av === 'N') { ss.egalite.sur++; if (r === 'N') ss.egalite.nuls++; } else if (av === '1') { ss.r1.sur++; if (r === '1') ss.r1.justes++; if (r === 'N') ss.r1.nuls++; } }
    if (SS && SS.cote === 'resultante') { ss.resultante.sur++; if (r === 'N') ss.resultante.nuls++; if (dec.resultat !== 'N') { ss.victoires.sur++; if (r === dec.resultat) ss.victoires.justes++; } }
    const BD = V.boucles, Q1 = M.marquePole(L, 'R1'), Q7 = M.marquePole(L, 'R7');
    if (!BD.domaine && Q1.marque && !Q7.marque && Q1.positions.m11) { m11.sur++; if (r === '2') m11.perdu++; }
    if (!BD.domaine && !Q1.marque && Q7.marque) { s7.sur++; if (r === '1') s7.gagne++; if (r === 'N') s7.nul++; }
    if (BD.domaine) { const o = bo[BD.cas], w = BD.gagnant === 'R1' ? '1' : '2'; if (r === w) o.juste++; else if (r === 'N') o.nul++; else o.faux++; }
    if (V.departageFront && V.departageFront.gagnant) { dfr.tranche++; if (r === V.departageFront.gagnant) dfr.juste++; } });
  ct.nePerdPas = ct.gagne + ct.nul; bo.total = Object.values(bo).reduce((t, o) => t + o.juste + o.nul + o.faux, 0);
  ch('INDICE_CONTRE_BOUCLES_OBS', 213, OBJ('INDICE_CONTRE_BOUCLES_OBS'), cst('INDICE_CONTRE_BOUCLES_OBS', ib));
  ch('CONTREDITE_OBS', 213, OBJ('CONTREDITE_OBS'), cst('CONTREDITE_OBS', ct)); ch('VERIF_CONFIRME_OBS', 213, OBJ('VERIF_CONFIRME_OBS'), cst('VERIF_CONFIRME_OBS', vf));
  ch('SOMME_SYM_OBS', 213, OBJ('SOMME_SYM_OBS'), cst('SOMME_SYM_OBS', ss)); ch('BOUCLES_OBS', 213, OBJ('BOUCLES_OBS'), cst('BOUCLES_OBS', bo));
  ch('DEPARTAGE_FRONT_OBS', 213, OBJ('DEPARTAGE_FRONT_OBS'), cst('DEPARTAGE_FRONT_OBS', dfr));
  ch('vérification → égalité', 213, /\d+ nuls sur \d+ dans ces cas, \d+ matchs\)/g, ve.nuls + ' nuls sur ' + ve.sur + ' dans ces cas, ' + N + ' matchs)');
  ch('seul marqueur par M11', 213, /le seul marqueur par M11 a perdu \d+ fois sur \d+ ; \d+ matchs\)/g, 'le seul marqueur par M11 a perdu ' + m11.perdu + ' fois sur ' + m11.sur + ' ; ' + N + ' matchs)');
  ch('seul R7 marque', 213, /R1 a gagné \d+ fois sur \d+ dans ce cas, \d+ nuls? ; \d+ matchs\)/g, 'R1 a gagné ' + s7.gagne + ' fois sur ' + s7.sur + ' dans ce cas, ' + s7.nul + ' nul' + (s7.nul > 1 ? 's' : '') + ' ; ' + N + ' matchs)');
  // pôles identiques : le thème de vérification tranche ; sur les matchs joués où R1 et R7 sont la même figure, son verdict comparé au score
  const pi = { juste: 0, sur: 0 }; LL.forEach(({ L, r }) => { if (L.R1.figure !== L.R7.figure) return; pi.sur++; if (M.verdict(M.lire(M.themeVerification(L).meres), false, 1).decision.resultat === r) pi.juste++; });
  ch('pôles identiques', 213, /la vérification a eu raison \d+ fois sur \d+\)/g, 'la vérification a eu raison ' + pi.juste + ' fois sur ' + pi.sur + ')'); }
// — sur leurs propres données (seulement au contrôle courant)
if (base === 'tous') {
  // 2e mi-temps (2026-11-29) : tous les matchs joués à mi-temps connue (scores réels et fichiers de résultats), un même match compté une fois (thème + score)
  const MT = new Map(); lire('validation/scores-reels.json').forEach(x => { const k = x.themes.join('-') + '|' + x.score.join('-'); if (Array.isArray(x.mi_temps) && !MT.has(k)) MT.set(k, { t: x.themes, sc: x.score, mt: x.mi_temps }); });
  fs.readdirSync(path.join(R, 'validation')).filter(f => /^resultats-.*\.json$/.test(f)).forEach(f => lire('validation/' + f).matchs.forEach(x => { const k = x.theme.join('-') + '|' + x.score.join('-'); if (Array.isArray(x.mi_temps) && !MT.has(k)) MT.set(k, { t: x.theme, sc: x.score, mt: x.mi_temps }); }));
  const d2 = { oui: 0, sur: 0 }, a2 = { oui: 0, sur: 0 }; for (const x of MT.values()) { const S = M.secondeMiTemps(M.lire(x.t)); ['R1', 'R7'].forEach((p, i) => { const o = S.marqueurs.includes(p) ? d2 : a2; o.sur++; if (x.sc[i] - x.mt[i] > 0) o.oui++; }); }
  ch('2e mi-temps', 'propre', /designees: \{ oui: \d+, sur: \d+ \}, autres: \{ oui: \d+, sur: \d+ \}/g, 'designees: ' + fmt(d2) + ', autres: ' + fmt(a2));
  const ip = { seul: { incident: 0, sur: 0 }, autres: { incident: 0, sur: 0 } }, vuI = new Set(); lire('validation/scores-reels.json').forEach(x => { const k = x.themes.join('-'); if (vuI.has(k) || !('penalty' in x)) return; vuI.add(k);
    const o = M.pariteIncident(M.lire(x.themes)).pole ? ip.seul : ip.autres, y = v => v === 'R1' || v === 'R7'; o.sur++; if (y(x.penalty) || y(x.rouge)) o.incident++; });
  ch('INCIDENT_PARITE_OBS', 'propre', OBJ('INCIDENT_PARITE_OBS'), cst('INCIDENT_PARITE_OBS', ip));
  // victoire appuyée par Populus en M15 (2026-12-05) : victoires annoncées avec Populus en M15 du thème (V.decision.appuyee), et les autres victoires annoncées
  const pm = { gagne: 0, sur: 0, nePerdPas: 0, autres: { gagne: 0, sur: 0 } }; LL.forEach(({ V, r }) => { const dec = V.decision; if (dec.resultat === 'N') return;
    if (dec.appuyee) { pm.sur++; if (r === dec.resultat) pm.gagne++; if (r === dec.resultat || r === 'N') pm.nePerdPas++; } else { pm.autres.sur++; if (r === dec.resultat) pm.autres.gagne++; } });
  ch('POPULUS_M15_OBS', 'propre', OBJ('POPULUS_M15_OBS'), cst('POPULUS_M15_OBS', pm));
  // victoire assurée (2026-12-05) : victoires annoncées avec V.decision.assuree, par cas (appuyee : Populus en M15 sans dérivé contre ; attaque : victoire nette
  // du pôle attaqué), sur les matchs joués après le dernier réglage (lot 'apres'), les autres victoires annoncées, et les victoires assurées contredites par la vérification
  const va = { gagne: 0, sur: 0, nePerdPas: 0, appuyee: { gagne: 0, sur: 0, nePerdPas: 0 }, attaque: { gagne: 0, sur: 0, nePerdPas: 0 }, nouveau: { gagne: 0, sur: 0 }, autres: { gagne: 0, sur: 0 }, contredite: { gagne: 0, sur: 0 } };
  LL.forEach(({ V, r, d }) => { const dec = V.decision; if (dec.resultat === 'N') return; const g = r === dec.resultat, np = g || r === 'N';
    if (!dec.assuree) { va.autres.sur++; if (g) va.autres.gagne++; return; } const c = va[dec.assuree.cas];
    va.sur++; c.sur++; if (g) { va.gagne++; c.gagne++; } if (np) { va.nePerdPas++; c.nePerdPas++; } if (d.lot === 'apres') { va.nouveau.sur++; if (g) va.nouveau.gagne++; } if (dec.contredite) { va.contredite.sur++; if (g) va.contredite.gagne++; } });
  ch('ASSUREE_OBS', 'propre', OBJ('ASSUREE_OBS'), cst('ASSUREE_OBS', va));
  // axe angulaire du thème des filles (2026-12-05, règle « → égalité ») : les matchs dans un de ses deux cas (M.axeAngulaireFilles), puis, parmi eux, ceux où la
  // règle change la victoire en égalité (étape « axe-angulaire »), ceux où le moteur annonçait déjà l'égalité, et ceux où une règle du propriétaire garde la victoire
  const ax = { cas: 0, nuls: 0, regle: { sur: 0, nuls: 0 }, egalite: { sur: 0, nuls: 0 }, gardee: { sur: 0, gagne: 0 } };
  LL.forEach(({ L, V, r }) => { if (!M.axeAngulaireFilles(L).oui) return; const dec = V.decision; ax.cas++; if (r === 'N') ax.nuls++;
    if (dec.etape === 'axe-angulaire') { ax.regle.sur++; if (r === 'N') ax.regle.nuls++; } else if (dec.resultat === 'N') { ax.egalite.sur++; if (r === 'N') ax.egalite.nuls++; } else { ax.gardee.sur++; if (r === dec.resultat) ax.gardee.gagne++; } });
  ch('AXE_OBS', 'propre', OBJ('AXE_OBS'), cst('AXE_OBS', ax));
  // terrain de nul (2026-12-05, qualificatif) : aucun niveau des témoins M13 et M14 simple des deux côtés (M.terrainNul) ; les autres matchs ; le juge Via ;
  // la décision du moteur sur ce terrain (victoire annoncée : tenue ou nul ; égalité annoncée : juste)
  const tn = { sur: 0, nuls: 0, autres: { sur: 0, nuls: 0 }, via: { sur: 0, nuls: 0 }, victoires: { sur: 0, gagne: 0, nuls: 0 }, egalites: { sur: 0, nuls: 0 } };
  LL.forEach(({ L, V, r }) => { const T = M.terrainNul(L), dec = V.decision; if (!T.oui) { tn.autres.sur++; if (r === 'N') tn.autres.nuls++; return; }
    tn.sur++; if (r === 'N') tn.nuls++; if (T.via) { tn.via.sur++; if (r === 'N') tn.via.nuls++; }
    if (dec.resultat === 'N') { tn.egalites.sur++; if (r === 'N') tn.egalites.nuls++; } else { tn.victoires.sur++; if (r === dec.resultat) tn.victoires.gagne++; if (r === 'N') tn.victoires.nuls++; } });
  ch('TERRAIN_NUL_OBS', 'propre', OBJ('TERRAIN_NUL_OBS'), cst('TERRAIN_NUL_OBS', tn));
  // lecture des résultantes (2026-12-06, en observation : toutes les résultantes protègent, attaquent et bloquent comme les bases ; M.lectureResultantes) :
  // ses justes et ceux du verdict ; là où elle diffère du verdict, qui a eu raison
  const lr = { sur: 0, justes: 0, verdict: 0, differe: 0, lecture: 0, moteur: 0, aucun: 0 };
  LL.forEach(({ V, r }) => { const x = V.resultantes.resultat, v = V.decision.resultat; lr.sur++; if (x === r) lr.justes++; if (v === r) lr.verdict++;
    if (x !== v) { lr.differe++; if (x === r) lr.lecture++; else if (v === r) lr.moteur++; else lr.aucun++; } });
  ch('RESULTANTES_OBS', 'propre', OBJ('RESULTANTES_OBS'), cst('RESULTANTES_OBS', lr));
  // ancrage des boucles (2026-12-06, en observation : la boucle la plus ancrée dicte la victoire ; M.lectureAncrage) : ses justes et ceux du verdict ; là où elle
  // diffère du verdict, qui a eu raison ; nombre de matchs où une boucle dicte ; buts marqués par les camps d'offense 7 ou plus et inférieure à 3 (piste)
  const an = { sur: 0, justes: 0, verdict: 0, differe: 0, ancrage: 0, moteur: 0, aucun: 0, dicte: 0, buts: { haut: { camps: 0, buts: 0 }, bas: { camps: 0, buts: 0 } } };
  LL.forEach(({ V, r, d }) => { const A = V.ancrage, x = A.resultat, v = V.decision.resultat; an.sur++; if (x === r) an.justes++; if (v === r) an.verdict++; if (A.dicte) an.dicte++;
    if (x !== v) { an.differe++; if (x === r) an.ancrage++; else if (v === r) an.moteur++; else an.aucun++; }
    ['R1', 'R7'].forEach((p, i) => { const o = A[p].offense, k = o >= 7 ? 'haut' : o < 3 ? 'bas' : null; if (k) { an.buts[k].camps++; an.buts[k].buts += d.sc[i]; } }); });
  ch('ANCRAGE_OBS', 'propre', OBJ('ANCRAGE_OBS'), cst('ANCRAGE_OBS', an));
  // nul confirmé (2026-12-06, en observation ; M.nulConfirme) : égalités annoncées justes, selon que les deux pôles ont le même état de Terre ou non ;
  // « exploration » = matchs qui ont fait apparaître la règle (lots dev, jv, nouveau), « nouveaux » = matchs joués ensuite (lot 'apres')
  const nc = { exploration: { memes: { justes: 0, sur: 0 }, differents: { justes: 0, sur: 0 } }, nouveaux: { memes: { justes: 0, sur: 0 }, differents: { justes: 0, sur: 0 } } };
  LL.forEach(({ V, r, d }) => { const x = V.nulConfirme; if (!x) return; const o = nc[d.lot === 'apres' ? 'nouveaux' : 'exploration'][x.confirme ? 'memes' : 'differents']; o.sur++; if (r === 'N') o.justes++; });
  ch('NUL_CONFIRME_OBS', 'propre', OBJ('NUL_CONFIRME_OBS'), cst('NUL_CONFIRME_OBS', nc));
  // nul levé (2026-12-06 ; moteur : étape « nul-leve ») : sur les matchs joués où la vérification changeait la victoire en égalité et où la règle la rend
  const nl = { juste: 0, nul: 0, faux: 0, sur: 0 };
  LL.forEach(({ V, r }) => { if (!V.decision.nulLeve) return; nl.sur++; if (r === V.decision.resultat) nl.juste++; else if (r === 'N') nl.nul++; else nl.faux++; });
  ch('NUL_LEVE_OBS', 'propre', OBJ('NUL_LEVE_OBS'), cst('NUL_LEVE_OBS', nl));
  // B4 (règle du propriétaire du 2026-12-09, intégrée le 2026-12-11 ; moteur : étape « b4 ») : matchs joués où une égalité devient la victoire du pôle non bloqué
  const b4 = { juste: 0, nul: 0, faux: 0, sur: 0 };
  LL.forEach(({ V, r }) => { if (!V.decision.b4) return; b4.sur++; if (r === V.decision.resultat) b4.juste++; else if (r === 'N') b4.nul++; else b4.faux++; });
  ch('B4_OBS', 'propre', OBJ('B4_OBS'), cst('B4_OBS', b4));
  // volume de buts par la disposition des 4 fronts (2026-12-06 ; M.volumeFronts) : buts, buts de chaque équipe, plus de 2,5 / 3,5 et résultats selon le sens
  const fb = {}; ['meme', 'r1', 'binomes', 'r7', 'tous'].forEach(k => fb[k] = { sur: 0, buts: 0, e1: 0, e2: 0, plus25: 0, plus35: 0, v1: 0, nul: 0, v7: 0 });
  LL.forEach(({ L, d, r }) => { const g = d.sc[0] + d.sc[1]; [M.volumeFronts(L).sens, 'tous'].forEach(k => { const o = fb[k]; o.sur++; o.buts += g; o.e1 += d.sc[0]; o.e2 += d.sc[1];
    if (g > 2.5) o.plus25++; if (g > 3.5) o.plus35++; o[r === '1' ? 'v1' : r === '2' ? 'v7' : 'nul']++; }); });
  ch('FRONTS_BUTS_OBS', 'propre', OBJ('FRONTS_BUTS_OBS'), cst('FRONTS_BUTS_OBS', fb));
  // fiabilité du marquage par équipe (2026-12-06 ; M.fiabiliteMarque) : pour chaque classe (annonce × raison × maison du pôle), les annonces justes
  const mf = {}, adj = (k, ok) => { const o = mf[k] = mf[k] || { justes: 0, sur: 0 }; o.sur++; if (ok) o.justes++; };
  LL.forEach(({ L, d }) => { const H = M.hierarchie(L); ['R1', 'R7'].forEach((p, i) => { const X = H[p], a = X.marque ? 'marque' : 'non', r = X.impose ? 'impose' : X.propre.niveau, ok = X.marque === (d.sc[i] > 0);
    [a + '|' + r + '|' + M.maisonPole(L, p), a + '|' + r, a].forEach(k => adj(k, ok)); }); });
  const mfo = {}; Object.keys(mf).sort().forEach(k => { mfo[k] = mf[k]; });
  ch('MARQUE_FIAB_OBS', 'propre', /\bMARQUE_FIAB_OBS = \{[^;]*\};/g, cst('MARQUE_FIAB_OBS', mfo) + ';');
  // marquage inévitable (2026-12-11 ; hierarchie → fiabilite.inevitable) : vainqueurs annoncés d'une victoire nette, appuyée ou assurée qui ont marqué ;
  // dev = lot dev, suite = matchs joués ensuite
  const mi = { justes: 0, sur: 0, dev: { justes: 0, sur: 0 }, suite: { justes: 0, sur: 0 } };
  LL.forEach(({ V, d }) => { const dec = V.decision; if (dec.resultat === 'N' || !(dec.force === 'nette' || dec.appuyee || dec.assuree)) return;
    const ok = d.sc[dec.resultat === '1' ? 0 : 1] > 0, o = d.lot === 'dev' ? mi.dev : mi.suite; mi.sur++; o.sur++; if (ok) { mi.justes++; o.justes++; } });
  ch('MARQUE_INEVITABLE_OBS', 'propre', OBJ('MARQUE_INEVITABLE_OBS'), cst('MARQUE_INEVITABLE_OBS', mi));
  // incapacité de marquage (2026-12-11, en observation ; hierarchie → fiabilite.incapacite) : pôles dont le front direct f + 4 et le miroir f + 8 ne sont posés
  // en base dans aucune des 16 maisons ; justes = ceux qui n'ont pas marqué ; hors vainqueur annoncé : la même chose, et les justes de l'annonce actuelle
  const ic = { justes: 0, sur: 0, horsVainqueur: { justes: 0, sur: 0, annonce: 0 } };
  LL.forEach(({ L, d, V }) => { const H = M.hierarchie(L), dr = V.decision.resultat; ['R1', 'R7'].forEach((p, i) => { const f = L[p].figure, F = (f + 3) % 16 + 1, Mi = (f + 7) % 16 + 1;
    if (L.theme.bases.some((x, h) => h >= 1 && h <= 16 && (x === F || x === Mi))) return;
    const marque = d.sc[i] > 0; ic.sur++; if (!marque) ic.justes++;
    if (dr === (p === 'R1' ? '1' : '2')) return; const o = ic.horsVainqueur; o.sur++; if (!marque) o.justes++; if (H[p].marque === marque) o.annonce++; }); });
  ch('INCAPACITE_MARQUAGE_OBS', 'propre', OBJ('INCAPACITE_MARQUAGE_OBS'), cst('INCAPACITE_MARQUAGE_OBS', ic));
  // matchs nouveaux : joués après le dernier changement des règles du verdict (outils/corpus.js, lot 'apres') ; bilan du moteur et de l'étape qui décide
  const NV = LL.filter(x => x.d.lot === 'apres'), nv = { matchs: NV.length, justes: 0, domicile: 0, nuls: { poses: 0, justes: 0 }, etapes: {} }, et = {};
  NV.forEach(({ V, r }) => { const dec = V.decision, ok = dec.resultat === r; if (ok) nv.justes++; if (r === '1') nv.domicile++; if (dec.resultat === 'N') { nv.nuls.poses++; if (ok) nv.nuls.justes++; }
    const o = et[dec.etape] = et[dec.etape] || { justes: 0, sur: 0 }; o.sur++; if (ok) o.justes++; });
  Object.keys(et).sort((a, b) => et[b].sur - et[a].sur || (a < b ? -1 : 1)).forEach(k => { nv.etapes[k] = et[k]; });
  ch('NOUVEAUX_OBS', 'propre', OBJ('NOUVEAUX_OBS'), cst('NOUVEAUX_OBS', nv)); }

let nbErr = 0; CH.forEach(c => { const t = src.match(c.re) || [];
  if (!t.length) { nbErr++; console.log('ABSENT : ' + c.nom + ' (rien ne correspond dans le moteur)'); return; }
  if (t.some(x => x !== c.val)) { nbErr++; console.log('PÉRIMÉ : ' + c.nom + ' : ' + [...new Set(t)].join(' | ') + '\n        → ' + c.val); if (ECRIRE) src = src.replace(c.re, () => c.val); } });
if (ECRIRE && nbErr) { fs.writeFileSync(FM, src); console.log('moteur4/moteur.js réécrit : lancer python3 outils/colle_moteur.py pour koun.html'); }
console.log(N + ' matchs joués (base ' + base + '), ' + CH.length + ' chiffres contrôlés ; périmés : ' + nbErr); process.exit(nbErr && !ECRIRE ? 1 : 0);
