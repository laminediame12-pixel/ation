/* koun — surveillant (2026-11-28, demande du propriétaire : « il me faut un surveillant qui contrôle les erreurs, un algo de contrôle à l'intérieur du
   système ; je donne les instructions sur quoi il veillera »).
   Le surveillant est séparé du moteur : il ne calcule aucun verdict et ne corrige rien, il vérifie. Il suit le système étape par étape (ETAPES) ;
   chaque consigne est inscrite ici avec les mots du propriétaire, l'étape qu'elle surveille et son contrôle. Une consigne nouvelle s'ajoute à CONSIGNES.
   Il veille aussi sur ce que le moteur décide (propriétaire, 2026-11-28) : une victoire sans justification claire est une erreur (S14).
   Pour chaque consigne non respectée, il dit ce que le moteur ne respecte pas et LE POINT OÙ IL DÉRAPE (propriétaire, 2026-11-29) : l'étape du système et la
   règle ou la partie du moteur en cause (derapages, premier).
   États : ✔ respectée · ✖ erreur (le système contredit la consigne) · ⚠ à trancher (le moteur s'écarte de la consigne par un choix que le propriétaire
   n'a pas validé) · — sans objet (la consigne ne porte pas sur ce cas, ou se contrôle ailleurs).
   Il tourne dans la page à chaque calcul (panneau « Surveillant » du verdict) et, par l'outil node outils/surveillant.js, sur les 65 536 thèmes et sur l'archive.
   Il tourne aussi dans la page MILLIONS (millions/1.html, le fichier 1 ; propriétaire, 2026-12-04), recopié par outils/millions_surveillant.py avec son
   panneau (millions/surveillant-koun.js) : mêmes consignes, l'affichage contrôlé étant celui de MILLIONS (attenduMillions). */
