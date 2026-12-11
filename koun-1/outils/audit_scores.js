// Audit de cohérence thèmes / matchs / scores réels (demande du propriétaire, 2026-11-28 : « le système fausse des thèmes, il y a des incohérences entre le
// système et les scores réels »). On rassemble chaque enregistrement (fichier, match, date, thème, score) et on cherche : un même thème pour des matchs différents,
// un même match avec des thèmes ou des scores différents, et dans l'archive de la page un score affiché qui viendrait d'un autre match.
// Usage : node outils/audit_scores.js
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), lire = f => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8'));
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
const E = [], aj = (f, match, date, theme, score) => E.push({ f, match: match || '?', date: date || null, theme: Array.isArray(theme) ? theme.join('-') : theme, score: Array.isArray(score) ? score.join('-') : score });
lire('validation/scores-reels.json').forEach(x => aj('scores-reels', x.match, x.date, x.themes, x.score));
lire('validation/themes-18.json').forEach(x => aj('themes-18', x.match, x.date, x.themes, x.score));
lire('validation/lot-2.json').forEach(x => aj('lot-2', x.match, x.date, x.themes[0], x.score));
['resultats-aveugles-2026-11-23', 'resultats-aveugles-2026-11-25', 'resultats-2026-11-25', 'resultats-2026-11-26', 'resultats-2026-11-27', 'resultats-2026-11-28', 'resultats-lot-29-11-au-03-12'].forEach(f => lire('validation/' + f + '.json').matchs.forEach(x => aj(f, x.match, x.date, x.theme, x.score)));
console.log(E.length + ' enregistrements de score, ' + new Set(E.map(e => e.theme)).size + ' thèmes distincts');
// 1. un même thème pour des matchs différents
const parTheme = {}; E.forEach(e => (parTheme[e.theme] = parTheme[e.theme] || []).push(e));
const multi = Object.entries(parTheme).filter(([t, l]) => new Set(l.map(e => norm(e.match))).size > 1);
console.log('\n1. Thèmes portés par des matchs différents : ' + multi.length);
multi.forEach(([t, l]) => console.log('  ' + t + ' : ' + l.map(e => e.match + ' ' + e.score + ' (' + e.f + (e.date ? ', ' + e.date : '') + ')').join(' | ')));
// 2. un même match avec des thèmes ou des scores différents
const parMatch = {}; E.forEach(e => (parMatch[norm(e.match)] = parMatch[norm(e.match)] || []).push(e));
const conf = Object.entries(parMatch).filter(([k, l]) => k !== '' && (new Set(l.map(e => e.theme)).size > 1 || new Set(l.map(e => e.score)).size > 1));
console.log('\n2. Même match, thèmes ou scores différents : ' + conf.length);
conf.forEach(([k, l]) => console.log('  ' + l[0].match + ' : ' + l.map(e => e.theme + ' → ' + e.score + ' (' + e.f + (e.date ? ', ' + e.date : '') + ')').join(' | ')));
// 3. les calculs (clé = thème) : enregistrements écartés parce que leur thème était déjà pris par un autre match
const vus = new Map(), ecartes = []; E.forEach(e => { if (!vus.has(e.theme)) vus.set(e.theme, e); else if (norm(vus.get(e.theme).match) !== norm(e.match)) ecartes.push([e, vus.get(e.theme)]); });
console.log('\n3. Dans les calculs (un match par thème), matchs écartés parce qu\'un autre match avait déjà ce thème : ' + ecartes.length);
ecartes.forEach(([e, g]) => console.log('  ' + e.match + ' ' + e.score + ' (' + e.f + ') écarté au profit de ' + g.match + ' ' + g.score + ' (' + g.f + ')'));
// 4. archive de la page : même règle qu'outils/archive_koun.js (thème et date ; thème seul pour un résultat sans date, si une équipe y est nommée) — vient-il du bon match ?
const SC = new Map(), SD = new Map(), ajS = (t, d, sc, m) => { const v = { sc, m }; if (d) SC.set(t + '|' + d, v); else (SD.get(t) || SD.set(t, []).get(t)).push(v); };
lire('validation/scores-reels.json').forEach(x => ajS(x.themes.join('-'), x.date, x.score.join('-'), x.match));
['resultats-aveugles-2026-11-23', 'resultats-aveugles-2026-11-25'].forEach(f => lire('validation/' + f + '.json').matchs.forEach(x => ajS(x.theme.join('-'), null, x.score.join('-'), x.match)));
['resultats-2026-11-25', 'resultats-2026-11-26', 'resultats-2026-11-27', 'resultats-2026-11-28', 'resultats-lot-29-11-au-03-12'].forEach(f => lire('validation/' + f + '.json').matchs.forEach(x => ajS(x.theme.join('-'), x.date, x.score.join('-'), x.match)));
const faux = [], justes = []; for (const lot of ['themes-25-30-novembre', 'themes-20-25-novembre']) lire('validation/' + lot + '.json').forEach(x => { const v = SC.get(x.theme + '|' + x.date) || (SD.get(x.theme) || []).find(w => [x.equipe1, x.equipe2].some(e => norm(w.m).includes(norm(e).slice(0, 5)))); if (!v) return;
  const ok = norm(v.m).includes(norm(x.equipe1).slice(0, 5)) || norm(v.m).includes(norm(x.equipe2).slice(0, 5)); (ok ? justes : faux).push({ lot, x, v }); });
console.log('\n4. Archive de la page : scores affichés ' + (faux.length + justes.length) + ', dont pris sur un autre match : ' + faux.length);
faux.forEach(o => console.log('  ' + o.lot + ' ' + o.x.date + ' ' + o.x.equipe1 + ' – ' + o.x.equipe2 + ' (' + o.x.theme + ') affiche ' + o.v.sc + ', qui est le score de ' + o.v.m));
