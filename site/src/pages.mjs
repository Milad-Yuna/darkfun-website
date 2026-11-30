// Jostujoo website pages. Every string is written twice, natively: t(فارسی, English).
// Persian is the default language (served at /), English lives at /en/.

import { WORKS, REEL, HOME_WORKS } from './works.mjs';

export const NAV = ['work', 'studio', 'contact'];
export const EMAIL = 'hello@jostujoo.studio';          // placeholder until the domain is registered

export const TITLES = {
  home: ['جستجو · استودیوی فیلم هوش مصنوعی', 'Jostujoo · AI film studio'],
  work: ['کارها · جستجو', 'Work · Jostujoo'],
  studio: ['استودیو · جستجو', 'Studio · Jostujoo'],
  contact: ['تماس · جستجو', 'Contact · Jostujoo'],
  lost: ['این صفحه گم شده · جستجو', 'This page is lost · Jostujoo'],
};
export const NAMES = { work: ['کارها', 'Work'], studio: ['استودیو', 'Studio'], contact: ['تماس', 'Contact'] };
export const DESC = {
  home: ['جستجو با هوش مصنوعی فیلم می‌سازد: فیلم تبلیغاتی، فیلم برند، موزیک‌ویدیو و فیلم کوتاه. آنچه یافت می‌نشود، می‌سازیم.',
         'Jostujoo makes films with AI: commercials, brand films, music videos and short films. We make what cannot be found.'],
  work: ['کارهای جستجو: فیلم تبلیغاتی، فیلم برند، موزیک‌ویدیو و فیلم کوتاه.', 'Work by Jostujoo: commercials, brand films, music videos and short films.'],
  studio: ['جستجو استودیوی فیلم هوش مصنوعی است. هر قاب را یک انسان کارگردانی می‌کند.', 'Jostujoo is an AI film studio. A person directs every frame.'],
  contact: ['فیلمی در سر دارید؟ به جستجو بگویید دنبال چه می‌گردید.', 'Have a film in mind? Tell Jostujoo what you are looking for.'],
  lost: ['این صفحه پیدا نشد.', 'This page could not be found.'],
};

const byId = Object.fromEntries(WORKS.map((w) => [w.id, w]));
// a place the Dot can land: an empty slot the size of a full stop at the end of a headline
const stop = '<i class="station" data-station aria-hidden="true"></i>';

function tile(c, w) {
  const { t, asset } = c;
  const title = t(...w.title), kind = t(...w.kind);
  return `<button class="tile" type="button" data-dot="play" data-open data-title="${title}" data-kind="${kind}"
    data-film="${w.film ? asset(w.film) : ''}" data-frame="${asset(`media/frames/${w.id}.jpg`)}"${w.sample ? ' data-sample' : ''}>
    <span class="tile-pic"><img class="ink" src="${asset(`media/tiles/${w.id}.png`)}" width="960" height="600" loading="lazy" alt=""><img class="col" src="${asset(`media/tiles/${w.id}.jpg`)}" width="960" height="600" loading="lazy" alt=""></span>
    <span class="tile-meta"><b>${title}</b><span>${kind}</span>${w.sample ? `<em>${t('قاب نمونه', 'Sample frame')}</em>` : ''}</span>
  </button>`;
}

const MAKE = [
  ['فیلم تبلیغاتی', 'Commercials', 'برای تلویزیون، سینما و شبکه‌های اجتماعی.', 'For television, cinema and social.'],
  ['فیلم برند', 'Brand films', 'داستان یک برند، در یک تا سه دقیقه.', 'A brand\'s story, in one to three minutes.'],
  ['موزیک‌ویدیو', 'Music videos', 'فیلم، لوپ، کاور و تیزر برای یک آهنگ.', 'The film, the loops, the cover and the teasers for one song.'],
  ['فیلم کوتاه', 'Short films', 'فیلم‌های خود استودیو، برای جشنواره و پرده.', 'The studio\'s own films, made for festivals and the big screen.'],
  ['تیتراژ و تیزر', 'Titles and trailers', 'تیتراژ، تیزر و آنونس برای فیلم و سریال.', 'Title sequences, teasers and trailers for films and series.'],
  ['و هر چیز دیگر', 'And everything else', 'اگر تصویر متحرک است و با هوش مصنوعی ساخته می‌شود، کار ماست.', 'If it moves and AI can make it, it is our work.'],
];
const make = (c) => `<div class="grid make">${MAKE.map(([fa, en, dfa, den]) => `<div class="item"><h3>${c.t(fa, en)}</h3><p>${c.t(dfa, den)}</p></div>`).join('')}</div>`;

