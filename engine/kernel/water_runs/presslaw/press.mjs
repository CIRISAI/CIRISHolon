// Pairs and triples of water as pressed walks visit them, solved by the kernel's own modules, by the calls that the rows
// of the law's map stand on. This folder stands at engine/kernel/water_runs/presslaw of a checkout.
// usage: node press.mjs known                the places whose numbers the project holds, solved again and set beside them
//        node press.mjs run N [--share a/b]  the lists, N solves at a time; machine a of b takes every b-th place
//        node press.mjs left                 what stands and what is left, and the seconds of each part
//   --stages 1,2,3   1: every place by its short parts; 2: the moved places by theirs; 3: every place by its long part;
//                    4, only where it is named: the moved places by their long part
//   --parts step,..  those parts alone      --only vii-p01,..  those places alone      --most n   ends after n solves
//   --gb g   the memory that it may take, where not all of the machine's
//   --runs DIR       the folder of the lines, runs beside this file where none is named
// Each solve is a process of its own, and its line stands in <runs>/<a>of<b>.jsonl the moment it ends. At the start every
// line of <runs> is read: a part of a place that stands, by its module and its coordinates, is not solved again. A solve
// waits where the memory of those that run would pass --gb, and a smaller one goes before it.
// A line: { id, part, module, x, why, said, seconds, gb }. x are the place's coordinates, bohr, O H H a water; why is 0 or
// the code of a refusal; said are the module's numbers, hartree, f64 by their bits:
//   ccsd    a pair by the mean field, second order, CCSD and CCSD(T), aug-cc-pVDZ, each water in its own functions
//   limit   l_part(0) to (11) of h_pair, and `narrower`: the field and the correlation in aug-cc-pVDZ, as solved and then
//           in the pair's functions
//   inner   i_part(0) to (7) of i_pair            step   d_part(0) to (11) of d_pair
//   wide    l_part(0) to (7) of w_third           deep   the third by the four methods of w_solve, aug-cc-pVDZ
import { spawn } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { totalmem } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as B from '../../run4b.mjs';
import * as H from '../../scripts4h.mjs';
import * as I from '../../scripts4i.mjs';
import * as N from '../../scripts4n.mjs';
import * as W from '../../scripts4w.mjs';

const me = fileURLToPath(import.meta.url), here = dirname(me), up = join(here, '..', '..');
const read = (f) => JSON.parse(readFileSync(f, 'utf8'));
const jsonl = (f) => readFileSync(f, 'utf8').split('\n').flatMap((l) => {
  try { return l ? [JSON.parse(l)] : []; } catch { return []; }
});
// ---- the parts: a module, the memory of one solve in GB (what the known places took, and a little over), and the solve
const molecule = () => B.f64(jsonl(join(up, 's4b_runs', 'molecule_1of1.jsonl')).find((l) => l.arm).arm);
const PARTS = {
  ccsd: { wasm: 'kernel_s4b.wasm', gb: 0.4, solve: (X, x) => {
    X.b_basis(1); X.b_reach(3);
    B.lay(X, 'p', B.waters(x).map((w) => B.nuclei(B.laid(w, molecule()))));
    return X.p_solve(3) === 1 ? { why: 0, said: B.pairBy(B.levels(X, 3)) } : { why: X.p_why() };
  } },
  limit: { wasm: 'kernel_s4h.wasm', gb: 1.2, solve: (X, x) => {
    const got = H.nextOf(X, H.sidesOf(x));
    if (got.why) return got;
    const D = H.spaceOf(X, 1, H.sidesOf(x));
    return D.why ? D : { ...got, narrower: D.numbers };
  } },
  inner: { wasm: 'kernel_s4i.wasm', gb: 0.3, solve: (X, x) => I.innerOf(X, I.sidesOf(x)) },
  step: { wasm: 'kernel_s4n.wasm', gb: 3.2, solve: (X, x) => N.solved(X, x) },
  wide: { wasm: 'kernel_s4w.wasm', gb: 0.7, solve: (X, x) => W.wide(X, x) },
  deep: { wasm: 'kernel_s4c.wasm', gb: 1.5, solve: (X, x) => {
    const { why, said } = W.deep(X, x);
    return { why, said };
  } },
};
const OF = { pair: ['ccsd', 'limit', 'inner', 'step'], three: ['wide', 'deep'] };
const SHORT = ['ccsd', 'limit', 'inner', 'wide'];
const LONG = ['step', 'deep'], STAGES = { 1: ['places', SHORT], 2: ['slopes', SHORT], 3: ['places', LONG], 4: ['slopes', LONG] };
const digests = {}, moduleOf = (part) => digests[part] ??= B.digest(join(up, PARTS[part].wasm)).slice(0, 16);

