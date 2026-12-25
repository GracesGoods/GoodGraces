// The live weather in Salem, from the US National Weather Service. It is free to
// use and needs no key. The nearest weather stations are asked in turn.
const STATIONS = ['KBVY', 'KBOS']; // Beverly airport, about 4 miles away, then Boston
const ADDRESS = (station) => `https://api.weather.gov/stations/${station}/observations/latest`;
const STALE = 3 * 60 * 60 * 1000;  // older reports say nothing about now
const PATIENCE = 10000;

const SNOW = /snow|flurr|blizzard|sleet|ice pellets|wintry/;
const RAIN = /rain|drizzle|shower|thunderstorm/;

/** Turns a weather report into { kind: 'snow', 'rain' or 'clear', heavy, light }, or null if it says nothing. */
export function readReport(report, now) {
  const { timestamp, textDescription, presentWeather } = (report && report.properties) || {};
  if (!timestamp || now - Date.parse(timestamp) > STALE) return null;
  const falling = (presentWeather || []).filter((item) => item && item.weather && !item.inVicinity && item.modifier !== 'in_vicinity');
  if (!textDescription && !falling.length) return null;
  const words = [
    ...falling.map(({ intensity, weather }) => `${intensity || ''} ${weather}`),
    /vicinity/i.test(textDescription || '') ? '' : textDescription,
  ].join(' ').toLowerCase().replace(/_/g, ' ');
  // Blowing snow is wind, not snowfall. "Freezing rain" stays rain.
  const falls = words.replace(/(blowing|drifting) snow/g, '');
  const kind = SNOW.test(falls) ? 'snow' : RAIN.test(falls) ? 'rain' : 'clear';
  return { kind, light: /light|drizzle|flurr/.test(falls), heavy: /heavy|blizzard/.test(falls) };
}

/** Salem's weather right now. Without an answer from any station, it is clear. */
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
  return { kind: 'clear' };
}
