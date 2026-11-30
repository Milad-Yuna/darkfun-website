/* ==========================================================
   THE TEMPLATES
   art(id, width, height, html, { file, cls })
   "file" is the name it is saved under in brand/kit.
   ========================================================== */
var ARTS = {};
function art(id, w, h, html, o) {
  o = o || {};
  ARTS[id] = { w: w, h: h, html: html, file: o.file || '', cls: o.cls || '' };
}
var GR = `<div class="gr"></div>`;
var BUG = `<div class="bug">{{mark:stack}}</div>`;
var LAUREL = `<span class="laurel"><i></i><b>Official<br>Selection</b><i></i></span>`;

/* ---------- YouTube thumbnail · 1280×720 ---------- */
function thumb(o) {
  var side = o.side || 'l';
  var pic = o.img ? `<div class="th-pic"><img class="ph" src="img/${o.img}" alt="" style="object-position:${o.pos || '50% 50%'};${o.zoom ? 'transform:scale(' + o.zoom + ');transform-origin:' + (o.origin || '50% 50%') : ''}"></div>` : '';
  var ttl = o.title ? `<div class="ttl ttl--${side}">${o.tag ? `<div class="L tag">${o.tag}</div>` : ''}<div class="T" style="font-size:${o.size || 168}px">${o.title}</div>${o.by ? `<div class="D by">${o.by}</div>` : ''}</div>` : '';
  return `${pic}<div class="shade shade--${side}"></div><div class="shade shade--b"></div>${ttl}${o.laurels ? `<div class="laurels">${LAUREL}${LAUREL}</div>` : ''}${BUG}${o.img ? GR : ''}`;
}
art('yt-original', 1280, 720, thumb({ img: 'the-elevator.jpg', zoom: 1.3, origin: '0% 42%', title: 'The<br>Elevator' }),
  { cls: 'th', file: 'youtube/thumbnail-example-original.jpg' });
art('yt-original-2', 1280, 720, thumb({ img: 'the-red-phone.jpg', pos: '50% 50%', title: 'The<br>Red<br>Phone', size: 156 }),
  { cls: 'th', file: 'youtube/thumbnail-example-original-2.jpg' });
art('yt-series', 1280, 720, thumb({ img: 'funny-woman.jpg', zoom: 1.22, origin: '0% 30%', title: 'Funny<br>Woman <span class="num">4</span>', size: 176 }),
  { cls: 'th', file: 'youtube/thumbnail-example-series.jpg' });
art('yt-presents', 1280, 720, thumb({ img: 'submit-frame.jpg', side: 'r', pos: '50% 50%', tag: 'DarkFun Presents', title: 'Your<br>Film<br>Here', size: 150, by: 'A film by [you]', laurels: true }),
  { cls: 'th', file: 'youtube/thumbnail-example-presents.jpg' });
art('yt-ai', 1280, 720,
  `<div class="half half--l"><img class="ph" src="img/other-me-left.jpg" alt="" style="object-position:70% 30%"></div>
   <div class="half half--r"><img class="ph" src="img/other-me-right.jpg" alt="" style="object-position:30% 50%"></div>
   <div class="spine"><div class="T">The Other Me</div></div>
   <div class="shade shade--t"></div><div class="shade shade--b"></div>
   <div class="L tag">A DarkFun AI Original</div>${BUG}${GR}`,
  { cls: 'th th-split', file: 'youtube/thumbnail-example-ai.jpg' });
art('yt-overlay-left', 1280, 720, thumb({ side: 'l' }), { cls: 'th art--clear', file: 'youtube/thumbnail-overlay-title-left.png' });
art('yt-overlay-right', 1280, 720, thumb({ side: 'r' }), { cls: 'th art--clear', file: 'youtube/thumbnail-overlay-title-right.png' });

