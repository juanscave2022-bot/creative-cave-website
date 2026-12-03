import { reduce, saver, play } from './util.js';

export default function init() {
  /* ===========================================================
     HERO BACKDROP
     The still shows first. The looping clip loads after the page
     is ready, and not at all for reduced motion or data saver.
     =========================================================== */
  var sky = document.getElementById('skyVideo');
  if (sky && !reduce && !saver) {
    window.addEventListener('load', function(){
      // sharper 1440p loop where the hero is drawn large, the lighter 1080p one elsewhere
      sky.src = window.innerWidth * (window.devicePixelRatio || 1) > 1700 ? '/media/sky-1440.mp4' : sky.getAttribute('data-src');
      sky.addEventListener('playing', function(){ sky.classList.add('is-on'); }, { once: true });
      play(sky);
    });
    document.addEventListener('visibilitychange', function(){ if (document.hidden) sky.pause(); else play(sky); });
  }

}
