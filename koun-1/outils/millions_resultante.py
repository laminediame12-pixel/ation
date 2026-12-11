# Fenêtre « RÉSULTANTE » de la page MILLIONS (millions/1.html), demande du propriétaire du 2026-12-04 :
# « Le bouton RÉSULTANTE : c'est ici qu'on va mettre les schémas Cercle des fronts, cartographie des fronts. » ; le 2026-12-05, la cartographie
# « Structure atomique » s'y ajoute (koun.html, outils/atome_page.js).
# 1. Fabrique millions/schemas-koun.js à partir des trois scripts de koun.html (cercle des fronts, cartographie des fronts, structure atomique). La logique est
#    recopiée telle quelle ; seuls changent les identifiants et les classes (préfixés kc, pour ne rien heurter dans la page) et les noms
#    globaux (KOUN_CERCLE, KOUN_CARTO, KOUN_ATOME). Chaque remplacement est compté : si koun.html change de forme, l'outil s'arrête au lieu de deviner.
# 2. Recopie ce fichier dans 1.html (bloc <!--KOUN-SCHEMAS-->, après le bloc du thème), ajoute la fenêtre RÉSULTANTE (bloc
#    <!--KOUN-RESULTANTE-->, avec la feuille de choix d'une figure de la cartographie) et son style, branche le bouton RÉSULTANTE de la barre,
#    et met la fenêtre à jour à chaque calcul du thème principal. Les fenêtres THÈME, CARRÉ et BASE ferment la fenêtre RÉSULTANTE, et
#    inversement. Les trois schémas reçoivent les quatre mères du thème principal de la page ; ils les lisent avec le noyau Koun.
# À passer après outils/millions_verdict.py, outils/millions_theme.py et outils/millions_carre.py, et après outils/atome_page.js (koun.html). Chaque retouche : déjà faite → ignorée ;
# sinon le texte d'origine doit être présent une seule fois. Contrôle : node outils/verifier_millions_resultante.js
import re
import sys
sys.dont_write_bytecode = True
sys.path.insert(0, '/home/user/ation/koun-1/outils')
import millions_blocage as BLOCAGE  # cartographie de blocage des maisons (2026-12-06, fichier 1 seulement)
import millions_saturation as SATURATION  # cartographie de saturation des maisons (2026-12-06, fichier 1 seulement)
import millions_activation as ACTIVATION  # cartographie d'activation des maisons (2026-12-06, fichier 1 seulement)
D = '/home/user/ation/koun-1/'
P = D + 'millions/1.html'

# ─── 1. millions/schemas-koun.js ───
k = open(D + 'koun.html', encoding='utf-8').read()
sc = [m.group(1) for m in re.finditer(r'<script[^>]*>(.*?)</script>', k, re.S)]
carto = [x for x in sc if 'window.CARTO=' in x]
cercle = [x for x in sc if 'window.CERCLE=' in x and 'cfSvg' in x]
atome = [x for x in sc if 'window.ATOME=' in x and 'atSvg' in x]
assert len(carto) == 1 and len(cercle) == 1, 'koun.html : scripts du cercle et de la cartographie introuvables'
assert len(atome) == 1, 'koun.html : script de la structure atomique introuvable (node outils/atome_page.js)'
carto, cercle, atome = carto[0], cercle[0], atome[0]


def renomme(src, paires, nom):
    for a, b, n in paires:
        c = src.count(a)
        assert c == n, '%s : « %s » trouvé %d fois, attendu %d' % (nom, a, c, n)
        src = src.replace(a, b)
    return src


