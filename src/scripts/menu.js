import { reduce } from './util.js';

/* ===========================================================
   MENUS
   Desktop: each top-bar button opens its panel on hover, click
   and keyboard focus. Arrow keys move through a panel, Esc closes
   it and puts focus back on its button.
   Mobile: the menu button opens a full-screen sheet of accordions.
   Focus stays inside it, Esc closes it, and the page behind does
   not scroll while it is open.
   =========================================================== */
export default function init() {
  var nav = document.getElementById('nav');
  var mega = document.getElementById('mega');
  if (!nav || !mega) return;
  var btns = nav.querySelectorAll('.nav__btn');
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var open = null, openTimer = 0, closeTimer = 0, hoverOpenedAt = 0;

  function panelOf(b) { return document.getElementById(b.getAttribute('aria-controls')); }
  function place(b, p) {                                  // small panels hang under their own button
    if (!p.classList.contains('mega__panel--small')) return;
    var m = mega.getBoundingClientRect(), r = b.getBoundingClientRect();
    p.style.marginLeft = Math.max(0, Math.min(r.left - m.left - 8, m.width - p.offsetWidth)) + 'px';
  }
  function show(b) {
    clearTimeout(closeTimer);
    if (open === b) return;
    hide();
    open = b; b.setAttribute('aria-expanded', 'true');
    var p = panelOf(b); p.hidden = false; place(b, p);
    var m = mega.getBoundingClientRect(), r = b.getBoundingClientRect();   // the panel grows out of its own button
    p.style.transformOrigin = Math.round(r.left + r.width / 2 - m.left - p.offsetLeft) + 'px 0';
  }
  function hide() {
    clearTimeout(openTimer);
    if (!open) return;
    open.setAttribute('aria-expanded', 'false'); panelOf(open).hidden = true; open = null;
  }
  function later() { clearTimeout(closeTimer); closeTimer = setTimeout(hide, 180); }
  function links(p) { return Array.prototype.slice.call(p.querySelectorAll('a')); }

  for (var i = 0; i < btns.length; i++) (function(b) {
    b.addEventListener('click', function() {
      // a click right after a hover-open keeps the panel open, it does not toggle it shut
      if (open === b && performance.now() - hoverOpenedAt > 350) hide(); else show(b);
    });
    if (canHover) {
      b.addEventListener('pointerenter', function() {
        clearTimeout(closeTimer); clearTimeout(openTimer);
        openTimer = setTimeout(function() { if (open !== b) hoverOpenedAt = performance.now(); show(b); }, 60);
      });
      b.addEventListener('pointerleave', function() { clearTimeout(openTimer); later(); });
    }
    b.addEventListener('focus', function() { if (b.matches(':focus-visible')) show(b); });
    b.addEventListener('keydown', function(e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); show(b); var l = links(panelOf(b)); if (l[0]) l[0].focus(); }
      else if (e.key === 'Escape') { hide(); }
    });
    var p = panelOf(b);
    p.addEventListener('keydown', function(e) {
      var l = links(p), at = l.indexOf(document.activeElement);
      if (e.key === 'Escape') { e.preventDefault(); hide(); b.focus(); return; }
      if (at < 0) return;
      var to = -2;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') to = Math.min(l.length - 1, at + 1);
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') to = at - 1;
      else if (e.key === 'Home') to = 0;
      else if (e.key === 'End') to = l.length - 1;
      if (to === -2) return;
      e.preventDefault();
      if (to < 0) b.focus(); else l[to].focus();
    });
    p.addEventListener('click', function(e) { if (e.target.closest('a')) hide(); });
  })(btns[i]);

  if (canHover) {
    mega.addEventListener('pointerenter', function() { clearTimeout(closeTimer); });
    mega.addEventListener('pointerleave', later);
  }
  nav.addEventListener('focusout', function() { setTimeout(function() { if (open && !nav.contains(document.activeElement)) hide(); }, 0); });
  document.addEventListener('click', function(e) { if (open && !nav.contains(e.target)) hide(); });
  document.addEventListener('keydown', function(e) { if (e.key === 'Escape' && open) { var b = open; hide(); b.focus(); } });

  /* ---- mobile sheet ---- */
  var sheet = document.getElementById('mobileMenu');
  var openBtn = document.getElementById('menuOpen');
  var closeBtn = document.getElementById('menuClose');
  if (!sheet || !openBtn || !closeBtn) return;
  var accs = sheet.querySelectorAll('.acc__btn');

  function focusable() {
    return Array.prototype.filter.call(sheet.querySelectorAll('a[href], button'), function(el) { return el.offsetParent !== null; });
  }
  function openSheet() {
    sheet.hidden = false; openBtn.setAttribute('aria-expanded', 'true');
    document.documentElement.classList.add('is-locked');
    closeBtn.focus();
  }
  function closeSheet(refocus) {
    if (sheet.hidden) return;
    sheet.hidden = true; openBtn.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('is-locked');
    if (refocus !== false) openBtn.focus();
  }
  openBtn.addEventListener('click', openSheet);
  closeBtn.addEventListener('click', function() { closeSheet(); });
  sheet.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') { e.preventDefault(); closeSheet(); return; }
    if (e.key !== 'Tab') return;
    var f = focusable(), first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  sheet.addEventListener('click', function(e) { if (e.target.closest('a')) closeSheet(false); });
  for (var a = 0; a < accs.length; a++) (function(btn) {
    btn.addEventListener('click', function() {
      var was = btn.getAttribute('aria-expanded') === 'true';
      for (var k = 0; k < accs.length; k++) {                 // one section open at a time
        accs[k].setAttribute('aria-expanded', 'false');
        document.getElementById(accs[k].getAttribute('aria-controls')).hidden = true;
      }
      if (!was) {
        btn.setAttribute('aria-expanded', 'true');
        document.getElementById(btn.getAttribute('aria-controls')).hidden = false;
        if (!reduce && btn.scrollIntoView) btn.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    });
  })(accs[a]);
  window.matchMedia('(min-width: 901px)').addEventListener('change', function(e) { if (e.matches) closeSheet(false); });
}
