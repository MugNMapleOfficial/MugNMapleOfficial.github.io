(function () {
  'use strict';
  // The order-by note shows only until its date has passed.
  var note = document.querySelector('.deadline');
  if (note && new Date() <= new Date(note.dataset.until + 'T23:59:59')) note.hidden = false;

  // Arrows and a photo count for each product. Phones can also just swipe.
  [].forEach.call(document.querySelectorAll('.shots'), function (box) {
    var strip = box.querySelector('.strip');
    var total = strip.children.length;
    var name = box.parentNode.querySelector('h3').textContent;
    var count = document.createElement('span');
    count.className = 'count';
    count.setAttribute('aria-hidden', 'true');
    function at() { return Math.round(strip.scrollLeft / strip.clientWidth) || 0; }
    function show() { count.textContent = (at() + 1) + ' / ' + total; }
    [['prev', -1, 'Previous photo of '], ['next', 1, 'Next photo of ']].forEach(function (d) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'arrow ' + d[0];
      b.setAttribute('aria-label', d[2] + name);
      b.addEventListener('click', function () {
        strip.scrollTo({ left: ((at() + d[1] + total) % total) * strip.clientWidth });
      });
      box.appendChild(b);
    });
    box.appendChild(count);
    strip.addEventListener('scroll', show, { passive: true });
    show();
  });

  // Opening an answer moves the page, so the shorts section has to measure itself again.
  document.addEventListener('toggle', function (e) {
    if (e.target.tagName === 'DETAILS' && window.ScrollTrigger) ScrollTrigger.refresh();
  }, true);

  // A link to the size chart opens the answer it points to.
  function open() {
    var d = location.hash === '#sizes' && document.getElementById('sizes');
    if (d) { d.open = true; setTimeout(function () { d.scrollIntoView(); }, 120); }
  }
  addEventListener('hashchange', open);
  [].forEach.call(document.querySelectorAll('a[href="#sizes"]'), function (a) { a.addEventListener('click', function () { setTimeout(open); }); });
  open();
})();
