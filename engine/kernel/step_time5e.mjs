// The cost of a step under the spread, timed for the gate's S8 (briefs/KEPT.md, part 5).
// usage: node step_time5e.mjs FILE classical|spread   one process and its line: ms of processor a step
//        node step_time5e.mjs FILE classical|spread --five   five processes, one after another, and their median
// A column of 600 molecules of law 7 at side 22.9 angstrom walks 0.2 ps at 300 K as it stood. Under `spread` the
// spread then begins: coins, each molecule's own widths, four baths, no third look. 0.1 ps go unread and 0.4 ps are
// timed, 80 steps of 5 fs. The seconds are the seconds of processor that this process has used.
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as S from './scripts5e.mjs';

const me = fileURLToPath(import.meta.url), [file, mode] = process.argv.slice(2);
const cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1e3; };
export const median = (v) => [...v].sort((a, b) => a - b)[v.length >> 1];
export function five(wasm, how) {
  return median(Array.from({ length: 5 }, () => Number(spawnSync(process.execPath, [me, wasm, how],
    { encoding: 'utf8' }).stdout.trim())));
}
function one() {
  const m = S.column(S.seven(new WebAssembly.Module(readFileSync(file))), 5, 300.0, { side: 22.9, rise: 7.93 });
  const { X } = m, steps = (n) => S.need(X.k_steps(n) === 0, 'k_steps', m);
  S.need(X.o_beat(0.005, 1, 1) === 0, 'o_beat', m);
  steps(40);
  if (mode === 'spread') S.spread(m, { kind: 1, seed: 5, widths: 'own', kelvin: 300.0, keep: 200, hold: 1.0 });
  steps(20);
  const t0 = cpu();
  steps(80);
  console.log(((cpu() - t0) / 80).toFixed(3));
}
if (process.argv[1] === me) {
  if (process.argv.includes('--five')) console.log(five(file, mode).toFixed(3)); else one();
}
