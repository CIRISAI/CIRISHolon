#!/usr/bin/env node
// The beat's coarse spread rate by the referee's own rule (engine/kernel/SPEC_S1P.md 30 to 34): the midpoint rule on
// N^3 points k_a = 2 pi (j_a + 1/2) / N, the derivative by a central difference of step 1e-5, at N = 96 and N = 192.
// It ties beat_spread.mjs's operator to the record: these two numbers are S1P_RESULTS.md 56's, and VP_192 is the pin.
// A second program, written apart from beat_spread.mjs: the fifteen sub-steps multiplied one by one.
//   node beat_midpoint.mjs            (N = 96 and 192)
//   node beat_midpoint.mjs 384        (one N)
const TAU = 2 * Math.PI, H = 1e-5;
const RECORD = { 96: 0.065998447, 192: 0.065989495 }, PIN = 0.0659894947195571;
// A unit quaternion (s, x, y, z) stands for s - i (x, y, z).sigma.
function mul(a, b, o) {
  const s = a[0] * b[0] - (a[1] * b[1] + a[2] * b[2] + a[3] * b[3]);
  const x = a[0] * b[1] + b[0] * a[1] + (a[2] * b[3] - a[3] * b[2]);
  const y = a[0] * b[2] + b[0] * a[2] + (a[3] * b[1] - a[1] * b[3]);
  const z = a[0] * b[3] + b[0] * a[3] + (a[1] * b[2] - a[2] * b[1]);
  o[0] = s; o[1] = x; o[2] = y; o[3] = z; return o;
}
const rot = (axis, ang, o) => { o[0] = Math.cos(ang); o[1] = o[2] = o[3] = 0; o[1 + axis] = Math.sin(ang); return o; };
const A = [0, 0, 0, 0], B = [0, 0, 0, 0], Cq = [0, 0, 0, 0], t1 = [0, 0, 0, 0], t2 = [0, 0, 0, 0];
// One frame: the sub-steps (a, 1) (b, 1) (c, 2) (b, 1) (a, 1) in half-cells, k a cell.
function frame(a, b, c, k, o) {
  rot(a, 0.5 * k[a], A); rot(b, 0.5 * k[b], B); rot(c, k[c], Cq);
  mul(B, A, t1); mul(Cq, t1, t2); mul(B, t2, t1); return mul(A, t1, o);
}
const F0 = [0, 0, 0, 0], F1 = [0, 0, 0, 0], F2 = [0, 0, 0, 0], G = [0, 0, 0, 0], P = [0, 0, 0, 0];
function sP(k) { frame(0, 1, 2, k, F0); frame(1, 2, 0, k, F1); frame(2, 0, 1, k, F2); mul(F1, F0, G); return mul(F2, G, P)[0]; }
function vp(N) {
  const tot = [0, 0, 0], k = [0, 0, 0];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let l = 0; l < N; l++) {
    k[0] = TAU * (i + 0.5) / N; k[1] = TAU * (j + 0.5) / N; k[2] = TAU * (l + 0.5) / N;
    const s = sP(k), sn2 = 1 - s * s;
    for (let a = 0; a < 3; a++) {
      const k0 = k[a]; k[a] = k0 + H; const sp = sP(k); k[a] = k0 - H; const sm = sP(k); k[a] = k0;
      const ds = (sp - sm) / (2 * H); tot[a] += ds * ds / sn2;
    }
  }
  return tot.map((x) => x / N ** 3 / 9);
}
const Ns = process.argv.length > 2 ? process.argv.slice(2).map(Number) : [96, 192];
let red = 0;
for (const N of Ns) {
  const v = vp(N), spread = Math.max(...v) - Math.min(...v);
  let note = "";
  if (RECORD[N]) { const d = Math.abs(v[0] - RECORD[N]); note = `  the record prints ${RECORD[N]}: off by ${d.toExponential(1)}`; if (d > 6e-10) red++; }
  if (N === 192) { const d = Math.abs(v[0] - PIN); note += `; the pin ${PIN}: off by ${d.toExponential(1)}`; if (d > 1e-10) red++; }
  if (spread > 1e-12) red++;
  console.log(`N=${N}  VP = ${v[0].toFixed(13)}  the three axes within ${spread.toExponential(1)}${note}`);
}
console.log(red ? `RED: ${red}` : "GREEN");
process.exit(red ? 1 : 0);
