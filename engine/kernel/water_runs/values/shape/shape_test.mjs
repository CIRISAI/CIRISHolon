// Line shape: the test of the counts' host, with its planted faults. usage: node shape_test.mjs [--plants]
//   G1 a gas: 600 rigid waters laid by a draw of this file's own in a slab of the liquid's size, 40 frames. Each of
//      the three counts stands within 0.02 of 1 as a mean over 3 to 6 angstrom, and each count's plain count within
//      6 angstrom stands within 1% of the density times the ball's volume.
//   G2 a crystal: waters with their oxygens on a cubic net of 3 angstrom, each jogged by a draw of 0.05 angstrom,
//      read as an ice: six oxygens within 3.6 angstrom, the first peak within 0.01 angstrom of 3.00, and twelve more
//      within 4.6.
//   G3 the reader: a count made of two bells and a dip at given places reads them within 0.002 angstrom.
//   --plants: each fault of countsOf turns a test red: a molecule counted with itself, no nearest image, and the
//   molecules counted from taken from the whole slab.
import { countsOf, BIN } from './shape5g.mjs';
import { shapeOf, within } from './shape_read.mjs';

let word = 88172645463325252n;
const draw = () => {
  word ^= (word << 13n) & 0xFFFFFFFFFFFFFFFFn; word ^= word >> 7n; word ^= (word << 17n) & 0xFFFFFFFFFFFFFFFFn;
  return Number(word & 0xFFFFFFFFn) / 4294967296;
};
const unit = () => {
  for (;;) {
    const v = [0, 1, 2].map(() => (2 * draw()) - 1), l = Math.hypot(...v);
    if (l > 0.1 && l < 1) return v.map((x) => x / l);
  }
};
// a water at an oxygen's place: two hydrogens 0.96 angstrom off along two drawn directions
const arm = (o) => { const u = unit(); return o.map((x, c) => x + (0.96 * u[c])); };
const water = (o) => [o, arm(o), arm(o)].flat();
const SIDE = 29.5, TALL = 51.0;
function gas(frames) {
  return Array.from({ length: frames }, () => {
    const r = Float64Array.from(Array.from({ length: 600 },
      () => water([SIDE * draw(), SIDE * draw(), TALL * draw()])).flat());
    return { side: SIDE, r, mid: r, rho: null };
  });
}
function net(frames) {
  const A = 3.0, N = 8;
  return Array.from({ length: frames }, () => {
    const at = [];
    for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) for (let z = 0; z < 12; z++) {
      at.push(water([x, y, z].map((k) => (A * k) + (0.05 * ((2 * draw()) - 1)))));
    }
    const r = Float64Array.from(at.flat());
    return { side: A * N, r, mid: r, rho: 1 / (A ** 3) };
  });
}
function tests(fault) {
  const red = [], mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
  const g1 = countsOf(gas(40), { fault }), ball = (4 * Math.PI * (6 ** 3)) / 3, rho = 600 / (SIDE * SIDE * TALL);
  for (const [kind, each] of [['OO', 1], ['OH', 2], ['HH', 2]]) {
    const far = mean(g1[kind].g.slice(Math.round(3 / BIN))), n = g1[kind].n.at(-1) / (each * rho * ball);
    if (Math.abs(far - 1) > 0.02) red.push(`G1 ${kind}: ${far.toFixed(4)} from 3 to 6 angstrom`);
    if (Math.abs(n - 1) > 0.01) red.push(`G1 ${kind}: the plain count is ${n.toFixed(4)} of the gas's`);
  }
  const g2 = countsOf(net(4), { fault }).OO, s = shapeOf(g2.g, BIN);
  const [six, more] = [within(g2.n, BIN, 3.6), within(g2.n, BIN, 4.6) - within(g2.n, BIN, 3.6)];
  if (Math.abs(six - 6) > 0.001) red.push(`G2: ${six.toFixed(3)} oxygens within 3.6 angstrom`);
  if (Math.abs(more - 12) > 0.001) red.push(`G2: ${more.toFixed(3)} oxygens from 3.6 to 4.6 angstrom`);
  if (Math.abs(s.peak[0] - 3.0) > 0.01) red.push(`G2: the first peak at ${s.peak[0].toFixed(4)} angstrom`);
  const bell = (r, at, wide, tall) => tall * Math.exp(-(((r - at) / wide) ** 2));
  const g3 = Array.from({ length: 300 }, (_, k) => {
    const r = (k + 0.5) * BIN;
    return bell(r, 2.773, 0.15, 3.1) + bell(r, 4.487, 0.4, 1.3) + (r > 2.9 ? 0.7 * (1 - Math.exp(-(r - 2.9))) : 0);
  });
  const s3 = shapeOf(g3, BIN);
  if (Math.abs(s3.peak[0] - 2.773) > 0.002) red.push(`G3: the first peak at ${s3.peak[0].toFixed(4)}`);
  if (!(s3.low[0] > 3.1 && s3.low[0] < 3.7)) red.push(`G3: the low at ${s3.low[0].toFixed(4)}`);
  if (Math.abs(s3.second[0] - 4.487) > 0.03) red.push(`G3: the second peak at ${s3.second[0].toFixed(4)}`);
  return red;
}
const green = tests(null);
console.log(green.length ? `red:\n  ${green.join('\n  ')}` : 'G1, G2 and G3 are green');
let bad = green.length;
if (process.argv.includes('--plants')) {
  for (const fault of ['self', 'image', 'all']) {
    word = 88172645463325252n;
    const red = tests(fault);
    console.log(`fault ${fault}: ${red.length ? `caught, ${red[0]}` : 'NOT CAUGHT'}`);
    if (!red.length) bad++;
  }
}
process.exit(bad ? 1 : 0);
