// The cost of the count's takes, timed for test N6 (briefs/COUNT.md, FN1).
// usage: node step_time5n.mjs [kernel_s5n.wasm] [--short]
// A step of the law is timed on the column of 1,200 molecules at side 22.0 angstrom (rise 7.62), held in place by the
// bath at 1 K with tau = DT as step_time5y.mjs holds it: ten steps unread, then forty. A take costs the same wherever
// the molecules stand, so the takes are timed on 1,200 waters under a law without a force, where a step is short and
// the takes are not lost in it: 1,024 steps with a take at every second one fill the ring twice, then 240 steps by
// u_steps and 240 by k_steps in turns of 24, twelve takes a turn, on two instances. A count is timed five times.
// The seconds are the seconds of processor this process has used (process.cpuUsage, user and system): a host that
// pauses the process does not add to them. --short takes a fifth of the read steps, for a trial.
// It prints one line, `cost` and then: step_ms, a step of the law; take_ms, a take in the mean over the readings that
// are multiplied in and those that are not; share, the takes over the steps at gap 2; count_ms, a call of u_count.
// N6 reads the line from five processes, one after another, and takes the median of each number.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from './cross5x.mjs';
import * as G from './grow5y.mjs';
import * as S from './scripts5n.mjs';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), SHORT = args.includes('--short');
const wasm = args.find((a) => !a.startsWith('--')) ?? join(here, 'kernel_s5n.wasm');
const mod = new WebAssembly.Module(readFileSync(wasm));
const cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1000; };
const timed = (f) => { const t0 = cpu(); f(); return cpu() - t0; };
const need = (ok, what) => { if (!ok) throw new Error(what); };

// the law's step
const m = G.start(mod, 3), DT = m.d.getFloat64(S.REC(3) + 48, true), held = SHORT ? 8 : 40;
need(m.X.k_column(10, 22.0, 7.62, 30.0, C.ice(m)) === 1, `k_column refused, code ${m.X.k_why()}`);
m.X.m_set_bath(1, 1.0, DT);
m.X.k_steps(10);
const step = timed(() => m.X.k_steps(held)) / held;

// the takes: the same waters, far apart and moving, under record 1 with every column of it left out
const free = [0, 1].map(() => {
  const w = S.fresh(mod), { X } = w;
  X.m_boot(); X.k_reset();
  need(X.l_law(1, 125, BigInt.asIntN(64, S.fnv(w.u8, S.REC(1), 320))) === 0, `l_law refused, code ${X.l_why()}`);
  need(X.k_column(10, 2400.0, 830.0, 1.0e6, C.ice(w)) === 1, `k_column refused, code ${X.k_why()}`);
  const { u } = G.draws(1);
  for (let i = 0; i < 9 * 1200; i++) w.d.setFloat64(S.V5 + (8 * i), 10.0 * (u() - 0.5), true);
  X.m_set_bath(0, 300.0, 0.05);
  need(X.u_start(2, -1.0e5, 1.0e5) === 1200, `u_start refused, code ${X.u_why()}`);
  return X;
});
free[0].u_steps(1024); free[1].k_steps(1024);
const turns = SHORT ? 2 : 10, ms = [0.0, 0.0];
for (let t = 0; t < turns; t++) {
  ms[0] += timed(() => free[0].u_steps(24));
  ms[1] += timed(() => free[1].k_steps(24));
}
const take = Math.max(0.0, ms[0] - ms[1]) / (12 * turns);
let refused = 0;
const count = timed(() => { for (let i = 0; i < 5; i++) refused += free[0].u_count(300.0); }) / 5;
need(refused === 0, `u_count refused, code ${free[0].u_why()}`);
const words = { step_ms: step, take_ms: take, share: take / (2.0 * step), count_ms: count };
console.log(`cost ${Object.entries(words).map(([k, x]) => `${k}=${x.toFixed(4)}`).join(' ')}`);
