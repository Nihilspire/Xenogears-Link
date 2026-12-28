# Xenogears Dual 0.64

*Xenogears* (PlayStation, USA) on two screens. The game runs on one, and the Link screen, read live from the game's memory,
runs on the other. The Link screen shows a live map of the room you're in with its treasure and exits, the party's stats and
gear, every enemy in a fight with its HP, drops and weaknesses, your deathblows, shop stock, and where the story goes next, if
you want to know. Xenogears Link, the same screen as its own app, runs beside RetroArch on Android or Windows.

## AI assisted?
- Feel free to skip if you feel strongly about the topic. Initial RAM mapping and code was done with assistance of
  Claude's `Opus 5.5` model. Code is open source so feel free to human it up if you want to.

An unofficial fan project for Android. You need your own copy of the game: the discs don't come with the app.

## What's new in 0.64
- **Gear deathblows:** in a Gear fight, tap one in the deathblow list to see what opens it: a deathblow on foot, a
  DeathBlower part or a character level. Each Gear's third infinity move is listed too. LOCKED DEATHBLOWS in the Link
  screen's SETTINGS shows the ones you don't have yet.
- 0.63: the message about a missing BIOS file is gone. One is built in, so nothing was missing.
- 0.61: **discs on an SD card.** PICK DISCS opens Android's own file picker, which reaches SD cards and USB drives, and so do
  BIOS and IMPORT CARD. The app finds both discs by itself, whatever the files are called, and FIND MY DISCS looks again.
  Take the card out while you play and the game closes with your place kept: put it back and press CONTINUE.
- 0.60: **story hints gone over from start to end**, with 97 more ways out known and a guide line that keeps to your floor and
  takes the stairs, lifts and ladders. **SCREEN LOOK:** an LCD grid or a CRT look over the game, the Link screen and the
  menus. **MENU MUSIC:** the sound of the opening film on the launcher, recorded from your own Disc 1. **LINK: AUTO** picks
  the layout by the screens you have. **THE END** opens a signing field over the whole screen. Map, list and pop-up layout
  fixes on the Link screen.
- 0.59: **shop advisor.** Chu-Chu no longer shows up in Gear shop tips (her Gear has no engine, so nearly everything counted
  as an upgrade for her). Engines are compared by output, not fuel, so V80-2000, Z90-1500 and OMEGA100 get their tips.
  Where two Gear armours give the same armour, the one with more ether armour wins ("+100 ETH"). Shop rows fit the
  Pocket Duo's 4:3 screen.
- 0.58: **SWAP SCREENS works with a second display** (the Pocket Duo, the Thor): the game moves to the second screen and
  the Link screen comes to the main one. On a spanned Duo the two halves trade places. The button shows only where there are
  two places to swap.
- 0.57: **THE END's DEATHBLOW tile** counts only real deathblows, so a finished game reads 76/76. It read 76/83, counting seven
  unused entries in the game's name lists.
