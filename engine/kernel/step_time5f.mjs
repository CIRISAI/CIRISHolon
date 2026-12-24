// The flow module's cost, timed for test F14 of S5f (briefs/FLOW.md B16).
//   node step_time5f.mjs [path/to/kernel_s5f.wasm] [--only name,name] [--to seconds] [--side n]
// Lays the cube at 27 a side (19,683 composites) and runs nine scripts for 150 s of the water: the scenes rest9,
// wave9, freeze9, boil9, triple9, ice6_9, ice7_9 and sc9 with their start at 27 a side, each timed from the end of
// its settle; and thaw, freeze9's steps to 120 s and then its floor at 640 K, timed from 120 s to 270 s. A scene's
// steps are scripts5f.mjs's own, stopped at 150 s; rest9's 2,000 ticks are run to 150 s as the others are.
// An aiming step moves the medium's pressure by its factor a tick, and a tick at 27 a side is a third of a tick at
// 9: the factor's part over 1 is taken 9/27 times, so the pressure moves as fast in the water's time as in the scene.
// For each script: the ticks, the host's seconds, the host's seconds a second of the water over the whole script
// and in every window of 10 s of the water, and the time of a composite's tick. F14 is green when no ratio is over 1.
// The host's seconds are the seconds of processor this process has used (process.cpuUsage, user and system): a
// host that pauses the process does not add to them. The wall clock's seconds are printed beside them.
// --only runs some of the nine; --to stops each at fewer seconds of the water (a probe: F14 reads 150); --side lays
// the cube at another side from 3 to 27 (a probe: F14 reads 27), the aim's factor and the pool's depth taken with it.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';
import { SCRIPTS, cube, run } from './scripts5f.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
const wasmPath = args.find((a, i) => a.endsWith('.wasm') && !(i > 0 && args[i - 1].startsWith('--'))) ?? join(here, 'kernel_s5f.wasm');
const TO = opt('--to') ? Number(opt('--to')) : 150.0, WIN = 10.0, SIDE = opt('--side') ? Number(opt('--side')) : 27;
if (!(TO > 0)) throw new Error('--to seconds');
if (!(Number.isInteger(SIDE) && SIDE >= 3 && SIDE <= 27)) throw new Error('--side from 3 to 27');
const NAMES = ['rest9', 'wave9', 'freeze9', 'boil9', 'triple9', 'ice6_9', 'ice7_9', 'sc9', 'thaw'];
const only = opt('--only') ? opt('--only').split(',') : NAMES;
for (const n of only) if (!NAMES.includes(n)) throw new Error(`no script ${n}: ${NAMES.join(', ')}`);
const START = [['box', ...cube(SIDE)], ['pool', 300.0, 0.5 * SIDE], ['settle', 300, 1700.0]];
// a scene's steps after its start, stopped at `to` seconds of the water
function stopped(steps, to) {
  const out = [];
  for (const st of steps) {
    if (st[0] === 'ticks') { out.push(['until', to, 0]); break; }
    if (st[0] === 'until') { out.push(['until', Math.min(st[1], to), 0]); if (st[1] >= to) break; }
    else if (st[0] === 'aim') out.push(['aim', st[1], 1.0 + (st[2] - 1.0) * (9.0 / SIDE)]);
    else out.push(st);
  }
  if (!out.length || out[out.length - 1][0] !== 'until' || out[out.length - 1][1] !== to) out.push(['until', to, 0]);
  return out;
}
function script(name) {
  if (name !== 'thaw') return { steps: [...START, ...stopped(SCRIPTS[name].slice(3), TO)], from: 0.0, mark: 'settle' };
  const f = SCRIPTS.freeze9.slice(3), cut = f.findIndex((st) => st[0] === 'until' && st[1] === 120.0);
  return { steps: [...START, ...f.slice(0, cut + 1), ['faces', '000010', 640.0], ['until', 120.0 + TO, 0]], from: 120.0, mark: 'until 120' };
}
const sheet = readFileSync(join(here, 'sheet5.bin'));
const module = new WebAssembly.Module(readFileSync(wasmPath));
const hex = (v) => '0x' + BigInt.asUintN(64, v).toString(16).padStart(16, '0');
const cpu = () => { const u = process.cpuUsage(); return (u.user + u.system) / 1000.0; };  // milliseconds of processor
let worst = 0;
for (const name of only) {
  const X = new WebAssembly.Instance(module, {}).exports;
  new Uint8Array(X.memory.buffer).set(sheet, X.p_base());
  if (X.p_boot(sheet.length) !== 31098) throw new Error('the sheet does not boot');
  const { steps, from, mark } = script(name);
  const wins = [];
  let t0 = null, w0 = 0, wall0 = 0, n0 = 0n, marked = false;
  const rec = (label) => { if (!marked && label === mark) { marked = true; n0 = X.f_count(0); t0 = w0 = cpu(); wall0 = performance.now(); } };
  const each = () => {
    if (!marked) return;
    const t = X.f_time();
    while (wins.length * WIN < TO && t >= from + Math.min(TO, WIN * (wins.length + 1))) { const now = cpu(); wins.push((now - w0) / 1000.0); w0 = now; }
  };
  run(X, steps, rec, each);
  const host = (cpu() - t0) / 1000.0, wall = (performance.now() - wall0) / 1000.0, ticks = Number(X.f_count(0) - n0), water = X.f_time() - from;
  const ratios = wins.map((s, i) => s / (Math.min(TO, WIN * (i + 1)) - WIN * i));
  const top = Math.max(host / water, ...ratios);
  if (top > worst) worst = top;
  console.log(`${name}: ${ticks} ticks in ${water.toFixed(3)} s of the water from ${from} s; host ${host.toFixed(2)} s of processor (${wall.toFixed(2)} s by the wall clock); off ${X.f_count(1)}, isoFail ${X.f_count(3)}, bad ${X.f_count(4)}; digest ${hex(X.f_digest())}`);
  console.log(`cost name=${name} ticks=${ticks} water_s=${water.toFixed(6)} host_s=${host.toFixed(3)} ratio=${(host / water).toFixed(4)} worst_window=${Math.max(...ratios).toFixed(4)} composite_ns=${((host * 1e9) / (ticks * SIDE ** 3)).toFixed(2)} windows=${ratios.map((r) => r.toFixed(3)).join(',')}`);
}
console.log(`worst_ratio=${worst.toFixed(4)} side=${SIDE}`);