cercle = renomme(cercle, [
    ("document.getElementById('cfSvg')", "document.getElementById('kcCercleSvg')", 2),
    ("document.getElementById('cfIns')", "document.getElementById('kcCercleIns')", 1),
    ('<marker id="cfo"', '<marker id="kcCfo"', 1),
    ('url(#cfo)', 'url(#kcCfo)', 2),
    ('<g class="m" ', '<g class="kc-m" ', 1),
    ("closest('g.m')", "closest('g.kc-m')", 1),
    ('class="mu"', 'class="kc-mu"', 1),
    ('window.CERCLE=', 'window.KOUN_CERCLE=', 1),
], 'cercle')
carto = renomme(carto, [
    ("document.getElementById('g')", "document.getElementById('kcGrille')", 3),
    ("document.getElementById('mode')", "document.getElementById('kcMode')", 1),
    ("document.getElementById('pkT')", "document.getElementById('kcPkT')", 1),
    ("document.getElementById('pkG')", "document.getElementById('kcPkG')", 1),
    ("document.getElementById('ovPk')", "document.getElementById('kcPk')", 3),
    ("b.id==='pkClose'", "b.id==='kcPkClose'", 1),
    ("b.id==='pkRaz'", "b.id==='kcPkRaz'", 1),
    ("document.getElementById('cartoRaz')", "document.getElementById('kcRaz')", 1),
    ("document.getElementById('carto')", "document.getElementById('kcCarto')", 2),
    ("d.className='fr'", "d.className='kc-fr'", 1),
    ('<details class="exp">', '<details class="kc-exp">', 2),
    ('<div class="rs">', '<div class="kc-rs">', 1),
    ('<div class="tbn">', '<div class="kc-tbn">', 1),
    ('<p class="s">', '<p class="kc-s">', 1),
    ('\'<g class="pk" ', '\'<g class="kc-pk" ', 1),
    ("closest('g.pk')", "closest('g.kc-pk')", 1),
    ('class="pkb', 'class="kc-pkb', 1),
    ('<span class="pkd">', '<span class="kc-pkd">', 1),
    ('window.CARTO=', 'window.KOUN_CARTO=', 1),
], 'carto')
atome = renomme(atome, [
    ("document.getElementById('atSvg')", "document.getElementById('kcAtomeSvg')", 2),
    ("document.getElementById('atIns')", "document.getElementById('kcAtomeIns')", 1),
    ("document.getElementById('atListe')", "document.getElementById('kcAtomeListe')", 1),
    ('<marker id="ato"', '<marker id="kcAto"', 1),
    ('url(#ato)', 'url(#kcAto)', 2),
    ('<g class="ap" ', '<g class="kc-ap" ', 1),
    ("closest('g.ap')", "closest('g.kc-ap')", 1),
    ('window.ATOME=', 'window.KOUN_ATOME=', 1),
], 'atome')
for nom, src in (('cercle', cercle), ('carto', carto), ('atome', atome)):
    assert '</script' not in src.lower() and '<!--' not in src, nom
    for vieux in ("'g'", "'mode'", 'ovPk', 'pkClose', 'pkRaz', 'cartoRaz', "'carto'", 'cfSvg', 'cfIns', '#cfo', 'window.CERCLE', 'window.CARTO',
                  "'atSvg'", "'atIns'", "'atListe'", '#ato)', '"ato"', 'window.ATOME'):
        assert vieux not in src, nom + ' garde ' + vieux
    # aucune autre classe que celles renommées ne doit sortir des schémas (sinon elle n'aurait pas de style dans la page)
    for c in re.findall(r'class="([^"\']+)', src):
        assert c.startswith('kc-'), nom + ' : classe non préfixée ' + c

