(function () {
  'use strict';
  var root = document.documentElement;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var screens = [].slice.call(document.querySelectorAll('.screen[data-video]'));
  var toggles = [].slice.call(document.querySelectorAll('.motion:not(.close)'));
  var player = document.querySelector('.player');
  // No autoplay for people who ask for less motion or less data.
  var saver = navigator.connection && navigator.connection.saveData;
  var playing = !calm && !saver;
  var visible = new Set();

  // Silent clips load only when they are about to be seen, and stop when they leave.
  function sync() {
    screens.forEach(function (s) {
      var v = s.querySelector('video');
      if (playing && visible.has(s) && !player.open) {
        if (!v) {
          v = document.createElement('video');
          v.muted = v.loop = v.playsInline = true;
          v.poster = s.querySelector('img').src;
          v.setAttribute('aria-hidden', 'true');
          v.tabIndex = -1;
          v.src = s.dataset.video;
          s.insertBefore(v, s.querySelector('.cue'));
        }
        v.play().catch(function () {});
      } else if (v) v.pause();
    });
    root.classList.toggle('still', !playing);
    toggles.forEach(function (t) { t.textContent = playing ? 'Pause motion' : 'Play motion'; });
  }
  var seen = new IntersectionObserver(function (es) {
    es.forEach(function (e) { visible[e.isIntersecting ? 'add' : 'delete'](e.target); });
    sync();
  }, { threshold: 0.35 });
  screens.forEach(function (s) { seen.observe(s); });
  toggles.forEach(function (t) {
    t.hidden = false;
    t.addEventListener('click', function () { playing = !playing; sync(); });
  });

  // Clicking a short opens it with sound, next to the Etsy links for what it shows.
  if (player.showModal) {
    var film = player.querySelector('video');
    var picks = player.querySelector('.picks');
    screens.forEach(function (s) {
      s.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        var item = document.getElementById(s.dataset.short);
        player.querySelector('h2').textContent = item.querySelector('h3').textContent;
        picks.replaceChildren.apply(picks, [].map.call(item.querySelectorAll('.picks li'), function (li) { return li.cloneNode(true); }));
        film.src = item.querySelector('.screen').dataset.video;
        film.poster = item.querySelector('.screen img').src;
        player.showModal();
        sync();
        film.play().catch(function () {});
      });
    });
    player.querySelector('.close').addEventListener('click', function () { player.close(); });
    player.addEventListener('click', function (e) { if (e.target === player) player.close(); });
    player.addEventListener('close', function () {
      film.pause(); film.removeAttribute('src'); film.load(); sync();
    });
  }

  if (calm || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  // Opening scene: the screen opens like a curtain, then the two photos land on it.
  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .from('.pitch > *', { y: 34, autoAlpha: 0, duration: 0.8, stagger: 0.09 })
    .fromTo('.collage .screen', { clipPath: 'inset(0% 50% 0% 50% round 14px)' },
      { clipPath: 'inset(0% 0% 0% 0% round 14px)', duration: 1.2, ease: 'power3.inOut', clearProps: 'clipPath' }, 0.1)
    .from('.snap.one', { x: -160, y: 60, rotation: -34, autoAlpha: 0, duration: 0.8, clearProps: 'all' }, 1)
    .from('.snap.two', { x: 160, y: -60, rotation: 34, autoAlpha: 0, duration: 0.8, clearProps: 'all' }, 1.15);

  // Products are dealt onto the page like cards.
  gsap.utils.toArray('.grid').forEach(function (g) {
    gsap.from(g.children, {
      y: 140, autoAlpha: 0, rotation: function (i) { return i % 2 ? 9 : -9; },
      duration: 0.9, ease: 'power3.out', stagger: 0.14, clearProps: 'all',
      scrollTrigger: { trigger: g, start: 'top 82%', once: true }
    });
  });

  gsap.matchMedia().add('(min-width: 900px) and (min-height: 600px)', function () {
    gsap.to('.collage', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.stage', start: 'top top', end: 'bottom top', scrub: true } });

    root.classList.add('pinned');
    var reel = document.querySelector('.reel');
    reel.scrollLeft = 0;
    var far = function () { return Math.max(0, reel.scrollWidth - root.clientWidth); };
    var slide = gsap.to(reel, {
      x: function () { return -far(); }, ease: 'none',
      scrollTrigger: { trigger: '.shorts', pin: true, scrub: 0.6, start: 'top top', end: function () { return '+=' + far(); }, invalidateOnRefresh: true }
    });
    // Keyboard users: bring the short that has focus into view.
    function follow(e) {
      if (!e.target.matches(':focus-visible')) return;
      document.querySelector('.shorts').scrollLeft = 0;
      var st = slide.scrollTrigger, li = e.target.closest('li[id]');
      var x = li.offsetLeft - (root.clientWidth - li.offsetWidth) / 2;
      window.scrollTo({ top: st.start + Math.min(far(), Math.max(0, x)), behavior: 'instant' });
    }
    reel.addEventListener('focusin', follow);
    return function () { root.classList.remove('pinned'); reel.removeEventListener('focusin', follow); };
  });
})();
