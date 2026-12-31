/* Smooth tabular-nums count-up for proof & performance metrics */
(() => {
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const targets = [
    ...document.querySelectorAll('.proof-stat-value'),
    ...document.querySelectorAll('.proof-stat-meta b'),
    ...document.querySelectorAll('.proof-stats-sub b'),
    ...document.querySelectorAll('.clinic-num[data-count]')
  ];
  if (!targets.length) return;

  // Parse leading number, prefix (+ / etc), suffix (점/명/위/회/%/+)
  const parseNode = (el) => {
    const rawTextNode = [...el.childNodes].find(n => n.nodeType === 3 && n.textContent.trim());
    const dataVal = el.getAttribute('data-count');
    if (dataVal !== null && dataVal !== '') {
      const dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
      return { el, targetNode: rawTextNode || el, value: parseFloat(dataVal), decimals: dec, prefix: '', suffix: '', isComma: parseFloat(dataVal) >= 1000 };
    }
    const textNode = rawTextNode;
    if (!textNode) return null;
    const raw = textNode.textContent;
    const m = raw.match(/^([^0-9+-]*)([+]?)([0-9][0-9,]*(?:\.[0-9]+)?)(.*)$/);
    if (!m) return null;
    const numStr = m[3].replace(/,/g, '');
    const value = parseFloat(numStr);
    if (!isFinite(value)) return null;
    const decimals = numStr.includes('.') ? numStr.split('.')[1].length : 0;
    return {
      el,
      targetNode: textNode,
      value,
      decimals,
      prefix: m[1] + m[2],
      suffix: m[4],
      isComma: m[3].includes(',') || value >= 1000
    };
  };

  const formatNum = (val, decimals, isComma) => {
    const fixed = val.toFixed(decimals);
    if (!isComma) return fixed;
    const parts = fixed.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  };

  const items = targets.map(parseNode).filter(Boolean);
  if (!items.length || reduced) return;

  // Ensure crisp non-jittering numeric alignment
  const style = document.createElement('style');
  style.textContent = '.proof-stat-value,.proof-stat-meta b,.proof-stats-sub b,.clinic-num{font-variant-numeric:tabular-nums}';
  document.head.appendChild(style);

  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const done = new WeakSet();

  const animateItem = (item) => {
    if (done.has(item.el)) return;
    done.add(item.el);
    const startVal = item.value > 50 ? item.value * 0.15 : 0;
    const duration = item.value >= 1000 ? 1150 : 900;
    const startTime = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - startTime) / duration);
      const cur = startVal + (item.value - startVal) * easeOutCubic(p);
      item.targetNode.textContent = item.prefix + formatNum(p >= 1 ? item.value : cur, item.decimals, item.isComma) + item.suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if (!('IntersectionObserver' in window)) {
    items.forEach(animateItem);
    return;
  }

  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const item = items.find(i => i.el === entry.target);
      if (item) animateItem(item);
      io.unobserve(entry.target);
    }
  }, { threshold: 0.25, rootMargin: '0px 0px -30px 0px' });

  items.forEach(item => io.observe(item.el));
})();
