// BARCELONE : LES THÈMES DÉRIVÉS DE L'AXE ANGULAIRE, LEUR SUPERPOSITION ET LE PRINCIPAL (propriétaire, 2026-11-29 : « le thème Barcelone, fais les thèmes dérivés
// des axes angulaires des boucles de 2 et de 4, fais une superposition des thèmes et compare-le avec celui du principal »).
// Sabah – Barcelona 1-4, thème 10-3-3-14. Chaque thème dérivé a pour mères les figures de M1, M4, M7, M10 du précédent (le thème de vérification) ; la chaîne
// passe par 0 à 2 thèmes puis tourne en boucle (point fixe, boucle de 2 ou boucle de 4). Superposition = addition maison par maison (Populus neutre).
// Usage : node outils/barcelone_boucles.js [mères, ex. 10-3-3-14] [« nom du match »] → validation/BARCELONE-BOUCLES.html
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), M = require('../moteur4/moteur.js'), K = require('../moteur3/noyau.js'), N = K.nom, A = K.additionner;
const MERES = (process.argv[2] || '10-3-3-14').split('-').map(Number), MATCH = process.argv[3] || 'Sabah – Barcelona (1-4)';
const ver = m => { const b = K.construire(m).bases; return [b[1], b[4], b[7], b[10]]; };
const somme = ms => [0, 1, 2, 3].map(i => ms.map(m => m[i]).reduce(A));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// ── la chaîne : thèmes avant la boucle, puis la boucle
const ch = [], vu = new Map(); let x = MERES; while (!vu.has(x.join('-'))) { vu.set(x.join('-'), ch.length); ch.push(x); x = ver(x); }
const debut = vu.get(x.join('-')), avant = ch.slice(1, debut), boucle = ch.slice(debut), Lp = M.lire(MERES), h1 = Lp.R1.maison, h7 = Lp.R7.maison;
const T = [{ id: 'P', nom: 'Principal', m: MERES }];
avant.forEach((m, i) => T.push({ id: 'V' + (i + 1), nom: 'Dérivé ' + (i + 1), m }));
boucle.forEach((m, i) => T.push({ id: 'B' + (i + 1), nom: 'Boucle ' + (i + 1), m, boucle: true }));
const sB = somme(boucle), sD = somme(ch.slice(1));
T.push({ id: 'ΣB', nom: 'Boucle superposée', m: sB, sup: true }, { id: 'ΣD', nom: 'Tous les dérivés superposés', m: sD, sup: true });
T.forEach(t => { const L = M.lire(t.m), V = M.verdict(L); t.b = L.theme.bases; t.r = L.theme.resultantes; t.v = V.decision.resultat; t.type = V.decision.type; });
const P = T[0], res = r => r === '1' ? 'R1' : r === '2' ? 'R7' : 'égalité';

// ── lois exactes, vérifiées sur les 65 536 thèmes
let n4 = 0, s4 = 0, n2 = 0, s2 = 0;
for (let a = 1; a <= 16; a++) for (let b = 1; b <= 16; b++) for (let c = 1; c <= 16; c++) for (let d = 1; d <= 16; d++) { const c0 = [], v0 = new Map(); let y = [a, b, c, d];
  while (!v0.has(y.join('-'))) { v0.set(y.join('-'), c0.length); c0.push(y); y = ver(y); } const cy = c0.slice(v0.get(y.join('-')));
  if (cy.length === 4) { n4++; if (somme(cy).every(f => f === 16)) s4++; } if (cy.length === 2) { n2++; const s = somme(cy); if (s[0] === 16 && s[2] === 16 && s[1] === s[3]) s2++; } }

