// The planted faults of the looks, of the clocks they pick and of the beat (briefs/LOOKS.md, part 5): the pushes and
// their weights, 6; the looks and the bars, 5; the beat and its end, 2; the list of a beat's pairs, 1; the files, 1.
// A fault is an edit of a copy of src_s5o/, each text of it of one match. The module is built under its own name and
// gate5o.mjs is run on it, without the cost and the older gate. A fault is caught when any test is red. A plant that
// nothing catches is a missing test. The module with no fault is built and read first, and it is green.
// usage: node plants5o.mjs [name ...] [--edits]
// A row is the fault's name, the brief's words, the file, and the edit: each text as it stands and the text in its
// place. A row whose text does not match once is told as NO EDIT and is not caught. Two modules are gated side by
// side. --edits matches the texts and builds nothing.
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const V = '9v_look5.wat', W = '99_water5.wat', M = '00_memory.wat';
const PLANTS = [
  // the pushes and their weights
  ['far_once_a_beat', 'the far pushed once a beat', V,
    '(select (f64.const 0.0) (f64.convert_i32_u (local.get $m)) (local.get $s))',
    '(select (f64.const 0.0) (f64.const 1.0) (local.get $s))'],
  ['far_at_every_step', 'the far pushed at every step', V,
    '(select (f64.const 0.0) (f64.convert_i32_u (local.get $m)) (local.get $s))', '(f64.const 1.0)'],
  ['weights_slope_left_out', 'the weight\'s slope left out', W,
    '(f64.mul (f64.mul (f64.mul (local.get $u) (local.get $wd)) (local.get $rise))',
    '(f64.mul (f64.mul (f64.const 0.0) (local.get $rise))'],
  ['s_for_1_less_s', '`s` for `1 − s`', W,
    '(f64.sub (f64.const 1.0)\n                                (f64.mul (f64.mul (local.get $wq) (local.get $wt))',
    '(f64.add (f64.const 0.0)\n                                (f64.mul (f64.mul (local.get $wq) (local.get $wt))'],
  // the site pairs' forces take the weight before the contact's join them, and nothing after
  ['contact_at_weight_1', 'the contact left at weight 1', W,
    '(call $o_weigh (local.get $wp)', '(call $o_weigh (f64.const 1.0)',
    '(call $o_times (local.get $wp))', '(call $o_times (f64.const 1.0))',
    '(if (i32.and\n                  (i32.and (local.get $cross) (i32.eqz (f64.ge',
    '(if (local.get $split) (then (call $o_times (local.get $wp))))\n            '
    + '(if (i32.and\n                  (i32.and (local.get $cross) (i32.eqz (f64.ge'],
  ['third_between_its_looks', 'the third water at weight 1 between its looks', V,
    '(select (f64.const 0.0) (f64.convert_i32_u (local.get $per))',
    '(select (f64.const 1.0) (f64.convert_i32_u (local.get $per))'],
  // the looks and the bars
  ['middle_look_once', 'the middle look taken once', V,
    '(f64.mul (f64.const 2.0) (f64.load (i32.add (local.get $at) (local.get $far))))',
    '(f64.load (i32.add (local.get $at) (local.get $far)))'],
  ['last_look_left_out', 'the last look left out', V,
    '(f64.load (i32.add (local.get $at) (i32.shl (local.get $far) (i32.const 1))))', '(f64.const 0.0)'],
  ['bars_changed_about', 'the two bars changed about', V,
    '(f64.div (local.get $e) (f64.const 6.0))', '(f64.div (local.get $e) (f64.const 16.00))',
    '(f64.div (local.get $e) (f64.const 16.0))', '(f64.div (local.get $e) (f64.const 6.0))'],
  ['whole_not_made_again', 'the whole pass not made again after a look', V,
    '(drop (call $m_forces))\n  (i64.store offset=88', '(i64.store offset=88'],
  ['potential_of_the_next_look', 'the potential of the next look', W,
    '(f64.add (f64.load offset=64 (global.get $OW5)) (f64.load offset=920 (global.get $HEAD0)))',
    '(f64.add (f64.load offset=752 (global.get $HEAD0)) (f64.load offset=920 (global.get $HEAD0)))'],
  // the beat and its end
  ['count_not_begun_again', 'the count of a beat not begun again', V,
    '(i32.store offset=16 (global.get $OW5) (i32.const 0))  ;; s', ''],
  ['clock_kept', 'a clock kept through a new scene', W,
    '(call $m_zero (global.get $MTYPE5) (global.get $IDX_BYTES))\n  (call $o_close))',
    '(call $m_zero (global.get $MTYPE5) (global.get $IDX_BYTES)))'],
  // the list, which the build adds to the brief: 0.09, the square of 0.3 angstrom
  ['list_kept_while_oxygens_move', 'the list read past an oxygen\'s 0.3 angstrom', V,
    '(f64.const 0x1.6e978d4fdf3b6p-4)', '(f64.const inf)'],
  // the files
  ['one_page_more', 'one page more', M, '1597 1597)', '1598 1598)'],
];
const run = (cmd, args) => new Promise((done) => {
  execFile(cmd, args, { encoding: 'utf8', cwd: here, timeout: 400000 }, (err, out, e2) => {
    done({ code: err ? (err.code ?? 'stopped') : 0, out, e2 });
  });
});
// the text of a file with a fault's edits in it, or why it takes none
function edited(file, edits) {
  const path = join(here, 'src_s5o', file);
  if (edits[0] === null) return { no: `no text of ${file} is named` };
  if (!fs.existsSync(path)) return { no: `${file} is absent` };
  const was = fs.readFileSync(path, 'utf8');
  let s = was;
  if (typeof edits[0] === 'function') s = edits[0](s);
  else for (let i = 0; i < edits.length; i += 2) {
    const n = s.split(edits[i]).length - 1;
    if (n !== 1) return { no: `${n} matches of ${JSON.stringify(edits[i].slice(0, 60))}` };
    s = s.replace(edits[i], () => edits[i + 1]);
  }
  return s === was ? { no: 'the text is as it was' } : { s };
}
async function plant([name, words, file, ...edits]) {
  // its own name, so that builds side by side stage apart
  const own = `plant5o_${name}`, dir = join(here, 'build', own);
  const clear = () => {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(join(here, 'build', `src_s5o_${own}`), { recursive: true, force: true });
    fs.rmSync(join(here, 'build', `${own}.wat`), { force: true });
  };
  clear();
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(join(here, 'src_s5o'))) fs.copyFileSync(join(here, 'src_s5o', f), join(dir, f));
  if (file) {
    const { s, no } = edited(file, edits);
    if (no) { clear(); return { name, say: `NO EDIT ${name}: ${no}` }; }
    fs.writeFileSync(join(dir, file), s);
  }
  const wasm = join(dir, `${own}.wasm`), b = await run('bash', ['build_s5o.sh', wasm, dir]);
  if (b.code) { clear(); return { name, say: `NO BUILD ${name}: ${b.e2.trim().split('\n').pop()}` }; }
  const g = await run(process.execPath, ['gate5o.mjs', wasm, '--no-cost', '--no-older']);
  const red = [...g.out.matchAll(/^(O\d) [^:]*: FAIL/gm)].map((m) => m[1]);
  clear();
  if (!/^S5o kernel gates: /m.test(g.out)) {
    return { name, say: `NO GATE ${name}: ${String(g.e2 || g.out || g.code).trim().split('\n').pop()}` };
  }
  const say = red.length ? `CAUGHT ${name}: red ${red.join(',')}` : `MISSED ${name}: ${words}`;
  return { name, red, out: g.out, say };
}
const args = process.argv.slice(2), named = args.filter((a) => a !== '--edits');
const todo = PLANTS.filter((p) => !named.length || named.includes(p[0]));
const unknown = named.filter((n) => !PLANTS.some((p) => p[0] === n));
if (unknown.length) { console.log(`plants5o: no fault is named ${unknown.join(', ')}`); process.exit(1); }
if (args.includes('--edits')) {
  const no = todo.map(([name, , file, ...e]) => [name, edited(file, e).no]).filter(([, why]) => why);
  no.forEach(([name, why]) => console.log(`NO EDIT ${name}: ${why}`));
  console.log(`S5o edits: ${todo.length - no.length}/${todo.length} match once`);
  process.exit(no.length ? 1 : 0);
}
const control = await plant(['control', 'no fault', null]);
if (!control.red || control.red.length) {
  console.log(`the module with no fault is not green: ${control.say}\n${control.out ?? ''}`);
  process.exit(1);
}
const out = [], left = [...todo.keys()];
await Promise.all([0, 1].map(async () => {
  while (left.length) { const i = left.shift(); out[i] = await plant(todo[i]); }
}));
console.log(out.map((o) => o.say).join('\n'));
const caught = out.filter((o) => o.red?.length), sole = {};
for (const o of caught) if (o.red.length === 1) sole[o.red[0]] = (sole[o.red[0]] ?? 0) + 1;
const alone = Object.entries(sole).sort().map(([g, n]) => `${g} ${n}`).join(', ');
console.log(`caught by one test alone: ${alone || 'none'}`);
console.log(`S5o plants: ${caught.length}/${todo.length}`);
process.exit(caught.length === todo.length ? 0 : 1);
