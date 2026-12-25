/** An information section that opens over the dimmed room. Any click, or Escape, closes it. */
export function createSection(id) {
  const section = document.getElementById(id);
  let opener = null;

  function close() {
    section.classList.remove('open');
    if (opener) opener.focus({ preventScroll: true });
  }

  section.addEventListener('click', () => {
    if (!String(window.getSelection())) close(); // selecting words is not a click
  });
  section.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') event.preventDefault();
    if (event.key === 'Escape' || event.key === 'Enter') { event.preventDefault(); close(); }
  });

  return {
    open(from) {
      opener = from;
      section.classList.add('open');
      section.scrollTop = 0;
      section.focus({ preventScroll: true });
    },
  };
}
