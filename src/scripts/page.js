import { reduce, saver, play } from './util.js';

export default function init() {
  /* ===========================================================
     NAV + FAQ + REVEAL
     =========================================================== */
  var nav = document.getElementById('nav');
  function onScroll() { nav.classList.toggle('nav--scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var items = document.querySelectorAll('.faq__item');
  for (var f = 0; f < items.length; f++) {
    (function(item) {
      var q = item.querySelector('.faq__q');
      q.addEventListener('click', function() {
        var open = !item.classList.contains('faq__item--open');
        item.classList.toggle('faq__item--open', open);
        q.setAttribute('aria-expanded', String(open));
      });
    })(items[f]);
  }

  /* Entrances. Headings are split into words that rise one after
     another; blocks that come on screen together land in sequence. */
  var heads = document.querySelectorAll('.hero h1, .sec h2');
  for (var h = 0; h < heads.length; h++) {
    var n = 0, tw = document.createTreeWalker(heads[h], NodeFilter.SHOW_TEXT, null), nodes = [], tn;
    while ((tn = tw.nextNode())) nodes.push(tn);
    for (var k = 0; k < nodes.length; k++) {
      var parts = nodes[k].nodeValue.split(/(\s+)/), frag = document.createDocumentFragment();
      for (var q = 0; q < parts.length; q++) {
        if (!parts[q]) continue;
        if (/^\s+$/.test(parts[q])) { frag.appendChild(document.createTextNode(' ')); continue; }
        var sp = document.createElement('span'); sp.className = 'w'; sp.style.setProperty('--w', n++); sp.textContent = parts[q];
        frag.appendChild(sp);
      }
      nodes[k].parentNode.replaceChild(frag, nodes[k]);
    }
    if (heads[h].classList.contains('rv')) heads[h].classList.add('w-host');
  }
  var pops = document.querySelectorAll('[data-pop]');
  for (var pp = 0; pp < pops.length; pp++) {
    for (var c = 0; c < pops[pp].children.length; c++) pops[pp].children[c].style.setProperty('--i', c);
  }

  var rvs = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function(es){
      var order = 0;
      for (var e = 0; e < es.length; e++) if (es[e].isIntersecting) {
        es[e].target.style.transitionDelay = (order++ * 120) + 'ms';
        es[e].target.classList.add('rv--in'); io.unobserve(es[e].target);
      }
    }, { rootMargin: '0px 0px -10% 0px' });
    for (var r = 0; r < rvs.length; r++) io.observe(rvs[r]);
  } else {
    for (var r2 = 0; r2 < rvs.length; r2++) rvs[r2].classList.add('rv--in');
  }

}
