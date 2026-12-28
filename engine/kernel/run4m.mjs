// The hosts of the summed pull (briefs/SUMMED.md, B7): the record's head, the forming of the own pull, and what the
// words miss of the molecules of kept frames.
// usage: node run4m.mjs head                 the record's head of kernel_s4d.wasm's states and kernel_s4r.wasm's rest:
//                                            s4m_runs/record4m.bin and src_s4m/9m_summed4.wat; build_s4m.sh follows
//        node run4m.mjs form [--leave n]     the own pull formed on the module's columns of the 482 triples with
//                                            nineteen places of s4r_runs/rows4r.bin; the record whole, its text, and
//                                            s4m_runs/form4m.json; build_s4m.sh follows. --leave n keeps the triples
//                                            whose group is n modulo 10 out and writes nothing, or with --record
//                                            FILE that record alone, which read --record FILE takes
//        node run4m.mjs molecule             the demo: one molecule of law 7's ice among its neighbours
//        node run4m.mjs read FRAMES.json a/b [--each n] [--spread] [--out DIR]
//                                            slice a of b of the frames of water_runs/arms/places6.mjs, --each
//                                            molecules a frame, 9, from the inside of the slab; a line a molecule to
//                                            DIR/NAME_aofb.jsonl, s4m_runs. --spread reads each frame twice more, every
//                                            water carried whole from the origin by e^-0.015 and e^+0.015 with the side
//        node run4m.mjs script               s4m_runs/script4m.bin, the rows of the gate's scripts
//        node run4m.mjs tell NAME [--out DIR]   the means of NAME's lines, each with the error of its mean
// A molecule's neighbours are the waters whose oxygens stand under 14 bohr of its own, by the nearest image across
// the slab's two periods. Its triples are those with both others near it, and those with one near it and the other
// near that one and not near it (far). In a line, kJ/mol: miss is a_level, what the pairs' and the triples' words
// miss; level the answer to the sum on twenty states; held what the words hold.
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import * as R from './scripts4r.mjs';
import * as W from './scripts4m.mjs';

const { KJ, upTo, need } = W, BOHR = 0.529177210903, argv = process.argv.slice(2), LN = 0.03, NEAR = 14.0;
const flag = (n, or) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : or), out = flag('--out', W.RUNS);

