// 카카오톡 채널 '채팅' 주소를 여기에 넣으면, [주문 양식 복사 & 카톡으로 보내기] 버튼이
// 양식을 복사한 뒤 그 주소를 새 창으로 엽니다.
// 예) const KAKAO_CHANNEL_URL = 'https://pf.kakao.com/_xxxxxxxxx/chat';
// 비워 두면 복사 안내만 보여 주고 새 창은 열지 않습니다.
const KAKAO_CHANNEL_URL = '';

(() => {
  const form = document.getElementById('order-form');
  if (!form) return;
  const toast = document.getElementById('order-toast');
  const status = document.getElementById('order-status');
  const btnKakao = document.getElementById('order-copy-kakao');
  const btnOnly = document.getElementById('order-copy-only');

  const val = id => (document.getElementById(id)?.value || '').trim();

  function buildText() {
    const services = [...form.querySelectorAll('input[name="service"]:checked')].map(el => el.value);
    const assets = form.querySelector('input[name="assets"]:checked')?.value || '';
    const company = val('of-company');
    const manager = val('of-manager');
    const industry = val('of-industry');
    const channel = val('of-channel');
    const memo = val('of-memo');
    return [
      '[제이앤한끗 서비스 문의]',
      '- 업체명: ' + (company || '(미입력)'),
      '- 담당자: ' + (manager || '(미입력)'),
      '- 업종: ' + (industry || '(미입력)'),
      '- 관심 서비스: ' + (services.length ? services.join(', ') : '(미선택)'),
      '- 채널/연락처: ' + (channel || '(미입력)'),
      '- 자료 보유: ' + (assets || '(미선택)'),
      '- 요청 메모: ' + (memo || '(없음)'),
    ].join('\n');
  }

  function fallbackCopy(text) {
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;left:0;top:0;opacity:0;pointer-events:none';
    document.body.appendChild(field);
    field.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch (_) {}
    field.remove();
    return copied;
  }

  async function copyText(text) {
    if (navigator.clipboard?.writeText) {
      try { await navigator.clipboard.writeText(text); return true; } catch (_) {}
    }
    return fallbackCopy(text);
  }

  let toastTimer = 0;
  function showToast(message) {
    if (status) status.textContent = message;
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-show'), 3200);
  }

  function validate() {
    if (!val('of-company')) {
      showToast('업체명을 먼저 입력해 주세요.');
      document.getElementById('of-company')?.focus();
      return false;
    }
    if (!val('of-manager')) {
      showToast('담당자 성함 / 직함을 먼저 입력해 주세요.');
      document.getElementById('of-manager')?.focus();
      return false;
    }
    return true;
  }

  async function submit(withKakao) {
    if (!validate()) return;
    const text = buildText();
    const copied = await copyText(text);
    const hasKakao = typeof KAKAO_CHANNEL_URL === 'string' && KAKAO_CHANNEL_URL.trim() !== '';
    if (copied && withKakao && hasKakao) {
      window.open(KAKAO_CHANNEL_URL, '_blank', 'noopener');
      showToast('주문 양식이 복사되었습니다. 열린 카카오톡 채널 채팅창에 붙여넣어 보내 주세요.');
    } else if (copied) {
      showToast('주문 양식이 복사되었습니다. 카카오톡 채널 채팅창에 붙여넣어 보내 주세요.');
    } else {
      showToast('자동 복사가 되지 않았어요. 아래 문의 내용을 길게 눌러 복사해 주세요.');
    }
  }

  btnKakao?.addEventListener('click', () => submit(true));
  btnOnly?.addEventListener('click', () => submit(false));
})();
