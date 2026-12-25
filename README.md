# Good Graces

The homepage for a tarot reading business in Salem, Massachusetts.

## See it on your computer

You need [Node.js](https://nodejs.org) 20 or newer. In this folder, run:

```bash
npm start
```

Then open http://localhost:3000. There is nothing to install first. Press Ctrl+C to stop.

## Put it online

`.github/workflows/pages.yml` puts the `public` folder on GitHub Pages every time the main branch changes.
It needs one setting, once: in the repository's **Settings > Pages**, set **Source** to **GitHub Actions**.

## Change how it looks

- **Colors, fonts, brightness, speeds and pauses:** `public/css/settings.css`
- **Spooky messages:** `public/data/spooky-messages.json`
- **Turning features on or off for testing:** `public/config.js`
- **Tarot cards:** the names and meanings are in `public/data/tarot-cards.json` and the pictures are in `public/art/tarot/`. `SOURCE.md` there says where the pictures came from and how to swap the deck.
- **The "What is Tarot?" text:** `public/index.html`, under `about-tarot`. "Who is Grace?" is under `about-grace`, with the picture in `public/art/grace.webp`. It is a draft that Grace should check.
- **The words on the hanging signs, and the page each one opens:** `public/js/sign-list.js`. The words each one shows are in `public/index.html`.
- **Booking prototype:** the sample readings and hours are in `public/js/booking-options.js`. Nothing typed into it is saved or sent.

The test switches also work in the address bar, for one visit at a time:

| Address | What it does |
|---|---|
| `/?alwaysPlayIntro=0` | Skips the dark opening if it has already played in this browser session. Normally it plays every time the page loads. |
| `/?skipGreeting=1` | Goes straight to the spooky messages |
| `/?stringLights=0&sign=0&candle=0` | Turns those features off |
| `/?weather=light snow and fog` | Shows the weather you describe. Try `clear`, `partly cloudy`, `cloudy`, `fog` or `heavy rain`. Normally it follows the live weather in Salem. |
| `/?santaHats=on` | Puts the Santa hats on, or `off`. Normally they appear in December. |
| `/?elf=on` | Shows the elf on the shelf, or `off`. Normally he appears in December. |
| `/?fire=0` | Puts out the fireplace |
| `/?visitor=tomorrow` | Greets a made-up visitor with a reading tomorrow |
| `/?pretendNow=2026-10-31T20:00:00-04:00` | Shows the moon and greeting for that moment |

Made-up visitors: `none`, `new`, `newInSalem`, `returning`, `returningInSalem`, `nickname`, `recent`,
`threeMonths`, `longAgo`, `ready`, `today`, `tomorrow`, `later`.

## How the room works

The room is a set of still pictures made in Blender, stacked with live layers. The sky is behind the
clear window glass. The string lights, signs, horoscope wheel and flames are in front. The beam is fixed to the top of the window
and the table to the bottom. Nothing is stretched: a wider window shows more of the room.

`public/art/layout.json` is exported from Blender and says where the candles, wheel, windows, bulbs, chameleons, dog, elf, fire, lamps and tarot cards are.
`public/js/art.js` lists the picture files. **The current pictures are stand-ins** from room version 8, which is not final yet.

The weather comes from the US National Weather Service, which is free and needs no key. The page asks the
station at Beverly airport, then Boston, every 10 minutes. If neither answers, the sky is dry and partly cloudy.

## Not connected yet

Google sign-in, the visitor database, the name check and visitor location. `public/js/visitor.js` marks
where they go. The greeting rules in `public/js/greeting.js` are ready for the server to use.

## Tests

`npm test` checks every greeting, the Salem date rules, the moon phases, the falling signs, the wheel,
and that the room and signs fit every window size.

Fonts: IM Fell English (SIL Open Font License) and Yellowtail (Apache License 2.0). Licenses are in `public/fonts/`.
