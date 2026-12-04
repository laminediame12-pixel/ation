/* koun — schémas des fronts de la fenêtre « RÉSULTANTE » de la page MILLIONS (millions/1.html).
   Demande du propriétaire (2026-12-04) : « Le bouton RÉSULTANTE : c'est ici qu'on va mettre les schémas Cercle des fronts, cartographie des fronts. »
   Fichier fabriqué par outils/millions_resultante.py, qui le recopie aussi dans 1.html : ne pas le modifier à la main.
   Les deux schémas sont ceux de koun.html, logique inchangée ; seuls les identifiants et les classes sont préfixés (kc…), et leurs points
   d'entrée s'appellent KOUN_CERCLE.maj(mères) et KOUN_CARTO.maj(mères). Une correction d'affichage : dans la feuille de choix d'une
   figure, un niveau à deux points montre bien deux points (koun.html y montre un point suivi de « "> »). Ils lisent le thème avec le noyau Koun (KOUN_NOYAU) : la page leur
   donne les quatre mères de son thème principal (kounSchemasMaj, à la fin de ce fichier). */

/* ─── Cercle des fronts (koun.html) ─── */
(function(){
var K=KOUN_NOYAU,D={1:[[],[5,6,7,8,9,16]],2:[[],[5,6,7,8,9]],3:[[],[5,6,7,8,10]],4:[[],[5,6,7,8,10]],5:[[1,2,3,4],[11]],6:[[1,2,3,4],[11]],7:[[1,2,3,4],[12]],8:[[1,2,3,4],[12]],9:[[1,2],[13]],10:[[3,4],[13]],11:[[5,6],[14]],12:[[7,8],[14]],13:[[9,10],[15]],14:[[11,12],[15]],15:[[13,14],[16]],16:[[15,1],[]]};
var COL=['#ef4444','#eab308','#3b82f6','#94a3b8'],sel=null,A=null;
var mod=function(n){return((n-1)%16+16)%16+1};
function dessiner(){if(!A)return;var T=A.theme,b=T.bases,r=T.resultantes,P=K.poles(T),cx=330,cy=320,R=148,Rd=192,Rl=232,c={},h,i;
 var res=function(h){return h===16?b[16]:r[h]};
 for(h=1;h<=16;h++){var a=(-90+(h-1)*22.5)*Math.PI/180;c[h]={x:cx+R*Math.cos(a),y:cy+R*Math.sin(a),dx:cx+Rd*Math.cos(a),dy:cy+Rd*Math.sin(a),lx:cx+Rl*Math.cos(a),ly:cy+Rl*Math.sin(a)}}
 var act=sel||P.R1.maison,g='<defs><marker id="kcCfo" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#f97316"/></marker></defs><circle cx="'+cx+'" cy="'+cy+'" r="'+R+'" fill="none" stroke="var(--ln)" stroke-width="1.5"/><circle cx="'+cx+'" cy="'+cy+'" r="112" fill="none" stroke="var(--ln)" stroke-dasharray="3,3"/>';
 [[1,5,9,13],[2,6,10,14],[3,7,11,15],[4,8,12,16]].forEach(function(hs,k){g+='<polygon points="'+hs.map(function(x){return c[x].x.toFixed(1)+','+c[x].y.toFixed(1)}).join(' ')+'" fill="none" stroke="'+COL[k]+'" stroke-width="1" stroke-opacity=".45"/>'});
 g+='<polygon points="'+cx+','+(cy-114)+' '+(cx+114)+','+cy+' '+cx+','+(cy+114)+' '+(cx-114)+','+cy+'" fill="none" stroke="#eab308" stroke-opacity=".6"/><rect x="'+(cx-62)+'" y="'+(cy-62)+'" width="124" height="124" fill="none" stroke="#2dd4bf" stroke-width="1.8"/>';
 g+='<line x1="'+c[P.R1.maison].x+'" y1="'+c[P.R1.maison].y+'" x2="'+c[P.R7.maison].x+'" y2="'+c[P.R7.maison].y+'" stroke="#64748b" stroke-opacity=".6" stroke-dasharray="3,3"/>';
 D[act][0].forEach(function(s){g+='<line x1="'+c[s].x+'" y1="'+c[s].y+'" x2="'+c[act].x+'" y2="'+c[act].y+'" stroke="#f97316" stroke-width="2" marker-end="url(#kcCfo)"/>'});
 D[act][1].forEach(function(d){g+='<line x1="'+c[act].x+'" y1="'+c[act].y+'" x2="'+c[d].x+'" y2="'+c[d].y+'" stroke="#fb923c" stroke-width="1.8" stroke-dasharray="5,4" marker-end="url(#kcCfo)"/>'});
 g+='<text x="'+cx+'" y="'+(cy-5)+'" text-anchor="middle" fill="#2dd4bf" font-weight="800" font-size="10" style="fill:#2dd4bf">Maison M'+act+'</text>';
 var fr=[['A','Feu',[1,5,9,13],cx,26,'middle'],['B','Air',[2,6,10,14],cx+280,cy,'start'],['C','Eau',[3,7,11,15],cx,602,'middle'],['D','Terre',[4,8,12,16],cx-280,cy,'end']];
 fr.forEach(function(f,k){var s=f[2].map(function(x){return b[x]}).reduce(K.additionner);g+='<text x="'+f[3]+'" y="'+(f[4]-12)+'" text-anchor="'+f[5]+'" font-weight="800" font-size="13" style="fill:'+COL[k]+'">'+f[0]+'</text><text x="'+f[3]+'" y="'+f[4]+'" text-anchor="'+f[5]+'" font-size="9.5">'+f[1]+' · M'+f[2].join('-M')+'</text><text x="'+f[3]+'" y="'+(f[4]+11)+'" text-anchor="'+f[5]+'" font-weight="700" font-size="9.5" style="fill:#38bdf8">= '+s+' ('+K.nom(s)+')</text>'});
 var present=function(f){for(var h=1;h<=16;h++)if(b[h]===f||res(h)===f)return true;return false};
 [[14,15,-195,72],[2,3,195,72],[10,11,-195,558],[6,7,195,558]].forEach(function(q){var s=K.additionner(b[q[0]],b[q[1]]);g+='<text x="'+(cx+q[2])+'" y="'+q[3]+'" text-anchor="middle" font-weight="800" font-size="9.5" style="fill:'+(present(s)?'#16a34a':'#ef4444')+'">'+b[q[0]]+' | '+b[q[1]]+' = '+s+'</text><text x="'+(cx+q[2])+'" y="'+(q[3]+11)+'" text-anchor="middle" font-size="9.5" class="kc-mu" style="fill:var(--mu)">M'+q[0]+'+M'+q[1]+' = '+K.nom(s)+'</text>'});
 for(h=1;h<=16;h++){var p=c[h],bb=b[h],rr=res(h),chez=bb===h||rr===h,ant=mod(bb-3)===h||mod(rr-3)===h,rf=(h-1)%4,ring='';
  if(h===P.R1.maison)ring+='<circle cx="'+p.x+'" cy="'+p.y+'" r="17.5" fill="none" stroke="#2563eb" stroke-width="2.5"/>';
  if(h===P.R7.maison)ring+='<circle cx="'+p.x+'" cy="'+p.y+'" r="17.5" fill="none" stroke="#ef4444" stroke-width="2.5"/>';
  if(h===act&&h!==P.R1.maison&&h!==P.R7.maison)ring+='<circle cx="'+p.x+'" cy="'+p.y+'" r="17.5" fill="none" stroke="#f97316" stroke-width="2" stroke-dasharray="3,2"/>';
  g+='<g class="kc-m" data-h="'+h+'">'+ring+'<circle cx="'+p.x+'" cy="'+p.y+'" r="13" style="fill:'+(chez?'#14532d':'var(--card)')+';stroke:'+(chez?'#16a34a':COL[rf])+'" stroke-width="'+(h===act?3:2)+'"/><text x="'+p.x+'" y="'+(p.y+3.5)+'" text-anchor="middle" font-size="9.5" font-weight="800" style="fill:'+(chez?'#f8fafc':'var(--tx)')+'">'+h+'</text></g>';
  K.niveaux(bb).forEach(function(v,l){var y=p.dy+(l-1.5)*6,f=(bb===h)?'#16a34a':'var(--tx)';if(v===1)g+='<circle cx="'+p.dx+'" cy="'+y+'" r="2" style="fill:'+f+'"/>';else g+='<circle cx="'+(p.dx-3.5)+'" cy="'+y+'" r="2" style="fill:'+f+'"/><circle cx="'+(p.dx+3.5)+'" cy="'+y+'" r="2" style="fill:'+f+'"/>'});
  g+='<text x="'+p.lx+'" y="'+(p.ly+3)+'" text-anchor="middle" font-size="9.5" font-weight="'+(chez?700:500)+'" style="fill:'+(chez?'#16a34a':'var(--tx)')+'">'+bb+'='+rr+(h===P.R1.maison?' [R1]':h===P.R7.maison?' [R7]':'')+(ant?' 💔':'')+'</text>'}
 document.getElementById('kcCercleSvg').innerHTML=g;
 var d=D[act];document.getElementById('kcCercleIns').innerHTML='<b>M'+act+'</b> · base '+K.nom(b[act])+' ('+b[act]+') · résultante '+K.nom(res(act))+' ('+res(act)+') · maison de repos : '+K.nom(act)+'<br>'+(d[0].length?'Vient de M'+d[0].join(' + M'):'Mère : point de départ')+(d[1].length?' · donne M'+d[1].join(', M'):'')}
document.getElementById('kcCercleSvg').addEventListener('click',function(e){var g=e.target.closest&&e.target.closest('g.kc-m');if(g){sel=+g.getAttribute('data-h');dessiner()}});
window.KOUN_CERCLE={maj:function(meres){A={theme:K.construire(meres)};dessiner()}};
})();

