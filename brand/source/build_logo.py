"""Jostujoo identity v3 (Lalehzar): the Dot, the Persian wordmark and the lockups.

The Persian word «جُسْتُجُو» keeps the drawing of identity v2 (Amiri Bold, emboldened, diamond dots, the long
keshideh, vowel marks in the accent colour). What changes: three inks only, and the dot of «جو» is now a solid red diamond. It waits ahead of
the word (to the left, the direction Persian is read) and never goes back. That diamond alone is the logo.
Its diagonal is the brand's unit of measure: 1 dot.

    python3 build_logo.py ../logo        # writes the SVG files and marks.json (used by build_bible.py)
"""
import os, sys, json
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from shapely import affinity
from shapely.ops import unary_union
import lostdot as LD
from lostdot import to_d

FONTS = os.environ.get('FONTS', os.path.join(HERE, 'fonts'))
LD.FONT = os.path.join(FONTS, 'Amiri-Bold.ttf')
INK, PAPER, RED = '#15120F', '#EFE6D2', '#E5301C'
VOWELS_RED = os.environ.get('VOWELS', 'red') == 'red'      # the vowel marks share the Dot's colour

def fill(role, var): return f'style="fill:var(--{role})"' if var else f'fill="{{{role}}}"'
def dia(cx, cy, h): return f'M{cx:.1f} {cy - h:.1f}L{cx + h:.1f} {cy:.1f}L{cx:.1f} {cy + h:.1f}L{cx - h:.1f} {cy:.1f}Z'

def persian(mode):
    """mode 'journey' = primary (long keshideh), 'ahead' = compact. Same construction as v2, solid dot."""
    L = LD.build(mode=mode, bold=14, hollow=False, ahead_gap=2.0)      # the dot waits exactly 1 dot ahead
    vow = affinity.translate(L['vow'], 0, 55)
    kx, ky = L['kc']; h = L['lost_h'] * 1.55
    return dict(ink=L['ink'], dots=L['dots'], vow=vow, dot=(kx, ky, h), body=L['ink'].bounds, home=L['origin'] + (L['lost_h'],),
                bounds=unary_union([L['ink'], L['dots'], vow, L['knot']]).bounds)

def latin(text, cap, tracking, x0, baseline, x1=None):
    """Caption in Archivo SemiBold as outlines. If x1 is given, the tracking is solved so the word fills x0..x1."""
    path = os.path.join(FONTS, 'Archivo-600.ttf')
    f = TTFont(path); gs = f.getGlyphSet(); order = f.getGlyphOrder()
    font = hb.Font(hb.Face(open(path, 'rb').read()))
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(font, buf, {})
    s = cap / f['OS/2'].sCapHeight
    glyphs = [(order[i.codepoint], p.x_advance * s) for i, p in zip(buf.glyph_infos, buf.glyph_positions)]
    if x1 is not None: tracking = (x1 - x0 - sum(a for _, a in glyphs)) / (len(glyphs) - 1)
    x, out = x0, []
    for name, adv in glyphs:
        pen = SVGPathPen(gs, ntos=lambda v: f'{v:.1f}'); gs[name].draw(TransformPen(pen, (s, 0, 0, -s, x, baseline)))
        out.append(pen.getCommands()); x += adv + tracking
    return ''.join(out), x - tracking

def word_markup(P, var):
    v = 'dot' if VOWELS_RED else 'ink'
    return (f'<path d="{to_d(P["ink"])}{to_d(P["dots"])}" {fill("ink", var)}/><path d="{to_d(P["vow"])}" {fill(v, var)}/>'
            f'<path d="{dia(*P["dot"])}" {fill("dot", var)}/>')

def comp_wordmark(var, mode='journey'):
    P = persian(mode); b = P['bounds']
    return dict(markup=word_markup(P, var), box=b, unit=2 * P['dot'][2], dot=P['dot'], body=P['body'])

