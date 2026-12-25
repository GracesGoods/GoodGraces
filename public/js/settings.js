import defaults from '../config.js';

const ON = ['1', 'true', 'on', 'yes'];

/** The test switches from config.js, with any overrides from the address bar. */
export function readConfig(search = location.search) {
  const config = { ...defaults };
  for (const [key, value] of new URLSearchParams(search)) {
    if (!Object.prototype.hasOwnProperty.call(defaults, key)) continue;
    config[key] = typeof defaults[key] === 'boolean' ? ON.includes(value.toLowerCase()) : value;
  }
  return config;
}

/** A setting from css/settings.css, as text. */
export function cssText(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export const cssNumber = (name) => parseFloat(cssText(name));

/** A time setting in milliseconds. Browsers may rewrite 0.08s as .08s or 80ms. */
export function cssTime(name) {
  const text = cssText(name);
  return parseFloat(text) * (text.endsWith('ms') ? 1 : 1000);
}

export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
