// Line hot (issue #552): the planted faults of the hot slabs' readers and of the hold. Each fault is an edit of the
// text of read5h.mjs, of hold5h.mjs or of the builder's two files (examples/sheet5h/) that matches exactly once,
// written as a copy and read by the whole gate. A fault of the builder is built as the example sheet5h_plant. A
// fault is caught when any test is red that is green with no fault.
//
//   node plants5h.mjs [--no-runs] [--build-only] [--builder FILE]      (from engine/kernel/water_runs/hot)
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2);
const CRATE = join(HERE, '..', '..', '..', 'crates', 'holon-kernel-ref'), EX = join(CRATE, 'examples', 'sheet5h'), ENGINE = join(HERE, '..', '..', '..');
const TEXT = { reader: fs.readFileSync(join(HERE, 'read5h.mjs'), 'utf8'), hold: fs.readFileSync(join(HERE, 'hold5h.mjs'), 'utf8'),
  builder: fs.readFileSync(join(EX, 'fluid5h.rs'), 'utf8'), main: fs.readFileSync(join(EX, 'main.rs'), 'utf8') };
const RUST = { builder: 'fluid5h.rs', main: 'main.rs' }, TARGET = process.env.CARGO_TARGET_DIR ?? join(ENGINE, 'target');
// a fault of the builder: its example's folder copied as sheet5h_plant with the edit, built, and handed to the gate
function planted(of, text) {
  const dir = join(CRATE, 'examples', 'sheet5h_plant');
  fs.rmSync(dir, { recursive: true, force: true }); fs.cpSync(EX, dir, { recursive: true }); fs.writeFileSync(join(dir, RUST[of]), text);
  const b = spawnSync('cargo', ['build', '--release', '-q', '-p', 'holon-kernel-ref', '--example', 'sheet5h_plant'], { cwd: ENGINE, encoding: 'utf8', env: { ...process.env, RUSTC_WRAPPER: '', CARGO_INCREMENTAL: '0' } });
  fs.rmSync(dir, { recursive: true });
  if (b.status !== 0) throw new Error(`the planted builder does not build: ${b.stderr.split('\n').find((l) => l.startsWith('error'))}`);
  return ['--builder', join(TARGET, 'release', 'examples', 'sheet5h_plant')];
}
const PLANTS = [
  ['exponent', 'the exponent 0.5 (HOT.md, task 2)', 'BETA = 0.326', 'BETA = 0.5'],
  ['crossing', 'the line\'s crossing taken on the wrong side of its middle', 'const Tc = L.x0 - (L.a / L.b)', 'const Tc = L.x0 + (L.a / L.b)'],
  ['weights', 'the gap\'s power drawn with the gap\'s own errors', 'ys = gap.map((g, i) => (y[i] / (beta * g)) * ge[i])', 'ys = gap.map((g, i) => ge[i])'],
  ['diameter', 'the critical density at the slabs\' middle temperature', 'rhoc = D.a + (D.b * (Tc - D.x0))', 'rhoc = D.a'],
  ['push', 'the push drawn as a line in T', 'line(rows.map((r) => 1.0 / r.T), rows.map((r) => Math.log(r.p[0]))', 'line(rows.map((r) => r.T), rows.map((r) => Math.log(r.p[0]))'],
  ['error', 'the critical temperature\'s error without the slope\'s', 'Math.hypot(L.a_err / L.b, (L.a * L.b_err) / (L.b * L.b))', 'Math.hypot(L.a_err / L.b, 0.0)'],
  ['guess', 'real water\'s densities left at the first guess', 'for (let it = 0; it < 60; it++) {', 'for (let it = 0; it < 0; it++) {'],
  ['gibbs', 'real water\'s two densities by the push alone', '(A.g - Q.g) / (461.51805 * T)];', '(a - 2.0 * RHOC) / RHOC];'],
  ['skin', 'the slab\'s far skin twice as wide', 'Math.tanh((z - z2) / w)));', 'Math.tanh((z - z2) / (2.0 * w))));'],
  ['avogadro', 'a bin\'s density without the mole', '(takes * side * side * width * NA)', '(takes * side * side * width)'],
  ['steps', 'the kernel\'s bins counted as at every eighth step', 'gram(ks, blocks.length * BLOCK, side, kl, mass)', 'gram(ks, blocks.length * takes, side, kl, mass)'],
  ['steam', 'the liquid\'s density in the steam\'s place', 'rhoV: [1000 * s.rhoV.mean, 1000 * s.rhoV.err]', 'rhoV: [1000 * s.rhoL.mean, 1000 * s.rhoV.err]'],
  ['half', 'the second half read as the first', "rhoV: [col('rhoV', fits.slice(0, half)), col('rhoV', fits.slice(half))]", "rhoV: [col('rhoV', fits.slice(0, half)), col('rhoL', fits.slice(half))]"],
  ['single', 'a mean\'s error from single parts alone', '...[3, 6].filter((k) => v.length >= 4 * k)', '...[].filter((k) => v.length >= 4 * k)'],
  ['wander', 'a slab\'s bins moved the wrong way', 'A[i - c + bins] += b.z[i]; C[i - c + bins]++;', 'A[i + c + bins] += b.z[i]; C[i + c + bins]++;'],
  ['columns', 'the vapour\'s error from one column\'s share', 'const own = Math.sqrt(1.0 / W), scatter', 'const own = Math.sqrt(1.0 / W) / 100.0, scatter_ = 0, scatter'],
  ['critical', 'the hold without the critical point', 'out.critical = {', 'out.critical_ = {', 'hold'],
  ['apart', 'the slabs left out of the fit', "rhoL: [s.rhoL.mean, s.rhoL.err], join: true }", "rhoL: [s.rhoL.mean, s.rhoL.err], join: false }", 'hold'],
  ['litre', 'the critical density in kg/m³', 'rho: [c.rhoc / 1000.0, c.rhoc_err / 1000.0]', 'rho: [c.rhoc, c.rhoc_err]', 'hold'],
  ['gas', 'the flat isotherm without the gas\'s own slope', '.chain([-1.0 / ds]).collect());', '.chain([0.0]).collect());', 'builder'],
  ['curve', 'the flat isotherm without its curve', 'rows.push(terms.iter().map(two).chain([0.0]).collect());', '', 'builder'],
  ['error', 'the critical temperature held within nothing', 'ds: (2.25 * t[1] / t[0]).max(LEAST_FLAT),', 'ds: 1e9,', 'main'],
];
// the gate with no fault: a test that is red there catches nothing
const reds = (out) => out.split('\n').filter((l) => l.includes(': RED')).map((l) => l.split(':')[0]);
const pass = argv.filter((a, i) => a === '--no-runs' || a === '--builder' || argv[i - 1] === '--builder');
const BASE = argv.includes('--build-only') ? [] : reds(spawnSync(process.execPath, [join(HERE, 'gate5h.mjs'), ...pass], { encoding: 'utf8' }).stdout);
if (BASE.length) console.log(`with no fault the gate is red at ${BASE.join(', ')}: these catch nothing here`);
let caught = 0, bad = 0;
for (const [name, words, from, to, of = 'reader'] of PLANTS) {
  const text = TEXT[of], n = text.split(from).length - 1;
  if (n !== 1) { console.log(`${name}: the text matches ${n} times`); bad++; continue; }
  if (argv.includes('--build-only')) continue;
  const file = join(HERE, `.plant_${name}.mjs`), mine = argv.filter((a, i) => a === '--no-runs' || (!RUST[of] && (a === '--builder' || argv[i - 1] === '--builder')));
  if (RUST[of] && argv.includes('--no-runs')) { console.log(`${name}, ${words}: a fault of the builder, not read without the walked slabs`); continue; }
  if (!RUST[of]) fs.writeFileSync(file, text.replace(from, to));
  const r = spawnSync(process.execPath, [join(HERE, 'gate5h.mjs'), ...(RUST[of] ? planted(of, text.replace(from, to)) : [`--${of}`, file]), ...mine], { encoding: 'utf8' });
  fs.rmSync(file, { force: true });
  const red = reds(r.stdout).filter((t) => !BASE.includes(t));
  if (r.status !== 0 && red.length) caught++;
  console.log(`${name}, ${words}: ${r.status !== 0 && red.length ? `caught by ${red.join(', ')}` : 'NOT CAUGHT'}`);
}
if (bad) process.exit(2);
if (argv.includes('--build-only')) { console.log(`hot plants: every one of ${PLANTS.length} edits matches once`); process.exit(0); }
console.log(`hot plants: ${caught} of ${PLANTS.length} planted faults caught${argv.includes('--no-runs') ? ', the walked slabs not read' : ''}`);
process.exit(caught === PLANTS.length ? 0 : 1);
