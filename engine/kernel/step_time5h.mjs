// The beats' cost on step_time5f.mjs's nine scripts (briefs/CELLS.md, part 6, FH1).
//   node step_time5h.mjs [path/to/kernel_s5h.wasm] [--only name,name] [--to seconds] [--side n] [--unfolded] [--m n]
// Lays the cube at 27 a side (19,683 composites) and runs nine scripts for 150 s of the water on f_beats: the scenes
// rest9, wave9, freeze9, boil9, triple9, ice6_9, ice7_9 and sc9 with their start at 27 a side, each timed from the
// end of its settle; and thaw, freeze9's steps to 120 s and then its floor at 640 K, timed from 120 s to 270 s.
// The scripts, their aim's factor and the windows are step_time5f.mjs's. The kernel picks each beat's ticks and folds
// the box where it holds; an aim moves the medium by its factor to the power of the next beat's ticks.
// For each script: the beats, the sound's ticks, the host's seconds of processor a second of the water over the whole
// script and in every window of 10 s of the water, the time of a composite's tick, and the ledgers at the end. FH1's
// bar is 1.0 in every window.
// --only runs some of the nine; --to stops each at fewer seconds of the water, and --side lays the cube at another
// side from 3 to 27, both probes; --unfolded keeps the box whole, and --m holds every beat at n ticks.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SCRIPTS } from './scripts5f.mjs';
import { Run, cpu, fresh, head, open, scene } from './scripts5h.mjs';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2);
const opt = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : null);
const wasm = args.find((a, i) => a.endsWith('.wasm') && !(i > 0 && args[i - 1].startsWith('--'))) ?? join(here, 'kernel_s5h.wasm');
const TO = opt('--to') ? Number(opt('--to')) : 150.0, WIN = 10.0, SIDE = opt('--side') ? Number(opt('--side')) : 27, HELD = Number(opt('--m') ?? 0);
if (!(TO > 0)) throw new Error('--to seconds');
if (!(Number.isInteger(SIDE) && SIDE >= 3 && SIDE <= 27)) throw new Error('--side from 3 to 27');
const NAMES = ['rest9', 'wave9', 'freeze9', 'boil9', 'triple9', 'ice6_9', 'ice7_9', 'sc9', 'thaw'];
const only = opt('--only') ? opt('--only').split(',') : NAMES;
for (const n of only) if (!NAMES.includes(n)) throw new Error(`no script ${n}: ${NAMES.join(', ')}`);
// thaw is the freezing's steps to 120 s and its melting's floor alone
function steps(name) {
  if (name !== 'thaw') return scene(name, SIDE, TO);
  const f = SCRIPTS.freeze9, cut = f.findIndex((s) => s[0] === 'until' && s[1] === 120.0);
  return [...scene('freeze9', SIDE, 120.0), f[cut + 1], ['until', 120.0 + TO]];
}
const module = new WebAssembly.Module(readFileSync(wasm)), hex = (v) => `0x${BigInt.asUintN(64, v).toString(16).padStart(16, '0')}`;
let worst = 0, red = 0;
for (const name of only) {
  const m = fresh(module), { X } = m, from = name === 'thaw' ? 120.0 : 0.0, wins = [];
  let w0 = null;
  const each = () => { if (w0 !== null) while (wins.length * WIN < TO && X.f_time() >= from + Math.min(TO, WIN * (wins.length + 1))) { const now = cpu(); wins.push(now - w0); w0 = now; } };
  const run = new Run(m, steps(name), { held: HELD, folded: !args.includes('--unfolded'), each });
  run.go(from);
  // the steps that stand at `from` itself are laid before the clock starts: thaw's floor is one
  const k0 = head(m), t0 = w0 = cpu();
  run.go(from + TO);
  const host = cpu() - t0, k = head(m), water = X.f_time() - from, ticks = k.sticks - k0.sticks, beats = k.beats - k0.beats;
  const ratios = wins.map((s, i) => s / (Math.min(TO, WIN * (i + 1)) - (WIN * i))), top = Math.max(host / water, ...ratios), off = open(m);
  if (top > worst) worst = top;
  if (off.length) red = 1;
  console.log(`${name}: ${beats} beats, ${ticks} ticks in ${water.toFixed(3)} s of the water from ${from} s; host ${host.toFixed(2)} s of processor; ${(ticks / beats).toFixed(2)} ticks a beat; the box ${['whole', 'folded along x', 'folded along y', 'folded along x and y'][k.fold]}; off ${X.f_count(1)}, isoFail ${X.f_count(3)}, bad ${X.f_count(4)}; ${off[0] ?? 'the ledgers 0'}; digest ${hex(X.f_digest())}`);
  console.log(`cost name=${name} beats=${beats} ticks=${ticks} water_s=${water.toFixed(6)} host_s=${host.toFixed(3)} ratio=${(host / water).toFixed(4)} worst_window=${Math.max(...ratios).toFixed(4)} composite_ns=${((host * 1e9) / (ticks * (SIDE ** 3))).toFixed(2)} windows=${ratios.map((r) => r.toFixed(4)).join(',')}`);
}
console.log(`worst_ratio=${worst.toFixed(4)} side=${SIDE}`);
process.exit(red);
