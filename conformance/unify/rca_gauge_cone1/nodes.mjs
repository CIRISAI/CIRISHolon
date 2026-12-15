// Exact equal-copy identities on the shipped field. No diagonalization.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const wasm = readFileSync(new URL('../../../engine/kernel/kernel_relational_simd.wasm', import.meta.url));
assert.equal(createHash('sha256').update(wasm).digest('hex'),
  '9bbe340a49d157726bc330b8048853184c7800e49d3f0d778b4538d0f39d6cdd');
const { instance: { exports: field } } = await WebAssembly.instantiate(wasm);
const pi = Math.PI;

function check(L, spin, kx, ky, sign, mix) {
  assert.equal(field.fd_init(L, 1, pi / 24, -1 / 3, mix), 0);
  const twist = k => (L * k) % (2 * pi);
  assert.equal(field.fd_set_twist(twist(kx), twist(ky), 0), 0);
  const view = () => new Float64Array(field.memory.buffer, field.fd_field_ptr(), 12 * L ** 3);
  const input = view();
  for (let site = 0; site < L ** 3; site++) {
    const phase = kx * (site % L) + ky * (Math.floor(site / L) % L);
    for (let copy = 0; copy < 3; copy++) {
      const i = 12 * site + 6 * spin + 2 * copy;
      input[i] = Math.cos(phase) / Math.sqrt(3);
      input[i + 1] = Math.sin(phase) / Math.sqrt(3);
    }
  }
  const before = input.slice();
  field.fd_beat(1);
  const after = view();
  let worst = 0;
  for (let i = 0; i < after.length; i += 2) {
    worst = Math.max(worst, Math.hypot(after[i] - sign * before[i], after[i+1] - sign * before[i+1]));
  }
  return worst;
}

for (const L of [6, 12, 18, 24]) {
  for (const spin of [0, 1]) {
    const shifted = check(L, spin, 0, pi / 288, 1, 0.25);
    const zero = check(L, spin, pi / 2, pi / 2, 1, 0.25);
    const edge = check(L, spin, pi / 2, 0, -1, 0.25);
    const plant = check(L, spin, 0, pi / 288, 1, 0);
    console.log(JSON.stringify({ L, spin, shifted, zero, edge, plant }));
    assert(Math.max(shifted, zero, edge) < 1e-13 && plant > 1e-2);
  }
}
console.log('IDENTITIES-VERIFIED');
