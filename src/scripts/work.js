import { play } from './util.js';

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
      dlg.setAttribute('aria-label', title + ', ' + card.getAttribute('data-brand'));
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

  /* Filter chips: plain links that work without this script (they reload the page showing everything).
     With it, they filter in place and keep the choice in the address bar. */
  var grid = document.querySelector('[data-work-grid]');
  var bar = document.querySelector('[data-filters]');
  if (grid && bar) {
    var cards = grid.children, empty = document.querySelector('[data-work-empty]');
    var chips = bar.querySelectorAll('[data-filter]');
    var state = { type: '', industry: '' };
    var apply = function() {
      var shown = 0;
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i];
        var ok = (!state.type || (' ' + c.getAttribute('data-types') + ' ').indexOf(' ' + state.type + ' ') > -1) &&
                 (!state.industry || c.getAttribute('data-industry') === state.industry);
        c.hidden = !ok; if (ok) shown++;
      }
      if (empty) empty.hidden = shown > 0;
      for (var k = 0; k < chips.length; k++) {
        var on = state[chips[k].getAttribute('data-filter')] === chips[k].getAttribute('data-value');
        if (on) chips[k].setAttribute('aria-current', 'true'); else chips[k].removeAttribute('aria-current');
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
      history.replaceState(null, '', location.pathname + (s ? '?' + s : ''));
      apply();
    });
  }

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
