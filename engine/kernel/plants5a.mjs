// The planted faults of the final law's tier (briefs/EIGHT.md, parts 5 and 8), twenty-six: the text, 1; the old
// file, 2; a word alone, 2; the words' rows, 2; the mass, 1; a draw by name, 3; the words' hosts, 2; the line, 1;
// the slabs, 1; past second order, 5; the wall, 1; the fresh triples, 1; the walk, 4.
// A fault is an edit of the map's host, of the words' host, of the fragment of numbers that L0 stages, or of the
// spread's fragment, and one is a flag of the gate's own. Each text of an edit has one match. The edited host is
// written beside its own under a name of its own, the edited fragment is built into a module, and gate5a.mjs is run
// on it, without the costs. A fault is caught when a test is red that is green with no fault, and where the brief
// names the test that has to be red, when that one is. A plant that nothing catches is a missing test. The tier with
// no fault is read first.
// usage: node plants5a.mjs [name ...] [--edits] [--workers n]
// A row is the fault's name, the brief's words, the file, and the edit: each text as it stands and the text in its
// place. A row whose text does not match once is told as NO EDIT and is not caught. --workers gates are run side by
// side, 1 where it is not named. --edits matches the texts and runs nothing.
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const HOST = 'map5a.mjs', WORDS = 'words5a.mjs', PAST = 'past5a.mjs', FLAG = 'the gate';
const SPREAD = join('src_s5g', '9z_spread5.wat');
const NUMBERS = join('src_s5s', '9n_numbers5.wat');
const LINE = '? ((((p.solve + p.limit) + p.step) + p.arms) + p.inner) + p.lag : (p.third + p.arms) + p.past;';
const DEEP = '    if (stream === \'deep\' && p.deep === null) continue;';
const ZERO = '  (call $m_zero (i32.add (local.get $out) (i32.const 72)) (i32.const 48))';
const FACTOR = (at) => `(f64.sub (f64.load offset=${at} (global.get $g_LAM)) (f64.const 1.0))`;
const SHIFT = '(local.set $shift (f64.load offset=336 (i32.add (local.get $g) '
  + '(i32.shl (local.get $q) (i32.const 3)))))';