const couplet = (c, ground = 'ink') => `
<section class="band g-${ground} couplet"><div class="wrap">
  <p class="verse" lang="fa" dir="rtl">گفتند یافت می‌نشود، جُسته‌ایم ما<br>گفت آنکه یافت می‌نشود، آنم آرزوست</p>
  <p class="small">${c.lang === 'en' ? '“They said: it cannot be found, we have searched. He said: what cannot be found is what I long for.”<br>' : ''}${c.t('مولانا · دیوان شمس', 'Rumi · Divan-e Shams')}</p>
  <p class="lede">${c.t('این بیت شیوهٔ کار ماست. مشتری می‌گوید تصویری که می‌خواهد پیدا نمی‌شود. ما می‌گوییم پس همان را می‌سازیم.', 'This couplet is how we work. A client says the image they want cannot be found. We say then that is the one we will make.')}</p>
</div></section>`;

const question = (c) => `
<section class="band g-red ask"><div class="wrap">
  <h2 class="huge">${c.t('دنبال چه می‌گردید؟', 'What are you looking for?')}${stop}</h2>
  <p class="lede">${c.t('فیلمی که در سر دارید را برایمان بنویسید. «نمی‌شود» با ما.', 'Tell us about the film you have in mind. Leave “impossible” to us.')}</p>
  <div class="row"><a class="btn" data-dot href="${c.href('contact')}">${c.t('بنویسید', 'Write to us')}</a><span class="mail lat">${EMAIL}</span></div>
</div></section>`;

/* ---------------------------------------------------------------- home */
export function home(c) {
  const { t, href, asset } = c;
  const shots = REEL.shots.map((id) => ({ t: t(...byId[id].title), k: t(...byId[id].kind) }));
  return `
<section class="hero g-ink" aria-label="${t('شوریل', 'Showreel')}">
  <div class="reel" data-reel data-shot-seconds="${REEL.shotSeconds}" data-shots='${JSON.stringify(shots).replace(/'/g, '&#39;')}'>
    <video muted loop playsinline autoplay preload="metadata" poster="${asset('media/reel/poster.jpg')}"
      data-wide="${asset('media/reel/reel.mp4')}" data-tall="${asset('media/reel/reel-vertical.mp4')}"
      data-poster-wide="${asset('media/reel/poster.jpg')}" data-poster-tall="${asset('media/reel/poster-vertical.jpg')}"></video>
    <div class="wrap reel-ui">
      <p class="reel-cap plate" aria-hidden="true" hidden><b></b><span></span></p>
      <button class="reel-toggle plate" type="button" data-dot aria-pressed="false" data-pause="${t('توقف', 'Pause')}" data-play="${t('پخش', 'Play')}">${t('توقف', 'Pause')}</button>
    </div>
  </div>
  <div class="wrap hero-foot">
    <h1><span class="vh">${t('جستجو: ', 'Jostujoo: ')}</span>${t('آنچه یافت می‌نشود، می‌سازیم', 'We make what cannot be found')}</h1>
    <div class="hero-side"><p>${t('استودیوی فیلم هوش مصنوعی', 'AI film studio')}</p><a class="btn" data-dot href="#work">${t('کارها', 'See the work')}</a></div>
  </div>
</section>

<section class="band g-paper"><div class="wrap">
  <span class="label">${t('جستجو', 'Jostujoo')}</span>
  <h2 class="huge">${t('با هوش مصنوعی فیلم می‌سازیم. فیلم خوب', 'We make films with AI. Good ones')}${stop}</h2>
  <p class="lede">${t('از تبلیغ سی‌ثانیه‌ای تا فیلم کوتاه. هوش مصنوعی را مثل دوربین به کار می‌بریم، نه مثل ترفند، و هر قاب را یک انسان کارگردانی می‌کند.',
    'From a thirty-second commercial to a short film. We use AI the way others use a camera, not as a trick, and a person directs every frame.')}</p>
  ${make(c)}
</div></section>

<section class="band g-ink" id="work"><div class="wrap">
  <div class="head-row"><h2>${t('کارها', 'Work')}${stop}</h2><a class="btn" data-dot href="${href('work')}">${t('همهٔ کارها', 'All work')}</a></div>
  <div class="grid tiles">${HOME_WORKS.map((id) => tile(c, byId[id])).join('')}</div>
</div></section>
${couplet(c, 'paper')}
${question(c)}`;
}

