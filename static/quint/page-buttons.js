(() => {
  const groups = [...document.querySelectorAll('.page-buttons')].filter(group => group.childElementCount > 1);
  const widths = new WeakMap();
  function arrange(group) {
    // Measure the natural flex layout before switching to equal cells.
    group.classList.remove('is-wrapped', 'is-narrow');
    const first = group.firstElementChild;
    if (group.lastElementChild.offsetTop === first.offsetTop) return;
    const em = parseFloat(getComputedStyle(first).fontSize);
    group.classList.toggle('is-narrow', group.clientWidth < 26 * em);
    group.classList.add('is-wrapped');
  }
  const observer = new ResizeObserver(entries => {
    for (const {target, contentRect} of entries) {
      if (widths.get(target) === contentRect.width) continue;
      widths.set(target, contentRect.width);
      arrange(target);
    }
  });
  groups.forEach(group => observer.observe(group));
  document.fonts.ready.then(() => groups.forEach(arrange));
})();
