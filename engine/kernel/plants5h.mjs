// The planted faults of the beats (briefs/CELLS.md, part 5). A fault is an edit of a copy of src_s5h/, each text of
// it of one match; or of 00_memory.wat's page count, by an edit of a copy of build_s5h.sh. The module is built under
// its own name and gate5h.mjs is run on it without the cost and without S5f's own scripts. A fault is caught when a
// test is red. A plant that nothing catches is a missing test. The module with no fault is built and read first, and
// it is green.
// usage: node plants5h.mjs [--build-only] [--jobs n] [--first] [name ...]
//   --first runs the pins last and stops at the first of H2 to H7 that is red: a quick reading that says whether the
//   gate's own arithmetic holds the fault without the pins.
// A row is the fault's name, the brief's words, the file, and the edit: each text as it stands and the text in its
// place. A row whose text does not match once is told as NO EDIT and is not caught.
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), B = '9h_beat5.wat', BUILD = 'build_s5h.sh';
const PLANTS = [
  // the walk
  ['last_speed', 'the walk\'s last speed for its mean', B,
    '(local.set $t (f64x2.div (v128.load offset=0x1180E0 (local.get $b)) (local.get $vf)))',
    '(local.set $t (v128.load offset=0x1181C0 (local.get $b)))',
    '(local.set $t (f64x2.div (v128.load offset=0x118380 (local.get $b)) (local.get $vf)))',
    '(local.set $t (v128.load offset=0x118460 (local.get $b)))',
    '(local.set $t (f64x2.div (v128.load offset=0x118620 (local.get $b)) (local.get $vf)))',
    '(local.set $t (v128.load offset=0x118700 (local.get $b)))'],
  ['last_pressure', 'its last pressure for its mean', B,
    '(f64x2.add (v128.load offset=0x1189A0 (local.get $b)) (local.get $q))', '(local.get $q)',
    '(v128.and (f64x2.div (v128.load offset=0x1189A0 (local.get $b)) (local.get $vf))',
    '(v128.and (v128.load offset=0x1189A0 (local.get $b))'],
  ['no_squeeze', 'no squeeze', B, '(f64x2.pmax (v128.const f64x2 0 0)', '(f64x2.mul (v128.const f64x2 0 0)'],
  ['push_first', 'the push before the pressure', B,
    '(v128.store offset=0x1188C0 (local.get $b) (local.get $p))',
    '(local.set $s (v128.load offset=0x1188C0 (local.get $b)))\n(v128.store offset=0x1188C0 (local.get $b) (local.get $p))',
    ';; the lower x faces\n', '(local.set $q (local.get $s))\n'],
  ['downwind', 'the donor downwind', B,
    '(f64x2.gt (local.get $u1) (v128.const f64x2 0 0))', '(f64x2.lt (local.get $u1) (v128.const f64x2 0 0))',
    '(f64x2.gt (local.get $v1) (v128.const f64x2 0 0))', '(f64x2.lt (local.get $v1) (v128.const f64x2 0 0))',
    '(f64x2.gt (local.get $w1) (v128.const f64x2 0 0))', '(f64x2.lt (local.get $w1) (v128.const f64x2 0 0))'],
  ['no_src', 'no `src`', B, '(v128.and (local.get $x) (local.get $g))', '(v128.const i64x2 0 0)'],
  ['src_by_D', '`src` by `D` for `Dp`', B,
    '(call $b_lay (local.get $K) (local.get $h)', '(call $b_lay (local.get $K) (local.get $D)'],
  // the beat's passes
  ['miss_whole', '`miss` at weight 1', B,
    '(f64.div (f64.add (local.get $fm) (f64.const 1)) (f64.mul (f64.const 2) (local.get $fm)))', '(f64.const 1)'],
  ['work_after_the_read', 'the work after the read', B,
    '  (call $b_work (local.get $K) (local.get $D))\n', '',
    '  (call $f_read)\n', '  (call $f_read)\n  (call $b_work (local.get $K) (local.get $D))\n'],
  ['q_kept', '`Q` kept', B, '(call $m_zero (global.get $aQ) (local.get $nc8))', ''],
  ['slip_once', 'the slip once a beat', B,
    '(call $b_slip (local.get $dt) (local.get $m))', '(call $f_exch (local.get $D))'],
  ['cap_an_eighth', 'the cap an eighth at every `m`', B,
    '(f64.mul (f64.const 0.125) (local.get $fm))', '(f64.const 0.125)'],
  // the looks: two at once, and one alone where a pair is over the greatest so far
  ['middle_look_once', 'the middle look taken once', B,
    '(f64x2.mul (f64x2.sub (local.get $t1) (v128.load offset=0x78000 (local.get $s))) (local.get $vr))',
    '(f64x2.mul (v128.load offset=0x78000 (local.get $s)) (local.get $vr))',
    '(f64.mul (f64.sub (f64.load offset=0xA0000 (local.get $s)) (f64.load offset=0x78000 (local.get $s)))',
    '(f64.mul (f64.load offset=0x78000 (local.get $s))'],
  ['unequal_beats', 'unequal beats not weighed', B,
    '(call $b_looks (f64.div (local.get $D) (local.get $h)))', '(call $b_looks (f64.const 1))'],
  ['never_falling', '`mnext` never falling', B,
    '  ;; the crossing\'s cut\n', '  (local.set $n (f64.max (local.get $n) (local.get $fm)))\n'],
  // the crossing
  ['crossing_unseen', 'the crossing not foreseen', B,
    '  (call $b_pick (local.get $fm) (local.get $cross) (local.get $dt)))', '  (call $b_pick (local.get $fm) (f64.const inf) (local.get $dt)))',
    '(select (i32.const 6)', '(select (i32.const 0)'],
  ['opening_unseen', 'an opening not foreseen', B,
    '(br_if $next (i32.eq (local.get $over) (i32.const 2)))', '(br $next)'],
  ['length_ignored', 'the handed length ignored', B,
    '(f64.max (f64.convert_i32_s (i32.load offset=0x3C001C (local.get $h))) (local.get $fm))', '(local.get $fm)'],
  ['length_kept', 'the handed length never cleared', B,
    '(else (i32.store offset=0x3C001C (local.get $h) (i32.const 0)))', '(else)'],
  ['acuity_at_its_first', 'an acuity left at its first', B,
    '(f64.store offset=0x3C0048 (local.get $h) (local.get $dT))', '',
    '(f64.store offset=0x3C0050 (local.get $h) (local.get $dR))', '',
    '(f64.store offset=0x3C0058 (local.get $h) (local.get $dP))', ''],
  // the fold and the module
  ['fold_with_a_wall_held', 'a fold with a wall held', B,
    '(if (i64.ne (i64.load offset=232 (local.get $p)) (i64.const 0)) (then (return)))', ''],
  ['fold_one_bit_apart', 'a fold one bit apart', B,
    '(v128.any_true (v128.xor (v128.load align=1 (local.get $p)) (v128.load align=1 (local.get $q))))',
    '(v128.any_true (v128.and (v128.const i64x2 -2 -2)\n'
    + '      (v128.xor (v128.load align=1 (local.get $p)) (v128.load align=1 (local.get $q)))))'],
  ['a_page_more', 'a page more', BUILD, 'all=$((pages + 62))', 'all=$((pages + 63))'],
];
const args = process.argv.slice(2), JOBS = args.includes('--jobs') ? Number(args[args.indexOf('--jobs') + 1]) : 2, BUILD_ONLY = args.includes('--build-only'), OWN = args.includes('--first');
const run = (cmd, a) => new Promise((done) => {
  execFile(cmd, a, { encoding: 'utf8', cwd: here, timeout: 900000, maxBuffer: 1 << 26 }, (err, out, e2) => done({ code: err ? (err.code ?? 'stopped') : 0, out, e2 }));
});
const last = (s) => String(s).trim().split('\n').pop();
async function plant([name, words, file, ...edits]) {
  // its own name, so that builds side by side stage apart; a planted copy of the build stands beside the build, for
  // its folders are by the place it is in
  const own = `plant5h_${name}`, dir = join(here, 'build', own), sh = join(here, `build_${own}.sh`);
  const clear = () => { for (const p of [dir, join(here, 'build', `src_s5h_${own}`), join(here, 'build', `${own}.wat`), sh]) fs.rmSync(p, { recursive: true, force: true }); };
  clear();
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(join(here, 'src_s5h'))) fs.copyFileSync(join(here, 'src_s5h', f), join(dir, f));
  if (file) {
    let s = fs.readFileSync(file === BUILD ? join(here, BUILD) : join(dir, file), 'utf8');
    for (let i = 0; i < edits.length; i += 2) {
      const n = s.split(edits[i]).length - 1;
      if (n !== 1) { clear(); return { name, say: `NO EDIT ${name}: ${n} matches of ${JSON.stringify(edits[i].slice(0, 70))}` }; }
      s = s.replace(edits[i], () => edits[i + 1]);
    }
    fs.writeFileSync(file === BUILD ? sh : join(dir, file), s);
  }
  const wasm = join(dir, `${own}.wasm`), b = await run('bash', [file === BUILD ? sh : BUILD, wasm, dir]);
  if (b.code) { clear(); return { name, say: `NO BUILD ${name}: ${last(b.e2)}` }; }
  if (BUILD_ONLY) { clear(); return { name, red: [name], say: `BUILT ${name}` }; }
  const red = [];
  let out = '';
  for (const only of OWN ? ['H5', 'H6', 'H7', 'H3', 'H2', 'H4'] : ['H1,H2,H3,H4,H5,H6,H7']) {
    const g = await run(process.execPath, ['gate5h.mjs', wasm, '--no-cost', '--no-older', '--only', only]);
    out += g.out;
    if (!/^S5h kernel gates: /m.test(g.out)) { clear(); return { name, say: `NO GATE ${name}: ${last(g.e2 || g.out || g.code)}` }; }
    red.push(...[...g.out.matchAll(/^(H\d) [^:]*: FAIL -- (.*)/gm)].map((m) => [m[1], m[2]]));
    if (red.length) break;
  }
  clear();
  return { name, red, out, say: red.length ? `CAUGHT ${name}: red ${red.map(([v]) => v).join(',')}\n  ${red.at(-1)[0]}: ${red.at(-1)[1].slice(0, 220)}` : `MISSED ${name}: ${words}` };
}
const named = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--jobs'), todo = PLANTS.filter((p) => !named.length || named.includes(p[0]));
const unknown = named.filter((n) => !PLANTS.some((p) => p[0] === n));
if (unknown.length) { console.log(`plants5h: no fault is named ${unknown.join(', ')}`); process.exit(1); }
if (!BUILD_ONLY) {
  const control = await plant(['control', 'no fault', null]);
  if (!control.red || control.red.length) { console.log(`the module with no fault is not green: ${control.say}\n${control.out ?? ''}`); process.exit(1); }
  console.log('control: the module with no fault is green');
}
const out = [], left = [...todo.keys()];
await Promise.all(Array.from({ length: JOBS }, async () => {
  while (left.length) { const i = left.shift(); out[i] = await plant(todo[i]); console.log(out[i].say); }
}));
const caught = out.filter((o) => o.red?.length);
console.log(`S5h plants: ${caught.length}/${todo.length}`);
process.exit(caught.length === todo.length ? 0 : 1);
