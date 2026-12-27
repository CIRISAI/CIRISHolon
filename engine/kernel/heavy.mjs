// Heavy water under law 7 (briefs/HEAVY.md): the lone water's ten states at a mass, and what build_heavy.sh needs
// of them.
// usage: node heavy.mjs lone [--mass 2] [--wasm FILE] [--runs DIR] [--out DIR]
//   The lone water of ARMS.md with its two light nuclei at --mass times hydrogen's. The module is S4d's with that
//   mass in its one global of it, build/kernel_s4d_heavy.wasm (build_heavy.sh builds it), and the solved places are
//   the lines of --runs, water_runs/heavy/s4d. A place that no line holds is solved here by kernel_s4b.wasm and
//   kernel_s4l.wasm and joins the lines: the places of a lone water are laid by its own widths, so a mass has its
//   own. It writes into --out, water_runs/heavy:
//     lone_puts.json  the arm and every v_put of the laying, in its order, by bits: the referee replays them
//     water.json      the ten levels, hartree, the matrices of x and of x squared of the two arms and the angle in
//                     the ten states, and the steps of the states' levels, 1/cm
//     rows4r.json     s4r_runs/rows4r.json with the levels and the matrices of this mass under `water`, and its
//                     rows4r.bin beside it, a copy. The step of the pulls stays the one their solves were moved by
//   With --mass 1 the module is kernel_s4d.wasm and the lines are s4d_runs: the levels and the matrices are then
//   those that s4r_runs/rows4r.json holds, by bits, and the gate reads that.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const me = fileURLToPath(import.meta.url), here = dirname(me);
export const XK = 0x5F282280, CM = 219474.6313705, HEAVY = join(here, 'water_runs', 'heavy');
const upTo = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export const bits = (x) => {
  const d = new DataView(new ArrayBuffer(8));
  d.setFloat64(0, x, true);
  return `0x${d.getBigUint64(0, true).toString(16).padStart(16, '0')}`;
};
const word = (i) => `0x${BigInt(i).toString(16).padStart(16, '0')}`;

// the lone water laid on a module of S4d's calls: its puts, its levels and its matrices
export async function loneOf(wasm, runs, file = null) {
  const [D, S4] = await Promise.all(['run4d', 'scripts4d'].map((n) => import(`./${n}.mjs`)));
  const book = D.opened({ runs, file }), V = S4.load(wasm), puts = [];
  const heard = { ...V, v_put: (kind, i, e) => { puts.push([kind, i, e]); return V.v_put(kind, i, e); } };
  D.lone(book, heard);
  const X = new DataView(V.memory.buffer), at = (q) => upTo(100, (i) => X.getFloat64(XK + (800 * q) + (8 * i), true));
  const levels = upTo(10, (j) => V.v_level(2, j));
  return { arm: [...book.arm], puts, levels, places: [0, 1, 2].map(at), squares: [3, 4, 5].map(at),
    step: [V.v_place(2, 198, 0), V.v_place(2, 200, 2)], solves: book.solves };
}

async function lone(run) {
  const light = run.mass === 1;
  const wasm = run.wasm ?? join(here, light ? 'kernel_s4d.wasm' : 'build/kernel_s4d_heavy.wasm');
  const runs = run.runs ?? (light ? join(here, 's4d_runs') : join(HEAVY, 's4d'));
  mkdirSync(run.out, { recursive: true });
  const w = await loneOf(wasm, runs, light ? null : 'lone_1of1.jsonl');
  const steps = w.levels.slice(1).map((x) => (x - w.levels[0]) * CM);
  console.log(`the lone water at ${run.mass} times hydrogen's mass, ${w.puts.length} places, ${w.solves} solved here`);
  console.log(`  its zero stands ${(w.levels[0] * CM).toFixed(1)} 1/cm over its rest; its steps `
    + `${steps.map((x) => x.toFixed(1)).join(', ')} 1/cm`);
  console.log(`  its own places are moved by ${w.step.map((x) => x.toFixed(6)).join(' bohr and ')} radians`);
  writeFileSync(join(run.out, 'lone_puts.json'), `${JSON.stringify({ mass: run.mass, arm: w.arm.map(bits),
    puts: w.puts.flatMap(([k, i, e]) => [word(k), word(i), bits(e)]) })}\n`);
  writeFileSync(join(run.out, 'water.json'), `${JSON.stringify({ mass: run.mass, levels: w.levels, steps,
    places: w.places, squares: w.squares, own_step: w.step })}\n`);
  const from = join(here, 's4r_runs', 'rows4r.json'), rows = JSON.parse(readFileSync(from, 'utf8'));
  const same = (a, b) => a.flat().every((x, i) => Object.is(x, b.flat()[i]));
  if (light) {
    const ok = same(w.levels, rows.water.levels) && same(w.places, rows.water.places)
      && same(w.squares, rows.water.squares) && same(w.step, rows.water.step);
    console.log(`  the levels, the matrices and the step are rows4r.json's by bits: ${ok ? 'yes' : 'NO'}`);
    if (!ok) process.exitCode = 1;
  }
  rows.water = { ...rows.water, levels: w.levels, places: w.places, squares: w.squares };
  writeFileSync(join(run.out, 'rows4r.json'), `${JSON.stringify(rows)}\n`);
  copyFileSync(join(here, 's4r_runs', 'rows4r.bin'), join(run.out, 'rows4r.bin'));
}

const VERBS = { lone };
async function main(args) {
  const after = (name, or) => { const k = args.indexOf(name); return k < 0 ? or : args.splice(k, 2)[1]; };
  const path = (name, or) => { const p = after(name, or); return p && resolve(p); };
  const run = { mass: Number(after('--mass', 2)), wasm: path('--wasm'), runs: path('--runs'),
    out: path('--out', HEAVY) };
  if (!(args[0] in VERBS)) { console.log(`usage: node heavy.mjs <${Object.keys(VERBS).join(' | ')}>`); process.exit(2); }
  await VERBS[args[0]](run);
}
if (process.argv[1] === me) main(process.argv.slice(2)).catch((e) => { console.log(`heavy: ${e.message ?? e}`); process.exit(1); });
