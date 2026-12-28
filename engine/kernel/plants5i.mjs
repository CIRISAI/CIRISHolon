// The planted faults of the ring of copies (briefs/RING.md, part 5), six in the module and three in the rows. A
// fault of the module is an edit of a copy of src_s5i/, each text of it of one match. The module is built under its
// own name and gate5i.mjs is run on it, without the cost and without the rows of the published ice, which a planted
// module has not walked. A fault is caught when the test that the brief names for it is red; another red test
// beside it is told too. A plant that its test does not catch is a missing test. The module with no fault is built
// and read first, and it is green. A fault of the rows is an edit of a copy of the rows of the published ice, read
// by ring5i.mjs's `ice` as the gate's I3 reads them. It is planted in each of the four walks in turn. It is caught
// when each reading names a miss that the true rows do not have. The rows' faults are left out, and told so, where
// the rows are absent.
// usage: node plants5i.mjs [name ...]
// A row is the fault's name, the brief's words, the test that reads it, and the edit: each text as it stands and
// the text in its place. A row whose text does not match once is told as NO EDIT and is not caught. One module is
// gated at a time: a job of the queue has one thread.
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as RI from './ring5i.mjs';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), W = '9i_ring5.wat';
const SPRING = (m) => `(f64.div (f64.mul (local.get $${m}) (f64.mul (local.get $wp) (local.get $wp))) `
  + '(global.get $i_ACCEL))';
const PLANTS = [
  ['spring_halved', 'a spring\'s constant halved', 'I2',
    SPRING('mo'), `(f64.mul (f64.const 0.5) ${SPRING('mo')})`,
    SPRING('mh'), `(f64.mul (f64.const 0.5) ${SPRING('mh')})`],
  ['part_left_out', 'the count\'s part for P copies left out', 'I2',
    '  (local.get $sum))\n\n;; i_all(x, kind)', '  (f64.const 0.0))\n\n;; i_all(x, kind)'],
  ['rigid_left_out', 'the rigid constant left out', 'I1',
    '(local.set $hq (f64.mul (f64.mul (local.get $hb) (local.get $hb)) (global.get $i_ACCEL)))',
    '(local.set $hq (f64.const 0.0))'],
  ['true_mass', 'copies at the true mass at 5 fs', 'I2',
    '(local.set $mu (local.get $pf))', '(local.set $mu (f64.const 1.0))'],
  ['ring_of_two', 'a ring of two let through', 'I5',
    '(if (i32.or (i32.lt_s (local.get $p) (i32.const 3)) (i32.gt_s (local.get $p) (i32.const 16)))\n'
    + '    (then (return (call $i_refuse (i32.const 1)))))',
    '(if (i32.or (i32.lt_s (local.get $p) (i32.const 2)) (i32.gt_s (local.get $p) (i32.const 16)))\n'
    + '    (then (return (call $i_refuse (i32.const 1)))))'],
  ['kick_doubled', 'the kick\'s step doubled', 'I0',
    '(local.set $dt (f64.load offset=64 (i32.const 0)))',
    '(local.set $dt (f64.mul (f64.const 2.0) (f64.load offset=64 (i32.const 0))))'],
];
// the rows' faults: a function on the rows and the walk it is planted in, and a word of the miss that it makes
const shifted = (key, by) => (rows, name) => rows.map((r) => (r.name !== name ? r
  : { ...r, series: { ...r.series, [key]: r.series[key].map((x, i) => x + by(i, r.series[key].length)) } }));
