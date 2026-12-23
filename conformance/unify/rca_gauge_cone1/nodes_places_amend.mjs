// Places amendment (SPEC_READER_AMEND1.md item 3.2, commit baa0639e): copy of nodes.mjs.
// Why a copy: nodes.mjs pins the committed kernel 9bbe340a (lines 7-8) and asserts the equal-copy identities at
// (pi/2, pi/2, 0) and (pi/2, 0, 0), the nodes of the old schedule's 48^3 census. On Lean's places the pin is
// c6195249 and the new census (census_places_amend.out) has no node on its grid. This copy:
//   - pins c6195249 (the family rebuilt by item 2.2);
//   - asserts the two placement-free checks of nodes.mjs: the identity at (0, pi/288, 0) and its plant (mix 0);
//   - records, without asserting, the identities at the old nodes and at the two least gaps of the new census;
//   - prints at each point the equal-copy state's Rayleigh value lambda = <psi|U psi> on the kernel,
//     its phase -arg(lambda), and the residual max|U psi - lambda psi| (0 when the state is an eigenvector).
// Exact equal-copy identities on the shipped field. No diagonalization.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const wasm = readFileSync(new URL('../../../engine/kernel/kernel_relational_simd.wasm', import.meta.url));
assert.equal(createHash('sha256').update(wasm).digest('hex'),
  'c6195249a74e9d5a015b1837699f9e89bf76a647cb8d125647cbe3707d022aa4');
const { instance: { exports: field } } = await WebAssembly.instantiate(wasm);
const pi = Math.PI;

function check(L, spin, k, sign, mix) {
  assert.equal(field.fd_init(L, 1, pi / 24, -1 / 3, mix), 0);
  const twist = x => (L * x) % (2 * pi);
  assert.equal(field.fd_set_twist(twist(k[0]), twist(k[1]), twist(k[2])), 0);
  const view = () => new Float64Array(field.memory.buffer, field.fd_field_ptr(), 12 * L ** 3);
  const input = view();
  for (let site = 0; site < L ** 3; site++) {
    const phase = k[0] * (site % L) + k[1] * (Math.floor(site / L) % L) + k[2] * Math.floor(site / (L * L));
    for (let copy = 0; copy < 3; copy++) {
      const i = 12 * site + 6 * spin + 2 * copy;
      input[i] = Math.cos(phase) / Math.sqrt(3);
      input[i + 1] = Math.sin(phase) / Math.sqrt(3);
    }
  }
  const before = input.slice();
  field.fd_beat(1);
  const after = view();
  let worst = 0, lr = 0, li = 0, n2 = 0;
  for (let i = 0; i < after.length; i += 2) {
    worst = Math.max(worst, Math.hypot(after[i] - sign * before[i], after[i+1] - sign * before[i+1]));
    lr += before[i] * after[i] + before[i+1] * after[i+1];
    li += before[i] * after[i+1] - before[i+1] * after[i];
    n2 += before[i] ** 2 + before[i+1] ** 2;
  }
  lr /= n2; li /= n2;
  let eig = 0;
  for (let i = 0; i < after.length; i += 2) {
    eig = Math.max(eig, Math.hypot(after[i] - (lr * before[i] - li * before[i+1]), after[i+1] - (lr * before[i+1] + li * before[i])));
  }
  return { worst, abs: Math.hypot(lr, li), omega: -Math.atan2(li, lr), eig };
}

// the new census's least gaps, read from its output
const census = readFileSync(new URL('./census_places_amend.out', import.meta.url), 'utf8');
const m = census.match(/least \|omega\| (\S+) at n=(\d+),(\d+),(\d+); least pi-\|omega\| (\S+) at n=(\d+),(\d+),(\d+) \(k = 2 pi n \/ (\d+)\)/);
assert(m, 'census line');
const N = +m[9];
const n0 = [m[2], m[3], m[4]].map(Number), np = [m[6], m[7], m[8]].map(Number);
const k0 = n0.map(i => 2 * pi * i / N), kp = np.map(i => 2 * pi * i / N);
console.log(JSON.stringify({ census: `${N}^3`, leastZeroGap: +m[1], at: n0, leastPiGap: +m[5], atPi: np }));

const points = [
  ['shifted', [0, pi / 288, 0], 1, 0.25],
  ['zero', [pi / 2, pi / 2, 0], 1, 0.25],
  ['edge', [pi / 2, 0, 0], -1, 0.25],
  ['censusZero', k0, 1, 0.25],
  ['censusPi', kp, -1, 0.25],
  ['plant', [0, pi / 288, 0], 1, 0],
];
let shiftedWorst = 0, plantLeast = Infinity;
for (const L of [6, 12, 18, 24]) {
  for (const spin of [0, 1]) {
    const row = { L, spin };
    for (const [name, k, sign, mix] of points) {
      const r = check(L, spin, k, sign, mix);
      row[name] = r.worst;
      if (name !== 'plant') { row[name + 'Omega'] = r.omega; row[name + 'Abs'] = r.abs; row[name + 'EigRes'] = r.eig; }
      if (name === 'shifted') shiftedWorst = Math.max(shiftedWorst, r.worst);
      if (name === 'plant') plantLeast = Math.min(plantLeast, r.worst);
    }
    console.log(JSON.stringify(row));
  }
}
assert(shiftedWorst < 1e-13 && plantLeast > 1e-2);
console.log(`SHIFTED-IDENTITY-VERIFIED worst ${shiftedWorst.toExponential(3)} (bar 1e-13); plant least ${plantLeast.toExponential(8)} (bar > 1e-2)`);
console.log('The identities at the old nodes and at the census points are recorded above, not asserted.');
