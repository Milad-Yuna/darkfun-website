"""Build the Jostujoo brand bible (v3) from the parts in bible/.

    python3 build_bible.py ../brand-bible.html

Template syntax, kept deliberately small:
  [[فارسی||English]]      a string written twice, natively; the page shows the one for its language
  {{use:wordmark}}        a mark from marks.json, drawn with the current ground's --ink and --dot
  {{fig:anatomy}}         a diagram drawn here from the wordmark's real geometry (see FIGURES)
  {{n:key}}               a number measured from the artwork (see NUMBERS)
  {{at:frame|x,y,w,h|px,py|s}}   place a dot of size s on a frame's point of interest (see POINTS), for a picture
                          that covers the box x,y,w,h (in cqw) with object-position px% py%
"""
import os, re, sys, json

HERE = os.path.dirname(os.path.abspath(__file__))
M = json.load(open(os.path.join(HERE, 'marks.json')))
PARTS = ['00-head.html', '01-brand.html', '02-system.html', '03-applications.html', '04-foot.html']
P = M['parts']; U = M['wordmark']['unit']; H = U / 2
bx = M['wordmark']['box']; body = P['body']; dot = P['dot']; home = P['home']

def dia(cx, cy, h): return f'M{cx:.1f} {cy - h:.1f}L{cx + h:.1f} {cy:.1f}L{cx:.1f} {cy + h:.1f}L{cx - h:.1f} {cy:.1f}Z'
def vb(pad, box=bx): return f'{box[0] - pad:.0f} {box[1] - pad:.0f} {box[2] - box[0] + 2 * pad:.0f} {box[3] - box[1] + 2 * pad:.0f}'
INK = 'style="fill:var(--ink)"'; DOT = 'style="fill:var(--dot)"'
LINE = 'fill="none" style="stroke:var(--ink)" stroke-width="7" stroke-dasharray="26 22"'
def word(ink=INK, with_dot=True, dot_at=None, dot_shape=None):
    d = dot_at or dot
    m = f'<path d="{P["ink"]}{P["dots"]}" {ink}/><path d="{P["vow"]}" {DOT}/>'        # vowel marks share the Dot's colour
    if with_dot: m += dot_shape or f'<path d="{dia(*d)}" {DOT}/>'
    return m
def label(x, y, fa, en, anchor='middle', size=120):
    return (f'<text x="{x:.0f}" y="{y:.0f}" text-anchor="{anchor}" font-size="{size}" class="fa" style="fill:var(--ink)">{fa}</text>'
            f'<text x="{x:.0f}" y="{y:.0f}" text-anchor="{anchor}" font-size="{size * .82:.0f}" class="en" style="fill:var(--ink)">{en}</text>')

def fig_anatomy():
    """The word, the empty place under «ج», and the dot one dot ahead."""
    hx, hy, hh = home; dx, dy, dh = dot
    m = word()
    m += f'<path d="{dia(hx, hy, hh * 1.25)}" {LINE}/>'                                             # the empty home
    m += f'<path d="M{hx:.0f} {hy + hh * 1.25:.0f}V{bx[3] + 330:.0f}" {LINE}/>' + label(hx, bx[3] + 480, 'جای خالی نقطه', 'the empty place')
    m += f'<path d="M{dx:.0f} {dy + dh:.0f}V{bx[3] + 330:.0f}" {LINE}/>' + label(dx, bx[3] + 480, 'نقطه', 'the Dot')
    m += f'<path d="M{dx + dh:.0f} {dy:.0f}H{body[0]:.0f}" style="stroke:var(--dot)" stroke-width="10"/>'
    return f'<svg class="fig" viewBox="{bx[0] - 420:.0f} {bx[1] - 60:.0f} {bx[2] - bx[0] + 600:.0f} {bx[3] - bx[1] + 640:.0f}" role="img" aria-label="Anatomy of the wordmark">{m}</svg>'