// ---- one solve, in this process: its line goes to the one that asked
function one(list, id, part) {
  const { x } = read(join(here, 'places.json'))[list].find((p) => p.id === id);
  const X = B.load(join(up, PARTS[part].wasm)), from = B.used();
  const { why, said, narrower } = PARTS[part].solve(X, x), seconds = +(B.used() - from).toFixed(2);
  process.stdout.write(`${JSON.stringify({ id, part, module: moduleOf(part), x, why,
    ...(why ? {} : { said: B.bits(said), ...(narrower ? { narrower: B.bits(narrower) } : {}) }), seconds,
    gb: +(process.resourceUsage().maxRSS / 1048576).toFixed(2) })}\n`);
}
const ask = (list, id, part) => new Promise((done) => {
  const child = spawn(process.execPath, [me, '--one', list, id, part], { stdio: ['ignore', 'pipe', 'inherit'] });
  let text = '';
  child.stdout.on('data', (t) => { text += t; });
  child.on('close', () => {
    let line = null;
    try { line = JSON.parse(text.trim().split('\n').pop()); } catch { /* it ended with no line */ }
    done(line);
  });
});
// ---- what stands, and the solves of a stage in the order of the lists: the head of a list is an even draw of it
const keyOf = (part, x) => `${part} ${moduleOf(part)} ${x.join()}`;
const standing = (dir) => new Map((existsSync(dir) ? readdirSync(dir) : []).filter((f) => f.endsWith('.jsonl')).sort()
  .flatMap((f) => jsonl(join(dir, f))).filter((l) => l.why === 0 && PARTS[l.part])
  .map((l) => [`${l.part} ${l.module} ${l.x.join()}`, l]));
