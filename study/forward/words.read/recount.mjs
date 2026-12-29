#!/usr/bin/env node
// The numbers of lean/CIRISHolon/CornerRead.lean made again in floating point from the beat's fifteen hops, and two
// readings that file leaves out: the kept reader's whole turn at the engine's own angle pi/60, and the kept term on the
// neutrino rule's five rows. Code only. It reads no file and writes none.
//
//   node study/forward/words.read/recount.mjs          the tables
//   node study/forward/words.read/recount.mjs --json   the same numbers as one JSON object
//
// It exits 1 when a number the Lean file states does not come out. The two readings are printed and held to nothing.
//
// The walk is the library's: a turn is a unit quaternion (re, i, j, k); a hop along axis a of n half-cells at momentum k
// is the turn by n k_a / 2 about a; a walk is the product of its hops' turns, the newest on the left
// (StraightLine.wave, NuWeakRead.walkOf). The reader is the paper's Definition 1.11: after every hop the read
// exp(-i theta (A x sigma_x)), A the spin along (1, 1, 1) / sqrt 3, on one reader bit kept across the beat.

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
const axisOver = (k, cuts) => [0, 1, 2].map((b) => cuts.reduce((t, m) => t + carried(COLOUR, walk(k, BEAT.slice(0, m)))[b + 1], 0));
const EVERY_HOP = Array.from({ length: 15 }, (_, j) => j + 1), EVERY_FRAME = [5, 10, 15];
const keptAxis = (k) => axisOver(k, EVERY_HOP);
const termOver = (k, cuts) => { const C = axisOver(k, cuts), B = walk(k, BEAT); return C[0] * B[1] + C[1] * B[2] + C[2] * B[3]; };
const keptTerm = (k) => termOver(k, EVERY_HOP);

// ---- the eight corners
const CORNERS = [];
for (let i = 0; i < 8; i++) CORNERS.push([(i >> 2) & 1, (i >> 1) & 1, i & 1]);
const pis = (n) => n[0] + n[1] + n[2];
CORNERS.sort((a, b) => pis(a) - pis(b) || (a.join("") < b.join("") ? -1 : 1));
const u = (n) => n.map((x) => (x ? -1 : 1));
const sign = (n) => u(n).reduce((a, b) => a * b, 1);
const hand = (n) => pis(n) === 0 || pis(n) === 3;
const rate = (n) => { const [a, b, c] = u(n), s = a * b * c; return [s + a + a * b, b * c + s + b, c + c * a + s]; };
const axisAt = (n) => { const v = u(n); return [0, 1, 2].map((b) => 5 + 4 * (v[(b + 1) % 3] + v[(b + 2) % 3]) + 2 * v[(b + 1) % 3] * v[(b + 2) % 3]); };
const near = (n, d, t) => n.map((x, a) => PI * x + t * d[a]);

const faults = [];
const hold = (what, got, want, tol) => { if (!(Math.abs(got - want) <= tol)) faults.push(`${what}: ${got}, stated ${want}`); };

// A rate at a corner is a central difference at T. Along a line through a corner the term is a trigonometric polynomial
// of frequency at most 27 (a walk twice in the carried axis, once in the beat, nine half-turns each) and size at most
// 15 sqrt 3, so the difference is within T^2 * 26 * 27^3 / 6 < 1e-5 of the rate.
const T = 1e-5, TOL = 1e-5;
const slope = (f, n, d) => (f(near(n, d, T)) - f(near(n, d, -T))) / (2 * T);
const ONE = [1, 1, 1], AXES = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];

