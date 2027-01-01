// The planted faults of the books of a fusion (briefs/FUSE.md, part 5). Each edit is one match in a copy of src_s3f/ (or
// of S3's table or S3c's fragment beside it); the module is built and gate3f.mjs is run on it. A plant that nothing
// catches is a missing test. usage: node plants3f.mjs [name ...]
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const F = '95f_fuse3.wat', M = '00_memory.wat', T = '96_table3n.wat', C = '95c_closed3.wat';
const OLDER = { [T]: 'src', [C]: 'src_s3c' };
const book = (k) => `(if (i32.ne (call $f_${k} (i32.const 0)) (call $f_${k} (i32.const 1))) (then (return (i32.const ${1 + ['sets', 'words', 'beats', 'places'].indexOf(k)}))))`;
const four = ['sets', 'words', 'beats', 'places'].map(book);
const PLANTS = [
  ['beats_without_words', F, '(i32.add (local.get $q) (i32.mul (i32.const 2) (local.get $w)))', '(local.get $q)'],
  ['places_once_a_word', F, '(i32.mul (local.get $n) (i32.mul (i32.const 2) (local.get $w)))', '(i32.mul (local.get $n) (local.get $w))'],
  ['electrons_not_in_words', F, '(i32.add (local.get $w) (local.get $e))', '(local.get $w)'],
  ['electrons_as_sets', F, '(i32.div_u (local.get $w) (i32.const 3))', '(i32.add (i32.div_u (local.get $w) (i32.const 3)) (local.get $e))'],
  ['n_left_out_of_a_book', F, '(i32.mul (local.get $n) (i32.div_u (local.get $w) (i32.const 3)))', '(i32.div_u (local.get $w) (i32.const 3))'],
  ['n_left_out_of_over', F, '(f64.mul (f64.convert_i32_s (local.get $n)) (f64.load offset=32 (global.get $SET3)))', '(f64.load offset=32 (global.get $SET3))'],
  ['atom_to_the_other_side', F, '  (local.set $p (call $f_side (local.get $s)))\n  (if (call $f_full (local.get $p)\n', '  (local.set $s (i32.xor (local.get $s) (i32.const 1)))\n  (local.set $p (call $f_side (local.get $s)))\n  (if (call $f_full (local.get $p)\n'],
  ['quark_taken_free', F, '(if (i32.rem_u (local.get $t) (i32.const 3))', '(if (i32.eq (local.get $t) (i32.const 1))'],
  ['word_seven_with_a_beat', F, '(i32.shr_u (local.get $w) (i32.const 3))', '(i32.ge_u (local.get $w) (i32.const 7))'],
  ['positron_with_no_place', F, '(i32.mul (local.get $n) (local.get $t))', '(i32.mul (local.get $n) (select (i32.const 0) (local.get $t) (i32.eq (local.get $w) (i32.const 15))))'],
  ['neutrinos_from_word_zero', F, '(if (i32.eq (local.get $w) (i32.const 8))', '(if (i32.eqz (local.get $w))'],
  ['sets_left_out', F, `  ${four[0]}\n`, ''],
  ['words_left_out', F, `  ${four[1]}\n`, ''],
  ['beats_left_out', F, `  ${four[2]}\n`, ''],
  ['places_left_out', F, `  ${four[3]}\n`, ''],
  ['last_book_named', F, four.join('\n  '), [...four].reverse().join('\n  ')],
  ['energy_sign_turned', F, '(f64.sub (f64.load offset=64 (global.get $FUSE3)) (f64.load offset=72 (global.get $FUSE3)))', '(f64.sub (f64.load offset=72 (global.get $FUSE3)) (f64.load offset=64 (global.get $FUSE3)))'],
  ['energy_mev_in_u', F, '(f64.mul (local.get $u) (f64.load offset=16 (global.get $NUC3)))', '(local.get $u)'],
  ['no_row_closed_at_zero', F, '(i32.or (i32.load offset=28 (global.get $FUSE3)) (i32.load offset=60 (global.get $FUSE3)))', '(i32.const 0)'],
  ['n_of_zero_taken', F, '(i32.ge_s (local.get $n) (i32.const 1))', '(i32.ge_s (local.get $n) (i32.const 0))'],
  ['n_past_4096_taken', F, '(i32.le_s (local.get $n) (i32.const 4096))', '(i32.le_s (local.get $n) (i32.const 4097))'],
  ['refusal_not_counted', F, '(i32.add (i32.load offset=100 (global.get $FUSE3)) (i32.const 1)))  ;; refusals', '(i32.load offset=100 (global.get $FUSE3)))'],
  ['code_not_kept', F, '  (i32.store offset=104 (global.get $FUSE3) (local.get $code))  ;; why\n', ''],
  ['refused_call_writes', F, '(then (return (call $f_refuse (i32.const 7)))))', '(then (i32.store offset=4 (global.get $FUSE3) (i32.const 1)) (return (call $f_refuse (i32.const 7)))))'],
  ['call_after_the_close_taken', F, '  ;; 1. the checks; t is the word\'s count of places\n  (if (call $f_closed) (then (return (call $f_refuse (i32.const 6)))))\n', ''],
  ['begin_keeps_a_book', F, '(call $f_clear (i32.const 0) (i32.const 100))', '(call $f_clear (i32.const 4) (i32.const 100))'],
  ['begin_clears_the_refusals', F, '(call $f_clear (i32.const 0) (i32.const 100))', '(call $f_clear (i32.const 0) (i32.const 104))'],
  ['neutrinos_exchanged', F, '(i32.sub (i32.load offset=56 (global.get $FUSE3)) (i32.load offset=24 (global.get $FUSE3)))', '(i32.sub (i32.load offset=24 (global.get $FUSE3)) (i32.load offset=56 (global.get $FUSE3)))'],
  ['empty_side_looked_for_out_alone', F, '(i32.or (i32.eqz (call $f_words (i32.const 0))) (i32.eqz (call $f_words (i32.const 1))))', '(i32.eqz (call $f_words (i32.const 1)))'],
  ['no_row_looked_for_out_alone', F, '(i32.or (i32.load offset=28 (global.get $FUSE3)) (i32.load offset=60 (global.get $FUSE3)))', '(i32.load offset=60 (global.get $FUSE3))'],
  ['free_word_past_the_bound', F, '  (if (call $f_full (local.get $p) (local.get $n)) (then (return (call $f_refuse (i32.const 4)))))\n', ''],
  ['table_one_byte', T, null, null],
  ['neutron_as_proton', C, '(select (i32.const 13) (i32.const 5)', '(select (i32.const 13) (i32.const 13)'],
  ['one_page_more', M, '483 483)', '484 484)'],
];
const run = (cmd, args) => new Promise((done) => execFile(cmd, args, { encoding: 'utf8', cwd: here }, (err, out, e2) => done({ code: err ? err.code : 0, out, e2 })));
async function plant([name, file, from, to]) {
  const dir = join(here, 'build', `plant3f_${name}`);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(join(here, 'src_s3f'))) fs.copyFileSync(join(here, 'src_s3f', f), join(dir, f));
  if (OLDER[file]) fs.copyFileSync(join(here, OLDER[file], file), join(dir, file));
  let s = fs.readFileSync(join(dir, file), 'utf8');
  if (from === null) { // the lowest bit of oxygen-16's declared mass
    const i = s.indexOf('"') + 1 + 3 * (64 + 7 * 32 + 16);
    s = s.slice(0, i + 1) + (parseInt(s.slice(i + 1, i + 3), 16) ^ 1).toString(16).padStart(2, '0') + s.slice(i + 3);
  } else {
    if (s.split(from).length !== 2) return `NO EDIT ${name}: ${s.split(from).length - 1} matches`;
    s = s.replace(from, () => to);
  }
  fs.writeFileSync(join(dir, file), s);
  const wasm = join(dir, `plant3f_${name}.wasm`); // its own name, so that builds side by side stage apart
  const b = await run('bash', ['build_s3f.sh', wasm, dir]);
  if (b.code) return `NO BUILD ${name}: ${b.e2.trim().split('\n').pop()}`;
  const g = await run(process.execPath, ['gate3f.mjs', wasm]);
  const red = [...g.out.matchAll(/^(F\d) [^:]*: FAIL/gm)].map((m) => m[1]);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.rmSync(join(here, 'build', `src_s3f_plant3f_${name}`), { recursive: true, force: true });
  fs.rmSync(join(here, 'build', `plant3f_${name}.wat`), { force: true });
  return red.length ? `CAUGHT ${name}: red ${red.join(',')}` : `MISSED ${name}`;
}
const named = process.argv.slice(2);
const todo = PLANTS.filter((p) => !named.length || named.includes(p[0]));
const out = [];
for (let i = 0; i < todo.length; i += 3) out.push(...await Promise.all(todo.slice(i, i + 3).map(plant)));
console.log(out.join('\n'));
const caught = out.filter((l) => l.startsWith('CAUGHT')).length;
console.log(`S3f plants: ${caught}/${todo.length}`);
process.exit(caught === todo.length ? 0 : 1);