const solvesOf = (J, stage, parts) => {
  const [list, its] = STAGES[stage];
  return J[list].flatMap((p, k) => OF[p.kind].filter((q) => its.includes(q) && parts.includes(q))
    .map((part) => ({ list, k, id: p.id, part, x: p.x })));
};
async function run(n, o) {
  const J = read(join(here, 'places.json')), done = standing(o.runs), [a, b] = o.share, own = join(o.runs, `${a}of${b}.jsonl`);
  const gb = o.gb || 0.95 * Math.min(totalmem(), process.constrainedMemory?.() || Infinity) / 2 ** 30;
  const all = o.stages.flatMap((s) => solvesOf(J, s, o.parts)).filter(({ k, id }) => k % b === a - 1 && (!o.only.length || o.only.includes(id)));
  const todo = all.filter((j) => !done.has(keyOf(j.part, j.x))), t0 = Date.now(), wake = [];
  let took = 0, count = 0, failed = 0, held = 0, asked = 0;
  mkdirSync(o.runs, { recursive: true });
  if (existsSync(own) && !readFileSync(own, 'utf8').endsWith('\n')) appendFileSync(own, '\n');
  console.log(`${todo.length} of ${all.length} solves are left, ${n} at a time in ${gb.toFixed(1)} GB`);
  const waked = () => wake.splice(0).forEach((r) => r());
  await Promise.all(Array.from({ length: n }, async () => {
    while (todo.length && asked < o.most) {
      const i = todo.findIndex((j) => held === 0 || held + PARTS[j.part].gb <= gb);
      if (i < 0) { await new Promise((r) => { wake.push(r); }); continue; }
      const [j] = todo.splice(i, 1);
      asked += 1; held += PARTS[j.part].gb;
      const line = await ask(j.list, j.id, j.part);
      held -= PARTS[j.part].gb; count += 1;
      if (line) { appendFileSync(own, `${JSON.stringify(line)}\n`); took += line.seconds; }
      failed += +(!line || line.why !== 0);
      waked();
      console.log(`${j.id} ${j.part}: ${!line ? 'ended with no line' : line.why ? `refused, code ${line.why}`
        : `${line.seconds} s, ${line.gb} GB`}; ${count} done, ${todo.length} left, `
        + `${((Date.now() - t0) / 60000).toFixed(0)} min`);
    }
    waked();
  }));
  console.log(`ended: ${count - failed} solved, ${failed} not, ${(took / 3600).toFixed(2)} hours of a processor`);
  process.exitCode = failed ? 1 : 0;
}
// the known places: every number of a line beside the one that the project's own run wrote
async function known(o) {
  let off = 0, sure = 0;
  for (const p of read(join(here, 'places.json')).known) for (const part of OF[p.kind]) {
    if (!p.holds[part] || !o.parts.includes(part)) continue;
    const line = await ask('known', p.id, part);
    if (!line || line.why) {
      console.log(`${p.id} ${part}: ${line ? `refused, code ${line.why}` : 'ended with no line'}`); off += 1; continue;
    }
    const v = [...line.said, ...(line.narrower ?? [])], w = [...p.holds[part], ...(line.narrower ? p.holds.narrower : [])];
    const same = v.length === w.length && v.every((h, i) => h === w[i]);
    const far = 2625.499639479163 * Math.max(...v.map((h, i) => Math.abs(B.f64(h) - B.f64(w[i]))));
    sure += +same; off += +!(far < 1e-6);
    console.log(`${p.id} ${part}: ${v.length} numbers, ${same ? 'every one the project\'s by its bits'
      : `the farthest ${far.toExponential(1)} kJ/mol from the project's`}; ${line.seconds} s (${p.seconds[part]} s then), `
      + `${line.gb} GB`);
  }
  console.log(off ? `${off} parts are NOT the project's own: do not run the lists here`
    : `this machine solves as the project's runs did, ${sure} parts by every bit`);
  process.exitCode = off ? 1 : 0;
}
function left(o) {
  const J = read(join(here, 'places.json')), done = standing(o.runs), mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
  for (const s of o.stages) for (const part of STAGES[s][1]) {
    const all = solvesOf(J, s, [part]), got = all.map((j) => done.get(keyOf(part, j.x))).filter(Boolean);
    console.log(`stage ${s}, ${part}: ${got.length} of ${all.length} stand`
      + `${got.length ? `, ${mean(got.map((l) => l.seconds)).toFixed(1)} s each` : ''}`);
  }
}
const argv = process.argv.slice(2), flag = (n, or) => { const i = argv.indexOf(n); return i < 0 ? or : argv.splice(i, 2)[1]; };
if (argv[0] === '--one') one(...argv.slice(1));
else {
  const o = { share: flag('--share', '1/1').split('/').map(Number), stages: flag('--stages', '1,2,3').split(',').map(Number),
    parts: flag('--parts', Object.keys(PARTS).join()).split(','), most: Number(flag('--most', Infinity)), only: flag('--only', '').split(',').filter(Boolean),
    gb: Number(flag('--gb', 0)), runs: resolve(flag('--runs', join(here, 'runs'))) };
  if (argv[0] === 'known') await known(o);
  else if (argv[0] === 'left') left(o);
  else if (argv[0] === 'run' && Number(argv[1]) >= 1) await run(Number(argv[1]), o);
  else { console.log('usage: node press.mjs known | run N [--share a/b] [--stages 1,2,3] | left'); process.exitCode = 1; }
}
