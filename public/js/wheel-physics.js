// A wheel of fortune. Angles are in degrees, clockwise, and speed in degrees a second.

const PUSH = 190;          // speed added by each tap
const TOP_SPEED = 1500;
const DRAG = 0.32;         // slows a fast wheel
const RUB = 26;            // slows a slow wheel
const NOTCH = 85;          // pull of the notches that settle it on a symbol
const STEP = 1 / 240;

export class Wheel {
  constructor(symbols) {
    this.symbols = symbols;
    this.segment = 360 / symbols;
    this.angle = 0;
    this.speed = 0;
    this.left = 0;
  }

  push(strength = 1) {
    this.speed = Math.min(TOP_SPEED, this.speed + PUSH * strength);
  }

  /** How far the nearest symbol is past the top. */
  get offset() {
    return this.angle - Math.round(this.angle / this.segment) * this.segment;
  }

  get still() {
    return Math.abs(this.speed) < 0.6 && Math.abs(this.offset) < 0.25;
  }

  /** Which symbol is at the top, counting clockwise from the one that starts there. */
  get top() {
    const turns = Math.round(this.angle / this.segment);
    return ((-turns % this.symbols) + this.symbols) % this.symbols;
  }

  advance(seconds) {
    this.left += Math.min(seconds, 0.05);
    for (; this.left >= STEP; this.left -= STEP) {
      const notch = -NOTCH * Math.sin((this.offset / this.segment) * 2 * Math.PI);
      const rub = RUB * Math.tanh(this.speed / 9);
      this.speed += (notch - rub - DRAG * this.speed) * STEP;
      this.angle += this.speed * STEP;
      if (this.still) {
        this.angle = Math.round(this.angle / this.segment) * this.segment;
        this.speed = 0;
        this.left = 0;
        return;
      }
    }
  }
}
