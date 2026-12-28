// The cost of the spread walk, timed for the gate's cost line (briefs/SPREAD.md, T6).
// usage: node step_time5g.mjs [kernel_s5g.wasm]          five processes, one after another, and their medians
//        node step_time5g.mjs [kernel_s5g.wasm] --one    one process and its line
//        --kind k   the draw, 1 coins or 2 three values; --older FILE  the module whose walk is the measure,
//        kernel_s5s.wasm beside this file; --bath g0,g1  the rates of the baths' noise, a ps, 10,40;
//        --second   the older module is a spread walk's too, of an edition before the noise, or this one: it walks
//        as this one does with rates of zero (BATHS.md, N5)
// A process holds two columns of ice, 600 molecules of law 7 at a side of 22.0 angstrom (rise 7.62) in a bath at
// 240 K, one on the older module and one on this module, each 20 steps from its start, every look whole at a step of
// 5 fs. On this one the spread walks by each
// molecule's own widths with a third look at every 20th step. The process times turns of 20 steps of the two in
// turn, four turns, the first unread.
// The seconds are the seconds of processor that this process has used (process.cpuUsage, user and system): a host
// that pauses the process does not add to them.
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as S from './scripts5g.mjs';

const me = fileURLToPath(import.meta.url), here = dirname(me);
const median = (v) => [...v].sort((a, b) => a - b)[v.length >> 1];
const cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1e6; };
// T6's bar: a step of the spread walk over a step of the older module's
export const BAR = 2.2, STEPS = 20, TURNS = 4, TAU = 0.005;
// N5's bar: a step under the baths' noise over a step of the second edition's (BATHS2.md, for the second SHAKE)
export const BAR_NOISE = 1.10, RATES = [10, 40];

function one(wasm, older, kind, bath, second) {
  const slabs = [older, wasm].map((file) => {
    const m = S.column(S.seven(new WebAssembly.Module(readFileSync(file))), 5, 240.0, { side: 22.0, rise: 7.62 });
    S.need(m.X.o_beat(TAU, 1, 1) === 0, 'o_beat', m);
    S.need(m.X.k_steps(STEPS) === 0, 'k_steps', m);
    return m;
  });
  const walk = { kind, seed: 7, widths: 'own', kelvin: 240.0, keep: 200, hold: 1.0, every: 20, mode: 1 };
  S.spread(slabs[1], { ...walk, bath });
  if (second) S.spread(slabs[0], walk);
  const v = [[], []];
  for (let t = 0; t < TURNS; t++) slabs.forEach(({ X }, i) => {
    const t0 = cpu();
    X.k_steps(STEPS);
    if (t) v[i].push((1000.0 * (cpu() - t0)) / STEPS);
  });
  const [was, is] = v.map(median);
  console.log(JSON.stringify({ was, is, ratio: is / was }));
}
// the medians of five processes, one after another: { was, is, ratio }, ms a step
export function costs(wasm, older = join(here, 'kernel_s5s.wasm'), kind = 1, bath = RATES, second = false) {
  const read = Array.from({ length: 5 }, () => {
    const l = spawnSync(process.execPath, [me, wasm, '--one', '--older', older, '--kind', String(kind), '--bath',
      bath.join(','), ...(second ? ['--second'] : [])], { encoding: 'utf8' });
    if (l.status !== 0) throw new Error(`step_time5g.mjs: ${String(l.stderr).trim().split('\n').pop()}`);
    return JSON.parse(l.stdout);
  });
  return Object.fromEntries(Object.keys(read[0]).map((k) => [k, median(read.map((r) => r[k]))]));
}
export const costLine = (c) => `a step of 600 molecules under the spread walk ${c.is.toFixed(1)} ms, the older `
  + `module's ${c.was.toFixed(1)} ms: ${c.ratio.toFixed(2)} of it, the bar ${BAR}; the medians of five processes`;
export const noiseLine = (c) => `a step of 600 molecules under the baths' noise ${c.is.toFixed(1)} ms, with rates `
  + `of zero ${c.was.toFixed(1)} ms: ${c.ratio.toFixed(3)} of it, the bar ${BAR_NOISE}`;

if (process.argv[1] === me) {
  const args = process.argv.slice(2), take = (f) => {
    const at = args.indexOf(f);
    return at < 0 ? null : args.splice(at, 2)[1];
  };
  const older = resolve(take('--older') ?? join(here, 'kernel_s5s.wasm')), kind = Number(take('--kind') ?? 1);
  const bath = (take('--bath') ?? RATES.join(',')).split(',').map(Number), second = args.includes('--second');
  const single = args.includes('--one'), wasm = resolve(args.find((a) => !a.startsWith('--'))
    ?? join(here, 'kernel_s5g.wasm'));
  if (single) one(wasm, older, kind, bath, second);
  else if (second) console.log(noiseLine(costs(wasm, older, kind, bath, true)));
  else console.log(costLine(costs(wasm, older, kind, bath)));
}
