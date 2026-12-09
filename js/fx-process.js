/* fx-process — two small "process" enhancements, both optional:
   1) plate 54 (silhouette study): three silhouettes have a coloured counterpart on plate 55;
      hovering / tapping / focusing one lays the coloured cut-out over it.
   2) flip-stacks (turnarounds): an "onion skin" toggle that ghosts the previous / next view.
   Depends only on the DOM main.js builds; if anything is missing the page is left untouched.
   Assets: assets/fx/process-*.webp / -mask.png, made by _tools/build_fx_process.py. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  if (!('MutationObserver' in window) || !root.classList || !window.requestAnimationFrame) return;

  var T = {
    es: { tap: 'Toca', colour: 'Ver esta silueta a color', onion: 'Papel cebolla' },
    en: { tap: 'Tap', colour: 'Show this silhouette in colour', onion: 'Onion skin' }
  };
  function lang() { return (root.lang || 'es').toLowerCase().indexOf('en') === 0 ? 'en' : 'es'; }
  function t(k) { return T[lang()][k]; }
  var relabel = [];                     /* functions re-run when <html lang> changes */
  new MutationObserver(function () { relabel.forEach(function (f) { try { f(); } catch (e) { /* keep going */ } }); })
    .observe(root, { attributes: true, attributeFilter: ['lang'] });

  function el(tag, cls) { var n = doc.createElement(tag); if (cls) n.className = cls; return n; }

  /* ------------------------------------------------------------ 1. silhouette -> colour
     All boxes are [left, top, width, height] in % of plate 54 (printed by _tools/build_fx_process.py).
     fig = coloured cut-out (rim included), sil = the silhouette's own box, mask = the paper patch that
     hides the silhouette, dot = where the small marker sits. */
  var PLATE = '54', PLATE_AR = 1600 / 877;
  var PAIRS = [
    { name: 'wring', w: 181, h: 490, fig: [2.451, 6.705, 11.585, 57.213], sil: [2.851, 7.406, 10.785, 55.812],
      mask: [2.259, 6.327, 11.969, 57.97], dot: [8.2, 66.6] },
    { name: 'sit', w: 286, h: 296, fig: [5.051, 57.938, 18.303, 34.621], sil: [13.394, 56.891, 12.937, 34.968],
      mask: [12.803, 55.812, 14.12, 37.126], dot: [19.9, 95.4] },
    { name: 'recline', w: 516, h: 316, fig: [64.674, 4.449, 33.024, 36.909], sil: [65.223, 5.15, 31.926, 35.508],
      mask: [64.632, 4.071, 33.109, 37.666], dot: [83.4, 41.2] }
  ];
  function box(node, b) {
    node.style.left = b[0] + '%'; node.style.top = b[1] + '%';
    node.style.width = b[2] + '%'; node.style.height = b[3] + '%';
  }

  function initSilhouettes() {
    var btn = doc.querySelector('.plate > .plate-btn[data-view="' + PLATE + '"]');
    if (!btn) return false;
    var fig = btn.parentNode, img = btn.querySelector('img');
    if (!img || fig.querySelector('.fxp-sil')) return true;
    var maskOK = window.CSS && CSS.supports && (CSS.supports('mask-image', 'url(x.png)') || CSS.supports('-webkit-mask-image', 'url(x.png)'));
    if (!maskOK) return true;

    var layer = el('div', 'fxp-sil');
    var hint = el('p', 'fxp-hint mono');
    hint.setAttribute('aria-hidden', 'true');
    var hintText = el('span');
    hint.appendChild(el('i')); hint.appendChild(hintText);
    relabel.push(function () { hintText.textContent = t('tap'); });
    hintText.textContent = t('tap');

    var items = [], anyOn = false;
    function set(it, on) {
      if (it.on === on) return;
      it.on = on;
      it.pair.classList.toggle('is-on', on);
      it.hot.setAttribute('aria-pressed', on ? 'true' : 'false');
      anyOn = items.some(function (x) { return x.on; });
    }
    function only(it) { items.forEach(function (x) { if (x !== it) set(x, false); }); }

    PAIRS.forEach(function (p, i) {
      var pair = el('div', 'fxp-pair fxp-' + p.name);
      var cover = el('span', 'fxp-cover');
      box(cover, p.mask);
      var pic = el('span', 'fxp-fig');
      box(pic, p.fig);
      var im = doc.createElement('img');
      im.alt = ''; im.width = p.w; im.height = p.h; im.decoding = 'async'; im.draggable = false;
      pic.appendChild(im);
      var dot = el('i', 'fxp-dot');
      dot.style.left = p.dot[0] + '%'; dot.style.top = p.dot[1] + '%';
      var hot = el('button', 'fxp-hot');
      hot.type = 'button';
      hot.setAttribute('aria-pressed', 'false');
      /* hit area: the silhouette's box, centred so that the CSS minimum size grows it evenly */
      hot.style.left = (p.sil[0] + p.sil[2] / 2) + '%'; hot.style.top = (p.sil[1] + p.sil[3] / 2) + '%';
      hot.style.width = (p.sil[2] + 2) + '%'; hot.style.height = (p.sil[3] + 3) + '%';
      var it = { p: p, pair: pair, hot: hot, im: im, cover: cover, on: false, ready: false };
      function label() { hot.setAttribute('aria-label', t('colour') + ' (' + (i + 1) + '/' + PAIRS.length + ')'); }
      relabel.push(label); label();

      hot.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { only(it); set(it, true); } });
      hot.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') set(it, false); });
      hot.addEventListener('focus', function () {
        var kb = false;
        try { kb = hot.matches(':focus-visible'); } catch (err) { kb = false; }
        if (kb) { only(it); set(it, true); }
      });
      hot.addEventListener('blur', function () { set(it, false); });
      /* touch / pen / keyboard: a tap toggles. Mouse: hovering already shows it, so a click never hides it */
      var viaMouse = false;
      hot.addEventListener('pointerdown', function (e) { viaMouse = e.pointerType === 'mouse'; }, { passive: true });
      hot.addEventListener('click', function () {
        var m = viaMouse; viaMouse = false;
        only(it); set(it, m ? true : !it.on);
      });
      hot.addEventListener('keydown', function (e) { if (e.key === 'Escape' && it.on) { e.stopPropagation(); set(it, false); } });

      pair.appendChild(cover); pair.appendChild(pic); pair.appendChild(dot); pair.appendChild(hot);
      layer.appendChild(pair);
      items.push(it);
    });
    layer.appendChild(hint);

    /* a tap anywhere else puts the silhouette back */
    doc.addEventListener('pointerdown', function (e) {
      if (!anyOn) return;
      var tg = e.target;
      if (tg && tg.closest && tg.closest('.fxp-hot')) return;
      items.forEach(function (x) { set(x, false); });
    }, { passive: true });

    /* the layer follows the picture's box inside the figure (which is a subgrid item: nothing is added in flow) */
    var raf = 0;
    function place() {
      raf = 0;
      var w = btn.offsetWidth, h = img.offsetHeight || Math.round(w / PLATE_AR);
      if (!w || !h) { layer.style.display = 'none'; return; }
      layer.style.display = '';
      layer.style.left = btn.offsetLeft + 'px'; layer.style.top = btn.offsetTop + 'px';
      layer.style.width = w + 'px'; layer.style.height = h + 'px';
    }
    function schedule() { if (!raf) raf = requestAnimationFrame(place); }

    /* the cut-outs are fetched when the plate is near; a pair only becomes active once both its files are in */
    var loaded = false;
    function load() {
      if (loaded) return;
      loaded = true;
      items.forEach(function (it) {
        var n = 0;
        function ok() {
          if (++n < 2) return;
          it.ready = true;
          it.pair.classList.add('is-ready');
          layer.classList.add('is-ready');
        }
        var src = 'assets/fx/process-' + it.p.name;
        var m = new Image();
        m.onload = function () {
          var u = 'url("' + m.src + '")';       /* absolute: independent of where the stylesheet lives */
          it.cover.style.webkitMaskImage = u; it.cover.style.maskImage = u;
          ok();
        };
        m.src = src + '-mask.png';
        it.im.onload = ok;
        it.im.src = src + '.webp';
      });
    }

    fig.classList.add('fxp-host');
    fig.appendChild(layer);
    place();
    if ('ResizeObserver' in window) {
      var ro = new ResizeObserver(schedule);
      ro.observe(fig); ro.observe(btn); ro.observe(img);
    } else {
      window.addEventListener('resize', schedule, { passive: true });
    }
    img.addEventListener('load', schedule);
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); load(); }
      }, { rootMargin: '600px 0px' });
      io.observe(fig);
    } else {
      load();
    }
    return true;
  }

  /* ------------------------------------------------------------ 2. onion skin on the flip-stacks
     main.js marks the current frame with .on on one of the stacked <img>. We only add classes to its
     neighbours (previous = rust, next = dark teal); the tint is an SVG colour matrix built from the
     page's own custom properties, so no colour leaves the palette. */
  var filtersMade = false;
  function hexToRgb(v) {
    v = String(v || '').trim();
    var m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(v);
    if (!m) return null;
    var h = m[1];
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255];
  }
  function makeFilters() {
    if (filtersMade) return;
    filtersMade = true;
    var cs = getComputedStyle(root);
    var cols = { rust: hexToRgb(cs.getPropertyValue('--rust')) || [0.573, 0.231, 0.106],
                 teal: hexToRgb(cs.getPropertyValue('--teal')) || [0.149, 0.22, 0.22] };
    var NS = 'http://www.w3.org/2000/svg';
    var svg = doc.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'fxp-defs');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('width', '0'); svg.setAttribute('height', '0');
    Object.keys(cols).forEach(function (k) {
      var c = cols[k];
      var f = doc.createElementNS(NS, 'filter');
      f.setAttribute('id', 'fxp-tint-' + k);
      f.setAttribute('color-interpolation-filters', 'sRGB');
      f.setAttribute('x', '0'); f.setAttribute('y', '0'); f.setAttribute('width', '1'); f.setAttribute('height', '1');
      var m = doc.createElementNS(NS, 'feColorMatrix');
      m.setAttribute('type', 'matrix');
      /* every pixel takes the palette colour; the drawing's own alpha is kept */
      m.setAttribute('values', '0 0 0 0 ' + c[0].toFixed(4) + '  0 0 0 0 ' + c[1].toFixed(4) + '  0 0 0 0 ' + c[2].toFixed(4) + '  0 0 0 1 0');
      f.appendChild(m); svg.appendChild(f);
    });
    doc.body.appendChild(svg);
  }

  function initFlip(fig) {
    if (fig.getAttribute('data-fxp-onion')) return;
    var head = fig.querySelector('.flip-head'), frames = fig.querySelector('.stage .frames');
    if (!head || !frames) return;
    var imgs = Array.prototype.slice.call(frames.querySelectorAll('img'));
    if (imgs.length < 3) return;
    fig.setAttribute('data-fxp-onion', '1');

    var on = false;
    var b = el('button', 'fxp-onion-btn mono');
    b.type = 'button';
    b.setAttribute('aria-pressed', 'false');
    var txt = el('span');
    var glyph = el('i');
    glyph.setAttribute('aria-hidden', 'true');
    b.appendChild(glyph); b.appendChild(txt);
    relabel.push(function () { txt.textContent = t('onion'); });
    txt.textContent = t('onion');

    function mark(im, cls, want, tint) {
      if (im.classList.contains(cls) === want) return;
      im.classList.toggle(cls, want);
      im.style.filter = want ? 'url(#fxp-tint-' + tint + ')' : '';
    }
    function sync() {
      var cur = -1, n = imgs.length;
      for (var i = 0; i < n; i++) if (imgs[i].classList.contains('on')) { cur = i; break; }
      var prev = on && cur >= 0 ? (cur - 1 + n) % n : -1;
      var next = on && cur >= 0 ? (cur + 1) % n : -1;
      for (var k = 0; k < n; k++) {
        mark(imgs[k], 'fxp-prev', k === prev, 'rust');
        mark(imgs[k], 'fxp-next', k === next, 'teal');
      }
    }
    /* class changes made by main.js (drag, ruler, keys, first revolution) arrive here; sync() is idempotent */
    var mo = new MutationObserver(sync);
    b.addEventListener('click', function () {
      on = !on;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      fig.classList.toggle('fxp-onion', on);
      if (on) {
        makeFilters();
        imgs.forEach(function (im) { im.loading = 'eager'; });
        mo.observe(frames, { attributes: true, attributeFilter: ['class'], subtree: true });
      } else {
        mo.disconnect();
      }
      sync();
    });
    head.appendChild(b);
  }

  /* ------------------------------------------------------------ boot: wait for main.js to build the galleries */
  var silDone = false;
  function boot() {
    try { if (!silDone) silDone = initSilhouettes(); } catch (e) { silDone = true; }
    try { Array.prototype.forEach.call(doc.querySelectorAll('figure.flip'), initFlip); } catch (e) { /* leave as is */ }
    return silDone && !!doc.querySelector('figure.flip[data-fxp-onion]');
  }
  function start() {
    if (boot()) return;
    var mo = new MutationObserver(function () { if (boot()) mo.disconnect(); });
    mo.observe(doc.body, { childList: true, subtree: true });
    setTimeout(function () { mo.disconnect(); }, 15000);
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start);
  else start();
})();
