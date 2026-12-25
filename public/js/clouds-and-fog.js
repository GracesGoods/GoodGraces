const CLEARLY = 0.45; // up to this much cover, the clouds are separate and thin

/** Fades the clouds and fog in or out to match the weather. Both run from 0 to 1. */
export function showCloudsAndFog({ clouds, fog }) {
  const { style } = document.getElementById('stage');
  style.setProperty('--clouds-now', Math.min(1, clouds / CLEARLY));
  // Beyond that, a gray blanket closes over the stars and the moon.
  style.setProperty('--overcast-now', Math.max(0, (clouds - CLEARLY) / (1 - CLEARLY)));
  style.setProperty('--fog-now', fog);
}
