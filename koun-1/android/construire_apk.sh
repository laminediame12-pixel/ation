#!/usr/bin/env bash
# Construit une application Android : une page HTML dans une WebView plein écran (Koun sans connexion ; MILLIONS lit football-data.org, voir plus bas).
#   koun     : koun.html (moteur, surveillant, archive)     → paquet com.koun.app, application « Koun »
#   millions : millions/1.html, la page MILLIONS              → paquet com.koun.millions, application « MILLIONS », qui s'installe à côté de Koun
#              (propriétaire, 2026-12-04 : « fais le fichier 1 en APK »)
#   simple   : koun-simple.html (saisie et verdict de Koun)  → paquet com.koun.simple, application « Koun Simple », qui s'installe à côté
#              (propriétaire, 2026-12-05 : « une version simple qui n'affiche [que le] champ de saisie des informations et le résultat du verdict ») ;
#              la page est refaite depuis koun.html (outils/koun_simple.js) ; version discrète : avec une durée, l'application n'affiche rien
#              du temps qui reste (ni message au démarrage, ni date de fin avant la fin, ni durée dans le nom de version) ; → android/sortie/koun-simple.apk
# Outils : paquets Ubuntu aapt, dalvik-exchange, zipalign, apksigner, android-sdk-platform-23 ; Java (javac, keytool) ; openssl ; Python 3 avec Pillow (icônes).
#   apt-get install -y aapt dalvik-exchange zipalign apksigner android-sdk-platform-23
# Usage : bash android/construire_apk.sh               → android/sortie/koun.apk, sans limite de durée
#         bash android/construire_apk.sh 48            → android/sortie/koun-48h.apk, utilisable 48 heures à partir de maintenant (date fixe : réinstaller
#                                                         l'application ne remet pas le compteur à zéro ; propriétaire, 2026-11-29 : « utilisable deux jours seulement »)
#         bash android/construire_apk.sh millions      → android/sortie/millions.apk, sans limite de durée
#         bash android/construire_apk.sh millions 48   → android/sortie/millions-48h.apk, utilisable 48 heures
#         bash android/construire_apk.sh simple 2520   → android/sortie/koun-simple.apk, utilisable 2 520 heures (3 mois et 15 jours à partir du 5 décembre)
#         FIN_UTC="2027-03-20 21:09" bash android/construire_apk.sh simple 2520 → même APK, mais la fin reste le 20/03/2027 à 21 h 09 GMT (mise à jour
#                                                         sans rallonger la période)
set -euo pipefail
ICI="$(cd "$(dirname "$0")" && pwd)"
RACINE="$(dirname "$ICI")"
JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
for t in aapt dalvik-exchange zipalign apksigner javac keytool openssl python3; do
  command -v "$t" >/dev/null || { echo "outil manquant : $t (apt-get install -y aapt dalvik-exchange zipalign apksigner android-sdk-platform-23)"; exit 1; }
done
[ -f "$JAR" ] || { echo "android.jar manquant (apt-get install -y android-sdk-platform-23)"; exit 1; }
APP=koun
if [ "${1:-}" = koun ] || [ "${1:-}" = millions ] || [ "${1:-}" = simple ]; then APP="$1"; shift; fi
DUREE_H="${1:-0}"
[[ "$DUREE_H" =~ ^[0-9]+$ ]] || { echo "durée en heures attendue (ex. 48)"; exit 1; }
# la page, le paquet, le nom de l'application et les couleurs de son écran de fin (Ecran.java)
case "$APP" in
  koun)     PAGE="$RACINE/koun.html";       PAQUET=com.koun.app;      NOM_APP=Koun;     FOND='#8a4b12'; TEXTE='#fff4de' ;;
  millions) PAGE="$RACINE/millions/1.html"; PAQUET=com.koun.millions; NOM_APP=MILLIONS; FOND='#03101c'; TEXTE='#dff7ff' ;;
  simple)   PAGE="$RACINE/koun-simple.html"; PAQUET=com.koun.simple;  NOM_APP="Koun Simple"; FOND='#14532d'; TEXTE='#ecfdf5' ;;
