/* Makes one page per film, the list of all films, and the sitemap.
   Run after changing data.js or films/details.json:   node tools/build-films.js

   Reads   data.js              every film (number, title, label, runtime, views, YouTube link)
           films/details.json   story, release date and credits for each film, by YouTube id
   Writes  films/<name>/index.html   one page per film
           films/index.html          the list of all films
           films/pages.js            tells the home page which films have a page
           sitemap.xml                                                                        */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const SITE = 'https://darkfunstudios.com/';
const FONTS = 'https://fonts.googleapis.com/css2?family=Big+Shoulders:opsz,wght@10..72,700&amp;family=IBM+Plex+Mono:wght@400;500&amp;family=Instrument+Sans:wght@400;600;700&amp;family=Instrument+Serif:ital@0;1&amp;display=swap';

const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8'), sandbox);
const DATA = sandbox.window.DARKFUN;
const DETAILS = JSON.parse(fs.readFileSync(path.join(ROOT, 'films', 'details.json'), 'utf8'));

const LABELS = { original: 'A DarkFun Original', series: 'A DarkFun Series', ai: 'A DarkFun AI Original', presents: 'DarkFun Presents' };
const SHORT = { original: 'Original', series: 'Series', ai: 'AI Original', presents: 'Presents' };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const curly = s => String(s || '').replace(/(\w)'(\w)/g, '$1’$2').replace(/(\w)'(\s|[.,?!]|$)/g, '$1’$2');
const slugify = t => t.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const ytId = url => (/youtu\.be\/([\w-]{11})/.exec(url) || /[?&]v=([\w-]{11})/.exec(url) || [])[1] || '';
const isoDuration = run => { const p = String(run).split(':').map(Number); return p.length === 2 ? `PT${p[0]}M${p[1]}S` : undefined; };
const minutes = run => { const p = String(run).split(':').map(Number); return Math.max(1, Math.round(p[0] + p[1] / 60)); };
const niceDate = iso => { const d = new Date(iso); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
const fullName = s => /\s/.test(s) && !/\./.test(s);   // "Kasey Elliott" yes, "M.F" no

const featured = {};
(DATA.featured || []).forEach(x => { featured[String(x.film).toLowerCase()] = x; });

const films = DATA.catalog.map(r => {
  const f = { no: r[0], title: r[1], label: r[2] || 'original', runtime: r[3], views: r[4], youtube: r[5], director: r[6] || '' };
  f.id = ytId(f.youtube);
  f.slug = slugify(f.title);
  f.url = SITE + 'films/' + f.slug + '/';
  f.d = DETAILS[f.id] || {};
  f.feat = featured[f.title.toLowerCase()] || {};
  f.by = f.director || f.d.by || '';
  f.slate = `DF—${f.no} · ${curly(f.title)} · ${f.runtime} · ${LABELS[f.label]}`;
  f.kind = f.label === 'ai' ? 'AI horror short film' : 'horror short film';
  f.image = SITE + 'images/films/hd/' + f.id + '.jpg';
  return f;
}).filter(f => f.id);

const slugs = new Set();
films.forEach(f => { if (slugs.has(f.slug)) throw new Error('Two films share the page name ' + f.slug); slugs.add(f.slug); });
const newestFirst = films.slice().sort((a, b) => parseInt(b.no, 10) - parseInt(a.no, 10));

/* ---------- Shared parts ---------- */
const head = ({ title, description, url, image, up, ld, type }) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="theme-color" content="#0C0D0B">
  <meta name="color-scheme" content="dark">
  <link rel="canonical" href="${url}">

  <meta property="og:type" content="${type || 'website'}">
  <meta property="og:site_name" content="DarkFun Studios">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${image}">
  <meta name="twitter:card" content="summary_large_image">

  <script type="application/ld+json">
${JSON.stringify(ld, null, 1)}
  </script>

  <link rel="icon" href="${up}images/brand/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="${up}images/brand/apple-touch-icon.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="${FONTS}">
  <link rel="stylesheet" href="${up}style.css">
  <link rel="stylesheet" href="${up}films/film.css">
  <script src="${up}films/film.js" defer></script>
</head>
<body class="film-body">

  <a class="skip-link" href="#main">Skip to content</a>

  <header class="site-header is-solid is-past-hero">
    <div class="site-header__inner">
      <a class="site-header__logo" href="${up}" aria-label="DarkFun Studios, home"><span class="logo-mark"></span></a>
      <nav class="site-nav" aria-label="Main">
        <ul>
          <li><a href="${up}#about">About</a></li>
          <li><a class="is-active" href="${up}films/" aria-current="true">Films</a></li>
          <li><a href="${up}#watch">Watch</a></li>
          <li><a href="${up}#submit">Submit</a></li>
          <li><a href="${up}#contact">Contact</a></li>
        </ul>
      </nav>
      <a class="film-back" href="${up}films/">All films</a>
    </div>
  </header>
`;

const foot = up => `
  <footer class="site-footer">
    <div class="container site-footer__inner">
      <a class="site-footer__logo" href="${up}" aria-label="DarkFun Studios, home"><span class="logo-mark"></span></a>
      <p class="data">Independent horror film studio · Smile at the dark</p>
      <ul class="site-footer__links data">
        <li><a href="https://www.youtube.com/@darkfunhorror" target="_blank" rel="noopener">YouTube</a></li>
        <li><a href="https://www.instagram.com/darkfunstudios/" target="_blank" rel="noopener">Instagram</a></li>
        <li><a href="https://www.imdb.com/title/tt31807366/" target="_blank" rel="noopener">IMDb</a></li>
        <li><a href="https://www.patreon.com/DarkFun" target="_blank" rel="noopener">Patreon</a></li>
      </ul>
      <p class="data">© <span class="year">${new Date().getFullYear()}</span> DarkFun Studios</p>
    </div>
  </footer>

</body>
</html>
`;

const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>';

const card = (f, up) => `<a class="next-film" href="${up}films/${f.slug}/">
            <span class="next-film__frame"><img src="${up}images/films/yt/${f.id}.jpg" alt="" width="640" height="360" loading="lazy" decoding="async"><span class="next-film__play" aria-hidden="true"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M8 5v14l11-7z"/></svg></span></span>
            <span class="data">DF—${f.no} · ${f.runtime} · ${SHORT[f.label]}</span>
            <span class="next-film__title">${esc(curly(f.title))}</span>
          </a>`;

/* ---------- One page per film ---------- */
function filmPage(f, i) {
  const up = '../../';
  const story = f.d.story ? curly(f.d.story) : '';
  const line = f.feat.line ? curly(f.feat.line) : '';
  const released = f.d.published ? niceDate(f.d.published) : '';
  const makerRow = f.by ? (f.label === 'presents' ? ['A film by', f.by] : ['By', f.by]) : null;
  const sentence = `${curly(f.title)} is ${/^[aeiou]/i.test(f.kind) ? 'an' : 'a'} ${f.kind} from DarkFun Studios, ${minutes(f.runtime)} ${minutes(f.runtime) === 1 ? 'minute' : 'minutes'} long${f.label === 'presents' && f.by && fullName(f.by) ? ', by ' + f.by : ''}.`;
  const description = (story ? story + ' ' : '') + sentence + ' Watch it free.';
  const title = `${curly(f.title)} · ${f.label === 'ai' ? 'AI Horror Short Film' : 'Horror Short Film'} · DarkFun Studios`;

  // Two films to watch next: the next part of the series first, then the films released around it
  const part = t => ({ base: t.replace(/\s+\d+$/, ''), n: +(/\s(\d+)$/.exec(t) || [0, 1])[1] });
  const me = part(f.title);
  const sequel = films.find(x => part(x.title).base === me.base && part(x.title).n === me.n + 1);
  const next = [sequel, films[i + 1], films[i - 1], films[i + 2], films[i - 2]]
    .filter((x, k, all) => x && x !== f && all.indexOf(x) === k).slice(0, 2);

  const movie = {
    '@type': 'Movie', '@id': f.url + '#film', name: f.title, url: f.url, image: f.image, genre: 'Horror',
    duration: isoDuration(f.runtime), description: story || sentence, sameAs: 'https://www.youtube.com/watch?v=' + f.id,
  };
  if (f.d.published) movie.datePublished = f.d.published.slice(0, 10);
  if (f.label === 'presents') movie.publisher = { '@id': SITE + '#studio' }; else movie.productionCompany = { '@id': SITE + '#studio' };
  if (f.by && fullName(f.by)) movie.creator = f.by.split(/\s*&\s*/).map(n => ({ '@type': 'Person', name: n }));
  const graph = [movie];
  if (f.d.published) graph.push({
    '@type': 'VideoObject', name: `${f.title} - ${f.label === 'ai' ? 'AI Horror Short Film' : 'Horror Short Film'}`,
    description: story || sentence, thumbnailUrl: [f.image], uploadDate: f.d.published, duration: isoDuration(f.runtime),
    embedUrl: 'https://www.youtube.com/embed/' + f.id, publisher: { '@id': SITE + '#studio' },
  });
  graph.push({
    '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'DarkFun Studios', item: SITE },
      { '@type': 'ListItem', position: 2, name: 'Films', item: SITE + 'films/' },
      { '@type': 'ListItem', position: 3, name: f.title, item: f.url },
    ],
  });

  const facts = [
    ['Label', LABELS[f.label]],
    ['Number', 'DF—' + f.no],
    ['Runtime', f.runtime],
    released ? ['Released', released] : null,
    makerRow,
    f.d.with && f.d.with.length ? ['With', f.d.with.join(', ')] : null,
    f.views ? ['Views on YouTube', f.views] : null,
  ].filter(Boolean);

  const loud = f.feat.loud ? f.feat.loud[1] : '';

  return head({ title, description, url: f.url, image: f.image, up, type: 'video.other', ld: { '@context': 'https://schema.org', '@graph': graph } }) + `
  <main id="main">

    <section class="film-top">
      <div class="film-top__inner">
        <p class="data film-slate"><span>${esc(f.slate)}</span>${released ? `<span>Released ${released}</span>` : ''}</p>

        <div class="frame film-frame" data-yt="${f.id}" data-title="${esc(f.title)}"${loud ? ` style="--loud: ${loud}"` : ''}>
          <img src="${up}images/films/hd/${f.id}.jpg" alt="${esc('The poster frame for ' + f.title + ', a DarkFun Studios horror short film.')}" width="1280" height="720" fetchpriority="high">
          <a class="film-play" href="https://www.youtube.com/watch?v=${f.id}" aria-label="${esc('Play ' + f.title)}"><span>${PLAY}</span></a>
        </div>

        <div class="film-head">
          <div>
            <p class="label">${LABELS[f.label]}</p>
            <h1 class="title">${esc(curly(f.title))}</h1>
          </div>
          ${line ? `<p class="whisper film-line"><em>${esc(line)}</em></p>` : ''}
        </div>
      </div>
    </section>

    <section class="section film-about">
      <div class="container film-grid">
        <div class="film-story">
          <p class="label">The story</p>
          ${story ? `<p class="whisper">${esc(story)}</p>` : ''}
          <p class="film-sentence">${esc(sentence)}</p>
          ${f.d.note ? `<p class="data film-note">${esc(curly(f.d.note))}</p>` : ''}
          <div class="film-actions">
            <a class="btn btn--bone" href="https://www.youtube.com/watch?v=${f.id}" data-play>${PLAY}<span>Watch the film</span></a>
            <a class="text-link" href="https://www.youtube.com/watch?v=${f.id}" target="_blank" rel="noopener">Open on YouTube <span aria-hidden="true">↗</span></a>
          </div>
        </div>

        <dl class="film-facts">
${facts.map(([k, v]) => `          <div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('\n')}
        </dl>
      </div>
    </section>

    <section class="section film-next">
      <div class="container">
        <p class="label">Watch next</p>
        <div class="watch-next__grid">
          ${next.map(n => card(n, up)).join('\n          ')}
        </div>
        <a class="text-link" href="${up}films/">Every film <span aria-hidden="true">→</span></a>
      </div>
    </section>

  </main>
` + foot(up);
}

/* ---------- The list of all films ---------- */
function listPage() {
  const up = '../';
  const url = SITE + 'films/';
  const description = `All ${films.length} horror short films from DarkFun Studios, newest first: originals, series, AI films and DarkFun Presents. Watch them free.`;
  const ld = {
    '@context': 'https://schema.org', '@graph': [
      { '@type': 'CollectionPage', '@id': url, name: 'DarkFun Studios films', url, isPartOf: { '@id': SITE + '#website' }, about: { '@id': SITE + '#studio' } },
      { '@type': 'ItemList', numberOfItems: films.length, itemListElement: newestFirst.map((f, i) => ({ '@type': 'ListItem', position: i + 1, name: f.title, url: f.url })) },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'DarkFun Studios', item: SITE },
        { '@type': 'ListItem', position: 2, name: 'Films', item: url } ] },
    ],
  };
  return head({ title: 'Every Film · DarkFun Studios Horror Short Films', description, url, image: SITE + 'images/brand/share.jpg', up, ld }) + `
  <main id="main">
    <section class="section films-all">
      <div class="container">
        <div class="films-all__head">
          <div>
            <p class="label">The catalog</p>
            <h1 class="title">Every film.</h1>
          </div>
          <p class="whisper">${films.length} horror short films. <em>Pick a room.</em></p>
        </div>
        <p class="data films-all__count">${films.length} films · Newest first</p>

        <ul class="film-cards">
${newestFirst.map(f => `          <li>${card(f, up)}</li>`).join('\n')}
        </ul>
      </div>
    </section>
  </main>
` + foot(up);
}

