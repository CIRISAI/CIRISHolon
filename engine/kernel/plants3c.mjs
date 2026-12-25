// The planted faults of the nucleus from closed sets (briefs/NUCLEUS.md, part 5). Each edit is one match in a copy of
// src_s3c/ (or of S3's table beside it); the module is built and gate3c.mjs is run on it. A plant that nothing catches
// is a missing test. usage: node plants3c.mjs [name ...]
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const C = '95c_closed3.wat', M = '00_memory.wat', T = '96_table3n.wat';
const PLANTS = [
  ['beat_not_counted', C, '(i32.mul (i32.const 6) (i32.shr_u (local.get $w) (i32.const 3)))', '(i32.const 0)'],
  ['places_counted_once', C, '(i32.mul (i32.const 2) (i32.popcnt', '(i32.mul (i32.const 1) (i32.popcnt'],
  ['no_minus_six', C, '(i32.and (local.get $w) (i32.const 7)))))\n    (i32.const 6)))', '(i32.and (local.get $w) (i32.const 7)))))\n    (i32.const 0)))'],
  ['word_past_fifteen_taken', C, '(if (i32.ge_u (local.get $w) (i32.const 16)) (then (return (call $c_refuse', '(if (i32.gt_u (local.get $w) (i32.const 16)) (then (return (call $c_refuse'],
  ['set_word_past_fifteen_taken', C, '(i32.lt_u (local.get $w) (i32.const 16))', '(i32.const 1)'],
  ['colour_rule_left_out', C, '          (i32.xor (local.get $w2) (i32.const 7)))\n        (i32.const 7))\n      (i32.const 7))))', '          (i32.xor (local.get $w2) (i32.const 7)))\n        (i32.const 0))\n      (i32.const 0))))'],
  ['quark_rule_left_out', C, '(i32.eq (i32.popcnt (i32.and (local.get $w) (i32.const 7))) (i32.const 2))))', '(i32.const 1)))'],
  ['two_of_one_colour_taken', C, '(i32.or (i32.xor (local.get $w0) (i32.const 7)) (i32.xor (local.get $w1) (i32.const 7)))', '(i32.or (i32.xor (local.get $w0) (i32.const 7)) (i32.const 6))'],
  ['neutron_as_proton', C, '(select (i32.const 13) (i32.const 5)', '(select (i32.const 13) (i32.const 13)'],
  ['proton_and_neutron_exchanged', C, '(select (i32.const 13) (i32.const 5)', '(select (i32.const 5) (i32.const 13)'],
  ['loop_one_short', C, '(br_if $done (i32.ge_s (local.get $i) (local.get $a)))', '(br_if $done (i32.ge_s (local.get $i) (i32.sub (local.get $a) (i32.const 1))))'],
  ['z_past_a_taken', C, '(i32.gt_s (local.get $z) (local.get $a))', '(i32.const 0)'],
  ['a_past_512_taken', C, '(i32.gt_s (local.get $a) (i32.const 512))', '(i32.gt_s (local.get $a) (i32.const 513))'],
  ['mass_not_over_three', C, '(f64.div (f64.convert_i32_u (i32.load offset=4 (global.get $SET3))) (f64.const 3.0))', '(f64.convert_i32_u (i32.load offset=4 (global.get $SET3)))'],
  ['electrons_from_words', C, '(i32.div_s (local.get $q) (i32.sub (i32.const 0) (call $c_q6 (i32.const 0))))', '(i32.div_s (local.get $n) (i32.const 3))'],
  ['row_by_charge_alone', C, '(i32.eq (i32.load offset=4 (local.get $p)) (i32.div_u (local.get $n) (i32.const 3)))', '(i32.const 1)'],
  ['row_left_standing', C, '  (i32.store offset=12 (global.get $SET3) (i32.const 0))  ;; row1\n', ''],
  ['over_sign_turned', C, '(f64.sub (f64.load offset=16 (local.get $p)) (f64.convert_i32_u (i32.div_u (local.get $n) (i32.const 3))))', '(f64.sub (f64.convert_i32_u (i32.div_u (local.get $n) (i32.const 3))) (f64.load offset=16 (local.get $p)))'],
  ['over_mev_in_u', C, '(f64.mul (local.get $over) (f64.load offset=16 (global.get $NUC3)))', '(local.get $over)'],
  ['refusal_not_counted', C, '(i32.add (i32.load offset=16 (global.get $SET3)) (i32.const 1)))  ;; refusals', '(i32.load offset=16 (global.get $SET3)))'],
  ['code_not_kept', C, '  (i32.store offset=20 (global.get $SET3) (local.get $code))  ;; why\n', ''],
  ['refused_close_writes', C, '(then (return (call $c_refuse (i32.const 2) (i32.const 0)))))', '(then (i32.store offset=4 (global.get $SET3) (i32.const 0)) (return (call $c_refuse (i32.const 2) (i32.const 0)))))'],
  ['table_one_byte', T, null, null],
  ['one_page_more', M, '483 483)', '484 484)'],
];
const run = (cmd, args) => new Promise((done) => execFile(cmd, args, { encoding: 'utf8', cwd: here }, (err, out, e2) => done({ code: err ? err.code : 0, out, e2 })));
async function plant([name, file, from, to]) {
  const dir = join(here, 'build', `plant3c_${name}`);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(join(here, 'src_s3c'))) fs.copyFileSync(join(here, 'src_s3c', f), join(dir, f));
  if (file === T) fs.copyFileSync(join(here, 'src', T), join(dir, T));
  let s = fs.readFileSync(join(dir, file), 'utf8');
  if (from === null) { // the lowest bit of oxygen-16's declared mass
    const i = s.indexOf('"') + 1 + 3 * (64 + 7 * 32 + 16);
    s = s.slice(0, i + 1) + (parseInt(s.slice(i + 1, i + 3), 16) ^ 1).toString(16).padStart(2, '0') + s.slice(i + 3);
  } else {
    if (s.split(from).length !== 2) return `NO EDIT ${name}: ${s.split(from).length - 1} matches`;
    s = s.replace(from, () => to);
  }
  fs.writeFileSync(join(dir, file), s);
  const wasm = join(dir, `plant3c_${name}.wasm`); // its own name, so that builds side by side stage apart
  const b = await run('bash', ['build_s3c.sh', wasm, dir]);
  if (b.code) return `NO BUILD ${name}: ${b.e2.trim().split('\n').pop()}`;
  const g = await run(process.execPath, ['gate3c.mjs', wasm]);
  const red = [...g.out.matchAll(/^(C\d) [^:]*: FAIL/gm)].map((m) => m[1]);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.rmSync(join(here, 'build', `src_s3c_plant3c_${name}`), { recursive: true, force: true });
  fs.rmSync(join(here, 'build', `plant3c_${name}.wat`), { force: true });
  return red.length ? `CAUGHT ${name}: red ${red.join(',')}` : `MISSED ${name}`;
}
const named = process.argv.slice(2);
const todo = PLANTS.filter((p) => !named.length || named.includes(p[0]));
const out = [];
for (let i = 0; i < todo.length; i += 3) out.push(...await Promise.all(todo.slice(i, i + 3).map(plant)));
console.log(out.join('\n'));
const caught = out.filter((l) => l.startsWith('CAUGHT')).length;
console.log(`S3c plants: ${caught}/${todo.length}`);
process.exit(caught === todo.length ? 0 : 1);
