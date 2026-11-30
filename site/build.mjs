// Jostujoo website build. No dependencies: `node build.mjs`
//   dist/     the real site, ready for any static host (all links are relative, so it works at any address)
//   preview/  a self-contained copy (CSS and JS inlined) used for review links
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from 'node:fs';
import { dirname, relative, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as P from './src/pages.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const read = (p) => readFileSync(join(HERE, p), 'utf8');
const brand = (p) => readFileSync(join(HERE, '..', 'brand', p), 'utf8');
const marks = JSON.parse(brand('source/marks.json'));
const CSS = read('src/site.css');
const JS = read('src/site.js');
const FAVICON = brand('logo/favicon.svg');
const FONTS = 'https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Archivo:wdth,wght@62..125,400..900&family=Noto+Nastaliq+Urdu:wght@400..700&family=Vazirmatn:wght@400..900&display=swap';
const PAGES = ['home', 'work', 'studio', 'contact', 'lost'];
const SITE_URL = 'https://jostujoo.studio';   // placeholder until the domain is registered
const BASE = '/';                             // where the site sits on its host; only the 404 page needs it

const fileOf = (mode, lang, page) => (lang === 'en' ? 'en/' : '') +
  (page === 'home' ? 'index.html' : page === 'lost' ? (mode === 'site' ? '404.html' : 'lost/index.html') : page + '/index.html');
const urlOf = (lang, page) => (lang === 'en' ? '/en/' : '/') + (page === 'home' ? '' : page + '/');

// The Persian wordmark without its dot. The dot is the one thing that moves on the page, so the logo leaves
// an empty slot where it waits (a "station") and the travelling Dot fills it when you are at the top.
function logo() {
  const m = marks['parts-compact']; const [x0, y0, x1, y1] = m.box; const W = x1 - x0, H = y1 - y0; const [dx, dy, dh] = m.dot;
  const pct = (v, of) => (v / of * 100).toFixed(2) + '%';
  return `<svg viewBox="${x0} ${y0} ${W} ${H}" aria-hidden="true"><path class="l-ink" d="${m.ink}${m.dots}"/><path class="l-dot" d="${m.vow}"/></svg>` +
    `<i class="station at" data-station="logo" style="left:${pct(dx - dh - x0, W)};top:${pct(dy - dh - y0, H)};width:${pct(2 * dh, W)}" aria-hidden="true"></i>`;
}

function ctxFor(mode, lang, page) {
  const from = fileOf(mode, lang, page);
  const rel = (to) => relative(dirname(from), to) || '.';
  const absolute = mode === 'site' && page === 'lost';          // a 404 page is served at any address, so it cannot use relative links
  const href = (p, l = lang) => absolute ? BASE + urlOf(l, p).slice(1)
    : mode === 'site' ? (rel(dirname(fileOf(mode, l, p))) + '/').replace(/^\.\/$/, './')
    : rel(fileOf(mode, l, p));
  const asset = (p) => absolute ? BASE + p : rel(p);
  const t = (fa, en) => (lang === 'fa' ? fa : en);
  return { mode, lang, page, t, href, asset };
}

function header(c) {
  const { t, href, page, lang } = c; const other = lang === 'fa' ? 'en' : 'fa';
  return `<header class="site-head g-ink"><div class="wrap">
  <a class="logo" href="${href('home')}" aria-label="${t('جستجو، خانه', 'Jostujoo, home')}">${logo()}</a>
  <nav aria-label="${t('اصلی', 'Main')}"><ul>
    ${P.NAV.map((p) => `<li><a data-dot href="${href(p)}"${p === page ? ' aria-current="page"' : ''}>${t(...P.NAMES[p])}</a></li>`).join('')}
    <li><a class="lang" data-dot href="${href(page === 'lost' ? 'home' : page, other)}" hreflang="${other}" lang="${other}">${lang === 'fa' ? 'EN' : 'فا'}</a></li>
  </ul></nav>
</div></header>`;
}

function footer(c) {
  const { t, href } = c;
  return `<footer class="site-foot g-ink"><div class="wrap">
  <div class="foot-top">
    <p class="foot-name"><span lang="fa">جستجو</span> <span class="lat">Jostujoo</span><br><small>${t('استودیوی فیلم هوش مصنوعی', 'AI film studio')}</small></p>
    <ul>${['home', ...P.NAV].map((p) => `<li><a data-dot href="${href(p)}">${p === 'home' ? t('خانه', 'Home') : t(...P.NAMES[p])}</a></li>`).join('')}</ul>
    <p class="mail lat">${P.EMAIL}</p>
  </div>
  <div class="foot-base"><span>${t('© ۱۴۰۵ جستجو', '© 2026 Jostujoo')}</span><span>${t('ساخته‌شده با هوش مصنوعی، با کارگردانی انسان.', 'Made with AI, directed by people.')}</span></div>
</div></footer>`;
}

function player(c) {
  const { t } = c;
  return `<dialog class="player g-ink" aria-label="${t('پخش فیلم', 'Film player')}">
  <div class="player-bar"><p><b class="p-title"></b><span class="p-kind"></span></p><button type="button" class="btn" data-close>${t('بستن', 'Close')}</button></div>
  <div class="player-screen"><video controls playsinline hidden></video><img alt="" hidden></div>
  <p class="player-note" hidden>${t('این یک قاب نمونه است. فیلم‌های جستجو به‌زودی همین‌جا پخش می‌شوند.', 'This is a sample frame. Jostujoo\'s films will play right here soon.')}</p>
</dialog>`;
}

const DOT = '<div class="dot-fly" aria-hidden="true"></div>';

function render(mode, lang, page) {
  const c = ctxFor(mode, lang, page);
  const title = c.t(...P.TITLES[page]); const desc = c.t(...P.DESC[page]);
  const body = `<a class="skip" href="#main">${c.t('پرش به محتوا', 'Skip to content')}</a>` + header(c) + `<main id="main">${P[page](c)}</main>` + footer(c) + player(c) + DOT;
  const alt = page === 'lost' ? '<meta name="robots" content="noindex">'
    : `<link rel="canonical" href="${SITE_URL}${urlOf(lang, page)}"><link rel="alternate" hreflang="fa" href="${SITE_URL}${urlOf('fa', page)}"><link rel="alternate" hreflang="en" href="${SITE_URL}${urlOf('en', page)}">`;
  const meta = `<meta name="description" content="${desc}"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}">` +
    `<meta property="og:image" content="${SITE_URL}/media/reel/poster.jpg"><meta property="og:type" content="website"><meta name="theme-color" content="#15120F">`;
  const fonts = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="${FONTS}">`;
  const dir = lang === 'fa' ? 'rtl' : 'ltr';
  if (mode === 'site') {
    return `<!doctype html>\n<html lang="${lang}" dir="${dir}" class="no-js"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>${title}</title>${meta}${alt}
<link rel="icon" href="${c.asset('favicon.svg')}" type="image/svg+xml">${fonts}<link rel="stylesheet" href="${c.asset('assets/site.css')}"></head>
<body>${body}<script src="${c.asset('assets/site.js')}" defer></script></body></html>\n`;
  }
  const setRoot = `<script>document.documentElement.lang="${lang}";document.documentElement.dir="${dir}";document.documentElement.classList.add("no-js")</script>`;
  const favicon = `<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(FAVICON.trim())}">`;
  const inner = `${meta}${favicon}${fonts}<style>${CSS}</style>${setRoot}${body}<script>${JS}</script>`;
  if (fileOf(mode, lang, page) === 'index.html') {     // review link entry page: the host adds the document shell
    return `<title>Jostujoo Website</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n${inner}\n`;
  }
  return `<!doctype html>\n<html lang="${lang}" dir="${dir}" class="no-js"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>${title}</title></head><body>${inner}</body></html>\n`;
}

for (const mode of ['site', 'preview']) {
  const out = join(HERE, mode === 'site' ? 'dist' : 'preview');
  rmSync(out, { recursive: true, force: true });
  for (const lang of ['fa', 'en']) for (const page of PAGES) {
    const f = join(out, fileOf(mode, lang, page)); mkdirSync(dirname(f), { recursive: true });
    writeFileSync(f, render(mode, lang, page));
  }
  if (existsSync(join(HERE, 'media'))) cpSync(join(HERE, 'media'), join(out, 'media'), { recursive: true });
  if (mode === 'site') {
    mkdirSync(join(out, 'assets'), { recursive: true });
    writeFileSync(join(out, 'assets/site.css'), CSS); writeFileSync(join(out, 'assets/site.js'), JS);
    writeFileSync(join(out, 'favicon.svg'), FAVICON);
    writeFileSync(join(out, '.nojekyll'), '');
  }
}
console.log('built dist/ and preview/ ·', PAGES.length * 2, 'pages each');
