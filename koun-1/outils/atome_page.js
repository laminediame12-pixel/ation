// STRUCTURE ATOMIQUE (propriétaire, 2026-12-05) : « Maintenant on crée une cartographie du nom de structure atomique. La représentation : trois cercles,
// petit, moyen et grand. Cercle grand : les 8 premières figures y sont gravées ; le moyen : les 4 suivantes en respectant les dispositions, exemple M1 et
// M2 donnent M9, M9 doit être entre et sous M1 et M2. Ainsi de suite. »
// Ajoute dans koun.html, après le « Cercle des fronts », la section « Structure atomique » : un dessin (SVG) du thème saisi, recalculé à chaque calcul
// de la page.
//   · grand cercle : M1 à M8 (les mères M1–M4 à droite, les filles M5–M8 à gauche) ;
//   · cercle moyen : M9 à M12, chacune entre les deux figures qui la donnent et plus près du centre (M9 entre M1 et M2, etc.) ;
//   · petit cercle : M13 (M9 + M10) et M14 (M11 + M12), chacune entre et sous ses deux figures ;
//   · noyau : M15 (M13 + M14) au centre ; M16 (M15 + M1) entre le noyau et M1.
// Chaque figure est gravée par ses points (Feu, Air, Eau, Terre, de haut en bas) dans un rond de la couleur de son front ; R1 et R7 sont cerclés ;
// toucher une figure montre d'où elle vient (trait orange plein) et ce qu'elle donne (pointillé). Aucune règle de verdict : la structure seule.
// Le fichier 1 (millions/1.html) reçoit le même dessin dans sa fenêtre RÉSULTANTE (outils/millions_resultante.py).
// Idempotent. Usage : node outils/atome_page.js ; contrôle : node outils/verifier_atome.js
const fs = require('fs'), path = require('path'), P = path.join(__dirname, '..', 'koun.html');
let s = fs.readFileSync(P, 'utf8');
const ote = (a, b) => { s = s.replace(new RegExp(a + '[\\s\\S]*?' + b, 'g'), ''); };
ote('<!--ATOMECSS-->', '<!--/ATOMECSS-->'); ote('<!--ATOME-->', '<!--/ATOME-->'); ote('<!--ATOMEJS-->', '<!--/ATOMEJS-->');

const css = '<!--ATOMECSS--><style>#atome{margin-top:12px;background:var(--card);border:1px solid var(--ln);border-radius:10px;padding:0 12px}'
  + '#atome>summary{cursor:pointer;padding:10px 0;font-weight:700;color:var(--ac);list-style:none}#atome>summary::-webkit-details-marker{display:none}'
  + '#atome>summary::after{content:"⌃";float:right;transform:rotate(180deg);transition:transform .15s}#atome[open]>summary::after{transform:none}#atome[open]{padding-bottom:12px}'
  + '#atome svg{width:100%;max-width:620px;height:auto;display:block;margin:0 auto}#atome svg text{fill:var(--tx);font-family:system-ui,sans-serif}#atome g.ap{cursor:pointer}'
  + '#atome .atl{font-size:13px;line-height:1.7;margin-top:8px;border-top:1px dashed var(--ln);padding-top:8px}#atome .atl b{color:var(--ac)}</style><!--/ATOMECSS-->';
if (s.split('</head>').length !== 2) throw new Error('</head> introuvable');
s = s.replace('</head>', css + '</head>');

// La section, juste après le « Cercle des fronts »
const LEG = 'Grand cercle : M1 à M8 · cercle moyen : M9 à M12 · petit cercle : M13 et M14 · noyau : M15, et M16 (M15 + M1) entre le noyau et M1<br>'
  + 'Couleur du rond : front de la figure <span style="color:#ef4444">▬</span> A Feu <span style="color:#eab308">▬</span> B Air <span style="color:#3b82f6">▬</span> C Eau '
  + '<span style="color:#94a3b8">▬</span> D Terre · fond vert : la figure est chez elle (maison de son numéro) · anneau bleu : R1 · anneau rouge : R7 · trait orange plein : '
  + 'd\'où vient la figure touchée · pointillé : ce qu\'elle donne';
