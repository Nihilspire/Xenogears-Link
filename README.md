# Xenogears Dual 0.64

*Xenogears* (PlayStation, USA) on two screens: the game on the main screen, and a companion page (the Link screen) on the
other. The Link screen shows a live map of the room you're in with its treasure and exits, every enemy's HP, drops and
weaknesses, your deathblows, what a shop's stock would add, the party's stats and gear, and where the story goes next, if you
want to know. Made for dual-screen handhelds first, but it works on a single screen too: there Link slides in over the game.

It's one application: the PlayStation emulator core pcsx_rearmed with the Link screen built in. Xenogears Link, the same screen
as its own app, runs beside RetroArch on Android or Windows.

![Xenogears Dual, for Xenogears on PlayStation. A mod by Nihilspire](social-preview.png)

## AI assisted?
- Feel free to skip if you feel strongly about the topic. Initial RAM mapping and code was done with assistance of
  Claude's `Opus 5.5` and `Opus 5.6` models. Code is open source so feel free to human it up if you want to.

An unofficial fan project for Android. You need your own copy of the game: the discs don't come with the app.

## Design Philosophy
The goal of these projects is to take the most common complaints of a game and see if they can be mitigated through more information. Old reviews, internet forums, and videos are researched beforehand to see where extra information can help. We want something that feels less like it's tacked on and more like the actual game's systems expanded.

## What it does
**The game's picture**
- **Widescreen (WIDESCREEN):** the field, the world map and battles drawn at 16:9, with more of the world at each side and
  nothing stretched. Text, menus and the HUD keep their shape. Off by default.

  <!-- GIF 01 goes here: 01 Widescreen with Proper Rendering.gif -->

- **Screen looks (SCREEN LOOK):** LCD GRID, CRT CURVED or CRT FLAT over the game, the Link screen and the menus. Off by default.

**Finding your way**
- **Waypoints (GREEN SPOTS, GUIDE LINE):** a green spot on the map marks where the story goes next, and a line leads there. It
  keeps to your floor and takes the stairs, lifts and ladders. Turn either one off for less direction.

  <!-- GIF 02 goes here: 02 Waypoints to Your Next Goal.gif -->

- **Story hints (STORY HINT):** a few words on what to do next, with a picture of the rooms to visit, in order, and "you are
  here". The hint moves on to its next page as you go, or step through it with its arrows.

  <!-- GIF 03 goes here: 03 Story Hints That Keep Up.gif -->

- **Live maps in 2D and 3D (MAP):** each room drawn from the game's own 3D geometry, with the walkable area outlined. It turns
  with the camera or stays fixed, and follows you from floor to floor. A 3D map with an EYE view shows the room's people as
  their own sprites (Experimental, off by default).

  <!-- GIF 04 goes here: 04 Live Maps in 2D and 3D.gif -->

- **Where each door leads (EXITS):** tap a door on the map for its name and the line to it. An arrow marks the way you came in.

  <!-- GIF 05 goes here: 05 Tap a Door to Find the Way.gif -->

- **Treasure you could miss (TREASURE, GIFTS):** chests and gifts are marked, and greyed out once you have them, with an
  "x / y found" count. The list says what's left in the room, and when something can be missed for good.

  <!-- GIF 06 goes here: 06 Treasure You Could Miss.gif -->

- **Shops, memory cubes and enemies (PLACES, ENEMIES):** the ones in the room, listed beside the map.

**In a fight**
- **Every enemy's HP and drops:** enemies by name with HP bars, beside the party's HP, EP or Gear fuel and a turn-order
  timeline. Tap an enemy for its EXP, gold and drops, element weaknesses, status immunities and status effects.

  <!-- GIF 07 goes here: 07 Every Enemy's HP and Drops.gif -->

- **Boss tips (BOSS CARDS):** tap a boss for how to beat it.

  <!-- GIF 08 goes here: 08 Boss Tips at a Tap.gif -->

- **Deathblows (COMBO KEYS):** each one with its buttons and AP, and your progress toward the ones you're still learning.

  <!-- GIF 09 goes here: 09 Deathblows in the Fight.gif -->

- **Gear deathblows (LOCKED DEATHBLOWS):** in a Gear fight, tap one to see what opens it: a deathblow on foot, a DeathBlower
  part or a character level. Attack levels and infinity moves are listed too. LOCKED DEATHBLOWS adds the ones you don't have
  yet; it's off at first.

  <!-- GIF 10 goes here: 10 How to Unlock Gear Deathblows.gif -->

- **Random encounters (COUNTDOWN):** a bar warns before the next one, in rooms and on the world map.

**The party and shops**
- **What is worth buying (SHOP ADVISOR):** a shop's stock on the Link screen while you shop, with what each piece would add over
  what the party has on, and what you already own.

  <!-- GIF 11 goes here: 11 Know What Is Worth Buying.gif -->

- **The party (STATUS, EQUIP):** HP, EP, level, experience to the next level and stats, with portraits. Each pilot's equipment
  and their Gear's frame, engine, armor, parts, HP and fuel. ITEMS lists the inventory; tap an item for its description.

**Anywhere**
- **One screen:** the game fills the screen, and Link slides in over it when you tap the arrow at the right edge or press the
  hotkey you chose.

  <!-- GIF 12 goes here: 12 One Screen Link Slides In.gif -->

