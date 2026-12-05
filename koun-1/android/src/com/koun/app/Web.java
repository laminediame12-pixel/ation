package com.koun.app;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * Lecture de football-data.org pour le champ « 5 derniers matchs » de MILLIONS (propriétaire, 2026-12-05 : « Créé un champ où affiche la performance
 * des deux équipes sur leurs 5 derniers matchs récents après avoir cliqué bouton Face-à-face des deux équipes »).
 * Seules les adresses de l'API football-data.org sont lues, avec la clé de l'utilisateur (en-tête X-Auth-Token). Sans Android : la classe est
 * contrôlée sur la JVM par outils/verifier_web_java.js.
 */
final class Web {
    static final String FOOTBALL_DATA = "https://api.football-data.org/v4/";
    static final int MAX_OCTETS = 4 * 1024 * 1024;

    private Web() {
    }

    /** Une adresse de l'API football-data.org, en ASCII imprimable, sans fragment ni « .. ». */
    static boolean autorisee(String url) {
        if (url == null || !url.startsWith(FOOTBALL_DATA) || url.length() > 2000 || url.contains("..")) return false;
        for (int i = 0; i < url.length(); i++) {
            char c = url.charAt(i);
            if (c <= ' ' || c > '~' || c == '#' || c == '\\' || c == '@') return false;
        }
        return true;
    }

    /** La clé de football-data.org : lettres, chiffres, tiret et souligné (rien qui puisse sortir de l'en-tête). */
    static boolean cleValide(String cle) {
        return cle != null && cle.matches("[A-Za-z0-9_-]{16,100}");
    }

    /** GET de l'adresse ; rend {code HTTP (0 : pas de réponse), texte de la réponse ou de l'erreur}. */
    static Object[] lire(String url, String cle, int delaiMs) {
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL(url).openConnection();
            c.setConnectTimeout(delaiMs);
            c.setReadTimeout(delaiMs);
            c.setInstanceFollowRedirects(false);
            c.setUseCaches(false);
            c.setRequestProperty("Accept", "application/json");
            if (cle != null && !cle.isEmpty()) c.setRequestProperty("X-Auth-Token", cle);
            int code = c.getResponseCode();
            InputStream in = code >= 400 ? c.getErrorStream() : c.getInputStream();
            return new Object[]{code, in == null ? "" : texte(in)};
        } catch (Exception e) {
            String m = e.getMessage();
            return new Object[]{0, e.getClass().getSimpleName() + (m == null ? "" : " : " + m)};
        } finally {
            if (c != null) c.disconnect();
        }
    }

    private static String texte(InputStream in) throws java.io.IOException {
        try {
            ByteArrayOutputStream b = new ByteArrayOutputStream();
            byte[] t = new byte[16384];
            int n;
            while ((n = in.read(t)) > 0) {
                if (b.size() + n > MAX_OCTETS) throw new java.io.IOException("réponse trop longue");
                b.write(t, 0, n);
            }
            return new String(b.toByteArray(), "UTF-8");
        } finally {
            in.close();
        }
    }

    /** Chaîne JavaScript entre guillemets, sûre à placer dans evaluateJavascript (U+2028 et U+2029 compris). */
    static String js(String s) {
        if (s == null) s = "";
        StringBuilder b = new StringBuilder(s.length() + 16).append('"');
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '"' || c == '\\') b.append('\\').append(c);
            else if (c == '\n') b.append("\\n");
            else if (c == '\r') b.append("\\r");
            else if (c == '\t') b.append("\\t");
            else if (c < 0x20 || c == '<' || c == '>' || c == ' ' || c == ' ') b.append(String.format("\\u%04x", (int) c));
            else b.append(c);
        }
        return b.append('"').toString();
    }
}
