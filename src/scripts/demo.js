import { reduce, saver, play } from './util.js';

export default function init() {
  /* ===========================================================
     DEMO PLAYER
     One continuous film (media/show-1080.mp4, with a lighter
     show-720.mp4 for small screens): the podcast, a camera
     pull back onto the editor's monitor, a push back in, a pull
     back onto the phone, and a push back in to loop. The steps
     under the window are chapters of that film.

     CHAPTERS holds where each step starts, in seconds, and FILM_END
     is the film's length. Update both if the film is re-cut.
     =========================================================== */
  var STEPS = [
   {
    "title": "Your show",
    "state": "Recording",
    "poster": "/media/poster-01.jpg",
    "alt": "Two faceless characters talk across a round table with podcast microphones.",
    "cap": "You talk for about an hour. <span>With a guest or on your own. No script, no teleprompter.</span>"
   },
   {
    "title": "Your show",
    "state": "In the edit",
    "poster": "/media/poster-02.jpg",
    "alt": "A faceless character edits the conversation into clips at a desk.",
    "cap": "We make it into content <span>that sounds like you.</span>"
   },
   {
    "title": "Your show",
    "state": "Ready for you",
    "poster": "/media/poster-03.jpg",
    "alt": "A faceless character reviews a clip on a phone and gives a thumbs up.",
    "cap": "You approve everything <span>before it goes out.</span>"
   }
  ];
  var CHAPTERS = [0, 5.125, 18.5], FILM_END = 31.875;
  var demo = document.getElementById('how');
  var stage = document.getElementById('demoStage');
  if (!stage) return;                                   // only the home page has the demo
  var stepBtns = document.querySelectorAll('#demoSteps .step');
  var bars = document.querySelectorAll('#demoSteps .step__bar');
  var capEl = document.getElementById('demoCap');
  var stateEl = document.getElementById('demoState');
  var titleEl = document.getElementById('demoTitle');
  var film = null, still = null, veil = null, cur = -1, visible = false, raf = 0;


  function label(n) {
    if (n === cur) return;
    cur = n;
    for (var k = 0; k < stepBtns.length; k++) {
      stepBtns[k].classList.toggle('step--on', k === n);
      stepBtns[k].classList.toggle('step--done', k < n);
      stepBtns[k].setAttribute('aria-current', k === n ? 'step' : 'false');
    }
    capEl.classList.remove('cap--in'); void capEl.offsetWidth;
    capEl.innerHTML = STEPS[n].cap;
    capEl.classList.add('cap--in');
    stateEl.textContent = STEPS[n].state;
    titleEl.textContent = STEPS[n].title;
  }
  function fill(n, p) {
    for (var k = 0; k < bars.length; k++) {
      bars[k].style.transform = 'scaleX(' + (k < n ? 1 : k === n ? Math.max(0, Math.min(1, p)) : 0) + ')';
    }
  }
  function chapterAt(t) {
    var n = 0;
    for (var k = 0; k < CHAPTERS.length; k++) if (t >= CHAPTERS[k] - .02) n = k;
    return n;
  }

  /* Jumping to a step: hold the current frame on a veil, seek under
     it, then let the veil dissolve away. No hard cut, and a second
     click mid-dissolve simply retargets. */
  function jump(n) {
    if (!film) { label(n); fill(n, 0); if (still) { still.src = STEPS[n].poster; still.alt = STEPS[n].alt; } return; }
    if (veil && film.readyState >= 2) {
      try {
        veil.width = film.videoWidth; veil.height = film.videoHeight;
        veil.getContext('2d').drawImage(film, 0, 0);
        veil.classList.remove('veil--out'); veil.classList.add('veil--hold');
      } catch (e) {}
    }
    var target = CHAPTERS[n] + .01, lift = function() {
      film.removeEventListener('seeked', lift);
      if (veil) { void veil.offsetWidth; veil.classList.add('veil--out'); veil.classList.remove('veil--hold'); }
    };
    film.addEventListener('seeked', lift);
    setTimeout(lift, 700);                               // never leave the veil up if a seek event is missed
    try { film.currentTime = target; } catch (e) { lift(); }
    label(n); fill(n, 0);
    if (visible) play(film);
  }

  function tick() {
    raf = requestAnimationFrame(tick);
    if (!film || !visible) return;
    var t = film.currentTime, n = chapterAt(t);
    var end = n + 1 < CHAPTERS.length ? CHAPTERS[n + 1] : (film.duration || FILM_END);
    label(n);
    fill(n, (t - CHAPTERS[n]) / (end - CHAPTERS[n]));
  }

  if (STEPS.length) {
    if (!reduce) {
      film = document.createElement('video');
      film.className = 'film';
      film.muted = true; film.playsInline = true; film.loop = true; film.preload = 'metadata';
      film.setAttribute('muted', ''); film.setAttribute('playsinline', '');
      film.setAttribute('aria-label', 'A short film: two people record a podcast, an editor cuts it into clips, and the owner approves a clip on a phone.');
      film.poster = STEPS[0].poster;
      // full HD wherever the window is drawn larger than 720p, the lighter cut on small screens
      film.src = stage.clientWidth * (window.devicePixelRatio || 1) > 1300 ? '/media/show-1080.mp4' : '/media/show-720.mp4';
      film.addEventListener('error', function(){             // no film: fall back to stills
        if (!film) return;
        stage.removeChild(film); if (veil) stage.removeChild(veil); film = null; veil = null;
        still = document.createElement('img'); still.className = 'film'; still.src = STEPS[cur < 0 ? 0 : cur].poster; still.alt = '';
        stage.insertBefore(still, stage.firstChild);
      });
      veil = document.createElement('canvas');
      veil.className = 'veil'; veil.setAttribute('aria-hidden', 'true');
      stage.insertBefore(veil, stage.firstChild);
      stage.insertBefore(film, stage.firstChild);
    } else {
      still = document.createElement('img');
      still.className = 'film'; still.src = STEPS[0].poster; still.alt = STEPS[0].alt;
      stage.insertBefore(still, stage.firstChild);
    }
    label(0); fill(0, 0);
    for (var b = 0; b < stepBtns.length; b++) {
      (function(n){ stepBtns[n].addEventListener('click', function(){ jump(n); }); })(b);
    }
    if (film) {
      var inView = !('IntersectionObserver' in window);
      var sync = function(){
        visible = inView && !document.hidden;
        demo.classList.toggle('demo--paused', !visible);
        if (!film) return;
        if (visible) play(film); else film.pause();
      };
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function(es){ inView = es[0].isIntersecting; sync(); }, { threshold: .35 }).observe(stage);
      }
      document.addEventListener('visibilitychange', sync);
      sync();
      raf = requestAnimationFrame(tick);
    }
  }

}
