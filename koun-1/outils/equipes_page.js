// Équipes dans koun.html (propriétaire, 2026-11-29 : « ajouter les logos des clubs qui sont dans l'archive et les drapeaux des équipes nationales (CAN, Coupe du
// monde), et une liste de saisie automatique des noms des équipes dans le champ de saisie »).
// - Sélections nationales (toutes les fédérations de la FIFA, CAN et Coupe du monde comprises) : le drapeau, en emoji — il s'affiche sans connexion, et un drapeau
//   n'appartient à personne.
// - Clubs : les vrais logos sont des marques protégées ; l'application est distribuée, on ne les y met pas. Chaque club a un écusson à ses initiales, d'une
//   couleur qui lui est propre (la même partout). Un logo dont on a le droit d'usage pourra remplacer l'écusson (LOGOS, nom → image).
// - Saisie automatique dans « Équipe 1 » et « Équipe 2 » : les équipes de l'archive et les sélections, avec drapeau ou écusson ; le choix remplit le champ et
//   relance le calcul comme une saisie.
// - L'écusson ou le drapeau s'affiche aussi devant les noms du verdict (Équipe 1 VS Équipe 2), dans l'archive (KOUN_BLASON) et, pour le vainqueur, sur la ligne
//   Victoire (propriétaire : « Victoire doit prendre le drapeau du vainqueur »).
// - Logos des clubs (propriétaire : « les logos des clubs, arrange ça ») : chacun met le logo d'une équipe depuis son téléphone (bouton 🖼 à côté du nom) ; il est
//   gardé sur l'appareil (localStorage « koun_logos ») et remplace l'écusson partout ; la collection s'exporte et s'importe (fichier JSON) depuis l'archive.
// Idempotent : les blocs entre les marqueurs EQUIPES sont remplacés à chaque passage. Usage : node outils/equipes_page.js
const fs = require('fs'), path = require('path'), P = path.join(__dirname, '..', 'koun.html');
let s = fs.readFileSync(P, 'utf8');
const ote = (a, b) => { s = s.replace(new RegExp(a + '[\\s\\S]*?' + b, 'g'), ''); };
ote('<!--EQUIPESCSS-->', '<!--/EQUIPESCSS-->'); ote('<!--EQUIPES-->', '<!--/EQUIPES-->');

