// The places that the arms' line reads (water_runs/notes/ARMS.md, tasks 1 and 2): one slab of law 7 walked in a
// bath, classical, with a whole frame kept every --every ps past --from ps.
// usage: node places6.mjs NAME KELVIN PS HOT [--ice] [--side A] [--count n] [--every ps] [--from ps] [--out DIR]
//   NAME.json holds { kelvin, side, n, frames: [{ ps, rho, e, r }] }: r in angstrom, O H H a molecule, the side of
//   the slab's two periodic directions in angstrom, the energy in kJ/mol a molecule. The walk is walk5s.mjs's own:
//   HOT ps at 500 K and PS at KELVIN on law 7's clock, a whole look at each step; --ice lays the crystal at --side.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as G from '../../grow5s.mjs';

const here = dirname(fileURLToPath(import.meta.url)), kernel = join(here, '..', '..'), argv = process.argv.slice(2);
const flag = (name, or) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : or);
const [name, kelvin, ps, hot] = [argv[0], ...argv.slice(1, 4).map(Number)], out = flag('--out', join(here, 'runs'));
const ice = argv.includes('--ice'), every = Number(flag('--every', 2.5)), from = Number(flag('--from', 20));
mkdirSync(out, { recursive: true });
const mod = new WebAssembly.Module(readFileSync(join(kernel, 'kernel_s5s.wasm'))), m = G.start(mod, 7);
const cells = Math.round(Number(flag('--count', 600)) / 120), width = Number(flag('--side', 21.9));
const [side, up] = ice ? [width, G.rise(width)] : G.MELT, { X } = m;
G.column(m, cells, side, up);
if (ice) G.bathed(m, kelvin, 0.2 * hot, G.HOT);
else { G.bathed(m, 500.0, hot); G.bathed(m, Math.min(kelvin, 350.0), 1.0, G.HOT); }
G.picked(m).clock.m = 1;
const n = X.m_n(), frames = [], file = join(out, `${name}.json`);
for (let q = 1; q <= Math.round(ps / every); q++) {
  G.bathed(m, kelvin, every, m.clock);
  const f = G.frameOf(m), rho = ice ? G.crystal(f, cells) : G.middle(f), e = X.m_e_pot() / n;
  console.log(`${name} ${(q * every).toFixed(1)} ps  ${rho.toFixed(4)} g/cm3  ${e.toFixed(3)} kJ/mol  `
    + `${X.m_temp().toFixed(1)} K`);
  if (q * every > from) frames.push({ ps: q * every, rho, e, r: Array.from(f.r) });
  writeFileSync(file, `${JSON.stringify({ kelvin, side: f.side, n, ice, frames })}\n`);
}
