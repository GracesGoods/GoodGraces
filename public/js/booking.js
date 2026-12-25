import { dayName, dayOfMonth, hourName, hoursLeft, monthOf, moonShape, startOf } from './booking-calendar.js';
import { HOURS, MONTHS_AHEAD, READINGS } from './booking-options.js';
import { moonPhaseName } from './moon-phase.js';

function make(tag, props, children = []) {
  const { data = {}, ...rest } = props;
  const element = Object.assign(document.createElement(tag), rest);
  Object.entries(data).forEach(([name, value]) => element.setAttribute(name, value));
  element.append(...children);
  return element;
}

const button = (props, children, onclick) => make('button', { type: 'button', onclick, ...props }, children);

function moon(day) {
  const picture = document.createElement('span');
  picture.className = 'moon';
  picture.innerHTML = `<svg viewBox="-11 -11 22 22" aria-hidden="true"><circle r="10"/><path d="${moonShape(day)}"/></svg>`;
  return picture;
}

/**
 * A prototype of booking a reading: choose a reading, a night and a time, and
 * leave a name and email. Nothing typed here is saved or sent anywhere.
 */
export function createBooking(currentTime) {
  const page = document.getElementById('booking-page');
  const empty = () => ({ reading: null, day: null, hour: null, name: '', email: '' });
  let choice = empty();
  let monthsAhead = 0;

  function show(title, step, back, content) {
    page.textContent = '';
    const heading = make('h2', { id: 'booking-title', tabIndex: -1, textContent: title });
    page.append(
      make('p', { className: 'step', textContent: step ? `Step ${step} of 3` : '' }),
      heading,
      ...content,
      ...(back ? [button({ className: 'back', textContent: 'Back' }, [], back)] : []),
    );
    if (page.parentNode.parentNode.classList.contains('open')) heading.focus({ preventScroll: true });
  }

  function chooseReading() {
    show('Choose your reading', 1, null, [
      make('div', { className: 'readings' }, READINGS.map((reading) => button(
        { className: 'pick', data: { 'aria-pressed': reading === choice.reading } },
        [
          make('strong', { textContent: reading.name }),
          make('span', { textContent: `${reading.minutes} minutes` }),
          make('em', { textContent: reading.about }),
        ],
        () => { choice.reading = reading; chooseNight(); },
      ))),
    ]);
  }

  function chooseNight(focusOn) {
    const now = currentTime();
    const month = monthOf(now, monthsAhead);
    const free = (day) => hoursLeft(day, HOURS, now).length > 0;
    // Start on the first free night, so the times are there from the beginning.
    if (choice.day === null) choice.day = [...month.days, ...monthOf(now, monthsAhead + 1).days].find(free);
    const turn = (by) => () => { monthsAhead += by; chooseNight(by < 0 ? '.earlier' : '.later'); };
    const days = month.days.map((day) => button({
      className: 'pick day',
      disabled: !free(day),
      data: { 'aria-pressed': day === choice.day, 'aria-label': `${dayName(day)}, ${moonPhaseName(startOf(day, 12))} moon`, 'data-day': day },
    }, [String(dayOfMonth(day)), moon(day)], () => {
      choice.day = day;
      choice.hour = null;
      chooseNight(`[data-day="${day}"]`);
    }));
    days[0].style.gridColumnStart = month.startsOn + 1;

    show('Choose your night', 2, chooseReading, [
      make('div', { className: 'month' }, [
        button({ className: 'earlier', textContent: '‹', disabled: monthsAhead === 0, data: { 'aria-label': 'Earlier month' } }, [], turn(-1)),
        make('span', { textContent: month.title, data: { 'aria-live': 'polite' } }),
        button({ className: 'later', textContent: '›', disabled: monthsAhead === MONTHS_AHEAD, data: { 'aria-label': 'Later month' } }, [], turn(1)),
      ]),
      make('div', { className: 'calendar' }, [
        ...['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((letter) => make('b', { textContent: letter, data: { 'aria-hidden': 'true' } })),
        ...days,
      ]),
      make('p', { className: 'chosen', textContent: `${dayName(choice.day)}, the night of the ${moonPhaseName(startOf(choice.day, 12))} moon` }),
      make('div', { className: 'times' }, hoursLeft(choice.day, HOURS, now).map((hour) => button(
        { className: 'pick', textContent: hourName(hour), data: { 'aria-pressed': hour === choice.hour } },
        [],
        () => { choice.hour = hour; giveName(); },
      ))),
    ]);
    const target = focusOn && page.querySelector(focusOn);
    if (target && !target.disabled) target.focus({ preventScroll: true });
  }

  const summary = () => make('p', {
    className: 'chosen',
    textContent: `${choice.reading.name}, ${choice.reading.minutes} minutes. ${dayName(choice.day)} at ${hourName(choice.hour)}, Salem time.`,
  });

  function giveName() {
    const field = (label, name, type) => make('label', {}, [
      label,
      make('input', {
        name, type, required: true, autocomplete: name, value: choice[name],
        oninput: (event) => { choice[name] = event.target.value; },
      }),
    ]);
    // Handled here rather than as a form submission, which some embedded previews block.
    const form = make('form', {
      onsubmit: (event) => event.preventDefault(),
      onkeydown: (event) => {
        if (event.key !== 'Enter' || event.target.tagName !== 'INPUT') return;
        event.preventDefault();
        reserve();
      },
    }, [
      field('Your name', 'name', 'text'),
      field('Your email', 'email', 'email'),
      button({ className: 'reserve', textContent: 'Reserve my reading' }, [], () => reserve()),
    ]);
    const reserve = () => { if (form.reportValidity()) finish(); };
    show('Who are the cards for?', 3, () => chooseNight(), [summary(), form]);
  }

  function finish() {
    const done = [
      summary(),
      make('p', { className: 'chosen', textContent: `Grace will see you on the night of the ${moonPhaseName(startOf(choice.day, 12))} moon.` }),
      button({ className: 'reserve', textContent: 'Start again' }, [], chooseReading),
    ];
    choice = empty();
    monthsAhead = 0;
    show('The cards are waiting', 0, null, done);
  }

  chooseReading();
}