// ── comparaison avec le principal
const memes = t => [...Array(16)].map((_, i) => i + 1).filter(h => t.b[h] === P.b[h]);
const fig = f => { const n = K.niveaux(f); return '<span class="fg" title="' + esc(N(f)) + '">' + n.map(v => '<i>' + (v === 2 ? '<b></b><b></b>' : '<b></b>') + '</i>').join('') + '</span>'; };
const stab = h => boucle.every(m => K.construire(m).bases[h] === K.construire(boucle[0]).bases[h]);
let h = '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Barcelone — boucles</title><style>'
  + ':root{--bg:#fbf7f0;--fg:#2b2118;--mu:#7a6a5a;--ac:#8a4b12;--ln:#e6dccd;--ok:#1f7a3a;--okb:#e3f4e8;--p1:#2457c5;--p7:#c5302b;--card:#fff}'
  + '@media (prefers-color-scheme:dark){:root{--bg:#1b1612;--fg:#f2e9dc;--mu:#b3a493;--ac:#e0a35a;--ln:#3a3029;--ok:#6fd08c;--okb:#1f3326;--p1:#7ea2ff;--p7:#ff7d77;--card:#241d17}}'
  + 'body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.45 system-ui,sans-serif}main{max-width:980px;margin:0 auto;padding:16px}h1{font-size:20px;color:var(--ac);margin:4px 0 6px}h2{font-size:16px;margin:22px 0 8px;color:var(--ac)}'
  + '.s{color:var(--mu);font-size:13px}.ch{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:8px 0}.ch span{border:1px solid var(--ln);border-radius:8px;padding:3px 8px;background:var(--card);font-size:13px}.ch .lp{border-color:var(--ac)}'
  + '.fait{background:var(--card);border:1px solid var(--ln);border-left:4px solid var(--ac);border-radius:8px;padding:10px 12px;margin:8px 0}'
  + '.m{background:var(--card);border:1px solid var(--ln);border-radius:10px;padding:8px 10px;margin:8px 0}.m.p1{border-left:4px solid var(--p1)}.m.p7{border-left:4px solid var(--p7)}.m h3{margin:0 0 6px;font-size:14px}'
  + '.row{display:flex;flex-wrap:wrap;gap:6px}.c{width:72px;text-align:center;border:1px solid var(--ln);border-radius:8px;padding:4px 2px;font-size:11px}.c .t{color:var(--mu)}.c.eq{background:var(--okb);border-color:var(--ok)}.c.sup{border-style:dashed}'
  + '.fg{display:inline-flex;flex-direction:column;gap:3px;margin:4px 0 2px}.fg i{display:flex;justify-content:center;gap:6px;font-style:normal}.fg b{width:7px;height:7px;border-radius:50%;background:var(--fg)}'
  + 'table{border-collapse:collapse;width:100%;font-size:13px}td,th{border-bottom:1px solid var(--ln);padding:5px 6px;text-align:left}th{color:var(--mu);font-weight:600}.v1{color:var(--p1)}.v7{color:var(--p7)}</style></head><body><main>';
h += '<h1>' + esc(MATCH) + ' : les thèmes dérivés et leur superposition</h1><p class="s">Thème ' + MERES.join('-') + ' · R1 en M' + h1 + ' (' + esc(N(Lp.R1.figure)) + '), R7 en M' + h7 + ' (' + esc(N(Lp.R7.figure)) + '). Chaque thème dérivé prend pour mères les figures de M1, M4, M7 et M10 du précédent (l\'axe angulaire). Superposer = additionner maison par maison (Populus est neutre).</p>';
h += '<div class="ch">' + T.filter(t => !t.sup).map(t => '<span class="' + (t.boucle ? 'lp' : '') + '"><b>' + t.id + '</b> ' + t.m.join('-') + '</span>').join('→') + '→<span class="lp"><b>B1</b> (la boucle recommence)</span></div>';
h += '<p class="s">La chaîne passe par ' + avant.length + ' thème' + (avant.length > 1 ? 's' : '') + ' dérivé' + (avant.length > 1 ? 's' : '') + ', puis tourne en boucle de ' + boucle.length + '.</p>';
h += '<h2>Ce que montre la superposition</h2>';
h += '<div class="fait"><b>La boucle de ' + boucle.length + ' s\'annule' + (sB.every(f => f === 16) ? '' : ' pas') + '.</b> Superposés, ses ' + boucle.length + ' thèmes donnent ' + (sB.every(f => f === 16) ? '<b>Populus dans les 16 maisons</b>, en base comme en résultante. Posée sur le principal, la boucle le rend tel quel. C\'est une loi : vrai pour les ' + s4 + ' thèmes sur ' + n4 + ' dont la chaîne finit en boucle de 4 (une boucle de 2 superposée donne les mères Populus, z, Populus, z : ' + s2 + ' sur ' + n2 + ').' : 'le thème ' + sB.join('-') + '.') + '</div>';
const mD = memes(T.find(t => t.id === 'ΣD'));
h += '<div class="fait"><b>Tous les dérivés superposés = les ' + avant.length + ' thèmes d\'avant la boucle superposés</b> (la boucle s\'annule) : mères ' + sD.join('-') + '. Avec le principal, ' + (mD.length ? 'il partage ' + mD.map(x => 'M' + x + ' (' + esc(N(P.b[x])) + ')').join(', ') : 'il ne partage aucune maison') + '.</div>';
const f7 = boucle.map(m => K.construire(m).bases[h7]), f1 = boucle.map(m => K.construire(m).bases[h1]);
h += '<div class="fait"><b>Les pôles gardent leurs maisons dans tous les thèmes</b> (la chaîne garde la première mère) : R1 en M' + h1 + ', R7 en M' + h7 + '. Dans la boucle, R7 porte ' + (stab(h7) ? '<b>toujours ' + esc(N(f7[0])) + '</b>' + (f7[0] === h7 ? ', chez lui (M' + h7 + ' est sa maison)' : '') : f7.map(N).join(', ')) + ' ; R1 porte ' + (stab(h1) ? 'toujours ' + esc(N(f1[0])) : 'une figure différente à chaque thème : ' + f1.map(N).join(', ')) + '. Score réel : 1-4, victoire de R7.</div>';
h += '<h2>Maison par maison</h2><p class="s">En vert : la même figure que le principal dans cette maison. En pointillé : les superpositions.</p>';
for (let m = 1; m <= 16; m++) { const pole = m === h1 ? ' p1' : m === h7 ? ' p7' : '';
  h += '<div class="m' + pole + '"><h3>M' + m + (m === h1 ? ' · R1' : m === h7 ? ' · R7' : '') + ' <span class="s">principal : ' + esc(N(P.b[m])) + '</span></h3><div class="row">'
    + T.map(t => '<div class="c' + (t.id !== 'P' && t.b[m] === P.b[m] ? ' eq' : '') + (t.sup ? ' sup' : '') + '"><div class="t">' + t.id + '</div>' + fig(t.b[m]) + '<div>' + esc(N(t.b[m])) + '</div></div>').join('') + '</div></div>'; }
