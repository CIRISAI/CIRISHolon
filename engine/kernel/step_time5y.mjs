// The cost of the contact's function and of its fit, timed for test Y8 (briefs/GROWN.md, FY1 and FY2).
// usage: node step_time5y.mjs [kernel_s5y.wasm] [--short]
// The column of 1,200 molecules at side 22.0 angstrom (rise 7.62) is held in place by the bath at 1 K with tau = DT,
// as step_time5x.mjs holds it: under laws 2 and 3 on this module, each at its own record's step, under law 2 on
// kernel_s5x.wasm, and under law 3 with its function left out. Each takes ten steps unread, then forty in turns of
// ten. Then y_fit runs six times over the whole map on an instance of its own, the first unread.
// The seconds are the seconds of processor this process has used (process.cpuUsage, user and system): a host that
// pauses the process does not add to them. --short takes a tenth of the steps and two fits, for a trial.
// It prints one line, `cost` and then: law2_ms and law3_ms, a step of this module under each law; older2_ms, a step
// of kernel_s5x.wasm under law 2; term_ms, what the contact's function takes of law 3's step; law3_over_law2;
// law2_over_older; fit_ms, the median of the read calls of y_fit; same, 1 when the two modules' last states under
// law 2 are equal by m_state_digest.
// Y8 reads the line from five processes, one after another, and takes the median of each number.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from './cross5x.mjs';
import * as G from './grow5y.mjs';
import * as L from './law5l.mjs';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), SHORT = args.includes('--short');
const load = (path) => new WebAssembly.Module(readFileSync(path)), n = SHORT ? 1 : 10;
const mod = load(args.find((a) => a.endsWith('.wasm')) ?? join(here, 'kernel_s5y.wasm'));
const older = load(join(here, 'kernel_s5x.wasm'));
const cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1000; };
const timed = (f) => { const t0 = cpu(); f(); return cpu() - t0; };

const cold = [[2, G.start(mod, 2)], [3, G.start(mod, 3)], [2, C.start(older, 2, 0)],
  [3, G.start(mod, 3, G.TERM_OFF)]];
for (const [k, m] of cold) {
  L.need(m.X.k_column(10, 22.0, 7.62, 30.0, C.ice(m)) === 1, `k_column refused, code ${m.X.k_why()}`);
  m.X.m_set_bath(1, 1.0, L.bankRecord(m.d, k).dt);
  m.X.m_advance(n);
}
const ms = [0, 0, 0, 0];
for (let t = 0; t < 4; t++) cold.forEach(([, m], i) => { ms[i] += timed(() => m.X.m_advance(n)) / (4 * n); });
const same = cold[0][1].X.m_state_digest() === cold[2][1].X.m_state_digest() ? 1 : 0;
const own = G.start(mod, 3);
own.X.m_boot();
const fits = Array.from({ length: SHORT ? 2 : 6 }, () => timed(() => G.fitted(own))).slice(1).sort((a, b) => a - b);
const words = { law2_ms: ms[0], law3_ms: ms[1], older2_ms: ms[2], term_ms: ms[1] - ms[3],
  law3_over_law2: ms[1] / ms[0], law2_over_older: ms[0] / ms[2], fit_ms: fits[fits.length >> 1] };
console.log(`cost ${Object.entries(words).map(([k, x]) => `${k}=${x.toFixed(4)}`).join(' ')} same=${same}`);