def comp_lockup(var):
    """Wordmark with the English name as a small caption, set under the road and as wide as the letters."""
    P = persian('journey'); b = P['bounds']; ib = P['body']; u = 2 * P['dot'][2]
    cap = u * 0.30; top = b[3] + u * 0.55
    d, _ = latin('JOSTUJOO', cap, 0, ib[0] + 6, top + cap, x1=ib[2] - 6)
    return dict(markup=word_markup(P, var) + f'<path d="{d}" {fill("ink", var)}/>', box=(b[0], b[1], b[2], top + cap), unit=u, dot=P['dot'], body=ib)

def comp_dot(var, h=100):
    return dict(markup=f'<path d="{dia(0, 0, h)}" {fill("dot", var)}/>', box=(-h, -h, h, h), unit=2 * h)

def comp_signature(var, h=74):
    """English signature: the name, then the dot ahead of it (to the right, the direction English is read)."""
    cap = 2 * h * 0.62
    d, end = latin('JOSTUJOO', cap, cap * 0.34, 0, cap / 2)
    cx = end + 2 * h * 0.9 + h
    return dict(markup=f'<path d="{d}" {fill("ink", var)}/><path d="{dia(cx, 0, h)}" {fill("dot", var)}/>', box=(0, -h, cx + h, h), unit=2 * h)

COMPONENTS = {'dot': comp_dot, 'wordmark': comp_wordmark, 'wordmark-compact': lambda v: comp_wordmark(v, 'ahead'),
              'lockup': comp_lockup, 'signature': comp_signature}
THEMES = {  # ground: (background, ink, dot)
    'paper': (PAPER, INK, RED),
    'ink': (INK, PAPER, RED),
    'red': (RED, INK, PAPER),          # a red ground means you are inside the dot, so the dot turns to paper
}

def export(key, theme, ground=False):
    comp = COMPONENTS[key](False); bg, ink, dot = THEMES[theme]; b = comp['box']; p = comp['unit']     # clear space: 1 dot
    x, y, w, h = b[0] - p, b[1] - p, b[2] - b[0] + 2 * p, b[3] - b[1] + 2 * p
    body = comp['markup'].replace('{ink}', ink).replace('{dot}', dot)
    rect = f'<rect x="{x:.0f}" y="{y:.0f}" width="{w:.0f}" height="{h:.0f}" fill="{bg}"/>' if ground else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x:.0f} {y:.0f} {w:.0f} {h:.0f}">{rect}{body}</svg>\n'

if __name__ == '__main__':
    od = sys.argv[1]; os.makedirs(od, exist_ok=True)
    for key in COMPONENTS:
        for t in THEMES:
            open(f'{od}/jostujoo-{key}-{t}.svg', 'w').write(export(key, t))
    for name, bg, dot, r in (('favicon', INK, RED, 0.16), ('avatar', PAPER, RED, 0)):      # the dot alone
        s = 640
        open(f'{od}/{name}.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-s/2:.0f} {-s/2:.0f} {s} {s}">'
            f'<rect x="{-s/2:.0f}" y="{-s/2:.0f}" width="{s}" height="{s}" rx="{s*r:.0f}" fill="{bg}"/><path d="{dia(0, 0, 100)}" fill="{dot}"/></svg>\n')
    marks = {}
    for key in COMPONENTS:
        c = COMPONENTS[key](True)
        marks[key] = {k: ([round(float(x), 1) for x in v] if isinstance(v, tuple) else v) for k, v in c.items()}
    for mode, key in (('journey', 'parts'), ('ahead', 'parts-compact')):       # separate layers, for the diagrams in the bible
        P = persian(mode)
        marks[key] = dict(ink=to_d(P['ink']), dots=to_d(P['dots']), vow=to_d(P['vow']), dot=[round(v, 1) for v in P['dot']],
                          home=[round(v, 1) for v in P['home']], body=[round(v, 1) for v in P['body']], box=[round(v, 1) for v in P['bounds']])
    json.dump(marks, open(os.path.join(HERE, 'marks.json'), 'w'), ensure_ascii=False)
    print('wrote', od, 'and marks.json')
