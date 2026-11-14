"""Story Hint Editor, headless (Playwright Chromium): the built page with the real disc.
Checks: every hint listed; a hint's pages; the disc opens and a room's floor and picture are drawn from it; Link's line to a green spot;
a page whose line fails (Babel's walkway) gets one with waypoints; spot and waypoint edits undo and redo; text edits keep the cursor;
the export goes through tools/app/import_hints.js --dry; no page errors.
   python3 tools/hint_editor/test_editor.py [shots dir]     (disc: XG_DISC, else ~/xgtmp/retail.bin)"""
import os, sys, json, subprocess
from playwright.sync_api import sync_playwright
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(H, '..', '..'))
PAGE = 'file://' + os.path.join(H, 'xenogears-hint-editor.html')
DISC = os.environ.get('XG_DISC') or os.path.expanduser('~/xgtmp/retail.bin')
OUT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else 'shots'); os.makedirs(OUT, exist_ok=True)
res, errs = {}, []
def check(n, c, x=''):
    res[n] = bool(c); print(('PASS ' if c else 'FAIL ') + n, '' if x == '' else x, flush=True)
def room_ready(pg, timeout=90000):
    pg.wait_for_function("(()=>{var r=HE.RC()[HE.S.view];return r&&!r.busy&&(r.m||r.none)})()", timeout=timeout)
def pic_ready(pg, timeout=120000):
    pg.wait_for_function("(()=>{var r=HE.RC()[HE.S.view];return r&&(r.pic||r.pic===false)})()", timeout=timeout)
