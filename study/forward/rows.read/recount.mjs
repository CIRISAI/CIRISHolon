#!/usr/bin/env node
// The numbers of lean/CIRISHolon/RowRead.lean made again in floating point from the beat's fifteen hops, and three
// counts that file leaves out: how often the frame's phase and the beat's sign differ in parity, how far from a corner
// they stay one, and the read at a row's momentum with the directions and the signs turned. Code only. It reads no file
// and writes none. First order in the reader's angle throughout: no angle of the reader enters, and no reader's record is made.
//
//   node study/forward/rows.read/recount.mjs          the tables
//   node study/forward/rows.read/recount.mjs --json   the same numbers as one JSON object
//
// It exits 1 when a number the Lean file states does not come out. The three counts are printed and held to nothing.
//
// The walk is the library's: a turn is a unit quaternion (re, i, j, k); a hop along axis a of n half-cells at momentum k
// is the turn by n k_a / 2 about a; a walk is the product of its hops' turns, the newest on the left
// (StraightLine.wave, NuWeakRead.walkOf). The kept term is CornerRead.keptTerm: colour's axis (1, 1, 1) carried back
// through the hops before each of the beat's fifteen reads, the fifteen added, and the beat's three parts along that sum.

const PI = Math.PI;
const FRAME = [[[0, 1], [1, 1], [2, 2], [1, 1], [0, 1]], [[1, 1], [2, 1], [0, 2], [2, 1], [1, 1]], [[2, 1], [0, 1], [1, 2], [0, 1], [2, 1]]];
const BEAT = FRAME.flat();

// ---- turns
const tmul = (p, q) => [p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3], p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2],
  p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1], p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0]];
const tconj = (p) => [p[0], -p[1], -p[2], -p[3]];
const rot = (a, th) => { const v = [Math.cos(th), 0, 0, 0]; v[a + 1] = Math.sin(th); return v; };
const walk = (k, hops) => hops.reduce((w, [a, n]) => tmul(rot(a, n * k[a] / 2), w), [1, 0, 0, 0]);
const COLOUR = [0, 1, 1, 1];
const carried = (x, P) => tmul(tconj(P), tmul(x, P));
const keptAxis = (k) => [0, 1, 2].map((b) => { let t = 0; for (let m = 1; m <= 15; m++) t += carried(COLOUR, walk(k, BEAT.slice(0, m)))[b + 1]; return t; });
const keptTerm = (k) => { const C = keptAxis(k), B = walk(k, BEAT); return C[0] * B[1] + C[1] * B[2] + C[2] * B[3]; };
const frameCos = (k) => Math.cos(k[0]) * Math.cos(k[1]) * Math.cos(k[2]);
const rotate = (l, j) => [...l.slice(j), ...l.slice(0, j)];
const opposite = (k) => k.map((x) => -x), turned = (k) => [k[1], k[2], k[0]];

// ---- the reads. A tie is counted as Lean counts it: 0 <= x is true at zero, 0 < x is false. EDGE tells a zero from rounding.
const EDGE = 1e-12;
const frameEven = (k) => frameCos(k) >= -EDGE, beatEven = (k) => walk(k, BEAT)[0] >= -EDGE, withKept = (k) => keptTerm(k) > EDGE;
const weakFrame = (k) => frameEven(k) !== withKept(k);                 // RowRead.weakFrame: the frame's phase against the kept term
const weakKept = (k) => beatEven(k) !== withKept(k);                   // CornerRead.weakKept: the beat's sign against the kept term
const weakRead = (k) => beatEven(k) !== (walk(k, FRAME[0])[2] > EDGE); // NuWeakRead.weakRead: the beat's sign against one frame's part

const faults = [];
const hold = (what, got, want, tol) => { if (!(Math.abs(got - want) <= tol)) faults.push(`${what}: ${got}, stated ${want}`); };
const must = (what, ok) => { if (!ok) faults.push(what); };
let seed = 20261229;
const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const draw = () => [0, 1, 2].map(() => (2 * rnd() - 1) * PI);
const N = 20000;

