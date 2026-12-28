"""Doors with conditions: app/www/doorif.js, the If tests the room scripts put around each room change that exits.js has a door for.

Many places are separate rooms at different points of the story (Nisan and occupied Nisan, Bledavik before and after the festival),
and exits.js keeps a door to each version at the same spot. The room scripts pick one with a test on the story step or a switch.
This writes those tests so the route search (index.html routeHop) can skip a door the game keeps shut at that point.

Input: the room scripts as text, one file per room (m<room>.txt), from Weltall's WeltallMapText dumper.
  python3 tools/field/mkdoorif.py DUMP_DIR [--dry]

For every literal room change (ChangeMap / ChangeMapTransition / EnterDoor to room B) the If tests it sits inside are read:
a change between an `If ... else L` and L is under that test holding; a change after L, before the target of a `Jump` that ends
the then-branch, is under it failing. Tests kept:
  IfAccGreater / IfAccLess / IfAccEqual #n   the story step against n
  If var[x] <op> #n                          a script variable from 0x60 up to 0x3FF (below 0x60 they're the engine's own:
                                             entrance, position checks, menu choice; from 0x400 up the room's own locals)
Any other test is left out, which can only make a way more open. So is a test on a switch room A's own scripts change, since the
party can open that way there (a door that opens the first time you walk up to it), unless the door shares its spot with a door to
another room: there the tests pick which version of a place the game sends you to, and only the door's own room changes count
(a door actor's EnterDoor, or a change after a trigger-zone test), not a scene that ends by moving the party to that room. And a way
that leads to another room when its test fails, one exits.js has no door for (so it was with room 101's gate until Dec 2026: 102
before step 75, 103 after, and only 103 was in exits.js), gets no test: the door is the one to walk to either way, and a test would
only send the line round by another way. Those are listed, to add the missing door at the same spot. A pair
A>B gets an entry only when every change from A to B that counts sits under at least one kept test: a way with an unguarded
change, or one under tests Link can't read, stays always open. The ways in BY_HAND below get the tests given there instead: most
of those doors were added to exits.js by hand (Dec 2026), and their tests come from the story steps and the guides.
Same rules as Xenogears Dual's tests/scripts/door_guards.py (the Nov 2026 hint study), which checked them against walks in play."""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
EXITS_JS = os.path.join(HERE, '..', '..', 'app', 'www', 'exits.js')
OUT_JS = os.path.join(HERE, '..', '..', 'app', 'www', 'doorif.js')

# set by hand, over what the scripts give: a door the scripts don't show, or one that only a story step or a switch opens.
# 'A>B@x,z': only the door at (x, z), where another door leads to the same room
BY_HAND = {
    # Bledavik before and after the festival has the same gates; so has the castle's forecourt
    '101>102': [[['s', '<', 75]]], '101>103': [[['s', '>=', 75]]], '101>132': [[['s', '>=', 75]]],
    # the well and the grate in Bledavik are locked before the Well Key; the nun's window onto the roof is a way out only
    '102>130': [[['s', '>=', 66], ['s', '<=', 90]]], '125>130': [[['s', '>=', 66], ['s', '<=', 90]]],
    '102>105': [[['s', '<', 0]]], '103>105': [[['s', '<', 0]]],
    # Fatima Castle: the courtyard's north doors are locked while Bart is inside; the ladder to the waterways is open only then
    '133>156': [[['s', '<', 70]], [['s', '>', 72]]], '133>147': [[['s', '>=', 70], ['s', '<', 75]]],
    # the Thames: a scene leaves by the supply entrance at step 143, and at 148 the exterior leads to the Armor Ground's other version
    '318>319': [[['s', '!=', 143]]], '319>316': [[['s', '!=', 148]]], '319>320': [[['s', '==', 148]]],
    # the Yggdrasil's hatch leads to Nisan's dock while the ship lies there (at 87 it leads to room 283)
    '302>96': [[['s', '>=', 81], ['s', '<', 87]]],
    # Merkava, after Ramsus: the script's test there is an old scene's (None: always open)
    '710>711': None,
    # Shevat under attack: the big lift stops at the Emergency Shaft
    '438>437': [[['s', '!=', 179]]],
    # Solaris: the fall into the sewer
    '509>510': [[['s', '>=', 213], ['s', '<=', 215]]],
    # Anima Relic 1: a B lock on the hallway's door to the elevator, not on the one to the walkway; the door between the two halves of the
    # Area A Control Room, an A lock (ways_src.js has it as a way from the room to itself)
    '632>634@0,-888': [[[524, '&', 4]]], '629>629@92,44': [[[524, '&', 2]]], '629>629@222,44': [[[524, '&', 2]]],
    # Anima Relic 2: the lower door of the control room, under the switches: a way out only
    '649>648': [[['s', '<', 0]]],
}