/* ---------- YouTube channel ---------- */
art('avatar', 1000, 1000, `<div class="g">{{mark:grin}}</div>`, { cls: 'av', file: 'profile/avatar-grin-on-ink.png' });
art('avatar-day', 1000, 1000, `<div class="g">{{mark:grin}}</div>`, { cls: 'av art--bone', file: 'profile/avatar-grin-on-bone.png' });
art('watermark', 300, 300, `<div class="g">{{mark:grin}}</div>`, { cls: 'av art--clear', file: 'youtube/video-watermark.png' });
art('yt-banner', 2560, 1440,
  `<div class="glow"></div><div class="ghost">{{mark:grin}}</div>
   <div class="wm">{{mark:wordmark}}</div><div class="rule"></div>
   <div class="side"><div class="W"><em>Smile at the dark.</em></div><div class="D">Independent horror film studio</div></div>${GR}`,
  { cls: 'ban', file: 'youtube/channel-banner.jpg' });
art('yt-end', 1920, 1080,
  `<div class="D top">Thanks for watching</div>
   <div class="W q">Lights off.<br><em>Sound on.</em></div>
   <div class="sub"><div class="ring"><div class="g">{{mark:grin}}</div></div><div class="L">Subscribe</div></div>
   <div class="next"><div class="L">Watch next</div><div class="slot"></div><div class="slot"></div></div>${GR}`,
  { cls: 'end', file: 'youtube/end-screen.jpg' });

/* ---------- Label cards · 1920×1080 ---------- */
function card(a, z) {
  return `<div class="glow"></div><div class="lock">${a ? `<div class="a">${a}</div>` : ''}<div class="wm">{{mark:wordmark}}</div><div class="z">${z}</div></div>${GR}`;
}
art('card-original', 1920, 1080, card('A', 'Original'), { cls: 'card', file: 'film/title-card-original.jpg' });
art('card-series', 1920, 1080, card('A', 'Series'), { cls: 'card', file: 'film/title-card-series.jpg' });
art('card-ai', 1920, 1080, card('A', 'AI Original'), { cls: 'card', file: 'film/title-card-ai-original.jpg' });
art('card-presents', 1920, 1080, card('', 'Presents'), { cls: 'card', file: 'film/title-card-presents.jpg' });
art('card-title', 1920, 1080, `<div class="lock"><div class="T tt">The Elevator</div><div class="D ds">DF—011 · 06:15 · A DarkFun Original</div></div>${GR}`,
  { cls: 'card card--title', file: 'film/title-card-film-example.jpg' });

/* ---------- Instagram post · 1080×1350 ---------- */
art('ig-new', 1080, 1350,
  `<div class="bar bar--top"><span class="D">DF—011 · 06:15</span><span class="L new"><i class="dot"></i>New film</span></div>
   <div class="pic"><img class="ph" src="img/the-elevator.jpg" alt="" style="object-position:62% 40%">${BUG}</div>
   <div class="loud" style="background:#3F3562"></div>
   <div class="foot"><div class="L">A DarkFun Original</div><div class="T">The Elevator</div><div class="W"><em>Floor five. Nobody pressed it.</em></div></div>${GR}`,
  { cls: 'ig ig-new', file: 'instagram/post-new-film-example.jpg' });
art('ig-new-overlay', 1080, 1350,
  `<div class="bar bar--top"><span class="D">DF—000 · 00:00</span><span class="L new"><i class="dot"></i>New film</span></div>
   <div class="window" style="top:108px;height:810px"><div class="pic" style="top:0;height:100%;background:transparent">${BUG}</div></div>
   <div class="bar" style="top:918px;bottom:0"></div>`,
  { cls: 'ig ig-new art--clear', file: 'instagram/post-new-film-overlay.png' });
art('ig-still', 1080, 1350,
  `<div class="bar bar--top"><span class="D">DF—007 · The Painting · 06:24</span><span class="D">A DarkFun Original</span></div>
   <div class="pic"><img class="ph" src="img/the-painting.jpg" alt="" style="object-position:62% 40%">${BUG}</div>
   <div class="bar bar--bot"><span class="W"><em>It was straight when you left.</em></span></div>${GR}`,
  { cls: 'ig ig-still', file: 'instagram/post-still-example.jpg' });