// ---- 1. one frame's phase (frame_phase_one, frame_backward, beat_backward, beat_hand, beat_sign_opposite)
let dPhase = 0, dBackF = 0, dBackB = 0, dHand = 0, parity = 0, beatFlips = 0;
for (let i = 0; i < N; i++) {
  const k = draw(), mk = opposite(k), B = walk(k, BEAT), Bm = walk(mk, BEAT);
  for (let r = 0; r < 3; r++) {
    const F = walk(k, FRAME[r]), back = tconj(F), Fm = walk(mk, FRAME[r]);
    dPhase = Math.max(dPhase, Math.abs(F[0] - frameCos(k)));
    for (let c = 0; c < 4; c++) dBackF = Math.max(dBackF, Math.abs(Fm[c] - back[c]));
  }
  const other = tconj(walk(k, [...FRAME[2], ...FRAME[1], ...FRAME[0]]));
  for (let c = 0; c < 4; c++) dBackB = Math.max(dBackB, Math.abs(Bm[c] - other[c]));
  dHand = Math.max(dHand, Math.abs(B[0] - Bm[0] - 2 * Math.sin(k[0]) * Math.sin(k[1]) * Math.sin(k[2]) * (1 - frameCos(k)) ** 2));
  if (frameEven(k) !== beatEven(k)) parity++;
  if (beatEven(k) !== beatEven(mk)) beatFlips++;
}
hold("each frame's cosine against cos k0 cos k1 cos k2", dPhase, 0, 1e-12);
hold("each frame at the opposite momentum against the frame run backward", dBackF, 0, 1e-12);
hold("the beat at the opposite momentum against the three frames in the other order run backward", dBackB, 0, 1e-12);
hold("the beat's hand against 2 sin k0 sin k1 sin k2 (1 - frameCos)^2", dHand, 0, 1e-12);
const h = PI / 2, q = PI / 4, e = PI / 8;
const half = walk([h, h, h], BEAT), halfBack = walk([-h, -h, -h], BEAT);
hold("the beat's cosine at (pi/2, pi/2, pi/2)", half[0], 1, 1e-12);
hold("the beat's cosine at the opposite momentum", halfBack[0], -1, 1e-12);

// ---- 2. beside the corners (frameEven_beside, weakFrame_beside)
const CORNERS = [];
for (let i = 0; i < 8; i++) CORNERS.push([(i >> 2) & 1, (i >> 1) & 1, i & 1]);
const STEPS = [-0.2, -0.1, -0.03, -0.01, -0.001, 0.001, 0.01, 0.03, 0.1, 0.2];
let besideDiffer = 0;
const corners = CORNERS.map((n) => {
  for (const t of STEPS) if (weakFrame(n.map((b) => b * PI + t)) !== weakKept(n.map((b) => b * PI + t))) besideDiffer++;
  let first = null;                                   // the nearest step along colour's axis at which the two parities differ
  for (let t = 0.0005; t < 1.6 && first === null; t += 0.0005) for (const sg of [1, -1]) {
    const k = n.map((b) => b * PI + sg * t);
    if (frameEven(k) !== beatEven(k)) { first = sg * t; break; }
  }
  return { corner: n.join(""), parities_first_differ_at: first === null ? null : +first.toFixed(4) };
});
must("beside a corner the read against the frame's phase is not the read against the beat's sign", besideDiffer === 0);

// ---- 3. the rule's rows (keptTerm_rows, frameEven_rows, weakFrame_table, beat_sign_other_member)
const ROWS = { fastWith: [0, e, 0], fastAgainst: [0, -e, 0], rest: [h, 0, h], thirdWith: [q, q, 0], thirdAgainst: [q, -q, 0] };
const STATED = { fastWith: 15 * Math.sin(3 * PI / 8), fastAgainst: -15 * Math.sin(3 * PI / 8), rest: -3, thirdWith: -3 / 4,
  thirdAgainst: (9 - 6 * Math.SQRT2) / 4 };
