// The cost of a ring's step, timed for the gate's I4 (briefs/RING.md, part 5).
// usage: node step_time5i.mjs [kernel_s5i.wasm]     one process and its line
// Four copies of 600 molecules of law 7's ice at side 22.0 angstrom walk as a ring at 240 K. A turn is 4 steps of
// the ring, each with its four passes, and then 4 times four passes alone at the places that stand. Five turns,
// the first unread. The line holds the medians over the turns: `step` the ms of a step of the ring with its passes,
// `passes` the ms of four passes alone, `own` the ms of the ring's own arithmetic in a step, `ratio` step over
// passes. gate5i.mjs takes the medians of five processes.
// The seconds are the seconds of processor that this process has used (process.cpuUsage, user and system): a host
// that pauses the process does not add to them.
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as G from './grow5s.mjs';
import * as RI from './ring5i.mjs';
import { R5 } from './scripts5s.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const wasm = resolve(process.argv.slice(2).find((a) => !a.startsWith('--')) ?? join(here, 'kernel_s5i.wasm'));
const median = (v) => [...v].sort((a, b) => a - b)[v.length >> 1];
const cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1000; };
const P = 4, NZ = 5, SIDE = 22.0, STEPS = 4, TURNS = 5;

const { make, Q } = RI.lawsOf('7'), ring = RI.ringOf(wasm), I = ring.X;
const copies = Array.from({ length: P }, () => G.column(make(), NZ, SIDE, G.rise(SIDE)));
const n = copies[0].X.m_n(), n9 = 9 * n;
if (I.i_law(...RI.lawOf(copies[0])) !== 0 || I.i_open(P, n, 240.0, RI.STEP, 8, 2.0, 1) !== 0) {
  throw new Error(`the ring is refused, code ${I.i_why()}`);
}
const R = copies.map((_, s) => ring.f64(I.i_r(s), n9)), F = copies.map((_, s) => ring.f64(I.i_f(s), n9));
const E = ring.f64(I.i_e(), P), rest = Float64Array.from(new Float64Array(copies[0].u8.buffer, R5, n9));
R.forEach((r) => r.set(rest));
const pass = () => copies.forEach((m, s) => { E[s] = RI.look(Q, m, R[s], F[s]); });
pass();
const step = [], passes = [], own = [];
for (let t = 0; t < TURNS; t++) {
  let mine = 0.0;
  const t0 = cpu();
  for (let q = 0; q < STEPS; q++) { const a = cpu(); I.i_move(); mine += cpu() - a; pass(); }
  const t1 = cpu();
  for (let q = 0; q < STEPS; q++) for (const m of copies) Q.passAt(m);
  const t2 = cpu();
  if (t) { step.push((t1 - t0) / STEPS); passes.push((t2 - t1) / STEPS); own.push(mine / STEPS); }
}
const line = { step: median(step), passes: median(passes), own: median(own) };
console.log(JSON.stringify({ ...line, ratio: line.step / line.passes, molecules: n, copies: P }));
