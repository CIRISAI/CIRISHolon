// The list of the pass's walks (water_runs/notes/PASS.md, tasks 1, 2 and 4): every heard unit of law 7's pass, each a
// process of row5s.mjs or press5v.mjs as `row5s.mjs pass` starts it, with keep.mjs loaded before it.
//
//   node water_runs/pass/walk7.mjs --run DIR [--workers 4] [--more] [--only u,u] [--no-push]     (from engine/kernel)
//
// DIR holds row/, press/, more/ and log/. row/ needs clock.json, R1.json and kernel_row5s.wasm (README of REPORT.md).
// A unit whose file stands in DIR is passed over. When a unit ends, its file is held against the tree's by bytes
// (s5s_runs/), a line goes to water_runs/pass/units.tsv, and its spectra go to water_runs/pass/spectra/. Every ten
// minutes what stands under water_runs/pass/ is committed and pushed to this checkout's own branch.
// --more walks the six boxes of task 4 by more/places7.json; the tree holds no file of theirs.
import fs from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), KERNEL = resolve(HERE, '..', '..'), argv = process.argv.slice(2);
const flag = (name, dflt) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : dflt; };
const RUN = resolve(flag('--run')), MORE = argv.includes('--more'), ROW = join(RUN, 'row');
const PRESS = join(RUN, MORE ? 'more' : 'press'), TREE = join(KERNEL, 's5s_runs');
const SPECTRA = join(HERE, MORE ? 'spectra_more' : 'spectra'), TSV = join(HERE, MORE ? 'units_more.tsv' : 'units.tsv');
const WASM = join(ROW, 'kernel_row5s.wasm'), KEEP = join(HERE, 'keep.mjs');
const places = resolve(flag('--places', MORE ? join(HERE, 'places7.json') : join(TREE, 'press', 'places5s.json')));
const name = (u) => `${u.replaceAll(':', '_')}.json`;
const row = (u) => ({ u, dir: 'row', file: join(ROW, name(u)), args: [join(KERNEL, 'row5s.mjs'), u, '--out', ROW,
  '--layings', '2', '--wasm', WASM, '--scale', '1', '--count'] });
const walk = (u) => ({ u, dir: 'press', file: join(PRESS, name(u)), args: [join(KERNEL, 'press5v.mjs'), u, '--module',
  WASM, '--law', join(KERNEL, 'row5s.mjs'), '--row', ROW, '--places', places, '--out', PRESS, '--scale', '1',
  '--count'] });
const lays = (P) => [10, 5].flatMap((nz) => [0, 1].map((k) => `${P}:${nz}:${k}`));
const WET = ['21.9', '22.2', '22.5', '22.8', '23.1'], P = JSON.parse(fs.readFileSync(places, 'utf8'));
const only = argv.includes('--only') ? new Set(flag('--only').split(',')) : null;
const todo = (MORE ? Object.keys(P.places).map((k) => walk(`W1:${k}`))
  : [...['21.3', '21.6', '21.9', '22.2', '22.5'].map((s) => row(`R1:${s}`)), walk('W1:1.00'),
    ...WET.map((s) => row(`R1w:${s}`)), ...Object.keys(P.places).reverse().filter((k) => k !== '1.00')
      .map((k) => walk(`W1:${k}`)), ...P.slabs.map((t) => walk(`W2:${t}`)), walk('W4'), walk('W4:warm'),
    ...WET.map((s) => row(`R1w:${s}:10`)), ...lays('R2').map(row), ...lays('R3').map(row)])
  .filter((j) => !fs.existsSync(j.file) && (!only || only.has(j.u)));
const log = (s) => { const t = `${new Date().toISOString().slice(0, 19)} ${s}`; console.log(t);
  fs.appendFileSync(join(RUN, 'log', 'walk7.log'), `${t}\n`); };
const git = (...a) => spawnSync('git', a, { cwd: KERNEL, encoding: 'utf8' });

function ended(j, secs) {
  const base = name(j.u), unit = base.replace(/\.json$/, '');
  if (!fs.existsSync(j.file)) { log(`${j.u} wrote no file`); return; }
  const mine = fs.readFileSync(j.file), q = JSON.parse(mine), old = join(TREE, j.dir, base);
  const same = MORE ? 'none' : fs.existsSync(old) ? (Buffer.compare(mine, fs.readFileSync(old)) === 0 ? 'equal' : 'DIFFERS')
    : 'absent';
  if (!fs.existsSync(TSV)) fs.writeFileSync(TSV, 'unit\tmolecules\tsteps\tcalls\tops_fnv\tstate_digest\tk_digest\t'
    + "the file against the tree's by bytes\tseconds\n");
  fs.appendFileSync(TSV, `${j.u}\t${q.n}\t${q.steps}\t${q.calls}\t${q.ops_fnv}\t${q.state_digest}\t${q.k_digest}\t${same}\t`
    + `${secs.toFixed(0)}\n`);
  fs.mkdirSync(SPECTRA, { recursive: true });
  for (const x of ['bin', 'jsonl']) fs.copyFileSync(join(RUN, MORE ? 'spectra_more' : 'spectra', `${unit}.${x}`), join(SPECTRA, `${unit}.${x}`));
  if (MORE) { fs.mkdirSync(join(HERE, 'more'), { recursive: true }); fs.copyFileSync(j.file, join(HERE, 'more', base)); }
  log(`${j.u} is read: ${q.steps} steps, the file against the tree's: ${same}`);
}
const one = (j) => new Promise((ok) => {
  const t0 = Date.now();
  const p = spawn('nice', ['-n', '19', process.execPath, '--import', KEEP, ...j.args], { cwd: KERNEL,
    env: { ...process.env, PASS_SPECTRA: join(RUN, MORE ? 'spectra_more' : 'spectra') }, stdio: ['ignore', 'ignore', 'pipe'] });
  let bad = '';
  p.stderr.on('data', (d) => { bad += d; }); log(`${j.u} begins, process ${p.pid}`);
  p.on('exit', (code, sig) => {
    if (code || sig) log(`${j.u} ${sig ? `was stopped by ${sig}` : `ended with ${code}: ${bad.slice(-400)}`}`);
    else ended(j, (Date.now() - t0) / 1000);
    ok();
  });
});
let busy = 0;
function bank() {
  if (argv.includes('--no-push')) return;
  git('add', 'water_runs/pass');
  if (git('diff', '--cached', '--quiet').status === 0) return;
  const c = git('commit', '-q', '-m', `water runs, the pass: what stands of the walks, ${todo.length + busy} units left\n\n`
    + 'The spectra and the units\' digests of the walks that have ended, by the list itself.\n\n'
    + 'Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>\n'
    + 'Claude-Session: https://claude.ai/code/session_01QhnFA5WexHbJDdn5jCFfRT');
  const p = git('push', '-q', '-u', 'origin', 'claude/water-runs-7');
  log(`banked: commit ${c.status}, push ${p.status} ${p.stderr.trim().slice(-200)}`);
}
fs.mkdirSync(join(RUN, 'log'), { recursive: true }); fs.mkdirSync(PRESS, { recursive: true });
log(`${todo.length} units: ${todo.map((j) => j.u).join(' ')}`);
const clock = setInterval(bank, 600000);
const worker = async () => { while (todo.length) { const j = todo.shift(); busy++; await one(j); busy--; } };
await Promise.all(Array.from({ length: Number(flag('--workers', 4)) }, worker));
clearInterval(clock); bank(); log('every unit of the list has been taken');
