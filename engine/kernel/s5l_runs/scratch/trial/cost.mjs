// cost.mjs, scratch for briefs/LAW.md: B13 (a) on the three trial copies, read before the build: the bench's col10 and 400
// more steps at 100 K on kernel_s5k.wasm and on a copy at law 0, then 200 steps by m_advance on each in turns of 50, and
// the copy's step over the bench module's. The seconds are the process's own processor seconds. Each copy is read by five
// processes one after another, a ratio a process. FM2's step under law 1 (B13 (b)) is not read here.
// cost_first.txt is an earlier run's log, on copies a and b alone.
// usage: node cost.mjs   (wasm-tools on PATH, nothing else running; writes cost.txt beside itself)
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as L from '../lib.mjs';
import * as B from '../../../scripts5k.mjs';
import { build, COPIES, fragments } from './trial.mjs';

const me = fileURLToPath(import.meta.url), here = dirname(me), [one, file] = process.argv.slice(2);
const cpu = () => { const u = process.cpuUsage(); return (u.user + u.system) / 1000; };
function turns(A, C, n, times) {   // ms a step of each, in turns of n steps
  let a = 0, c = 0;
  for (let t = 0; t < times; t++) { let t0 = cpu(); A.X.m_advance(n); a += cpu() - t0; t0 = cpu(); C.X.m_advance(n); c += cpu() - t0; }
  return [a / (n * times), c / (n * times)];
}
if (one === '--one') {
  const mod = new WebAssembly.Module(readFileSync(file)), bench = new WebAssembly.Module(readFileSync(join(L.KERNEL, 'kernel_s5k.wasm')));
  const col10 = (w) => { const m = B.fresh(w); for (const op of B.script('col10')) B.call(m, op); m.X.m_set_bath(1, 100.0, 0.5); if (m.X.k_steps(400) !== 0) throw new Error('k_steps refused'); return m; };
  const A = col10(bench), C = col10(mod), a = turns(A, C, 50, 4), same = A.X.m_state_digest() === C.X.m_state_digest();
  console.log(JSON.stringify({ a, same }));
} else {
  const dir = mkdtempSync(join(tmpdir(), 's5l_cost_')), out = [], say = (s) => { out.push(s); console.log(s); }, mid = (x) => [...x].sort((p, q) => p - q)[2];
  try {
    for (const c of COPIES) {
      const wasm = join(dir, `trial_${c}.wasm`), r = []; build(fragments(c), wasm);
      for (let i = 0; i < 5; i++) { const p = spawnSync(process.execPath, [me, '--one', wasm], { encoding: 'utf8' }); if (p.status !== 0) throw new Error(p.stderr); r.push(JSON.parse(p.stdout)); }
      const q = r.map((x) => x.a[1] / x.a[0]);
      say(`copy ${c}: law 0's step over the bench module's ${q.map((v) => v.toFixed(4)).join(' ')}, the median ${mid(q).toFixed(4)}; the bench module ${mid(r.map((x) => x.a[0])).toFixed(3)} ms a step, the copy ${mid(r.map((x) => x.a[1])).toFixed(3)}; the last states ${r.every((x) => x.same) ? 'equal by m_state_digest' : 'UNLIKE'}`);
    }
    writeFileSync(join(here, 'cost.txt'), out.join('\n') + '\n');
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