function head() {
  const s4r = R.FRESH(new WebAssembly.Module(readFileSync(join(W.here, 'kernel_s4r.wasm'))));
  s4r.X.m_boot();
  const bytes = W.headOf(W.restOf(s4r));
  mkdirSync(W.RUNS, { recursive: true });
  writeFileSync(W.RECORD_FILE, bytes);
  writeFileSync(join(W.WAT, '9m_summed4.wat'), W.fragment(bytes));
  console.log(`the head stands in ${basename(W.RECORD_FILE)} and 9m_summed4.wat: the rest's move `
    + `${upTo(3, (k) => W.wordOf(bytes, W.DEL + k).toFixed(6)).join(', ')}; the levels from `
    + `${W.wordOf(bytes, W.LEVELS).toFixed(6)} to ${W.wordOf(bytes, W.LEVELS + 19).toFixed(6)} hartree; the digest `
    + R.hexOf(W.fnv(bytes.subarray(0, W.DIGEST))));
}
function form() {
  const m = W.opened(), rows = R.readRows(), leave = argv.includes('--leave') ? Number(flag('--leave')) : -1;
  const t0 = R.cpu(), list = W.rowsOf(m, rows, (r) => leave < 0 || r.group % W.FOLDS !== leave);
  const f3 = (v) => v.map((x) => (KJ * x).toFixed(3)).join(' ');
  console.log(`${rows.own.length} triples with nineteen places, ${list.length} rows; the shells end at 2.9, 3.2, `
    + '3.6, 4.0, 4.6, 5.6 angstrom of the middle side and past it; rows a shell '
    + upTo(7, (s) => list.filter((r) => r.shell === s).length).join(' '));
  const got = [...W.formed(list, 'even'), ...W.formed(list, 'odd')].sort((a, b) => a.t - b.t);
  for (const g of got) console.log(`${W.NAMES[g.t]}: the ridge ${g.ridge}\n  its size ${f3(g.size)}\n  left out `
    + f3(g.left));
  console.log(`${(R.cpu() - t0).toFixed(0)} s of a processor`);
  if (leave >= 0) {
    if (argv.includes('--record')) writeFileSync(flag('--record'), W.withOwn(W.readRecord(), got));
    return got;
  }
  const bytes = W.withOwn(W.readRecord(), got);
  writeFileSync(W.RECORD_FILE, bytes);
  writeFileSync(join(W.WAT, '9m_summed4.wat'), W.fragment(bytes));
  writeFileSync(join(W.RUNS, 'form4m.json'), `${JSON.stringify({ what: 'the own pull of three waters on one of '
    + 'them, formed by run4m.mjs form; sizes in hartree a bohr, a radian and their squares, a shell a number',
  rows: rows.json.sha256, triples: rows.own.length, ridges: W.RIDGES, targets: got.map((g) => ({ name: W.NAMES[g.t],
    ridge: g.ridge, size: g.size, left: g.left })), digest: R.hexOf(W.fnv(bytes.subarray(0, W.DIGEST))) }, null, 1)}\n`);
  console.log(`the record stands whole in ${basename(W.RECORD_FILE)} and 9m_summed4.wat, the digest `
    + R.hexOf(W.fnv(bytes.subarray(0, W.DIGEST))));
  return got;
}
// A molecule's rows: listsOf(r, side)(w) is { pairs: [x of 18], triples: [{ x of 27, far }] }, the molecule first.
// r in bohr, O H H a water; side the period of x and y
export function listsOf(r, side) {
  const n = r.length / 9, image = (d) => (side ? d - (side * Math.round(d / side)) : d);
  const from = (a, b) => [image(r[9 * b] - r[9 * a]), image(r[(9 * b) + 1] - r[(9 * a) + 1]), r[(9 * b) + 2]
    - r[(9 * a) + 2]];
  const nearOf = (a) => upTo(n, (j) => j).filter((j) => j !== a && Math.hypot(...from(a, j)) < NEAR);
  const lists = new Map(), near = (a) => { if (!lists.has(a)) lists.set(a, nearOf(a)); return lists.get(a); };
  // water i with its oxygen carried to the place `to`
  const at = (i, to) => upTo(9, (c) => (r[(9 * i) + c] - r[(9 * i) + (c % 3)]) + to[c % 3]);
  return (w) => {
    const mine = near(w), here = [r[9 * w], r[(9 * w) + 1], r[(9 * w) + 2]], plus = (a, b) => a.map((v, c) => v + b[c]);
    const where = new Map(mine.map((j) => [j, plus(here, from(w, j))])), me = at(w, here), isNear = new Set(mine);
    const triples = [], three = (j, k, to, far) => triples.push({ x: [...me, ...at(j, where.get(j)), ...at(k, to)],
      far });
    mine.forEach((j, a) => {
      for (const k of mine.slice(a + 1)) three(j, k, where.get(k), 0);
      for (const k of near(j)) if (k !== w && !isNear.has(k)) three(j, k, plus(where.get(j), from(j, k)), 1);
    });
    return { pairs: mine.map((j) => [...me, ...at(j, where.get(j))]), triples };
  };
}
// what the words miss of one molecule's rows, by the module: the calls of SUMMED.md B6 in their order
export function missOf(m, { pairs, triples }) {
  need(m.X.a_open() === 0, 'a_open');
  for (let i = 0; i < pairs.length; i += R.ROOM) {
    const n = R.layRows(m, pairs.slice(i, i + R.ROOM).map((x) => ({ x })));
    for (let q = 0; q < n; q++) m.X.a_pair(q);
  }
  for (let i = 0; i < triples.length; i += R.ROOM) {
    const some = triples.slice(i, i + R.ROOM);
    R.layRows(m, some);
    some.forEach(({ far }, q) => m.X.a_triple(q, far));
  }
  const miss = m.X.a_level();
  return { near: pairs.length, triples: triples.length, miss: KJ * miss, level: KJ * m.X.a_said(6),
    held: KJ * m.X.a_said(7), sum: upTo(6, (k) => KJ * m.X.a_said(k)) };
}
export const frameOf = (m, r, side, picks) => { const of = listsOf(r, side);
  return picks.map((w) => ({ w, ...missOf(m, of(w)) })); };
