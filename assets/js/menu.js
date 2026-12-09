/* Phones: the top bar's links fold into a menu button. Tap to open a calm full-screen menu;
   tap again, press Escape, or pick a link to close it. */
(function () {
  var bar = document.querySelector('.topbar');
  var button = bar && bar.querySelector('.topbar__menu');
  if (!button) return;
  var nav = document.getElementById(button.getAttribute('aria-controls'));

  function set(open) {
    bar.classList.toggle('menu-open', open);
    document.documentElement.classList.toggle('menu-locked', open);
    button.setAttribute('aria-expanded', open ? 'true' : 'false');
    button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) setTimeout(function () { var first = nav.querySelector('a'); if (first) first.focus({ preventScroll: true }); }, 60);
  }

  button.addEventListener('click', function () { set(!bar.classList.contains('menu-open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && bar.classList.contains('menu-open')) { set(false); button.focus(); }
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 576 && bar.classList.contains('menu-open')) set(false);
  });
})();
