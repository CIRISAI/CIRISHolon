// frames of the spread walk, both sides of every draw: node qframes.mjs NAME KELVIN PS --side A [--ice] [--wasm FILE] [--from ps] [--gap ps] [--seed n] [--mode spread|classical] -> NAME.json { side, n, ice, frames: [{ r, rho }] }
import { readFileSync, writeFileSync } from 'node:fs';
const K = (process.env.K || process.cwd()) + '/';
const G = await import(K + 'grow5s.mjs'), U = await import(K + 'grow5u.mjs'), { readMaps } = await import(K + 'scripts5u.mjs'), S = await import(K + 'scripts5g.mjs'), argv = process.argv.slice(2), flag = (n, o) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : o);
const [name, T, PS] = [argv[0], Number(argv[1]), Number(argv[2])], ice = argv.includes('--ice'), mode = flag('--mode', 'spread'), cells = Number(flag('--count', 600)) / 120;
const mod = new WebAssembly.Module(readFileSync(flag('--wasm', K + 'kernel_s5g.wasm'))), mapFile = flag('--map', null), m = mapFile ? U.start(mod, 6, 0, readMaps(mapFile)) : G.start(mod, 7), { X } = m, width = Number(flag('--side', 22.2)), [side, up] = ice ? [width, G.rise(width)] : G.MELT;
G.column(m, cells, side, up);
const bathed = (t, time, { tau: step, m: beat, j }) => { S.need(X.o_beat(step, beat, j) === 0, 'o_beat', m); X.m_set_bath(1, t, G.TAU); X.k_hold(1); S.need(X.k_steps(beat * Math.max(1, Math.round(time / (beat * step)))) === 0, 'k_steps', m); };
if (ice) bathed(T, 1.0, G.HOT); else { bathed(500.0, 6, G.HOT); bathed(Math.min(T, 350.0), 1.0, G.HOT); }
S.need(X.o_beat(0.005, 1, 1) === 0, 'o_beat', m); X.m_set_bath(1, T, G.TAU); X.k_hold(1);
S.spread(m, { kind: 1, seed: Number(flag('--seed', 2001)), widths: 'own', kelvin: T, keep: 200, hold: 1, every: 20, mode: mode === 'spread' ? 1 : 2, bath: mode === 'spread' ? [10, 40] : [0, 0] });
const n = X.m_n(), base = X.g_base(), out = { side, n, ice, kelvin: T, mode, frames: [] }, from = Number(flag('--from', 10)), gap = Number(flag('--gap', 2.5)); let rhos = [];
for (let t = 0.25; t <= PS + 1e-9; t += 0.25) {
  S.need(X.k_steps(50) === 0, 'k_steps', m); const f = G.frameOf(m), rho = ice ? G.crystal(f, cells) : G.middle(f); if (t > from) rhos.push([rho, X.m_e_pot() / n]);
  if (t > from && Math.abs((t / gap) - Math.round(t / gap)) < 1e-6) for (const sg of (mode === 'spread' ? [1, -1] : [0])) {
    S.need(X.g_side(sg, 1) === n, 'g_side', m); out.frames.push({ rho, ps: t, sg, r: Array.from(new Float64Array(m.u8.slice(base + S.SIDE, base + S.SIDE + (72 * n)).buffer), (v) => Math.round(v * 1e6) / 1e6) });
  }
}
const mean = (c) => rhos.reduce((s, v) => s + v[c], 0) / rhos.length; out.rho = mean(0); out.e = mean(1);
writeFileSync(`${name}.json`, JSON.stringify(out)); console.log(name, `${T} K side ${side}: ${mean(0).toFixed(4)} g/cm3, ${mean(1).toFixed(3)} kJ/mol, ${out.frames.length} frames, widths`, [0, 1, 2, 3].map((k) => { let s = 0; for (let q = 0; q < n; q++) s += X.g_width(q, k) / n; return s.toFixed(4); }).join(' '));
