// The planted faults of water in a wider space (briefs/WIDE.md, part 5). Each edit is one match in a copy of
// src_s4b/; the module is built and gate4b.mjs is run on it with --small: without the times, the two long scripts and
// seven of eight pairs. The text without a fault goes first, and a test that is red on it catches nothing. A plant
// that nothing catches is a missing test. "Z1 bits" is red on almost any fault, so a line names every test that is.
// usage: node plants4b.mjs [name ...]
//        node plants4b.mjs 1/3       every third plant from the first, to run the parts side by side
//        node plants4b.mjs --list    what each plant changes, and which have no edit
//        --s4t path                  kernel_s4t.wasm, beside this file where none is named
//        --side n                    how many stand side by side, 3 where none is named
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2);
const option = (name, or) => (argv.includes(name) ? argv.splice(argv.indexOf(name), 2)[1] : or);
const s4t = resolve(option('--s4t', join(here, 'kernel_s4t.wasm'))), side = +option('--side', 3);
const W = '97b_wide4.wat', A = '97c_amps4.wat', M = '00_memory.wat', T = '98b_table4b.wat';
// the row of numbers of a d's third product, as the table spells its bytes
const ROOT = Math.sqrt(1 / 3), hex = (b) => `\\${b.toString(16).padStart(2, '0')}`;
const bytes = (...x) => [...new Uint8Array(new Float64Array(x).buffer)].map(hex).join('');
// one row of the ladder on its way to where it belongs, and how many orbitals are filled
const GIVE = '(call $a4_give (local.get $p) (local.get $q))', FILLED = '(i32.load offset=36 (global.get $HA4))';
// a page more at both ends of the memory
const page = (t) => t.replace(/(\(memory \(export "memory"\)) (\d+) (\d+)\)/,
  (_, head, least, most) => `${head} ${+least + 1} ${+most + 1})`);
