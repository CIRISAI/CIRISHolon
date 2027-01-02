// Makes run.js, the run that index.html draws: two things run into each other and pass, on the certified kernel for
// walkers that meet (engine/kernel/crew.mjs, brief 52).
//
//   node docs/crew/make.mjs
//
// The pair is run meeting, not meeting, and meeting with opposite charges. One reader serves both things, so each run is
// made at the reader's two marks, and what is kept is their mean.

import { writeFile } from 'node:fs/promises';
import { BEAT, WORDS, lawOfWords, makeCrew } from '../../engine/kernel/crew.mjs';

// The box is 24 half-cells wide and a thing stands on every other one, so it has twelve places along each axis.
const SIDE = 24, WIDE = SIDE / 2, PLACES = WIDE ** 3;
const FRAMES = 6, HOPS_A_FRAME = 5;

// A thing starts as a bell, in half-cells, with a wave of this many radians a half-cell.
const ALONG = 2, ACROSS = 3, WAVE = 0.8;

const sumOfSquares = (list) => list.reduce((sum, v) => sum + v * v, 0);
const unit = (wave) => {
  const length = Math.sqrt(sumOfSquares(wave));
  return wave.map((v) => v / length);
};

// ---- the start -----------------------------------------------------------------------------------------------------

// A thing centred at `x`, going right (1) or left (-1): its spin is the one that goes that way at light's speed. Four
// doubles a place, real and imaginary for each spin.
function bell(x, going) {
  const away = (a, b) => ((a - b + SIDE / 2) % SIDE + SIDE) % SIDE - SIDE / 2; // the short way round the box
  const wave = new Float64Array(4 * PLACES);
  for (let s = 0; s < PLACES; s++) {
    const dx = away(2 * (s % WIDE), x);
    const dy = away(2 * (Math.floor(s / WIDE) % WIDE), 0), dz = away(2 * Math.floor(s / WIDE ** 2), 0);
    const size = Math.exp(-((dx / ALONG) ** 2 + (dy / ACROSS) ** 2 + (dz / ACROSS) ** 2) / 4), turn = going * WAVE * dx;
    const re = size * Math.cos(turn), im = size * Math.sin(turn);
    wave.set([re, im, going * re, going * im], 4 * s);
  }
  return unit(wave);
}

// Every amplitude of a pair: where it stands in the state, and in the first one's wave and the second's.
function visit(each) {
  for (let t = 0, at = 0; t < PLACES; t++) for (let s = 0; s < PLACES; s++) for (let c = 0; c < 4; c++, at += 2) {
    each(at, 4 * s + 2 * (c >> 1), 4 * t + 2 * (c & 1));
  }
}

// Two things that have not met are one wave times the other.
function setPair(state, first, second) {
  visit((at, a, b) => {
    state[at] = first[a] * second[b] - first[a + 1] * second[b + 1];
    state[at + 1] = first[a] * second[b + 1] + first[a + 1] * second[b];
  });
}

// ---- what is read --------------------------------------------------------------------------------------------------

// How much of the pair is missed when each thing is described alone: 1 - tr(rho^2), rho the first one's own state.
//
// The two separate waves that come nearest to the pair are found by holding each in turn and fitting the other. With r the
// share of the pair they leave out, the number is 2 r - r^2, less r^2 at most. No large numbers are taken from each other
// here, so for a pair that has not met it comes out far under a double's rounding.
function missed(state) {
  const fitSecond = (first) => {
    const fit = new Float64Array(4 * PLACES);
    visit((at, a, b) => {
      fit[b] += first[a] * state[at] + first[a + 1] * state[at + 1];
      fit[b + 1] += first[a] * state[at + 1] - first[a + 1] * state[at];
    });
    return fit;
  };
  const fitFirst = (second) => {
    const fit = new Float64Array(4 * PLACES);
    visit((at, a, b) => {
      fit[a] += second[b] * state[at] + second[b + 1] * state[at + 1];
      fit[a + 1] += second[b] * state[at + 1] - second[b + 1] * state[at];
    });
    return fit;
  };

  // The first guess is the first one's wave with the second where the pair is likeliest.
  let most = 0, likeliest = 0;
  visit((at, a, b) => {
    const size = state[at] ** 2 + state[at + 1] ** 2;
    if (size > most) { most = size; likeliest = b; }
  });
  let first = new Float64Array(4 * PLACES);
  visit((at, a, b) => { if (b === likeliest) { first[a] = state[at]; first[a + 1] = state[at + 1]; } });
  first = unit(first);
  for (let round = 0; round < 5; round++) first = unit(fitFirst(unit(fitSecond(first))));

  const second = fitSecond(first);
  let left = 0;
  visit((at, a, b) => {
    left += (state[at] - first[a] * second[b] + first[a + 1] * second[b + 1]) ** 2
      + (state[at + 1] - first[a] * second[b + 1] - first[a + 1] * second[b]) ** 2;
  });
  return 2 * left - left ** 2;
}

// Where each thing is, seen from above: its chance in every column of places, added up over the height.
function fromAbove(state) {
  const seen = [new Float64Array(WIDE ** 2), new Float64Array(WIDE ** 2)];
  visit((at, a, b) => {
    const chance = state[at] ** 2 + state[at + 1] ** 2;
    seen[0][(a >> 2) % WIDE ** 2] += chance;
    seen[1][(b >> 2) % WIDE ** 2] += chance;
  });
  return seen;
}

// ---- the runs ------------------------------------------------------------------------------------------------------

// What is read at the start and after each frame: [missed, the first one from above, the second one from above].
async function readsOf(words, meets, mark) {
  const law = lawOfWords(words).map((frame) => (meets ? frame : { ...frame, meets: [[1, 0]] }));
  const crew = await makeCrew({ law, marks: [mark, mark], side: SIDE, parityClass: true, workers: 4 });
  const read = () => [[missed(crew.state)], ...fromAbove(crew.state)];
  setPair(crew.state, bell(-SIDE / 4, 1), bell(SIDE / 4, -1));
  const reads = [read()];
  for (let hop = 0; hop < FRAMES * HOPS_A_FRAME; hop++) {
    await crew.run(crew.operations(hop % BEAT.length));
    if ((hop + 1) % HOPS_A_FRAME === 0) reads.push(read());
  }
  await crew.close();
  return reads;
}

// The mean of the reader's two marks.
async function pair(name, words, meets) {
  const one = await readsOf(words, meets, 0), other = await readsOf(words, meets, 1);
  const reads = one.map((lists, frame) => lists.map((list, which) => list.map((v, k) => (v + other[frame][which][k]) / 2)));
  const missedAt = reads.map(([[number]]) => Number(number.toPrecision(3)));
  console.log(name.padEnd(17), missedAt.map((v) => v.toExponential(2).padStart(9)).join(' '));
  return { missed: missedAt, seen: reads.map(([, ...things]) => things) };
}

const { electron, positron } = WORDS;
const meeting = await pair('meeting', [electron, electron], true);
const passing = await pair('not meeting', [electron, electron], false);
const opposite = await pair('opposite charges', [electron, positron], true);

const run = {
  wide: WIDE,
  missed: { meeting: meeting.missed, passing: passing.missed, opposite: opposite.missed },
  seen: meeting.seen.map((things) => things.map((thing) => Array.from(thing, (v) => Math.round(1e5 * v)))), // in 100,000ths
};
const text = `// Made by make.mjs on the certified kernel. Not written by hand.\nconst RUN = ${JSON.stringify(run)};\n`;
await writeFile(new URL('run.js', import.meta.url), text);