(function (root) {
  'use strict';
  var NODE = typeof require !== 'undefined' && typeof module !== 'undefined';
  var K = NODE ? require('../moteur3/noyau.js') : root.KOUN_NOYAU, M = NODE ? require('./moteur.js') : root.KOUN4;
  var mod = function (n) { return ((n - 1) % 16 + 16) % 16 + 1; }, N = function (f) { return K.nom(f); };

  // ── Le système, étape par étape (dans l'ordre où le moteur calcule)
  var ETAPES = [
    { id: 1, nom: 'Thème', texte: 'les 16 maisons, bases et résultantes, à partir des 4 mères' },
    { id: 2, nom: 'Pôles', texte: 'R1 et R7 : maison, figure, front' },
    { id: 3, nom: 'Blocages', texte: 'ce qui bloque la figure de chaque pôle' },
    { id: 4, nom: 'Marquage', texte: 'chaque pôle marque-t-il ?' },
    { id: 5, nom: 'Verdict', texte: 'victoire ou égalité : les règles agissent dans l\'ordre, la dernière qui pose une décision l\'emporte' },
    { id: 6, nom: 'Lignes du verdict', texte: 'deux marquent, buts, mi-temps : elles suivent le verdict sans le contredire' },
    { id: 7, nom: 'Incidents', texte: 'rouge et penalty' },
    { id: 8, nom: 'Thèmes liés', texte: 'vérification (mères M1, M4, M7, M10) et somme' },
    { id: 9, nom: 'Affichage', texte: 'la page montre ce que le moteur calcule' },
    { id: 10, nom: 'Matchs joués', texte: 'score réel ; on juge sur le passé et le présent seulement' }
  ];
  // Les règles de l'étape 5, dans l'ordre où elles agissent (noms des entrées de V.etapes, la trace écrite par le moteur)
  var REGLES = {
    appel: 'appel Terre + coordination', m1m10: 'liaisons M1–M5 et M10–M14 en arrêt', domicile: 'aucun appel : avantage du domicile (R1)',
    boucles: 'boucles différentes (arme et défense)', marquage: 'même boucle : le marquage commande', bloques: 'les deux pôles bloqués → égalité',
    'n-n': 'égalité n-n', verification: 'vérification : point fixe ou cycle de 2 → égalité', 'nul-leve': 'nul levé : nul non confirmé et lecture des résultantes → la victoire revient', 'contre-boucles': 'indice contre les boucles',
    'front-direct': 'même front : départage par le front direct', 'poles-identiques': 'pôles identiques : la vérification tranche', 'somme-symetrique': 'somme symétrique M10/M11 du thème double : la base de M11 reprend M10 → égalité au lieu de R7', 'axe-angulaire': 'axe angulaire du thème des filles → égalité', b4: 'B4 : un seul pôle bloqué au repos (antagoniste reproduit par Populus) → victoire de l\'autre', nette: 'victoire nette (qualificatif)', confirmee: 'victoire confirmée et verrouillée par la vérification (règle A)', contredite: 'victoire contredite par la vérification (règle B corrigée, qualificatif)', appuyee: 'victoire appuyée par Populus en M15 (qualificatif)', assuree: 'victoire assurée (qualificatif)', 'terrain-nul': 'terrain de nul (qualificatif)'
  };
  // Les trois duels (propriétaire, 2026-11-29) : les règles de l'étape 5 qui appartiennent à l'approche de chaque duel
  var APPROCHE = { 1: ['appel', 'm1m10', 'domicile', 'marquage', 'bloques', 'n-n', 'verification', 'nul-leve', 'somme-symetrique', 'axe-angulaire', 'b4', 'confirmee'], 2: ['appel', 'm1m10', 'domicile', 'marquage', 'bloques', 'n-n', 'verification', 'nul-leve', 'front-direct', 'poles-identiques', 'somme-symetrique', 'axe-angulaire', 'b4', 'confirmee'], 3: ['boucles', 'contre-boucles', 'n-n', 'verification', 'nul-leve', 'somme-symetrique', 'axe-angulaire', 'b4', 'confirmee'] }; // confirmee : la règle A (verrouillée) pose la décision, quel que soit le duel
  var DUELS = { 1: 'même boucle, fronts binômes (A/C ou B/D) : chacun face à sa boucle antagoniste', 2: 'même front : identiques, front direct ou miroir', 3: 'boucles différentes : R1 attaque R7 ou R7 attaque R1' };
  var ORDRE = ['appel', 'm1m10', 'domicile', 'boucles', 'marquage', 'bloques', 'n-n', 'verification', 'nul-leve', 'contre-boucles', 'front-direct', 'poles-identiques', 'somme-symetrique', 'axe-angulaire', 'b4', 'nette', 'confirmee', 'contredite', 'appuyee', 'assuree', 'terrain-nul'];

  // Addition recalculée ici à part, depuis la seule table des figures (le surveillant ne reprend pas le calcul du noyau qu'il contrôle)
  var CLE = {}; for (var f0 = 1; f0 <= 16; f0++) CLE[K.niveaux(f0).join()] = f0;
  var add = function (a, b) { var x = K.niveaux(a), y = K.niveaux(b); return CLE[x.map(function (v, i) { return v === y[i] ? 2 : 1; }).join()]; };
  var res = function (r) { return r === '1' ? 'victoire de R1' : r === '2' ? 'victoire de R7' : 'égalité'; };
  // les 16 maisons d'un thème, recalculées ici à part depuis ses 4 mères (filles = niveaux des mères ; M9 = M1+M2 … M16 = M15+M1)
  var theme16 = function (m) { var x = [null, m[0], m[1], m[2], m[3]]; for (var l = 0; l < 4; l++) x[5 + l] = CLE[m.map(function (f) { return K.niveaux(f)[l]; }).join()];
    x[9] = add(x[1], x[2]); x[10] = add(x[3], x[4]); x[11] = add(x[5], x[6]); x[12] = add(x[7], x[8]); x[13] = add(x[9], x[10]); x[14] = add(x[11], x[12]); x[15] = add(x[13], x[14]); x[16] = add(x[15], x[1]); return x; };
  // un écart : t = ce que fait le moteur sur ce thème ; p = le point où il dérape (l'étape et la règle ou la partie du moteur, sans détail du thème, pour compter) ;
  // e = l'étape de ce point ; r = la règle du verdict en cause (marquée dans la trace)
  var X = function (t, p, e, r) { return { t: t, p: p, e: e, r: r || null }; };

  // Lignes que la page doit afficher, recalculées depuis le moteur (consigne S10)
  function attendu(L, e1, e2, somme, meres) {
    var V = M.verdict(L), d = V.decision, H = M.hierarchie(L), I = M.incidentVerdict(L), nm = function (q) { return q === 'R1' ? e1 : e2; };
    var tg = function (X) { return X.impose ? (X.marque ? 'Marque' : 'Ne marque pas') : ({ assure: 'Marque (assuré)', marque: 'Marque', possible: 'Marque possible', non: 'Ne marque pas' })[X.propre.niveau]; };
    return {
      titre: somme ? 'Verdict du thème somme (' + meres.join('-') + ')' : 'Verdict',
      v: d.resultat === 'N' ? (d.type === 'bloques' ? 'Égalité (pôles bloqués)' : d.type === 'contradiction' ? 'Égalité (contradiction vérif.)' : d.type === 'verification' ? 'Égalité (vérification)' : d.type === 'somme-symetrique' ? 'Égalité (somme symétrique)' : d.type === 'axe-angulaire' ? 'Égalité (axe angulaire)' : d.type === 'n-n' ? 'Égalité (n-n)' : 'Égalité') : 'Victoire ' + (d.resultat === '1' ? e1 : e2),
      e: V.noyauTerre.phase, b: H.deux.oui ? 'Oui' : 'Non', m1: tg(H.R1), m7: tg(H.R7), bt: '≈ ' + String(H.buts.valeur).replace('.', ',') + ' buts',
      r: H.mt1.butAttendu ? 'But : ' + (H.mt1.marqueurs.length ? H.mt1.marqueurs.map(nm).join(' et ') : 'équipe non déterminée') : 'Pas de but',
      s: H.mt2.marqueurs.length ? 'But : ' + H.mt2.marqueurs.map(nm).join(' et ') : 'Équipe non désignée',
      // lignes Rouge et Penalty séparées (mise à jour 4.2 du propriétaire, 2026-11-29) : « Oui » seulement quand c'est probable
      rouge: I.rouge.veto ? 'Non' : I.rouge.niveau === 'probable' ? 'Oui — contre ' + nm(I.rouge.camp) : I.rouge.niveau === 'possible' ? 'Possible contre ' + nm(I.rouge.camp) : 'Non',
      i: I.penalty.niveau === 'probable' ? 'Oui — pour ' + nm(I.penalty.camp) : I.penalty.niveau === 'possible' ? 'Possible pour ' + nm(I.penalty.camp) : 'Non',
      vs: d.raison + (d.confirmee ? ' · ' + d.confirmee.texte : ''), conf: d.confirmee ? '✔ Confirmée (vérification)' : d.contredite ? '⚠ Contredite (vérification)' : '',
      pop: d.appuyee ? '✔ Appuyée (Populus en M15)' : '', // victoire appuyée par Populus en M15 (2026-12-05), deuxième badge à côté du verdict
      ass: d.assuree ? '✔ Assurée' : '', // victoire assurée (2026-12-05), troisième badge à côté du verdict
      nul: d.terrainNul ? '≈ Terrain de nul' : '' // terrain de nul (2026-12-05), quatrième badge, sur une victoire comme sur une égalité
    };
  }
  var LIGNES = { titre: 'titre', v: 'Victoire', e: 'Équilibre', b: 'Deux marquent', m1: 'R1 marque', m7: 'R7 marque', bt: 'Buts au total', r: '1re mi-temps', s: '2e mi-temps', rouge: 'Rouge', i: 'Penalty', vs: 'explication de la victoire', conf: 'badge « Confirmée »', pop: 'badge « Appuyée (Populus en M15) »', ass: 'badge « Assurée »', nul: 'badge « Terrain de nul »' };

  // Lignes que la page MILLIONS (millions/1.html, le fichier 1) doit afficher, recalculées depuis le moteur (consigne S10 ; propriétaire, 2026-12-04 :
  // « ajoute le surveillant fichier 1 ») : le verdict final 1N2 du verdict global et le panneau « MOTEUR KOUN — VERDICT 1N2 » (millions/pont-koun.js).
  // La page ne publie le verdict que pour un thème validé par Koun (FI-5, figure du jour comprise quand la date est saisie ; jour lu en GMT).
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var TYPES_N = { bloques: 'pôles bloqués', 'n-n': 'égalité n-n', verification: 'vérification', 'somme-symetrique': 'somme symétrique M10/M11', 'axe-angulaire': 'axe angulaire des filles' };
  var MODES = { MEME_FRONT: 'même front', MEME_BOUCLE: 'même boucle', BOUCLES_DIFFERENTES: 'boucles différentes' };
  function jourDe(date) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date || ''); if (!m) return null;
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12)); return isNaN(d.getTime()) ? null : d.getUTCDay();
  }
  function attenduMillions(L, e1, e2, date) {
    var H = M.hierarchie(L), NC = M.verdict(L).nulConfirme, VF = M.volumeFronts(L); // fiabilité du marquage par équipe (2026-12-06) : « Équipe 1 marque — 84 % fiable (…) »
    var V = M.verdict(L), d = V.decision, r = d.resultat, j = jourDe(date), F = M.fiabilite(L, j === null ? undefined : j), p = r === '1' ? 'R1' : 'R7', nom = r === '1' ? e1 : e2;
    return {
      v1n2: F.valide ? r : 'THÈME NON VALIDÉ',
      pred: F.valide ? (r === 'N' ? 'Égalité' : r === '1' ? 'Victoire domicile (1)' : 'Victoire extérieur (2)') : 'Thème non validé · audit ' + r,
      k1n2: r,
      libelle: (r === 'N' ? 'égalité' + (TYPES_N[d.type] ? ' · ' + TYPES_N[d.type] : '') : 'victoire de ' + p + (nom ? ' (' + nom + ')' : '') + (d.force === 'nette' ? ' · nette' : '') + (d.appuyee ? ' · appuyée (Populus en M15)' : '') + (d.assuree ? ' · assurée' : '')) + (d.terrainNul ? ' · terrain de nul' : ''),
      poles: 'R1 = M' + L.R1.maison + ' · ' + N(L.R1.figure) + ' · R7 = M' + L.R7.maison + ' · ' + N(L.R7.figure) + ' · ' + (MODES[L.mode] || L.mode),
      etape: REGLES[d.etape] || d.etape, raison: d.raison || '', conf: d.confirmee ? '✓ ' + d.confirmee.texte : '',
      trace: (V.etapes || []).map(function (x) { return (REGLES[x.etape] || x.etape) + ' → ' + x.resultat + (x.avant && x.avant !== x.resultat ? ' (avant : ' + x.avant + ')' : ''); }).join(' | '),
      fi5: F.niveau + '/' + F.total + ' critères' + (j !== null ? ' (figure du jour : ' + JOURS[j] + ')' : ' (sans date : la figure du jour n’est pas vérifiée)') + ' → ' + (F.valide ? 'valide' : 'non valide'),
      marque1: 'Équipe 1' + (e1 ? ' (' + e1 + ')' : '') + ' ' + H.R1.fiabilite.texte, marque7: 'Équipe 2' + (e2 ? ' (' + e2 + ')' : '') + ' ' + H.R7.fiabilite.texte,
      nulconf: NC ? NC.texte : undefined, // nul confirmé (2026-12-06, en observation) : la ligne n'existe que sur une égalité
      buts: VF.ligne, butscalc: VF.texte, // carte « 2,5 BUTS » : volume par la disposition des 4 fronts (2026-12-06, M.volumeFronts)
      // carte « BTTS » (2026-12-11) : les deux équipes marquent selon la hiérarchie du moteur, et le détail de chaque équipe (annonce, fiabilité, marquage inévitable, incapacité de marquage)
      btts: H.R1.marque && H.R7.marque ? 'OUI' : 'NON', bttscalc: [['R1', e1, 1], ['R7', e2, 2]].map(function (x) { var X = H[x[0]], f = X.fiabilite;
        return (x[1] || 'Équipe ' + x[2]) + ' ' + (X.marque ? 'marque' : 'ne marque pas') + (f.pct === null ? '' : ' (' + f.pct + ' % fiable' + (f.inevitable ? ', marquage inévitable' : '') + (f.incapacite ? ', incapacité de marquage en observation' : '') + ')'); }).join(' · ')
    };
  }
  var LIGNES_MILLIONS = { v1n2: 'verdict final 1N2', pred: 'verdict final (ligne du bas)', k1n2: 'verdict du panneau Koun', libelle: 'libellé du verdict Koun', poles: 'pôles R1 et R7',
    etape: 'étape qui décide', raison: 'explication du moteur', conf: 'confirmation par la vérification', trace: 'trace du moteur', fi5: 'validation Koun (FI-5)',
    marque1: 'équipe 1 marque (fiabilité)', marque7: 'équipe 2 marque (fiabilité)', nulconf: 'nul confirmé (observation)', buts: 'carte 2,5 BUTS (volume, 4 fronts)', butscalc: 'détail du volume (4 fronts)',
    btts: 'carte BTTS (R1 et R7 marquent, moteur Koun)', bttscalc: 'détail BTTS (chaque équipe)' };

  // ── Les consignes. ou : 'theme' (chaque thème, page et 65 536), 'page' (affichage), 'match' (match joué, score connu), 'archive' (données, par l'outil).
  // controle(c) rend { erreurs: [...], aTrancher: [...] } ; null = sans objet. c = { meres, L, V, H, page, match, aujourdhui, archive }.
  var CONSIGNES = [
    { id: 'S1', etape: 1, ou: 'theme', source: 'propriétaire, 2026-11-28', mots: '« c\'est de la mathématique, 1 + 1 = 2, et c\'est universel »',
      regle: 'chaque maison est la somme exacte des deux qui la donnent : les Filles sont les lignes des Mères ; M9 = M1+M2, M10 = M3+M4, M11 = M5+M6, M12 = M7+M8, M13 = M9+M10, M14 = M11+M12, M15 = M13+M14, M16 = M15+M1',
      controle: function (c) { var b = c.L.theme.bases, m = c.meres, e = [], x = [null, m[0], m[1], m[2], m[3]];
        for (var l = 0; l < 4; l++) x[5 + l] = CLE[m.map(function (f) { return K.niveaux(f)[l]; }).join()];
        x[9] = add(x[1], x[2]); x[10] = add(x[3], x[4]); x[11] = add(x[5], x[6]); x[12] = add(x[7], x[8]); x[13] = add(x[9], x[10]); x[14] = add(x[11], x[12]); x[15] = add(x[13], x[14]); x[16] = add(x[15], x[1]);
        for (var h = 1; h <= 16; h++) if (b[h] !== x[h]) e.push(X('M' + h + ' : le système a ' + N(b[h]) + ', le calcul donne ' + N(x[h]), 'étape 1 — construction du thème (noyau) : une maison n\'est pas la somme des deux qui la donnent', 1));
        return { erreurs: e }; } },
    { id: 'S2', etape: 1, ou: 'theme', source: 'propriétaire, 2026-11-28', mots: '« Tristitia en M8 donne Populus et Populus en M8 donne Tristitia »',
      regle: 'la résultante d\'une maison est sa base plus la figure de la maison : une figure chez elle donne Populus, Populus en base donne la figure de la maison ; en M16, la résultante est la base',
      controle: function (c) { var L = c.L, b = L.theme.bases, e = [];
        for (var h = 1; h <= 16; h++) { var r = h === 16 ? b[16] : add(b[h], h);
          var pR = 'étape 1 — lecture des résultantes : la résultante n\'est pas la base plus la figure de la maison';
          if (L.resu(h) !== r || L.theme.resultantes[h] !== add(b[h], h)) e.push(X('M' + h + ' : résultante ' + N(L.resu(h)) + ', le calcul donne ' + N(r), pR, 1));
          if (h < 16 && b[h] === h && L.resu(h) !== 16) e.push(X('M' + h + ' : ' + N(h) + ' chez elle ne donne pas Populus', pR, 1));
          if (h < 16 && b[h] === 16 && L.resu(h) !== h) e.push(X('M' + h + ' : Populus en base ne donne pas ' + N(h), pR, 1)); }
        return { erreurs: e }; } },
    { id: 'S3', etape: 2, ou: 'theme', source: 'définition du système', mots: 'R1 et R7',
      regle: 'R1 est la maison dont le numéro est la figure de M1 ; R7 est R1 + 6 ; la figure d\'un pôle est la base de sa maison',
      controle: function (c) { var L = c.L, b = L.theme.bases, e = [], h1 = b[1], h7 = mod(b[1] + 6);
        if (L.R1.maison !== h1 || L.R1.figure !== b[h1]) e.push(X('R1 lu en M' + L.R1.maison + ' (' + N(L.R1.figure) + ') au lieu de M' + h1 + ' (' + N(b[h1]) + ')', 'étape 2 — lecture des pôles : R1 n\'est pas lu à sa maison', 2));
        if (L.R7.maison !== h7 || L.R7.figure !== b[h7]) e.push(X('R7 lu en M' + L.R7.maison + ' (' + N(L.R7.figure) + ') au lieu de M' + h7 + ' (' + N(b[h7]) + ')', 'étape 2 — lecture des pôles : R7 n\'est pas lu à sa maison', 2));
        return { erreurs: e }; } },
    { id: 'S4', etape: 3, ou: 'theme', source: 'propriétaire, 2026-11-27 et 2026-11-28', mots: '« Populus en base fait bloquer l\'adversaire de la maison »',
      regle: 'Populus posé en base dans la maison k y reproduit la figure k, qui bloque son adversaire, la figure k + 3 : un pôle dont la figure est k + 3 est bloqué (sauf s\'il est chez lui, consigne S5)',
      controle: function (c) { var L = c.L, b = L.theme.bases, e = [], vu = false;
        ['R1', 'R7'].forEach(function (p) { var g = L[p].figure, k = mod(g - 3); if (b[k] !== 16 || L[p].maison === g) return; vu = true;
          if (M.blocages(L, p).indexOf(k) < 0) e.push(X(p + ' (' + N(g) + ') : Populus en M' + k + ' reproduit ' + N(k) + ', mais le moteur ne le compte pas bloqué', 'étape 3 — blocages : Populus posé dans la maison de l\'antagoniste n\'est pas compté comme bloqueur', 3)); });
        return vu ? { erreurs: e } : null; } },
    { id: 'S5', etape: 3, ou: 'theme', source: 'propriétaire, 2026-11-27 et 2026-11-28', mots: '« Populus en résultante transmet l\'énergie (saturation complète) »',
      regle: 'un pôle chez lui (sa figure dans la maison du même numéro : résultante Populus) laisse passer son énergie : il n\'est jamais bloqué',
      controle: function (c) { var L = c.L, e = [], vu = false;
        ['R1', 'R7'].forEach(function (p) { if (L[p].maison !== L[p].figure) return; vu = true; var bl = M.blocages(L, p);
          if (bl.length) e.push(X(p + ' (' + N(L[p].figure) + ') est chez lui en M' + L[p].maison + ', mais le moteur le compte bloqué en M' + bl.join(', M'), 'étape 3 — blocages : un pôle chez lui (résultante Populus) est compté bloqué', 3)); });
        return vu ? { erreurs: e } : null; } },
    { id: 'S15', etape: 3, ou: 'theme', source: 'propriétaire, 2026-11-28', mots: '« M16 bloque toujours, car elle n\'a pas de résultante : elle se reflète elle-même »',
      regle: 'l\'antagoniste d\'un pôle (sa figure − 3) posé en M16 bloque ce pôle, toujours',
      controle: function (c) { var L = c.L, b = L.theme.bases, e = [], t = [], vu = false;
        ['R1', 'R7'].forEach(function (p) { var g = L[p].figure, A = mod(g - 3); if (b[16] !== A) return; vu = true; if (M.blocages(L, p).indexOf(16) >= 0) return;
          if (L[p].maison === g) t.push(X(p + ' (' + N(g) + ') est chez lui en M' + g + ' : le moteur ne le compte pas bloqué par ' + N(A) + ' en M16 ; à vous de dire laquelle des deux consignes l\'emporte', 'étape 3 — blocages : le moteur s\'arrête dès que le pôle est chez lui (S5 passe avant S15), sans regarder M16', 3));
          else e.push(X(p + ' (' + N(g) + ') : son antagoniste ' + N(A) + ' est en M16, mais le moteur ne le compte pas bloqué', 'étape 3 — blocages : l\'antagoniste posé en M16 n\'est pas compté comme bloqueur', 3)); });
        return vu ? { erreurs: e, aTrancher: t } : null; } },
    { id: 'S6', etape: 5, ou: 'theme', source: 'propriétaire, 2026-11-28', mots: '« si R1 et R7 sont identiques, la vérification tranche ; d\'ailleurs elle tranche toujours »',
      regle: 'quand R1 et R7 sont la même figure, le verdict est celui du thème de vérification (mères M1, M4, M7, M10)',
      controle: function (c) { var L = c.L; if (L.R1.figure !== L.R7.figure) return null;
        var Vi = M.verdict(M.lire(M.themeVerification(L).meres), false, 1).decision.resultat, d = c.V.decision.resultat;
        if (d === Vi) return { erreurs: [] };
        if (d === 'N' && c.V.etapes.every(function (x) { return x.etape !== 'poles-identiques'; }))
          return { erreurs: [], aTrancher: [X('le moteur garde l\'égalité posée par la règle « ' + REGLES[c.V.decision.etape] + ' » alors que la vérification donne ' + res(Vi) + ' ; à vous de dire si la vérification tranche aussi là', 'étape 5 — règle « pôles identiques » : elle ne remplace qu\'une victoire, l\'égalité posée par « ' + REGLES[c.V.decision.etape] + ' » reste', 5, c.V.decision.etape)] };
        return { erreurs: [X('verdict ' + res(d) + ', la vérification donne ' + res(Vi), 'étape 5 — règle « pôles identiques » : le verdict de la vérification n\'est pas repris', 5, 'poles-identiques')] }; } },
    { id: 'S14', etape: 5, ou: 'theme', source: 'propriétaire, 2026-11-28', mots: '« le surveillant doit veiller sur ce que le moteur décide, par exemple s\'il impose une victoire sans justification claire »',
      regle: 'une victoire vient d\'une lecture du thème : l\'avantage du domicile seul ne la justifie pas, ni une victoire donnée à R1 qui ne marque pas quand seul R7 marque',
      controle: function (c) { var d = c.V.decision, e = [], imp = c.H.R1.impose ? ' ; la hiérarchie impose alors à R1 un but que sa règle de marquage ne donne pas' : ''; if (d.resultat === 'N') return null;
        if (d.etape === 'domicile') e.push(X('victoire de R1 sans justification claire : aucune lecture du thème ne la désigne, seulement l\'avantage du domicile' + imp, 'étape 5 — règle « aucun appel : avantage du domicile (R1) » : aucune lecture ne désigne de vainqueur, le moteur donne R1 par défaut', 5, 'domicile'));
        else if (d.etape === 'marquage' && d.resultat === '1' && !M.marquePole(c.L, 'R1').marque && M.marquePole(c.L, 'R7').marque) e.push(X('victoire de R1 sans justification claire : selon la règle de marquage, seul R7 marque ; la règle rend la victoire à R1 par le domicile' + imp, 'étape 5 — règle « même boucle : le marquage commande » : seul R7 marque, mais la règle rend la victoire à R1 par le domicile', 5, 'marquage'));
        return { erreurs: e }; } },
    { id: 'S16', etape: 5, ou: 'theme', source: 'propriétaire, 2026-11-28', mots: '« R1 et R7 sont du même front : le départage est que chacun a son front direct ; ici R7 est chez lui et aussi son front direct Cauda en M13 »',
      regle: 'quand R1 et R7 sont dans le même front, chaque pôle compte sa figure posée chez elle et son front direct (figure + 4) posé chez lui ; celui qui en a le plus gagne',
      controle: function (c) { var L = c.L; if (K.front(L.R1.figure) !== K.front(L.R7.figure)) return null;
        var b = L.theme.bases, pt = function (p) { var g = L[p].figure, fd = mod(g + 4); return (b[g] === g ? 1 : 0) + (b[fd] === fd ? 1 : 0); }, a = pt('R1'), z = pt('R7');
        if (a === z) return null; var w = a > z ? '1' : '2';
        if (c.V.decision.resultat === w) return { erreurs: [] };
        var et = c.V.etapes.map(function (x) { return x.etape; }), i = et.indexOf('front-direct'), apres = i >= 0 ? et.slice(i + 1).filter(function (x) { return x !== 'nette' && x !== 'confirmee'; }) : [];
        return { erreurs: [X('même front : le départage donne ' + res(w) + ' (R1 ' + a + ' point' + (a > 1 ? 's' : '') + ', R7 ' + z + '), le verdict est ' + res(c.V.decision.resultat),
          apres.length ? 'étape 5 — la règle « ' + REGLES[apres[apres.length - 1]] + ' », après le départage, l\'a remplacé' : 'étape 5 — règle « même front : départage par le front direct » : elle n\'a pas agi', 5, apres.length ? apres[apres.length - 1] : c.V.decision.etape)] }; } },
    { id: 'S17', etape: 5, ou: 'theme', source: 'propriétaire, 2026-11-29', mots: '« lorsqu\'ils sont en miroir, chacun a son front direct : la force du front direct peut trancher en attendant la vérification, si elle confirme ; sinon le surveillant le signale »',
      regle: 'duel de même front (hors pôles identiques, où la vérification tranche) : la vérification doit confirmer le verdict ; sinon le surveillant le signale',
      controle: function (c) { var Dl = c.V.duel; if (!Dl || Dl.type !== 2 || Dl.sous === 'identiques' || !Dl.verification) return null;
        return Dl.verification.confirme ? { erreurs: [] } : { erreurs: [], aTrancher: [X('duel de même front (' + Dl.sous + ') : le verdict donne ' + res(c.V.decision.resultat) + ', la vérification ' + res(Dl.verification.resultat), 'étape 5 — duel de même front (' + Dl.sous + ') : la vérification ne confirme pas le verdict', 5, c.V.decision.etape)] }; } },
    { id: 'S18', etape: 5, ou: 'theme', source: 'propriétaire, 2026-11-29', mots: '« réorganise les approches du duel de R1 et R7 »',
      regle: 'chaque verdict est posé par une règle de l\'approche de son duel : boucles différentes → règle des boucles, indice contre les boucles, égalités ; même boucle (fronts binômes) → appel, domicile, marquage, égalités ; même front → départage par le front direct, pôles identiques, et les règles de la même boucle',
      controle: function (c) { var t = c.V.duel.type, e = c.V.decision.etape;
        return { erreurs: APPROCHE[t].indexOf(e) >= 0 ? [] : [X('duel ' + t + ' (' + c.V.duel.nom + ') : le verdict est posé par la règle « ' + REGLES[e] + ' », qui n\'est pas de son approche', 'étape 5 — duel ' + t + ' : une règle d\'une autre approche pose le verdict', 5, e)] }; } },
    { id: 'S19', etape: 5, ou: 'theme', source: 'propriétaire, 2026-11-29', mots: '« je t\'ai dit de trouver le nul, je t\'ai donné une piste » — la somme symétrique M2,3 · M6,7 · M10,11 du thème double, base et résultante',
      regle: 'dans le thème somme (principal + vérification), quand la base de M11 reprend M10 (sa base ou sa résultante), le moteur n\'annonce pas la victoire de R7 ; si le départage du même front, les pôles identiques ou B4 la gardent, c\'est à trancher',
      controle: function (c) { var th = function (m) { var x = [null, m[0], m[1], m[2], m[3]]; for (var l = 0; l < 4; l++) x[5 + l] = CLE[m.map(function (f) { return K.niveaux(f)[l]; }).join()];
          x[9] = add(x[1], x[2]); x[10] = add(x[3], x[4]); x[11] = add(x[5], x[6]); x[12] = add(x[7], x[8]); x[13] = add(x[9], x[10]); x[14] = add(x[11], x[12]); x[15] = add(x[13], x[14]); x[16] = add(x[15], x[1]); return x; };
        var b = th(c.meres), v = th([b[1], b[4], b[7], b[10]]), S = th([1, 2, 3, 4].map(function (h) { return add(b[h], v[h]); }));
        if (!(S[11] === S[10] || S[11] === add(S[10], 10))) return null; var d = c.V.decision; if (d.resultat !== '2') return { erreurs: [] };
        var gd = d.frontDirect || d.polesIdentiques || d.b4 || (c.V.departageFront && c.V.departageFront.gagnant === '2');
        return gd ? { erreurs: [], aTrancher: [X('la base de M11 reprend M10 dans le thème somme, mais R7 garde la victoire par ' + (d.polesIdentiques ? 'les pôles identiques' : d.b4 ? 'B4 (R1 bloqué au repos)' : 'le départage du même front'), 'étape 5 — règle « ' + REGLES['somme-symetrique'] + ' » : deux règles du propriétaire se contredisent', 5, 'somme-symetrique')] }
          : { erreurs: [X('la base de M11 reprend M10 dans le thème somme, et le verdict reste la victoire de R7', 'étape 5 — règle « ' + REGLES['somme-symetrique'] + ' » : l\'égalité n\'est pas posée', 5, 'somme-symetrique')] }; } },
    // S20 et S21 (propriétaire, 2026-12-04, sur 9-4-4-8, Galatasaray – Rizespor : victoire de R7 annoncée, 3-2 pour R1) : « pourquoi dans ce thème il y a cette
    // contradiction […] sans que le surveillant signale quoi que ce soit », puis « oui, ajoute-les ».
    { id: 'S20', etape: 5, ou: 'theme', source: 'propriétaire, 2026-12-04', mots: '« sans que le surveillant signale quoi que ce soit » — « oui, ajoute-les » (miroir de S14)',
      regle: 'miroir de S14, pour les deux pôles et quelle que soit la règle qui décide : la victoire n\'est pas donnée à un pôle qui ne marque pas selon sa règle de marquage quand l\'autre pôle marque (le but que la victoire impose n\'est pas une lecture du thème)',
      controle: function (c) { var d = c.V.decision; if (d.resultat === 'N') return null; var w = d.resultat === '1' ? 'R1' : 'R7', o = w === 'R1' ? 'R7' : 'R1';
        if (d.etape === 'marquage' && w === 'R1') return null; // ce cas est déjà surveillé par S14
        if (M.marquePole(c.L, w).marque || !M.marquePole(c.L, o).marque) return { erreurs: [] };
        return { erreurs: [X('victoire de ' + w + ', qui ne marque pas selon sa règle de marquage, alors que ' + o + ' marque' + (c.H[w].impose ? ' ; la ligne « ' + w + ' marque » est imposée par la victoire' : ''),
          'étape 5 — règle « ' + REGLES[d.etape] + ' » : elle donne la victoire au pôle que la règle de marquage ne fait pas marquer, alors que l\'autre marque', 5, d.etape)] }; } },
    { id: 'S21', etape: 5, ou: 'theme', source: 'propriétaire, 2026-12-04', mots: '« pourquoi dans ce thème il y a cette contradiction, dérivation et vérification » — « oui, ajoute-les »',
      regle: 'duel de boucles différentes : une victoire que la vérification contredit (son thème annonce l\'autre pôle) est à trancher ; la règle B corrigée la signale sans la changer',
      controle: function (c) { var d = c.V.decision; if (!c.V.duel || c.V.duel.type !== 3 || (d.resultat !== '1' && d.resultat !== '2')) return null; if (!d.contredite) return { erreurs: [] };
        return { erreurs: [], aTrancher: [X('duel de boucles différentes (' + c.V.duel.sous + ') : le verdict donne ' + res(d.resultat) + ', le thème de vérification (mères ' + c.V.verification.meres.join('-') + ') annonce ' + res(d.resultat === '1' ? '2' : '1'),
          'étape 5 — règle « ' + REGLES[d.etape] + ' » : sa victoire est contredite par la vérification (duel de boucles différentes)', 5, d.etape)] }; } },
    // S22 (propriétaire, 2026-12-05 : « Vas y », à la proposition d'intégrer au moteur l'axe angulaire du thème des filles ; validation/ETUDE-AXE-ANGULAIRE-FILLES.md)
    // 1.5.1 (propriétaire, 2026-12-05 : « Ok vas ») : la victoire assurée garde la victoire contre l'axe ; c'est respecté, pas à trancher.
    { id: 'S22', etape: 5, ou: 'theme', source: 'propriétaire, 2026-12-05', mots: '« Vas y » — l\'axe angulaire du thème des filles intégré au moteur (règle « → égalité »)',
      regle: 'quand R7 passe dans son front proie du thème principal à son thème des filles (M5 à M8 prises comme mères), et que R7 passe dans son front prédateur de la vérification du principal à celle des filles, ou que M10 garde son front du principal aux filles, le moteur n\'annonce pas de victoire, sauf une victoire assurée (propriétaire, 2026-12-05 : « Ok vas » — la victoire assurée garde la victoire contre l\'axe) ; si la règle A (victoire verrouillée par la vérification), le départage du même front, les pôles identiques ou B4 la gardent, c\'est à trancher',
      controle: function (c) { var fz = function (f) { return (f - 1) % 4; }, rel = function (x, y) { return ((fz(y) - fz(x)) % 4 + 4) % 4; }, r7 = function (x) { return x[mod(x[1] + 6)]; };
        var b = theme16(c.meres), f = theme16([b[5], b[6], b[7], b[8]]), v = theme16([b[1], b[4], b[7], b[10]]), vf = theme16([f[1], f[4], f[7], f[10]]);
        if (rel(r7(b), r7(f)) !== 3 || !(rel(r7(v), r7(vf)) === 1 || rel(b[10], f[10]) === 0)) return null; var d = c.V.decision; if (d.resultat === 'N' || d.assuree) return { erreurs: [] };
        var gd = d.b4 ? 'B4 (' + d.b4.bloque + ' bloqué au repos : l\'égalité de l\'axe devient la victoire de l\'autre pôle)' : d.verrouille ? 'la règle A (victoire verrouillée par la vérification)' : d.polesIdentiques ? 'les pôles identiques (la vérification tranche)' : d.frontDirect || (c.V.departageFront && c.V.departageFront.gagnant === d.resultat) ? 'le départage du même front' : null;
        return gd ? { erreurs: [], aTrancher: [X('cas de l\'axe angulaire du thème des filles, mais la ' + res(d.resultat) + ' reste, gardée par ' + gd, 'étape 5 — règle « ' + REGLES['axe-angulaire'] + ' » : deux règles du propriétaire se contredisent', 5, 'axe-angulaire')] }
          : { erreurs: [X('cas de l\'axe angulaire du thème des filles, et le verdict reste la ' + res(d.resultat), 'étape 5 — règle « ' + REGLES['axe-angulaire'] + ' » : l\'égalité n\'est pas posée', 5, 'axe-angulaire')] }; } },
    // S24 (propriétaire, 2026-12-11 : « Oui, intègre B4 » — sa règle du 2026-12-09, venue avec la mise à jour « lot 25 » ; validation/AUDIT-LOT25.md)
    { id: 'S24', etape: 5, ou: 'theme', source: 'propriétaire, 2026-12-11', mots: '« Oui, intègre B4 » — un pôle est bloqué quand son antagoniste est reproduit dans sa maison de repos par Populus en base',
      regle: 'B4 : le pôle de figure g est bloqué quand Populus est posé en base dans la maison g − 3 (son antagoniste, reproduit au repos) ; quand un seul des deux pôles est bloqué ainsi, le moteur n\'annonce pas l\'égalité : l\'autre pôle gagne',
      controle: function (c) { var b = theme16(c.meres), h1 = b[1], h7 = mod(h1 + 6), bq = function (g) { return b[mod(g - 3)] === 16; }, q1 = bq(b[h1]), q7 = bq(b[h7]), d = c.V.decision;
        if (q1 === q7) return d.b4 ? { erreurs: [X('B4 appliquée alors que les deux pôles sont dans le même état (' + (q1 ? 'tous deux bloqués' : 'aucun bloqué') + ')', 'étape 5 — règle « ' + REGLES.b4 + ' » : appliquée hors de sa condition', 5, 'b4')] } : null;
        var w = q1 ? '2' : '1', p = q1 ? 'R1' : 'R7';
        if (d.resultat === 'N') return { erreurs: [X('égalité alors que seul ' + p + ' est bloqué au repos (antagoniste ' + N(mod(b[q1 ? h1 : h7] - 3)) + ' reproduit par Populus)', 'étape 5 — règle « ' + REGLES.b4 + ' » : la victoire de l\'autre pôle n\'est pas posée', 5, 'b4')] };
        return { erreurs: !d.b4 || d.resultat === w ? [] : [X('B4 donne la ' + res(d.resultat) + ' alors que ' + p + ' est le pôle bloqué', 'étape 5 — règle « ' + REGLES.b4 + ' » : la victoire va au pôle bloqué', 5, 'b4')] }; } },
    { id: 'S7', etape: 6, ou: 'theme', source: 'propriétaire : aucune contradiction', mots: 'le verdict ne se contredit pas',
      regle: 'le vainqueur annoncé marque',
      controle: function (c) { var d = c.V.decision.resultat; if (d === 'N') return null; var p = d === '1' ? 'R1' : 'R7';
        return { erreurs: c.H[p].marque ? [] : [X('victoire de ' + p + ', mais la ligne « ' + p + ' marque » dit qu\'il ne marque pas', 'étape 6 — lignes du verdict (hiérarchie) : le but du vainqueur n\'est pas imposé', 6)] }; } },
    { id: 'S8', etape: 6, ou: 'theme', source: 'propriétaire : aucune contradiction', mots: 'le verdict ne se contredit pas',
      regle: 'une égalité : les deux pôles marquent, ou aucun (une égalité où un seul marque est impossible)',
      controle: function (c) { if (c.V.decision.resultat !== 'N') return null; var a = c.H.R1.marque, b = c.H.R7.marque;
        return { erreurs: a === b ? [] : [X('égalité posée par la règle « ' + REGLES[c.V.decision.etape] + ' », mais ' + (a ? 'R1' : 'R7') + ' marque et ' + (a ? 'R7' : 'R1') + ' ne marque pas',
          'étape 6 — lignes du verdict (hiérarchie) : pour une égalité, le marquage des deux pôles n\'est pas accordé (la hiérarchie n\'impose un but qu\'au vainqueur d\'une victoire) ; égalité posée par la règle « ' + REGLES[c.V.decision.etape] + ' »', 6, c.V.decision.etape)] }; } },
    { id: 'S9', etape: 6, ou: 'theme', source: 'propriétaire : aucune contradiction', mots: 'le verdict ne se contredit pas',
      regle: '« deux marquent » dit oui seulement si R1 et R7 marquent ; les mi-temps ne désignent que des pôles qui marquent ; le total de buts n\'est pas inférieur au nombre d\'équipes qui marquent ; « nette » et « confirmée » ne qualifient qu\'une victoire',
      controle: function (c) { var H = c.H, d = c.V.decision, e = [], n = (H.R1.marque ? 1 : 0) + (H.R7.marque ? 1 : 0);
        if (H.deux.oui !== (H.R1.marque && H.R7.marque)) e.push(X('« deux marquent » dit ' + (H.deux.oui ? 'oui' : 'non') + ' alors que ' + n + ' pôle(s) marque(nt)', 'étape 6 — ligne « deux marquent » : elle ne suit pas le marquage final', 6));
        H.mt1.marqueurs.concat(H.mt2.marqueurs).forEach(function (p) { if (!H[p].marque) e.push(X('une mi-temps désigne ' + p + ', qui ne marque pas', 'étape 6 — lignes des mi-temps : elles désignent un pôle qui ne marque pas', 6)); });
        if (H.buts.valeur < n) e.push(X('≈ ' + H.buts.valeur + ' buts pour ' + n + ' équipes qui marquent', 'étape 6 — ligne des buts : moins de buts que d\'équipes qui marquent', 6));
        if (d.resultat === 'N' && (d.force === 'nette' || d.confirmee)) e.push(X('une égalité qualifiée de « ' + (d.confirmee ? 'confirmée' : 'nette') + ' »', 'étape 5 — qualificatifs : « nette » ou « confirmée » posé sur une égalité', 5));
        return { erreurs: e }; } },
    { id: 'S10', etape: 9, ou: 'page', source: 'propriétaire, 2026-11-28', mots: '« le verdict qui s\'affiche doit suivre le calcul du moteur »',
      regle: 'chaque ligne affichée (victoire, équilibre, deux marquent, R1 et R7 marquent, buts, mi-temps, incidents, explication, badge, titre) est celle que le moteur calcule ; dans la page MILLIONS (fichier 1) : le verdict final 1N2 et le panneau du moteur Koun (verdict, pôles, étape qui décide, explication, confirmation, trace, validation FI-5)',
      controle: function (c) { if (!c.page || !c.page.affiche) return null; var A = c.page.affiche, mi = c.page.vue === 'millions', e = [];
        var T = mi ? attenduMillions(c.L, c.page.e1, c.page.e2, c.page.date) : attendu(c.L, c.page.e1, c.page.e2, c.page.somme, c.meres), LG = mi ? LIGNES_MILLIONS : LIGNES;
        for (var k in LG) if (A[k] !== undefined && A[k] !== T[k]) e.push(X(LG[k] + ' : la page affiche « ' + String(A[k]).slice(0, 80) + ' », le moteur calcule « ' + String(T[k]).slice(0, 80) + ' »', 'étape 9 — affichage : la page ne montre pas la ligne « ' + LG[k] + ' » du moteur', 9));
        return { erreurs: e }; } },
    { id: 'S11', etape: 10, ou: 'match', source: 'propriétaire, 2026-11-28', mots: '« il attribue des mauvaises victoires aux deux camps par rapport au score réel »',
      regle: 'quand le score réel du match est connu, le surveillant le compare au verdict et dit quelle étape a décidé',
      controle: function (c) { var m = c.match; if (!m || !m.score) return null; var s = String(m.score).split('-').map(Number); if (s.length !== 2 || isNaN(s[0]) || isNaN(s[1])) return null;
        var r = s[0] > s[1] ? '1' : s[0] < s[1] ? '2' : 'N', d = c.V.decision;
        return { erreurs: d.resultat === r ? [] : [X('score réel ' + s.join('-') + ' (' + res(r) + ') : le verdict annonçait ' + res(d.resultat), 'étape 5 — règle « ' + REGLES[d.etape] + ' » : c\'est elle qui a posé le verdict démenti par le score', 5, d.etape)] }; } },
    { id: 'S12', etape: 10, ou: 'archive', source: 'propriétaire, 2026-11-28', mots: '« certains thèmes ne ciblent pas le match concerné »',
      regle: 'le score attaché à un match est celui de ce match (mêmes équipes), jamais celui d\'un autre match qui a le même thème',
      controle: function (c) { if (!c.archive) return null; return { erreurs: c.archive.erreurs || [], aTrancher: c.archive.aTrancher || [] }; } },
    { id: 'S13', etape: 10, ou: 'match', source: 'propriétaire, 2026-11-28', mots: '« on ne travaille pas sur des choses qui n\'arrivent pas encore, on travaille sur le passé ou le présent »',
      regle: 'un match pas encore joué n\'a pas de score : il ne compte dans aucune mesure',
      controle: function (c) { var m = c.match; if (!m || !m.date || !c.aujourdhui) return null;
        return { erreurs: m.score && m.date > c.aujourdhui ? [X('le match du ' + m.date + ' (après le ' + c.aujourdhui + ') porte déjà un score (' + m.score + ')', 'étape 10 — données : un score est inscrit pour un match pas encore joué', 10)] : [] }; } },
    // S23 (propriétaire, 2026-12-06 : « Oui, vas-y » — le nul confirmé, en observation ; moteur : nulConfirme, NUL_CONFIRME_OBS)
    { id: 'S23', etape: 10, ou: 'match', source: 'propriétaire, 2026-12-06', mots: '« Oui, vas-y » — nul confirmé quand les deux pôles ont le même état de Terre dans leur maison',
      regle: 'règle en observation : quand le moteur annonce une égalité et que les deux pôles ont le même état de Terre (chez lui, Terre bloquée, activée ou saturée), le nul est « confirmé » ; le surveillant la juge sur chaque match dont le score est connu',
      controle: function (c) { var m = c.match, x = c.V.nulConfirme; if (!m || !m.score || !x || !x.confirme) return null; var s = String(m.score).split('-').map(Number); if (s.length !== 2 || isNaN(s[0]) || isNaN(s[1])) return null;
        return s[0] === s[1] ? { erreurs: [] } : { erreurs: [], aTrancher: [X('nul confirmé (en observation ; R1 ' + x.R1 + ', R7 ' + x.R7 + ') : le score réel ' + s.join('-') + ' n\'est pas un nul', 'étape 10 — règle en observation « nul confirmé » : démentie par ce score', 10)] }; } }
  ];

  // ── Contrôle d'un thème. opts : { page: { affiche, e1, e2, somme }, match: { date, score }, aujourdhui: 'AAAA-MM-JJ', archive: { erreurs, aTrancher }, seulement: ['theme', …] }
  //    Page MILLIONS : page: { vue: 'millions', affiche, e1, e2, date } (équipes et date du calcul ; affiche suit les clés de LIGNES_MILLIONS).
  function controler(meres, opts) {
    opts = opts || {}; var L = M.lire(meres), V = M.verdict(L), H = M.hierarchie(L), c = { meres: meres.slice(), L: L, V: V, H: H, page: opts.page || null, match: opts.match || null, aujourdhui: opts.aujourdhui || null, archive: opts.archive || null };
    var R = CONSIGNES.filter(function (s) { return !opts.seulement || opts.seulement.indexOf(s.ou) >= 0; }).map(function (s) {
      var o; try { o = s.controle(c); } catch (x) { o = { erreurs: [X('le contrôle a échoué : ' + x.message, 'surveillant : contrôle impossible', s.etape)] }; }
      var etat = !o ? 'na' : o.erreurs && o.erreurs.length ? 'erreur' : o.aTrancher && o.aTrancher.length ? 'atrancher' : 'ok';
      var norm = function (x, et) { var y = typeof x === 'string' ? X(x, 'étape ' + s.etape + ' — ' + ETAPES[s.etape - 1].nom.toLowerCase(), s.etape) : x; return { texte: y.t, point: y.p, etapePoint: y.e || s.etape, regleMoteur: y.r, etat: et }; };
      var der = o ? (o.erreurs || []).map(function (x) { return norm(x, 'erreur'); }).concat((o.aTrancher || []).map(function (x) { return norm(x, 'atrancher'); })) : [];
      return { id: s.id, etape: s.etape, ou: s.ou, mots: s.mots, regle: s.regle, source: s.source, etat: etat, details: der.map(function (d) { return d.texte; }), derapages: der }; });
    // ce que le moteur ne respecte pas, et où il dérape : dans l'ordre du système (étape du point, puis ordre des règles du verdict) ; les erreurs avant les points à trancher
    var D = []; R.forEach(function (r) { r.derapages.forEach(function (d) { D.push({ id: r.id, mots: r.mots, regle: r.regle, texte: d.texte, point: d.point, etape: d.etapePoint, regleMoteur: d.regleMoteur, etat: d.etat }); }); });
    var rang = function (d) { return d.etape * 100 + (d.regleMoteur && ORDRE.indexOf(d.regleMoteur) >= 0 ? ORDRE.indexOf(d.regleMoteur) : 50) + (d.etat === 'erreur' ? 0 : 1000); };
    D.sort(function (a, b) { return rang(a) - rang(b); });
    var Dl = V.duel, duelInfo = Dl ? { type: Dl.type, nom: Dl.nom, sous: Dl.sous, texte: Dl.texte, approche: DUELS[Dl.type], verification: Dl.verification || null } : null;
    return { duel: duelInfo, resultats: R, erreurs: R.filter(function (r) { return r.etat === 'erreur'; }).length, aTrancher: R.filter(function (r) { return r.etat === 'atrancher'; }).length, derapages: D, premier: D[0] || null,
      trace: (V.etapes || []).map(function (x) { return { etape: x.etape, nom: REGLES[x.etape] || x.etape, resultat: x.resultat, avant: x.avant, qualificatif: !!x.qualificatif, derapages: D.filter(function (d) { return d.regleMoteur === x.etape; }).map(function (d) { return { id: d.id, etat: d.etat }; }) }; }), decidePar: V.decision.etape };
  }

  var API = { version: '1.9.0', X: X, APPROCHE: APPROCHE, DUELS: DUELS, ETAPES: ETAPES, REGLES: REGLES, ORDRE: ORDRE, CONSIGNES: CONSIGNES, controler: controler, attendu: attendu, attenduMillions: attenduMillions };
  root.KOUN_SURVEILLANT = API;
  if (NODE && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
