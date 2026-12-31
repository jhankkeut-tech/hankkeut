/* HANKKEUT · 2027 — 3D Hero stage (한끗 hugging K-TAPAS cutout)
   Classic script (no modules, no WebGL):
   - smooth floating breath motion (CSS) + pointer/touch 3D tilt & parallax (rAF lerp)
   - cursor-following sunlit glint + automatic sheen sweep (masked to the cutout)
   - shadow shift, spring bounce, glow flash and a floating petal burst on activate
   - live drifting petals in two depth layers (behind / in front of the hero)
   Exposes window.HankkeutHero.start({ stage, gap, onActivate, onReady }) -> { activate, pulse } */
(function () {
  'use strict';

  var TILT_Y = 10.5;      // deg at full horizontal tilt
  var TILT_X = 7.5;       // deg at full vertical tilt
  var SMOOTH_K = 7.6;     // smoothing rate (1/s) — time based, so it feels the same at any frame rate
  var PETAL_KINDS = ['pink', 'pink', 'white', 'cream', 'white', 'pink'];

  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function reduced() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function mobileMQ() {
    return window.matchMedia ? window.matchMedia('(max-width: 900px)') : { matches: false };
  }

  function makePetalShape(kind, w, h) {
    var shape = document.createElement('i');
    shape.className = 'petal-shape petal-shape--' + kind;
    shape.style.setProperty('--w', w.toFixed(1) + 'px');
    shape.style.setProperty('--h', h.toFixed(1) + 'px');
    return shape;
  }

  function start(opts) {
    opts = opts || {};
    var stage = opts.stage || document.getElementById('heroStage');
    var gap = opts.gap || document.getElementById('stageGap');
    var hero = document.getElementById('hero');
    if (!stage || !hero) return null;

    var pop = document.getElementById('heroPop');
    var tilt = document.getElementById('heroTilt');
    var glow = document.getElementById('heroGlow');
    var glint = document.getElementById('heroGlint');
    var glintDot = document.getElementById('heroGlintDot');
    var shadow = document.getElementById('heroShadow');
    var img = document.getElementById('heroImg');
    var layerBack = document.getElementById('petalsBack');
    var layerFront = document.getElementById('petalsFront');

    var target = { x: 0, y: 0 };
    var cur = { x: 0, y: 0 };
    var pointerOn = false;
    var pointerIdleAt = 0;
    var raf = 0;
    var t0 = performance.now();
    var lastNow = 0;
    var rebuildTimer = 0;
    var mq = mobileMQ();
    var heroW = 0, heroH = 0;
    function cacheSize() {
      var r = hero.getBoundingClientRect();
      heroW = r.width; heroH = r.height;
    }

    // ---- Layout: hero lives fixed-left on desktop, inside #stageGap on mobile ----
    function placeStage() {
      var mobile = mq.matches;
      if (mobile) {
        if (gap && stage.parentNode !== gap) gap.appendChild(stage);
      } else if (stage.parentNode !== document.body) {
        document.body.insertBefore(stage, document.querySelector('.topbar') || document.body.firstChild);
      }
    }
    function onMqChange() { placeStage(); scheduleRebuild(); }
    if (mq.addEventListener) mq.addEventListener('change', onMqChange);
    else if (mq.addListener) mq.addListener(onMqChange);

    // ---- Ambient drifting petals (two depth layers) ----
    function addAmbientPetals(layer, count, depth) {
      if (!layer) return;
      var rect = stage.getBoundingClientRect();
      if (rect.width < 20 || rect.height < 20) return;
      var frag = document.createDocumentFragment();
      for (var i = 0; i < count; i++) {
        var petal = document.createElement('span');
        petal.className = 'petal petal--amb';
        petal.setAttribute('aria-hidden', 'true');
        var w = depth === 'front' ? rand(10, 19) : rand(8, 14);
        var h = w * rand(1.32, 1.6);
        var dur = depth === 'front' ? rand(9, 16) : rand(13, 21);
        var r0 = rand(-50, 50);
        var r1 = r0 + rand(-280, 280);
        var dx = rand(-rect.width * 0.16, rect.width * 0.16);
        var sway = rand(-rect.width * 0.07, rect.width * 0.07);
        petal.style.left = rand(-10, Math.max(0, rect.width - w)) + 'px';
        petal.style.top = (-70 - h) + 'px';
        petal.style.setProperty('--r0', r0.toFixed(1) + 'deg');
        petal.style.setProperty('--rm', ((r0 + r1) / 2 + sway * 0.2).toFixed(1) + 'deg');
        petal.style.setProperty('--r1', r1.toFixed(1) + 'deg');
        petal.style.setProperty('--mx', (dx * 0.5 + sway).toFixed(1) + 'px');
        petal.style.setProperty('--my', ((rect.height + h) * 0.5).toFixed(1) + 'px');
        petal.style.setProperty('--dx', dx.toFixed(1) + 'px');
        petal.style.setProperty('--dy', (rect.height + h + 110).toFixed(1) + 'px');
        petal.style.setProperty('--o', rand(0.62, 0.95).toFixed(2));
        petal.style.animationDuration = dur.toFixed(2) + 's';
        petal.style.animationDelay = (-rand(0, dur)).toFixed(2) + 's';
        var shape = makePetalShape(pick(PETAL_KINDS), w, h);
        shape.style.setProperty('--fd', rand(1.8, 3.4).toFixed(2) + 's');
        shape.style.setProperty('--fdel', (-rand(0, 2)).toFixed(2) + 's');
        petal.appendChild(shape);
        frag.appendChild(petal);
      }
      layer.appendChild(frag);
    }

    function buildAmbient() {
      if (!layerBack || !layerFront) return;
      cacheSize();
      layerBack.innerHTML = '';
      layerFront.innerHTML = '';
      if (reduced()) return;
      var mobile = mq.matches;
      addAmbientPetals(layerBack, mobile ? 5 : 8, 'back');
      addAmbientPetals(layerFront, mobile ? 7 : 11, 'front');
    }
    function scheduleRebuild() {
      window.clearTimeout(rebuildTimer);
      rebuildTimer = window.setTimeout(function () { buildAmbient(); kick(); }, 160);
    }

    // ---- Burst petals ----
    function burst(count, originX, originY, strength) {
      if (!layerFront) return;
      strength = strength || 1;
      var rect = stage.getBoundingClientRect();
      var reach = clamp(Math.min(rect.width, rect.height) * 0.42, 70, 230) * strength;
      for (var i = 0; i < count; i++) {
        var p = document.createElement('span');
        p.className = 'petal petal--burst';
        p.setAttribute('aria-hidden', 'true');
        var ang = rand(-Math.PI * 0.96, -Math.PI * 0.04);
        var dist = reach * rand(0.35, 1);
        var bx = Math.cos(ang) * dist;
        var by = Math.sin(ang) * dist;
        var w = rand(11, 20);
        var h = w * rand(1.35, 1.6);
        p.style.left = (originX + rand(-10, 10)) + 'px';
        p.style.top = (originY + rand(-8, 8)) + 'px';
        p.style.setProperty('--bx', bx.toFixed(1) + 'px');
        p.style.setProperty('--by', by.toFixed(1) + 'px');
        p.style.setProperty('--bx2', (bx * 1.18).toFixed(1) + 'px');
        p.style.setProperty('--by2', (by + rand(46, 110)).toFixed(0) + 'px');
        p.style.setProperty('--br', rand(-420, 420).toFixed(0) + 'deg');
        p.style.setProperty('--sd', rand(0.92, 1.35).toFixed(2) + 's');
        p.style.setProperty('--sdl', rand(0, 0.07).toFixed(2) + 's');
        p.appendChild(makePetalShape(pick(PETAL_KINDS), w, h));
        (function (node) {
          var kill = function () { if (node.parentNode) node.parentNode.removeChild(node); };
          node.addEventListener('animationend', kill, { once: true });
          window.setTimeout(kill, 2400);
        })(p);
        layerFront.appendChild(p);
      }
    }

    function heroOriginInStage(evt) {
      var sr = stage.getBoundingClientRect();
      if (evt && typeof evt.clientX === 'number' && evt.clientX !== 0) {
        return { x: evt.clientX - sr.left, y: evt.clientY - sr.top };
      }
      var hr = hero.getBoundingClientRect();
      return { x: hr.left + hr.width / 2 - sr.left, y: hr.top + hr.height * 0.55 - sr.top };
    }

    // ---- Spring bounce + glow flash ----
    function bounce(strength) {
      strength = strength || 1;
      if (reduced()) return;
      if (pop && pop.animate) {
        try {
          pop.animate([
            { transform: 'scale(1, 1) translateY(0px)' },
            { transform: 'scale(' + (1 + 0.045 * strength).toFixed(4) + ', ' + (1 + 0.08 * strength).toFixed(4) + ') translateY(' + (-11 * strength).toFixed(1) + 'px)', offset: 0.22 },
            { transform: 'scale(' + (1 - 0.035 * strength).toFixed(4) + ', ' + (1 - 0.05 * strength).toFixed(4) + ') translateY(3px)', offset: 0.5 },
            { transform: 'scale(' + (1 + 0.012 * strength).toFixed(4) + ', ' + (1 + 0.022 * strength).toFixed(4) + ') translateY(-3px)', offset: 0.74 },
            { transform: 'scale(1, 1) translateY(0px)' }
          ], { duration: 680, easing: 'cubic-bezier(.3,.9,.3,1)' });
        } catch (e) { /* ignore */ }
      }
      if (glow && glow.animate) {
        try {
          glow.animate([
            { opacity: 0.7, transform: 'translate(-50%, -50%) scale(1)' },
            { opacity: 1, transform: 'translate(-50%, -50%) scale(' + (1.06 + 0.05 * strength).toFixed(3) + ')', offset: 0.28 },
            { opacity: 0.72, transform: 'translate(-50%, -50%) scale(1)' }
          ], { duration: 760, easing: 'ease-out' });
        } catch (e) { /* ignore */ }
      }
    }

    // ---- Pointer / touch tilt ----
    function setFromClient(clientX, clientY, active) {
      var r = hero.getBoundingClientRect();
      if (r.width < 10) return;
      var cx = r.left + r.width / 2;
      var cy = r.top + r.height * 0.5;
      target.x = clamp((clientX - cx) / (r.width * 0.62), -1, 1);
      target.y = clamp((clientY - cy) / (r.height * 0.66), -1, 1);
      pointerOn = !!active;
      pointerIdleAt = performance.now();
    }

    function onPointerMove(e) {
      var sr = stage.getBoundingClientRect();
      var pad = 36;
      var inside = e.clientX >= sr.left - pad && e.clientX <= sr.right + pad &&
                   e.clientY >= sr.top - pad && e.clientY <= sr.bottom + pad;
      if (inside) {
        setFromClient(e.clientX, e.clientY, true);
        stage.classList.add('is-hover');
      } else {
        target.x = 0; target.y = 0; pointerOn = false;
        stage.classList.remove('is-hover');
      }
    }
    function onPointerLeave() {
      target.x = 0; target.y = 0; pointerOn = false;
      stage.classList.remove('is-hover');
    }

    function apply() {
      var x = cur.x, y = cur.y;
      if (tilt) {
        tilt.style.transform =
          'perspective(1300px) rotateY(' + (x * TILT_Y).toFixed(2) + 'deg) rotateX(' + (-y * TILT_X).toFixed(2) + 'deg) ' +
          'translate3d(' + (-x * 10).toFixed(1) + 'px, ' + (-y * 7).toFixed(1) + 'px, 0)';
      }
      if (glintDot) {
        if (!heroW) cacheSize();
        var gx = (x * 0.5 + 0.5) * heroW * 0.34;
        var gy = (y * 0.5 + 0.5) * heroH * 0.1 - heroH * 0.1;
        glintDot.style.transform = 'translate3d(' + gx.toFixed(1) + 'px, ' + gy.toFixed(1) + 'px, 0)';
      }
      if (shadow) {
        shadow.style.transform = 'translate(' + (x * 30).toFixed(1) + 'px, ' + (5 + y * 9).toFixed(1) + 'px) ' +
          'scaleX(' + (1 - Math.abs(x) * 0.07).toFixed(3) + ')';
        shadow.style.opacity = (0.5 - y * 0.06).toFixed(3);
      }
      if (layerBack) layerBack.style.transform = 'translate3d(' + (-x * 7).toFixed(1) + 'px, ' + (-y * 5).toFixed(1) + 'px, 0)';
      if (layerFront) layerFront.style.transform = 'translate3d(' + (x * 13).toFixed(1) + 'px, ' + (y * 9).toFixed(1) + 'px, 0)';
    }

    function frame(now) {
      var dt = lastNow ? Math.min(0.12, (now - lastNow) / 1000) : 0.016;
      lastNow = now;
      var reducedNow = reduced();
      var tx = target.x, ty = target.y;
      // After a touch, drift back to rest
      if (!pointerOn && pointerIdleAt && now - pointerIdleAt > 1400) {
        tx = 0; ty = 0;
      }
      if (!pointerOn && !reducedNow) {
        // gentle autonomous sway so the hero always feels alive
        var t = (now - t0) / 1000;
        tx += Math.sin(t * 0.52) * 0.24;
        ty += Math.sin(t * 0.38 + 1.2) * 0.16;
      }
      if (reducedNow) { tx = target.x * 0.35; ty = target.y * 0.35; }
      var k = 1 - Math.exp(-dt * SMOOTH_K);
      cur.x += (tx - cur.x) * k;
      cur.y += (ty - cur.y) * k;
      apply();
      raf = window.requestAnimationFrame(frame);
    }
    function kick() { /* nothing extra: rAF loop is always on */ }

    // ---- Public hero actions ----
    function activate() {
      var reducedNow = reduced();
      bounce(1);
      if (!reducedNow) {
        var o = heroOriginInStage();
        burst(16, o.x, o.y, 1);
      }
    }
    function pulse() {
      var reducedNow = reduced();
      bounce(0.65);
      if (!reducedNow) {
        var o = heroOriginInStage();
        burst(6, o.x, o.y, 0.65);
      }
    }

    // ---- Wiring ----
    hero.addEventListener('click', function () {
      // app.heroActivate() -> toast with the selected card's link; it calls
      // sceneApi.activate() back into here, which runs the bounce, glow flash and petal burst.
      if (typeof opts.onActivate === 'function') opts.onActivate();
    });
    hero.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        hero.click();
      }
    });
    hero.addEventListener('pointerdown', function (e) {
      setFromClient(e.clientX, e.clientY, true);
      pointerIdleAt = 0;
    });
    hero.addEventListener('pointerup', function () { pointerOn = false; pointerIdleAt = performance.now(); });
    hero.addEventListener('pointercancel', function () { pointerOn = false; pointerIdleAt = performance.now(); });

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('blur', onPointerLeave);
    window.addEventListener('resize', scheduleRebuild);

    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () { scheduleRebuild(); });
      ro.observe(stage);
    }

    placeStage();
    buildAmbient();
    apply();
    raf = window.requestAnimationFrame(frame);

    // ready signal for the loader
    var readySent = false;
    function ready() {
      if (readySent) return;
      readySent = true;
      if (typeof opts.onReady === 'function') opts.onReady();
    }
    if (img) {
      if (img.complete && img.naturalWidth) ready();
      else {
        img.addEventListener('load', ready, { once: true });
        img.addEventListener('error', ready, { once: true });
      }
      if (img.decode) {
        try { img.decode().then(ready).catch(function () {}); } catch (e) { /* ignore */ }
      }
    } else {
      ready();
    }
    window.setTimeout(ready, 1800);

    return { activate: activate, pulse: pulse, refresh: scheduleRebuild };
  }

  window.HankkeutHero = { start: start };
})();
