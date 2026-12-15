#!/bin/bash
# Build the Windows folder ZIP and portable executable. See docs/SETUP.md.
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

# up to four parts (1.99.0.1); electron-builder wants three, so A.B.C.D -> A.B.(C*1000+D): 1.99.0.1 -> 1.99.1, 1.99 -> 1.99.0
IFS=. read -r VA VB VC VD <<< "$VER"; SEMVER="$((10#${VA:-0})).$((10#${VB:-0})).$(( 10#${VC:-0}*1000 + 10#${VD:-0} ))"
EV=33.2.1
rm -rf app/www
cp -r ../app/www app/www
cp ../app/index.html app/www/index.html
if [[ $SHIP == 1 ]]; then rm -rf app/www/plan app/www/maps app/www/bundled.js; fi
sed -i "s/^var VERSION='[^']*';/var VERSION='$VER';/" app/www/index.html
cp icon256.png app/icon.png
sed -i "s/\"version\": \"[^\"]*\"/\"version\": \"$SEMVER\"/" app/package.json
ZIP=cache/electron-v$EV-win32-x64.zip; mkdir -p cache
if [[ ! -s $ZIP ]]; then
  curl -fsSL -o "$ZIP.part" "https://github.com/electron/electron/releases/download/v$EV/electron-v$EV-win32-x64.zip"
  mv "$ZIP.part" "$ZIP"
fi
rm -rf dist
mkdir -p dist/win-unpacked
(cd dist/win-unpacked && unzip -q ../../$ZIP)
rm -f dist/win-unpacked/resources/default_app.asar
mv dist/win-unpacked/electron.exe "dist/win-unpacked/Xenogears Link.exe"
npx asar pack app dist/win-unpacked/resources/app.asar
node seticon.js "dist/win-unpacked/Xenogears Link.exe" app/icon.png "$VER"
npx electron-builder --win portable --x64 --prepackaged "$PWD/dist/win-unpacked" --projectDir app --config ../builder.json -c.extraMetadata.version="$SEMVER" -c.portable.artifactName="Xenogears Link $VER.exe"
(cd dist && rm -f "Xenogears Link $VER (folder).zip" && mv win-unpacked "Xenogears Link" && zip -qr "Xenogears Link $VER (folder).zip" "Xenogears Link" && mv "Xenogears Link" win-unpacked)
ls -la dist/*.exe dist/*.zip
