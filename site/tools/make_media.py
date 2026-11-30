"""Make the site's pictures from the colour frames in brand/frames/.

For every work in src/works.mjs it writes, into site/media/:
    tiles/<id>.png    the work-grid tile in the poster treatment (paper dots, for the ink ground), 960 x 600
    tiles/<id>.jpg    the same crop in full colour, shown under the pointer
    frames/<id>.jpg   the whole frame in full colour, 1600 px on its long side, for the player

    python3 tools/make_media.py      (needs Pillow and numpy)
"""
import os, re, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'brand', 'source'))
import treat as T

FRAMES = os.path.join(HERE, '..', '..', 'brand', 'frames'); MEDIA = os.path.join(HERE, '..', 'media')
src = open(os.path.join(HERE, '..', 'src', 'works.mjs'), encoding='utf8').read()
works = re.findall(r"\{ id: '([\w-]+)'.*?focus: \[([\d.]+), ([\d.]+)\]", src)
KEYS = {name: key for name, _, _, _, _, key in T.FRAMES}          # each frame's backdrop filter, as in the brand kit
TW, TH = 960, 600

for d in ('tiles', 'frames'): os.makedirs(os.path.join(MEDIA, d), exist_ok=True)
for wid, fx, fy in works:
    fx, fy = float(fx), float(fy)
    im = Image.open(os.path.join(FRAMES, wid + '.jpg')).convert('RGB'); iw, ih = im.size
    w = min(iw, ih * TW / TH); h = w * TH / TW
    x0 = min(max(fx * iw - w / 2, 0), iw - w); y0 = min(max(fy * ih - h / 2, 0), ih - h)
    crop = im.crop((round(x0), round(y0), round(x0 + w), round(y0 + h)))
    crop.resize((TW, TH), Image.LANCZOS).save(os.path.join(MEDIA, 'tiles', wid + '.jpg'), quality=80)
    tmp = os.path.join(MEDIA, 'tiles', f'_{wid}.jpg'); crop.save(tmp, quality=95)
    out = os.path.join(MEDIA, 'tiles', f'_{wid}.png')
    T.treat(tmp, out, TW, 6.0, None, 1.0, key=KEYS.get(wid))
    os.replace(out.replace('.png', '-paper.png'), os.path.join(MEDIA, 'tiles', wid + '.png'))
    os.remove(out); os.remove(tmp)
    big = im.copy(); big.thumbnail((1600, 1600)); big.save(os.path.join(MEDIA, 'frames', wid + '.jpg'), quality=82)
    print(wid, os.path.getsize(os.path.join(MEDIA, 'tiles', wid + '.png')) // 1024, 'KB tile')