const ROWS = [
  ['another_module', 'a walk by another ring module', 'another ring module',
    (rows, name) => rows.map((r) => (r.name === name ? { ...r, ring: `0${r.ring.slice(1)}1` } : r))],
  ['a_beginning_dense', 'one beginning 0.015 g/cm3 denser', 'beginnings part', shifted('rho', () => 0.015)],
  ['a_walk_that_drifts', 'a walk whose density falls 0.05 g/cm3 over its length', 'not level',
    shifted('rho', (i, n) => -0.05 * (i / n))],
];
const run = (cmd, a) => new Promise((done) => {
  execFile(cmd, a, { encoding: 'utf8', cwd: here, timeout: 1800000, maxBuffer: 1 << 26 }, (err, out, e2) => {
    done({ code: err ? (err.code ?? 'stopped') : 0, out, e2 });
  });
});
async function plant([name, words, test, ...edits]) {
  // its own name, so that builds stage apart
  const own = `plant5i_${name}`, dir = join(here, 'build', own);
  const clear = () => {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(join(here, 'build', `src_s5i_${own}`), { recursive: true, force: true });
    fs.rmSync(join(here, 'build', `${own}.wat`), { force: true });
  };
  clear();
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(join(here, 'src_s5i'))) fs.copyFileSync(join(here, 'src_s5i', f), join(dir, f));
  if (edits.length) {
    const was = fs.readFileSync(join(dir, W), 'utf8');
    let s = was;
    for (let i = 0; i < edits.length; i += 2) {
      const n = s.split(edits[i]).length - 1;
      if (n !== 1) {
        clear();
        return { name, say: `NO EDIT ${name}: ${n} matches of ${JSON.stringify(edits[i].slice(0, 60))}` };
      }
      s = s.replace(edits[i], () => edits[i + 1]);
    }
    fs.writeFileSync(join(dir, W), s);
  }
  const wasm = join(dir, `${own}.wasm`), b = await run('bash', ['build_s5i.sh', wasm, dir]);
  if (b.code) { clear(); return { name, say: `NO BUILD ${name}: ${b.e2.trim().split('\n').pop()}` }; }
  const g = await run(process.execPath, ['gate5i.mjs', wasm, '--no-cost', '--no-ice']);
  const red = [...g.out.matchAll(/^(I\d) [^:]*: FAIL/gm)].map((m) => m[1]);
  clear();
  if (!/^S5i kernel gates: /m.test(g.out)) {
    return { name, say: `NO GATE ${name}: ${String(g.e2 || g.out || g.code).trim().split('\n').pop()}` };
  }
  const caught = red.includes(test), also = red.filter((t) => t !== test);
  const say = caught ? `CAUGHT ${name}: red ${test}${also.length ? `, and ${also.join(',')} beside it` : ''}`
    : `MISSED ${name}: ${words}; ${test} is green${red.length ? `, red ${red.join(',')}` : ''}`;
  return { name, red, caught, out: g.out, say };
}
const names = [...PLANTS, ...ROWS].map((p) => p[0]), unknown = args.filter((n) => !names.includes(n));
if (unknown.length) { console.log(`plants5i: no fault is named ${unknown.join(', ')}`); process.exit(1); }
const todo = PLANTS.filter((p) => !args.length || args.includes(p[0]));
const rowsTodo = ROWS.filter((p) => !args.length || args.includes(p[0]));
let caught = 0, total = 0;
if (todo.length) {
  const control = await plant(['control', 'no fault', null]);
  if (!control.red || control.red.length) {
    console.log(`the module with no fault is not green: ${control.say}\n${control.out ?? ''}`);
    process.exit(1);
  }
  console.log('the module with no fault, built by the plants\' own road: green');
  for (const p of todo) {
    const o = await plant(p);
    console.log(o.say); total++; if (o.caught) caught++;
  }
}
// the rows' faults
const file = join(here, 's5i_runs', 'rows.jsonl');
if (rowsTodo.length && fs.existsSync(file)) {
  const rows = fs.readFileSync(file, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l));
  const hash = createHash('sha256').update(fs.readFileSync(join(here, 'kernel_s5i.wasm'))).digest('hex');
  const clean = RI.ice(rows, hash).fails, walks = Object.values(RI.WALKS).flat();
  for (const [name, words, miss, edit] of rowsTodo) {
    // the fault is planted in each of the four walks in turn, and it is caught when each of the four is named
    const blind = walks.filter((w) => !RI.ice(edit(rows, w), hash).fails
      .some((f) => f.includes(miss) && !clean.includes(f)));
    console.log(blind.length ? `MISSED ${name}: ${words}; I3 stays green with it in ${blind.join(', ')}`
      : `CAUGHT ${name}: I3 names it in each of the ${walks.length} walks`);
    total++; if (!blind.length) caught++;
  }
} else if (rowsTodo.length) console.log(`the rows' faults are left out: ${file} is absent`);
console.log(`S5i plants: ${caught}/${total}`);
process.exit(caught === total && total > 0 ? 0 : 1);
