// Le surveillant (moteur4/surveillant.js) sur tout le système : les 65 536 thèmes, les matchs joués et l'archive de la page.
// Usage : node outils/surveillant.js  → affiche le rapport, l'écrit dans validation/RAPPORT-SURVEILLANT.md ; sortie 1 s'il trouve une erreur.
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), S = require('../moteur4/surveillant.js'), M = require('../moteur4/moteur.js');
const lire = f => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8')), AUJ = process.env.KOUN_AUJOURDHUI || new Date().toISOString().slice(0, 10);
const out = [], dire = t => { out.push(t); console.log(t); }, etat = { ok: '✔', erreur: '✖', atrancher: '⚠', na: '—' };
const C = {}; S.CONSIGNES.forEach(s => { C[s.id] = { s, ok: 0, erreur: 0, atrancher: 0, na: 0, ex: [], points: {} }; });
// pour chaque consigne : les états, quelques exemples, et les points où le moteur dérape (comptés une fois par thème ou par match)
const compter = (r, ou) => r.resultats.forEach(x => { const c = C[x.id]; c[x.etat]++; if (x.etat !== 'ok' && x.etat !== 'na' && c.ex.length < 3) c.ex.push(ou + ' : ' + x.details[0]);
  const vus = new Set(); x.derapages.forEach(d => { if (vus.has(d.point)) return; vus.add(d.point); const g = c.points[d.point] = c.points[d.point] || { n: 0, etat: d.etat, ex: ou + ' — ' + d.texte }; g.n++; }); });

// 1. Les 65 536 thèmes : consignes de calcul et de cohérence (étapes 1 à 6)
for (let a = 1; a <= 16; a++) for (let b = 1; b <= 16; b++) for (let d = 1; d <= 16; d++) for (let e = 1; e <= 16; e++) compter(S.controler([a, b, d, e], { seulement: ['theme'] }), [a, b, d, e].join('-'));

// 2. Les matchs joués (passé et présent seulement) : score réel contre verdict, et l'étape qui a décidé
// un même match peut être inscrit dans deux fichiers sous deux noms (« 4·6·7·16 » et « Paris–Marseille ») : même thème et même score = même match ; on garde le nom d'équipes
const joues = new Map(), nomme = n => /[a-zA-Z]{3}/.test(n || '') && !/préciser/.test(n), aj = (t, sc, nom, date) => { const k = t.join('-') + '|' + sc.join('-'), v = joues.get(k);
  if (!v) joues.set(k, { t, sc, nom, date }); else { if (!nomme(v.nom) && nomme(nom)) v.nom = nom; if (!v.date && date) v.date = date; } };
lire('validation/scores-reels.json').forEach(x => aj(x.themes, x.score, x.match, x.date)); lire('validation/themes-18.json').forEach(x => aj(x.themes, x.score.split('-').map(Number), x.match || '?', x.date));
aj(lire('validation/lot-2.json')[0].themes[0], lire('validation/lot-2.json')[0].score.split('-').map(Number), 'lot 2', null);
const fichiers = fs.readdirSync(path.join(R, 'validation')).filter(f => /^resultats-.*\.json$/.test(f)).sort();
fichiers.forEach(f => lire('validation/' + f).matchs.forEach(x => aj(x.theme, x.score, x.match, x.date || null)));
const parEtape = {}, dementis = [], parDuel = {};
for (const m of joues.values()) { const r = S.controler(m.t, { seulement: ['match'], match: { score: m.sc.join('-'), date: m.date }, aujourdhui: AUJ }); compter(r, (nomme(m.nom) ? m.nom : 'thème ' + m.t.join('-')) + ' ' + m.sc.join('-'));
  const V = M.verdict(M.lire(m.t)), et = V.decision.etape, vrai = m.sc[0] > m.sc[1] ? '1' : m.sc[0] < m.sc[1] ? '2' : 'N', p = parEtape[et] = parEtape[et] || { n: 0, juste: 0, nulManque: 0, fauxCamp: 0, nulAnnonce: 0 };
  { const du = V.duel, k = du.type + '|' + (du.type === 1 ? '' : du.sous), q = parDuel[k] = parDuel[k] || { type: du.type, sous: du.type === 1 ? '' : du.sous, n: 0, juste: 0, nul: 0, verif: 0, nonConfirme: 0, nonConfirmeJuste: 0 }; q.n++; if (V.decision.resultat === vrai) q.juste++; if (vrai === 'N') q.nul++;
    if (du.verification) { if (du.verification.resultat === vrai) q.verif++; if (!du.verification.confirme) { q.nonConfirme++; if (V.decision.resultat === vrai) q.nonConfirmeJuste++; } } }
  p.n++; if (V.decision.resultat === vrai) p.juste++; else if (vrai === 'N') p.nulManque++; else if (V.decision.resultat === 'N') p.nulAnnonce++; else p.fauxCamp++;
  if (V.decision.resultat !== vrai) dementis.push({ nom: m.nom, sc: m.sc, et, v: V.decision.resultat }); }

