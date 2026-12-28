// The planted faults of law 8's rows and its text (briefs/EIGHT.md, part 5): the text, 1; the old file, 2; a word
// alone, 2; the words' rows, 2; the mass, 1; a draw by name, 3.
// The tier changes no instruction of the kernel, so a fault is an edit of the map's host or of the fragment of
// numbers that L0 stages. Each text of an edit has one match. The edited host is written beside map5a.mjs under its
// own name and gate5a.mjs is run on it, without the cost. A fault is caught when a test is red that the host with no
// fault has green. A plant that nothing catches is a missing test. The host with no fault is read first.
// usage: node plants5a.mjs [name ...] [--edits] [--workers n]
// A row is the fault's name, the brief's words, the file, and the edit: each text as it stands and the text in its
// place. A row whose text does not match once is told as NO EDIT and is not caught. --workers gates are run side by
// side, 1 where it is not named. --edits matches the texts and runs nothing.
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const HOST = 'map5a.mjs', NUMBERS = join('src_s5s', '9n_numbers5.wat');
const LINE = '? ((((p.solve + p.limit) + p.step) + p.arms) + p.inner) + p.lag : p.third + p.arms;';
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
];
const run = (cmd, args) => new Promise((done) => {
  execFile(cmd, args, { encoding: 'utf8', cwd: here, timeout: 900000, maxBuffer: 1 << 26 }, (err, out, e2) => {
    done({ code: err ? (err.code ?? 'stopped') : 0, out, e2 });
  });
});
// the text of a file with a fault's edits in it, or why it takes none
function edited(file, edits) {
  if (!file) return {};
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
  const own = file === HOST ? join(here, `plant5a_${name}.mjs`) : join(here, 'build', `plant5a_${name}.wat`);
  const asked = !file ? [] : file === HOST ? ['--host', own] : ['--numbers', own];
  if (file) { fs.mkdirSync(dirname(own), { recursive: true }); fs.writeFileSync(own, s); }
  const g = await run(process.execPath, ['gate5a.mjs', '--no-cost', ...asked]);
  if (file) fs.rmSync(own, { force: true });
  if (!/^S5a kernel gates: /m.test(g.out)) {
    return { name, say: `NO GATE ${name}: ${String(g.e2 || g.out || g.code).trim().split('\n').pop()}` };
  }
  return { name, red: [...g.out.matchAll(/^(L\d) [^:]*: FAIL/gm)].map((m) => m[1]) };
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
if (!control.red) { console.log(`the host with no fault is not read: ${control.say}`); process.exit(1); }
const known = control.red;
if (known.length) console.log(`the host with no fault has ${known.join(', ')} red, and no fault is caught by them`);
const out = [], left = [...todo.keys()];
await Promise.all(Array.from({ length: workers }, async () => {
  while (left.length) {
    const i = left.shift(), got = await plant(todo[i]), red = got.red?.filter((g) => !known.includes(g));
    const say = red?.length ? `CAUGHT ${got.name}: red ${red.join(',')}` : got.say ?? `MISSED ${got.name}: `
      + todo[i][1];
    out[i] = red ? { ...got, red, say } : got;
    console.log(out[i].say);
  }
}));
const caught = out.filter((o) => o.red?.length), sole = {};
for (const o of caught) if (o.red.length === 1) sole[o.red[0]] = (sole[o.red[0]] ?? 0) + 1;
const alone = Object.entries(sole).sort().map(([g, n]) => `${g} ${n}`).join(', ');
console.log(`caught by one test alone: ${alone || 'none'}`);
console.log(`S5a plants: ${caught.length}/${todo.length}`);
process.exit(caught.length === todo.length ? 0 : 1);
