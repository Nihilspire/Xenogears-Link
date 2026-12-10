# Xenogears Link: notes for Claude Code

Jack's second-screen companion app for Xenogears (PS1, US disc 1). One page (`app/index.html` plus data files in `app/www/`)
runs in two wrappers:
- an Android WebView app (`android/`);
- a Windows Electron app (`windows/`).

Both read the game's RAM live, either from RetroArch's network commands (UDP 127.0.0.1:55355, `READ_CORE_MEMORY`, 256-byte pages)
or from XenogearsRecomp. Setup on a new machine: `docs/SETUP.md`. RAM addresses and how they were found: `docs/RAM_map.md`.
What changed in each build: `docs/Release notes 2.0.md`.

## The page is shared with Xenogears Dual
Xenogears Dual (`Desktop\Claude\Xenogears\xenogears-dual`: the game and this page in one Android app) runs these same files. Its
`app/assets/link` is a plain copy of `app/index.html` and `app/www/*`, made by its `app/link_sync.sh` from this repo's last commit.
- Dual's parts are in the page behind feature detection of Dual's bridge, so Link's apps never see them:
  - `DIRECT` (`Native.stateInfo`, save states): no start screen, SAVE STATES and MINIGAMES in SETTINGS, faster map polls, DEV from
    the Konami code, the story jump in DEV, its own tour wording;
  - `RAIL` and `PANEL` (Dual's single-screen layouts: `html.rail`, `html.panelonly`, `railDraw`; `#rail` / `#panel` on the URL
    shows them in a browser);
  - in `map3d.js`, `HOST.room3d` and `HOST.room3dReady` (Dual's first-boot copy of the 3D rooms).
- Don't give Link's Android or Windows bridge a `stateInfo`, `railOn`, `panelOn`, `room3d` or `room3dReady` method.
- Change the page here, never in Dual's copy; anything only Dual should do goes behind those flags. Dual's sync stops if its copy was edited.
- After a page change, check both: this repo's sweep and screenshots, and Dual's page tests (`tests/scripts/link_*_test.py`,
  `maps3d_test.py`; see Dual's CLAUDE.md).

## Builds
- Android: `cd android && ./build.sh 2.0.0.N`
  - Gives `android/Xenogears Link 2.0.0.N.apk`.
  - Signing key (from 2.0.0.28, Jack, 9 Dec 2026: "Make a new signing key and store it like DUAL's so i don't ahve to enter it in
    the terminal every time"): `Xenogears\Xenogears Link signing key 2.jks` (alias `xenogears-link`) and its password, one line, in
    `Xenogears\Xenogears Link signing key 2.jks.pass`. Both stay outside git (this repo is public on GitHub); link them in as
    `android/keystore.jks` and `android/keystore.jks.pass`. Never print the password or put it in a note.
  - 2.0.0.27 and older are signed with the first key (`Xenogears\Xenogears Link signing key.jks`, password typed by Jack, never
    written down). Android won't install a 2.0.0.28 or later over them: uninstall first, which loses Link's saved records on that device.
    Without a `.pass` file `build.sh` still takes the password from `XG_KS_PASS`.
- Windows: `windows/build.sh 2.0.0.N`
  - Gives `windows/dist/Xenogears Link 2.0.0.N (folder).zip`, the unpacked app zipped.
  - Hand Jack the folder zip, not the portable exe: Windows Defender flags the exe.
- Versions have four parts and keep rising (latest built: 2.0.0.28). Version code = A·1e6 + B·1e4 + C·100 + D (`build.sh` works it out).
- Every build:
  - add an entry to `docs/Release notes 2.0.md`;
  - commit with a clear message and push to `origin main` (github.com/Nihilspire/Xenogears-Link);
  - put the APK and the Windows zip in Jack's Xenogears folder, with a preview image of what changed when it's visible.
- "Move old builds to _to_delete.bat" in Jack's Xenogears folder lists every older version. When adding a version, add the previous
  one to its list and update the "newest one" and "Kept:" lines.

## Testing (before every build)
- The test page feeds a save state's 2 MB RAM to the app in headless Chromium:
  - `bash /home/claude/npc/mkt.sh` rebuilds it;
  - `cd /home/claude/npc && python3 sweep.py <part> 4` runs four parts in parallel over the 228 states in `/home/claude/npc/bins/st`;
  - `python3 /home/claude/scratch/swchk.py` sums up (expect `228 0`).
- Screenshots: `/home/claude/scratch/ui.py <outdir>/ [state]`, which takes the start screen, map and settings.
- Room viewer: `cd tools/room_viewer && node mkdata.js && python3 mk.py` builds `xenogears-room-viewer.html`. Jack's published copy is the
  claude.ai artifact "Xenogears Room Viewer"; he also keeps `Xenogears Room Viewer.html` in his folder.
- Nothing is "working" until Jack sees it in the live game. Mark new things "not yet seen live" in the release notes.

## Data files Jack edits
- **Hints:**
  - `app/www/hints.js` (HNOTE text, HPATH rooms and green spots per story step; a "?" in front means not yet checked in game;
    HWAY waypoints, step -> {room: [[x, z]...]}, points the guide line passes through in that room, in 2D and 3D);
  - `app/www/hsplit.js` (later parts of a hint, started by game switches, e.g. 114 Kislev sewers).
  - **Story Hint Editor** (`tools/hint_editor`, README there): the hints' text, pages, spots and waypoints, with each room drawn from the
    disc and Link's own line. Its export goes in with `import_hints.js`. Rebuild it (`node tools/hint_editor/mk.js`) after changing the
    data files, the route code in `index.html` (it copies `route2d`, the waypoint functions and `routeBest` .. `routeOut` from there),
    or `map3d.js` (its 3D view is Link's `map3d.js` and `three.min.js`, with `map3d_editor.js` added inside the editor's copy only).
- **Doors, treasure, marks:** `app/www/exits.js`, `treasure.js`, `marks.js`.
- **Door conditions (generated, not edited by hand):** `app/www/doorif.js`, the room scripts' tests on each door (story step,
  switches), so the guide line picks the version of a room the story is in (Nisan 93/474, Bledavik 102/103, Kislev 194/198...).
  `python3 tools/field/mkdoorif.py <WeltallMapText dump dir>` writes it from `exits.js`; run it again after doors are added or moved.
  The dumps are Weltall's room-script text (on Jack's PC in WSL: `~/xgtmp/weltall_dump/all`). A door with no entry is always open.
- **Importers:**
  - `tools/app/import_exits.js <viewer exit edits.json>`;
  - `tools/app/import_hints.js <hint edits.json>` (from the Story Hint Editor or the room viewer; `--dry` shows the changes);
  - `tools/sheets/import_edit_sheet.py <story hints edit sheet.xlsx>`; `tools/sheets/mk_edit_sheet.py` makes the sheet.
- After importing, rebuild the room viewer and refresh its derived data:
  - `node tools/app/exit_check.js` (arrival spots, door pairs);
  - the spot check (`/home/claude/scratch/spotcheck.py`), copying its output to `tools/room_viewer/data/spotcheck.json`.

## Disc and script tools
- `/home/claude/xg/fld` is the field-script toolkit (dialogue, story-step tests, who sets what, actor positions). Start with `hintkit.py`.
- `tools/disc` holds the disc readers.
- They need `XG_DISC=<path to Xenogears disc 1 .bin>`.
- Several scripts still have the cloud workspace's absolute paths (`/home/claude/...`, `/tmp/claude-0/...`); see `docs/SETUP.md`.

## Open items (23 Oct 2026)
- Android "not responding" when used with XenogearsRecomp during the first Lahan Gear fight:
  - 2.0.0.18+ records a freeze report;
  - still waiting on a photo of the "THE APP FROZE LAST TIME" card or a save state.
- 2.0.0.23 (9 Nov) shipped hint 114's sewer order, the tour wording, the page shared with Xenogears Dual, the way-out guide line and
  15 doors, the battle text wrap, THE END's timestamped signature and the new cutscene dimming. Not yet seen live.
- Building on Jack's PC (WSL): build from a copy of the working `app/` with any file Jack left uncommitted swapped for its committed
  version. The built files (`font.js`, `bundled.js`, `img/`, `maps/`, `plan/`, `spr/`, `world/`) aren't in git and aren't in this PC's
  clone either: take them from Xenogears Dual's `app/assets/link` (byte-identical to what 2.0.0.22 shipped). Without them the build
  still succeeds but ships no font or maps (2.0.0.23's first try: a 0.5 MB APK); check `app/www` has about 1750 files. The keystore is
  `Xenogears\Xenogears Link signing key 2.jks` with its `.pass` file (see Builds).
- The start screen says "USE RETROARCH NIGHTLY". Stable works too, but its Network Commands setting doesn't stick on restart for
  Jack, so Nightly stays the advice.
- 34 hint page breaks with no way through doors. Run the gap check in `docs/SETUP.md` to list them.
  - From 25 Oct the room viewer's Check list has them as two lists, worked out live from the doors as edited: "Route: world-map
    ways out with no place" (25 rooms, Lahan among them) and "Route: hint pages with no way through doors" (32: 17 no door,
    9 only through a one-way door, 6 no world-map way out with a place). Add door puts the door where the game lands the party
    coming from that room (ARR). Same rules as Xenogears Dual's `tests/scripts/route_audit.py`; `tools/room_viewer/test_route_lists.py`
    checks the lists headless with a disc.
  - Real missing doors in rooms: 134, 199, 262, 297, 319, 312, Babel 411/408, Shevat 423/449/450/445, 504, 537, 529.
  - The rest are world-map/ship links or cutscene rooms.

## Working with Jack
- Keep messages plain and short. Jack reads on his phone as often as at the desk.
- Name and messages come from the game's own data, never from memory; say when something is a guess.
- When he asks to remove a feature, keep its data and tools in files.
