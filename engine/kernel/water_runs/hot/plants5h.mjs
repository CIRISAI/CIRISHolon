// Line hot (issue #552): the planted faults of the hot slabs' readers. Each fault is an edit of read5h.mjs's text
// that matches exactly once, written as a copy beside it and read by the whole gate. A fault is caught when any
// test is red.
//
//   node plants5h.mjs [--no-runs] [--build-only]      (from engine/kernel/water_runs/hot)
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2), text = fs.readFileSync(join(HERE, 'read5h.mjs'), 'utf8');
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
];
let caught = 0, bad = 0;
for (const [name, words, from, to] of PLANTS) {
  const n = text.split(from).length - 1;
  if (n !== 1) { console.log(`${name}: the text matches ${n} times`); bad++; continue; }
  if (argv.includes('--build-only')) continue;
  const file = join(HERE, `.plant_${name}.mjs`);
  fs.writeFileSync(file, text.replace(from, to));
  const r = spawnSync(process.execPath, [join(HERE, 'gate5h.mjs'), '--reader', file, ...argv.filter((a) => a === '--no-runs')], { encoding: 'utf8' });
  fs.rmSync(file);
  const red = r.stdout.split('\n').filter((l) => l.includes(': RED')).map((l) => l.split(':')[0]);
  if (r.status !== 0 && red.length) caught++;
  console.log(`${name}, ${words}: ${r.status !== 0 && red.length ? `caught by ${red.join(', ')}` : 'NOT CAUGHT'}`);
}
if (bad) process.exit(2);
if (argv.includes('--build-only')) { console.log(`hot plants: every one of ${PLANTS.length} edits matches once`); process.exit(0); }
console.log(`hot plants: ${caught} of ${PLANTS.length} planted faults caught${argv.includes('--no-runs') ? ', the walked slabs not read' : ''}`);
process.exit(caught === PLANTS.length ? 0 : 1);