const EXP = 'Trois cercles autour d\'un noyau. Le grand cercle porte les 8 premières figures : les mères M1 à M4 à droite, les filles M5 à M8 à gauche. '
  + 'Le cercle moyen porte M9 à M12 : chacune est placée entre les deux figures qui la donnent, et en dessous d\'elles, vers le centre (M1 + M2 = M9, '
  + 'M3 + M4 = M10, M5 + M6 = M11, M7 + M8 = M12). Le petit cercle porte M13 (M9 + M10) et M14 (M11 + M12), de la même façon. Au noyau : M15 '
  + '(M13 + M14). M16 (M15 + M1) se place entre le noyau et M1. Chaque figure est gravée par ses points : Feu, Air, Eau, Terre, de haut en bas. Addition de deux figures, niveau par niveau : niveaux égaux → 2 points, différents → 1 point. '
  + 'Le thème saisi plus haut s\'applique.';
const ancre = '<div class="ins" id="cfIns">Touche une maison pour voir sa base, sa résultante et sa dérivation.</div></details>';
if (s.split(ancre).length !== 2) throw new Error('fin du « Cercle des fronts » introuvable');
s = s.replace(ancre, ancre + '<!--ATOME--><details id="atome"><summary>Structure atomique</summary><details class="exp"><summary>Lire la structure</summary><p class="s">'
  + EXP + '</p></details><svg id="atSvg" viewBox="-294 -270 588 540" role="img" aria-label="Structure atomique du thème"></svg><div class="lg2">' + LEG
  + '</div><div class="ins" id="atIns">Touchez une figure pour voir d\'où elle vient et ce qu\'elle donne.</div><div class="atl" id="atListe"></div></details><!--/ATOME-->');

