// The planted faults of the inner electrons and the light (briefs/INNER.md, part 5). Each edit is one match in a
// copy of src_s4i/; the module is built and gate4i.mjs runs its parts on it with --small: past the pins no pair of
// waters, and no time. The text without a fault goes first, and a test that is red on it catches nothing. Each
// plant names the test that has to go red on it, and it is caught where that one does. "I1 bits" is red on almost
// any fault, so a plant names another where one is there for it, and a line names every test that is red. The last
// plant is no edit of the module: it is a line of another module among the runs' lines.
// usage: node plants4i.mjs [name ...]
//        node plants4i.mjs --only word   the plants whose name, or whose named test, holds a word
//        node plants4i.mjs 1/3           every third plant from the first, to run the parts side by side
//        node plants4i.mjs --list        what each plant changes, and the test that has to go red
//        --side n                        how many stand side by side, 1 where none is named
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { join } from 'node:path';
import { BOND, here } from './scripts4i.mjs';

const argv = process.argv.slice(2);
const option = (name, or) => (argv.includes(name) ? argv.splice(argv.indexOf(name), 2)[1] : or);
const side = +option('--side', 1), only = option('--only', null);
const FOLDER = 'src_s4i';
const M = '00_memory.wat', W = '97b_wide4.wat', L = '97l_squares4.wat', I = '97i_inner4.wat', T = '98b_table4i.wat';
const LINES = "the runs' lines";
// whole numbers as the table spells their bytes, four bytes each
const hex = (b) => `\\${b.toString(16).padStart(2, '0')}`;
const words = (...x) => [...new Uint8Array(new Uint32Array(x).buffer)].map(hex).join('');
// a page more at both ends of the memory
const page = (t) => t.replace(/(\(memory \(export "memory"\)) (\d+) (\d+)\)/,
  (_, head, least, most) => `${head} ${+least + 1} ${+most + 1})`);
// an edit by a pattern that matches once; the text as it was where it matches more or never
const once = (pattern, to) => (t) => ((t.match(new RegExp(pattern.source, 'g')) ?? []).length === 1
  ? t.replace(pattern, to) : t);
