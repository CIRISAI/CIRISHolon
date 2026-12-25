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
  // line TL (R54): one plant for each test of the tl command
  ['tl_lead_turned', 'TL: a checkpoint\'s L taken as a - b', 'const w = whole(tb, dec) - whole(ta, dec);', 'const w = whole(ta, dec) - whole(tb, dec);'],
  ['tl_level_met', 'TL: the bar met when level', "else barWord = p.c > 0 ? 'MET' : 'MISSED';", "else barWord = p.c >= 0 ? 'MET' : 'MISSED';"],
  ['tl_over_words', 'TL: the answer\'s under and over turned', 'c > 0 ? `${NAME(X)} is under ${NAME(Y)}` : c < 0 ? `${NAME(X)} is over ${NAME(Y)}`', 'c > 0 ? `${NAME(X)} is over ${NAME(Y)}` : c < 0 ? `${NAME(X)} is under ${NAME(Y)}`'],
  ['tl_tie_under', 'TL: a tie at exactly twice the standard error read as under', 'if (S * S * (n - 1) > 4 * Q) return S > 0 ? 1 : -1;', 'if (S * S * (n - 1) >= 4 * Q) return S > 0 ? 1 : -1;'],
  ['tl_four_read', 'TL: the bar read on four seeds', 'if (p.n < TL_SEEDS.length) {', 'if (p.n < 4) {'],
  ['tl_no_checkpoint', 'TL: a log without one checkpoint line read', 'for (const st of TL_STEPS) if (!cps.has(st)) throw', 'for (const st of TL_STEPS) if (false) throw'],
  ['tl_header_any', 'TL: a header other than 6000 steps of 6000 read', 'if (!r.header || r.header.steps !== 6000 || r.header.of !== 6000) {', 'if (!r.header) {'],
  ['tl_last_differs', 'TL: score at step 6000 unlike the last line read', 'if (cps.get(6000) !== S.text) throw', 'if (false) throw'],
  ['tl_arm_differs', 'TL: an arm that differs between header, weights and last line read', 'if (H.arm !== W.arm || W.arm !== S.arm) throw', 'if (false) throw'],
  ['tl_seed_differs', 'TL: a seed that differs between header, weights and last line read', 'if (H.seed !== W.seed || W.seed !== S.seed) throw', 'if (false) throw'],
  ['tl_numbers_differ', 'TL: two numbers counts for one arm read', 'if (had && had.n !== H.numbers) throw', 'if (false) throw'],
  ['tl_two_texts', 'TL: two texts for one run read', 'if (prev.text !== text) throw', 'if (false) throw'],
  ['tl_seed9_counted', 'TL: seed 9 in the bar\'s statistic', "const p = paired(R, { arm: 'a', n: 6000 }, { arm: 'b', n: 6000 }, TL_SEEDS);", "const p = paired(R, { arm: 'a', n: 6000 }, { arm: 'b', n: 6000 }, [...TL_SEEDS, TL_APART]);"],
  ['tl_sign_place', 'TL: the sign change placed at the last checkpoint', 'const p = nz[i - 1], q = nz[i];', 'const p = nz[i - 1], q = nz[nz.length - 1];'],
  ['tl_zero_side', 'TL: an L of 0 taken as a side', 'const nz = ls.filter((x) => x.w !== 0);', 'const nz = ls.filter((x) => x.w >= 0 || x.w < 0);'],
  ['tl_f_turned', 'TL: arm (f) read with X and Y turned', 'const q = paired(R, { arm: \'f\', n: 6000 }, { arm: Y, n: 6000 }, TL_SEEDS);', 'const q = paired(R, { arm: Y, n: 6000 }, { arm: \'f\', n: 6000 }, TL_SEEDS);'],
  // round 1 of the mend (the attack's faults that no test caught, 2026-12-25)
  ['tl_seed9_in_f', 'TL: seed 9 in arm (f)\'s statistics', "const q = paired(R, { arm: 'f', n: 6000 }, { arm: Y, n: 6000 }, TL_SEEDS);", "const q = paired(R, { arm: 'f', n: 6000 }, { arm: Y, n: 6000 }, [...TL_SEEDS, TL_APART]);"],
  ['tl_lead_unit_a', 'TL: L\'s unit taken from (a)\'s score alone', 'const dec = Math.max(decimals(ta), decimals(tb));', 'const dec = decimals(ta);'],
  ['tl_cp_order', 'TL: the checkpoint lines printed in reverse order', 'cp.push(`TL seed', 'cp.unshift(`TL seed'],
  ['tl_header_steps', 'TL: a header of N steps of 6000 with N other than 6000 read', 'r.header.steps !== 6000 || ', ''],
  ['tl_weights_r', 'TL: a weights line not naming arm_<tag>.s<seed>.r6000.bin read', "if (!wm || wm[3] !== 'r' || Number(wm[4]) !== 6000) throw", 'if (!wm) throw'],
  ['tl_last_step', 'TL: a last F2 line at a step other than 6000 read', 'if (r.score.step !== 6000) throw', 'if (false) throw'],
  ['tl_cut_beside', 'TL: a cut copy beside its whole copy passed over', 'if (prev) throw new Error(`${u.file}', 'if (false) throw new Error(`${u.file}'],
  ['tl_cut_inside', 'TL: a log cut inside its last line read as whole', 'if (lastLine === null || !TL_LAST.test(lastLine)) throw', 'if (false) throw'],
  ['tl_seeds_arg', 'TL: --seeds taken', "if (o.seeds !== SEEDS_DEFAULT) throw new Error('tl reads", "if (false) throw new Error('tl reads"],
  // round 2 of the mend: the CR allowed before the last line's end
  ['tl_crlf_refused', 'TL: a log with CR LF line ends refused as cut', "scoring text\\r?$/;", "scoring text$/;"],
];

