// The planted faults of tier S5e (briefs/KEPT.md, part 5): each is an edit of one match in a copy of the fork's
// text, of the host's arithmetic or of the law's program, and the gate's lines on it. A fault is caught when a line
// fails. usage: node plants5e.mjs [name ...]; several processes can each take some of the names
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), build = join(here, 'build'), only = process.argv.slice(2);
// where, the name, the text that is found, what stands in its place, the gate's tests that are run on it
const PLANTS = [
  ['kernel', 'the kept sums forget', '(f64.add (f64.load offset=512 (local.get $s))',
    '(f64.add (f64.mul (f64.load offset=512 (local.get $s)) (local.get $forget))', 'E0,S1'],
  ['kernel', 'the kept sums under g_own alone', '      (if (local.get $read)\n        (then\n          ;; the minus',
    '      (if (local.get $own)\n        (then\n          ;; the minus', 'E0,S1'],
  ['kernel', 'one side only', '(local.set $vs (f64.mul (f64.const 0.5) (f64.add (local.get $ep) (local.get $em))))',
    '(local.set $vs (local.get $ep))', 'E0,S1,S4g'],
  ['kernel', 'the moment not sent back',
    '(f64.mul (local.get $mass) (f64.load (i32.add (global.get $g_T1) (local.get $i))))', '(f64.const 0.0)',
    'E0,S4g'],
  ['kernel', 'the push with the spread stretched',
    '(f64.mul (f64.sub (local.get $sx) (f64.const 1.0)) (f64.load offset=72 (global.get $g_FR))))',
    '(f64.mul (f64.sub (local.get $sx) (f64.const 1.0)) (f64.add (f64.load offset=72 (global.get $g_FR)) '
    + '(f64.load offset=0 (global.get $g_SHP)))))', 'E0'],
  ['kernel', 'the count gained at every molecule', '      (local.set $m (i32.add (local.get $m) (i32.const 1)))\n'
    + '      (br $l)))\n  (if (local.get $read)  ;; the kept count',
  '      (i64.store offset=640 (global.get $GW5) (i64.add (i64.load offset=640 (global.get $GW5)) (i64.const 1)))\n'
    + '      (local.set $m (i32.add (local.get $m) (i32.const 1)))\n      (br $l)))\n'
    + '  (if (local.get $read)  ;; the kept count', 'E0'],
  ['kept', 'K left out', '  return sum / (2.0 * n);', '  return 0.0 * sum;', 'S1,S3'],
  ['kept', 'K whole, its half left out', '  return sum / (2.0 * n);', '  return sum / n;', 'S1,S3'],
  ['kept', 'the count\'s part left out', '(0.5 * (gapClassical + gapSpread)) + phiOwn',
    '(0.5 * (gapClassical + gapSpread)) + (0.0 * phiOwn)', 'S2'],
  ['kept', 'the half of k a left out of the count\'s part', '- (0.5 * r.k[q] * r.a[q])',
    '- (0.0 * r.k[q] * r.a[q])', 'S2'],
  ['kept', 'the term of M left out', '  return host ? e - hostTerm(r, host, body, kelvin, N) : e;', '  return e;',
    'S3'],
  ['kept', 'the host\'s spring in the place of the walk\'s own', '  const e = eClassical + r.K;',
    '  const e = eClassical + (host ? 0.5 * WAYS.reduce((s, g, q) => s + (g * host[q] * r.a[q]), 0.0) : r.K);',
    'S3'],
  ['row', 'one width for all in a slab is taken', "if (!own && !zero && /^(W2|R6)/.test(UNIT)) {",
    'if (own && zero) {', 'H1'],
  ['row', 'the mode left off in a unit', "this.g('g_mode', 0, ASK.mode); s.mode = ASK.mode;", 's.mode = ASK.mode;',
    'S5'],
  ['row', 'a law is heard on one side only', 'mean([1, -1].map((sg) => {', 'mean([1].map((sg) => {', 'N4'],
  ['law', 'the last numbers of the record are not laid', 'rec.copy(to, at[0]);', 'rec.copy(to, at[0], 0, BYTES - 16);', 'N1'],
  ['pass', 'a record of another law is taken', 'if (digest !== undefined && digest !== folder.digest)', 'if (digest === null)', 'N2'],
  ['pass', 'a share loses its short units', 'b.sum += w; b.at.push(i);', 'b.sum += w; if (w > 20) b.at.push(i);', 'N3'],
  ['melt', 'the two ends of a law are added with one sign', '0.5 * (x7.apart[0] - xn.apart[0])', '0.5 * (x7.apart[0] + xn.apart[0])', 'N5'],
  ['settled', 'the walls and the molecules are not compared', 'Math.abs(push) <= JOINT && ', '', 'N6'],
  ['settled', 'a box that fills is taken', ' && Math.abs(fill) <= JOINT', '', 'N6'],
  ['row', 'the liquid does not settle first', 'own && SETTLE > 0 ? SETTLE * SCALE', 'own && SETTLE < 0 ? SETTLE * SCALE', 'N6'],
  ['pass', 'a record of the first bath stands', ' && j.kept.noise[0] === rateOf(j.unit)', '', 'N6'],
  ['settled', 'the errors are never widened', 'Math.sqrt(Math.max(1.0, square))', 'Math.sqrt(Math.min(1.0, square))', 'N8'],
  ['readings', "a box's energy goes to the builder", 'W1.push({ T: k.t, rho: [r.rho.mean, r.rho.err], p: [p.mean, p.err] });',
    'W1.push({ T: k.t, rho: [r.rho.mean, r.rho.err], p: [p.mean, p.err], e: [e, r.e.err / j.n] });', 'N7'],
];
const FILES = { kernel: join(here, 'src_s5e', '9z_spread5.wat'), kept: join(here, 'kept5e.mjs'),
  row: join(here, 'row5e.mjs'), law: join(here, 'law5e.mjs'), pass: join(here, 'pass5e.mjs'), melt: join(here, 'melt5e.mjs'), settled: join(here, 'settled5e.mjs'),
  readings: join(here, 'readings5e.mjs') };
