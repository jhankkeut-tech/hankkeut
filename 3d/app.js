/* HANKKEUT · 2027 — 3D Retro Camera Showcase (UI controller)
   Classic script: sets up the interface first, then loads scene.js (three.js) dynamically
   so the page still works when WebGL / the 3D module is unavailable. */
(function () {
  'use strict';

  var ORDER = ['blog', 'medical', 'branding', 'shortform'];

  var VIEWS = {
    blog: {
      id: 'blog', index: '01', tag: 'BLOG', accent: '#3f8f4a',
      thumb: 'assets/blog-thumb.webp', pos: '50% 50%',
      href: '../#blog-growth', anchor: '블로그 성장',
      sub: "HANKKEUT's Diary",
      title: '한끗의 기록이 검색에 잡히기까지',
      desc: "네이버 블로그 'HANKKEUT's Diary'를 직접 운영하며 댓글·이웃·체험단·검색 노출까지 매일 손으로 키웁니다.",
      chips: [['노출점수', '92.8점'], ['일 방문자', '390명'], ['이웃', '505명'], ['슈퍼멤버스', '상위 11.44%']],
      caption: "HANKKEUT's Diary — 노출점수 92.8 · 일 방문자 390 · 이웃 505"
    },
    medical: {
      id: 'medical', index: '02', tag: 'MEDICAL', accent: '#4f8a3a',
      thumb: '../assets/jayeon-work/director-duo.webp', pos: '50% 40%',
      href: '../#clinic', anchor: '병원 케이스',
      sub: '조성훈 원장님 · @fornaturemedi',
      title: '자연방한의원 Vol. 1',
      desc: "한방 약초 요정 '자연이'와 원장님, 방송 스케치 홍보 릴스까지 — 병원의 이야기를 동네 일상만화처럼 가볍고 친근하게 풀어냈습니다.",
      chips: [['인스타', '1,235명'], ['최근 30일 조회', '2.4만회'], ['시리즈', 'Vol. 1']],
      caption: '자연방한의원 Vol. 1 — 조성훈 원장님 · 자연이'
    },
    branding: {
      id: 'branding', index: '03', tag: 'BRANDING', accent: '#8a1f2b',
      thumb: '../assets/logo-badges/jhh-burgundy.webp', pos: '50% 50%',
      href: '../#blog-branding', anchor: '브랜딩',
      sub: '제이앤한끗 · 해자',
      title: 'J & Hankkeut · Haeja',
      desc: '이름부터 로고, 말투, 페이지까지. 기획부터 A to Z, 브랜드에 사람 냄새 한 스푼을 더합니다.',
      chips: [['네이밍', 'J & Hankkeut'], ['로고', '해자'], ['기획', 'A to Z']],
      caption: 'J & Hankkeut · Haeja — Make Difference.'
    },
    shortform: {
      id: 'shortform', index: '04', tag: 'SHORTFORM', accent: '#d6482f',
      thumb: '../ktapas-ep01.png', pos: '50% 55%',
      href: '../#shortform', anchor: '숏폼',
      sub: '2026 연말 릴스',
      title: '성수 K-TAPAS & 속초 슌',
      desc: '가게의 성격을 그대로 담은 숏폼. 성수 K-TAPAS와 속초 슌의 연말 릴스를 직접 기획하고 편집했습니다.',
      chips: [['성수', 'K-TAPAS'], ['속초', '슌'], ['포맷', '연말 릴스']],
      caption: '성수 K-TAPAS · 속초 슌 — 연말 릴스'
    }
  };

  var STORAGE_KEY = 'hankkeut3d.v1';

  // ---- DOM -----------------------------------------------------------------
  var $ = function (id) { return document.getElementById(id); };
  var canvas = $('scene');
  var panel = $('panel');
  var stageGap = $('stageGap');
  var viewsEl = $('views');
  var detail = $('detail');
  var detailTag = $('detailTag');
  var detailSub = $('detailSub');
  var detailTitle = $('detailTitle');
  var detailDesc = $('detailDesc');
  var detailChips = $('detailChips');
  var detailLink = $('detailLink');
  var frameBtn = $('frameBtn');
  var soundBtn = $('soundBtn');
  var soundLabel = soundBtn.querySelector('.sound-label');
  var soundIco = soundBtn.querySelector('.sound-ico');
  var openPrints = $('openPrints');
  var printCount = $('printCount');
  var navCamera = $('navCamera');
  var navWork = $('navWork');
  var printer = $('printer');
  var ejectEl = $('eject');
  var deck = $('deck');
  var deckStage = $('deckStage');
  var deckPos = $('deckPos');
  var deckCaption = $('deckCaption');
  var deckLink = $('deckLink');
  var deckNav = $('deckNav');
  var deckPrev = $('deckPrev');
  var deckNext = $('deckNext');
  var flashEl = $('flash');
  var loader = $('loader');
  var toastEl = $('toast');
  var fallbackCam = $('fallbackCam');

  // ---- State ---------------------------------------------------------------
  var state = { current: 'blog', prints: [], serial: 0, soundOn: true };
  var sceneApi = null;
  var busy = false;
  var seatedCard = null;
  var deckIndex = 0;
  var lastFocus = null;
  var swapTimer = 0;
  var toastTimer = 0;
  var audioCtx = null;

  function el(tag, cls) { var n = document.createElement(tag); if (cls) n.className = cls; return n; }
  function pad3(n) { n = String(n); while (n.length < 3) n = '0' + n; return n; }
  function prefersReduced() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function isMobile() {
    return !!(window.matchMedia && window.matchMedia('(max-width: 900px)').matches);
  }
  function clampText(s, max) { return s.length > max ? s.slice(0, max - 1) + '…' : s; }

  // ---- Persistence ---------------------------------------------------------
  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var data = JSON.parse(raw);
      if (!data || typeof data !== 'object') return;
      if (Array.isArray(data.prints)) {
        state.prints = data.prints.filter(function (p) {
          return p && VIEWS[p.id] && typeof p.no === 'number' && isFinite(p.no);
        }).slice(-30);
      }
      var maxNo = state.prints.reduce(function (m, p) { return Math.max(m, p.no); }, 0);
      state.serial = Math.max(typeof data.serial === 'number' && isFinite(data.serial) ? data.serial : 0, maxNo);
      if (typeof data.soundOn === 'boolean') state.soundOn = data.soundOn;
    } catch (e) { /* storage unavailable — session only */ }
  }
  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        prints: state.prints, serial: state.serial, soundOn: state.soundOn
      }));
    } catch (e) { /* ignore */ }
  }

  // ---- Toast ---------------------------------------------------------------
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toastEl.classList.remove('is-on'); }, 2100);
  }

  // ---- Views selection -----------------------------------------------------
  function renderDetail(view) {
    detailTag.textContent = view.index + ' / ' + view.tag;
    detailSub.textContent = view.sub;
    detailTitle.textContent = view.title;
    detailDesc.textContent = view.desc;
    detailChips.innerHTML = '';
    view.chips.forEach(function (c) {
      var chip = el('span', 'chip');
      chip.appendChild(document.createTextNode(c[0] + ' '));
      var b = document.createElement('b');
      b.textContent = c[1];
      chip.appendChild(b);
      detailChips.appendChild(chip);
    });
    if (detailLink) {
      detailLink.href = view.href;
      detailLink.setAttribute('aria-label', '메인 포트폴리오 ' + view.anchor + ' 섹션에서 보기');
    }
  }

  function selectView(id, immediate) {
    if (!VIEWS[id]) return;
    state.current = id;
    var buttons = viewsEl.querySelectorAll('.view');
    for (var i = 0; i < buttons.length; i++) {
      var on = buttons[i].getAttribute('data-view') === id;
      buttons[i].classList.toggle('is-active', on);
      buttons[i].setAttribute('aria-selected', on ? 'true' : 'false');
      buttons[i].tabIndex = on ? 0 : -1;
    }
    var view = VIEWS[id];
    if (immediate || prefersReduced()) {
      renderDetail(view);
      detail.classList.remove('is-swap');
      return;
    }
    detail.classList.add('is-swap');
    window.clearTimeout(swapTimer);
    swapTimer = window.setTimeout(function () {
      renderDetail(view);
      detail.classList.remove('is-swap');
    }, 120);
  }

  function markPrinted(id) {
    var btn = viewsEl.querySelector('.view[data-view="' + id + '"]');
    if (btn) btn.classList.add('is-printed');
  }

  function updateCount(bump) {
    printCount.textContent = String(state.prints.length);
    if (bump) {
      openPrints.classList.remove('bump');
      void openPrints.offsetWidth;
      openPrints.classList.add('bump');
    }
  }

  // ---- Sound (Web Audio, synthesised shutter) ------------------------------
  function ensureAudio() {
    if (!audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { audioCtx = new AC(); } catch (e) { return null; }
    }
    if (audioCtx.state === 'suspended') {
      try { audioCtx.resume(); } catch (e) { /* ignore */ }
    }
    return audioCtx;
  }
  function noiseBurst(ctx, t, dur, freq, q, gain) {
    var len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) {
      var k = 1 - i / len;
      d[i] = (Math.random() * 2 - 1) * k * k;
    }
    var src = ctx.createBufferSource();
    src.buffer = buf;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = freq;
    bp.Q.value = q;
    var g = ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    src.connect(bp); bp.connect(g); g.connect(ctx.destination);
    src.start(t); src.stop(t + dur + 0.02);
  }
  function playShutter() {
    if (!state.soundOn) return;
    var ctx = ensureAudio();
    if (!ctx) return;
    try {
      var t = ctx.currentTime + 0.005;
      // mirror up "click"
      noiseBurst(ctx, t, 0.045, 3400, 1.1, 0.5);
      // mirror down "clack"
      noiseBurst(ctx, t + 0.075, 0.06, 1700, 0.9, 0.42);
      // low body thump
      var o = ctx.createOscillator(), og = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(165, t);
      o.frequency.exponentialRampToValueAtTime(72, t + 0.09);
      og.gain.setValueAtTime(0.22, t);
      og.gain.exponentialRampToValueAtTime(0.0008, t + 0.12);
      o.connect(og); og.connect(ctx.destination);
      o.start(t); o.stop(t + 0.14);
      // film advance whirr
      var w = ctx.createOscillator(), wg = ctx.createGain(), lp = ctx.createBiquadFilter();
      w.type = 'sawtooth';
      w.frequency.setValueAtTime(215, t + 0.16);
      w.frequency.linearRampToValueAtTime(118, t + 0.34);
      lp.type = 'lowpass'; lp.frequency.value = 880;
      wg.gain.setValueAtTime(0.0001, t + 0.16);
      wg.gain.linearRampToValueAtTime(0.045, t + 0.19);
      wg.gain.exponentialRampToValueAtTime(0.0008, t + 0.36);
      w.connect(lp); lp.connect(wg); wg.connect(ctx.destination);
      w.start(t + 0.15); w.stop(t + 0.38);
    } catch (e) { /* audio not essential */ }
  }
  function syncSoundButton() {
    soundBtn.setAttribute('aria-pressed', state.soundOn ? 'true' : 'false');
    soundBtn.setAttribute('aria-label', state.soundOn ? '셔터 사운드 켜짐 — 누르면 끄기' : '셔터 사운드 꺼짐 — 누르면 켜기');
    soundLabel.textContent = state.soundOn ? 'Sound on' : 'Sound off';
    soundIco.textContent = state.soundOn ? '🔊' : '🔇';
  }

  function flashScreen() {
    if (prefersReduced() || !flashEl) return;
    try {
      flashEl.animate([
        { opacity: 0 }, { opacity: 0.94, offset: 0.14 }, { opacity: 0.32, offset: 0.42 }, { opacity: 0 }
      ], { duration: 360, easing: 'ease-out' });
    } catch (e) { /* ignore */ }
  }

  // ---- Postcard ------------------------------------------------------------
  function buildPostcard(view, no) {
    var art = el('article', 'postcard');
    art.style.setProperty('--pc-accent', view.accent);
    art.setAttribute('role', 'img');
    art.setAttribute('aria-label', view.tag + ' 엽서 — ' + view.title + ', No. ' + pad3(no));

    var frame = el('div', 'pc-frame');
    var photo = el('div', 'pc-photo');
    var img = document.createElement('img');
    img.src = view.thumb;
    img.alt = '';
    img.draggable = false;
    img.decoding = 'async';
    img.style.objectPosition = view.pos;
    img.addEventListener('error', function () { img.style.display = 'none'; });
    photo.appendChild(img);
    frame.appendChild(photo);

    var stamp = el('span', 'pc-stamp');
    stamp.setAttribute('aria-hidden', 'true');
    stamp.innerHTML = '<img class="pc-stamp-char" src="assets/hankkeut-icon.webp" alt="" width="26" height="26"><i>· 2027 ·</i>';
    frame.appendChild(stamp);

    var foot = el('div', 'pc-foot');
    var ft = el('div', 'pc-foot-text');
    var tag = el('span', 'pc-tag'); tag.textContent = view.tag;
    var title = el('span', 'pc-title'); title.textContent = clampText(view.title, 26);
    ft.appendChild(tag); ft.appendChild(title);
    var brand = el('span', 'pc-brand');
    brand.innerHTML = 'No. ' + pad3(no) + '<br>HANKKEUT · 2027';
    foot.appendChild(ft); foot.appendChild(brand);

    art.appendChild(frame);
    art.appendChild(foot);
    return art;
  }

  function bumpPill() {
    openPrints.classList.remove('bump');
    void openPrints.offsetWidth;
    openPrints.classList.add('bump');
  }

  function flyToPill(card) {
    var rect = card.getBoundingClientRect();
    var pill = openPrints.getBoundingClientRect();
    var px = pill.left + pill.width / 2;
    var py = pill.top + pill.height / 2;
    var cx = rect.left + rect.width / 2;
    var cy = rect.top + rect.height / 2;
    card.classList.remove('is-seated');
    document.body.appendChild(card);
    card.style.position = 'fixed';
    card.style.left = rect.left + 'px';
    card.style.top = rect.top + 'px';
    card.style.width = rect.width + 'px';
    card.style.margin = '0';
    card.style.zIndex = '88';
    card.style.transform = 'none';
    card.style.pointerEvents = 'none';
    var dx = px - cx, dy = py - cy;
    var done = function () { if (card.parentNode) card.parentNode.removeChild(card); bumpPill(); };
    try {
      var a = card.animate([
        { transform: 'translate(0px, 0px) scale(1) rotate(0deg)', opacity: 1 },
        { transform: 'translate(' + (dx * 0.5) + 'px, ' + (dy * 0.5 - 44) + 'px) scale(.46) rotate(-9deg)', opacity: 1, offset: 0.52 },
        { transform: 'translate(' + dx + 'px, ' + dy + 'px) scale(.06) rotate(-16deg)', opacity: 0 }
      ], { duration: 640, easing: 'cubic-bezier(.55,0,.35,1)' });
      a.onfinish = done;
      a.oncancel = done;
    } catch (e) { done(); }
    printer.classList.remove('is-open');
  }

  function ejectPostcard(view) {
    if (seatedCard) {
      var old = seatedCard;
      seatedCard = null;
      flyToPill(old);
    }

    var no = ++state.serial;
    var record = { id: view.id, no: no, at: Date.now() };
    state.prints.push(record);
    if (state.prints.length > 30) state.prints.shift();
    saveState();

    var card = buildPostcard(view, no);
    ejectEl.innerHTML = '';
    ejectEl.appendChild(card);
    var h = card.offsetHeight || 300;
    ejectEl.style.height = (h + 20) + 'px';
    printer.classList.add('is-open');

    var finish = function () {
      card.classList.add('is-seated');
      card.style.transform = '';
      var anim = card.__ejectAnim;
      if (anim) { try { anim.cancel(); } catch (e) {} }
      card.__ejectAnim = null;
      updateCount(true);
      markPrinted(view.id);
      if (frameBtn.classList.contains('is-framed')) frameBtn.classList.remove('is-framed');
      seatedCard = card;
      if (isMobile()) {
        window.setTimeout(function () {
          if (seatedCard === card) { seatedCard = null; flyToPill(card); }
        }, 1600);
      }
    };

    card.addEventListener('click', function () {
      if (!card.classList.contains('is-seated')) return;
      openDeck(state.prints.length - 1);
    });

    if (prefersReduced()) {
      finish();
      return;
    }
    try {
      var anim = card.animate([
        { transform: 'translateY(106%) rotate(0.8deg)' },
        { transform: 'translateY(-14px) rotate(-2.6deg)', offset: 0.72 },
        { transform: 'translateY(-6px) rotate(-1.8deg)' }
      ], { duration: 980, easing: 'cubic-bezier(.2,.85,.22,1)', fill: 'forwards' });
      card.__ejectAnim = anim;
      anim.onfinish = finish;
    } catch (e) { finish(); }
  }

  function frameIt() {
    if (busy) return;
    busy = true;
    flashScreen();
    playShutter();
    if (sceneApi && sceneApi.shutter) sceneApi.shutter();
    frameBtn.classList.remove('is-framed');
    void frameBtn.offsetWidth;
    frameBtn.classList.add('is-framed');
    var view = VIEWS[state.current];
    window.setTimeout(function () { ejectPostcard(view); }, 130);
    window.setTimeout(function () { busy = false; }, 780);
  }

  // ---- My prints deck ------------------------------------------------------
  function openDeck(index) {
    lastFocus = document.activeElement;
    deckIndex = typeof index === 'number' ? index : Math.max(0, state.prints.length - 1);
    renderDeck();
    deck.hidden = false;
    document.body.style.overflow = 'hidden';
    var closeBtn = deck.querySelector('.deck-close');
    if (closeBtn) closeBtn.focus();
  }
  function closeDeck() {
    if (deck.hidden) return;
    deck.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
  }
  function renderDeck() {
    var n = state.prints.length;
    deckStage.innerHTML = '';
    if (!n) {
      deckPos.textContent = '0 / 0';
      var empty = el('div', 'deck-empty');
      empty.innerHTML = '<strong>아직 인쇄한 엽서가 없어요</strong><span>마음에 드는 장면을 고르고 <b>Frame it</b>을 누르면<br>첫 번째 엽서가 여기에 쌓여요.</span>';
      deckStage.appendChild(empty);
      deckCaption.textContent = '';
      deckNav.style.visibility = 'hidden';
      if (deckLink) deckLink.hidden = true;
      return;
    }
    deckNav.style.visibility = '';
    deckIndex = ((deckIndex % n) + n) % n;
    var rec = state.prints[deckIndex];
    var view = VIEWS[rec.id] || VIEWS[ORDER[0]];
    deckStage.appendChild(buildPostcard(view, rec.no));
    deckPos.textContent = (deckIndex + 1) + ' / ' + n;
    deckCaption.textContent = view.caption + ' · No. ' + pad3(rec.no);
    if (deckLink) {
      deckLink.href = view.href;
      deckLink.hidden = false;
      deckLink.setAttribute('aria-label', '지금 인쇄한 ' + view.tag + ' 엽서를 메인 포트폴리오 ' + view.anchor + ' 섹션에서 보기');
    }
    deckPrev.disabled = n < 2;
    deckNext.disabled = n < 2;
  }
  function stepDeck(delta) {
    if (!state.prints.length) return;
    deckIndex += delta;
    renderDeck();
  }

  // ---- Scene boot / fallback ----------------------------------------------
  function hideLoader() { if (loader) loader.classList.add('is-done'); }

  function positionFallback() {
    if (!document.documentElement.classList.contains('no-webgl') || !fallbackCam) return;
    var mobile = isMobile();
    var w, left, top;
    if (mobile) {
      var gr = stageGap.getBoundingClientRect();
      w = Math.min(gr.width * 0.94, 330);
      left = gr.left + gr.width / 2 - w / 2;
      top = gr.top + gr.height / 2 - w * 0.42;
    } else {
      var pr = panel.getBoundingClientRect();
      var avail = Math.max(280, pr.left);
      w = Math.min(avail * 0.74, window.innerHeight * 0.64, 600);
      left = avail / 2 - w / 2;
      top = window.innerHeight / 2 - w * 0.36;
    }
    fallbackCam.style.width = w + 'px';
    fallbackCam.style.left = Math.max(0, left) + 'px';
    fallbackCam.style.top = Math.max(56, top) + 'px';
  }

  function enableFallback() {
    document.documentElement.classList.add('no-webgl');
    hideLoader();
    if (fallbackCam) fallbackCam.hidden = false;
    positionFallback();
  }

  function bootScene() {
    if (typeof Promise === 'undefined' || !canvas) { enableFallback(); return; }
    var p;
    try { p = import('./scene.js?v=20270101b'); } catch (e) { enableFallback(); return; }
    p.then(function (mod) {
      var api = mod.startScene({
        canvas: canvas,
        onShutter: function () { frameIt(); },
        onReady: function () { hideLoader(); },
        onError: function () { enableFallback(); }
      });
      if (api) { sceneApi = api; } else { enableFallback(); }
    }).catch(function () {
      enableFallback();
    });
  }

  // ---- Events --------------------------------------------------------------
  viewsEl.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.view') : null;
    if (!btn) return;
    selectView(btn.getAttribute('data-view'));
  });
  viewsEl.addEventListener('keydown', function (e) {
    var key = e.key;
    if (key !== 'ArrowRight' && key !== 'ArrowLeft' && key !== 'Home' && key !== 'End') return;
    var idx = ORDER.indexOf(state.current);
    if (key === 'ArrowRight') idx = (idx + 1) % ORDER.length;
    else if (key === 'ArrowLeft') idx = (idx - 1 + ORDER.length) % ORDER.length;
    else if (key === 'Home') idx = 0;
    else idx = ORDER.length - 1;
    e.preventDefault();
    selectView(ORDER[idx]);
    var next = viewsEl.querySelector('.view[data-view="' + ORDER[idx] + '"]');
    if (next) next.focus();
  });

  frameBtn.addEventListener('click', function () { frameIt(); });

  soundBtn.addEventListener('click', function () {
    state.soundOn = !state.soundOn;
    syncSoundButton();
    saveState();
    if (state.soundOn) { ensureAudio(); playShutter(); }
    toast(state.soundOn ? '셔터 사운드 켜짐 🔊' : '셔터 사운드 꺼짐 🔇');
  });

  openPrints.addEventListener('click', function () { openDeck(state.prints.length - 1); });

  navCamera.addEventListener('click', function () {
    if (sceneApi && sceneApi.pulse) sceneApi.pulse();
    if (isMobile()) window.scrollTo({ top: 0, behavior: prefersReduced() ? 'auto' : 'smooth' });
    toast('카메라가 반짝 ✨ 셔터는 Frame it 또는 카메라를 눌러요');
  });

  deck.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-deck-close]')) closeDeck();
  });
  deckPrev.addEventListener('click', function () { stepDeck(-1); });
  deckNext.addEventListener('click', function () { stepDeck(1); });

  document.addEventListener('keydown', function (e) {
    if (!deck.hidden) {
      if (e.key === 'Escape') { e.preventDefault(); closeDeck(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); stepDeck(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); stepDeck(1); }
      return;
    }
    var tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || (e.target && e.target.isContentEditable)) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key >= '1' && e.key <= '4') {
      selectView(ORDER[Number(e.key) - 1]);
    } else if (e.key === 'f' || e.key === 'F') {
      frameIt();
    }
  });

  var resizeTimer = 0;
  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(positionFallback, 120);
  });

  function init() {
    loadState();
    syncSoundButton();
    selectView(state.current, true);
    state.prints.forEach(function (p) { markPrinted(p.id); });
    updateCount(false);

    var imgs = viewsEl.querySelectorAll('.view-thumb img');
    for (var i = 0; i < imgs.length; i++) {
      imgs[i].addEventListener('error', function () { this.classList.add('no-img'); });
      if (imgs[i].complete && imgs[i].naturalWidth === 0) imgs[i].classList.add('no-img');
    }
    bootScene();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
