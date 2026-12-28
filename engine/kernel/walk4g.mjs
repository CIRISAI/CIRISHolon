// The places on which the electrons' lag is heard (briefs/LAG.md, part 6: FG5 and FG6): law 7's own walk of
// kernel_s5s.wasm, as press5v.mjs fills a box and as walk5s.mjs lays ice, with the places kept.
// usage: node walk4g.mjs liquid 0.88|0.96|1.00|1.04|1.07 [--ps n] [--settle ps]
//        node walk4g.mjs ice SIDE [--ps n] [--settle ps]
//   liquid: a filled box of 1,200 waters between a floor and a top, 22.9 A wide, at the rise of law 7's own place of
//   that name (s5s_runs/press/places5s.json): 4 ps at 500 K, --settle ps, 10, at a bath of 300 K, then --ps, 20.
//   ice: a column of 600 waters with free ends at the side SIDE, A: a tenth of a ps a K warmed, --settle ps at a bath
//   of 240 K, then --ps.
//   A frame is kept every 1 ps of the last span: 9 numbers a water, O H H, A, as 32-bit floats, in
//   s4g_runs/walk_<name>.f32. s4g_runs/walk_<name>.json holds the side, the count, the floor and the top, and a
//   frame's density (g/cm3: a liquid's over the middle half of the heights, an ice's by the rise of its cells),
//   energy (kJ/mol a molecule) and temperature. The places stand some 5 K under the bath (RUNS.md, choice 7).
// A box of 240 waters has no room between the floor and the top at this width: it is 13.7 A tall at 1 g/cm3 and the
// two heads take 20.
import { appendFileSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as G from './grow5s.mjs';
import * as K from './scripts5k.mjs';

const here = dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2), [kind, which] = argv;
const flag = (name, or) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : or);
const PS = Number(flag('--ps', 20)), SETTLE = Number(flag('--settle', 10)), out = join(here, 's4g_runs');
if (!['liquid', 'ice'].includes(kind) || which === undefined) {
  console.log('usage: node walk4g.mjs liquid 0.88|0.96|1.00|1.04|1.07 | ice SIDE [--ps n] [--settle ps]');
  process.exit(2);
}
mkdirSync(out, { recursive: true });
const ice = kind === 'ice', name = `${kind}_${which}`, kelvin = ice ? 240.0 : 300.0;
const mod = new WebAssembly.Module(readFileSync(join(here, 'kernel_s5s.wasm'))), m = G.start(mod, 7), { X } = m;
let cells, side, up;
if (ice) { cells = 5; side = Number(which); up = G.rise(side); } else {
  [cells, side, up] = JSON.parse(readFileSync(join(here, 's5s_runs/press/places5s.json'), 'utf8')).places[which];
}
G.column(m, cells, side, up);
const d = new DataView(m.u8.buffer), n = X.m_n();
const walls = [d.getFloat64(K.H.floor5, true), d.getFloat64(K.H.ceil5, true)];
if (ice) G.bathed(m, kelvin, 0.8, G.HOT); else { G.bathed(m, 500.0, 4.0); G.bathed(m, 350.0, 1.0, G.HOT); }
G.picked(m);
G.bathed(m, kelvin, SETTLE, m.clock);
const bin = join(out, `walk_${name}.f32`), frames = [];
writeFileSync(bin, '');
for (let q = 1; q <= PS; q++) {
  G.bathed(m, kelvin, 1.0, m.clock);
  const f = G.frameOf(m);
  appendFileSync(bin, Buffer.from(Float32Array.from(f.r).buffer));
  frames.push({ ps: q, rho: ice ? G.crystal(f, cells) : G.middle(f), e: X.m_e_pot() / n, t: X.m_temp() });
  writeFileSync(join(out, `walk_${name}.json`), `${JSON.stringify({ what: `law 7's ${kind}, ${which}: `
    + 'kernel_s5s.wasm\'s walk, a frame a ps', kind, n, cells, side, rise: up, walls, bath: kelvin, settle: SETTLE,
  frames })}\n`);
}