// Sélections nationales : code ISO (drapeau) → noms (le premier est celui qu'on affiche ; les autres servent à reconnaître la saisie)
const NAT = {
  // CAF (Coupe d'Afrique des Nations)
  DZ: 'Algérie|Algeria', AO: 'Angola', BJ: 'Bénin|Benin', BW: 'Botswana', BF: 'Burkina Faso', BI: 'Burundi', CV: 'Cap-Vert|Cap Vert|Cape Verde|Cabo Verde',
  CM: 'Cameroun|Cameroon', CF: 'Centrafrique|République centrafricaine|Central African Republic', TD: 'Tchad|Chad', KM: 'Comores|Comoros', CG: 'Congo|Congo-Brazzaville',
  CD: 'RD Congo|RDC|République démocratique du Congo|DR Congo|Congo DR', CI: "Côte d'Ivoire|Ivory Coast", DJ: 'Djibouti', EG: 'Égypte|Egypt',
  GQ: 'Guinée équatoriale|Equatorial Guinea', ER: 'Érythrée|Eritrea', SZ: 'Eswatini|Swaziland', ET: 'Éthiopie|Ethiopia', GA: 'Gabon', GM: 'Gambie|Gambia', GH: 'Ghana',
  GN: 'Guinée|Guinea', GW: 'Guinée-Bissau|Guinea-Bissau', KE: 'Kenya', LS: 'Lesotho', LR: 'Liberia', LY: 'Libye|Libya', MG: 'Madagascar', MW: 'Malawi', ML: 'Mali',
  MR: 'Mauritanie|Mauritania', MU: 'Maurice|Île Maurice|Mauritius', MA: 'Maroc|Morocco', MZ: 'Mozambique', NA: 'Namibie|Namibia', NE: 'Niger', NG: 'Nigeria', RW: 'Rwanda',
  ST: 'Sao Tomé-et-Principe|Sao Tome et Principe|Sao Tome', SN: 'Sénégal|Senegal', SC: 'Seychelles', SL: 'Sierra Leone', SO: 'Somalie|Somalia',
  ZA: 'Afrique du Sud|South Africa', SS: 'Soudan du Sud|South Sudan', SD: 'Soudan|Sudan', TZ: 'Tanzanie|Tanzania', TG: 'Togo', TN: 'Tunisie|Tunisia',
  UG: 'Ouganda|Uganda', ZM: 'Zambie|Zambia', ZW: 'Zimbabwe',
  // UEFA
  AL: 'Albanie|Albania', AD: 'Andorre|Andorra', AM: 'Arménie|Armenia', AT: 'Autriche|Austria', AZ: 'Azerbaïdjan|Azerbaijan', BY: 'Biélorussie|Belarus',
  BE: 'Belgique|Belgium', BA: 'Bosnie-Herzégovine|Bosnie|Bosnia and Herzegovina|Bosnia', BG: 'Bulgarie|Bulgaria', HR: 'Croatie|Croatia', CY: 'Chypre|Cyprus',
  CZ: 'Tchéquie|République tchèque|Czech Republic|Czechia', DK: 'Danemark|Denmark', 'GB-ENG': 'Angleterre|England', EE: 'Estonie|Estonia',
  FO: 'Îles Féroé|Féroé|Faroe Islands', FI: 'Finlande|Finland', FR: 'France', GE: 'Géorgie|Georgia', DE: 'Allemagne|Germany', GI: 'Gibraltar', GR: 'Grèce|Greece',
  HU: 'Hongrie|Hungary', IS: 'Islande|Iceland', IE: "Irlande|République d'Irlande|Ireland|Republic of Ireland", IL: 'Israël|Israel', IT: 'Italie|Italy',
  KZ: 'Kazakhstan', XK: 'Kosovo', LV: 'Lettonie|Latvia', LI: 'Liechtenstein', LT: 'Lituanie|Lithuania', LU: 'Luxembourg', MT: 'Malte|Malta', MD: 'Moldavie|Moldova',
  ME: 'Monténégro|Montenegro', NL: 'Pays-Bas|Pays Bas|Netherlands|Hollande', MK: 'Macédoine du Nord|North Macedonia', 'GB-NIR': 'Irlande du Nord|Northern Ireland',
  NO: 'Norvège|Norway', PL: 'Pologne|Poland', PT: 'Portugal', RO: 'Roumanie|Romania', RU: 'Russie|Russia', SM: 'Saint-Marin|San Marino',
  'GB-SCT': 'Écosse|Scotland', RS: 'Serbie|Serbia', SK: 'Slovaquie|Slovakia', SI: 'Slovénie|Slovenia', ES: 'Espagne|Spain', SE: 'Suède|Sweden', CH: 'Suisse|Switzerland',
  TR: 'Turquie|Turkey|Türkiye', UA: 'Ukraine', 'GB-WLS': 'Pays de Galles|Wales',
  // CONMEBOL
  AR: 'Argentine|Argentina', BO: 'Bolivie|Bolivia', BR: 'Brésil|Brazil', CL: 'Chili|Chile', CO: 'Colombie|Colombia', EC: 'Équateur|Ecuador', PY: 'Paraguay',
  PE: 'Pérou|Peru', UY: 'Uruguay', VE: 'Venezuela',
  // CONCACAF
  AI: 'Anguilla', AG: 'Antigua-et-Barbuda|Antigua and Barbuda', AW: 'Aruba', BS: 'Bahamas', BB: 'Barbade|Barbados', BZ: 'Belize', BM: 'Bermudes|Bermuda',
  VG: 'Îles Vierges britanniques|British Virgin Islands', CA: 'Canada', KY: 'Îles Caïmans|Cayman Islands', CR: 'Costa Rica', CU: 'Cuba', CW: 'Curaçao',
  DM: 'Dominique|Dominica', DO: 'République dominicaine|Dominican Republic', SV: 'Salvador|El Salvador', GD: 'Grenade|Grenada', GT: 'Guatemala', GY: 'Guyana',
  HT: 'Haïti|Haiti', HN: 'Honduras', JM: 'Jamaïque|Jamaica', MX: 'Mexique|Mexico', MS: 'Montserrat', NI: 'Nicaragua', PA: 'Panama', PR: 'Porto Rico|Puerto Rico',
  KN: 'Saint-Christophe-et-Niévès|Saint Kitts and Nevis', LC: 'Sainte-Lucie|Saint Lucia', VC: 'Saint-Vincent-et-les-Grenadines|Saint Vincent and the Grenadines',
  SR: 'Suriname', TT: 'Trinité-et-Tobago|Trinidad and Tobago', TC: 'Îles Turques-et-Caïques|Turks and Caicos Islands', VI: 'Îles Vierges des États-Unis|US Virgin Islands',
  US: 'États-Unis|USA|United States', GP: 'Guadeloupe', MQ: 'Martinique', GF: 'Guyane', BQ: 'Bonaire', SX: 'Sint Maarten', MF: 'Saint-Martin',
  // AFC
  AF: 'Afghanistan', AU: 'Australie|Australia', BH: 'Bahreïn|Bahrain', BD: 'Bangladesh', BT: 'Bhoutan|Bhutan', BN: 'Brunei', KH: 'Cambodge|Cambodia', CN: 'Chine|China',
  TW: 'Taipei chinois|Taïwan|Chinese Taipei', GU: 'Guam', HK: 'Hong Kong', IN: 'Inde|India', ID: 'Indonésie|Indonesia', IR: 'Iran', IQ: 'Irak|Iraq', JP: 'Japon|Japan',
  JO: 'Jordanie|Jordan', KP: 'Corée du Nord|North Korea', KR: 'Corée du Sud|South Korea|Korea Republic', KW: 'Koweït|Kuwait', KG: 'Kirghizistan|Kyrgyzstan', LA: 'Laos',
  LB: 'Liban|Lebanon', MO: 'Macao|Macau', MY: 'Malaisie|Malaysia', MV: 'Maldives', MN: 'Mongolie|Mongolia', MM: 'Birmanie|Myanmar', NP: 'Népal|Nepal', OM: 'Oman',
  PK: 'Pakistan', PS: 'Palestine', PH: 'Philippines', QA: 'Qatar', SA: 'Arabie saoudite|Saudi Arabia', SG: 'Singapour|Singapore', LK: 'Sri Lanka', SY: 'Syrie|Syria',
  TJ: 'Tadjikistan|Tajikistan', TH: 'Thaïlande|Thailand', TL: 'Timor oriental|Timor-Leste', TM: 'Turkménistan|Turkmenistan',
  AE: 'Émirats arabes unis|United Arab Emirates|UAE', UZ: 'Ouzbékistan|Uzbekistan', VN: 'Viêt Nam|Vietnam', YE: 'Yémen|Yemen', MP: 'Îles Mariannes du Nord|Northern Mariana Islands',
  // OFC
  AS: 'Samoa américaines|American Samoa', CK: 'Îles Cook|Cook Islands', FJ: 'Fidji|Fiji', NC: 'Nouvelle-Calédonie|New Caledonia', NZ: 'Nouvelle-Zélande|New Zealand',
  PG: 'Papouasie-Nouvelle-Guinée|Papua New Guinea', WS: 'Samoa', SB: 'Îles Salomon|Solomon Islands', PF: 'Tahiti', TO: 'Tonga', VU: 'Vanuatu'
};

