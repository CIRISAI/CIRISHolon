// A bath with noise on the kernel's spread walk, by the host: after each step of the kernel with no bath, every
// molecule's travel and three turnings are damped and gain noise at their baths' temperatures, and the places are
// carried by half the change. The published ice, 600 molecules, 240 K.
// usage: node t24.mjs NAME SIDE PS [tau fs] [gamma] [gammaR] [hold ps] [cells] [mode spread|plain]
import { readFileSync, writeFileSync, appendFileSync } from 'node:fs';
const S0 = '/tmp/claude-0/s/584917408965/scratchpad/', K = `${S0}wt/b_kept/engine/kernel/`, OUT = `${S0}tmp/gap/build/kept/try/noise/`;
const [G, U, S, SU] = await Promise.all(['grow5s.mjs', 'grow5u.mjs', 'scripts5g.mjs', 'scripts5u.mjs'].map((f) => import(K + f)));
const [name, side_, ps_, tau_ = '5', g_ = '5', gr_ = '10', hold_ = '1', cells_ = '5', mode = 'spread'] = process.argv.slice(2);
const L = Number(side_), PS = Number(ps_), tau = Number(tau_) / 1000, gamma = Number(g_), gammaR = Number(gr_), HOLD = Number(hold_), cells = Number(cells_);
const mod = new WebAssembly.Module(readFileSync(K + 'kernel_s5g.wasm')), map = SU.readMaps(K + 'map5g.json');
const W = [0.000908, 0.02083, 0.00776, 0.01161], T = 240, KB = 0.0083144626, ACCEL = 100.0, LAYERS = 6, MS = [16, 1, 1];
const m = U.start(mod, 6, 0, map), { X } = m;
G.column(m, cells, L, G.rise(L));
const n = X.m_n();
const bathed = (t, time, { tau: step, m: beat, j }) => { S.need(X.o_beat(step, beat, j) === 0, 'o_beat', m); X.m_set_bath(1, t, G.TAU); X.k_hold(1); S.need(X.k_steps(beat * Math.max(1, Math.round(time / (beat * step)))) === 0, 'k_steps', m); };
bathed(T, 2.0, G.HOT);
S.need(X.o_beat(tau, 1, 1) === 0, 'o_beat', m);
X.m_set_bath(0, T, G.TAU); X.k_hold(1);
if (mode === 'spread') S.spread(m, { kind: 1, seed: 1001, widths: W, kelvin: T, hold: 0, every: 0, mode: 1 });
const I = mode === 'spread' ? [19, 20, 21].map((k) => X.g_read(k)) : [0.6102399999999999, 1.7561842105263158, 1.1459442105263157];
// the host's own noise
let s0 = 0x9E3779B1, s1 = 0x7F4A7C15, s2 = 0x12345678, s3 = 0x9ABCDEF1;
const next = () => { const t = (s1 << 9) >>> 0; let r = Math.imul(s1, 5) >>> 0; r = Math.imul(((r << 7) | (r >>> 25)) >>> 0, 9) >>> 0; s2 = (s2 ^ s0) >>> 0; s3 = (s3 ^ s1) >>> 0; s1 = (s1 ^ s2) >>> 0; s0 = (s0 ^ s3) >>> 0; s2 = (s2 ^ t) >>> 0; s3 = ((s3 << 11) | (s3 >>> 21)) >>> 0; return r; };
const nor = () => { const w = next() % 6; return w === 0 ? -Math.sqrt(3) : (w === 1 ? Math.sqrt(3) : 0); };
let keep = null; const nor0 = () => { if (keep !== null) { const k = keep; keep = null; return k; } const u = (next() + 0.5) / 4294967296, v = (next() + 0.5) / 4294967296, r = Math.sqrt(-2 * Math.log(u)); keep = r * Math.sin(2 * Math.PI * v); return r * Math.cos(2 * Math.PI * v); };
const Tb = [T, T, T, T], e0 = Math.exp(-gamma * tau), eR = Math.exp(-gammaR * tau);
const lay = Array.from({ length: LAYERS }, () => [0, 0]);
const bath = (track) => {
  const r = new Float64Array(m.u8.buffer, S.R5, 9 * n), v = new Float64Array(m.u8.buffer, S.V5, 9 * n);
  const before = [0, 0, 0, 0], after = [0, 0, 0, 0];
  const sg = [Math.sqrt((1 - e0 * e0) * KB * Math.max(0, Tb[0]) * ACCEL / 18), ...I.map((x, k) => Math.sqrt((1 - eR * eR) * KB * Math.max(0, Tb[1 + k]) * ACCEL / x))];
  let order = null;
  if (track) { order = new Int32Array(n); Array.from({ length: n }, (_, i) => i).sort((a, b) => r[9 * a + 2] - r[9 * b + 2]).forEach((i, rank) => { order[i] = Math.min(LAYERS - 1, Math.floor(rank * LAYERS / n)); }); }
  for (let i = 0; i < n; i++) {
    const q = 9 * i;
    const c = [0, 1, 2].map((k) => (16 * r[q + k] + r[q + 3 + k] + r[q + 6 + k]) / 18), V = [0, 1, 2].map((k) => (16 * v[q + k] + v[q + 3 + k] + v[q + 6 + k]) / 18);
    let ex = [0, 1, 2].map((k) => r[q + 3 + k] - r[q + 6 + k]), ez = [0, 1, 2].map((k) => 0.5 * (r[q + 3 + k] + r[q + 6 + k]) - r[q + k]);
    const nx = Math.hypot(...ex), nz = Math.hypot(...ez); ex = ex.map((x) => x / nx); ez = ez.map((x) => x / nz);
    const ey = [ez[1] * ex[2] - ez[2] * ex[1], ez[2] * ex[0] - ez[0] * ex[2], ez[0] * ex[1] - ez[1] * ex[0]], E = [ex, ey, ez];
    const d = [0, 1, 2].map((a) => [0, 1, 2].map((k) => r[q + 3 * a + k] - c[k]));
    const Lv = [0, 0, 0];
    for (let a = 0; a < 3; a++) { const w = [0, 1, 2].map((k) => v[q + 3 * a + k] - V[k]); Lv[0] += MS[a] * (d[a][1] * w[2] - d[a][2] * w[1]); Lv[1] += MS[a] * (d[a][2] * w[0] - d[a][0] * w[2]); Lv[2] += MS[a] * (d[a][0] * w[1] - d[a][1] * w[0]); }
    const om = E.map((e, k) => (Lv[0] * e[0] + Lv[1] * e[1] + Lv[2] * e[2]) / I[k]);
    const V2 = V.map((x) => e0 * x + sg[0] * nor()), om2 = om.map((x, k) => eR * x + sg[1 + k] * nor());
    before[0] += V[0] ** 2 + V[1] ** 2 + V[2] ** 2; after[0] += V2[0] ** 2 + V2[1] ** 2 + V2[2] ** 2;
    for (let k = 0; k < 3; k++) { before[1 + k] += om[k] ** 2; after[1 + k] += om2[k] ** 2; }
    const al = [0, 1, 2].map((x) => E[0][x] * (om2[0] - om[0]) + E[1][x] * (om2[1] - om[1]) + E[2][x] * (om2[2] - om[2]));
    for (let a = 0; a < 3; a++) {
      const t = [al[1] * d[a][2] - al[2] * d[a][1], al[2] * d[a][0] - al[0] * d[a][2], al[0] * d[a][1] - al[1] * d[a][0]];
      for (let k = 0; k < 3; k++) { const dv = (V2[k] - V[k]) + t[k]; v[q + 3 * a + k] += dv; }
    }
    if (track) { const h = (18 * (V[0] ** 2 + V[1] ** 2 + V[2] ** 2 + V2[0] ** 2 + V2[1] ** 2 + V2[2] ** 2) / 2 + [0, 1, 2].reduce((s, k) => s + I[k] * (om[k] ** 2 + om2[k] ** 2) / 2, 0)) / (6 * KB * ACCEL); lay[order[i]][0] += h; lay[order[i]][1] += 1; }
  }
  const now = [0, 1, 2, 3].map((k) => 0.5 * (1 + (k ? eR : e0)) * before[k] * (k ? I[k - 1] / n : 18 / (3 * n)) / (KB * ACCEL));
  if (HOLD > 0) for (let k = 0; k < 4; k++) Tb[k] += (tau / HOLD) * (T - now[k]);
  return now;
};
const file = `${OUT}${name}.txt`, every = 2.5, chunk = Math.round(0.05 / tau), cpu = () => process.cpuUsage().user / 1e6;
writeFileSync(file, `${n} waters, the published ice, ${mode}, ${T} K, side ${L}, ${(1000 * tau).toFixed(1)} fs, the host's plain exchange of three values ${gamma} and ${gammaR} a ps held over ${HOLD} ps, ${cells} cells\n`);
for (let b = 1; b <= Math.round(PS / every); b++) {
  let rho = 0, e = 0, k = 0; const hs = [0, 0, 0, 0]; let hk = 0; lay.forEach((x) => { x[0] = 0; x[1] = 0; });
  for (let i = 1; i <= Math.round(every / tau); i++) {
    S.need(X.k_steps(1) === 0, 'k_steps', m);
    const now = bath(i % chunk === 0); now.forEach((x, c) => { hs[c] += x; }); hk++;
    if (i % chunk === 0) { rho += G.crystal(G.frameOf(m), cells); e += X.m_e_pot() / n; k++; }
  }
  appendFileSync(file, `${(b * every).toFixed(1).padStart(6)} ps  ${(rho / k).toFixed(4)} g/cm3  ${(e / k).toFixed(3)} kJ/mol  heats ${hs.map((x) => (x / hk).toFixed(1)).join(' ')} K  baths ${Tb.map((x) => x.toFixed(0)).join(' ')} K  layers ${lay.map((x) => (x[0] / x[1]).toFixed(0)).join(' ')}  ${cpu().toFixed(0)} s\n`);
}
appendFileSync(file, 'ended\n');
