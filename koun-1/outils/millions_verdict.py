# Migration du verdict Koun dans la page MILLIONS (millions/1.html).
# 1) Recopie le noyau (moteur3/noyau.js), le moteur 4 (moteur4/moteur.js) et le pont (millions/pont-koun.js) dans un bloc de script
#    placé avant le script principal de la page. Relancer l'outil après une mise à jour du moteur remplace le bloc.
# 2) Branche le verdict : run() et le panneau central passent le Tribunal par kounTribunal() ; le gate publie le verdict Koun ;
#    renderVerdicts affiche la source « MOTEUR KOUN » et remplit le panneau Koun. Le Tribunal reste calculé et affiché pour l'audit.
# Chaque retouche cherche un texte exact de la page : déjà faite → ignorée ; sinon le texte d'origine doit être présent une seule fois.
import re, sys
D = '/home/user/ation/koun-1/'
P = D + 'millions/1.html'
s = open(P, encoding='utf-8').read()

noyau = open(D + 'moteur3/noyau.js', encoding='utf-8').read()
moteur = open(D + 'moteur4/moteur.js', encoding='utf-8').read()
REQ = "(typeof require !== 'undefined' && typeof module !== 'undefined') ? require('../moteur3/noyau.js') : root.KOUN_NOYAU"
assert moteur.count(REQ) == 1, 'appel du noyau introuvable dans moteur4/moteur.js'
moteur = moteur.replace(REQ, 'root.KOUN_NOYAU')
pont = open(D + 'millions/pont-koun.js', encoding='utf-8').read()
for nom, src in (('noyau', noyau), ('moteur', moteur), ('pont', pont)):
    assert '</script' not in src.lower() and '<!--' not in src, nom + ' ne peut pas être recopié tel quel dans un script'

DEBUT, FIN = '<!--KOUN-MOTEUR-->', '<!--/KOUN-MOTEUR-->'
bloc = (DEBUT + '\n<script id="koun-moteur">\n/* Moteur Koun recopié par outils/millions_verdict.py : moteur3/noyau.js, moteur4/moteur.js, millions/pont-koun.js. Ne pas modifier ici. */\n'
        + noyau.rstrip() + '\n' + moteur.rstrip() + '\n' + pont.rstrip() + '\n</script>\n' + FIN + '\n')
if DEBUT in s:
    a = s.index(DEBUT); b = s.index(FIN, a) + len(FIN) + 1
    s = s[:a] + bloc + s[b:]
else:
    ANCRE = '<datalist id="teamNamesDatalist"></datalist>\n'
    assert s.count(ANCRE) == 1
    i = s.index(ANCRE) + len(ANCRE)
    s = s[:i] + bloc + s[i:]

def retouche(avant, apres, nom):
    global s
    if apres in s:
        return
    n = s.count(avant)
    assert n == 1, '%s : %d occurrence(s) du texte d\'origine' % (nom, n)
    s = s.replace(avant, apres)

# Style du panneau Koun (couleurs de la page)
STYLE = '<style id="koun-style">#kounPanel{margin-top:8px;border-color:#20f39c}.koun-verdict{display:flex;align-items:center;gap:10px;margin:2px 0 6px;padding:6px 10px;border:2px solid #21f39c;border-radius:9px;color:#4bffb0}.koun-verdict b{font-size:24px;font-weight:1000;min-width:22px;text-align:center}.koun-verdict span{font-size:11px;font-weight:800;color:#dff7ec}.koun-verdict.koun-n{border-color:#ffd52b;color:#ffe16a}.koun-verdict.koun-err{border-color:#ff315e;color:#ff5e78}.koun-etapes{margin:4px 0 0;padding-left:18px}.koun-etapes li{margin:1px 0}.koun-etapes li.q{color:#8ea8bb}.koun-warn{color:#ffd52b}.koun-ok{color:#20f39c}</style>\n'
# Fiabilité du marquage par équipe (2026-12-06) : lignes du panneau Koun et du verdict global (millions/pont-koun.js)
STYLE = STYLE.replace('</style>', '.koun-mq{margin:2px 0 8px;display:grid;gap:4px}.koun-mq>div{font-size:11.5px;font-weight:800;padding:5px 9px;border-radius:8px;border:1px solid}'
  '.koun-mq-h{color:#4bffb0;border-color:#21f39c;background:rgba(33,243,156,.08)}.koun-mq-m{color:#ffd52b;border-color:rgba(255,213,43,.6);background:rgba(255,213,43,.06)}'
  '.koun-mq-n{color:#ff8fa3;border-color:rgba(255,102,131,.55);background:rgba(255,102,131,.06)}'
  '#kounMarque{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px}#kounMarque:empty{display:none}#kounMarque>div{font-size:12px;font-weight:800;padding:7px 10px;border-radius:9px;border:2px solid;text-align:center}'
  '.koun-nc{color:#7ceaff;border-color:#56ddff;background:rgba(86,221,255,.08)}#kounMarque>.koun-nc-g{grid-column:1/-1}'
  '#kounMarque small{font-weight:600;opacity:.8}@media(max-width:600px){#kounMarque{grid-template-columns:1fr}}'
  '.koun-inev{display:block;margin-top:4px;font-size:11px;letter-spacing:.4px}'
  '.koun-inca{display:block;margin-top:4px;font-size:11px;letter-spacing:.4px;color:#ffb86b}</style>', 1)  # marquage inévitable, incapacité de marquage (2026-12-11, en observation)
