document.querySelectorAll('.sample-flip').forEach(button => {
  const flipper = button.querySelector('.sample-flipper');
  const label = button.querySelector('.sample-flip-label');
  const face = button.querySelector('.sample-face-label');
  const action = button.querySelector('.sample-action-label');
  button.addEventListener('click', () => {
    const back = flipper.classList.toggle('is-back');
    const next = back ? '명함 앞면 보기' : '명함 뒷면 보기';
    button.setAttribute('aria-pressed', String(back));
    button.setAttribute('aria-label', next);
    if (face && action) {
      face.textContent = back ? '뒷면' : '앞면';
      action.textContent = next;
    } else if (label) label.textContent = next;
  });
});