- **End card (THE END):** at the ending, a card shows your play time, treasure, bestiary, deathblows and party, with a field to
  sign with a finger. Signed cards are kept in SIGNED RUNS.

  <!-- GIF 13 goes here: 13 Sign Your Ending.gif -->

- **Your journey (LOG):** PROGRESS, RECAP (each chapter you've reached, retold up to where you are; later ones stay ?????),
  BESTIARY (every enemy you've fought, with its picture, numbers, drops and the boss tip for its fight) and STATS (fights,
  kills, damage, best turn, quickest win, longest fight, gold, level ups, rooms).
- **Analog controls (ANALOG CONTROLS, on by default):** the game takes the DualShock's sticks; the right stick turns the camera.
  On the touch screen, drag on the picture to turn the camera and double-tap it to reset it.
- **Cutscenes:** the Link screen dims during dialogue and story scenes, with fast forward always a tap away.
- **Fast forward:** FF on the Link screen, FAST FORWARD in the pause menu, or a hotkey.
- **Save states:** four slots, each with a picture, plus quick save and load hotkeys, and CONTINUE.
- **Discs:** found by themselves, on the device or an SD card. Swap discs from the pause menu when the game asks.
- **RetroAchievements (softcore):** unlocks show as cards over the game. Off until you turn it on.
- **Minigame helpers (RPS HELPER, SPEED HELPER):** each shows only while its minigame is on.
- **Mods:** add your own GameShark codes (MODS).
- **App tour:** a few cards show you round the Link screen the first time. APP TOUR shows them again.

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

**Updating:** install the new APK over the old one. Your saves stay. What's new in each version is on the
[releases page](https://github.com/Nihilspire/Xenogears-Link/releases).

**Uninstalling** leaves the `Xenogears` folder on the device's storage, with your memory card and save states. The Link screen's
own records (bestiary, stats, signed runs) and your settings go with the app. If you never allowed it to use your storage, the
memory card and save states are inside the app and go too.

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
one. Tap the chapter for the story hint. The gear at the top right opens the Link screen's SETTINGS, where a lit switch is on:
- **SAVE STATES:** the four slots (Dual only).
- **GENERAL:** SIZE (NORMAL, LARGER, LARGEST), APP TOUR, RESET ALL, and SIGNED RUNS once you've signed one (the last 20).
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
- **SAVE STATES:** four slots, each with a picture and the date, kept in `Xenogears/states`. Tap SAVE or LOAD, then again to
  confirm. The same four are in the pause menu, the launcher and the Link screen's SETTINGS.
- **Quick save and load** (hotkeys) use a slot of their own.
- **Pause menu:** RESUME, LINK PANEL (in SINGLE SCREEN), SAVE STATES, ACHIEVEMENTS, FAST FORWARD, INSERT DISC, SETTINGS,
  RESET, QUIT TO TITLE.

## RetroAchievements
SETTINGS > RETROACHIEVEMENTS: turn it ON, then LOG IN with your RetroAchievements.org name and password.
- **Softcore only.** Save states, fast forward and mods all stay usable; hardcore isn't offered.
- **Your password** is typed into the app's own box and sent once to retroachievements.org. The app keeps only the
  login token it gets back. LOG OUT forgets it.
- **ACHIEVEMENTS** (launcher, pause menu, the RETROACHIEVEMENTS page): the whole set with badges, what you have and
  when you got it, and how far along the counted ones are. Progress is saved with each save state.

## What the app touches
- **Your game:** the Link screen reads the running game's memory. What changes the game is in your hands: ANALOG CONTROLS (on at
  first), WIDESCREEN and your own GameShark codes. Your disc files are only read.
- **Your storage:** the `Xenogears` folder holds the memory card, the save states and your bezels. The rooms for the 3D maps and
  the menu music, both made from your Disc 1, are kept inside the app.
- **Internet:** only for RetroAchievements, and nothing is sent while it's OFF. With it on, retroachievements.org gets your user
  name, the game you play (found by the disc's fingerprint, not the disc) and each achievement you unlock.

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

## Not tested
- **Discs on an SD card** are new in 0.61. So far they've been tested on a PC with made-up cards, not with a real card in a
  device. If a disc isn't found or a card gives trouble, please report it.
- **The newest story hints and the Gear deathblow list** were checked on a PC, in the running game and against saved games. They
  haven't been played from start to end on a handheld.

## Known issues
- **IMPORT CARD without a BIOS file, rarely:** if another game's file on that card still holds the name of a deleted
  Xenogears save, the good save can't be loaded or saved over. With your own BIOS file it works.
- **Widescreen:** the title screen, the movies and rooms drawn as one still picture stay 4:3. Widescreen needs a game
  screen at least 3:2, so it isn't used on one half of a Duo.
- **The Link screen inside Dual** is used by touch only; the controller always goes to the game.
- **At 4:3**, the launcher's bottom line (version and core) is cut at both ends. The Pocket Duo and the Thor aren't
  4:3.

Found a problem? Message me on [Discord](https://discord.com/users/195702334087626752) or put a note on the github, with your
device, its Android version and what you were doing.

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
