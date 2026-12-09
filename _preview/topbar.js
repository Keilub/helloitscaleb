/* Case study top bar: no background, so the cover photo or color band runs to the top of the
   screen. While scrolling, this looks at what is directly behind the name and the about/cv link
   (photo pixels, a background color, or the white page) and gives each one whichever of white or
   near-black has the higher contrast against it. Colour only, no shadows or glows. */
(function () {
  var bar = document.querySelector('.topbar--overlay');
  if (!bar) return;

  var targets = [bar.querySelector('.topbar__name'), bar.querySelector('.topbar__menu')].concat([].slice.call(bar.querySelectorAll('.topbar__nav a:not(.topbar__pill)'))).filter(Boolean);
  var LIGHT = [255, 255, 255], DARK = [17, 17, 17];
  var cache = new WeakMap(); // img -> small canvas context for sampling

  function lum(rgb) {
    var c = rgb.map(function (v) {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function contrast(a, b) {
    var x = lum(a), y = lum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }

  function sampler(img) {
    if (cache.has(img)) return cache.get(img);
    var ctx = null;
    try {
      if (img.complete && img.naturalWidth) {
        var w = 160, h = Math.max(1, Math.round(160 * img.naturalHeight / img.naturalWidth));
        var cv = document.createElement('canvas');
        cv.width = w; cv.height = h;
        ctx = cv.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, w, h);
        ctx.getImageData(0, 0, 1, 1); // throws if the image can't be read
        cache.set(img, ctx);
      }
    } catch (e) { ctx = null; cache.set(img, null); }
    return ctx;
  }

  // colour of an <img> at a screen point, allowing for object-fit: cover
  // (box: the element on screen, when it isn't the image itself, e.g. a video showing its poster)
  function imagePixel(img, x, y, box) {
    var ctx = sampler(img);
    if (!ctx) return null;
    box = box || img;
    var r = box.getBoundingClientRect();
    var nw = img.naturalWidth, nh = img.naturalHeight;
    var fit = getComputedStyle(box).objectFit;
    var scale = fit === 'cover' ? Math.max(r.width / nw, r.height / nh) : r.width / nw;
    var offX = (r.width - nw * scale) / 2, offY = fit === 'cover' ? (r.height - nh * scale) / 2 : 0;
    var px = (x - r.left - offX) / scale, py = (y - r.top - offY) / scale;
    if (px < 0 || py < 0 || px >= nw || py >= nh) return null;
    var cw = ctx.canvas.width, ch = ctx.canvas.height;
    var d = ctx.getImageData(Math.min(cw - 1, Math.floor(px / nw * cw)), Math.min(ch - 1, Math.floor(py / nh * ch)), 1, 1).data;
    if (d[3] < 128) return null; // see-through part of a PNG: look at what's behind it
    return [d[0], d[1], d[2]];
  }

  var posters = new WeakMap();
  function posterOf(video) {
    if (!video.poster) return null;
    if (!posters.has(video)) {
      var im = new Image();
      im.addEventListener('load', function () { queue(); });
      im.src = video.poster;
      posters.set(video, im);
    }
    return posters.get(video);
  }

  function parseColor(c) {
    var m = c && c.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    var p = m[1].split(',').map(parseFloat);
    if (p.length === 4 && p[3] < 0.5) return null; // mostly transparent: look further down
    return [p[0], p[1], p[2]];
  }

  // what's behind a screen point (ignoring the bar itself): its colour, and whether it is
  // just the plain page (white body text area) rather than a photo or a colour band
  var pageBg = parseColor(getComputedStyle(document.body).backgroundColor) || [255, 255, 255];
  function behind(x, y) {
    var stack = document.elementsFromPoint(x, y);
    for (var i = 0; i < stack.length; i++) {
      var el = stack[i];
      if (bar.contains(el)) continue;
      if (el.tagName === 'IMG') {
        var px = imagePixel(el, x, y);
        if (px) return { rgb: px, page: false };
        continue;
      }
      if (el.tagName === 'VIDEO') {   // a looping video cover: judge by its poster frame
        var pimg = posterOf(el);
        var vpx = pimg && pimg.complete && pimg.naturalWidth ? imagePixel(pimg, x, y, el) : null;
        if (vpx) return { rgb: vpx, page: false };
        continue;
      }
      if (el === document.body || el === document.documentElement) break;
      // a story that changes colour partway down ({{< background >}}): below the marker, use its colour
      if (el.classList && el.classList.contains('study__body--shift')) {
        var marks = el.querySelectorAll('.study-shift'), hit = null;
        for (var j = 0; j < marks.length; j++) { if (marks[j].getBoundingClientRect().top <= y) hit = marks[j]; }
        var sbg = hit && parseColor(getComputedStyle(hit, '::before').backgroundColor);
        if (sbg) return { rgb: sbg, page: false };
      }
      var bg = parseColor(getComputedStyle(el).backgroundColor);
      // a white wrapper counts as the plain page; colour bands and photos don't
      if (bg) return { rgb: bg, page: lum(bg) > 0.97 };
    }
    return { rgb: pageBg, page: true };
  }

  function median(list) {
    var a = list.slice().sort(function (x, y) { return x - y; });
    return a[Math.floor(a.length / 2)];
  }

  // Calm switching: a new colour must clearly beat the current one (hysteresis) and keep
  // winning for a moment (hold) before the text changes, so busy photos don't flicker.
  var MARGIN = 1.35, HOLD = 320, pending = new WeakMap();

  function update() {
    var allPage = true, now = Date.now();
    targets.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (!r.width || getComputedStyle(el).visibility === 'hidden' || bar.classList.contains('menu-open')) return; // hidden menu links / open menu
      var y = r.top + r.height / 2, samples = [];
      for (var k = 0; k <= 6; k++) {
        var hit = behind(r.left + r.width * (k / 6), y);
        if (!hit.page) allPage = false;
        samples.push(hit.rgb);
      }
      var light = median(samples.map(function (s) { return contrast(s, LIGHT); }));
      var dark = median(samples.map(function (s) { return contrast(s, DARK); }));
      var current = el.classList.contains('on-dark') ? 'dark' : el.classList.contains('on-light') ? 'light' : null;
      var want = light > dark ? 'dark' : 'light';
      if (!current) { apply(el, want); return; }
      if (want === current) { pending.delete(el); return; }
      var gain = want === 'dark' ? light / dark : dark / light;
      if (gain < MARGIN) { pending.delete(el); return; }       // not clearly better: stay put
      var since = pending.get(el);
      if (!since) { pending.set(el, now); setTimeout(queue, HOLD + 20); return; }
      if (now - since >= HOLD) { pending.delete(el); apply(el, want); }
    });
    // over plain page text (no photo or colour behind), give the bar a white background
    bar.classList.toggle('is-solid', allPage && window.scrollY > 40);
  }

  function apply(el, tone) {
    el.classList.toggle('on-dark', tone === 'dark');
    el.classList.toggle('on-light', tone === 'light');
  }

  var queued = false;
  function queue() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; update(); });
  }

  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  window.addEventListener('load', queue);
  document.querySelectorAll('img').forEach(function (img) {
    if (!img.complete) img.addEventListener('load', queue);
  });
  update();
})();
