import { reduce } from './util.js';

export default function init() {
  /* SMALL-SCREEN CAROUSELS. Any [data-swipe] group of pictures is a grid on wide screens and one sideways
     row on phones (global.css), so pictures never stack one after another. While it is a row and on screen,
     it moves to the next picture every few seconds and goes back to the first after the last. It waits a
     while after someone swipes it. With reduced motion it only moves by hand. */
  var EVERY = 3500, REST = 7000;
  var groups = document.querySelectorAll('[data-swipe]');
  for (var g = 0; g < groups.length; g++) (function(el) {
    var seen = false, restUntil = 0;
    var rest = function() { restUntil = Date.now() + REST; };
    el.addEventListener('touchstart', rest, { passive: true });
    el.addEventListener('pointerdown', rest);
    el.addEventListener('wheel', rest, { passive: true });
    if ('IntersectionObserver' in window) new IntersectionObserver(function(e) { seen = e[0].isIntersecting; }, { threshold: .4 }).observe(el);
    if (reduce) return;
    setInterval(function() {
      if (!seen || document.hidden || Date.now() < restUntil) return;
      if (el.scrollWidth <= el.clientWidth + 8) return;            // wide screen: it is a grid, nothing to move
      var kids = el.children, mid = el.scrollLeft + el.clientWidth / 2, at = 0, best = Infinity;
      for (var i = 0; i < kids.length; i++) {
        var c = kids[i].offsetLeft - el.offsetLeft + kids[i].offsetWidth / 2, d = Math.abs(c - mid);
        if (d < best) { best = d; at = i; }
      }
      var next = kids[(at + 1) % kids.length];
      el.scrollTo({ left: next.offsetLeft - el.offsetLeft - (el.clientWidth - next.offsetWidth) / 2, behavior: 'smooth' });
    }, EVERY);
  })(groups[g]);
}