// planted faults in the kept logs: a copy of logs/f2r6000 with one byte of one log changed or one log taken out, read by the tests
// through TL_LOGS; the test of the kept logs must be red
export const DATA_PLANTS = [
  ['logs_byte', 'one byte of f2-a-s3-r6000.log changed', 'f2-a-s3-r6000.log'],
  // the close of R54: each of the two logs of arm (f) at 6,000 steps on seeds 4 and 5 taken out of the copy
  ['logs_f_s4_gone', 'f2n-f-s4-r6000.log taken out of the kept logs', 'f2n-f-s4-r6000.log', 'drop'],
  ['logs_f_s5_gone', 'f2n-f-s5-r6000.log taken out of the kept logs', 'f2n-f-s5-r6000.log', 'drop'],
];

// each run of the tests is its own slot command when PLANTS_SLOT names the slot wrapper (SLOTS=2)
const SLOT = process.env.PLANTS_SLOT ? [process.env.PLANTS_SLOT, process.execPath] : [process.execPath];
const tests = (script, extra = {}) => spawnSync(SLOT[0], [...SLOT.slice(1), TESTS], { encoding: 'utf8', env: { ...process.env, SLOTS: '2', F2STATS: script, ...extra } });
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
for (const [name, what, file, how] of DATA_PLANTS) {
  const logs = path.join(dir, name);
  fs.cpSync(path.join(HERE, 'logs', 'f2r6000'), logs, { recursive: true });
  const p = path.join(logs, file);
  if (how === 'drop') fs.rmSync(p);
  else { const b = fs.readFileSync(p); b[100] ^= 1; fs.writeFileSync(p, b); }
  const r = tests(path.join(HERE, 'f2stats.mjs'), { TL_LOGS: logs }), reds = red(r);
  const ok = r.status !== 0 && reds.length > 0;
  if (ok) caught++;
  console.log(`${ok ? 'CAUGHT' : 'MISSED'} ${name} (${what}): red ${reds.length ? reds.join('; ') : 'none'}`);
}
const all = PLANTS.length + DATA_PLANTS.length;
console.log(`planted faults caught: ${caught}/${all}`);
fs.rmSync(dir, { recursive: true, force: true });
process.exit(caught === all ? 0 : 1);
