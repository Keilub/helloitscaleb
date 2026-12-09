/* Tap or click to enlarge: images in a case study that are not full width
   (single images, galleries, side-by-side images and the photo beside a split).
   Opens the image as large as the screen allows, with its caption. In a gallery,
   swipe or use the arrows to move between its images. Close with the X, Esc,
   a tap on the background, or the back gesture on phones. */
(function () {
  var body = document.querySelector('.study__body');
  if (!body || !window.HTMLDialogElement) return;

  var imgs = [].slice.call(body.querySelectorAll(
    '.fig:not(.fig--full):not(.fig--hero) img, .split img'
  ));
  if (!imgs.length) return;

  var dlg = document.createElement('dialog');
  dlg.className = 'lightbox';
  dlg.setAttribute('aria-label', 'Enlarged image');
  dlg.innerHTML =
    '<button class="lightbox__close" type="button" aria-label="Close">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>' +
    '<button class="lightbox__nav lightbox__nav--prev" type="button" aria-label="Previous image">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg></button>' +
    '<button class="lightbox__nav lightbox__nav--next" type="button" aria-label="Next image">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8"/></svg></button>' +
    '<figure class="lightbox__fig"><img class="lightbox__img" alt=""><figcaption class="lightbox__cap"></figcaption></figure>' +
    '<p class="lightbox__count" aria-live="polite"></p>';
  document.body.appendChild(dlg);

  var big = dlg.querySelector('.lightbox__img');
  var cap = dlg.querySelector('.lightbox__cap');
  var count = dlg.querySelector('.lightbox__count');
  var prev = dlg.querySelector('.lightbox__nav--prev');
  var next = dlg.querySelector('.lightbox__nav--next');
  var set = [], at = 0, opener = null;

  function group(img) {
    var g = img.closest('.gallery');
    return g ? [].slice.call(g.querySelectorAll('img')) : [img];
  }

  function captionFor(img) {
    var f = img.closest('figure, .split');
    var c = f && f.querySelector('figcaption');
    return c ? c.textContent.trim() : '';
  }

  function show(i) {
    at = (i + set.length) % set.length;
    var img = set[at];
    big.src = img.currentSrc || img.src;
    big.alt = img.alt || '';
    var c = captionFor(img);
    cap.textContent = c;
    cap.hidden = !c;
    var many = set.length > 1;
    prev.hidden = next.hidden = count.hidden = !many;
    count.textContent = many ? (at + 1) + ' / ' + set.length : '';
  }

  function open(img) {
    opener = img;
    set = group(img);
    show(set.indexOf(img));
    document.documentElement.classList.add('lightbox-open');
    dlg.showModal();
    dlg.querySelector('.lightbox__close').focus();
    try { history.pushState({ lightbox: 1 }, ''); } catch (e) {}
  }

  function close(fromHistory) {
    if (!dlg.open) return;
    dlg.close();
  }

  dlg.addEventListener('close', function () {
    document.documentElement.classList.remove('lightbox-open');
    if (history.state && history.state.lightbox) { try { history.back(); } catch (e) {} }
    if (opener) opener.focus({ preventScroll: true });
  });

  // phone back gesture / browser back closes the enlarged view instead of leaving the page
  window.addEventListener('popstate', function () { if (dlg.open) dlg.close(); });

  dlg.querySelector('.lightbox__close').addEventListener('click', function () { close(); });
  prev.addEventListener('click', function (e) { e.stopPropagation(); show(at - 1); });
  next.addEventListener('click', function (e) { e.stopPropagation(); show(at + 1); });

  // a tap on the dark background (not the image or buttons) closes it
  dlg.addEventListener('click', function (e) {
    if (e.target === dlg || e.target.classList.contains('lightbox__fig')) close();
  });

  dlg.addEventListener('keydown', function (e) {
    if (set.length > 1 && e.key === 'ArrowLeft') { e.preventDefault(); show(at - 1); }
    if (set.length > 1 && e.key === 'ArrowRight') { e.preventDefault(); show(at + 1); }
  });

  // swipe left/right between a gallery's images (ignored while pinch-zooming)
  var sx = null, sy = 0;
  dlg.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) { sx = null; return; }
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
  }, { passive: true });
  dlg.addEventListener('touchend', function (e) {
    if (sx === null || set.length < 2) return;
    var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    sx = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(at + (dx < 0 ? 1 : -1));
  });

  imgs.forEach(function (img) {
    img.classList.add('zoomable');
    img.setAttribute('tabindex', '0');
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', 'Enlarge image' + (img.alt ? ': ' + img.alt : ''));
    img.addEventListener('click', function () { open(img); });
    img.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(img); }
    });
  });
})();