/* ---------- Write everything ---------- */
const filmsDir = path.join(ROOT, 'films');
// Remove pages of films that are no longer in data.js
fs.readdirSync(filmsDir, { withFileTypes: true }).forEach(e => {
  if (e.isDirectory() && !slugs.has(e.name)) fs.rmSync(path.join(filmsDir, e.name), { recursive: true });
});
films.forEach((f, i) => {
  const dir = path.join(filmsDir, f.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), filmPage(f, i));
});
fs.writeFileSync(path.join(filmsDir, 'index.html'), listPage());

const map = {};
films.forEach(f => { map[f.id] = 'films/' + f.slug + '/'; });
fs.writeFileSync(path.join(filmsDir, 'pages.js'),
  '/* Made by tools/build-films.js. Tells the home page which films have their own page. */\nwindow.DARKFUN_PAGES = ' + JSON.stringify(map, null, 1) + ';\n');

const today = new Date().toISOString().slice(0, 10);
const urls = [
  `  <url>\n    <loc>${SITE}</loc>\n    <lastmod>${today}</lastmod>\n    <image:image><image:loc>${SITE}images/brand/share.jpg</image:loc></image:image>\n  </url>`,
  `  <url>\n    <loc>${SITE}films/</loc>\n    <lastmod>${today}</lastmod>\n  </url>`,
].concat(newestFirst.map(f => `  <url>\n    <loc>${f.url}</loc>\n    <image:image><image:loc>${f.image}</image:loc></image:image>\n  </url>`));
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join('\n')}\n</urlset>\n`);

const withStory = films.filter(f => f.d.story).length;
console.log(`${films.length} film pages, 1 list page, sitemap with ${urls.length} addresses. ${withStory} films have a story; ${films.length - withStory} do not yet.`);