art('ig-whisper', 1080, 1350,
  `<div class="L">A line from The Elevator</div><div class="rule"></div>
   <div class="W q">Floor five.<br><em>Nobody pressed it.</em></div>
   <div class="D">DF—011 · 06:15 · A DarkFun Original</div><div class="stamp">{{mark:grin}}</div>${GR}`,
  { cls: 'ig ig-whisper art--bone', file: 'instagram/post-whisper-daylight-example.jpg' });
art('ig-whisper-night', 1080, 1350,
  `<div class="L">A line from Don’t Run</div><div class="rule"></div>
   <div class="W q">She told<br><em>you.</em></div>
   <div class="D">DF—001 · 06:40 · A DarkFun Series</div><div class="stamp">{{mark:grin}}</div>${GR}`,
  { cls: 'ig ig-whisper art--grave', file: 'instagram/post-whisper-night-example.jpg' });
art('ig-number', 1080, 1350,
  `<div class="L">The Elevator, alone</div><div class="rule"></div>
   <div class="N">10M</div><div class="D">Views on YouTube</div>
   <div class="W"><em>Ten million rides.<br>Nobody pressed five.</em></div>${BUG}${GR}`,
  { cls: 'ig ig-number', file: 'instagram/post-number-example.jpg' });
art('ig-number-day', 1080, 1350,
  `<div class="L">The channel, so far</div><div class="rule"></div>
   <div class="N">29M</div><div class="D">Views on YouTube</div>
   <div class="W"><em>Twenty-nine million nights<br>with the lights off.</em></div>${BUG}${GR}`,
  { cls: 'ig ig-number art--bone', file: 'instagram/post-number-daylight-example.jpg' });
art('ig-call', 1080, 1350,
  `<div class="pic"><img class="ph" src="img/submit-frame.jpg" alt="" style="object-position:50% 55%"><div class="veil"></div>
     <div class="lock"><div class="wm">{{mark:wordmark}}</div><div class="pl">Presents</div></div></div>
   <div class="foot"><div class="T">Made<br>something<br>scary?</div><div class="W"><em>Send it to us.</em></div><div class="D">Open call · Horror shorts from anywhere · darkfunstudios.com</div></div>${GR}`,
  { cls: 'ig ig-call', file: 'instagram/post-open-call.jpg' });

/* ---------- Instagram story and reel · 1080×1920 ---------- */
art('ig-story', 1080, 1920,
  `<div class="row"><span class="D">DF—013 · 04:31</span><span class="L new"><i class="dot"></i>Watch tonight</span></div>
   <div class="pic"><img class="ph" src="img/funny-woman.jpg" alt="" style="object-position:58% 40%">${BUG}</div>
   <div class="loud" style="background:#B04D37"></div>
   <div class="foot"><div class="L">A DarkFun Series</div><div class="T">Funny<br>Woman</div><div class="W"><em>Laughter, the killer’s symphony.</em></div></div>${GR}`,
  { cls: 'st', file: 'instagram/story-example.jpg' });
art('ig-story-overlay', 1080, 1920,
  `<div class="bar" style="top:0;height:318px"></div>
   <div class="row"><span class="D">DF—000 · 00:00</span><span class="L new"><i class="dot"></i>Watch tonight</span></div>
   <div class="window" style="top:318px;height:810px"><div class="pic" style="top:0;height:100%;background:transparent">${BUG}</div></div>
   <div class="bar" style="top:1128px;bottom:0"></div>`,
  { cls: 'st art--clear', file: 'instagram/story-overlay.png' });
art('ig-reel', 1080, 1920,
  `<img class="ph" src="img/other-me-right.jpg" alt="" style="object-position:38% 50%"><div class="shade"></div>
   <div class="ttl"><div class="L tag">A DarkFun AI Original</div><div class="T">The<br>Other<br>Me</div></div>${BUG}${GR}`,
  { cls: 'reel', file: 'instagram/reel-cover-example.jpg' });