ENTETE = '''/* koun — schémas des fronts de la fenêtre « RÉSULTANTE » de la page MILLIONS (millions/1.html).
   Demande du propriétaire (2026-12-04) : « Le bouton RÉSULTANTE : c'est ici qu'on va mettre les schémas Cercle des fronts, cartographie des fronts. »
   Fichier fabriqué par outils/millions_resultante.py, qui le recopie aussi dans 1.html : ne pas le modifier à la main.
   Le 2026-12-05, la cartographie « Structure atomique » s'y ajoute (koun.html, outils/atome_page.js).
   Les trois schémas sont ceux de koun.html, logique inchangée ; seuls les identifiants et les classes sont préfixés (kc…), et leurs points
   d'entrée s'appellent KOUN_CERCLE.maj(mères), KOUN_CARTO.maj(mères) et KOUN_ATOME.maj(mères). Ils lisent le thème avec le noyau Koun (KOUN_NOYAU) : la page leur
   donne les quatre mères de son thème principal (kounSchemasMaj, à la fin de ce fichier). */
'''
FIN = '''
/* Fenêtre RÉSULTANTE : ouverture, fermeture, mise à jour avec le thème principal de la page (window.MILLIONS.last.theme). */
(function (root) {
  'use strict';
  var d = root.document;
  function meres() {
    var t = root.MILLIONS && root.MILLIONS.last && root.MILLIONS.last.theme, K = root.KOUN_NOYAU;
    if (!t || !K) return null;
    var m = [1, 2, 3, 4].map(function (h) { return K.numero(t[h]); });
    return m.some(function (x) { return !x; }) ? null : m;
  }
  root.kounSchemasMaj = function () {
    var m = meres(), vide = d.getElementById('kcVide'), corps = d.getElementById('kcCorps');
    if (vide) vide.hidden = !!m;
    if (corps) corps.hidden = !m;
    if (!m) return;
    var K = root.KOUN_NOYAU, info = d.getElementById('kcTheme');
    if (info) info.textContent = 'Thème principal · mères ' + m.join('-') + ' : ' + m.map(function (n) { return K.nom(n); }).join(', ');
    if (root.KOUN_CERCLE) root.KOUN_CERCLE.maj(m);
    if (root.KOUN_CARTO) root.KOUN_CARTO.maj(m);
    if (root.KOUN_BLOCAGE) root.KOUN_BLOCAGE.maj(m);
    if (root.KOUN_ACTIVATION) root.KOUN_ACTIVATION.maj(m);
    if (root.KOUN_SATURATION) root.KOUN_SATURATION.maj(m);
    if (root.KOUN_ATOME) root.KOUN_ATOME.maj(m);
  };
  root.openResultWindow = function () {
    ['closeThemeWindow', 'closeSquareWindow', 'closeBaseWindow'].forEach(function (f) { if (typeof root[f] === 'function') root[f](); });
    root.kounSchemasMaj();
    var w = d.getElementById('resultWindow');
    if (w) { w.classList.add('open'); w.setAttribute('aria-hidden', 'false'); }
    var n = d.getElementById('navResultante');
    if (n) n.classList.add('active');
  };
  root.closeResultWindow = function () {
    var w = d.getElementById('resultWindow');
    if (w) { w.classList.remove('open'); w.setAttribute('aria-hidden', 'true'); }
    var n = d.getElementById('navResultante');
    if (n) n.classList.remove('active');
    var p = d.getElementById('kcPk');
    if (p) p.hidden = true;
  };
  var nav = d.getElementById('navResultante');
  if (nav) {
    nav.addEventListener('click', root.openResultWindow);
    nav.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); root.openResultWindow(); } });
  }
  var f = d.getElementById('resultWindowClose');
  if (f) f.addEventListener('click', root.closeResultWindow);
})(typeof window !== 'undefined' ? window : globalThis);
'''
module = (ENTETE + '\n/* ─── Cercle des fronts (koun.html) ─── */\n' + cercle.strip() + '\n\n/* ─── Cartographie des fronts (koun.html) ─── */\n' + carto.strip()
          + '\n\n/* ─── Cartographie de blocage des maisons (2026-12-06, outils/millions_blocage.py) ─── */\n' + BLOCAGE.SCRIPT.strip()
          + '\n\n/* ─── Cartographie d\'activation des maisons (2026-12-06, outils/millions_activation.py) ─── */\n' + ACTIVATION.SCRIPT.strip()
          + '\n\n/* ─── Cartographie de saturation des maisons (2026-12-06, outils/millions_saturation.py) ─── */\n' + SATURATION.SCRIPT.strip()
          + '\n\n/* ─── Structure atomique (koun.html) ─── */\n' + atome.strip() + '\n' + FIN)
