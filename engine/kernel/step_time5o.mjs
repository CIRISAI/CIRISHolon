// The cost of a picosecond at the clocks that the looks pick, timed for test O7 (briefs/LOOKS.md, FO1 and FO3).
// usage: node step_time5o.mjs [kernel_s5o.wasm]            five processes, one after another, and their medians
//        node step_time5o.mjs [kernel_s5o.wasm] --one list one process and its line
// The clocks are those of looks5o.json for laws 3 and 4, or the ones that gate5o.mjs hands; a clock of the list is
// law:tau:m:j, tau in ps.
// The column of 1,200 molecules at side 22.0 angstrom (rise 7.62) is held in place by the bath at 1 K with tau the
// step, as step_time5z.mjs holds it. A law stands on two instances, one at its record's own step and one at its
// clock. Each walks 40 fs unread, then 200 fs in five turns of 40, the two in turn.
// The seconds are the seconds of processor this process has used (process.cpuUsage, user and system): a host that
// pauses the process does not add to them.
// A process prints one line, `cost` and then, a law k: law<k>_own and law<k>_pick, the seconds of a picosecond at
// the law's own step and at its clock; law<k>_ratio, the second over the first.
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from './cross5x.mjs';
import * as G from './grow5z.mjs';
import * as L from './law5l.mjs';
import * as K from './look5o.mjs';

const me = fileURLToPath(import.meta.url), here = dirname(me);
const median = (v) => [...v].sort((a, b) => a - b)[v.length >> 1];

// the medians of five processes, one after another, by the words of their lines
export function costs(wasm, clocks) {
  const list = clocks.map(({ law, tau, m, j }) => [law, tau, m, j].join(':')).join(',');
  const read = Array.from({ length: 5 }, () => {
    const l = spawnSync(process.execPath, [me, wasm, '--one', list], { encoding: 'utf8' });
    L.need(l.status === 0, `step_time5o.mjs: ${String(l.stderr).trim().split('\n').pop()}`);
    return Object.fromEntries([...l.stdout.matchAll(/ (\w+)=([0-9.]+)/g)].map((x) => [x[1], Number(x[2])]));
  });
  return Object.fromEntries(Object.keys(read[0]).map((k) => [k, median(read.map((r) => r[k]))]));
}
export const costLine = (c, clocks) => `a picosecond of 1,200 molecules ${clocks.map((k) => `under law ${k.law} `
  + `${c[`law${k.law}_own`].toFixed(2)} s at its own step and ${c[`law${k.law}_pick`].toFixed(2)} s at `
  + `${(1000 * k.tau * k.m).toFixed(1)} fs in ${k.m} (${k.j}), ${c[`law${k.law}_ratio`].toFixed(2)} of it`)
  .join('; ')}; the medians of five processes`;

function one(wasm, clocks) {
  const mod = new WebAssembly.Module(readFileSync(wasm)), PART = 0.04, TURNS = 5, words = {};
  const cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1e6; };
  for (const { law, tau, m: n, j } of clocks) {
    const walks = [null, { tau, n, j }].map((c) => {
      const m = G.start(mod, law), { X } = m, step = c ? c.tau : L.bankRecord(m.d, law).dt;
      L.need(X.k_column(10, 22.0, 7.62, 30.0, C.ice(m)) === 1, `k_column refused, code ${X.k_why()}`);
      if (c) K.need(m, X.o_beat(tau, n, j) >= 0 && X.o_why() === 0, 'o_beat');
      X.m_set_bath(1, 1.0, step);
      const steps = Math.round(PART / step), go = c ? () => X.o_beats(Math.round(PART / (n * tau)))
        : () => X.m_advance(steps);
      go();
      return { go, ps: c ? PART : steps * step, spent: 0.0 };
    });
    for (let t = 0; t < TURNS; t++) for (const w of walks) {
      const t0 = cpu();
      w.go();
      w.spent += cpu() - t0;
    }
    const [own, pick] = walks.map((w) => w.spent / (TURNS * w.ps));
    Object.assign(words, { [`law${law}_own`]: own, [`law${law}_pick`]: pick, [`law${law}_ratio`]: pick / own });
  }
  console.log(`cost ${Object.entries(words).map(([k, x]) => `${k}=${x.toFixed(4)}`).join(' ')}`);
}
if (process.argv[1] === me) {
  const args = process.argv.slice(2), wasm = resolve(args.find((a) => a.endsWith('.wasm'))
    ?? join(here, 'kernel_s5o.wasm'));
  if (args.includes('--one')) {
    one(wasm, args[args.indexOf('--one') + 1].split(',').map((c) => {
      const [law, tau, m, j] = c.split(':').map(Number);
      return { law, tau, m, j };
    }));
  } else {
    const clocks = K.kept().filter((l) => l.law >= 3).map(K.clockOf);
    if (!clocks.length) {
      console.log('step_time5o: looks5o.json holds no line of law 3 or 4; look5o.mjs writes one');
      process.exit(1);
    }
    console.log(costLine(costs(wasm, clocks), clocks));
  }
}
