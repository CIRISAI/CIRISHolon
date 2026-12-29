// How often a press breaks, on S6a's module and on S6c's (S6C_RESULTS.md, "How often a press breaks").
// A press is a pool of real water at 300 K with its six faces held at one temperature, the page's start push for its
// first 2 s, and air that rises by the page's 0.2 of a decade a second towards 50,000 atm, to 40 s, in beats of the
// kernel's own pick. Two presses that differ by a hundredth of the push soon hold other motions, and one of them may
// break where the other plays on. So each temperature is pressed with ten pushes, and what is read is a count.
// A press breaks where the kernel refuses an amount (refused), or where its time stands still (still): it has not
// ended after 6,000 beats, or 14,000 at 15 a side. A press that plays takes 1,303 to 4,083, or 4,695 to 7,149.
// usage: node presses6c.mjs [SIDE] [--faces T,T,...] [--pushes f,f,...] [--modules a.wasm,b.wasm]
//   SIDE is 5, 7, 9 (as it stands) or 15 composites a side.
import { readFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as S from './scripts5h.mjs';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2);
const list = (n, d) => { const i = args.indexOf(n); return i < 0 ? d : args[i + 1].split(','); };
const SIDE = Number(args.find((a, i) => /^\d+$/.test(a) && !/^--/.test(args[i - 1] ?? '')) ?? 9);
const FACES = list('--faces', [220, 260, 280, 300, 330, 380, 450, 550]).map(Number);
const PUSHES = list('--pushes', [1.0, 1.01, 0.99, 1.02, 0.98, 1.03, 0.97, 1.04, 0.96, 1.05]).map(Number);
const PUSH = [2.4, 1.5], LET_GO = 2.0, END = 40.0;
const MODULES = list('--modules', ['kernel_s6a.wasm', 'kernel_s6c.wasm'].map((f) => join(here, f)));
const TOP = 50000.0 * S.ATM, RATE = 0.2, MOST = SIDE > 9 ? 14000 : 6000;

function press(mod, faces, by) {
  const m = S.fresh(mod), [nx, ny, nz, dx, dy, dz] = S.cube(SIDE), push = PUSH.map((a) => a * by);
  S.must(m, 'f_begin', nx, ny, nz, dx, dy, dz, S.ATM, S.G0); S.must(m, 'f_guard', ...m.w.guard);
  S.must(m, 'f_pool', 300.0, 0.5 * SIDE * dz); S.must(m, 'f_settle', 300, 1700.0); S.must(m, 'f_heat', 2.0e10);
  for (let s = 0; s < 6; s++) S.must(m, 'f_face', s, 1, faces);
  S.must(m, 'f_push', ...push);
  let t = 0.0, beats = 0, end = 'whole', gone = false;
  while (t < END && end === 'whole') {
    if (!gone && t >= LET_GO) { S.must(m, 'f_push', 0.0, 0.0); gone = true; }
    const air = Math.min(TOP, S.ATM * 10 ** (RATE * t));
    if (air !== S.word(m, 72)) S.must(m, 'f_medium', air);
    if (m.X.f_beats(1, 0, Infinity) !== 1 || m.X.f_count(4) > 0) end = 'refused';
    else if (++beats >= MOST) end = 'still';
    t = m.X.f_time();
  }
  const [off, guards] = [1, 2].map((i) => Number(m.X.f_count(i))), ledger = S.open(m);
  return { end, t, beats, off, guards, ledger };
}
const mods = MODULES.map((f) => {
  return [basename(f, '.wasm').replace('kernel_', ''), new WebAssembly.Module(readFileSync(resolve(f)))];
});
const sums = mods.map(() => ({ presses: 0, refused: 0, still: 0, off: 0, open: 0 }));
for (const faces of FACES) for (const by of PUSHES) {
  const says = mods.map(([name, mod], i) => {
    const r = press(mod, faces, by), s = sums[i];
    s.presses++; if (r.end !== 'whole') s[r.end]++; if (r.off) s.off++; if (r.ledger.length) s.open++;
    return `${name} ${r.end} to ${r.t.toFixed(1)} s, ${r.off} off the sheet, ${r.guards} guards, ${r.beats} beats`;
  });
  console.log(`${SIDE} a side, faces at ${faces} K, push ${by}: ${says.join(' | ')}`);
}
for (const [i, s] of sums.entries()) {
  console.log(`${SIDE} a side, ${mods[i][0]}: ${s.refused + s.still} of ${s.presses} presses break, ${s.refused} `
    + `refused and ${s.still} still; ${s.off} read off the sheet; a ledger is open in ${s.open}`);
}
