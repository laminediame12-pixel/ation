// Contrôle de Koun Simple (propriétaire, 2026-12-05 : « une version simple qui n'affiche [que le] champ de saisie des informations et le résultat
// du verdict, prends celui de koun » ; « durée d'utilisation 3 mois 15 jours … n'affiche pas d'avertissement sur le temps qui reste ni qui s'écoule ») :
//   1. koun-simple.html est à jour : c'est exactement koun.html passée par outils/koun_simple.js ;
//   2. ne sont visibles que le titre, la saisie (Match, Lancement du thème, les quatre mères) et le verdict (les deux équipes, la ligne 🏆 Victoire) ;
//   3. même verdict que koun.html, thème par thème (thèmes de l'archive avec leurs équipes et leur date, et thèmes au hasard) : texte et couleur
//      de la ligne Victoire, explication, badges (confirmée, appuyée, assurée, terrain de nul), validation FI-5 ;
//      la vue du thème reste « simple » même si le stockage dit « somme » ;
//   4. la saisie marche dans la page simple : entrée rapide (2-3-11-7), jet de sable complet, puis « Lancer le thème » ;
//   5. 390 px sans débordement, aucune erreur de page ; capture pour le propriétaire (dossier donné en argument) ;
//   6. application : rien sur le temps qui reste (Config.DISCRET) ; APK (aapt) : paquet, nom, version sans durée, aucune permission, et le message
//      « utilisable jusqu'au » absent du code de l'application.
// Usage : node outils/verifier_koun_simple.js [dossier des captures]
const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const { fabriquer } = require('./koun_simple.js');
const R = path.join(__dirname, '..'), CAP = process.argv[2] || null;
const KOUN = path.join(R, 'koun.html'), SIMPLE = path.join(R, 'koun-simple.html');
let ecarts = 0; const veut = (quoi, a, b) => { const ok = JSON.stringify(a) === JSON.stringify(b); if (!ok) { ecarts++; console.log('  ✖ ' + quoi + ' : ' + JSON.stringify(a).slice(0, 600) + ' au lieu de ' + JSON.stringify(b).slice(0, 600)); } return ok; };

// thèmes au hasard (graine fixe)
let graine = 20261205; const hasard = () => (graine = (graine * 1103515245 + 12345) % 2147483648) / 2147483648;
const AU_HASARD = Array.from({ length: 150 }, () => ({ e1: '', e2: '', d: '', m: [0, 0, 0, 0].map(() => 1 + Math.floor(hasard() * 16)) }));

// lance chaque thème dans la page (équipes, date, mères) et lit la ligne Victoire et la validation
async function lire(p, specs) {
  return p.evaluate(async specs => {
    const $ = i => document.getElementById(i), ev = (e, t) => e.dispatchEvent(new Event(t, { bubbles: true }));
    const sel = [...$('meres').querySelectorAll('select')], out = [];
    const t = i => { const e = $(i); return e ? e.textContent.trim() : null; }, b = i => { const e = $(i); return e && !e.hidden ? e.textContent.trim() : ''; };
    for (const s of specs) {
      $('mE1').value = s.e1; ev($('mE1'), 'input'); $('mE2').value = s.e2; ev($('mE2'), 'input');
      $('mDate').value = s.d; ev($('mDate'), 'input'); ev($('mDate'), 'change');
      s.m.forEach((v, i) => { sel[i].value = String(v); }); ev($('meres'), 'change');
      await new Promise(r => setTimeout(r, 0));
      out.push([s.m.join('-'), t('vT1'), t('vT2'), t('vVt'), $('vVt').className, t('vVs'), b('vVc'), b('vVp'), b('vVa'), b('vVn'), t('lVal')]);
    }
    return out;
  }, specs);
}

