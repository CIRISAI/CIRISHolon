import fs from 'node:fs';
const K = new URL('../../../../engine/kernel/kernel_relational_simd.wasm', import.meta.url).pathname;
const { instance } = await WebAssembly.instantiate(fs.readFileSync(K), {});
const k = instance.exports;
console.log('exports:', Object.keys(k).join(' '));
const PI = Math.PI;
function run(L, schedule, theta, q, mix, beats) {
  const rc = k.fd_init(L, schedule, theta, q, mix);
  if (rc) throw new Error('fd_init ' + rc);
  const c = L / 2;
  k.fd_set_cell(c, c, c, 0, 0, 1, 0);
  const t0 = performance.now();
  const rows = [];
  for (let b = 1; b <= beats; b++) {
    k.fd_beat(1);
    // second moment of density
    let n = 0, r2 = 0, mx = 0, my = 0, mz = 0;
    const mem = new Float64Array(k.memory.buffer, k.fd_field_ptr(), L * L * L * 12);
    for (let z = 0; z < L; z++) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
      const o = (x + L * (y + L * z)) * 12; let p = 0;
      for (let j = 0; j < 12; j++) p += mem[o + j] * mem[o + j];
      const dx = ((x - c + L * 1.5) % L) - L / 2, dy = ((y - c + L * 1.5) % L) - L / 2, dz = ((z - c + L * 1.5) % L) - L / 2;
      n += p; r2 += p * (dx * dx + dy * dy + dz * dz); mx += p * dx; my += p * dy; mz += p * dz;
    }
    rows.push({ b, n, r2, mx, my, mz });
  }
  const ms = (performance.now() - t0) / beats;
  return { rows, ms, copies: [k.fd_copy_norm2(0), k.fd_copy_norm2(1), k.fd_copy_norm2(2)], J: [k.fd_charge_current(0), k.fd_charge_current(1), k.fd_charge_current(2)] };
}
for (const [name, sch, th, q, mix] of [
  ['free', 0, 0, 0, 0],
  ['A pi/24 q1', 0, PI / 24, 1, 0],
  ['B pi/24 q1', 1, PI / 24, 1, 0],
  ['every-hop pi/60 q1', 2, PI / 60, 1, 0],
  ['A pi/24 q1 mix1', 0, PI / 24, 1, 1],
  ['every pi/60 q1 mix1', 2, PI / 60, 1, 1],
]) {
  const r = run(24, sch, th, q, mix, 3);
  const last = r.rows.at(-1);
  console.log(name.padEnd(22), 'ms/beat', r.ms.toFixed(1), 'norm', last.n.toFixed(15), 'r2', r.rows.map(x => x.r2.toFixed(3)).join(','), 'mean', [last.mx, last.my, last.mz].map(v => v.toFixed(3)).join(','), 'copies', r.copies.map(v => v.toFixed(4)).join(','), 'J', r.J.map(v => v.toFixed(4)).join(','));
}
// reversibility
k.fd_init(24, 0, PI / 24, 1, 1); k.fd_set_cell(12, 12, 12, 0, 0, 1, 0); k.fd_beat(8); k.fd_beat_inv(8);
console.log('roundtrip re', k.fd_get_re(12, 12, 12, 0, 0), 'norm', k.fd_norm2());
