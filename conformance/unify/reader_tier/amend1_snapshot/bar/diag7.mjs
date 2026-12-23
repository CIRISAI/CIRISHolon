// diag7.mjs: one fixed call site; 1 warm call each, then 3 interleaved pairs; prints fd and rd medians and the ratio.
// Driver mode (node diag7.mjs sweep FROM TO STEP): reruns itself under setarch -R (no address randomization),
// with an environment variable of k bytes, so the initial stack pointer moves by k and nothing else changes.
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (process.argv[2] === 'sweep') {
  const [from, to, step] = process.argv.slice(3, 6).map(Number);
  const self = fileURLToPath(import.meta.url);
  for (let k = from; k <= to; k += step) {
    const env = { PATH: process.env.PATH, PAD: 'x'.repeat(k) };
    const r = spawnSync('setarch', ['x86_64', '-R', 'nice', '-n', '19', process.execPath, self, 'one'], { env, encoding: 'utf8' });
    process.stdout.write(`pad ${String(k).padStart(4)}: ${r.stdout.trim()}${r.stderr.trim() ? ' ERR ' + r.stderr.trim().slice(0, 200) : ''}\n`);
  }
  process.exit(0);
}
const { fixture, BEATS, HOPS_N } = await import('./state.mjs');
const e = (await WebAssembly.instantiate(readFileSync(new URL('./build/control.wasm', import.meta.url)), {})).instance.exports;
fixture(e);
const t = (f) => { const a = process.hrtime.bigint(); f(); return Number(process.hrtime.bigint() - a) / 1e6; };
const fd = () => e.fd_beat(BEATS), rd = () => e.rd_hop(HOPS_N);
t(fd); t(rd);
const F = [], R = [];
for (let i = 0; i < 3; i++) { if (i % 2 === 0) { F.push(t(fd)); R.push(t(rd)); } else { R.push(t(rd)); F.push(t(fd)); } }
const med = (a) => [...a].sort((x, y) => x - y)[1];
console.log(`fd ${F.map((x) => x.toFixed(0)).join(' ')}  rd ${R.map((x) => x.toFixed(0)).join(' ')}  ratio ${(med(R) / med(F)).toFixed(3)}`);
