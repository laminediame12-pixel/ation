// Contrôle de la classe Java Web (android/src/com/koun/app/Web.java) sur la JVM, sans Android : la lecture de football-data.org du champ
// « 5 derniers matchs » de MILLIONS (pont KounApp.lireWeb).
//   - adresses acceptées : seulement l'API football-data.org, en https, ASCII imprimable, sans fragment, « .. » ni « @ » ;
//   - clé : lettres, chiffres, tiret, souligné (rien qui puisse sortir de l'en-tête) ;
//   - lecture (serveur local) : en-têtes X-Auth-Token et Accept envoyés, texte UTF-8 rendu, code et texte d'une erreur (429), pas de redirection suivie,
//     réponse trop longue refusée, serveur absent → code 0 ;
//   - chaîne JavaScript rendue à la page : guillemets, barres obliques inverses, retours à la ligne, U+2028, U+2029, < et > protégés.
// Usage : node outils/verifier_web_java.js
const path = require('path'), fs = require('fs'), os = require('os'), { execFileSync } = require('child_process');
const R = path.join(__dirname, '..'), SRC = path.join(R, 'android/src/com/koun/app/Web.java');
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'koun-web-java-'));
const TEST = String.raw`package com.koun.app;

import com.sun.net.httpserver.HttpServer;
import java.io.OutputStream;
import java.net.InetSocketAddress;

public class TestWeb {
    static int ecarts = 0;
    static void veut(String quoi, Object a, Object b) {
        if (a == null ? b != null : !a.equals(b)) { ecarts++; System.out.println("  ✖ " + quoi + " : " + a + " au lieu de " + b); }
    }
    static void envoyer(com.sun.net.httpserver.HttpExchange x, int code, byte[] corps) throws java.io.IOException {
        x.getResponseHeaders().add("Content-Type", "application/json; charset=utf-8");
        x.sendResponseHeaders(code, corps.length);
        OutputStream o = x.getResponseBody(); o.write(corps); o.close();
    }
    public static void main(String[] args) throws Exception {
        final String CLE = "0123456789abcdefABCDEF0123456789";
        HttpServer s = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        s.createContext("/v4/ok", x -> envoyer(x, 200, ("{\"jeton\":\"" + x.getRequestHeaders().getFirst("X-Auth-Token") + "\",\"accept\":\""
            + x.getRequestHeaders().getFirst("Accept") + "\",\"nom\":\"Saint-Étienne – Nancy\"}").getBytes("UTF-8")));
        s.createContext("/v4/limite", x -> envoyer(x, 429, "{\"message\":\"You reached your request limit. Wait 33 seconds.\",\"errorCode\":429}".getBytes("UTF-8")));
        s.createContext("/v4/redirige", x -> { x.getResponseHeaders().add("Location", "https://example.com/"); x.sendResponseHeaders(302, -1); x.close(); });
        s.createContext("/v4/gros", x -> envoyer(x, 200, new byte[Web.MAX_OCTETS + 10]));
        s.start();
        String base = "http://127.0.0.1:" + s.getAddress().getPort() + "/v4/";

        Object[] r = Web.lire(base + "ok", CLE, 5000);
        veut("200 : code", r[0], 200);
        veut("200 : en-têtes et texte UTF-8", r[1], "{\"jeton\":\"" + CLE + "\",\"accept\":\"application/json\",\"nom\":\"Saint-Étienne – Nancy\"}");
        r = Web.lire(base + "limite", CLE, 5000);
        veut("429 : code", r[0], 429);
        veut("429 : texte de l'erreur", r[1], "{\"message\":\"You reached your request limit. Wait 33 seconds.\",\"errorCode\":429}");
        r = Web.lire(base + "redirige", CLE, 5000);
        veut("redirection non suivie", r[0], 302);
        r = Web.lire(base + "gros", CLE, 5000);
        veut("réponse trop longue refusée", r[0] + " " + String.valueOf(r[1]).contains("trop longue"), "0 true");
        s.stop(0);
        r = Web.lire(base + "ok", CLE, 2000);
        veut("serveur absent : code 0", r[0], 0);

        String ok = "https://api.football-data.org/v4/teams/1914/matches?status=FINISHED&dateFrom=2026-07-08&dateTo=2026-12-06";
        veut("adresse de l'API acceptée", Web.autorisee(ok), true);
        veut("liste d'une compétition acceptée", Web.autorisee("https://api.football-data.org/v4/competitions/DED/teams"), true);
        String[] non = { null, "http://api.football-data.org/v4/teams/1", "https://api.football-data.org.exemple.com/v4/", "https://api.football-data.org/v2/teams/1",
            "https://api.football-data.org/v4/../v2/teams", "https://api.football-data.org/v4/teams/1 x", "https://api.football-data.org/v4/teams/1#a",
            "https://api.football-data.org/v4/teams/é", "https://api.football-data.org/v4/@exemple.com", "https://www.google.com/search?q=x", "file:///android_asset/x" };
        for (String u : non) veut("adresse refusée : " + u, Web.autorisee(u), false);
        veut("clé de 32 caractères acceptée", Web.cleValide(CLE), true);
        String[] cles = { null, "", "court", CLE + "\r\nX-Autre: 1", CLE + " ", "clé" + CLE };
        for (String c : cles) veut("clé refusée : " + c, Web.cleValide(c), false);

        veut("chaîne JavaScript", Web.js("a\"b\\c\n\r\t  </script>\u0001é"), "\"a\\\"b\\\\c\\n\\r\\t\\u2028\\u2029\\u003c/script\\u003e\\u0001é\"");
        veut("chaîne JavaScript vide", Web.js(null), "\"\"");
        System.out.println("WEB JAVA : écarts : " + ecarts);
        System.exit(ecarts == 0 ? 0 : 1);
    }
}
`;
try {
  fs.mkdirSync(path.join(T, 'src'), { recursive: true });
  fs.writeFileSync(path.join(T, 'src', 'TestWeb.java'), TEST);
  execFileSync('javac', ['-nowarn', '-XDsuppressNotes', '-encoding', 'UTF-8', '-d', path.join(T, 'classes'), SRC, path.join(T, 'src', 'TestWeb.java')], { stdio: 'inherit' });
  const env = Object.assign({}, process.env); delete env.JAVA_TOOL_OPTIONS; // pas de mandataire réseau pour le serveur local
  process.stdout.write(execFileSync('java', ['-Dfile.encoding=UTF-8', '-Dstdout.encoding=UTF-8', '-cp', path.join(T, 'classes'), 'com.koun.app.TestWeb'], { env, encoding: 'utf8' }));
} catch (e) {
  if (e.stdout) process.stdout.write(String(e.stdout));
  console.log('WEB JAVA : échec du contrôle');
  process.exitCode = 1;
} finally {
  fs.rmSync(T, { recursive: true, force: true });
}
