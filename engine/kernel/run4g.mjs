// The runs of the electrons' lag behind the nuclei (briefs/LAG.md, part 6: FG3 and FG4).
// usage: node run4g.mjs pairs --space 1|2 [--set near|all] [--of k/n]
//        node run4g.mjs triples [--of k/n]
//        node run4g.mjs list
//        node run4g.mjs read
//        node run4g.mjs fit
// `pairs` takes S4h's liquid pairs (s4h_runs/pairs_liquid.jsonl), solves the lag of the pair and of each water in
// the pair's functions and of each water in its own, and writes one line a pair to s4g_runs/pairs_<space>.jsonl.
// The set `near` is 24 pairs with the oxygens 2.5 to 3.4 A apart, even in the distance. The set `all` is every
// third pair of the list and the 24. `triples` takes ten solved triples of law 7's rows (s4w_runs/wide_1of1.jsonl),
// four rings and six bonded chains, and solves the seven lags in the three's functions in aug-cc-pVDZ. A line holds
// a nucleus's three squares summed, hartree-free (a square of a slope, 1/bohr^2), so a mass is put in after the
// solve. A line that stands is not solved again. `--of k/n` takes every n-th of the list from k.
import { readFileSync, appendFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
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
} else if (what === 'read') {
  // kJ/mol: a place's lag by the count's masses, hydrogen's 1 or 2
  const KJ = 2625.4996394799, U = 1822.888486209;
  const lag = (v, h) => KJ * v.reduce((s, x, m) => s + (x / (2.0 * U * (m % 3 ? h : 16.0))), 0.0);
  const pair = (p, h) => (lag(p['33'], h) - lag(p['31'], h)) - lag(p['32'], h);
  const [one, two] = [1, 2].map((s) => new Map(lines(join(out, `pairs_${s}.jsonl`)).map((l) => [l.i, l])));
  console.log('pair  O-O, A   aug-cc-pVDZ: H, D, H as solved   aug-cc-pVTZ: H, D   the spaces differ, H; kJ/mol');
  for (const p of near()) {
    const a = one.get(p.i), b = two.get(p.i);
    if (!a) continue;
    const solved = (lag(a.parts['33'], 1) - lag(a.parts['11'], 1)) - lag(a.parts['22'], 1);
    console.log(`${String(p.i).padStart(4)}  ${p.r.toFixed(3)}  ${pair(a.parts, 1).toFixed(5)} `
      + `${pair(a.parts, 2).toFixed(5)} ${solved.toFixed(5)}  `
      + (b ? `${pair(b.parts, 1).toFixed(5)} ${pair(b.parts, 2).toFixed(5)}  `
      + `${(pair(b.parts, 1) - pair(a.parts, 1)).toFixed(5)}` : 'not solved'));
  }
  console.log('triple  sides, A   the three\'s own part, the pairs\' sum, their ratio: H; the same: D; kJ/mol');
  for (const t of lines(join(out, 'triples_1.jsonl'))) {
    const q = t.parts, say = [1, 2].map((h) => {
      const L = (k) => lag(q[k], h), pairs = ((L('73') + L('75')) + L('76')) - (2.0 * ((L('71') + L('72')) + L('74')));
      const own = (L('77') - ((L('73') + L('75')) + L('76'))) + ((L('71') + L('72')) + L('74'));
      return `${own.toFixed(5)} ${pairs.toFixed(5)} ${(own / pairs).toFixed(3)}`;
    });
    console.log(`${String(t.i).padStart(4)}  ${t.r.map((v) => v.toFixed(2)).join(' ')}  ${say.join('   ')}`);
  }
} else if (what === 'fit') {
  // The form (LAG.md, part 6): the pair's part is a sum over the sites of the two waters, one falling term a kind
  // of site pair, a exp(-k (r - 2)), r in A, apart for the oxygens' squares (over twice 16 u) and for the
  // hydrogens' (over twice 1 u). Six strengths by least squares at each draw of the three rates, the rates by a
  // walk downhill, and ten folds say what the form leaves out. s4g_runs/form.json holds it.
  const KJ = 2625.4996394799, U = 1822.888486209, rows = lines(join(out, 'pairs_1.jsonl'));
  const part = (p, heavy) => KJ * ['33', '31', '32'].reduce((s, k, j) => s + ((j ? -1 : 1)
    * p[k].reduce((t, x, m) => t + ((m % 3 === 0) === heavy ? x / (2.0 * U * (heavy ? 16.0 : 1.0)) : 0.0), 0.0)), 0.0);
  const KINDS = [[0, 0], [0, 1], [1, 1]];   // oxygen with oxygen, oxygen with hydrogen, hydrogen with hydrogen
  const sums = (x, k) => KINDS.map(([a, b], q) => {
    let s = 0.0;
    for (let i = 0; i < 3; i++) for (let j = 3; j < 6; j++) {
      if ([Math.min(i % 3 ? 1 : 0, j % 3 ? 1 : 0), Math.max(i % 3 ? 1 : 0, j % 3 ? 1 : 0)].join() !== [a, b].join()) continue;
      const r = Math.hypot(x[3 * i] - x[3 * j], x[3 * i + 1] - x[3 * j + 1], x[3 * i + 2] - x[3 * j + 2]) * BOHR;
      s += Math.exp(-k[q] * (r - 2.0));
    }
    return s;
  });
  const solve3 = (A, b) => {   // three unknowns by elimination with the greatest pivot
    const M = A.map((r, i) => [...r, b[i]]);
    for (let c = 0; c < 3; c++) {
      let p = c;
      for (let r = c + 1; r < 3; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      [M[c], M[p]] = [M[p], M[c]];
      for (let r = 0; r < 3; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let q = c; q < 4; q++) M[r][q] -= f * M[c][q]; }
    }
    return M.map((r, i) => r[3] / r[i]);
  };
  const least = (set, y, k) => {
    const F = set.map((l) => sums(l.x, k)), A = [0, 1, 2].map((i) => [0, 1, 2].map((j) => F.reduce((s, f) => s + (f[i] * f[j]), 0.0)));
    return solve3(A, [0, 1, 2].map((i) => F.reduce((s, f, n) => s + (f[i] * y[n]), 0.0)));
  };
  const miss = (set, y, k, a) => Math.sqrt(set.reduce((s, l, n) => s + ((sums(l.x, k).reduce((t, f, i) => t + (a[i] * f), 0.0) - y[n]) ** 2), 0.0) / set.length);
  const form = {};
  for (const heavy of [true, false]) {
    const y = rows.map((l) => part(l.parts, heavy));
    let k = [2.0, 2.0, 2.0], best = miss(rows, y, k, least(rows, y, k));
    for (let step = 1.0; step > 1e-3; step *= 0.5) {
      for (let moved = true; moved;) {
        moved = false;
        for (let q = 0; q < 3; q++) for (const s of [step, -step]) {
          const t = k.slice(); t[q] += s;
          if (t[q] < 0.3 || t[q] > 8.0) continue;
          const e = miss(rows, y, t, least(rows, y, t));
          if (e < best) { best = e; k = t; moved = true; }
        }
      }
    }
    // ten folds, a pair whole in one by its place in the file: the strengths formed without it, the rates held
    let left = 0.0;
    for (let f = 0; f < 10; f++) {
      const inn = rows.filter((_, n) => n % 10 !== f), a = least(inn, y.filter((_, n) => n % 10 !== f), k);
      rows.forEach((l, n) => { if (n % 10 === f) left += (sums(l.x, k).reduce((t, v, i) => t + (a[i] * v), 0.0) - y[n]) ** 2; });
    }
    const rms = Math.sqrt(y.reduce((s, v) => s + (v * v), 0.0) / y.length);
    form[heavy ? 'oxygens' : 'hydrogens'] = { rates: k, strengths: least(rows, y, k), miss: best, folds: Math.sqrt(left / rows.length), rms };
    console.log(`${heavy ? "the oxygens'" : "the hydrogens'"} squares: rates ${k.map((v) => v.toFixed(3)).join(' ')} 1/A, strengths `
      + `${least(rows, y, k).map((v) => v.toExponential(4)).join(' ')} kJ/mol, misses ${best.toExponential(2)}, by ten folds `
      + `${Math.sqrt(left / rows.length).toExponential(2)}, of an rms of ${rms.toExponential(2)} kJ/mol on ${rows.length} pairs`);
  }
  writeFileSync(join(out, 'form.json'), `${JSON.stringify({ what: 'the pair\'s part of the electrons\' lag, kJ/mol: a sum over '
    + 'the sites of two waters of strength exp(-rate (r - 2)), r in A; kinds O-O, O-H, H-H; the oxygens\' squares by '
    + 'the mass 16 u and the hydrogens\' by 1 u (halved for deuterium); aug-cc-pVDZ, each water in the pair\'s functions',
  module: digest, pairs: rows.length, ...form })}\n`);
} else if (what === 'list') {
  console.log(`near: ${near().map((p) => `${p.i}:${p.r.toFixed(3)}`).join(' ')}`);
  console.log(`all: ${all().length} pairs`);
  console.log(`triples: ${triples().map((t) => `${t.i}:${t.r.map((v) => v.toFixed(2)).join('/')}`).join(' ')}`);
} else {
  console.log('usage: node run4g.mjs pairs --space 1|2 [--set near|all] [--of k/n] | triples [--of k/n] | list | read | fit');
  process.exit(2);
}
