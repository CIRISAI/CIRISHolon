// The runs of the electrons' lag behind the nuclei (briefs/LAG.md, part 6: FG3 and FG4).
// usage: node run4g.mjs pairs --space 1|2 [--set near|all] [--of k/n]
//        node run4g.mjs triples [--of k/n]
//        node run4g.mjs list
// `pairs` takes S4h's liquid pairs (s4h_runs/pairs_liquid.jsonl), solves the lag of the pair and of each water in
// the pair's functions and of each water in its own, and writes one line a pair to s4g_runs/pairs_<space>.jsonl.
// The set `near` is 24 pairs with the oxygens 2.5 to 3.4 A apart, even in the distance. The set `all` is every
// third pair of the list and the 24. `triples` takes ten solved triples of law 7's rows (s4w_runs/wide_1of1.jsonl),
// four rings and six bonded chains, and solves the seven lags in the three's functions in aug-cc-pVDZ. A line holds
// a nucleus's three squares summed, hartree-free (a square of a slope, 1/bohr^2), so a mass is put in after the
// solve. A line that stands is not solved again. `--of k/n` takes every n-th of the list from k.
import { readFileSync, appendFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), what = args.shift();
const option = (name, other) => { const k = args.indexOf(name); return k < 0 ? other : args.splice(k, 2)[1]; };
const BOHR = 0.529177210903, out = join(here, 's4g_runs');
const bytes = readFileSync(join(here, 'kernel_s4g.wasm'));
const digest = createHash('sha256').update(bytes).digest('hex').slice(0, 16), built = new WebAssembly.Module(bytes);
const lines = (file) => (existsSync(file) ? readFileSync(file, 'utf8').trim().split('\n').filter(Boolean)
  .map((l) => JSON.parse(l)) : []);
const far = (x, a, b) => Math.hypot(x[9 * a] - x[9 * b], x[9 * a + 1] - x[9 * b + 1], x[9 * a + 2] - x[9 * b + 2])
  * BOHR;

// the lists
const LIQUID = lines(join(here, 's4h_runs/pairs_liquid.jsonl')).map((l, i) => ({ i, x: l.x, r: far(l.x, 0, 1) }));
const near = () => {
  const in_ = LIQUID.filter((p) => p.r >= 2.5 && p.r <= 3.4).sort((a, b) => a.r - b.r);
  return Array.from({ length: 24 }, (_, k) => in_[Math.round(k * (in_.length - 1) / 23)]);
};
const all = () => {
  const took = new Set(near().map((p) => p.i));
  return [...near(), ...LIQUID.filter((p) => p.i % 3 === 0 && !took.has(p.i))];
};
const triples = () => {
  const rows = lines(join(here, 's4w_runs/wide_1of1.jsonl')).filter((l) => l.c && l.c.length === 27)
    .map((l) => ({ i: l.i, x: l.c, r: [far(l.c, 0, 1), far(l.c, 0, 2), far(l.c, 1, 2)] }));
  const bonds = (t) => t.r.filter((v) => v < 3.3).length;
  const rings = rows.filter((t) => bonds(t) === 3).slice(0, 4);
  const chains = rows.filter((t) => bonds(t) === 2);
  return [...rings, ...Array.from({ length: 6 }, (_, k) => chains[Math.round(k * (chains.length - 1) / 5)])];
};

// one place's lags: a list of [with, on], each a nucleus's three squares summed
const solve = (x, space, masks) => {
  const X = new WebAssembly.Instance(built, {}).exports, got = {};
  X.b_basis(space);
  X.t_init();
  for (let w = 0; w < x.length / 9; w++) {
    for (let a = 0; a < 3; a++) {
      const r = x.slice(9 * w + 3 * a, 9 * w + 3 * a + 3);
      if (X.t_atom(w, a ? 1 : 8, a ? 1 : 16, ...r) < 0) throw new Error(`a nucleus is refused, code ${X.t_why()}`);
    }
  }
  for (const [w, o] of masks) {
    if (X.g_lag(w, o) !== 1) throw new Error(`g_lag(${w}, ${o}) is refused, code ${X.e_why()}`);
    got[`${w}${o}`] = Array.from({ length: X.g_nuclei() },
      (_, m) => (X.g_part(m, 0) + X.g_part(m, 1)) + X.g_part(m, 2));
  }
  return got;
};
const run = (file, list, space, masks, part) => {
  mkdirSync(out, { recursive: true });
  const [k, n] = (option('--of', '0/1')).split('/').map(Number);
  const done = new Set(lines(file).map((l) => l.i));
  for (const [j, p] of list.entries()) {
    if (j % n !== k || done.has(p.i)) continue;
    const from = process.cpuUsage(), parts = solve(p.x, space, masks), used = process.cpuUsage(from);
    appendFileSync(file, `${JSON.stringify({ part, module: digest, space, i: p.i, r: p.r, x: p.x, parts,
      seconds: (used.user + used.system) / 1e6 })}\n`);
  }
};

if (what === 'pairs') {
  const space = +option('--space', 1), set = option('--set', 'near');
  run(join(out, `pairs_${space}.jsonl`), set === 'all' ? all() : near(), space,
    [[3, 3], [3, 1], [3, 2], [1, 1], [2, 2]], 'pairs');
} else if (what === 'triples') {
  run(join(out, 'triples_1.jsonl'), triples(), 1, [[7, 7], [7, 3], [7, 5], [7, 6], [7, 1], [7, 2], [7, 4]], 'triples');
} else if (what === 'list') {
  console.log(`near: ${near().map((p) => `${p.i}:${p.r.toFixed(3)}`).join(' ')}`);
  console.log(`all: ${all().length} pairs`);
  console.log(`triples: ${triples().map((t) => `${t.i}:${t.r.map((v) => v.toFixed(2)).join('/')}`).join(' ')}`);
} else {
  console.log('usage: node run4g.mjs pairs --space 1|2 [--set near|all] [--of k/n] | triples [--of k/n] | list');
  process.exit(2);
}