open(D + 'millions/schemas-koun.js', 'w', encoding='utf-8').write(module)

# ─── 2. millions/1.html ───
s = open(P, encoding='utf-8').read()
assert '<!--/KOUN-THEME-->\n' in s, 'la fenêtre THÈME doit être recopiée avant : python3 outils/millions_theme.py'


def bloc(nom, contenu, apres_quoi):
    """Remplace le bloc <!--nom-->…<!--/nom--> s'il existe, sinon l'insère juste avant le texte apres_quoi (présent une seule fois)."""
    global s
    b = '<!--' + nom + '-->\n' + contenu + '<!--/' + nom + '-->\n'
    m = re.search(r'<!--' + nom + r'-->\n.*?<!--/' + nom + r'-->\n', s, re.S)
    if m:
        s = s[:m.start()] + b + s[m.end():]
    else:
        assert s.count(apres_quoi) == 1, nom + ' : point d\'insertion introuvable'
        s = s.replace(apres_quoi, b + apres_quoi)


def retouche(avant, apres, nom):
    global s
    if apres in s:
        return
    n = s.count(avant)
    assert n == 1, '%s : %d occurrence(s) du texte d\'origine' % (nom, n)
    s = s.replace(avant, apres)


# Couleurs : celles de koun.html en mode sombre (R1 bleu, R7 rouge, comme les niveaux activés de la fenêtre THÈME), fond et traits de la page.
VARS = ('--card:#061a2a;--ln:#1d4f6e;--tx:#dff7ff;--mu:#8ea9b8;--ac:#56ddff;'
        '--cr1:#6b8ff0;--cr7:#e06666;--cr1t:rgba(107,143,240,.18);--cr7t:rgba(224,102,102,.18)')
