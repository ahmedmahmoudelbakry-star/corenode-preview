/* CORENODE — قياس زيارات وتتبع ضغطات واتساب.
   لما يتحط GA4 Measurement ID في data.py (GA_ID) كل حاجة تشتغل تلقائي. */
(function () {
  var cfg = window.CORENODE_ANALYTICS || {};
  var id = (cfg.ga || '').trim();
  if (id) {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', id, { anonymize_ip: true });
  }

  function track(name, params) {
    if (typeof window.gtag === 'function') window.gtag('event', name, params);
    try {
      var k = 'cn_events';
      var a = JSON.parse(sessionStorage.getItem(k) || '[]');
      a.push({ t: Date.now(), e: name, p: params });
      sessionStorage.setItem(k, JSON.stringify(a.slice(-50)));
    } catch (e) {}
  }
  window.cnTrack = track;

  document.addEventListener('click', function (ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest('[data-wa]') : null;
    if (!el) return;
    track('whatsapp_click', {
      context: el.getAttribute('data-wa') || 'unknown',
      page: location.pathname.replace(/^\//, '').split('/').pop() || 'index.html'
    });
  }, true);
})();
