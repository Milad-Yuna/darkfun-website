# DarkFun Studios · brand

**The Brand Bible is [`index.html`](index.html)** (open it in a browser), and the same book as a PDF is
[`DarkFun-Brand-Bible.pdf`](DarkFun-Brand-Bible.pdf). Edition 02, November 2026, 30 pages.

It was rebuilt from the website's design and the films, after the first edition was lost. Pages 08 (colour),
09 (film colours) and 10 (type) sit where the website's code comments expect them.

| | |
|---|---|
| Name | **DarkFun** (one word, capital D, capital F). The company is **DarkFun Studios** |
| Line | *Smile at the dark.* |
| Marks | Wordmark · stack (the "bug" on pictures) · the Grin · the Drop · the Wet Grin (opening cards only) |
| Colours | Ink `#0C0D0B` · Grave `#151A15` · Moss `#5E7149` · Lichen `#8A9C70` · Sage `#A9B394` · Bone `#DDE2C0` · Ash `#A39C84` · Blood `#6E1C1B` · Fresh `#C8352B` |
| Type | Big Shoulders (titles) · Instrument Serif (the whisper) · Instrument Sans (body, labels) · IBM Plex Mono (the slate) |
| The frame | Every layout is a film frame between two Ink bars, with a slate above and the name below |
| Labels | A DarkFun Original · A DarkFun Series · A DarkFun AI Original · DarkFun Presents |

## Files

```
brand/
  index.html                  the Brand Bible (built from src/)
  DarkFun-Brand-Bible.pdf     the same, as a PDF
  tokens.css · tokens.json    colours, type and frame values for designers and developers
  logo/                       wordmark, stack, grin, drop: -bone, -ink, -moss (.svg) and png/ copies
                              the files without a colour in the name are the masters the bible is built from
  kit/                        ready-made files, drawn by the bible itself
    profile/                  the profile picture for every platform
    youtube/                  banner, watermark, end screen, thumbnail examples and overlays
    instagram/                post, story and reel examples, overlays, highlight covers
    x/                        header, film post, whisper post, overlay
    film/                     label cards and a title card, 1920 × 1080
    print/                    the poster example
  img/                        the film frames used in the bible
  src/                        the bible's source: pages/, the templates (arts.js, arts.css), styles, script
  tools/                      build.js and render.js
```

An **overlay** is a see-through PNG. Put a frame from the film under it, type the title in Big Shoulders,
and the result is on brand.

## Changing the bible

```bash
node brand/tools/build.js      # src/ -> index.html
node brand/tools/render.js     # index.html -> logo colours, kit/ and the PDF (needs Playwright with Chromium)
```

- Each page is one file in `src/pages/`, named by its page number. The first line sets its ground and title.
- Every template (thumbnail, post, story, header, poster) is defined once in `src/arts.js`, at its real pixel
  size, and styled in `src/arts.css`. The bible shows them scaled down, and `render.js` saves them full size.
- To make a new example, copy a template in `src/arts.js`, change the picture and the words, and run both commands.

All four typefaces are under the SIL Open Font License and are loaded from Google Fonts.
