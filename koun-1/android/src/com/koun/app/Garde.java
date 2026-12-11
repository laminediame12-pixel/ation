package com.koun.app;

import java.util.Locale;

/**
 * Les gardes de sécurité de Koun et de MILLIONS (propriétaire, 2026-12-05 : « Peux tu faire pour que personne ne puisse pirater l'application ni
 * mon téléphone »). Sans Android : la classe est contrôlée sur la JVM par outils/verifier_securite.js.
 * <ul>
 * <li>la page ne charge rien d'internet ni des fichiers du téléphone (bloquee) ; MILLIONS lit football-data.org hors de la page (classe Web) ;</li>
 * <li>règles de sécurité du contenu (CSP) ajoutées à la page (avecCsp) : aucun script, aucune image, aucune connexion venus d'ailleurs ;</li>
 * <li>le navigateur du téléphone ne s'ouvre que sur une recherche Google ou le site football-data.org (adresseNavigateur) ;</li>
 * <li>un téléchargement de la page n'enregistre qu'un fichier JSON ou une image PNG (nomFichier, dataUrlAcceptee, typeAccepte) : jamais une application
 * ni une page.</li>
 * </ul>
 */
final class Garde {
    /**
     * Règles de sécurité du contenu de la page. Tout son code est dans la page (scripts et styles en ligne) ; ses images et ses polices sont des
     * data: ou des blob: ; ses seules connexions lisent des blob: (téléchargements par le pont, voir MainActivity.PONT_JS). Rien d'autre :
     * ni script, ni image, ni connexion (fetch, XMLHttpRequest, WebSocket) vers internet ou vers les fichiers du téléphone.
     * 'unsafe-eval' ne retire rien à la sécurité à côté de 'unsafe-inline' ; il garde le pont Java (evaluateJavascript) à l'abri de toute panne.
     */
    static final String CSP = "default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; style-src 'unsafe-inline'; img-src data: blob:; "
            + "font-src data:; media-src data: blob:; connect-src blob: data:; base-uri 'none'; form-action 'none'";
    static final String META_CSP = "<meta http-equiv=\"Content-Security-Policy\" content=\"" + CSP + "\">";
    /** Taille maximale d'un téléchargement de la page (data URL en base 64, en caractères). */
    static final int MAX_DATA_URL = 64 * 1024 * 1024;

    private Garde() {
    }

    /**
     * Une ressource que la page demande et que l'application refuse (WebViewClient.shouldInterceptRequest) : tout, sauf data:, blob:, about:,
     * content: (fichier choisi par l'utilisateur) et les ressources de l'application (file:///android_asset/, file:///android_res/) sans sortie
     * du dossier. Internet (http, https, ws, ftp…) et les autres fichiers du téléphone sont refusés.
     */
    static boolean bloquee(String url) {
        if (url == null) return true;
        String u = url.toLowerCase(Locale.ROOT);
        if (u.startsWith("data:") || u.startsWith("blob:") || u.startsWith("about:") || u.startsWith("content:")) return false;
        if (u.startsWith("file:///android_asset/") || u.startsWith("file:///android_res/")) {
            return u.contains("..") || u.contains("%2e") || u.contains("%2f") || u.contains("%5c") || u.contains("\\");
        }
        return true;
    }

    /** La page avec ses règles CSP : une balise meta juste après &lt;head&gt;, avant tout script ; sans &lt;head&gt;, après le doctype. */
    static String avecCsp(String html) {
        if (html == null) return null;
        int i = finBalise(html, "<head");
        if (i < 0) i = finBalise(html, "<!doctype");
        if (i < 0) return META_CSP + html;
        return html.substring(0, i) + META_CSP + html.substring(i);
    }

    /** Position juste après la première balise qui commence par debut (sans tenir compte de la casse), suivie de « > » ou d'un espace ; -1 sinon. */
    private static int finBalise(String html, String debut) {
        String h = html.toLowerCase(Locale.ROOT);
        int d = 0;
        while ((d = h.indexOf(debut, d)) >= 0) {
            int s = d + debut.length();
            if (s < h.length() && (h.charAt(s) == '>' || Character.isWhitespace(h.charAt(s)))) {
                int f = h.indexOf('>', s);
                return f < 0 ? -1 : f + 1;
            }
            d = s;
        }
        return -1;
    }

