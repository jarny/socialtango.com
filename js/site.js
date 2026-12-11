// Social Tango Hub — small progressive enhancements. The pages work without this file.
(function () {
  document.documentElement.classList.add('js');

  // Header: solid background once you scroll past the top
  var header = document.querySelector('.site-header');
  function onScroll() {
    if (header) header.classList.toggle('solid', window.scrollY > 40);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      header.classList.toggle('menu-open', open);
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        header.classList.remove('menu-open');
      }
    });
  }

  // Dated content (Melbourne time):
  //   data-until="YYYY-MM-DD"  shown up to the end of that day, then hidden
  //   data-from="YYYY-MM-DD"   hidden (give it the hidden attribute in the HTML) until that day starts
  var now = Date.now();
  document.querySelectorAll('[data-until]').forEach(function (el) {
    var end = Date.parse(el.getAttribute('data-until') + 'T23:59:59+11:00');
    if (!isNaN(end) && now > end) el.hidden = true;
  });
  document.querySelectorAll('[data-from]').forEach(function (el) {
    var start = Date.parse(el.getAttribute('data-from') + 'T00:00:00+11:00');
    if (!isNaN(start)) el.hidden = now < start;
  });

  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
    return;
  }

  // Fade sections in as they arrive
  var revealer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        revealer.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(function (el) { revealer.observe(el); });

  // Chapter rail (home page): highlight the chapter in view
  var rail = document.querySelector('.rail');
  var chapters = document.querySelectorAll('.chapter[data-chapter]');
  if (rail && chapters.length) {
    var links = rail.querySelectorAll('a');
    var chapterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id;
        links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + id); });
        rail.classList.toggle('on-dark', entry.target.classList.contains('dark'));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    chapters.forEach(function (c) { chapterObserver.observe(c); });

    var first = chapters[0], last = chapters[chapters.length - 1];
    function railVisibility() {
      var top = first.getBoundingClientRect().top;
      var bottom = last.getBoundingClientRect().bottom;
      var h = window.innerHeight;
      rail.classList.toggle('show', top < h * 0.5 && bottom > h * 0.5);
    }
    window.addEventListener('scroll', railVisibility, { passive: true });
    railVisibility();
  }

  // Step sections: in each one, swap the sticky photo as a step reaches the middle of the screen
  document.querySelectorAll('.steps-layout').forEach(function (layout) {
    var steps = layout.querySelectorAll('.step[data-img]');
    var frameImgs = layout.querySelectorAll('.steps-media .frame img');
    var counter = layout.querySelector('.steps-media .counter');
    if (!steps.length) return;
    var stepObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var step = entry.target;
        steps.forEach(function (s) { s.classList.toggle('active', s === step); });
        var key = step.getAttribute('data-img');
        frameImgs.forEach(function (img) { img.classList.toggle('active', img.getAttribute('data-key') === key); });
        if (counter) counter.textContent = step.querySelector('.n').textContent + ' / ' + steps.length;
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    steps.forEach(function (s) { stepObserver.observe(s); });
  });
})();