const css = '<!--EQUIPESCSS--><style>.bl{display:inline-flex;align-items:center;justify-content:center;vertical-align:middle;margin-right:5px;flex:none}.bl.dr{font-size:1.1em;line-height:1}'
  + '.bl.ec{min-width:20px;height:20px;padding:0 4px;border-radius:10px;background:hsl(var(--h),52%,38%);color:#fff;font:700 9px/20px system-ui,sans-serif;letter-spacing:.2px}'
  + '.aBl[data-bl]::before{content:attr(data-bl);margin-right:6px}'
  + '.aBl[data-k=ec]::before{display:inline-block;min-width:20px;height:20px;padding:0 4px;border-radius:10px;background:hsl(var(--h),52%,38%);color:#fff;font:700 9px/20px system-ui,sans-serif;text-align:center;vertical-align:middle}'
  + '.aBl[data-k=lg]::before{content:"";display:inline-block;width:22px;height:22px;background:var(--lg) center/contain no-repeat;vertical-align:middle;margin-right:6px}img.bl{width:20px;height:20px;object-fit:contain}'
  + '.lgr{display:flex;gap:6px;align-items:stretch}.lgr input{flex:1;min-width:0}.lgb{flex:none;width:40px;border:1px solid var(--ln);border-radius:8px;background:var(--card);color:var(--tx);font-size:17px;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center}'
  + '.lgb img{width:26px;height:26px;object-fit:contain}.lgx{flex:none;width:28px;border:1px solid var(--ln);border-radius:8px;background:var(--card);color:var(--mu);font-size:13px;cursor:pointer;padding:0}.lgx[hidden]{display:none}'
  + '.ac-w{position:relative}.ac-l{position:absolute;z-index:60;left:0;right:0;top:100%;margin-top:3px;background:var(--card);border:1px solid var(--ln);border-radius:10px;box-shadow:0 8px 22px rgba(0,0,0,.18);max-height:280px;overflow-y:auto}'
  + '.ac-l[hidden]{display:none}.ac-l div{display:flex;align-items:center;gap:6px;padding:9px 10px;font-size:14px;cursor:pointer;border-bottom:1px solid var(--ln)}.ac-l div:last-child{border-bottom:0}'
  + '.ac-l div.on{background:rgba(138,75,18,.13)}.ac-l b{font-weight:700}.ac-l small{margin-left:auto;color:var(--mu);font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:45%}</style><!--/EQUIPESCSS-->';
