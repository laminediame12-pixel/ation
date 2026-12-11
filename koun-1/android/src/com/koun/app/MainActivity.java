package com.koun.app;

import android.app.Activity;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.util.Base64;
import android.webkit.GeolocationPermissions;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.HashMap;
import java.util.Locale;

/**
 * Koun ou MILLIONS : une page (koun.html, ou millions/1.html pour MILLIONS ; voir android/construire_apk.sh) dans une application Android.
 * Koun ne se connecte pas. Dans MILLIONS, les boutons 🌐 des équipes confient leur recherche au navigateur du téléphone (Pont.ouvrirWeb), et le champ
 * « 5 derniers matchs » lit football-data.org avec la clé de l'utilisateur (Pont.lireWeb, classe Web ; permission INTERNET de MILLIONS seulement).
 * Le nom et les couleurs de l'application sont dans Config, écrite à la construction.
 * La page est chiffrée dans les ressources de l'application (assets/koun.bin, voir Coffre) ; ses réglages et les scores saisis restent dans le stockage
 * de la page (localStorage), gardé par l'application d'une ouverture à l'autre. Une version peut avoir une durée d'utilisation (voir Duree, Config).
 * Sécurité (propriétaire, 2026-12-05, voir Garde) : la page ne charge rien d'internet ni des fichiers du téléphone, porte des règles CSP, n'a ni
 * caméra, ni micro, ni position ; le débogage de la page est fermé ; le pont n'ouvre que des adresses connues et n'enregistre que des fichiers JSON et des images PNG.
 */
public class MainActivity extends Activity {

    private static final String BASE = "file:///android_asset/";

    // Les téléchargements de la page (export des scores saisis, image du thème : un lien « download » vers un blob) passent par le pont KounApp :
    // le fichier est enregistré dans Téléchargements, l'image dans Images/Koun (Android 10 et plus), ou dans le dossier de l'application (avant).
    private static final String PONT_JS = "(function(){if(window.__kounApp)return;window.__kounApp=1;var c=HTMLAnchorElement.prototype.click;"
            + "HTMLAnchorElement.prototype.click=function(){if(this.hasAttribute('download')&&/^blob:/.test(this.href)&&window.KounApp){"
            + "var nom=this.getAttribute('download')||'koun.json',x=new XMLHttpRequest();x.open('GET',this.href,true);x.responseType='blob';"
            + "x.onload=function(){var r=new FileReader();r.onloadend=function(){KounApp.enregistrer(String(r.result),nom)};r.readAsDataURL(x.response)};"
            + "x.send();return}return c.apply(this,arguments)}})();";

    private WebView vue;
    private ValueCallback<Uri[]> choix; // le fichier que la page demande (logo d'une équipe, collection de logos)
    private static final int CHOIX_FICHIER = 7;
    private boolean fini = false;
    private final Handler minuterie = new Handler();
    private final Runnable controle = new Runnable() {
        public void run() {
            if (!verifier()) return;
            minuterie.postDelayed(this, 60 * 1000);
        }
    };

