// (1) fifteen rd_hop equal fd_beat(1) on the shipped kernel, byte for byte (the lead's proto, re-run here).
import { load, view, PROTO, REL, rng } from './wmlib.mjs';
const a = await load(REL), b = await load(PROTO);
const rnd = rng(777); let worst = 0, cases = 0;
for (const L of [6, 12, 18, 24]) for (const sched of [0, 1, 2]) for (const theta of [0, Math.PI / 24]) {
  for (const e of [a, b]) { e.fd_init(L, sched, theta, -1 / 3, 0.25); e.fd_set_twist(0.3, -0.7, 1.1); }
  b.rd_phase_reset();
  const n = 12 * L ** 3; const va = view(a), vb = view(b);
  for (let i = 0; i < n; i++) { const x = rnd(); va[i] = x; vb[i] = x; }
  for (let beat = 0; beat < 2; beat++) {
    a.fd_beat(1); for (let h = 0; h < 15; h++) b.rd_hop(1);
    const ua = new Uint8Array(a.memory.buffer, a.fd_field_ptr(), 8 * n), ub = new Uint8Array(b.memory.buffer, b.fd_field_ptr(), 8 * n);
    let d = 0; for (let i = 0; i < 8 * n; i++) if (ua[i] !== ub[i]) d++;
    worst = Math.max(worst, d); cases++;
  }
}
console.log('fifteen rd_hop against fd_beat(1): cases', cases, 'worst differing bytes', worst);
