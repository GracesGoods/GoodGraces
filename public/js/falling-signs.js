// The physics of a string of boards, each hanging by chains from the one above.
// Seen from the side, each board is a stiff rod. "y" is down and "z" is toward
// the visitor. Angles are 0 when hanging straight and grow as the bottom of the
// board swings away from the visitor. Lengths are in boards, time in seconds.

const GRAVITY = 28;        // a board about a foot tall in ordinary gravity
const FOLDED = 2.0;        // angle at which a board waits, hidden behind the one above
const LET_GO = 0.35;       // the next board drops when this one has nearly swung down
const AIR_DRAG = 2.6;      // how quickly the swinging dies away
const STEP = 1 / 240;
const ROLL_TIME = 0.3;     // seconds to roll up one board

export class FallingSigns {
  constructor(count, random = Math.random) {
    this.count = count;
    this.random = random;
    this.boards = [];       // the boards that are out, top one first
    this.open = false;
    this.left = 0;          // time not yet simulated
  }

  toggle() {
    this.open = !this.open;
    if (this.open) for (const board of this.boards) delete board.roll;
    if (this.open && !this.boards.length) this.drop();
  }

  /** True once nothing is moving. */
  get still() {
    if (!this.open) return this.boards.length === 0;
    return this.boards.length === this.count && this.boards.every((b, i) => {
      const above = this.boards[i - 1] || { y: 0, z: 0 };
      return Math.abs(b.y - b.oldY) + Math.abs(b.z - b.oldZ) < 0.00002
        && Math.abs(b.z - above.z) < 0.004 && b.age > 2.5;
    });
  }

  drop() {
    const above = this.boards[this.boards.length - 1] || { y: 0, z: 0 };
    const y = above.y + Math.cos(FOLDED);
    const z = above.z - Math.sin(FOLDED);
    this.boards.push({
      y, z, oldY: y, oldZ: z, age: 0, landed: false,
      lopsided: (this.random() < 0.5 ? -1 : 1) * (1.5 + this.random() * 2), // degrees
    });
  }

  angle(i) {
    const above = this.boards[i - 1] || { y: 0, z: 0 };
    return Math.atan2(above.z - this.boards[i].z, this.boards[i].y - above.y);
  }

  /** Sideways rocking, because the two chains never pull tight together. */
  tilt(i) {
    const { age, lopsided } = this.boards[i];
    return lopsided * Math.exp(-2.4 * age) * Math.cos(11 * age);
  }

  advance(seconds) {
    this.left += Math.min(seconds, 0.05); // after a pause, carry on rather than leap
    for (; this.left >= STEP; this.left -= STEP) this.step();
  }

  step() {
    const { boards } = this;
    const keep = Math.exp(-AIR_DRAG * STEP);
    for (const b of boards) {
      b.age += STEP;
      const speedY = (b.y - b.oldY) * keep;
      const speedZ = (b.z - b.oldZ) * keep;
      [b.oldY, b.oldZ] = [b.y, b.z];
      b.y += speedY + GRAVITY * STEP * STEP;
      b.z += speedZ;
    }

    const last = boards.length - 1;
    if (!this.open && last >= 0) {
      // Rolling up: the lowest board is folded behind the one above, then the next.
      const b = boards[last];
      if (!b.roll) b.roll = { from: this.angle(last), time: 0 };
      b.roll.time += STEP;
      const t = Math.min(1, b.roll.time / ROLL_TIME);
      const angle = b.roll.from + (FOLDED - b.roll.from) * t * t * (3 - 2 * t);
      const above = boards[last - 1] || { y: 0, z: 0 };
      b.y = above.y + Math.cos(angle);
      b.z = above.z - Math.sin(angle);
      if (t === 1) boards.pop();
    }

    // Chains and boards do not stretch. Each correction is shared with the board above.
    for (let pass = 0; pass < 12; pass++) {
      boards.forEach((b, i) => {
        const above = boards[i - 1];
        const dy = b.y - (above ? above.y : 0);
        const dz = b.z - (above ? above.z : 0);
        const length = Math.hypot(dy, dz) || 1;
        const pull = (length - 1) / length;
        const share = above ? 0.5 : 1;
        b.y -= dy * pull * share;
        b.z -= dz * pull * share;
        if (above) {
          above.y += dy * pull * share;
          above.z += dz * pull * share;
        }
      });
    }

    if (this.open && boards.length < this.count && boards.length
        && (boards[boards.length - 1].landed || this.angle(boards.length - 1) < LET_GO)) {
      boards[boards.length - 1].landed = true;
      this.drop();
    }
  }
}