# Style remplacé en entier à chaque passage : le style de la fenêtre THÈME (outils/millions_theme.py) se place lui aussi avant </head>.
m = re.search(r'<style id="koun-style">.*?</style>\n', s, re.S)
if m:
    s = s[:m.start()] + STYLE + s[m.end():]
else:
    assert s.count('</head>') == 1
    s = s.replace('</head>', STYLE + '</head>')

# Textes fixes du verdict global, et panneau Koun sous le verdict global
retouche('<div class="vcard"><div class="vlabel">ROUGE / PENALTY</div><div class="vvalue warn" id="vIncident">EN ATTENTE</div><div class="vsub" id="vIncidentSub">Niveau incident</div></div>\n</div>\n<div id="finalVerdictAudit"',
         '<div class="vcard"><div class="vlabel">ROUGE / PENALTY</div><div class="vvalue warn" id="vIncident">EN ATTENTE</div><div class="vsub" id="vIncidentSub">Niveau incident</div></div>\n</div>\n<div id="kounMarque" class="koun-mq"></div>\n<div id="finalVerdictAudit"',
         'verdict global : fiabilité du marquage')
retouche('<div class="vsub">TRIBUNAL 1N2 · MOTEUR SOUVERAIN</div>', '<div class="vsub">MOTEUR KOUN · VERDICT</div>', 'sous-titre du verdict')
retouche('SOURCE : TRIBUNAL 1N2 · CRITÈRE DÉCISIF : EN ATTENTE', 'SOURCE : MOTEUR KOUN · EXPLICATION : EN ATTENTE', 'source initiale')
retouche('<span style="font-size:9px;color:#9bcbb7">Tribunal 1N2<br>', '<span style="font-size:9px;color:#9bcbb7">Moteur Koun<br>', 'sous-ligne du verdict final')
PANNEAU_KOUN = '<section class="card" id="kounPanel"><div class="card-title cyan">✦ MOTEUR KOUN — VERDICT 1N2</div><div class="body" id="kounVerdictPanel"><div class="tree">En attente du thème.</div></div></section>\n'
# Panneau déjà en place : outils/millions_surveillant.py place le panneau du surveillant juste après lui, entre lui et la grille de détail.
if PANNEAU_KOUN not in s:
    retouche('</div></div></section>\n<section class="detail-grid">', '</div></div></section>\n' + PANNEAU_KOUN + '<section class="detail-grid">', 'panneau Koun')
retouche('<div class="card-title">MOTEUR 4 — TRIBUNAL</div>', '<div class="card-title">MOTEUR 4 — TRIBUNAL (AUDIT)</div>', 'titre du Tribunal')
retouche('LES 4 MOTEURS — PREUVES POUR LE TRIBUNAL', 'LES 4 MOTEURS MILLIONS — AUDIT · LE VERDICT 1N2 VIENT DU MOTEUR KOUN', 'titre des 4 moteurs')
retouche("'Le verdict provient exclusivement du Moteur 4.'", "'Le verdict 1N2 provient du moteur Koun (KOUN4.verdict) ; le Tribunal du Moteur 4 reste calculé pour l’audit.'", 'loi du verdict')

