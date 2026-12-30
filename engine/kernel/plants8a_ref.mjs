// The planted faults of the splash's referee (briefs/SPLASH.md, P0): one for each law of tests/laws.rs, and for rough
// play. A row is [name, the test that has to find it, file of src/, a text that stands in it once, the text that takes
// its place, what that breaks in words].
// For each row the crate is copied into a temporary folder and the fault is planted there. The tests are built, which
// has to go well, and the row's own test is run alone: a law by its letter, rough play by the word `rough`. A fault is
// caught when that test ends red. A fault that its test lets through is a missing test. The crate with no fault is
// built and read first, by every test, and it is green. The pins' own faults stand in tests/kernel8a_ref.rs.
// usage: node plants8a_ref.mjs [--jobs n] [name ...]
//   --jobs   how many at a time (2). Each has a target folder of its own under CARGO_TARGET_DIR, or a temporary one
// The last line is `S8a referee plants: caught/all`, and the program ends red where the two are not the same.
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), CRATE = join(here, '../crates/holon-splash-ref');
const PLANTS = [
  ['push', 'a', 'flow.rs', 'm.v[l] += m.f[l] * k; m.w[l]', 'm.v[l] += 0.85 * m.f[l] * k; m.w[l]',
    'the water pushes a thing with 85 hundredths of its pressure'],
  ['porous', 'b', 'flow.rs', 'let s = cl(0.5 - (self.gap(b, x).0 - m.s[2]), 0., 1.);',
    'let s = 0.5 * cl(0.5 - (self.gap(b, x).0 - m.s[2]), 0., 1.);',
    'half of the water that meets a thing goes through it'],
  ['top', 'c', 'flow.rs', 'let near = self.ty[c] == 1 || self.ty[d] == 1;',
    'let near = self.ty[c] == 1 && self.ty[d] == 1;', 'the pressure does not reach the water\'s surface'],
  ['froth', 'd', 'flow.rs', '(1. + a) + (swell * k) * k', '1. + (swell * k) * k', 'air takes no room in the water'],
  ['flow', 'e', 'flow.rs', 'let e = k * (self.p[d] - self.p[c]);', 'let e = 0.98 * k * (self.p[d] - self.p[c]);',
    'the water takes 98 hundredths of the push that stops it'],
  ['give', 'e', 'flow.rs', 'if !movers || self.jv.is_empty() { return; }', 'return;',
    'the pressure does not know that a thing gives way to it'],
  ['rest', 'f', 'heat.rs', 'self.hs[c] = q as i32; self.hq[c] -= q * n;', 'self.hs[c] = q as i32; self.hq[c] = 0;',
    'what is left when a cell shares its heat among its parcels is thrown away'],
  ['sky', 'f', 'heat.rs', 'if gone { self.books.n_sky += 1; ', 'if gone { ', 'steam that leaves is not in the books'],
  ['thick', 'g', 'state.rs', '(FLIP, 0.97)', '(FLIP, 0.)', 'a parcel keeps nothing of its own speed'],
  ['clear', 'g', 'state.rs', '(FROTH, 0.7)', '(FROTH, 0.)', 'no blow beats air into the water'],
  ['heavy', 'h', 'flow.rs', 'if own == 0 { s *= icev; }', 'if own == 0 { s *= 0.85; }',
    'the water pushes ice with 78 hundredths of its push'],
  ['whole', 'h', 'ice.rs', 'to = s[3] as usize;', 'to = l;', 'a blow throws chips and makes no new piece'],
  ['loose', 'h', 'ice.rs', '{ 0.35 } { l } else { b }', '{ 0.35 } { b } else { b }', 'nothing freezes into ice'],
  ['die', 'i', 'state.rs', 'let mut r = self.rng;', 'let mut r = self.rng ^ self.px.as_ptr() as usize as u32 | 1;',
    'the throws of chance hang on where the parcels lie in memory'],
  ['turn', 'j', 'body.rs', 'cross(sub(x, v3(o.p)), j)));',
    'cross(sub(x, v3(o.p)), j))); let dw = if l >= ICE0 { [dw[0], 0.7 * dw[1], dw[2]] } else { dw };',
    'a push on ice loses three tenths of its turning about one axis'],
  ['spot', 'j', 'body.rs', 'tab(&o.i, cross(sub(x, v3(o.p)), j))',
    'tab(&o.i, cross(sub(x, v3(self.mv[b].p)), j))',
    'a push on a thing in ice turns the piece about the thing'],
  ['weak', 'k', 'state.rs', 'self.pull = p; self.gs = gs;', 'self.pull = p; self.gs = 0.85 * gs;',
    'a planet pulls with 85 hundredths of its pull'],
  ['nook', 'l', 'flow.rs', ' || v > 1.5 * o { 1 }', ' { 1 }',
    'a nook that only cut cells touch draws water in for good'],
  ['bound', 'rough', 'flow.rs', 'if e > FASTEST * FASTEST {', 'if false {', 'nothing bounds a parcel\'s speed'],
  ['spin', 'rough', 'ice.rs', 'f(mul(v3(m.w), 1. - 0.3 * dt), SPIN)', 'mul(v3(m.w), 1. - 0.3 * dt)',
    'nothing bounds how fast a thing spins'],
];
const LAWS = fs.readFileSync(join(CRATE, 'tests/laws.rs'), 'utf8'), ROUGH = 'nothing_breaks_it';
const TESTS = [...LAWS.matchAll(/^fn ([a-z]_\w+)\(\)/gm)].map((m) => m[1]);
const without = TESTS.filter((t) => !PLANTS.some(([, test]) => t.startsWith(`${test}_`)));
const args = process.argv.slice(2), at = args.indexOf('--jobs'), JOBS = at < 0 ? 2 : Number(args[at + 1]);
const named = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--jobs');
const fail = (say) => { console.log(`plants8a_ref: ${say}`); process.exit(1); };
const unknown = named.filter((n) => !PLANTS.some(([name]) => name === n));
if (without.length) fail(`no fault is planted for ${without.join(', ')}`);
if (unknown.length) fail(`no fault is named ${unknown.join(', ')}`);
if (!(JOBS >= 1)) fail('--jobs takes a number');