    /**
     * Une adresse que le navigateur du téléphone peut ouvrir (boutons 🌐 de MILLIONS) : une recherche Google ou une page du site football-data.org
     * (inscription pour la clé), en https, en ASCII imprimable, sans guillemet, chevron ni barre oblique inverse.
     */
    static boolean adresseNavigateur(String url) {
        if (url == null || url.length() > 2000) return false;
        if (!url.startsWith("https://www.google.com/search?") && !url.startsWith("https://www.football-data.org/")) return false;
        for (int i = 0; i < url.length(); i++) {
            char c = url.charAt(i);
            if (c <= ' ' || c > '~' || c == '"' || c == '\'' || c == '<' || c == '>' || c == '\\' || c == '`') return false;
        }
        return true;
    }

    /**
     * Le nom d'un fichier que la page télécharge : lettres, chiffres, point, tiret et souligné (le reste devient « _ »), terminé par « .json » ou
     * par « .png » (image du thème, onglet ARCHIVE de MILLIONS, 2026-12-11), sans point au début ; null si le fichier est refusé. Sans nom : koun.json.
     */
    static String nomFichier(String nom) {
        String n = nom == null || nom.isEmpty() ? "koun.json" : nom.replaceAll("[^A-Za-z0-9._-]", "_"), b = n.toLowerCase(Locale.ROOT);
        if (n.length() > 120 || n.length() < 6 || n.startsWith(".") || !(b.endsWith(".json") || b.endsWith(".png"))) return null;
        return n;
    }

    /**
     * Le type du fichier enregistré : « image/png » pour un nom en .png dont le contenu est une image PNG, « application/json » pour un nom en .json
     * dont le contenu ressemble à du JSON ; null sinon (le fichier est refusé : une application ou une page ne passe sous aucun des deux noms).
     */
    static String typeAccepte(String nom, byte[] o) {
        if (nom == null || o == null) return null;
        String b = nom.toLowerCase(Locale.ROOT);
        if (b.endsWith(".png")) return pngPlausible(o) ? "image/png" : null;
        if (b.endsWith(".json")) return jsonPlausible(o) ? "application/json" : null;
        return null;
    }

    private static final byte[] SIGNATURE_PNG = { (byte) 0x89, 'P', 'N', 'G', '\r', '\n', 0x1a, '\n' };

    /** Le contenu est une image PNG : les 8 octets de la signature PNG, puis le premier bloc, IHDR. */
    static boolean pngPlausible(byte[] o) {
        if (o == null || o.length < 24) return false;
        for (int i = 0; i < SIGNATURE_PNG.length; i++) if (o[i] != SIGNATURE_PNG[i]) return false;
        return o[12] == 'I' && o[13] == 'H' && o[14] == 'D' && o[15] == 'R';
    }

    /** Le téléchargement est une data URL en base 64, de taille raisonnable. */
    static boolean dataUrlAcceptee(String dataUrl) {
        if (dataUrl == null || dataUrl.length() > MAX_DATA_URL || !dataUrl.startsWith("data:")) return false;
        int v = dataUrl.indexOf(',');
        return v > 5 && dataUrl.substring(0, v).endsWith(";base64");
    }

    /** Le contenu ressemble à du JSON : un objet ou une liste (après les espaces et une marque d'ordre UTF-8). Une application (« PK… ») ou une page est refusée. */
    static boolean jsonPlausible(byte[] o) {
        if (o == null) return false;
        int i = o.length >= 3 && (o[0] & 0xff) == 0xef && (o[1] & 0xff) == 0xbb && (o[2] & 0xff) == 0xbf ? 3 : 0;
        while (i < o.length && (o[i] == ' ' || o[i] == '\n' || o[i] == '\r' || o[i] == '\t')) i++;
        return i < o.length && (o[i] == '{' || o[i] == '[');
    }
}
