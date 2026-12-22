import { reduce } from './util.js';

/* SMALL MOTION. Helpers the other scripts call, plus the hover and click touches that need a script.
   Everything here is skipped or cut to a plain change when the visitor asks for reduced motion. */
var EASE = 'cubic-bezier(.16,1,.3,1)';
var can = typeof Element !== 'undefined' && 'animate' in Element.prototype;

/* Text that changes in place (Next to Send my application, Step 1 of 4 to Step 2 of 4):
   the old words blur out and the new ones blur in. */
export function swapText(el, text) {
  if (el.textContent === text) return;
  if (reduce || !can) { el.textContent = text; return; }
  if (el._swap) el._swap.cancel();
  el.style.display = 'inline-block';
  var out = el.animate([{ opacity: 1, filter: 'blur(0)', transform: 'none' }, { opacity: 0, filter: 'blur(4px)', transform: 'translateY(-3px)' }], { duration: 130, easing: 'ease-in' });
  el._swap = out;
  out.onfinish = function() {
    el.textContent = text;
    el._swap = el.animate([{ opacity: 0, filter: 'blur(4px)', transform: 'translateY(3px)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: 260, easing: EASE });
  };
  out.oncancel = function() { el.textContent = text; };
}

/* A field that is not right yet: it turns red and shakes, each swing smaller than the last. */
export function shake(el) {
  if (!el) return;
  el.classList.add('is-bad');
  if (reduce || !can) return;
  el.animate([0, -7, 6, -4, 3, -1.5, 0].map(function(x) { return { transform: 'translateX(' + x + 'px)' }; }), { duration: 420, easing: 'ease-out' });
}

/* One icon turning into another: it comes back in from small and soft. */
export function pop(el) {
  if (!el || reduce || !can) return;
  el.animate([{ opacity: 0, filter: 'blur(3px)', scale: '.5' }, { opacity: 1, filter: 'blur(0)', scale: '1' }], { duration: 320, easing: EASE });
}

/* Numbers that arrive one character at a time. Call again to replay. */
export function digits(el) {
  if (!el.dataset.dg) {
    var text = el.textContent, sr = document.createElement('span'), row = document.createElement('span');
    sr.className = 'sr'; sr.textContent = text; row.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < text.length; i++) { var s = document.createElement('span'); s.className = 'dg'; s.style.setProperty('--d', i); s.textContent = text.charAt(i); row.appendChild(s); }
    el.textContent = ''; el.appendChild(sr); el.appendChild(row); el.dataset.dg = '1';
  }
  el.classList.remove('dg-go'); void el.offsetWidth; el.classList.add('dg-go');
}

/* Paper confetti in the brand colours. It bursts up from a point inside `box` and falls back down. */
export function confetti(box, x, y) {
  if (reduce || !can) return;
  var colors = ['#072D59', '#FD614B', '#DBF2FC', '#9FD8F3', '#FFB4A8'], bits = [], layer = document.createElement('div');
  layer.className = 'confetti'; layer.setAttribute('aria-hidden', 'true'); box.appendChild(layer);
  for (var i = 0; i < 42; i++) {
    var b = document.createElement('i'), a = -Math.PI / 2 + (Math.random() - .5) * 2.2, v = 5 + Math.random() * 8;
    b.style.background = colors[i % colors.length];
    b.style.width = (5 + Math.random() * 5) + 'px'; b.style.height = (7 + Math.random() * 7) + 'px';
    layer.appendChild(b);
    bits.push({ el: b, x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 360, vr: (Math.random() - .5) * 24 });
  }
  var t0 = performance.now(), LIFE = 1900;
  (function frame(now) {
    var t = now - t0;
    for (var k = 0; k < bits.length; k++) {
      var p = bits[k];
      p.vy += .32; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      p.el.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px) rotate(' + p.r + 'deg)';
      p.el.style.opacity = t > LIFE - 500 ? Math.max(0, (LIFE - t) / 500) : 1;
    }
    if (t < LIFE) requestAnimationFrame(frame); else layer.remove();
  })(t0);
}

/* A short note at the bottom of the screen. It eases in and leaves faster than it came. */
var toastEl, toastTimer;
export function toast(text) {
  if (!toastEl) {
    toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status');
    toastEl.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M7.5 12.5l3 3 6-6.5"/></svg><span></span>';
    document.body.appendChild(toastEl);
  }
  toastEl.lastChild.textContent = text;
  clearTimeout(toastTimer);
  toastEl.classList.remove('toast--out'); void toastEl.offsetWidth; toastEl.classList.add('toast--in');
  toastTimer = setTimeout(function() { toastEl.classList.remove('toast--in'); toastEl.classList.add('toast--out'); }, 3200);
}

export default function init() {
  /* FAQ rows and the phone menu sections: the plus turns into a minus. */
  document.addEventListener('click', function(e) {
    var b = e.target.closest && e.target.closest('.faq__q, .acc__btn');
    if (b) pop(b.querySelector('.faq__icon'));
  });

  /* Cards lean toward the pointer and a soft light follows it. Mouse only. */
  if (reduce || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var cards = document.querySelectorAll('.card, .tile, .mega__feat');
  for (var i = 0; i < cards.length; i++) (function(el) {
    var raf = 0, px = 0, py = 0;
    el.classList.add('tilt');
    function paint() {
      raf = 0;
      var r = el.getBoundingClientRect(), x = (px - r.left) / r.width, y = (py - r.top) / r.height;
      el.style.setProperty('--ry', ((x - .5) * 9).toFixed(2) + 'deg');
      el.style.setProperty('--rx', ((.5 - y) * 9).toFixed(2) + 'deg');
      el.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
      el.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
    }
    el.addEventListener('pointerenter', function() { el.style.transitionDelay = ''; el.classList.add('is-tilting'); });
    el.addEventListener('pointermove', function(e) { px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(paint); });
    el.addEventListener('pointerleave', function() { el.classList.remove('is-tilting'); });
  })(cards[i]);
}
