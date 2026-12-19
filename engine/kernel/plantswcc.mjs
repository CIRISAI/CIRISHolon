// SPEC_WC amendment 3's plants on the referee's matrices and on the kernel (SPEC_WC_AMEND3.md section 4). Each plant is a
// one-line change to a copy: the host plants run pinwc's stage a3 with the plant into a scratch directory and read WB2 (full) on
// what it wrote (gatewcc_ref); the kernel plant builds a planted kernel.wasm and reads WB1 (full) on it (gatewcc.mjs). WB-P8c is
// read by wb5full.sh, WB-P3L and WB-P7 (on full) by plantswcc_gpu.sh.
// usage: CARGO_TARGET_DIR=<dir> node plantswcc.mjs [WB-P3b WB-P13full WB-P3]
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const ex = join(process.env.CARGO_TARGET_DIR ?? '', 'release', 'examples');

function last(r) { const l = (r.stdout || '').trim().split('\n').reverse().find((x) => x.startsWith('{')); try { return JSON.parse(l); } catch { return null; } }
function lines(r, re) { return (r.stdout || '').split('\n').filter((l) => re.test(l)).map((l) => l.slice(0, 300)).join(' | '); }
const red = (v) => Object.fromEntries(Object.entries(v ?? {}).map(([g, ok]) => [g, !ok]));

// a host plant: stage a3 with the plant writes its matrices and pins into dir; WB2 (full) reads the matrices
const hostPlant = (plant) => (dir) => {
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const bm = join(dir, 'bmats.json');
  const p = spawnSync(join(ex, 'pinwc'), ['--stage', 'a3', '--plant', String(plant), '--bmats-out', bm, '--out', join(dir, 'pins.json')], { encoding: 'utf8' });
  if (p.status !== 0) throw new Error('pinwc a3 plant ' + plant + ': ' + (p.stderr || '').slice(-200));
  const r = spawnSync(join(ex, 'gatewcc_ref'), ['--bmats', bm, '--only', 'WB2'], { encoding: 'utf8', maxBuffer: 1 << 26 });
  return { red: red(last(r)), detail: lines(r, /^WB2full/) };
};
// the kernel plant: an edited copy of src/, built; WB1 (full) on it
const kernelPlant = (edit) => (dir) => {
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  cpSync(join(here, 'src_wc'), join(dir, 'src'), { recursive: true });
  edit(join(dir, 'src'));
  execFileSync(join(here, 'build.sh'), [join(dir, 'src'), join(dir, 'kernel.wasm')], { stdio: 'pipe' });
  const r = spawnSync('node', [join(here, 'gatewcc.mjs'), join(dir, 'kernel.wasm'), '--json'], { encoding: 'utf8', maxBuffer: 1 << 28 });
  return { red: red(last(r)), detail: lines(r, /: FAIL/) || (r.stderr || '').slice(-300) };
};
function rep(src, file, oldS, newS) {
  const p = join(src, file);
  const s = readFileSync(p, 'utf8');
  if (s.split(oldS).length !== 2) throw new Error('PLANT EDIT: not found once in ' + file);
  writeFileSync(p, s.replace(oldS, newS));
}

const PLANTS = [
  ['WB-P3b', ['WB2full_ii'], hostPlant(31)],
  ['WB-P13full', ['WB2full_iii'], hostPlant(33)],
  ['WB-P3', ['WB1full'], kernelPlant((s) => rep(s, 'c0_words.wat',
    `  (f64.add (f64.add (f64.mul (f64.load offset=0 (local.get $r)) (local.get $f0))
                    (f64.mul (f64.load offset=8 (local.get $r)) (local.get $f1)))
           (f64.mul (f64.load offset=16 (local.get $r)) (local.get $f2))))`,
    `  (f64.add (f64.mul (f64.load offset=0 (local.get $r)) (local.get $f0))
           (f64.add (f64.mul (f64.load offset=8 (local.get $r)) (local.get $f1))
                    (f64.mul (f64.load offset=16 (local.get $r)) (local.get $f2)))))`))],
];

const only = process.argv.slice(2).filter((a) => !a.startsWith('--'));
let caught = 0, total = 0;
for (const [name, gates, run] of PLANTS) {
  if (only.length && !only.includes(name)) continue;
  const dir = join(here, 'build', 'plantwcc_' + name);
  let res;
  try { res = run(dir); } catch (e) { res = { red: {}, detail: 'build or run failed: ' + String(e.message).slice(0, 300) }; }
  const reds = Object.keys(res.red).filter((g) => res.red[g]);
  total++;
  const ok = gates.every((g) => res.red[g]);
  if (ok) caught++;
  console.log(`${name}: named ${gates.join(', ')}; ${ok ? 'RED (caught)' : 'NOT CAUGHT'}; red gates: ${reds.join(',') || 'none'}${res.detail ? '\n    ' + res.detail : ''}`);
}
console.log(`WC amendment 3 plants: ${caught} of ${total} caught`);
process.exit(caught === total ? 0 : 1);
