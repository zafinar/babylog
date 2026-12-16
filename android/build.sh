#!/usr/bin/env bash
# Builds the Baby Log APK without Gradle: aapt -> javac -> dx -> aapt -> zipalign -> apksigner.
# The app UI is the web app at the repo root (the same files GitHub Pages serves), packaged as assets/www.
# Needs (Ubuntu/Debian): sudo apt install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23 default-jdk
set -euo pipefail
cd "$(dirname "$0")"

ANDROID_JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
KEYSTORE=keystore/babylog.jks
PASSFILE=keystore/password.txt   # android/keystore/ is gitignored: the key and its password never go to GitHub
OUT=${OUT:-dist/BabyLog.apk}

if [ ! -f "$KEYSTORE" ]; then
  if [ "${NEW_KEY:-0}" != "1" ]; then
    echo "Missing $KEYSTORE (it is not in git on purpose)."
    echo "Put your babylog.jks and password.txt in android/keystore/."
    echo "A new key can't update the app already on your phone. Use NEW_KEY=1 only for a fresh install."
    exit 1
  fi
  mkdir -p keystore
  [ -n "${KS_PASS:-}" ] || KS_PASS=$(head -c 18 /dev/urandom | base64 | tr -d '/+=')
  printf '%s' "$KS_PASS" > "$PASSFILE"
  echo "Created a new signing key in android/keystore/. Back up that folder: updates need the same key."
  keytool -genkeypair -keystore "$KEYSTORE" -storepass "$KS_PASS" -keypass "$KS_PASS" \
    -alias babylog -keyalg RSA -keysize 3072 -validity 36500 -dname "CN=Baby Log, O=Personal" >/dev/null 2>&1
fi

if [ -z "${KS_PASS:-}" ]; then
  [ -f "$PASSFILE" ] || { echo "Missing $PASSFILE (the signing key's password), or set KS_PASS."; exit 1; }
  KS_PASS=$(cat "$PASSFILE")
fi

rm -rf build && mkdir -p build/gen build/classes build/dex build/assets dist
mkdir -p build/assets/www
cp ../index.html ../style.css ../app.js ../sync-script.js ../qrcode.js ../sw.js ../manifest.webmanifest build/assets/www/
cp -r ../icons build/assets/www/

aapt package -f -m -J build/gen -M AndroidManifest.xml -S res -I "$ANDROID_JAR"

javac -nowarn -Xlint:-options -source 8 -target 8 -encoding UTF-8 \
  -bootclasspath "$ANDROID_JAR" -classpath "$ANDROID_JAR" \
  -d build/classes $(find src build/gen -name '*.java')

dalvik-exchange --dex --min-sdk-version=24 --output=build/dex/classes.dex build/classes

aapt package -f -M AndroidManifest.xml -S res -A build/assets -I "$ANDROID_JAR" \
  -0 arsc -F build/unaligned.apk build/dex

zipalign -f -p 4 build/unaligned.apk build/aligned.apk

apksigner sign --ks "$KEYSTORE" --ks-pass "pass:$KS_PASS" --ks-key-alias babylog \
  --out "$OUT" build/aligned.apk

apksigner verify --print-certs "$OUT" | head -3
ls -la "$OUT"
