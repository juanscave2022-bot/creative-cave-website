import { reduce, saver, play } from './util.js';

export default function init() {
  /* ===========================================================
     SECTION LOOPS
     The small looping clips further down the page. Each one loads
     and plays only while it is on screen. With reduced motion or
     data saver they stay on their still frame.
     =========================================================== */
  var loops = document.querySelectorAll('video.loop');
  if (loops.length && !reduce && !saver && 'IntersectionObserver' in window) {
    var loopIO = new IntersectionObserver(function(es){
      for (var e = 0; e < es.length; e++) {
        var v = es[e].target;
        if (es[e].isIntersecting) { if (!v.src) v.src = v.getAttribute('data-src'); play(v); }
        else v.pause();
      }
    }, { rootMargin: '120px 0px' });
    for (var lp = 0; lp < loops.length; lp++) loopIO.observe(loops[lp]);
  }

}