LINE = re.compile(r'^\s+(\w+)\s*(.*?)\s*;\s*([0-9A-F]+)')
def parse(path):
    """the scripts of one room: lists of (op, args, offset), with ('LABEL', name, None) where a label stands"""
    out, cur = [], None
    for ln in open(path, encoding='utf-8', errors='replace'):
        m = re.match(r'^actor (\d+) script (\d+):', ln)
        if m: cur = []; out.append(cur); continue
        m = re.match(r'^(L[0-9A-F]+):', ln.strip())
        if m and cur is not None: cur.append(('LABEL', m.group(1), None)); continue
        if cur is None: continue
        m = LINE.match(ln)
        if m: cur.append((m.group(1), m.group(2), int(m.group(3), 16)))
    return out

COND = re.compile(r'^(.*?)\s+else\s+(L[0-9A-F]+)$')
def guard_of(op, args):
    """(test, label jumped to when it fails); test = ['s', op, n], [var, op, n] or None for one Link can't read"""
    if op in ('IfAccGreater', 'IfAccLess', 'IfAccEqual'):          # printed "IfAccLess #90 L00EF"
        m = re.match(r'#(-?\d+)\s+(L[0-9A-F]+)$', args)
        if not m: return 'skip', None
        return ['s', {'IfAccGreater': '>', 'IfAccLess': '<', 'IfAccEqual': '=='}[op], int(m.group(1))], m.group(2)
    m = COND.match(args)
    if not m: return 'skip', None
    c, lab = m.group(1).strip(), m.group(2)
    if op == 'If':
        v = re.match(r'var\[([0-9A-F]+)\]\s*(==|!=|<=|>=|<|>|&)\s*#(-?\d+)$', c)
        if v and 0x60 <= int(v.group(1), 16) < 0x400: return [int(v.group(1), 16), v.group(2), int(v.group(3))], lab
    return None, lab

NOT = {'>': '<=', '<': '>=', '==': '!=', '!=': '==', '>=': '<', '<=': '>', '&': '!&', '!&': '&'}
CHANGE = ('ChangeMap', 'ChangeMapTransition', 'EnterDoor')
def changes(script):
    """[(destination room, [tests, None for one Link can't read], door)] for each literal room change in one script; door: a door
    actor's EnterDoor or a change after a trigger-zone test (IfLeaderInArea...), not the room change at the end of a scene"""
    pos = {s[1]: i for i, s in enumerate(script) if s[0] == 'LABEL'}
    zone = [i for i, s in enumerate(script) if s[0].startswith('IfLeaderInArea')]
    ifs = []
    for i, (op, a, off) in enumerate(script):
        if op.startswith('If') and op != 'IfButtonHeld':
            g, lab = guard_of(op, a)
            if g != 'skip' and lab in pos: ifs.append((i, pos[lab], g))
    out = []
    for i, (op, a, off) in enumerate(script):
        if op not in CHANGE: continue
        toks = a.split()
        if op == 'EnterDoor': toks = toks[1:]
        if len(toks) < 2 or not toks[0].startswith('#') or not toks[1].startswith('#'): continue
        gs = []
        for q, l, g in ifs:
            if q < i < l: gs.append(g)                              # inside the then-branch: the test holds
            elif l <= i:
                j = l - 1                                           # then-branch ends with a Jump past this change: the test failed
                while j > q and script[j][0] == 'LABEL': j -= 1
                if script[j][0] == 'Jump' and script[j][1] in pos and pos[script[j][1]] > i:
                    gs.append(None if g is None else g[:1] + [NOT[g[1]]] + g[2:])
        out.append((int(toks[0][1:]), gs, op == 'EnterDoor' or any(z < i for z in zone)))
    return out

VAR = re.compile(r'var\[([0-9A-F]+)\]')
def build(dump_dir):
    """{(A, B): [(door, [tests], {other rooms}), ...]}, one per room change from A to B, unreadable tests dropped (other rooms: where
    the same script sends the party instead when one of those tests fails); and {A: variables A's scripts
    may change} (any op but an If that names the variable: a few only read it, which can only leave a way more open)"""
    res, sets = {}, {}
    for p in sorted(os.listdir(dump_dir)):
        m = re.match(r'^m(\d+)\.txt$', p)
        if not m: continue
        a = int(m.group(1))
        for sc in parse(os.path.join(dump_dir, p)):
            ch = [(b, [g for g in gs if g is not None], door) for b, gs, door in changes(sc)]
            for b, gs, door in ch:
                # the other rooms this script sends the party to under the opposite of one of this change's tests: the other
                # version this way leads to (room 101's gate: 102 before step 75, 103 from then on)
                alt = {c for c, hs, d in ch if c != b and any(h[0] == t[0] and h[2] == t[2] and h[1] == NOT[t[1]] for t in gs for h in hs)}
                res.setdefault((a, b), []).append((door, gs, alt))
            for op, args, off in sc:
                if op != 'LABEL' and not op.startswith('If'): sets.setdefault(a, set()).update(int(v, 16) for v in VAR.findall(args or ''))
    return res, sets

def twins(E):
    """{(A, B)} for doors that share their spot (within 40, as index.html roomExits joins them) with a door to another room"""
    out = set()
    for a, L in E.items():
        L = [e for e in L if e[0] is not None and e[2] >= 0]
        for e in L:
            for f in L:
                if f[2] != e[2] and abs(f[0] - e[0]) < 40 and abs(f[1] - e[1]) < 40: out.add((int(a), e[2]))
    return out

