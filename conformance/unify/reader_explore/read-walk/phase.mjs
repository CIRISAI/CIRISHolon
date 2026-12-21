// phase.mjs -- the reader's phase: one number per part, on one object.
// Object 1: one walker started on one cell with a mixed spin; numbers: <x^2>, <y^2>, <z^2> in cells^2 after 1 and 3 beats.
//           Grid N=24 per 2 pi per axis: no path pair ends 24 cells apart within 3 beats (at most 18), so these are the
//           infinite lattice's numbers to rounding.
// Object 2: the mode k = 2 pi (5, 3, 11) / 32 started on the branch A = +1; number: the chance it is on A = -1 after one beat.
import { HOPS, R3, A_COLOUR, spinOp, schedule, moments, beatSuper, applySuper } from './rw_lib.mjs';
const z15 = () => new Array(15).fill(0);
const set = (idx, v) => { const a = z15(); for (const i of idx) a[i] = v; return a; };
const last = set([14], 1);
const Q = Math.PI / 4, kMode = [2 * Math.PI * 5 / 32, 2 * Math.PI * 3 / 32, 2 * Math.PI * 11 / 32];
function rEnd(sch) { // <-a| Phi(|+a><+a|) |-a> for the read's own operator
  const A = sch.A, S = new Float64Array(32), v = new Float64Array(8), w = new Float64Array(8);
  const P = (sg) => { const p = new Float64Array(8); for (let i = 0; i < 8; i++) p[i] = sg * A[i] / 2; p[0] += 0.5; p[6] += 0.5; return p; };
  const Pp = P(1), Pm = P(-1);
  beatSuper(kMode, kMode, sch, S); v.set(Pp); applySuper(S, v, w);
  let t = 0; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) t += Pm[2 * (2 * i + j)] * w[2 * (2 * j + i)] - Pm[2 * (2 * i + j) + 1] * w[2 * (2 * j + i) + 1];
  return t;
}
function row(label, sch) {
  const r = moments({ sch, N: 24, T: 3 });
  const f = (x) => x.m2.map((v) => v.toFixed(4).padStart(8)).join(' ') + '  sum ' + (x.m2[0] + x.m2[1] + x.m2[2]).toFixed(4).padStart(8);
  console.log(`${label.padEnd(58)} beat 1: ${f(r[1])} | beat 3: ${f(r[3])} | mode turned: ${rEnd(sch).toFixed(6)}`);
}
console.log('part / setting                                              <x^2>    <y^2>    <z^2>          (cells^2)');
console.log('-- 0. no read');
row('free walk', schedule({}));
console.log('-- 1. the step of the frame at which one whole bit is read (a new reader each time), once a frame');
for (let p = 1; p <= 5; p++) row(`after step ${p} of each frame (place odd = ${[1, 2, 2, 1, 0][p - 1]})`, schedule({ post: set([p - 1, p + 4, p + 9], Q), trace: set([p - 1, p + 4, p + 9], 1) }));
console.log('-- 2. the three faces: one whole bit a beat, read after frame m');
for (let m = 1; m <= 3; m++) row(`after frame ${m} (step ${5 * m})`, schedule({ post: set([5 * m - 1], Q), trace: set([5 * m - 1], 1) }));
console.log('-- 3. kept or fresh, at the engine\'s cadence (pi/60 after every step) and at pi/12 a frame');
row('kept across the beat, pi/60 a step', schedule({ post: z15().fill(Math.PI / 60), trace: last }));
row('fresh each frame, pi/60 a step', schedule({ post: z15().fill(Math.PI / 60), trace: set([4, 9, 14], 1) }));
row('fresh each step, pi/60 a step', schedule({ post: z15().fill(Math.PI / 60), trace: z15().fill(1) }));
row('kept across the beat, pi/12 a frame', schedule({ post: set([4, 9, 14], Math.PI / 12), trace: last }));
row('fresh each frame, pi/12 a frame', schedule({ post: set([4, 9, 14], Math.PI / 12), trace: set([4, 9, 14], 1) }));
console.log('-- 4. travel then read (matter) or read then travel (antimatter)');
row('kept, pi/60: step then read', schedule({ post: z15().fill(Math.PI / 60), trace: last }));
row('kept, pi/60: read then step', schedule({ pre: z15().fill(Math.PI / 60), trace: last }));
row('kept, pi/12: frame then read', schedule({ post: set([4, 9, 14], Math.PI / 12), trace: last }));
row('kept, pi/12: read then frame', schedule({ pre: set([0, 5, 10], Math.PI / 12), trace: last }));
row('whole bit a frame, fresh: frame then read', schedule({ post: set([4, 9, 14], Q), trace: set([4, 9, 14], 1) }));
row('whole bit a frame, fresh: read then frame', schedule({ pre: set([0, 5, 10], Q), trace: set([4, 9, 14], 1) }));
console.log('-- 5. the read\'s operator (its axis): the engine\'s cadence, kept');
for (const [lab, n] of [['A along colour (1,1,1)/sqrt 3', [R3, R3, R3]], ['A = sigma_z (the spin along one direction)', [0, 0, 1]], ['A = sigma_x', [1, 0, 0]], ['A along (1,-1,0)/sqrt 2', [Math.SQRT1_2, -Math.SQRT1_2, 0]]]) row(lab, schedule({ post: z15().fill(Math.PI / 60), trace: last, A: spinOp(n) }));
console.log('-- 6. where the reader\'s beat starts in the walk\'s beat (the kept reader is traced after frame r)');
for (let r = 0; r < 3; r++) row(`reader's beat starts at frame ${r}`, schedule({ post: z15().fill(Math.PI / 60), trace: last, hops: HOPS.slice(5 * r).concat(HOPS.slice(0, 5 * r)) }));
console.log('-- 7. how long the reader is kept, pi/60 a step (the turn runs on past the quarter turn)');
for (const beats of [1, 2, 4]) {
  const hops = []; for (let b = 0; b < beats; b++) hops.push(...HOPS);
  const sch = { pre: new Array(15 * beats).fill(0), post: new Array(15 * beats).fill(Math.PI / 60), trace: new Array(15 * beats).fill(0).map((_, i) => (i === 15 * beats - 1 ? 1 : 0)), hops, A: A_COLOUR, name: '' };
  const r = moments({ sch, N: 28, T: Math.max(1, 4 / beats) });
  const x = r[4 / beats]; console.log(`kept for ${beats} beat(s), then a new reader`.padEnd(58) + ` beat 4: ${x.m2.map((v) => v.toFixed(4).padStart(8)).join(' ')}  sum ${(x.m2[0] + x.m2[1] + x.m2[2]).toFixed(4)}   (N=28: exact to 4 beats)`);
}
// -- 8. per walker or per site: the coherence left between two sites after one read of angle theta.
// The walker is at site 0 or site 1 on the branch a; per walker: one reader r_a(theta) whichever the site;
// per site: reader 0 is turned if the walker is at site 0, reader 1 if at site 1. Coherence = overlap of the reader states.
const rec = (th, a) => [[Math.cos(th), 0], [0, -a * Math.sin(th)]]; const zero = [[1, 0], [0, 0]];
const ov = (u, v) => u.reduce((s, z, i) => [s[0] + z[0] * v[i][0] + z[1] * v[i][1], s[1] + z[0] * v[i][1] - z[1] * v[i][0]], [0, 0]);
console.log('-- 8. per walker or per site: coherence between two sites after one read (reader states overlapped)');
for (const [lab, th] of [['pi/60', Math.PI / 60], ['pi/12', Math.PI / 12], ['pi/4', Math.PI / 4]]) {
  const perWalker = ov(rec(th, 1), rec(th, 1))[0];
  const a = ov(rec(th, 1), zero), b = ov(zero, rec(th, 1)); const perSite = a[0] * b[0] - a[1] * b[1];
  console.log(`theta = ${lab}: per walker ${perWalker.toFixed(6)}, per site ${perSite.toFixed(6)}; fifteen reads on fresh site readers ${(perSite ** 15).toFixed(6)}`);
}
