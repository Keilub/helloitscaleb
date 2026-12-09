/* No orphans: keep the last two words of every paragraph, heading, caption, quote and
   list line together, so a single word is never left alone on the last line.
   CSS (text-wrap: pretty / balance, in _study.scss) does most of the work in modern browsers;
   this makes sure of it everywhere, including hyphenated last words like "follow-up."
   It skips the home page sentences (they already keep their last word with the tag). */
(function () {
  var SELECTOR = [
    'main p', 'main li', 'main h1', 'main h2', 'main h3', 'main h4', 'main h5', 'main h6',
    'main figcaption', 'main blockquote footer', 'main dd', 'main dt',
    '.stats__label', '.study-next__title'
  ].join(',');
  var MAX_TAIL = 26; // never glue together more than this many characters

  function lastTextNode(el) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), last = null;
    while (walker.nextNode()) if (/\S/.test(walker.currentNode.nodeValue)) last = walker.currentNode;
    return last;
  }

  function fix(el) {
    if (el.closest('.title-index, pre, code, textarea, .contact-form__trap, [data-orphans="off"]')) return;
    var node = lastTextNode(el);
    if (!node) return;
    var text = node.nodeValue;

    // Best case: the last two words sit in one text node. Wrap them so they can't be split.
    var m = text.match(/(\S+[ \t\n]+\S+)\s*$/);
    if (m && m[1].length <= MAX_TAIL) {
      var start = m.index;
      var tailNode = node.splitText(start);
      var span = document.createElement('span');
      span.className = 'no-orphan';
      span.textContent = tailNode.nodeValue.replace(/[ \t\n]+(?=\S)/g, ' ');
      tailNode.parentNode.replaceChild(span, tailNode);
      // if the pair is too wide for this column (very narrow phones), let it wrap normally
      if (span.getBoundingClientRect().width > el.getBoundingClientRect().width * 0.92) {
        span.parentNode.replaceChild(document.createTextNode(tailNode.nodeValue), span);
        el.normalize();
      }
      return;
    }

    // Otherwise the last word is its own element (a link, say): glue it to the word before.
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    var seenWord = false, tail = 0;
    for (var n = nodes.length - 1; n >= 0; n--) {
      var t = nodes[n].nodeValue;
      for (var i = t.length - 1; i >= 0; i--) {
        var c = t.charAt(i);
        if (/\s/.test(c) && c !== ' ') {
          if (seenWord) {
            if (tail <= MAX_TAIL) nodes[n].nodeValue = t.slice(0, i) + ' ' + t.slice(i + 1);
            return;
          }
        } else {
          seenWord = true;
        }
        if (seenWord && ++tail > MAX_TAIL) return;
      }
    }
  }

  function run() { document.querySelectorAll(SELECTOR).forEach(fix); }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