esac
# Koun Simple : la page suit koun.html (refaite à chaque construction) ; version discrète (rien sur le temps qui reste, voir Config.DISCRET)
DISCRET=false
if [ "$APP" = simple ]; then
  command -v node >/dev/null || { echo "outil manquant : node (pour outils/koun_simple.js)"; exit 1; }
  node "$RACINE/outils/koun_simple.js"
  DISCRET=true
fi
[ -f "$PAGE" ] || { echo "page introuvable : $PAGE"; exit 1; }

T="$ICI/construction"
rm -rf "$T"
mkdir -p "$T/assets" "$T/gen/com/koun/app" "$T/classes" "$T/res" "$ICI/sortie"
python3 "$ICI/icone.py" "$T/res" "$APP"

# manifeste : paquet et nom de l'application ; l'activité garde sa classe com.koun.app.MainActivity (même code pour les deux applications)
sed -e "s/package=\"com.koun.app\"/package=\"$PAQUET\"/" -e "s/android:label=\"Koun\"/android:label=\"$NOM_APP\"/" \
    -e 's/android:name="\.MainActivity"/android:name="com.koun.app.MainActivity"/' "$ICI/AndroidManifest.xml" > "$T/AndroidManifest.xml"
# sécurité (propriétaire, 2026-12-05) : ni sauvegarde automatique des données de l'application, ni connexion en clair, ni débogage
for m in "package=\"$PAQUET\"" "android:label=\"$NOM_APP\"" 'android:name="com.koun.app.MainActivity"' 'android:allowBackup="false"' 'android:usesCleartextTraffic="false"'; do
  grep -qF "$m" "$T/AndroidManifest.xml" || { echo "manifeste : $m absent"; exit 1; }
done
if grep -q 'android:debuggable' "$T/AndroidManifest.xml"; then echo "manifeste : android:debuggable n'est pas attendu"; exit 1; fi
# MILLIONS lit football-data.org pour le champ « 5 derniers matchs » (propriétaire, 2026-12-05) : permission INTERNET pour MILLIONS seulement ;
# Koun reste sans aucune permission
if [ "$APP" = millions ]; then
  sed -i 's#^\( *\)<uses-sdk #\1<uses-permission android:name="android.permission.INTERNET" />\n\1<uses-sdk #' "$T/AndroidManifest.xml"
  [ "$(grep -c '<uses-permission' "$T/AndroidManifest.xml")" = 1 ] && grep -qF 'android:name="android.permission.INTERNET"' "$T/AndroidManifest.xml" \
    || { echo "manifeste de MILLIONS : la permission INTERNET (seule) est attendue"; exit 1; }
elif grep -q '<uses-permission' "$T/AndroidManifest.xml"; then
  echo "manifeste de Koun : aucune permission attendue"; exit 1
fi

# durée d'utilisation et page chiffrée (clé tirée à chaque construction, seulement dans l'APK)
DEBUT_MS=$(( $(date -u +%s) * 1000 ))
FIN_MS=$(( DUREE_H > 0 ? DEBUT_MS + DUREE_H * 3600 * 1000 : 0 ))
# fin fixe, facultative : FIN_UTC="2027-03-20 21:09" garde la date de fin d'une période déjà donnée quand l'APK est refait (mise à jour de Koun Simple
# du 2026-12-06 : la période de 3 mois et 15 jours reste celle commencée le 5 décembre, elle ne repart pas de la nouvelle construction)
if [ -n "${FIN_UTC:-}" ]; then
  [ "$DUREE_H" -gt 0 ] || { echo "FIN_UTC garde la fin d'une période : donner aussi la durée (ex. simple 2520)"; exit 1; }
  FIN_MS=$(( $(date -u -d "$FIN_UTC" +%s) * 1000 ))
  [ "$FIN_MS" -gt "$DEBUT_MS" ] || { echo "FIN_UTC ($FIN_UTC) est déjà passée"; exit 1; }
