/* ==========================================================================
   main.js — builds the galleries from PLATES + MANIFEST + I18N.
   No dependencies. Words live in content.js, image data in manifest.js.

   Debug flags (query string):
     ?still=1   no reveals / load choreography / auto-spin, images load eagerly
     ?lang=en   force a language
     ?view=NN   open the viewer on plate NN
     ?vh=900    pin vh units to a 900px viewport (for tall full-page captures)
     ?frame=N   start the flip-stacks on view N
     ?outfit=N  start the paper doll on outfit N
   ========================================================================== */
(function () {
  'use strict';

  var M = window.MANIFEST, I = window.I18N, PLATES = window.PLATES;
  if (!M || !I || !PLATES) return;

  var doc = document, root = doc.documentElement;
  var qs = new URLSearchParams(location.search);
  var STILL = qs.has('still');
  var REDUCED = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var CALM = STILL || REDUCED;
  /* test aid: ?vh=900 pins viewport-height units so very tall captures keep real proportions */
  if (+qs.get('vh')) root.style.setProperty('--vh', (+qs.get('vh') / 100) + 'px');

  /* ------------------------------------------------------------ layout
     c = desktop grid-column (12 cols unless the group says otherwise)
     m = mobile grid-column (6 cols), t = tablet grid-column (720-1100px, 12 cols).
     fig = tall single figure (height-capped). eq = equal-height row (widths follow each plate's ratio) */
  var LAYOUT = {
    personajes: [
      { project: 'verano', rows: [
        { end: 1, items: [{ p: '58', c: '1 / 4', t: '1 / 6', fig: 1, dollh: 1 }, { doll: '59', c: '5 / 13', t: '6 / 13' }] },
        { items: [{ p: '55' }] },
        { end: 1, items: [{ p: '54', c: '1 / 8' }, { p: '52', c: '9 / 13' }] }
      ] },
      { project: 'tony', rows: [
        { end: 1, items: [{ p: '48', c: '1 / 7', fig: 1, jc: 1 }, { flip: '49', name: 'tony', c: '7 / 13', jc: 1 }] },
        { items: [{ p: '46' }] },
        { end: 1, items: [{ p: '45', c: '1 / 6' }, { p: '44', c: '6 / 13' }] }
      ] },
      { project: 'ravera', rows: [
        { end: 1, items: [{ flip: '43', name: 'ravera', c: '1 / 5' }, { p: '42', c: '6 / 10', fig: 1 }, { p: '41', c: '11 / 13', fig: 1, small: 1 }] }
      ] },
      /* two short projects share one band: the groups sit side by side on desktop */
      { project: 'vampiros', gc: '1 / 10', cols: 9, pair: 1, rows: [
        { end: 1, items: [{ p: '51', c: '1 / 10' }] }
      ] },
      { project: 'sueltos', gc: '10 / 13', cols: 3, pair: 1, rows: [
        { end: 1, items: [{ p: '50', c: '1 / 4', fig: 1 }] }
      ] }
    ],
    visdev: [
      { rows: [
        { items: [{ p: '53' }] },
        { items: [{ index: 1, sheets: ['57', '56', '47'] }] },
        { items: [{ p: '07', c: '1 / 10' }] },
        { items: [{ p: '19', c: '4 / 13' }] }
      ] }
    ],
    fondos: [
      { rows: [
        { items: [{ p: '04' }] },
        { end: 1, items: [{ p: '06', c: '1 / 7', m: '1 / 7' }, { p: '05', c: '7 / 13', m: '1 / 7' }] },
        { items: [{ p: '03', c: '4 / 13' }] },
        { items: [{ p: '10', c: '1 / 10' }, { stack: ['08', '09'], label: 'variants.label', c: '10 / 13' }] },
        { items: [{ p: '13', c: '1 / 10' }, { stack: ['11', '12'], label: 'variants.label', c: '10 / 13' }] },
        { items: [{ stack: ['01', '02'], pair: 1, label: 'variants.tonyroom', note: 'variants.tonyroom.note', c: '7 / 13' }] }
      ] }
    ],
    sketch: [
      { rows: [
        { end: 1, items: [{ p: '21', c: '1 / 5' }, { p: '20', c: '5 / 9', m: '1 / 4' }, { p: '25', c: '9 / 13', m: '4 / 7' }] },
        { eq: 1, items: [{ p: '26' }, { p: '16' }] },
        { items: [{ p: '24', c: '4 / 13' }] }
      ] },
      { project: 'sketchbook', rows: [
        { eq: 1, items: [{ p: '30' }, { p: '27' }] },
        { eq: 1, items: [{ p: '39' }, { p: '29' }] },
        { eq: 1, items: [{ p: '35', m: '1 / 4' }, { p: '38', m: '4 / 7' }, { p: '33' }] }
      ] }
    ]
  };

  var PROP_CUT = {
    uno: 'prop-uno', revista: 'prop-bravo', discman: 'prop-discman', bolsa: 'prop-tote',
    macarrones: 'food-macarrones', bocadillo: 'food-bocadillo', gazpacho: 'food-gazpacho', torrijas: 'food-torrijas',
    mechero: 'lighter', guitarra: 'guitar'
  };

  /* ------------------------------------------------------------ lookups */
  var plateById = {}, mfById = {}, cutByName = {}, numById = {};
  PLATES.forEach(function (p, i) { plateById[p.id] = p; numById[p.id] = (i + 1 < 10 ? '0' : '') + (i + 1); });
  M.plates.forEach(function (p) { mfById[p.id] = p; });
  M.cutouts.forEach(function (c) { cutByName[c.name] = c; });

  /* ------------------------------------------------------------ i18n */
  var lang = 'es';
  var binds = [];

  function pickLang() {
    var q = qs.get('lang');
    if (q === 'es' || q === 'en') return q;
    try {
      var s = localStorage.getItem('cs-lang');
      if (s === 'es' || s === 'en') return s;
    } catch (e) { /* storage unavailable */ }
    var n = (navigator.language || 'es').toLowerCase();
    return n.indexOf('es') === 0 ? 'es' : 'en';
  }
  function t(key, vars) {
    var s = (I[lang] && I[lang][key]) || I.es[key] || '';
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  }
  function L(o) { return o ? (o[lang] || o.es || '') : ''; }
  function put(node, attr, val) {
    if (attr === 'text') node.textContent = val; else node.setAttribute(attr, val);
  }
  /* bind(node, 'text'|attr, fn): fn is re-run on every language change */
  function bind(node, attr, fn) { binds.push([node, attr, fn]); put(node, attr, fn()); return node; }

  function applyLang(next, store) {
    lang = next;
    root.lang = lang;
    doc.title = t('meta.title');
    var md = doc.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', t('meta.description'));
    doc.querySelectorAll('[data-i18n]').forEach(function (n) { n.textContent = t(n.getAttribute('data-i18n')); });
    doc.querySelectorAll('[data-i18n-aria]').forEach(function (n) { n.setAttribute('aria-label', t(n.getAttribute('data-i18n-aria'))); });
    binds.forEach(function (b) { put(b[0], b[1], b[2]()); });
    doc.querySelectorAll('[data-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-lang') === lang ? 'true' : 'false');
    });
    if (store) { try { localStorage.setItem('cs-lang', lang); } catch (e) { /* ignore */ } }
    if (viewer.open) viewer.render();
  }

  /* ------------------------------------------------------------ dom helpers */
  function el(tag, cls, kids) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (kids) (Array.isArray(kids) ? kids : [kids]).forEach(function (k) {
      if (k == null) return;
      n.appendChild(typeof k === 'string' ? doc.createTextNode(k) : k);
    });
    return n;
  }
  /* Phones: the slot is declared narrower than it is, so that a 3x screen (390-430 px wide) takes the 960 file
     (still about 2.5 device pixels per CSS pixel) instead of one almost twice as heavy. */
  var PHONE = 0.74;
  function span(c) { var p = String(c || '1 / 13').split('/'); return (+p[1]) - (+p[0]); }
  function sizesFor(item, cols) {
    var d = span(item.c || ('1 / ' + ((cols || 12) + 1))) / 12;
    var m = span(item.m || '1 / 7') / 6 * PHONE;
    return '(min-width: 720px) calc(min(100vw, 1440px) * ' + d.toFixed(3) + '), calc(100vw * ' + m.toFixed(3) + ')';
  }
  function lazy(img) {
    img.decoding = STILL ? 'sync' : 'async';
    if (!STILL) img.loading = 'lazy';
    return img;
  }
  function plateImg(id, sizes) {
    var mp = mfById[id], p = plateById[id];
    var img = lazy(doc.createElement('img'));
    img.width = mp.w; img.height = mp.h;
    if (mp.sizes.length > 1) {
      img.srcset = mp.sizes.map(function (s) { return s.src + ' ' + s.w + 'w'; }).join(', ');
      img.sizes = sizes;
    }
    img.src = mp.sizes[Math.min(1, mp.sizes.length - 1)].src;
    bind(img, 'alt', function () { return L(p.alt); });
    return img;
  }
  function cutImg(name, sizes) {
    var c = cutByName[name];
    var img = lazy(doc.createElement('img'));
    var small = c.sizes[c.sizes.length - 1];
    img.width = small.w; img.height = small.h;
    if (c.sizes.length > 1) {
      img.srcset = c.sizes.map(function (s) { return s.src + ' ' + s.w + 'w'; }).join(', ');
      img.sizes = sizes;
    }
    img.src = small.src;
    return img;
  }

  /* plate 51 is titled after its project: do not print the name twice */
  function sameAsProject(p) { return !!p.project && p.title.es === I.es['proj.' + p.project + '.name']; }
  /* live = re-rendered on language change (page captions); the viewer rebuilds its caption itself */
  function txt(node, fn, live) { if (live) bind(node, 'text', fn); else node.textContent = fn(); return node; }
  function caption(id, tag, live) {
    var p = plateById[id];
    var cap = el(tag || 'figcaption', 'cap');
    cap.appendChild(txt(el('span', 'cap-n'), function () { return t('plate.abbr') + '\u00a0' + numById[id]; }, live));
    cap.appendChild(doc.createTextNode(' '));
    cap.appendChild(txt(el('span', 'cap-t'), function () { return L(p.title); }, live));
    if (p.project && !sameAsProject(p)) {
      cap.appendChild(doc.createTextNode(' '));
      cap.appendChild(txt(el('span', 'cap-p'), function () { return t('proj.' + p.project + '.name'); }, live));
    }
    return cap;
  }
  function captionExtra(cap, id, live) {
    var p = plateById[id];
    var hasMedium = !!window.SHOW_MEDIUM && p.medium && p.medium.es && p.medium.es !== 'Digital';
    if (p.caption || hasMedium) {
      cap.appendChild(txt(el('span', 'cap-c'), function () {
        return [L(p.caption), hasMedium ? L(p.medium) : ''].filter(Boolean).join(' ');
      }, live));
    }
    if (p.lowRes) cap.appendChild(txt(el('span', 'lowres-note'), function () { return t('lowres.note'); }, live));
    return cap;
  }

  /* ------------------------------------------------------------ builders */
  function buildPlate(item, cols, sizes) {
    var id = item.p, p = plateById[id], mp = mfById[id];
    var fig = el('figure', 'plate');
    if (item.fig) {
      /* tall single figure: its box is reserved from the known ratio, before the image loads */
      fig.className += ' plate--fig';
      fig.style.setProperty('--ar', (mp.w / mp.h).toFixed(4));
    }
    if (item.small) fig.className += ' plate--small';
    if (item.dollh) fig.className += ' plate--dollh';
    if (p.lowRes) fig.className += ' plate--lowres';
    if (mp.blend === 'multiply') fig.className += ' plate--paper';
    /* a height-capped figure is much narrower than its column: say so, and the browser picks a smaller file */
    if (item.fig && !sizes) {
      var far = mp.w / mp.h, cap = item.small ? 380 : 780, capM = item.small ? 300 : 480;
      sizes = '(min-width: 720px) ' + Math.round(cap * far) + 'px, ' + Math.round(capM * far * PHONE) + 'px';
    }
    var img = plateImg(id, sizes || sizesFor(item, cols));
    if (p.lowRes || p.noZoom) {
      fig.appendChild(el('div', 'plate-img', img));   /* small, never enlarged, not clickable */
    } else {
      var btn = el('button', 'plate-btn', img);
      btn.type = 'button';
      btn.setAttribute('data-view', id);
      bind(btn, 'aria-label', function () { return t('plate.open.aria', { title: L(p.title) }); });
      fig.appendChild(btn);
    }
    fig.appendChild(captionExtra(caption(id, null, true), id, true));
    return fig;
  }

  function sheetLink(id, named) {
    var b = el('button', 'sheet-link');
    b.type = 'button';
    b.setAttribute('data-view', id);
    bind(b, 'text', function () { return named ? L(plateById[id].title) : t('plate.sheet.full'); });
    if (named) bind(b, 'aria-label', function () { return t('plate.sheet.of', { title: L(plateById[id].title) }); });
    return b;
  }

  /* shared by doll and flip: a stack of pre-aligned frames, hard cuts */
  function frameStack(frames, w, h) {
    var box = el('div', 'frames');
    box.style.aspectRatio = w + ' / ' + h;
    var imgs = frames.map(function (src, i) {
      var im = lazy(doc.createElement('img'));
      im.width = w; im.height = h; im.alt = ''; im.src = src; im.draggable = false;
      if (i === 0) im.className = 'on';
      box.appendChild(im);
      return im;
    });
    return { box: box, imgs: imgs };
  }
  /* drag: one step per stepPx while the pointer moves (flip-stack) */
  function horizontalDrag(node, onStep, stepPx) {
    var startX = null, acc = 0, pid = null;
    node.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      startX = e.clientX; acc = 0; pid = e.pointerId;
      try { node.setPointerCapture(pid); } catch (err) { /* ignore */ }
    });
    node.addEventListener('pointermove', function (e) {
      if (startX === null || e.pointerId !== pid) return;
      var dx = e.clientX - startX;
      var steps = Math.trunc((dx - acc) / stepPx);
      if (steps !== 0) { acc += steps * stepPx; onStep(steps); }
    });
    function end(e) { if (e.pointerId === pid) { startX = null; pid = null; } }
    node.addEventListener('pointerup', end);
    node.addEventListener('pointercancel', end);
  }
  /* swipe: decided once, when the finger lifts. dir = +1 for a swipe to the left (next), -1 to the right */
  function swipe(node, onSwipe) {
    var sx = null, sy = 0, pid = null;
    node.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      sx = e.clientX; sy = e.clientY; pid = e.pointerId;
      try { node.setPointerCapture(pid); } catch (err) { /* ignore */ }
    });
    node.addEventListener('pointerup', function (e) {
      if (sx === null || e.pointerId !== pid) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      sx = null; pid = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) onSwipe(dx < 0 ? 1 : -1);
    });
    node.addEventListener('pointercancel', function () { sx = null; pid = null; });
  }

  function buildDoll(item) {
    var id = item.doll, p = plateById[id], D = M.doll, O = window.OUTFITS;
    var cur = 0;
    var fig = el('figure', 'doll');
    var st = frameStack(D.frames, D.w, D.h);
    var stage = el('div', 'stage', st.box);
    stage.setAttribute('role', 'img');
    bind(stage, 'aria-label', function () { return t('doll.figure.alt', { name: L(O[cur].name) }); });

    var title = bind(el('h3', 'c-title'), 'text', function () { return t('doll.title'); });
    var hint = bind(el('p', 'c-hint mono'), 'text', function () { return t('doll.instruction'); });
    var now = el('p', 'doll-now');
    now.setAttribute('aria-live', 'polite');
    var nowName = el('b'), nowDetail = el('span');
    now.appendChild(nowName); now.appendChild(doc.createTextNode(' — ')); now.appendChild(nowDetail);
    bind(nowName, 'text', function () { return L(O[cur].name); });
    bind(nowDetail, 'text', function () { return L(O[cur].detail); });

    var tags = el('div', 'doll-tags');
    tags.setAttribute('role', 'group');
    bind(tags, 'aria-label', function () { return t('doll.group.aria'); });
    var btns = O.map(function (o, i) {
      var im = lazy(doc.createElement('img'));
      im.width = D.tagW; im.height = D.tagH; im.alt = ''; im.src = D.tags[i];
      var num = el('b', null, '0' + (i + 1));
      var name = bind(el('span'), 'text', function () { return L(o.name); });
      var b = el('button', 'tag', [el('span', 'tag-img', im), el('span', 'tag-n', [num, name])]);
      b.type = 'button';
      b.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
      bind(b, 'aria-label', function () { return L(o.name) + '. ' + L(o.detail); });
      b.addEventListener('click', function () { go(i, false); });
      tags.appendChild(b);
      return b;
    });

    function go(i, focus) {
      cur = (i + O.length) % O.length;
      st.imgs.forEach(function (im, k) { im.classList.toggle('on', k === cur); });
      btns.forEach(function (b, k) { b.setAttribute('aria-pressed', k === cur ? 'true' : 'false'); });
      stage.setAttribute('aria-label', t('doll.figure.alt', { name: L(O[cur].name) }));
      nowName.textContent = L(O[cur].name);
      nowDetail.textContent = L(O[cur].detail);
      if (focus) btns[cur].focus();
    }
    tags.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); go(cur + 1, true); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); go(cur - 1, true); }
    });
    /* swipe on the figure: exactly one outfit per gesture; left = next, as in the viewer */
    swipe(stage, function (dir) { go(cur + dir, false); });

    var o = +qs.get('outfit');
    if (o) go(o - 1, false);

    var cap = captionExtra(caption(id, null, true), id, true);
    cap.appendChild(doc.createTextNode(' '));
    cap.appendChild(sheetLink(id));
    fig.appendChild(el('div', 'doll-body', [el('div', 'doll-head', [title, hint]), stage, tags, now]));
    fig.appendChild(cap);
    return fig;
  }

  function buildFlip(item) {
    var id = item.flip, p = plateById[id];
    var F = M.flip.filter(function (f) { return f.name === item.name; })[0];
    if (!F) return buildPlate({ p: id, c: item.c, m: item.m });
    var n = F.count, cur = 0;
    var fig = el('figure', 'flip');
    fig.style.setProperty('--ar', (F.w / F.h).toFixed(4));
    var st = frameStack(F.frames, F.w, F.h);
    var stage = el('div', 'stage', st.box);
    stage.setAttribute('role', 'img');
    function alt() { return t('turn.' + item.name + '.alt', { n: cur + 1, total: n }); }
    bind(stage, 'aria-label', alt);

    var head = el('div', 'flip-head', [
      bind(el('h3', 'c-title'), 'text', function () { return t('turn.title'); }),
      bind(el('p', 'c-hint mono'), 'text', function () { return t('turn.instruction'); })
    ]);
    var ruler = el('div', 'ruler');
    ruler.setAttribute('role', 'group');
    bind(ruler, 'aria-label', function () { return t('turn.ruler.aria'); });
    var btns = F.frames.map(function (_, i) {
      var b = el('button', null, String(i + 1));
      b.type = 'button';
      b.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
      bind(b, 'aria-label', function () { return t('turn.frame.aria', { n: i + 1, total: n }); });
      b.addEventListener('click', function () { stop(); go(i, false); });
      ruler.appendChild(b);
      return b;
    });
    function go(i, focus) {
      cur = ((i % n) + n) % n;
      st.imgs.forEach(function (im, k) { im.classList.toggle('on', k === cur); });
      btns.forEach(function (b, k) { b.setAttribute('aria-pressed', k === cur ? 'true' : 'false'); });
      stage.setAttribute('aria-label', alt());
      if (focus) btns[cur].focus();
    }
    ruler.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); stop(); go(cur + 1, true); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); stop(); go(cur - 1, true); }
    });
    horizontalDrag(stage, function (steps) { stop(); go(cur + steps, false); }, 30);

    /* one automatic revolution the first time it is seen */
    var timer = null;
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    if (!CALM && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return;
        io.disconnect();
        st.imgs.forEach(function (im) { im.loading = 'eager'; });
        var left = n;
        setTimeout(function () {
          timer = setInterval(function () {
            go(cur + 1, false);
            if (--left <= 0) stop();
          }, 170);
        }, 450);
      }, { threshold: 0.6 });
      io.observe(stage);
    }
    var f = +qs.get('frame');
    if (f) go(f - 1, false);

    var cap = captionExtra(caption(id, null, true), id, true);
    cap.appendChild(doc.createTextNode(' '));
    cap.appendChild(sheetLink(id));
    fig.appendChild(el('div', 'flip-body', [head, stage, ruler]));
    fig.appendChild(cap);
    return fig;
  }

  function buildIndex(item) {
    var P = window.PROPS;
    var box = el('div', 'oi');
    var head = el('div', 'oi-head', [
      el('div', null, [
        bind(el('h3', 'c-title'), 'text', function () { return t('index.title'); }),
        bind(el('p'), 'text', function () { return t('index.intro'); })
      ]),
      bind(el('p', 'mono'), 'text', function () { return t('index.count', { n: P.length }); })
    ]);
    var grid = el('div', 'oi-grid');
    P.forEach(function (pr, i) {
      var img = cutImg(PROP_CUT[pr.id], '(min-width: 720px) 16vw, 38vw');
      bind(img, 'alt', function () { return L(pr.alt); });
      var cap = el('figcaption');
      cap.appendChild(el('b', null, (i + 1 < 10 ? '0' : '') + (i + 1)));
      cap.appendChild(bind(el('span'), 'text', function () { return L(pr.name); }));
      if (pr.note) cap.appendChild(bind(el('i'), 'text', function () { return L(pr.note); }));
      /* the project is only ever a small caption */
      if (pr.project) cap.appendChild(bind(el('em'), 'text', function () { return t('proj.' + pr.project + '.name'); }));
      grid.appendChild(el('figure', 'oi-cell', [el('div', 'oi-img', img), cap]));
    });
    box.appendChild(head);
    box.appendChild(grid);
    /* the full sheets are one tap away (and part of the viewer sequence) instead of repeating the objects */
    if (item.sheets) {
      var foot = el('p', 'oi-sheets');
      foot.appendChild(bind(el('span', 'mono'), 'text', function () { return t('index.sheets'); }));
      item.sheets.forEach(function (id) { foot.appendChild(sheetLink(id, true)); });
      box.appendChild(foot);
    }
    return box;
  }

  function buildStack(item, cols) {
    var box = el('div', 'stack' + (item.pair ? ' stack--pair' : ''));
    var label = el('p', 'stack-label mono');
    label.appendChild(bind(el('span'), 'text', function () { return t(item.label); }));
    if (item.note) label.appendChild(bind(el('span', 'stack-note'), 'text', function () { return t(item.note); }));
    box.appendChild(label);
    var sizes = item.pair ? '(min-width: 720px) calc(min(100vw, 1440px) * ' + (span(item.c) / 24).toFixed(3) + '), 37vw' : null;
    item.stack.forEach(function (id) { box.appendChild(buildPlate({ p: id, c: item.c, m: '1 / 4' }, cols, sizes)); });
    return box;
  }

  function buildText(item) {
    var box = el('div', 'rowtext');
    box.appendChild(bind(el('p', 'stack-label mono'), 'text', function () { return t(item.text); }));
    if (item.note) box.appendChild(bind(el('p', 'rowtext-note'), 'text', function () { return t(item.note); }));
    return box;
  }

  function buildSection(key, host) {
    var groups = el('div', 'groups');
    LAYOUT[key].forEach(function (g) {
      var cols = g.cols || 12;
      var group = el('div', 'group' + (g.pair ? ' group--pair' : ''));
      if (g.gc) group.style.setProperty('--gc', g.gc);
      if (g.project) {
        var head = el('p', 'group-head');
        head.appendChild(bind(el('span', 'group-name mono'), 'text', function () { return t('proj.' + g.project + '.name'); }));
        head.appendChild(bind(el('span', 'group-desc'), 'text', function () { return t('proj.' + g.project + '.desc'); }));
        group.appendChild(head);
      }
      g.rows.forEach(function (r) {
        var row = el('div', 'row rv' + (r.end ? ' end' : '') + (r.eq ? ' eq' : ''));
        row.style.setProperty('--cols', cols);
        /* equal-height row: each plate's share of the width is its ratio over the sum of ratios */
        var arSum = 0, arSumM = 0;
        if (r.eq) r.items.forEach(function (it) {
          it.ar = mfById[it.p].w / mfById[it.p].h;
          arSum += it.ar; if (it.m) arSumM += it.ar;
        });
        r.items.forEach(function (it) {
          var node;
          if (it.p && r.eq) {
            node = buildPlate(it, cols, '(min-width: 720px) calc(min(100vw, 1440px) * ' + (it.ar / arSum).toFixed(3) +
              '), calc(100vw * ' + ((it.m ? it.ar / arSumM : 1) * PHONE).toFixed(3) + ')');
            node.style.setProperty('--fx', it.ar.toFixed(4));
            if (it.m) node.style.setProperty('--fxm', it.ar.toFixed(4) + ' 1 0%');
          }
          else if (it.p) node = buildPlate(it, cols);
          else if (it.doll) node = buildDoll(it);
          else if (it.flip) node = buildFlip(it);
          else if (it.index) node = buildIndex(it);
          else if (it.stack) node = buildStack(it, cols);
          else if (it.text) node = buildText(it);
          if (!node) return;
          if (it.c) node.style.setProperty('--c', it.c);
          if (it.m) node.style.setProperty('--m', it.m);
          if (it.t) node.style.setProperty('--t', it.t);
          if (it.jc) node.className += ' jc';
          row.appendChild(node);
        });
        group.appendChild(row);
      });
      groups.appendChild(group);
    });
    host.appendChild(groups);
  }

  /* ------------------------------------------------------------ contact */
  function buildContact() {
    var C = window.CONTACT || {}, list = doc.getElementById('contact');
    if (!list) return;
    function url(kind, v) {
      if (/^https?:\/\//i.test(v)) return v;
      v = v.replace(/^@/, '');
      if (kind === 'instagram') return 'https://www.instagram.com/' + encodeURIComponent(v) + '/';
      if (kind === 'artstation') return 'https://www.artstation.com/' + encodeURIComponent(v);
      if (kind === 'linkedin') return 'https://www.linkedin.com/in/' + encodeURIComponent(v);
      return v;
    }
    function shown(kind, v) {
      if (kind === 'email') return v;
      if (kind === 'linkedin') return 'Claudia Sánchez Blandez';
      if (/^https?:\/\//i.test(v)) return v.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
      return '@' + v.replace(/^@/, '');
    }
    var items = [];
    ['email', 'instagram', 'artstation', 'linkedin'].forEach(function (kind) {
      var v = String(C[kind] || '').trim();
      if (!v) return;
      var a = el('a', null, shown(kind, v));
      if (kind === 'email') a.href = 'mailto:' + v;
      else { a.href = url(kind, v); a.rel = 'noopener'; }
      var label = bind(el('span'), 'text', function () { return t('contact.' + kind); });
      items.push(el('li', null, [label, a]));
    });
    /* nothing known yet: the static "coming soon" line stays, and the heading that would repeat it hides */
    if (!items.length) { list.parentNode.classList.add('is-soon'); return; }
    list.textContent = '';
    items.forEach(function (li) { list.appendChild(li); });
  }

  /* ------------------------------------------------------------ viewer */
  var viewer = (function () {
    var box = doc.getElementById('viewer'), img = doc.getElementById('v-img'),
      cap = doc.getElementById('v-cap'), count = doc.getElementById('v-count'),
      hint = doc.getElementById('v-hint'),
      bPrev = doc.getElementById('v-prev'), bNext = doc.getElementById('v-next'),
      bClose = doc.getElementById('v-close'), stage = doc.getElementById('v-stage');
    var api = { open: false, render: render };
    var ids = [], at = 0, opener = null, zoomed = false, lockY = 0, natW = 0, natH = 0, closing = false;
    var outside = [doc.getElementById('nav'), doc.getElementById('main'), doc.getElementById('info')];
    img.draggable = false;

    /* A wide sheet fitted to a narrow screen is barely larger than its thumbnail: tapping it fills the
       height instead and lets it scroll sideways ('x'). A tall figure on a short screen (a phone on its
       side) gets the mirror treatment: it fills the width and scrolls down ('y'). */
    function zoomAxis() {
      var w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h || !natW || !natH) return '';
      var cs = getComputedStyle(stage);
      var availH = h - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      var availW = w - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      if (Math.min(availH, availW * natH / natW) < availH * 0.62) return 'x';
      if (h < 520 && Math.min(availW, availH * natW / natH) < Math.min(availW, natW) * 0.62) return 'y';
      return '';
    }
    function canZoom() { return !!zoomAxis(); }
    function setZoom(on) {
      var axis = on ? zoomAxis() : '';
      zoomed = !!axis;
      stage.classList.toggle('zoom', axis === 'x');
      stage.classList.toggle('zoom-y', axis === 'y');
      stage.scrollLeft = 0; stage.scrollTop = 0;      /* sheets read from the left, figures from the head */
      refreshHint();
    }
    function refreshHint() {
      var cz = api.open && canZoom();
      stage.classList.toggle('can-zoom', cz || zoomed);
      hint.textContent = zoomed ? t(stage.classList.contains('zoom-y') ? 'plate.zoom.out.y' : 'plate.zoom.out') : (cz ? t('plate.zoom.hint') : '');
    }
    function render() {
      var id = ids[at], p = plateById[id], mp = mfById[id];
      var top = mp.sizes[mp.sizes.length - 1];     /* the largest file (1600 where it exists) */
      setZoom(false);
      img.removeAttribute('srcset');
      img.src = top.src;
      img.width = top.w; img.height = top.h;
      natW = top.w; natH = top.h;
      stage.style.setProperty('--nw', top.w + 'px');
      img.alt = L(p.alt);
      img.className = mp.alpha ? 'mat' : (mp.blend === 'multiply' ? 'paper' : '');
      cap.textContent = '';
      cap.appendChild(captionExtra(caption(id, 'span', false), id, false));   /* includes the context line */
      count.textContent = t('viewer.counter', { n: at + 1, total: ids.length });
      var single = ids.length < 2;
      bPrev.style.visibility = bNext.style.visibility = single ? 'hidden' : '';
      refreshHint();
    }
    function step(d) { at = (at + d + ids.length) % ids.length; render(); }
    function open(id, from) {
      var sec = from && from.closest ? from.closest('.sec') : null;
      if (!sec) {
        doc.querySelectorAll('[data-view="' + id + '"]').forEach(function (n) { if (!sec) sec = n.closest('.sec'); });
      }
      ids = [];
      (sec || doc).querySelectorAll('[data-view]').forEach(function (n) {
        var v = n.getAttribute('data-view');
        if (ids.indexOf(v) < 0) ids.push(v);
      });
      at = Math.max(0, ids.indexOf(id));
      opener = from || null;
      api.open = true;
      /* lock the page behind (overflow:hidden alone does not hold on iOS) */
      lockY = window.scrollY;
      doc.body.style.top = -lockY + 'px';
      root.classList.add('viewing');
      box.hidden = false;
      outside.forEach(function (n) { if (n) n.inert = true; });
      render();
      bClose.focus();
      /* the phone's back gesture closes the viewer instead of leaving the site */
      try {
        history.scrollRestoration = 'manual';     /* we put the page back ourselves on close */
        history.pushState({ viewer: 1 }, '');
      } catch (e) { /* ignore */ }
    }
    function close(fromHistory) {
      if (!api.open) return;
      api.open = false;
      box.hidden = true;
      setZoom(false);
      root.classList.remove('viewing');
      doc.body.style.top = '';
      root.style.scrollBehavior = 'auto';
      window.scrollTo(0, lockY);
      root.style.scrollBehavior = '';
      outside.forEach(function (n) { if (n) n.inert = false; });
      img.removeAttribute('src');
      if (opener && opener.focus) opener.focus({ preventScroll: true });
      if (fromHistory !== true) {
        /* drop our history entry; the popstate this causes arrives later and must not close a viewer
           that was opened again in the meantime */
        try { if (history.state && history.state.viewer) { closing = true; history.back(); } } catch (e) { closing = false; }
      }
      setTimeout(function () { try { history.scrollRestoration = 'auto'; } catch (e) { /* ignore */ } }, 600);
    }
    window.addEventListener('popstate', function () {
      if (closing) {
        closing = false;
        if (api.open) { try { history.pushState({ viewer: 1 }, ''); } catch (e) { /* ignore */ } }   /* reopened meanwhile */
        return;
      }
      close(true);
    });
    bPrev.addEventListener('click', function () { step(-1); });
    bNext.addEventListener('click', function () { step(1); });
    bClose.addEventListener('click', close);
    stage.addEventListener('click', function (e) { if (e.target === stage && !zoomed) close(); });

    /* keys are heard on the document, so a click on the image never leaves the viewer deaf */
    doc.addEventListener('keydown', function (e) {
      if (!api.open) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      else if (e.key === 'Tab') {                                   /* focus trap */
        var f = [bClose, bPrev, bNext].filter(function (b) { return b.style.visibility !== 'hidden'; });
        var i = f.indexOf(doc.activeElement);
        e.preventDefault();
        f[i < 0 ? 0 : (i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    });

    /* swipe = previous / next; a plain tap on a zoomable image toggles the zoom */
    var sx = null, sy = null;
    function pinched() { return !!(window.visualViewport && window.visualViewport.scale > 1.02); }
    stage.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; });
    stage.addEventListener('pointerup', function (e) {
      if (sx === null) return;
      var dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) {
        if (e.target === img && (zoomed || canZoom())) setZoom(!zoomed);
        return;
      }
      if (zoomed || pinched()) return;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4 && ids.length > 1) step(dx < 0 ? 1 : -1);
    });
    stage.addEventListener('pointercancel', function () { sx = null; });
    window.addEventListener('resize', function () { if (api.open) { if (zoomed) setZoom(false); refreshHint(); } });

    doc.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-view]') : null;
      if (b) { e.preventDefault(); open(b.getAttribute('data-view'), b); }
    });
    api.openId = open;
    return api;
  })();

  /* ------------------------------------------------------------ nav: height + scroll-spy */
  function initNav() {
    var nav = doc.getElementById('nav');
    var links = [].slice.call(doc.querySelectorAll('[data-spy]'));
    var secs = links.map(function (a) { return doc.getElementById(a.getAttribute('data-spy')); });
    var navH = 56, ticking = false;
    function measure() {
      navH = nav.offsetHeight;
      root.style.setProperty('--nav-h', navH + 'px');
    }
    function spy() {
      ticking = false;
      var line = navH + window.innerHeight * 0.3, active = -1;
      secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= line) active = i; });
      if (window.innerHeight + window.scrollY >= doc.documentElement.scrollHeight - 4) active = secs.length - 1;
      links.forEach(function (a, i) {
        if (i === active) {
          if (a.getAttribute('aria-current') !== 'true') {
            a.setAttribute('aria-current', 'true');
            /* keep the active tab in sight if the tab row ever has to scroll */
            var ul = a.closest('.nav-tabs');
            if (ul && ul.scrollWidth > ul.clientWidth) ul.scrollLeft = a.offsetLeft - ul.offsetLeft - 16;
          }
        } else a.removeAttribute('aria-current');
      });
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(spy); } }
    measure(); spy();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () { measure(); onScroll(); });
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { measure(); spy(); });
  }

  /* ------------------------------------------------------------ reveal */
  function initReveal() {
    if (CALM || !('IntersectionObserver' in window)) return;
    root.classList.add('anim');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.04 });
    doc.querySelectorAll('.rv').forEach(function (n) { io.observe(n); });
  }

  /* ------------------------------------------------------------ go */
  lang = pickLang();
  doc.querySelectorAll('.sec-body[data-section]').forEach(function (host) {
    var key = host.getAttribute('data-section');
    if (LAYOUT[key]) buildSection(key, host);
  });
  buildContact();
  applyLang(lang, false);
  doc.querySelectorAll('[data-lang]').forEach(function (b) {
    b.addEventListener('click', function () { applyLang(b.getAttribute('data-lang'), true); });
  });
  if (STILL) doc.querySelectorAll('img[loading="lazy"]').forEach(function (im) { im.loading = 'eager'; });
  initNav();
  initReveal();
  var v = qs.get('view');
  if (v && plateById[v]) viewer.openId(v, null);
})();
