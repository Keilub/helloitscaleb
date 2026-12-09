/* Say hey form: sends to Netlify Forms in the background.
   Sent: the fields and button fade away and a confirmation takes their place.
   Error: the fields stay (nothing is lost) and a clear message explains what happened.
   Extra spam checks before sending (Netlify also runs Akismet and the honeypot):
   - time trap: real people take more than a few seconds to fill a form; bots don't
   - link limit: messages stuffed with links are almost always spam
   Without JavaScript the form still posts normally to /thanks/. */
(function () {
  var form = document.querySelector('.contact-form');
  if (!form) return;
  var fields = form.querySelector('.contact-form__fields');
  var status = form.querySelector('.contact-form__status');
  var button = form.querySelector('.contact-form__send');
  var done = form.querySelector('.contact-form__done');
  var again = form.querySelector('.contact-form__again');
  var started = Date.now();
  var MIN_SECONDS = 4, MAX_LINKS = 2;

  function say(text, tone) {
    status.textContent = text;
    status.className = 'contact-form__status' + (tone ? ' is-' + tone : '');
    status.setAttribute('role', tone === 'error' ? 'alert' : 'status');
  }

  function sent() {
    form.reset();
    say('');
    form.classList.add('is-sent');
    fields.hidden = true;
    done.hidden = false;
    done.focus({ preventScroll: true });
  }

  again.addEventListener('click', function () {
    form.classList.remove('is-sent');
    done.hidden = true;
    fields.hidden = false;
    started = Date.now();
    var first = form.querySelector('input[name="name"]');
    if (first) first.focus();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      say('Please fill in your name, a valid email and a short message.', 'error');
      return;
    }

    var data = new FormData(form);
    var seconds = (Date.now() - started) / 1000;
    data.set('elapsed', Math.round(seconds));

    // honeypot filled or impossibly fast: look like it worked, send nothing
    if (data.get('company_website') || seconds < MIN_SECONDS) { sent(); return; }

    var links = (String(data.get('message')).match(/https?:\/\/|www\./gi) || []).length;
    if (links > MAX_LINKS) {
      say('Please keep links to ' + MAX_LINKS + ' or fewer. Spam filters get nervous.', 'error');
      return;
    }

    button.disabled = true;
    say('Sending…');
    fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(data).toString()
    }).then(function (res) {
      if (!res.ok) throw new Error(res.status);
      sent();
    }).catch(function () {
      say('Sorry, your message didn’t send. Nothing you typed was lost, so please try again in a moment, or reach me on LinkedIn.', 'error');
    }).then(function () { button.disabled = false; });
  });
})();