(async () => {
  try {
    // ---------- 1. page à jour ----------
    veut('koun-simple.html = koun.html passée par outils/koun_simple.js', fabriquer(fs.readFileSync(KOUN, 'utf8')) === fs.readFileSync(SIMPLE, 'utf8'), true);

    const b = await chromium.launch(), erreurs = [];
    const ouvrir = async (fichier, init) => {
      const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: CAP ? 2 : 1, locale: 'fr-FR' });
      if (init) await ctx.addInitScript(init);
      const p = await ctx.newPage(); p.on('pageerror', e => erreurs.push(path.basename(fichier) + ' : ' + e.message));
      await p.goto('file://' + fichier, { waitUntil: 'load' }); await p.waitForTimeout(800);
      return { ctx, p };
    };
    const K = await ouvrir(KOUN);
    // la page simple s'ouvre avec la vue « somme » dans le stockage : elle doit rester sur le thème des quatre mères
    const S = await ouvrir(SIMPLE, 'try { localStorage.setItem("koun_vue", "somme"); } catch (e) {}');

    // ---------- 2. ce qui se voit ----------
    const vu = await S.p.evaluate(() => {
      const vis = e => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
      const voulus = ['match', 'lanc', 'meres', 'vd', 'vVr', 'vT1', 'vT2', 'vVt', 'mE1', 'mE2', 'mLieu', 'mMode', 'mCompL', 'mComp', 'mDate', 'mHeure', 'q1', 'lMode', 'lPad', 'lFull', 'lGo', 'lVal'];
      const masques = ['py', 'calc', 'lec', 'pol', 'carto', 'matrice', 'cercle', 'atome', 'fab', 'vSr', 'vSd', 'vNote', 'ovPk', 'ovSave', 'ovCfg', 'ovArc'];
      return { manquent: voulus.filter(i => !vis(document.getElementById(i))), visibles: masques.filter(i => vis(document.getElementById(i))),
        lignes: [...document.querySelectorAll('#vd .vr')].filter(vis).map(e => e.id), corps: [...document.body.children].filter(vis).map(e => e.id || e.tagName.toLowerCase()),
        vue: window.KOUN_VUE, titre: document.title };
    });
    veut('page simple : seulement le titre, la saisie et le verdict (ligne 🏆 Victoire)', vu,
      { manquent: [], visibles: [], lignes: ['vVr'], corps: ['h1', 'match', 'lanc', 'meres', 'vd'], vue: 'simple', titre: 'Koun Simple — moteur 4.2 (révisé)' });

    // ---------- 3. même verdict que koun.html ----------
    const archive = await K.p.evaluate(() => { const vus = {}, L = [];
      (window.KOUN_ARC || []).forEach(l => l.m.forEach(x => { const s = { e1: x[2], e2: x[3], d: x[0], m: String(x[4]).split('-').map(Number) }, k = JSON.stringify(s);
        if (!vus[k] && s.m.length === 4 && s.m.every(n => n >= 1 && n <= 16)) { vus[k] = 1; L.push(s); } })); return L; });
    const specs = archive.concat(AU_HASARD);
    const [rk, rs] = [await lire(K.p, specs), await lire(S.p, specs)];
    const diff = rk.map((x, i) => JSON.stringify(x) === JSON.stringify(rs[i]) ? null : [x, rs[i]]).filter(Boolean);
    veut('même verdict que koun.html sur ' + specs.length + ' thèmes (' + archive.length + ' de l’archive, ' + AU_HASARD.length + ' au hasard)', diff.slice(0, 3), []);
    const sorte = rk.reduce((a, x) => { const k = /^Victoire/.test(x[3]) ? 'victoire' : /^Égalité/.test(x[3]) ? 'égalité' : x[3]; a[k] = (a[k] || 0) + 1; return a; }, {});
    veut('verdicts rendus (aucun « Pas de verdict » sur un thème complet)', [Object.keys(sorte).sort(), rk.length], [['victoire', 'égalité'].sort(), specs.length]);
    console.log('  verdicts comparés : ' + JSON.stringify(sorte) + ' · badges : ' + rk.filter(x => x[6] || x[7] || x[8] || x[9]).length + ' thèmes avec au moins un badge');

    // ---------- 4. la saisie dans la page simple ----------
    const p = S.p;
    await p.fill('#mE1', 'Galatasaray'); await p.fill('#mE2', 'Rizespor'); await p.fill('#mComp', 'Süper Lig'); await p.fill('#mDate', '2026-12-06');
    await p.selectOption('#lMode', 'rapide'); await p.fill('#lNum', '2-3-11-7'); await p.click('#lGo'); await p.waitForTimeout(150);
    const rapide = await p.evaluate(() => [...document.querySelectorAll('#meres select')].map(s => +s.value));
    const [vRapideS] = await lire(S.p, [{ e1: 'Galatasaray', e2: 'Rizespor', d: '2026-12-06', m: rapide }]), [vRapideK] = await lire(K.p, [{ e1: 'Galatasaray', e2: 'Rizespor', d: '2026-12-06', m: rapide }]);
    veut('entrée rapide « 2-3-11-7 » puis « Lancer le thème » : les mères et le verdict de koun.html', [rapide, vRapideS], [[2, 3, 11, 7], vRapideK]);
    if (CAP) { fs.mkdirSync(CAP, { recursive: true }); await p.screenshot({ path: path.join(CAP, 'koun-simple.png'), fullPage: true }); }
    await p.selectOption('#lMode', 'sable'); await p.click('#lFull'); await p.waitForTimeout(150); await p.click('#lGo'); await p.waitForTimeout(150);
    const sable = await p.evaluate(() => [...document.querySelectorAll('#meres select')].map(s => +s.value));
    const [vSableS] = await lire(S.p, [{ e1: 'Galatasaray', e2: 'Rizespor', d: '2026-12-06', m: sable }]), [vSableK] = await lire(K.p, [{ e1: 'Galatasaray', e2: 'Rizespor', d: '2026-12-06', m: sable }]);
    veut('jet de sable complet puis « Lancer le thème » : quatre mères, verdict de koun.html', [sable.length, sable.every(n => n >= 1 && n <= 16), vSableS[3] !== 'Pas de verdict', vSableS], [4, true, true, vSableK]);

    // ---------- 5. largeur, erreurs ----------
    veut('page simple à 390 px : rien ne déborde', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
    await b.close();
    veut('aucune erreur de page', erreurs, []);

    // ---------- 6. application ----------
    const JAVA = fs.readFileSync(path.join(R, 'android/src/com/koun/app/MainActivity.java'), 'utf8'), SH = fs.readFileSync(path.join(R, 'android/construire_apk.sh'), 'utf8');
    veut('application discrète : ni message au démarrage, ni date de fin avant la fin (Config.DISCRET, Koun Simple seulement)',
      [/if \(Config\.FIN_MS > 0 && !Config\.DISCRET\) Toast\.makeText/.test(JAVA), /\(Config\.DISCRET \? "\." : " \(utilisable jusqu'au "/.test(JAVA),
        /simple\)\s+PAGE="\$RACINE\/koun-simple\.html"; PAQUET=com\.koun\.simple;\s+NOM_APP="Koun Simple";/.test(SH), /DISCRET=false\nif \[ "\$APP" = simple \]; then[\s\S]{0,200}?DISCRET=true\nfi/.test(SH),
        /static final boolean DISCRET = \$\{DISCRET\};/.test(SH), /if \[ "\$DISCRET" = true \]; then VN=\$\(date -u \+%Y-%m-%d\); NOM="koun-simple\.apk"; fi/.test(SH)],
      [true, true, true, true, true, true]);
    const apk = path.join(R, 'android/sortie/koun-simple.apk');
    let aapt = null; try { aapt = execFileSync('sh', ['-c', 'command -v aapt'], { encoding: 'utf8' }).trim(); } catch (e) {}
    if (aapt && fs.existsSync(apk)) {
      const bad = execFileSync(aapt, ['dump', 'badging', apk], { encoding: 'utf8' });
      const dex = execFileSync('unzip', ['-p', apk, 'classes.dex'], { maxBuffer: 64 * 1024 * 1024 });
      veut('koun-simple.apk : paquet, nom, version sans durée, aucune permission, page chiffrée, pas de « utilisable jusqu’au » dans le code',
        [(/package: name='([^']+)'/.exec(bad) || [])[1], (/application-label:'([^']+)'/.exec(bad) || [])[1], /versionName='(\d{4}-\d{2}-\d{2})'/.test(bad), /uses-permission/.test(bad),
          execFileSync('unzip', ['-l', apk], { encoding: 'utf8' }).includes('assets/koun.bin'), dex.includes(Buffer.from("utilisable jusqu'au")), dex.includes(Buffer.from('Lcom/koun/app/Garde;'))],
        ['com.koun.simple', 'Koun Simple', true, false, true, false, true]);
    } else console.log('  (aapt ou koun-simple.apk absent : APK non contrôlée)');
  } catch (e) { ecarts++; console.log('  ✖ ' + (e && e.stack || e)); }
  console.log('KOUN SIMPLE : écarts : ' + ecarts);
  process.exit(ecarts ? 1 : 0);
})();