with sync_playwright() as p:
    br = p.chromium.launch(args=['--disable-gpu'])
    ctx = br.new_context(viewport={'width': 1500, 'height': 900}, accept_downloads=True)
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(PAGE); pg.wait_for_timeout(1000)
    pg.evaluate("document.getElementById('help').hidden=true;localStorage.clear()")
    n = pg.evaluate("document.querySelectorAll('.hi').length")
    check('every hint is listed', n >= 140, n)
    pg.evaluate("HE.pick(8)"); pg.wait_for_timeout(200)
    tabs = pg.evaluate("[...document.querySelectorAll('.tab[data-pg]')].map(b=>b.textContent)")
    check("hint 8 shows its page (Alice's House)", any('Alice' in t for t in tabs), tabs)
    pg.screenshot(path=OUT + '/he_1_nodisc.png')
    # the disc
    pg.set_input_files('#discFile', DISC)
    pg.wait_for_function("HE.S.disc!=null", timeout=120000)
    check('the disc opens', True)
    room_ready(pg)
    m = pg.evaluate("(()=>{var r=HE.RC()[HE.S.view];return r.m?{nt:r.m.nt,view:HE.S.view}:null})()")
    check('the room floor is read from the disc', m and m['nt'] > 10, m)
    pic_ready(pg)
    check('the room picture is drawn from the disc', pg.evaluate("!!HE.RC()[HE.S.view].pic"))
    L = pg.evaluate("(()=>{var L=HE.line();return L&&{ok:L.ok,mesh:L.mesh,n:L.pts&&L.pts.length,tg:L.tg&&L.tg.kind,why:L.why}})()")
    check("Link's line runs to the green spot on the floor", L and L['ok'] and L['mesh'] and L['tg'] == 'spot', L)
    pg.screenshot(path=OUT + '/he_2_room.png')
    # a spot: add, undo, redo
    before = pg.evaluate("HE.cur(8).path[0][1].length")
    pg.evaluate("HE.setTool('spot');HE.toolClick(-60,40)")
    after = pg.evaluate("HE.cur(8).path[0][1].length")
    pg.evaluate("HE.undo()"); und = pg.evaluate("HE.cur(8).path[0][1].length")
    pg.evaluate("HE.redo()"); red = pg.evaluate("HE.cur(8).path[0][1].length")
    check('a spot adds, undoes and redoes', after == before + 1 and und == before and red == after, (before, after, und, red))
    check('the hint shows as changed', pg.evaluate("HE.changed(8)"))
    pg.evaluate("HE.undo()")
    # typing keeps the cursor in the text box
    pg.click('#ta'); pg.keyboard.press('End'); pg.keyboard.type(' Test.')
    foc = pg.evaluate("document.activeElement&&document.activeElement.id")
    note = pg.evaluate("HE.cur(8).note")
    check('typing edits the hint and keeps the cursor', foc == 'ta' and note.endswith('Test.'), (foc, note[-40:]))
    pv = pg.evaluate("document.querySelectorAll('#pv .p').length")
    check('the page preview follows the text', pv >= 2, pv)
    pg.click('#q')  # leave the text box
    # Babel's walkway: hint 174, page room 406 (no floor line in the study)
    pg.evaluate("HE.pick(174)"); pg.wait_for_timeout(200)
    P = pg.evaluate("HE.pages(174).map(p=>p[0])")
    i406 = P.index(406) if 406 in P else -1
    check('hint 174 has the walkway page (406)', i406 >= 0, P)
    if i406 >= 0:
        pg.evaluate("HE.selPage(%d)" % i406); room_ready(pg)
        L0 = pg.evaluate("(()=>{var L=HE.line();return L&&{ok:L.ok,why:L.why,tg:L.tg&&L.tg.kind}})()")
        print('  406 before waypoints:', L0)
        box = pg.evaluate("(()=>{var m=HE.RC()[406].m;return m&&m.box})()")
        sp = pg.evaluate("HE.cur(174).path[%d][1]" % i406)
        party = pg.evaluate("HE.S.party[406]")
        # waypoints: from the party along the room to the target, in thirds
        tgt = sp[0] if sp else [ (box[0]+box[1])/2, (box[2]+box[3])/2 ]
        pts = [[party['x'] + (tgt[0]-party['x'])*f, party['z'] + (tgt[1]-party['z'])*f] for f in (0.33, 0.66)]
        pg.evaluate("HE.setTool('way')")
        for q in pts: pg.evaluate("HE.toolClick(%d,%d)" % (round(q[0]), round(q[1])))
        W = pg.evaluate("HE.cur(174).way[406]")
        L1 = pg.evaluate("(()=>{var L=HE.line();return L&&{ok:L.ok,ways:L.ways,straight:L.straight,n:L.pts&&L.pts.length}})()")
        check('waypoints in room 406 give a line', W and len(W) == 2 and L1 and L1['ok'] and L1['ways'] == 2, (W, L1))
        pic_ready(pg); pg.screenshot(path=OUT + '/he_3_waypoints.png')
    # export, then import_hints.js --dry on it
    with pg.expect_download() as dl:
        pg.click('#bExport')
    path = os.path.join(OUT, dl.value.suggested_filename); dl.value.save_as(path)
    J = json.load(open(path))
    check('the export has the changed hints', '8' in J['steps'] and '174' in J['steps'] and J['steps']['174']['way'].get('406'), list(J['steps']))
    r = subprocess.run(['node', os.path.join(ROOT, 'tools', 'app', 'import_hints.js'), path, '--dry'], capture_output=True, text=True)
    print('  ' + r.stdout.strip().replace('\n', '\n  ')[:1500])
    check('import_hints.js reads the export (dry run)', r.returncode == 0 and '2 steps changed' in r.stdout and '"406":' in r.stdout, r.stderr[-300:])
    # an edits file goes back in
    n2 = pg.evaluate("(t)=>{localStorage.clear();return HE.importText(t,'test')}", open(path).read())
    check('the export loads back in', n2 == 2, n2)
    pg.screenshot(path=OUT + '/he_4_final.png')
    br.close()
check('no page errors', not errs, errs[:3])
print('ALL PASS' if all(res.values()) else '%d FAILED' % list(res.values()).count(False))