STYLE = ('<style id="koun-resultante-style">'
  '#resultWindow,#kcPk{' + VARS + '}'
  '#resultWindow .kc-vide{color:#ff6683;text-align:center;padding:30px;font-weight:900}'
  '#resultWindow .kc-theme{color:#8ea9b8;font-size:11px;text-align:center;margin:-4px 0 2px;letter-spacing:.04em}'
  '#resultWindow .kc-bloc{margin-top:12px;background:var(--card);border:1px solid var(--ln);border-radius:10px;padding:0 12px;color:var(--tx)}'
  '#resultWindow .kc-bloc>summary{cursor:pointer;padding:10px 0;font-weight:900;font-size:12px;letter-spacing:.08em;color:#7ceaff;list-style:none}'
  '#resultWindow .kc-bloc>summary::-webkit-details-marker{display:none}'
  '#resultWindow .kc-bloc>summary::after{content:"⌃";float:right;transform:rotate(180deg);transition:transform .15s}'
  '#resultWindow .kc-bloc[open]>summary::after{transform:none}#resultWindow .kc-bloc[open]{padding-bottom:12px}'
  # cercle des fronts (règles de #cercle dans koun.html)
  '#kcCercle svg{width:100%;max-width:860px;height:auto;display:block;margin:0 auto}'
  '#kcCercle svg text{fill:var(--tx);font-family:system-ui,sans-serif}'
  '#kcCercle .kc-lg2{font-size:12px;color:var(--mu);text-align:center;line-height:1.6}'
  '#kcCercle .kc-ins{font-size:13px;margin-top:8px;border-top:1px dashed var(--ln);padding-top:8px}'
  '#kcCercle .kc-ins b{color:#7ceaff}#kcCercle g.kc-m{cursor:pointer}'
  # cartographie des fronts (règles de #carto dans koun.html)
  '#kcCarto details.kc-exp{margin:6px 0;font-size:12.5px;color:var(--mu)}'
  '#kcCarto details.kc-exp>summary{cursor:pointer;font-weight:600;color:var(--ac)}'
  '#kcCarto .kc-s{color:var(--mu);margin:6px 0 10px;font-size:13px}'
  '#kcCarto .kc-bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:6px 0 12px}'
  '#kcCarto .kc-bar select{background:var(--card);color:var(--tx);border:1px solid var(--ln);border-radius:6px;padding:6px 9px;font:inherit;font-size:13px;max-width:100%}'
  '#kcCarto .kc-bar button{background:var(--card);color:var(--tx);border:1px solid var(--ln);border-radius:6px;padding:6px 12px;font:inherit;font-size:13px;cursor:pointer}'
  '#kcCarto .kc-lg{display:flex;gap:14px;flex-wrap:wrap;font-size:12px;color:var(--mu);margin-bottom:12px}'
  '#kcCarto .kc-lg i{display:inline-block;width:22px;height:4px;border-radius:2px;vertical-align:middle;margin-right:5px}'
  '#kcCarto .kc-pl{display:inline-flex;align-items:center;gap:5px;font-weight:700}'
  '#kcCarto .kc-pl i{width:14px;height:14px;border-radius:3px;border:3px solid;display:inline-block;margin:0}'
  '#kcCarto .kc-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}'
  '#kcCarto .kc-fr{min-width:0;background:#04121e;border:1px solid var(--ln);border-radius:10px;padding:8px}'
  '#kcCarto .kc-fr h2{font-size:15px;margin:2px 4px 0;color:var(--tx)}'
  '#kcCarto .kc-fr h2 small{color:var(--mu);font-weight:400;font-size:12px;margin-left:6px}'
  '#kcCarto .kc-fr .kc-rs{color:var(--mu);font-size:12px;margin:0 4px 2px}'
  '#kcCarto .kc-tbn{color:var(--mu);font-size:12px;margin:8px 4px 4px}'
  '#kcCarto svg{width:100%;height:auto;display:block}'
  '#kcCarto svg text{fill:var(--tx);font-family:system-ui,sans-serif}'
  '#kcCarto g.kc-pk{cursor:pointer}#kcCarto g.kc-pk:hover rect{stroke:var(--ac)}'
  # feuille de choix d'une figure (au-dessus de la barre de navigation)
  '.kc-ov{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:6000;display:flex;align-items:flex-end;justify-content:center}'
  '.kc-ov[hidden]{display:none}'
  '.kc-sh{background:#03111d;color:var(--tx);width:100%;max-width:640px;max-height:88vh;overflow:auto;border:1px solid #0873b6;border-bottom:0;'
  'border-radius:16px 16px 0 0;padding:14px 16px 24px;font-family:Inter,Roboto,Arial,sans-serif}'
  '.kc-sh h2{font-size:15px;margin:0 0 8px;color:#7ceaff}.kc-sm{font-size:12px;color:var(--mu);margin-bottom:8px}'
  '.kc-pkg{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:6px}'
  '.kc-pkb{display:flex;align-items:center;gap:8px;font:inherit;font-size:12px;padding:6px 8px;border:2px solid var(--ln);border-radius:8px;'
  'background:var(--card);color:var(--tx);cursor:pointer;text-align:left}'
  '.kc-pkb.on{border-color:var(--ac);font-weight:700}.kc-pkb:hover{border-color:var(--ac)}'
  '.kc-pkd{display:flex;flex-direction:column;gap:2px;min-width:20px}'
  '.kc-rw{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 0}'
  '.kc-b{font:inherit;font-size:13px;padding:8px 12px;border:1px solid var(--ln);border-radius:8px;background:var(--card);color:var(--tx);cursor:pointer}'
  # structure atomique (règles de #atome dans koun.html)
  '#kcAtome svg{width:100%;max-width:620px;height:auto;display:block;margin:0 auto}'
  '#kcAtome svg text{fill:var(--tx);font-family:system-ui,sans-serif}#kcAtome g.kc-ap{cursor:pointer}'
  '#kcAtome details.kc-exp{margin:6px 0;font-size:12.5px;color:var(--mu)}#kcAtome details.kc-exp>summary{cursor:pointer;font-weight:600;color:var(--ac)}'
  '#kcAtome .kc-s{color:var(--mu);margin:6px 0 10px;font-size:13px}'
  '#kcAtome .kc-lg2{font-size:12px;color:var(--mu);text-align:center;line-height:1.6}'
  '#kcAtome .kc-ins{font-size:13px;margin-top:8px;border-top:1px dashed var(--ln);padding-top:8px}#kcAtome .kc-ins>b:first-child{color:#7ceaff}'
  '#kcAtome .kc-atl{font-size:13px;line-height:1.7;margin-top:8px;border-top:1px dashed var(--ln);padding-top:8px}#kcAtome .kc-atl div>b:first-child{color:#7ceaff}'
  + BLOCAGE.STYLE +
  '@media(max-width:700px){#kcCarto .kc-grid{grid-template-columns:1fr}#resultWindow .kc-bloc{padding:0 8px}'
  '#kcCarto .kc-fr{padding:6px}#kcCercle .kc-lg2{font-size:11px}#kcCercle .kc-ins{font-size:12px}'
  '#kcAtome .kc-lg2{font-size:11px}#kcAtome .kc-ins,#kcAtome .kc-atl{font-size:12px}}'
  '</style>\n')