# Gate : le verdict Koun est publié tel quel (la règle MILLIONS du double angulaire ne s'applique pas à lui)
retouche("  if(!e1||!e4) return {status:'INDETERMINE',label:'—',publishable:false,raw:e4?.winner||null};\n  const raw=e4.winner||'N';",
         "  if(!e1||!e4) return {status:'INDETERMINE',label:'—',publishable:false,raw:e4?.winner||null};\n"
         "  if(e4.source==='KOUN'){\n"
         "    const k=e4.koun;\n"
         "    if(!k) return {status:'KOUN_INDISPONIBLE',label:'MOTEUR KOUN INDISPONIBLE',publishable:false,raw:null,explanation:'Le moteur Koun n’a pas pu lire ce thème : '+(e4.kounError||'erreur inconnue')+'.'};\n"
         "    const aR1=!!e1.position?.R1?.angular, aR7=!!e1.position?.R7?.angular;\n"
         "    return {status:k.winner==='N'?'EGALITE_KOUN':'DIRECTION_KOUN',label:k.resultat,publishable:true,raw:k.winner,angularR1:aR1,angularR7:aR7,doubleAngular:aR1&&aR7,\n"
         "      explanation:'Verdict du moteur Koun ('+k.regle+').'+(k.winner==='N'&&aR1&&aR7?' La règle MILLIONS « nul interdit si R1 et R7 sont angulaires » n’est pas appliquée au verdict Koun.':'')};\n"
         "  }\n"
         "  const raw=e4.winner||'N';", 'gate')

# renderVerdicts : source affichée, explication du moteur, panneau Koun
retouche("  const gate=engineVerdictGate(e1,e4);\n  const winner=gate.raw||'N';",
         "  const gate=engineVerdictGate(e1,e4);\n  const KX=e4?.source==='KOUN', SRC=KX?'MOTEUR KOUN':'TRIBUNAL 1N2';\n  const winner=gate.raw||'N';", 'source du verdict')
retouche("(label==='N' ? 'NUL structurel' :", "(label==='N' ? (KX?'Égalité':'NUL structurel') :", 'libellé du nul')
retouche("      ? ('SOURCE : TRIBUNAL 1N2 (audit) · brut '", "      ? ('SOURCE : '+SRC+' (audit) · brut '", 'source (audit)')
retouche("          ? ('SOURCE : TRIBUNAL 1N2 · VERDICT FINAL : '+label+' · CRITÈRE DÉCISIF : '+(e4?.criterion||'non renseigné'))",
         "          ? ('SOURCE : '+SRC+' · VERDICT FINAL : '+label+' · '+(KX?'EXPLICATION : '+(e4.koun?.raison||''):'CRITÈRE DÉCISIF : '+(e4?.criterion||'non renseigné')))", 'source (publié)')
retouche("          : ('SOURCE : TRIBUNAL 1N2 · '+(gate.explanation||'VERDICT NON PUBLIABLE'))));",
         "          : ('SOURCE : '+SRC+' · '+(gate.explanation||'VERDICT NON PUBLIABLE'))));", 'source (non publiable)')
retouche("(e4?.criterion ? ('Critère décisif · ' + e4.criterion) : 'Lecture structurelle Moteur 4'));",
         "(KX ? e4.criterion : e4?.criterion ? ('Critère décisif · ' + e4.criterion) : 'Lecture structurelle Moteur 4'));", 'sous-ligne (critère)')
retouche("· M4 ${label==='N'?'NUL':label} · Incident satellite",
         "· ${KX?'Koun':'M4'} ${label==='N'?'NUL':label}${KX?' · Tribunal (audit) '+({R1:'1',R7:'2',N:'N'}[e4.tribunal?.winner]||'—'):''} · Incident satellite", 'synthèse')
APPEL_KOUN = "  try{ if(typeof kounPanelUI==='function') kounPanelUI(theme,e1,e4,integrityOk); }catch(err){ console.warn('KOUN panneau',err); }\n"
# Appel déjà en place : outils/millions_surveillant.py ajoute l'appel du surveillant juste après lui, avant la fin de renderVerdicts.
if "  setUIHTML('laws',LOIS.laws.map(x=>`<div class=\"law\">${x}</div>`).join(''));\n" + APPEL_KOUN not in s:
    retouche("  setUIHTML('laws',LOIS.laws.map(x=>`<div class=\"law\">${x}</div>`).join(''));\n}",
             "  setUIHTML('laws',LOIS.laws.map(x=>`<div class=\"law\">${x}</div>`).join(''));\n" + APPEL_KOUN + "}", 'panneau Koun (appel)')

