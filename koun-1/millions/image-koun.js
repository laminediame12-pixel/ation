/* koun — image du thème à télécharger (page MILLIONS, onglet ARCHIVE KOUN : bouton « ⬇ IMAGE » de chaque match).
   Demande du propriétaire (2026-12-11) : « Crée le bouton de téléchargement du thème image du thème va avec les score saisie. Propose moi des
   exemples image pour voir lequel prend. » Choix du propriétaire, même jour, parmi quatre exemples (pyramide, grille, carte de match, fiche claire :
   commit 5ee90d3) : « Prend cela mais la couleur du fond change avec cela du premier image » — la fiche, sur le fond sombre de la pyramide.
   L'image (PNG, 1080 × 1350) : le championnat et la date, les deux équipes (R1 à domicile, R7 à l'extérieur), le score saisi avec penalty et rouge
   s'ils sont saisis (sinon le score de l'archive), les 16 maisons calculées par le moteur Koun (KOUN4) à partir des 4 mères, reliées par leurs traits
   de filiation (M16 = M15 + M1, à côté de M15), R1 et R7 entourés, le verdict du moteur avec ses qualificatifs et la validation FI-5 pour le jour du
   match. Ce module ne contient aucune règle : tout vient du moteur (KOUN4.lire, KOUN4.verdict, KOUN4.fiabilite), comme dans millions/pont-koun.js.
   KOUN_IMAGE.canvas(d) rend le canvas ; KOUN_IMAGE.png(d) son image (data URL) ; KOUN_IMAGE.nomFichier(d) le nom du fichier ; KOUN_IMAGE.lecture(d)
   ce que le moteur dit du thème (pour les contrôles).
   d = { meres: [4 numéros], equipe1, equipe2, champ, date (AAAA-MM-JJ), score ('2-1'), pen, rouge, source ('saisi' ou 'archive') }. */
