"""The Jostujoo poster treatment: a film frame becomes one ink, printed through a screen of diamonds.

Each tone of the frame is turned into diamond-shaped dots on a 45 degree screen, the same shape as the Dot.
There is no grey ink in the brand: grey is black dots with paper between them. The output is a transparent PNG
that holds only the dots: `name.png` in ink (for paper and red grounds) and `name-paper.png` in paper (for ink grounds).

A frame shot on a flat colour backdrop is read through a filter of that same colour, as a darkroom printer would:
the backdrop prints as clean paper and the figure stands cut out on it.

    python3 treat.py                      # rebuilds every frame listed in FRAMES into ../art/
    python3 treat.py in.jpg out.png 1200 9   # one frame: width in px, screen period in px
"""
import os, sys
import numpy as np
from PIL import Image, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'frames')
OUT = os.path.join(HERE, '..', 'art')

INK, PAPER = (0x15, 0x12, 0x0F), (0xEF, 0xE6, 0xD2)

def mono(im, key):
    """One channel from a colour frame. key = None (plain luminance), 'auto' (filter by the backdrop colour, read from
    the top corners) or ('auto', strength) for a partial filter, e.g. to lighten a blue sky without losing a white robe."""
    if not key: return im.convert('L')
    strength = 0.8
    if isinstance(key, tuple): key, strength = key
    a = np.asarray(im.convert('RGB'), dtype=np.float32) / 255.0
    h, w = a.shape[:2]
    if key == 'auto':
        edge = np.concatenate([a[: h // 12, : w // 5].reshape(-1, 3), a[: h // 12, -w // 5:].reshape(-1, 3)])
        key = np.median(edge, axis=0)
    key = np.asarray(key, dtype=np.float32)
    g = (a @ key) / float(key @ key)                    # 1.0 where the pixel is the backdrop colour
    luma = a @ np.array([0.299, 0.587, 0.114], dtype=np.float32)
    g = strength * g + (1 - strength) * luma            # keep some true tone so faces hold their modelling
    return Image.fromarray((np.clip(g, 0, 1) * 255).astype(np.uint8), 'L')

def treat(src, out, width=1200, period=9.0, crop=None, gamma=0.9, lo=2, hi=98, ss=3, paper_too=True, key=None):
    im = mono(Image.open(src), key)
    if crop:                                            # crop given in fractions of the frame: (left, top, right, bottom)
        w, h = im.size; im = im.crop((int(crop[0] * w), int(crop[1] * h), int(crop[2] * w), int(crop[3] * h)))
    height = round(im.height * width / im.width)
    im = ImageOps.autocontrast(im, cutoff=(lo, 100 - hi))
    big = np.asarray(im.resize((width * ss, height * ss), Image.LANCZOS), dtype=np.float32) / 255.0
    y, x = np.mgrid[0:height * ss, 0:width * ss].astype(np.float32)
    p = period * ss
    u = (x + y) / p; v = (x - y) / p                    # the screen's own axes run along the diagonals
    t = 2 * np.maximum(np.abs(u - np.floor(u) - 0.5), np.abs(v - np.floor(v) - 0.5))   # 0 at a dot's centre, 1 at its corners
    dark = np.clip(1.0 - big, 0, 1) ** gamma           # 0 = paper, 1 = solid ink
    # on paper and red the dots are the shadows; on ink the dots are the light, so the picture never turns negative
    for colour, tone, path in ((INK, dark, out), (PAPER, 1.0 - dark, out.replace('.png', '-paper.png'))):
        if colour is PAPER and not paper_too: continue
        tone = np.where(tone < 0.035, 0, tone)          # keep the lightest (or darkest) areas clean
        dots = (t < np.sqrt(tone)).astype(np.float32)   # a diamond whose area equals the tone
        a = dots.reshape(height, ss, width, ss).mean(axis=(1, 3))
        im2 = Image.new('RGBA', (width, height), colour + (0,)); im2.putalpha(Image.fromarray((np.round(a * 5) / 5 * 255).astype(np.uint8), 'L'))   # six edge levels keep the files small
        im2.save(path, optimize=True)
    return width, height

FRAMES = [  # name, source in ../frames, output width, screen period in px, gamma, backdrop key
    ('woman', 'woman.jpg', 1200, 7, 1.0, 'auto'),
    ('man', 'man.jpg', 1200, 7, 1.0, 'auto'),
    ('singer', 'singer.jpg', 1400, 7, 0.9, None),
    ('tea', 'tea.jpg', 1200, 7, 1.0, 'auto'),
    ('pomegranate', 'pomegranate.jpg', 1200, 7, 1.0, 'auto'),
    ('road', 'road.jpg', 1600, 7, 1.0, ('auto', 0.5)),
    ('falconer', 'falconer.jpg', 1600, 7, 1.0, ('auto', 0.5)),
    ('cinema', 'cinema.jpg', 1400, 7, 0.8, None),
    ('bazaar', 'bazaar.jpg', 1000, 7, 0.85, None),
    ('eye', 'eye.jpg', 1200, 7, 1.0, None),
    ('eye-coarse', 'eye.jpg', 1200, 22, 1.0, None),      # a full dot of screen: the coarse poster look
]
RAW = ['woman', 'man', 'singer', 'tea', 'pomegranate', 'road', 'falconer', 'cinema', 'bazaar', 'eye']   # small colour copies shown in the bible

if __name__ == '__main__':
    if len(sys.argv) > 2:
        print(treat(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 1200, float(sys.argv[4]) if len(sys.argv) > 4 else 9.0))
    else:
        os.makedirs(OUT, exist_ok=True)
        only = os.environ.get('ONLY', '').split(',') if os.environ.get('ONLY') else None
        for name, src, w, p, g, key in FRAMES:
            if only and name not in only: continue
            if not os.path.exists(os.path.join(SRC, src)): print('missing', src); continue
            size = treat(os.path.join(SRC, src), os.path.join(OUT, f'{name}.png'), w, p, None, g, key=key)
            print(name, size, os.path.getsize(os.path.join(OUT, f'{name}.png')) // 1024, 'KB')
        for name in RAW:
            im = Image.open(os.path.join(SRC, f'{name}.jpg')); im.thumbnail((1000, 1000)); im.save(os.path.join(OUT, f'raw-{name}.jpg'), quality=80)