# run() : le Tribunal passe par le moteur Koun ; les panneaux d'audit gardent le Tribunal MILLIONS
retouche("   const e4Raw=engine4(t,e1,e2,e3,correctionContext);", "   const e4Raw=kounTribunal(engine4(t,e1,e2,e3,correctionContext),t,information4D);", 'run : verdict')
retouche("   const e4=effectiveIntegrity.ok ? e4Raw : {...e4Raw, blocked:true, publishable:false, criterion:(e4Raw.criterion||'')+' · (thème non validé — audit seulement)'};\n",
         "   const e4=effectiveIntegrity.ok ? e4Raw : {...e4Raw, blocked:true, publishable:false, criterion:(e4Raw.criterion||'')+' · (thème non validé — audit seulement)'};\n"
         "   const e4Audit=e4.tribunal?{...e4.tribunal,...(e4.blocked?{blocked:true,publishable:false}:{})}:e4;\n", 'run : Tribunal pour l\'audit')
retouche("     ()=>nulStructurelUI(t,e1,e2,e3,e4,portee),", "     ()=>nulStructurelUI(t,e1,e2,e3,e4Audit,portee),", 'run : moteur nul (audit)')
retouche("     ()=>motorUI(t,e1,e2,e3,e4,meute,portee,nm,orbit)", "     ()=>motorUI(t,e1,e2,e3,e4Audit,meute,portee,nm,orbit)", 'run : 4 moteurs (audit)')
retouche("gate.publishable?'Verdict issu du Tribunal 1N2.':", "gate.publishable?(e4.source==='KOUN'?'Verdict issu du moteur Koun.':'Verdict issu du Tribunal 1N2.'):", 'run : phrase de secours')
retouche("<b>VERDICT :</b> ${e4.blocked?", "<b>VERDICT DU TRIBUNAL (audit) :</b> ${e4.blocked?", 'verdict du Tribunal (audit)')

# Panneau central : même source
retouche("    if(typeof engine4==='function') e4=engine4(theme,e1,e2,e3,numericContext);",
         "    if(typeof engine4==='function') e4=kounTribunal(engine4(theme,e1,e2,e3,numericContext),theme,context);", 'panneau central : verdict')
retouche("['11','TRIBUNAL']", "['11','VERDICT KOUN']", 'panneau central : étape')
retouche("rule:'Les moteurs produisent des preuves ; le Tribunal reste la source souveraine du 1N2.'",
         "rule:'Les moteurs MILLIONS produisent des preuves ; le verdict 1N2 vient du moteur Koun, le Tribunal reste calculé pour l’audit.'", 'panneau central : règle')

# Carte « 2,5 BUTS » (2026-12-06) : le volume vient du moteur Koun (disposition des 4 fronts, M.volumeFronts, via kounVolume25 de millions/pont-koun.js)
retouche("  try{ vol=satelliteVolume25(theme,e1,e4)||vol; }\n  catch(err){ console.warn('MILLIONS 2,5 UI',err); }\n",
         "  try{ vol=satelliteVolume25(theme,e1,e4)||vol; }\n  catch(err){ console.warn('MILLIONS 2,5 UI',err); }\n"
         "  try{ if(typeof kounVolume25==='function') vol=kounVolume25(vol,e4); }catch(err){ console.warn('KOUN 2,5',err); }\n", 'carte 2,5 : volume Koun')
retouche("setUI('detailGoalsCalc','textContent', vol.available\n    ? `", "setUI('detailGoalsCalc','textContent', vol.koun ? vol.calc : vol.available\n    ? `", 'carte 2,5 : détail')
retouche("    if(!vol.available) return '0%';\n    const o = vol.openness||{};", "    if(!vol.available) return '0%';\n    if(vol.koun) return Math.min(100, Math.round(Number(vol.gEst||0)/5*100))+'%';\n    const o = vol.openness||{};", 'carte 2,5 : barre')
retouche("       try{ window.MILLIONS.last.volume=satelliteVolume25(t,e1,e4); }catch(_e){ window.MILLIONS.last.volume=null; }",
         "       try{ window.MILLIONS.last.volume=satelliteVolume25(t,e1,e4); }catch(_e){ window.MILLIONS.last.volume=null; }\n"
         "       try{ if(typeof kounVolume25==='function') window.MILLIONS.last.volume=kounVolume25(window.MILLIONS.last.volume,e4); }catch(_e){}", 'carte 2,5 : dernier calcul')
