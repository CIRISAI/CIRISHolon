// The cost of the joined law's step and of its two fits, timed for the gate's cost line and for FJ1
// (briefs/JOINED.md, part 6).
// usage: node step_time5j.mjs [kernel_s5j.wasm]          five processes, one after another, and their medians
//        node step_time5j.mjs [kernel_s5j.wasm] --one    one process and its line
//        node step_time5j.mjs [kernel_s5j.wasm] --picks  the same at the clocks that o_pick sets each law
//        --map path    the maps of that file in place of the module's own
// A column of 1,200 molecules at side 22.0 angstrom (rise 7.62) is held in place by the bath at 1 K with tau = DT, as
// step_time5z.mjs holds it: under law 4 and law 5 on this module, and under law 5 with the far pull left out. Each
// takes ten steps unread, then forty in turns of ten. Then y_fit and z_fit run six times over the module's own maps
// on an instance of its own, the first unread.
// The seconds are the seconds of processor this process has used (process.cpuUsage, user and system): a host that
// pauses the process does not add to them.
// --picks reads each law's clocks first: 1,200 molecules, 0.5 ps at 500 K, 1 at 300 K and 0.25 free, 400 looks 1.25
// fs apart, and o_pick. The five processes then time whole beats of both laws on the cold column at clocks of one and
// at their picks, and a line gives the seconds of processor of a picosecond.
// A process prints one line, `cost` and then: law4_ms and law5_ms, a step of this module under each law; far_ms, what
// the far pull and its sheets take of law 5's step; law5_over_law4; pairs and near, what law 5's pass keeps for the
// third water; pairs_ms and thirds_ms, the medians of the read calls of the two fits.
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from './cross5x.mjs';
import * as G from './grow5j.mjs';
import * as L from './law5l.mjs';
import * as O from './look5o.mjs';
import * as S from './scripts5j.mjs';

const me = fileURLToPath(import.meta.url), here = dirname(me);
const median = (v) => [...v].sort((a, b) => a - b)[v.length >> 1];

// the medians of five processes, one after another, by the words of their lines
export function costs(wasm, map) {
  const read = Array.from({ length: 5 }, () => {
    const l = spawnSync(process.execPath, [me, wasm, '--one', ...(map ? ['--map', map] : [])], { encoding: 'utf8' });
    L.need(l.status === 0, `step_time5j.mjs: ${String(l.stderr).trim().split('\n').pop()}`);
    return Object.fromEntries([...l.stdout.matchAll(/ (\w+)=([0-9.]+)/g)].map((x) => [x[1], Number(x[2])]));
  });
  return Object.fromEntries(Object.keys(read[0]).map((k) => [k, median(read.map((r) => r[k]))]));
}
export const costLine = (c) => `a step of 1,200 molecules under law 5 ${c.law5_ms.toFixed(1)} ms, `
  + `${c.law5_over_law4.toFixed(2)} of law 4's ${c.law4_ms.toFixed(1)} ms, ${c.far_ms.toFixed(1)} ms of it the far `
  + `pull's; the third water over ${c.pairs} pairs, ${c.near} with a contact; y_fit ${c.pairs_ms.toFixed(0)} ms, `
  + `z_fit ${c.thirds_ms.toFixed(0)} ms; the medians of five processes`;

