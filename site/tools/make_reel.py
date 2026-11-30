"""Cut the home-page reel from the still frames in brand/frames/.

A stand-in until the studio's real showreel exists: each frame gets one slow camera move, and the shots are joined
with hard cuts (the brand uses cuts, not fades). Writes three files into site/media/reel/:

    reel.mp4            1920 x 1080, for desktop and landscape screens
    reel-vertical.mp4   720 x 1280, for phones held upright
    poster.jpg · poster-vertical.jpg   the first frame of each, shown before the video loads

    python3 tools/make_reel.py          (needs Pillow and ffmpeg)

To use a real reel instead, replace those files with your own (same names) and empty REEL.shots in src/works.mjs.
"""
import os, subprocess, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
FRAMES = os.path.join(HERE, '..', '..', 'brand', 'frames')
OUT = os.path.join(HERE, '..', 'media', 'reel')
FPS, SHOT = 24, 2.5                     # seconds per shot; keep in step with REEL.shotSeconds in src/works.mjs

# name, focus (x, y as fractions of the frame), move: 'in' pushes toward the focus, 'out' pulls back,
# 'up' / 'down' / 'left' / 'right' drift that way
SHOTS = [
    ('road', (0.62, 0.56), 'in'),
    ('woman', (0.47, 0.37), 'up'),
    ('singer', (0.34, 0.42), 'in'),
    ('pomegranate', (0.58, 0.40), 'out'),
    ('falconer', (0.32, 0.40), 'right'),
    ('man', (0.66, 0.38), 'in'),
    ('bazaar', (0.50, 0.56), 'down'),
    ('tea', (0.58, 0.48), 'left'),
    ('cinema', (0.36, 0.48), 'in'),
    ('eye', (0.50, 0.48), 'in'),
]

def window(iw, ih, aspect, focus, zoom, shift=(0.0, 0.0)):
    """The largest box of the given aspect inside the frame, shrunk by zoom and centred as near the focus as it fits."""
    w = min(iw, ih * aspect) / zoom; h = w / aspect
    cx = focus[0] * iw + shift[0] * w; cy = focus[1] * ih + shift[1] * h
    x0 = min(max(cx - w / 2, 0), iw - w); y0 = min(max(cy - h / 2, 0), ih - h)
    return x0, y0, x0 + w, y0 + h

def ease(t): return t * t * (3 - 2 * t)

def render(size, name):
    W, H = size; aspect = W / H; n = round(FPS * SHOT)
    out = os.path.join(OUT, name)
    ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                           '-vf', 'hqdn3d=3:3:6:6', '-c:v', 'libx264', '-preset', 'slow', '-crf', '28', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', out], stdin=subprocess.PIPE)
    first = None
    for frame, focus, move in SHOTS:
        im = Image.open(os.path.join(FRAMES, frame + '.jpg')).convert('RGB'); iw, ih = im.size
        for i in range(n):
            t = ease(i / (n - 1))
            z0, z1, s0, s1 = 1.06, 1.06, (0, 0), (0, 0)
            if move == 'in': z0, z1 = 1.0, 1.10
            elif move == 'out': z0, z1 = 1.10, 1.0
            else:
                d = {'up': (0, 0.05), 'down': (0, -0.05), 'left': (0.04, 0), 'right': (-0.04, 0)}[move]
                s0, s1 = d, (-d[0], -d[1])
            z = z0 + (z1 - z0) * t; s = (s0[0] + (s1[0] - s0[0]) * t, s0[1] + (s1[1] - s0[1]) * t)
            box = window(iw, ih, aspect, focus, z, s)
            fr = im.transform((W, H), Image.EXTENT, box, Image.BICUBIC)
            if first is None: first = fr
            ff.stdin.write(fr.tobytes())
    ff.stdin.close(); ff.wait()
    first.save(os.path.join(OUT, name.replace('reel', 'poster').replace('.mp4', '.jpg')), quality=84)
    print(name, f'{os.path.getsize(out) / 1e6:.1f} MB', f'{len(SHOTS) * SHOT:.0f} s')

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    render((1920, 1080), 'reel.mp4')
    render((720, 1280), 'reel-vertical.mp4')
