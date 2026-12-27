// The level whole (water_runs/notes/ARMS.md, tasks 1 and 2): a water's lowest level in the summed pull of all its
// neighbours at once, beside the words that S4r builds of pairs and triples, and its bend and its two stretches.
// usage: node whole6.mjs run FRAMES.json a/b [--each n] [--form own6.json] [--out DIR] [--spread]
//        node whole6.mjs read NAME [--out DIR]
//   run   slice a of b of the frames of places6.mjs; --each molecules a frame, 9, from the inside of the slab: the
//         middle half of a liquid's height, the three inner cells of an ice's five. A line a molecule goes to
//         DIR/NAME_aofb.jsonl. With --spread each frame is read twice more, every water carried whole from the
//         origin by e^-0.015 and e^+0.015 with the side, for the slope in ln density at places that stand still
//   read  the means over the molecules of NAME, each with the error of its mean
// A molecule w has the neighbours whose oxygens stand under 14 bohr. p_j is what S4r's forms say that neighbour j
// pulls (r_pull), o_T what own6.mjs's form says that the triple T of w, j and k pulls past its pairs. In kJ/mol:
//   whole   A(sum_j p_j + sum_T o_T) on S4r's ten states (r_answer); whole343 the same on all 343 places' states
//   pairs   sum_j A(p_j);  both  sum_(j<k) [A(p_j + p_k) - A(p_j) - A(p_k)]
//   own     sum_T [A(p_j + p_k + o_T) - A(p_j + p_k)], S4r's own word of a triple with nineteen places (r_own)
//   past    whole - pairs - both - own: what a water answers to its neighbours past their pairs and triples
//   alone   A(sum_j p_j) - pairs - both: the same by the pair pulls alone
//   built   a third of S4r's own form's word (r_third) of every triple of w, the word that stands in law 7's rows
//   whole10 is `whole` on the ten states where --deep n puts every other answer on the lowest n of the 343
//   bend, low, high   the bend and the two stretches under the summed pull, a cm, on 120 states of the 343
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import * as R from '../../scripts4r.mjs';
import * as O from './own6.mjs';
import * as L from './lone6.mjs';

