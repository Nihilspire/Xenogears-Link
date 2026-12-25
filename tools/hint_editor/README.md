# Story Hint Editor

A page for one job: the story hints' text, their pages (rooms and green spots) and the guide line. It draws each room from the player's
own disc, as the Room Viewer does, and draws the line with Link's own route code, so what it shows is what the app shows.

- **Left:** every hint in story order, with filters: still to check (a "?" note), changed here, a page with no way through doors
  from the page before, and hints with waypoints.
- **Middle:** the page's room from the disc (picture and walkable floor), its doors (red inside when the door's script test says it's
  shut), the green spots, the waypoints, the party and the green line. The bar above it shows the way through doors from the page
  before; click a room there to see the line in it.
- **3D** (button or `D`, needs the disc): the room as Link's 3D map draws it, using Link's own `map3d.js` and `three.min.js`, copied
  in by `mk.js`, so it matches the app. The green line is the app's 3D line (`M3.setRoute`, its own floor route on the walk mesh,
  through the same waypoints), which can differ from the flat map's. Drag to turn, right-drag or Shift+drag to move, scroll to zoom,
  `F` to reset. The tools work on the floor under the pointer. `map3d_editor.js` adds what editing needs (`M3.pick`, `M3.routeOn`)
  inside the editor's copy of `map3d.js`; Link's own file is unchanged.
- **Right:** the text and the "checked in the game" tick, with a preview of how Link pages it (one sentence and one room a page); the
  pages; the story step (where it is set, which steps the hint shows for) and the switches its later parts (hsplit.js) and the doors
  on the way (doorif.js) depend on, which can be set to see the doors and the line change; checks, and the spot check from the scripts.

**Waypoints** (`HWAY` in `hints.js`, step -> {room: [[x, z]...]}) are points the line passes through in a room, in order, before the
door or spot it heads for. They mend lines the floor route can't find and steer round what it goes the wrong side of. In the app
(`index.html`: `wayChain`, `routeVia`, `routeWay`; `map3d.js`: `viaRoute`) the line heads for the next point until the party comes within
100 units of it. The editor shows the line as it is on coming into the room.

## Use
Open `xenogears-hint-editor.html` (a copy is `Xenogears Story Hint Editor.html` in the Xenogears folder), open disc 1 (.chd, .bin or
.iso), edit, then **Export**. Put the file into Link with:

    node tools/app/import_hints.js "Xenogears hint edits <date>.json"

Edits are also kept in the browser (localStorage) until they are cleared (Help, Clear all edits) or are in Link; exporting does not clear
them. A kept edit shows in place of Link's own hint, so when Link's hints have changed since, look at the *Changed* filter first and take
back the old ones (Revert this hint). The export is the Room Viewer's hint edits format plus
`way`; `import_hints.js` reads both.

## Build and test
    node tools/hint_editor/mk.js ["../Xenogears Story Hint Editor.html"]   # editor_src.html + editor.js + Link's data and route code
    node tools/hint_editor/check_syntax.js
    python3 tools/hint_editor/test_editor.py [shots dir]                    # headless, with the disc (XG_DISC or ~/xgtmp/retail.bin)

`mk.js` copies `parseMap`, `hintParts`, `route2d` with the waypoint functions, `partOf` .. `partHere`, and `routeBest` .. `routeOut` out
of `app/index.html`, and stops if it can't find them. Rebuild after any change to those, to `map3d.js`, or to the data files. The test needs WebGL in
headless Chromium; it launches it with SwiftShader, as Xenogears Dual's `maps3d_test.py` does. The arrival spots, spot check, FAQ room
names and switch index come from the Room Viewer's `data.js`: run its `mkdata.js` first when `exits.js` has changed.

## After changing hints or doors
    node tools/app/mkways.js [maps folder]            # which part of a room each door and spot is on, lifts and ladders -> mapfix.js
    node tools/app/hint_check.js [--maps folder]      # walks every hint, page by page, with Link's own code
    node tools/app/hint_turn_check.js                 # plays a made-up hint: when its page turns around doors, talks, scenes and fights

`mkways.js` puts what the floor maps don't show into `app/www/mapfix.js`: the lifts, ladders, jumps and drops set by hand in
`ways_src.js`, and which rooms are several places the party can't walk between. `hint_check.js` takes a pretend party through every
hint: the pages must come up in order, and each must have a way to it by doors, the world map, or a scene of the game's
(`hint_moves.json` lists those). The maps folder is `app/www/maps`, which Link's build makes from the disc, or `assets/www/maps` of a
built app; with it, `hint_check.js` also walks each line on the room's floor.