const PLANTS = [
  // the text: the last digit of the record's first number of C
  ['one_numbers_last_digit', 'one number\'s last digit', NUMBERS, '\\a2\\b8\\f8\\90\\4e\\09\\2a\\3f\\d1\\e2',
    '\\a3\\b8\\f8\\90\\4e\\09\\2a\\3f\\d1\\e2'],
  // the old file
  ['a_word_summed_twice', 'a word summed twice into the line', HOST, LINE, LINE.replace('p.inner', 'p.arms')],
  ['start_fills_inner', '`--start` with a word in `inner`\'s place', HOST,
    'pairs.set(row.subarray(44), at + 52);', 'pairs.set(row.subarray(44), at + 52); pairs.set(row.subarray(40, 44), '
    + 'at + 44);'],
  // a word alone
  ['word_on_the_next_row', 'the word laid on the next row', HOST,
    'v.forEach((x, i) => d.setFloat32((BYTES[which] * i) + k, x, true));',
    'v.forEach((x, i) => d.setFloat32((BYTES[which] * ((i + 1) % v.length)) + k, x, true));'],
  ['inner_out_of_the_line', '`inner` left out of the line', HOST, LINE, LINE.replace(' + p.inner) + p.lag',
    ') + p.lag')],
  // the words' rows
  ['binding_by_the_whole_file', 'the binding by the whole file\'s digest', HOST,
    'parts.push(b.subarray(at, at + BODY[which]), b.subarray(at + BODY[which] + words, at + n));',
    'parts.push(b.subarray(at, at + n));'],
  ['meets_out_of_the_binding', 'meets left out of the binding', HOST,
    'b.subarray(at + BODY[which] + words, at + n));', 'b.subarray(at + BODY[which] + words + 4, at + n));'],
  // the mass
  ['parts_changed_over', 'the two parts changed over', HOST,
    'Math.fround((h / mass.H) + (o / mass.O));', 'Math.fround((h / mass.O) + (o / mass.H));'],
  // a draw by name
  ['twins_rows_apart', 'a twin\'s two rows apart', HOST, 'file.rows[which] = joined([...kept, ...out]);',
    'file.rows[which] = joined([...kept, ...out.filter((b) => (b.at(-4) & 3) !== 2), ...out.filter((b) => '
    + '(b.at(-4) & 3) === 2)]);'],
  ['logarithm_of_the_centers', 'the logarithm of the centres for every draw', HOST,
    '(of === \'oxygens\' ? Math.hypot(', '(of === \'no draw\' ? Math.hypot('],
  ['turning_by_one_sign', 'a turning read back under one sign alone', HOST,
    'if (!(Math.min(off(1.0), off(-1.0)) <= OFF)) return false;', 'if (!(off(1.0) <= OFF)) return false;'],
  // the words' hosts
  ['lag_past_its_solves', 'the lag past 7.5 angstrom', WORDS, 'REACH = 7.5;', 'REACH = 75.0;'],
  ['oxygens_mass_at_one', 'the oxygens\' mass left at 1', WORDS, 'O: 16.0 }', 'O: 1.0 }'],
  // the line
  ['slope_by_the_energys_weight', 'the slope\'s weight for the energy\'s', WORDS,
    's.wanted[q], SIZE[q]]', 's.wanted[q], SIZE[1]]'],
  // the slabs: the third length of a slab stands
  ['strained_along_two', 'a slab strained along two lengths alone', WORDS,
    'for (let i = 0; i < r.length; i += 9) for (let k = 0; k < 3; k++) {',
    'for (let i = 0; i < r.length; i += 9) for (let k = 0; k < 2; k++) {'],
  // past second order
  ['past_out_of_the_line', 'the word past second order left out of the line', HOST, LINE,
    LINE.replace('(p.third + p.arms) + p.past', 'p.third + p.arms')],
  ['past_on_other_rows', 'the word past second order laid on the rows of another map', HOST,
    'export function passed(file, { rows, by, thirds, deep = null }) {\n  bounden(file, rows);',
    'export function passed(file, { rows, by, thirds, deep = null }) {'],
  ['c9_as_it_was', 'C9 left as it was', HOST, 'p.far ?? p.deep', 'p.deep'],
  ['no_own_third', 'the field\'s own third left out of the word', PAST,
    '(i + 1) * N), b, K + 1)', '(i + 1) * N), b, K)'],
  ['a_half_counted_once', 'a column\'s two halves counted once', PAST, '(u[k][m] * v[k][n]) + (u[k][n] * v[k][m])',
    'u[k][m] * v[k][n]'],
  // the law formed: rows left out
  ['wall_left_out', 'the wall\'s rows left out of the forming', HOST, DEEP, `${DEEP}
    if (which === 'pairs' && p.solve + p.limit + p.step > 25.0) continue;`],
  ['far_triples_left_out', 'the triples past 3.6 angstrom left out of the forming', HOST, DEEP, `${DEEP}
    if (stream === 'thirds' && [[0, 9], [0, 18], [9, 18]].map(([a, b]) => Math.hypot(...[0, 1, 2].map((k) =>
      p.c[a + k] - p.c[b + k]))).sort((a, b) => a - b)[1] > 6.8) continue;`],
  // the walk
  ['no_moment', 'the moment not sent back', SPREAD, ZERO,
    `${ZERO}\n  (call $m_zero (global.get $g_AL) (i32.const 24))`],
  ['one_bath', 'one bath for all', SPREAD, FACTOR(8), FACTOR(0), FACTOR(16), FACTOR(0), FACTOR(24), FACTOR(0)],
  ['one_steer', 'the turnings steered as travel is', SPREAD, SHIFT,
    '(local.set $shift (f64.load offset=336 (local.get $g)))'],
  ['turned_back_short', 'a velocity turned back a thousandth short', FLAG, 'short'],
];
// the test that the brief names for a fault of part 8
const NAMED = { one_numbers_last_digit: 'L0', lag_past_its_solves: 'L3', oxygens_mass_at_one: 'L3',
  slope_by_the_energys_weight: 'L4', strained_along_two: 'L9', past_out_of_the_line: 'L12', past_on_other_rows: 'L5',
  a_half_counted_once: 'L12', c9_as_it_was: 'L12', no_own_third: 'L12',
  wall_left_out: 'L10', far_triples_left_out: 'L11',
  no_moment: 'W1', turned_back_short: 'W2', one_bath: 'W3', one_steer: 'W3' };