const TABLE = { fastWith: false, fastAgainst: true, rest: true, thirdWith: true, thirdAgainst: false };
const rows = Object.entries(ROWS).map(([row, k]) => {
  const B = walk(k, BEAT), t = keptTerm(k);
  hold(`the kept term at ${row}`, t, STATED[row], 1e-12);
  must(`the frame's phase at ${row} is not even`, frameEven(k));
  must(`the read against the frame's phase at ${row} is not the table's`, weakFrame(k) === TABLE[row]);
  must(`the one-frame read at ${row} is not the table's`, weakRead(k) === TABLE[row]);
  return { row, kept_term: t, frame_cos: frameCos(k), beat_cos: B[0], beat_middle_part: B[2], frame_even: frameEven(k), beat_even: beatEven(k),
    one_frame_read: weakRead(k), read_against_beats_sign: weakKept(k), read_against_frames_phase: weakFrame(k) };
});
must("with the beat's sign the reader does not take the third pair's other member",
  !weakKept(ROWS.thirdWith) && weakKept(ROWS.thirdAgainst));
// on the four moving rows the kept term has the sign of the beat's part along the middle axis (NuWeakRead.beat_turn_form's quantity)
must("the kept term has not the sign of the beat's middle part on a moving row",
  rows.filter((r) => r.row !== "rest").every((r) => Math.sign(r.kept_term) === Math.sign(r.beat_middle_part)));

// ---- 4. the three directions alike (keptTerm_rotations, beat_re_turned, keptTerm_turned, weakFrame_turned, weakRead_names_an_axis)
let dRot = 0, dBeatT = 0, dKeptT = 0, dCosT = 0, readTurns = 0, oneFrameTurns = 0;
for (let i = 0; i < N; i++) {
  const k = draw(), Tk = turned(k);
  if (i < 5000) {
    let sum = 0;
    for (let j = 0; j < 15; j++) { const W = walk(k, rotate(BEAT, j)); sum += W[1] + W[2] + W[3]; }
    dRot = Math.max(dRot, Math.abs(sum - keptTerm(k)));
  }
  dBeatT = Math.max(dBeatT, Math.abs(walk(Tk, BEAT)[0] - walk(k, BEAT)[0]));
  dKeptT = Math.max(dKeptT, Math.abs(keptTerm(Tk) - keptTerm(k)));
  dCosT = Math.max(dCosT, Math.abs(frameCos(Tk) - frameCos(k)));
  if (weakFrame(Tk) !== weakFrame(k)) readTurns++;
  if (weakRead(Tk) !== weakRead(k)) oneFrameTurns++;
}
hold("the kept term against the beat's fifteen rotations, each one's three parts added", dRot, 0, 1e-11);
hold("the beat's cosine with the directions turned", dBeatT, 0, 1e-12);
hold("the kept term with the directions turned", dKeptT, 0, 1e-11);
hold("the frame's cosine with the directions turned", dCosT, 0, 1e-12);
must("the one-frame read does not name an axis at thirdWith", weakRead(ROWS.thirdWith) && !weakRead(turned(ROWS.thirdWith)));

// ---- 5. a row's momentum with the directions turned and the signs turned: twelve for the third pair and for the rest row, six for the fast pair
const name = (x) => ({ "0": "0", "0.125": "pi/8", "-0.125": "-pi/8", "0.25": "pi/4", "-0.25": "-pi/4", "0.5": "pi/2", "-0.5": "-pi/2" }[String(x / PI)]);
const at = (k) => ({ momentum: `(${k.map(name).join(", ")})`, kept_term: +keptTerm(k).toFixed(10), on: weakFrame(k) });
const pairs = (places, size) => places.flatMap(([a, b]) => [1, -1].flatMap((sa) => [1, -1].map((sb) => { const k = [0, 0, 0]; k[a] = sa * size; k[b] = sb * size; return k; })));
const third = pairs([[0, 1], [1, 2], [2, 0]], q).map(at), rest = pairs([[0, 2], [1, 0], [2, 1]], h).map(at);
const fast = [[e, 0, 0], [0, e, 0], [0, 0, e], [-e, 0, 0], [0, -e, 0], [0, 0, -e]].map(at);
const on = (l) => `${l.filter((x) => x.on).length} of ${l.length}`;

