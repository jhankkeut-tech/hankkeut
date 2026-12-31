/* HANKKEUT · 2027 — Pick a view showcase (UI controller)
   Classic script: wires the interface and the 3D hero stage (hero.js) — no WebGL, no modules.
   Pick one of four works and jump straight to its channel — blog, Instagram, or a mail window. */
(function () {
  'use strict';

  var ORDER = ['blog', 'medical', 'branding', 'shortform'];
  var EMAIL = 'jhankkeut@gmail.com';

  var VIEWS = {
    blog: {
      id: 'blog', index: '01', tag: 'BLOG',
      href: '../#blog-growth', anchor: '블로그 성장',
      sub: "HANKKEUT's Diary",
      title: '한끗의 기록이 검색에 잡히기까지',
      desc: "네이버 블로그 'HANKKEUT's Diary'를 직접 운영하며 댓글·이웃·체험단·검색 노출까지 매일 손으로 키웁니다.",
      chips: [['노출점수', '92.8점'], ['일 방문자', '390명'], ['이웃', '505명'], ['슈퍼멤버스', '상위 11.44%']],
      primary: { label: '블로그 보기', href: 'https://blog.naver.com/ye9961' },
      secondary: { label: '한끗 인스타', href: 'https://www.instagram.com/hankkeut_1025/' }
    },
    medical: {
      id: 'medical', index: '02', tag: 'MEDICAL',
      href: '../#clinic', anchor: '병원 케이스',
      sub: '조성훈 원장님 · @fornaturemedi',
      title: '자연방한의원 Vol. 1',
      desc: "한방 약초 요정 '자연이'와 원장님, 방송 스케치 홍보 릴스까지 — 병원의 이야기를 동네 일상만화처럼 가볍고 친근하게 풀어냈습니다.",
      chips: [['인스타', '1,235명'], ['최근 30일 조회', '2.4만회'], ['시리즈', 'Vol. 1']],
      primary: { label: '인스타 보기', href: 'https://www.instagram.com/fornaturemedi/' },
      secondary: { label: '메일 문의', href: 'mailto:' + EMAIL }
    },
    branding: {
      id: 'branding', index: '03', tag: 'BRANDING',
      href: '../#blog-branding', anchor: '브랜딩',
      sub: '제이앤한끗 · 해자',
      title: 'J & Hankkeut · Haeja',
      desc: '이름부터 로고, 말투, 페이지까지. 기획부터 A to Z, 브랜드에 사람 냄새 한 스푼을 더합니다.',
      chips: [['네이밍', 'J & Hankkeut'], ['로고', '해자'], ['기획', 'A to Z']],
      primary: { label: '메일 문의하기', href: 'mailto:' + EMAIL },
      secondary: { label: '이메일 복사', copy: true }
    },
    shortform: {
      id: 'shortform', index: '04', tag: 'SHORTFORM',
      href: '../#shortform', anchor: '숏폼',
      sub: '2026 연말 릴스',
      title: '성수 K-TAPAS & 속초 슌',
      desc: '가게의 성격을 그대로 담은 숏폼. 성수 K-TAPAS와 속초 슌의 연말 릴스를 직접 기획하고 편집했습니다.',
      chips: [['성수', 'K-TAPAS'], ['속초', '슌'], ['포맷', '연말 릴스']],
      primary: { label: 'K-TAPAS 인스타', href: 'https://www.instagram.com/ktapas_seongsu/' },
      secondary: { label: '속초 슌 릴스', href: 'https://www.instagram.com/reel/Df_YZdpOvNV/?evlk=MjFqNWo3dXpob2Iw' }
    }
  };

  // ---- DOM -----------------------------------------------------------------
  var $ = function (id) { return document.getElementById(id); };
  var stageGap = $('stageGap');
  var viewsEl = $('views');
  var detail = $('detail');
  var detailTag = $('detailTag');
  var detailSub = $('detailSub');
  var detailTitle = $('detailTitle');
  var detailDesc = $('detailDesc');
  var detailChips = $('detailChips');
  var detailLink = $('detailLink');
  var actPrimary = $('actPrimary');
  var actSecondary = $('actSecondary');
  var actCopy = $('actCopy');
  var navHero = $('navHero');
  var loader = $('loader');
  var toastEl = $('toast');

  // ---- State ---------------------------------------------------------------
  var state = { current: 'blog' };
  var sceneApi = null;
  var swapTimer = 0;
  var toastTimer = 0;

  function el(tag, cls) { var n = document.createElement(tag); if (cls) n.className = cls; return n; }
  function prefersReduced() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function isMobile() {
    return !!(window.matchMedia && window.matchMedia('(max-width: 900px)').matches);
  }

  // ---- Toast ---------------------------------------------------------------
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toastEl.classList.remove('is-on'); }, 2400);
  }

  // ---- Views selection -----------------------------------------------------
  function setLink(a, label, href) {
    a.textContent = label + ' ↗';
    a.setAttribute('href', href);
    a.setAttribute('title', href.replace(/^mailto:/, ''));
    a.setAttribute('aria-label', label + ' — ' + href.replace(/^mailto:/, '메일 '));
    if (href.indexOf('mailto:') === 0) {
      a.removeAttribute('target');
      a.removeAttribute('rel');
    } else {
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener noreferrer');
    }
  }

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

  function renderActions(view) {
    setLink(actPrimary, view.primary.label, view.primary.href);
    if (view.secondary && view.secondary.copy) {
      actSecondary.hidden = true;
      actCopy.hidden = false;
      actCopy.textContent = view.secondary.label;
      actCopy.setAttribute('aria-label', '문의 메일 주소 복사 — ' + EMAIL);
    } else {
      actCopy.hidden = true;
      actSecondary.hidden = false;
      setLink(actSecondary, view.secondary.label, view.secondary.href);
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
      renderActions(view);
      detail.classList.remove('is-swap');
      return;
    }
    detail.classList.add('is-swap');
    window.clearTimeout(swapTimer);
    swapTimer = window.setTimeout(function () {
      renderDetail(view);
      renderActions(view);
      detail.classList.remove('is-swap');
    }, 120);
  }

  // ---- Copy email ----------------------------------------------------------
  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.left = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return !!ok;
    } catch (e) { return false; }
  }

  function copyEmail() {
    var done = function () { toast('메일 주소 복사됐어요: ' + EMAIL); };
    var fail = function () { toast('복사가 안 됐어요. 메일 주소: ' + EMAIL); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(EMAIL).then(done, function () {
        if (legacyCopy(EMAIL)) done(); else fail();
      });
    } else if (legacyCopy(EMAIL)) {
      done();
    } else {
      fail();
    }
  }

  function currentLinkToast() {
    var view = VIEWS[state.current];
    toast(view.tag + ' · ' + view.primary.href);
  }

  // ---- Hero boot -----------------------------------------------------------
  function hideLoader() { if (loader) loader.classList.add('is-done'); }

  function bootHero() {
    if (!window.HankkeutHero) { hideLoader(); return; }
    try {
      sceneApi = window.HankkeutHero.start({
        stage: $('heroStage'),
        gap: stageGap,
        onActivate: function () { heroActivate(); },
        onReady: function () { hideLoader(); }
      });
    } catch (e) { sceneApi = null; }
    window.setTimeout(hideLoader, 2200);
  }

  function heroActivate() {
    // spring bounce + glow flash + floating petal burst, then show the selected card's link
    if (sceneApi && sceneApi.activate) sceneApi.activate();
    currentLinkToast();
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

  actCopy.addEventListener('click', function () { copyEmail(); });

  navHero.addEventListener('click', function () {
    if (sceneApi && sceneApi.pulse) sceneApi.pulse();
    if (isMobile()) window.scrollTo({ top: 0, behavior: prefersReduced() ? 'auto' : 'smooth' });
    currentLinkToast();
  });

  document.addEventListener('keydown', function (e) {
    var tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || (e.target && e.target.isContentEditable)) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key >= '1' && e.key <= '4') {
      selectView(ORDER[Number(e.key) - 1]);
    }
  });

  var resizeTimer = 0;
  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      if (sceneApi && sceneApi.refresh) sceneApi.refresh();
    }, 140);
  });

  function init() {
    selectView(state.current, true);

    var imgs = viewsEl.querySelectorAll('.view-thumb img');
    for (var i = 0; i < imgs.length; i++) {
      imgs[i].addEventListener('error', function () { this.classList.add('no-img'); });
      if (imgs[i].complete && imgs[i].naturalWidth === 0) imgs[i].classList.add('no-img');
    }
    bootHero();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