function one(wasm, map) {
  const mod = new WebAssembly.Module(readFileSync(wasm)), n = 10;
  const cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1000; };
  const timed = (f) => { const t0 = cpu(); f(); return cpu() - t0; };
  const maps = map ? S.readMaps(map) : null;
  const held = [G.start(mod, 4), G.start(mod, 5, 0, maps), G.start(mod, 5, S.OFF.far, maps)];
  for (const [i, m] of held.entries()) {
    L.need(m.X.k_column(10, 22.0, 7.62, 30.0, C.ice(m)) === 1, `k_column refused, code ${m.X.k_why()}`);
    m.X.m_set_bath(1, 1.0, L.bankRecord(m.d, i ? 5 : 4).dt);
    m.X.m_advance(n);
  }
  const ms = [0, 0, 0];
  for (let t = 0; t < 4; t++) held.forEach((m, i) => { ms[i] += timed(() => m.X.m_advance(n)) / (4 * n); });
  const own = G.opened(mod, maps), kept = held[1].X.z_kept;
  const count = ['pairs', 'thirds'].map((w) => S.rowsLaid(own, w));
  const fits = [(m) => m.X.y_fit(count[0], S.mapHash(m, 'pairs', count[0])),
    (m) => m.X.z_fit(count[1], S.mapHash(m, 'thirds', count[1]))]
    .map((f) => median(Array.from({ length: 6 }, () => timed(() => f(own))).slice(1)));
  const words = { law4_ms: ms[0], law5_ms: ms[1], far_ms: Math.max(0.0, ms[1] - ms[2]), law5_over_law4: ms[1] / ms[0],
    pairs_ms: fits[0], thirds_ms: fits[1] };
  console.log(`cost ${Object.entries(words).map(([k, x]) => `${k}=${x.toFixed(4)}`).join(' ')} pairs=${kept(0)} `
    + `near=${kept(1)}`);
}
// the clocks that o_pick sets a law on a liquid of this module
function pickOf(mod, k, maps) {
  const m = G.start(mod, k, 0, maps), { X } = m, { dt } = L.bankRecord(m.d, k);
  X.k_column(10, ...G.MELT, 30.0, C.ice(m));
  O.bathed(m, 500.0, 0.5); O.bathed(m, 300.0, 1.0); O.free(m); X.m_advance(Math.round(0.25 / dt));
  O.looked(m, 400);
  O.need(m, X.o_pick() >= 0, 'o_pick');
  return O.picked(m);
}
// a picosecond's seconds of processor on the cold column, law 4 and law 5 in turn at the clocks named: [k, tau, m, j]
function beats(wasm, map, clocks) {
  const mod = new WebAssembly.Module(readFileSync(wasm)), maps = map ? S.readMaps(map) : null, held = {};
  const cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1e6; }, TURN = 0.04;
  for (const k of [4, 5]) {
    held[k] = G.start(mod, k, 0, maps);
    L.need(held[k].X.k_column(10, 22.0, 7.62, 30.0, C.ice(held[k])) === 1, 'k_column refused');
  }
  const v = clocks.map(() => []);
  for (let t = 0; t < 6; t++) clocks.forEach(([k, tau, n, j], i) => {
    const m = held[k], count = Math.round(TURN / (n * tau));
    m.X.m_set_bath(1, 1.0, tau);
    O.need(m, m.X.o_beat(tau, n, j) >= 0, 'o_beat');
    const t0 = cpu();
    m.X.o_beats(count);
    if (t) v[i].push((cpu() - t0) / (count * n * tau));   // the first turn is unread
  });
  console.log(JSON.stringify(v.map(median)));
}
function picks(wasm, map) {
  const mod = new WebAssembly.Module(readFileSync(wasm)), maps = map ? S.readMaps(map) : null;
  const at = [4, 5].map((k) => pickOf(mod, k, maps)), m = G.start(mod, 5, 0, maps);
  const clocks = [4, 5].flatMap((k, i) => [[k, L.bankRecord(m.d, k).dt, 1, 1], [k, at[i].tau, at[i].m, at[i].j]]);
  const read = Array.from({ length: 5 }, () => {
    const all = [me, wasm, '--beats', JSON.stringify(clocks), ...(map ? ['--map', map] : [])];
    const l = spawnSync(process.execPath, all, { encoding: 'utf8' });
    L.need(l.status === 0, `step_time5j.mjs: ${String(l.stderr).trim().split('\n').pop()}`);
    return JSON.parse(l.stdout);
  });
  const [a, b, c, d] = clocks.map((_, i) => median(read.map((x) => x[i])));
  at.forEach((p, i) => console.log(`o_pick under law ${4 + i}, 1,200 molecules at 300 K: ${O.clockText(p)}`));
  console.log(`a picosecond of 1,200 molecules, seconds of processor, the medians of five processes: clocks of one, `
    + `law 4 ${a.toFixed(2)}, law 5 ${c.toFixed(2)}, ${(c / a).toFixed(2)} of it; at o_pick's, law 4 `
    + `${b.toFixed(2)}, law 5 ${d.toFixed(2)}, ${(d / b).toFixed(2)} of it`);
}
if (process.argv[1] === me) {
  const args = process.argv.slice(2);
  const at = args.indexOf('--map'), map = at < 0 ? null : resolve(args.splice(at, 2)[1]);
  const wasm = resolve(args.find((a) => !a.startsWith('--')) ?? join(here, 'kernel_s5j.wasm'));
  if (args.includes('--one')) one(wasm, map);
  else if (args.includes('--beats')) beats(wasm, map, JSON.parse(args[args.indexOf('--beats') + 1]));
  else if (args.includes('--picks')) picks(wasm, map);
  else console.log(costLine(costs(wasm, map)));
}