const result = { momenta_drawn: N,
  one_phase: { frames_cosine_off_by: dPhase, frame_backward_off_by: dBackF, beat_backward_off_by: dBackB, beat_hand_off_by: dHand,
    beat_at_half: half, beat_at_half_opposite: halfBack,
    parities_differ: `${parity} of ${N}`, beats_sign_differs_at_the_opposite_momentum: `${beatFlips} of ${N}` },
  beside_corners: { steps: STEPS, reads_differ: `${besideDiffer} of ${8 * STEPS.length}`, corners },
  rows,
  turned: { rotations_off_by: dRot, beat_cosine_off_by: dBeatT, kept_term_off_by: dKeptT, frame_cosine_off_by: dCosT,
    read_differs: `${readTurns} of ${N}`, one_frame_read_differs: `${oneFrameTurns} of ${N}` },
  turned_and_signed: { third_pair: third, third_pair_on: on(third), rest_row: rest, rest_row_on: on(rest), fast_pair: fast, fast_pair_on: on(fast) },
  faults };
if (process.argv.includes("--json")) console.log(JSON.stringify(result, null, 1));
else {
  const f = (x, d = 10) => (x >= 0 ? "+" : "-") + Math.abs(x).toFixed(d), x = (v) => v.toExponential(1), yes = (b) => (b ? "on " : "off");
  console.log(`1. one frame's phase, at ${N} drawn momenta`);
  console.log(`   each frame's cosine against cos k0 cos k1 cos k2: off by at most ${x(dPhase)}`);
  console.log(`   each frame at -k against the frame at k run backward: ${x(dBackF)}; the beat at -k against frames 2, 1, 0 at k run backward: ${x(dBackB)}`);
  console.log(`   Re B(k) - Re B(-k) against 2 sin k0 sin k1 sin k2 (1 - cos k0 cos k1 cos k2)^2: ${x(dHand)}`);
  console.log(`   the beat's cosine at (pi/2, pi/2, pi/2): ${f(half[0], 6)}; at the opposite momentum: ${f(halfBack[0], 6)}`);
  console.log(`   the frame's phase and the beat's sign differ in parity at ${parity} of ${N}; the beat's sign differs between k and -k at ${beatFlips} of ${N}`);
  console.log("\n2. beside the eight corners, along colour's axis");
  console.log(`   the read against the frame's phase and the read against the beat's sign differ at ${besideDiffer} of ${8 * STEPS.length} (steps ${STEPS.join(", ")})`);
  for (const c of corners) console.log(`   corner ${c.corner}: the two parities first differ at a step of ${c.parities_first_differ_at ?? "none below 1.6"}`);
  console.log("\n3. the rule's rows");
  for (const r of rows) console.log(`   ${r.row.padEnd(13)} kept term ${f(r.kept_term)}  frame's cosine ${f(r.frame_cos, 4)}  beat's cosine ${f(r.beat_cos, 4)}  ` +
    `one frame's part ${yes(r.one_frame_read)}  beat's sign ${yes(r.read_against_beats_sign)}  frame's phase ${yes(r.read_against_frames_phase)}`);
  console.log(`\n4. the three directions alike, at ${N} drawn momenta`);
  console.log(`   the kept term against the beat's fifteen rotations: ${x(dRot)} (5000 momenta); with the directions turned the beat's cosine moves ${x(dBeatT)}, ` +
    `the kept term ${x(dKeptT)}, the frame's cosine ${x(dCosT)}`);
  console.log(`   the read against the frame's phase differs between k and k turned at ${readTurns} of ${N}; the one-frame read at ${oneFrameTurns} of ${N}`);
  console.log("\n5. the read at a row's momentum with the directions and the signs turned (first order)");
  for (const [label, l] of [["third pair", third], ["rest row", rest], ["fast pair", fast]]) {
    console.log(`   ${label}: on at ${on(l)}`);
    for (const m of l) console.log(`      ${m.momentum.padEnd(22)} ${f(m.kept_term, 6)}  ${yes(m.on)}`);
  }
  console.log(faults.length ? `\n${faults.length} FAULTS\n${faults.join("\n")}` : "\nevery number the Lean file states comes out");
}
process.exit(faults.length ? 1 : 0);