def key(t): return json.dumps(t)
def simplify(alts):
    """drop repeats and any list that holds whenever a shorter one does (a superset of its tests)"""
    u = []
    for a in alts:
        a = sorted({key(t): t for t in a}.values(), key=key)
        if a not in u: u.append(a)
    keep = []
    for a in u:
        s = {key(t) for t in a}
        if not any(b is not a and {key(t) for t in b} < s for b in u): keep.append(a)
    return keep

def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args: print(__doc__); sys.exit(1)
    dry = '--dry' in sys.argv
    E = json.loads(re.search(r'window\.EXITS=(\{.*\});', open(EXITS_JS, encoding='utf-8').read(), re.S).group(1))
    pairs = sorted({(int(a), e[2]) for a, L in E.items() for e in L if e[2] >= 0})
    G, S = build(args[0]); T = twins(E)
    out, free, none, own, scene, missing = {}, 0, 0, set(), set(), {}
    PA = set(pairs)
    for a, b in pairs:
        ch = G.get((a, b))
        if not ch: none += 1; continue
        if (a, b) in T:
            # at a spot shared with another version's door, the door's own room change is the one that counts: a scene that ends
            # by moving the party there (Nisan's community hall, 88, has two after its door's test) says nothing about the door
            dl = [c for c in ch if c[0]]
            if dl and len(dl) < len(ch): scene.add((a, b)); ch = dl
        # when the test fails, does this way lead to another version exits.js has no door for? Then the door is the right one to
        # walk to either way, and a test would only send the line round by another way (room 101 before step 75: through the
        # castle sewer): no test for it, and the missing door is listed
        gone = {c for door, gs, alt in ch for c in alt if (a, c) not in PA}
        if gone: missing[(a, b)] = sorted(gone); continue
        gl = [gs for door, gs, alt in ch]
        if (a, b) not in T:
            # a switch this room's own scripts set is one the party can change here (room 255: the way to 259 opens the first time
            # the party walks up to it), so it doesn't shut the way; doors that share their spot with a door to another version
            # of a room keep every test, as those tests pick the version
            kept = [[t for t in gs if t[0] == 's' or t[0] not in S.get(a, ())] for gs in gl]
            if kept != gl: own.add((a, b))
            gl = kept
        if any(not gs for gs in gl): free += 1; continue
        out['%d>%d' % (a, b)] = simplify(gl)
    num = lambda k: tuple(int(n) for n in re.findall(r'-?\d+', k))          # 'A>B@x,z' -> (A, B, x, z)
    at = {(int(a), e[2], e[0], e[1]) for a, L in E.items() for e in L}
    given = {k: v for k, v in BY_HAND.items() if (num(k) in at if '@' in k and num(k)[0] != num(k)[1] else num(k)[:2] in PA or num(k)[0] == num(k)[1])}
    out.update(given); out = {k: out[k] for k in sorted((k for k in out if out[k]), key=num)}
    print('set by hand: %d%s' % (len(given), '' if len(given) == len(BY_HAND) else '; no such way in exits.js: ' + ' '.join(k for k in BY_HAND if k not in given)))
    used = sorted({t[0] for v in out.values() for al in v for t in al if t[0] != 's'})
    print('exits.js ways %d: %d with conditions, %d always open in the scripts, %d not found as a literal change, %d with no door to their other version' % (len(pairs), len(out), free, none, len(missing)))
    print('ways sharing a spot with a door to another room: %d (%d with scene room changes left out); ways with a test left out as the room sets that switch itself: %d' % (len(T), len(scene), len(own)))
    print('variables tested:', ' '.join('%X' % v for v in used))
    if missing:
        print('left without a test because exits.js has no door to the other version (add it at the same spot to give these a test):')
        for (a, b), cs in sorted(missing.items()): print('  %d>%d: also leads to %s' % (a, b, ', '.join(map(str, cs))))
    body = ','.join('"%s":%s' % (k, json.dumps(v, separators=(',', ':'))) for k, v in out.items())
    js = ('/* Doors with conditions (tools/field/mkdoorif.py, from the room scripts\' If tests around each room change).\n'
          '   "A>B": the way from room A to room B is open when one of its lists holds; a list holds when all its tests do.\n'
          '   A test is ["s", op, n] (the story step) or [v, op, n] (script variable v, a byte offset into the variables: the live copy\n'
          '   0x800C3A68 in a room, else the saved copy 0x8006EF64). op "&" = any of n\'s bits set, "!&" = none of them.\n'
          '   "A>B@x,z" is for the door at (x, z) only, where another one leads to the same room. A way with no entry is always open. */\n'
          'window.DOORIF={%s};\n' % body)
    if dry: print(js[:600]); return
    open(OUT_JS, 'w', encoding='utf-8', newline='\n').write(js)
    print('->', os.path.normpath(OUT_JS), len(js), 'bytes')

if __name__ == '__main__':
    main()