// Le dessin (même écriture que le « Cercle des fronts » : il lit le thème avec le noyau Koun)
const js = `<!--ATOMEJS--><script>(function(){
/* Structure atomique (propriétaire, 2026-12-05 ; outils/atome_page.js) : grand cercle M1–M8, cercle moyen M9–M12, petit cercle M13–M14, noyau M15 ;
   M16 (M15 + M1) entre le noyau et M1. Chaque figure dérivée est entre les deux figures qui la donnent, plus près du centre. Aucune règle de verdict. */
var K=KOUN_NOYAU,COL=['#ef4444','#eab308','#3b82f6','#94a3b8'],FR=['A','B','C','D'],NIV=['Feu','Air','Eau','Terre'],sel=null,A=null;
var PAR={9:[1,2],10:[3,4],11:[5,6],12:[7,8],13:[9,10],14:[11,12],15:[13,14],16:[15,1]},ANG={},RAY={},h;
var parents=function(h){return h>=5&&h<=8?[1,2,3,4]:PAR[h]||[]};
var enfants=function(h){var e=[],x;for(x=5;x<=16;x++)if(parents(x).indexOf(h)>=0)e.push(x);return e};
for(h=1;h<=8;h++){ANG[h]=-67.5+(h-1)*45;RAY[h]=220}
for(h=9;h<=14;h++){ANG[h]=(ANG[PAR[h][0]]+ANG[PAR[h][1]])/2;RAY[h]=h<=12?150:94}
ANG[15]=0;RAY[15]=0;ANG[16]=ANG[1];RAY[16]=64;
var taille=function(h){return h<=8?27:h<=14?25:h===15?30:21};
var cercle=function(h){return h<=8?'grand cercle':h<=12?'cercle moyen':h<=14?'petit cercle':h===15?'noyau':'entre le noyau et M1'};
var f1=function(v){return(Math.round(v*10)/10).toString()};
function pt(h){var a=ANG[h]*Math.PI/180;return{x:RAY[h]*Math.cos(a),y:RAY[h]*Math.sin(a),a:a}}
function lien(a,b,fl,at){var p=pt(a),q=pt(b),dx=q.x-p.x,dy=q.y-p.y,d=Math.sqrt(dx*dx+dy*dy),ra=taille(a)+3,rb=taille(b)+(fl?6:3);
 return '<line x1="'+f1(p.x+dx*ra/d)+'" y1="'+f1(p.y+dy*ra/d)+'" x2="'+f1(q.x-dx*rb/d)+'" y2="'+f1(q.y-dy*rb/d)+'" '+at+'/>'}
function dessiner(){if(!A)return;var T=A.theme,b=T.bases,P=K.poles(T),act=sel||P.R1.maison,g='',x;
 var nm=function(x){return 'M'+x+' '+K.nom(b[x])},pole=function(x){return x===P.R1.maison?'R1':x===P.R7.maison?'R7':''},pc={R1:'#2563eb',R7:'#ef4444'};
 g+='<defs><marker id="ato" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7 Z" fill="#f97316"/></marker></defs>';
 g+='<circle r="220" fill="none" stroke="var(--ln)" stroke-width="1.6"/><circle r="150" fill="none" stroke="var(--ln)" stroke-width="1.4"/><circle r="94" fill="none" stroke="var(--ln)" stroke-width="1.2"/>';
 g+='<circle r="42" fill="#eab308" fill-opacity=".12" stroke="#eab308" stroke-opacity=".6" stroke-dasharray="4,3"/>';
 for(x=9;x<=16;x++)PAR[x].forEach(function(p){g+=lien(p,x,0,'stroke="#64748b" stroke-opacity=".55" stroke-width="1.6"')});
 parents(act).forEach(function(p){g+=lien(p,act,1,'stroke="#f97316" stroke-width="2.6" marker-end="url(#ato)"')});
 enfants(act).forEach(function(e){g+=lien(act,e,1,'stroke="#fb923c" stroke-width="2.2" stroke-dasharray="6,4" marker-end="url(#ato)"')});
 for(h=1;h<=16;h++){var p=pt(h),r=taille(h),f=b[h],chez=f===h,po=pole(h),ring='',pts='',cx=f1(p.x),cy=f1(p.y);
  if(po)ring+='<circle cx="'+cx+'" cy="'+cy+'" r="'+(r+5)+'" fill="none" stroke="'+pc[po]+'" stroke-width="3"/>';
  else if(h===act)ring+='<circle cx="'+cx+'" cy="'+cy+'" r="'+(r+5)+'" fill="none" stroke="#f97316" stroke-width="2.2" stroke-dasharray="4,3"/>';
  K.niveaux(f).forEach(function(v,l){var y=f1(p.y+(l-1.5)*9.5);if(v===1)pts+='<circle cx="'+cx+'" cy="'+y+'" r="3.5" style="fill:var(--tx)"/>';
   else pts+='<circle cx="'+f1(p.x-6.5)+'" cy="'+y+'" r="3.5" style="fill:var(--tx)"/><circle cx="'+f1(p.x+6.5)+'" cy="'+y+'" r="3.5" style="fill:var(--tx)"/>'});
  g+='<g class="ap" data-h="'+h+'" data-f="'+f+'"><title>'+nm(h)+(parents(h).length?' — '+(h<=8?'ligne '+NIV[h-5]+' des mères':'M'+parents(h).join(' + M')):' — mère')+'</title>'+ring
   +'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" style="fill:var(--card);stroke:'+COL[(f-1)%4]+'" stroke-width="'+(h===act?3.6:2.6)+'"/>'
   +(chez?'<circle cx="'+cx+'" cy="'+cy+'" r="'+(r-1.5)+'" style="fill:rgba(22,163,74,.3)"/>':'')+pts+'</g>';
  // étiquette hors du rond et de son anneau : vers l'extérieur (M15 dessous, M16 à gauche, pour laisser libre le trait qui vient de M1)
  var fs=h<=8?17:16,w=('M'+h+(po?' '+po:'')).length*0.62*fs,hh=fs*1.2,lx,ly,an='middle';
  if(h===15){lx=0;ly=r+11+hh/2+fs*0.35}else if(h===16){lx=p.x-r-11;ly=p.y+fs*0.35;an='end'}
  else{var co=Math.cos(p.a),si=Math.sin(p.a),d=RAY[h]+r+11+Math.abs(co)*w/2+Math.abs(si)*hh/2;lx=d*co;ly=d*si+fs*0.35}
  g+='<text x="'+f1(lx)+'" y="'+f1(ly)+'" text-anchor="'+an+'" font-size="'+fs+'" font-weight="800" style="fill:'+(chez?'#16a34a':'var(--tx)')+'">M'+h+(po?'<tspan style="fill:'+pc[po]+'"> '+po+'</tspan>':'')+'</text>'}
 document.getElementById('atSvg').innerHTML=g;
 var pa=parents(act),en=enfants(act),fa=b[act],po=pole(act),de,don;
 if(!pa.length)de='Mère : point de départ du thème';
 else if(act<=8)de='Fille : ligne '+NIV[act-5]+' des quatre mères ('+pa.map(function(m){var v=K.niveaux(b[m])[act-5];return 'M'+m+' : '+v+(v===1?' point':' points')}).join(', ')+') → '+K.nom(fa)+' '+K.niveaux(fa).join('-');
 else de=nm(pa[0])+' + '+nm(pa[1])+' = '+nm(act)+' · '+NIV.map(function(n,l){var u=K.niveaux(b[pa[0]])[l],v=K.niveaux(b[pa[1]])[l];return n+' '+u+'+'+v+' → '+(u===v?2:1)}).join(' · ');
 don=en.length?'Donne '+en.map(function(e){var q=parents(e).filter(function(y){return y!==act});return 'M'+e+(e<=8?'':' (avec M'+q[0]+')')}).join(', '):'Ne donne aucune autre figure';
 document.getElementById('atIns').innerHTML='<b>M'+act+'</b> · '+K.nom(fa)+' ('+fa+') · front '+FR[(fa-1)%4]+' · '+cercle(act)+(po?' · <b style="color:'+pc[po]+'">'+po+'</b>':'')+(fa===act?' · chez elle':'')+'<br>'+de+'<br>'+don;
 var it=function(x){var q=pole(x);return nm(x)+(q?' <b style="color:'+pc[q]+'">('+q+')</b>':'')};
 document.getElementById('atListe').innerHTML='<div><b>Grand cercle</b> : '+[1,2,3,4,5,6,7,8].map(it).join(' · ')+'</div><div><b>Cercle moyen</b> : '+[9,10,11,12].map(it).join(' · ')
  +'</div><div><b>Petit cercle</b> : '+[13,14].map(it).join(' · ')+'</div><div><b>Noyau</b> : '+it(15)+' · '+it(16)+' (M15 + M1)</div>'}
document.getElementById('atSvg').addEventListener('click',function(e){var g=e.target.closest&&e.target.closest('g.ap');if(g){sel=+g.getAttribute('data-h');dessiner()}});
window.ATOME={maj:function(meres){A={theme:K.construire(meres)};dessiner()}};
})();</script><!--/ATOMEJS-->`;
const finCercle = "window.CERCLE={maj:function(meres){A={theme:K.construire(meres)};dessiner()}};\n})();</script>";
if (s.split(finCercle).length !== 2) throw new Error('script du « Cercle des fronts » introuvable');
s = s.replace(finCercle, finCercle + js);

// Le calcul de la page met la structure à jour, juste après le cercle des fronts
const appel = "window.CERCLE&&CERCLE.maj(KOUN_meres([].map.call(mer.querySelectorAll('select'),function(s){return +s.value})));";
const appelA = "window.ATOME&&ATOME.maj(KOUN_meres([].map.call(mer.querySelectorAll('select'),function(s){return +s.value})));";
if (s.indexOf(appel + appelA) < 0) { if (s.split(appel).length !== 2) throw new Error('appel du cercle des fronts introuvable'); s = s.replace(appel, appel + appelA); }
fs.writeFileSync(P, s);
console.log('structure atomique dans koun.html · ' + Buffer.byteLength(s) + ' octets');
