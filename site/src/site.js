/* Jostujoo · the reel, the work tiles, the player, the form and the travelling Dot. No dependencies. */
(() => {
  const root = document.documentElement;
  root.classList.remove('no-js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const rtl = root.dir === 'rtl';

  /* ---- the reel: plays by itself, muted, as soon as the page opens ---- */
  const reel = document.querySelector('[data-reel]');
  if (reel) {
    const v = reel.querySelector('video'), cap = reel.querySelector('.reel-cap'), btn = reel.querySelector('.reel-toggle');
    const tall = matchMedia('(orientation: portrait) and (max-width: 900px)');   // phones held upright get the vertical cut
    let wanted = !reduce;                                                           // false once the visitor pauses it
    const play = () => { const p = v.play(); if (p && p.catch) p.catch(() => {}); };
    const label = () => { const paused = v.paused; btn.textContent = paused ? btn.dataset.play : btn.dataset.pause; btn.setAttribute('aria-pressed', String(paused)); };
    const pick = () => {
      const src = tall.matches ? v.dataset.tall : v.dataset.wide;
      if (v.getAttribute('src') === src) return;
      v.poster = tall.matches ? v.dataset.posterTall : v.dataset.posterWide; v.src = src;
      if (wanted) play();
    };
    if (reduce) { v.removeAttribute('autoplay'); v.pause(); }
    pick(); tall.addEventListener('change', pick);
    if (wanted) play();
    btn.addEventListener('click', () => { wanted = v.paused; if (wanted) play(); else v.pause(); });
    v.addEventListener('play', label); v.addEventListener('pause', label); label();
    if ('IntersectionObserver' in window) new IntersectionObserver((es) => {         // rest while it is off screen
      if (es[0].isIntersecting) { if (wanted) play(); } else v.pause();
    }, { threshold: .15 }).observe(reel);

    /* the caption names each shot as it plays (only for a reel with a known shot list) */
    const shots = JSON.parse(reel.dataset.shots || '[]'), sec = +reel.dataset.shotSeconds || 0;
    if (shots.length && sec) {
      const [b, s] = [cap.querySelector('b'), cap.querySelector('span')]; let shown = -1;
      const tick = () => {
        const i = Math.min(shots.length - 1, Math.floor(v.currentTime / sec));
        if (i !== shown) { shown = i; b.textContent = shots[i].t; s.textContent = shots[i].k; cap.hidden = false; }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }

  /* ---- work tiles: on touch screens there is no pointer, so the tile in the middle of the screen turns to colour ---- */
  const tiles = [...document.querySelectorAll('.tile')];
  if (tiles.length && !fine && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('on', e.isIntersecting)), { rootMargin: '-38% 0px -38% 0px' });
    tiles.forEach((t) => io.observe(t));
  }

  /* ---- the player: a film when there is one, otherwise the frame ---- */
  const dlg = document.querySelector('dialog.player');
  if (dlg && dlg.showModal) {
    const v = dlg.querySelector('video'), img = dlg.querySelector('img'), note = dlg.querySelector('.player-note');
    document.querySelectorAll('[data-open]').forEach((el) => el.addEventListener('click', () => {
      const d = el.dataset;
      dlg.querySelector('.p-title').textContent = d.title; dlg.querySelector('.p-kind').textContent = d.kind;
      v.hidden = !d.film; img.hidden = !!d.film; note.hidden = !('sample' in d) || !!d.film;
      if (d.film) { v.src = d.film; v.poster = d.frame; } else img.src = d.frame;
      dlg.showModal();
      if (d.film) { const p = v.play(); if (p && p.catch) p.catch(() => {}); }
    }));
    dlg.addEventListener('close', () => { v.pause(); v.removeAttribute('src'); v.load(); });
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.querySelector('[data-close]').addEventListener('click', () => dlg.close());
  }

  /* ---- contact form: posts to data-endpoint when one is set, otherwise says so plainly ---- */
  const form = document.querySelector('form[data-endpoint]');
  if (form) form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = form.querySelector('.form-msg'), ep = form.dataset.endpoint;
    const show = (key) => { msg.textContent = msg.dataset[key]; };
    if (!form.checkValidity()) { form.reportValidity(); return; }
    if (!ep) { show('offline'); return; }
    try {
      const r = await fetch(ep, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (r.ok) { form.reset(); show('sent'); } else show('error');
    } catch (err) { show('error'); }
  });

  /* ---- the Dot ----
     One red diamond lives on the page. In order of priority it sits:
       1. on whatever you point at or focus ([data-dot]); on a work tile it grows into the play button
       2. beside the pointer while the pointer is moving
       3. in the nearest "station": the empty full stop of the headline closest to the middle of the screen,
          or, when none is near, its slot in the logo
     It never goes back under its letter. On a red ground it turns to paper. */
  const dot = document.querySelector('.dot-fly');
  const stations = [...document.querySelectorAll('[data-station]')];
  if (!dot || !stations.length) return;
  const home = stations.find((s) => s.dataset.station === 'logo'), stops = stations.filter((s) => s !== home);
  let px = -1, py = -1, moved = -1e9, held = null, x = null, y = null, s = 12;
  if (fine) {
    addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; moved = performance.now(); }, { passive: true });
    document.addEventListener('pointerover', (e) => { held = e.target.closest ? e.target.closest('[data-dot]') : null; });
    document.documentElement.addEventListener('pointerleave', () => { held = null; moved = -1e9; });
  }
  document.addEventListener('focusin', (e) => { const el = e.target.closest('[data-dot]'); if (el && el.matches(':focus-visible')) held = el; });
  document.addEventListener('focusout', () => { held = null; });

  function target(now) {
    if (held && held.isConnected) {
      if (held.dataset.dot === 'play') { const r = held.querySelector('.tile-pic').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, s: Math.min(72, r.width * .2), el: held }; }
      const r = held.getBoundingClientRect();
      return { x: rtl ? r.right + 14 : r.left - 14, y: r.top + r.height / 2, s: 11, el: held };
    }
    if (fine && !reduce && now - moved < 1500) return { x: px + (rtl ? -20 : 20), y: py + 22, s: 11, el: document.elementFromPoint(px, py) };
    const vh = innerHeight, mid = vh * .45; let best = null, bestD = Infinity, rect = null;
    for (const st of stops) {
      const r = st.getBoundingClientRect(); if (!r.width) continue;
      const cy = r.top + r.height / 2; if (cy < vh * .16 || cy > vh * .86) continue;
      const d = Math.abs(cy - mid); if (d < bestD) { bestD = d; best = st; rect = r; }
    }
    if (!best && home) { best = home; rect = home.getBoundingClientRect(); }
    if (!best) return null;
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, s: rect.width, el: best };
  }
  function frame(now) {
    const t = target(now);
    if (t) {
      if (x === null) { x = t.x; y = t.y; s = t.s; dot.classList.add('on'); }
      const k = reduce ? 1 : .17;
      x += (t.x - x) * k; y += (t.y - y) * k; s += (t.s - s) * k;
      dot.style.transform = `translate3d(${(x - 50).toFixed(2)}px, ${(y - 50).toFixed(2)}px, 0) scale(${(s / 100).toFixed(4)})`;
      dot.classList.toggle('paper', !!(t.el && t.el.closest && t.el.closest('.g-red')));
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
