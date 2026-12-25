import assert from 'node:assert/strict';
import test from 'node:test';
import { isDecember } from '../public/js/salem-time.js';
import { readReport, readWords } from '../public/js/weather.js';

const NOW = Date.parse('2026-12-25T12:00:00Z');
const report = (textDescription, presentWeather = [], timestamp = '2026-12-25T11:54:00Z') => (
  { properties: { timestamp, textDescription, presentWeather } });
const kind = (...args) => { const weather = readReport(report(...args), NOW); return weather && weather.kind; };

test('reads snow, rain and dry weather from a report', () => {
  assert.equal(kind('Light Snow', [{ intensity: 'light', modifier: null, weather: 'snow' }]), 'snow');
  assert.equal(kind('Rain and Fog/Mist', [{ intensity: null, weather: 'rain' }, { weather: 'fog_mist' }]), 'rain');
  assert.equal(kind('Cloudy', [{ intensity: 'light', weather: 'drizzle' }]), 'rain');
  assert.equal(kind('Rain and Snow'), 'snow');
  assert.equal(kind('Freezing Rain'), 'rain');
  assert.equal(kind('Mostly Cloudy'), 'dry');
  assert.equal(kind('Blowing Snow', [{ modifier: 'blowing', weather: 'blowing_snow' }]), 'dry');
  assert.equal(kind('Clear', [{ intensity: null, weather: 'rain', inVicinity: true }]), 'dry');
  assert.equal(readReport(report('Heavy Snow'), NOW).heavy, true);
});

test('reads cloud cover and fog', () => {
  // As Beverly airport reported it on Christmas 2026, 12:55 AM.
  const beverly = {
    properties: {
      timestamp: '2026-12-25T11:55:00Z', textDescription: 'Heavy Rain and Fog/Mist',
      presentWeather: [{ intensity: 'heavy', modifier: null, weather: 'rain' }, { intensity: null, modifier: null, weather: 'fog_mist' }],
      cloudLayers: [{ amount: 'FEW' }, { amount: 'BKN' }, { amount: 'OVC' }], visibility: { value: 3218.69 },
    },
  };
  const weather = readReport(beverly, NOW);
  assert.deepEqual([weather.kind, weather.heavy, weather.clouds], ['rain', true, 1]);
  assert.ok(weather.fog > 0.5 && weather.fog < 0.7);
  const cover = (words) => readWords(words).clouds;
  assert.ok(cover('Clear') === 0 && cover('Mostly Clear') < cover('Partly Cloudy'));
  assert.ok(cover('Partly Cloudy') < cover('Mostly Cloudy') && cover('Mostly Cloudy') < cover('Cloudy'));
  assert.ok(readWords('Fog').fog > readWords('Fog/Mist').fog && readWords('Cloudy').fog === 0);
});

test('ignores old and empty reports', () => {
  assert.equal(kind('Snow', [], '2026-12-25T06:00:00Z'), null);
  assert.equal(kind('', []), null);
  assert.equal(readReport({}, NOW), null);
});

test('December begins and ends at midnight in Salem', () => {
  assert.equal(isDecember(Date.parse('2026-12-01T04:59:00Z')), false);
  assert.equal(isDecember(Date.parse('2026-12-01T05:01:00Z')), true);
  assert.equal(isDecember(Date.parse('2027-01-01T04:59:00Z')), true);
  assert.equal(isDecember(Date.parse('2027-01-01T05:01:00Z')), false);
});
