(function () {
  var body = document.body;
  var btn = document.getElementById('menuBtn');
  var drawer = document.getElementById('drawer');
  function close() {
    body.classList.remove('nav-open');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }
  if (btn) btn.addEventListener('click', function () {
    var open = body.classList.toggle('nav-open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  if (drawer) drawer.querySelectorAll('[data-close], a').forEach(function (el) { el.addEventListener('click', close); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

  var head = document.querySelector('.site-header');
  var onScroll = function () { if (head) head.classList.toggle('is-stuck', window.scrollY > 4); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  document.querySelectorAll('.rail-track').forEach(function (t) { t.scrollLeft = 0; });
  document.querySelectorAll('.rail').forEach(function (rail) {
    var track = rail.querySelector('[data-rail]');
    var next = rail.querySelector('.rail-next');
    if (!track || !next) return;
    function step() {
      var first = track.querySelector('.card, .gcard');
      return first ? first.getBoundingClientRect().width + 12 : 280;
    }
    next.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); });
    function update() {
      var max = track.scrollWidth - track.clientWidth;
      next.classList.toggle('is-hidden', Math.abs(track.scrollLeft) >= max - 6);
    }
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  });
})();
