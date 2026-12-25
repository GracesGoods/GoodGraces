/** Shows one frame of an animation strip, whose frames sit side by side in one picture. */
export function createStrip(element, frames) {
  // A chameleon's hat is a second strip that moves along with the first.
  const images = [...element.querySelectorAll('img')];
  images.forEach((image) => { image.style.width = `${frames * 100}%`; });
  let shown = -1;
  return function show(frame) {
    const next = Math.max(0, Math.min(frames - 1, Math.round(frame)));
    if (next === shown) return;
    shown = next;
    images.forEach((image) => { image.style.transform = `translateX(${-100 * next / frames}%)`; });
  };
}
