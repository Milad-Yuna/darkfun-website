# جستجو · Jostujoo website

Persian-first (right to left at `/`), English at `/en/`. Static HTML, CSS and JS with no dependencies.
It wears identity v3 (see [`../brand/`](../brand/README.md)): three inks, and one red Dot that travels the page.

**The first thing a visitor sees is the reel.** It fills the screen and plays by itself, muted, in full colour,
with a caption naming each shot. Below it the page turns to paper: what the studio makes, the work, Rumi's couplet,
and the closing question «دنبال چه می‌گردید؟».

```bash
cd site
node build.mjs          # builds dist/ (the real site) and preview/ (self-contained review copy)
node serve.mjs dist     # http://localhost:4321
```

| File | What it is |
|---|---|
| `src/pages.mjs` | All pages: home, work, studio, contact and the 404. Every string is written twice: `t('فارسی', 'English')` |
| `src/works.mjs` | **The films and the reel.** This is the file you will edit most |
| `src/site.css` | Layout and type, from the brand tokens |
| `src/site.js` | The reel, the work tiles, the player, the form, and the travelling Dot |
| `media/reel/` | `reel.mp4` (wide), `reel-vertical.mp4` (phones held upright) and their posters |
| `media/tiles/` · `media/frames/` | Work-grid pictures (one-ink and colour) and the big frames, made by `tools/make_media.py` |
| `tools/make_reel.py` | Cuts the stand-in reel from the still frames in `brand/frames/` |
| `build.mjs` · `serve.mjs` | Build and local preview |

## Put your real reel on the home page

1. Export the reel as `reel.mp4` (1920 × 1080, H.264, no sound needed, ideally under 6 MB) and, for phones,
   `reel-vertical.mp4` (720 × 1280). Save one frame of each as `poster.jpg` and `poster-vertical.jpg`.
2. Replace the four files in `media/reel/`.
3. In `src/works.mjs`, set `REEL.shots` to `[]` so the shot caption is switched off (or list your own shots and
   set `shotSeconds` if every shot has the same length).
4. `node build.mjs`.

## Add a film

1. Put a colour frame from the film in `../brand/frames/<id>.jpg` and run `python3 tools/make_media.py`
   (needs Pillow and numpy). It makes the one-ink tile, its colour twin and the large frame.
2. Add an entry to `WORKS` in `src/works.mjs`.
3. Put the film in `media/films/<id>.mp4` and set `film: 'media/films/<id>.mp4'`. The player then plays it.

Entries marked `sample: true` are frames made for the brand guide, not finished films. The site labels them
«قاب نمونه» / "Sample frame". Remove the flag once an entry is a real film.

## The Dot

One red diamond lives on each page (`.dot-fly`). It sits, in this order of priority: on whatever you point at or
focus (`data-dot`; on a work tile it grows into the play button), beside the pointer while it moves, or in the
nearest "station" (`data-station`): the empty full stop of the headline nearest the middle of the screen, or its
slot in the logo. On a red ground it turns to paper. It never returns under its letter.

## Before going live

- **Films:** all ten works are sample frames and the reel is cut from stills. Replace them with real work.
- **Domain and email:** `jostujoo.studio` and `hello@jostujoo.studio` are placeholders (`SITE_URL` in `build.mjs`,
  `EMAIL` in `src/pages.mjs`).
- **Contact form:** set `data-endpoint` on the form in `src/pages.mjs` to a form service (Formspree, FormSubmit,
  Basin). Until then it says it is not connected and points to the email.
- **Hosting:** upload `dist/` to any static host (Netlify, Cloudflare Pages, GitHub Pages, Vercel). All links are
  relative, so it works at any address. Only the 404 page needs the site's base path (`BASE` in `build.mjs`).