def fig_clear():
    """Clear space: one dot on every side."""
    x0, y0, x1, y1 = bx[0] - U, bx[1] - U, bx[2] + U, bx[3] + U
    m = f'<rect x="{x0:.0f}" y="{y0:.0f}" width="{x1 - x0:.0f}" height="{y1 - y0:.0f}" {LINE}/>'
    m += f'<rect x="{bx[0]:.0f}" y="{bx[1]:.0f}" width="{bx[2] - bx[0]:.0f}" height="{bx[3] - bx[1]:.0f}" {LINE} opacity=".45"/>'
    for cx, cy in ((x0 + H, (y0 + y1) / 2), (x1 - H, (y0 + y1) / 2), ((x0 + x1) / 2, y0 + H), ((x0 + x1) / 2, y1 - H)):
        m += f'<path d="{dia(cx, cy, H)}" fill="none" style="stroke:var(--dot)" stroke-width="9"/>'
    return f'<svg class="fig" viewBox="{x0 - 30:.0f} {y0 - 30:.0f} {x1 - x0 + 60:.0f} {y1 - y0 + 60:.0f}" role="img" aria-label="Clear space of one dot">{m + word()}</svg>'

def fig_measure():
    """The wordmark measured with its own dot, the way a calligrapher measures letters."""
    m = word()
    n_w = (body[2] - body[0]) / U; n_h = (body[3] - body[1]) / U
    y = bx[3] + U * 1.1
    for i in range(int(n_w + 0.999)):
        m += f'<path d="{dia(body[2] - H - i * U, y, H * .9)}" fill="none" style="stroke:var(--ink)" stroke-width="7"/>'
    x = bx[2] + U * 1.1
    for i in range(int(n_h + 0.999)):
        m += f'<path d="{dia(x, body[3] - H - i * U, H * .9)}" fill="none" style="stroke:var(--ink)" stroke-width="7"/>'
    m += f'<path d="{dia(dot[0] + U, dot[1], H * .9)}" fill="none" style="stroke:var(--dot)" stroke-width="9"/>'       # the 1-dot gap
    return f'<svg class="fig" viewBox="{bx[0] - 60:.0f} {bx[1] - 40:.0f} {bx[2] - bx[0] + U * 2 + 120:.0f} {bx[3] - bx[1] + U * 2 + 80:.0f}" role="img" aria-label="The wordmark measured in dots">{m}</svg>'

def dont(kind):
    hx, hy, hh = home; dx, dy, dh = dot
    if kind == 'home': m = word(dot_at=(hx, hy, hh))                                   # the dot put back
    elif kind == 'behind': m = word(dot_at=(bx[2] + U + dh, dy, dh))                   # the dot behind the word
    elif kind == 'round': m = word(dot_shape=f'<circle cx="{dx}" cy="{dy}" r="{dh * .8:.0f}" {DOT}/>')
    elif kind == 'hollow': m = word(dot_shape=f'<path d="{dia(dx, dy, dh)}{dia(dx, dy, dh * .5)}" fill-rule="evenodd" {DOT}/>')
    elif kind == 'red': m = word(ink=DOT)                                              # the word in red
    elif kind == 'two': m = word() + f'<path d="{dia(dx - U * 1.5, dy, dh)}" {DOT}/>'  # a second dot
    box = (bx[0] - (U * 1.7 if kind == 'two' else 0), bx[1], bx[2] + (U * 2.2 if kind == 'behind' else 0), bx[3])
    return f'<svg class="fig" viewBox="{vb(U * .6, box)}" aria-hidden="true">{m}</svg>'

FIGURES = {'anatomy': fig_anatomy, 'clear': fig_clear, 'measure': fig_measure,
           **{f'dont-{k}': (lambda k=k: dont(k)) for k in ('home', 'behind', 'round', 'hollow', 'red', 'two')}}