(function (root) {
  'use strict';
  var K, M; // KOUN_NOYAU et KOUN4, lus au moment du dessin
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  // le fond sombre de la page (dégradé de la pyramide), textes clairs ; R1 en bleu, R7 en rouge
  var P = { fond: ['#123451', '#03101c', '#01050b'], tx: '#eaf8ff', mu: '#8ea9b8', ac: '#56ddff', vert: '#20f39c', jaune: '#ffd52b', r1: '#6b8ff0', r7: '#e06666',
    tuile: 'rgba(10,36,56,.92)', bord: '#2a5a78', point: '#eaf8ff', cadre: 'rgba(234,248,255,.55)', cadre2: 'rgba(234,248,255,.28)', trait: 'rgba(120,204,232,.45)' };
  var FAM = 'Georgia, "Times New Roman", serif', LARGEUR = 1080, HAUTEUR = 1350;
  // filiation : chaque maison naît des deux maisons au-dessus d'elle (M9 = M1 + M2 … M15 = M13 + M14) ; M16 = M15 + M1
  var RANG1 = [8, 7, 6, 5, 4, 3, 2, 1], RANGS = [RANG1, [12, 11, 10, 9], [14, 13], [15]];
  var FILLES = [[12, 8, 7], [11, 6, 5], [10, 4, 3], [9, 2, 1], [14, 12, 11], [13, 10, 9], [15, 14, 13]];

  function jourDe(date) { // comme millions/pont-koun.js : lu en GMT
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date || ''); if (!m) return null;
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12)); return isNaN(d.getTime()) ? null : d.getUTCDay();
  }
  function dateFr(date) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date || ''); if (!m) return date || ''; var j = jourDe(date); return (j === null ? '' : JOURS[j] + ' ') + m[3] + '/' + m[2] + '/' + m[1]; }
  function scoreDe(d) { var m = /^\s*(\d+)\s*[-–:]\s*(\d+)\s*$/.exec(d.score || ''); return m ? [m[1], m[2]] : null; }
  function incidents(d) { return [d.pen && d.pen !== '?' ? 'penalty : ' + d.pen : null, d.rouge && d.rouge !== '?' ? 'rouge : ' + d.rouge : null].filter(Boolean); }

  // ce que le moteur dit du thème (rien n'est recalculé ici)
  function lecture(d) {
    K = root.KOUN_NOYAU; M = root.KOUN4;
    if (!K || !M) throw new Error('moteur Koun absent de la page');
    var L = M.lire(d.meres), V = M.verdict(L).decision, j = jourDe(d.date), F = M.fiabilite(L, j === null ? undefined : j);
    var e1 = d.equipe1 || 'Équipe 1', e2 = d.equipe2 || 'Équipe 2';
    var q = [V.force === 'nette' ? 'nette' : null, V.appuyee ? 'appuyée' : null, V.assuree ? 'assurée' : null].filter(Boolean);
    return { b: L.theme.bases, R1: L.R1, R7: L.R7, res: V.resultat, e1: e1, e2: e2, valide: !!F.valide,
      verdict: V.resultat === 'N' ? 'égalité' : 'victoire de ' + (V.resultat === '1' ? e1 : e2) + (q.length ? ' (' + q.join(', ') + ')' : ''),
      meres: d.meres.map(function (n) { return K.nom(n); }) };
  }

  // ---------- outils de dessin ----------
  function chemin(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function boite(c, x, y, w, h, r, fond, bord, ep) { chemin(c, x, y, w, h, r); if (fond) { c.fillStyle = fond; c.fill(); } if (bord) { c.lineWidth = ep || 2; c.strokeStyle = bord; c.stroke(); } }
  function police(c, taille, poids) { c.font = (poids || 400) + ' ' + Math.round(taille) + 'px ' + FAM; }
  function ecrire(c, t, x, y, o) { // o = { taille, couleur, align, poids, max (largeur) }
    var taille = o.taille; police(c, taille, o.poids);
    if (o.max) while (taille > 12 && c.measureText(t).width > o.max) { taille -= 1; police(c, taille, o.poids); }
    c.fillStyle = o.couleur; c.textAlign = o.align || 'left'; c.textBaseline = 'alphabetic'; c.fillText(t, x, y); return taille;
  }
  function disque(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, 2 * Math.PI); c.fill(); }
  // la figure : Feu, Air, Eau, Terre de haut en bas ; un point = niveau actif, deux points = niveau passif
  function points(c, f, cx, y, r, pas, couleur) {
    var n = K.niveaux(f); c.fillStyle = couleur;
    for (var i = 0; i < 4; i++) { var yy = y + i * pas; if (n[i] === 1) disque(c, cx, yy, r); else { disque(c, cx - r * 1.9, yy, r); disque(c, cx + r * 1.9, yy, r); } }
  }
  function fond(c, l, h) {
    var g = c.createRadialGradient(l / 2, -0.2 * h, 0, l / 2, -0.2 * h, 1.3 * h); g.addColorStop(0, P.fond[0]); g.addColorStop(0.35, P.fond[1]); g.addColorStop(1, P.fond[2]);
    c.fillStyle = g; c.fillRect(0, 0, l, h);
  }
  function pole(T, h) { return h === T.R1.maison ? 'R1' : h === T.R7.maison ? 'R7' : null; }

  // une maison : son numéro, la figure de base (points et nom), R1 / R7 entourés et nommés
  function maison(c, T, h, x, y, w, ht) {
    var p = pole(T, h), coul = p === 'R1' ? P.r1 : p === 'R7' ? P.r7 : null, f = T.b[h];
    boite(c, x, y, w, ht, 4, P.tuile, coul || P.bord, coul ? 4 : 1.5);
    ecrire(c, 'M' + h, x + 10, y + 24, { taille: 20, couleur: P.mu, poids: 700 });
    if (p) { boite(c, x + w - 46, y + 7, 38, 24, 7, coul, null); ecrire(c, p, x + w - 27, y + 25, { taille: 16, couleur: '#ffffff', poids: 800, align: 'center' }); }
    points(c, f, x + w / 2, y + 46, 7, 22, coul || P.point);
    ecrire(c, K.nom(f), x + w / 2, y + ht - 14, { taille: 16, couleur: coul || P.tx, poids: 600, align: 'center', max: w - 10 });
  }

  // l'en-tête : championnat et date, les deux équipes, le score saisi, penalty et rouge
  function entete(c, d, T, l) {
    var sc = scoreDe(d), xs = l / 2, y = 204, inc = incidents(d);
    ecrire(c, [d.champ, dateFr(d.date)].filter(Boolean).join(' · '), xs, 96, { taille: 28, couleur: P.mu, align: 'center', poids: 600, max: l - 120 });
    ecrire(c, sc ? sc[0] + ' – ' + sc[1] : '– : –', xs, y, { taille: 104, couleur: P.tx, align: 'center', poids: 800 });
    ecrire(c, T.e1, xs - 160, y - 28, { taille: 44, couleur: P.tx, align: 'right', poids: 700, max: l / 2 - 234 });
    ecrire(c, T.e2, xs + 160, y - 28, { taille: 44, couleur: P.tx, align: 'left', poids: 700, max: l / 2 - 234 });
    ecrire(c, 'R1 · domicile', xs - 160, y + 10, { taille: 22, couleur: P.r1, align: 'right', poids: 700 });
    ecrire(c, 'R7 · extérieur', xs + 160, y + 10, { taille: 22, couleur: P.r7, align: 'left', poids: 700 });
    var lab = !sc ? 'Score non saisi' : d.source === 'archive' ? 'Score de l’archive' : 'Score saisi';
    ecrire(c, sc && inc.length ? lab + ' · ' + inc.join(' · ') : lab, xs, y + 52, { taille: 22, couleur: sc ? P.ac : P.jaune, align: 'center', poids: 600, max: l - 120 });
  }
  // le pied : verdict du moteur, validation FI-5, les 4 mères
  function pied(c, T, l, h) {
    var y = h - 96;
    c.strokeStyle = P.bord; c.lineWidth = 1.5; c.beginPath(); c.moveTo(56, y - 40); c.lineTo(l - 56, y - 40); c.stroke();
    ecrire(c, 'Verdict Koun : ' + T.res + ' · ' + T.verdict, 56, y, { taille: 28, couleur: P.tx, poids: 700, max: l - 112 });
    ecrire(c, T.valide ? '✓ thème validé (FI-5)' : '✗ thème non validé (FI-5)', 56, y + 40, { taille: 22, couleur: T.valide ? P.vert : P.jaune, poids: 700 });
    ecrire(c, 'Mères : ' + T.meres.join(' · '), l - 56, y + 40, { taille: 20, couleur: P.mu, align: 'right', max: l - 436 });
    ecrire(c, 'MILLIONS · moteur Koun', l - 56, h - 26, { taille: 18, couleur: P.mu, align: 'right', poids: 600 });
  }

  // la fiche : double cadre, en-tête, les 16 maisons en pyramide reliées par leurs traits de filiation, pied
  function fiche(c, d, T, l, h) {
    var w = 112, g = 14, ht = 150, x0 = (l - (8 * w + 7 * g)) / 2, y0 = 350, gy = 46, X = {}, Y = {};
    fond(c, l, h);
    c.strokeStyle = P.cadre; c.lineWidth = 3; c.strokeRect(24, 24, l - 48, h - 48);
    c.strokeStyle = P.cadre2; c.lineWidth = 1; c.strokeRect(34, 34, l - 68, h - 68);
    entete(c, d, T, l);
    RANG1.forEach(function (hh, i) { X[hh] = x0 + i * (w + g) + w / 2; });
    FILLES.forEach(function (t) { X[t[0]] = (X[t[1]] + X[t[2]]) / 2; });
    X[16] = X[15] + 2 * (w + g);
    RANGS.forEach(function (rang, k) { rang.forEach(function (hh) { Y[hh] = y0 + k * (ht + gy); }); }); Y[16] = Y[15];
    c.strokeStyle = P.trait; c.lineWidth = 2;
    FILLES.forEach(function (t) { [t[1], t[2]].forEach(function (pa) { c.beginPath(); c.moveTo(X[pa], Y[pa] + ht); c.lineTo(X[t[0]], Y[t[0]]); c.stroke(); }); });
    c.setLineDash([8, 8]); c.beginPath(); c.moveTo(X[15] + w / 2, Y[15] + ht / 2); c.lineTo(X[16] - w / 2, Y[16] + ht / 2); c.stroke(); c.setLineDash([]);
    for (var hh = 1; hh <= 16; hh++) maison(c, T, hh, X[hh] - w / 2, Y[hh], w, ht);
    pied(c, T, l, h - 20);
  }

  function canvas(d) {
    var T = lecture(d), cv = root.document.createElement('canvas');
    cv.width = LARGEUR; cv.height = HAUTEUR; fiche(cv.getContext('2d'), d, T, LARGEUR, HAUTEUR); return cv;
  }
  function nomFichier(d) {
    var t = function (x) { return String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
    return ['koun-theme', d.date, t(d.equipe1), t(d.equipe2), scoreDe(d) ? scoreDe(d).join('-') : null].filter(Boolean).join('-') + '.png';
  }
  root.KOUN_IMAGE = { largeur: LARGEUR, hauteur: HAUTEUR, canvas: canvas, png: function (d) { return canvas(d).toDataURL('image/png'); }, nomFichier: nomFichier, lecture: lecture };
})(this);