fi
CLE=$(openssl rand -hex 16)
IV=$(openssl rand -hex 16)
openssl enc -aes-128-cbc -K "$CLE" -iv "$IV" -in "$PAGE" -out "$T/assets/koun.bin"
openssl enc -d -aes-128-cbc -K "$CLE" -iv "$IV" -in "$T/assets/koun.bin" | cmp -s - "$PAGE" || { echo "la page chiffrée ne redonne pas la page"; exit 1; }
cat > "$T/gen/com/koun/app/Config.java" <<EOF
package com.koun.app;

/**
 * Écrit par android/construire_apk.sh : nom et couleurs de l'application, début et fin de la durée d'utilisation (FIN_MS = 0 : sans limite), clé de la
 * page chiffrée ; DISCRET : l'application n'affiche rien du temps qui reste (Koun Simple).
 */
final class Config {
    static final String NOM = "${NOM_APP}";
    static final String FOND = "${FOND}";
    static final String TEXTE = "${TEXTE}";
    static final long DEBUT_MS = ${DEBUT_MS}L;
    static final long FIN_MS = ${FIN_MS}L;
    static final String CLE = "${CLE}";
    static final String IV = "${IV}";
    static final boolean DISCRET = ${DISCRET};
}
EOF

# version : la date de construction (le code croît à chaque construction, une heure près)
VC=$(date -u +%y%m%d%H)
VN=$(date -u +%Y-%m-%d)
NOM="$APP.apk"
if [ "$DUREE_H" -gt 0 ]; then VN="$VN ($DUREE_H h)"; NOM="$APP-${DUREE_H}h.apk"; fi
# Koun Simple : ni la durée dans le nom de version (visible dans les réglages du téléphone), ni dans le nom du fichier
if [ "$DISCRET" = true ]; then VN=$(date -u +%Y-%m-%d); NOM="koun-simple.apk"; fi

aapt package -f -m -J "$T/gen" -M "$T/AndroidManifest.xml" -S "$T/res" -I "$JAR"
javac -nowarn -Xlint:-options -encoding UTF-8 -source 1.8 -target 1.8 -bootclasspath "$JAR" -d "$T/classes" $(find "$ICI/src" "$T/gen" -name '*.java')
dalvik-exchange --dex --output="$T/classes.dex" "$T/classes"
aapt package -f -M "$T/AndroidManifest.xml" -S "$T/res" -A "$T/assets" -I "$JAR" --version-code "$VC" --version-name "$VN" -F "$T/$APP.non-signe.apk"
(cd "$T" && aapt add "$APP.non-signe.apk" classes.dex >/dev/null)
zipalign -f -p 4 "$T/$APP.non-signe.apk" "$T/$APP.aligne.apk"

# signature : clé de l'application, dans le dépôt (android/cle/koun.keystore, mot de passe « android » ; demandé par le propriétaire le 2026-11-29) :
# la même clé signe chaque version, qui s'installe ainsi par-dessus la précédente sans perdre les scores saisis dans l'application
CLE_SIGNATURE="$ICI/cle/koun.keystore"
mkdir -p "$ICI/cle"
[ -f "$CLE_SIGNATURE" ] || keytool -genkeypair -keystore "$CLE_SIGNATURE" -storepass android -keypass android -alias koun -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Koun" >/dev/null 2>&1
apksigner sign --ks "$CLE_SIGNATURE" --ks-pass pass:android --key-pass pass:android --ks-key-alias koun --out "$ICI/sortie/$NOM" "$T/$APP.aligne.apk"
apksigner verify "$ICI/sortie/$NOM"
rm -f "$ICI/sortie/$NOM.idsig"
if aapt dump badging "$ICI/sortie/$NOM" | grep -q 'application-debuggable'; then echo "l'APK est en mode débogage"; exit 1; fi
echo "→ android/sortie/$NOM ($(du -h "$ICI/sortie/$NOM" | cut -f1)) · $NOM_APP ($PAQUET) · version $VN ($VC)"
if [ "$DUREE_H" -gt 0 ]; then echo "  utilisable du $(date -u -d @$((DEBUT_MS / 1000)) '+%d/%m/%Y %H:%M') au $(date -u -d @$((FIN_MS / 1000)) '+%d/%m/%Y %H:%M') (heure GMT)"; fi
