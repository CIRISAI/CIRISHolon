// The control of the spread walk (briefs/SPREAD.md, T4): map5g.json, a published rigid water laid as a map for law
// 6's forming. The water is TIP4PQ/2005 (McBride, Vega, Noya, Ramirez and Sese, 2009), made to be walked with the
// nuclei's quantum motion: a charge on each hydrogen, twice its opposite on the bisector, and one 12-6 centre on the
// oxygen. This file forms every pair's energy again by that formula in its own arithmetic and holds the file to it.
// usage: node map5g.mjs [--file map5g.json]     the check, and what it reads
// The file has the form of map5u.json (scripts5j.mjs, readMaps): the head in bohr, e and hartree; a pair is its kind,
// its energy, two zeros, and 18 coordinates, O, H, H of each water, bohr; a triple holds nothing past its pairs, and
// its four words are zeros. The places are those of a trial's draw: any places serve, for the energies are the
// formula's at them. The walk lays the map by grow5u.mjs, start(mod, 6, 0, map).
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const me = fileURLToPath(import.meta.url), here = dirname(me);
// the published numbers: a hydrogen's charge, e; the arm and the charge's seat from the oxygen, angstrom; the angle
// between the arms, degrees; the 12-6 centre's reach, angstrom, and its depth over Boltzmann's constant, K
export const WATER = { q: 0.5764, arm: 0.9572, angle: 104.52, seat: 0.1546, reach: 3.1589, depth: 93.2 };
// a bohr in angstrom (CODATA 2018), and Boltzmann's constant in hartree a kelvin: the kernel's own, kJ/mol a
// kelvin, over a hartree in kJ/mol
export const BOHR = 0.529177210903, K_HARTREE = 0.0083144626 / 2625.499639479163;
// the bar of a pair's energy, hartree, and of a length of the head, bohr
export const BAR = 1e-9, SHAPE = 2e-6;

const minus = (a, b) => a.map((x, k) => x - b[k]), size = (a) => Math.hypot(...a);
// the three seats of a water's charges: its two hydrogens and the point on the bisector
function seats(c, w, seat) {
  const [O, P, Q] = [0, 3, 6].map((k) => c.slice((9 * w) + k, (9 * w) + k + 3));
  const z = O.map((x, k) => (P[k] + Q[k]) - (2.0 * x)), l = size(z);
  return { O, at: [P, Q, O.map((x, k) => x + ((seat * z[k]) / l))], arms: [size(minus(P, O)), size(minus(Q, O))],
    wide: size(minus(P, Q)) };
}
// a pair's energy by the published formula, hartree, of 18 coordinates, bohr
export function pairEnergy(c) {
  const { q } = WATER, seat = WATER.seat / BOHR, reach = WATER.reach / BOHR, depth = WATER.depth * K_HARTREE;
  const [a, b] = [0, 1].map((w) => seats(c, w, seat)), charge = [q, q, -2.0 * q];
  let e = 0.0;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) e += (charge[i] * charge[j]) / size(minus(a.at[i], b.at[j]));
  }
  const s6 = (reach / size(minus(a.O, b.O))) ** 6;
  return e + (4.0 * depth * ((s6 * s6) - s6));
}
// the file against the formula: { pairs, thirds, energy: the largest gap of a pair's energy, hartree, shape: of a
// water's arm or width, bohr, head: of the head's numbers, ok }
export function check(file = join(here, 'map5g.json')) {
  const j = JSON.parse(readFileSync(file, 'utf8')), half = (WATER.angle * Math.PI) / 360.0, arm = WATER.arm / BOHR;
  const depth = WATER.depth * K_HARTREE, reach = WATER.reach / BOHR;
  const head = { q: WATER.q, arm, sin: Math.sin(half), cos: Math.cos(half), seat: WATER.seat / BOHR,
    c6: 4.0 * depth * (reach ** 6) };
  const off = Math.max(...Object.entries(head).map(([k, x]) => Math.abs(j.head[k] - x) / Math.abs(x)));
  let energy = 0.0, shape = 0.0;
  for (const p of j.pairs) {
    const c = p.slice(4);
    energy = Math.max(energy, Math.abs(p[1] - pairEnergy(c)), Math.abs(p[2]), Math.abs(p[3]));
    for (const w of [0, 1]) {
      const s = seats(c, w, 0.0);
      shape = Math.max(shape, ...s.arms.map((x) => Math.abs(x - arm)), Math.abs(s.wide - (2.0 * arm * head.sin)));
    }
  }
  const empty = j.thirds.every((t) => t.slice(1, 5).every((x) => x === 0));
  const least = Math.min(...j.pairs.map((p) => p[1])), bend = Math.max(...j.head.bend);
  return { pairs: j.pairs.length, thirds: j.thirds.length, energy, shape, head: off, empty, least, bend,
    ok: energy <= BAR && shape <= SHAPE && off <= 1e-9 && empty && bend <= 1e-6 };
}

export const line = (r) => `${r.pairs} pairs: an energy stands ${r.energy.toExponential(1)} hartree from the `
  + `published formula at the most, the bar ${BAR}; a water's arm or width ${r.shape.toExponential(1)} bohr from the `
  + `published shape; the head's numbers within ${r.head.toExponential(1)} of themselves; the lowest pair `
  + `${(r.least * 2625.499639479163).toFixed(2)} kJ/mol; ${r.thirds} triples `
  + `${r.empty ? 'hold nothing past their pairs' : 'HOLD WORDS'}: ${r.ok ? 'ok' : 'NOT THE PUBLISHED WATER'}`;

if (process.argv[1] === me) {
  const args = process.argv.slice(2), at = args.indexOf('--file');
  const r = check(at < 0 ? undefined : resolve(args[at + 1]));
  console.log(line(r));
  process.exit(r.ok ? 0 : 1);
}
