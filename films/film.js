/* DARKFUN — film pages: play the film in its frame */
(function () {
  'use strict';
  var frame = document.querySelector('.film-frame');

  function play(e) {
    var id = frame && frame.getAttribute('data-yt');
    if (!id) return;                       // no video id: let the link open YouTube
    e.preventDefault();
    if (frame.classList.contains('is-playing')) { frame.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
    f.title = frame.getAttribute('data-title') || 'Film';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    frame.classList.add('is-playing');
    var link = frame.querySelector('.film-play');
    if (link) link.remove();
    frame.appendChild(f);
    frame.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }

  [].forEach.call(document.querySelectorAll('.film-play, [data-play]'), function (el) {
    el.addEventListener('click', play);
  });

  var year = document.querySelector('.year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