/* ---------------------------------------------------------------- work */
export function work(c) {
  const { t } = c;
  return `
<header class="band g-paper page-head"><div class="wrap">
  <span class="label">${t('جستجو', 'Jostujoo')}</span>
  <h1 class="huge">${t('کارها', 'Work')}${stop}</h1>
  <p class="lede">${t('نخستین فیلم‌های جستجو در راه‌اند. تا آن روز، این قاب‌ها نشان می‌دهند چه می‌سازیم و چطور نگاه می‌کنیم.',
    'Jostujoo\'s first films are on their way. Until then, these frames show what we make and how we look at things.')}</p>
</div></header>
<section class="band g-ink"><div class="wrap">
  <div class="grid tiles">${WORKS.map((w) => tile(c, w)).join('')}</div>
</div></section>
${question(c)}`;
}

/* ---------------------------------------------------------------- studio */
export function studio(c) {
  const { t } = c;
  return `
<header class="band g-paper page-head"><div class="wrap">
  <span class="label">${t('جستجو', 'Jostujoo')}</span>
  <h1 class="huge">${t('استودیو', 'Studio')}${stop}</h1>
  <p class="lede">${t('جستجو استودیوی فیلم هوش مصنوعی است. نگاهش از همین منطقه می‌آید: از سینمای لاله‌زار، از خط فارسی، از نور این جغرافیا.',
    'Jostujoo is an AI film studio. Its eye comes from this region: from the cinema of Lalehzar, from Persian lettering, from the light of this geography.')}</p>
</div></header>

<section class="band g-paper flush"><div class="wrap split">
  <div>
    <h2>${t('نام ما', 'Our name')}${stop}</h2>
    <div class="halves" lang="fa" dir="rtl"><div><b>جُست</b><small>jost · sought</small></div><div><b>و</b><small>o · and</small></div><div><b>جو</b><small>joo · seek</small></div></div>
  </div>
  <div class="prose">
    <p>${t('«جستجو» دو نیمه دارد: «جُست»، آنچه یافته شد، و «جو»، آن که می‌جوید. یافتن و گشتن در یک کلمه.', '«جستجو» has two halves: jost, what was sought, and joo, the one who seeks. Finding and looking, in one word.')}</p>
    <p>${t('در نشان ما نقطهٔ «جو» سر جایش نیست. جلوتر از کلمه ایستاده و در همین صفحه هم دارد می‌گردد. اگر به جایش برگردد، جستجو تمام شده است. نمی‌خواهیم تمام شود.',
      'In our logo the dot of «جو» is not where it belongs. It stands ahead of the word, and it is wandering this page too. If it went back, the search would be over. We don\'t want it to be over.')}</p>
  </div>
</div></section>

<section class="band g-ink"><div class="wrap">
  <h2>${t('چه می‌سازیم', 'What we make')}${stop}</h2>
  ${make(c)}
</div></section>

<section class="band g-paper"><div class="wrap split">
  <h2>${t('چهار قول', 'Four promises')}${stop}</h2>
  <ol class="rules">
    <li><span><b>${t('هر قاب را انسان انتخاب می‌کند.', 'A person chooses every frame.')}</b> ${t('هوش مصنوعی ابزار ماست، نه کارگردان ما.', 'AI is our tool, not our director.')}</span></li>
    <li><span><b>${t('می‌گوییم چطور ساخته شد.', 'We say how it was made.')}</b> ${t('در تیتراژ هر فیلم می‌نویسیم کجا از هوش مصنوعی استفاده شده.', 'The credits of every film state where AI was used.')}</span></li>
    <li><span><b>${t('چهره و صدای آدم واقعی، فقط با رضایت کتبی.', 'A real person\'s face or voice, only with written consent.')}</b></span></li>
    <li><span><b>${t('خط فارسیِ ماشین را تحویل نمی‌دهیم.', 'We never ship machine-written Persian.')}</b> ${t('هر نوشته‌ای که ماشین ساخته، با حروف واقعی جایگزین می‌شود.', 'Any lettering a model generates is replaced with real type.')}</span></li>
  </ol>
</div></section>
${couplet(c)}
${question(c)}`;
}

