// Branche le surveillant (moteur4/surveillant.js, collé dans la page par outils/colle_moteur.py) dans koun.html : un panneau « 🛡 Surveillant » en tête du
// verdict (badge ✔ / ✖ / ⚠, l'étape qui a posé le verdict, le détail des consignes étape par étape) ; il se recalcule à chaque calcul de la page, quand les
// équipes ou la date changent, et quand un score est saisi dans l'archive. Idempotent. Usage : node outils/surveillant_page.js
const fs = require('fs'), path = require('path'), P = path.join(__dirname, '..', 'koun.html');
let s = fs.readFileSync(P, 'utf8');
const ote = (a, b) => { s = s.replace(new RegExp(a + '[\\s\\S]*?' + b, 'g'), ''); };
ote('<!--SURVCSS-->', '<!--/SURVCSS-->'); ote('<!--SURV-->', '<!--/SURV-->'); ote('<!--SURVJS-->', '<!--/SURVJS-->');
const css = '<!--SURVCSS--><style>#vd .tg.vw{color:#b45309;border-color:#d97706}#vSd{border-top:1px solid var(--ln);padding:4px 0 8px}#vSd>summary{cursor:pointer;font-size:13px;color:var(--ac)}'
  + '#vSb{font-size:13px}#vSb p.s{margin:8px 0 4px}#vSb ol.svt{margin:2px 0 6px 20px;padding:0}#vSb .se{border-top:1px solid var(--ln);padding:6px 0}#vSb .se>.sm{color:var(--mu);font-size:12px}'
  + '#vSb .svc{margin:4px 0 2px 8px}#vSb .svc ul{margin:2px 0 2px 18px;padding:0;font-size:12px}#vSb .svc i{font-style:normal;font-weight:700}#vSb .e-ok i{color:#16a34a}#vSb .e-erreur{color:#d92d20}#vSb .e-atrancher{color:#b45309}#vSb .e-na{color:var(--mu)}#vSb .sm{color:var(--mu);font-size:12px}#vSb .svd{margin:4px 0 6px;padding:6px 8px;border-left:3px solid #d92d20;background:rgba(217,45,32,.06);border-radius:4px}#vSb .svd.e-erreur,#vSb .svd.e-atrancher{color:inherit}#vSb .svd.e-atrancher{border-left-color:#d97706;background:rgba(217,119,6,.08)}#vSb .svd>i{font-style:normal;font-weight:700;color:#d92d20}#vSb .svd.e-atrancher>i{color:#b45309}#vSb .svd div{margin-top:2px}</style><!--/SURVCSS-->';
s = s.replace('</head>', css + '</head>');
const vs = '<div class="vs"><span class="tp a" id="vT1">Équipe 1</span><span>VS</span><span class="tp b" id="vT2">Équipe 2</span></div>';
if (s.indexOf(vs) < 0) throw new Error('ligne des équipes du verdict introuvable');
s = s.replace(vs, vs + '<!--SURV--><div class="vr" id="vSr"><div class="vl">🛡 Surveillant<span class="vs2" id="vSs"></span></div><span class="tg" id="vSt">…</span></div>'
  + '<details id="vSd"><summary>Étapes et consignes du surveillant</summary><div id="vSb"></div></details><!--/SURV-->');