const ALPHA2 = '(f64.mul (global.get $i_ALPHA) (global.get $i_ALPHA))';
const OUTER = '(if (i32.ge_u (local.get $j) (local.get $inner))';
const SAME = '(i32.eq (local.get $i) (local.get $j))';
// name; the fragment; the fault; the test that has to go red; its edit: the one match and what takes its place, or a
// function of the whole text
const PLANTS = [
  ['12b2_as_6b2', W, "an axis's fourth derivative takes 6 b^2 where 12 b^2 stands", 'I2 known',
    '(f64.mul (f64.mul (f64.const 3.0) (local.get $b4))', '(f64.mul (f64.mul (f64.const 1.5) (local.get $b4))'],
  ['two_axes_once', W, 'the motions of two axes count once and not twice', 'I2 known',
    once(/\(f64\.mul \(f64\.const 8\.0\)(\s+\(f64\.add\s+\(f64\.mul \(f64\.mul \(local\.get \$kx\))/,
      '(f64.mul (f64.const 4.0)$1')],
  ['mass_signed_as_contact', I, "the mass's part has the contact's sign", 'I2 known',
    `(f64.neg (f64.mul ${ALPHA2} (f64.const 0.125)))`, `(f64.mul ${ALPHA2} (f64.const 0.125))`],
  ['alpha_for_its_square', I, 'the contact takes alpha where its square stands', 'I2 known',
    `(f64.mul (f64.const 0x1.921fb54442d18p+1) ${ALPHA2})`,
    '(f64.mul (f64.const 0x1.921fb54442d18p+1) (global.get $i_ALPHA))'],
  ['contact_of_no_charge', I, "a nucleus without its charge is in the contact by its functions' charge",
    'I1 bits', '(f64.convert_i32_s (i32.load offset=28 (local.get $in)))',
    '(f64.convert_i32_s (i32.load offset=24 (local.get $in)))'],
  ['inner_by_place', L, 'the inner orbitals are the last of the filled, not the lowest', 'I3 two sums',
    OUTER, '(if (i32.lt_u (local.get $i) (i32.sub (local.get $o) (local.get $inner)))'],
  ['outer_from_last_inner', L, 'the outer sum takes the pairs of the last inner orbital', 'I3 two sums',
    OUTER, '(if (i32.ge_u (i32.add (local.get $j) (i32.const 1)) (local.get $inner))'],
  ['inner_pair_twice', L, 'the pair of two electrons in one inner orbital counts twice', 'I2 known',
    `(select (local.get $s) (f64.add (local.get $s) (local.get $s)) ${SAME})`,
    `(select (local.get $s) (f64.add (local.get $s) (local.get $s)) (i32.and ${SAME} (i32.ge_u (local.get $j) `
      + '(local.get $inner))))'],
  ['water_in_its_own', I, 'B is solved in its own functions at no share', 'I3 two sums',
    '(i64.const 0x2313332211)', '(i64.const 0x2213332211)'],
  ['tight_d_left_out', T, "oxygen's third space has 17 shells of its 18: the tight d shell is left out",
    'I2 known', words(17, 5, 22, 18, 40, 5), words(17, 5, 22, 17, 40, 5)],
  ['one_page_more', M, 'the memory has one page more', 'I1 regime', page],
  ['contact_out_of_the_core', W, "the light's share of the contact is left out of the core", 'I4 slope',
    '(local.set $touch (f64x2.splat (call $i_contact)))', '(local.set $touch (f64x2.splat (f64.const 0.0)))'],
  ['inner_of_no_charge', W, 'an oxygen without its charge has an inner orbital', 'I5 known',
    '(i32.and (i32.gt_u (local.get $z) (i32.const 1)) (local.get $has))', '(i32.gt_u (local.get $z) (i32.const 1))'],
  ['space_left_at_the_third', I, 'a refused i_pair leaves the space at the third', 'I1 refusals',
    once(/(\(then)\n\s+\(i32\.store offset=512 \(local\.get \$h\) \(local\.get \$stood\)\)(\n\s+\(f64\.store)/,
      '$1$2')],
  ['line_of_another_module', LINES, 'a line of the runs is of another module', 'I6 runs',
    () => `${JSON.stringify({ part: 'pairs', module: '0000000000000000', x: BOND, why: 0 })}\n`],
];
const run = (cmd, args, timeout = 0) => new Promise((done) => {
  const told = (err, out, err2) => done({ code: err ? err.code ?? 'time' : 0, out, err: err2 });
  execFile(cmd, args, { encoding: 'utf8', cwd: here, timeout, maxBuffer: 1 << 26 }, told);
});
const text = (file) => (file === LINES ? '' : fs.readFileSync(join(here, FOLDER, file), 'utf8'));
// a copy of the text with one fragment changed, built and gated: the build's last word if it fails, else the red
// tests. A build stages its fragments by its output's name, so each copy has a name of its own. The copies stay in
// build/ from run to run: a copy takes the place of the last one, and nothing is removed. The lines' plant has the
// text as it is and a folder of lines of its own.
const MINUTES = 20;
async function gated(name, file, changed) {
  const id = `plant4i_${name.replace('^', '')}`, dir = join(here, 'build', id), wasm = join(dir, `${id}.wasm`);
  fs.cpSync(join(here, FOLDER), dir, { recursive: true });
  const lines = file === LINES ? ['--runs', join(dir, 'runs')] : [];
  if (lines.length) {
    fs.mkdirSync(lines[1], { recursive: true });
    fs.writeFileSync(join(lines[1], 'pairs_1of1.jsonl'), changed);
  } else fs.writeFileSync(join(dir, file), changed);
  const b = await run('bash', ['build_s4i.sh', wasm, dir]);
  if (b.code) return { failed: b.err.trim().split('\n').pop(), red: [] };
  const g = await run(process.execPath, ['gate4i.mjs', '--kernel', wasm, '--small', '--workers', '1', ...lines],
    60000 * MINUTES);
  const red = [...g.out.matchAll(/^(I\d [\w ]+), [^:]*: FAIL/gm)].map((m) => m[1]);
  if (!g.out.includes('S4i kernel gates')) red.push(g.code === 'time' || g.code === null
    ? `no end in ${MINUTES} minutes` : 'no start');
  return { red };
}
let sound;
async function plant([name, file, , due, from, to]) {
  const was = text(file), whole = typeof from === 'function';
  const now = whole ? from(was) : was.replace(from, () => to), n = whole ? 1 : was.split(from).length - 1;
  if (n !== 1 || now === was) return `NO EDIT ${name}: ${whole ? 'not one match' : `${n} matches`}`;
  const { failed, red } = await gated(name, file, now), by = red.filter((test) => !sound.red.includes(test));
  if (failed) return `NO BUILD ${name}: ${failed}`;
  const all = by.length ? `red ${by.join(', ')}` : 'nothing red';
  return by.includes(due) ? `CAUGHT ${name} by ${due}: ${all}` : `MISSED ${name}, due ${due}: ${all}`;
}
const part = argv[0]?.match(/^(\d+)\/(\d+)$/);
if (argv[0] === '--list') {
  console.log(PLANTS.map(([name, file, what, due]) => `${name.padEnd(26)}${file.padEnd(20)}${due.padEnd(14)}${what}`)
    .join('\n'));
  process.exit(0);
}
const todo = PLANTS.filter((p, i) => (part ? i % +part[2] === +part[1] - 1 : !argv.length || argv.includes(p[0])))
  .filter(([name, , , due]) => !only || `${name} ${due}`.includes(only));
if (argv[0] === '--edits') {
  // every edit is one match: nothing is built
  const bad = PLANTS.filter(([, file, , , from, to]) => {
    const was = text(file), whole = typeof from === 'function';
    return whole ? from(was) === was : was.split(from).length !== 2 || was.replace(from, () => to) === was;
  }).map((p) => p[0]);
  console.log(`S4i plants: ${PLANTS.length - bad.length}/${PLANTS.length} edits are one match`
    + `${bad.length ? `; not ${bad.join(', ')}` : ''}`);
  process.exit(bad.length ? 1 : 0);
}
const out = [];
sound = await gated(`none${part ? `_${part[1]}` : ''}`, M, text(M));
const green = !sound.failed && !sound.red.length;
console.log(`the text without a fault: ${green ? 'green' : sound.failed ?? `red ${sound.red.join(', ')}`}`);
for (let i = 0; i < todo.length; i += side) {
  const said = await Promise.all(todo.slice(i, i + side).map(plant));
  console.log(said.join('\n'));
  out.push(...said);
}
const caught = out.filter((l) => l.startsWith('CAUGHT')).length;
console.log(`S4i plants: ${caught}/${todo.length}`);
process.exit(green && caught === todo.length ? 0 : 1);
