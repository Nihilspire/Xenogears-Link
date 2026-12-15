# Building Xenogears Link

Use Bash on Linux or Ubuntu under WSL. Run the commands below from the repository root.
For installation and gameplay, see the [Link instructions](../README.md#xenogears-link-with-retroarch).

## Prepare the shared page

Both builds package `app/index.html` and the scripts in `app/www/`. A fresh clone needs
additional assets generated locally from your own US game disc. The extraction tools
are in [tools](../tools/). The repository does not include a complete one-command asset build.

Place the generated files in `app/www/` before packaging.

| Files | Purpose |
| --- | --- |
| `font.js`, `img/`, `spr/`, `world/` | Font, UI graphics, sprites and world map |
| `bundled.js`, `maps/`, `plan/` | Room data and pictures for the default build |

Both scripts check for a nonempty `font.js` and `img/title.png`. The default build
also checks for the room index and files in both room directories. These checks
cannot detect every missing picture. Set `SHIP=1` to omit the bundled room data
and skip its checks. This still requires the shared graphics and font.

## Android

Install JDK 17, `aapt`, `zipalign`, `apksigner`, `dalvik-exchange` and Android SDK
platform 23. The script expects the platform JAR at
`/usr/lib/android-sdk/platforms/android-23/android.jar`.

Use your own signing keystore. Keep it outside the checkout and link it to
`android/keystore.jks`. The build supports a single-line password file linked
at `android/keystore.jks.pass` or the `XG_KS_PASS` environment variable. The file
takes precedence. Keep both files private and out of Git.

To enter the password interactively for one build, use a subshell.

```bash
(
  read -rs -p 'Keystore password: ' XG_KS_PASS
  echo
  export XG_KS_PASS
  bash android/build.sh 2.0.0.28
)
```

The script verifies the signature before writing `android/Xenogears Link 2.0.0.28.apk`.

## Windows

Install Node.js 22, npm, curl, zip and unzip. The first build downloads Electron
and packaging tools. Back up anything you need from `windows/dist/` before building.
The script replaces that directory and updates the version in `windows/app/package.json`.

```bash
(cd windows && npm install)
bash windows/build.sh 2.0.0.28
```

Find the portable executable and folder ZIP in `windows/dist/`.
Extract the entire ZIP before starting the application.

## Smoke test

1. Open Link and check that the title image and text render.
2. Start the game in RetroArch with Network Commands enabled on the same device.
   Link uses `127.0.0.1` and UDP port `55355` by default.
3. Load a save, change rooms and confirm the player marker moves. Enter a battle
   and check that enemy HP updates.
4. For a bundled build, check a room picture and switch map levels where available.
