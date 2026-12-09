/* Case-study covers: the photo holds in place while the colour panel rolls up over it.
   A cover taller than the screen first scrolls until its bottom edge shows, then holds,
   so no part of it is skipped. */
(function () {
  var hero = document.querySelector('.study > .fig--hero');
  if (!hero) return;
  function set() {
    var stick = Math.min(0, window.innerHeight - hero.offsetHeight);
    hero.style.setProperty('--hero-stick', stick + 'px');
  }
  set();
  window.addEventListener('resize', set);
  var img = hero.querySelector('img');
  if (img && !img.complete) img.addEventListener('load', set);

  // a video cover: size it once its dimensions are known, and keep it looping like a GIF.
  // With "reduce motion" turned on, it stays on its still first frame instead.
  var video = hero.querySelector('video');
  if (video) {
    video.addEventListener('loadedmetadata', set);
    video.muted = true;
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) { video.removeAttribute('autoplay'); video.pause(); }
    else {
      var play = function () { var p = video.play(); if (p && p.catch) p.catch(function () {}); };
      play();
      document.addEventListener('visibilitychange', function () { if (!document.hidden) play(); });
    }
  }
})();

/* Looping videos inside a story ({{< fig video="..." >}}): silent and repeating like a GIF.
   They only play while on screen, and stay on their still frame with "reduce motion" turned on. */
(function () {
  var loops = document.querySelectorAll('video.fig__loop');
  if (!loops.length) return;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function play(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  loops.forEach(function (v) {
    v.muted = true;
    if (still) { v.removeAttribute('autoplay'); v.pause(); }
  });
  if (still) return;
  if (!('IntersectionObserver' in window)) { loops.forEach(play); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) play(e.target); else e.target.pause(); });
  }, { rootMargin: '200px 0px' });
  loops.forEach(function (v) { io.observe(v); });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) return;
    loops.forEach(function (v) {
      var r = v.getBoundingClientRect();
      if (r.bottom > 0 && r.top < window.innerHeight) play(v);
    });
  });
})();

/* Live embeds ({{< site >}}): Find My Specialist pages opened with ?embed=1 send their height,
   and the frame takes exactly that height, so the reader never scrolls inside it. */
(function () {
  var frames = document.querySelectorAll('.site-embed iframe');
  if (!frames.length) return;
  window.addEventListener('message', function (e) {
    var d = e.data;
    if (!d || d.sepro !== 'embed-height') return;
    for (var i = 0; i < frames.length; i++) {
      var f = frames[i];
      if (e.source !== f.contentWindow) continue;
      var origin; try { origin = new URL(f.src).origin; } catch (err) { continue; }
      if (e.origin !== origin) continue;
      var h = Math.round(+d.height || 0);
      if (h > 0) f.style.height = Math.max(h, 320) + 'px';
    }
  });
})();
