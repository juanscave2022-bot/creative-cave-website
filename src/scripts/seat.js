import { reduce, saver, play } from './util.js';

export default function init() {
  /* ===========================================================
     FOUNDER SEAT
     One place to wire the HoneyBook lead form. Share link: set
     FOUNDER_FORM_URL and every "Get a founder seat" link goes straight
     to it. Embed code: paste it into #seatEmbed and leave the URL empty.
     =========================================================== */
  var FOUNDER_FORM_URL = '';
  var seatDlg = document.getElementById('seatDialog');
  var seatLinks = document.querySelectorAll('[data-founder-link]');
  if (document.getElementById('seatEmbed').children.length) document.getElementById('seatNote').hidden = true;
  for (var sl = 0; sl < seatLinks.length; sl++) {
    if (FOUNDER_FORM_URL) {
      seatLinks[sl].href = FOUNDER_FORM_URL;
      seatLinks[sl].removeAttribute('aria-haspopup'); seatLinks[sl].removeAttribute('aria-controls');
    } else {
      seatLinks[sl].addEventListener('click', function(e) { e.preventDefault(); seatDlg.showModal(); });
    }
  }
  document.getElementById('seatClose').addEventListener('click', function() { seatDlg.close(); });
  seatDlg.addEventListener('click', function(e) { if (e.target === seatDlg) seatDlg.close(); });

}