const { KJ, BOHR, upTo } = R, argv = process.argv.slice(2);
const flag = (n, or) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : or), out = flag('--out', join(O.here, 'runs'));
const LN = 0.03, KEEP = 120;
export function opened() {
  const m = R.FRESH(new WebAssembly.Module(readFileSync(join(O.KERNEL, 'kernel_s4r.wasm'))));
  m.X.m_boot(); m.X.k_reset();
  const record = R.recordOf(m), rest = [28, 29, 30].map((i) => record.word(i));
  const answer = (p) => m.X.r_answer(p[0], p[1], p[2], p[3], p[4], p[5]);
  return { m, rest, answer, ten: answer, law: R.lawOf(R.readRows().json) };
}
const plus = (a, b) => a.map((x, i) => x + b[i]);
// The molecules of one frame. r in bohr; picks the molecules; `tool` what opened() gives with `said`, the own
// pull's reader, and `lone`
export function frameOf(tool, r, side, picks) {
  const { m, answer, ten, rest, law, said, lone } = tool, { of, w: waters } = O.gathers(law, r, side);
  const oxygen = (i) => waters[i].at[0], image = (d) => (side ? d - (side * Math.round(d / side)) : d);
  const from = (a, b) => { const p = oxygen(a), q = oxygen(b); return [image(q[0] - p[0]), image(q[1] - p[1]),
    q[2] - p[2]]; };
  const at = (i, by) => upTo(9, (c) => r[(9 * i) + c] + by[c % 3]);   // water i carried by a line
  const line = (a, b) => { const d = from(a, b), p = oxygen(a), q = oxygen(b); return d.map((x, c) => (x + p[c])
    - q[c]); };
  return picks.map((w) => {
    const near = [...of[w].keys()].sort((a, b) => a - b), where = new Map(near.map((j) => [j, line(w, j)]));
    // the pair pulls by the module
    R.layRows(m, near.map((j) => ({ x: [...at(w, [0, 0, 0]), ...at(j, where.get(j))] })));
    const p = new Map(near.map((j, i) => { m.X.r_pull(i, 0, 0); return [j, upTo(6, (k) => m.X.r_said(k))]; }));
    const A1 = new Map(near.map((j) => [j, answer(p.get(j))]));
    let P = [0, 0, 0, 0, 0, 0], pairs = 0.0, both = 0.0, own = 0.0, Osum = [0, 0, 0, 0, 0, 0], built = 0.0;
    for (const j of near) { P = plus(P, p.get(j)); pairs += A1.get(j); }
    // the triples: both others near w, or one near w and the other near that one
    const triples = [];
    near.forEach((j, a) => {
      for (const k of near.slice(a + 1)) triples.push([j, k, where.get(k)]);
      for (const k of of[j].keys()) if (k !== w && !of[w].has(k)) triples.push([j, k, plus(where.get(j), line(j, k))]);
    });
    const rows = [];
    for (const [j, k, byk] of triples) {
      const o = said(of, w, j, k), pj = p.get(j), pk = p.get(k), two = pk ? plus(pj, pk) : pj;
      const a2 = pk ? answer(two) : A1.get(j);
      if (pk) both += (a2 - A1.get(j)) - A1.get(k);
      own += answer(plus(two, o)) - a2;
      Osum = plus(Osum, o);
      rows.push({ x: [...at(w, [0, 0, 0]), ...at(j, where.get(j)), ...at(k, byk)] });
    }
    for (let i = 0; i < rows.length; i += R.ROOM) {
      const n = R.layRows(m, rows.slice(i, i + R.ROOM));
      for (let q = 0; q < n; q++) built += m.X.r_third(q) / 3.0;
    }
    const all = plus(P, Osum), whole = answer(all), alone = answer(P), whole10 = ten(all), state = L.pulled(lone, all, rest, KEEP);
    const [bend, low, high] = L.coloursOf(lone, state), colours0 = L.coloursOf(lone, L.pulled(lone, P, rest, KEEP));
    const k = (x) => KJ * x;
    return { w, near: near.length, triples: triples.length, whole: k(whole), whole10: k(whole10), whole343: k(L.pulled(lone, all, rest).a),
      pairs: k(pairs), both: k(both), own: k(own), past: k(whole - pairs - both - own),
      alone: k(alone - pairs - both), built: k(built), bend, low, high, bend0: colours0[0], low0: colours0[1],
      high0: colours0[2], P: P.map(k), O: Osum.map(k), means: upTo(3, (c) => m.X.r_said(6 + c)) };
  });
}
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
function run() {
  const file = argv[1], [one, of] = (argv[2] ?? '1/1').split('/').map(Number), each = Number(flag('--each', 9));
  const { side, n, ice, frames } = JSON.parse(readFileSync(file, 'utf8')), name = basename(file, '.json');
  const tool = opened(), form = O.readForm(flag('--form', join(O.here, 'own6.json')));
  Object.assign(tool, { said: O.reader(form), lone: L.loneStates() });
  // --deep n: every answer, of a pair and of a triple too, on the lowest n of the 343 states
  if (argv.includes('--deep')) tool.answer = (p) => L.pulled(tool.lone, p, tool.rest, Number(flag('--deep'))).a;
  mkdirSync(out, { recursive: true });
  const to = join(out, `${name}_${one}of${of}.jsonl`);
  const done = new Set(existsSync(to) ? readFileSync(to, 'utf8').split('\n').filter(Boolean).map((l) => (
    JSON.parse(l).key)) : []);
  frames.forEach((f, q) => {
    if (q % of !== one - 1) return;
    const r = Float64Array.from(f.r, (x) => x / BOHR), picks = inside(r, n, ice, each);
    const ways = argv.includes('--spread') ? [0.0, -0.5 * LN, 0.5 * LN] : [0.0];
    for (const ln of ways) {
      const key = `${q} ${ln}`;
      if (done.has(key)) continue;
      const t0 = Date.now(), s = Math.exp(ln), got = frameOf(tool, ln ? spread(r, s) : r, (side * s) / BOHR, picks);
      got.forEach((g) => appendFileSync(to, `${JSON.stringify({ key, frame: q, ln, ...g })}\n`));
      console.log(`${name} frame ${q}, spread ${ln}: ${got.length} molecules, past ${(got.reduce((a, g) => a + g.past,
        0) / got.length).toFixed(4)} kJ/mol, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    }
  });
}
export function lines(name, dir = out) {
  return readdirSync(dir).filter((f) => f.startsWith(`${name}_`) && f.endsWith('.jsonl')).flatMap((f) => (
    readFileSync(join(dir, f), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l))));
}
const mean = (v) => v.reduce((a, x) => a + x, 0) / v.length;
const sem = (v) => Math.sqrt(v.reduce((a, x) => a + ((x - mean(v)) ** 2), 0) / (v.length * (v.length - 1)));
function read() {
  const all = lines(argv[1]), at = all.filter((l) => l.ln === 0), say = (s) => console.log(s);
  const told = (v, d = 4) => `${mean(v).toFixed(d)} ± ${sem(v).toFixed(d)}`;
  say(`${argv[1]}: ${at.length} molecules of ${new Set(at.map((l) => l.frame)).size} frames, `
    + `${mean(at.map((l) => l.near)).toFixed(1)} neighbours and ${mean(at.map((l) => l.triples)).toFixed(0)} triples `
    + 'a molecule; kJ/mol a molecule');
  for (const w of ['whole', 'whole343', 'pairs', 'both', 'own', 'built', 'past', 'alone']) {
    say(`  ${w.padEnd(9)} ${told(at.map((l) => l[w]))}`);
  }
  say(`  whole343 less whole ${told(at.map((l) => l.whole343 - l.whole), 5)}`);
  for (const w of ['bend', 'low', 'high']) {
    const v = at.map((l) => l[w]), sd = Math.sqrt(v.length) * sem(v);
    say(`  ${w.padEnd(5)} ${mean(v).toFixed(1)} ± ${sem(v).toFixed(1)} a cm, its spread over molecules `
      + `${sd.toFixed(1)}; by the pair pulls alone ${mean(at.map((l) => l[`${w}0`])).toFixed(1)}`);
  }
  const sides = [-0.5 * LN, 0.5 * LN].map((ln) => new Map(all.filter((l) => l.ln === ln).map((l) => (
    [`${l.frame} ${l.w}`, l]))));
  if (sides[0].size) {
    say('  the slope in ln density at places that stand still, kJ/mol, and its push at 1 g/cm3, MPa');
    for (const l of all) l.short = l.whole343 - l.whole;
    for (const w of ['whole', 'whole343', 'short', 'pairs', 'both', 'own', 'built', 'past', 'alone']) {
      const v = [...sides[0].keys()].filter((k) => sides[1].has(k)).map((k) => -(sides[1].get(k)[w]
        - sides[0].get(k)[w]) / (3.0 * LN));
      say(`  ${w.padEnd(9)} ${told(v)}; ${(mean(v) * 55.51).toFixed(1)} ± ${(sem(v) * 55.51).toFixed(1)}`);
    }
  }
}
if (process.argv[1].endsWith('whole6.mjs')) ({ run, read })[argv[0]]();
