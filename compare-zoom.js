/* BEFORE / AFTER 카드 확대 보기 (홈·단가표 공용) */
(() => {
  const dialog = document.getElementById('zoom-dialog');
  if (!dialog) return;
  const img = dialog.querySelector('.zoom-scroll img');
  const title = dialog.querySelector('#zoom-title');
  const closeBtn = dialog.querySelector('.zoom-close');
  const scroller = dialog.querySelector('.zoom-scroll');
  let trigger = null;

  document.querySelectorAll('[data-zoom-src]').forEach((btn) => {
    btn.addEventListener('click', () => {
      trigger = btn;
      img.src = btn.dataset.zoomSrc;
      img.alt = btn.dataset.zoomAlt || '크게 보기';
      if (title) title.textContent = btn.dataset.zoomTitle || '크게 보기';
      dialog.showModal();
      scroller.scrollLeft = 0;
      scroller.scrollTop = 0;
      closeBtn.focus();
    });
  });

  closeBtn.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    img.removeAttribute('src');
    trigger?.focus();
    trigger = null;
  });
})();