m = re.search(r'<style id="koun-resultante-style">.*?</style>\n', s, re.S)
if m:
    s = s[:m.start()] + STYLE + s[m.end():]
else:
    assert s.count('</head>') == 1
    s = s.replace('</head>', STYLE + '</head>')

# La fenêtre : légendes et explications de koun.html (seule la phrase « le thème saisi plus haut » devient « le thème principal de la page »).
FENETRE = '''<section class="theme-window result-window" id="resultWindow" aria-hidden="true">
  <div class="theme-window-inner result-window-inner">
    <div class="theme-window-head">
      <div>
        <div class="theme-window-title">⚙ RÉSULTANTE — CERCLE, FRONTS, BLOCAGE, ACTIVATION ET SATURATION DES MAISONS, STRUCTURE ATOMIQUE</div>
        <div class="theme-window-sub">MOTEUR KOUN · SCHÉMAS DE KOUN.HTML · BASE, RÉSULTANTE ET FRONTS · LIÉS AU THÈME PRINCIPAL</div>
      </div>
      <button class="btn blue" id="resultWindowClose" type="button">FERMER</button>
    </div>
    <div id="kcVide" class="kc-vide">Aucun thème calculé. Lancez d’abord le thème principal.</div>
    <div id="kcCorps" hidden>
      <div id="kcTheme" class="kc-theme"></div>
      <details class="kc-bloc" id="kcCercle" open><summary>CERCLE DES FRONTS</summary><svg id="kcCercleSvg" viewBox="-120 0 880 620" role="img" aria-label="Cercle des fronts"></svg><div class="kc-lg2"><span style="color:#ef4444">▬</span> A Feu <span style="color:#eab308">▬</span> B Air <span style="color:#3b82f6">▬</span> C Eau <span style="color:#94a3b8">▬</span> D Terre <span style="color:#16a34a">▬</span> chez elle (maison de repos)<br>Rond : la maison · à côté : la base · en dehors : « base=résultante » · anneau bleu : R1 · anneau rouge : R7 · 💔 : la figure est dans la maison de son antagoniste · trait orange plein : d'où vient la maison touchée · pointillé : ce qu'elle donne</div><div class="kc-ins" id="kcCercleIns">Touche une maison pour voir sa base, sa résultante et sa dérivation.</div></details>
      <details class="kc-bloc" id="kcCarto" open><summary>CARTOGRAPHIE DES FRONTS</summary><details class="kc-exp"><summary>Explications</summary><p class="kc-s">Chaque front est une boucle de 4 figures. Les figures miroir (k et k+8) sont face à face, avec leurs 4 niveaux d'activation (Feu, Air, Eau, Terre) en regard. Le thème principal de la page s'applique à la carte.</p></details><div class="kc-bar"><select id="kcMode" aria-label="Carte à afficher"><option value="fronts">Les 4 fronts</option><option value="sommes">Sommes de deux fronts (A+B … D+C)</option><option value="reel">Thème réel (vraies bases dans les maisons)</option></select><button type="button" id="kcRaz">Rétablir les figures</button></div><div class="kc-lg"><span><i style="background:#ef4444"></i>Feu</span><span><i style="background:#eab308"></i>Air</span><span><i style="background:#3b82f6"></i>Eau</span><span><i style="background:#94a3b8"></i>Terre</span></div><div class="kc-lg"><span class="kc-pl"><i style="border-color:var(--cr1);background:var(--cr1t)"></i>R1</span><span class="kc-pl"><i style="border-color:var(--cr7);background:var(--cr7t)"></i>R7</span></div><details class="kc-exp"><summary>Lire la carte</summary><div class="kc-lg"><span>Croix : haut f, droite f+4, bas f+8, gauche f+12 (maisons au repos). Dans chaque branche, de l'extérieur vers le centre : anneau rouge, la figure de base (l'antagoniste n−3 de la maison) ; anneau jaune, la figure de la maison au repos ; anneau vert, la résultante (base + maison). La résultante décide, niveau par niveau, si la liaison est saturée (2, trait épais) ou non (1, tireté). Les liaisons relient les résultantes opposées ; chaque moitié porte l'état de sa résultante. Le nœud Mh est l'intersection qui détermine l'action ; le niveau Terre de la résultante de la maison h la concrétise. Point plein : deux liens saturés qui se croisent et Terre de la résultante à 2 points (action concrétisée) ; anneau plein avec un point au centre : deux liens saturés mais Terre à 1 point (action en puissance, non concrétisée) ; anneau tireté : deux non saturés ; petit point : un de chaque. La Terre dévie : du haut (f) vers la droite (f+4), du bas (f+8) vers la gauche (f+12) ; le coin n'est pas une intersection. Avec un thème : cadre bleu R1, rouge R7, tireté = figure absente du thème, 💔 = l'antagoniste est bien en base dans cette maison.</span></div></details><div class="kc-grid" id="kcGrille"></div></details>
      @@BLOCAGE@@
      @@ACTIVATION@@
      @@SATURATION@@
      @@ATOME@@
    </div>
  </div>
</section>
<div class="kc-ov" id="kcPk" hidden><div class="kc-sh" role="dialog" aria-label="Choisir une figure"><h2 id="kcPkT"></h2><div class="kc-sm">Choisis une figure : la résultante, les niveaux saturés et les liaisons se recalculent. Base + maison au repos = résultante ; modifier la résultante recalcule la maison au repos.</div><div class="kc-pkg" id="kcPkG"></div><div class="kc-rw"><button type="button" class="kc-b" id="kcPkRaz">Rétablir cette figure</button><button type="button" class="kc-b" id="kcPkClose">Fermer</button></div></div></div>
'''
# Le bloc de la structure atomique : la section de koun.html, identifiants et classes préfixés (kc), ouverte, titre en capitales.
ma = re.search(r'<!--ATOME--><details id="atome">(.*?)</details><!--/ATOME-->', k, re.S)
assert ma, 'koun.html : section de la structure atomique introuvable (node outils/atome_page.js)'
at = '<details id="atome">' + ma.group(1) + '</details>'
for a, b, n in [('<details id="atome"><summary>Structure atomique</summary>', '<details class="kc-bloc" id="kcAtome" open><summary>STRUCTURE ATOMIQUE</summary>', 1),
                ('<details class="exp">', '<details class="kc-exp">', 1), ('<p class="s">', '<p class="kc-s">', 1),
                ('<svg id="atSvg" ', '<svg id="kcAtomeSvg" ', 1), ('<div class="lg2">', '<div class="kc-lg2">', 1),
                ('<div class="ins" id="atIns">', '<div class="kc-ins" id="kcAtomeIns">', 1), ('<div class="atl" id="atListe">', '<div class="kc-atl" id="kcAtomeListe">', 1),
                ("Le thème saisi plus haut s'applique.", "Le thème principal de la page s'applique.", 1)]:
    c = at.count(a)
    assert c == n, 'structure atomique : « %s » trouvé %d fois, attendu %d' % (a, c, n)
    at = at.replace(a, b)
