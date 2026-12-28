/* 병원 관련 · 자연방한의원 쇼케이스(#clinic) — 스크롤 리빌 + KPI 카운트업 (2026-12-28)
   · prefers-reduced-motion 사용자는 점프 없이 최종 숫자·최종 상태 그대로 표시합니다.
   · JS가 없거나 관찰자를 지원하지 않아도 HTML에 적힌 최종 숫자가 그대로 보입니다. */
(() => {
  const root = document.getElementById('clinic');
  if (!root) return;

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const nums = [...root.querySelectorAll('.clinic-num')];
  const fmt = (value, decimals) =>
    value.toLocaleString('ko-KR', {minimumFractionDigits: decimals, maximumFractionDigits: decimals});
  const finalText = (el) => fmt(Number(el.dataset.count), Number(el.dataset.decimals || 0));
  const restore = () => nums.forEach((el) => { el.textContent = finalText(el); });

  // 1) staggered reveal groups: [selector, baseDelay(sec), step(sec)]
  const groups = [
    ['.clinic-client', 0, 0],
    ['.clinic-metric', 0.08, 0.09],
    ['.clinic-metric-note', 0.36, 0],
    ['.clinic-character-grid .clinic-duo', 0, 0],
    ['.clinic-character-grid .clinic-character-copy', 0.14, 0],
    ['.clinic-series-title', 0, 0],
    ['.clinic-series li', 0.06, 0.08],
    ['.clinic-reel', 0, 0],
    ['.clinic-broadcast-copy', 0.16, 0]
  ];
  const revealItems = [];
  groups.forEach(([selector, base, step]) => {
    root.querySelectorAll(selector).forEach((el, i) => {
      el.style.setProperty('--clinic-delay', (base + step * i).toFixed(2) + 's');
      revealItems.push(el);
    });
  });

  const metrics = root.querySelector('.clinic-metrics');
  const showFinal = () => {
    revealItems.forEach((el) => el.classList.add('clinic-reveal-in'));
    restore();
  };

  if (motionQuery.matches || !('IntersectionObserver' in window)) {
    showFinal();
    return;
  }

  try {
    revealItems.forEach((el) => el.classList.add('clinic-reveal-ready'));

    // 2) KPI count-up: starts when the metric grid scrolls into view.
    let counted = false;
    let frame = 0;
    const runCount = () => {
      if (counted) return;
      counted = true;
      const duration = 1250;
      const startAt = nums.map((_, i) => i * 70);
      const start = performance.now();
      nums.forEach((el) => { el.textContent = fmt(0, Number(el.dataset.decimals || 0)); });
      const tick = (now) => {
        let done = true;
        nums.forEach((el, i) => {
          const progress = Math.min(Math.max((now - start - startAt[i]) / duration, 0), 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          if (progress < 1) done = false;
          el.textContent = fmt(Number(el.dataset.count) * eased, Number(el.dataset.decimals || 0));
        });
        if (done) { restore(); return; }
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('clinic-reveal-in');
        revealObserver.unobserve(entry.target);
      });
    }, {threshold: 0.05, rootMargin: '0px 0px -6% 0px'});
    revealItems.forEach((el) => revealObserver.observe(el));

    const countObserver = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      countObserver.disconnect();
      runCount();
    }, {threshold: 0.2});
    if (metrics) countObserver.observe(metrics);

    motionQuery.addEventListener?.('change', (event) => {
      if (!event.matches) return;
      cancelAnimationFrame(frame);
      revealObserver.disconnect();
      countObserver.disconnect();
      revealItems.forEach((el) => el.classList.remove('clinic-reveal-ready'));
      restore();
    });
  } catch (error) {
    // 어떤 이유로든 애니메이션 초기화가 실패하면 최종 상태로 되돌립니다.
    revealItems.forEach((el) => el.classList.remove('clinic-reveal-ready'));
    restore();
  }
})();
