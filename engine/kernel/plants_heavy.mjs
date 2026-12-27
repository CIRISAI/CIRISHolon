// The planted faults of heavy water's gate (briefs/HEAVY.md, part 5): `node plants_heavy.mjs`.
// Each fault is laid in a copy of the three forks' folders, or named to a host by HEAVY_PLANT, and the gate runs
// on it without its two chains. A fault is caught when a test is red. A fault that no test catches is a missing test.
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), ROOT = join(here, 'build', 'plants_heavy');
const DIRS = ['src_s4d_heavy', 'src_s4r_heavy', 'src_s5s_heavy'];
const turn = (dir, f, from, to) => (root) => {
  const p = join(root, dir, f), s = readFileSync(p, 'utf8');
  if (!s.includes(from)) throw new Error(`the plant finds no "${from}" in ${f}`);
  writeFileSync(p, s.replace(from, to));
};
const law = (from, to) => turn('src_s5s_heavy', '9l_law7.wat', from, to);
const light = (dir, of, f) => (root) => cpSync(join(here, of, f), join(root, dir, f));
const M1 = '  (f64.store offset=104 (local.get $rec) (f64.const 2.0))  ;; m1\n';
const M2 = '  (f64.store offset=112 (local.get $rec) (f64.const 2.0))  ;; m2\n';
const ZA = '  (i64.store offset=16 (local.get $rec) (i64.const 0))  ;; site 1\'s (Z, A)\n'
  + '  (i64.store offset=24 (local.get $rec) (i64.const 0))  ;; site 2\'s (Z, A)\n';
const PLANTS = [
  ['the arms keep hydrogen\'s mass', turn('src_s4d_heavy', '97d_arms4.wat', '0x1.c7b8dcf4623d1p+11',
    '0x1.c7b8dcf4623d1p+10')],
  ['the arms weigh the deuteron 3', turn('src_s4d_heavy', '97d_arms4.wat', '0x1.c7b8dcf4623d1p+11',
    '0x1.55cab5b749ae0p+12')],
  ['the walk\'s first light site weighs 1', law(M1, M1.replace('2.0', '1.0'))],
  ['the walk\'s second light site keeps its mass by the count', law(M2, '')],
  ['the walk keeps hydrogen\'s (Z, A), so the count weighs both sites 1', law(ZA, '')],
  ['the heavy walk holds the light law\'s numbers', light('src_s5s_heavy', 'src_s5s', '9n_numbers5.wat')],
  ['the heavy pulls hold the light water\'s record', light('src_s4r_heavy', 'src_s4r', '9n_pulls4.wat')],
  ['the host\'s recount takes travel three times', null, 'travel_thrice'],
  ['the virial\'s heavy water turns with the light water\'s masses', null, 'virial_light'],
  ['the pair\'s walk leaves the turnings out', null, 'still'],
];
let caught = 0;
for (const [name, lay, env] of PLANTS) {
  rmSync(ROOT, { recursive: true, force: true });
  for (const d of DIRS) { mkdirSync(join(ROOT, d), { recursive: true }); cpSync(join(here, d), join(ROOT, d),
    { recursive: true }); }
  if (lay) lay(ROOT);
  const r = spawnSync('node', ['gate_heavy.mjs', '--quick', '--forks', ROOT], { cwd: here, encoding: 'utf8',
    env: { ...process.env, HEAVY_PLANT: env ?? '' }, maxBuffer: 1 << 26 });
  const red = r.stdout.split('\n').filter((l) => l.includes(': RED: ')).map((l) => l.split(' ')[0]);
  if (red.length) caught++;
  console.log(`${name}: ${red.length ? `caught by ${red.join(', ')}` : 'NOT CAUGHT'}`);
}
rmSync(ROOT, { recursive: true, force: true });
console.log(`heavy water's plants: ${caught}/${PLANTS.length} caught`);
process.exitCode = caught === PLANTS.length ? 0 : 1;