for c in re.findall(r'class="([^"]+)"', at):
    assert c.startswith('kc-'), 'structure atomique : classe non préfixée ' + c
FENETRE = FENETRE.replace('@@ATOME@@', at).replace('@@BLOCAGE@@', BLOCAGE.HTML).replace('@@SATURATION@@', SATURATION.HTML).replace('@@ACTIVATION@@', ACTIVATION.HTML)
bloc('KOUN-RESULTANTE', FENETRE, '<section class="archive-panel" id="archivePanel">')
bloc('KOUN-SCHEMAS', '<script id="koun-schemas">\n' + module + '</script>\n', '<script>\n')
# le bloc des schémas doit suivre celui du thème (le noyau Koun est chargé avant) et précéder le script principal de la page ;
# le bloc de la validation (outils/millions_validation.py) peut se placer entre les deux
i_theme, i_sch = s.find('<!--/KOUN-THEME-->\n'), s.find('<!--KOUN-SCHEMAS-->\n')
assert i_theme >= 0 and i_sch > i_theme, 'le bloc des schémas doit suivre celui du thème'
assert s.find('<!--KOUN-RESULTANTE-->') < i_sch, 'la fenêtre doit précéder le script des schémas'

retouche('<div class="item">⚙ RÉSULTANTE</div>',
         '<div class="item" id="navResultante" role="button" tabindex="0">⚙ RÉSULTANTE</div>', 'bouton RÉSULTANTE')