// name; the fragment; the fault; its edit: the one match and what takes its place, or a function of the whole text
const PLANTS = [
  // the first half
  ['second_function_as_first', W, 'a shell\'s second function along the radius reads the first one\'s numbers',
    '(i32.mul (local.get $nb) (i32.add (local.get $qb) (i32.const 1)))',
    '(local.get $nb)'],
  ['last_order_left_out', W, 'F_14 is 0 at every knot of the table',
    '(f64.store offset=112 (local.get $p) (local.get $f))',
    '(f64.store offset=112 (local.get $p) (f64.const 0.0))'],
  ['hermite_order', W, 'one order of the Hermite numbers takes the step of the order under it',
    '(f64.convert_i32_u (i32.add (local.get $t) (i32.const 1)))',
    '(f64.convert_i32_u (local.get $t))'],
  ['sixth_product_kept', T, 'a d shell has the sixth product, x^2 + y^2 + z^2, for its 2 z^2 - x^2 - y^2',
    bytes(-ROOT / 2, -ROOT / 2, ROOT), bytes(ROOT, ROOT, ROOT)],
  ['frozen_counted', W, 'a frozen pair is counted among the filled',
    '(select (i32.sub (local.get $full) (local.get $heavy)) (i32.const 0)',
    '(select (local.get $full) (i32.const 0)'],
  ['one_sign_in_third', W, 'the third takes one molecule alone with the other sign',
    `(f64.store offset=208 (local.get $h)
    (f64.add`,
    `(f64.store offset=208 (local.get $h)
    (f64.sub`],
  // the amplitudes: the tilde, then every product of B6 left out in turn
  ['tilde_sign', A, 'an integral turned by the singles takes -t_k^a with the other sign',
    '(f64.const -1.0) (local.get $q)',
    '(f64.const 1.0) (local.get $q)'],
  ['singles_F_ai', A, 'R_i^a misses F_ai',
    `(f64.sub
            (f64.mul (f64.const 2.0)
              (call $a4_dot (i32.add (global.get $K1A4) (local.get $p)) (global.get $XA4) (local.get $ov)))
            (call $a4_dot (i32.add (global.get $KMA4) (local.get $p)) (global.get $XA4) (local.get $ov)))`,
    '(f64.const 0.0)'],
  ['singles_F_kc', A, 'R_i^a misses F_kc u_ik^ac',
    '(call $a4_dot (i32.add (global.get $UA4) (local.get $p)) (global.get $JOVA4) (local.get $ov))',
    '(f64.const 0.0)'],
  ['singles_empty', A, 'R_i^a misses u_ki^cd (ad|kc)',
    `(f64.const 1.0)
        (global.get $KVA4) (local.get $v8) (i32.const 8)
        (i32.add (global.get $UA4)`,
    `(f64.const 0.0)
        (global.get $KVA4) (local.get $v8) (i32.const 8)
        (i32.add (global.get $UA4)`],
  ['singles_filled', A, 'R_i^a misses u_kl^ac (ki|lc)',
    `(f64.const -1.0)
      (i32.add (global.get $UA4) (i32.mul`,
    `(f64.const 0.0)
      (i32.add (global.get $UA4) (i32.mul`],
  ['doubles_ladder', A, 'R_ij^ab misses t_ij^cd (ac|bd)',
    GIVE, `(if (i32.lt_u (local.get $q) ${FILLED}) (then ${GIVE}))`],
  ['doubles_filled', A, 'the bracket of t_kl^ab misses (ki|lj)',
    '(f64.load (i32.add (global.get $KOA4) (local.get $r)))',
    '(f64.const 0.0)'],
  ['doubles_bracket', A, 'the bracket of t_kl^ab misses t_ij^cd (kc|ld)',
    GIVE, `(if (i32.ge_u (local.get $p) ${FILLED}) (then ${GIVE}))`],
  ['rings_X_half', A, 'S misses t_kj^bc X_iakc / 2',
    `(f64.mul (f64.const 0.5)
                (f64.add
                  (f64.load (i32.add (global.get $YRA4)`,
    `(f64.mul (f64.const 0.0)
                (f64.add
                  (f64.load (i32.add (global.get $YRA4)`],
  ['rings_X_whole', A, 'S misses t_ki^bc X_jakc',
    `(f64.add
                (f64.load (i32.add (global.get $YRA4) (local.get $r)))
                (f64.load (i32.add (global.get $YRA4) (local.get $s))))`,
    '(f64.const 0.0)'],
  ['rings_Y', A, 'S misses u_jk^bc Y_iakc / 2',
    '(call $a4_square (f64.const 1.0) (global.get $YRA4) (global.get $UA4) (global.get $SA4))',
    '(call $a4_square (f64.const 0.0) (global.get $YRA4) (global.get $UA4) (global.get $SA4))'],
  ['doubles_P', A, 'S misses t_ij^ac P_bc',
    `(f64.const 1.0)
    (global.get $TA4)`,
    `(f64.const 0.0)
    (global.get $TA4)`],
  ['doubles_Q', A, 'S misses t_ik^ab Q_kj',
    `(f64.const -1.0)
    (global.get $QOA4)`,
    `(f64.const 0.0)
    (global.get $QOA4)`],
  ['X_integral', A, 'X misses (ki|ac)',
    '(f64.add (f64.load (i32.add (global.get $KMA4) (local.get $row))) (f64.load (local.get $p)))',
    '(f64.load (local.get $p))'],
  ['X_product', A, 'X misses t_li^ad (kd|lc) / 2',
    '(call $a4_ring (global.get $TXA4) (f64.const 0.5)',
    '(call $a4_ring (global.get $TXA4) (f64.const 0.0)'],
  ['Y_integral', A, 'Y misses 2(ai|kc) - (ac|ki)',
    '(f64.load (i32.add (global.get $K1A4) (local.get $p))) (f64.load (local.get $e))',
    '(f64.mul (f64.const 0.5) (f64.load (i32.add (global.get $KMA4) (local.get $p)))) (f64.load (local.get $e))'],
  ['Y_product', A, 'Y misses u_il^ad [2(ld|kc) - (lc|kd)] / 2',
    '(call $a4_ring (global.get $UA4) (f64.const 0.25)',
    '(call $a4_ring (global.get $UA4) (f64.const 0.0)'],
  ['P_product', A, 'P misses u_kl^bd (ld|kc)',
    `(f64.const -1.0)
      (i32.add (global.get $UA4) (local.get $p))`,
    `(f64.const 0.0)
      (i32.add (global.get $UA4) (local.get $p))`],
  ['Q_product', A, 'Q misses u_lj^cd (kd|lc)',
    `(f64.const 1.0)
    (global.get $K1A4) (local.get $deep)`,
    `(f64.const 0.0)
    (global.get $K1A4) (local.get $deep)`],
  // the triples
  ['two_orders_exchanged', A, 'two of the six orders of ai, bj, ck stand in each other\'s place',
    '(call $a4_two (local.get $abc) (local.get $acb))',
    '(call $a4_two (local.get $acb) (local.get $abc))'],
  ['W_for_V', A, 'the triples take W where V stands',
    `(local.set $w
          (f64x2.add
            (f64x2.add (f64x2.mul (local.get $w0) (local.get $v0))`,
    `(local.set $v0 (local.get $w0)) (local.set $v1 (local.get $w1)) (local.set $v2 (local.get $w2))
        (local.set $w
          (f64x2.add
            (f64x2.add (f64x2.mul (local.get $w0) (local.get $v0))`],
  ['one_page_more', M, 'the memory has one page more', page],
];
const run = (cmd, args, timeout = 0) => new Promise((done) => {
  const told = (err, out, err2) => done({ code: err ? err.code ?? 'time' : 0, out, err: err2 });
  execFile(cmd, args, { encoding: 'utf8', cwd: here, timeout, maxBuffer: 1 << 26 }, told);
});
const text = (file) => fs.readFileSync(join(here, 'src_s4b', file), 'utf8');
// a copy of the text with one fragment changed, built and gated: the build's last word if it fails, else the red
// tests. A build stages its fragments by its output's name, so each copy has a name of its own. The copies stay in
// build/ from run to run: a copy takes the place of the last one, and nothing is removed.
const MINUTES = 5;
async function gated(name, file, changed) {
  const id = `plant4b_${name}`, dir = join(here, 'build', id), wasm = join(dir, `${id}.wasm`);
  fs.cpSync(join(here, 'src_s4b'), dir, { recursive: true });
  fs.writeFileSync(join(dir, file), changed);
  const b = await run('bash', ['build_s4b.sh', wasm, dir]);
  if (b.code) return { failed: b.err.trim().split('\n').pop(), red: [] };
  const g = await run(process.execPath, ['gate4b.mjs', wasm, '--small', '--workers', '1', '--s4t', s4t],
    60000 * MINUTES);
  const red = [...g.out.matchAll(/^(Z\d \w+), [^:]*: FAIL/gm)].map((m) => m[1]);
  if (!g.out.includes('S4b kernel gates')) red.push(g.code === 'time' || g.code === null
    ? `no end in ${MINUTES} minutes` : 'no start');
  return { red };
}
async function plant([name, file, , from, to]) {
  if (from === undefined) return `NO EDIT ${name}: none is given`;
  const was = text(file), whole = typeof from === 'function';
  const now = whole ? from(was) : was.replace(from, () => to), n = whole ? 1 : was.split(from).length - 1;
  if (n !== 1 || now === was) return `NO EDIT ${name}: ${whole ? 'not one match each' : `${n} matches`}`;
  const { failed, red } = await gated(name, file, now), by = red.filter((test) => !sound.red.includes(test));
  if (failed) return `NO BUILD ${name}: ${failed}`;
  return by.length ? `CAUGHT ${name}: red ${by.join(', ')}` : `MISSED ${name}`;
}
const part = argv[0]?.match(/^(\d+)\/(\d+)$/);
if (argv[0] === '--list') {
  const row = ([name, file, what, from]) => `${name.padEnd(28)}${file.padEnd(18)}${what}${from ? '' : ' (no edit)'}`;
  console.log(PLANTS.map(row).join('\n'));
  process.exit(0);
}
const todo = PLANTS.filter((p, i) => (part ? i % +part[2] === +part[1] - 1 : !argv.length || argv.includes(p[0])));
const sound = await gated(part ? `none_${part[1]}` : 'none', M, text(M)), out = [];
const green = !sound.failed && !sound.red.length;
console.log(`the text without a fault: ${green ? 'green' : sound.failed ?? `red ${sound.red.join(', ')}`}`);
for (let i = 0; i < todo.length; i += side) {
  const said = await Promise.all(todo.slice(i, i + side).map(plant));
  console.log(said.join('\n'));
  out.push(...said);
}
const caught = out.filter((l) => l.startsWith('CAUGHT')).length;
console.log(`S4b plants: ${caught}/${todo.length}`);
process.exit(green && caught === todo.length ? 0 : 1);