const corners = CORNERS.map((n) => {
  const C = keptAxis(near(n, ONE, 0)), stated = axisAt(n), r = rate(n);
  C.forEach((c, b) => hold(`kept axis at ${n.join("")}, axis ${b}`, c, stated[b], 1e-9));
  hold(`kept term at ${n.join("")}`, keptTerm(near(n, ONE, 0)), 0, 1e-9);
  const along = slope(keptTerm, n, ONE), want = [135, -45, -1, 3][pis(n)];
  hold(`rate along colour's axis at ${n.join("")}`, along, want, TOL);
  const g = AXES.map((d) => slope(keptTerm, n, d));
  g.forEach((x, b) => hold(`rate along axis ${b} at ${n.join("")}`, x, stated[b] * r[b], TOL));
  const F = axisOver(near(n, ONE, 0), EVERY_FRAME);
  F.forEach((c, b) => hold(`once a frame, the axis at ${n.join("")}, axis ${b}`, c, 3, 1e-9));
  const frame = slope((k) => termOver(k, EVERY_FRAME), n, ONE);
  hold(`once a frame, the rate at ${n.join("")}`, frame, [27, -9, 3, -9][pis(n)], TOL);
  // the weak read on each side, in the library's form: the beat's sign against moving with the kept read
  const weak = (t) => { const k = near(n, ONE, t); return (walk(k, BEAT)[0] >= 0) !== (keptTerm(k) > 0); };
  const rule = pis(n) <= 1;          // where the hand rule's weak force acts (CornerHands.hand_weak)
  let below = 0, above = 0;
  for (let i = 1; i <= 20000 && weak(-i * 1e-4) === rule; i++) below = i * 1e-4;
  for (let i = 1; i <= 20000 && weak(i * 1e-4) === !rule; i++) above = i * 1e-4;
  if (below < 0.1) faults.push(`below ${n.join("")} the weak read is not the hand rule's`);
  if (above < 0.1) faults.push(`above ${n.join("")} the weak read is not the mirror image's`);
  return { corner: n.join(""), pis: pis(n), sign: sign(n), hand: hand(n) ? 1 : -1, kept_axis: C.map(Math.round), rate_by_axis: g.map((x) => Math.round(x)),
    rate_along_colour: Math.round(along), against_the_beats_sign: Math.round(sign(n) * along), once_a_frame: Math.round(frame),
    hand_rule_below_to: +below.toFixed(4), mirror_above_to: +above.toFixed(4) };
});
const sum4 = (list) => [0, 1, 2].map((b) => list.reduce((t, c) => t + c.rate_by_axis[b], 0));
const nearSum = sum4(corners.filter((c) => c.pis <= 1)), farSum = sum4(corners.filter((c) => c.pis >= 2));
[...nearSum, ...farSum].forEach((x) => hold("a balance", x, 0, 0));

// ---- the reader itself, on spin x reader
const c = (re, im = 0) => [re, im];
const cadd = (a, b) => [a[0] + b[0], a[1] + b[1]], cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const conj = (a) => [a[0], -a[1]];
const mat = (rows) => rows.map((r) => r.map((x) => (Array.isArray(x) ? x : c(x))));
const mmul = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((t, x, l) => cadd(t, cmul(x, B[l][j])), c(0))));
const mvec = (A, v) => A.map((r) => r.reduce((t, x, l) => cadd(t, cmul(x, v[l])), c(0)));
const kron = (A, B) => A.flatMap((ra) => B.map((rb) => ra.flatMap((x) => rb.map((y) => cmul(x, y)))));
const lin = (a, A, b, B) => A.map((r, i) => r.map((x, j) => cadd(cmul(a, x), cmul(b, B[i][j]))));
const I2 = mat([[1, 0], [0, 1]]), SX = mat([[0, 1], [1, 0]]), SY = mat([[0, c(0, -1)], [c(0, 1), 0]]), SZ = mat([[1, 0], [0, -1]]);
const SIG = [SX, SY, SZ];
const hopOn = (a, n, k) => lin(c(Math.cos(n * k[a] / 2)), I2, c(0, -Math.sin(n * k[a] / 2)), SIG[a]);
const A = lin(c(1 / Math.sqrt(3)), lin(c(1), SX, c(1), SY), c(1 / Math.sqrt(3)), SZ);
const readBy = (th) => lin(c(Math.cos(th)), kron(I2, I2), c(0, -Math.sin(th)), kron(A, SX));
// the state with its spin along the unit vector p
const along = (p) => { const v = p[2] > -0.5 ? [c(1 + p[2]), c(p[0], p[1])] : [c(p[0], -p[1]), c(1 - p[2])];
  const norm = Math.hypot(...v.flat()); return v.map((x) => [x[0] / norm, x[1] / norm]); };
