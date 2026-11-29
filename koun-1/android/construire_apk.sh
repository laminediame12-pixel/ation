#!/usr/bin/env bash
# Construit l'application Android de Koun : koun.html dans une WebView plein écran, sans connexion → android/sortie/koun.apk
# Outils : paquets Ubuntu aapt, dalvik-exchange, zipalign, apksigner, android-sdk-platform-23 ; Java (javac, keytool) ; Python 3 avec Pillow (icônes).
#   apt-get install -y aapt dalvik-exchange zipalign apksigner android-sdk-platform-23
# Usage : bash android/construire_apk.sh
set -euo pipefail
ICI="$(cd "$(dirname "$0")" && pwd)"
RACINE="$(dirname "$ICI")"
JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
for t in aapt dalvik-exchange zipalign apksigner javac keytool python3; do
  command -v "$t" >/dev/null || { echo "outil manquant : $t (apt-get install -y aapt dalvik-exchange zipalign apksigner android-sdk-platform-23)"; exit 1; }
done
[ -f "$JAR" ] || { echo "android.jar manquant (apt-get install -y android-sdk-platform-23)"; exit 1; }

T="$ICI/construction"
rm -rf "$T"
mkdir -p "$T/assets" "$T/gen" "$T/classes" "$T/res" "$ICI/sortie"
cp "$RACINE/koun.html" "$T/assets/koun.html"
python3 "$ICI/icone.py" "$T/res"

# version : la date de construction (le code croît à chaque construction, une heure près)
VC=$(date -u +%y%m%d%H)
VN=$(date -u +%Y-%m-%d)

aapt package -f -m -J "$T/gen" -M "$ICI/AndroidManifest.xml" -S "$T/res" -I "$JAR"
javac -nowarn -Xlint:-options -source 1.8 -target 1.8 -bootclasspath "$JAR" -d "$T/classes" $(find "$ICI/src" "$T/gen" -name '*.java')
dalvik-exchange --dex --output="$T/classes.dex" "$T/classes"
aapt package -f -M "$ICI/AndroidManifest.xml" -S "$T/res" -A "$T/assets" -I "$JAR" --version-code "$VC" --version-name "$VN" -F "$T/koun.non-signe.apk"
(cd "$T" && aapt add koun.non-signe.apk classes.dex >/dev/null)
zipalign -f -p 4 "$T/koun.non-signe.apk" "$T/koun.aligne.apk"

# signature : clé de l'application, dans le dépôt (android/cle/koun.keystore, mot de passe « android » ; demandé par le propriétaire le 2026-11-29) :
# la même clé signe chaque version, qui s'installe ainsi par-dessus la précédente sans perdre les scores saisis dans l'application
CLE="$ICI/cle/koun.keystore"
mkdir -p "$ICI/cle"
[ -f "$CLE" ] || keytool -genkeypair -keystore "$CLE" -storepass android -keypass android -alias koun -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Koun" >/dev/null 2>&1
apksigner sign --ks "$CLE" --ks-pass pass:android --key-pass pass:android --ks-key-alias koun --out "$ICI/sortie/koun.apk" "$T/koun.aligne.apk"
apksigner verify "$ICI/sortie/koun.apk"
rm -f "$ICI/sortie/koun.apk.idsig"
echo "→ android/sortie/koun.apk ($(du -h "$ICI/sortie/koun.apk" | cut -f1)) · version $VN ($VC)"