const room = fs.mkdtempSync(join(tmpdir(), 'plants8a-ref-'));
process.on('exit', () => fs.rmSync(room, { recursive: true, force: true }));
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(1));
const cargo = (dir, lane, a) => new Promise((done) => {
  const target = join(process.env.CARGO_TARGET_DIR ?? room, `plants8a_ref_${lane}`);
  const env = { ...process.env, CARGO_TARGET_DIR: target, CARGO_INCREMENTAL: '0' };
  const o = { cwd: dir, encoding: 'utf8', maxBuffer: 1 << 26, timeout: 600000, env };
  execFile('cargo', ['test', '--release', '--offline', ...a], o, (err, out, e2) => {
    done({ red: err !== null, out: out + e2 });
  });
});
/// A copy of the crate by itself, with the fault in it.
function copy(name, file, find, put) {
  const dir = join(room, name);
  for (const d of ['src', 'tests']) fs.cpSync(join(CRATE, d), join(dir, d), { recursive: true });
  fs.rmSync(join(dir, 'tests/kernel8a_ref.rs'));
  fs.writeFileSync(join(dir, 'Cargo.toml'), `${fs.readFileSync(join(CRATE, 'Cargo.toml'), 'utf8')}\n[workspace]\n`);
  if (!file) return dir;
  const path = join(dir, 'src', file), text = fs.readFileSync(path, 'utf8'), count = text.split(find).length - 1;
  if (count !== 1) fail(`${name}: its text stands ${count} times in ${file}`);
  fs.writeFileSync(path, text.replace(find, () => put));
  return dir;
}
const why = (out) => (out.match(/panicked at [^\n]*\n([^\n]*)/)?.[1] ?? out.trim().split('\n').at(-1)).trim();
const BOTH = ['--test', 'laws', '--test', 'rough'];
const green = await cargo(copy('none'), 0, BOTH);
if (green.red) fail(`the referee with no fault is red: ${why(green.out)}`);
console.log(`the referee with no fault: green, ${[...green.out.matchAll(/^test \S+ \.\.\. ok$/gm)].length} tests`);
const left = PLANTS.filter(([name]) => !named.length || named.includes(name)), all = left.length;
let caught = 0;
await Promise.all(Array.from({ length: Math.min(JOBS, all) }, async (_, lane) => {
  for (let p = left.shift(); p; p = left.shift()) {
    const [name, test, file, find, put, breaks] = p, dir = copy(name, file, find, put);
    const built = await cargo(dir, lane, [...BOTH, '--no-run']);
    if (built.red) { console.log(`${name}: NOT BUILT -- ${why(built.out)}`); continue; }
    const only = TESTS.find((t) => t.startsWith(`${test}_`)) ?? ROUGH, of = only === ROUGH ? 'rough' : 'laws';
    const read = await cargo(dir, lane, ['--test', of, '--', '--exact', only]);
    const ran = /running 1 test/.test(read.out), ok = read.red && ran;
    if (ok) caught++;
    console.log(`${name}: ${ok ? 'caught' : 'NOT CAUGHT'} by ${test === 'rough' ? 'rough play' : `law ${test}`} -- ${
      breaks}${ok ? ` (${why(read.out).slice(0, 110)})` : ''}`);
    fs.rmSync(dir, { recursive: true, force: true });
  }
}));
console.log(`S8a referee plants: ${caught}/${all}`);
process.exitCode = caught === all ? 0 : 1;
