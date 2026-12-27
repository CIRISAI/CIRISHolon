// Law 7's liquid held between two walls at a density, classical, its places kept every 0.5 ps.
//   node box.mjs RHO0 NAME SEED PS [REST [RECORD.bin OUT/]]   600 molecules, side 22.9 A, a bath at 300 K, the pass's clock (5 fs, every look whole)
// RECORD.bin is a newly formed record of law 7's numbers (form_rule.mjs, doubt.mjs): the walk is under it, and its frames go to the folder OUT.
// RHO0 is the density the walls would hold if the liquid filled them, g/cm3. SEED ps more at 500 K set the walks of one density apart.
// REST ps at 300 K stand before the first kept place, 8. A frame: the places, the middle half's density, the energy and its four
// parts, the bath's temperature and the places' own, and the walls' push, the mean of ten looks 0.05 ps apart.
// No piece is walked here. The frames are for the reader, read.py.
import { readFileSync, writeFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/tip/engine/kernel/', OUT = process.argv[8] ?? '/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/pieces/frames/';
const G = await import(`${K}grow5s.mjs`), S = await import(`${K}scripts5s.mjs`), { H } = await import(`${K}scripts5k.mjs`);
const rho0 = Number(process.argv[2]), name = process.argv[3], seed = Number(process.argv[4]), ps = Number(process.argv[5]), rest = Number(process.argv[6] ?? 8);
const side = 22.9, nz = 5, low = 0.33 * side, MPA = 1660.53906717;
const m = G.start(new WebAssembly.Module(readFileSync(`${K}kernel_s5s.wasm`)), 7), { X, d } = m;
if (process.argv[7]) { const rec = new Uint8Array(readFileSync(process.argv[7])); if (rec.length !== S.RECORD_BYTES) throw new Error(`${process.argv[7]} holds ${rec.length} bytes, and a record is ${S.RECORD_BYTES}`); m.u8.set(rec, S.SNUM5); G.lay(m, 7); }
G.column(m, nz, side, low);
const n = X.m_n(), tall = (n * 18.015) / 0.602214 / (side * side * rho0), mid = 0.5 * nz * low, open = (nz * low) + 6.0;
const cpu = () => { const q = process.cpuUsage(); return (q.user + q.system) / 1e6; }, { E } = G.unitsOf(m);
let at = [0, 0];
const walls = (h) => { at = [mid - (0.5 * h), mid + (0.5 * h)]; d.setFloat64(H.floor5, at[0], true); d.setFloat64(H.ceil5, at[1], true); };
// the wall's spring, kJ/mol/A^2: the row of kind 3 among the eight terms
let kw = NaN; for (let t = 0; t < 8; t++) if (d.getInt32(S.TERM5 + (64 * t), true) === 3) kw = d.getFloat64(S.TERM5 + (64 * t) + 16, true);
// the walls' push on the liquid, MPa: the springs' forces on the centres of mass past the floor and past the ceiling, each over the side's square
const push = () => { const r = G.frameOf(m).r; let lo = 0, hi = 0; for (let i = 0; i < n; i++) { const z = ((15.999 * r[(9 * i) + 2]) + (1.008 * (r[(9 * i) + 5] + r[(9 * i) + 8]))) / 18.015; if (z < at[0]) lo += at[0] - z; if (z > at[1]) hi += z - at[1]; } return [lo, hi].map((x) => (kw * x * MPA) / (side * side)); };
const PASS = { tau: 0.005, m: 1, j: 1 }; m.clock = PASS;
walls(open); for (let i = 1; i <= 80; i++) { G.bathed(m, 500.0, 0.05, PASS); walls(open + ((tall - open) * Math.min(1, i / 56))); }
if (seed > 0) G.bathed(m, 500.0, seed, PASS);
G.bathed(m, 350.0, 1.0, PASS); G.bathed(m, 300.0, rest, PASS);
const drawn = () => (X.m_temp() * (2.0 + ((X.m_e_test() - X.m_e_pot()) / X.m_e_kin()))) / 3.0;
const frames = [], mean = (k) => frames.reduce((s, f) => s + f[k], 0) / frames.length, file = `${OUT}box_${name}.json`;
for (let q = 0; q < 2 * ps; q++) {
  const p = [0, 0]; let own = 0, e = 0, rho = 0;
  for (let i = 0; i < 10; i++) { G.bathed(m, 300.0, 0.05, PASS); const w = push(); p[0] += w[0] / 10; p[1] += w[1] / 10; own += drawn() / 10; e += X.m_e_pot() / n / 10; rho += G.middle(G.frameOf(m)) / 10; }
  const f = G.frameOf(m);
  frames.push({ n, side: f.side, rho0, seed, walls: at, r: Array.from(f.r, (x) => Math.round(1e5 * x) / 1e5), rho: G.middle(f), rho10: rho, e: X.m_e_pot() / n, e10: e, t: X.m_temp(), own,
    parts: ['near', 'bend', 'far', 'charges'].map((w) => (S.word(m, w) * E) / n), push: p });
  if (q % 4 === 3 || q === (2 * ps) - 1) writeFileSync(file, JSON.stringify(frames));
}
console.log(`${name}: ${n} waters between walls ${tall.toFixed(2)} A apart (${rho0}), seed ${seed}; middle half ${mean('rho10').toFixed(4)} g/cm3, ${mean('e10').toFixed(3)} kJ/mol, bath's ${mean('t').toFixed(1)} K, `
  + `places at ${mean('own').toFixed(1)} K, walls push ${(frames.reduce((s, f) => s + f.push[0], 0) / frames.length).toFixed(1)} and ${(frames.reduce((s, f) => s + f.push[1], 0) / frames.length).toFixed(1)} MPa, wall spring ${kw}, ${frames.length} frames, ${cpu().toFixed(0)} s`);