let missed = 0;
for (const [where, name, from, to, tests] of PLANTS) {
  if (only.length && !only.includes(name)) continue;
  const text = fs.readFileSync(FILES[where], 'utf8'), at = text.indexOf(from);
  if (at < 0 || text.indexOf(from, at + 1) >= 0) { console.log(`MISSED ${name}: its text stands ${at < 0 ? 'nowhere' : 'twice'}`); missed++; continue; }
  const planted = text.replace(from, () => to), args = [join(here, 'gate5e.mjs'), '--only', tests, '--no-cost'];
  const env = { ...process.env };
  let made = null;
  if (where === 'kernel') {
    const dir = join(build, `plant5e_src_${process.pid}`), wasm = join(build, `plant5e_${process.pid}.wasm`);
    fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    for (const f of fs.readdirSync(join(here, 'src_s5e'))) fs.copyFileSync(join(here, 'src_s5e', f), join(dir, f));
    fs.writeFileSync(join(dir, '9z_spread5.wat'), planted);
    const b = spawnSync('bash', [join(here, 'build_s5e.sh'), wasm, dir], { encoding: 'utf8' });
    if (b.status !== 0) { console.log(`caught ${name}: the planted text does not build`); continue; }
    args.push('--kernel', wasm);
  } else if (where === 'kept') {
    made = join(build, `plant_kept5e_${process.pid}.mjs`); fs.writeFileSync(made, planted); env.KEPT5E = made;
  } else { made = join(here, `${where}5e_planted_${process.pid}.mjs`); fs.writeFileSync(made, planted); args.push(`--${where}5e`, made); }
  const g = spawnSync(process.execPath, args, { encoding: 'utf8', env });
  if (made) fs.rmSync(made, { force: true });
  const red = g.stdout.split('\n').filter((l) => l.startsWith('FAIL')).map((l) => l.slice(5).split(':')[0]);
  if (g.status !== 0 && red.length) console.log(`caught ${name}: ${red.join('; ')}`);
  else { console.log(`MISSED ${name}: ${tests} stay green`); missed++; }
}
console.log(missed ? `plants5e: ${missed} faults are missed` : 'plants5e: every fault is caught');
process.exit(missed ? 1 : 0);
