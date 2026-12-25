// The live weather in Salem, from the US National Weather Service. It is free to
// use and needs no key. The nearest weather stations are asked in turn.
const STATIONS = ['KBVY', 'KBOS']; // Beverly airport, about 4 miles away, then Boston
const ADDRESS = (station) => `https://api.weather.gov/stations/${station}/observations/latest`;
const STALE = 3 * 60 * 60 * 1000;  // older reports say nothing about now
const PATIENCE = 10000;
const CHECK_EVERY = 10 * 60 * 1000;

const SNOW = /snow|flurr|blizzard|sleet|ice pellets|wintry/;
const RAIN = /rain|drizzle|shower|thunderstorm/;

// Cloud cover, from 0 to 1. Weather stations use the short codes.
const COVER = { CLR: 0, SKC: 0, FEW: 0.2, SCT: 0.45, BKN: 0.75, OVC: 1, VV: 1 };
const COVER_WORDS = [
  [/partly|partial|scattered/, 0.45], [/mostly clear|a few clouds|fair/, 0.2], [/mostly cloudy|broken/, 0.75],
  [/overcast|cloudy/, 1], [/clear|sunny/, 0],
];
const USUAL_COVER = 0.45; // when nobody says

/**
 * Reads weather out of plain words, such as "Light Snow and Fog". Returns
 * { kind: 'snow', 'rain' or 'dry', light, heavy, fog: 0 to 1, clouds: 0 to 1 }.
 */
export function readWords(text) {
  // Blowing snow is wind, not snowfall. "Freezing rain" stays rain.
  const words = text.toLowerCase().replace(/_/g, ' ').replace(/(blowing|drifting) snow/g, '');
  const kind = SNOW.test(words) ? 'snow' : RAIN.test(words) ? 'rain' : 'dry';
  const cover = COVER_WORDS.find(([pattern]) => pattern.test(words));
  let fog = 0;
  if (/mist|haze|smoke/.test(words)) fog = 0.5;
  else if (/fog/.test(words)) fog = 0.9;
  return {
    kind,
    light: /light|drizzle|flurr/.test(words),
    heavy: /heavy|blizzard/.test(words),
    fog,
    clouds: cover ? cover[1] : kind === 'dry' ? USUAL_COVER : 1,
  };
}

/** Reads a weather station's report the same way. Null if it says nothing about now. */
export function readReport(report, now) {
  const { timestamp, textDescription, presentWeather, cloudLayers, visibility } = (report && report.properties) || {};
  if (!timestamp || now - Date.parse(timestamp) > STALE) return null;
  const nearby = /vicinity/i;
  const words = (presentWeather || [])
    .filter((item) => item && item.weather && !item.inVicinity && !nearby.test(item.modifier || ''))
    .map(({ intensity, modifier, weather }) => `${intensity || ''} ${modifier || ''} ${weather}`);
  if (textDescription && !nearby.test(textDescription)) words.push(textDescription);
  const layers = (cloudLayers || []).map(({ amount }) => COVER[amount]).filter((cover) => cover !== undefined);
  if (!words.length && !layers.length) return null;
  const weather = readWords(words.join(', '));
  if (layers.length) weather.clouds = Math.max(...layers);
  // How far one can see, in meters, says how thick the fog is.
  const sight = visibility && visibility.value;
  if (weather.fog && typeof sight === 'number') weather.fog = Math.max(0.35, Math.min(1, 1.05 - sight / 7000));
  return weather;
}

/** Salem's weather right now. Without an answer from any station, it is dry and partly cloudy. */
export async function liveWeather() {
  for (const station of STATIONS) {
    const stop = window.AbortController ? new AbortController() : null;
    const timer = setTimeout(() => stop && stop.abort(), PATIENCE);
    try {
      const response = await fetch(ADDRESS(station), stop ? { signal: stop.signal } : {});
      const weather = response.ok ? readReport(await response.json(), Date.now()) : null;
      if (weather) return weather;
    } catch {
      // No answer. Try the next station.
    } finally {
      clearTimeout(timer);
    }
  }
  return readWords('');
}

/** Calls show(weather) now and whenever it is checked again. The setting is "live" or words to read. */
export function followWeather(setting, show) {
  if (setting !== 'live') {
    show(readWords(setting));
    return;
  }
  const check = async () => { if (!document.hidden) show(await liveWeather()); };
  check();
  setInterval(check, CHECK_EVERY);
}
