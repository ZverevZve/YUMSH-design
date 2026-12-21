document.querySelectorAll('.ot').forEach((root, index) => {
  const steps = [...root.querySelectorAll('.ot-step')];
  const panels = [...root.querySelectorAll('.ot-panel')];
  const toggle = root.querySelector('.ot-all');
  let selected = steps.findIndex(step => step.getAttribute('aria-expanded') === 'true');
  let all = false;
  function show() {
    steps.forEach((step, i) => {
      const open = all || i === selected;
      step.setAttribute('aria-expanded', String(open));
      panels[i].hidden = !open;
    });
    toggle.textContent = all ? 'Свернуть этапы' : 'Показать все этапы';
  }
  steps.forEach((step, i) => {
    panels[i].id = 'tour-' + index + '-' + i;
    step.setAttribute('aria-controls', panels[i].id);
    step.addEventListener('click', () => {
      selected = i;
      all = false;
      show();
    });
    step.addEventListener('keydown', event => {
      const dir = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-1, ArrowDown:1}[event.key];
      if (!dir) return;
      event.preventDefault();
      const next = steps[(i + dir + steps.length) % steps.length];
      next.focus();
      next.click();
    });
  });
  toggle.addEventListener('click', () => { all = !all; show(); });
  show();
  root.querySelector('.ot-track').hidden = toggle.hidden = false;
});
