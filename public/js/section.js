const FOCUSABLE = 'button:not([disabled]), input, textarea, a[href]';

/**
 * An information section that opens over the dimmed room. Any click, or Escape,
 * closes it. One marked data-stays, such as a form, only closes with its .close
 * button, Escape, or a click beside it.
 */
export function createSection(id) {
  const section = document.getElementById(id);
  const stays = section.hasAttribute('data-stays');
  let opener = null;

  function close() {
    section.classList.remove('open');
    if (opener) opener.focus({ preventScroll: true });
  }

  section.addEventListener('click', (event) => {
    if (stays) {
      if (event.target === section || event.target.closest('.close')) close();
    } else if (!String(window.getSelection())) close(); // selecting words is not a click
  });

  section.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' || (event.key === 'Enter' && !stays)) {
      event.preventDefault();
      close();
    }
    if (event.key !== 'Tab') return;
    // Keep the keyboard inside the section while it is open.
    const stops = stays ? [...section.querySelectorAll(FOCUSABLE)] : [];
    const last = stops[stops.length - 1];
    const current = document.activeElement;
    if (!stops.length) event.preventDefault();
    else if (event.shiftKey && (current === stops[0] || !stops.includes(current))) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && current === last) { event.preventDefault(); stops[0].focus(); }
  });

  return {
    open(from) {
      opener = from;
      section.querySelectorAll('img[data-src]').forEach((image) => {
        image.src = image.dataset.src;
        image.removeAttribute('data-src');
      });
      section.classList.add('open');
      section.scrollTop = 0;
      section.focus({ preventScroll: true });
    },
  };
}
