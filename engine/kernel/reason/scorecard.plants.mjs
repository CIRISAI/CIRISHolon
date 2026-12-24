// Planted faults of scorecard.sh: each is one edit to a copy of the script, matching exactly once; the tests
// (scorecard.test.mjs) are run on the copy and must be red. The control, the tests on the script unchanged, runs first.
// usage: node scorecard.plants.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const SRC = fs.readFileSync(path.join(HERE, 'scorecard.sh'), 'utf8');
const TESTS = path.join(HERE, 'scorecard.test.mjs');

const PLANTS = [
  ['absent_tool_green', 'a kernel check with no wasm-tools printed GREEN',
    'if [ "$WT_MODE" = none ]; then emit "NOT RUN" kernel-gate', 'if [ "$WT_MODE" = none ]; then emit GREEN kernel-gate'],
  ['few_seeds_green', 'the beat read GREEN on fewer than five seeds', 'elif [ "$BEAT_N" -lt 5 ]; then', 'elif [ "$BEAT_N" -lt 0 ]; then'],
  ['beat_any_answer', 'the beat GREEN whatever the answer',
    'elif [[ "$BEAT_ANS" == *") at 1500 is under ("* ]]; then emit GREEN beat', 'elif [[ "$BEAT_ANS" == *") at 1500 is "* ]]; then emit GREEN beat'],
  ['cost_factor', 'the seconds compared at 1.5 for 1.05', 'printf "%.6f", b * 1.05', 'printf "%.6f", b * 1.5'],
  ['f1_bar', 'F1 read within 0.30 for 0.030', 'if [ "$st" != 1500 ] || ! le "$d" 0.030; then ok=0; fi', 'if [ "$st" != 1500 ] || ! le "$d" 0.30; then ok=0; fi'],
  ['same_score_only', 'the same-seed check reads the score alone', 'if [ -n "$s1" ] && [ "$s1" = "$s2" ] && [ -n "$f1" ]', 'if [ -n "$s1" ] && [ -n "$f1" ]'],
  ['ships_with_red', 'ships GREEN with a line not green', 'if [ "$R" = 0 ] && [ "$N" = 0 ] && [ "$G" -gt 0 ]; then', 'if [ "$R" = 0 ] && [ "$G" -gt 0 ]; then'],
];

const tests = (script) => spawnSync(process.execPath, [TESTS], { encoding: 'utf8', env: { ...process.env, SCORECARD: script, SCORECARD_REASON_DIR: HERE } });
const red = (r) => r.stdout.split('\n').filter((l) => /^not ok \d+ - /.test(l)).map((l) => l.replace(/^not ok \d+ - /, ''));

const c = tests(path.join(HERE, 'scorecard.sh'));
if (c.status !== 0) { console.log(`control: the tests are red on the script unchanged (${red(c).join('; ')})`); process.exit(1); }
console.log('control: the tests are green on the script unchanged');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'scorecard-plants-'));
let caught = 0;
for (const [name, what, from, to] of PLANTS) {
  const k = SRC.split(from).length - 1;
  if (k !== 1) { console.log(`NOT BUILT ${name} (${what}): the edit matches ${k} times`); continue; }
  const f = path.join(dir, `${name}.scorecard.sh`);
  fs.writeFileSync(f, SRC.replace(from, () => to));
  const r = tests(f), reds = red(r);
  const ok = r.status !== 0 && reds.length > 0;
  if (ok) caught++;
  console.log(`${ok ? 'CAUGHT' : 'MISSED'} ${name} (${what}): red ${reds.length ? reds.join('; ') : 'none'}`);
}
console.log(`planted faults caught: ${caught}/${PLANTS.length}`);
fs.rmSync(dir, { recursive: true, force: true });
process.exit(caught === PLANTS.length ? 0 : 1);
