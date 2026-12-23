/* CORENODE — لوحة الإدارة (GitHub Contents API) */
(function () {
  var OWNER = 'ahmedmahmoudelbakry-star';
  var REPO = 'corenode-preview';
  var BRANCH = 'main';
  var PATH = 'content/site.json';
  var KEY = 'cn_pat';

  var tok = localStorage.getItem(KEY) || '';
  var state = { data: null, sha: null, tab: 'projects', editIndex: null, editType: null };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var gate = $('#gate'), app = $('#app'), gateErr = $('#gateErr'), statusEl = $('#status');

  /* ---------- helpers ---------- */
  function b64encode(str) {
    var bytes = new TextEncoder().encode(str), bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }
  function b64decode(b64) {
    var bin = atob(String(b64).replace(/\s/g, ''));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function api(path, opts) {
    opts = opts || {};
    return fetch('https://api.github.com' + path, {
      method: opts.method || 'GET',
      headers: {
        'Authorization': 'Bearer ' + tok,
        'Accept': 'application/vnd.github+json',
        'Content-Type': 'application/json'
      },
      body: opts.body ? JSON.stringify(opts.body) : undefined
    }).then(function (r) {
      return r.text().then(function (t) {
        var j = {};
        try { j = JSON.parse(t); } catch (e) {}
        if (!r.ok) {
          var e = new Error(j.message || ('HTTP ' + r.status));
          e.status = r.status;
          throw e;
        }
        return j;
      });
    });
  }
  function status(msg, isErr) {
    statusEl.textContent = msg || '';
    statusEl.className = 'adm-status' + (isErr ? ' err' : '');
  }

  /* ---------- auth ---------- */
  function showGate(msg) {
    gate.hidden = false; app.hidden = true;
    $('#logout').hidden = true;
    if (msg) { gateErr.textContent = msg; gateErr.hidden = false; }
    else { gateErr.hidden = true; }
  }
  function showApp() {
    gate.hidden = true; app.hidden = false;
    $('#logout').hidden = false;
  }

  async function login() {
    var t = $('#tok').value.trim();
    if (!t) { showGate('الصق التوكن الأول.'); return; }
    tok = t;
    try {
      await api('/user');
      var repo = await api('/repos/' + OWNER + '/' + REPO);
      var canWrite = repo.permissions && (repo.permissions.push || repo.permissions.admin);
      if (!canWrite) throw new Error('التوكن مفيهوش صلاحية كتابة على الريبو. راجع خطوة Contents: Read and write.');
      localStorage.setItem(KEY, tok);
      await load();
      showApp();
    } catch (e) {
      tok = '';
      showGate(e.status === 401 ? 'التوكن غلط أو منتهي. اعمل واحد جديد.' : (e.message || 'مش عارف أدخل.'));
    }
  }

  async function load() {
    var r = await api('/repos/' + OWNER + '/' + REPO + '/contents/' + PATH + '?ref=' + BRANCH);
    state.sha = r.sha;
    var d = JSON.parse(b64decode(r.content));
    ['projects', 'services', 'packages', 'singles'].forEach(function (k) { if (!Array.isArray(d[k])) d[k] = []; });
    state.data = d;
    draw();
  }

  async function save(msg) {
    status('جاري الحفظ…');
    try {
      state.data.updated = new Date().toISOString();
      var body = {
        message: msg || 'تحديث المحتوى من لوحة الإدارة',
        content: b64encode(JSON.stringify(state.data, null, 1)),
        sha: state.sha,
        branch: BRANCH
      };
      var r = await api('/repos/' + OWNER + '/' + REPO + '/contents/' + PATH, { method: 'PUT', body: body });
      state.sha = r.content.sha;
      status('اتحفظ ✓ — التغيير بيبان على الموقع خلال دقيقة.');
      return true;
    } catch (e) {
      status('مقدرتش أحفظ: ' + (e.message || 'خطأ'), true);
      return false;
    }
  }

  /* ---------- list ---------- */
  var TABS = {
    projects: { key: 'projects', title: 'مشروع', label: function (p) { return p.title; }, sub: function (p) { return (GROUP_NAMES[p.g] || p.g) + ' · ' + (p.sub || '') + (p.sample === false ? '' : ' · عينة'); } },
    services: { key: 'services', title: 'خدمة', label: function (s) { return s.ar; }, sub: function (s) { return s.en || ''; } },
    packages: { key: 'packages', title: 'باقة', label: function (p) { return p.name; }, sub: function (p) { return p.price + ' جنيه' + (p.featured ? ' · مميزة' : ''); } },
    singles: { key: 'singles', title: 'خدمة منفردة', label: function (s) { return s.name; }, sub: function (s) { return s.price + ' جنيه'; } }
  };
  var GROUP_NAMES = { food: 'الطعام والضيافة', direct: 'البيع المباشر', personal: 'الخدمات الشخصية', edu: 'المراكز التعليمية' };

  function draw() {
    var tab = TABS[state.tab];
    var items = state.data[tab.key] || [];
    var list = $('#list');
    $('#tabs').querySelectorAll('button').forEach(function (b) {
      b.classList.toggle('is-on', b.getAttribute('data-tab') === state.tab);
    });
    $('#addBtn').textContent = '+ ' + tab.title + ' جديد';
    if (!items.length) {
      list.innerHTML = '<div class="adm-empty">مفيش حاجة هنا لسه. اضغط «' + tab.title + ' جديد».</div>';
      return;
    }
    list.innerHTML = items.map(function (it, i) {
      return '<div class="adm-item"><div class="adm-item-main">' +
        '<div class="adm-item-title">' + esc(tab.label(it)) + '</div>' +
        '<div class="adm-item-sub">' + esc(tab.sub(it)) + '</div></div>' +
        '<div class="adm-item-actions"><button data-edit="' + i + '">تعديل</button>' +
        '<button class="del" data-del="' + i + '">حذف</button></div></div>';
    }).join('');
    list.querySelectorAll('[data-edit]').forEach(function (b) {
      b.addEventListener('click', function () { openForm(Number(b.getAttribute('data-edit'))); });
    });
    list.querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', function () { remove(Number(b.getAttribute('data-del'))); });
    });
  }

  async function remove(i) {
    var tab = TABS[state.tab];
    var item = state.data[tab.key][i];
    if (!confirm('تحذف «' + (tab.label(item) || 'العنصر') + '»؟ التغيير هيظهر على الموقع على طول.')) return;
    state.data[tab.key].splice(i, 1);
    var ok = await save('حذف ' + tab.title + ': ' + (tab.label(item) || ''));
    if (ok) draw();
  }

  /* ---------- forms ---------- */
  var ICONS = ['chart', 'target', 'brand', 'chat', 'video', 'code'];

  function field(label, inner, hint) {
    return '<div class="adm-field"><label>' + label + '</label>' + inner + (hint ? '<div class="hint">' + hint + '</div>' : '') + '</div>';
  }
  function input(id, val, type) {
    return '<input id="' + id + '" type="' + (type || 'text') + '" value="' + esc(val == null ? '' : val) + '">';
  }
  function textarea(id, val, rows) {
    return '<textarea id="' + id + '" rows="' + (rows || 3) + '">' + esc(val == null ? '' : val) + '</textarea>';
  }
  function select(id, opts, val) {
    return '<select id="' + id + '">' + opts.map(function (o) {
      return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(val) ? ' selected' : '') + '>' + esc(o[1]) + '</option>';
    }).join('') + '</select>';
  }

  function openForm(index) {
    state.editIndex = index == null ? null : index;
    state.editType = state.tab;
    var tab = TABS[state.tab];
    var it = index == null ? {} : state.data[tab.key][index];
    $('#modalTitle').textContent = (index == null ? 'إضافة ' : 'تعديل ') + tab.title;
    $('#modalErr').textContent = '';
    var body = $('#modalBody');

    if (state.tab === 'projects') {
      body.innerHTML =
        field('الاسم (اسم النشاط)', input('f_title', it.title)) +
        '<div class="adm-row">' +
          field('المجموعة', select('f_g', [['food', 'الطعام والضيافة'], ['direct', 'البيع المباشر'], ['personal', 'الخدمات الشخصية'], ['edu', 'المراكز التعليمية']], it.g || 'food')) +
          field('نوع الشغل (كلمة واحدة تظهر في الكارت)', input('f_mark', it.mark)) +
        '</div>' +
        field('الوصف (السطر اللي تحت الاسم)', input('f_sub', it.sub)) +
        '<div class="adm-row">' +
          field('لون الكارت', select('f_v', [['navy', 'كحلي'], ['teal', 'تيل'], ['deep', 'كحلي غامق']], it.v || 'navy')) +
          '<div class="adm-field"><label>الصورة</label><label class="adm-file">اختار صورة من جهازك<input id="f_img" type="file" accept="image/*"></label><div class="hint">اختياري — بتتصغّر تلقائيًا.</div><div id="f_imgWrap"></div></div>' +
        '</div>' +
        '<label class="adm-check"><input type="checkbox" id="f_sample"' + (it.sample === false ? '' : ' checked') + '> نموذج توضيحي (يظهر عليه شارة «عينة»)</label>' +
        '<div class="adm-note">لو الصورة موجودة، الكارت بيستخدمها خلفية والكلمة المائية بتتشال.</div>';
      if (it.img) $('#f_imgWrap').innerHTML = '<img class="adm-thumb" src="' + esc(it.img) + '" alt=""><button class="adm-btn ghost dark" id="f_imgDel" type="button" style="margin-top:6px">شيل الصورة</button>';
      var delBtn = $('#f_imgDel');
      if (delBtn) delBtn.addEventListener('click', function () { it.img = ''; $('#f_imgWrap').innerHTML = ''; });
      var file = $('#f_img');
      file.addEventListener('change', function () {
        var f = file.files && file.files[0];
        if (!f) return;
        status('جاري رفع الصورة…');
        shrink(f, async function (b64) {
          try {
            var name = 'assets/uploads/p' + Date.now() + '.jpg';
            await api('/repos/' + OWNER + '/' + REPO + '/contents/' + name, {
              method: 'PUT',
              body: { message: 'صورة مشروع من لوحة الإدارة', content: b64, branch: BRANCH }
            });
            it.img = name;
            $('#f_imgWrap').innerHTML = '<img class="adm-thumb" src="' + esc(name) + '" alt="">';
            status('الصورة اترفعت ✓ — اضغط حفظ.');
          } catch (e) { status('الرفع فشل: ' + e.message, true); }
        });
      });
    } else if (state.tab === 'services') {
      body.innerHTML =
        field('الاسم بالعربي', input('f_ar', it.ar)) +
        field('الاسم بالإنجليزي', input('f_en', it.en)) +
        field('الوصف', textarea('f_desc', it.desc, 3)) +
        field('الأيقونة', select('f_icon', ICONS.map(function (i) { return [i, i]; }), it.icon || 'chart'));
    } else if (state.tab === 'packages') {
      body.innerHTML =
        '<div class="adm-row">' +
          field('اسم الباقة', input('f_name', it.name)) +
          field('السعر (جنيه)', input('f_price', it.price)) +
        '</div>' +
        field('السطر التعريفي (بيظهر لو مش مميزة)', input('f_tag', it.tag)) +
        '<label class="adm-check"><input type="checkbox" id="f_featured"' + (it.featured ? ' checked' : '') + '> الباقة المميزة (الكارت الكحلي)</label>' +
        field('محتويات الباقة', '<div id="groupsWrap" class="adm-groups"></div><button class="adm-btn ghost dark" type="button" id="addGroup" style="margin-top:8px">+ مجموعة محتوى</button>') +
        field('الهدايا المجانية (سطر لكل هدية)', textarea('f_gifts', (it.gifts || []).join('\n'), 4));
      state._groups = JSON.parse(JSON.stringify(it.groups || []));
      drawGroups();
      $('#addGroup').addEventListener('click', function () {
        state._groups.push(['', []]);
        drawGroups();
      });
    } else {
      body.innerHTML =
        field('اسم الخدمة', input('f_name', it.name)) +
        field('التفاصيل', input('f_desc', it.desc)) +
        field('السعر (جنيه)', input('f_price', it.price));
    }

    $('#modal').hidden = false;
  }

  function drawGroups() {
    var w = $('#groupsWrap');
    if (!w) return;
    if (!state._groups.length) { w.innerHTML = '<div class="adm-note">مفيش مجموعات. اضغط «+ مجموعة محتوى».</div>'; return; }
    w.innerHTML = state._groups.map(function (g, i) {
      return '<div class="adm-group" data-g="' + i + '">' +
        '<div class="adm-group-head"><input type="text" data-gt="' + i + '" value="' + esc(g[0]) + '" placeholder="اسم المجموعة (مثال: الخدمات الأساسية)">' +
        '<button class="rm" type="button" data-grm="' + i + '">✕</button></div>' +
        '<textarea data-gi="' + i + '" rows="4" placeholder="سطر لكل بند">' + esc((g[1] || []).join('\n')) + '</textarea></div>';
    }).join('');
    w.querySelectorAll('[data-gt]').forEach(function (inp) {
      inp.addEventListener('input', function () { state._groups[Number(inp.getAttribute('data-gt'))][0] = inp.value; });
    });
    w.querySelectorAll('[data-gi]').forEach(function (ta) {
      ta.addEventListener('input', function () {
        state._groups[Number(ta.getAttribute('data-gi'))][1] = ta.value.split('\n').filter(function (x) { return x.trim(); });
      });
    });
    w.querySelectorAll('[data-grm]').forEach(function (b) {
      b.addEventListener('click', function () { state._groups.splice(Number(b.getAttribute('data-grm')), 1); drawGroups(); });
    });
  }

  function collect() {
    var tab = state.tab;
    var it = state.editIndex == null ? {} : state.data[TABS[tab].key][state.editIndex];
    var v = function (id) { var e = $('#' + id); return e ? e.value.trim() : ''; };
    if (tab === 'projects') {
      if (!v('f_title')) throw new Error('اكتب اسم المشروع.');
      it.title = v('f_title');
      it.g = v('f_g');
      it.mark = v('f_mark') || it.title.slice(0, 6);
      it.sub = v('f_sub');
      it.v = v('f_v');
      it.sample = $('#f_sample').checked;
      if (!it.img) it.img = '';
    } else if (tab === 'services') {
      if (!v('f_ar')) throw new Error('اكتب اسم الخدمة.');
      it.ar = v('f_ar'); it.en = v('f_en'); it.desc = v('f_desc'); it.icon = v('f_icon');
    } else if (tab === 'packages') {
      if (!v('f_name')) throw new Error('اكتب اسم الباقة.');
      it.name = v('f_name');
      it.price = v('f_price');
      it.tag = v('f_tag');
      it.featured = $('#f_featured').checked;
      it.groups = state._groups.filter(function (g) { return g[0] || (g[1] && g[1].length); });
      it.gifts = v('f_gifts').split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
    } else {
      if (!v('f_name')) throw new Error('اكتب اسم الخدمة.');
      it.name = v('f_name'); it.desc = v('f_desc'); it.price = v('f_price');
    }
    return it;
  }

  async function commitForm() {
    var tab = TABS[state.tab];
    try {
      var it = collect();
      var isNew = state.editIndex == null;
      if (isNew) {
        it.id = state.tab.charAt(0) + Date.now();
        state.data[tab.key].push(it);
      }
      var ok = await save((isNew ? 'إضافة ' : 'تعديل ') + tab.title + ': ' + (tab.label(it) || ''));
      if (!ok) { if (isNew) state.data[tab.key].pop(); return; }
      $('#modal').hidden = true;
      draw();
    } catch (e) {
      $('#modalErr').textContent = e.message;
    }
  }

  /* ---------- image resize ---------- */
  function shrink(file, cb) {
    var img = new Image(), fr = new FileReader();
    fr.onload = function () {
      img.onload = function () {
        var max = 1400, w = img.width, h = img.height;
        if (w > max) { h = Math.round(h * max / w); w = max; }
        var c = document.createElement('canvas');
        c.width = w; c.height = h;
        c.getContext('2d').drawImage(img, 0, 0, w, h);
        cb(c.toDataURL('image/jpeg', 0.82).split(',')[1]);
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  }

  /* ---------- wire ---------- */
  $('#login').addEventListener('click', login);
  $('#tok').addEventListener('keydown', function (e) { if (e.key === 'Enter') login(); });
  $('#logout').addEventListener('click', function () {
    localStorage.removeItem(KEY); tok = ''; state.data = null; state.sha = null;
    $('#tok').value = ''; showGate();
  });
  $('#tabs').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-tab]');
    if (!b) return;
    state.tab = b.getAttribute('data-tab');
    draw();
  });
  $('#addBtn').addEventListener('click', function () { openForm(null); });
  $('#modalClose').addEventListener('click', function () { $('#modal').hidden = true; });
  $('#modalCancel').addEventListener('click', function () { $('#modal').hidden = true; });
  $('#modalSave').addEventListener('click', commitForm);

  /* auto-login */
  if (tok) {
    api('/repos/' + OWNER + '/' + REPO).then(function (repo) {
      if (!repo.permissions || !(repo.permissions.push || repo.permissions.admin)) throw new Error('no push');
      return load();
    }).then(showApp).catch(function () {
      localStorage.removeItem(KEY); tok = ''; showGate();
    });
  } else {
    showGate();
  }
})();