fa_digits = lambda s: str(s).translate(str.maketrans('0123456789.', '۰۱۲۳۴۵۶۷۸۹٫'))
def num(v, nd=1):
    s = f'{v:.{nd}f}'
    return f'<span class="fa">{fa_digits(s)}</span><span class="en">{s}</span>'
NUMBERS = {'word-w': num((body[2] - body[0]) / U), 'word-h': num((body[3] - body[1]) / U), 'dot-ratio': num(dot[2] / home[2], 2)}

POINTS = {   # where the eye should go in each frame, as fractions of its width and height
    'woman': (0.218, 0.468),      # the earring
    'eye': (0.527, 0.478),        # the glint in the pupil
    'cinema': (0.515, 0.20),      # the projector window
    'falconer': (0.405, 0.215),   # the falcon
    'bazaar': (0.515, 0.745),     # the pool of light at her feet
    'man': (0.855, 0.555),        # the lens
    'singer': (0.317, 0.355),     # the microphone
    'tea': (0.65, 0.52),          # the glass
    'road': (0.51, 0.575),        # the end of the road
    'pomegranate': (0.61, 0.33),
}
def at(spec):
    from PIL import Image
    name, box, pos, size = spec.split('|')
    x, y, w, h = map(float, box.split(',')); px, py = (float(v) / 100 for v in pos.split(',')); size = float(size)
    iw, ih = Image.open(os.path.join(HERE, '..', 'frames', name + '.jpg')).size
    fx, fy = POINTS[name]
    if iw / ih > w / h:  dw, dh = h * iw / ih, h          # the picture is wider than the box: it overflows sideways
    else:                dw, dh = w, w * ih / iw
    cx = x + fx * dw - (dw - w) * px; cy = y + fy * dh - (dh - h) * py
    return f'--s:{size}cqw;left:{cx - size / 2:.2f}cqw;top:{cy - size / 2:.2f}cqw'

def sprite():
    out = ['<svg width="0" height="0" style="position:absolute" aria-hidden="true">']
    for key in ('dot', 'wordmark', 'wordmark-compact', 'lockup', 'signature'):
        b = M[key]['box']
        out.append(f'<symbol id="m-{key}" viewBox="{b[0]:.0f} {b[1]:.0f} {b[2] - b[0]:.0f} {b[3] - b[1]:.0f}">{M[key]["markup"]}</symbol>')
    return ''.join(out) + '</svg>'

def use(key):
    b = M[key]['box']
    # the symbol brings its own viewBox, so the outer one starts at 0 0
    return f'<svg class="mark mark-{key}" viewBox="0 0 {b[2] - b[0]:.0f} {b[3] - b[1]:.0f}" role="img" aria-label="Jostujoo"><use href="#m-{key}"/></svg>'

def build():
    html = ''.join(open(os.path.join(HERE, 'bible', p), encoding='utf8').read() for p in PARTS)
    html = html.replace('{{sprite}}', sprite())
    html = re.sub(r'\{\{use:([\w-]+)\}\}', lambda m: use(m.group(1)), html)
    html = re.sub(r'\{\{fig:([\w-]+)\}\}', lambda m: FIGURES[m.group(1)](), html)
    html = re.sub(r'\{\{n:([\w-]+)\}\}', lambda m: NUMBERS[m.group(1)], html)
    html = re.sub(r'\{\{at:([^}]+)\}\}', lambda m: at(m.group(1)), html)
    html = re.sub(r'\[\[(.*?)\|\|(.*?)\]\]', lambda m: f'<span class="fa" lang="fa">{m.group(1)}</span><span class="en" lang="en">{m.group(2)}</span>', html, flags=re.S)
    left = re.findall(r'\{\{[^}]*\}\}|\[\[|\]\]', html)
    if left: raise SystemExit(f'unresolved template tokens: {left[:5]}')
    return html

if __name__ == '__main__':
    out = sys.argv[1]
    open(out, 'w', encoding='utf8').write(build())
    print('wrote', out, os.path.getsize(out) // 1024, 'KB')
