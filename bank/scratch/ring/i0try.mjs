// feasibility for I0: a mover in the host's doubles (kick, travel, SHAKE in the kernel's own order) with the law's pass
// on a second instance, against the law's own k_steps, by bits. node i0try.mjs LAW(7|q) [steps]
import { readFileSync } from 'node:fs';
const S0 = '/tmp/claude-0/s/584917408965/scratchpad/', K = `${S0}wt/b_ring/engine/kernel/`;
const [G, U, S5, SU] = await Promise.all(['grow5s.mjs', 'grow5u.mjs', 'scripts5k.mjs', 'scripts5u.mjs'].map((f) => import(K + f)));
const law = process.argv[2] ?? '7', STEPS = Number(process.argv[3] ?? 10);
const mod = new WebAssembly.Module(readFileSync(`${K}kernel_s5s.wasm`)), map = law === 'q' ? SU.readMaps(`${S0}tmp/quantum/tip4pq.json`) : null;
const make = () => (law === 'q' ? U.start(mod, 6, 0, map) : G.start(mod, 7)), Q = law === 'q' ? U : G;
const F5 = 0x1EC4000, MOLTYPE5 = 0x1E8F900;
const a = make(), b = make(), side = 22.0, up = G.rise(side);
Q.column(a, 1, side, up); Q.column(b, 1, side, up);
const n = a.X.m_n(); console.log('molecules', n, 'rss MB', (process.memoryUsage().rss / 1e6).toFixed(0));
Q.bathed(a, 240, 0.2, G.HOT);
a.X.m_set_bath(0, 240, 0.05); a.X.k_hold(0);
const clock = { tau: 0.005, m: 1, j: 1 };
Q.clocked ? Q.clocked(a, clock) : G.clocked(a, clock);
const f = (m, at) => new Float64Array(m.u8.buffer, at, 9 * n), bytes = (m, at) => Buffer.from(m.u8.slice(at, at + 72 * n));
const mass = [0, 1, 2].map((s) => a.d.getFloat64(MOLTYPE5 + 32 + 8 * s, true)), OH = a.d.getFloat64(MOLTYPE5 + 80, true), HH = a.d.getFloat64(MOLTYPE5 + 112, true);
console.log('masses', mass, 'OH', OH, 'HH', HH, 'dt', a.X.o_beat ? 'beat set' : '');
const R = Float64Array.from(f(a, S5.R5)), V = Float64Array.from(f(a, S5.V5)), F = Float64Array.from(f(a, F5));
const ACCEL = 100.0, dt = 0.005, TOL = 2 ** -40 * 1.0995116277760001;   // 0x1.19799812dea11p-40
const tol = Number('0x1.19799812dea11p-40'.replace('0x1.', '0x1')) ; void tol; void TOL;
const hexf = (s) => { const m = /^0x1\.([0-9a-f]+)p([+-]\d+)$/.exec(s); return (1 + parseInt(m[1], 16) / 16 ** m[1].length) * 2 ** Number(m[2]); };
const T12 = hexf('0x1.19799812dea11p-40');
const CONS = [[0, 1, OH * OH], [0, 2, OH * OH], [1, 2, HH * HH]];
const dot = (ax, ay, az, bx, by, bz) => ((ax * bx) + (ay * by)) + (az * bz);
function step() {
  // the kick
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const acc = ACCEL / mass[k]; for (let x = 0; x < 3; x++) { const j = 9 * i + 3 * k + x; V[j] = V[j] + ((F[j] * acc) * dt); } }
  // the travel
  for (let i = 0; i < n; i++) { const o = 9 * i, q = R.slice(o, o + 9);
    for (let j = 0; j < 9; j++) R[o + j] = q[j] + (V[o + j] * dt);
    for (let sweep = 0; sweep < 200; sweep++) { let worst = 0.0;
      for (const [A, B, d2] of CONS) { const pa = o + 3 * A, pb = o + 3 * B, ma = mass[A], mb = mass[B];
        const sx = R[pa] - R[pb], sy = R[pa + 1] - R[pb + 1], sz = R[pa + 2] - R[pb + 2];
        const rx = q[3 * A] - q[3 * B], ry = q[3 * A + 1] - q[3 * B + 1], rz = q[3 * A + 2] - q[3 * B + 2];
        const diff = d2 - dot(sx, sy, sz, sx, sy, sz), g = diff / ((2.0 * dot(sx, sy, sz, rx, ry, rz)) * ((1.0 / ma) + (1.0 / mb)));
        R[pa] = R[pa] + ((g * rx) / ma); R[pb] = R[pb] - ((g * rx) / mb);
        R[pa + 1] = R[pa + 1] + ((g * ry) / ma); R[pb + 1] = R[pb + 1] - ((g * ry) / mb);
        R[pa + 2] = R[pa + 2] + ((g * rz) / ma); R[pb + 2] = R[pb + 2] - ((g * rz) / mb);
        worst = Math.max(worst, Math.abs(diff / d2)); }
      if (worst < T12) break; }
    for (let j = 0; j < 9; j++) V[o + j] = (R[o + j] - q[j]) / dt; }
  // the pass on the second instance
  f(b, S5.R5).set(R); Q.passAt(b); F.set(f(b, F5));
}
const same = (x, at) => Buffer.compare(Buffer.from(x.buffer, x.byteOffset, x.byteLength), bytes(a, at)) === 0;
console.log('start: forces of a second instance at the same places', (() => { f(b, S5.R5).set(R); Q.passAt(b); return Buffer.compare(bytes(b, F5), bytes(a, F5)) === 0; })());
for (let s = 1; s <= STEPS; s++) { if (a.X.k_steps(1) !== 0) throw new Error('k_steps'); step();
  const dmax = Math.max(...f(a, S5.R5).map((v, i) => Math.abs(v - R[i])));
  console.log(s, 'places', same(R, S5.R5), 'velocities', same(V, S5.V5), 'forces', same(F, F5), 'epot', a.X.m_e_pot() === b.X.m_e_pot(), 'apart', dmax); }
console.log('rss MB', (process.memoryUsage().rss / 1e6).toFixed(0));