// one beat with the kept reader; what comes back is minus the reader's sigma_y, its turn from where it started
function turnOf(k, spin, th) {
  let psi = [cmul(spin[0], c(1)), c(0), cmul(spin[1], c(1)), c(0)];       // spin x reader, the reader unturned
  const R = readBy(th);
  for (const [a, n] of BEAT) { psi = mvec(kron(hopOn(a, n, k), I2), psi); psi = mvec(R, psi); }
  const rho01 = cadd(cmul(psi[0], conj(psi[1])), cmul(psi[2], conj(psi[3])));
  return 2 * rho01[1];                                                    // -<sigma_y> = 2 Im rho_01
}
const E = 1e-3;
function reader(th) {
  return CORNERS.map((n) => {
    const out = { corner: n.join(""), pis: pis(n) };
    for (const [name, dir, level] of [["up_above", 1, 1], ["up_below", 1, -1], ["down_above", -1, 1], ["down_below", -1, -1]]) {
      const k = near(n, ONE, dir * E / Math.sqrt(3)), B = walk(k, BEAT), size = Math.hypot(B[1], B[2], B[3]);
      // above its level: the spin along the beat's three parts over the beat's sign at the corner
      const p = [1, 2, 3].map((i) => level * sign(n) * B[i] / size), C = keptAxis(k);
      out[name] = { whole: turnOf(k, along(p), th), first_order: 2 * th * (C[0] * p[0] + C[1] * p[1] + C[2] * p[2]) / Math.sqrt(3) };
    }
    return out;
  });
}
// Fifteen reads moved to the right of the hops are fifteen turns of size theta each, so the whole turn is within
// 2 (15 theta)^2 exp(15 theta) of first order. At pi/6000 that is 1.3e-4.
const small = PI / 6000, bound = 2 * (15 * small) ** 2 * Math.exp(15 * small);
for (const r of reader(small)) for (const key of ["up_above", "up_below", "down_above", "down_below"]) {
  hold(`first order at ${r.corner}, ${key}`, r[key].whole, r[key].first_order, bound);
}
const engine = reader(PI / 60);
const sameSign = engine.flatMap((r) => ["up_above", "up_below", "down_above", "down_below"].map((key) => Math.sign(r[key].whole) === Math.sign(r[key].first_order)));

// ---- the neutrino rule's five rows (NuWeakRead.kRow), and the library's own weak read beside the kept one
const ROWS = [["fastWith", [0, PI / 8, 0], false], ["fastAgainst", [0, -PI / 8, 0], true], ["thirdWith", [PI / 4, PI / 4, 0], true],
  ["thirdAgainst", [PI / 4, -PI / 4, 0], false], ["rest", [PI / 2, 0, PI / 2], true]];
const rows = ROWS.map(([name, k, table]) => {
  const B = walk(k, BEAT), frame = walk(k, FRAME[0])[2], kept = keptTerm(k), even = B[0] >= -1e-12;
  const lib = even !== (frame > 1e-12);
  if (lib !== table) faults.push(`the library's weak read at ${name} is not its table's`);
  return { row: name, beat_re: B[0], one_frames_part: frame, kept_term: kept, once_a_frame: termOver(k, EVERY_FRAME), weak_read: lib,
    weak_kept: even !== (kept > 1e-12) };
});

const result = { corners, balance: { origin_and_one_pi: nearSum, far_and_two_pi: farSum }, reader_at_pi_60: engine,
  signs_of_first_order_at_pi_60: `${sameSign.filter(Boolean).length} of ${sameSign.length}`, rows, faults };
if (process.argv.includes("--json")) console.log(JSON.stringify(result, null, 1));
else {
  const f = (x, w = 9, d = 4) => ((x >= 0 ? "+" : "-") + Math.abs(x).toFixed(d)).padStart(w);
  console.log("corner pis hand  kept axis      rate by axis      along colour  against the beat's sign  once a frame  hand rule below to  mirror above to");
  for (const r of corners) console.log(`${r.corner}    ${r.pis}   ${r.hand > 0 ? "+" : "-"}    ${String(r.kept_axis).padEnd(13)}  ${String(r.rate_by_axis).padEnd(16)}  ${String(r.rate_along_colour).padStart(6)}        ${String(r.against_the_beats_sign).padStart(6)}                 ${String(r.once_a_frame).padStart(4)}          ${r.hand_rule_below_to.toFixed(4)}              ${r.mirror_above_to.toFixed(4)}`);
  console.log(`\nthe rates added, by axis: origin and the three corners with one pi ${nearSum}; far corner and the three with two ${farSum}`);
  console.log(`\nthe kept reader's whole turn in one beat at pi/60, a walker ${E} from its corner along colour's axis (first order beside it):`);
  console.log("corner   up, above its level     up, below              down, above            down, below");
  for (const r of engine) console.log(`${r.corner}      ${["up_above", "up_below", "down_above", "down_below"].map((key) => `${f(r[key].whole, 8)} (${f(r[key].first_order, 7)})`).join("     ")}`);
  console.log(`the whole turn has first order's sign: ${result.signs_of_first_order_at_pi_60}`);
  console.log("\nthe neutrino rule's rows:\nrow            beat's re   one frame's part  kept term   once a frame  weak read  with the kept reader");
  for (const r of rows) console.log(`${r.row.padEnd(13)} ${f(r.beat_re, 10, 6)}   ${f(r.one_frames_part, 10, 6)}      ${f(r.kept_term, 9, 4)}   ${f(r.once_a_frame, 9, 4)}     ${String(r.weak_read).padEnd(5)}      ${r.weak_kept}`);
  console.log(faults.length ? `\n${faults.length} FAULTS\n${faults.join("\n")}` : "\nevery number the Lean file states comes out");
}
process.exit(faults.length ? 1 : 0);
