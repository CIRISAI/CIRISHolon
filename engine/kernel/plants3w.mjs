// The planted faults of the nucleus's weak side (briefs/WEAK.md, part 5), in the brief's order. Each is one edit, of
// one match, in a copy of src_s3w/ (or of S3's table beside it); the module is built and gate3w.mjs is run on it. A
// row names the test that reads what its fault breaks. A fault is caught when that test is red, and every red test is
// printed. A plant that nothing catches is a missing test. A copy with no fault is built and read first, and it is
// green. The build and W11 want wasm-tools on the path. usage: node plants3w.mjs [name ...]
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const W = '95w_weak3.wat', M = '00_memory.wat', T = '96_table3n.wat';
const READER = '(i32.const 0) (i32.const 1) (i32.const 1) (i32.const 1)'; // the reader's small turn, on three axes
const LAST = '(i32.eq (i32.rem_u (local.get $s) (i32.const 5)) (i32.const 4))'; // 1 after a frame's last hop
const TOPS = (a, b) => `(i32.store offset=${a} (global.get $WEAK)
    (i32.mul (i32.mul (i32.const -2) (local.get $g)) (i32.add (local.get $g) (local.get $f))))  ;; A
  ;; B = 2g(g − f)
  (i32.store offset=${b} (global.get $WEAK)`; // where A is laid and where B is
