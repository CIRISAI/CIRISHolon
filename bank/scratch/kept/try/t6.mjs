// scratch: the push and the moment on a molecule against the slope of the spread potential
import { readFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/b_kept/engine/kernel/';
const pins = JSON.parse(readFileSync(K + 'pins5s.json', 'utf8'));
const H = (n) => BigInt.asIntN(64, BigInt(pins.hashes[n]));
const mod = new WebAssembly.Module(readFileSync(process.argv[4] ?? (K + 'kernel_s5g.wasm')));
const kind = Number(process.argv[2] ?? 1), mode = Number(process.argv[3] ?? 1);
const X = new WebAssembly.Instance(mod, {}).exports, u8 = new Uint8Array(X.memory.buffer);
const R5 = 0x1E90000, F5 = 0x1EC4000;
X.m_boot(); X.k_reset(); X.s_law(7, 0, H('sf7')); X.k_column(1, 29.5, 10.22, 30, H('fnv'));
X.m_set_bath(1, 300, 0.05); X.k_hold(1);
const n = X.m_n();
X.k_steps(200);
console.log('start', X.g_start(kind, 77), X.g_widths(0.000908, 0.02083, 0.00776, 0.01161), X.g_baths(1, 1), X.g_every(0), X.g_mode(mode));
X.k_steps(40);
const dt = 0.0025;
const get = (base) => new Float64Array(u8.slice(base, base + 72 * n).buffer);
const put = (r) => u8.set(new Uint8Array(r.buffer), R5);
const pass = () => { if (X.o_beat(dt, 1, 1) !== 0) throw new Error('o_beat'); return X.m_e_pot(); };
const r0 = get(R5); pass(); const e0 = X.m_e_pot(), f0 = get(F5);
const w = [16.0, 1.0, 1.0];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
let worst = 0, big = 0;
for (const q of [0, 57, 119]) {
  const s = [0, 1, 2].map((a) => [0, 1, 2].map((c) => r0[9 * q + 3 * a + c]));
  const c = [0, 1, 2].map((x) => (16 * s[0][x] + s[1][x] + s[2][x]) / 18);
  const d = s.map((p) => p.map((x, i) => x - c[i]));
  const f = [0, 1, 2].map((a) => [0, 1, 2].map((x) => f0[9 * q + 3 * a + x]));
  const push = [0, 1, 2].map((x) => f[0][x] + f[1][x] + f[2][x]);
  const mom = d.map((p, a) => cross(p, f[a])).reduce((u, v) => u.map((x, i) => x + v[i]));
  for (let ax = 0; ax < 3; ax++) {
    // travel
    const h = 1e-4, e = [-1, 1].map((sg) => {
      const r = Float64Array.from(r0);
      for (let a = 0; a < 3; a++) r[9 * q + 3 * a + ax] += sg * h;
      put(r); return pass();
    });
    const slope = -(e[1] - e[0]) / (2 * h);
    // a turn about the box's axis ax through the centre
    const g = 1e-4, et = [-1, 1].map((sg) => {
      const r = Float64Array.from(r0), th = sg * g, k = [0, 0, 0]; k[ax] = 1;
      for (let a = 0; a < 3; a++) {
        const p = d[a], kx = cross(k, p), kk = k.map((x) => x * (k[0] * p[0] + k[1] * p[1] + k[2] * p[2]));
        const rot = p.map((x, i) => x * Math.cos(th) + kx[i] * Math.sin(th) + kk[i] * (1 - Math.cos(th)));
        for (let x = 0; x < 3; x++) r[9 * q + 3 * a + x] = c[x] + rot[x];
      }
      put(r); return pass();
    });
    const turn = -(et[1] - et[0]) / (2 * g);
    worst = Math.max(worst, Math.abs(slope - push[ax]), Math.abs(turn - mom[ax]));
    big = Math.max(big, Math.abs(push[ax]), Math.abs(mom[ax]));
    console.log(`molecule ${q} axis ${ax}: push ${push[ax].toFixed(6)} slope ${slope.toFixed(6)} | moment ${mom[ax].toFixed(6)} slope ${turn.toFixed(6)}`);
  }
}
put(r0); pass();
console.log('back by bits', X.m_e_pot() === e0, 'worst', worst.toExponential(2), 'of', big.toFixed(1), 'relative', (worst / big).toExponential(2));