s = s.replace('</head>', css + '</head>');

const js = '<!--EQUIPES--><script>(function(){var NAT=' + JSON.stringify(NAT) + ',LOGOS={},CLE_L="koun_logos",$=function(i){return document.getElementById(i)};try{LOGOS=JSON.parse(localStorage.getItem(CLE_L))||{}}catch(e){LOGOS={}}'
  + 'function garderLogos(){try{localStorage.setItem(CLE_L,JSON.stringify(LOGOS));return true}catch(e){alert("Plus de place sur cet appareil pour ce logo : exporte la collection, puis retire des logos.");return false}}'
  + 'function esc(t){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;")}'
  + 'function nrm(t){return String(t||"").toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").replace(/[^a-z0-9]/g,"")}'
  + 'var IDX={},NOM={};Object.keys(NAT).forEach(function(c){var n=NAT[c].split("|");NOM[c]=n[0];n.forEach(function(x){IDX[nrm(x)]=c})});'
  // le drapeau : deux lettres régionales ; Angleterre, Écosse, Pays de Galles : la suite de tags ; Irlande du Nord et Kosovo n'ont pas d'emoji : écusson
  + 'function drapeau(c){if(c==="GB-NIR"||c==="XK")return null;if(c.indexOf("GB-")===0){var t=("gb"+c.slice(3).toLowerCase()).split("").map(function(l){return String.fromCodePoint(0xE0000+l.charCodeAt(0))}).join("");return String.fromCodePoint(0x1F3F4)+t+String.fromCodePoint(0xE007F)}'
  + 'return String.fromCodePoint(0x1F1E6+c.charCodeAt(0)-65,0x1F1E6+c.charCodeAt(1)-65)}'
  + 'function pays(nom){var k=nrm(nom);if(IDX[k])return IDX[k];var k2=nrm(String(nom).replace(/\\s*(u-?\\d{2}|olympique|olympic|f[ée]minine?s?|femmes|women|w)\\s*$/i,""));return IDX[k2]||null}'
  + 'var STOP={fc:1,cf:1,ac:1,as:1,sc:1,cd:1,sd:1,ud:1,rc:1,us:1,ss:1,ssc:1,fk:1,sk:1,if:1,bk:1,afc:1,cfc:1,de:1,du:1,des:1,la:1,le:1,les:1,di:1,del:1,the:1,of:1,club:1,al:1};'
  + 'function initiales(nom){var m=String(nom).split(/[\\s.\\-\\u2013\']+/).filter(function(w){return nrm(w)}),u=m.filter(function(w){return !STOP[nrm(w)]});if(!u.length)u=m;'
  + 'if(u.length===1){var w=nrm(u[0]);return (w.charAt(0).toUpperCase()+w.slice(1,3)).toUpperCase()}return u.slice(0,3).map(function(w){return nrm(w).charAt(0)}).join("").toUpperCase()}'
  + 'function teinte(nom){var h=7,t=nrm(nom);for(var i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))%360;return h}'
  // ce qui précède un nom : drapeau d'une sélection, logo autorisé, ou écusson aux initiales
  + 'function blason(nom){if(LOGOS[nrm(nom)])return{k:"lg",u:LOGOS[nrm(nom)]};var c=pays(nom),d=c?drapeau(c):null;if(d)return{k:"dr",t:d};return{k:"ec",t:c==="GB-NIR"?"NIR":c==="XK"?"KOS":initiales(nom),h:teinte(nom)}}'
  + 'window.KOUN_BLASON=function(nom){if(!nom)return "";var b=blason(nom);if(b.k==="dr")return "<span class=\\"bl dr\\" aria-hidden=\\"true\\">"+b.t+"</span>";if(b.k==="lg")return "<img class=\\"bl\\" alt=\\"\\" src=\\""+esc(b.u)+"\\" width=\\"20\\" height=\\"20\\">";'
  + 'return "<span class=\\"bl ec\\" aria-hidden=\\"true\\" style=\\"--h:"+b.h+"\\">"+esc(b.t)+"</span>"};'
  // les noms du verdict : le drapeau ou l'écusson devant chaque nom (sans toucher au texte, que le surveillant lit)
  + 'function poser(el,n){if(!n||/^Équipe [12]$/.test(n)){el.removeAttribute("data-bl");el.removeAttribute("data-k");return}var b=blason(n);el.setAttribute("data-k",b.k);'
  + 'if(b.k==="lg"){el.setAttribute("data-bl","");el.style.setProperty("--lg","url(\\""+b.u+"\\")")}else el.setAttribute("data-bl",b.t);if(b.h!==undefined)el.style.setProperty("--h",b.h)}'
  + 'function pastille(el){if(!el)return;var n=el.textContent.trim();if(el.id==="vVt"){var m=/^Victoire (.+)$/.exec(n);n=m?m[1]:""}poser(el,n)}'
  + 'function suivre(id){var el=$(id);if(!el)return;el.classList.add("aBl");pastille(el);new MutationObserver(function(){pastille(el)}).observe(el,{childList:true,characterData:true,subtree:true})}'
  + 'function rafraichir(){["vT1","vT2","vVt"].forEach(function(i){pastille($(i))});["mE1","mE2"].forEach(boutonLogo);var f=$("arcD");if(f&&$("ovArc")&&!$("ovArc").hidden)f.dispatchEvent(new Event("change"))}'
  // la liste des équipes : l'archive (avec son championnat) et toutes les sélections
  + 'var LISTE=null;function liste(){if(LISTE)return LISTE;var vu={},L=[];(window.KOUN_ARC||[]).forEach(function(l){l.m.forEach(function(x){[x[2],x[3]].forEach(function(n){var k=nrm(n);if(!k||vu[k])return;vu[k]=1;L.push({n:n,k:k,t:pays(n)?"sélection · archive":x[1]})})})});'
  + 'Object.keys(NOM).forEach(function(c){var n=NOM[c],k=nrm(n);if(vu[k])return;vu[k]=1;L.push({n:n,k:k,t:"sélection"})});LISTE=L;return L}'
  + 'function cherche(q){var k=nrm(q);if(!k)return[];var a=[],b=[],c=[];liste().forEach(function(x){var mots=String(x.n).toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").split(/[^a-z0-9]+/);'
  + 'if(x.k.indexOf(k)===0)a.push(x);else if(mots.some(function(w){return w.indexOf(k)===0}))b.push(x);else if(x.k.indexOf(k)>0)c.push(x)});'
  // une sélection reconnue par un autre nom (Germany → Allemagne) vient aussi
  + 'var p=pays(q);if(p){var n=NOM[p],x=liste().filter(function(y){return y.n===n})[0];if(x&&a.indexOf(x)<0&&b.indexOf(x)<0)a.unshift(x)}return a.concat(b,c).slice(0,8)}'
  + 'function brancher(id){var inp=$(id);if(!inp||inp.getAttribute("data-ac"))return;inp.setAttribute("data-ac","1");inp.setAttribute("autocomplete","off");var w=inp.parentNode;w.classList.add("ac-w");'
  + 'var box=document.createElement("div");box.className="ac-l";box.hidden=true;box.setAttribute("role","listbox");w.appendChild(box);var R=[],on=-1;'
  + 'function montre(){R=cherche(inp.value);on=-1;if(!R.length||document.activeElement!==inp){box.hidden=true;return}'
  + 'box.innerHTML=R.map(function(x,i){return "<div role=\\"option\\" data-i=\\""+i+"\\">"+KOUN_BLASON(x.n)+"<b>"+esc(x.n)+"</b><small>"+esc(x.t)+"</small></div>"}).join("");box.hidden=false}'
  + 'function choisir(i){var x=R[i];if(!x)return;inp.value=x.n;box.hidden=true;inp.dispatchEvent(new Event("input",{bubbles:true}));inp.dispatchEvent(new Event("change",{bubbles:true}))}'
  + 'function marque(){[].forEach.call(box.children,function(d,i){d.classList.toggle("on",i===on)});var d=box.children[on];if(d&&d.scrollIntoView)d.scrollIntoView({block:"nearest"})}'
  + 'inp.addEventListener("input",montre);inp.addEventListener("focus",montre);inp.addEventListener("blur",function(){setTimeout(function(){box.hidden=true},150)});'
  + 'inp.addEventListener("keydown",function(e){if(box.hidden)return;if(e.key==="ArrowDown"){on=Math.min(R.length-1,on+1);marque();e.preventDefault()}else if(e.key==="ArrowUp"){on=Math.max(0,on-1);marque();e.preventDefault()}'
  + 'else if(e.key==="Enter"&&on>=0){choisir(on);e.preventDefault()}else if(e.key==="Escape"){box.hidden=true}});'
  // pointerdown : le choix se fait avant que le champ perde la main (doigt ou souris)
  + 'box.addEventListener("pointerdown",function(e){var d=e.target.closest("[data-i]");if(!d)return;e.preventDefault();choisir(+d.getAttribute("data-i"))})}'
  + 'var FICH=null;function fichier(acc,cb){if(!FICH){FICH=document.createElement("input");FICH.type="file";FICH.style.display="none";document.body.appendChild(FICH)}FICH.accept=acc;FICH.value="";FICH.onchange=function(){var f=FICH.files&&FICH.files[0];if(f)cb(f)};FICH.click()}'
  + 'function reduire(f,cb){var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var T=96,c=document.createElement("canvas"),q=Math.min(T/im.width,T/im.height,1),w=Math.max(1,Math.round(im.width*q)),h=Math.max(1,Math.round(im.height*q));'
  + 'c.width=w;c.height=h;c.getContext("2d").drawImage(im,0,0,w,h);var u=c.toDataURL("image/webp",.85);if(u.indexOf("data:image/webp")!==0)u=c.toDataURL("image/png");cb(u)};im.onerror=function(){alert("Cette image ne peut pas être lue.")};im.src=r.result};r.readAsDataURL(f)}'
  + 'function boutonLogo(id){var inp=$(id);if(!inp)return;var row=inp.parentNode,b=row.querySelector(".lgb"),x=row.querySelector(".lgx"),n=inp.value.trim(),u=n?LOGOS[nrm(n)]:null;if(!b)return;'
  + 'b.innerHTML=u?"<img alt=\\"\\" src=\\""+esc(u)+"\\">":"🖼";b.title=n?(u?"Changer le logo de ":"Mettre le logo de ")+n:"Écris d\\u2019abord le nom de l\\u2019équipe";x.hidden=!u;x.title=n?"Retirer le logo de "+n:""}'
  + 'function logo(id){var inp=$(id);if(!inp||inp.parentNode.querySelector(".lgb"))return;var row=document.createElement("div");row.className="lgr";inp.parentNode.insertBefore(row,inp);row.appendChild(inp);'
  + 'var b=document.createElement("button");b.type="button";b.className="lgb";var x=document.createElement("button");x.type="button";x.className="lgx";x.textContent="✕";x.hidden=true;row.appendChild(b);row.appendChild(x);'
  + 'b.onclick=function(){var n=inp.value.trim();if(!n){alert("Écris d\\u2019abord le nom de l\\u2019équipe, puis choisis son logo.");inp.focus();return}fichier("image/*",function(f){reduire(f,function(u){var k=nrm(n),av=LOGOS[k];LOGOS[k]=u;if(!garderLogos()){if(av)LOGOS[k]=av;else delete LOGOS[k];return}rafraichir()})})};'
  + 'x.onclick=function(){var n=inp.value.trim();if(!n||!LOGOS[nrm(n)])return;if(!confirm("Retirer le logo de "+n+" ?"))return;delete LOGOS[nrm(n)];garderLogos();rafraichir()};inp.addEventListener("input",function(){boutonLogo(id)});inp.addEventListener("change",function(){boutonLogo(id)});boutonLogo(id)}'
  + 'function collection(){var e=$("arcExp");if(!e||$("lgExp"))return;var a=document.createElement("button");a.type="button";a.className=e.className;a.id="lgExp";a.textContent="⬇ Logos";a.title="Exporter les logos de cet appareil (fichier JSON)";'
  + 'var i=document.createElement("button");i.type="button";i.className=e.className;i.id="lgImp";i.textContent="⬆ Logos";i.title="Importer une collection de logos (fichier JSON exporté)";e.parentNode.insertBefore(i,e.nextSibling);e.parentNode.insertBefore(a,e.nextSibling);'
  + 'a.onclick=function(){var n=Object.keys(LOGOS).length;if(!n){alert("Aucun logo sur cet appareil pour l\\u2019instant.");return}var l=document.createElement("a");l.href=URL.createObjectURL(new Blob([JSON.stringify({koun_logos:1,logos:LOGOS})],{type:"application/json"}));l.download="logos-koun-"+new Date().toISOString().slice(0,10)+".json";document.body.appendChild(l);l.click();l.remove()};'
  + 'i.onclick=function(){fichier("application/json,.json",function(f){var r=new FileReader();r.onload=function(){try{var o=JSON.parse(r.result),L=o&&o.logos||o,n=0;Object.keys(L).forEach(function(k){if(/^data:image\\//.test(L[k])){LOGOS[nrm(k)]=L[k];n++}});'
  + 'if(garderLogos()){alert(n+" logo"+(n>1?"s":"")+" importé"+(n>1?"s":"")+".");rafraichir()}}catch(e){alert("Ce fichier n\\u2019est pas une collection de logos.")}};r.readAsText(f)})}}'
  + 'function init(){brancher("mE1");brancher("mE2");logo("mE1");logo("mE2");suivre("vT1");suivre("vT2");suivre("vVt");collection()}'
  + 'window.KOUN_EQUIPES={liste:function(){return liste().slice()},cherche:cherche,pays:pays,blason:blason,logos:function(){return LOGOS},rafraichir:rafraichir};'
  + 'if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init()})();</script><!--/EQUIPES-->';
const i = s.indexOf('<!--ARCHIVE-->') >= 0 ? s.indexOf('<!--ARCHIVE-->') : s.lastIndexOf('</body>');
s = s.slice(0, i) + js + s.slice(i);
fs.writeFileSync(P, s);
console.log('équipes branchées dans koun.html · ' + Object.keys(NAT).length + ' sélections · ' + s.length + ' octets');
