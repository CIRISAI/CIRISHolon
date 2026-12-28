// The runs of the electrons' lag behind the nuclei (briefs/LAG.md, part 6: FG3 and FG4).
// usage: node run4g.mjs pairs --space 1|2 [--set near|all] [--of k/n]
//        node run4g.mjs triples [--of k/n]
//        node run4g.mjs show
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
  run(join(out, 'triples_1.jsonl'), triples(), 1, [[7, 7], [7, 3], [7, 5], [7, 6], [7, 1], [7, 2], [7, 4]],
    'triples');
} else if (what === 'show') {
  // the demo: a lone water's lag and a bonded pair's own part, by the count's masses
  const KJ = 2625.4996394799, U = 1822.888486209, p = LIQUID[465];
  const lag = (v, h) => KJ * v.reduce((s, x, m) => s + (x / (2.0 * U * (m % 3 ? h : 16.0))), 0.0);
  const q = solve(p.x, 1, [[3, 3], [3, 1], [3, 2], [1, 1]]);
  const pair = (h) => (lag(q['33'], h) - lag(q['31'], h)) - lag(q['32'], h);
  console.log(`a lone water of the liquid's list, aug-cc-pVDZ: ${lag(q['11'], 1).toFixed(4)} kJ/mol, `
    + `${lag(q['11'], 2).toFixed(4)} with deuterium`);
  console.log(`a bonded pair, the oxygens ${p.r.toFixed(3)} A apart, each water in the pair's functions: its own `
    + `part ${pair(1).toFixed(5)} kJ/mol, ${pair(2).toFixed(5)} with deuterium`);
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
      const L = (k) => lag(q[k], h);
      const pairs = ((L('73') + L('75')) + L('76')) - (2.0 * ((L('71') + L('72')) + L('74')));
      const own = (L('77') - ((L('73') + L('75')) + L('76'))) + ((L('71') + L('72')) + L('74'));
      return `${own.toFixed(5)} ${pairs.toFixed(5)} ${(own / pairs).toFixed(3)}`;
    });
    console.log(`${String(t.i).padStart(4)}  ${t.r.map((v) => v.toFixed(2)).join(' ')}  ${say.join('   ')}`);
  }
} else if (what === 'fit') {
  // The form (LAG.md, part 6): the pair's part is a sum over the sites of the two waters. A kind of site pair,
  // oxygen with oxygen, oxygen with hydrogen, hydrogen with hydrogen, has one falling term, a exp(-k (r - 2)), and
  // one far term, b / r, r in A. The oxygens' squares (over twice 16 u) and the hydrogens' (over twice 1 u) are
  // formed apart, so a mass is put in after. Six strengths by least squares at each draw of the three rates, the
  // rates by a walk downhill on what ten folds leave out, a pair whole in one fold by its place in the file.
  // s4g_runs/form.json holds the form and, by shell of the oxygens' distance, what the folds leave: the mean and
  // the rms over the shell's pairs.
  const KJ = 2625.4996394799, U = 1822.888486209, rows = lines(join(out, 'pairs_1.jsonl'));
  const part = (p, heavy) => KJ * ['33', '31', '32'].reduce((s, k, j) => s + ((j ? -1 : 1)
    * p[k].reduce((t, x, m) => t + ((m % 3 === 0) === heavy ? x / (2.0 * U * (heavy ? 16.0 : 1.0)) : 0.0),
      0.0)), 0.0);
  const D = rows.map(({ x }) => {
    const d = [[], [], []];
    for (let i = 0; i < 3; i++) {
      for (let j = 3; j < 6; j++) {
        d[(i % 3 ? 1 : 0) + (j % 3 ? 1 : 0)].push(Math.hypot(x[3 * i] - x[3 * j], x[(3 * i) + 1] - x[(3 * j) + 1],
          x[(3 * i) + 2] - x[(3 * j) + 2]) * BOHR);
      }
    }
    return d;
  });
  const feats = (k) => D.map((d) => [
    ...[0, 1, 2].map((q) => d[q].reduce((s, r) => s + Math.exp(-k[q] * (r - 2.0)), 0.0)),
    ...[0, 1, 2].map((q) => d[q].reduce((s, r) => s + (1.0 / r), 0.0))]);
  const solve = (A, b) => {   // by elimination with the greatest pivot
    const n = b.length, M = A.map((r, i) => [...r, b[i]]);
    for (let c = 0; c < n; c++) {
      let p = c;
      for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      [M[c], M[p]] = [M[p], M[c]];
      for (let r = 0; r < n; r++) {
        if (r === c) continue;
        const f = M[r][c] / M[c][c];
        for (let q = c; q <= n; q++) M[r][q] -= f * M[c][q];
      }
    }
    return M.map((r, i) => r[n] / r[i]);
  };
  const all = rows.map((_, i) => i), SIX = [0, 1, 2, 3, 4, 5];
  const least = (F, y, set) => solve(
    SIX.map((i) => SIX.map((j) => set.reduce((s, q) => s + (F[q][i] * F[q][j]), 0.0))),
    SIX.map((i) => set.reduce((s, q) => s + (F[q][i] * y[q]), 0.0)));
  const at = (F, a, i) => F[i].reduce((t, v, j) => t + (a[j] * v), 0.0);
  // what the folds leave of each pair
  const left = (F, y) => {
    const r = new Array(rows.length);
    for (let f = 0; f < 10; f++) {
      const a = least(F, y, all.filter((i) => i % 10 !== f));
      all.filter((i) => i % 10 === f).forEach((i) => { r[i] = at(F, a, i) - y[i]; });
    }
    return r;
  };
  const rms = (v) => Math.sqrt(v.reduce((s, x) => s + (x * x), 0.0) / v.length);
  const SHELLS = [2.4, 3.4, 4.0, 5.0, 6.0, 7.5], form = {};
  for (const heavy of [true, false]) {
    const y = rows.map((l) => part(l.parts, heavy));
    let k = [2.0, 2.0, 2.0], best = rms(left(feats(k), y));
    for (let step = 1.0; step > 0.02; step *= 0.5) {
      for (let moved = true; moved;) {
        moved = false;
        for (let q = 0; q < 3; q++) {
          for (const s of [step, -step]) {
            const t = k.slice();
            t[q] += s;
            if (t[q] < 0.5 || t[q] > 8.0) continue;
            const e = rms(left(feats(t), y));
            if (e < best) { best = e; k = t; moved = true; }
          }
        }
      }
    }
    const F = feats(k), a = least(F, y, all), r = left(F, y);
    const shells = SHELLS.slice(0, -1).map((lo, s) => {
      const set = all.filter((i) => rows[i].r >= lo && rows[i].r < SHELLS[s + 1]), v = set.map((i) => r[i]);
      return { from: lo, to: SHELLS[s + 1], pairs: set.length, mean: v.reduce((t, x) => t + x, 0.0) / v.length,
        rms: rms(v), of: rms(set.map((i) => y[i])) };
    });
    form[heavy ? 'oxygens' : 'hydrogens'] = { rates: k, strengths: a.slice(0, 3), far: a.slice(3),
      miss: rms(all.map((i) => at(F, a, i) - y[i])), folds: best, rms: rms(y), shells };
    console.log(`${heavy ? "the oxygens'" : "the hydrogens'"} squares, ${rows.length} pairs: rates `
      + `${k.map((v) => v.toFixed(3)).join(' ')} 1/A; ten folds leave ${best.toExponential(2)} of an rms of `
      + `${rms(y).toExponential(2)} kJ/mol; by shell, mean and rms: `
      + `${shells.map((s) => `${s.from}-${s.to} A ${s.mean.toFixed(5)} ${s.rms.toFixed(5)}`).join(', ')}`);
  }
  writeFileSync(join(out, 'form.json'), `${JSON.stringify({ what: 'the pair\'s part of the electrons\' lag, kJ/mol: '
    + 'a sum over the sites of two waters of strength exp(-rate (r - 2)) + far / r, r in A; kinds O-O, O-H, H-H; the '
    + 'oxygens\' squares by the mass 16 u and the hydrogens\' by 1 u (halved for deuterium); the mean field, '
    + 'aug-cc-pVDZ, each water in the pair\'s functions; shells: what ten folds leave, by the oxygens\' distance',
  module: digest, pairs: rows.length, ...form })}\n`);
} else if (what === 'list') {
  console.log(`near: ${near().map((p) => `${p.i}:${p.r.toFixed(3)}`).join(' ')}`);
  console.log(`all: ${all().length} pairs`);
  console.log(`triples: ${triples().map((t) => `${t.i}:${t.r.map((v) => v.toFixed(2)).join('/')}`).join(' ')}`);
} else {
  console.log('usage: node run4g.mjs pairs --space 1|2 [--set near|all] [--of k/n] | triples [--of k/n] | show '
    + '| list | read | fit');
  process.exit(2);
}
