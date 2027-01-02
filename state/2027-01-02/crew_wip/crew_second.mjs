// The crew's walk written a second time, from the Lean statements alone: the walk CrewReader.markWalk 820 with the hop of
// LinkCrew.crewHop 207 and the rule CrewReader.markRule 789, on the beat of StraightLine.frame 157 and by the words of
// ReadCharge.inFrame 444. It stands beside crew.mjs in the gate. It calls no WebAssembly and shares no line with that
// file. It forms no matrix for a set of walkers: every hop, every meeting and every read acts on the amplitudes by itself.
//
// It holds every place of a box. A walk is the real parts and the imaginary parts of psi(spins, places), at
// spins + 2^n * (place of walker 0 + cells * (place of walker 1 + ...)), a place being x + side * (y + side * z), and the
// spin of walker 0 is the highest bit of `spins`.

// ---- words (ReadCharge.upAt, downAt, electronWord, neutrinoWord) ---------------------------------------------------

const turnedOver = (w) => w.map((b) => !b);
export const electronWord = [false, false, false, false, true];
export const neutrinoWord = [false, false, false, true, false];
export const positronWord = turnedOver(electronWord);
export const upAt = (c) => [c !== 0, c !== 1, c !== 2, true, false];
export const downAt = (c) => [c !== 0, c !== 1, c !== 2, false, true];

// Whether a word is read in frame f: one, with the sign of its beat bit, or nothing.
export function inFrame(f, w) {
  const sg = (b) => (b ? 1 : -1);
  return (sg(w[3]) + sg(w[f])) / 2;
}

// The angles of the words' law in frame f, as the pair cos, sin: a read turns by theta r, a meeting by theta r r'.
const THETA = Math.PI / 60;
const byAngle = (x) => [Math.cos(x), Math.sin(x)];
export function wordsIn(f, words) {
  const r = words.map((w) => inFrame(f, w));
  return { read: (j) => byAngle(THETA * r[j]), meet: (j, k) => byAngle(THETA * r[j] * r[k]) };
}

// ---- the fifteen hops (StraightLine.frame) -------------------------------------------------------------------------

// Frame f takes the axes a b c b a, turned f places, by one, one, two, one and one half-cells.
export const subSteps = [];
for (let f = 0; f < 3; f++) [0, 1, 2, 1, 0].forEach((a, i) => subSteps.push({ f, axis: (a + f) % 3, size: i === 2 ? 2 : 1 }));

// ---- the walk ------------------------------------------------------------------------------------------------------

// sigma_x, sigma_y and sigma_z on a spin (p, q): the first has (q, p), the second (-i q, i p) and the third (p, -q).
// Each is: which of the two stands in the upper place, and what multiplies the upper and the lower one.
const pauli = [
  { swaps: true, upper: [1, 0], lower: [1, 0] },
  { swaps: true, upper: [0, -1], lower: [0, 1] },
  { swaps: false, upper: [1, 0], lower: [-1, 0] },
];

export class Walk {
  constructor(walkers, side) {
    this.walkers = walkers;
    this.side = side;
    this.cells = side ** 3;
    this.spins = 2 ** walkers;
    this.tuples = this.cells ** walkers;
    this.re = new Float64Array(this.spins * this.tuples);
    this.im = new Float64Array(this.spins * this.tuples);
    this.nextRe = new Float64Array(this.re.length);
    this.nextIm = new Float64Array(this.re.length);
    // where each walker stands in each tuple of places
    this.stands = Array.from({ length: walkers }, (_, j) => (
      Uint16Array.from({ length: this.tuples }, (_, p) => Math.floor(p / this.cells ** j) % this.cells)));
    this.spinors = Array.from({ length: 4 }, () => new Float64Array(this.spins));
  }

  // The place `by` cells from s along an axis, round the box.
  moved(s, axis, by) {
    const step = this.side ** axis, x = Math.floor(s / step) % this.side;
    return s + step * (((x + by) % this.side + this.side) % this.side - x);
  }

  // The turn through `size` links on the way from s along an axis.
  along(links, axis, size, s) {
    let u = [1, 0];
    for (let i = 0; i < size; i++) {
      const [c, d] = links(axis, this.moved(s, axis, i));
      u = [u[0] * c - u[1] * d, u[0] * d + u[1] * c];
    }
    return u;
  }

