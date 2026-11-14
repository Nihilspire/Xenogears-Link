# Story Hint Editor

A page for one job: the story hints' text, their pages (rooms and green spots) and the guide line. It draws each room from the player's
own disc, as the Room Viewer does, and draws the line with Link's own route code, so what it shows is what the app shows.

- **Left:** every hint in story order, with filters: still to check (a "?" note), changed here, a page with no way through doors
  from the page before, and hints with waypoints.
- **Middle:** the page's room from the disc (picture and walkable floor), its doors (red inside when the door's script test says it's
  shut), the green spots, the waypoints, the party and the green line. The bar above it shows the way through doors from the page
  before; click a room there to see the line in it.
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

Edits are also kept in the browser (localStorage) until exported or cleared. The export is the Room Viewer's hint edits format plus
`way`; `import_hints.js` reads both.

## Build and test
    node tools/hint_editor/mk.js ["../Xenogears Story Hint Editor.html"]   # editor_src.html + editor.js + Link's data and route code
    node tools/hint_editor/check_syntax.js
    python3 tools/hint_editor/test_editor.py [shots dir]                    # headless, with the disc (XG_DISC or ~/xgtmp/retail.bin)

`mk.js` copies `parseMap`, `hintParts`, `route2d` with the waypoint functions, and `routeBest` .. `routeOut` out of `app/index.html`,
and stops if it can't find them. Rebuild after any change to those, or to the data files. The arrival spots, spot check, FAQ room
names and switch index come from the Room Viewer's `data.js`: run its `mkdata.js` first when `exits.js` has changed.