h += '<h2>Chaque thème face au principal</h2><table><tr><th>Thème</th><th>Mères</th><th>Mêmes figures que le principal</th><th>Verdict du moteur</th></tr>'
  + T.map(t => '<tr><td><b>' + t.id + '</b> ' + esc(t.nom) + '</td><td>' + t.m.join('-') + '</td><td>' + (t.id === 'P' ? '—' : (memes(t).map(x => 'M' + x).join(' ') || 'aucune') + ' (' + memes(t).length + ')') + '</td><td class="' + (t.v === '1' ? 'v1' : t.v === '2' ? 'v7' : '') + '">' + res(t.v) + (t.type ? ' (' + esc(t.type) + ')' : '') + '</td></tr>').join('') + '</table>';
// ── sur les matchs joués (S13 : seulement le passé) : le pôle dont la figure reste la même dans toute la boucle gagne-t-il plus souvent ?
{ const V = path.join(R, 'validation'), lire = f => JSON.parse(fs.readFileSync(path.join(V, f), 'utf8')), J = new Map();
  const aj = (t, sc) => { const k = t.join('-') + '|' + sc.join('-'); if (!J.has(k)) J.set(k, { t, sc }); };
  lire('scores-reels.json').forEach(x => aj(x.themes, x.score)); lire('themes-18.json').forEach(x => aj(x.themes, x.score.split('-').map(Number)));
  aj(lire('lot-2.json')[0].themes[0], lire('lot-2.json')[0].score.split('-').map(Number));
  fs.readdirSync(V).filter(f => /^resultats-.*\.json$/.test(f)).forEach(f => lire(f).matchs.forEach(x => aj(x.theme, x.score)));
  const D = [...J.values()].map(d => { const c0 = [], v0 = new Map(); let y = d.t; while (!v0.has(y.join('-'))) { v0.set(y.join('-'), c0.length); c0.push(y); y = ver(y); }
    const cy = c0.slice(v0.get(y.join('-'))).map(m => K.construire(m).bases), L = M.lire(d.t), a1 = L.R1.maison, a7 = L.R7.maison;
    return { n: cy.length, s1: cy.every(b => b[a1] === cy[0][a1]), s7: cy.every(b => b[a7] === cy[0][a7]), r: d.sc[0] > d.sc[1] ? '1' : d.sc[0] < d.sc[1] ? '2' : 'N' }; });
  const w = (g, r) => g.filter(d => d.r === r).length, pc = (a, n) => n ? Math.round(100 * a / n) + ' %' : '—';
  h += '<h2>Sur les matchs joués</h2><p>Barcelone gagne avec le pôle qui reste le même dans toute la boucle (Populus chez lui en M16). Est-ce une règle ? Sur les ' + D.length + ' matchs joués (R1 gagne ' + pc(w(D, '1'), D.length) + ' des matchs, R7 ' + pc(w(D, '2'), D.length) + ') :</p><table><tr><th>Boucle</th><th>Seul R7 reste le même</th><th>Seul R1 reste le même</th></tr>';
  for (const n of [4, 2]) { const g = D.filter(d => d.n === n), a = g.filter(d => d.s7 && !d.s1), b = g.filter(d => d.s1 && !d.s7);
    h += '<tr><td>de ' + n + ' (' + g.length + ' matchs)</td><td>' + a.length + ' matchs : R7 gagne ' + w(a, '2') + ' (' + pc(w(a, '2'), a.length) + '), R1 ' + w(a, '1') + ', nuls ' + w(a, 'N') + '</td><td>' + b.length + ' matchs : R1 gagne ' + w(b, '1') + ' (' + pc(w(b, '1'), b.length) + '), R7 ' + w(b, '2') + ', nuls ' + w(b, 'N') + '</td></tr>'; }
  h += '</table><p class="s">Dans la boucle de 4, le pôle qui reste le même gagne un peu plus souvent que d\'habitude ; dans la boucle de 2, non. C\'est une tendance faible, pas une règle.</p>'; }
h += '<p class="s">Outil : outils/barcelone_boucles.js · ' + new Date().toISOString().slice(0, 10) + '</p></main></body></html>';
fs.writeFileSync(path.join(R, 'validation/BARCELONE-BOUCLES.html'), h);
console.log('chaîne : ' + T.filter(t => !t.sup).map(t => t.id + ' ' + t.m.join('-')).join(' → ') + ' · boucle de ' + boucle.length + ' · superposition de la boucle : ' + sB.join('-') + ' · des dérivés : ' + sD.join('-') + ' · lois ' + s4 + '/' + n4 + ', ' + s2 + '/' + n2);
