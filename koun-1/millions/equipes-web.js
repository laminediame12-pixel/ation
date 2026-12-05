/* Boutons 🌐 « État des équipes sur le web » du panneau INFORMATION 4D et champ « 📊 5 DERNIERS MATCHS ».
   Propriétaire, 2026-12-05 : « Il est possible dans le champ de saisie les informations des équipes avoir un bouton accès à l'internet pour récolter
   les données statistiques des deux équipes concernées c'est-à-dire pour avoir l'état potentiel de l'équipe », puis « Créé un champ où affiche la
   performance des deux équipes sur leurs 5 derniers matchs récents après avoir cliqué bouton Face-à-face des deux équipes ».
   - « 🌐 Forme : équipe » ouvre une recherche Google de l'équipe dans le navigateur du téléphone (pont KounApp.ouvrirWeb dans l'APK, nouvel onglet ailleurs).
   - « 🌐 Face-à-face » ouvre sous les boutons le champ des 5 derniers matchs des deux équipes, lus chez football-data.org avec la clé gratuite de
     l'utilisateur (gardée sur l'appareil) : dans l'APK par le pont KounApp.lireWeb (Java, permission INTERNET de MILLIONS), ailleurs par fetch.
     Le champ garde le lien de la recherche Google du match.
   Ces données du web ne changent ni le thème ni le verdict de Koun (affichage = moteur).
   Recopié dans 1.html par outils/millions_equipes_web.js, entre les marqueurs KOUN-EQUIPES-WEB. */