art('ig-reel-overlay', 1080, 1920, `<div class="shade"></div>${BUG}`, { cls: 'reel art--clear', file: 'instagram/reel-cover-overlay.png' });
/* Highlight covers: one plain picture each, so nobody has to guess */
var HL = {
  'new': `<div class="word"><i class="dot"></i><div class="T">New</div></div>`,
  'films': `<svg class="ic" viewBox="0 0 100 100"><path class="solid" d="M33 22 L81 50 L33 78 Z"/></svg>`,
  'series': `<svg class="ic" viewBox="0 0 100 100"><path d="M14 62 V24 H68"/><path d="M24 72 V34 H78"/><rect x="34" y="44" width="54" height="36"/></svg>`,
  'open-call': `<svg class="ic" viewBox="0 0 100 100"><path d="M50 64 V20"/><path d="M31 39 L50 20 L69 39"/><path d="M20 62 V82 H80 V62"/></svg>`,
  'backstage': `<svg class="ic" viewBox="0 0 100 100"><rect x="16" y="46" width="68" height="36"/><path d="M16 46 L13 31 L79 17 L82 32 Z"/><path d="M31 27 L38 41"/><path d="M50 23 L57 37"/><path d="M69 19 L76 33"/></svg>`
};
Object.keys(HL).forEach(function (k) {
  art('hl-' + k, 1080, 1920, HL[k], { cls: 'hl', file: 'instagram/highlight-' + k + '.png' });
});

/* ---------- X ---------- */
art('x-header', 1500, 500,
  `<div class="glow"></div><div class="drop">{{mark:drop}}</div>
   <div class="stack"><div class="wm">{{mark:wordmark}}</div><div class="W"><em>Smile at the dark.</em></div><div class="D">Independent horror film studio</div></div>${GR}`,
  { cls: 'xh', file: 'x/header.jpg' });
art('x-post', 1600, 900,
  `<div class="bar bar--top"><span class="D">DF—001 · Don’t Run · 06:40 · A DarkFun Series</span><span class="L"><i class="dot"></i>Now on YouTube</span></div>
   <div class="pic"><img class="ph" src="img/dont-run.jpg" alt="" style="object-position:45% 62%">${BUG}</div>
   <div class="bar bar--bot"><div class="T">Don’t Run</div><div class="W"><em>She told you.</em></div></div>${GR}`,
  { cls: 'xp', file: 'x/post-film-example.jpg' });
art('x-post-overlay', 1600, 900,
  `<div class="bar bar--top"><span class="D">DF—000 · Title · 00:00 · A DarkFun Original</span><span class="L"><i class="dot"></i>Now on YouTube</span></div>
   <div class="window" style="top:104px;height:669px"><div class="pic" style="top:0;height:100%;background:transparent">${BUG}</div></div>
   <div class="bar bar--bot"></div>`,
  { cls: 'xp art--clear', file: 'x/post-film-overlay.png' });
art('x-whisper', 1600, 900,
  `<div class="L">DarkFun Studios</div>
   <div class="W q">Lights off.<br><em>Sound on.</em></div>
   <div class="D">New horror short films · darkfunstudios.com</div><div class="stamp">{{mark:grin}}</div>${GR}`,
  { cls: 'xw art--grave', file: 'x/post-whisper-example.jpg' });

/* ---------- Poster · 2000×3000 ---------- */
art('poster', 2000, 3000,
  `<div class="D top"><span>DF—011 · 06:15</span><span>A DarkFun Original</span></div>
   <div class="pic"><img class="ph" src="img/the-elevator.jpg" alt="" style="object-position:62% 40%">${BUG}</div>
   <div class="loud" style="background:#3F3562"></div>
   <div class="T">The<br>Elevator</div>
   <div class="W"><em>Floor five. Nobody pressed it.</em></div>
   <div class="bill"><div class="D">DarkFun Studios presents The Elevator<br>Watch on YouTube · @darkfunhorror · darkfunstudios.com</div><div class="g">{{mark:grin}}</div></div>${GR}`,
  { cls: 'poster', file: 'print/poster-example.jpg' });
