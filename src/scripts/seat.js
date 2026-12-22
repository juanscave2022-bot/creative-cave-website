import { reduce } from './util.js';
import { wire } from './forms.js';
import { swapText, shake, digits, confetti, toast } from './motion.js';

export default function init() {
  /* PARTNER APPLICATION. Every [data-founder-link] opens the dialog: a short bear loader, then four steps.
     Next checks the fields on the current step only, Back keeps what was typed, Enter moves forward,
     and the bar along the top (with the bear on it) shows how far along they are. Answers are kept for
     the visit, so closing the dialog by accident loses nothing. The last step sends it (forms.js). */
  var dlg = document.getElementById('seatDialog');
  var form = document.getElementById('seatForm');
  var steps = dlg.querySelectorAll('[data-step]');
  var bar = dlg.querySelector('[data-app-bar]'), count = dlg.querySelector('[data-app-count]');
  var back = dlg.querySelector('[data-app-back]'), nextLabel = dlg.querySelector('[data-app-next-label]');
  var err = dlg.querySelector('[data-app-err]'), names = dlg.querySelectorAll('[data-app-name]');
  var at = 0, sent = false, loadTimer;
  var KEY = 'cc-apply';

  var save = function() {
    try {
      var d = {};
      for (var i = 0; i < form.elements.length; i++) {
        var el = form.elements[i];
        if (!el.name || el.name === 'botcheck') continue;
        if (el.type === 'radio') { if (el.checked) d[el.name] = el.value; } else d[el.name] = el.value;
      }
      sessionStorage.setItem(KEY, JSON.stringify(d));
    } catch (e) {}
  };
  var restore = function() {
    try {
      var d = JSON.parse(sessionStorage.getItem(KEY) || '{}');
      for (var i = 0; i < form.elements.length; i++) {
        var el = form.elements[i];
        if (!(el.name in d)) continue;
        if (el.type === 'radio') el.checked = el.value === d[el.name]; else el.value = d[el.name];
      }
    } catch (e) {}
  };
  var greet = function() {
    var n = form.elements.first_name.value.trim();
    for (var i = 0; i < names.length; i++) names[i].textContent = n ? ', ' + n : '';
  };
  var progress = function(p) {
    dlg.style.setProperty('--p', p);
    bar.setAttribute('aria-valuenow', Math.round(p * 100));
  };
  var show = function(i, dir) {
    for (var s = 0; s < steps.length; s++) { steps[s].hidden = s !== i; steps[s].classList.remove('is-fwd', 'is-back'); }
    void steps[i].offsetWidth;                       // restart the entrance
    steps[i].classList.add(dir < 0 ? 'is-back' : 'is-fwd');
    at = i; err.hidden = true;
    back.hidden = i === 0;
    swapText(nextLabel, i === steps.length - 1 ? 'Send my application' : 'Next');
    swapText(count, 'Step ' + (i + 1) + ' of ' + steps.length);
    progress((i + 1) / (steps.length + 1));
    greet();
  };
  var focusFirst = function() {
    var f = steps[at].querySelector('input:not([type=radio]), input:checked') || steps[at].querySelector('input');
    if (f) f.focus({ preventScroll: true });
  };
  var valid = function() {
    var fields = steps[at].querySelectorAll('input');
    for (var i = 0; i < fields.length; i++) {
      if (fields[i].checkValidity()) continue;
      err.textContent = fields[i].type === 'radio' ? 'Pick one to keep going.' : fields[i].validity.valueMissing ? 'This one is needed to keep going.' : fields[i].validity.customError ? fields[i].validationMessage : 'That does not look right yet.';
      err.hidden = false;
      fields[i].focus();
      shake(fields[i].type === 'radio' ? fields[i].closest('[role=radiogroup]') : fields[i]);
      return false;
    }
    return true;
  };

  // Runs before forms.js sees the submit: on every step but the last, Next and Enter just move forward.
  form.addEventListener('submit', function(e) {
    if (!valid()) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    save();
    if (at < steps.length - 1) { e.preventDefault(); e.stopImmediatePropagation(); show(at + 1, 1); focusFirst(); }
  });
  back.addEventListener('click', function() { if (at > 0) { show(at - 1, -1); focusFirst(); } });
  form.addEventListener('input', function(e) {
    err.hidden = true; save(); if (at === 0) greet();
    var bad = e.target.closest && e.target.closest('.is-bad, [role=radiogroup]');
    e.target.classList.remove('is-bad'); if (bad) bad.classList.remove('is-bad');
  });
  form.addEventListener('form:sent', function() {
    sent = true; progress(1); swapText(count, 'Sent');
    try { sessionStorage.removeItem(KEY); } catch (e) {}
    var done = dlg.querySelector('[data-form-ok]'); greet(); done.focus();
    requestAnimationFrame(function() {                 // confetti from the check mark on the thank you
      var mk = dlg.querySelector('.okmark'), d = dlg.getBoundingClientRect(), k = mk.getBoundingClientRect();
      setTimeout(function() { confetti(dlg, k.left - d.left + k.width / 2, k.top - d.top + k.height / 2); }, 450);
    });
  });

  var open = function(e) {
    e.preventDefault();
    if (dlg.open) return;
    dlg.classList.add('is-loading');
    dlg.showModal();
    var jog = dlg.querySelector('[data-app-jog]');
    if (jog && !reduce) { jog.currentTime = 0; var pl = jog.play(); if (pl && pl.catch) pl.catch(function(){}); }
    clearTimeout(loadTimer);
    loadTimer = setTimeout(function() {
      dlg.classList.remove('is-loading'); if (jog) jog.pause(); if (!sent) focusFirst();
      for (var w = 0; w < wins.length; w++) digits(wins[w]);
    }, reduce ? 250 : 1500);
  };
  var links = document.querySelectorAll('[data-founder-link]');
  for (var l = 0; l < links.length; l++) links[l].addEventListener('click', open);
  var wins = dlg.querySelectorAll('.app__wins b');
  var close = function() { dlg.close(); };
  /* Closing part way through keeps the answers for the visit (see save above), and a short note says so. */
  dlg.addEventListener('close', function() {
    clearTimeout(loadTimer);
    if (sent) return;
    for (var i = 0; i < form.elements.length; i++) {
      var el = form.elements[i];
      if (!el.name || el.name === 'botcheck') continue;
      if (el.type === 'radio' ? el.checked : el.value.trim()) { toast('Your answers are saved while you look around.'); return; }
    }
  });
  document.getElementById('seatClose').addEventListener('click', close);
  dlg.querySelector('[data-app-close]').addEventListener('click', close);
  dlg.addEventListener('click', function(e) { if (e.target === dlg) close(); });

  /* The facts under the form take turns, one at a time. With reduced motion the first one stays. */
  var facts = dlg.querySelectorAll('.app__fact'), fi = 0;
  if (facts.length > 1 && !reduce) setInterval(function() {
    if (!dlg.open) return;
    facts[fi].classList.remove('is-on'); fi = (fi + 1) % facts.length; facts[fi].classList.add('is-on');
  }, 6500);

  restore();
  show(0, 1);
  wire(form, 'New partner application');
}
