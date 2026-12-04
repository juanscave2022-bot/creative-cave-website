import { play } from './util.js';
import { wire } from './forms.js';

export default function init() {
  /* ===========================================================
     CLIENT WORK
     The shared player dialog, the filter chips on /work/, and
     arrow keys on the horizontal rails. Nothing here loads a
     video file until someone presses play.
     =========================================================== */
  var dlg = document.getElementById('playerDialog');
  var video = document.getElementById('playerVideo');
  var opener = null;
  if (dlg && video) {
    document.addEventListener('click', function(e) {
      var card = e.target.closest && e.target.closest('[data-piece]');
      if (!card) return;
      opener = card;
      var title = card.getAttribute('data-title');
      dlg.setAttribute('aria-label', title);
      document.getElementById('playerTitle').textContent = title;
      dlg.setAttribute('data-aspect', card.getAttribute('data-aspect'));
      while (video.firstChild) video.removeChild(video.firstChild);
      var file = card.getAttribute('data-file'), vtt = card.getAttribute('data-vtt'), poster = card.getAttribute('data-poster');
      if (poster) video.poster = poster; else video.removeAttribute('poster');
      if (vtt) {
        var track = document.createElement('track');
        track.kind = 'captions'; track.srclang = 'en'; track.label = 'English'; track.src = vtt; track.default = true;
        video.appendChild(track);
      }
      dlg.showModal();
      if (file) { video.src = file; play(video); }
    });
    // Stop the file on every way out: the close button, a click on the backdrop, Escape (cancel) and close itself.
    var stop = function() {
      video.pause(); video.removeAttribute('src'); video.load();
      var back = opener; opener = null;
      if (back) back.focus();
    };
    var shut = function() { stop(); if (dlg.open) dlg.close(); };
    dlg.addEventListener('close', stop);
    dlg.addEventListener('cancel', stop);
    document.getElementById('playerClose').addEventListener('click', shut);
    dlg.addEventListener('click', function(e) { if (e.target === dlg) shut(); });
  }

  /* Sort by industry: plain links that work without this script (they reload the page showing everything).
     With it, they filter the scrolling row in place and keep the choice in the address bar. */
  var reel = document.querySelector('[data-reel]');
  var bar = document.querySelector('[data-filters]');
  if (reel && bar) {
    var cards = reel.querySelectorAll('li'), empty = document.querySelector('[data-work-empty]');
    var chips = bar.querySelectorAll('[data-filter]');
    var state = { type: '', industry: '' };
    var apply = function() {
      var shown = 0, on = !!(state.type || state.industry);
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i], copy = c.className.indexOf('reel__copy') > -1;
        var ok = (!state.type || c.getAttribute('data-type') === state.type) &&
                 (!state.industry || c.getAttribute('data-industry') === state.industry);
        c.hidden = !ok; if (ok && !copy) shown++;
      }
      reel.dispatchEvent(new CustomEvent('carousel:measure'));   // the row is a different width now
      if (empty) empty.hidden = shown > 0;
      for (var k = 0; k < chips.length; k++) {
        var cur = state[chips[k].getAttribute('data-filter')] === chips[k].getAttribute('data-value');
        if (cur) chips[k].setAttribute('aria-current', 'true'); else chips[k].removeAttribute('aria-current');
      }
    };
    var q = new URLSearchParams(location.search);
    state.type = q.get('type') || ''; state.industry = q.get('industry') || '';
    apply();
    bar.addEventListener('click', function(e) {
      var chip = e.target.closest && e.target.closest('[data-filter]');
      if (!chip) return;
      e.preventDefault();
      state[chip.getAttribute('data-filter')] = chip.getAttribute('data-value');
      var p = new URLSearchParams();
      if (state.type) p.set('type', state.type);
      if (state.industry) p.set('industry', state.industry);
      var s = p.toString();
      history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + '#reel');
      apply();
    });
  }

  /* Request specific work. Goes to email the same way as the founder seat form (forms.js). */
  var form = document.querySelector('[data-work-form]');
  if (form) wire(form, 'Request to see specific work');

  /* Carousels: every row of clips and the logo wall. Each one scrolls by itself and has two arrows underneath.
     It waits while the pointer or keyboard focus is on it, for a few seconds after someone moves it by hand,
     and while it is off screen. With reduced motion it does not move by itself, and the arrows still work.
     The items are written twice in the page, so when the scroll passes the first copy it steps back by exactly
     that width and nobody sees the join. When everything already fits, the copies and arrows are hidden. */
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SPEED = 38, REST = 4000;   // pixels a second, and how long to wait after a hand move
  var each = function(list, fn) { for (var i = 0; i < list.length; i++) fn(list[i], i); };
  each(document.querySelectorAll('[data-carousel]'), function(root) {
    var tracks = [], nav = root.querySelector('[data-cnav]');
    each(root.querySelectorAll('[data-track]'), function(el) { tracks.push({ el: el, dir: el.getAttribute('data-dir') === 'back' ? -1 : 1, pos: 0, half: 0 }); });
    var loops = false, over = false, seen = true, restUntil = 0, last = 0;
    var measure = function() {
      root.classList.remove('is-fit');
      loops = false;
      each(tracks, function(t) { t.half = t.el.scrollWidth / 2; if (t.half > t.el.clientWidth + 8) loops = true; });
      root.classList.toggle('is-fit', !loops);
      if (nav) nav.hidden = !loops;
      each(tracks, function(t) { t.pos = loops && t.dir < 0 ? t.half : 0; t.el.scrollLeft = t.pos; });
    };
    var wrap = function(t) {
      if (t.pos >= t.half) t.pos -= t.half; else if (t.pos < 0) t.pos += t.half;
    };
    var tick = function(now) {
      var dt = Math.min(now - last, 100) / 1000; last = now;
      if (loops && seen && !document.hidden) {
        var resting = still || over || now < restUntil;
        each(tracks, function(t) {
          if (Math.abs(t.el.scrollLeft - t.pos) > 2) t.pos = t.el.scrollLeft;   // someone moved it
          if (resting) return;
          t.pos += SPEED * dt * t.dir; wrap(t); t.el.scrollLeft = t.pos;
        });
      }
      requestAnimationFrame(tick);
    };
    var rest = function() { restUntil = performance.now() + REST; };
    var step = function(way) {
      rest();
      each(tracks, function(t) {
        var first = t.el.querySelector('li'), card = first ? first.getBoundingClientRect().width + parseFloat(getComputedStyle(first).marginRight || 0) : 240;
        var by = Math.max(card, Math.floor((t.el.clientWidth * .8) / card) * card) * way;
        var at = t.el.scrollLeft;
        if (at + by < 0) at += t.half; else if (at + by + t.el.clientWidth > t.half * 2) at -= t.half;   // make room first, on the matching copy
        t.el.scrollLeft = at; t.pos = at + by;
        t.el.scrollTo({ left: t.pos, behavior: still ? 'auto' : 'smooth' });
      });
    };
    if (nav) {
      nav.querySelector('[data-cnav-prev]').addEventListener('click', function() { step(-1); });
      nav.querySelector('[data-cnav-next]').addEventListener('click', function() { step(1); });
    }
    root.addEventListener('mouseenter', function() { over = true; });
    root.addEventListener('mouseleave', function() { over = false; });
    root.addEventListener('focusin', function() { over = true; });
    root.addEventListener('focusout', function() { over = false; });
    root.addEventListener('touchstart', rest, { passive: true });
    root.addEventListener('wheel', rest, { passive: true });
    root.addEventListener('carousel:measure', measure);
    var timer; window.addEventListener('resize', function() { clearTimeout(timer); timer = setTimeout(measure, 200); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function(e) { seen = e[0].isIntersecting; }, { rootMargin: '400px 0px' }).observe(root);   // already moving when it scrolls into view
    measure();
    requestAnimationFrame(function(now) { last = now; tick(now); });
  });

  /* Rails: left and right arrows move between the cards. */
  var rails = document.querySelectorAll('[data-rail]');
  for (var r = 0; r < rails.length; r++) {
    rails[r].addEventListener('keydown', function(e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var items = this.querySelectorAll('a, button');
      var at = Array.prototype.indexOf.call(items, document.activeElement);
      var next = items[at + (e.key === 'ArrowRight' ? 1 : -1)];
      if (next) { e.preventDefault(); next.focus(); next.scrollIntoView({ block: 'nearest', inline: 'center' }); }
    });
  }
}
