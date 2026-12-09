/* ==========================================================================
   fx-light.js — "Fondos y color": the same place under another light.

   Progressive enhancement, independent of main.js (it only reads the DOM main.js builds):
     · on each master plate (10 garden party, 13 caravan) the registered ambience layers
       (assets/fx/light-NN-*.webp, made by _tools/fx_light.py from the small colour tests) are laid
       over the sharp master; a 3-stop ruler in the column beside it cross-fades between them.
       Dragging scrubs continuously, releasing snaps; arrow keys step.
     · Tony's room (two small tests, no master) becomes one small box with a two-stop hard cut.
   If anything expected is missing, that set is left exactly as main.js built it.
   The full-screen viewer is untouched: it keeps showing the master only.
   ========================================================================== */
(function () {
  'use strict';

  var doc = document, root = doc.documentElement;
  if (!root.classList || !window.requestAnimationFrame || !('querySelector' in doc)) return;

  var FX = 'assets/fx/light-';
  var STILL = /[?&]still(=|&|$)/.test(location.search);
  var mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  function calm() { return STILL || !!(mq && mq.matches); }

  /* stops, left to right. id = the registered layer; the first stop of a master set is the master itself */
  var SETS = [
    { master: '10', stops: [{ k: 'day' }, { k: 'dusk', id: '09' }, { k: 'night', id: '08' }] },
    { master: '13', stops: [{ k: 'amber' }, { k: 'red', id: '12' }, { k: 'blue', id: '11' }] }
  ];
  var ROOM = { w: 670, h: 377, stops: [{ k: 'green', id: '01' }, { k: 'red', id: '02' }] };

  var T = {
    es: { light: 'Luz', day: 'Día', dusk: 'Ocaso', night: 'Noche', amber: 'Ámbar', red: 'Rojo', blue: 'Azul', green: 'Verde' },
    en: { light: 'Light', day: 'Day', dusk: 'Dusk', night: 'Night', amber: 'Amber', red: 'Red', blue: 'Blue', green: 'Green' }
  };
  function lang() { return (root.lang || 'es').toLowerCase().indexOf('en') === 0 ? 'en' : 'es'; }
  function tr(k) { return T[lang()][k] || T.es[k] || ''; }
  var relabel = [];                       /* functions re-run when <html lang> changes */

  function el(tag, cls) { var n = doc.createElement(tag); if (cls) n.className = cls; return n; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* ------------------------------------------------------------ the control
     opts: stops [{k, thumb}], cut (no in-between values), onChange(p)  — p is 0 … stops-1 */
  function control(opts) {
    var n = opts.stops.length, max = n - 1;
    var box = el('div', 'lx' + (opts.plain ? ' lx--plain' : ''));
    box.style.setProperty('--n', n);
    box.setAttribute('role', 'slider');
    box.setAttribute('aria-orientation', 'horizontal');
    box.setAttribute('aria-valuemin', '0');
    box.setAttribute('aria-valuemax', String(max));
    box.tabIndex = 0;

    var row = el('div', 'lx-stops'), stops = [];
    opts.stops.forEach(function (s) {
      var stop = el('span', 'lx-stop');
      if (s.thumb) {
        var sw = el('span', 'lx-sw'), im = doc.createElement('img');
        im.alt = ''; im.decoding = 'async'; im.draggable = false;
        if (!STILL) im.loading = 'lazy';
        im.width = 240; im.height = 135;
        im.src = s.thumb;
        sw.appendChild(im); stop.appendChild(sw);
      }
      var name = el('span', 'lx-name');
      stop.appendChild(name);
      row.appendChild(stop);
      stops.push({ node: stop, name: name, k: s.k });
    });
    box.appendChild(row);
    var mark = el('span', 'lx-mark');
    mark.setAttribute('aria-hidden', 'true');
    box.appendChild(mark);

    var p = 0, at = 0, goal = 0, raf = 0, scrubTarget = opts.scrubTarget || null;

    function text() {
      stops.forEach(function (s) { s.name.textContent = tr(s.k); });
      box.setAttribute('aria-label', tr('light'));
      box.setAttribute('aria-valuetext', tr(stops[at].k));
    }
    relabel.push(text);

    function paint() {
      raf = 0;
      box.style.setProperty('--p', p.toFixed(4));
      var near = Math.round(p);
      if (near !== at || !stops[at].node.classList.contains('is-on')) {
        stops.forEach(function (s, i) { s.node.classList.toggle('is-on', i === near); });
        at = near;
        box.setAttribute('aria-valuenow', String(at));
        box.setAttribute('aria-valuetext', tr(stops[at].k));
      }
      opts.onChange(p);
    }
    function set(v) {
      v = clamp(v, 0, max);
      if (opts.cut || calm()) v = Math.round(v);
      if (v === p && box.style.getPropertyValue('--p')) return;
      p = v;
      goal = Math.round(v);          /* known at once: several key presses may land inside one frame */
      if (!raf) raf = requestAnimationFrame(paint);
    }
    function scrub(on) {
      box.classList.toggle('lx-scrub', on);
      box.classList.toggle('is-drag', on);
      if (scrubTarget) scrubTarget.classList.toggle('lx-scrub', on);
    }

    /* x on screen -> position on the ruler (stops sit at the centres of their columns) */
    function fromX(x) {
      var r = row.getBoundingClientRect(), a = stops[0].node.getBoundingClientRect(),
        b = stops[max].node.getBoundingClientRect();
      var c0 = a.left + a.width / 2, c1 = b.left + b.width / 2;
      if (!(c1 > c0) || !r.width) return p;
      return clamp((x - c0) / (c1 - c0) * max, 0, max);
    }

    /* pointer: a tap goes to the stop under it; a horizontal drag scrubs and snaps on release.
       touch-action: pan-y (CSS) leaves vertical scrolling to the browser, which then cancels the pointer. */
    var pid = null, x0 = 0, dragging = false;
    function end(e, commit) {
      if (pid === null || (e && e.pointerId !== pid)) return;
      try { box.releasePointerCapture(pid); } catch (err) { /* already released */ }
      pid = null;
      var was = dragging;
      dragging = false;
      scrub(false);
      if (commit && e) set(Math.round(fromX(e.clientX)));
      else if (was) set(Math.round(p));
    }
    box.addEventListener('pointerdown', function (e) {
      if (pid !== null || (e.pointerType === 'mouse' && e.button !== 0)) return;
      pid = e.pointerId; x0 = e.clientX; dragging = false;
      try { box.setPointerCapture(pid); } catch (err) { /* ignore */ }
    });
    box.addEventListener('pointermove', function (e) {
      if (e.pointerId !== pid) return;
      if (!dragging) {
        if (Math.abs(e.clientX - x0) < 6) return;
        dragging = true;
        scrub(true);
      }
      set(fromX(e.clientX));
    }, { passive: true });
    box.addEventListener('pointerup', function (e) { end(e, true); });
    box.addEventListener('pointercancel', function (e) { end(e, false); });
    box.addEventListener('lostpointercapture', function (e) { end(e, false); });
    box.addEventListener('dragstart', function (e) { e.preventDefault(); });

    box.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      var k = e.key, v = null;
      if (k === 'ArrowRight' || k === 'ArrowUp') v = goal + 1;
      else if (k === 'ArrowLeft' || k === 'ArrowDown') v = goal - 1;
      else if (k === 'Home') v = 0;
      else if (k === 'End') v = max;
      else if (k === ' ' || k === 'Enter') v = goal >= max ? 0 : goal + 1;      /* cycles */
      if (v === null) return;
      e.preventDefault();
      scrub(false);
      set(v);
    });

    text();
    set(0);
    return box;
  }

  /* ------------------------------------------------------------ master + two ambiences */
  function buildSet(host, set) {
    var btn = host.querySelector('.plate-btn[data-view="' + set.master + '"]');
    var base = btn && btn.querySelector('img');
    var rowEl = btn && btn.closest('.row');
    var stack = rowEl && rowEl.querySelector('.stack');
    if (!base || !stack || stack.classList.contains('lx-stack') || btn.querySelector('.lx-layers')) return false;

    var layers = el('span', 'lx-layers');
    layers.setAttribute('aria-hidden', 'true');
    var imgs = [];
    set.stops.forEach(function (s) {
      if (!s.id) return;
      var im = doc.createElement('img');
      im.alt = ''; im.decoding = 'async'; im.draggable = false;
      im.width = 1600; im.height = 900;
      /* src is only given when the plate comes near the screen (see below) */
      im.setAttribute('data-srcset', FX + s.id + '-960.webp 960w, ' + FX + s.id + '-1600.webp 1600w');
      im.setAttribute('data-src', FX + s.id + '-960.webp');
      layers.appendChild(im);
      imgs.push(im);
    });

    function load() {
      imgs.forEach(function (im) {
        if (im.src) return;
        im.sizes = base.sizes || '100vw';
        im.srcset = im.getAttribute('data-srcset');
        im.src = im.getAttribute('data-src');
      });
    }

    var ctl = control({
      scrubTarget: layers,
      stops: set.stops.map(function (s) {
        return { k: s.k, thumb: s.id ? FX + s.id + '-240.webp' : 'assets/plates/' + set.master + '-480.webp' };
      }),
      /* stop 0 is the master underneath; layer i covers everything below it as p passes i+1 */
      onChange: function (p) {
        if (p > 0) load();
        for (var i = 0; i < imgs.length; i++) imgs[i].style.opacity = clamp(p - i, 0, 1).toFixed(3);
      }
    });

    btn.classList.add('lx-host');
    btn.appendChild(layers);
    stack.classList.add('lx-stack');
    stack.appendChild(ctl);

    if (STILL || !('IntersectionObserver' in window)) load();
    else {
      var io = new IntersectionObserver(function (es) {
        for (var i = 0; i < es.length; i++) if (es[i].isIntersecting) { load(); io.disconnect(); break; }
      }, { rootMargin: '600px 0px' });
      io.observe(btn);
      ctl.addEventListener('pointerenter', load, { passive: true });
      ctl.addEventListener('focus', load);
    }
    return true;
  }

  /* ------------------------------------------------------------ Tony's room: two small tests, hard cut */
  function buildRoom(host) {
    var a = host.querySelector('.stack--pair img[src*="plates/01-"]');
    var stack = a && a.closest('.stack');
    if (!stack || stack.classList.contains('lx-stack') || !stack.querySelector('img[src*="plates/02-"]')) return false;

    var room = el('div', 'lx-room'), stage = el('div', 'lx-stage');
    stage.setAttribute('role', 'img');
    var imgs = ROOM.stops.map(function (s) {
      var im = doc.createElement('img');
      im.alt = ''; im.decoding = 'async'; im.draggable = false;
      if (!STILL) im.loading = 'lazy';
      im.width = ROOM.w; im.height = ROOM.h;
      im.src = FX + s.id + '-' + ROOM.w + '.webp';
      stage.appendChild(im);
      return im;
    });
    /* the picture keeps the description main.js gave the first test */
    function alt() { stage.setAttribute('aria-label', a.alt || ''); }
    relabel.push(alt); alt();

    room.appendChild(stage);
    room.appendChild(control({
      cut: true, plain: true,
      stops: ROOM.stops.map(function (s) { return { k: s.k }; }),
      onChange: function (p) {
        var on = Math.round(p);
        imgs.forEach(function (im, i) { im.classList.toggle('is-on', i === on); });
      }
    }));
    stack.classList.add('lx-stack');
    stack.appendChild(room);
    return true;
  }

  /* ------------------------------------------------------------ start (main.js builds the galleries first) */
  function build() {
    var host = doc.querySelector('.sec-body[data-section="fondos"]');
    if (!host || !host.querySelector('.plate')) return false;
    SETS.forEach(function (s) { try { buildSet(host, s); } catch (e) { /* that set stays as it was */ } });
    try { buildRoom(host); } catch (e) { /* stays as it was */ }
    return true;
  }

  function start() {
    if (build()) return;
    /* not there yet: wait for main.js, but not for ever */
    var tries = 0, mo = null;
    function again() {
      if (build() || ++tries > 40) { if (mo) mo.disconnect(); return true; }
      return false;
    }
    if ('MutationObserver' in window) {
      var host = doc.querySelector('.sec-body[data-section="fondos"]');
      if (!host) return;
      mo = new MutationObserver(function () { again(); });
      mo.observe(host, { childList: true });
    } else {
      var iv = setInterval(function () { if (again()) clearInterval(iv); }, 150);
    }
  }

  if ('MutationObserver' in window) {
    /* after main.js has re-rendered its own strings for the new language */
    new MutationObserver(function () {
      requestAnimationFrame(function () { relabel.forEach(function (f) { try { f(); } catch (e) { /* ignore */ } }); });
    }).observe(root, { attributes: true, attributeFilter: ['lang'] });
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start);
  else start();
})();
