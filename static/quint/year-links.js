function expandYear(hash) {
  const panel = document.getElementById(hash.slice(1));
  if (panel?.matches('details.cohort')) panel.open = true;
}
document.querySelector('.cohort-links')?.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (link && !event.ctrlKey && !event.metaKey && !event.shiftKey) expandYear(link.hash);
});
window.addEventListener('hashchange', () => expandYear(location.hash));
expandYear(location.hash);
