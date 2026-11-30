/* Builds brand/index.html (the Brand Bible) from brand/src.
   Run:  node brand/tools/build.js
   Optional: pass a second path to also write a copy without <html>/<head>/<body> tags. */
const fs = require('fs');
const path = require('path');

const BRAND = path.join(__dirname, '..');
const SRC = path.join(BRAND, 'src');
const read = f => fs.readFileSync(path.join(SRC, f), 'utf8');

const EDITION = 'Edition 02';
const FONTS = 'https://fonts.googleapis.com/css2?family=Big+Shoulders:opsz,wght@10..72,700&family=IBM+Plex+Mono:wght@400;500&family=Instrument+Sans:wght@400;600;700&family=Instrument+Serif:ital@0;1&display=swap';

/* The marks are drawn once and reused everywhere, so they stay sharp at any size. */
const marks = {};
for (const name of ['wordmark', 'stack', 'grin', 'drop']) {
  const svg = fs.readFileSync(path.join(BRAND, 'logo', name + '.svg'), 'utf8');
  marks[name] = { box: /viewBox="([^"]+)"/.exec(svg)[1], d: / d="([^"]+)"/.exec(svg)[1] };
}
const sprite = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
  Object.keys(marks).map(n => `<path id="mk-${n}" fill-rule="evenodd" d="${marks[n].d}"/>`).join('') +
  '</defs></svg>';
const mark = n => `<svg class="mk mk-${n}" viewBox="${marks[n].box}" aria-hidden="true"><use href="#mk-${n}"/></svg>`;
const fill = s => s.replace(/\{\{mark:(\w+)\}\}/g, (_, n) => mark(n));

/* Pages: brand/src/pages/NN-name.html. The first line says how the page is dressed:
   <!-- page: ground=ink | title=Colour | floor=4 | slate=no -->                       */
const files = fs.readdirSync(path.join(SRC, 'pages')).filter(f => /^\d\d-.*\.html$/.test(f)).sort();
const total = files.length;
const pages = files.map(f => {
  const raw = read('pages/' + f);
  const num = f.slice(0, 2);
  const name = f.slice(3, -5);
  const meta = {};
  const first = /^<!--\s*page:(.*?)-->/.exec(raw);
  if (first) first[1].split('|').forEach(kv => { const [k, v] = kv.split('='); meta[k.trim()] = (v || '').trim(); });
  const body = raw.replace(/^<!--.*?-->\s*/, '').replace(/(\w)'(\w)/g, '$1’$2').replace(/(\w)'(\s|[.,?<])/g, '$1’$2');
  const ground = meta.ground || 'grave';
  const slate = meta.slate === 'no' ? '' :
    `<header class="slate"><span>DF—BB · ${num} · ${meta.title}</span><span>Brand Bible · ${EDITION}</span></header>`;
  return `<section class="plate" id="p${num}" data-floor="${meta.floor || ''}" data-title="${meta.title || ''}" aria-label="Page ${+num} of ${total}: ${meta.title || name}">
<div class="page page--${ground} p-${name}">
${slate}
${body}
</div>
</section>`;
}).join('\n\n');

const head = `<title>DarkFun Brand Bible</title>
<meta name="claude:viewport-fit-sides" content="cover">
<meta name="robots" content="noindex">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}">
<style>
${read('bible.css')}
${read('pages.css')}
${read('arts.css')}
</style>`;

const body = fill(`${sprite}
<p class="hint">Tap a page to zoom in. Tap again to fit.</p>
<main class="desk" id="top">
${pages}
</main>
<a class="lift" href="#p02" aria-label="Open the contents page">
  <span class="lift__floor" aria-hidden="true">6</span>
  <span class="lift__label" aria-hidden="true">Floor</span>
</a>
<script>
${read('arts.js')}
${read('bible.js')}
</script>`);

const full = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
${head}
</head>
<body>
${body}
</body>
</html>
`;
fs.writeFileSync(path.join(BRAND, 'index.html'), full);
if (process.argv[2]) fs.writeFileSync(process.argv[2], head + '\n' + body + '\n');
console.log(`Built ${total} pages, ${(full.length / 1024).toFixed(0)} KB`);