(function (root) {
  'use strict';
  var doc = root.document, $ = function (i) { return doc.getElementById(i); };
  var BASE = 'https://www.google.com/search?hl=fr&q=';
  var API = 'https://api.football-data.org/v4/', INSCRIPTION = 'https://www.football-data.org/client/register';
  // les 12 compétitions de l'offre gratuite de football-data.org (codes du fournisseur), dans l'ordre où l'on y cherche une équipe
  var CODES = ['PL', 'ELC', 'PD', 'SA', 'BL1', 'FL1', 'DED', 'PPL', 'BSA', 'CL', 'EC', 'WC'];
  // noms de la page (liste des compétitions, archive), écrits comme norm() les rend → code du fournisseur
  var COMP = { 'premier league': 'PL', 'championship': 'ELC', 'liga': 'PD', 'serie a': 'SA', 'bundesliga': 'BL1', 'ligue 1': 'FL1',
    'ligue des champions': 'CL', 'euro': 'EC', 'coupe du monde': 'WC', 'pays bas': 'DED', 'eredivisie': 'DED', 'championnat des pays bas eredivisie': 'DED',
    'portugal': 'PPL', 'liga portugal': 'PPL', 'primeira liga': 'PPL', 'championnat du portugal liga portugal': 'PPL',
    'bresil': 'BSA', 'brasileirao': 'BSA', 'championnat du bresil serie a': 'BSA' };
  var CLE = 'millions_cle_fd', LISTE = 'millions_fd_equipes_', JOURS_LISTE = 14, LISTES_PAR_CLIC = 6, JOURS_MATCHS = 150, MEMO_MS = 5 * 60 * 1000;
  var propre = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var stock = {
    lire: function (k) { try { return root.localStorage.getItem(k); } catch (e) { return null; } },
    ecrire: function (k, v) { try { if (v == null) root.localStorage.removeItem(k); else root.localStorage.setItem(k, v); } catch (e) {} }
  };

  // ---------- adresses des boutons 🌐 ----------
  // la compétition aide Google à reconnaître l'équipe (Dundee, Inter…) ; pas pour une simulation FIFA
  function competition() {
    var c = propre(($('infoCompetition') || {}).value);
    return /simulation/i.test(c) ? '' : propre(c.replace(/[()]/g, ' '));
  }
  function adresses() {
    var a = propre(($('infoHome') || {}).value), b = propre(($('infoAway') || {}).value), c = competition();
    return {
      a: a, b: b,
      ua: a ? BASE + encodeURIComponent(a + ' football' + (c ? ' ' + c : '')) : '',
      ub: b ? BASE + encodeURIComponent(b + ' football' + (c ? ' ' + c : '')) : '',
      um: a && b ? BASE + encodeURIComponent(a + ' vs ' + b) : ''
    };
  }

  // ---------- noms d'équipes : le nom saisi (souvent en français) face aux noms du fournisseur ----------
  function norm(s) {
    s = String(s == null ? '' : s);
    if (s.normalize) s = s.normalize('NFD').replace(/[̀-ͯ]/g, '');
    return s.toLowerCase().replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  var VIDES = ' fc cf afc cfc acf sc ac as ssc ss us rc cd ud sd ca club de del da do e la le les of the fk sk sv vfb vfl tsg bv bsc ogc sco aj hsc osc sad sbv fsv kv krc rsc ec se cr calcio futbol football fussball clube balompie ';
  var MOTS = { munich: 'munchen', fribourg: 'freiburg', cologne: 'koln', mayence: 'mainz', breme: 'bremen', hambourg: 'hamburger', francfort: 'frankfurt',
    wolfsbourg: 'wolfsburg', augsbourg: 'augsburg', nuremberg: 'nurnberg', naples: 'napoli', rome: 'roma', turin: 'torino', florence: 'fiorentina', genes: 'genoa',
    venise: 'venezia', parme: 'parma', seville: 'sevilla', barcelone: 'barcelona', majorque: 'mallorca', valence: 'valencia', gerone: 'girona', saragosse: 'zaragoza',
    lisbonne: 'lisboa', haye: 'haag', rennes: 'rennais', man: 'manchester', utd: 'united', spurs: 'tottenham', wolves: 'wolverhampton', losc: 'lille', bilbao: 'athletic',
    gladbach: 'monchengladbach' };
  var PHRASES = { psg: 'paris saint germain', 'paris sg': 'paris saint germain', om: 'olympique marseille', ol: 'olympique lyonnais', asse: 'saint etienne',
    'inter milan': 'inter', 'inter milano': 'inter', 'milan ac': 'milan', 'sporting lisbonne': 'sporting cp', 'sporting portugal': 'sporting cp' };
  function mots(s, saisi) {
    var n = norm(s), vus = {};
    if (saisi && PHRASES[n]) n = PHRASES[n];
    return n.split(' ').filter(function (m) { return m.length > 1 && !/^\d+$/.test(m) && VIDES.indexOf(' ' + m + ' ') < 0; })
      .map(function (m) { return saisi && MOTS[m] ? MOTS[m] : m; })
      .filter(function (m) { if (vus[m]) return false; vus[m] = 1; return true; });
  }
  // part des mots saisis retrouvés, plus la part des mots du nom du fournisseur. Il faut retrouver tous les mots du nom le plus court (deux mots au plus),
  // ou les deux tiers des mots saisis. Un mot de 4 lettres ou plus peut en commencer un autre, sauf hors de la compétition choisie (strict) :
  // là, seuls les mots identiques comptent (Queen's Park n'est pas Queens Park Rangers).
  function accord(tt, ct, strict) {
    var m = 0, ex = 0, pris = {};
    for (var i = 0; i < tt.length; i++) {
      for (var j = 0; j < ct.length; j++) {
        var t = tt[i], c = ct[j];
        if (pris[j]) continue;
        if (t === c || (!strict && t.length >= 4 && c.length >= 4 && (c.indexOf(t) === 0 || t.indexOf(c) === 0))) { m++; if (t === c) ex++; pris[j] = 1; break; }
      }
    }
    var requis = Math.min(ct.length, tt.length <= 2 ? tt.length : Math.ceil(tt.length * 0.66));
    return m && m >= requis ? m / tt.length + 0.5 * m / ct.length + 0.01 * ex : 0;
  }
  function chercher(nom, liste, strict) {
    var tt = mots(nom, true), brut = propre(nom), res = [];
    if (!tt.length) return null;
    (liste || []).forEach(function (e) {
      var s = Math.max(accord(tt, mots(e.name), strict), accord(tt, mots(e.shortName), strict), /^[A-Z0-9]{2,4}$/.test(brut) && brut === e.tla ? 2 : 0);
      if (s) res.push({ s: s, e: e });
    });
    if (!res.length) return null;
    res.sort(function (x, y) { return y.s - x.s; });
    if (res.length > 1 && res[1].s >= res[0].s - 0.05) {
      return { ambigu: res.filter(function (r) { return r.s >= res[0].s - 0.05; }).slice(0, 4).map(function (r) { return r.e.shortName || r.e.name; }) };
    }
    return { equipe: res[0].e };
  }
  function codeCompetition() { return COMP[norm(($('infoCompetition') || {}).value)] || ''; }

  // ---------- lecture de football-data.org ----------
  function lireCle() { var c = stock.lire(CLE); return c && /^[A-Za-z0-9_-]{16,100}$/.test(c) ? c : ''; }
  var attente = {}, nDemandes = 0;
  // réponse du pont Java (KounApp.lireWeb) : la page reçoit le code HTTP (0 : pas de réponse) et le texte
  root.kounReponseWeb = function (id, code, texte) {
    var f = attente[id];
    if (f) { delete attente[id]; f({ code: +code || 0, texte: texte == null ? '' : String(texte) }); }
  };
  function erreur(type, code, message, navigateur) { return { type: type, code: code, message: message || '', navigateur: !!navigateur }; }
  function lire(chemin) {
    var cle = lireCle(), url = API + chemin, app = root.KounApp, p;
    if (!cle) return Promise.reject(erreur('cle', 0));
    if (app && typeof app.lireWeb !== 'function') return Promise.reject(erreur('ancienne', 0));
    if (app) {
      p = new Promise(function (ok) {
        var id = 'kew' + (++nDemandes);
        attente[id] = ok;
        setTimeout(function () { if (attente[id]) { delete attente[id]; ok({ code: 0, texte: 'pas de réponse en 25 s' }); } }, 25000);
        try { app.lireWeb(id, url, cle); } catch (e) { delete attente[id]; ok({ code: 0, texte: String(e && e.message || e) }); }
      });
    } else if (typeof root.fetch === 'function') {
      p = root.fetch(url, { headers: { 'X-Auth-Token': cle } }).then(function (r) {
        return r.text().then(function (t) { return { code: r.status, texte: t }; });
      }, function (e) { return { code: 0, texte: String(e && e.message || e), navigateur: true }; });
    } else return Promise.reject(erreur('http', 0, 'fetch absent', true));
    return p.then(function (r) {
      var j = null;
      try { j = r.texte ? JSON.parse(r.texte) : null; } catch (e) {}
      if (r.code === 200 && j) return j;
      throw erreur('http', r.code, j && j.message ? String(j.message) : (r.code ? String(r.texte || '').slice(0, 200) : r.texte), r.navigateur);
    });
  }
  function listeGardee(code) {
    var s = stock.lire(LISTE + code), o = null;
    try { o = s ? JSON.parse(s) : null; } catch (e) {}
    return o && Array.isArray(o.e) && Date.now() - o.t < JOURS_LISTE * 864e5 ? o.e : null;
  }
  function chargerListe(code) {
    return lire('competitions/' + code + '/teams').then(function (j) {
      var e = (j.teams || []).filter(function (t) { return t && t.id; }).map(function (t) { return { id: t.id, name: t.name || '', shortName: t.shortName || '', tla: t.tla || '' }; });
      stock.ecrire(LISTE + code, JSON.stringify({ t: Date.now(), e: e }));
      return e;
    });
  }
  // les deux équipes dans les listes des compétitions : celle choisie d'abord, puis les autres ; au plus LISTES_PAR_CLIC listes lues par clic
  function trouverEquipes(a, b, code) {
    var ordre = (code ? [code] : []).concat(CODES.filter(function (c) { return c !== code; }));
    var r = { a: null, b: null, ambA: null, ambB: null, limite: null, incomplet: 0 }, i = 0, lues = 0;
    function essayer(L, c) {
      [['a', a, 'ambA'], ['b', b, 'ambB']].forEach(function (k) {
        if (r[k[0]] || r[k[2]]) return;
        var t = chercher(k[1], L, c !== code);
        if (t && t.equipe) r[k[0]] = { id: t.equipe.id, name: t.equipe.name, shortName: t.equipe.shortName, tla: t.equipe.tla, code: c };
        else if (t && t.ambigu) r[k[2]] = t.ambigu;
      });
    }
    function suite() {
      if ((r.a || r.ambA) && (r.b || r.ambB)) return Promise.resolve(r);
      if (i >= ordre.length) return Promise.resolve(r);
      var c = ordre[i], L = listeGardee(c);
      if (L) { i++; essayer(L, c); return suite(); }
      if (lues >= LISTES_PAR_CLIC) { r.incomplet = ordre.length - i; return Promise.resolve(r); }
      lues++;
      return chargerListe(c).then(function (L2) { i++; essayer(L2, c); return suite(); }, function (e) {
        if (e.code === 429) { r.limite = e; return r; }
        if ((e.code === 403 || e.code === 404) && !/token/i.test(e.message)) { i++; return suite(); } // compétition hors de l'offre : on passe
        throw e;
      });
    }
    return suite();
  }
  function ligneMatch(x, id) {
    var dom = x.homeTeam.id === id, s = x.score || {}, ft = s.fullTime || {}, h = ft.home, a = ft.away, tab = '';
    if (s.duration === 'PENALTY_SHOOTOUT') {
      var rt = s.regularTime || {}, et = s.extraTime || {}, p = s.penalties || {};
      if (rt.home != null && rt.away != null) { h = rt.home + (et.home || 0); a = rt.away + (et.away || 0); }
      else if (p.home != null && p.away != null && h != null && a != null) { h -= p.home; a -= p.away; }
      if (s.winner === 'HOME_TEAM' || s.winner === 'AWAY_TEAM') tab = (s.winner === 'HOME_TEAM') === dom ? 'gagné' : 'perdu';
    }
    if (h == null || a == null) return null;
    var pour = dom ? h : a, contre = dom ? a : h, adv = (dom ? x.awayTeam : x.homeTeam) || {};
    return { date: x.utcDate, dom: dom, adv: adv.shortName || adv.name || '?', pour: pour, contre: contre, res: pour > contre ? 'V' : pour < contre ? 'D' : 'N',
      comp: (x.competition && (x.competition.code || x.competition.name)) || '', tab: tab };
  }
  var memo = {};
  function derniersMatchs(id) {
    var m = memo[id];
    if (m && Date.now() - m.t < MEMO_MS) return Promise.resolve(m.l);
    var j = function (d) { return new Date(d).toISOString().slice(0, 10); }, t = Date.now();
    var dates = 'teams/' + id + '/matches?status=FINISHED&dateFrom=' + j(t - JOURS_MATCHS * 864e5) + '&dateTo=' + j(t + 864e5);
    return lire(dates).catch(function (e) {
      if (e.code === 400 && !/token/i.test(e.message)) return lire('teams/' + id + '/matches?status=FINISHED'); // période refusée : la saison en cours
      throw e;
    }).then(function (r) {
      var l = (r.matches || []).filter(function (x) { return x && (x.status === 'FINISHED' || x.status === 'AWARDED') && x.homeTeam && x.awayTeam; })
        .sort(function (x, y) { return String(y.utcDate).localeCompare(String(x.utcDate)); })
        .map(function (x) { return ligneMatch(x, id); }).filter(Boolean).slice(0, 5);
      memo[id] = { t: Date.now(), l: l };
      return l;
    });
  }
  function bilan(l) {
    var b = { v: 0, n: 0, d: 0, bp: 0, bc: 0, j: l.length };
    l.forEach(function (m) { b[m.res === 'V' ? 'v' : m.res === 'N' ? 'n' : 'd']++; b.bp += m.pour; b.bc += m.contre; });
    b.pts = 3 * b.v + b.n; b.sur = 3 * l.length;
    return b;
  }
  function texteErreur(e) {
    if (!e) return 'Erreur inconnue.';
    if (e.type === 'cle') return 'Aucune clé football-data.org enregistrée.';
    if (e.type === 'ancienne') return 'Cette version de l’application ne sait pas lire internet : installez la nouvelle version de MILLIONS.';
    var m = String(e.message || ''), c = e.code;
    if (/token/i.test(m)) return 'Clé refusée par football-data.org : vérifiez-la (⚙ Clé).';
    if (c === 429) { var s = /(\d+)\s*sec/i.exec(m); return 'Limite de football-data.org atteinte (10 demandes par minute) : réessayez dans ' + (s ? s[1] + ' s' : 'une minute') + '.'; }
    if (c === 0) {
      return e.navigateur ? 'Le navigateur n’a pas pu lire football-data.org (pas de connexion, ou le site refuse une page ouverte depuis un fichier) : utilisez l’application MILLIONS.'
        : 'Pas de réponse de football-data.org : vérifiez la connexion internet du téléphone.' + (m ? ' (' + m + ')' : '');
    }
    if (c === 403) return 'football-data.org refuse cette demande pour votre offre' + (m ? ' : ' + m : '.');
    if (c === 404) return 'Introuvable chez football-data.org.';
    return 'football-data.org a répondu ' + c + (m ? ' : ' + m : '.');
  }

  // ---------- le champ ----------
  var etat = { seq: 0, noms: '' };
  function jjmm(iso) { var d = new Date(iso), p = function (n) { return (n < 10 ? '0' : '') + n; }; return isNaN(d) ? '' : p(d.getUTCDate()) + '/' + p(d.getUTCMonth() + 1); }
  function corps(h) { var c = $('kewFormeCorps'); if (c) c.innerHTML = h; }
  function formCle(msg) {
    var a = lireCle();
    return '<div class="kew-cle">' + (msg ? '<div class="kew-f-err">' + esc(msg) + '</div>' : '')
      + '<p>Pour lire ici les 5 derniers matchs des deux équipes, MILLIONS interroge <b>football-data.org</b> avec votre clé gratuite (offre gratuite : usage non commercial, 12 compétitions).</p>'
      + '<ol><li>Inscrivez-vous sur football-data.org : la clé arrive par e-mail.</li><li>Collez la clé ici et touchez Enregistrer. Elle reste sur cet appareil.</li></ol>'
      + '<div class="kew-cle-l"><input id="kewCle" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Clé football-data.org" value="' + esc(a) + '">'
      + '<button type="button" class="btn blue" data-kew-act="enregistrer">Enregistrer</button></div>'
      + '<div class="kew-cle-l"><a class="btn kew-b" data-kew="i" href="' + INSCRIPTION + '" target="_blank" rel="noopener noreferrer">🌐 S’inscrire sur football-data.org</a>'
      + (a ? '<button type="button" class="btn" data-kew-act="effacer">Effacer la clé</button>' : '') + '</div></div>';
  }
  function blocEquipe(saisi, eq, amb, m, b, enCours) {
    var h = '<div class="kew-eq">', nom = eq ? eq.shortName || eq.name : saisi, l = m && m.l || [];
    var tete = function (pastilles) { return '<div class="kew-eq-t"><b>' + esc(nom) + '</b>' + (pastilles || '') + '</div>'; };
    if (!eq) {
      return h + tete() + '<div class="kew-f-err">' + (amb ? 'Plusieurs équipes possibles : ' + esc(amb.join(', ')) + '. Précisez le nom.'
        : enCours ? 'Pas encore trouvée : recherche incomplète.' : 'Équipe introuvable dans les 12 compétitions de l’offre gratuite de football-data.org.') + '</div></div>';
    }
    if (m && m.er) return h + tete() + '<div class="kew-f-err">' + esc(texteErreur(m.er)) + '</div></div>';
    if (!l.length) return h + tete() + '<div class="kew-f-err">Aucun match terminé trouvé ces derniers mois.</div></div>';
    h += tete('<span class="kew-pills" title="du plus récent au plus ancien">' + l.map(function (z) { return '<i class="kew-r ' + z.res + '">' + z.res + '</i>'; }).join('') + '</span>');
    h += '<div class="kew-eq-s">' + b.v + ' V · ' + b.n + ' N · ' + b.d + ' D · ' + b.pts + ' pts sur ' + b.sur + ' · buts ' + b.bp + '–' + b.bc
      + (l.length < 5 ? ' · ' + l.length + (l.length > 1 ? ' matchs trouvés' : ' match trouvé') : '') + '</div><div class="kew-ms">';
    l.forEach(function (z) {
      h += '<div class="kew-m"><span class="d">' + jjmm(z.date) + '</span><span class="c">' + esc(z.comp) + '</span><span class="l">' + (z.dom ? 'dom.' : 'ext.')
        + '</span><span class="a">' + esc(z.adv) + '</span><span class="s">' + z.pour + '–' + z.contre + (z.tab ? ' <small>tab ' + (z.tab === 'gagné' ? '✓' : '✗') + '</small>' : '')
        + '</span><i class="kew-r ' + z.res + '">' + z.res + '</i></div>';
    });
    return h + '</div></div>';
  }
  function rendre(U, r, ms, code) {
    var x = [[U.a, r.a, r.ambA, ms[0]], [U.b, r.b, r.ambB, ms[1]]], h = '';
    var bil = x.map(function (e) { return e[3] && e[3].l && e[3].l.length ? bilan(e[3].l) : null; });
    var nom = function (e) { return e[1] ? e[1].shortName || e[1].name : e[0]; };
    if (bil[0] && bil[1]) {
      h += '<div class="kew-f-comp">Points pris : <b>' + esc(nom(x[0])) + '</b> ' + bil[0].pts + '/' + bil[0].sur + ' · <b>' + esc(nom(x[1])) + '</b> ' + bil[1].pts + '/' + bil[1].sur + '</div>';
    }
    x.forEach(function (e, i) { h += blocEquipe(e[0], e[1], e[2], e[3], bil[i], !!(r.limite || r.incomplet)); });
    if (r.limite) h += '<div class="kew-f-err">' + esc(texteErreur(r.limite)) + '</div>';
    else if (r.incomplet) h += '<div class="kew-f-err">Recherche incomplète : ' + r.incomplet + ' compétition' + (r.incomplet > 1 ? 's' : '') + ' pas encore lue' + (r.incomplet > 1 ? 's' : '') + ' (10 demandes par minute chez football-data.org). Touchez encore Face-à-face dans une minute.</div>';
    var comp = propre(($('infoCompetition') || {}).value);
    if (comp && !code && !/simulation/i.test(comp)) h += '<div class="kew-f-av">⚠ « ' + esc(comp) + ' » n’est pas dans l’offre gratuite de football-data.org : seuls les matchs de ses 12 compétitions apparaissent.</div>';
    return h + '<div class="kew-f-note">V victoire · N nul · D défaite, du plus récent au plus ancien ; tab : tirs au but. Source : football-data.org (offre gratuite, 12 compétitions). Ces données ne changent ni le thème ni le verdict de Koun.</div>';
  }
  function afficherForme() {
    var U = adresses(), seq = ++etat.seq, f = $('kewForme');
    if (!f) return;
    etat.noms = U.a + '|' + U.b; f.hidden = false; majBoutons();
    if (!lireCle()) { corps(formCle('')); return; }
    var code = codeCompetition();
    corps('<div class="kew-f-att">Recherche de ' + esc(U.a) + ' et de ' + esc(U.b) + ' chez football-data.org…</div>');
    trouverEquipes(U.a, U.b, code).then(function (r) {
      if (seq !== etat.seq) return;
      corps('<div class="kew-f-att">Lecture des derniers matchs…</div>');
      return Promise.all([r.a, r.b].map(function (e) {
        return e ? derniersMatchs(e.id).then(function (l) { return { l: l }; }, function (er) { return { er: er }; }) : null;
      })).then(function (ms) {
        if (seq !== etat.seq) return;
        var refus = ms.filter(function (m) { return m && m.er && /token/i.test(m.er.message || ''); })[0];
        corps(refus ? formCle(texteErreur(refus.er)) : rendre(U, r, ms, code)); // clé refusée : on la redemande
      });
    }).catch(function (er) {
      if (seq !== etat.seq) return;
      if (er && (er.type === 'cle' || /token/i.test(er.message || ''))) { corps(formCle(texteErreur(er))); return; }
      corps('<div class="kew-f-err">' + esc(texteErreur(er)) + '</div><div class="kew-cle-l"><button type="button" class="btn" data-kew-act="reessayer">Réessayer</button></div>');
    });
  }
  function agir(quoi) {
    var f = $('kewForme');
    if (quoi === 'fermer') { if (f) f.hidden = true; etat.seq++; return; }
    if (quoi === 'cle') { etat.seq++; corps(formCle('')); return; }
    if (quoi === 'effacer') { stock.ecrire(CLE, null); etat.seq++; corps(formCle('Clé effacée.')); return; }
    if (quoi === 'reessayer') { afficherForme(); return; }
    if (quoi === 'enregistrer') {
      var v = String(($('kewCle') || {}).value || '').replace(/\s+/g, '');
      if (!/^[A-Za-z0-9_-]{16,100}$/.test(v)) { etat.seq++; corps(formCle('Ce texte ne ressemble pas à une clé football-data.org (une suite de 32 lettres et chiffres, reçue par e-mail).')); return; }
      stock.ecrire(CLE, v);
      if (lireCle() !== v) { corps(formCle('La clé n’a pas pu être gardée sur cet appareil.')); return; }
      afficherForme();
    }
  }

  // ---------- la ligne des boutons ----------
  function style() {
    if ($('koun-equipes-web-style')) return;
    var s = doc.createElement('style'); s.id = 'koun-equipes-web-style';
    s.textContent = '.kew-btns{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:1px}'
      + '.kew-b{display:block;text-align:center;text-decoration:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;letter-spacing:0}'
      + '.kew-b[data-kew="m"]{grid-column:1/-1}'
      + '.kew-b.off{opacity:.45;cursor:default}'
      + '.kew-note{color:#6f94a7;font-size:7px;font-weight:600;letter-spacing:0;line-height:1.35}'
      + '.kew-msg{color:#ffd45b;font-size:8px;font-weight:700;letter-spacing:0;min-height:0}.kew-msg:empty{display:none}'
      + '.kew-forme{display:grid;gap:6px;min-width:0;margin-top:2px;padding:7px;border:1px solid rgba(111,148,167,.45);border-radius:8px;background:rgba(3,16,28,.6);letter-spacing:0;text-transform:none}'
      + '.kew-forme[hidden]{display:none}'
      + '.kew-f-tete{display:flex;justify-content:space-between;align-items:center;gap:6px}.kew-f-tete b{color:#8fe3ff;font-size:9px;letter-spacing:.04em}'
      + '.kew-f-btn{background:none;border:1px solid rgba(111,148,167,.5);border-radius:6px;color:#cfe9f5;font:inherit;font-size:9px;font-weight:700;padding:3px 7px;margin-left:4px;cursor:pointer}'
      + '.kew-f-corps{display:grid;gap:6px;min-width:0}'
      + '.kew-f-comp{font-size:9px;font-weight:600;color:#dff7ff}'
      + '.kew-eq{display:grid;gap:3px;min-width:0;border-top:1px solid rgba(111,148,167,.25);padding-top:6px}'
      + '.kew-eq-t{display:flex;justify-content:space-between;align-items:center;gap:6px;min-width:0}'
      + '.kew-eq-t b{font-size:10px;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}'
      + '.kew-pills{display:flex;gap:2px;flex:none}'
      + '.kew-r{display:inline-block;width:14px;height:14px;line-height:14px;border-radius:3px;text-align:center;font-style:normal;font-size:8px;font-weight:800;color:#fff}'
      + '.kew-r.V{background:#1f9d55}.kew-r.N{background:#6b7f8c}.kew-r.D{background:#c0392b}'
      + '.kew-eq-s{font-size:8px;font-weight:600;color:#9fc3d4}'
      + '.kew-ms{display:grid;gap:2px}'
      + '.kew-m{display:grid;grid-template-columns:30px 28px 24px minmax(0,1fr) auto 14px;gap:4px;align-items:center;font-size:9px;color:#dff7ff}'
      + '.kew-m .d,.kew-m .c,.kew-m .l{color:#8fb3c4;font-size:8px;white-space:nowrap;overflow:hidden}'
      + '.kew-m .a{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}'
      + '.kew-m .s{font-weight:700;white-space:nowrap}.kew-m small{font-size:7px;font-weight:600;color:#9fc3d4}'
      + '.kew-f-att{font-size:9px;color:#9fc3d4}.kew-f-err{font-size:9px;font-weight:600;color:#ffd45b}.kew-f-av{font-size:8px;color:#ffd45b}'
      + '.kew-f-note{font-size:7px;font-weight:600;color:#6f94a7;line-height:1.35}'
      + '.kew-f-g{font-size:9px;font-weight:700;color:#8fe3ff;text-decoration:none}'
      + '.kew-cle{display:grid;gap:5px;font-size:9px;color:#dff7ff;line-height:1.35}.kew-cle p,.kew-cle ol{margin:0}.kew-cle ol{padding-left:16px}'
      + '.kew-cle-l{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.kew-cle-l input{flex:1 1 150px;min-width:0}.kew-cle-l .kew-b{flex:1 1 auto}';
    doc.head.appendChild(s);
  }

  function ligne() {
    var x = $('infoAway'), lab = x && x.closest ? x.closest('label') : null;
    if (!lab || $('kewLigne')) return $('kewLigne');
    var d = doc.createElement('div');
    d.className = 'control-field control-field-wide kew'; d.id = 'kewLigne';
    d.innerHTML = '<span>🌐 ÉTAT DES ÉQUIPES SUR LE WEB</span>'
      + '<div class="kew-btns"><a class="btn kew-b" data-kew="a" target="_blank" rel="noopener noreferrer"></a>'
      + '<a class="btn kew-b" data-kew="b" target="_blank" rel="noopener noreferrer"></a>'
      + '<a class="btn kew-b" data-kew="m" target="_blank" rel="noopener noreferrer"></a></div>'
      + '<div class="kew-msg" id="kewMsg" role="status"></div>'
      + '<div class="kew-forme" id="kewForme" hidden><div class="kew-f-tete"><b>📊 5 DERNIERS MATCHS</b><span>'
      + '<button type="button" class="kew-f-btn" data-kew-act="cle">⚙ Clé</button><button type="button" class="kew-f-btn" data-kew-act="fermer" aria-label="Fermer">✕</button></span></div>'
      + '<div class="kew-f-corps" id="kewFormeCorps" role="status"></div>'
      + '<a class="kew-f-g" data-kew="g" target="_blank" rel="noopener noreferrer">🌐 Recherche Google du match</a></div>'
      + '<div class="kew-note">Forme et classement s’ouvrent dans le navigateur (recherche Google). Face-à-face montre ici les 5 derniers matchs des deux équipes (football-data.org). Ces données ne changent ni le thème ni le verdict de Koun.</div>';
    lab.parentNode.insertBefore(d, lab.nextSibling);
    d.addEventListener('click', cliquer);
    return d;
  }

  function majBoutons() {
    var d = ligne(); if (!d) return;
    var U = adresses(), L = { a: [U.ua, U.a ? 'Forme : ' + U.a : 'Forme de l’équipe domicile'], b: [U.ub, U.b ? 'Forme : ' + U.b : 'Forme de l’équipe extérieure'],
      m: [U.um, U.a && U.b ? 'Face-à-face : ' + U.a + ' – ' + U.b : 'Face-à-face des deux équipes'] };
    [].forEach.call(d.querySelectorAll('.kew-btns [data-kew]'), function (b) {
      var k = b.getAttribute('data-kew'), url = L[k][0], t = '🌐 ' + L[k][1];
      if (b.textContent !== t) b.textContent = t;
      b.title = t;
      if (url) { b.setAttribute('href', url); b.classList.remove('off'); b.removeAttribute('aria-disabled'); }
      else { b.removeAttribute('href'); b.classList.add('off'); b.setAttribute('aria-disabled', 'true'); }
    });
    // le champ des 5 derniers matchs se ferme quand les équipes changent ; son lien Google suit le match
    var f = $('kewForme'), g = f && f.querySelector('[data-kew="g"]');
    if (f && !f.hidden && etat.noms !== U.a + '|' + U.b) { f.hidden = true; etat.seq++; }
    if (g) { if (U.um) g.setAttribute('href', U.um); else g.removeAttribute('href'); }
  }

  function dire(t) { var m = $('kewMsg'); if (m) m.textContent = t || ''; }

  function ouvrirLien(ev, url) {
    var app = root.KounApp;
    if (app) {
      // dans l'application, la page ne quitte jamais l'écran : le navigateur du téléphone ouvre l'adresse
      ev.preventDefault();
      if (typeof app.ouvrirWeb === 'function') {
        try { app.ouvrirWeb(url); dire(''); } catch (e) { dire('Le navigateur n’a pas pu s’ouvrir : ' + (e && e.message || e)); }
      } else dire('Cette version de l’application ne sait pas ouvrir le navigateur : installez la nouvelle version de MILLIONS.');
      return;
    }
    dire(''); // dans un navigateur : le lien s'ouvre dans un nouvel onglet
  }

  function cliquer(ev) {
    var t = ev.target && ev.target.closest ? ev.target : null; if (!t) return;
    var act = t.closest('[data-kew-act]');
    if (act) { ev.preventDefault(); agir(act.getAttribute('data-kew-act')); return; }
    var b = t.closest('[data-kew]'); if (!b) return;
    var k = b.getAttribute('data-kew');
    if (k === 'a' || k === 'b' || k === 'm') majBoutons();
    var url = b.getAttribute('href');
    if (k === 'm') { ev.preventDefault(); if (!url) { dire('Saisissez les deux équipes.'); return; } dire(''); afficherForme(); return; }
    if (!url) { ev.preventDefault(); dire(k === 'g' ? 'Saisissez les deux équipes.' : 'Saisissez le nom de l’équipe.'); return; }
    ouvrirLien(ev, url);
  }

  function brancher() {
    style(); if (!ligne()) return;
    majBoutons();
    ['infoHome', 'infoAway', 'infoCompetition'].forEach(function (i) { var e = $(i); if (e) { e.addEventListener('input', majBoutons); e.addEventListener('change', majBoutons); } });
    var s = $('infoCompetitionListe'); if (s) s.addEventListener('change', function () { setTimeout(majBoutons, 0); });
    // les noms posés par la page (archive, coupon, fill) passent par updateInformation4D : on suit
    var u = root.updateInformation4D;
    if (typeof u === 'function' && !u.__kew) {
      var v = function () { var r = u.apply(this, arguments); try { majBoutons(); } catch (e) {} return r; };
      v.__kew = 1; root.updateInformation4D = v;
    }
  }

  root.kounEquipesWeb = { adresses: adresses, maj: majBoutons, competition: competition, codeCompetition: codeCompetition, mots: mots, chercher: chercher,
    bilan: bilan, ligneMatch: ligneMatch, afficherForme: afficherForme, texteErreur: texteErreur, CODES: CODES };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', brancher); else brancher();
})(window);
