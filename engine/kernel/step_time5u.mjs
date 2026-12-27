// The cost of the whole's law, timed for the gate's cost line and for FU1 (briefs/WHOLE.md, part 6).
// usage: node step_time5u.mjs [kernel_s5u.wasm]          five processes, one after another, and their medians
//        node step_time5u.mjs [kernel_s5u.wasm] --one    one process and its line
//        --map path     the maps of that file in place of the module's own
//        --clock t,m,j  law 6's clock, the step in fs, in the place of the one that o_pick sets
// The clocks are read first: 1,200 molecules of a law, 0.5 ps at 500 K, 1 at 300 K and 0.25 free, 400 looks 1.25 fs
// apart, and o_pick. Then a process holds a column of 1,200 molecules at side 22.0 angstrom (rise 7.62) in place by
// the bath at 1 K, under law 5 and under law 6, each at its own pick, and times whole beats of the two in turn, six
// turns of 0.04 ps, the first unread. It times a whole look of law 6 and a near one, and u_fit six times over the
// maps, the first unread.
// The seconds are the seconds of processor that this process has used (process.cpuUsage, user and system): a host
// that pauses the process does not add to them.
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from './cross5x.mjs';
import * as G from './grow5u.mjs';
import * as L from './law5l.mjs';
import * as O from './look5o.mjs';
import * as S from './scripts5u.mjs';

const me = fileURLToPath(import.meta.url), here = dirname(me);
const median = (v) => [...v].sort((a, b) => a - b)[v.length >> 1];
const cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1e6; };
const compiled = (wasm) => new WebAssembly.Module(readFileSync(wasm));
// the bar of FU1, seconds of processor for a picosecond of 1,200 molecules under law 6
export const BAR = 7.0;

// the clock that o_pick sets law k on a liquid of this module: { tau, m, j, beat, ... }
export function pickOf(mod, k, maps, count = 1200) {
  const m = G.start(mod, k, 0, maps), { X } = m, { dt } = L.bankRecord(m.d, k);
  L.need(X.k_column(count / 120, ...G.MELT, 30.0, C.ice(m)) === 1, `k_column refused, code ${X.k_why()}`);
  const clock = k === 6 ? G.CLOCK : { tau: dt, m: 1, j: 1 };
  G.bathed(m, 500.0, 0.5, k === 6 ? G.HOT : clock); G.bathed(m, 300.0, 1.0, clock); O.free(m);
  X.o_beats(Math.round(0.25 / (clock.m * clock.tau)));
  O.looked(m, 400);
  O.need(m, X.o_pick() >= 0, 'o_pick');
  return O.picked(m);
}
function one(wasm, map, clocks) {
  const mod = compiled(wasm), maps = map ? S.readMaps(map) : null, v = clocks.map(() => []), TURN = 0.04;
  const held = clocks.map(([k, tau]) => {
    const m = G.start(mod, k, 0, maps);
    L.need(m.X.k_column(10, 22.0, 7.62, 30.0, C.ice(m)) === 1, `k_column refused, code ${m.X.k_why()}`);
    m.X.m_set_bath(1, 1.0, tau);
    return m;
  });
  for (let t = 0; t < 6; t++) clocks.forEach(([, tau, n, j], i) => {
    const { X } = held[i], count = Math.max(1, Math.round(TURN / (n * tau)));
    O.need(held[i], X.o_beat(tau, n, j) === 0, 'o_beat');
    const t0 = cpu();
    X.o_beats(count);
    if (t) v[i].push((cpu() - t0) / (count * n * tau));
  });
  // a step of clocks of one makes a whole look; a beat of eight makes one whole look and seven near ones
  const { X } = held.at(-1), timed = (f) => { const t0 = cpu(); f(); return 1000 * (cpu() - t0); };
  O.need(held.at(-1), X.o_beat(0.00125, 1, 1) === 0, 'o_beat');
  const whole = timed(() => X.m_advance(20)) / 20;
  O.need(held.at(-1), X.o_beat(0.00125, 8, 8) === 0, 'o_beat');
  const near = ((timed(() => X.o_beats(4)) / 4) - whole) / 7, own = G.opened(mod, maps);
  const fit = median(Array.from({ length: 6 }, () => timed(() => own.X.u_fit())).slice(1));
  console.log(JSON.stringify({ law5: median(v[0]), law6: median(v[1]), whole, near, fit,
    waves: S.word(held.at(-1), 'waves') }));
}
// the picks, and the medians of five processes, one after another
export function costs(wasm, map = null, clock = null) {
  const mod = compiled(wasm), maps = map ? S.readMaps(map) : null;
  const picks = [5, 6].map((k) => (k === 6 && clock ? clock : pickOf(mod, k, maps)));
  const clocks = JSON.stringify(picks.map((p, i) => [5 + i, p.tau, p.m, p.j]));
  const read = Array.from({ length: 5 }, () => {
    const l = spawnSync(process.execPath, [me, wasm, '--one', clocks, ...(map ? ['--map', map] : [])],
      { encoding: 'utf8' });
    L.need(l.status === 0, `step_time5u.mjs: ${String(l.stderr).trim().split('\n').pop()}`);
    return JSON.parse(l.stdout);
  });
  return { picks, ...Object.fromEntries(Object.keys(read[0]).map((k) => [k, median(read.map((r) => r[k]))])) };
}
export const costLine = (c) => `a picosecond of 1,200 molecules under law 6 ${c.law6.toFixed(2)} s of processor at `
  + `${O.clockText(c.picks[1])}, the bar ${BAR}; law 5's ${c.law5.toFixed(2)} s at ${O.clockText(c.picks[0])}; a `
  + `whole look ${c.whole.toFixed(1)} ms with ${c.waves} waves, a near one ${c.near.toFixed(1)} ms; u_fit `
  + `${c.fit.toFixed(0)} ms; the medians of five processes`;

if (process.argv[1] === me) {
  const args = process.argv.slice(2), take = (f) => {
    const at = args.indexOf(f);
    return at < 0 ? null : args.splice(at, 2)[1];
  };
  const map = take('--map'), by = take('--clock')?.split(',').map(Number), clocks = take('--one');
  const wasm = resolve(args.find((a) => !a.startsWith('--')) ?? join(here, 'kernel_s5u.wasm'));
  if (clocks) one(wasm, map && resolve(map), JSON.parse(clocks));
  else {
    const clock = by ? { tau: by[0] / 1000, m: by[1], j: by[2], beat: (by[0] * by[1]) / 1000 } : null;
    console.log(costLine(costs(wasm, map && resolve(map), clock)));
  }
}
