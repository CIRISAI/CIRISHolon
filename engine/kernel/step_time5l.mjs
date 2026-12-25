// The law's cost, timed for test L9 of S5l and for FM2 (briefs/LAW.md B13).
// usage: node step_time5l.mjs [kernel_s5l.wasm] [--short]
// Law 0 on two modules: the bench's col10 and 400 more steps at 100 K on kernel_s5k.wasm and on kernel_s5l.wasm, then
// 200 steps by m_advance on each, in turns of 50. Two laws on kernel_s5l.wasm: the column of 1,200 molecules at side
// 22.0 angstrom (rise 7.62) held in place by the bath at 1 K with tau = DT, 40 steps under each law, in turns of 10.
// The seconds are the seconds of processor this process has used (process.cpuUsage, user and system): a host that
// pauses the process does not add to them. --short takes a tenth of the steps, for a trial of the program.
// It prints one line, `cost` and then: bench_ms, a step of kernel_s5k.wasm; law0_ms, a step of kernel_s5l.wasm at law
// 0; ratio, the second over the first; cold0_ms and cold1_ms, a step of the held column under law 0 and under law 1;
// law1_over_law0, their ratio; same, 1 when the two modules' last states at law 0 are equal by m_state_digest.
// L9 reads the line from five processes, one after another, and takes the median of each ratio.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as B from './scripts5k.mjs';
import * as L from './law5l.mjs';
import * as S from './scripts5l.mjs';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), part = args.includes('--short') ? 10 : 1;
const load = (path) => new WebAssembly.Module(readFileSync(path));
const law = load(args.find((a) => a.endsWith('.wasm')) ?? join(here, 'kernel_s5l.wasm')), bench = load(join(here, 'kernel_s5k.wasm'));
const cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1000; };
// ms a step of two instances, in turns of n steps
function turns(p, q, n) {
  const ms = [0, 0];
  for (let t = 0; t < 4; t++) [p, q].forEach((m, i) => { const t0 = cpu(); m.X.m_advance(n); ms[i] += cpu() - t0; });
  return ms.map((x) => x / (4 * n));
}
// law 0 on the two modules: the bench's col10, then 400 steps at 100 K
const warm = [bench, law].map((mod) => {
  const m = B.fresh(mod);
  for (const op of B.script('col10')) B.call(m, op);
  m.X.m_set_bath(1, 100.0, 0.5);
  L.need(m.X.k_steps(400 / part) === 0, 'k_steps refused');
  return m;
});
const [a, b] = turns(...warm, 50 / part), same = warm[0].X.m_state_digest() === warm[1].X.m_state_digest() ? 1 : 0;
// the two laws on the law's module: the column as laid, its molecules held where they stand
const cold = [0, 1].map((k) => {
  const m = L.start(law, k, 0), dt = L.bankRecord(m.d, k).dt;
  L.need(m.X.k_column(10, 22.0, 7.62, 30.0, L.I64(S.hashes(law).fnv)) === 1, `k_column refused, code ${m.X.k_why()}`);
  m.X.m_set_bath(1, 1.0, dt);
  return m;
});
const [c, d] = turns(...cold, part === 1 ? 10 : 1), f = (x) => x.toFixed(4);
console.log(`cost bench_ms=${f(a)} law0_ms=${f(b)} ratio=${f(b / a)} cold0_ms=${f(c)} cold1_ms=${f(d)} law1_over_law0=${f(d / c)} same=${same}`);
