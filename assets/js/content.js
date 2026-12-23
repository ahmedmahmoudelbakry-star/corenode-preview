/* CORENODE — يرندر المحتوى القابل للتعديل من content/site.json
   (لوحة الإدارة بتحدّث الملف ده، فالتغيير يبان على الموقع على طول) */
(function () {
  var targets = document.querySelectorAll('[data-render]');
  if (!targets.length) return;

  var GROUPS = {
    food: { chip: 'طعام', file: 'g-food.html' },
    direct: { chip: 'بيع', file: 'g-direct.html' },
    personal: { chip: 'خدمات', file: 'g-personal.html' },
    edu: { chip: 'تعليم', file: 'g-education.html' }
  };
  var WA = 'https://wa.me/201037596905';

  var ICON = {
    wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.5 14.4c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.1-.2.3-.7.9-.9 1.1-.2.2-.4.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.5-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.2-.7-1.6-.9-2.2-.2-.5-.4-.5-.6-.5h-.5c-.2 0-.5.1-.7.3-.3.3-1 .9-1 2.3s1 2.7 1.2 2.9c.1.2 1.9 3 4.7 4.1 2.3.9 2.8.8 3.3.7.5-.1 1.6-.7 1.8-1.3.2-.6.2-1.1.2-1.2-.1-.2-.3-.2-.6-.4zM12 2C6.5 2 2 6.5 2 12c0 1.9.5 3.6 1.5 5.2L2 22l5-1.4C8.5 21.5 10.2 22 12 22c5.5 0 10-4.5 10-10S17.5 2 12 2z"/></svg>',
    chart: '<svg viewBox="0 0 24 24"><path d="M4 19V5M4 19h16M8 15l3-4 3 2 4-6"/></svg>',
    target: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>',
    brand: '<svg viewBox="0 0 24 24"><path d="M12 3l2.6 5.8 6.4.6-4.8 4.2 1.4 6.2L12 16.7 6.4 19.8l1.4-6.2L3 9.4l6.4-.6z"/></svg>',
    chat: '<svg viewBox="0 0 24 24"><path d="M4 6h16v11H9l-5 4z"/><path d="M8 10h8M8 13h5"/></svg>',
    video: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="12" height="12" rx="2"/><path d="M15 11l6-3v8l-6-3z"/></svg>',
    code: '<svg viewBox="0 0 24 24"><path d="M9 8l-4 4 4 4M15 8l4 4-4 4"/></svg>'
  };

  function decode(s) {
    var d = document.createElement('div');
    d.innerHTML = String(s == null ? '' : s);
    return d.textContent;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function clean(s) { return esc(decode(s)); }
  function waLink(msg) { return WA + '?text=' + encodeURIComponent(msg); }

  function card(p) {
    var g = GROUPS[p.g] || { chip: '' };
    var cls = 'card' + (p.v === 'teal' ? ' is-teal' : p.v === 'deep' ? ' is-deep' : '');
    if (p.img) cls += ' has-img';
    var style = p.img ? ' style="background-image:url(&quot;' + esc(p.img) + '&quot;)"' : '';
    var tag = p.sample === false ? '' : '<span class="card-tag">عينة</span>';
    return '<div class="' + cls + '"' + style + '>' +
      '<span class="card-chip">' + clean(g.chip) + '</span>' +
      '<span class="card-mark">' + clean(p.mark) + '</span>' +
      '<span class="card-foot"><span class="card-title">' + clean(p.title) + '</span>' +
      '<span class="card-sub">' + clean(p.sub) + '</span></span>' + tag + '</div>';
  }

  function svcCard(s) {
    var ic = ICON[s.icon] || ICON.brand;
    return '<div class="svc"><div class="svc-ico">' + ic + '</div>' +
      '<h3>' + clean(s.ar) + '</h3><div class="en">' + clean(s.en) + '</div>' +
      '<p>' + clean(s.desc) + '</p></div>';
  }

  function pkgCard(p) {
    var groups = '';
    (p.groups || []).forEach(function (g) {
      groups += '<div class="pkg-group">' + clean(g[0]) + '</div><ul>' +
        (g[1] || []).map(function (i) { return '<li>' + clean(i) + '</li>'; }).join('') + '</ul>';
    });
    var gifts = (p.gifts || []).map(function (i) { return '<li>' + clean(i) + '</li>'; }).join('');
    var badge = p.featured ? '<span class="pkg-badge">الأكثر توازنًا</span>' : '';
    var tag = p.featured ? '' : '<div class="pkg-tag">' + clean(p.tag) + '</div>';
    var msg = 'السلام عليكم CORENODE، عايز أختار باقة ' + p.name + ' (' + p.price + ' جنيه) من الموقع.';
    return '<div class="pkg' + (p.featured ? ' is-featured' : '') + '">' + badge +
      '<div class="pkg-top"><div><div class="pkg-name">' + clean(p.name) + '</div>' + tag + '</div>' +
      '<div class="pkg-price">' + clean(p.price) + '<small>جنيه</small></div></div>' +
      groups +
      '<div class="pkg-gifts"><div class="lbl">هدايا مجانية</div><ul>' + gifts + '</ul></div>' +
      '<a class="btn btn-teal pkg-btn" href="' + waLink(msg) + '" data-wa="pkg:' + clean(p.name) +
      '" target="_blank" rel="noopener">' + ICON.wa + 'اختار الباقة دي</a></div>';
  }

  function singleRow(s) {
    return '<tr><td>' + clean(s.name) + '</td><td>' + clean(s.desc) + '</td><td>' + clean(s.price) + '</td></tr>';
  }

  function render(data) {
    var all = data.projects || [];
    targets.forEach(function (el) {
      var k = el.getAttribute('data-render');
      if (k === 'work:all') el.innerHTML = all.map(card).join('');
      else if (k.indexOf('work:') === 0) {
        var g = k.slice(5);
        el.innerHTML = all.filter(function (p) { return p.g === g; }).map(card).join('');
      } else if (k === 'services') el.innerHTML = (data.services || []).map(svcCard).join('');
      else if (k === 'packages') el.innerHTML = (data.packages || []).map(pkgCard).join('');
      else if (k === 'singles') el.innerHTML = (data.singles || []).map(singleRow).join('');
    });
    var hasSample = all.some(function (p) { return p.sample !== false; });
    document.body.classList.toggle('no-samples', !hasSample);
    try { window.dispatchEvent(new Event('resize')); } catch (e) {}
  }

  fetch('content/site.json?t=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) { if (d) render(d); })
    .catch(function () {});
})();