// 3. L'archive de la page (koun.html) : chaque score vient du match lui-même (mêmes équipes, même thème) ; aucun score pour un match à venir
const page = fs.readFileSync(path.join(R, 'koun.html'), 'utf8'), i0 = page.indexOf('var ARC=') + 8; let k = i0, prof = 0, chaine = false;
for (; k < page.length; k++) { const ch = page[k]; if (chaine) { if (ch === '\\') k++; else if (ch === '"') chaine = false; continue; } if (ch === '"') chaine = true; else if (ch === '[' || ch === '{') prof++; else if (ch === ']' || ch === '}') { prof--; if (!prof) break; } }
const ARC = JSON.parse(page.slice(i0, k + 1)), norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
// sources des scores : les fichiers de résultats et les scores réels ; équipes lues dans le nom du match (« A – B »), sans accents ni ponctuation
const equipes = n => String(n || '').split(/\s*[–—]\s*/).map(norm), sources = [];
lire('validation/scores-reels.json').forEach(x => sources.push({ f: 'scores-reels.json', eq: equipes(x.match), brut: x.match, t: x.themes.join('-'), sc: x.score.join('-'), date: x.date || null }));
// date du thème : les matchs du lot joués du 28/11 au 3/12 un autre jour que celui du lot portent date_lot, et l'archive les range à cette date (outils/archive_koun.js)
fichiers.forEach(f => lire('validation/' + f).matchs.forEach(x => sources.push({ f, eq: equipes(x.match), brut: x.match, t: x.theme.join('-'), sc: x.score.join('-'), date: x.date_lot || x.date || null })));
const arcE = [], arcT = []; let arcScores = 0;
ARC.forEach(l => l.m.forEach(x => { const [date, , e1, e2, t, sc] = x; if (!sc) return; arcScores++; const n1 = norm(e1), n2 = norm(e2), nom = e1 + ' – ' + e2 + ' (' + date + ')';
  if (date > AUJ) arcE.push(S.X(nom + ' : match à venir, mais un score est inscrit (' + sc + ')', 'étape 10 — données : un score est inscrit pour un match pas encore joué', 10));
  // même équipe : même nom, ou l'un contient l'autre (« Orlando » et « Orlando City », « Real Salt Lake » et « Salt Lake ») ; l'ordre des équipes et la date doivent
  // concorder (« Lille – Lyon » n'est pas « Lyon – Lillestrøm »)
  const meme = (a, b) => a === b || (Math.min(a.length, b.length) >= 4 && (a.includes(b) || b.includes(a)));
  const src = sources.filter(s => s.eq.length === 2 && meme(s.eq[0], n1) && meme(s.eq[1], n2) && (!s.date || s.date === date));
  if (src.length) { const bon = src.filter(s => s.t === t); if (!bon.length) { arcE.push(S.X(nom + ' : le résultat de ce match a le thème ' + src[0].t + ', l\'archive lui donne ' + t, 'étape 10 — archive (outils/archive_koun.js) : le thème inscrit n\'est pas celui du résultat du match', 10)); return; }
    if (!bon.some(s => s.sc === sc)) arcE.push(S.X(nom + ' : l\'archive affiche ' + sc + ', le résultat du match est ' + bon[0].sc + ' (' + bon[0].f + ')', 'étape 10 — archive (outils/archive_koun.js) : le score affiché n\'est pas celui du résultat du match', 10)); return; }
  // la source ne nomme pas les équipes (ou autrement) : le score n'est retrouvé que par le thème et la date
  const td = sources.filter(s => s.t === t && s.date === date); if (td.length && td.some(s => s.sc === sc)) arcT.push(S.X(nom + ' ' + sc + ' : la source écrit « ' + td[0].brut + ' » (' + td[0].f + ')', 'étape 10 — archive : le score n\'est retrouvé que par le thème et la date (la source ne nomme pas les équipes) ; à confirmer par vous', 10));
  else arcT.push(S.X(nom + ' ' + sc + ' : aucune source de résultat ne nomme ces deux équipes', 'étape 10 — archive : le score n\'a pas de source qui nomme les équipes', 10)); }));
// un thème tiré pour une date où le match ne s'est pas joué (date_reelle dans le fichier de résultats) : le thème cible-t-il le match ? À trancher par le propriétaire
fichiers.forEach(f => lire('validation/' + f).matchs.forEach(x => { if (x.date_reelle && x.date_reelle !== x.date) arcT.push(S.X(x.match + ' : thème tiré pour le ' + x.date + ', match joué le ' + x.date_reelle + ' (' + f + ')', 'étape 10 — données : le thème a été tiré pour une autre date que celle du match ; à vous de dire s\'il le cible', 10)); }));
compter(S.controler([1, 1, 1, 1], { seulement: ['archive'], archive: { erreurs: arcE, aTrancher: arcT } }), 'archive');