    @Override
    protected void onCreate(Bundle etat) {
        super.onCreate(etat);
        WebView.setWebContentsDebuggingEnabled(false); // personne ne lit ni ne pilote la page depuis un ordinateur branché au téléphone
        vue = new WebView(this);
        WebSettings r = vue.getSettings();
        r.setJavaScriptEnabled(true);
        r.setDomStorageEnabled(true);
        r.setDatabaseEnabled(true);
        r.setAllowFileAccess(true);
        r.setUseWideViewPort(true);
        r.setLoadWithOverviewMode(true);
        // sécurité : la page ne lit rien sur internet (MILLIONS lit football-data.org hors de la page, classe Web) ; une page ouverte depuis les
        // ressources ne lit pas d'autre fichier ; pas de position, pas de contenu http dans une page https, pas de formulaires mémorisés
        r.setBlockNetworkLoads(true);
        r.setAllowFileAccessFromFileURLs(false);
        r.setAllowUniversalAccessFromFileURLs(false);
        r.setGeolocationEnabled(false);
        r.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        r.setSaveFormData(false);
        // la page peut demander un fichier (bouton 🖼 du logo d'une équipe, import d'une collection) : on ouvre le sélecteur d'Android (galerie, fichiers)
        vue.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(PermissionRequest demande) {
                demande.deny(); // ni caméra, ni micro
            }

            @Override
            public void onGeolocationPermissionsShowPrompt(String origine, GeolocationPermissions.Callback rappel) {
                rappel.invoke(origine, false, false); // ni position
            }

            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> rappel, FileChooserParams params) {
                if (choix != null) choix.onReceiveValue(null);
                choix = rappel;
                try {
                    startActivityForResult(params.createIntent(), CHOIX_FICHIER);
                } catch (Exception e) {
                    choix = null;
                    Toast.makeText(MainActivity.this, "Aucune application pour choisir un fichier", Toast.LENGTH_LONG).show();
                    return false;
                }
                return true;
            }
        });
        vue.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView v, String url) {
                if (!fini) v.evaluateJavascript(PONT_JS, null);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, String url) {
                return !url.startsWith(BASE); // la page ne quitte jamais l'application
            }

            /** Toute ressource d'internet ou d'un autre fichier du téléphone est refusée (Garde.bloquee) : réponse vide, code 403. */
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest demande) {
                if (!Garde.bloquee(String.valueOf(demande.getUrl()))) return null;
                return new WebResourceResponse("text/plain", "UTF-8", 403, "Forbidden", new HashMap<String, String>(), new ByteArrayInputStream(new byte[0]));
            }
        });
        vue.addJavascriptInterface(new Pont(), "KounApp");
        setContentView(vue);
        if (!verifier()) return;
        try {
            InputStream in = getAssets().open("koun.bin");
            ByteArrayOutputStream b = new ByteArrayOutputStream();
            byte[] t = new byte[16384];
            int n;
            while ((n = in.read(t)) > 0) b.write(t, 0, n);
            in.close();
            vue.loadDataWithBaseURL(BASE, Garde.avecCsp(Coffre.ouvrir(b.toByteArray(), Config.CLE, Config.IV)), "text/html", "UTF-8", null);
        } catch (Exception e) {
            ecran(Config.NOM + " ne peut pas s'ouvrir", "La page de l'application est illisible : " + e.getMessage());
            return;
        }
        // Koun Simple (Config.DISCRET, propriétaire, 2026-12-05 : « n'affiche pas d'avertissement sur le temps qui reste ni qui s'écoule ») : rien
        if (Config.FIN_MS > 0 && !Config.DISCRET) Toast.makeText(this, Config.NOM + " : utilisable jusqu'au " + date(Config.FIN_MS), Toast.LENGTH_LONG).show();
    }

    @Override
    protected void onActivityResult(int code, int resultat, Intent donnees) {
        if (code == CHOIX_FICHIER && choix != null) {
            choix.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(resultat, donnees));
            choix = null;
        } else super.onActivityResult(code, resultat, donnees);
    }

    @Override
    protected void onResume() {
        super.onResume();
        minuterie.removeCallbacks(controle);
        if (Config.FIN_MS > 0) minuterie.post(controle);
    }

    @Override
    protected void onPause() {
        super.onPause();
        minuterie.removeCallbacks(controle);
    }

    /**
     * Bouton Retour : si la page sait fermer ce qui est ouvert (fonction kounRetour de la page MILLIONS : feuille, fenêtre THÈME, CARRÉ, BASE,
     * RÉSULTANTE, archives), elle le ferme et l'application reste ouverte, avec le thème calculé. Sinon, comme avant : page précédente ou sortie.
     */
    @Override
    public void onBackPressed() {
        if (fini) {
            super.onBackPressed();
            return;
        }
        vue.evaluateJavascript("(function(){try{return !!(window.kounRetour&&window.kounRetour())}catch(e){return false}})()", new ValueCallback<String>() {
            public void onReceiveValue(String ferme) {
                if ("true".equals(ferme)) return;
                if (vue.canGoBack()) vue.goBack();
                else MainActivity.super.onBackPressed();
            }
        });
    }

    /** Contrôle la durée d'utilisation ; si elle est dépassée, affiche l'écran de fin et rend false. */
    private boolean verifier() {
        if (fini) return false;
        SharedPreferences p = getSharedPreferences("koun", MODE_PRIVATE);
        long maintenant = System.currentTimeMillis(), vu = p.getLong("vu", 0);
        int e = Duree.etat(maintenant, vu, Config.DEBUT_MS, Config.FIN_MS);
        if (maintenant > vu) p.edit().putLong("vu", maintenant).apply();
        if (e == Duree.UTILISABLE) return true;
        if (e == Duree.TERMINEE) ecran("La période d'utilisation est terminée", "Cette version de " + Config.NOM + " était utilisable du " + date(Config.DEBUT_MS) + " au " + date(Config.FIN_MS) + ". Demande une nouvelle version.");
        else if (e == Duree.HORLOGE_RECULEE) ecran("L'heure du téléphone a reculé", "Remets le téléphone à l'heure exacte pour utiliser " + Config.NOM
                + (Config.DISCRET ? "." : " (utilisable jusqu'au " + date(Config.FIN_MS) + ")."));
        else ecran("L'heure du téléphone n'est pas juste", "La date du téléphone est avant la création de cette version de " + Config.NOM + " (" + date(Config.DEBUT_MS) + "). Remets le téléphone à l'heure exacte.");
        return false;
    }

    private void ecran(String titre, String texte) {
        fini = true;
        minuterie.removeCallbacks(controle);
        String h = Ecran.html(titre, texte);
        vue.loadDataWithBaseURL(null, h, "text/html", "UTF-8", null);
    }

    private static String date(long ms) {
        return new SimpleDateFormat("dd/MM/yyyy 'à' HH:mm", Locale.FRANCE).format(new Date(ms));
    }

    /** Rend à la page la réponse d'une lecture (Pont.lireWeb) : window.kounReponseWeb(id, code, texte), sur le fil de l'écran. */
    private void repondre(String id, int code, String texte) {
        final String js = "window.kounReponseWeb&&window.kounReponseWeb(" + Web.js(id) + "," + code + "," + Web.js(texte) + ")";
        vue.post(new Runnable() {
            public void run() {
                if (!fini) vue.evaluateJavascript(js, null);
            }
        });
    }

    /** Pont appelé par la page : enregistrer un fichier qu'elle télécharge (data URL en base 64), ouvrir une adresse dans le navigateur, lire football-data.org. */
    private class Pont {
        /**
         * Boutons 🌐 « État des équipes sur le web » de MILLIONS (propriétaire, 2026-12-05) : la recherche s'ouvre dans le navigateur du téléphone.
         * Seulement une recherche Google ou une page du site football-data.org (inscription pour la clé), en https (Garde.adresseNavigateur).
         */
        @JavascriptInterface
        public void ouvrirWeb(String url) {
            if (!Garde.adresseNavigateur(url)) return;
            final Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url)).addCategory(Intent.CATEGORY_BROWSABLE);
            runOnUiThread(new Runnable() {
                public void run() {
                    try {
                        startActivity(i);
                    } catch (Exception e) {
                        Toast.makeText(MainActivity.this, "Aucun navigateur pour ouvrir la recherche", Toast.LENGTH_LONG).show();
                    }
                }
            });
        }


        /**
         * Champ « 5 derniers matchs » de MILLIONS (propriétaire, 2026-12-05) : lit une adresse de l'API football-data.org avec la clé de l'utilisateur,
         * hors du fil de l'écran ; la réponse revient par window.kounReponseWeb(id, code, texte). Toute autre adresse est refusée (code 0).
         */
        @JavascriptInterface
        public void lireWeb(final String id, final String url, final String cle) {
            if (id == null || id.length() > 40) return;
            if (!Web.autorisee(url) || !Web.cleValide(cle)) {
                repondre(id, 0, "adresse ou clé refusée par l'application");
                return;
            }
            new Thread(new Runnable() {
                public void run() {
                    Object[] r = Web.lire(url, cle, 15000);
                    repondre(id, (Integer) r[0], (String) r[1]);
                }
            }).start();
        }

        /**
         * Enregistre un fichier que la page télécharge (export des scores saisis, des thèmes, des logos ; image du thème) : seulement un fichier JSON
         * ou une image PNG (Garde), jamais une application ni une page qu'on pourrait ouvrir ensuite depuis Téléchargements.
         */
        @JavascriptInterface
        public void enregistrer(String dataUrl, String nom) {
            String n = Garde.nomFichier(nom), msg;
            try {
                byte[] octets = n != null && Garde.dataUrlAcceptee(dataUrl) ? Base64.decode(dataUrl.substring(dataUrl.indexOf(',') + 1), Base64.DEFAULT) : null;
                String type = Garde.typeAccepte(n, octets);
                if (type == null) throw new IllegalArgumentException("l'application n'enregistre que les fichiers JSON et les images PNG de la page");
                boolean image = type.equals("image/png");
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues cv = new ContentValues();
                    cv.put("_display_name", n);
                    cv.put("mime_type", type);
                    cv.put("relative_path", image ? Environment.DIRECTORY_PICTURES + "/Koun" : Environment.DIRECTORY_DOWNLOADS);
                    ContentResolver cr = getContentResolver();
                    Uri u = cr.insert(Uri.parse(image ? "content://media/external/images/media" : "content://media/external/downloads"), cv);
                    if (u == null) throw new IllegalStateException("Android refuse le fichier");
                    OutputStream os = cr.openOutputStream(u);
                    os.write(octets);
                    os.close();
                    msg = (image ? "Image enregistrée dans Images/Koun : " : "Enregistré dans Téléchargements : ") + n;
                } else {
                    File d = getExternalFilesDir(image ? Environment.DIRECTORY_PICTURES : Environment.DIRECTORY_DOWNLOADS);
                    if (d == null) d = getFilesDir();
                    File f = new File(d, n);
                    FileOutputStream os = new FileOutputStream(f);
                    os.write(octets);
                    os.close();
                    msg = "Enregistré : " + f.getAbsolutePath();
                }
            } catch (Exception e) {
                msg = "Enregistrement impossible : " + e.getMessage();
            }
            final String m = msg;
            runOnUiThread(new Runnable() {
                public void run() {
                    Toast.makeText(MainActivity.this, m, Toast.LENGTH_LONG).show();
                }
            });
        }
    }
}
