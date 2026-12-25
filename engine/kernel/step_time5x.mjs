// The cost of the seventh column and of the fit, timed for test T9 (briefs/CROSSING.md, FX1, FX2, FX5).
// usage: node step_time5x.mjs [kernel_s5x.wasm] [--short]
// The column of 1,200 molecules at side 22.0 angstrom (rise 7.62) is held in place by the bath at 1 K with tau = DT,
// as step_time5l.mjs holds it: under laws 0, 1 and 2 on this module and under law 1 on kernel_s5l.wasm. Each takes
// ten steps unread, then forty in turns of ten. Then x_fit runs six times on an instance of its own, the first
// unread.
// The seconds are the seconds of processor this process has used (process.cpuUsage, user and system): a host that
// pauses the process does not add to them. --short takes a tenth of the steps and two fits, for a trial.
// It prints one line, `cost` and then: law0_ms, law1_ms and law2_ms, a step of this module under each law; older1_ms,
// a step of kernel_s5l.wasm under law 1; law2_over_law1; law1_over_older; fit_ms, the median of the read calls of
// x_fit; same, 1 when the two modules' last states under law 1 are equal by m_state_digest.
// T9 reads the line from five processes, one after another, and takes the median of each number.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from './cross5x.mjs';
import * as L from './law5l.mjs';
import * as S from './scripts5x.mjs';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), SHORT = args.includes('--short');
const load = (path) => new WebAssembly.Module(readFileSync(path)), n = SHORT ? 1 : 10;
const mod = load(args.find((a) => a.endsWith('.wasm')) ?? join(here, 'kernel_s5x.wasm')), older = load(join(here, 'kernel_s5l.wasm'));
const cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1000; };
const timed = (f) => { const t0 = cpu(); f(); return cpu() - t0; };

const cold = [C.start(mod, 0, 0), C.start(mod, 1, 0), C.start(mod, 2, 0), L.start(older, 1, 0)];
cold.forEach((m, i) => {
  const dt = L.bankRecord(m.d, [0, 1, 2, 1][i]).dt;
  L.need(m.X.k_column(10, 22.0, 7.62, 30.0, C.ice(m)) === 1, `k_column refused, code ${m.X.k_why()}`);
  m.X.m_set_bath(1, 1.0, dt);
  m.X.m_advance(n);
});
const ms = [0, 0, 0, 0];
for (let t = 0; t < 4; t++) cold.forEach((m, i) => { ms[i] += timed(() => m.X.m_advance(n)) / (4 * n); });
const own = S.fresh(mod);
own.X.m_boot(); own.X.k_reset();
const fits = Array.from({ length: SHORT ? 2 : 6 }, () => timed(() => C.fitted(own))).slice(1).sort((a, b) => a - b);
const f = (x) => x.toFixed(4), same = cold[1].X.m_state_digest() === cold[3].X.m_state_digest() ? 1 : 0;
console.log(`cost law0_ms=${f(ms[0])} law1_ms=${f(ms[1])} law2_ms=${f(ms[2])} older1_ms=${f(ms[3])} law2_over_law1=${f(ms[2] / ms[1])} law1_over_older=${f(ms[1] / ms[3])} fit_ms=${f(fits[fits.length >> 1])} same=${same}`);
