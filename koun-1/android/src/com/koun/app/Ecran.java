package com.koun.app;

/** L'écran qui remplace la page quand la version n'est plus utilisable (fin de la durée, heure du téléphone faussée), aux couleurs de l'application (Config). */
final class Ecran {
    private Ecran() {}

    static String html(String titre, String texte) {
        return "<!doctype html><html><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'>"
                + "<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:" + Config.FOND + ";color:" + Config.TEXTE + ";font-family:sans-serif}"
                + "div{max-width:340px;padding:28px;text-align:center}h1{font-size:22px;margin:16px 0 10px}p{font-size:16px;line-height:1.45;opacity:.92}"
                + "i{display:grid;grid-template-columns:18px 18px;gap:10px 22px;justify-content:center}b{width:18px;height:18px;border-radius:50%;background:" + Config.TEXTE + "}</style></head>"
                + "<body><div><i><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b></i><h1>" + echapper(titre) + "</h1><p>" + echapper(texte) + "</p></div></body></html>";
    }

    static String echapper(String s) {
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
    }
}