const PLANTS = [
  ['reader_once_a_frame', 'W2', W, READER, `(i32.const 0) ${LAST} ${LAST} ${LAST}`],
  ['reader_about_one_axis', 'W2', W, READER, '(i32.const 0) (i32.const 1) (i32.const 0) (i32.const 0)'],
  ['one_hops_weight_changed', 'W2', W, '0x45a54_', '0x45654_'],
  ['two_hops_exchanged', 'W2', W, '0x45a54_', '0x54a54_'],
  ['hand_from_the_beats_sign', 'W2', W,
    '(select (i32.const 1) (i32.const -1) (i32.gt_s (local.get $read) (i32.const 0)))', '(local.get $q0)'],
  ['the_papers_rule', 'W2', W,
    '(i32.gt_s (i32.mul (local.get $read) (local.get $q0)) (i32.const 0))', '(i32.eq (local.get $q0) (i32.const 1))'],
  ['act_on_the_places', 'W3', W,
    '(i32.xor (local.get $w) (i32.const 8))', '(i32.xor (local.get $w) (i32.const 7))'],
  ['act_on_every_corner', 'W3', W,
    '  (if (i32.eqz (i32.load offset=12 (global.get $WEAK))) (then (return (i32.const -1))))\n', ''],
  ['half_not_written_back', 'W3', W,
    '(i32.xor (call $w_act (i32.xor (local.get $w) (i32.const 15))) (i32.const 15))',
    '(call $w_act (i32.xor (local.get $w) (i32.const 15)))'],
  ['gone6_with_its_sign_turned', 'W4', W,
    '(i32.sub (local.get $before) (i32.load offset=28 (global.get $WEAK)))',
    '(i32.sub (i32.load offset=28 (global.get $WEAK)) (local.get $before))'],
  ['kind_1_at_every_charge_over_0', 'W4', W,
    '(i32.eq (local.get $beats) (i32.const 2))', '(i32.gt_s (i32.load offset=28 (global.get $WEAK)) (i32.const 0))'],
  ['the_two_kinds_even', 'W5', W, '(select (i32.const -1) (i32.const 1) (local.get $u))', '(i32.const 1)'],
  ['G_without_its_spins', 'W5', W,
    '(i32.add (local.get $G) (i32.mul (local.get $to) (local.get $spin)))',
    '(i32.add (local.get $G) (local.get $to))'],
  ['moments_with_one_charge', 'W5', W, '(select (i32.const -1) (i32.const 2) (local.get $down))', '(i32.const 2)'],
  ['same_as_minus_1', 'W6', W,
    '(i32.mul (call $w_h (i32.const 14)) (call $w_h (i32.const 0)))',
    '(i32.sub (i32.const 0) (i32.mul (call $w_h (i32.const 14)) (call $w_h (i32.const 0))))'],
  ['A_and_B_exchanged', 'W6', W, TOPS(68, 72), TOPS(72, 68)],
  ['one_square_and_not_three', 'W6', W,
    '(i32.mul (i32.const 3) (i32.mul (local.get $g) (local.get $g)))', '(i32.mul (local.get $g) (local.get $g))'],
  ['neutrons_mass_from_the_count', 'W7', W,
    '(f64.load offset=8 (global.get $NUC3))', '(f64.convert_i32_s (call $c_count (i32.const 0) (i32.const 1)))'],
  ['radius_without_its_root', 'W7', W,
    '(f64.mul (f64.sqrt (f64.div (f64.const 5.0) (f64.const 3.0))) (f64.load offset=24 (local.get $p)))',
    '(f64.load offset=24 (local.get $p))'],
  ['one_charge_more', 'W7', W,
    '(f64.convert_i32_s (i32.sub (local.get $zm) (i32.const 1)))', '(f64.convert_i32_s (local.get $zm))'],
  ['positron_under_two_masses', 'W7', W,
    '(f64.le (local.get $q) (f64.mul (f64.const 2.0) (local.get $m)))', '(f64.le (local.get $q) (local.get $m))'],
  ['light_with_its_sign_turned', 'W8', W,
    '(f64.convert_i32_s (i32.sub (i32.const 0) (local.get $way)))', '(f64.convert_i32_s (local.get $way))'],
  ['the_sums_weights_exchanged', 'W1', W,
    '(select (f64.const 4.0) (f64.const 2.0) (i32.and', '(select (f64.const 2.0) (f64.const 4.0) (i32.and'],
  ['rate_without_its_spin_part', 'W8', W,
    '(i32.mul (i32.const 3) (i32.mul (local.get $G) (local.get $G)))', '(i32.const 0)'],
  ['refusal_not_counted', 'W9', W,
    '(i32.add (i32.load offset=88 (global.get $WEAK)) (i32.const 1))', '(i32.load offset=88 (global.get $WEAK))'],
  ['table_one_byte', 'W10', T, null, null],
  ['one_page_more', 'W11', M, '483 483)', '484 484)'],
];
const run = (cmd, args) => spawnSync(cmd, args, { encoding: 'utf8', cwd: here });
function plant([name, test, file, from, to]) {
  const own = `plant3w_${name}`, dir = join(here, 'build', own), wasm = join(dir, `${own}.wasm`);
  const made = [own, `src_s3w_${own}`, `${own}.wat`].map((p) => join(here, 'build', p));
  const clear = () => { for (const p of made) fs.rmSync(p, { recursive: true, force: true }); };
  const end = (caught, say) => { clear(); console.log(say); return caught; };
  clear();
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(join(here, 'src_s3w'))) fs.copyFileSync(join(here, 'src_s3w', f), join(dir, f));
  if (file === T) fs.copyFileSync(join(here, 'src', T), join(dir, T));
  if (file) {
    let s = fs.readFileSync(join(dir, file), 'utf8');
    if (from === null) { // the lowest bit of oxygen-16's declared mass
      const i = s.indexOf('"') + 2 + 3 * (64 + 7 * 32 + 16), byte = parseInt(s.slice(i, i + 2), 16) ^ 1;
      s = s.slice(0, i) + byte.toString(16).padStart(2, '0') + s.slice(i + 2);
    } else {
      if (s.split(from).length !== 2) return end(false, `NO EDIT ${name}: ${s.split(from).length - 1} matches`);
      s = s.replace(from, () => to);
    }
    fs.writeFileSync(join(dir, file), s);
  }
  const b = run('bash', ['build_s3w.sh', wasm, dir]);
  if (b.status !== 0) return end(false, `NO BUILD ${name}: ${b.stderr.trim().split('\n').pop()}`);
  const g = run(process.execPath, ['gate3w.mjs', wasm]).stdout;
  if (!/^S3w kernel gates: \d+\/11 \(/m.test(g)) return end(false, `NO GATE ${name}`);
  const red = [...g.matchAll(/^(W\d+) [^:\n]*: FAIL/gm)].map((m) => m[1]);
  if (!file) {
    const same = fs.readFileSync(wasm).equals(fs.readFileSync(join(here, 'kernel_s3w.wasm')));
    return end(!red.length, `the copy with no fault: ${red.length ? `red ${red}` : 'green'}, and its bytes are `
      + `${same ? '' : 'not '}kernel_s3w.wasm's`);
  }
  if (red.includes(test)) return end(true, `CAUGHT ${name} by ${test}: red ${red}`);
  return end(false, `MISSED ${name}: ${test} is green, red ${red.length ? red : 'none'}`);
}
const named = process.argv.slice(2), unknown = named.filter((n) => !PLANTS.some((p) => p[0] === n));
if (unknown.length) { console.log(`no fault is named ${unknown.join(', ')}`); process.exit(1); }
if (!plant(['no_fault'])) process.exit(1);
const todo = PLANTS.filter((p) => !named.length || named.includes(p[0]));
const caught = todo.filter((p) => plant(p)).length;
console.log(`S3w plants: ${caught}/${todo.length}`);
process.exit(caught === todo.length ? 0 : 1);