/* ---------------------------------------------------------------- contact */
export function contact(c) {
  const { t } = c;
  return `
<section class="band g-red contact"><div class="wrap">
  <span class="label">${t('تماس', 'Contact')}</span>
  <h1 class="huge">${t('دنبال چه می‌گردید؟', 'What are you looking for?')}${stop}</h1>
  <div class="split">
    <form class="form" data-endpoint="" novalidate>
      <label for="f-msg">${t('فیلمی که در سر دارید', 'The film you have in mind')}<textarea id="f-msg" name="message" rows="3" required></textarea></label>
      <div class="pair">
        <label for="f-name">${t('نام', 'Name')}<input id="f-name" name="name" autocomplete="name" required></label>
        <label for="f-email">${t('ایمیل', 'Email')}<input id="f-email" name="email" type="email" autocomplete="email" dir="ltr" required></label>
      </div>
      <div class="pair">
        <label for="f-type">${t('نوع فیلم', 'Kind of film')}<select id="f-type" name="type">
          <option>${t('فیلم تبلیغاتی', 'Commercial')}</option><option>${t('فیلم برند', 'Brand film')}</option><option>${t('موزیک‌ویدیو', 'Music video')}</option><option>${t('فیلم کوتاه', 'Short film')}</option><option>${t('چیز دیگر', 'Something else')}</option></select></label>
        <label for="f-when">${t('تا کی', 'By when')}<input id="f-when" name="timeline" placeholder="${t('مثلاً پیش از نوروز', 'e.g. before Nowruz')}"></label>
      </div>
      <div><button class="btn solid" data-dot type="submit">${t('فرستادن', 'Send')}</button></div>
      <p class="form-msg" role="status"
        data-offline="${t('این فرم هنوز به ایمیل وصل نشده است. لطفاً مستقیم به نشانی کنار صفحه بنویسید.', 'This form is not connected to email yet. Please write to the address on this page.')}"
        data-sent="${t('رسید. با یک پرسش برمی‌گردیم.', 'Received. We will come back with a question.')}"
        data-error="${t('فرستاده نشد. لطفاً مستقیم ایمیل بزنید.', 'It did not send. Please email us directly.')}"></p>
    </form>
    <div class="prose">
      <p class="label">${t('یا مستقیم بنویسید', 'Or write directly')}</p>
      <p class="mail lat big">${EMAIL}</p>
      <p>${t('به فارسی یا انگلیسی جواب می‌دهیم، هر کدام که راحت‌ترید.', 'We reply in Persian or English, whichever you prefer.')}</p>
    </div>
  </div>
</div></section>`;
}

/* ---------------------------------------------------------------- 404 */
export function lost(c) {
  const { t, href } = c;
  return `
<section class="band g-paper lost"><div class="wrap">
  <span class="label lat">404</span>
  <h1 class="huge">${t('این صفحه هم گم شده', 'This page is lost too')}${stop}</h1>
  <p class="lede">${t('تقصیر نقطه نیست.', 'Don\'t blame the dot.')}</p>
  <div class="row"><a class="btn" data-dot href="${href('home')}">${t('برگردیم خانه', 'Back to the start')}</a><a class="btn" data-dot href="${href('work')}">${t('کارها', 'See the work')}</a></div>
</div></section>`;
}