retouche('<div class="vsub">Moteur 2,5 buts</div>', '<div class="vsub">Moteur Koun · 4 fronts</div>', 'carte 2,5 : sous-titre')
retouche('<div class="detail-row"><span>G_est</span><b id="detailGoalsCalc">', '<div class="detail-row"><span style="margin-right:10px">Fronts</span><b id="detailGoalsCalc">', 'carte 2,5 : nom du détail')
retouche('<i id="barGoals" style="width:0%"></i></div><div class="detail-row"><span>Source</span><b>MOTEUR 2,5</b>', '<i id="barGoals" style="width:0%"></i></div><div class="detail-row"><span>Source</span><b>MOTEUR KOUN · 4 FRONTS</b>', 'carte 2,5 : source')

# Carte « BTTS » (propriétaire, 2026-12-11 : « Corrige la carte BTTS avec le moteur Koun ») : les deux équipes marquent selon la hiérarchie du moteur Koun
# (kounBtts de millions/pont-koun.js) ; l'ancien satellite reste calculé et montré dans son panneau d'audit, renommé.
retouche("  try{ btts=satelliteBtts(theme,e1)||btts; }\n  catch(err){ console.warn('MILLIONS BTTS UI',err); }\n",
         "  try{ btts=satelliteBtts(theme,e1)||btts; }\n  catch(err){ console.warn('MILLIONS BTTS UI',err); }\n"
         "  try{ if(typeof kounBtts==='function') btts=kounBtts(btts,e4); }catch(err){ console.warn('KOUN BTTS',err); }\n", 'carte BTTS : moteur Koun')
retouche("setUI('detailBttsCalc','textContent',btts.available?`E1 ", "setUI('detailBttsCalc','textContent',btts.koun ? btts.calc : btts.available?`E1 ", 'carte BTTS : détail')
retouche("  try{ renderBttsAudit(btts); }catch(err)", "  try{ renderBttsAudit(btts.koun ? btts.satellite : btts); }catch(err)", 'carte BTTS : audit du satellite')
retouche("       try{ window.MILLIONS.last.btts=satelliteBtts(t,e1); }catch(_e){ window.MILLIONS.last.btts=null; }",
         "       try{ window.MILLIONS.last.btts=satelliteBtts(t,e1); }catch(_e){ window.MILLIONS.last.btts=null; }\n"
         "       try{ if(typeof kounBtts==='function') window.MILLIONS.last.btts=kounBtts(window.MILLIONS.last.btts,e4); }catch(_e){}", 'carte BTTS : dernier calcul')
retouche('<div class="vsub">Moteur BTTS</div>', '<div class="vsub">Moteur Koun · R1 et R7 marquent</div>', 'carte BTTS : sous-titre')
retouche('<i id="barBtts" style="width:0%"></i></div><div class="detail-row"><span>Source</span><b>MOTEUR BTTS</b>', '<i id="barBtts" style="width:0%"></i></div><div class="detail-row"><span>Source</span><b>MOTEUR KOUN · R1 ET R7 MARQUENT</b>', 'carte BTTS : source')
retouche('<div class="detail-row"><span>Marquage R1 / R7</span><b id="detailBttsCalc">', '<div class="detail-row"><span style="margin-right:10px">Équipes</span><b id="detailBttsCalc">', 'carte BTTS : nom du détail')
retouche('<div class="btts-audit-title">⚽ VALIDATION BTTS — SOMME + BINÔME + POSITION</div>', '<div class="btts-audit-title">⚽ ANCIEN SATELLITE BTTS (AUDIT) — SOMME + BINÔME + POSITION</div>', 'carte BTTS : titre de l\'audit')
retouche("setUI('bttsRuleUI','textContent',`BTTS ${btts.label} · ", "setUI('bttsRuleUI','textContent',`Ancien satellite (audit ; la carte BTTS vient du moteur Koun) : BTTS ${btts.label} · ", 'carte BTTS : règle de l\'audit')

open(P, 'w', encoding='utf-8').write(s)
print('millions/1.html :', len(s.encode('utf-8')), 'octets ; moteur', re.search(r"version: '([^']+)'", moteur).group(1))
