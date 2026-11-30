/* Saves the Brand Bible as a PDF and every template as a file in brand/kit.
   Run:  node brand/tools/build.js && node brand/tools/render.js [logos|kit|pdf|shots <dir>|sheet <file>]
   With no argument it does logos, kit and pdf. Needs Playwright (Chromium). */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BRAND = path.join(__dirname, '..');
const URL = 'file://' + path.join(BRAND, 'index.html');
const mode = process.argv[2] || 'all';
const arg = process.argv[3];

async function open(browser, w, h) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.log('PAGE ERROR', e.message));
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  return page;
}
const imagesReady = page => page.waitForFunction(() => [...document.images].every(i => i.complete));

async function kit(browser) {
  const page = await open(browser, 1600, 900);
  const arts = await page.evaluate(() => Object.keys(ARTS).map(id => Object.assign({ id }, ARTS[id])).filter(a => a.file));
  await page.evaluate(() => {
    document.querySelector('.desk').remove();
    document.querySelector('.lift').remove();
    document.documentElement.style.background = 'transparent';
    document.body.style.background = 'transparent';
    const st = document.createElement('div');
    st.id = 'stage';
    st.style.cssText = 'position:fixed;left:0;top:0';
    document.body.appendChild(st);
  });
  for (const a of arts) {
    await page.setViewportSize({ width: a.w, height: a.h });
    await page.evaluate(a => {
      document.getElementById('stage').innerHTML =
        `<div class="art ${a.cls}" style="position:relative;width:${a.w}px;height:${a.h}px">${a.html}</div>`;
    }, a);
    await imagesReady(page);
    const out = path.join(BRAND, 'kit', a.file);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    const jpg = out.endsWith('.jpg');
    await page.screenshot({
      path: out, clip: { x: 0, y: 0, width: a.w, height: a.h },
      type: jpg ? 'jpeg' : 'png', ...(jpg ? { quality: 92 } : {}), omitBackground: /art--clear/.test(a.cls),
    });
    console.log('kit/' + a.file, a.w + '×' + a.h);
  }
  await page.close();
}

async function logos(browser) {
  const hex = { bone: '#DDE2C0', ink: '#0C0D0B', moss: '#5E7149', blood: '#6E1C1B', fresh: '#C8352B' };
  const sets = { wordmark: ['bone', 'ink', 'moss'], stack: ['bone', 'ink', 'moss'], grin: ['bone', 'ink', 'moss', 'blood'], drop: ['fresh'] };
  const width = { wordmark: 2400, stack: 1600, grin: 1400, drop: 400 };
  const page = await browser.newPage({ viewport: { width: 2600, height: 2600 }, deviceScaleFactor: 1 });
  fs.mkdirSync(path.join(BRAND, 'logo', 'png'), { recursive: true });
  for (const name of Object.keys(sets)) {
    const base = fs.readFileSync(path.join(BRAND, 'logo', name + '.svg'), 'utf8');
    for (const colour of sets[name]) {
      const svg = base.replace(/currentColor/g, hex[colour]);
      fs.writeFileSync(path.join(BRAND, 'logo', `${name}-${colour}.svg`), svg);
      await page.setContent(`<body style="margin:0;background:transparent"><div id="x" style="width:${width[name]}px">${svg.replace('<svg ', '<svg style="display:block;width:100%;height:auto" ')}</div></body>`);
      await page.locator('#x').screenshot({ path: path.join(BRAND, 'logo', 'png', `${name}-${colour}.png`), omitBackground: true });
      console.log(`logo/${name}-${colour}`);
    }
  }
  await page.close();
}

async function pdf(browser) {
  const page = await open(browser, 1600, 900);
  await page.emulateMedia({ media: 'print' });
  await imagesReady(page);
  /* Chrome shrinks a printed page when it finds a wide element, even a scaled-down one.
     So for the PDF each template is sized with zoom instead of a transform. */
  await page.evaluate(() => document.querySelectorAll('.art').forEach(el => {
    const m = /translate\(([-\d.e]+)px, ?([-\d.e]+)px\) scale\(([\d.e-]+)\)/.exec(el.style.transform);
    if (!m) return;
    const k = +m[3];
    el.style.transform = 'none';
    el.style.zoom = k;
    el.style.left = (m[1] / k) + 'px';
    el.style.top = (m[2] / k) + 'px';
  }));
  const out = path.join(BRAND, 'DarkFun-Brand-Bible.pdf');
  await page.pdf({ path: out, width: '1600px', height: '900px', printBackground: true, preferCSSPageSize: true });
  console.log('PDF', (fs.statSync(out).size / 1e6).toFixed(1) + ' MB');
  await page.close();
}

async function shots(browser, dir, only) {
  const page = await open(browser, 1600, 900);
  await imagesReady(page);
  fs.mkdirSync(dir, { recursive: true });
  const ids = await page.$$eval('.plate', ps => ps.map(p => p.id));
  for (const id of ids) {
    if (only && !only.split(',').includes(id.slice(1))) continue;
    await page.locator('#' + id).screenshot({ path: path.join(dir, id + '.jpg'), type: 'jpeg', quality: 82 });
  }
  await page.close();
}

async function sheet(browser, file) {
  const page = await open(browser, 1900, 1000);
  await page.evaluate(() => {
    const desk = document.querySelector('.desk');
    desk.innerHTML = '';
    desk.style.cssText = 'display:flex;flex-wrap:wrap;gap:18px;align-items:flex-start;padding:18px;max-width:none';
    Object.keys(ARTS).forEach(id => {
      const a = ARTS[id];
      const cell = document.createElement('div');
      cell.style.cssText = 'width:' + (a.w >= a.h ? 440 : 270) + 'px;font:11px monospace;color:#A39C84';
      cell.innerHTML = '<div class="fit" data-art="' + id + '" style="background:repeating-conic-gradient(#333 0 25%,#222 0 50%) 0 0/20px 20px"></div>' + id + ' ' + a.w + '×' + a.h;
      desk.appendChild(cell);
      DF.mount(cell.firstChild);
    });
  });
  await imagesReady(page);
  await page.screenshot({ path: file, fullPage: true, type: 'jpeg', quality: 84 });
  await page.close();
}

(async () => {
  const browser = await chromium.launch();
  if (mode === 'logos' || mode === 'all') await logos(browser);
  if (mode === 'kit' || mode === 'all') await kit(browser);
  if (mode === 'pdf' || mode === 'all') await pdf(browser);
  if (mode === 'shots') await shots(browser, arg, process.argv[4]);
  if (mode === 'sheet') await sheet(browser, arg);
  await browser.close();
})();
