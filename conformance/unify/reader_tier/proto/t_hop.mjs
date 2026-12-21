import { readFileSync } from 'node:fs';
const K = '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/engine/kernel';
const load = async (p) => (await WebAssembly.instantiate(readFileSync(p), {})).instance.exports;
const a = await load(K + '/kernel_relational_simd.wasm'), b = await load('./proto.wasm');
let seed = 12345; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 - 0.5; };
let worst = 0, cases = 0;
for (const L of [6, 12, 24]) for (const sched of [0, 1, 2]) {
  for (const e of [a, b]) { e.fd_init(L, sched, Math.PI / 24, -1 / 3, 0.25); e.fd_set_twist(0.3, -0.7, 1.1); }
  b.rd_phase_reset();
  const n = 12 * L ** 3;
  const va = new Float64Array(a.memory.buffer, a.fd_field_ptr(), n), vb = new Float64Array(b.memory.buffer, b.fd_field_ptr(), n);
  for (let i = 0; i < n; i++) { const x = rnd(); va[i] = x; vb[i] = x; }
  for (let beat = 0; beat < 2; beat++) {
    a.fd_beat(1); for (let h = 0; h < 15; h++) b.rd_hop(1);
    const ua = new Uint8Array(a.memory.buffer, a.fd_field_ptr(), 8 * n), ub = new Uint8Array(b.memory.buffer, b.fd_field_ptr(), 8 * n);
    let diff = 0; for (let i = 0; i < 8 * n; i++) if (ua[i] !== ub[i]) diff++;
    worst = Math.max(worst, diff); cases++;
  }
  // back: 30 inverse hops against fd_beat_inv(2)
  a.fd_beat_inv(2); b.rd_hop_inv(30);
  const ua = new Uint8Array(a.memory.buffer, a.fd_field_ptr(), 8 * n), ub = new Uint8Array(b.memory.buffer, b.fd_field_ptr(), 8 * n);
  let diff = 0; for (let i = 0; i < 8 * n; i++) if (ua[i] !== ub[i]) diff++;
  worst = Math.max(worst, diff); cases++;
  if (b.rd_phase() !== 0) throw new Error('phase not back at 0');
}
console.log('cases', cases, 'worst differing bytes', worst);
// mid-beat: 7 hops forward then 7 back returns the start to rounding
b.fd_init(12, 1, Math.PI / 24, -1 / 3, 0.25); b.rd_phase_reset();
const n = 12 * 12 ** 3; const v0 = new Float64Array(n);
{ const v = new Float64Array(b.memory.buffer, b.fd_field_ptr(), n); for (let i = 0; i < n; i++) { v[i] = rnd(); v0[i] = v[i]; } }
b.rd_hop(7); b.rd_hop_inv(7);
{ const v = new Float64Array(b.memory.buffer, b.fd_field_ptr(), n); let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(v[i] - v0[i])); console.log('7 hops and back, worst component error', m.toExponential(2), 'phase', b.rd_phase()); }
