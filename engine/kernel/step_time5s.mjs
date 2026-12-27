// The cost of the fine law, timed for the gate's cost line and for FS1 and FS7 (briefs/FINE.md, part 6).
// usage: node step_time5s.mjs [kernel_s5s.wasm]          five processes, one after another, and their medians
//        node step_time5s.mjs [kernel_s5s.wasm] --one C  one process and its line, C the two clocks as JSON
//        node step_time5s.mjs [kernel_s5s.wasm] --whole  FS7: the forming of the whole rows' file, once
//        --clock t,m,j  another clock for law 7, the step in fs
//        --file path    the rows' file of --whole, map5s.json where none is named
// The clocks are read first: 1,200 molecules of a law, 0.5 ps at 500 K, 1 at 300 K and 0.25 free, 400 looks 1.25 fs
// apart, and o_pick, under law 7 with every look whole (grow5s.mjs). Then a process holds a column of 1,200 molecules
// at side 22.0 angstrom (rise 7.62) in place by the bath at 1 K, under law 6 and under law 7, each at its own clock,
// and times whole beats of the two in turn, six turns of 0.04 ps, the first unread. It times a whole look of law 7
// and a near one.
// The seconds are the seconds of processor that this process has used (process.cpuUsage, user and system): a host
// that pauses the process does not add to them.
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as G from './grow5s.mjs';
import * as L from './law5l.mjs';
import * as M from './map5s.mjs';
import * as O from './look5o.mjs';
import * as S from './scripts5s.mjs';

const me = fileURLToPath(import.meta.url), here = dirname(me);
const median = (v) => [...v].sort((a, b) => a - b)[v.length >> 1];
const cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1e6; };
const compiled = (wasm) => new WebAssembly.Module(readFileSync(wasm));
// the bars of FS1, seconds of processor for a picosecond of 1,200 molecules under law 7, and of FS7
export const BAR = 18.0, FORMING = 180.0;

// law k's clock on a liquid of this module: { tau, m, j, beat, ... }
export function pickOf(mod, k, count = 1200) {
  const m = G.column(G.start(mod, k), count / 120, ...G.MELT);
  G.bathed(m, 500.0, 0.5, G.HOT); G.bathed(m, 300.0, 1.0, G.HOT);
  return G.picked(m).clock;
}
function one(wasm, clocks) {
  const mod = compiled(wasm), v = clocks.map(() => []), TURN = 0.04;
  const held = clocks.map(([k, tau]) => {
    const m = G.column(G.start(mod, k), 10, 22.0, 7.62);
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
  const last = held.at(-1), { X } = last, timed = (f) => { const t0 = cpu(); f(); return 1000 * (cpu() - t0); };
  O.need(last, X.o_beat(0.00125, 1, 1) === 0, 'o_beat');
  const whole = timed(() => X.m_advance(20)) / 20;
  O.need(last, X.o_beat(0.00125, 8, 8) === 0, 'o_beat');
  const near = ((timed(() => X.o_beats(4)) / 4) - whole) / 7;
  console.log(JSON.stringify({ law6: median(v[0]), law7: median(v[1]), whole, near, waves: S.word(last, 'waves') }));
}
// the two clocks, and the medians of five processes, one after another
export function costs(wasm, clock = null) {
  const mod = compiled(wasm), picks = [6, 7].map((k) => (k === 7 && clock ? clock : pickOf(mod, k)));
  const clocks = JSON.stringify(picks.map((p, i) => [6 + i, p.tau, p.m, p.j]));
  const read = Array.from({ length: 5 }, () => {
    const l = spawnSync(process.execPath, [me, wasm, '--one', clocks], { encoding: 'utf8' });
    L.need(l.status === 0, `step_time5s.mjs: ${String(l.stderr).trim().split('\n').pop()}`);
    return JSON.parse(l.stdout);
  });
  return { picks, ...Object.fromEntries(Object.keys(read[0]).map((k) => [k, median(read.map((r) => r[k]))])) };
}
export const costLine = (c) => `a picosecond of 1,200 molecules under law 7 ${c.law7.toFixed(2)} s of processor at `
  + `${O.clockText(c.picks[1])}, the bar ${BAR}; law 6's ${c.law6.toFixed(2)} s at ${O.clockText(c.picks[0])}; a `
  + `whole look ${c.whole.toFixed(1)} ms with ${c.waves} waves, a near one ${c.near.toFixed(1)} ms; the medians of `
  + 'five processes';

if (process.argv[1] === me) {
  const args = process.argv.slice(2), take = (f) => {
    const at = args.indexOf(f);
    return at < 0 ? null : args.splice(at, 2)[1];
  };
  const by = take('--clock')?.split(',').map(Number), clocks = take('--one'), rows = take('--file');
  const wasm = resolve(args.find((a) => !a.startsWith('--')) ?? join(here, 'kernel_s5s.wasm'));
  if (clocks) one(wasm, JSON.parse(clocks));
  else if (args.includes('--whole')) {
    const file = M.readRows(resolve(rows ?? join(here, 'map5s.json'))), m = S.fresh(compiled(wasm));
    m.X.m_boot(); m.X.k_reset();
    const cost = Object.values(M.formed(m, file)).reduce((a, x) => a + x, 0.0);
    console.log(`the forming of ${file.counts.pairs} pairs and ${file.counts.thirds} triples takes `
      + `${cost.toFixed(1)} s of processor, the bar ${FORMING}`);
  } else {
    const clock = by ? { tau: by[0] / 1000, m: by[1], j: by[2], beat: (by[0] * by[1]) / 1000 } : null;
    console.log(costLine(costs(wasm, clock)));
  }
}