  // One walker's hop. The part of its spin along the axis comes from `size` behind and the other part from `size` ahead;
  // each is turned by the links it crossed, the second against their way. links(axis, s) is this walker's turn from s to
  // the next place.
  hop(j, axis, size, links = null) {
    const { re, im, nextRe, nextIm } = this, { swaps, upper: [ar, ai], lower: [br, bi] } = pauli[axis];
    const block = this.spins * this.cells ** j, bit = this.spins >> (j + 1), up = swaps ? bit : 0, low = swaps ? 0 : bit;
    for (let s = 0; s < this.cells; s++) {
      const s1 = this.moved(s, axis, -size), s2 = this.moved(s, axis, size);
      const [fr, fi] = links ? this.along(links, axis, size, s1) : [1, 0];
      const [gr, gi] = links ? this.along(links, axis, size, s) : [1, 0];
      for (let start = 0; start < re.length; start += block * this.cells) {
        const to = start + block * s, behind = start + block * s1, ahead = start + block * s2;
        for (let c = 0; c < block; c++) {
          if (c & bit) { c += bit - 1; continue; }
          const p = behind + c, q = ahead + c;
          // (psi + sigma psi) / 2 from behind
          const u0 = (re[p] + (ar * re[p + up] - ai * im[p + up])) / 2, v0 = (im[p] + (ar * im[p + up] + ai * re[p + up])) / 2;
          const u1 = (re[p + bit] + (br * re[p + low] - bi * im[p + low])) / 2;
          const v1 = (im[p + bit] + (br * im[p + low] + bi * re[p + low])) / 2;
          // (psi - sigma psi) / 2 from ahead
          const x0 = (re[q] - (ar * re[q + up] - ai * im[q + up])) / 2, y0 = (im[q] - (ar * im[q + up] + ai * re[q + up])) / 2;
          const x1 = (re[q + bit] - (br * re[q + low] - bi * im[q + low])) / 2;
          const y1 = (im[q + bit] - (br * im[q + low] + bi * re[q + low])) / 2;
          if (!links) {
            nextRe[to + c] = u0 + x0;
            nextIm[to + c] = v0 + y0;
            nextRe[to + c + bit] = u1 + x1;
            nextIm[to + c + bit] = v1 + y1;
            continue;
          }
          nextRe[to + c] = (fr * u0 - fi * v0) + (gr * x0 + gi * y0);
          nextIm[to + c] = (fr * v0 + fi * u0) + (gr * y0 - gi * x0);
          nextRe[to + c + bit] = (fr * u1 - fi * v1) + (gr * x1 + gi * y1);
          nextIm[to + c + bit] = (fr * v1 + fi * u1) + (gr * y1 - gi * x1);
        }
      }
    }
    Object.assign(this, { re: nextRe, im: nextIm, nextRe: re, nextIm: im });
  }

  // At one tuple of places, cos - i sin A_j A_k ... on the spins of the walkers given, A the line
  // (sigma_x + sigma_y + sigma_z) / sqrt 3.
  turn(p, js, [cos, sin]) {
    if (sin === 0 && cos === 1) return;
    const { re, im, spins } = this, at = spins * p;
    let [xr, xi, yr, yi] = this.spinors;
    for (let c = 0; c < spins; c++) { xr[c] = re[at + c]; xi[c] = im[at + c]; }
    for (const j of js) {
      const bit = spins >> (j + 1), k = 1 / Math.sqrt(3);
      for (let c = 0; c < spins; c++) {
        if (c & bit) continue;
        const d = c + bit;
        yr[c] = k * (xr[c] + xr[d] + xi[d]);
        yi[c] = k * (xi[c] + xi[d] - xr[d]);
        yr[d] = k * (xr[c] - xi[c] - xr[d]);
        yi[d] = k * (xi[c] + xr[c] - xi[d]);
      }
      [xr, xi, yr, yi] = [yr, yi, xr, xi];
    }
    for (let c = 0; c < spins; c++) {
      const r = re[at + c], i = im[at + c];
      re[at + c] = cos * r + sin * xi[c];
      im[at + c] = cos * i - sin * xr[c];
    }
  }

  // The rule at every tuple of places: each pair that shares a place meets, and then each walker is read, the other way
  // where its mark is set. A law gives the pair cos, sin of each: law.read(j) and law.meet(j, k).
  rule(law, marks) {
    const all = Array.from({ length: this.walkers }, (_, j) => j), { stands } = this;
    const reads = all.map((j) => { const [c, s] = law.read(j); return [[j], [c, marks[j] ? -s : s]]; });
    const meets = all.flatMap((j) => all.slice(j + 1).map((k) => [[j, k], law.meet(j, k)]));
    for (let p = 0; p < this.tuples; p++) {
      for (const [[j, k], t] of meets) if (stands[j][p] === stands[k][p]) this.turn(p, [j, k], t);
      for (const [js, t] of reads) this.turn(p, js, t);
    }
  }

  // One beat. lawAt(h) and marksAt(h) are hop h's own; linksAt(h, j) are walker j's links there, or nothing.
  beat(lawAt, marksAt, linksAt = () => null) {
    subSteps.forEach(({ axis, size }, h) => {
      for (let j = 0; j < this.walkers; j++) this.hop(j, axis, size, linksAt(h, j));
      this.rule(lawAt(h), marksAt(h));
    });
  }
}
