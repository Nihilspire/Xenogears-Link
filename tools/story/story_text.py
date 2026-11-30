#!/usr/bin/env python3
"""LOG > RECAP's recaps (app/www/story.js; the page was called STORY at first) as a text file to edit by hand, and back.
  python3 story_text.py export OUT.txt     story.js -> text
  python3 story_text.py import IN.txt      text -> story.js, after checking it (--dry: check and show the changes only)
The text: a "## N Title (steps a to b)" line heads each chapter, then one sentence a line, "[step] sentence". The step is the first
story step at which the sentence shows while that chapter is the current one; a finished chapter shows all its sentences. Lines
starting with # are notes and are ignored, as are blank lines."""
import json, os, re, sys
APP = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'app', 'www')
OKCH = re.compile(r"^[A-Za-z0-9 .,!?'\":()&/%+-]*$")
HEAD = """# Xenogears Link: the recaps in LOG > RECAP, one chapter after another.
# Edit the sentences as you like: change, add or remove lines. Keep each chapter's "##" line as it is.
# Each sentence line is "[step] sentence". The step is the story step from which that sentence shows while the chapter is the
# current one (so it must not show anything the player hasn't seen yet); a finished chapter shows every sentence. Steps go up
# (never down) within a chapter and stay between the chapter's first step and the next chapter's first step.
# The app's font has only A-Z a-z 0-9 space . , ! ? ' " : - ( ) & / % +  (no semicolons, long dashes or curly quotes).
# About 2 to 4 sentences and up to about 55 words a chapter fits the pop-up on small screens.
"""

def load_js(name, var):
    t = open(os.path.join(APP, name), encoding='utf-8').read()
    return json.loads(re.search(r'window\.' + var + r'=(.*?);\s*$', t, re.S).group(1))

def chapters():
    CH = load_js('chapters.js', 'CHAPTERS')
    return [(i, st, title, CH[i + 1][0] if i + 1 < len(CH) else 354) for i, (st, title) in enumerate(CH)]

def export(path):
    S = load_js('story.js', 'STORY'); out = [HEAD]
    for i, st, title, end in chapters():
        out.append('## %d %s (steps %d to %d)' % (i + 1, title, st, end - 1))
        for fr, s in S.get(str(st), []): out.append('[%d] %s' % (fr, s))
        out.append('')
    open(path, 'w', encoding='utf-8', newline='\r\n' if os.name == 'nt' else '\n').write('\n'.join(out))
    print('wrote', path)

def parse(path):
    CHS = chapters(); got, cur, bad = {}, None, []
    for n, ln in enumerate(open(path, encoding='utf-8-sig').read().splitlines(), 1):
        s = ln.strip()
        if not s or (s.startswith('#') and not s.startswith('##')): continue
        m = re.match(r'^##\s*(\d+)\b', s)
        if m:
            k = int(m.group(1)) - 1
            if not 0 <= k < len(CHS): bad.append('line %d: no chapter %s' % (n, m.group(1))); cur = None; continue
            cur = k; got.setdefault(k, []); continue
        m = re.match(r'^\[\s*(\d+)\s*\]\s*(.+)$', s)
        if not m: bad.append('line %d: not "[step] sentence": %s' % (n, s[:60])); continue
        if cur is None: bad.append('line %d: a sentence before any "##" chapter line' % n); continue
        txt = re.sub(r'\s+', ' ', m.group(2)).strip()
        txt = txt.replace('’', "'").replace('‘', "'").replace('“', '"').replace('”', '"').replace('…', '...').replace('—', ' - ').replace('–', '-')
        got[cur].append([int(m.group(1)), re.sub(r'\s+', ' ', txt)])
    warn = []
    for i, st, title, end in CHS:
        v = got.get(i)
        if v is None: bad.append('chapter %d %s: missing' % (i + 1, title)); continue
        prev = st
        for fr, s in v:
            if not st <= fr <= end: bad.append('chapter %d: step %d is outside %d to %d' % (i + 1, fr, st, end))
            if fr < prev: bad.append('chapter %d: step %d comes after %d (steps must not go down)' % (i + 1, fr, prev))
            prev = max(prev, fr)
            if not OKCH.match(s): bad.append('chapter %d: the font has no %s in: %s' % (i + 1, ' '.join(repr(c) for c in sorted(set(c for c in s if not OKCH.match(c)))), s[:60]))
        w = sum(len(s.split()) for fr, s in v)
        if w > 60: warn.append('chapter %d: %d words (long for small screens)' % (i + 1, w))
        if not v: warn.append('chapter %d: no sentences (the pop-up says there is no recap)' % (i + 1))
    return got, bad, warn

def write(got):
    rows = ['%s:%s' % (json.dumps(str(st)), json.dumps(got.get(i, []), ensure_ascii=True, separators=(',', ':'))) for i, st, title, end in chapters()]
    js = ('/* Chapter recaps for LOG > RECAP: chapter\'s first story step (as in chapters.js) -> [[from, sentence]...], one chapter a line.\n'
          '   A sentence shows once the story step is at or past its from, and all of them once the chapter is over. Written from the game\'s\n'
          '   own lines (the room scripts\' dialogue around each story step, pulled from Weltall\'s dumps), not from memory: only what the\n'
          '   player has seen by then, and only letters the app\'s font has (A-Z a-z 0-9 . , ! ? \' " : - ( ) & / % +).\n'
          '   To edit them as text: tools/story/story_text.py export / import. */\n'
          'window.STORY={\n' + ',\n'.join(rows) + '\n};\n')
    open(os.path.join(APP, 'story.js'), 'w', encoding='utf-8', newline='\n').write(js)

def main():
    if len(sys.argv) < 3 or sys.argv[1] not in ('export', 'import'): sys.exit(__doc__)
    if sys.argv[1] == 'export': return export(sys.argv[2])
    got, bad, warn = parse(sys.argv[2])
    for w in warn: print('note:', w)
    for b in bad: print('PROBLEM:', b)
    if bad: sys.exit('story.js not changed: fix the problems above')
    old = load_js('story.js', 'STORY'); ch = 0
    for i, st, title, end in chapters():
        if old.get(str(st)) != got.get(i):
            ch += 1; print('chapter %d %s changed' % (i + 1, title))
            for fr, s in got.get(i, []): print('   [%d] %s' % (fr, s))
    if '--dry' in sys.argv: print('%d chapters would change (--dry: nothing written)' % ch); return
    write(got); print('story.js written: %d chapters changed' % ch)

if __name__ == '__main__': main()
