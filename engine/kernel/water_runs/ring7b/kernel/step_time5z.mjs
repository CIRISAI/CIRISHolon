// The cost of the third water's term and of its fit, timed for test Z6 (briefs/THIRD.md, FZ1).
// usage: node step_time5z.mjs [kernel_s5z.wasm]          five processes, one after another, and their medians
//        node step_time5z.mjs [kernel_s5z.wasm] --one    one process and its line
// The column of 1,200 molecules at side 22.0 angstrom (rise 7.62) is held in place by the bath at 1 K with tau = DT,
// as step_time5y.mjs holds it: under laws 3 and 4 on this module, each at its own record's step, under law 3 on
// kernel_s5y.wasm, and under law 4 with its term left out. Each takes ten steps unread, then forty in turns of ten.
// Then z_fit runs six times over the whole map on an instance of its own, the first unread.
// The seconds are the seconds of processor this process has used (process.cpuUsage, user and system): a host that
// pauses the process does not add to them.
// A process prints one line, `cost` and then: law3_ms and law4_ms, a step of this module under each law; older3_ms, a
// step of kernel_s5y.wasm under law 3; third_ms, what the term takes of law 4's step; law4_over_law3;
// law3_over_older; fit_ms, the median of the read calls of z_fit; pairs and near, what the pass keeps; same, 1 when
// the two modules' last states under law 3 are equal by m_state_digest.
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from './cross5x.mjs';
import * as G5 from './grow5y.mjs';
import * as G from './grow5z.mjs';
import * as L from './law5l.mjs';

const me = fileURLToPath(import.meta.url), here = dirname(me);
const median = (v) => [...v].sort((a, b) => a - b)[v.length >> 1];

// the medians of five processes, one after another, by the words of their lines
export function costs(wasm) {
  const read = Array.from({ length: 5 }, () => {
    const l = spawnSync(process.execPath, [me, wasm, '--one'], { encoding: 'utf8' });
    L.need(l.status === 0, `step_time5z.mjs: ${String(l.stderr).trim().split('\n').pop()}`);
    return Object.fromEntries([...l.stdout.matchAll(/ (\w+)=([0-9.]+)/g)].map((x) => [x[1], Number(x[2])]));
  });
  return Object.fromEntries(Object.keys(read[0]).map((k) => [k, median(read.map((r) => r[k]))]));
}
export const costLine = (c) => `a step of 1,200 molecules under law 4 ${c.law4_ms.toFixed(1)} ms, `
  + `${c.third_ms.toFixed(1)} of them the third water's over ${c.pairs} pairs, ${c.near} with a contact; `
  + `${c.law4_over_law3.toFixed(2)} of law 3's ${c.law3_ms.toFixed(1)} ms; law 3's ${c.law3_over_older.toFixed(2)} `
  + `of the grown module's ${c.older3_ms.toFixed(1)} ms; z_fit ${c.fit_ms.toFixed(1)} ms; the medians `
  + 'of five processes';

function one(wasm) {
  const load = (path) => new WebAssembly.Module(readFileSync(path)), mod = load(wasm), n = 10;
  const older = load(join(here, 'kernel_s5y.wasm'));
  const cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1000; };
  const timed = (f) => { const t0 = cpu(); f(); return cpu() - t0; };
  const held = [[3, G.start(mod, 3)], [4, G.start(mod, 4)], [3, G5.start(older, 3)],
    [4, G.start(mod, 4, G.THIRD_OFF)]];
  for (const [k, m] of held) {
    L.need(m.X.k_column(10, 22.0, 7.62, 30.0, C.ice(m)) === 1, `k_column refused, code ${m.X.k_why()}`);
    m.X.m_set_bath(1, 1.0, L.bankRecord(m.d, k).dt);
    m.X.m_advance(n);
  }
  const ms = [0, 0, 0, 0];
  for (let t = 0; t < 4; t++) held.forEach(([, m], i) => { ms[i] += timed(() => m.X.m_advance(n)) / (4 * n); });
  const same = held[0][1].X.m_state_digest() === held[2][1].X.m_state_digest() ? 1 : 0, kept = held[1][1].X.z_kept;
  const own = G.start(mod, 4);
  own.X.m_boot();
  const fits = Array.from({ length: 6 }, () => timed(() => G.fitted(own))).slice(1);
  const words = { law3_ms: ms[0], law4_ms: ms[1], older3_ms: ms[2], third_ms: Math.max(0.0, ms[1] - ms[3]),
    law4_over_law3: ms[1] / ms[0], law3_over_older: ms[0] / ms[2], fit_ms: median(fits) };
  console.log(`cost ${Object.entries(words).map(([k, x]) => `${k}=${x.toFixed(4)}`).join(' ')} pairs=${kept(0)} `
    + `near=${kept(1)} same=${same}`);
}
if (process.argv[1] === me) {
  const args = process.argv.slice(2);
  const wasm = resolve(args.find((a) => !a.startsWith('--')) ?? join(here, 'kernel_s5z.wasm'));
  if (args.includes('--one')) one(wasm); else console.log(costLine(costs(wasm)));
}