# Les fenêtres THÈME, CARRÉ, BASE et le bouton ACCUEIL ferment la fenêtre RÉSULTANTE.
retouche("function openThemeWindow(){if(typeof closeSquareWindow==='function')closeSquareWindow();",
         "function openThemeWindow(){if(typeof closeResultWindow==='function')closeResultWindow();if(typeof closeSquareWindow==='function')closeSquareWindow();",
         'THÈME ferme RÉSULTANTE')
retouche("function openBaseWindow(){\n  closeThemeWindow();\n",
         "function openBaseWindow(){\n  closeThemeWindow();\n  if(typeof closeResultWindow==='function')closeResultWindow();\n", 'BASE ferme RÉSULTANTE')
retouche("function openSquareWindow(){\n  closeThemeWindow();\n",
         "function openSquareWindow(){\n  closeThemeWindow();\n  if(typeof closeResultWindow==='function')closeResultWindow();\n", 'CARRÉ ferme RÉSULTANTE')
retouche("document.getElementById('navAccueil')?.addEventListener('click',()=>{closeThemeWindow();",
         "document.getElementById('navAccueil')?.addEventListener('click',()=>{closeThemeWindow();if(typeof closeResultWindow==='function')closeResultWindow();",
         'ACCUEIL ferme RÉSULTANTE')
# Chaque calcul du thème principal met à jour la fenêtre RÉSULTANTE si elle est ouverte.
retouche("   if(document.getElementById('squareWindow')?.classList.contains('open')) renderSquareWindow();\n",
         "   if(document.getElementById('squareWindow')?.classList.contains('open')) renderSquareWindow();\n"
         "   if(document.getElementById('resultWindow')?.classList.contains('open')&&typeof kounSchemasMaj==='function') kounSchemasMaj();\n",
         'mise à jour de RÉSULTANTE')

open(P, 'w', encoding='utf-8').write(s)
print('millions/schemas-koun.js :', len(module.encode('utf-8')), 'octets')
print('millions/1.html :', len(s.encode('utf-8')), 'octets')
