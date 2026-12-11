/* koun — image du thème à télécharger (page MILLIONS, onglet ARCHIVE).
   Demande du propriétaire (2026-12-11) : « Crée le bouton de téléchargement du thème image du thème va avec les score saisie. Propose moi des
   exemples image pour voir lequel prend. »
   Dessine sur un canvas le match (championnat, date, équipes), le score saisi (avec penalty et rouge s'ils sont saisis) et le thème : les 16 maisons
   calculées par le moteur Koun (KOUN4) à partir des 4 mères, R1 et R7, la validation FI-5 et le verdict du moteur. Ce module ne contient aucune règle.
   Styles : A « pyramide » (comme la fenêtre THÈME), B « grille » (les 16 maisons en 4 × 4), C « carte de match » (carré, le score en grand),
   D « fiche claire » (fond clair, à imprimer).
   KOUN_IMAGE.canvas(d, style) rend le canvas ; KOUN_IMAGE.png(d, style) son image PNG (data URL) ; KOUN_IMAGE.nomFichier(d) le nom du fichier.
   d = { meres: [4 numéros], equipe1, equipe2, champ, date (AAAA-MM-JJ), score ('2-1'), pen, rouge }. */
(function (root) {
  'use strict';
  var K = root.KOUN_NOYAU, M = root.KOUN4;
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var FONCTIONS = ['équipe', 'ressources', 'rythme', 'défense', 'attaque', 'incidents'];
  var SOMBRE = { fond: ['#123451', '#03101c', '#01050b'], tx: '#eaf8ff', mu: '#8ea9b8', ac: '#56ddff', vert: '#20f39c', jaune: '#ffd52b', r1: '#6b8ff0', r7: '#e06666',
    tuile: 'rgba(10,36,56,.92)', bord: '#164967', point: '#eaf8ff' };
  var CLAIR = { fond: ['#fbf8f1', '#fbf8f1', '#f3eee2'], tx: '#1d2a35', mu: '#5f6b75', ac: '#1d2a35', vert: '#1e8a4c', jaune: '#a06a00', r1: '#2f5bd3', r7: '#c0392b',
    tuile: '#ffffff', bord: '#b9b2a2', point: '#1d2a35' };
  var POLICE = 'Inter, Roboto, Arial, sans-serif', SERIF = 'Georgia, "Times New Roman", serif';
  var STYLES = [
    { id: 'A', nom: 'Pyramide', l: 1080, h: 1350 },
    { id: 'B', nom: 'Grille', l: 1080, h: 1350 },
    { id: 'C', nom: 'Carte de match', l: 1080, h: 1080 },
    { id: 'D', nom: 'Fiche claire', l: 1080, h: 1350 }
  ];

  function fonction(h) { return h <= 12 ? FONCTIONS[(h - 1) % 6] + ' ' + (h <= 6 ? '1' : '2') : h <= 14 ? 'témoin' : h === 15 ? 'juge' : 'juge final'; }
  function jourDe(date) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date || ''); if (!m) return null;
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12)); return isNaN(d.getTime()) ? null : d.getUTCDay();
  }
  function dateFr(date) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date || ''); if (!m) return date || ''; var j = jourDe(date); return (j === null ? '' : JOURS[j] + ' ') + m[3] + '/' + m[2] + '/' + m[1]; }
  function scoreDe(d) { var m = /^\s*(\d+)\s*[-–:]\s*(\d+)\s*$/.exec(d.score || ''); return m ? [m[1], m[2]] : null; }

  // ce que le moteur dit du thème (rien n'est recalculé ici)
  function lecture(d) {
    var L = M.lire(d.meres), V = M.verdict(L).decision, j = jourDe(d.date), F = M.fiabilite(L, j === null ? undefined : j);
    var e1 = d.equipe1 || 'Équipe 1', e2 = d.equipe2 || 'Équipe 2';
    var q = [V.force === 'nette' ? 'nette' : null, V.appuyee ? 'appuyée' : null, V.assuree ? 'assurée' : null].filter(Boolean);
    return { L: L, b: L.theme.bases, R1: L.R1, R7: L.R7, res: V.resultat, e1: e1, e2: e2, valide: !!F.valide,
      verdict: V.resultat === 'N' ? 'égalité' : 'victoire de ' + (V.resultat === '1' ? e1 : e2) + (q.length ? ' (' + q.join(', ') + ')' : ''),
      meres: d.meres.map(function (n) { return K.nom(n); }) };
  }

  // ---------- outils de dessin ----------
  function chemin(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function boite(c, x, y, w, h, r, fond, bord, ep) { chemin(c, x, y, w, h, r); if (fond) { c.fillStyle = fond; c.fill(); } if (bord) { c.lineWidth = ep || 2; c.strokeStyle = bord; c.stroke(); } }
  function police(c, taille, poids, fam) { c.font = (poids || 400) + ' ' + Math.round(taille) + 'px ' + (fam || POLICE); }
  function ecrire(c, t, x, y, o) { // o = { taille, couleur, align, poids, fam, max (largeur), base }
    var taille = o.taille; police(c, taille, o.poids, o.fam);
    if (o.max) while (taille > 12 && c.measureText(t).width > o.max) { taille -= 1; police(c, taille, o.poids, o.fam); }
    c.fillStyle = o.couleur; c.textAlign = o.align || 'left'; c.textBaseline = o.base || 'alphabetic'; c.fillText(t, x, y); return taille;
  }
  function disque(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, 2 * Math.PI); c.fill(); }
  // la figure : Feu, Air, Eau, Terre de haut en bas ; un point = niveau actif, deux points = niveau passif
  function points(c, f, cx, y, r, pas, couleur) {
    var n = K.niveaux(f); c.fillStyle = couleur;
    for (var i = 0; i < 4; i++) { var yy = y + i * pas; if (n[i] === 1) disque(c, cx, yy, r); else { disque(c, cx - r * 1.9, yy, r); disque(c, cx + r * 1.9, yy, r); } }
  }
  function fond(c, l, h, P) {
    if (P === CLAIR) { c.fillStyle = P.fond[0]; c.fillRect(0, 0, l, h); return; }
    var g = c.createRadialGradient(l / 2, -0.2 * h, 0, l / 2, -0.2 * h, 1.3 * h); g.addColorStop(0, P.fond[0]); g.addColorStop(0.35, P.fond[1]); g.addColorStop(1, P.fond[2]);
    c.fillStyle = g; c.fillRect(0, 0, l, h);
  }
  function pole(T, h) { return h === T.R1.maison ? 'R1' : h === T.R7.maison ? 'R7' : null; }

  // une maison : son numéro, la figure de base (points et nom), R1 / R7 entourés
  function maison(c, T, h, x, y, w, ht, P, o) {
    o = o || {}; var p = pole(T, h), coul = p === 'R1' ? P.r1 : p === 'R7' ? P.r7 : null, f = T.b[h];
    boite(c, x, y, w, ht, o.rayon === undefined ? 14 : o.rayon, P.tuile, coul || P.bord, coul ? 4 : 1.5);
    ecrire(c, 'M' + h, x + 10, y + 24, { taille: 20, couleur: P.mu, poids: 700, fam: o.fam });
    if (p) { boite(c, x + w - 46, y + 7, 38, 24, 7, coul, null); ecrire(c, p, x + w - 27, y + 25, { taille: 16, couleur: '#ffffff', poids: 800, align: 'center', fam: o.fam }); }
    var r = o.r || 8, pas = o.pas || 26, gy = y + (o.gy || 48);
    points(c, f, x + w / 2, gy, r, pas, coul || P.point);
    ecrire(c, K.nom(f), x + w / 2, y + ht - 14, { taille: o.tNom || 17, couleur: coul || P.tx, poids: 600, align: 'center', max: w - 10, fam: o.fam });
  }

  // l'en-tête commun : championnat et date, les deux équipes, le score saisi, penalty et rouge
  function entete(c, d, T, l, P, fam, dy) {
    dy = dy || 0;
    ecrire(c, [d.champ, dateFr(d.date)].filter(Boolean).join(' · '), l / 2, 62 + dy, { taille: 28, couleur: P.mu, align: 'center', poids: 600, max: l - 80, fam: fam });
    var sc = scoreDe(d), xs = l / 2, y = 170 + dy;
    ecrire(c, sc ? sc[0] + ' – ' + sc[1] : '– : –', xs, y, { taille: 104, couleur: P.tx, align: 'center', poids: 800, fam: fam });
    ecrire(c, T.e1, xs - 160, y - 28, { taille: 44, couleur: P.tx, align: 'right', poids: 700, max: l / 2 - 200 - dy, fam: fam });
    ecrire(c, T.e2, xs + 160, y - 28, { taille: 44, couleur: P.tx, align: 'left', poids: 700, max: l / 2 - 200 - dy, fam: fam });
    ecrire(c, 'R1 · domicile', xs - 160, y + 10, { taille: 22, couleur: P.r1, align: 'right', poids: 700, fam: fam });
    ecrire(c, 'R7 · extérieur', xs + 160, y + 10, { taille: 22, couleur: P.r7, align: 'left', poids: 700, fam: fam });
    var inc = [d.pen && d.pen !== '?' ? 'penalty : ' + d.pen : null, d.rouge && d.rouge !== '?' ? 'rouge : ' + d.rouge : null].filter(Boolean);
    ecrire(c, sc ? (inc.length ? 'Score saisi · ' + inc.join(' · ') : 'Score saisi') : 'Score non saisi', xs, y + 52, { taille: 22, couleur: sc ? P.ac : P.jaune, align: 'center', poids: 600, fam: fam });
  }
  // le pied commun : verdict du moteur, validation FI-5, les 4 mères
  function pied(c, T, l, h, P, fam) {
    var y = h - 96;
    c.strokeStyle = P.bord; c.lineWidth = 1.5; c.beginPath(); c.moveTo(40, y - 40); c.lineTo(l - 40, y - 40); c.stroke();
    ecrire(c, 'Verdict Koun : ' + (T.res === 'N' ? 'N' : T.res) + ' · ' + T.verdict, 40, y, { taille: 28, couleur: P.tx, poids: 700, max: l - 80, fam: fam });
    ecrire(c, T.valide ? '✓ thème validé (FI-5)' : '✗ thème non validé (FI-5)', 40, y + 40, { taille: 22, couleur: T.valide ? P.vert : P.jaune, poids: 700, fam: fam });
    ecrire(c, 'Mères : ' + T.meres.join(' · '), l - 40, y + 40, { taille: 20, couleur: P.mu, align: 'right', max: l - 420, fam: fam });
    ecrire(c, 'MILLIONS · moteur Koun', l - 40, h - 22, { taille: 18, couleur: P.mu, align: 'right', poids: 600, fam: fam });
  }

  // ---------- les quatre styles ----------
  var RANGS = [[8, 7, 6, 5, 4, 3, 2, 1], [12, 11, 10, 9], [14, 13], [15], [16]];
  function pyramide(c, d, T, l, h) { // A
    var P = SOMBRE, w = 116, g = 10, ht = 168, x0 = (l - (8 * w + 7 * g)) / 2, y0 = 268, gy = 14, X = {};
    fond(c, l, h, P); entete(c, d, T, l, P);
    RANGS[0].forEach(function (hh, i) { X[hh] = x0 + i * (w + g) + w / 2; });
    [[12, 8, 7], [11, 6, 5], [10, 4, 3], [9, 2, 1], [14, 12, 11], [13, 10, 9], [15, 14, 13]].forEach(function (t) { X[t[0]] = (X[t[1]] + X[t[2]]) / 2; });
    X[16] = X[15];
    RANGS.forEach(function (rang, k) { rang.forEach(function (hh) { maison(c, T, hh, X[hh] - w / 2, y0 + k * (ht + gy), w, ht, P); }); });
    pied(c, T, l, h, P);
  }
  function grille(c, d, T, l, h) { // B
    var P = SOMBRE, g = 14, w = (l - 80 - 3 * g) / 4, ht = 220, y0 = 268;
    fond(c, l, h, P); entete(c, d, T, l, P);
    for (var hh = 1; hh <= 16; hh++) {
      var i = (hh - 1) % 4, k = Math.floor((hh - 1) / 4), x = 40 + i * (w + g), y = y0 + k * (ht + g), p = pole(T, hh), coul = p === 'R1' ? P.r1 : p === 'R7' ? P.r7 : null;
      boite(c, x, y, w, ht, 16, P.tuile, coul || P.bord, coul ? 4 : 1.5);
      ecrire(c, 'M' + hh, x + 14, y + 32, { taille: 26, couleur: P.tx, poids: 800 });
      ecrire(c, fonction(hh), x + 14, y + 58, { taille: 18, couleur: P.mu, poids: 600, max: w - 70 });
      if (p) { boite(c, x + w - 56, y + 12, 44, 28, 8, coul, null); ecrire(c, p, x + w - 34, y + 33, { taille: 18, couleur: '#ffffff', poids: 800, align: 'center' }); }
      points(c, T.b[hh], x + w / 2, y + 88, 9, 25, coul || P.point);
      ecrire(c, K.nom(T.b[hh]), x + w / 2, y + ht - 14, { taille: 20, couleur: coul || P.tx, poids: 600, align: 'center', max: w - 16 });
    }
    pied(c, T, l, h, P);
  }
  function initiales(n) { var m = String(n || '?').replace(/[^A-Za-zÀ-ÿ0-9 ]/g, ' ').split(/\s+/).filter(Boolean); return (m.length > 1 ? m[0][0] + m[1][0] : (m[0] || '?').slice(0, 2)).toUpperCase(); }
  function carte(c, d, T, l, h) { // C
    var P = SOMBRE, sc = scoreDe(d), yb = 300;
    fond(c, l, h, P);
    ecrire(c, [d.champ, dateFr(d.date)].filter(Boolean).join(' · '), l / 2, 70, { taille: 30, couleur: P.mu, align: 'center', poids: 600, max: l - 80 });
    [[T.e1, 250, P.r1, 'R1 · domicile', d.logo1], [T.e2, l - 250, P.r7, 'R7 · extérieur', d.logo2]].forEach(function (e) {
      c.fillStyle = 'rgba(10,36,56,.95)'; c.beginPath(); c.arc(e[1], yb - 60, 110, 0, 2 * Math.PI); c.fill(); c.lineWidth = 6; c.strokeStyle = e[2]; c.stroke();
      if (e[4]) { c.save(); c.beginPath(); c.arc(e[1], yb - 60, 100, 0, 2 * Math.PI); c.clip(); c.drawImage(e[4], e[1] - 80, yb - 140, 160, 160); c.restore(); }
      else ecrire(c, initiales(e[0]), e[1], yb - 30, { taille: 84, couleur: e[2], align: 'center', poids: 800 });
      ecrire(c, e[0], e[1], yb + 100, { taille: 40, couleur: P.tx, align: 'center', poids: 700, max: 380 });
      ecrire(c, e[3], e[1], yb + 136, { taille: 22, couleur: e[2], align: 'center', poids: 700 });
    });
    ecrire(c, sc ? sc[0] + ' – ' + sc[1] : '– : –', l / 2, yb - 20, { taille: 132, couleur: P.tx, align: 'center', poids: 800 });
    var inc = [d.pen && d.pen !== '?' ? 'penalty : ' + d.pen : null, d.rouge && d.rouge !== '?' ? 'rouge : ' + d.rouge : null].filter(Boolean);
    ecrire(c, sc ? 'score saisi' : 'score non saisi', l / 2, yb + 30, { taille: 24, couleur: sc ? P.ac : P.jaune, align: 'center', poids: 600 });
    if (inc.length) ecrire(c, inc.join(' · '), l / 2, yb + 62, { taille: 22, couleur: P.mu, align: 'center' });
    // le thème : les 4 mères, puis R1 et R7
    var y = 500, w = 150, ht = 200, g = 16, x0 = 40;
    ecrire(c, 'LE THÈME', x0, y - 16, { taille: 22, couleur: P.ac, poids: 800 });
    [1, 2, 3, 4].forEach(function (hh, i) { maison(c, T, hh, x0 + i * (w + g), y, w, ht, P, { r: 11, pas: 30, gy: 58, tNom: 19 }); });
    var xr = x0 + 4 * (w + g) + 24, wr = (l - 40 - xr - g) / 2;
    [['R1', T.R1, P.r1, T.e1], ['R7', T.R7, P.r7, T.e2]].forEach(function (p, i) {
      var x = xr + i * (wr + g); boite(c, x, y, wr, ht, 14, P.tuile, p[2], 4);
      ecrire(c, p[0] + ' · M' + p[1].maison, x + wr / 2, y + 32, { taille: 24, couleur: p[2], poids: 800, align: 'center' });
      points(c, p[1].figure, x + wr / 2, y + 62, 11, 30, p[2]);
      ecrire(c, K.nom(p[1].figure), x + wr / 2, y + ht - 14, { taille: 19, couleur: P.tx, poids: 600, align: 'center', max: wr - 12 });
    });
    var y2 = y + ht + 46, h2 = 150;
    ecrire(c, 'TÉMOINS ET JUGES', x0, y2 - 16, { taille: 22, couleur: P.ac, poids: 800 });
    [13, 14, 15, 16].forEach(function (hh, i) { maison(c, T, hh, x0 + i * (w + g), y2, w, h2, P, { r: 8, pas: 21, gy: 44, tNom: 17 }); });
    ecrire(c, 'R1 = M' + T.R1.maison + ' · R7 = M' + T.R7.maison, xr + wr + g / 2, y2 + h2 / 2 + 10, { taille: 26, couleur: P.mu, align: 'center', poids: 700, max: 2 * wr });
    pied(c, T, l, h, P);
  }
  function fiche(c, d, T, l, h) { // D
    var P = CLAIR, w = 112, g = 14, ht = 150, x0 = (l - (8 * w + 7 * g)) / 2, y0 = 300, gy = 46, X = {}, Y = {};
    fond(c, l, h, P);
    c.strokeStyle = P.tx; c.lineWidth = 3; c.strokeRect(24, 24, l - 48, h - 48); c.lineWidth = 1; c.strokeRect(34, 34, l - 68, h - 68);
    entete(c, d, T, l, P, SERIF, 34);
    RANGS[0].forEach(function (hh, i) { X[hh] = x0 + i * (w + g) + w / 2; });
    [[12, 8, 7], [11, 6, 5], [10, 4, 3], [9, 2, 1], [14, 12, 11], [13, 10, 9], [15, 14, 13]].forEach(function (t) { X[t[0]] = (X[t[1]] + X[t[2]]) / 2; });
    X[16] = X[15] + 2 * (w + g);
    RANGS.slice(0, 4).forEach(function (rang, k) { rang.forEach(function (hh) { Y[hh] = y0 + k * (ht + gy); }); }); Y[16] = Y[15];
    // les traits de filiation : chaque maison naît des deux maisons au-dessus ; M16 = M15 + M1
    c.strokeStyle = P.bord; c.lineWidth = 2;
    [[12, 8, 7], [11, 6, 5], [10, 4, 3], [9, 2, 1], [14, 12, 11], [13, 10, 9], [15, 14, 13]].forEach(function (t) {
      [t[1], t[2]].forEach(function (pa) { c.beginPath(); c.moveTo(X[pa], Y[pa] + ht); c.lineTo(X[t[0]], Y[t[0]]); c.stroke(); }); });
    c.setLineDash([8, 8]); c.beginPath(); c.moveTo(X[15] + w / 2, Y[15] + ht / 2); c.lineTo(X[16] - w / 2, Y[16] + ht / 2); c.stroke(); c.setLineDash([]);
    for (var hh = 1; hh <= 16; hh++) maison(c, T, hh, X[hh] - w / 2, Y[hh], w, ht, P, { fam: SERIF, rayon: 4, r: 7, pas: 22, gy: 46, tNom: 16 });
    pied(c, T, l, h - 20, P, SERIF);
  }
  var DESSIN = { A: pyramide, B: grille, C: carte, D: fiche };

  function canvas(d, style) {
    var S = STYLES.filter(function (s) { return s.id === style; })[0] || STYLES[0], cv = root.document.createElement('canvas');
    cv.width = S.l; cv.height = S.h; DESSIN[S.id](cv.getContext('2d'), d, lecture(d), S.l, S.h); return cv;
  }
  function nomFichier(d) {
    var t = function (x) { return String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
    return ['koun-theme', d.date, t(d.equipe1), t(d.equipe2), scoreDe(d) ? scoreDe(d).join('-') : null].filter(Boolean).join('-') + '.png';
  }
  root.KOUN_IMAGE = { STYLES: STYLES, canvas: canvas, png: function (d, style) { return canvas(d, style).toDataURL('image/png'); }, nomFichier: nomFichier };
})(this);
