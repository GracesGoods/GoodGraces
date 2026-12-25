// Test switches.
//
// Change a value here, or override it for one visit in the address bar:
//   http://localhost:3000/?skipGreeting=1&stringLights=0
// Use 1 or 0 for on or off.
export default {
  candle: true,
  stringLights: true,
  sign: true,
  sky: true,
  spookyMessages: true,
  fire: true,

  // Outside the windows: "live" follows the weather in Salem. To see something
  // else, describe it: "clear", "partly cloudy", "cloudy", "fog", "light snow", or
  // "heavy rain and fog".
  weather: 'live',

  // The chameleons' Santa hats: "december", "on" or "off".
  santaHats: 'december',

  // The elf on the shelf: "december", "on" or "off".
  elf: 'december',

  // Go straight from the candle lighting to the spooky messages.
  skipGreeting: false,

  // The dark opening and greeting play every time the page loads or is refreshed.
  // Turn this off to play them only once per browser session.
  alwaysPlayIntro: true,

  // Which made-up visitor to greet. See js/test-visitors.js for the names.
  // "none" is somebody who has not signed in.
  visitor: 'none',

  // Pretend it is another moment, such as "2026-10-31T20:00:00-04:00".
  // Affects the greeting, the moon, the Santa hats, the elf and the booking dates.
  pretendNow: '',
};
