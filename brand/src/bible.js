/* ==========================================================
   The book's moving parts: fit each plate to the screen,
   drop the templates into their slots, run the lift.
   ========================================================== */
(function () {
  'use strict';
  var plates = [].slice.call(document.querySelectorAll('.plate'));

  /* ---- Templates into their slots ---- */
  function mount(slot) {
    var a = ARTS[slot.getAttribute('data-art')];
    if (!a || slot.getAttribute('data-mounted')) return;
    slot.setAttribute('data-mounted', '1');
    var crop = slot.getAttribute('data-crop');
    var ratio = crop ? crop.split('/') : [a.w, a.h];
    slot.style.aspectRatio = ratio[0] + ' / ' + ratio[1];
    var el = document.createElement('div');
    el.className = 'art ' + a.cls;
    el.style.width = a.w + 'px';
    el.style.height = a.h + 'px';
    el.innerHTML = a.html;
    slot.insertBefore(el, slot.firstChild);
    var w = slot.clientWidth, h = w * ratio[1] / ratio[0];
    var k = crop ? Math.max(w / a.w, h / a.h) : w / a.w;
    var fy = parseFloat(slot.getAttribute('data-y') || '50') / 100;
    el.style.transform = 'translate(' + ((w - a.w * k) / 2) + 'px,' + ((h - a.h * k) * fy) + 'px) scale(' + k + ')';
  }
  [].forEach.call(document.querySelectorAll('[data-art]'), mount);

  /* ---- Each plate is drawn 1600×900 and scaled to the space it has ---- */
  function fit(p) {
    var w = p.clientWidth;
    if (p.classList.contains('is-zoomed')) w = Math.max(w, 1040);
    p.style.setProperty('--k', (w / 1600).toFixed(5));
  }
  plates.forEach(fit);
  if ('ResizeObserver' in window) {
    var ro = new ResizeObserver(function (entries) { entries.forEach(function (e) { fit(e.target); }); });
    plates.forEach(function (p) { ro.observe(p); });
  } else {
    window.addEventListener('resize', function () { plates.forEach(fit); });
  }

  /* ---- Small screens: tap a plate to read it larger ---- */
  var small = window.matchMedia('(max-width: 760px)');
  plates.forEach(function (p) {
    p.addEventListener('click', function (e) {
      if (!small.matches || e.target.closest('a, button')) return;
      p.classList.toggle('is-zoomed');
      fit(p);
      if (!p.classList.contains('is-zoomed')) p.scrollLeft = 0;
    });
  });

  /* ---- The lift shows the floor you are on ---- */
  var liftFloor = document.querySelector('.lift__floor');
  var ticking = false;
  function where() {
    ticking = false;
    var mid = window.innerHeight / 2, best = null, bestD = 1e9;
    plates.forEach(function (p) {
      var r = p.getBoundingClientRect(), d = Math.abs((r.top + r.bottom) / 2 - mid);
      if (d < bestD) { bestD = d; best = p; }
    });
    if (best && liftFloor) liftFloor.textContent = best.getAttribute('data-floor') || '6';
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(where); } }, { passive: true });
  where();

  /* ---- Colour chips copy their code ---- */
  [].forEach.call(document.querySelectorAll('[data-copy]'), function (b) {
    b.addEventListener('click', function () {
      var text = b.getAttribute('data-copy'), note = b.querySelector('.chip__note');
      var done = function () { if (!note) return; note.textContent = 'Copied'; setTimeout(function () { note.textContent = 'Copy'; }, 1400); };
      var fail = function () {
        var hex = b.querySelector('.chip__hex');
        if (!hex) return;
        var range = document.createRange(); range.selectNodeContents(hex);
        var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
      };
      try { navigator.clipboard.writeText(text).then(done, fail); } catch (err) { fail(); }
    });
  });

  window.DF = { mount: mount };
})();
