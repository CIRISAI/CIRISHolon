// momentum occupation n(k) = sum_comp |psi~(k)|^2 before/after beats (L=6, untwisted, PAIR_B host parameters)
import { readFileSync } from 'node:fs';
const bytes = readFileSync('/home/user/cirisai/cirisholon/engine/kernel/kernel_relational_simd.wasm');
const e = new WebAssembly.Instance(new WebAssembly.Module(bytes), {}).exports;
const L = 6, V = L**3;
function nk() {
  const f = new Float64Array(e.memory.buffer, e.fd_field_ptr(), 12*V); const out = new Float64Array(V);
  for (let kz = 0; kz < L; kz++) for (let ky = 0; ky < L; ky++) for (let kx = 0; kx < L; kx++) {
    let tot = 0;
    for (let c = 0; c < 6; c++) { let re = 0, im = 0;
      for (let i = 0; i < V; i++) { const x = i % L, y = ((i / L) | 0) % L, z = (i / (L*L)) | 0; const ph = -2*Math.PI*(kx*x + ky*y + kz*z)/L; const cs = Math.cos(ph), sn = Math.sin(ph); const a = f[12*i+2*c], b = f[12*i+2*c+1]; re += a*cs - b*sn; im += a*sn + b*cs; }
      tot += (re*re + im*im) / V; }
    out[kx + L*(ky + L*kz)] = tot; }
  return out;
}
let seed = 5; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff - 0.5; };
for (const sched of [1, 2]) {
  e.fd_init(L, sched, Math.PI/24, -1/3, 0.28);
  const f = new Float64Array(e.memory.buffer, e.fd_field_ptr(), 12*V); let n = 0; for (let i = 0; i < f.length; i++) { f[i] = rnd() * (1 + Math.cos(2*Math.PI*(i%72)/72)); n += f[i]*f[i]; } n = Math.sqrt(n); for (let i = 0; i < f.length; i++) f[i] /= n;
  const n0 = nk(); let worst = 0;
  for (const beats of [1, 7, 50]) { e.fd_beat(beats); const n1 = nk(); for (let i = 0; i < V; i++) worst = Math.max(worst, Math.abs(n1[i]-n0[i])); }
  const rho = () => { const g = new Float64Array(e.memory.buffer, e.fd_field_ptr(), 12*V); const r = new Float64Array(V); for (let i = 0; i < V; i++) for (let k = 0; k < 12; k++) r[i] += g[12*i+k]**2; return r; };
  console.log(`sched=${sched}: max |n_k(after) - n_k(before)| over 216 modes after 1, 8, 58 beats = ${worst.toExponential(2)} (sum n_k = ${n0.reduce((a,b)=>a+b,0).toFixed(15)}); max n_k=${Math.max(...n0).toExponential(2)}`);
}
// superposition/linearity: evolve A, B, A+B
function run(setter) { e.fd_init(L, 1, Math.PI/24, -1/3, 0.28); setter(); e.fd_beat(5); return new Float64Array(e.memory.buffer, e.fd_field_ptr(), 12*V).slice(); }
const A = run(() => e.fd_set_cell(3,3,3,0,0,0.6,0)), B = run(() => e.fd_set_cell(4,3,3,1,0,0,0.8)), AB = run(() => { e.fd_set_cell(3,3,3,0,0,0.6,0); e.fd_set_cell(4,3,3,1,0,0,0.8); });
let d = 0; for (let i = 0; i < A.length; i++) d = Math.max(d, Math.abs(AB[i] - A[i] - B[i]));
console.log('linearity: max |U(A+B) - U(A) - U(B)| after 5 beats =', d.toExponential(2));