const run = (cmd, args) => new Promise((done) => {
  execFile(cmd, args, { encoding: 'utf8', cwd: here, timeout: 900000, maxBuffer: 1 << 26 }, (err, out, e2) => {
    done({ code: err ? (err.code ?? 'stopped') : 0, out, e2 });
  });
});
// the text of a file with a fault's edits in it, or why it takes none
function edited(file, edits) {
  if (!file || file === FLAG) return {};
  const was = fs.readFileSync(join(here, file), 'utf8');
  let s = was;
  for (let i = 0; i < edits.length; i += 2) {
    const n = s.split(edits[i]).length - 1;
    if (n !== 1) return { no: `${n} matches of ${JSON.stringify(edits[i].slice(0, 60))}` };
    s = s.replace(edits[i], () => edits[i + 1]);
  }
  return s === was ? { no: 'the text is as it was' } : { s };
}
// a plant's reds. known are the host's own with no fault, or null where it is that host
async function plant([name, , file, ...edits]) {
  const { s, no } = edited(file, edits);
  if (no) return { name, say: `NO EDIT ${name}: ${no}` };
  // the edited file under its own name: a host beside map5a.mjs, for its imports are of this folder
  const mark = `plant5a_${name}_${process.pid}`, dir = join(here, 'build', mark), hosts = [HOST, WORDS, PAST];
  const own = hosts.includes(file) ? join(here, `${mark}.mjs`) : join(dir, file === SPREAD ? '9z_spread5.wat'
    : 'numbers.wat'), wasm = join(dir, `${mark}.wasm`);
  const asked = { [HOST]: ['--host', own], [WORDS]: ['--words', own], [PAST]: ['--past', own],
    [NUMBERS]: ['--numbers', own],
    [SPREAD]: [wasm], [FLAG]: ['--fault', edits[0]] }[file] ?? [];
  if (s) { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(own, s); }
  if (file === SPREAD) {
    fs.copyFileSync(join(here, 'src_s5a', '9n_numbers5.wat'), join(dir, '9n_numbers5.wat'));
    const b = await run('bash', ['build_s5a.sh', wasm, dir]);
    if (b.code) return { name, say: `NO BUILD ${name}: ${String(b.e2).trim().split('\n').pop()}` };
  }
  const g = await run(process.execPath, ['gate5a.mjs', '--no-cost', ...asked]);
  if (s && own.startsWith(here)) {
    fs.rmSync(own, { force: true });
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(join(here, 'build', `${mark}.wat`), { force: true });
  }
  if (!/^S5a kernel gates: /m.test(g.out)) {
    return { name, say: `NO GATE ${name}: ${String(g.e2 || g.out || g.code).trim().split('\n').pop()}` };
  }
  return { name, red: [...g.out.matchAll(/^([LW]\d+) [^:]*: FAIL/gm)].map((m) => m[1]) };
}
const args = process.argv.slice(2), at = args.indexOf('--workers');
const workers = at < 0 ? 1 : Number(args.splice(at, 2)[1]), named = args.filter((a) => a !== '--edits');
const todo = PLANTS.filter((p) => !named.length || named.includes(p[0]));
const unknown = named.filter((n) => !PLANTS.some((p) => p[0] === n));
if (unknown.length) { console.log(`plants5a: no fault is named ${unknown.join(', ')}`); process.exit(1); }
if (args.includes('--edits')) {
  const no = todo.map(([name, , file, ...e]) => [name, edited(file, e).no]).filter(([, why]) => why);
  no.forEach(([name, why]) => console.log(`NO EDIT ${name}: ${why}`));
  console.log(`S5a edits: ${todo.length - no.length}/${todo.length} match once`);
  process.exit(no.length ? 1 : 0);
}
const control = await plant(['control', 'no fault', null]);
if (!control.red) { console.log(`the tier with no fault is not read: ${control.say}`); process.exit(1); }
const known = control.red;
if (known.length) console.log(`the tier with no fault has ${known.join(', ')} red, and no fault is caught by them`);
const out = [], left = [...todo.keys()];
await Promise.all(Array.from({ length: workers }, async () => {
  while (left.length) {
    const i = left.shift(), got = await plant(todo[i]), red = got.red?.filter((g) => !known.includes(g));
    const due = NAMED[got.name], met = red?.length && (!due || red.includes(due));
    const say = met ? `CAUGHT ${got.name}: red ${red.join(',')}` : got.say ?? `MISSED ${got.name}: ${todo[i][1]}`
      + `${red.length ? `, red ${red.join(',')} and not ${due}` : ''}`;
    out[i] = red ? { ...got, red, met, say } : got;
    console.log(out[i].say);
  }
}));
const caught = out.filter((o) => o.met), sole = {};
for (const o of caught) if (o.red.length === 1) sole[o.red[0]] = (sole[o.red[0]] ?? 0) + 1;
const alone = Object.entries(sole).sort().map(([g, n]) => `${g} ${n}`).join(', ');
console.log(`caught by one test alone: ${alone || 'none'}`);
console.log(`S5a plants: ${caught.length}/${todo.length}`);
process.exit(caught.length === todo.length ? 0 : 1);
