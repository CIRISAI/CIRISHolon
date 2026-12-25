// Planted faults of f2stats.mjs: each is one edit to a copy of the script, matching exactly once; the tests
// (f2stats.test.mjs) are run on the copy and must be red. A fault the tests do not turn red is a missing test.
// The control, the tests on the script unchanged, runs first and must be green.
// usage: node f2stats.plants.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const SRC = fs.readFileSync(path.join(HERE, 'f2stats.mjs'), 'utf8');
const TESTS = path.join(HERE, 'f2stats.test.mjs');

export const PLANTS = [
  ['deviation_by_n', 'the deviation divides by n', '/ (n - 1)) : NaN;', '/ n) : NaN;'],
  ['sign_of_d', 'the sign of d turned', 'const d = p.ry.b - p.rx.b;', 'const d = p.rx.b - p.ry.b;'],
  ['se_no_sqrt', 'the standard error without the square root', 'const se = sd / Math.sqrt(n);', 'const se = sd / n;'],
  ['unfinished_counted', 'an unfinished run counted', 'if (!r.weights || !r.score) {', 'if (!r.weights && !r.score) {'],
  ['unpaired_averaged', 'unpaired seeds averaged', 'if (rx && ry) both.push({ seed: s, rx, ry });', 'if (rx || ry) both.push({ seed: s, rx: rx ?? ry, ry: ry ?? rx });'],
  // the reviewer's faults of 2026-12-24 that the first tests did not catch
  ['rf_equal_bytes_bar', 'RF at equal bytes met only under, not level', 'bar(rf2, (c) => c >= 0, seeds)', 'bar(rf2, (c) => c > 0, seeds)'],
  ['qq_swapped', 'QQ read with X at 375 and Y at 1500', 'paired(R, { arm, n: 1500 }, { arm, n: 375 }, seeds)', 'paired(R, { arm, n: 375 }, { arm, n: 1500 }, seeds)'],
  ['tb_bar_turned', 'TB\'s bar met when (a) is over (e)', 'out.push(...tb.lines, bar(tb, (c) => c > 0, seeds));', 'out.push(...tb.lines, bar(tb, (c) => c < 0, seeds));'],
  ['conflict_kept', 'two scores for one key not refused', 'if (had && had.text !== run.text) {', 'if (false) {'],
  ['score_first_line', 'the first "bits a character" line taken', 'r.score = { arm', 'r.score = r.score ?? { arm'],
  ['lead_unit_per_seed', 'the lead decided in each seed\'s own unit',
    'ws.push(whole(a.w[1], dec) - whole(a.w[0], dec) - (whole(b.w[1], dec) - whole(b.w[0], dec)));',
    'ws.push(((dec) => whole(a.w[1], dec) - whole(a.w[0], dec) - (whole(b.w[1], dec) - whole(b.w[0], dec)))(Math.max(...[...a.w, ...b.w].map(decimals))));'],
];

// each run of the tests is its own slot command when PLANTS_SLOT names the slot wrapper (SLOTS=2)
const SLOT = process.env.PLANTS_SLOT ? [process.env.PLANTS_SLOT, process.execPath] : [process.execPath];
const tests = (script) => spawnSync(SLOT[0], [...SLOT.slice(1), TESTS], { encoding: 'utf8', env: { ...process.env, SLOTS: '2', F2STATS: script } });
const red = (r) => r.stdout.split('\n').filter((l) => /^not ok \d+ - /.test(l)).map((l) => l.replace(/^not ok \d+ - /, ''));

const c = tests(path.join(HERE, 'f2stats.mjs'));
if (c.status !== 0) { console.log(`control: the tests are red on the script unchanged (${red(c).join('; ')})`); process.exit(1); }
console.log('control: the tests are green on the script unchanged');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'f2stats-plants-'));
let caught = 0;
for (const [name, what, from, to] of PLANTS) {
  const k = SRC.split(from).length - 1;
  if (k !== 1) { console.log(`NOT BUILT ${name} (${what}): the edit matches ${k} times`); continue; }
  const f = path.join(dir, `${name}.f2stats.mjs`);
  fs.writeFileSync(f, SRC.replace(from, () => to));
  const r = tests(f), reds = red(r);
  const ok = r.status !== 0 && reds.length > 0;
  if (ok) caught++;
  console.log(`${ok ? 'CAUGHT' : 'MISSED'} ${name} (${what}): red ${reds.length ? reds.join('; ') : 'none'}`);
}
console.log(`planted faults caught: ${caught}/${PLANTS.length}`);
fs.rmSync(dir, { recursive: true, force: true });
process.exit(caught === PLANTS.length ? 0 : 1);
