# Xenogears Link 2.0 (18 Oct 2026)

A second screen for Xenogears (PS1): it reads the game from RetroArch (Android, Windows) or XenogearsRecomp while you play.

## New since 1.99
- **Start screen**: what each part of the app does, and every main switch, including the new ones.
- **Journal tab** (LOG on 4:3 screens): story progress with a chapter log (play time and level when each chapter began), and a bestiary of every enemy fought.
- **Boss cards**: pop up at boss fights with HP, rewards, drops and a short tip (80 tips, picked by story step for repeat bosses).
- **Shop advisor**: each piece of gear in a shop shows what it adds over what the party has on.
- **Guide line**: a green line to the next hint spot or the door that leads there, on the 2D map as well as the 3D map; ends on the floor.
- **THE END** summary screen at the credits; movie mode.
- **Enemy list**: the real "not drawn yet" rule (helpers called in mid-fight wait until they appear), enemies keep their names when they change mid-fight (Rankar Dragon).
- **Story hints**: the hint sheet, gone over by hand (62 steps), the hint pop-up keeps the last page read, step 38/39 workshop page, step 219 room.
- **Maps**: doors, chests, gifts, saves and shops at their floor height in 3D; six more entrances; 73 room names added or corrected.
- **3D map and EYE (experimental)**: smooth camera, sky and backdrops, lighter route line on the handheld.

## 2.0.0.2

- **Follow the path** (SETTINGS > HINTS, on by default): the story hint moves to its next page by itself, so the guide line points on to the next room without opening the hint.
  - A page with no green spot is done when you walk into its room.
  - A page with a spot is done after a talk or scene near the spot, or when you have been at the spot and leave the room.
  - Walking into a room that one of the next three pages names jumps straight to that page.
  - A page picked by hand is kept until you change room.
- The top bar flashes HINT 3/7 for a moment when the page moves.
- The room map has a small < 3/7 > in the corner to change the page without opening the hint.

## 2.0.0.3

- **Missables on the map.** 58 pickups that can be lost for good are marked: an orange ring on the map while not yet taken, the name in orange in the treasure list, and a LOST: line saying when it goes (for example "Leaving Lahan").
- New pickups the treasure list did not have: Midori's Ring (Outside Citan's house), the Spider (Mountain Path) and the Shevat secret room (Power Crisis, Yamato Belt and 12 more).

## 2.0.0.4

- **Room log** (SETTINGS > DEV OPTIONS, was the Windows exit log): like the PC recomp's room exporter, every room change records where you left the old room and where you arrived in the new one, with height and floor layer.
  - Windows writes Documents\Xenogears Link\Exit log\exit log.jsonl (FOLDER opens it).
  - Android writes Android/data/com.dualscreen.xenogears/files/Room log/room log.jsonl; SHARE sends it.
  - VIEW checks the last 14 against the app's door data: OUT = distance from where you left to the door, IN = distance from where you arrived to the door back. Green is close, orange is a bit off, red (or NONE) means the door data is wrong or missing.

## 2.0.0.5

- **RPS helper** (SETTINGS > DEV OPTIONS, off by default): while you talk to the rock-paper-scissors man in Lahan, the screen shows his hand (rolled just before the hand menu opens) and the pick that beats it, your wins in a row out of 5, and when the badge is ready. If the winning pick would be the same hand four times running (a forced loss in his script) it tells you to draw instead.

## 2.0.0.6

- **Speed helper** (SETTINGS > DEV OPTIONS, off by default): during a game of Speed (Kanna in the Snowfield hideout, or the Thames players) the screen shows the two pile cards, your hand with the cards that can be played now lit and marked L or R, your next 6 cards and how many are left, the same for your opponent, and against Kanna your wins in a row out of 5 (five gives the Elly Jr. Doll).

## 2.0.0.7

- **Walk-away talk keeps the screen.** Only text shown while the game has locked you (cutscenes and story talks) switches the app to its quiet title screen. Ordinary chatter you can walk away from (townsfolk, shopkeepers) now leaves the map and tabs up.

## 2.0.0.8

- **Disc 1 and THE END screens redone.** The logo with the play time and gold (THE END splits the time by disc), a tile each for treasure, missables, bestiary and deathblows with counts, bars and percentages, and the party as portrait cards with levels. Disc 1 counts cover disc 1 rooms only. The screens now scroll, work in portrait, and Citan is no longer listed twice on the disc 1 screen.

## 2.0.0.9

- **15 hidden pickups now have a spot on the map**, among them the 120 G "secret stash" outside Citan's house, the Thames Speed prizes and the Shevat rocks. These are invisible objects that the game places with a command the treasure scan did not read before; they also get their floor height for the 3D map.

## 2.0.0.10

- **App tour.** The first time the app links to the game it walks you round the screen in ten short cards (chapter name and hints, play time, settings, each tab, FF, and what happens in fights and cutscenes), framing each part in gold. Replay it from SETTINGS > GENERAL > APP TOUR.
- **Welcome back.** When you link again after 8 hours or more, one card shows how long you were away, the chapter, where you are, play time, your party and the next hint, with SHOW THE HINT.

## 2.0.0.11

