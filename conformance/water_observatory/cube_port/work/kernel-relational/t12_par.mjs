import { readFileSync } from 'node:fs';
const bytes = readFileSync('/home/user/cirisai/cirisholon/engine/kernel/kernel_relational_simd.wasm');
const e = new WebAssembly.Instance(new WebAssembly.Module(bytes), {}).exports;
for (const [L, sched] of [[12, 1], [24, 2]]) {
  e.fd_init(L, sched, Math.PI/24, -1/3, 0.28); e.fd_set_cell(5, 2, 7, 0, 0, 1, 0);
  for (let b = 1; b <= 8; b++) {
    e.fd_beat(1);
    const f = new Float64Array(e.memory.buffer, e.fd_field_ptr(), 12*L**3); let occ = 0, bad = 0, exact0 = 0;
    for (let i = 0; i < L**3; i++) { let r = 0; for (let k = 0; k < 12; k++) r += f[12*i+k]**2; const x = i % L, y = ((i/L)|0) % L, z = (i/(L*L))|0; const same = (x%2===1) && (y%2===0) && (z%2===1); if (r > 0) { occ++; if (!same) bad++; } }
    if (b === 1 || b === 2 || b === 8) console.log(`L=${L} sched=${sched} single site (5,2,7): beat ${b}: nonzero cells ${occ} (L^3/8=${L**3/8}), nonzero cells off the start's parity class: ${bad}`);
  }
}
