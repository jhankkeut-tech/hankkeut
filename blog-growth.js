(() => {
  const panel = document.querySelector('.blog-growth');
  if (!panel) return;
  const replay = panel.querySelector('.growth-replay');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const animate = () => {
    if (reduce.matches) return;
    panel.classList.remove('is-animating');
    void panel.offsetWidth;
    panel.classList.add('is-animating');
  };
  if (!reduce.matches) {
    replay.hidden = false;
    replay.addEventListener('click', animate);
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) { animate(); observer.disconnect(); }
      }, {threshold:.15});
      observer.observe(panel);
    } else { animate(); }
  }
})();
