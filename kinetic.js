/* ============================================================
   제이앤한끗 홈 · 2027 kinetic typography (2026-12-31)
   1 Text Reveal · 2 Masking · 3 Infinite Marquee · 4 Scroll-linked Type
   5 Variable Font · 6 Text Scramble · 7 Sticky Type (CSS) · 8 Hover Morphing
   Safety: every hidden state is applied by this script only, after GSAP +
   ScrollTrigger are confirmed. If the CDN fails or JS is off, all copy
   stays visible in its default CSS state.
   ============================================================ */
(function () {
  'use strict';

  var win = window;
  var docEl = document.documentElement;
  var reduce = !!(win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var fine = !!(win.matchMedia && win.matchMedia('(hover: hover) and (pointer: fine)').matches);
  var gsap = win.gsap || null;
  var ST = win.ScrollTrigger || null;
  var hasGSAP = !!(gsap && ST);
  var pending = [];

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function toArray(list) { return Array.prototype.slice.call(list || []); }

  /* ---------- text splitting ---------- */
  // Wrap every word in .k-w and every character in .k-c (keeps <br>).
  function splitWords(root) {
    var nodes = [], walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      var txt = node.nodeValue;
      if (!txt || !txt.replace(/\s/g, '')) return;
      var frag = document.createDocumentFragment();
      txt.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (!part.trim()) { frag.appendChild(document.createTextNode(' ')); return; }
        var w = document.createElement('span');
        w.className = 'k-w';
        for (var i = 0; i < part.length; i++) {
          var ch = part.charAt(i);
          var c = document.createElement('span');
          c.className = 'k-c' + (ch === '×' ? ' k-cx' : '');
          c.textContent = ch;
          w.appendChild(c);
        }
        frag.appendChild(w);
      });
      node.parentNode.replaceChild(frag, node);
    });
  }

  // Wrap every character in .k-c directly (no word wrapper).
  function splitChars(root) {
    var nodes = [], walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      var txt = node.nodeValue;
      if (!txt) return;
      var frag = document.createDocumentFragment();
      for (var i = 0; i < txt.length; i++) {
        var ch = txt.charAt(i);
        if (/\s/.test(ch)) { frag.appendChild(document.createTextNode(ch)); continue; }
        var c = document.createElement('span');
        c.className = 'k-c';
        c.textContent = ch;
        frag.appendChild(c);
      }
      node.parentNode.replaceChild(frag, node);
    });
  }

  /* ---------- watchdog ---------- */
  function armWatchdog() {
    win.setTimeout(function () {
      if (!hasGSAP) return;
      pending.forEach(function (item) {
        try { gsap.set(item.el, { clearProps: 'transform,opacity' }); } catch (e) {}
      });
    }, 6500);
  }

  /* ---------- 3. infinite marquee (rAF · hover slows) ---------- */
  function initMarquee() {
    var wrap = document.querySelector('.k-marquee');
    var track = wrap && wrap.querySelector('.k-marquee-track');
    if (!wrap || !track) return;
    var group = track.firstElementChild;
    if (!group) return;
    if (!track.children[1]) {
      var clone = group.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
    }
    if (reduce) return;

    var x = 0, groupW = 0, speed = 46, target = 46, last = 0, started = false;
    function measure() { groupW = group.getBoundingClientRect().width || 0; }
    function tick(t) {
      if (!started) { started = true; last = t; }
      var dt = Math.min(64, t - last); last = t;
      if (!groupW) measure();
      target = wrap.classList.contains('is-hover') ? 9 : 46;
      speed += (target - speed) * Math.min(1, dt / 320);
      x -= speed * dt / 1000;
      if (groupW > 0) { while (x <= -groupW) x += groupW; }
      track.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
      win.requestAnimationFrame(tick);
    }
    measure();
    win.addEventListener('resize', measure);
    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      document.fonts.ready.then(measure);
    }
    if (fine) {
      wrap.addEventListener('pointerenter', function () { wrap.classList.add('is-hover'); });
      wrap.addEventListener('pointerleave', function () { wrap.classList.remove('is-hover'); });
    }
    win.requestAnimationFrame(tick);
  }

  /* ---------- 6. text scramble (viewport enter + hover) ---------- */
  function initScramble() {
    var els = toArray(document.querySelectorAll('[data-k-scramble]'));
    if (!els.length || reduce) return;
    var POOL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&+×/?!';

    els.forEach(function (el) {
      var finalText = el.getAttribute('data-k-scramble') || el.textContent;
      var running = false;

      function run() {
        if (running) return;
        running = true;
        var len = finalText.length, t0 = 0, dur = 1050, lastRand = 0;
        var noise = '';
        for (var i = 0; i < len; i++) noise += POOL.charAt((Math.random() * POOL.length) | 0);
        el.style.minWidth = Math.round(el.getBoundingClientRect().width) + 'px';

        function frame(t) {
          if (!t0) t0 = t;
          var p = Math.min(1, (t - t0) / dur);
          if (t - lastRand > 46) {
            lastRand = t;
            var arr = noise.split('');
            for (var j = 0; j < arr.length; j++) arr[j] = POOL.charAt((Math.random() * POOL.length) | 0);
            noise = arr.join('');
          }
          var out = '';
          for (var k = 0; k < len; k++) {
            var ch = finalText.charAt(k);
            if (ch === ' ' || ch === '.' || ch === ',') { out += ch; continue; }
            var revealAt = 0.12 + (k / Math.max(1, len - 1)) * 0.66;
            if (p >= revealAt + 0.1) out += ch;
            else if (p >= revealAt) out += (Math.random() < 0.5 ? ch : noise.charAt(k));
            else out += noise.charAt(k);
          }
          el.textContent = out;
          if (p < 1) {
            win.requestAnimationFrame(frame);
          } else {
            el.textContent = finalText;
            el.style.minWidth = '';
            running = false;
          }
        }
        win.requestAnimationFrame(frame);
      }

      if ('IntersectionObserver' in win) {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (e) {
            if (e.isIntersecting) { io.disconnect(); run(); }
          });
        }, { threshold: 0.45 });
        io.observe(el);
      }
      if (fine) {
        el.addEventListener('pointerenter', run);
        var host = el.parentElement;
        if (host) host.addEventListener('pointerenter', run);
      }
    });
  }

  /* ---------- 8. hover morphing (pointer: fine only) ---------- */
  function initMorph() {
    if (!fine || reduce) return;
    var els = toArray(document.querySelectorAll('[data-k-morph]'));
    els.forEach(function (el) {
      if (!el.querySelector('.k-c')) splitWords(el);
      var chars = toArray(el.querySelectorAll('.k-c'));
      if (!chars.length) return;

      var metrics = null, raf = 0, active = false, px = 0, py = 0;

      function measure() {
        var r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var fs = parseFloat(win.getComputedStyle(el).fontSize) || 28;
        metrics = {
          w: r.width, h: r.height, fs: fs,
          pts: chars.map(function (c) {
            var q = c.getBoundingClientRect();
            return { x: q.left - r.left + q.width / 2, y: q.top - r.top + q.height / 2 };
          })
        };
      }

      function apply() {
        if (!metrics) return;
        var m = metrics;
        var sigma = Math.max(64, m.fs * 2.5);
        var nx = clamp(px / m.w, 0, 1);
        el.style.letterSpacing = ((nx - 0.5) * 0.085).toFixed(3) + 'em';
        for (var i = 0; i < chars.length; i++) {
          var vx = m.pts[i].x - px, vy = m.pts[i].y - py;
          var d = Math.sqrt(vx * vx + vy * vy);
          var infl = Math.exp(-(d * d) / (2 * sigma * sigma));
          var ux = clamp(vx / sigma, -1.6, 1.6), uy = clamp(vy / sigma, -1.6, 1.6);
          var tx = ux * 6.5 * infl;
          var ty = uy * 4.5 * infl;
          var rot = ux * -4.2 * infl;
          var wght = Math.round(840 + (infl - 0.35) * 300);
          chars[i].style.transform = 'translate(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px) rotate(' + rot.toFixed(2) + 'deg)';
          chars[i].style.fontVariationSettings = '"wght" ' + clamp(wght, 320, 900);
        }
      }

      function clear() {
        el.style.letterSpacing = '';
        for (var i = 0; i < chars.length; i++) {
          chars[i].style.transform = '';
          chars[i].style.fontVariationSettings = '';
        }
        metrics = null;
      }

      el.addEventListener('pointerenter', function (e) {
        active = true;
        measure();
        var r = el.getBoundingClientRect();
        px = e.clientX - r.left; py = e.clientY - r.top;
        if (raf) { win.cancelAnimationFrame(raf); raf = 0; }
        raf = win.requestAnimationFrame(function () { raf = 0; apply(); });
      });
      el.addEventListener('pointermove', function (e) {
        if (!active) { active = true; measure(); }
        var r = el.getBoundingClientRect();
        px = e.clientX - r.left; py = e.clientY - r.top;
        if (raf) return;
        raf = win.requestAnimationFrame(function () { raf = 0; apply(); });
      }, { passive: true });
      el.addEventListener('pointerleave', function () {
        active = false;
        if (raf) { win.cancelAnimationFrame(raf); raf = 0; }
        clear();
      });
    });
  }

  /* ---------- 1 · 2 · 4 · 5 · 7 : GSAP + ScrollTrigger ---------- */
  function initReveal() {
    if (!hasGSAP || reduce) return;
    try { gsap.registerPlugin(ST); } catch (e) {}

    function cue(el, ratio, fn) {
      var done = false;
      function go() { if (done) return; done = true; try { fn(); } catch (e) {} }
      ST.create({ trigger: el, start: 'top ' + Math.round(ratio * 100) + '%', once: true, onEnter: go });
      if (el.getBoundingClientRect().top < win.innerHeight * ratio) go();
    }

    /* 1. Hero title — char-level sequential reveal (replaces the CSS line reveal) */
    try {
      var heroLines = toArray(document.querySelectorAll('.hero h1 .title-reveal-text'));
      var heroH1 = document.querySelector('.hero h1');
      if (heroLines.length && heroH1) {
        heroLines.forEach(splitChars);
        var heroChars = [];
        heroLines.forEach(function (l) { heroChars = heroChars.concat(toArray(l.querySelectorAll('.k-c'))); });
        if (heroChars.length) {
          heroH1.classList.add('k-split');
          gsap.set(heroChars, { yPercent: 114, opacity: 0 });
          heroChars.forEach(function (c) { pending.push({ el: c }); });
          gsap.to(heroChars, { yPercent: 0, opacity: 1, duration: 0.95, ease: 'expo.out', stagger: 0.03, delay: 0.06, clearProps: 'transform,opacity' });
        }
      }
    } catch (e) {}

    var section = document.querySelector('.k-manifesto');
    if (!section) return;

    /* 1 + 2. Sticky title — masking reveal + char stagger */
    var titleChars = [], subInners = [];
    toArray(section.querySelectorAll('.k-title [data-k-title-line]')).forEach(splitChars);
    titleChars = toArray(section.querySelectorAll('.k-title .k-c'));
    subInners = toArray(section.querySelectorAll('.k-sub [data-k-mask]'));
    if (titleChars.length) {
      gsap.set(titleChars, { yPercent: 120, opacity: 0 });
      titleChars.forEach(function (c) { pending.push({ el: c }); });
    }
    if (subInners.length) {
      gsap.set(subInners, { yPercent: 115 });
      subInners.forEach(function (c) { pending.push({ el: c }); });
    }
    cue(section, 0.8, function () {
      if (titleChars.length) gsap.to(titleChars, { yPercent: 0, opacity: 1, duration: 0.85, ease: 'expo.out', stagger: 0.022, clearProps: 'transform,opacity' });
      if (subInners.length) gsap.to(subInners, { yPercent: 0, duration: 0.95, ease: 'expo.out', stagger: 0.12, delay: 0.16, clearProps: 'transform' });
    });

    /* 1. Flow blocks — word-by-word reveal */
    toArray(section.querySelectorAll('.k-block')).forEach(function (block) {
      var target = block.querySelector('[data-k-split]');
      if (!target) return;
      if (!target.querySelector('.k-c')) splitWords(target);
      var words = toArray(target.querySelectorAll('.k-w'));
      if (!words.length) return;
      gsap.set(words, { y: 26, opacity: 0 });
      words.forEach(function (w) { pending.push({ el: w }); });
      cue(block, 0.93, function () {
        gsap.to(words, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.05, clearProps: 'transform,opacity' });
      });
    });

    /* 4. Scroll-linked typography — scrub: x / scale / letter-spacing / wght */
    var scrubEl = section.querySelector('[data-k-scrub]');
    if (scrubEl) {
      var scrubCS = win.getComputedStyle(scrubEl);
      var fs = parseFloat(scrubCS.fontSize) || 30;
      var sx = parseFloat(scrubCS.getPropertyValue('--k-scrub-x')) || 36;
      gsap.fromTo(scrubEl,
        { x: sx, scale: 0.94, letterSpacing: (fs * 0.22) + 'px', '--k-wght': 420 },
        {
          x: 0, scale: 1, letterSpacing: (fs * -0.02) + 'px', '--k-wght': 880, ease: 'none',
          scrollTrigger: { trigger: scrubEl, start: 'top 96%', end: 'bottom 48%', scrub: 0.75 }
        });
      var skewWrap = scrubEl.closest ? scrubEl.closest('.k-scrub-skew') : null;
      if (skewWrap) {
        ST.create({
          trigger: scrubEl, start: 'top bottom', end: 'bottom top',
          onUpdate: function (self) {
            var v = clamp(self.getVelocity() / 2600, -1, 1);
            gsap.to(skewWrap, { skewX: -v * 4.5, duration: 0.55, ease: 'power2.out', overwrite: true });
          }
        });
      }
    }

    /* 5. Variable font — 2027 SPECIAL PRICE breathes on wdth/wght axes */
    var priceTitle = document.querySelector('.k-price-title');
    if (priceTitle) {
      var breath = gsap.fromTo(priceTitle,
        { '--k-wght': 460, '--k-wdth': 72 },
        { '--k-wght': 900, '--k-wdth': 124, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true });
      ST.create({
        trigger: priceTitle, start: 'top 95%', end: 'bottom top',
        onEnter: function () { breath.play(); }, onLeave: function () { breath.pause(); },
        onEnterBack: function () { breath.play(); }, onLeaveBack: function () { breath.pause(); }
      });
      if (priceTitle.getBoundingClientRect().top < win.innerHeight * 0.95) breath.play();
    }

    /* re-measure once fonts & media settle */
    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      document.fonts.ready.then(function () { try { ST.refresh(); } catch (e) {} });
    }
    win.addEventListener('load', function () { try { ST.refresh(); } catch (e) {} });
  }

  /* ---------- boot ---------- */
  try { initMarquee(); } catch (e) {}
  try { initScramble(); } catch (e) {}
  try { initReveal(); } catch (e) {
    if (hasGSAP) pending.forEach(function (item) { try { gsap.set(item.el, { clearProps: 'transform,opacity' }); } catch (err) {} });
  }
  try { initMorph(); } catch (e) {}
  if (hasGSAP && !reduce) armWatchdog();
  if (!hasGSAP) docEl.classList.add('k-no-gsap');
})();