- 0.56: **boss tips** for the four Elements fought on foot (Kelvina had none, and Dominia showed her Gear's) and for the
  G Elements. **The encounter bar** stays full and grey in rooms whose script resets the encounter timer every frame
  (Relic 2's Waterway Corridor among them), instead of flickering. **Story hints in Deus:** after the story's last step,
  three hints lead through the lift room's two lights and the gate.
- 0.55: **Widescreen reaches the edges in more scenes.** The still pictures set in the 3D (the Bledavik overlook, the
  sepia story pictures, the Solaris broadcast) stretch to both edges, and the world map's sky at sea has no black
  corners. The Solaris Guard and Littlefoot tips show only in the generator battles they're for.
- 0.54: **a new menu backdrop:** Babel Tower at sunset, in Super Nintendo-style pixels, behind the launcher, the settings and
  the pause menu. Birds circle the tower and its lamps flicker.
- 0.53: **the menu in the same layout as the other Dual apps.** One column of buttons, and each setting is a single
  NAME: VALUE button that changes with a press. Settings groups have their own pages. New: EXIT on the launcher, LINK PANEL
  in the pause menu, LINK: SECOND SCREEN / THIS SCREEN / OFF, and CONTROLLER BUTTONS with all 16 buttons and the four
  hotkeys. Also, `.chd` discs made with chdman's newer Zstandard (cdzs) setting now work for RetroAchievements and the 3D
  maps (the game itself always played them).
- 0.52: every enemy a fight uses has a picture on the Link screen (the Elements' Tolone and Seraphita, Grahf, Bloody,
  Bloody Bros, Achtzehn, Opiomorph and Dora among them), and the Gear pictures have their whole textures. On the Pocket
  Duo's lower screen, the top bar no longer says GEAR and the party pick cards fit.
- 0.51: nine Link screen fixes. The welcome-back and STORY HINT lines wrap, a boss card's HP follows the fight, there are
  no HP 0/0 rows while a fight loads, and the door label is in the game font. TIP moves to the HP row when it won't fit, a
  splash covers room changes, and opening a chest isn't taken for a cutscene.
- 0.50: the battle panel lists only enemies the game has put on the field (no waiting Acid Frogs, no hidden Lucre Bug form).
- 0.49: RetroAchievements (softcore). The touch pad shows only while no controller is connected, and its small buttons
  are bigger. The app tour has 13 cards, and the Link screen has SIZE: NORMAL / LARGER / LARGEST.

## Design Philosophy
The goal of these projects is to take the most common complaints of a game and see if they can be mitigated through more information. Old reviews, internet forums, and videos are researched beforehand to see where extra information can help.

## What it does
- **One app, two screens:** the game and the Link screen together, with no RetroArch or network setup.
- **Widescreen (PICTURE > WIDESCREEN):** the field, the world map and battles drawn at 16:9, with more of the world at
  each side and nothing stretched. Text, menus and the HUD keep their shape. Off by default.
- **Analog controls (MODS, on by default):** the game takes the DualShock's sticks; the right stick turns the camera.
  On the touch screen, drag on the picture to turn the camera and double-tap it to reset it.
- **Live map (MAP):** each room drawn from the game's own 3D geometry, with the walkable area outlined. It turns with the
  camera or stays fixed, and rooms with several floors switch as you change floors. Chests and gifts are marked and
  greyed out once you have them, with an "x / y found" count and a list of what's left. Exits show where they lead, with
  an arrow for the way you came in, and memory cubes, shops and the room's enemies are listed. A 3D map with an EYE
  view shows the room's people as their own sprites (Experimental, off by default).
- **Battle:** enemies by name with HP bars, the party's HP, EP or Gear fuel, and a turn-order timeline. Tap an enemy for
  its EXP, gold and drops, element weaknesses, status immunities and status effects. Deathblows are listed with your
  progress toward each, their key inputs and AP, plus Gear attack levels and infinity moves. A countdown bar warns of
  random encounters, in rooms and on the world map.
- **Screen looks (PICTURE > SCREEN LOOK):** LCD GRID, CRT CURVED or CRT FLAT. Off by default.
- **Party (STATUS, EQUIP):** HP, EP, level, experience to the next level and stats, with portraits. Each pilot's
  equipment and their Gear's frame, engine, armor, parts, HP and fuel. ITEMS lists the inventory; tap an item for its
  description.
- **Story hints:** a picture of the rooms to visit, in order, with green spots and "you are here", and a guide line on
  the map. Step through the hint with its arrows; the green waypoints can be turned off for less direction.
- **LOG:** PROGRESS, RECAP (each chapter you've reached, retold up to where you are; later ones stay ?????), BESTIARY
  (every enemy you've fought, with its picture, numbers, drops and the boss tip for its fight) and STATS (fights,
  kills, damage, best turn, quickest win, longest fight, gold, level ups, rooms).
- **Shops:** item and Gear shop stock while you shop, with what you already own highlighted.
- **Cutscenes:** the Link screen dims during dialogue and story scenes, with fast forward always a tap away.
- **Save states:** four slots, each with a picture, from the pause menu, the launcher and the Link screen's SETTINGS.
  Plus quick save and load hotkeys, and CONTINUE.
- **Discs:** found by themselves, on the device or an SD card. Swap discs from the pause menu when the game asks.
- **Fast forward:** FF on the Link screen, FAST FORWARD in the pause menu, or a hotkey.
- **RetroAchievements (softcore):** log in with your RetroAchievements.org account; unlocks show as cards over the game.
  Off until you turn it on.
- **Minigame helpers:** for the RPS and Speed minigames, each shown only while its minigame is on (the Link screen's
  SETTINGS > MINIGAMES).
- **Mods:** add your own GameShark codes (MODS).

## What you need
- **Android 6.0 or newer**, 64-bit (arm64-v8a).
- **Two screens** for the full layout. Played on the Retroid Pocket Duo and the AYN Thor, and made for the Microsoft
  Surface Duo (spanned) or a second display. On one screen the Link screen slides in from the right (see Screens).
- **Your own *Xenogears* (USA) discs:** Disc 1 and Disc 2 as `.chd`, `.cue` with its `.bin`, `.pbp` or `.iso`.
  RetroAchievements knows the USA discs.
- **No BIOS file:** one is built in. Your own can be used (SETTINGS > SYSTEM > BIOS).

## Install
1. Download `Xenogears.Dual.0.64.apk` from the Assets of the latest release:
   <https://github.com/Nihilspire/Xenogears-Link/releases/latest>
2. Open it on the device. The first time, Android asks you to allow installs from the app you opened it with (your
   browser or file manager).
3. Start **Xenogears Dual** and allow it to read your storage. On the first start it looks for the discs itself, on the
   device and on every SD card. It reads each disc image's own number, so the file names don't matter. If it doesn't find
   them, choose **PICK DISCS** and pick each disc's file.
4. Choose **START GAME**. While the menu is up, the app copies the 3D maps' rooms from Disc 1 (about 122 MB, once).

**Updating:** install the new APK over the old one. Your saves stay.

The memory card and the save states are kept in the `Xenogears` folder on the device's storage (`saves`, `states`).

## Screens
SETTINGS > LINK. AUTO is the default.

| LINK | Main screen | Second screen |
|---|---|---|
| **AUTO** | With one screen, as SINGLE SCREEN. With a second display, or on a spanned Duo, as SECOND SCREEN | The Link screen, if there is one |
| **SECOND SCREEN** | The game | The Link screen (the Duo's other half, or a second display) |
| **SINGLE SCREEN** | The game, with the Link screen sliding in from the right over it: tap the arrow at the edge, use the Link panel hotkey, or LINK PANEL in the pause menu | Not used |
| **OFF** | The game alone | Not used |

**SWAP SCREENS** swaps the game and the Link screen: the two halves of a Duo, or the main screen and a second display.

## Controls
| Button | Does |
|---|---|
| D-pad | D-pad |
| Left stick | The left stick, or the d-pad with STICK MOVES D-PAD |
| Right stick | Turns the camera (with analog controls) |
| A, B, X, Y | Cross, Circle, Square, Triangle |
| L1, R1, L2, R2, L3, R3 | The PlayStation's buttons of the same names |
| Start, Select | Start, Select |
| Back, or Select + Start | Pause menu |

**Hotkeys:** quick save, quick load, fast forward and the Link panel, each on a button you choose (none until you set
them). Every button can be changed in SETTINGS > CONTROLLER BUTTONS: pick one, then press its new button. BACK TO
DEFAULTS puts the table above back. On a device without buttons, on-screen controls show (SETTINGS > CONTROLS > TOUCH
CONTROLS: AUTO, ON or OFF). The Link screen is used by touch.

## The Link screen
Tap a tab at the bottom to switch: **STATUS**, **EQUIP** (with EQUIP / ITEMS at its top), **MAP**, **LOG** and **FF**
(fast forward on or off). The top bar shows the chapter, play time and gold, plus WORLD MAP or BATTLE when you're in
one. The gear at the top right opens the Link screen's SETTINGS, where a lit switch is on:
- **SAVE STATES:** the four slots (Dual only).
- **GENERAL:** SIZE (NORMAL, LARGER, LARGEST), APP TOUR, RESET ALL.
- **BATTLE:** COUNTDOWN, BOSS CARDS, TURN ORDER, COMBO KEYS, LOCKED DEATHBLOWS, SHOP ADVISOR.
- **MAP:** TURN WITH CAMERA, ROOM ART, TREASURE, GIFTS, PLACES, ENEMIES, EXITS.
- **HINTS:** STORY HINT, GREEN SPOTS, GUIDE LINE, FOLLOW PATH.
- **MINIGAMES:** RPS HELPER, SPEED HELPER (Dual only).
- **EXPERIMENTAL:** 3D MAP, then EYE MODE, SMOOTH 3D and SKY IN EYE.

## Settings
- **LINK** and **SWAP SCREENS** (see Screens).
- **PICTURE:** WIDESCREEN, SCREEN LOOK, HIGH-RES 3D, SMOOTH PICTURE, INTEGER SCALING, BEZEL (your own bezels: PNGs with a
  see-through middle, in `Xenogears/bezels`).
- **CONTROLS:** CONTROLLER (DUALSHOCK), STICK MOVES D-PAD, STICK PUSH NEEDED, TOUCH CONTROLS, ON-SCREEN STICK, TOUCH
  OPACITY.
- **CONTROLLER BUTTONS:** all 16 PlayStation buttons and the four hotkeys.
- **MODS:** ANALOG CONTROLS (on) and its options, and your GameShark codes.
- **MEMORY CARD:** FORMAT, IMPORT CARD (`.srm`, `.mcr`, `.mcd`, `.gme`), EXPORT CARD. The old card is kept in
  `Xenogears/saves/backup`.
- **RETROACHIEVEMENTS:** ON or OFF (OFF at first), LOG IN or LOG OUT, ACHIEVEMENTS once the set is loaded.
- **SYSTEM:** SHOW LAUNCHER AT START, REMEMBER MY PLACE, BIOS, BUILT-IN BIOS ONLY, MUTE SOUND, MENU MUSIC, RECORD TITLE
  MUSIC, KEEP 3D MAPS.

## Saves
- **The memory card** (`Xenogears/saves/Xenogears.srm`) is shared by both discs. Save at save points as on a
  PlayStation.
- **CONTINUE** starts where you left off: the app saves your place when it goes to the background, and quietly every 5
  minutes while you play (SYSTEM > REMEMBER MY PLACE).
- **SAVE STATES:** four slots, each with a picture and the date. Tap SAVE or LOAD, then again to confirm. The same four
  are in the pause menu, the launcher and the Link screen's SETTINGS.
- **Quick save and load** (hotkeys) use a slot of their own.
- **Pause menu:** RESUME, LINK PANEL (in SINGLE SCREEN), SAVE STATES, ACHIEVEMENTS, FAST FORWARD, INSERT DISC, SETTINGS,
  RESET, QUIT TO TITLE.

## RetroAchievements
SETTINGS > RETROACHIEVEMENTS: turn it ON, then LOG IN with your RetroAchievements.org name and password.
- **Softcore only.** Save states, fast forward and mods all stay usable; hardcore isn't offered.
- **Your password** is typed into the app's own box and sent once to retroachievements.org. The app keeps only the
  login token it gets back. LOG OUT forgets it.
- **What's sent:** your user name, the game you play (found by the disc's fingerprint, not the disc) and each
  achievement you unlock. Nothing is sent while RETROACHIEVEMENTS is OFF.
- **ACHIEVEMENTS** (launcher, pause menu, the RETROACHIEVEMENTS page): the whole set with badges, what you have and
  when you got it, and how far along the counted ones are. Progress is saved with each save state.

## Xenogears Link (with RetroArch)
The Link screen as its own app, for playing in RetroArch: Android (`Xenogears.Link.2.0.0.29.apk`) or Windows
(`Xenogears.Link.2.0.0.29.Windows.zip`), both on release
[v2.0.0.29](https://github.com/Nihilspire/Xenogears-Link/releases/tag/v2.0.0.29).
1. Install **RetroArch Nightly** and turn on Network Commands.
2. Android: install the Link APK and start it once RetroArch is running; it reads the game over the network. Windows:
   unzip the folder and run `Xenogears Link.exe`. The FF button turns RetroArch's fast forward on and off.

**Coming from Link 2.0.0.27 or older on Android:** uninstall it first. From 2.0.0.28 Link is signed with a new key, so
Android won't install it over the old one. Uninstalling clears what Link saved on that phone (bestiary, journal, stats,
signed runs, settings).

Link builds its room maps and pictures on the device from your own disc. RetroAchievements is RetroArch's own there.
Link has no analog controls patch.

## Xenogears Dual 3DS (alpha)
The same emulator core on a New 3DS with Luma3DS: the game on the top screen and a version of the Link screen on the
bottom one. `Xenogears.Dual.3DS.0.4.9-alpha.zip` is on release v2.0.0.29 too. Copy its `3ds` and `cias` folders to the SD
card's root, put your discs in `/3ds/xenogears-dual/`, and start it from the Homebrew Launcher or install the `.cia`.
Sound needs the usual DSP firmware dump at `sdmc:/3ds/dspfirm.cdc`. When updating, copy the new `xenogears-link.pak`
too: each version needs its own.

## Known issues
- **Discs on an SD card** are new in 0.61. So far they've been tested on a PC with made-up cards, not with a real card in a
  device. If a disc isn't found or a card gives trouble, please report it.
- **IMPORT CARD without a BIOS file, rarely:** if another game's file on that card still holds the name of a deleted
  Xenogears save, the good save can't be loaded or saved over. With your own BIOS file it works.
- **Widescreen:** the title screen, the movies and rooms drawn as one still picture stay 4:3. Widescreen needs a game
  screen at least 3:2, so it isn't used on one half of a Duo.
- **The Link screen inside Dual** is used by touch only; the controller always goes to the game.
- **At 4:3**, the launcher's bottom line (version and core) is cut at both ends. The Pocket Duo and the Thor aren't
  4:3.

Found a problem? Message on Discord or put a note on GitHub.

## Source and licence
Xenogears Dual is built on the pcsx_rearmed core, which is free software under the GNU General Public License,
version 2. The source for this version is `Xenogears.Dual.0.64.source.zip`, beside the APK; its `README.md` says how
to build it. Xenogears Link's source is this repository (`app/`, `android/`, `windows/`, `tools/`; see Source
layout). `dual/` holds an older snapshot of Dual (0.25).

## Source layout
- `app/`: the companion page itself (`index.html` and its scripts in `www/`). The same page runs on Android (WebView) and Windows (Electron), and inside Xenogears Dual.
- `android/`: the Java wrapper (WebView, RetroArch UDP link, disc reading) and `build.sh`, which builds the APK without Gradle. Signing needs your own `keystore.jks` beside the script, with its password in `keystore.jks.pass` beside it or in `XG_KS_PASS`.
- `windows/`: the Electron wrapper and `build.sh` for the portable exe.
- `tools/`: Python scripts that read the game disc (room scripts, maps, sprites, shops, treasure, hints) and generate the data tables in `app/www`.
- `docs/RAM_map.md`: the full RAM map the app reads. `docs/save-editor.html` is the testing save editor, and `docs/Xenogears (USA) Link testing.cht` the RetroArch testing cheats (fast text, no encounters, party and Gear invincibility, fuel, level ups).

No game data is in this repository. Link builds the room maps and pictures on the device from your own copy of the disc (`discbuild.js`). The game's graphics, font and portraits (`img/`, `spr/`, `world/`, `font.js`) are also left out of the repository and come from the disc with the tools.

## Credits
- **Emulation:** pcsx_rearmed (GPL-2.0, <https://github.com/libretro/pcsx_rearmed>), with this project's widescreen
  additions.
- **RAM map:** this project's own work from the game's RAM and disc (`docs/RAM_map.md`).
- **RetroAchievements:** rcheevos (MIT, <https://github.com/RetroAchievements/rcheevos>); the achievement set and its
  pictures come from retroachievements.org. This app isn't affiliated with RetroAchievements.org.
- **3D map:** three.js (MIT).

*Xenogears* is a trademark of Square Enix. This project isn't affiliated with or endorsed by Square Enix or Sony.
