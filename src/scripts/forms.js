/* Forms that go to email. Both forms on the site (the founder seat form and the request on the Work page)
   post to Web3Forms, which forwards each one to the inbox tied to the access key.
   One place to wire it: paste the Web3Forms access key between the quotes below. The key is meant to be
   public, so it is fine in this file. While it is empty nothing is sent and the form says so. */
export var FORM_KEY = 'cd01d026-4860-4634-870d-9c0e50b74b91';
var ENDPOINT = 'https://api.web3forms.com/submit';

/* form: the form element. subject: the email subject line.
   It finds [data-form-ok], [data-form-off] and [data-form-err] inside the form's parent for the three outcomes. */
/* Field checks. Email has to look like name@company.com. Phone has to be a US number: ten digits,
   with or without a leading 1, and it is tidied into (407) 555-0100 as it is typed. An Instagram handle
   loses its @ and any profile link around it. Each check sets the browser's own validity, so both forms
   and the step-by-step application read the same answer. */
var EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[a-z]{2,}$/i;
function phoneDigits(v) { var d = v.replace(/\D/g, ''); return d.length === 11 && d.charAt(0) === '1' ? d.slice(1) : d; }
function phonePretty(d) {
  d = d.slice(0, 10);
  if (d.length < 4) return d;
  if (d.length < 7) return '(' + d.slice(0, 3) + ') ' + d.slice(3);
  return '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6);
}
function check(el) {
  var v = el.value.trim(), msg = '';
  if (el.type === 'email') { if (v && !EMAIL.test(v)) msg = 'Enter an email like name@company.com.'; }
  else if (el.type === 'tel') {
    var d = phoneDigits(v);
    if (v && (d.length !== 10 || /^[01]/.test(d) || /^...[01]/.test(d))) msg = 'Enter a 10 digit phone number, area code first.';
  }
  else if (el.name === 'instagram') { if (v && !/^[A-Za-z0-9._]{1,30}$/.test(v)) msg = 'Enter just the handle, like yourbrand.'; }
  el.setCustomValidity(msg);
}
function tidy(el) {
  if (el.type === 'tel') { var d = phoneDigits(el.value); if (d.length <= 10 && !/[a-z]/i.test(el.value)) el.value = phonePretty(d); }
  else if (el.name === 'instagram') el.value = el.value.trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/^@+/, '').replace(/\/+$/, '');
  else if (el.type === 'email') el.value = el.value.trim();
}

export function wire(form, subject) {
  form.addEventListener('input', function(e) { if (e.target.type === 'tel') tidy(e.target); check(e.target); }, true);
  form.addEventListener('change', function(e) { tidy(e.target); check(e.target); }, true);
  for (var c = 0; c < form.elements.length; c++) if (form.elements[c].name) check(form.elements[c]);
  var box = form.parentNode;
  var show = function(name) {
    var notes = box.querySelectorAll('[data-form-ok],[data-form-off],[data-form-err]');
    for (var i = 0; i < notes.length; i++) notes[i].hidden = !notes[i].hasAttribute('data-form-' + name);
  };
  form.addEventListener('submit', function(e) {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    if (!FORM_KEY) { show('off'); return; }
    var data = { access_key: FORM_KEY, subject: subject, from_name: 'Creative Cave website', page: location.pathname };
    for (var i = 0; i < form.elements.length; i++) {
      var el = form.elements[i];
      if (!el.name) continue;
      if (el.type === 'radio') { if (el.checked) data[el.name] = el.value; continue; }
      data[el.name] = el.type === 'checkbox' ? el.checked : el.value;
    }
    if (data.botcheck) return;   // a hidden box only a bot would tick
    delete data.botcheck;
    var btn = form.querySelector('[type=submit]'), label = btn.textContent;
    btn.disabled = true; btn.innerHTML = '<span class="shimmer shimmer--light">Sending</span>';
    fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) })
      .then(function(r) { return r.json(); })
      .then(function(j) {
        if (!j.success) throw new Error(j.message || 'not sent');
        form.hidden = true; show('ok');
        form.dispatchEvent(new CustomEvent('form:sent'));
      })
      .catch(function() { btn.disabled = false; btn.textContent = label; show('err'); });
  });
}
