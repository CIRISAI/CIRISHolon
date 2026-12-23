import { readFileSync } from 'node:fs';
const bytes = readFileSync('/home/user/cirisai/cirisholon/engine/kernel/kernel_relational_simd.wasm');
const e = new WebAssembly.Instance(new WebAssembly.Module(bytes), {}).exports;
const view = L => new Float64Array(e.memory.buffer, e.fd_field_ptr(), 12*L**3);
let seed = 777; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff - 0.5; };
function hostInit(L, sched) {
  e.fd_init(L, sched, Math.PI/24, -1/3, 0.28); e.fd_set_twist(0.015, 0.015, 0.015);
  const mid = L >> 1; e.fd_set_cell(mid, mid, mid, 0, 0, Math.SQRT1_2, 0); e.fd_set_cell((mid+1)%L, mid, mid, 1, 0, 0, Math.SQRT1_2);
}
function randInit(L, sched) {
  e.fd_init(L, sched, Math.PI/24, -1/3, 0.28); e.fd_set_twist(0.015, 0.015, 0.015);
  const f = view(L); let n = 0; for (let i = 0; i < f.length; i++) { f[i] = rnd(); n += f[i]*f[i]; } n = Math.sqrt(n); for (let i = 0; i < f.length; i++) f[i] /= n;
}
const L = 24;
for (const [name, init] of [['host two-cell', hostInit], ['random unit', randInit]]) for (const sched of [1, 2]) for (const N of [1, 10, 100, 1000]) {
  init(L, sched);
  const a = view(L).slice(); const n0 = e.fd_norm2();
  e.fd_beat(N); const nf = e.fd_norm2();
  e.fd_beat_inv(N); const b = view(L); const nb = e.fd_norm2();
  let mx = 0, l2 = 0; for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i]-b[i]); if (d > mx) mx = d; l2 += d*d; }
  console.log(`L=24 ${name} sched=${sched} N=${N}: norm2 start-1=${(n0-1).toExponential(2)} after fwd |n2-1|=${Math.abs(nf-1).toExponential(2)} after back |n2-1|=${Math.abs(nb-1).toExponential(2)}; return max|d|=${mx.toExponential(2)} L2=${Math.sqrt(l2).toExponential(2)}`);
}
// batching equivalence: fd_beat(3) vs 3 x fd_beat(1) bitwise
randInit(12, 1); const s0 = view(12).slice();
e.fd_beat(3); const A = new Uint8Array(e.memory.buffer, e.fd_field_ptr(), 96*12**3).slice();
e.fd_init(12, 1, Math.PI/24, -1/3, 0.28); e.fd_set_twist(0.015,0.015,0.015); view(12).set(s0);
e.fd_beat(1); e.fd_beat(1); e.fd_beat(1); const B = new Uint8Array(e.memory.buffer, e.fd_field_ptr(), 96*12**3);
let diff = 0; for (let i = 0; i < A.length; i++) if (A[i] !== B[i]) diff++;
console.log('fd_beat(3) vs 3x fd_beat(1): differing bytes', diff);
// determinism across instances
const e2 = new WebAssembly.Instance(new WebAssembly.Module(bytes), {}).exports;
e2.fd_init(12, 1, Math.PI/24, -1/3, 0.28); e2.fd_set_twist(0.015,0.015,0.015); new Float64Array(e2.memory.buffer, e2.fd_field_ptr(), 12*12**3).set(s0); e2.fd_beat(3);
const C = new Uint8Array(e2.memory.buffer, e2.fd_field_ptr(), 96*12**3); diff = 0; for (let i = 0; i < A.length; i++) if (A[i] !== C[i]) diff++;
console.log('second instance, same calls: differing bytes', diff);
// edge cases
console.log('fd_init codes: L=0', e.fd_init(0,1,0.1,0,0), 'L=7', e.fd_init(7,1,0.1,0,0), 'L=26', e.fd_init(26,1,0.1,0,0), 'L=2', e.fd_init(2,1,0.1,0,0), 'sched=3', e.fd_init(6,3,0.1,0,0), 'theta=NaN', e.fd_init(6,1,NaN,0,0), 'theta*q=2e6', e.fd_init(6,1,2e6,1,0), 'L=24', e.fd_init(24,2,0.1,1,1));
console.log('fd_set_twist(2e6,0,0)=', e.fd_set_twist(2e6,0,0), ' fd_set_cell oob=', e.fd_set_cell(24,0,0,0,0,1,0), ' bad spin=', e.fd_set_cell(0,0,0,2,0,1,0), ' bad copy=', e.fd_set_cell(0,0,0,0,3,1,0), ' unbounded=', e.fd_set_cell(0,0,0,0,0,1e101,0), ' get oob=', e.fd_get_re(24,0,0,0,0));
console.log('fd_side', e.fd_side(), 'fd_volume', e.fd_volume(), 'fd_field_bytes', e.fd_field_bytes(), 'ptr', e.fd_field_ptr().toString(16));
e.fd_beat(-5); e.fd_beat(0); console.log('fd_beat(-5), fd_beat(0): ptr', e.fd_field_ptr().toString(16), '(no-op)');
