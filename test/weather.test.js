import assert from 'node:assert/strict';
import test from 'node:test';
import { isDecember } from '../public/js/salem-time.js';
import { readReport } from '../public/js/weather.js';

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
  assert.equal(kind('Mostly Cloudy'), 'clear');
  assert.equal(kind('Blowing Snow', [{ modifier: 'blowing', weather: 'blowing_snow' }]), 'clear');
  assert.equal(kind('Clear', [{ intensity: null, weather: 'rain', inVicinity: true }]), 'clear');
  assert.equal(readReport(report('Heavy Snow'), NOW).heavy, true);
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
