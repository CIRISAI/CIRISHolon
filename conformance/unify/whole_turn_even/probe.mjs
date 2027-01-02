// Does an even schedule of light's phase take away what a thing at rest gives off? WHOLE_TURN_NOTE.md's read R1, with
// light's six steps a beat spread evenly over the walker's hops in place of standing at two places of a frame.
// usage: node probe.mjs [points]. The chance a beat per e^2 after 8 and 64 beats, and its parts by whole turn at 64.
import { BEAT, PI, AX, levels, light, giveBeat, turnsAt, ways, spread, spreadPoints, between } from '../whole_turn/walk.mjs';
const NS = [8, 64], n = +process.argv[2] || 60000;
const rest = (turns) => {
  const next = spreadPoints(3, 0.5), sum = NS.map(() => 0), by = [0, 0, 0, 0], top = [0, 0, 0, 0];
  for (let p = 0; p < n; p++) {
    const x = next(), l = AX.map((a) => 4 * PI * (x[a] - 0.5)), g = light(l), W = 6 * g.w;
    const { J, V } = giveBeat([0, 0, 0], l, g.w, turns), q = levels(V); let up = 0;
    for (const i of [[1, 0, 0, 0], [0, 0, 1, 0]]) up += ways(J.map((A) => between(q.up, A, i)), g);
    NS.forEach((N, j) => { sum[j] += up / 2 * spread(q.w + W, N); });
    const t = Math.round((q.w + W) / (2 * PI)); if (t < 4) { const c = up / 2 * spread(q.w + W, 64); by[t] += c; top[t] += c * g.w / PI; }
  }
  return `${sum.map((x) => (x / n).toFixed(3)).join(', ')}; by whole turn 0 to 3: ${by.map((x) => (x / n).toFixed(3)).join(', ')}; light's mean share of half a turn a step there: ${top.map((x, i) => by[i] ? (x / by[i]).toFixed(3) : '-').join(', ')}`;
};
let c = 0; const before = BEAT.map(([, m]) => { const v = c; c += m; return v; });
console.log(`points ${n}; chance a beat per e^2 after 8, 64 beats`);
console.log(`two steps a frame, places 0 and 3 (the record's): ${rest(turnsAt(0, 3))}`);
console.log(`even over the half-cells hopped, at each hop's middle: ${rest(BEAT.map(([, m], i) => 6 * (before[i] + m / 2) / 18))}`);
console.log(`even over the half-cells hopped, before each hop: ${rest(BEAT.map((_, i) => 6 * before[i] / 18))}`);
console.log(`even over the fifteen hops: ${rest(BEAT.map((_, i) => 6 * (i + 0.5) / 15))}`);
