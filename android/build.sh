#!/bin/bash
# Build and sign the Link APK. See docs/SETUP.md for prerequisites.
set -e
cd "$(dirname "$0")"
VER="$1"
if [[ ! $VER =~ ^[0-9]+(\.[0-9]+){0,3}$ ]]; then
  echo "Usage: $0 <version, e.g. 2.0.0.28>" >&2
  exit 1
fi

# Generated files are excluded from Git. Check them before packaging.
for asset in font.js img/title.png; do
  if [[ ! -s "../app/www/$asset" ]]; then
    echo "Missing app/www/$asset. See docs/SETUP.md for generated assets." >&2
    exit 1
  fi
done
if [[ $SHIP != 1 ]]; then
  if [[ ! -s ../app/www/bundled.js ]] || ! compgen -G '../app/www/maps/*.js' >/dev/null || ! compgen -G '../app/www/plan/*.*' >/dev/null; then
    echo "Missing bundled room data. See docs/SETUP.md." >&2
    exit 1
  fi
fi
unset JAVA_TOOL_OPTIONS
if [[ ! -r keystore.jks || ( ! -s keystore.jks.pass && -z $XG_KS_PASS ) ]]; then
  echo "Missing Android signing credentials. See docs/SETUP.md." >&2
  exit 1
fi

# Map A.B.C.D to an Android version code, reserving two digits per minor component.
IFS=. read -r VA VB VC VD <<< "$VER"; CODE=$(( 10#${VA:-0}*1000000 + 10#${VB:-0}*10000 + 10#${VC:-0}*100 + 10#${VD:-0} ))
OUT="Xenogears Link $VER.apk"
JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
stage=$(mktemp -d)
trap 'rm -rf -- "$stage"' EXIT
mkdir "$stage/assets" "$stage/obj"
cp -r ../app/www "$stage/assets/www"
sed "s/var VERSION='[^']*'/var VERSION='$VER'/" ../app/index.html > "$stage/assets/www/index.html"
if [[ $SHIP == 1 ]]; then
  rm -rf "$stage/assets/www/plan" "$stage/assets/www/maps" "$stage/assets/www/bundled.js"
fi

javac -nowarn -source 8 -target 8 -bootclasspath "$JAR" -d "$stage/obj" src/com/dualscreen/xenogears/*.java
dalvik-exchange --dex --output="$stage/classes.dex" "$stage/obj"
sed "s/versionCode=\"[0-9]*\"/versionCode=\"$CODE\"/; s/versionName=\"[^\"]*\"/versionName=\"$VER\"/" AndroidManifest.xml > "$stage/AndroidManifest.xml"
aapt package -f -0 webp -M "$stage/AndroidManifest.xml" -S res -A "$stage/assets" -I "$JAR" -F "$stage/unsigned.apk"
(cd "$stage" && aapt add unsigned.apk classes.dex >/dev/null)
zipalign -f 4 "$stage/unsigned.apk" "$stage/aligned.apk"

# Pass a single-line password file only once.
if [[ -s keystore.jks.pass ]]; then
  KP=(--ks-pass file:keystore.jks.pass)
else
  KP=(--ks-pass env:XG_KS_PASS --key-pass env:XG_KS_PASS)
fi
apksigner sign --ks keystore.jks "${KP[@]}" --out "$stage/signed.apk" "$stage/aligned.apk"
apksigner verify "$stage/signed.apk"
aapt dump badging "$stage/signed.apk" | grep -E "^package|application-label:"
mv "$stage/signed.apk" "$OUT"
ls -la "$OUT"
