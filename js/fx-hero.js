/* ==========================================================================
   fx-hero — progressive enhancement for the hero collage (css/fx-hero.css)

   1) Every cut-out can be picked up, dragged like a loose piece of paper and dropped anywhere inside
      the hero. A tiny "ORDENAR / TIDY UP" button appears once something has moved and glides it all home.
      Mouse/pen: drag. Touch: a long press (~half a second, finger still) or a clearly horizontal move;
      vertical swipes scroll, also when the thumb rested on a piece first.
   2) The guitar plays: a tap, a click, or the mouse moving ACROSS its strings makes six drawn strings vibrate
      (transform only) and, if "SONIDO / SOUND" is on, a soft synthesised chord (Karplus-Strong, WebAudio,
      created only after the toggle is pressed; off by default).

   Depends on: .hero > .wrap > .hero-stage > .collage > .co > .sh > img  (and .co-guitar for the strings).
   If that is not there the module does nothing and the page stays as it is.
   ========================================================================== */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement, win = window;

  function init() {
    var hero = doc.querySelector('.hero');
    var stage = hero && hero.querySelector('.hero-stage');
    var collage = stage && stage.querySelector('.collage');
    if (!collage || !win.PointerEvent || !win.requestAnimationFrame) return;

    var pieces = [];
    Array.prototype.forEach.call(collage.querySelectorAll('.co'), function (el) {
      var sh = el.querySelector('.sh'), img = el.querySelector('img');
      if (!sh || !img) return;
      pieces.push({ el: el, sh: sh, img: img, x: 0, y: 0, moved: false, glide: 0, map: null, mapSrc: '', isGuitar: el.classList.contains('co-guitar') });
    });
    if (!pieces.length) return;

    var mqReduce = win.matchMedia ? win.matchMedia('(prefers-reduced-motion: reduce)') : null;
    function calm() { return (mqReduce && mqReduce.matches) || root.classList.contains('still'); }

    /* ------------------------------------------------------------ words */
    var WORDS = { es: { sound: 'Sonido', tidy: 'Ordenar' }, en: { sound: 'Sound', tidy: 'Tidy up' } };
    function words() { return WORDS[(root.lang || 'es').slice(0, 2).toLowerCase()] || WORDS.es; }

    /* ------------------------------------------------------------ controls */
    var ui = doc.createElement('div');
    ui.className = 'fxh-ui';
    var bSound = doc.createElement('button');
    bSound.type = 'button'; bSound.className = 'fxh-btn fxh-sound'; bSound.setAttribute('aria-pressed', 'false');
    var sq = doc.createElement('span'); sq.className = 'fxh-sq'; sq.setAttribute('aria-hidden', 'true');
    var tSound = doc.createElement('span'), lSound = doc.createElement('span');
    lSound.className = 'fxh-l';
    lSound.appendChild(sq); lSound.appendChild(tSound); bSound.appendChild(lSound);
    var bTidy = doc.createElement('button');
    bTidy.type = 'button'; bTidy.className = 'fxh-btn fxh-tidy'; bTidy.hidden = true;
    var tTidy = doc.createElement('span'), lTidy = doc.createElement('span');
    lTidy.className = 'fxh-l';
    lTidy.appendChild(tTidy); bTidy.appendChild(lTidy);
    ui.appendChild(bSound); ui.appendChild(bTidy);
    function label() { var w = words(); tSound.textContent = w.sound; tTidy.textContent = w.tidy; }
    label();
    if (win.MutationObserver) new MutationObserver(label).observe(root, { attributes: true, attributeFilter: ['lang'] });
    stage.appendChild(ui);
    /* the stylesheet is the other half of the effect: without it, leave the page alone */
    if (getComputedStyle(ui).position !== 'absolute') { stage.removeChild(ui); return; }
    root.classList.add('fxh-on');

    var heroVisible = true;
    if (win.IntersectionObserver) {
      new IntersectionObserver(function (en) { heroVisible = en[en.length - 1].isIntersecting; }).observe(hero);
    }

    /* ------------------------------------------------------------ geometry + hit testing */
    function em() { return parseFloat(getComputedStyle(stage).fontSize) || 100; }
    function shown(p) { return p.img.offsetWidth > 4; }

    /* a small alpha map of the cut-out, so only the paper itself can be grabbed */
    function alphaMap(p) {
      var img = p.img, src = img.currentSrc || img.src;
      if (p.mapSrc === src) return p.map;
      if (!img.complete || img.naturalWidth < 8) return null;
      p.mapSrc = src; p.map = null;
      try {
        var w = 96, h = Math.max(4, Math.round(96 * img.naturalHeight / img.naturalWidth));
        var c = doc.createElement('canvas'); c.width = w; c.height = h;
        var g = c.getContext('2d', { willReadFrequently: true });
        g.drawImage(img, 0, 0, w, h);
        var d = g.getImageData(0, 0, w, h).data, a = new Uint8Array(w * h);
        for (var i = 0; i < a.length; i++) a[i] = d[i * 4 + 3];
        p.map = { w: w, h: h, a: a };
      } catch (e) { p.map = null; }
      return p.map;
    }
    /* geometry of the (rotated) image box on screen */
    function geo(p) {
      var r = p.img.getBoundingClientRect(), ang = 0;
      var m = /matrix\(([^)]+)\)/.exec(getComputedStyle(p.img).transform || '');
      if (m) { var v = m[1].split(','); ang = Math.atan2(parseFloat(v[1]), parseFloat(v[0])); }
      return { r: r, cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: p.img.offsetWidth, h: p.img.offsetHeight, cos: Math.cos(ang), sin: Math.sin(ang) };
    }
    /* screen point -> 0..1 coordinates inside the unrotated image */
    function local(g, x, y) {
      var dx = x - g.cx, dy = y - g.cy;
      return { u: (dx * g.cos + dy * g.sin) / g.w + .5, v: (-dx * g.sin + dy * g.cos) / g.h + .5 };
    }
    function hits(p, g, x, y, slop) {
      if (x < g.r.left - slop || x > g.r.right + slop || y < g.r.top - slop || y > g.r.bottom + slop) return false;
      var map = alphaMap(p);
      var pts = slop ? [[0, 0], [slop, 0], [-slop, 0], [0, slop], [0, -slop]] : [[0, 0]];
      for (var i = 0; i < pts.length; i++) {
        var l = local(g, x + pts[i][0], y + pts[i][1]);
        if (l.u < 0 || l.u > 1 || l.v < 0 || l.v > 1) continue;
        if (!map) return true;
        if (map.a[Math.min(map.h - 1, (l.v * map.h) | 0) * map.w + Math.min(map.w - 1, (l.u * map.w) | 0)] > 48) return true;
      }
      return false;
    }
    /* paint order: css z-index, then order in the collage; pieces picked up later go on top */
    var order = pieces.slice().sort(function (a, b) {
      return (parseInt(getComputedStyle(a.el).zIndex, 10) || 0) - (parseInt(getComputedStyle(b.el).zIndex, 10) || 0);
    });
    var order0 = order.slice();
    function pieceAt(x, y, slop) {
      for (var i = order.length - 1; i >= 0; i--) {
        var p = order[i];
        if (!shown(p)) continue;
        if (hits(p, geo(p), x, y, slop || 0)) return p;
      }
      return null;
    }
    function raise(p) {
      order.splice(order.indexOf(p), 1); order.push(p);
      order.forEach(function (q, i) { if (q.z || q === p) { q.z = true; q.el.style.zIndex = String(10 + i); } });
    }
    function place(p) { p.el.style.transform = (p.x || p.y) ? 'translate(' + p.x.toFixed(4) + 'em,' + p.y.toFixed(4) + 'em)' : ''; }

    /* ------------------------------------------------------------ pick up / drop */
    var HOLD = 500, TRAVEL = 4;      /* long press (ms); least travel (px) that counts as having moved a piece */
    var act = null;      /* { p, id, touch, sx, sy, ox, oy, dragging, timer, lim, e } */
    var raf = 0;

    function endGlide(p) {
      if (!p.glide) return;
      clearTimeout(p.glide); p.glide = 0;
      p.el.classList.remove('fxh-glide'); p.el.style.transitionDelay = '';
    }
    function beginDrag() {
      var a = act, p = a.p, e = em();
      if (p.glide) {             /* caught in mid-flight: take it from where it is right now */
        var m = /matrix\(([^)]+)\)/.exec(getComputedStyle(p.el).transform || '');
        if (m) { var v = m[1].split(','); p.x = parseFloat(v[4]) / e; p.y = parseFloat(v[5]) / e; }
        endGlide(p); place(p);
      }
      var H = hero.getBoundingClientRect(), R = p.img.getBoundingClientRect(), pad = 4;
      a.e = e; a.ox = p.x; a.oy = p.y; a.bx = a.lx; a.by = a.ly; a.far = 0;
      /* how far the piece may travel from here and still lie inside the hero */
      a.lim = {
        x0: Math.min(0, H.left + pad - R.left), x1: Math.max(0, H.right - pad - R.right),
        y0: Math.min(0, H.top + pad - R.top), y1: Math.max(0, H.bottom - pad - R.bottom)
      };
      /* (only a piece lying against the top or bottom edge needs that look at the first few px) */
      if (a.held) a.sure = -a.lim.y0 >= 6 && a.lim.y1 >= 6;
      a.dragging = true;
      raise(p);
      p.el.style.setProperty('--fxh-tilt', (a.lx < R.left + R.width / 2 ? 1.6 : -1.6) + 'deg');
      p.el.classList.add('fxh-held');
      root.classList.add('fxh-drag');
      try { stage.setPointerCapture(a.id); } catch (err) { /* ignore */ }
    }
    function moveDrag() {
      raf = 0;
      var a = act; if (!a || !a.dragging) return;
      var dx = Math.max(a.lim.x0, Math.min(a.lim.x1, a.lx - a.bx));
      var dy = Math.max(a.lim.y0, Math.min(a.lim.y1, a.ly - a.by));
      a.far = Math.max(a.far, Math.abs(dx) + Math.abs(dy));
      a.p.x = a.ox + dx / a.e; a.p.y = a.oy + dy / a.e;
      place(a.p);
    }
    function onMove(ev) {
      var a = act; if (!a || ev.pointerId !== a.id) return;
      a.lx = ev.clientX; a.ly = ev.clientY;
      var dx = a.lx - a.sx, dy = a.ly - a.sy, ax = Math.abs(dx), ay = Math.abs(dy);
      if (!a.dragging) {
        if (a.touch) {
          if (ax > 10 && ax > ay * 1.5) beginDrag();                /* clearly sideways: it is a drag */
          else if (ay > 8 || ax > 14) { finish(false); return; }    /* a scroll: let it go (and no long press) */
        } else if (ax + ay > 4) beginDrag();
      } else if (a.held && !a.sure) {
        /* picked up by a long press: the first few px decide. Mostly vertical AND the piece cannot go that
           way (it lies against the hero's edge) = the thumb wants to scroll: put it down, the page moves */
        var mx = a.lx - a.bx, my = a.ly - a.by;
        if (Math.abs(mx) + Math.abs(my) > 6) {
          var free = my < 0 ? -a.lim.y0 : a.lim.y1;
          if (Math.abs(my) > Math.abs(mx) * 1.2 && free < 6) { finish(false); return; }
          a.sure = true;
        }
      }
      if (a.dragging && !raf) raf = requestAnimationFrame(moveDrag);
    }
    function finish(tap) {
      var a = act; if (!a) return;
      act = null;
      clearTimeout(a.timer);
      win.removeEventListener('pointermove', onMove);
      win.removeEventListener('pointerup', onUp);
      win.removeEventListener('pointercancel', onCancel);
      if (raf) { cancelAnimationFrame(raf); act = a; moveDrag(); act = null; }   /* apply the last move now */
      if (a.dragging) {
        var p = a.p;
        p.el.classList.remove('fxh-held');
        root.classList.remove('fxh-drag');
        try { stage.releasePointerCapture(a.id); } catch (err) { /* ignore */ }
        /* a piece only counts as moved if it really travelled: a press or a scroll never leaves "Ordenar" behind */
        /* (tap is false when the browser took the gesture back, e.g. to scroll: the piece returns to where it was) */
        if (tap && a.far >= TRAVEL) p.moved = true;
        else { p.x = a.ox; p.y = a.oy; place(p); if (!p.moved) settleHome(p); }
        syncTidy();
      } else if (tap && a.p.isGuitar) strum(1, true);
    }
    function onUp(ev) { if (act && ev.pointerId === act.id) finish(true); }
    function onCancel(ev) { if (act && ev.pointerId === act.id) finish(false); }

    hero.addEventListener('pointerdown', function (ev) {
      if (act || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
      if (ev.target && ev.target.closest && ev.target.closest('.fxh-ui')) return;
      var touch = ev.pointerType === 'touch';
      var p = pieceAt(ev.clientX, ev.clientY, touch ? 9 : 0);
      if (!p) return;
      act = { p: p, id: ev.pointerId, touch: touch, sx: ev.clientX, sy: ev.clientY, lx: ev.clientX, ly: ev.clientY, dragging: false, timer: 0 };
      if (touch) act.timer = setTimeout(function () { if (act && !act.dragging) { act.held = true; beginDrag(); } }, HOLD);
      win.addEventListener('pointermove', onMove, { passive: true });
      win.addEventListener('pointerup', onUp, { passive: true });
      win.addEventListener('pointercancel', onCancel, { passive: true });
    }, { passive: true });

    /* once a piece is in the hand the page must not scroll under the finger (this is the one listener that
       cannot be passive; it does nothing at all unless a piece is being dragged by touch) */
    hero.addEventListener('touchmove', function (ev) {
      if (act && act.dragging && act.touch && (!act.held || act.sure) && ev.cancelable) ev.preventDefault();
    }, { passive: false });
    /* no text selection / image drag / long-press menu when the press lands on a piece */
    hero.addEventListener('mousedown', function (ev) {
      if (ev.button === 0 && act && !(ev.target && ev.target.closest && ev.target.closest('.fxh-ui'))) ev.preventDefault();
    });
    hero.addEventListener('contextmenu', function (ev) { if (act && act.touch) ev.preventDefault(); });
    hero.addEventListener('dragstart', function (ev) { ev.preventDefault(); });

    /* ------------------------------------------------------------ tidy up */
    function syncTidy() {
      var any = pieces.some(function (p) { return p.moved; });
      if (!any && doc.activeElement === bTidy) bSound.focus();
      bTidy.hidden = !any;
    }
    function settleHome(p) {
      endGlide(p);
      p.el.style.transform = ''; p.el.style.zIndex = ''; p.z = false;
    }
    bTidy.addEventListener('click', function () {
      if (act) return;
      var still = calm(), n = 0;
      pieces.forEach(function (p) {
        if (!p.moved) return;
        p.moved = false; p.x = 0; p.y = 0;
        endGlide(p);
        if (still || !shown(p)) { settleHome(p); return; }
        var delay = n++ * 55;
        p.el.classList.add('fxh-glide');
        p.el.style.transitionDelay = delay + 'ms';
        p.el.style.transform = 'translate(0em,0em)';
        p.glide = setTimeout(function () { p.glide = 0; settleHome(p); p.el.classList.remove('fxh-glide'); p.el.style.transitionDelay = ''; }, delay + 700);
      });
      /* back to the stylesheet's own paint order (gliding pieces stay on top until they land) */
      order = order0.slice();
      pieces.forEach(function (p) { if (!p.glide && p.z) { p.el.style.zIndex = ''; p.z = false; } });
      syncTidy();
    });

    /* after a resize the pieces keep their place in em; pull back any that now lies outside the hero */
    var rz = 0;
    win.addEventListener('resize', function () {
      if (rz) return;
      rz = requestAnimationFrame(function () {
        rz = 0;
        if (act) return;
        var H = hero.getBoundingClientRect(), e = em();
        pieces.forEach(function (p) {
          if (!p.moved || p.glide || !shown(p)) return;
          var R = p.img.getBoundingClientRect(), dx = 0, dy = 0;
          if (R.right > H.right) dx = H.right - R.right;
          if (R.left + dx < H.left) dx = H.left - R.left;
          if (R.bottom > H.bottom) dy = H.bottom - R.bottom;
          if (R.top + dy < H.top) dy = H.top - R.top;
          if (dx || dy) { p.x += dx / e; p.y += dy / e; place(p); }
        });
      });
    }, { passive: true });

    /* ------------------------------------------------------------ the guitar */
    var guitar = null;
    pieces.forEach(function (p) { if (p.isGuitar) guitar = p; });

    /* the six strings in the cut-out's own pixel space (1615 x 603): bridge end -> nut end, low string first */
    var GW = 1615, GH = 603;
    var STR = [
      [421, 189, 1362, 118], [422, 204, 1363, 127], [423, 219, 1364, 136],
      [424, 234, 1365, 145], [425, 249, 1366, 153.5], [426, 264, 1367, 162]
    ];
    var svg = null, strings = [], sraf = 0, sOff = 0;
    if (guitar) {
      try {
        var NS = 'http://www.w3.org/2000/svg';
        svg = doc.createElementNS(NS, 'svg');
        svg.setAttribute('class', 'fxh-strings');
        svg.setAttribute('viewBox', '0 0 ' + GW + ' ' + GH);
        svg.setAttribute('preserveAspectRatio', 'none');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('focusable', 'false');
        STR.forEach(function (s, i) {
          var dx = s[2] - s[0], dy = s[3] - s[1], len = Math.sqrt(dx * dx + dy * dy);
          var g = doc.createElementNS(NS, 'g');
          g.setAttribute('transform', 'translate(' + s[0] + ' ' + s[1] + ') rotate(' + (Math.atan2(dy, dx) * 180 / Math.PI).toFixed(3) + ')');
          /* a shallow arc whose crest is 1 unit high: scaling it in y makes the string swing, ends fixed */
          var d = 'M0 0Q' + (len / 2).toFixed(1) + ' 2 ' + len.toFixed(1) + ' 0';
          var a = doc.createElementNS(NS, 'path'), b = doc.createElementNS(NS, 'path');
          b.setAttribute('class', 'b');
          a.setAttribute('d', d); b.setAttribute('d', d);
          a.setAttribute('transform', 'scale(1 0)'); b.setAttribute('transform', 'scale(1 0)');
          g.appendChild(b); g.appendChild(a);
          svg.appendChild(g);
          strings.push({ a: a, b: b, t0: 0, amp: 0, w: (11 + i * 1.3) * 2 * Math.PI / 1000, tau: 330 - i * 28 });
        });
        guitar.sh.appendChild(svg);
      } catch (e) { svg = null; strings = []; }
    }
    function setStr(s, k) {
      s.a.setAttribute('transform', 'scale(1 ' + k.toFixed(2) + ')');
      s.b.setAttribute('transform', 'scale(1 ' + (-k * .85).toFixed(2) + ')');
    }
    var S_DUR = 950;
    function sFrame(t) {
      sraf = 0;
      var alive = false;
      for (var i = 0; i < strings.length; i++) {
        var s = strings[i], dt = t - s.t0;
        if (dt < 0) { alive = true; continue; }
        if (dt >= S_DUR) { setStr(s, 0); continue; }
        alive = true;
        setStr(s, s.amp * Math.exp(-dt / s.tau) * Math.sin(dt * s.w + 1.2));
      }
      if (alive && heroVisible && !doc.hidden) sraf = requestAnimationFrame(sFrame);
      else { strings.forEach(function (s) { setStr(s, 0); }); svg.classList.remove('is-on'); }
    }
    function shimmer(dir) {
      if (!svg || !shown(guitar)) return;
      var scale = guitar.img.offsetWidth / GW;            /* css px per image px */
      var unit = Math.max(4, Math.min(16, 2.1 / scale));   /* ~2 px on screen at the crest */
      svg.classList.toggle('is-fine', scale < .2);
      svg.classList.add('is-on');
      clearTimeout(sOff);
      if (calm()) {                                       /* no motion: the strings just show, bowed, and go */
        strings.forEach(function (s, i) { setStr(s, unit * (i % 2 ? -.7 : .7)); });
        sOff = setTimeout(function () { strings.forEach(function (s) { setStr(s, 0); }); svg.classList.remove('is-on'); }, 420);
        return;
      }
      var now = performance.now();
      strings.forEach(function (s, i) {
        var k = dir > 0 ? i : strings.length - 1 - i;
        s.t0 = now + k * 24;
        s.amp = unit * (1.15 - i * .07) * (.85 + Math.random() * .3);
      });
      if (!sraf) sraf = requestAnimationFrame(sFrame);
    }

    /* ------------------------------------------------------------ sound (off until asked for) */
    var soundOn = false, ctx = null, master = null, tone = null, bufs = {}, lastGroup = null, lastChord = -1, hinted = false, lastStrum = 0;
    /* open voicings around G that share their two top notes; midi numbers, low string first (0 = not played) */
    var CHORDS = [
      [43, 47, 50, 55, 62, 67],   /* G      */
      [0, 48, 52, 55, 62, 67],    /* Cadd9  */
      [40, 47, 52, 55, 62, 67],   /* Em7    */
      [43, 50, 55, 57, 62, 67],   /* Gsus2-ish, higher inside */
      [0, 45, 52, 55, 62, 67]     /* A7sus4 */
    ];
    function pluckBuffer(midi) {
      if (bufs[midi]) return bufs[midi];
      var sr = ctx.sampleRate, f = 440 * Math.pow(2, (midi - 69) / 12), dur = 2.6;
      var n = Math.max(2, Math.round(sr / f - .5)), len = Math.floor(sr * dur);
      var buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0), ring = new Float32Array(n);
      var i, prev = 0, r;
      for (i = 0; i < n; i++) { r = Math.random() * 2 - 1; prev = prev * .55 + r * .45; ring[i] = prev; }   /* a soft pick */
      var loss = Math.pow(10, -3 / (f * (4.2 - (midi - 40) * .05)));    /* low strings ring a little longer */
      var p = 0, q, out, fade = Math.floor(sr * .25);
      for (i = 0; i < len; i++) {
        q = p + 1; if (q === n) q = 0;
        out = ring[p];
        ring[p] = (out + ring[q]) * .5 * loss;
        d[i] = i > len - fade ? out * (len - i) / fade : out;
        p = q;
      }
      bufs[midi] = buf;
      return buf;
    }
    function audio() {
      if (ctx) return true;
      var AC = win.AudioContext || win.webkitAudioContext;
      if (!AC) return false;
      try {
        ctx = new AC();
        master = ctx.createGain(); master.gain.value = .2;
        tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 2300; tone.Q.value = .5;
        tone.connect(master); master.connect(ctx.destination);
      } catch (e) { ctx = null; return false; }
      return true;
    }
    function playChord(dir) {
      if (!ctx) return;
      if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) { /* ignore */ } }
      var ci;
      do { ci = Math.random() < .4 ? 0 : (Math.random() * CHORDS.length) | 0; } while (ci === lastChord && Math.random() < .8);
      lastChord = ci;
      var notes = [];
      CHORDS[ci].forEach(function (m, i) { if (m) notes.push({ m: m, i: i }); });
      if (notes.length > 5 && Math.random() < .3) notes.shift();        /* sometimes leave the lowest string out */
      if (dir < 0) notes.reverse();
      var t = ctx.currentTime + .02;
      if (lastGroup) {                                                   /* the hand damps the previous strum */
        try { lastGroup.gain.cancelScheduledValues(t); lastGroup.gain.setValueAtTime(lastGroup.gain.value, t); lastGroup.gain.linearRampToValueAtTime(0, t + .09); } catch (e) { /* ignore */ }
      }
      var group = ctx.createGain(); group.gain.value = 1; group.connect(tone);
      lastGroup = group;
      var step = .016 + Math.random() * .016, left = notes.length;
      notes.forEach(function (nt, k) {
        var src = ctx.createBufferSource(), g = ctx.createGain();
        src.buffer = pluckBuffer(nt.m);
        g.gain.value = (.5 + Math.random() * .22) * (1 - k * .035);
        src.connect(g); g.connect(group);
        src.onended = function () { try { g.disconnect(); if (--left === 0) { group.disconnect(); if (lastGroup === group) lastGroup = null; } } catch (e) { /* ignore */ } };
        src.start(t + k * step + Math.random() * .004);
      });
    }
    function setSound(on) {
      if (on && !audio()) on = false;
      soundOn = on;
      bSound.setAttribute('aria-pressed', on ? 'true' : 'false');
      ui.classList.remove('fxh-hint');
      if (!ctx) return;
      try { if (on) ctx.resume(); else ctx.suspend(); } catch (e) { /* ignore */ }
    }
    bSound.addEventListener('click', function () {
      setSound(!soundOn);
      if (soundOn) { hinted = true; lastStrum = 0; strum(1, true); }    /* answer the press with a chord */
    });
    var hintT = 0;
    function strum(dir, force) {
      var now = performance.now();
      if (!force && now - lastStrum < 260) return;
      if (now - lastStrum < 90) return;
      lastStrum = now;
      shimmer(dir);
      if (soundOn) playChord(dir);
      else if (!hinted) {
        hinted = true;
        ui.classList.add('fxh-hint');
        clearTimeout(hintT);
        hintT = setTimeout(function () { ui.classList.remove('fxh-hint'); }, 2600);
      }
    }

    /* ------------------------------------------------------------ mouse hover: cursor + strumming across the strings */
    var hraf = 0, hx = 0, hy = 0, over = null, side = 0;
    function hover() {
      hraf = 0;
      if (act) return;
      var p = pieceAt(hx, hy, 0);
      if (p !== over) {
        root.classList.toggle('fxh-over', !!p);       /* entering the guitar does nothing: only crossing its strings plays */
        over = p;
      }
      if (!guitar || !shown(guitar) || (p && p !== guitar)) { side = 0; return; }
      /* which side of the strings is the pointer on? a change of side over the strings is a strum */
      var l = local(geo(guitar), hx, hy), u = l.u * GW, v = l.v * GH;
      if (u < STR[0][0] || u > STR[0][2]) { side = 0; return; }
      var k = (u - STR[0][0]) / (STR[0][2] - STR[0][0]);
      var top = STR[0][1] + (STR[0][3] - STR[0][1]) * k, bot = STR[5][1] + (STR[5][3] - STR[5][1]) * k, mid = (top + bot) / 2;
      if (Math.abs(v - mid) > 130) { side = 0; return; }
      var s = v < mid ? -1 : 1;
      if (side && s !== side) strum(s, false);
      side = s;
    }
    hero.addEventListener('pointermove', function (ev) {
      if (ev.pointerType !== 'mouse' || act) return;
      hx = ev.clientX; hy = ev.clientY;
      if (!hraf) hraf = requestAnimationFrame(hover);
    }, { passive: true });
    hero.addEventListener('pointerleave', function () { over = null; side = 0; root.classList.remove('fxh-over'); }, { passive: true });
  }

  function start() { try { init(); } catch (e) { /* the page stays as it is */ } }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start);
  else start();
})();
