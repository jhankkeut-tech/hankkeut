(() => {
  const button = document.getElementById('copy-contact-email');
  const status = document.getElementById('contact-copy-status');
  if (!button || !status) return;
  const email = 'jhankkeut@gmail.com';
  function fallbackCopy() {
    const field = document.createElement('textarea');
    field.value = email;
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;left:0;top:0;opacity:0;pointer-events:none';
    document.body.appendChild(field);
    field.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch (_) {}
    field.remove();
    button.focus();
    return copied;
  }
  button.addEventListener('click', async () => {
    let copied = false;
    if (navigator.clipboard?.writeText) {
      try { await navigator.clipboard.writeText(email); copied = true; } catch (_) {}
    }
    if (!copied) copied = fallbackCopy();
    status.textContent = copied ? '이메일 주소가 복사되었습니다.' : '복사할 이메일 주소: ' + email;
    button.textContent = copied ? '복사 완료!' : '이메일 주소 복사';
    clearTimeout(button.resetTimer);
    button.resetTimer = setTimeout(() => { button.textContent = '이메일 주소 복사'; }, 2500);
  });
})();
