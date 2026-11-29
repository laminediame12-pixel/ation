package com.koun.app;

import android.app.Activity;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

/**
 * Koun : la page koun.html (moteur, surveillant, archive) dans une application Android, sans connexion.
 * La page est dans les ressources de l'application (assets/koun.html) ; ses réglages et les scores saisis restent dans le stockage de la page (localStorage),
 * gardé par l'application d'une ouverture à l'autre.
 */
public class MainActivity extends Activity {

    private static final String PAGE = "file:///android_asset/koun.html";

    // Les téléchargements de la page (export des scores saisis : un lien « download » vers un blob) passent par le pont KounApp :
    // le fichier est enregistré dans Téléchargements (Android 10 et plus) ou dans le dossier de l'application (avant).
    private static final String PONT_JS = "(function(){if(window.__kounApp)return;window.__kounApp=1;var c=HTMLAnchorElement.prototype.click;"
            + "HTMLAnchorElement.prototype.click=function(){if(this.hasAttribute('download')&&/^blob:/.test(this.href)&&window.KounApp){"
            + "var nom=this.getAttribute('download')||'koun.json',x=new XMLHttpRequest();x.open('GET',this.href,true);x.responseType='blob';"
            + "x.onload=function(){var r=new FileReader();r.onloadend=function(){KounApp.enregistrer(String(r.result),nom)};r.readAsDataURL(x.response)};"
            + "x.send();return}return c.apply(this,arguments)}})();";

    private WebView vue;

    @Override
    protected void onCreate(Bundle etat) {
        super.onCreate(etat);
        vue = new WebView(this);
        WebSettings r = vue.getSettings();
        r.setJavaScriptEnabled(true);
        r.setDomStorageEnabled(true);
        r.setDatabaseEnabled(true);
        r.setAllowFileAccess(true);
        r.setUseWideViewPort(true);
        r.setLoadWithOverviewMode(true);
        vue.setWebChromeClient(new WebChromeClient());
        vue.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView v, String url) {
                v.evaluateJavascript(PONT_JS, null);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, String url) {
                return !url.startsWith("file:///android_asset/"); // la page ne quitte jamais l'application
            }
        });
        vue.addJavascriptInterface(new Pont(), "KounApp");
        setContentView(vue);
        if (etat != null) vue.restoreState(etat);
        else vue.loadUrl(PAGE);
    }

    @Override
    protected void onSaveInstanceState(Bundle etat) {
        super.onSaveInstanceState(etat);
        vue.saveState(etat);
    }

    @Override
    public void onBackPressed() {
        if (vue.canGoBack()) vue.goBack();
        else super.onBackPressed();
    }

    /** Pont appelé par la page pour enregistrer un fichier qu'elle télécharge (data URL en base 64). */
    private class Pont {
        @JavascriptInterface
        public void enregistrer(String dataUrl, String nom) {
            String n = (nom == null || nom.isEmpty() ? "koun.json" : nom).replaceAll("[^A-Za-z0-9._-]", "_"), msg;
            try {
                int v = dataUrl.indexOf(','), pv = dataUrl.indexOf(';');
                String type = dataUrl.startsWith("data:") && pv > 5 && pv < v ? dataUrl.substring(5, pv) : "application/octet-stream";
                byte[] octets = Base64.decode(dataUrl.substring(v + 1), Base64.DEFAULT);
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues cv = new ContentValues();
                    cv.put("_display_name", n);
                    cv.put("mime_type", type);
                    cv.put("relative_path", Environment.DIRECTORY_DOWNLOADS);
                    ContentResolver cr = getContentResolver();
                    Uri u = cr.insert(Uri.parse("content://media/external/downloads"), cv);
                    OutputStream os = cr.openOutputStream(u);
                    os.write(octets);
                    os.close();
                    msg = "Enregistré dans Téléchargements : " + n;
                } else {
                    File d = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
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
