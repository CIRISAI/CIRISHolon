// On trial: the heat of each motion's speeds in a short walk, read four ways. node heat_try.mjs KERNEL_DIR MODULE [steps] [fs] [bath]
import { readFileSync } from 'node:fs';
const [K, wasm, STEPS = '400', FS = '5', BATH = '300'] = process.argv.slice(2);
const S = await import(`${K}/scripts5c.mjs`), G7 = await import(`${K}/grow5s.mjs`);
const mod = new WebAssembly.Module(readFileSync(wasm)), tau = Number(FS) / 1000, nsteps = Number(STEPS), bath = Number(BATH);
const m = G7.start(mod, 7), { X } = m; G7.column(m, 2, ...G7.MELT);
G7.bathed(m, 500.0, 0.6, G7.HOT); G7.bathed(m, 300.0, 0.4, { tau: 0.005, m: 1, j: 1 }); G7.bathed(m, bath, 1.0, { tau, m: 1, j: 1 });
const n = X.m_n(), w = [0, 1, 2].map((s) => m.d.getFloat64(S.MOLTYPE5 + 32 + (8 * s), true)), M = w[0] + w[1] + w[2], KB = 0.0083144626, ACCEL = 100.0;
const nine = (at, q) => [0, 1, 2].map((s) => [0, 1, 2].map((c) => m.d.getFloat64(at + (72 * q) + (24 * s) + (8 * c), true)));
const add = (a, b) => a.map((x, i) => x + b[i]), less = (a, b) => a.map((x, i) => x - b[i]), times = (a, k) => a.map((x) => x * k);
const dot = (a, b) => (a[0] * b[0]) + (a[1] * b[1]) + (a[2] * b[2]), over = (a, b) => [(a[1] * b[2]) - (a[2] * b[1]), (a[2] * b[0]) - (a[0] * b[2]), (a[0] * b[1]) - (a[1] * b[0])];
const unit = (a) => times(a, 1 / Math.sqrt(dot(a, a)));
const BLOCK = Number(process.argv[7] ?? 100); let last = { sites: 0, trav: 0, rot: [0, 0, 0], cnt: 0 };
let sites = 0, trav = 0, rot = [0, 0, 0], inner = 0, Tsum = 0, cnt = 0, bond = 0, prevR = null, chord = 0, chordN = 0;
for (let k = 0; k < nsteps; k++) {
  if (X.k_steps(1) !== 0) throw new Error('k_steps');
  Tsum += X.m_temp();
  const R = [];
  for (let q = 0; q < n; q++) {
    const r = nine(S.R5, q), v = nine(S.V5, q); R.push(r);
    const c = times(r.map((p, s) => times(p, w[s])).reduce(add), 1 / M), d = r.map((p) => less(p, c));
    const x = unit(less(r[1], r[2])), z = unit(less(add(r[1], r[2]), times(r[0], 2))), e = [x, over(z, x), z];
    const I = e.map((a) => d.reduce((s, p, i) => s + (w[i] * (dot(p, p) - (dot(p, a) ** 2))), 0));
    const V = times(v.map((p, s) => times(p, w[s])).reduce(add), 1 / M), L = d.map((p, s) => times(over(p, less(v[s], V)), w[s])).reduce(add);
    sites += v.reduce((s, p, i) => s + (w[i] * dot(p, p)), 0); trav += M * dot(V, V);
    e.forEach((a, i) => { rot[i] += (dot(L, a) ** 2) / I[i]; });
    // the speeds of the sites less the centre's, less the rigid turning's: what is left is no rigid motion
    const om = e.map((a, i) => times(a, dot(L, a) / I[i])).reduce(add);
    inner += v.reduce((s, p, i) => { const u = less(less(p, V), over(om, d[i])); return s + (w[i] * dot(u, u)); }, 0);
    bond += Math.abs(Math.sqrt(dot(less(r[1], r[0]), less(r[1], r[0]))) - 0.9572) ;
    if (prevR) { const dr = less(r[1], prevR[q][1]); chord += dot(less(times(dr, 1 / tau), v[1]), less(times(dr, 1 / tau), v[1])) / dot(v[1], v[1]); chordN++; }
    cnt++;
  }
  prevR = R;
  if ((k + 1) % BLOCK === 0) {
    const d = { sites: sites - last.sites, trav: trav - last.trav, rot: rot.map((x, i) => x - last.rot[i]), cnt: cnt - last.cnt };
    const Tb = (x, dof) => x / (d.cnt * dof * KB * ACCEL);
    console.log(`  steps ${k + 2 - BLOCK} to ${k + 1}: the sites ${Tb(d.sites, 6).toFixed(1)} K, travel ${Tb(d.trav, 3).toFixed(1)} K, the turnings ${d.rot.map((x) => Tb(x, 1).toFixed(1)).join(', ')} K`);
    last = { sites, trav, rot: [...rot], cnt };
  }
}
const T = (x, dof) => x / (cnt * dof * KB * ACCEL) ;
console.log(`${n} waters, ${nsteps} steps of ${FS} fs under a bath of ${bath} K: m_temp ${(Tsum / nsteps).toFixed(2)} K`);
console.log(`  the sites' speeds over 6 a water ${T(sites, 6).toFixed(2)} K; travel ${T(trav, 3).toFixed(2)} K; the turnings by the take's own form ${rot.map((x) => T(x, 1).toFixed(2)).join(', ')} K; what is no rigid motion, over 6 ${T(inner, 6).toFixed(3)} K`);
console.log(`  the sum of travel, turnings and the rest over 6: ${((3 * T(trav, 3) + rot.reduce((s, x) => s + T(x, 1), 0)) / 6 + T(inner, 6)).toFixed(2)} K; a speed against the places' change over the step: ${(chord / Math.max(1, chordN)).toExponential(2)} of its square; the O-H arm off 0.9572 by ${(bond / cnt).toExponential(2)} A`);
