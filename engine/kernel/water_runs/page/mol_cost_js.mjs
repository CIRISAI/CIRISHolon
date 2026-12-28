// What the page's own molecule model costs, beside law 7's module (mol_cost.mjs): 360 molecules of liquid water at
// 997 kg/m3 and 300 K by docs/water-cube/cube-atoms.js, as the page starts them, 500 steps to settle and then five
// turns of 0.1 ps of 2 fs steps, the first unread. Seconds of this process's processor a picosecond.
//   node mol_cost_js.mjs           five processes, one after another, and their median
//   node mol_cost_js.mjs --one     one process and its line
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const me = fileURLToPath(import.meta.url), site = new URL('../../../../docs/water-cube/', import.meta.url);
const median = (v) => [...v].sort((a, b) => a - b)[v.length >> 1], cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1e6; };
if (process.argv.includes('--one')) {
  const A5 = await import(new URL('cube-atoms.js', site)), { A } = A5.begin({ phase: 'water', T: 300, rho: A5.LIQUID_RHO }, readFileSync(new URL('water300.bin', site)));
  A.step(500); const v = [], n = Math.round(0.1 / A.dt);
  for (let t = 0; t < 5; t++) { const t0 = cpu(); A.step(n); if (t) v.push((cpu() - t0) / (n * A.dt)); }
  console.log(JSON.stringify({ N: A.nm, dt: A.dt, s_ps: median(v) }));
} else {
  const read = Array.from({ length: 5 }, () => { const l = spawnSync(process.execPath, [me, '--one'], { encoding: 'utf8' }); if (l.status !== 0) throw new Error(String(l.stderr).trim().split('\n').pop()); return JSON.parse(l.stdout); });
  console.log(`${read[0].N} molecules of the page's model in JavaScript, a step of ${(1000 * read[0].dt).toFixed(2)} fs: ${median(read.map((r) => r.s_ps)).toFixed(2)} s of processor a picosecond, the median of five processes (${read.map((r) => r.s_ps.toFixed(2)).join(', ')})`);
}