// Rapport
dire('# Rapport du surveillant (' + AUJ + ')\n');
dire('65 536 thèmes, ' + joues.size + ' matchs joués, ' + arcScores + ' scores de l\'archive de la page. ✔ respectée · ✖ erreur · ⚠ à trancher par le propriétaire · — sans objet.\n');
// ce que le moteur ne respecte pas, et le point où il dérape (propriétaire, 2026-11-29)
dire('## Ce que le moteur ne respecte pas, et où il dérape');
S.ETAPES.forEach(E => S.CONSIGNES.filter(s => s.etape === E.id).forEach(s => { const c = C[s.id], P = Object.entries(c.points).sort((a, b) => b[1].n - a[1].n); if (!P.length) return;
  const cas = s.ou === 'theme' ? 'thèmes' : s.ou === 'match' ? 'matchs joués' : 'scores';
  dire('- ' + (c.erreur ? '✖' : '⚠') + ' **' + s.id + '** ' + s.mots + ' — la consigne : ' + s.regle + (s.id === 'S11' ? ' (verdicts démentis par le score : ce ne sont pas des pannes, chacun dit quelle règle a décidé)' : ''));
  P.forEach(([pt, g]) => dire('  - ' + (g.etat === 'erreur' ? '✖' : '⚠') + ' il dérape : **' + pt + '** — ' + g.n + ' ' + cas + ' (ex. ' + g.ex + ')')); }));
dire('');
S.ETAPES.forEach(E => { const L = S.CONSIGNES.filter(s => s.etape === E.id); dire('## Étape ' + E.id + ' — ' + E.nom + ' : ' + E.texte);
  if (!L.length) dire('- aucune consigne pour l\'instant');
  L.forEach(s => { const c = C[s.id], et = c.erreur ? 'erreur' : c.atrancher ? 'atrancher' : c.ok ? 'ok' : 'na', cas = s.ou === 'theme' ? 'thèmes' : s.ou === 'match' ? 'matchs' : s.ou === 'archive' ? 'contrôle' : 'cas';
    dire('- ' + etat[et] + ' **' + s.id + '** ' + s.mots + ' — ' + s.regle + ' · ' + (s.ou === 'page' ? 'contrôlée dans la page à chaque calcul (et par outils/verifier_affichage.js)' : s.ou === 'archive' ? (arcScores - arcE.length - arcT.length) + ' scores de l\'archive vérifiés (mêmes équipes, même thème, même date)' + (arcE.length ? ', ' + arcE.length + ' en erreur' : '') + (arcT.length ? ', ' + arcT.length + ' à confirmer' : '') : c.ok + ' ' + cas + ' respectés' + (c.erreur ? ', ' + c.erreur + ' en erreur' : '') + (c.atrancher ? ', ' + c.atrancher + ' à trancher' : '') + (c.na ? ', ' + c.na + ' sans objet' : '')));
    c.ex.forEach(x => dire('  - ' + x)); });
  dire(''); });
dire('## Le verdict sur les matchs joués, par étape qui a décidé');
S.ORDRE.filter(e => parEtape[e]).forEach(e => { const p = parEtape[e]; dire('- ' + S.REGLES[e] + ' : ' + p.n + ' matchs, ' + p.juste + ' justes (' + Math.round(100 * p.juste / p.n) + ' %)' + (p.fauxCamp ? ', ' + p.fauxCamp + ' faux camp' : '') + (p.nulManque ? ', ' + p.nulManque + ' nuls manqués' : '') + (p.nulAnnonce ? ', ' + p.nulAnnonce + ' égalités annoncées sans nul' : '')); });
dire('\n## Le verdict sur les matchs joués, par duel (propriétaire, 2026-11-29)');
[1, 2, 3].forEach(t => { const Q = Object.values(parDuel).filter(q => q.type === t), n = Q.reduce((a, q) => a + q.n, 0), j = Q.reduce((a, q) => a + q.juste, 0); dire('- **duel ' + t + '** — ' + S.DUELS[t] + ' : ' + n + ' matchs, ' + j + ' justes (' + (n ? Math.round(100 * j / n) : 0) + ' %)');
  if (t !== 1) Q.sort((a, b) => b.n - a.n).forEach(q => dire('  - ' + q.sous + ' : ' + q.n + ' matchs, ' + q.juste + ' justes' + (t === 2 && q.sous !== 'identiques' ? ' · la vérification juste ' + q.verif + ' fois ; elle ne confirme pas le verdict dans ' + q.nonConfirme + ' cas (le verdict y est juste ' + q.nonConfirmeJuste + ' fois)' : ''))); });
const total = Object.values(parEtape).reduce((a, p) => a + p.juste, 0); dire('- en tout : ' + total + ' justes sur ' + joues.size);
fs.writeFileSync(path.join(R, 'validation/RAPPORT-SURVEILLANT.md'), out.join('\n') + '\n');
const err = Object.values(C).reduce((a, c) => a + (c.s.ou === 'match' && c.s.id === 'S11' ? 0 : c.erreur), 0);
console.log('\n' + (err ? err + ' erreur(s) du système (hors verdicts démentis par le score)' : 'Aucune erreur du système.') + ' · verdicts démentis par le score : ' + dementis.length);
process.exit(err ? 1 : 0);
