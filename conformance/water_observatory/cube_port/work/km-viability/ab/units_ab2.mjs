// km-viability (a), (b): the view's time, the price accumulated in real time, the contract's integer words.
import fs from 'node:fs';
const LP = 1.616255e-35, TP = 5.391247e-44, C = 2.99792458e8;
const K = 4 * Math.sqrt(Math.log(2)) / 3, CELL = K * LP, FRAME = K * TP, SITE = CELL / 2;
const log3 = x => Math.log(x) / Math.log(3);
const e = (x, d = 4) => x.toExponential(d), f = (x, d = 3) => x.toFixed(d);
const out = []; const p = s => { out.push(s); console.log(s); };

// The walk's age in frames: frames counted today n = 7.650e60 (OBJECT.md:74; one_walk.tex:1501).
const nToday = 7.650e60, ageS = nToday * FRAME;
p(`frames counted today 7.650e60 = ${e(ageS)} s at the derived frame`);
// (a) one frame of the face at the prototype's measured rate, against the age
const n = 1e3 / CELL, faceSites = 8 * n * n, rate = 2.430e7;
const tFrame = 5 * faceSites / rate;
p(`(a) one frame of the 1 km face, one cell thick, hop by hop at ${e(rate, 3)} site-hops/s: ${e(tFrame)} s = ${e(tFrame / ageS)} times the walk's age`);
// i32 words of the contract
const i32 = 2 ** 31 - 1, u32 = 2 ** 32 - 1;
p(`(a) header 'beats' (i32, signed) holds ${i32} beats = ${e(3 * i32)} frames = ${e(3 * i32 * FRAME)} s; a second is ${e(1 / FRAME / 3)} beats`);
let jmax = 0; while (3 ** (jmax + 1) <= i32) jmax++;
let jmaxU = 0; while (3 ** (jmaxU + 1) <= u32) jmaxU++;
p(`(b) tier record 'period' = 3^j as i32: largest j with 3^j <= 2^31-1 is ${jmax} (3^${jmax} = ${3 ** jmax}); unsigned: ${jmaxU} (3^${jmaxU} = ${3 ** jmaxU})`);
p(`(b) rd_hop(n i32): at most ${i32} fine hops a call = ${e(i32 / 5)} frames = ${e(i32 / 5 * FRAME)} s at the walk's own cell`);

// (b) acuity conventions for 1 km on a screen
p('');
const acu = [['1,000 px, one tier cell a pixel', 1e3 / 1000], ['4,000 px, one tier cell a pixel', 1e3 / 4000],
  ['the sandbox rule: 3 px of a 900-px stage (tier.rs ACUITY_PIXELS, STAGE_PIXELS)', 1e3 * 3 / 900]];
for (const [name, a] of acu) p(`(b) ${name}: acuity ${f(a, 4)} m, paper tier ${f(log3(a / CELL))}, reader-tier index ${f(log3(a / SITE))}`);

// (b) the reader's frame and the screen's time
p('');
for (const j of [72, 73, 79]) {
  const tf = 3 ** j * FRAME;
  p(`(b) paper tier ${j}: frame ${e(tf)} s; frames in 1/60 s ${e(1 / 60 / tf)}; in 1 s ${e(1 / tf)}; tier beats in 1/60 s ${e(1 / 60 / tf / 3)}`);
}
p(`(b) tiers between 1 km (${f(log3(1e3 / CELL))}) and a 60-Hz drawn frame (${f(log3(1 / 60 / FRAME))}): ${f(log3(1 / 60 / FRAME) - log3(1e3 / CELL))}; and a second (${f(log3(1 / FRAME))}): ${f(log3(1 / FRAME) - log3(1e3 / CELL))}`);
p(`(b) a reader whose frame is one 60-Hz drawn frame has a cell of c/60 = ${e(C / 60)} m`);
// crossings of the 1 km box per drawn frame: light, and the slowest returning pattern on the beat (0.255122, CLAUDE.md:98)
p(`(b) crossings of 1 km in a 60-Hz drawn frame: light ${f(C / 60 / 1e3, 1)}; the slowest returning pattern on the beat (0.255122 c) ${f(0.255122 * C / 60 / 1e3, 1)}`);

// (b) the price accumulated: per tier frame d = 30.9561 r^3 (G-RD5 pin, (0.36,0.48,0.8), one frame);
// over many frames it grows at the eigenphase rate, 8.345 r^3 a frame (proto_checks.out: 675.983 r^3 over 81 frames).
p('');
const d1 = 30.9561, rateEig = 675.983 / 81;
p(`(b) eigenphase rate from the run: ${f(rateEig, 3)} r^3 a tier frame (REPORT's eigenphase column 8.3313 at r = 0.0125, 32 S = 8.3283)`);
for (const [px, j] of [[1000, 73], [4000, 72]]) {
  const perDrawn = 1 / 60 / (3 ** j * FRAME);
  for (const lam of [px, 100, 10]) {
    const r = 2 * Math.PI / (3 * lam); // per site of the tier below; lam in tier-j sites (pixels)
    p(`(b) ${px} px at paper tier ${j}, a wave ${lam} px long: r ${e(r, 3)} a site below; one tier frame d ${e(d1 * r ** 3, 3)}; ` +
      `real time, one drawn frame (${e(perDrawn, 3)} tier frames): ${e(rateEig * r ** 3 * perDrawn, 3)}; one tier frame per drawn frame: slowed ${e(perDrawn, 3)} times`);
  }
}
// tier-relative form of the measured coefficients: 30.96/27 (tier 1) and 855.44/729 (tier 2, fine r)
p(`(b) per tier site: tier 1 ${f(30.9561 / 27, 4)} kappa^3, tier 2 ${f(855.44 / 729, 4)} kappa^3 (kappa per tier site); ratio ${f(855.44 / 729 / (30.9561 / 27), 4)}`);
p(`(b) RIPPLES-1 C6's remainder at tier 73: 3^-73 = ${e(3 ** -73, 3)}`);
fs.writeFileSync(new URL('./units_ab2.out', import.meta.url), out.join('\n') + '\n');
