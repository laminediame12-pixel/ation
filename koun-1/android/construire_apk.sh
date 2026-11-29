#!/usr/bin/env bash
# Construit l'application Android de Koun : koun.html dans une WebView plein écran, sans connexion.
# Outils : paquets Ubuntu aapt, dalvik-exchange, zipalign, apksigner, android-sdk-platform-23 ; Java (javac, keytool) ; openssl ; Python 3 avec Pillow (icônes).
#   apt-get install -y aapt dalvik-exchange zipalign apksigner android-sdk-platform-23
# Usage : bash android/construire_apk.sh          → android/sortie/koun.apk, sans limite de durée
#         bash android/construire_apk.sh 48       → android/sortie/koun-48h.apk, utilisable 48 heures à partir de maintenant (date fixe : réinstaller
#                                                    l'application ne remet pas le compteur à zéro ; propriétaire, 2026-11-29 : « utilisable deux jours seulement »)
set -euo pipefail
ICI="$(cd "$(dirname "$0")" && pwd)"
RACINE="$(dirname "$ICI")"
JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
for t in aapt dalvik-exchange zipalign apksigner javac keytool openssl python3; do
  command -v "$t" >/dev/null || { echo "outil manquant : $t (apt-get install -y aapt dalvik-exchange zipalign apksigner android-sdk-platform-23)"; exit 1; }
done
[ -f "$JAR" ] || { echo "android.jar manquant (apt-get install -y android-sdk-platform-23)"; exit 1; }
DUREE_H="${1:-0}"
[[ "$DUREE_H" =~ ^[0-9]+$ ]] || { echo "durée en heures attendue (ex. 48)"; exit 1; }

T="$ICI/construction"
rm -rf "$T"
mkdir -p "$T/assets" "$T/gen/com/koun/app" "$T/classes" "$T/res" "$ICI/sortie"
python3 "$ICI/icone.py" "$T/res"

# durée d'utilisation et page chiffrée (clé tirée à chaque construction, seulement dans l'APK)
DEBUT_MS=$(( $(date -u +%s) * 1000 ))
FIN_MS=$(( DUREE_H > 0 ? DEBUT_MS + DUREE_H * 3600 * 1000 : 0 ))
CLE=$(openssl rand -hex 16)
IV=$(openssl rand -hex 16)
openssl enc -aes-128-cbc -K "$CLE" -iv "$IV" -in "$RACINE/koun.html" -out "$T/assets/koun.bin"
cat > "$T/gen/com/koun/app/Config.java" <<EOF
package com.koun.app;

/** Écrit par android/construire_apk.sh : début et fin de la durée d'utilisation (FIN_MS = 0 : sans limite), clé de la page chiffrée. */
final class Config {
    static final long DEBUT_MS = ${DEBUT_MS}L;
    static final long FIN_MS = ${FIN_MS}L;
    static final String CLE = "${CLE}";
    static final String IV = "${IV}";
}
EOF

# version : la date de construction (le code croît à chaque construction, une heure près)
VC=$(date -u +%y%m%d%H)
VN=$(date -u +%Y-%m-%d)
NOM=koun.apk
if [ "$DUREE_H" -gt 0 ]; then VN="$VN ($DUREE_H h)"; NOM="koun-${DUREE_H}h.apk"; fi

aapt package -f -m -J "$T/gen" -M "$ICI/AndroidManifest.xml" -S "$T/res" -I "$JAR"
javac -nowarn -Xlint:-options -encoding UTF-8 -source 1.8 -target 1.8 -bootclasspath "$JAR" -d "$T/classes" $(find "$ICI/src" "$T/gen" -name '*.java')
dalvik-exchange --dex --output="$T/classes.dex" "$T/classes"
aapt package -f -M "$ICI/AndroidManifest.xml" -S "$T/res" -A "$T/assets" -I "$JAR" --version-code "$VC" --version-name "$VN" -F "$T/koun.non-signe.apk"
(cd "$T" && aapt add koun.non-signe.apk classes.dex >/dev/null)
zipalign -f -p 4 "$T/koun.non-signe.apk" "$T/koun.aligne.apk"

# signature : clé de l'application, dans le dépôt (android/cle/koun.keystore, mot de passe « android » ; demandé par le propriétaire le 2026-11-29) :
# la même clé signe chaque version, qui s'installe ainsi par-dessus la précédente sans perdre les scores saisis dans l'application
CLE_SIGNATURE="$ICI/cle/koun.keystore"
mkdir -p "$ICI/cle"
[ -f "$CLE_SIGNATURE" ] || keytool -genkeypair -keystore "$CLE_SIGNATURE" -storepass android -keypass android -alias koun -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Koun" >/dev/null 2>&1
apksigner sign --ks "$CLE_SIGNATURE" --ks-pass pass:android --key-pass pass:android --ks-key-alias koun --out "$ICI/sortie/$NOM" "$T/koun.aligne.apk"
apksigner verify "$ICI/sortie/$NOM"
rm -f "$ICI/sortie/$NOM.idsig"
echo "→ android/sortie/$NOM ($(du -h "$ICI/sortie/$NOM" | cut -f1)) · version $VN ($VC)"
if [ "$DUREE_H" -gt 0 ]; then echo "  utilisable du $(date -u -d @$((DEBUT_MS / 1000)) '+%d/%m/%Y %H:%M') au $(date -u -d @$((FIN_MS / 1000)) '+%d/%m/%Y %H:%M') (heure GMT)"; fi