- **Boss cards only open when tapped.** The boss's row shows TIP; tap any enemy for its card (HP, tip, rewards, drops).
- Brigandier (Bart's first fight): tip "Just hit him."
- Brigandier's picture fixed (two long hanging cables shrank the gear to a sliver); Marlute's picture is drawn from above (it is a flat model and showed as a line).

## 2.0.0.12

- **The tour and welcome-back card wait for play.** They used to open as soon as the app linked, which could be the title screen or a dimmed cutscene. Now they wait until you are free to walk on the map or world map (no talk, cutscene, battle, shop or menu) for 3 seconds.
- Hint step 57 (Bart's Hideout): follow Maison, visit the planning room, then talk to Bart at the dock, with a spot in each of the three rooms.

## 2.0.0.14 (polish)

- **Smoother screens.** The main area fades in when the screen changes (map, fight, cutscene, tab). In fights, HP bars leave a pale trail where they were after a hit, which slides down after a moment.
- **Font: < > [ ] =** added, so tab brackets like [PROGRESS] and arrows show; the comma has a tail now, so it no longer looks like a full stop.
- **Commas in big numbers:** gold, prices, EXP and rewards (1,501,802 G).
- **No link help.** If the game does not answer at start, or the link drops for more than 3 seconds, a card lists what to check (game running, Network Commands, port; recomp Link on) with SETTINGS and TRY NOW.
- **Settings tidied.** Each group folds when you tap its heading. GENERAL has RESET TO DEFAULTS (keeps the link, journal and bestiary). DEVELOPER is hidden until DEV OPTIONS is on: tap the version line at the bottom five times.
- **Empty screens** (no party, no items, a shop without a list, no deathblows yet, a fight still loading, the Battle Arena waiting) show an icon and a line on what fills them.
- **Android:** a round launcher icon (Fei on the menu blue), and the title logo while the app starts instead of a black screen.

## 2.0.0.15

- **Guide line fix: a tapped door no longer follows you into the next room.** The app remembered a tapped door by its place in the room's list, so in the next room the line went to whichever door had that place (in Lahan it pointed at the RPS Maniac's house instead of the Mountain Path). A tapped door now only counts in the room it was tapped in.
- **Lahan to the Mountain Path:** Lahan (rooms 1 and 2) had no door to the Mountain Path in the data, so the line had nowhere to go for "Climb the Mountain Path" and "Head back down". Added at the spot where you arrive from the path.

## 2.0.0.16

- **Edits made in the room viewer imported (21 Oct).** 19 hint steps: new or moved spots (Mountain Path page for Citan's yard, the forest, the Dazil workshop/bar/rental shop, the sinking ship and crane, the cave sensors and Bal, the excavation exit, the docks, the mechanic, the tournament, the mountain top, Goliath Factory pages), a world-map spot for step 27, and text for steps 56 and 84. Doors in 21 rooms: the Aveh transport, the Stalactite Cave, Bart's hideout, Nisan, Bledavik streets, outskirts and the rooms off them, Fatima Castle and the bottom of the mountain. Two chest spots (rooms 58 and 65).
- Step 58 (mechanic) uses the spot set in the room viewer.

## 2.0.0.17

- **3D map froze in rooms 164 and 165** (Gebler airship corridor, Elly's room). One of their sprite sheets is stored in a different layout; the app read its picture count as about 3.7 billion and kept looping. Bad counts are now skipped (the room viewer had the same freeze and the same fix).

## 2.0.0.18

- **Freeze report (Android).** The page tells the app which part it is working on as it draws (battle, enemy names, map, 3D map, route, hint follow...). If the page stops for 4 seconds, the app keeps that part; on the next start a card says "THE APP FROZE LAST TIME" and where. For tracking the "isn't responding" seen in the first Lahan fight with the recomp (2.0.0.17).
- Guards: the guide line's path search (2D and 3D) gives up instead of looping when its chain is broken, and the link stops draining old replies after 500 (in case something keeps sending).

## 2.0.0.19

- **H&S Badge (Bledavik) fixed.** It was tied to flag 130 bit 4, which the well key talk sets, and its spot was where the hide-and-seek kid stands after he has quit. It now counts as taken when the kid's counter (script variable 0xBE) reaches 5, the moment he hands it over, and the spot is where you find him the fifth time, (1040, -1430). Pickups can now use a counter as well as a single bit.

## 2.0.0.20 (cleanup and streamlining)
- **Start screen**: the long switch list is gone; a short line points to SETTINGS instead.
- **Settings**: one look for every switch (lit = on, tap to change), grouped under GENERAL, BATTLE, MAP, HINTS and EXPERIMENTAL; no more ON/OFF labels.
- **Map tab**: the 3D and EYE buttons sit in a column on the right; the treasure legend is one row; the room header no longer repeats the area name.
- **Code**: removed the old dialogue scanner and teach mode, unused styles and dead helpers. Packets after a link restart are ignored.

## 2.0.0.21
- **Kislev sewers hint**: the sewer part of hint 114 now walks the whole trail instead of pointing at Sewers 1 only: the writing in blood (Sewer Entrance), Gramps (Sewers 1), the broken rat-sweeper robot with the Sewer Keys (Sewers 2), the sewage plant door by the east waterfall and the bell inside, then the drain at the north end of Sewers 1 where the bell brings out Redrum. Spots are taken from the room scripts (the actors that start each scene).
- **Room viewer**: hint route, door pairs, area map, undo and redo (see the viewer).

## 2.0.0.22
- **Rooms in separate parts**: in a room made of parts that do not join (340 Refugee Rooms, 341 Clergy Rooms, the Ethos stairwells, Latina's Bar, the Battle Arena reception and about 20 more), the map fits the part the party is in instead of the whole room. A part only counts when it stands clear of the others and is more than a small ledge, so ordinary rooms with a roof or ledge piece are unchanged. The 3D map fits the same way.
- **Doors**: edits for the Goliath Factory (260, 261, 264, 268), the Yggdrasil Gun Hall (282) and Samson's Pod (522).

## 2.0.0.23 (9 Nov 2026)
- **3D map: a disc it can't read no longer freezes the app.** With 3D on, a Disc 1 image the 3D map can't read (a .cue or .m3u
  instead of the .bin or .chd behind it, Disc 2, a .pbp) made the map start reading again straight after every error, so the page
  froze with no message. The error now stays on the map until you change room, or turn 3D off and on to try again. Found in Xenogears
  Dual 0.26.
- **Map messages wrap** onto more lines instead of running past the map's edge.
- **One page for Link and Xenogears Dual.** Dual's parts (save states, its single-screen layouts and so on) are now in this page,
  off unless the page runs inside Dual, so fixes reach both. Nothing else changes in Link.
- **Guide line: the way out through other rooms.** When the next place is across the world map and the room you're in has no way
  out to it, the line now points to the door towards the nearest room that has one, instead of drawing nothing: Dazil's rental shop,
  Nisan's inn, rental house and secret dock, Nortune's A Block, Ethos HQ, Fort Jasper's Omnigear Bay and the Yggdrasil. It only
  does this when the next place connects to the world map, so a scene or a lift Link has no door for doesn't send you outside.
  Found by Xenogears Dual's hint sweep.
- **Doors**: 15 the game has but the map lacked, placed where the game puts the party coming back through them, with their floor
  heights: the Fatima Castle lift (167), the Battle Arena hangar (223), the Yggdrasil gear hangar (293), the Thames screw lift
  (317, three floors), the orphanage and Ethos transport exteriors to the Yggdrasil (326, 333), the Shevat emergency shaft (444),
  Sargasso's treasure room (504), outside Etrenank and Solaris (529, 537), the Goliath Factory passage (262) and Babel Tower's tram
  control room (410). Hint lines there now lead somewhere. Worth a look in the room viewer. Left out: the Shevat palace lift shaft
  (472) back to the exterior. It made the palace rooms point back outside at step 178 instead of on to the throne room, because
  the line aims for the hint's first room it can reach.
- **Battle screen text that ran out of its box.** "Enemies show here in a moment" and the NO DEATHBLOWS YET advice were cut into
  36-letter lines, wider than the battle screen's boxes, so they ran past both edges: the enemies box in every layout, the
  deathblows box in Xenogears Dual's single-screen panel. The text now wraps to its box, and where a box is short its icon gets
  smaller. The other "nothing here yet" cards look as before. Found in Xenogears Dual's 4:3 panel.
- **THE END: SIGN YOUR NAME**, as on the other Dual apps' end reports. Under the party, a box to sign in with a finger, with CLEAR, CLOSE and
  SAVE. The card's numbers are taken as the ending begins, so they stay put through the credits, and the signature survives the
  card being redrawn and the screen turning. Once you start signing, the card stays after the ending too, until CLOSE. SAVE needs a
  signature and keeps the run (date, play time, numbers, party, signature), the last 20, under SIGNED RUNS in settings. Tried on the
  Link screens of the Surface Duo (both ways round), the AYN Thor's lower screen and the Retroid Pocket Duo's lower screen, with the
  game's real ending and touch input, in a browser.
- **THE END: the signature is timestamped.** The device's date and time, to the second, sit between SIGN YOUR NAME and the box and
  tick until SAVE, then stop at the moment saved (green). The saved run keeps that timestamp, and the saved signature picture has it
  written under the name, so it goes wherever the picture goes. SIGNED RUNS lists runs by it.
- **Cutscenes dim more reliably.** The screen used to dim only when a scene locked the menu, and some mid-game scenes don't: they take
  the party another way (59 rooms do it only that way), or have nobody to walk at all (a memory, a view of somewhere else). Now it also
  dims when the game's player lock is on with the camera on the scene's paths or a text box up, and when the party leader isn't on the
  map while the camera isn't following. Walk-away talk, door walks and walkable rooms with a fixed camera still keep the party screen.
  A scene now has to be over for half a second before the party screen comes back, so a scene told in pieces no longer flashes it
  between parts. Found with the Weltall port's own cutscene test and checked against 497 RAM dumps; the scene and talk cases are in
  Dual's `link_cut_test.py`.
- **Hint 114 (Kislev sewers)**: the sewer part is in the walkthrough's order.
- **App tour wording tidied**: CHAPTER, SETTINGS, STATUS and JOURNAL cards; BY ITSELF is now ON ITS OWN.
- Checked before the build: Xenogears Dual's `link_compare.py` drew the 228 saved states in Link's own hosts and Dual's, the same as
  before with no page errors; THE END and cutscene tests pass.
- Not yet seen live.

## 2.0.0.24 (14 Nov 2026)

- **Guide line follows the doors the game keeps open** (694e516). Places with two versions of a room by story step (Nisan, Bledavik,
  Kislev and others) have a door to each at the same spot; the line now takes the version the room scripts use, and avoids ways they
  keep shut (`doorif.js`, from `tools/field/mkdoorif.py`).
- **Fixes found by checking a strategy guide against the disc** (14 Nov 2026):
  - **Weapon drops show in battle.** The drop's bag 0 is weapons; Link skipped it. Abandon's B&J M10A and M10S Ammo and two Dragons'
    swords (Mumyo Sword, Death Adder) now show.
  - **Z Charger has a name.** The game's gear part table holds one entry past its count; the Lighthouse subway chest (room 397) gives it.
  - **Yamoto Sword on Duneman Isle** (room 52, the sword in the skeleton) is on the map and in the treasure lists. The treasure scan
    found the give without its flag (`var[180]` bit 2); `tools/field/mktre.py` now adds it.
  - **Hint 280** says to choose Release lock at the panel beside Address A after the four codes; without it the relic stays locked.
- **Guide line waypoints.** A hint can give the line points to pass through in a room (`HWAY` in `hints.js`), on the flat map and the 3D
  one: the line heads for each in turn until the party is within 100 units of it, then goes on to the door or spot. They mend lines the
  floor route can't find (separate floor pieces, lifts, walkways). None are set yet: they come from the new Story Hint Editor.
- **Story Hint Editor** (`tools/hint_editor`): a page for editing the hints' text, pages, green spots and waypoints, with each room drawn
  from the player's disc and the guide line drawn by Link's own code. Its export goes in with `tools/app/import_hints.js`.
- Checked before the build: Xenogears Dual's `link_compare.py` drew the 228 saved states in Link's own hosts and Dual's (run in batches):
  the door conditions change three states as the scripts say (Krelian's Lab 560 and 571, Guard's Tower 512); the guide fixes and the
  waypoint code change none, with no page errors. Waypoints were checked on 11 saved states (flat map) and 4 rooms (3D route).
- Not yet seen live.

## 2.0.0.25 (17 Nov 2026)

- **A boss that changes form shows once.** In the desert Gear fight the Gigafoot showed twice on the battle screen, in the timeline and in
  the rewards (seen on a Retroid, 15 Nov). The fight's line-up puts the Gigafoot's second record in a slot flagged "not on the field at the
  start"; the game fights in the first slot alone and copies each form's numbers into it, and the other slot stays a full-HP copy all
  fight. A flagged slot that holds a different record of the same name as another enemy in the line-up is now left off. Across every
  room line-up on the disc that is only the Gigafoot (both of its line-ups); flagged copies of the same record (the Lahan Mushas, which
  come in later) stay listed. Checked with the RAM of the device's save states, before and after the form change (Dual's
  `link_form_test.py`).
- **Bestiary fixes** (JOURNAL > BESTIARY, 17 Nov):
  - **Id is listed.** A test for names under three letters, meant for junk names, left him out; those junk names all start in lower
    case, which the list already skips. 186 enemies now.
  - **No more mixed cards.** One entry per name, and some names are several enemies (three Hobgobs, two Sand Sharks, the Gigafoot's two
    forms: 33 names). The card kept the highest HP but the EXP, gold and drops of the latest fight, so it could show HP 60 with 2 EXP. It
    now keeps the strongest one met, with all its numbers from that fight, and a stronger form later in the same fight takes over (the
    Gigafoot's 500 HP tank after its 440 HP walker). Entries saved before this are put right from the disc's records where that's
    certain; EXP or gold boosted by the recomp's switches is left as it is.
  - **Drop chances as the game rolls them.** From the decomp (battle-result overlay 0x801E42C4): the first drop if a roll of 0-99 is
    under its chance, else the second, never both. So a chance shows as at most 100% (the Wyrm's Eyeball said 242%), and a second drop
    after a sure first one is left out (the Wyrm's Gold Bullion, Hecht's EP Drive). Same on the battle screen's enemy card.
  - **The card's boss tip** is the one for the fight on the card (its story step), not for where the story is now.
  - Checked with Dual's `link_best_test.py` (16 checks: the Gigafoot's RAM from the device and saved entries) and in the recomp's PC
    Link window, fed the same RAM; `link_compare.py` shows no change on any of the 228 saved states in the four hosts.
  - Not yet seen live.
- Checked before the build: Xenogears Dual's `link_compare.py`, 2.0.0.24 (5b81acb) against this build, drew the 228 saved states the
  same in Link's own hosts and Dual's (run in six batches), with no page errors.
- Not yet seen live.

## 2.0.0.26 (26 Nov 2026)

Brings Link's own apps up to Xenogears Dual's page (Link 9253e67): LOG > STATS, ITEMS inside EQUIP, the Disc 2 hints and doors, the shop
prices and card numbers back, and RESET ALL clearing what the app has recorded.

- Built from a clean copy of 9253e67 (an uncommitted `treasure.js` stays out), with the built files (font, maps, art) from Xenogears Dual:
  1752 page files, the same set as 2.0.0.25. Android: the same signing key as 2.0.0.25, versionCode 2000026. The APK's and the Windows
  zip's page files are the same, and match 9253e67 apart from the version line. Not yet tried on a device or PC.
- Checked before the build: Xenogears Dual's `link_compare.py`, 3f899ef (Dual 0.43's page) against 9253e67, run in six batches of 38: all
  228 saved states the same in the four hosts, with no page errors. Each step since 2.0.0.25 was compared when it was made (see each
  entry above).
- **LOG > STATS** (18 Nov): fights, kills and other counts. The game itself keeps no
  count of fights, kills or rooms (only play time, gold, levels and attack points), so Link counts them while it's linked and keeps
  them on the device, like the log and the bestiary. A third tab beside PROGRESS and BESTIARY:
  - fights, and of those: won, bosses beaten, in gears, party down;
  - enemies defeated, damage dealt and taken, the best turn (the most damage the enemies took in one party member's turn, and who),
    quickest win and longest fight (real time, only for fights Link saw from the start);
  - the five enemies defeated most, and final blows by character;
  - gold found and spent, level ups, rooms entered, rooms seen, time linked, and the date counting began.
  - A save or state loaded, or a new game, is not counted: the play time going back, or jumping ahead, starts the counts again from
    there. Nothing is counted once Dual's DEV story jump has been used, as for the log.
  - A boss is what the battle screen already takes for one (an enemy with a boss tip, or a scripted fight with 400 HP or more),
    or a fight with an enemy that has a tip. Jumps aren't counted: where the game marks a jump isn't known yet.
  - Checked headless on the Gigafoot fight's RAM with bytes poked in (24 checks: damage in a turn, the best turn, damage taken,
    kills, won, gold, a level, a room, loads, the page, kept across a reload, Link opened in the middle of a fight). Dual's
    `link_best_test.py` still passes, and `link_compare.py` against 2.0.0.25 (ae7aabc) draws the 228 saved states the same in the
    four hosts (the new tab label left out for it), with no page errors.
  - Not yet seen live.
  - **Fixed 24 Nov (found by the Dual session while drawing every page):** the counters' variable had the same name as the disc's
    price and number tables (`window.STATS`, `stats.js`) and replaced them, so every shop price showed as "?", SHOP ADVISOR showed
    nothing, and the item, weapon, equipment and Gear part cards had no numbers and no "who can use it". It is `STCOUNT` now; the saved
    counts are the same key and are kept. In no Link build (2.0.0.25 is older); in Xenogears Dual 0.39 to 0.42.
    The earlier checks missed it because none of the 228 saved states is in a shop and no test opened a card.
    Checked headless: all 54 shops on six saved rooms (324 pages) and all 649 cards are the same as in 2.0.0.25 (ae7aabc), where
    before the fix every shop page and the 600 cards that have numbers differed; a shop of each kind opened through RAM; none of the 36
    tables the data files make is replaced; Dual's `link_stats_test.py` passes; `link_compare.py`'s check against f9759a9 draws the 228
    saved states the same in the four hosts, with no page errors (none of them shows a shop or a card). Not yet seen live.
- **ITEMS is inside EQUIP now** (19 Nov), as in the 3DS build from 0.4.4. The bar is
  STATUS, EQUIP, MAP, LOG (JOURNAL on wider screens) and FF. EQUIP has two buttons at its top, EQUIP and ITEMS, like LOG's, and opens
  on the one last shown; a saved ITEMS tab opens EQUIP on ITEMS. The item bag is still read only while ITEMS shows. The tour's
  EQUIP AND ITEMS card mentions the two buttons, and its LOG step points at the fourth button.
  - Checked headless (18 checks: the bar, both pages, the last one remembered across tabs and a reload, an old saved ITEMS tab,
    the tour, and the bar fitting at 320 x 240, in Dual's panel and in the 16:9 layout). Dual's page tests pass as before (its
    rail test's two old 16:9-bar fight checks fail the same on the old page). `link_compare.py` against a658087, all 228 states in the four hosts: only the expected parts differ (the bar on
    every tab, and the EQUIP and ITEMS pages with their button row, on 216 states; the other 12 are fights and scenes, where the
    bar isn't shown), with no page errors.
  - Not yet seen live.
- **Disc 2 hints and doors** (23 Nov: fixes 1 to 5 and 8 of the overnight Disc 2 story test,
  `Disc 2 story test 2026-11-22\Findings.md` in the Xenogears folder). In that test, with control, Link had a line or "you're
  here" 74% of the time on Disc 2; these bring it to 97%.
  - Hint 252's rooms are the Living Room (615), then the Gear Hangar (612). The talk in the Living Room after Taura calls is what
    moves the party into the hangar, which the hangar alone couldn't route to, so the Nanoreactor Room had no line.
  - Hint 252's text ends at "...and save."; "Enter the Nanoreactor room. Go outside to meet the Shevat envoy. Beat Vendetta with
    System Id." moves to the front of hint 258, as all of it happens after step 252.
  - Hint 288's rooms are Private Suite #1 (300), then 672: walking into the suite plays the talk with Elly, which moves to 672.
    The Yggdrasil hallway had no line.
  - World-map pages, each a green spot on the place, then its entrance, then the hint's room: hint 280 on Anima Relic 1 (then 628,
    638), hint 283 on Anima Relic 2 (then 642, 640), hint 350 on the Merkava (then 702, 703). The spots are the middle of each
    place in the world map program's own place table. No Disc 2 hint had a world-map page before.
  - Doors (exits.js): the Code Terminal Room (635) to 634 and 637, at its lift; the Snowfield hideout's Main Hub (695) to the Save
    Room (687), Snowy Hallway (692), Digger's Spot (694) and Hallway to Prison (689), and a place for its world-map exit; outside the
    Merkava (702) a place for its world-map exit and a door to 703 at the north side. Spots where the test saw the room change,
    checked against the arrival spots the game uses on the way back; heights from `exit_heights.js`'s rule, worked out for these
    doors only. `doorif.js` comes out unchanged (no story tests on these doors).
  - The Story Hint Editor is rebuilt; its arrival-spot data, read from the disc again, differs in two entries from its last build.
  - Checked headless on the real Disc 2 image (Xenogears Dual's test build, with Disc 2 RAM from Link's test bundle): the
    Nanoreactor Room, the Yggdrasil hallway, Anima Relic 1's entrance (a line into the dungeon), the Save Room to the hideout's
    world-map exit, and the Merkava's outside (a line to the 703 door; on the world map the green spot on the Merkava). 98% of looks
    with control had a line, no page errors. Dual's `route_audit.py`: hint 350's hideout leg now has a line, one-way links 131 to
    124; the new "no line" legs are the story's scene moves (Living Room to Gear Hangar, the suite to 672).
  - Still open: Anima Relic 2's entrance (642) has a target but no floor line (Link's floor map has the arrival area as its own
    piece). Not yet seen live.
- **RESET ALL clears what the app has recorded too** (26 Nov; until then the journal,
  the bestiary, LOG > STATS and the rooms seen were still there after it). It put the switches back only. Now it also clears the journal, the
  bestiary, the stats, the rooms and floors seen on the map, the disc 1 time, the welcome-back time, the hint page and the tab each page was
  left on. Kept: the link (host and port), THE END's signed runs, and the tour as done. Its card is called RESET ALL (it said RESET
  SETTINGS) and says what goes and what stays. Nothing is written once RESET is tapped, until the page has reloaded: the stats are saved
  again as a page closes, which would have put them back.
  - Checked headless in Dual's bridge and Link's Android bridge, with every kind of record in storage and the stats holding an unsaved
    count: after RESET nothing recorded or set is left, the link, signed runs and tour are kept, and once linked again only the room the save
    is in is seen, the bestiary is empty, the stats start from zero and the journal holds the save's chapter. Without the write guard the
    stats came back. The card fits at SIZE 80, 100 and 120. Not yet seen live.

## 2.0.0.27 (30 Nov 2026)

Brings Link's own apps up to Xenogears Dual 0.48's page (Link b1f6e47). New in Link's own apps:
- LOG > RECAP;
- QUICKEST WIN and LONGEST FIGHT in game time;
- Id not named before the game names him;
- the step-96 desert fight no longer called Grahf;
- LOG's page row staying in view.

The save-state page (the first entry) is Xenogears Dual's only.

- Built from a clean copy of b1f6e47 (an uncommitted `treasure.js` stays out), with the built files (font, maps, art) from Xenogears
  Dual, unchanged since 2.0.0.26: 1753 page files, 2.0.0.26's plus `story.js`. Only `index.html` changed and `story.js` is new.
  - Android: the same signing key as 2.0.0.26 (3665…f62d), versionCode 2000027, 13,200,257 bytes. Its app code (`classes.dex`) is
    2.0.0.26's.
  - Windows: a folder zip of 127,593,129 bytes, with page files the same as the APK's.
  - Both match b1f6e47 apart from the version line. Not yet tried on a device or PC.
- Checked before the build: Xenogears Dual's `link_compare.py`, c520ea5 against b1f6e47 in Link's own hosts (the test kit and the
  Android bridge), run in six batches of 38. All 228 saved states were the same, with no page errors. Each step since 2.0.0.26 was compared
  in all four hosts when it was made (see each entry below). Dual's page tests pass on b1f6e47 (Dual ffa4851).

- **Xenogears Dual only: SETTINGS > SAVE STATES is its own page of four cards** (30 Nov, the save-state guide every Dual now
  follows, `Dual Playbook\12-save-states.md`: four slots at the most, a second tap before one is written over or loaded, and a
  picture on each). SETTINGS keeps a SAVE STATES row, a SAVE / LOAD button and the newest save, and the page has
  SLOT 1 to 4 in a 2x2 grid, each with:
  - the picture, whole, in its own shape (4:3, or 16:9 when it was saved with Widescreen on), or a dim EMPTY frame, or the
    logo, dimmed, when a used slot has no picture;
  - SLOT n and the local time (TODAY 14:05, YESTERDAY 9:12, NOV 3 14:05);
  - SAVE and LOAD. SAVE on an empty slot saves at once. SAVE on a used slot, and LOAD, turn red and read SURE?, the line under the
    cards says "Tap again to save over slot 2." or "Tap again to load slot 2. Play since then is lost.", and a second tap acts.
    LOAD on an empty slot is dim. A tap on another button moves the arm there; BACK or 3 seconds clears it.
  - After a save the page stays, with SAVED TO SLOT n; after a load the sheet closes and LOADED SLOT n shows for 3 seconds.
    SAVE FAILED and LOAD FAILED in red.
  - The CANCEL / SAVE pop-up and the 32x24 cropped pictures are gone. The page has a d-pad cursor (`stKey`; arrow keys, Enter and
    Escape in a browser), for when Dual sends its controller there.
  Fits without scrolling on the Pocket Duo's lower screen (640x480: 197 of 208 rem used), the Thor's (413x360) and the panel layout.
  A headless test drove every rule (64 checks). Public Link's apps don't show any of it. Not yet seen on a device.
- **LOG's page row stays in view** (found by Xenogears Dual's smoke test, 29 Nov). STORY scrolls to the current chapter, which hid the
  PROGRESS / STORY / BESTIARY / STATS row, and the next page opened at the same scroll, so BESTIARY and STATS opened with their tops
  hidden. The row now stays at the top while a page scrolls (with its line under it), and a page opens at its top (STORY still goes to
  NOW). Unscrolled, LOG's four pages are pixel for pixel as before (6 states, 24 screens); STORY's checks, 93 now, pass. Not yet seen live.

- **The step-96 desert fight isn't called Grahf** (29 Nov; seen in two save states of it from a Pocket Duo with Dual 0.46: Ramsus
  against the red Gear, listed as Grahf). The fight after Fei's
  rampage in the Aveh desert (room 192's battle, on to room 287; Bart in the party, Fei not) uses the Rankar bank's 99999-HP record,
  and a rule from the first version renamed that to Grahf, with Grahf's tip, picture and a bestiary card. The red Gear is Id, and the
  rooms around the fight (187, 190, 192) have no Grahf in them. It is now named Id, so before story step 145 it shows as Enemy 1 with
  no tip or card, as in the Fatima Castle flashback. A Grahf card with 99999 HP (from this fight) is dropped when the bestiary loads;
  a real Grahf card (6,666 HP) is kept. The party panel still shows Bart and the Brigandier, which is what the game's battle RAM holds
  there. Checked headless on those two states (11 checks; the old page fails 7 of them), and `link_compare.py` 90cd536 against
  7d3ffeb: all 228 saved states the same in the four hosts, no page errors. Not yet seen live.

- **LOG > RECAP, a recap of each chapter** (built as STORY and renamed the same day; the notes below say STORY where they were written
  before that). The story so far, a page that gives nothing away that is still to come. Not yet seen live.
  - A fourth LOG page between PROGRESS and BESTIARY: all 68 chapters (the save titles in `chapters.js`) under DISC 1 and DISC 2. The
    chapters reached are named, the one the story is in is yellow with NOW, and the list scrolls to it; the rest are ????? and can't be
    tapped. It goes by the game's story step now, so loading an older save hides the later chapters again.
  - Tapping a chapter pops up its recap (`app/www/story.js`, 2 to 4 sentences). Each sentence has the first story step at which what
    it says has happened: a finished chapter shows all of it, the current one only what the story has reached ("SO FAR"), or "This
    chapter has just begun."
  - The recaps were written from the game's own lines: the room scripts' dialogue around each story step (Weltall's dumps), with the
    hints' notes, chapter by chapter, using only what the player has seen by then and names only once the game has shown them.
  - The recaps were gone over by hand the same day (53 chapters changed: shorter, clearer, some names and events added). After that only
    spelling and punctuation were fixed (22 spots), and they were imported.
  - To edit the recaps as text: `tools/story/story_text.py export <file>` and `import <file>` (it checks the steps, the order and the
    letters, and `--dry` shows the changes first).
  - Checked headless (88 checks): the tab at story steps 0 to 353 and 400 (counts of ?????, no later chapter named, NOW, the scroll,
    tapping finished, current and unplayed chapters, "SO FAR") and the tab row and the longest recap at 360x640, 480x320 and
    1280x720. `link_compare.py` style, 1097f69 against this, all 228 saved states in the four hosts: LOG's new STORY label is the only
    difference (864 state/host pairs; the other 48 are fights and cutscenes, where LOG isn't drawn), no page errors.

- **LOG > STATS: QUICKEST WIN and LONGEST FIGHT in game time** (28 Nov; a Pocket Duo showed LONGEST FIGHT 377:44, read as
  377 hours; it was minutes and seconds, about 6 h 18 m, still impossible). The times were real time from a fight's start to its end, so a
  handheld put to sleep in the middle of a fight counted the hours it slept, and fast-forward made fights look shorter than they were.
  - They are now the game's own play time (0x80059488, 60 a second), which counts in battle as in rooms (checked on Xenogears Dual's
    headless core: +600 for 600 frames in a state of a Weltall fight, idle and with buttons) and stops whenever the emulator stops.
  - A fight with a save or state loaded in it, or one loaded straight into, is counted but not timed.
  - The old two numbers (real time) are dropped when the stats load: the rows show "-" until the next fight Link sees from its start.
    The other counts are kept. An hour or more shows as hours (1:02:03).
  - Checked headless on the Gigafoot fight's RAM with the play time moved as a running game moves it (19 checks: the old numbers dropped,
    a 3 s win, a fight left 7 s with 1 s of game time, a load in a fight, a state loaded into a fight, fast-forward, a fight left with no
    win, the page). `link_compare.py`, 2508404 against this: all 228 saved states the same in the four hosts, no page errors. Dual's
    `link_stats_test.py` passes but for two checks that go into and out of its fight by loading another save's RAM, a play time jump,
    which no longer counts as a fight seen from its start. Not yet seen live.
- **Id isn't named before the game names him** (28 Nov). After the
  Ramsus fight in Fatima Castle (story step 73), Fei's flashback plays as two scene battles (rooms 161 and 160). In the first, the
  battle screen listed the red Gear as "Id", with the tip for the later Id boss fight (whose story range began at 0) and its rewards,
  and the bestiary kept an Id card. The game first says the name at step 145 (Citan, "He is... Id.", in room 290's scene that sets
  step 145). Until then the battle screen shows that enemy as Enemy N, so there's no name, tip, bestiary card or MOST DEFEATED line. A
  card for Id recorded before step 145 (from the flashback) is dropped when the bestiary loads. The list of such names (`SPOIL`) has
  only Id for now.
  - Checked headless on RAM from the flashback, made on Xenogears Dual's core from the hint study's step-72 state (8 checks: no Id
    and no tip at step 73, the old card dropped and others kept, the name back at step 145, a card from step 200 kept). Dual's
    `link_best_test.py` passes. Not yet seen live.
  - Seen on the way, not changed: the second flashback scene shows a "Rankar Dragon" with 99,999 HP and the Rankar Dragon's tip (the
    game's stand-in record for that scene).

## 2.0.0.28 (9 Dec 2026)

Brings Link's own apps up to Xenogears Dual 0.53's page (Link 4b1eb14). New in Link's own apps:
- every enemy that is fought has a battle picture, and the Gear pictures have their whole textures;
- SETTINGS > SIZE as NORMAL / LARGER / LARGEST, and small targets that take a tap just beside them;
- the app tour's 13 cards, and the wording passes on the app's text, the story hints and the recaps;
- a fight lists only the enemies the game has put on the field;
- the nine fixes from the every-feature clips;
- no GEAR on the top bar, and party pick cards that fit on screens under 400 Link px wide;
- discs as Zstandard (cdzs) .chd files.

The slide-out arrow's tap area (below) is Xenogears Dual's only.

**A new signing key** (9 Dec). 2.0.0.28 is signed with Link's second key, whose password the build reads from a file, so a build no longer waits for
it to be typed. Android won't install 2.0.0.28 over 2.0.0.27 or older (those have the first key): uninstall the old Link first, which
clears what Link saved on that phone (bestiary, journal, stats, signed runs, settings).

- Built from a clean copy of d9f1095 (an uncommitted `treasure.js` stays out), with the built files (font, maps, art) from Xenogears
  Dual, whose `spr/` is Dual 985e8ff's: 1755 page files, 2.0.0.27's plus `zstd.js` and two new pictures (Bloody, Bloody Bros).
  Changed since 2.0.0.27: `index.html`, `chd.js`, `enemies.js`, `hints.js`, `story.js` and 80 pictures in `spr/`.
  - Android: the new signing key (certificate SHA-256 0d5a…301e; 2.0.0.27's is 3665…f62d), versionCode 2000028, 13,253,707 bytes.
    Its app code (`classes.dex`) is 2.0.0.27's.
  - Windows: a folder zip of 127,646,332 bytes, with page files the same as the APK's.
  - Both match d9f1095 apart from the version line. Not yet tried on a device or PC.
- Checked before the build: each step since 2.0.0.27 was compared in all four hosts when it was made (see each entry below), the
  last being `link_compare.py` a583cd6 against 4b1eb14: all 228 saved states the same, no page errors. Dual's page tests pass on
  4b1eb14 (Xenogears Dual 0.53).

From Xenogears Dual's touch report (`Touch point evaluation 2026-12-04\README.md`, 4 Dec): its items 3 and 7, and the page's size as
three named steps, as the other Dual and Link apps have it. Items 1 and 6 are Dual's own.

- **SETTINGS > SIZE is NORMAL, LARGER, LARGEST** (it was 70 to 120%).
  - Why it changed: the page draws in whole screen pixels per Link pixel, so a percentage often did nothing. On the Pocket Duo's Link
    screen nothing above 100% changed anything.
  - NORMAL is the page as before.
  - Each step up first draws the page one screen pixel bigger per Link pixel, if it still has at least 300 x 230 Link pixels.
    - On the Thor's Link screen LARGER goes from 3 to 4: everything is a third bigger, text too (310 x 270).
  - A step that can't zoom makes the rows you tap 1.5 times as tall, and the next step 2 times. That covers:
    - ITEMS and shop rows, EQUIP's names and RECAP's chapters;
    - a fight's move lists, and LOG's page row;
    - SETTINGS' rows and switches.
    - On the Pocket Duo, LARGER means taller rows (SETTINGS' switches 48 CSS px) and LARGEST twice as tall.
    - On the Thor, LARGEST is the zoom plus rows 1.5 times as tall.
    - Dual's slide-out panel keeps its size and takes the taller rows.
  - In view at NORMAL / LARGER / LARGEST:

    | Screen | ITEMS rows | SETTINGS switches | RECAP chapters |
    |---|---|---|---|
    | Pocket Duo | 26 / 20 / 14 | 13 / 7 / 5 | 10 / 7 / 5 |
    | Thor | 40 / 32 / 24 | 26 / 15 / 9 | 17 / 12 / 8 |

  - An old SCALE above 100% opens as LARGER. RESET ALL puts SIZE back to NORMAL.
- **Small targets take a tap just beside them** (touch report item 3), with no change to how anything looks or where it sits.
  - The targets: the settings gear (15 CSS px on the Thor), the chapter name that opens the hint (9 px tall), MAP's hint arrows (19 px)
    and LOG's page row (8 px tall).
  - A tap that lands on nothing goes to the nearest target, if that is one of these and the tap is inside a 48 CSS px area round it.
  - A tap on any target is never moved.
  - The hint arrows sit on the map, which is a target, so they also take taps over a band reaching a little over the map, to be at
    least 24 x 24 CSS px (the Thor: 2.5 px above and below, 5 px outward). On the Thor a tap on the counter between them goes to the
    nearer arrow.
- **Dual's slide-out arrow takes taps over at least 48 x 64 CSS px** (touch report item 7). Before, it was its own 26 x 44 Link px,
  about 5 x 9 mm. Now an invisible band, centred on the arrow, reaches left into the game. `railGeom` reports that box, so Dual passes
  taps in it to the page (no change in Dual's app). The cost is that strip of the camera drag beside the arrow.
- Checked headless.
  - The tap bands, by clicking a 9 x 9 grid over each target's 48 px area on the Thor's and Pocket Duo's Link screens:
    - every tap on a target still reaches it;
    - no tap on another target is taken;
    - the gear takes 38 of 47 near taps on nothing on the Thor (the rest are nearer another target);
    - the hint arrows take a tap 1 px above their panel on the Thor (on the map), and not on the Pocket Duo, where they are 38 px.
  - The arrow: every click in its 48 x 64 box, closed and open, on the Thor's and Pocket Duo's top screens.
  - SIZE: the rem and row factor of each step on the Thor, the Pocket Duo and the panel, with the gear, gold and tab bar on screen in
    every view.
  - STORY's 93 checks and the save-state test's 64 pass.
  - `link_compare.py`, 8c00937 against this at NORMAL, in the four hosts, all 228 saved states in batches of 38: with the new class
    names (tb, tr) taken out of the new side and the SIZE row out of both, nothing differs, and there are no page errors. One map
    picture (R536 in Dual's host) differed once and not in three runs on its own.
  - Not yet seen on a device.
- **The app tour covers every part, and where to tap** (4 Dec). Its texts were gone over too, for awkward or unclear wording.
  - 13 cards, up from 10.
  - New cards: MAP BUTTONS (treasure, missables, enemies, shops and Memory Cubes, LV for floors), HINT PAGES (the arrows on the map)
    and IN BATTLE (tap an enemy for its card, a fighter for their deathblows).
  - The cards that stayed say more:
    - the chapter name opens the story hint;
    - the battle countdown bar under the top line;
    - SETTINGS has SIZE, save states (Dual) and this tour;
    - STATUS: tap a character for their deathblows and how close the next ones are;
    - MAP: tap to zoom, tap a door to see where it leads;
    - LOG's four pages (the card is called LOG or JOURNAL, as its button is);
    - the welcome-back card after 8 hours;
    - Dual's minigame helpers;
    - in Dual's panel layout, the arrow that slides it in and out.
  - A card can frame several parts: PLAY TIME AND GOLD frames both.
  - A card sits clear of what it frames where the screen allows. On the Pocket Duo the map's side buttons ran under the card.
  - Checked headless on the Thor's and Pocket Duo's Link screens, Dual's panel and Link's Android app, every card: inside the screen,
    framed when its part shows, not over the framed part, every letter in the game's font, DONE ends it.
- **Wording** (the same day): the app's own text, not the story hints or RECAP's recaps (edited by hand), read for awkward English
  and confusing statements.
  - The start screen (Link's own apps):
    - "A utility that hooks with the emulator to display useful information." is now "It reads the game from the emulator and shows
      what helps as you play.";
    - "Every switch is in SETTINGS, and tap names and the map for details." is now two sentences;
    - EQUIP's line said "Gear, deathblows, descriptions" (deathblows are on STATUS), and JOURNAL's said only "Story progress and
      bestiary".
  - A fight's empty deathblow list named a switch that no longer exists ("SHOW ALL in settings"; it's LOCKED DEATHBLOWS, found in
    Xenogears Dual's smoke test of 29 Nov), and "each one learns as its attack points fill" is now "A deathblow is learned once its
    attack points fill".
  - The four elemental rings' note said "Code: blocks Earth, +30% from Wind". It now says "By the game's code: blocks Earth, but Wind
    hits 30% harder." (from `docs/RAM_map.md`, not tried in the game).
  - THE END's message after signing: "Saved: SETTINGS, SIGNED RUNS."
  - The frozen-app card asked for "a photo of this to Claude"; it now says "to the developer".
  - The RPS helper: "A 4th ROCK in a row loses", "Check this once the hand menu is up".
  - Boss tips, wording only:
    - "Heals himself 200 HP" is now "He heals himself for 200 HP";
    - "Best frames, engines and armor first, Wild Smile" is now "Fit your best frames, engines and armor before it. Open with Wild
      Smile";
    - "so burst him" is now "so beat him fast";
    - three of the Elements' tips say "Beat her first / second / third";
    - "Fitting Tank Guards" (a Gear part);
    - and three more like these.
  - `link_compare.py`, e972b17 against this, all 228 states in the four hosts: one state differs (ram_gd, a fight where a character has
    no deathblows yet: the empty list's new text), no page errors. The tour, SIZE and save-state tests and STORY's 93 checks pass.
- **Story hints and recaps, wording** (4 Dec). There are 46 hint pages in 29
  hints and 26 recap sentences, each listed before and after in `Hint and recap wording 2026-12-04.md` in the Xenogears folder. Only
  the wording changed: no story facts, steps, rooms, green spots or the order of a hint's pages.
  - **Seven hints showed a gap where they had a semicolon:** the game font has no ";", so "in the desert; head northwest" read "in the
    desert  head northwest". They now use ":" or ", and". `glyph_scan`: every letter of the hints, recaps, chapter names and the
    page's own text is in the font now.
  - Each hint has the same number of pages as before (pages split at ". " and stand for rooms and HSPLIT's sentence numbers), and the
    same "?" (not yet checked) marks. Its longest page went from 129 letters to 115.
  - The recaps are in the past tense throughout ("Fei discovers" is now "Fei found", "a Gear battle erupts" is now "broke out"). A
    dangling phrase is fixed ("On his way down the Mountain Path, a Gear battle..."), and capitals made consistent (Gear, red Gear,
    gate generators). They went in through `tools/story/story_text.py import`, which checks steps, order, letters and length.
  - The Story Hint Editor is rebuilt; only its hint text line changed. STORY's 93 checks pass.
- **A fight lists only the enemies that are in it** (6 Dec). It listed Acid Frogs still waiting to be called in, and the Lucre Bug's
  other form. Found in save states from the Kislev sewers.
  - The page now reads the game's own "waiting" byte for each enemy slot (`0x800C3EB4 + slot x 0x1C + 3`, from the exmachina decomp).
    The game sets it from the fight's line-up and clears it when an enemy is called in or changes form, and only enemies with it clear
    are drawn, targeted or given turns.
  - Before, the page guessed from the enemy's sprite, its height and the first 3 seconds of the fight. Copies of a same-named enemy
    were always listed, so all six Acid Frogs showed while two were still waiting to be called (EXP 5,310; now 3,540 for the four in
    the fight). The Lucre Bug's other form, the Nolucre Bug, stayed listed if its sprite read as drawn in the first seconds (EXP
    3,550; now 1,790).
  - The old guesses stay only for the moment before the byte has been read.
  - Checked headless, before and after: the Acid Frogs and the Lucre Bug change as above. The same as before: Hecht with the Super
    Aerod waiting, Fis-6 with the four Mechanics waiting and after they come in, the Gigafoot, the Shakhan Guards at Shevat (Margie
    in an enemy slot) and Weltall against the Avalanche and two White Knights.
  - Not yet seen live.
- **Nine small fixes found by the every-feature clips** (6 Dec): faults of the page that showed while each feature was filmed on Dual's
  emulator.
  - **Welcome-back card:** the NEXT line was cut at 44 letters in a card about 34 wide, so "repair Gears." fell off. It wraps onto
    as many lines as it needs now.
  - **STORY HINT card:** the side column lost words the same way ("Go to the green" without "spot."). Its lines wrap now, and the room
    name is no longer cut at 24 letters.
  - **Boss card HP follows the fight.** The card kept the HP it had when tapped (443 / 480 while the list showed 320). Its HP now
    updates while it is open, from the same place as the list.
  - **No empty party rows as a fight starts.** For about 0.8 s the panel showed three rows of "Fei HP 0/0 EP 0/0" before the game had
    filled the party's slots. A slot with no max HP yet is left out.
  - **NO DEATHBLOWS YET keeps its title in a crowded panel.** With six enemies and three fighters the box is short, and the centred
    text was pushed up past its top. It starts at the top now when it doesn't fit; the rest scrolls, as the list does.
  - **A tapped door's label on the map is in the game font.** It was drawn in a plain browser font.
  - **TIP no longer runs into a long name** ("Rankar DragTIP"). TIP stays beside the name when both fit; otherwise it goes on the
    HP row (White Knight); if neither fits, the name is shortened with a full stop.
  - **A room change keeps one title screen up.** Walking through a door, the app showed the new room's map about 4.5 s before the
    game did, and flicked between title screen and map while the room loaded. Now the title screen goes up when the game takes
    control at the door and stays until the new room has loaded (`0x800AFD04` goes from 1 back to 0), then follows the game as before
    (an arrival scene keeps it up).
  - **Opening a chest doesn't put the title screen up.** The game locks the menu for about 2 s while the box shows, which read as a
    cutscene. When a pickup in the room has just been counted as taken, that lock is ignored.
  - Checked on Dual's emulator by filming the same clips again with the new page, and headless over the 228 test states.
  - Not yet seen live.
- **The Pocket Duo's lower screen: no GEAR on the top bar, and party pick cards that fit** (8 Dec). Measured with Xenogears Dual.
  - **The top bar no longer says GEAR** after the chapter while someone rides a Gear. On the Duo's lower screen (320 Link px wide)
    it pushed the settings icon off the bar for about half the chapter names once gold had 6 digits. MAP's ENEMIES list still says
    IN GEARS, and the encounter bar is still striped.
    - Still over at 1,000,000 G or more: 31 of the 68 chapter names push the icon 1 to 9 px. Dropping the " G" from 7-digit gold
      would have fixed it, but the G stays.
  - **Party pick cards under 400 Link px wide** (the Duo's lower screen; a phone held upright) have a smaller portrait and five
    short rows: name and level, HP, AT and DF, the Gear's name, the Gear's HP now and max. Before, each row needed up to 17
    letters in a column with room for 11, so every row ran into the next. There is no deathblow count on these cards; tapping one
    still lists the deathblows. The Thor's lower screen (413) keeps the wide cards.
  - Checked headless on a save state from the Merkava (all eleven on offer) at 320, 360, 413 and 480 wide: no card has text cut, with or
    without a Gear, and there are no page errors.
  - Not yet seen live.
- **Every enemy that is fought has a picture, and Gear pictures are whole** (9 Dec). Many enemies late in the game had none on the
  battle screen, the Elements among them. Every room's line-ups on Disc 1 were read for it: 12
  records that are fought had no picture or a broken one.
  - First seven, in `enemies.js` (the pictures are in the built `spr/`):
    - the Elements' Tolone and Seraphita, and Grahf's second record: their picture is another record's, which the picture
      script skipped;
    - Bloody and Bloody Bros: Redrum's sprite in two other palettes (new pictures);
    - Achtzehn's fourth record: past the end of its bank's picture pack, so it now uses the same-named record's picture;
    - Opiomorph: drawn again with a different rotation order (it was a thin sliver, and wasn't used).
  - **Gear pictures lost part of their texture.** The disc's list of a model's texture blocks has no end mark, and
    `tools/disc/gear.py` took the first block's own header for one, so every Gear model lost its last block. Most Gears had
    see-through patches (Giant Wels came out near black, Swordknight's blade and Traffic Jam's base were cut). Alkanshel, Dora
    and Water Seraph keep their whole texture in that block, so they drew nothing or a speck. 79 Gear pictures are drawn again
    with the fix.
  - **The last five:** Alkanshel, Dora (new) and Water Seraph with the fix; Urobolus in the first frame of its first animation
    (its rest pose is a straight line); Harlute without the sparks that float far above it. Seven slots in `enemies.js` change
    size with them (Swordknight, Alkanshel, Dora, Traffic Jam, Harlute, Water Seraph, Urobolus).
  - Opiomorph, Bloody, Bloody Bros and Dora had no picture anywhere, so JOURNAL > BESTIARY left them out of its full list. The
    list goes from 186 to 190 names (first written here as 187 to 191; counted again on 9 Dec, by the page and from `enemies.js`).
  - Not drawn again: 11 Gear pictures that were made by hand earlier (Vierge, Miang's Gear, both Twin Burners, Brigandier,
    Edelweiss, Eagle Gunner, Edin, Sufal Gear, Hammer, Golem). The fix would change each by 40 to 260 pixels.
  - `tools/disc/regen_spr.py` has the same rules (follow a picture that points at another; a same-name picture past the pack;
    Opiomorph, Urobolus and Harlute's own settings) and `gear.py` the texture fix and a choice of pose, so running it again keeps
    these. It reads `enemies.js` from its own repo now, and Link's own `gear.py`, not the older copy in WSL's
    `/home/claude/xg/tools`. Its output never quite matched the shipped table (some pictures there were picked by hand), so a
    run still has to be merged by hand.
  - Not yet seen live.
- **A .chd made with Zstandard (cdzs) reads** (9 Dec, from the Koudelka Dual session: the player's own PS1 CHDs there are cdzs, and
  Xenogears Dual's RetroAchievements hash, which reads the disc through this page's `chd.js`, failed on them with "This CHD stores
  data with the cdzs codec, which cannot be read here").
  - `app/www/zstd.js` is new and `chd.js` uses it for cdzs hunks; `index.html` loads it before `chd.js`. Both files are the ones
    Vagrant Story Dual, Azure Dreams Link, Mega Man Legends, Metal Gear Solid, Spyro 2 and Koudelka Dual ship, unchanged (chd.js is
    this page's own plus that one line).
  - What it covers: building the room maps and pictures from the player's disc, the 3D map's reads, and in Xenogears Dual the menu's
    first-boot 3D copy and the RetroAchievements hash.
  - Checked headless with both discs made again with `chdman createcd -c cdzs,cdzl,cdfl` (same data SHA-1 as the cdlz ones):
    every one of Disc 1's 3,728 files the same as the raw .bin, Disc 2 read far enough to say so, both discs' RetroAchievements
    hashes as rcheevos gives them, and Xenogears Dual's 3D copy and 3D map tests on the cdzs Disc 1 (Dual's `tests/chd/chd_test.js`,
    `tests/ra/rahash_test.js`, `maps3d_test.py`).
  - Not yet seen on a device.

## 2.0.0.29 (17 Dec 2026)

In one release with Xenogears Dual 0.59 and the 3DS build. Link's page as of 390fde0, the same page as
Xenogears Dual 0.59's. Signed with the second key, as 2.0.0.28 was: it installs over 2.0.0.28, but 2.0.0.27 or older must be
uninstalled first (see 2.0.0.28). Each change below was checked headless when it was made; none has been seen live yet.

- **SHOP ADVISOR** (16 Dec), after an audit of everything it advises:
  - Chu-Chu's Gear has no engine, so nearly every engine and armour counted as a gain for her (80 of the 198 Gear shop rows with
    her in the party). A Gear with no engine is now left out, and those gains go to the party's other Gears.
  - Engines were compared by fuel under the label OUT, so V80-2000, Z90-1500 and OMEGA100 got no tip. They're compared by output
    now (`stats.js` has each engine's output), and an engine's pop-up shows OUTPUT.
  - Gear armour: where the armour ties, ether armour decides, shown as "+100 ETH". Only the Z Alloy pieces have it (50 to 300). The
    pop-up shows ETH ARMOR.
  - On a 4:3 screen (the Pocket Duo's) 28 rows in Gear shops 12-19 ran the price off the right edge. The Gear's name in the gain now
    drops letters instead ("Weltal").
- **THE END's DEATHBLOW tile** counts only real deathblows: a finished game reads 76/76, not 76/83.
- **Story hints after the last step:** three new hints for the Deus lift room (706): the switch and the east light, the north light,
  then the way down to the gate. They're written from the room scripts and marked "?" (not yet checked in the game).
- **Boss tips** (found in save states from a Pocket Duo, 12 and 13 Dec):
  - the fourth of the Elements on foot had no tip (the game spells her Kelvina), Dominia on foot showed her Gear tip, and the G
    Elements had none;
  - the Solaris Guard and Littlefoot tips show only in the Shevat generator battles (steps 182-186), not against the four Solaris
    Guards in Solaris.
- **The encounter bar stays still** in the 24 rooms whose script re-rolls the battle timer every frame (Relic 2's Waterway Corridor
  among them). It pulsed there; it now shows the steady full grey bar.
- Build only: a clean-up of `android/build.sh`, `windows/build.sh` and `docs/SETUP.md` (15 Dec). Claude's notes are kept out of
  git from 16 Dec.
- Built from a clean copy of 39286e0 (an uncommitted `treasure.js` stays out), with the built files (font, maps, art) from Xenogears
  Dual, the same as 2.0.0.28's: 1756 page files. Changed since 2.0.0.28: `index.html`, `hints.js`, `hsplit.js` and `stats.js`.
  - Android: the second key (certificate SHA-256 0d5a…301e, the same as 2.0.0.28's), versionCode 2000029, 13,257,803 bytes. Its
    app code (`classes.dex`) is 2.0.0.28's.
  - Windows: a folder zip of 127,646,135 bytes, with page files the same as the APK's.
  - Every page file in both matches 39286e0. Not yet tried on a device or PC.

## 2.0.0.30 (28 Dec 2026)

The new story hints with a guide line that takes the stairs, the layout fixes from the UI audit, tap to sign on THE END, and how
each Gear deathblow unlocks. Signed with the second key: it installs over 2.0.0.28 and 2.0.0.29, but 2.0.0.27 or older must be
uninstalled first (see 2.0.0.28). Each change below was checked headless when it was made; none has been seen live yet.

- **THE END: tap to sign** (19 Dec), the standard all the Dual apps share.
  - The card's signature box is a button now: TAP TO SIGN. A tap on it, a stroke begun on it, or SIGN opens a signing field over the
    whole screen, with CLEAR, BACK and SAVE under it. In Xenogears Dual's slide-in panel it covers the game too.
  - SAVE keeps the run and brings the card back with the signature fitted into the box. SIGN AGAIN replaces that run instead of adding
    a second. BACK (or Escape on a PC) brings the card back with the signature kept but not saved.
  - For 250 ms after the field or the card comes up, touches do nothing, so a double tap can't wipe the signature or shut the card. One
    finger draws at a time, so a palm on the screen does nothing.
  - CLEAR, BACK and SAVE work straight after a stroke: they go by the finger's lift, as the browser gives no click to a tap made
    within a few hundred ms of a stroke.
  - The field stays up if the ending runs out, and turning the screen keeps the signature.
  - Signatures are kept as strokes (about 1 KB in the test) instead of a picture. Runs signed before this still show in SIGNED RUNS.
  - Checked headless with real touch input on the ending's RAM: the Surface Duo both ways up, the AYN Thor's and the Pocket Duo's
    lower screens, a PC window, and Dual's panel on 16:9, 4:3 and portrait screens. Dual's page tests pass on it, with its end card
    test changed to sign through the new field. Not yet seen live.
- **THE END shrinks once it's signed, in Xenogears Dual's slide-in panel only** (the Dual apps' shared standard). SAVE turns the panel into
  a small box at the right edge with the time, the date and the signature, so the credits stay in view. A tap brings the card back, and
  shutting the panel closes it. If a card is closed while the ending still plays, opening the panel again brings it back. A second
  screen and Link's own apps keep the full card.
- **Story hint review** (Dec 24-25):
  - 72 of the 148 hints have new wording, and 66 go to different rooms or in a different order, so each page names the place that comes
    next. A stricter check had found 92 pages with no way to them; none are left.
  - Doors: 97 ways out added, 24 markers moved, 18 false doors dropped, story tests for 17 more doors. 83 ways out, nearly all
    of them new, got their floor height from the real Disc 1. 43 have none (4 of them new), and the 3D map uses the floor nearest the
    party for those.
  - The guide line keeps to the party's own floor and takes the stairs, lifts and ladders (`mapfix.js`), where it could cut through
    walls, balconies and cliffs.
  - Pages turn when their part is done: not from looking into a room, a passing scene, a chest or fast forward. They hold after Link is
    closed or an older save is loaded.
  - Known: if Link first sees a hint when the party is already part-way through it, in a room its first four pages don't name, it starts
    at page 1, so the line can lead back. The arrows on the map turn the page.
  - Checked: the review's own tools, and the changed hints walked in the real game on the PC from 430 starting points. The old hints
    led to the right place from 90, the new ones from 196. Most of the rest was the test's walker bumping into people. Not yet seen live.
- **Layout fixes from the UI audit** (Dec 25, a cloud session, GitHub pull request 2):
  - **Map:** a tap on a door no longer moves the rest of the map. Its name has full-size letters and keeps clear of an open side list.
  - **Tabs:** EQUIP, ITEMS and LOG keep their own scroll place, also through a fight. THE END and DISC 1 COMPLETE open at their top.
  - **SIZE at LARGEST:** the buttons of pop-ups and tour cards no longer cover the text, and every hint page fits the screen.
  - **ITEMS:** each count stands beside its own name.
  - **STATUS and WELCOME BACK:** no text over text, and commas in EXP and NEXT.
  - **Lists:** the "more below" arrow is on every list that scrolls (shops, ITEMS, battle moves, SETTINGS), not only on some.
  - **Colours:** shop gains are blue, as green means "you have one". In a Gear fight fuel turns red at a quarter. PLACES' key has its colours.
  - **Start screen:** every line fits a narrow screen. The PC RECOMP help is gone, as that build is benched.
  - Checked headless by that session, many screens and sizes for each. Not yet seen live.
- **Gear deathblows say how they unlock** (27 Dec). A tap on one in the Gear battle list shows the rule for every move. Third moves and
  infinity moves said "Not known" before.
  - First and second move of each attack level: the deathblow on foot that opens it, as before. Maria has hers from the start.
  - Third move: the part DeathBlower1, 2 or 3 fitted on that Gear, with the level's other two moves open. Each has its own DONE or
    NOT YET, and the part FITTED or NOT FITTED.
  - Infinity moves: character level 50, 60 and 70, with the level now. If the level is reached but the move is still shut, it says that
    it opens after the character's next win.
  - The third infinity move of each Gear (level 70: Weltall's Kishin, Vierge's Dark Diva...) was missing from the list.
  - The rules are read from the game's code and agree with 232 saved states, every pilot and move. Not yet seen live.
- The whole page was compared with the one before it on Link's 228 saved states, with the Android app's bridge: no page errors, and only
  ITEMS, STATUS, the map and the low fuel red in five Gear fights differ, as meant.
- Build only: the page's comments, the tools and these documents say what a thing does and why, and nothing else (28 Dec). No code
  changed with it.
- Built from a clean copy of 1c19bf3 (an uncommitted `treasure.js` stays out), with the built files (font, maps, art) from Xenogears
  Dual, the same as 2.0.0.29's: 1756 page files. Changed since 2.0.0.29: `index.html`, `hints.js`, `hsplit.js`, `exits.js`,
  `doorif.js`, `mapfix.js`, `map3d.js` and `deathblows.js`.
  - Android: the second key (certificate SHA-256 0d5a…301e, the same as 2.0.0.29's), versionCode 2000030, 13,286,475 bytes. Its
    app code (`classes.dex`) is 2.0.0.29's.
  - Windows: a folder zip of 127,681,424 bytes, with page files the same as the APK's.
  - Every page file in both matches 1c19bf3. The page draws all 228 saved states as it did before the build, Xenogears Dual's 22 page
    tests and its 3D map test pass on it, and so do the hint, page turn and door checks. Not yet tried on a device or PC.

## 2.0.0.31 (29 Dec 2026)

The story hints after a whole playthrough with nothing else as the guide: pages that wait for the game, better texts and green spots,
the guide line mended in four places, and shop, door and item marks. Signed with the second key: it installs over 2.0.0.28 to
2.0.0.30, but 2.0.0.27 or older must be uninstalled first (see 2.0.0.28). Played in the PC test version; not seen on a device yet.

- **Story hints: the two Anima Relics have the steps they left out** (28 Dec), read from the rooms' scripts on disc 1.
  - **Anima Relic 1:** the fuse is only in its box once the blown one in the fusebox has been looked at. The dark Area A Control Room is
    four pages now, each with a green spot: the fusebox, the south box in the east half, the fusebox again, the computer.
  - **Anima Relic 2:** the boulder needs a Gear; how to drop each of the three stones, and which hole it goes in; round the first two
    pits; the south sign in the spike room is a trap; how to get the pool from 10 to exactly 5; the rock in the tunnel after it.
  - Every page fits the Thor's and the Pocket Duo's lower screens at all three sizes.
- **Guide line in Anima Relic 1:** it went through the locked door between the control room's halves, and never by the walkway to the
  fusebox. The hallway has two doors to the elevator room, one locked until the B locks open and one always open, and the line took both
  for locked. A door's condition can now be for one of two doors (`doorif.js`, `"A>B@x,z"`), and the door between the halves counts as
  shut until the A locks open.
- These two: checked headless with the hint, page turn and door checks and Xenogears Dual's page tests. Played later in the PC test version (below).
- **Story hints, after a playthrough with the page as the guide** (28 and 29 Dec: New Game to THE END in the PC test version. What to do
  next came from the hints; every place where they weren't enough was written down, and has been mended here).
  - **Pages wait for the game.** Where the game keeps a flag for what a page asks, the page turns when that flag is set, not at the first
    text box near the green spot or on walking out of the room again (`HDONE` in `hsplit.js`; more than twenty pages turned too early).
    While such a page waits, there is no line on to the next room. Where only the room itself knows (the lift in Babel's second lift room),
    the page reads that room's own variable, and only once the party stands in the room.
  - After a fight, a hint with several pages went back to page 1. For about a second the live copy of the script's variables is empty; the
    page reads the saved copy then.
  - The page stays on at the sound door's console (room 565) and in the spike room of Anima Relic 2 (647), where the game locks its menu
    while the player still has to act.
  - **Texts and green spots** put right and missing steps added, among them: Dazil's workshop, the Stalactite Cave, the battle in the
    desert, the arena days and the sewers, the Goliath Factory, Ethos HQ and the dig site, Babel Tower, Shevat's windmill, the Soylent
    System, both Anima Relics and the last hall. L2 + R2 for boarding and leaving the Gears is named where it's needed.
- **Guide line:**
  - Blackmoon Forest: round by the ramp and over the two jumps, not straight up the rock shelf.
  - Shevat's windmill: along the top and down the ladders, not through the floor to the platform under it.
  - The drained lake of Anima Relic 2: round the ledge to the plateau, not down the wall.
  - The District Main Hall's lift counts as a way up and down. Solaris' two checkpoints no longer lead to each other in a circle.
- **Map marks:** ten rooms with a shop had no shop mark. The three doors of room 319 and one between Babel Tower's 418 and 419 were in the
  wrong place.
- **Items:**
  - Midori's Ring has its right place and isn't missable any more: it can still be had on a later visit (played in the game).
  - 18 presents and prizes have their place on the map, and three are new in the list.
  - Ether Veiler, Mermaid Ring and Elly Jr.Doll are in it too. They are trades and prizes the game keeps no flag for: they show a "?".
  - About 30 items have a line that says what it takes to get them.
  - A taken chest no longer seems to come back for a moment after a fight.
- Checked headless: every hint walked page by page (148 hints, 487 pages), 336 page turns, the doors, every hint page and the treasure
  lists on the Thor's and the Pocket Duo's lower screens at all three sizes, and Xenogears Dual's page tests. The places that had failed were played again in the PC test version and work, the last
  changes to hints 129, 175 and 228 too. Not repeated: places with timed jumps (parts of 129, 138, 207, 228 and 283) and the flight
  in 350. Not yet seen on a device.
- Known: a green spot has no height, so where floors lie over each other the line can run under or over the real way. Opened for the
  first time in the middle of a hint, Link can start on a page that is already done; the page can be turned by hand.
- Built from a clean copy of 7fa0e22 (an uncommitted `treasure.js` stays out), with the built files (font, maps, art) from Xenogears
  Dual, the same as 2.0.0.30's: 1756 page files. Changed since 2.0.0.30: `index.html`, `hints.js`, `hsplit.js`, `exits.js`,
  `doorif.js`, `mapfix.js`, `marks.js`, `missables.js` and `treasure.js`.
  - Android: the second key (certificate SHA-256 0d5a…301e, the same as 2.0.0.30's), versionCode 2000031, 13,294,667 bytes. Its
    app code (`classes.dex`) is 2.0.0.30's.
  - Windows: a folder zip of 127,687,748 bytes, with page files the same as the APK's.
  - Every page file in both matches 7fa0e22. Xenogears Dual's 22 page tests pass on the built page. On Link's 228 saved states there is no page error, and it differs from 2.0.0.30 on the MAP tab only, in 92 states, each with a hint or room marks that changed.
  - The 3D map test's pause checks, run on a quiet PC, pass: the menu's longest pause is 69 ms with a .chd and 83 ms with a .cdzs.

## 2.0.0.32 (30 Dec 2026, not built yet)

What the playthrough of 28 and 29 Dec had left open: names and tips in fights, room names, and marks beside their doors.
Played in the PC test version; not seen on a device yet.

- **Fights:**
  - Against Dora, two of Bart's pilots fight beside Fei. The game gives both the number of grown-up Emeralda, and Link showed them as
    Emeralda. They are "Guest" now: no picture, no deathblow list, and their final blows aren't counted for Emeralda.
  - The red Gear Bart meets alone in the desert has a tip: the fight can't be won and ends by itself. Its name stays hidden, as before.
  - Alpha Weltall has a tip: 99,984 HP, losing is fine, a win can bring a Slayer Robe (a 30% drop, so hint 295 says "can" too).
- **Battle arena:** the names come from the two fighters themselves, not from the Gears picked for the match. In the tutorial the opponent
  showed as VIERGE and is TIN ROBO. Checked in the tutorial, three bouts of the story and Bonus Battling with another Gear picked.
- **Room names:** Desert Assault West (181), Train Roof (197), Air Duct Entrance (251), Engine Room #2 (286) and Rico's Gear Dock (296).
- **Story hints 352 and 353** (the tunnels before Deus) say where the G-GodsonAmmo and the Pilot Shield are.
- **Room 316:** the first win brings one certain item, and the list no longer names the two that only a later win can bring.
- **Door marks** on the doors themselves, not on the place the party comes out: Bledavik's outskirts (101), Aphel Aura (424, with its hidden
  lift) and three more Shevat rooms (444, 445, 447). Each was walked into in the game, but for the hidden lift, read from the room's script.
- **Door conditions** written again from the rooms' scripts, with the doors of 29 Dec: three ways changed (318 to 310, 312 to 317, 361 to 362).
- No tip for the two Eagle Gunners: there is no sound advice for them yet.
