# Jostujoo · جستجو: brand

The brand bible is [`brand-bible.html`](brand-bible.html). It is bilingual: Persian (right to left) by default,
with an English switch.

## Version 3 · Lalehzar · November 2026 / آذر ۱۴۰۵

The idea: the word «جستجو» is one dot short. The dot of «جو» has left its letter and waits ahead of the word.
That dot, a red diamond, is the logo. It never goes back.

| | |
|---|---|
| Name | **جستجو · Jostujoo** (one word, capital J only): *jost* (sought) + *o* (and) + *joo* (seek) |
| Descriptor | استودیوی فیلم هوش مصنوعی · AI film studio |
| Master tagline | آنچه یافت می‌نشود، می‌سازیم. · *We make what cannot be found.* |
| Logo | **The Dot**: a solid red diamond, alone |
| Wordmark | «جُسْتُجُو» in the calligraphy of version 2 (Amiri Bold), with red vowel marks, the dot of *joo* missing and the Dot one dot ahead |
| English | No English logotype. The name is a small plain caption, `JOSTUJOO`, in Archivo SemiBold |
| Colours | Three inks: Morakkab (ink) `#15120F` · Kaghaz (paper) `#EFE6D2` · Lalehzar red `#E5301C`. Red belongs to the Dot (and the wordmark's vowel marks). There is no grey |
| Type | Amiri · Vazirmatn · Noto Nastaliq Urdu (verse only) · Archivo |
| Unit | 1 dot = the short side of the format ÷ 40. Spacing scale 1, 2, 3, 5, 8 |
| Image | Frames from the films, printed in one ink through a 45° screen of diamonds, with one red dot |
| Voice | Witty and confident: short, sure, with one wink |

What changed from version 2 (Qajar): the pearl, arch and carpet ornament, the Missing Knot symbol, the Bodoni
English wordmark, the eight-colour palette, the seven valleys and the Kargah / Pardeh divisions are retired.
The Persian calligraphy, Rumi's couplet and the tagline stay. The English spelling is now **Jostujoo**.

## Files

```
brand/
  brand-bible.html      the bible (built from source/bible/)
  tokens.css · tokens.json
  logo/                 jostujoo-{dot,wordmark,wordmark-compact,lockup,signature}-{paper,ink,red}.svg
                        the suffix is the ground the file is drawn for · plus avatar.svg and favicon.svg
  frames/               the colour frames (made for this guide; they stand in until the first films exist)
  art/                  the same frames in the poster treatment: name.png for paper and red grounds,
                        name-paper.png for ink grounds, raw-name.jpg small colour copies used in the bible
  source/               generators: build_logo.py, treat.py, build_bible.py and the bible's parts in bible/
  archive/v1 · v2       the earlier identities
```

## Rebuilding

```bash
pip install fonttools uharfbuzz shapely pillow numpy
brand/source/fetch_fonts.sh
cd brand/source
python3 build_logo.py ../logo          # the logo files and marks.json
python3 treat.py                       # frames/ -> art/
python3 build_bible.py ../brand-bible.html
```

To add a frame: put the JPEG in `frames/`, add a line to `FRAMES` in `source/treat.py`, and, if it is used with a
dot in the bible, its point of interest to `POINTS` in `source/build_bible.py`.

All fonts are under the SIL Open Font License, which allows modification and use in a logo.

## Not done yet

- The website's films: the ten works on the site are sample frames and its reel is cut from stills.
- Export-ready Instagram and YouTube templates (the bible shows the designs as live mock-ups).
- `hello@jostujoo.studio`, the domain and the `@jostujoo` handle are placeholders that need registering.
