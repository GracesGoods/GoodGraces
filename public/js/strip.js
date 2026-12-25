/** Shows one frame of an animation strip, whose frames sit side by side in one picture. */
export function createStrip(element, frames) {
  const image = element.querySelector('img');
  image.style.width = `${frames * 100}%`;
  let shown = -1;
  return function show(frame) {
    const next = Math.max(0, Math.min(frames - 1, Math.round(frame)));
    if (next === shown) return;
    shown = next;
    image.style.transform = `translateX(${-100 * next / frames}%)`;
  };
}