/* ─── Cartographie des fronts (koun.html) ─── */
(function(){const N=KOUN_NOYAU,FIGN=N.FIGURES.map(f=>f[0]),numF=f=>FIGN.indexOf(f)+1,figF=n=>FIGN[((n-1)%16+16)%16];
function lireNoms(meres){const T=N.construire(meres),P=N.poles(T),m=[];for(let h=1;h<=16;h++)m.push({maison:h,base:figF(T.bases[h]),resultante:h===16?null:figF(T.resultantes[h])});const p=x=>({maison:x.maison,figure:figF(x.figure),front:N.front(x.figure)});return{maisons:m,R1:p(P.R1),R7:p(P.R7)}}

const FIGS=[{"n":"Puer","p":[1,1,2,1]},{"n":"Laetitia","p":[1,2,2,2]},{"n":"Caput","p":[2,1,1,1]},{"n":"Albus","p":[2,2,1,2]},{"n":"Via","p":[1,1,1,1]},{"n":"Amissio","p":[1,2,1,2]},{"n":"Rubeus","p":[2,1,2,2]},{"n":"Tristitia","p":[2,2,2,1]},{"n":"Fortuna Minor","p":[1,1,2,2]},{"n":"Carcer","p":[1,2,2,1]},{"n":"Conjunctio","p":[2,1,1,2]},{"n":"Fortuna Major","p":[2,2,1,1]},{"n":"Cauda Draconis","p":[1,1,1,2]},{"n":"Puella","p":[1,2,1,1]},{"n":"Aquisitio","p":[2,1,2,1]},{"n":"Populus","p":[2,2,2,2]}];const EC0=['#ef4444','#eab308','#3b82f6','#94a3b8'];const FR='ABCD',EL=['Feu','Air','Eau','Terre'],ELC=['F','A','E','T'];
const FRN={A:'Feu',B:'Air',C:'Eau',D:'Terre'};
const cl=(a,b)=>(a+b)%2===0?'sat':'non';const res1=(a,b)=>(a+b)%2===0?2:1;
// Base effective d'une maison : si la base a été modifiée dans la carte du front où se trouve cette maison (haut f, droite f+4, bas f+8, gauche f+12),
// c'est la figure choisie ; sinon la base du thème. Les arrêts (✖ : antagoniste ancré dans la maison) de toutes les cartes en dépendent : chaque carte montre
// les 15 nœuds du thème, une modification dans un front se répercute donc sur les trois autres.
function baseEff(h,L){const z=(h-1)%4,box=['top','right','bot','left'][Math.floor((h-1)/4)],ck=MODE==='reel'?'r'+z:MODE==='fronts'?'f'+z:null,o=ck&&OV[MODE+'|'+ck]&&OV[MODE+'|'+ck][box];if(o&&o.b)return o.b;return L?FIGS.findIndex(x=>x.n===L.maisons[h-1].base)+1:0}
function bloc(z,L){const f=z+1;CK='f'+z;return blocN(f+12,f+4,f,f+8,null,L)}
// Représentation en croix : haut f, droite f+4, bas f+8, gauche f+12 (maisons au repos). Dans chaque branche, de l'extérieur vers le centre :
// la figure de base (l'antagoniste de la maison), la figure de la maison au repos, la résultante (base + maison). Les liaisons relient les résultantes.
function blocN(left,right,top,bot,sub,L,tri){
 const EC=['#ef4444','#eab308','#3b82f6','#94a3b8'];
 const CX=280,CY=280,S=26,X=[0,1,2,3].map(j=>CX-39+S*j),Y=X,BW=44,BH=104,DR=130,PITCH=52,EDGE=DR-BW/2;
 const out=[];
 const pos=n=>{if(!L)return{abs:false};const nm=FIGS[n-1].n;let t=false;L.maisons.forEach(m=>{if(m.base===nm||m.resultante===nm)t=true});return{abs:!t}};
 const pol=n=>{if(!L)return '';const a=FIGS[n-1].n===L.R1.figure,b=FIGS[n-1].n===L.R7.figure;return a&&b?'R1 · R7':a?'R1':b?'R7':''};
 const antOf=h=>((h-4)%16+16)%16+1;
 const addN=(a,b)=>{const q=FIGS[a-1].p.map((x,i)=>(x+FIGS[b-1].p[i])%2===0?2:1).join();return FIGS.findIndex(f=>f.p.join()===q)+1};
 const mk=(b,h)=>{const r=addN(b,h),lv=FIGS[h-1].p.map((x,i)=>{const y=FIGS[b-1].p[i];return{a:y,b:x,r:res1(y,x)}});return{h:h,b:b,r:r,lv:lv,c:lv.filter(o=>o.r===2).length,reel:!!(L&&!tri&&L.maisons[h-1].base===FIGS[b-1].n)}};
 const br=(k,h)=>{let b0=tri&&tri[k]?tri[k].b:antOf(h),h0=tri&&tri[k]?tri[k].h:h;const o=(OV[MODE+'|'+CK]||{})[k]||{};if(o.b)b0=o.b;if(o.h)h0=o.h;if(o.r)h0=addN(b0,o.r);const m=mk(b0,h0);m.k=k;m.mw={b:!!o.b,h:!!(o.h||o.r),r:!!o.r};m.mod=!!(o.b||o.h||o.r);if(m.mod)m.reel=false;return m};
 const pkw=(bb,w,n)=>'<g class="kc-pk" data-ck="'+CK+'" data-k="'+bb.k+'" data-w="'+w+'" data-n="'+n+'">';
 const BT=br('top',top),BR=br('right',right),BB=br('bot',bot),BL=br('left',left);
 const dot=(c,x,y,i,two,vert)=>two?(vert?'<circle cx="'+(x-6)+'" cy="'+y+'" r="4.3" fill="'+EC[i]+'"/><circle cx="'+(x+6)+'" cy="'+y+'" r="4.3" fill="'+EC[i]+'"/>':'<circle cx="'+x+'" cy="'+(y-6)+'" r="4.3" fill="'+EC[i]+'"/><circle cx="'+x+'" cy="'+(y+6)+'" r="4.3" fill="'+EC[i]+'"/>'):'<circle cx="'+x+'" cy="'+y+'" r="4.3" fill="'+EC[i]+'"/>';
 const stroke=n=>pol(n).indexOf('R1')===0?'var(--cr1)':pol(n)==='R7'?'var(--cr7)':'var(--ln)',tint=n=>pol(n).indexOf('R1')===0?'var(--cr1t)':pol(n)==='R7'?'var(--cr7t)':'var(--card)';
 // boîte verticale (gauche, droite) : niveaux en lignes alignées sur la grille ; boîte horizontale (haut, bas) : niveaux en colonnes
 const boxV=(n,cx,lab,bb,w)=>pkw(bb,w,n)+'<rect x="'+(cx-BW/2)+'" y="'+(CY-BH/2)+'" width="'+BW+'" height="'+BH+'" rx="7" fill="'+tint(n)+'" stroke="'+(bb.mw[w]?'var(--ac)':stroke(n))+'" stroke-width="'+(bb.mw[w]?3.5:pol(n)?4:1.5)+'"'+(pos(n).abs?' stroke-dasharray="4 3"':'')+'/>'+FIGS[n-1].p.map((p,i)=>dot(0,cx,Y[i],i,p===2,true)).join('')+'<text x="'+cx+'" y="'+(CY+BH/2+14)+'" text-anchor="middle" font-size="12" font-weight="700"'+(pol(n)?' style="fill:'+stroke(n)+'"':'')+'>'+lab+(pol(n)?' · '+pol(n):'')+'</text></g>';
 const boxH=(n,cy,lab,bb,w)=>pkw(bb,w,n)+'<rect x="'+(CX-BH/2)+'" y="'+(cy-BW/2)+'" width="'+BH+'" height="'+BW+'" rx="7" fill="'+tint(n)+'" stroke="'+(bb.mw[w]?'var(--ac)':stroke(n))+'" stroke-width="'+(bb.mw[w]?3.5:pol(n)?4:1.5)+'"'+(pos(n).abs?' stroke-dasharray="4 3"':'')+'/>'+FIGS[n-1].p.map((p,j)=>dot(0,X[j],cy,j,p===2,false)).join('')+'<text x="'+(CX+BH/2+8)+'" y="'+(cy+4)+'" text-anchor="start" font-size="12" font-weight="700"'+(pol(n)?' style="fill:'+stroke(n)+'"':'')+'>'+lab+(pol(n)?' · '+pol(n):'')+'</text></g>';
 const HF=[158,210,262],FC=['#16a34a','#eab308','#ef4444'],FN=['résultante','maison au repos','base'];
 HF.forEach((h,k)=>{out.push('<rect x="'+(CX-h)+'" y="'+(CY-h)+'" width="'+(2*h)+'" height="'+(2*h)+'" rx="14" fill="none" stroke="'+FC[k]+'" stroke-width="2.5" opacity=".85"/>');out.push('<text x="'+(CX-h+10)+'" y="'+(CY-h-5)+'" font-size="9.5" font-weight="700" fill="'+FC[k]+'" style="fill:'+FC[k]+'">'+FN[k]+'</text>')});
 const rd=k=>DR+PITCH*k,tag=b=>b.b+(b.reel?' 💔':'');
 [[BT,'T'],[BB,'B']].forEach(([b,w])=>{const sg=w==='T'?-1:1;out.push(boxH(b.r,CY+sg*rd(0),b.r,b,'r'),boxH(b.h,CY+sg*rd(1),b.h,b,'h'),boxH(b.b,CY+sg*rd(2),tag(b),b,'b'))});
 [[BL,-1],[BR,1]].forEach(([b,sg])=>{out.push(boxV(b.r,CX+sg*rd(0),b.r,b,'r'),boxV(b.h,CX+sg*rd(1),b.h,b,'h'),boxV(b.b,CX+sg*rd(2),tag(b),b,'b'))});
 // états des liaisons : ceux de la résultante, niveau par niveau (2 saturé, 1 non saturé)
 const st=(b,i)=>b.lv[i].r===2?'sat':'non';
 const sty=c=>c==='non'?'stroke-width="2.5" stroke-dasharray="7 6" opacity=".9"':'stroke-width="5" opacity=".95"';
 const line=(x1,y1,x2,y2,c,el)=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+EC[el]+'" stroke-linecap="round" fill="none" '+sty(c)+'/>';
 const xL=CX-EDGE,xR=CX+EDGE,yT=CY-EDGE,yB=CY+EDGE;
 for(let i=0;i<3;i++){out.push(line(xL,Y[i],CX,Y[i],st(BL,i),i),line(CX,Y[i],xR,Y[i],st(BR,i),i))}
 for(let j=0;j<3;j++){out.push(line(X[j],yT,X[j],CY,st(BT,j),j),line(X[j],CY,X[j],yB,st(BB,j),j))}
 // Terre : dévie. Haut (1) → droite (5) ; bas (9) → gauche (13)
 const R=9,XT=X[3],YT=Y[3],pth=(d,c)=>'<path d="'+d+'" stroke="'+EC[3]+'" stroke-linecap="round" fill="none" '+sty(c)+'/>';
 out.push(pth('M '+XT+' '+yT+' L '+XT+' '+(YT-R)+' Q '+XT+' '+YT+' '+(XT+R)+' '+YT,st(BT,3)));
 out.push(pth('M '+(XT+R)+' '+YT+' L '+xR+' '+YT,st(BR,3)));
 out.push(pth('M '+XT+' '+yB+' L '+XT+' '+(YT+R)+' Q '+XT+' '+YT+' '+(XT-R)+' '+YT,st(BB,3)));
 out.push(pth('M '+(XT-R)+' '+YT+' L '+xL+' '+YT,st(BL,3)));
 const hS=(i,x)=>x<CX?st(BL,i):st(BR,i),vS=(j,y)=>y<CY?st(BT,j):st(BB,j);
 const pts=[];
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)pts.push({x:X[j],y:Y[i],c1:hS(i,X[j]),e1:i,c2:vS(j,Y[i]),e2:j,h:4*j+i+1});
 for(let i=0;i<3;i++)pts.push({x:XT,y:Y[i],c1:hS(i,XT),e1:i,c2:st(BT,3),e2:3,h:13+i});
 for(let j=0;j<3;j++)pts.push({x:X[j],y:YT,c1:vS(j,YT),e1:j,c2:st(BL,3),e2:3,h:4*j+4});
 // Chaque carte montre les 15 nœuds du thème : le nœud Mh est le croisement des niveaux i et j de la maison h (h = 4j + i + 1).
 // L'intersection détermine l'action (les deux lignes qui s'y croisent sont saturées) ; le niveau Terre de la résultante effective de la maison h
 // (après les modifications faites dans le front où elle se trouve) la concrétise : Terre à 2 points = action concrétisée, Terre à 1 point = action
 // en puissance, non concrétisée. Changer une maison dans un front change donc son nœud dans les quatre fronts.
 const resEff=h=>{if(!L&&MODE!=='fronts')return null;const z=(h-1)%4,box=['top','right','bot','left'][Math.floor((h-1)/4)],ck=MODE==='reel'?'r'+z:MODE==='fronts'?'f'+z:null;if(!ck)return null;const o=(OV[MODE+'|'+ck]||{})[box]||{};const b=o.b||(MODE==='reel'?FIGS.findIndex(x=>x.n===L.maisons[h-1].base)+1:antOf(h));if(!b)return null;if(o.r)return o.r;return add(b,o.h||h)};
 pts.forEach(q=>{const re=resEff(q.h);q.re=re;q.terre=re?FIGS[re-1].p[3]===2:true});
 let nP=0,nA=0,nPu=0;pts.forEach(q=>{const x=q.x.toFixed(1),y=q.y.toFixed(1);
  if(q.c1==='sat'&&q.c2==='sat'&&q.terre){nP++;out.push('<circle data-h="'+q.h+'" data-etat="plein" cx="'+x+'" cy="'+y+'" r="7" fill="'+EC[q.e1]+'" stroke="'+EC[q.e2]+'" stroke-width="3.5"/>')}
  else if(q.c1==='sat'&&q.c2==='sat'){nPu++;out.push('<circle data-h="'+q.h+'" data-etat="puissance" cx="'+x+'" cy="'+y+'" r="6.5" fill="var(--card)" stroke="'+EC[q.e1]+'" stroke-width="3"/><circle cx="'+x+'" cy="'+y+'" r="2.4" fill="'+EC[q.e2]+'"/>')}
  else if(q.c1==='non'&&q.c2==='non'){nA++;out.push('<circle data-h="'+q.h+'" data-etat="vide" cx="'+x+'" cy="'+y+'" r="5.5" fill="var(--card)" stroke="'+EC[q.e1]+'" stroke-width="2.5" stroke-dasharray="3 2"/><circle cx="'+x+'" cy="'+y+'" r="2" fill="'+EC[q.e2]+'"/>')}
  else out.push('<circle data-h="'+q.h+'" data-etat="mixte" cx="'+x+'" cy="'+y+'" r="3.2" fill="var(--card)" stroke="var(--mu)" stroke-width="1.5"/>')});

 let nArr=0;pts.forEach(q=>{const eb=baseEff(q.h,L),stop=eb>0&&eb===antOf(q.h);if(stop){nArr++;out.push('<circle cx="'+q.x.toFixed(1)+'" cy="'+q.y.toFixed(1)+'" r="10" fill="none" stroke="#dc2626" stroke-width="2"/><path d="M '+(q.x-4.5)+' '+(q.y-4.5)+' L '+(q.x+4.5)+' '+(q.y+4.5)+' M '+(q.x+4.5)+' '+(q.y-4.5)+' L '+(q.x-4.5)+' '+(q.y+4.5)+'" stroke="#dc2626" stroke-width="2"/>')}
  out.push('<text x="'+(q.x+7).toFixed(1)+'" y="'+(q.y-7).toFixed(1)+'" font-size="8.5" font-weight="700" fill="'+(stop?'#dc2626':'var(--mu)')+'" style="fill:'+(stop?'#dc2626':'var(--mu)')+'">M'+q.h+'</text>')});
 const info=(tri?'Base + maison au repos = résultante : ':'Base + maison au repos = résultante : ')+[BT,BR,BB,BL].map(b=>b.b+'+'+b.h+'='+b.r+' ('+b.c+'/4 saturés)').join(' · ')+' · '+pts.length+' intersections : '+nP+' actions concrétisées (Terre de la résultante à 2 points), '+nPu+' en puissance (Terre à 1 point), '+nA+' non saturées'+(L?' · ✖ arrêts (antagoniste ancré dans la maison ; une base modifiée dans un front se répercute sur les nœuds des quatre fronts) : '+nArr:'')+(L?' · 💔 : l’antagoniste est bien en base dans la maison, dans ce thème':'');
 return {svg:'<svg viewBox="0 0 560 580" role="img" aria-label="Carte en croix">'+out.join('')+'</svg>',nI:pts.length,nP:nP,nA:nA,info:info+([BT,BR,BB,BL].filter(x=>x.mod).length?' · ✎ figures modifiées : '+[BT,BR,BB,BL].filter(x=>x.mod).length:'')+' · clic sur une figure pour la remplacer'};
}
const add=(a,b)=>{const q=FIGS[a-1].p.map((x,i)=>(x+FIGS[b-1].p[i])%2===0?2:1).join();for(let k=0;k<16;k++)if(FIGS[k].p.join()===q)return k+1;return null};
const COMBOS=[['A','B'],['A','C'],['A','D'],['B','C'],['B','D'],['C','D'],['D','C']];
let MODE='fronts';let CK='',OV={},SIG='';
function carte(titre,detail,b,tab){const d=document.createElement('div');d.className='kc-fr';d.innerHTML='<h2>'+titre+' <small>'+detail+'</small></h2><details class="kc-exp"><summary>Détail du front</summary><div class="kc-rs">'+(b.info?b.info:'Miroirs : '+b.mh+' ('+b.h+'/4 liens saturés) · '+b.mv+' ('+b.v+'/4) · Terre déviée : '+b.d1+' '+(b.t1?'saturée':'non saturée')+', '+b.d2+' '+(b.t2?'saturée':'non saturée')+' · '+b.nI+' intersections : '+b.nP+' saturées, '+b.nA+' non saturées')+'</div></details>'+b.svg+(tab?'<details class="kc-exp"><summary>Détail des maisons</summary>'+tab+'</details>':'');document.getElementById('kcGrille').appendChild(d)}
function rendre(L){
 const g=document.getElementById('kcGrille');g.innerHTML='';
 if(MODE==='reel'){
  if(!L){g.innerHTML='<p class="kc-s">Saisir un thème pour voir la carte réelle.</p>';return}
  for(let z=0;z<4;z++){const f=z+1,tri={};[['top',0],['right',4],['bot',8],['left',12]].forEach(([nm,k])=>{const h=f+k;tri[nm]={h:h,b:FIGS.findIndex(x=>x.n===L.maisons[h-1].base)+1}});CK='r'+z;
   const b=blocN(tri.left.h,tri.right.h,tri.top.h,tri.bot.h,null,L,tri);carte('Front '+FR[z]+' · thème réel',FRN[FR[z]]+' · la base de chaque maison est celle du thème',b)}
 }else if(MODE==='fronts'){
  for(let z=0;z<4;z++){const f=z+1,b=bloc(z,L);b.mh=f+'↔'+(f+8);b.mv=(f+4)+'↔'+(f+12);b.d1=f+'→'+(f+4);b.d2=(f+8)+'→'+(f+12);
   carte('Front '+FR[z],FRN[FR[z]]+' · '+[1,5,9,13].map(k=>FIGS[k+z-1].n).join(' · '),b)}
 }else{
  COMBOS.forEach(([X,Y])=>{const zx=FR.indexOf(X),zy=FR.indexOf(Y),fx=zx+1,d=((zy-zx)%4+4)%4;
   // X+Y : les figures du front X sont au repos (anneau jaune), celles du front Y sont en base (anneau rouge), la résultante est leur somme.
   // La base de la maison h est la figure du front Y obtenue en reculant de 3 par pas de front : h−3·d (d = 1 : l'antagoniste n−3, comme dans la carte du front A).
   const bs=h=>((h-1-3*d)%16+16)%16+1;
   const tri={};[['top',0],['right',4],['bot',8],['left',12]].forEach(([nm,k])=>{const hx=fx+k;tri[nm]={h:hx,b:bs(hx)}});CK=X+Y;
   const b=blocN(tri.left.h,tri.right.h,tri.top.h,tri.bot.h,null,L,tri);
   const fz='ABCD'[(add(fx,zy+1)-1)%4];const tab='<div class="kc-tbn">Maisons au repos : figures du front '+X+' ('+[tri.top.h,tri.right.h,tri.bot.h,tri.left.h].join(', ')+'). Bases : figures du front '+Y+' ('+[tri.top.b,tri.right.b,tri.bot.b,tri.left.b].join(', ')+'), prises à h−'+(3*d)+'. Les résultantes tombent dans le front '+fz+' ('+FRN[fz]+').</div>';
   carte(X+'+'+Y,FRN[FR[zx]]+' + '+FRN[FR[zy]]+' : les figures du front '+X+' sont au repos, celles du front '+Y+' sont en base',b,tab)})
 }
}

let LC=null,pret=false;
document.getElementById('kcMode').onchange=e=>{MODE=e.target.value;if(pret)rendre(LC)};

const NOMS=['Feu','Air','Eau','Terre'],ECP=['#ef4444','#eab308','#3b82f6','#94a3b8'],BR_N={top:'haut',right:'droite',bot:'bas',left:'gauche'},RL_N={b:'base (anneau rouge)',h:'maison au repos (anneau jaune)',r:'résultante (anneau vert)'};
let PK=null;
function dotsHtml(n){return FIGS[n-1].p.map((p,i)=>'<span style="display:flex;gap:2px;justify-content:center">'+('<i style="width:7px;height:7px;border-radius:50%;background:'+ECP[i]+'"></i>').repeat(p===2?2:1)+'</span>').join('')}
function ouvrirPk(ck,k,w,n){PK={ck:ck,k:k,w:w,n:n};const key=MODE+'|'+ck;
 document.getElementById('kcPkT').textContent='Branche '+BR_N[k]+' · '+RL_N[w]+' : '+n+' · '+FIGS[n-1].n;
 document.getElementById('kcPkG').innerHTML=FIGS.map((f,i)=>'<button type="button" class="kc-pkb'+(i+1===n?' on':'')+'" data-f="'+(i+1)+'"><span class="kc-pkd">'+dotsHtml(i+1)+'</span><span>'+(i+1)+' · '+f.n+'</span></button>').join('');
 document.getElementById('kcPk').hidden=false}
function fermerPk(){document.getElementById('kcPk').hidden=true;PK=null}
document.getElementById('kcGrille').addEventListener('click',e=>{const g=e.target.closest&&e.target.closest('g.kc-pk');if(!g)return;ouvrirPk(g.getAttribute('data-ck'),g.getAttribute('data-k'),g.getAttribute('data-w'),+g.getAttribute('data-n'))});
document.getElementById('kcPk').addEventListener('click',e=>{if(e.target===e.currentTarget){fermerPk();return}const b=e.target.closest('button');if(!b)return;
 if(b.id==='kcPkClose'){fermerPk();return}
 const key=MODE+'|'+PK.ck;OV[key]=OV[key]||{};const o=OV[key][PK.k]=OV[key][PK.k]||{};
 if(b.id==='kcPkRaz'){delete o[PK.w];if(PK.w==='h')delete o.r;fermerPk();rendre(LC);return}
 if(b.hasAttribute('data-f')){const f=+b.getAttribute('data-f');if(PK.w==='r'){delete o.h;o.r=f}else if(PK.w==='h'){delete o.r;o.h=f}else o.b=f;fermerPk();rendre(LC)}});
document.getElementById('kcRaz').onclick=()=>{OV={};rendre(LC)};
window.KOUN_CARTO={maj:function(meres){const sg=meres.join('-');if(sg!==SIG){SIG=sg;OV={}}LC=lireNoms(meres);if(document.getElementById('kcCarto').open){pret=true;rendre(LC)}else pret=false},
 ouvrir:function(){pret=true;rendre(LC)}};
document.getElementById('kcCarto').addEventListener('toggle',function(){if(this.open&&LC){pret=true;rendre(LC)}});
})();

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