// le calcul de la page appelle le surveillant à la fin (après le verdict, les pôles, les maisons de calcul, le cercle et la carte)
const fin = "window.CARTO&&CARTO.maj(KOUN_meres([].map.call(mer.querySelectorAll('select'),function(s){return +s.value})))";
if (s.indexOf(fin + ';window.SURV&&SURV.maj()}') < 0) { if (s.split(fin + '};').length !== 2) throw new Error('fin du calcul de la page introuvable'); s = s.replace(fin + '};', fin + ';window.SURV&&SURV.maj()};'); }
const js = '<!--SURVJS--><script>(function(){var $=function(i){return document.getElementById(i)},S=window.KOUN_SURVEILLANT,ET={ok:"✔",erreur:"✖",atrancher:"⚠",na:"—"},dernier=null,t0=null;'
  + 'function esc(t){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;")}'
  + 'function meresP(){return [].map.call($("meres").querySelectorAll("select"),function(x){return +x.value})}'
  + 'function affiche(){var g=function(i){var e=$(i);return e?e.textContent.trim():""},c=$("vVc"),h=document.querySelector("#vd h2");return{titre:h?h.textContent.trim():"",v:g("vVt"),e:g("vEt"),b:g("vBt"),m1:g("vM1t"),m7:g("vM7t"),bt:g("vTt"),r:g("vRt"),s:g("v2t"),i:g("vIt"),vs:$("vVs")?$("vVs").textContent:"",conf:c&&!c.hidden?c.textContent.trim():""}}'
  // le score réel : seulement celui du match lui-même (même thème, mêmes équipes, même date) — jamais celui d'un autre match qui a le même thème
  + 'function match(mp,e1,e2,d){var t=mp.join("-"),A=window.KOUN_ARC||[],SA=window.KOUN_SAI?KOUN_SAI():{},r=null;A.forEach(function(l){l.m.forEach(function(x){if(x[4]!==t||x[2]!==e1||x[3]!==e2||(d&&x[0]!==d))return;var v=SA[x.slice(0,5).join("|")],sc=v&&!v.edit&&v.score?v.score:x[5];r={date:x[0],score:sc||null}})});return r}'
  + 'function auj(){var d=new Date();return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}'
  + 'function maj(){if(!S||!window.KOUN4||!$("vSt"))return;var mp=meresP();if(mp.length!==4||mp.some(function(x){return !(x>=1&&x<=16)}))return;'
  + 'var so=window.KOUN_VUE==="somme",m=so?KOUN4.themeSomme(KOUN4.lire(mp)).meres:mp,e1=$("mE1").value.trim()||"Équipe 1",e2=$("mE2").value.trim()||"Équipe 2",d=$("mDate")?$("mDate").value:"";'
  + 'var R=S.controler(m,{page:{affiche:affiche(),e1:e1,e2:e2,somme:so},match:match(mp,e1,e2,d),aujourdhui:auj()}),n=R.resultats.filter(function(r){return r.etat!=="na"}).length,st=$("vSt");dernier=R;'
  + 'st.className="tg "+(R.erreurs?"vx":R.aTrancher?"vw":"vo");st.textContent=R.erreurs?"✖ "+R.erreurs+" erreur"+(R.erreurs>1?"s":""):R.aTrancher?"⚠ "+R.aTrancher+" à trancher":"✔ Aucune erreur";'
  + 'var nm=function(r){return r==="1"?"victoire de "+e1+" (R1)":r==="2"?"victoire de "+e2+" (R7)":"égalité"},pr=R.premier,ids=[];R.derapages.forEach(function(x){if(ids.indexOf(x.id)<0)ids.push(x.id)});'
  // le point où le moteur dérape (propriétaire, 2026-11-29 : « le surveillant doit dire ce que le moteur ne respecte pas, le point où il dérape »)
  + '$("vSs").textContent=pr?"Le moteur ne respecte pas "+ids.join(", ")+" · il dérape : "+pr.point:n+" consignes contrôlées sur ce thème, toutes respectées · verdict posé à l\'étape « "+S.REGLES[R.decidePar]+" »";'
  + 'var h=R.derapages.length?"<p class=\\"s\\"><b>Ce que le moteur ne respecte pas, et où il dérape</b></p>"+R.derapages.map(function(x){return "<div class=\\"svd e-"+x.etat+"\\"><i>"+ET[x.etat]+"</i> <b>"+x.id+"</b> "+esc(x.mots)+"<div><span class=\\"sm\\">la consigne :</span> "+esc(x.regle)+"</div><div><span class=\\"sm\\">le moteur :</span> "+esc(x.texte)+"</div><div><span class=\\"sm\\">il dérape :</span> <b>"+esc(x.point)+"</b></div></div>"}).join(""):"<p class=\\"s\\">✔ <b>Le moteur respecte toutes les consignes contrôlées sur ce thème.</b></p>";'
  + 'h+="<p class=\\"s\\"><b>Étapes du verdict pour ce thème</b> <span class=\\"sm\\">dans l\'ordre ; la dernière qui pose une décision l\'emporte</span></p><ol class=\\"svt\\">"+R.trace.map(function(x){return "<li>"+esc(x.nom)+(x.qualificatif?"":" → "+esc(nm(x.resultat))+(x.avant&&x.avant!==x.resultat?" <span class=\\"sm\\">(remplace : "+esc(nm(x.avant))+")</span>":x.avant?" <span class=\\"sm\\">(même décision, nouvelle raison)</span>":""))+x.derapages.map(function(y){return " <b class=\\"e-"+y.etat+"\\">"+ET[y.etat]+" "+y.id+" : il dérape ici</b>"}).join("")+"</li>"}).join("")+"</ol>";'
  + 'h+="<p class=\\"s\\"><b>Consignes, étape par étape</b> <span class=\\"sm\\">✔ respectée · ✖ erreur · ⚠ à trancher par vous · — sans objet ici</span></p>";'
  + 'S.ETAPES.forEach(function(E){var L=R.resultats.filter(function(r){return r.etape===E.id});h+="<div class=\\"se\\"><b>Étape "+E.id+" — "+esc(E.nom)+"</b> <span class=\\"sm\\">"+esc(E.texte)+"</span>"+(L.length?L.map(function(r){return "<div class=\\"svc e-"+r.etat+"\\"><i>"+ET[r.etat]+"</i> <b>"+r.id+"</b> "+esc(r.mots)+" — "+esc(r.regle)+(r.etat==="na"&&r.ou==="archive"?" <span class=\\"sm\\">(contrôlée sur toute l\'archive par l\'outil du surveillant)</span>":"")+(r.details.length?"<ul>"+r.details.slice(0,4).map(function(x){return "<li>"+esc(x)+"</li>"}).join("")+"</ul>":"")+"</div>"}).join(""):"<div class=\\"svc e-na\\">aucune consigne pour l\'instant : à vous de dire sur quoi le surveillant veille ici</div>")+"</div>"});'
  + '$("vSb").innerHTML=h}'
  + 'function bientot(){clearTimeout(t0);t0=setTimeout(maj,0)}window.SURV={maj:bientot,maintenant:function(){maj();return dernier},dernier:function(){return dernier}};'
  + '["mE1","mE2","mDate"].forEach(function(i){var e=$(i);if(e){e.addEventListener("input",bientot);e.addEventListener("change",bientot)}});document.addEventListener("DOMContentLoaded",bientot);window.addEventListener("load",bientot);bientot()})();</script><!--/SURVJS-->';
const i = s.indexOf('<!--ARCHIVE-->') >= 0 ? s.indexOf('<!--ARCHIVE-->') : s.lastIndexOf('</body>');
s = s.slice(0, i) + js + s.slice(i);
fs.writeFileSync(P, s); console.log('surveillant branché dans koun.html ·', s.length, 'octets');
