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
  ['reader_time_compared', 'the reader\'s time lines compared', "filter((l) => l && JSON.parse(l).kind !== 'time')", "filter((l) => l)"],
  ['reader_planted_unread', 'the planted set taken as named unread', "const planted = t6.word === 'GREEN' && t6.S12 === 'CLOSED' && t6.m4a === 'BEAT-LAW';", 'const planted = true;'],
  ['reader_null_unread', 'the null taken as refused unread', "m1.every((o) => o.word !== 'CLOSED')", 'm1.length > 0'],
  ['gradient_bar', 'the gradient read against 0.1 for 0.01', "awk '$1 + 0 >= 0.01'", "awk '$1 + 0 >= 0.1'"],
  ['v6_bound', 'v6\'s shape read without its bound', 'lt "$rel" 0.000244140625', 'lt "$rel" 1'],
  // the reviewer's faults of 2026-12-24 and the per-fault plants loop
  ['quick_plants', 'the kernel\'s planted faults run under --quick', 'elif [ "$QUICK" = 1 ]; then emit "NOT RUN" plants', 'elif false; then emit "NOT RUN" plants'],
  ['standin_plain_green', 'a check made with the stand-in printed plain GREEN', 'greenword() { if [ "$WT_MODE" = standin ]; then', 'greenword() { if false; then'],
  ['gate_count_unread', 'the gate\'s pinned calls equal not read against the count pinned', '[ "$GATE_RC" = 0 ] && [ -n "$calls" ] && [ "$a" = "$b" ] &&', '[ "$GATE_RC" = 0 ] && [ -n "$calls" ] &&'],
  ['plants_control_unread', 'the planted faults read on a control that is not green', 'if ! gate_green; then emit RED plants', 'if false; then emit RED plants'],
  ['plants_first_only', 'only the first planted fault run', 'for nm in "${PNAMES[@]}"; do', 'for nm in "${PNAMES[@]:0:1}"; do'],
  ['plants_never_unread', 'a test no fault turns red left unread', '[ "$caught" = "$total" ] && [ -z "$never" ]; then', '[ "$caught" = "$total" ]; then'],
  ['plants_byte_as_module', 'a one-byte fault read as a module', 'garg=(--from "build/plantrsn_$nm")', 'garg=("build/plantrsn_$nm/kernel_rsn.wasm")'],
  ['beat_unended_all', 'the beat counts every unended log', "UNENDED=\"$(grep -cE '^not ended: .* \\(arm [ab] s[1-5], 1500 steps of 1500,' <<<\"$PAIRED\")\"", "UNENDED=\"$(grep -c '^not ended:' <<<\"$PAIRED\")\""],
  ['cost_per_seed_absent', 'the seconds a step not printed for each seed', 'on each seed:${per:- none}', ''],
  ['same_unended_red', 'a pair with an unended log printed RED', 'if [ "$ok" = 1 ] && [ "$open" = 1 ]; then emit "NOT RUN" same-logs', 'if false; then emit "NOT RUN" same-logs'],
];

// each run of the tests is its own slot command when PLANTS_SLOT names the slot wrapper (SLOTS=2)
const SLOT = process.env.PLANTS_SLOT ? [process.env.PLANTS_SLOT, process.execPath] : [process.execPath];
const tests = (script) => spawnSync(SLOT[0], [...SLOT.slice(1), TESTS], { encoding: 'utf8', env: { ...process.env, SLOTS: '2', SCORECARD: script, SCORECARD_REASON_DIR: HERE } });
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
