/* fx-walker — a companion that follows you down the page.
   The cat cut-out of the hero collage reappears at the bottom-left once the hero has scrolled away and
   hops along the bottom edge while the page scrolls: left edge = start of the work, right edge = end of
   the galleries. The Info sheet then slides over it (css gives .info a higher layer), and the cat is
   found lying on the hairline of the Info block, beside the cards (.fxw-home, a static cut-out).
   Independent progressive enhancement: needs css/fx-walker.css; if anything is missing it does nothing. */
(function () {
  'use strict';
  var win = window, doc = document, root = doc.documentElement;
  if (!win.requestAnimationFrame || !doc.querySelector || !root.classList) return;

  var SRC = 'assets/cutouts/cat-rim-700.webp';      /* 272 x 172: enough for 3x screens at this size */
  var RATIO = 272 / 172;
  var TXT = { es: 'Volver arriba', en: 'Back to top' };

  function cat(cls) {
    var im = doc.createElement('img');
    im.className = cls; im.alt = ''; im.decoding = 'async'; im.draggable = false;
    im.width = 272; im.height = 172;
    return im;
  }

  function init() {
    var hero = doc.querySelector('.hero'), info = doc.getElementById('info');
    if (!hero || !info || !doc.body || doc.querySelector('.fxw')) return;
    var nav = doc.getElementById('nav');
    var infoCut = info.querySelector('.info-cut'), infoUno = info.querySelector('.fc-uno');

    var mqReduce = win.matchMedia ? win.matchMedia('(prefers-reduced-motion: reduce)') : null;
    function calm() { return (mqReduce && mqReduce.matches) || root.classList.contains('still'); }

    /* ---- DOM: .fxw > .fxw-x (travel) > .fxw-s (rise / sink) > button.fxw-b > .fxw-hop (arc) > img (facing) */
    var box = doc.createElement('div'); box.className = 'fxw';
    var mover = doc.createElement('div'); mover.className = 'fxw-x';
    var sink = doc.createElement('span'); sink.className = 'fxw-s';
    var btn = doc.createElement('button'); btn.type = 'button'; btn.className = 'fxw-b'; btn.tabIndex = -1;
    var hop = doc.createElement('span'); hop.className = 'fxw-hop';
    var img = cat('fxw-img');
    hop.appendChild(img); btn.appendChild(hop); sink.appendChild(btn); mover.appendChild(sink); box.appendChild(mover);
    /* the same cat, glued for good beside the cards of the Info block */
    var home = doc.createElement('span'); home.className = 'fxw-home'; home.setAttribute('aria-hidden', 'true');
    var homeImg = cat('fxw-home-img'); home.appendChild(homeImg);

    function label() {
      var l = (root.lang || 'es').slice(0, 2).toLowerCase();
      btn.setAttribute('aria-label', TXT[l] || TXT.es);
    }
    label();
    if (win.MutationObserver) new MutationObserver(label).observe(root, { attributes: true, attributeFilter: ['lang'] });

    /* ---- state */
    var ready = false, shown = false, raf = 0, last = 0;
    var W = 0, H = 0, catW = 0, catH = 0;
    var y0 = 0, y1 = 1, yHide = 1e9, xL = 0, xR = 0;
    var x = 0, xt = 0, dir = 1, face = 1;
    var hopping = false, hopT = 0, hopH = 0, land = 0, poke = false;
    var sx = -1, sh = '', sf = 2;

    function scrollY() { return win.pageYOffset || root.scrollTop || 0; }

    function measure() {
      if (root.classList.contains('viewing')) return;         /* body is pinned while the viewer is open */
      W = root.clientWidth; H = win.innerHeight;
      var sy = scrollY();
      catH = btn.offsetHeight || 56; catW = Math.round(catH * RATIO);
      var navH = nav ? nav.offsetHeight : 0;
      var gut = Math.max(10, Math.min(56, W * 0.04));
      var infoTop = info.getBoundingClientRect().top + sy;
      y0 = Math.max(0, hero.getBoundingClientRect().bottom + sy - navH);      /* the hero is gone */
      y1 = Math.max(y0 + 1, Math.min(root.scrollHeight - H, infoTop - H));    /* Info reaches the bottom edge */
      yHide = infoTop - H + catH + 48;                                         /* Info has slid over the cat */
      xL = gut;
      xR = Math.max(xL, W - catW - gut);

      /* home: on the hairline under the Info cut-outs, just left of the UNO card */
      var ok = false;
      if (infoCut && infoUno && infoCut.offsetHeight && infoUno.offsetWidth) {
        if (home.parentNode !== infoCut) infoCut.appendChild(home);
        var left = infoUno.offsetLeft - catW - Math.max(8, Math.round(catW * 0.14));
        if (left >= 0) { home.style.left = left + 'px'; ok = true; }
      }
      home.style.display = ok ? '' : 'none';
    }

    function target(sy) {
      var p = (sy - y0) / (y1 - y0); p = p < 0 ? 0 : p > 1 ? 1 : p;
      xt = xL + (xR - xL) * p;
    }

    function show(on) {
      if (on === shown) return;
      shown = on;
      box.classList.toggle('is-on', on);
      btn.tabIndex = on ? 0 : -1;
      if (on) { x = xt; hopping = false; hopT = 0; land = 0; face = dir; }
      else if (doc.activeElement === btn) btn.blur();
    }

    function paint() {
      var rx = Math.round(x * 2) / 2;
      if (rx !== sx) { mover.style.transform = 'translate3d(' + rx + 'px,0,0)'; sx = rx; }
      var up = hopping ? Math.sin(Math.PI * hopT) : 0;
      var rot = hopping ? -dir * 5 * Math.sin(2 * Math.PI * hopT) : 0;       /* nose up on the way up, down on the way down */
      var syc = 1 + 0.06 * up - 0.1 * land, sxc = 1 + (1 - syc) * 0.6;       /* stretch in the air, squash on landing */
      var s = 'translate3d(0,' + (-hopH * up).toFixed(2) + 'px,0) rotate(' + rot.toFixed(2) + 'deg) scale(' + sxc.toFixed(3) + ',' + syc.toFixed(3) + ')';
      if (s !== sh) { hop.style.transform = s; sh = s; }
      /* drawn with the tail on the right: mirrored when travelling right so the tail trails; turning = a paper flip */
      var f = Math.round(-face * 100) / 100;
      if (Math.abs(f) < 0.04) f = 0.04;
      if (f !== sf) { img.style.transform = 'scaleX(' + f + ')'; sf = f; }
    }

    function frame(now) {
      raf = 0;
      if (root.classList.contains('viewing')) return;
      var dt = Math.min(50, now - (last || now)); last = now;
      var sy = scrollY();
      target(sy);
      show(sy >= y0 - 0.5 && sy < yHide);
      if (!shown) { last = 0; return; }

      if (calm()) {                               /* no autonomous motion: just sit at the progress position */
        if (Math.abs(xt - x) > 0.5) dir = xt > x ? 1 : -1;
        x = xt; face = dir; hopping = false; land = 0; poke = false;
        paint(); last = 0; return;
      }

      var d = xt - x, ad = Math.abs(d);
      if (ad > 1.5) dir = d > 0 ? 1 : -1;
      x += d * (1 - Math.exp(-dt / 170));
      if (ad < 0.3) x = xt;

      if (!hopping && (ad > 0.8 || poke)) {
        hopping = true; hopT = 0; poke = false;
        hopH = (catH * 0.17) * Math.max(0.7, Math.min(1.35, 0.7 + ad / 60));
      }
      if (hopping) {
        hopT += dt / 300;
        if (hopT >= 1) { hopping = false; hopT = 0; land = 1; }
      }
      if (land > 0) { land *= Math.exp(-dt / 70); if (land < 0.02) land = 0; }
      face += (dir - face) * (1 - Math.exp(-dt / 60));
      if (Math.abs(dir - face) < 0.02) face = dir;

      paint();
      if (hopping || land > 0 || face !== dir || x !== xt || poke) raf = win.requestAnimationFrame(frame);
      else last = 0;
    }
    function wake() { if (ready && !raf) raf = win.requestAnimationFrame(frame); }
    function relayout() { if (!ready) return; measure(); sx = -1; wake(); }

    /* ---- wiring */
    btn.addEventListener('click', function () {
      var kb = doc.activeElement === btn;
      try { win.scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' }); } catch (e) { win.scrollTo(0, 0); }
      var name = doc.querySelector('.nav-name');
      if (kb && name) { try { name.focus({ preventScroll: true }); } catch (e2) { /* ignore */ } }
    });
    btn.addEventListener('pointerenter', function (e) {         /* a mouse brushing it: one small hop */
      if (e.pointerType === 'mouse' && shown && !calm()) { poke = true; wake(); }
    });

    function start() {
      if (ready) return;
      doc.body.appendChild(box);
      /* the stylesheet is the other half of the effect: without it, leave the page alone */
      if (getComputedStyle(box).position !== 'fixed') { doc.body.removeChild(box); return; }
      ready = true;
      doc.body.classList.add('fxw-live');
      homeImg.src = SRC;
      measure(); target(scrollY()); x = xt;
      win.addEventListener('scroll', wake, { passive: true });
      win.addEventListener('resize', relayout, { passive: true });
      win.addEventListener('orientationchange', relayout, { passive: true });
      win.addEventListener('load', relayout);
      if (win.ResizeObserver) new ResizeObserver(relayout).observe(doc.body);   /* galleries / images growing the page */
      if (win.MutationObserver) new MutationObserver(function () {             /* viewer closed, ?still toggled */
        if (!root.classList.contains('viewing')) relayout();
      }).observe(root, { attributes: true, attributeFilter: ['class'] });
      if (mqReduce) {
        if (mqReduce.addEventListener) mqReduce.addEventListener('change', wake);
        else if (mqReduce.addListener) mqReduce.addListener(wake);
      }
      wake();
    }

    img.addEventListener('load', start);
    img.src = SRC;
    if (img.complete && img.naturalWidth) start();
  }

  function safe() { try { init(); } catch (e) { /* the page stays as it is */ } }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', safe);
  else safe();
})();