// the molecules that are read of a frame: the inside of the slab
function inside(r, n, ice, each) {
  let list;
  if (ice) list = upTo(n, (i) => i).filter((i) => i >= 120 && i < n - 120);
  else {
    const z = Float64Array.from({ length: n }, (_, i) => r[(9 * i) + 2]).sort(), q = (t) => z[Math.round(t * (n - 1))];
    const tall = (q(0.95) - q(0.05)) / 0.9, mid = 0.5 * (q(0.95) + q(0.05));
    list = upTo(n, (i) => i).filter((i) => Math.abs(r[(9 * i) + 2] - mid) < 0.25 * tall);
  }
  const step = list.length / each;
  return upTo(each, (q) => list[Math.floor((q + 0.5) * step)]);
}
// every water carried whole from the origin by s: its center by the masses of its nuclei
function spread(r, s) {
  const mo = 15.9949146196, mh = 1.00782503223, to = Float64Array.from(r);
  for (let i = 0; i < r.length; i += 9) for (let c = 0; c < 3; c++) {
    const mid = ((mo * r[i + c]) + (mh * (r[i + 3 + c] + r[i + 6 + c]))) / (mo + (2.0 * mh));
    for (const a of [0, 3, 6]) to[i + a + c] += (s - 1.0) * mid;
  }
  return to;
}
function read() {
  const file = argv[1], [one, of] = (argv[2] ?? '1/1').split('/').map(Number), each = Number(flag('--each', 9));
  const { side, n, ice, frames } = JSON.parse(readFileSync(file, 'utf8')), name = basename(file, '.json');
  const m = W.opened(flag('--wasm', W.WASM), argv.includes('--record') ? W.readRecord(flag('--record')) : null);
  mkdirSync(out, { recursive: true });
  const to = join(out, `${name}_${one}of${of}.jsonl`);
  const done = new Set(existsSync(to) ? readFileSync(to, 'utf8').split('\n').filter(Boolean).map((l) => (
    JSON.parse(l).key)) : []);
  frames.forEach((f, q) => {
    if (q % of !== one - 1) return;
    const r = Float64Array.from(f.r, (x) => x / BOHR), picks = inside(r, n, ice, each);
    for (const ln of argv.includes('--spread') ? [0.0, -0.5 * LN, 0.5 * LN] : [0.0]) {
      const key = `${q} ${ln}`;
      if (done.has(key)) continue;
      const t0 = R.cpu(), s = Math.exp(ln), got = frameOf(m, ln ? spread(r, s) : r, (side * s) / BOHR, picks);
      got.forEach((g) => appendFileSync(to, `${JSON.stringify({ key, frame: q, ln, ...g })}\n`));
      console.log(`${name} frame ${q}, spread ${ln}: ${got.length} molecules, the words miss ${(got.reduce((a, g) => (
        a + g.miss), 0) / got.length).toFixed(4)} kJ/mol, ${(R.cpu() - t0).toFixed(0)} s`);
    }
  });
}
const mean = (v) => v.reduce((a, x) => a + x, 0) / v.length;
const sem = (v) => Math.sqrt(v.reduce((a, x) => a + ((x - mean(v)) ** 2), 0) / (v.length * (v.length - 1)));
function tell() {
  const all = readdirSync(out).filter((f) => f.startsWith(`${argv[1]}_`) && f.endsWith('.jsonl')).flatMap((f) => (
    readFileSync(join(out, f), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l))));
  const at = all.filter((l) => l.ln === 0), told = (v, d = 4) => `${mean(v).toFixed(d)} ± ${sem(v).toFixed(d)}`;
  console.log(`${argv[1]}: ${at.length} molecules of ${new Set(at.map((l) => l.frame)).size} frames, `
    + `${mean(at.map((l) => l.near)).toFixed(1)} neighbours and ${mean(at.map((l) => l.triples)).toFixed(0)} triples `
    + 'a molecule; kJ/mol a molecule');
  for (const w of ['miss', 'level', 'held']) console.log(`  ${w.padEnd(6)} ${told(at.map((l) => l[w]))}`);
  const sides = [-0.5 * LN, 0.5 * LN].map((ln) => new Map(all.filter((l) => l.ln === ln).map((l) => (
    [`${l.frame} ${l.w}`, l]))));
  if (!sides[0].size) return;
  console.log('  the slope in ln density at places that stand still, kJ/mol, and its push at 1 g/cm3, MPa');
  for (const w of ['miss', 'level', 'held']) {
    const v = [...sides[0].keys()].filter((k) => sides[1].has(k)).map((k) => -(sides[1].get(k)[w]
      - sides[0].get(k)[w]) / (3.0 * LN));
    console.log(`  ${w.padEnd(6)} ${told(v)}; ${(mean(v) * 55.51).toFixed(1)} ± ${(sem(v) * 55.51).toFixed(1)}`);
  }
}
// the gate's scripts: one inner molecule of the liquid's first kept frame and one of the ice's, each with its
// pairs and the first 600 of its triples, and six pulls for a_answer, as 8-byte floats: how many molecules; a
// molecule's count of pairs and of triples, its pairs of 18 words, its triples of 27 and the far mark; how many
// pulls, six words each
function script() {
  const words = [2];
  for (const name of ['liq300', 'ice240']) {
    const { side, n, ice, frames } = JSON.parse(readFileSync(join(W.here, 'water_runs', 'arms', 'runs',
      `${name}.json`), 'utf8')), r = Float64Array.from(frames[0].r, (x) => x / BOHR);
    const { pairs, triples } = listsOf(r, side / BOHR)(inside(r, n, ice, 1)[0]), some = triples.slice(0, 600);
    words.push(pairs.length, some.length, ...pairs.flat(), ...some.flatMap(({ x, far }) => [...x, far]));
  }
  const pulls = [[0, 0, 0, 0, 0, 0], [-0.012, -0.011, -0.004, -0.02, -0.019, 0.012], [0.004, -0.006, 0.002, 0.01,
    -0.003, 0.0], [-0.02, 0.0, 0.0, 0.0, 0.0, 0.0], [0.0, 0.0, 0.01, 0.0, 0.0, 0.03], [-0.016, -0.017, -0.006,
    -0.023, -0.022, 0.013]];
  words.push(pulls.length, ...pulls.flat());
  writeFileSync(join(W.RUNS, 'script4m.bin'), new Uint8Array(Float64Array.from(words).buffer));
  console.log(`script4m.bin holds ${words.length} words`);
}
// the demo: the first inner molecule of the first kept frame of law 7's ice at 240 K
function molecule() {
  const file = join(W.here, 'water_runs', 'arms', 'runs', 'ice240.json');
  const { side, n, frames } = JSON.parse(readFileSync(file, 'utf8')), m = W.opened();
  const r = Float64Array.from(frames[0].r, (x) => x / BOHR), [g] = frameOf(m, r, side / BOHR, inside(r, n, true, 1));
  console.log(`a molecule of law 7's ice at 240 K, ${g.near} neighbours under 14 bohr and ${g.triples} triples`);
  console.log(`  they pull its arms by ${g.sum.slice(0, 2).map((v) => v.toFixed(2)).join(' and ')} kJ/mol a bohr and `
    + `its angle by ${g.sum[2].toFixed(2)} kJ/mol a radian`);
  console.log(`  it answers all of them at once by ${g.level.toFixed(3)} kJ/mol on twenty states`);
  console.log(`  the pairs' and the triples' words hold ${g.held.toFixed(3)} kJ/mol of that, and miss `
    + `${g.miss.toFixed(3)}`);
}
if (process.argv[1].endsWith('run4m.mjs')) ({ head, form, read, tell, molecule, script })[argv[0]]();
