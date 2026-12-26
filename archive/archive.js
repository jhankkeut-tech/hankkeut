(() => {
  const buttons = [...document.querySelectorAll('[data-filter]')];
  const sections = [...document.querySelectorAll('[data-category]')];
  const featured = document.querySelector('#featured-references');
  const requested = new URLSearchParams(location.search).get('view');
  function choose(selected) {
    if (!buttons.some(b => b.dataset.filter === selected)) selected = 'all';
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === selected)));
    sections.forEach(section => section.hidden = selected !== 'all' && section.dataset.category !== selected);
    featured.hidden = selected !== 'all';
  }
  choose(requested || 'all');
  buttons.forEach(btn => btn.addEventListener('click', () => choose(btn.dataset.filter)));
  document.querySelectorAll('[data-open-filter]').forEach(link => link.addEventListener('click', e => {
    e.preventDefault();
    const selected = link.dataset.openFilter;
    choose(selected);
    const section = sections.find(el => el.dataset.category === selected);
    section?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }));
  for (const carousel of document.querySelectorAll('[data-carousel]')) {
    const track = carousel.querySelector('.ig-track');
    const slides = [...track.querySelectorAll('.ig-slide')];
    const dots = [...carousel.querySelectorAll('[data-slide]')];
    const previous = carousel.querySelector('.ig-prev');
    const next = carousel.querySelector('.ig-next');
    const counter = carousel.querySelector('[data-index]');
    let index = 0;
    function mark(i) {
      index = i; counter.textContent = i + 1;
      dots.forEach((dot,j) => dot.setAttribute('aria-current',String(i === j)));
      previous.disabled = i === 0; next.disabled = i === slides.length - 1;
      slides.forEach((slide,j) => { if(j !== i) slide.querySelector('video')?.pause(); });
    }
    function go(i) {
      i = Math.max(0,Math.min(slides.length-1,i));
      const x = slides[i].offsetLeft - slides[0].offsetLeft;
      track.scrollTo({left:x,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
      mark(i);
    }
    previous.addEventListener('click',() => go(index-1));
    next.addEventListener('click',() => go(index+1));
    dots.forEach((dot,i) => dot.addEventListener('click',() => go(i)));
    track.addEventListener('scroll',() => {
      const left = track.scrollLeft;
      const nearest = slides.reduce((best,slide,i) => Math.abs(slide.offsetLeft-slides[0].offsetLeft-left) < Math.abs(slides[best].offsetLeft-slides[0].offsetLeft-left) ? i : best,0);
      mark(nearest);
    },{passive:true});
    track.addEventListener('keydown', e => {
      if(e.target !== track) return;
      if(e.key === 'ArrowRight') { e.preventDefault();go(index+1); }
      if(e.key === 'ArrowLeft') { e.preventDefault();go(index-1); }
    });
    mark(0);
  }
  for (const img of document.querySelectorAll('.archive-thumb img')) {
    const handle = () => {
      const fallback = img.dataset.fallback;
      if (fallback && !img.dataset.tried) { img.dataset.tried = '1'; img.src = fallback; }
      else img.hidden = true;
    };
    img.addEventListener('error', handle);
    if (img.complete && img.naturalWidth === 0) handle();
  }
  const dialog = document.querySelector('#archive-dialog');
  const image = document.querySelector('#preview-image');
  const title = document.querySelector('#preview-title');
  let lastButton;
  document.querySelectorAll('button[data-preview]').forEach(button => button.addEventListener('click', () => {
    lastButton = button;
    title.textContent = button.dataset.title;
    image.src = button.dataset.preview;
    image.alt = button.dataset.title;
    dialog.showModal();
  }));
  document.querySelector('#preview-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  }});
  dialog.addEventListener('close', () => lastButton?.focus());
})();
