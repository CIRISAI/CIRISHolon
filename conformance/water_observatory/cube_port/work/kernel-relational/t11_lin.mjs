import { readFileSync } from 'node:fs';
const bytes = readFileSync('/home/user/cirisai/cirisholon/engine/kernel/kernel_relational_simd.wasm');
const e = new WebAssembly.Instance(new WebAssembly.Module(bytes), {}).exports;
const L = 6, V = L**3;
for (const sched of [1, 2]) {
  const run = setter => { e.fd_init(L, sched, Math.PI/24, -1/3, 0.28); e.fd_set_twist(0.015,0.015,0.015); setter(); e.fd_beat(5); return new Float64Array(e.memory.buffer, e.fd_field_ptr(), 12*V).slice(); };
  const sa = () => { e.fd_set_cell(3,3,3,0,0,0.6,0.1); e.fd_set_cell(1,5,2,1,2,-0.2,0.3); };
  const sb = () => { e.fd_set_cell(3,3,3,1,1,0.3,-0.5); e.fd_set_cell(3,3,3,0,2,0.1,0.4); e.fd_set_cell(5,3,3,0,0,0.2,0.2); };
  const A = run(sa), B = run(sb), AB = run(() => { sa(); sb(); });
  let d = 0, m = 0; for (let i = 0; i < A.length; i++) { d = Math.max(d, Math.abs(AB[i] - A[i] - B[i])); m = Math.max(m, Math.abs(AB[i])); }
  console.log(`sched=${sched}: overlapping packets, 5 beats: max|U(A+B)-U(A)-U(B)| = ${d.toExponential(2)} (max |amp| ${m.toFixed(3)})`);
}
