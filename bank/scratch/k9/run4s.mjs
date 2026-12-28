// The runs of the arms' shared answer (briefs/SHARED.md, B2 and B9): how a molecule's neighbours pull its two arms
// with their own arms as long as they stand, beside the same with their arms at rest; what the molecule answers; the
// line that lays it on the words of pairs and triples; and the words of a file of rows.
// usage: node run4s.mjs molecule [p]  the demo: a molecule of law 7's ice, place p, 0 where none is named
//        node run4s.mjs level a/b     S4m's reading of the kept frames s4s_runs/frames_*.json, its words in three
//                                     parts, at three volumes: a line a molecule, and the places' own, to
//                                     s4s_runs/level_<a>of<b>.jsonl
//                                     --spread reads the spread walk's frames, frames_*q.json, to levelq_*.jsonl
//        node run4s.mjs spread        the two numbers of the neighbours' own spread, from s4s_runs/spread_*.jsonl
//        node run4s.mjs tell          what of the solves stands, and what the shared answer and the turning are in
//                                     each phase, by both ways to cut a triple's part
//        node run4s.mjs script        s4s_runs/script4s.bin, the file that the pins are read of
//        node run4s.mjs line [--lay]  the four lists and their line; --lay writes s4s_runs/record4s.bin and
//                                     src_s4s/9m_shared4.wat, and build_s4s.sh follows
//        node run4s.mjs words --file MAP.json --out FILE [--form]     the arms' word of every row of a file of law
//                                     7's rows, or law 8's, for its host's --arms; --form takes S4r's own form for a
//                                     triple's own word
//        node run4s.mjs solve a/b --places FILE --runs DIR     each unit of the places by second order: the molecule
//                                    alone and each pair by kernel_s4b.wasm, each three by l_third of kernel_s4l.wasm
//   a/b is slice a of b, from 1; a slice is one process, and 1/1 stands where none is named.
//   --places FILE   { "places": [{ name, frame, w, ln, x, arms }, ...] }: x is a molecule and its sixteen nearest,
//                   bohr, O H H a water, the molecule first; arms is how far each one's arm 1, arm 2 and angle stand
//                   from the rigid ones in the formed pull of all of its neighbours, bohr and radians
//   --most n        a slice ends after n units
//
// A unit is a place and a set of the molecule's neighbours: none, one of the sixteen, or two, one of them under NEAR.
// It is solved at ten bodies: the neighbours at rest and as long as they stand, each at the molecule's five SHAPES.
// A slice appends a line a unit to <DIR>/solve_<a>of<b>.jsonl the moment it is solved, and passes over every unit
// that stands in a file of the folder. A line is { p, set, why, e, seconds }: p the place's number from 0, why 0 or
// the code of a refusal, and e, for the neighbours at rest and then longer, a shape at a time, two hartrees, f64 by
// their bits: the body's own level by second order, and what the body holds past its parts, 0 for the molecule
// alone. A pair's parts are its two waters, each in its own functions; a three's are all solved in the three's.
// seconds are a processor's.
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { moved, solved } from './scripts4d.mjs';
import * as L from './scripts4l.mjs';
import * as V from './scripts4s.mjs';
import * as W from './scripts4m.mjs';
import * as R from './scripts4r.mjs';
import { listsOf } from './run4m.mjs';

const here = dirname(fileURLToPath(import.meta.url)), upTo = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export const STEP = 0.2265398977419864;   // bohr, the move of an arm: PULLS.md's
export const NEAR = 6.8;                  // bohr
export const SHAPES = [[0, 0], [-STEP, 0], [STEP, 0], [0, -STEP], [0, STEP]];
const water = (x, k) => upTo(3, (i) => x.slice((9 * k) + (3 * i), (9 * k) + (3 * i) + 3));
const apart = (a, b) => Math.hypot(...a.map((v, c) => v - b[c]));
// the sets of a place's neighbours
export function setsOf({ x }) {
  const far = upTo(17, (k) => apart(water(x, k)[0], water(x, 0)[0])), one = upTo(16, (k) => k + 1);
  const two = one.flatMap((j) => one.filter((k) => k > j && Math.min(far[j], far[k]) < NEAR).map((k) => [j, k]));
  return [[], ...one.map((k) => [k]), ...two];
}
// a water's arms at rest as scripts4d.mjs's moved() takes them: across the bisector and along it
const armOf = (w) => {
  const r = 0.5 * (apart(w[1], w[0]) + apart(w[2], w[0])), a = 0.5 * apart(w[1], w[2]);
  return [a, Math.sqrt((r * r) - (a * a))];
};
const bent = (w, by = [0, 0, 0]) => moved(w, armOf(w), by);
// every whole line of a verb in a folder; a line cut short is left out, and its unit is solved again
export const linesOf = (dir, verb) => (existsSync(dir) ? readdirSync(dir) : [])
  .filter((f) => f.startsWith(`${verb}_`) && f.endsWith('.jsonl'))
  .flatMap((f) => readFileSync(join(dir, f), 'utf8').split('\n').flatMap((l) => {
    try { return l ? [JSON.parse(l)] : []; } catch { return []; }
  }));

// one body's two numbers
function heldBy({ narrow, three }, body) {
  if (body.length === 3) {
    const { why, said } = L.solved(three, 'third', body.flat(2));
    if (why) throw Object.assign(new Error('a three is refused'), { why });
    return [three.b_level(6, 1), said[0]];
  }
  const levels = solved(narrow, body.length === 1 ? 'e' : 'p', body, 1).map((l) => l[1]);
  return body.length === 1 ? [levels[0], 0] : [levels[2], levels[2] - levels[0] - levels[1]];
}
function solve([a, b], { places, runs, most }) {
  const P = JSON.parse(readFileSync(places, 'utf8')).places, key = (u) => `${u.p}:${u.set.join()}`;
  mkdirSync(runs, { recursive: true });
  const done = new Set(linesOf(runs, 'solve').filter((l) => !l.why).map(key));
  const units = P.flatMap((place, p) => setsOf(place).map((set) => ({ p, set }))).filter((_, i) => i % b === a - 1);
  const left = units.filter((u) => !done.has(key(u))).slice(0, most);
  const X = { narrow: L.load(join(here, 'kernel_s4b.wasm')), three: L.load(join(here, 'kernel_s4l.wasm')) };
  X.narrow.b_basis(1);
  X.narrow.b_reach(1);
  console.log(`slice ${a} of ${b}: ${units.length} units, ${left.length} to solve`);
  for (const { p, set } of left) {
    const { x, arms } = P[p], from = process.cpuUsage().user, e = [];
    let why = 0;
    try {
      for (const longer of set.length ? [false, true] : [false]) for (const [s, t] of SHAPES) {
        const others = set.map((k) => bent(water(x, k), longer ? arms[k] : undefined));
        e.push(heldBy(X, [bent(water(x, 0), [s, t, 0]), ...others]));
      }
    } catch (z) {
      if (!z.why) throw z;
      why = z.why;
    }
    const line = { p, set, why, e, seconds: (process.cpuUsage().user - from) / 1e6 };
    appendFileSync(join(runs, `solve_${a}of${b}.jsonl`), `${JSON.stringify(line)}\n`);
  }
}

// ---- the level's reading (B9) -------------------------------------------------------------------------------------
const { KJ } = V, cpu = R.cpu, framesOf = (name, spread = false) => JSON.parse(readFileSync(join(V.RUNS,
  `frames_${name}${spread ? 'q' : ''}.json`), 'utf8'));
// the molecules that are read of a frame: S4m's (run4m.mjs inside), ten of ice and nine of the liquid
function inside(r, n, ice) {
  let list;
  if (ice) list = upTo(n, (i) => i).filter((i) => i >= 120 && i < n - 120);
  else {
    const z = Float64Array.from({ length: n }, (_, i) => r[(9 * i) + 2]).sort();
    const q = (t) => z[Math.round(t * (n - 1))];
    const tall = (q(0.95) - q(0.05)) / 0.9, mid = 0.5 * (q(0.95) + q(0.05));
    list = upTo(n, (i) => i).filter((i) => Math.abs(r[(9 * i) + 2] - mid) < 0.25 * tall);
  }
  const each = ice ? 10 : 9;
  return upTo(each, (q) => list[Math.floor((q + 0.5) * (list.length / each))]);
}
// every water carried whole from the origin by s: its center by the masses of its nuclei (run4m.mjs spread)
function spread(r, s) {
  const mo = 15.9949146196, mh = 1.00782503223, to = Float64Array.from(r);
  for (let i = 0; i < r.length; i += 9) for (let c = 0; c < 3; c++) {
    const mid = ((mo * r[i + c]) + (mh * (r[i + 3 + c] + r[i + 6 + c]))) / (mo + (2.0 * mh));
    for (const a of [0, 3, 6]) to[i + a + c] += (s - 1.0) * mid;
  }
  return to;
}
// one molecule's rows by the module's own calls; `formed` is a third of S4r's own form over the triples
const OWN9 = process.env.OWN9 ? (await import('./own9.mjs')).own9(process.env.OWN9) : null;   // on trial: another own pull, laid by the host
function level9(m, { pairs, triples }) {
  const S = [0, 0, 0, 0, 0, 0], w = [0, 0, 0], add = (p) => p.forEach((v, k) => { S[k] += v; }), plus = (x, y) => x.map((v, k) => v + y[k]);
  const pull = (i, j) => { m.X.r_pull(i, 0, j); return [0, 1, 2, 3, 4, 5].map((k) => m.X.r_said(k)); }, ans = (p) => m.X.r_answer(...p), at = new Map(), key = (x) => x.slice(9, 18).map((v) => v.toFixed(9)).join(' ');
  R.layRows(m, pairs.map((x) => ({ x })));
  pairs.forEach((x, i) => { const p = pull(i, 0), e = ans(p); at.set(key(x), { p, e }); add(p); w[0] += e; });
  for (let i = 0; i < triples.length; i += R.ROOM) {
    const some = triples.slice(i, i + R.ROOM); R.layRows(m, some);
    some.forEach(({ x, far }, q) => {
      const one = at.get(key(x)), two = far ? null : at.get(key(x.slice(9))), o = OWN9(m, q, x), g = two ? plus(one.p, two.p) : one.p, e = ans(g);
      if (two) w[1] += e - one.e - two.e; w[2] += ans(plus(g, o)) - e; add(o); });
  }
  return { near: pairs.length, triples: triples.length, words: w, formed: 0, level: m.X.t_state(...S), sum: S };
}
function levelOf(m, { pairs, triples }) {
  if (OWN9) return level9(m, { pairs, triples });
  V.need(m.X.t_open() === 0, 't_open');
  R.layRows(m, pairs.map((x) => ({ x })));
  pairs.forEach((_, q) => m.X.t_pair(q));
  let formed = 0.0;
  for (let i = 0; i < triples.length; i += R.ROOM) {
    const some = triples.slice(i, i + R.ROOM);
    R.layRows(m, some);
    some.forEach(({ far }, q) => { m.X.t_triple(q, far); formed += m.X.r_third(q); });
  }
  m.X.t_take();
  const S = V.said(m, 16, 6);
  return { near: pairs.length, triples: triples.length, words: V.said(m, 36, 3), formed: formed / 3.0,
    level: m.X.t_state(...S), sum: S };
}
function level([a, b]) {
  const places = V.placesOf(), jobs = [], m = V.opened(), q = argv.includes('--spread');
  for (const name of V.FRAMES) {
    const { side, n, ice, frames } = framesOf(name, q);
    frames.forEach((f, frame) => { for (const ln of V.SPREADS) {
      const picks = inside(Float64Array.from(f.r, (x) => x / V.BOHR), n, ice).map((w) => ({ w, at: -1 }));
      places.forEach((p, at) => {
        if (!q && p.name === name && p.frame === frame && p.ln === ln) picks.push({ w: p.w, at });
      });
      jobs.push({ name, frame, ln, side, r: f.r, picks });
    } });
  }
  const to = join(V.RUNS, `level${q ? 'q' : ''}_${a}of${b}.jsonl`);
  const done = new Set(V.levelsOf(V.RUNS, q).map((l) => `${V.keyOf(l)} ${l.at}`));
  jobs.filter((_, i) => i % b === a - 1).forEach(({ name, frame, ln, side, r, picks }) => {
    const x = Float64Array.from(r, (v) => v / V.BOHR), s = Math.exp(ln), of = listsOf(ln ? spread(x, s) : x,
      (side * s) / V.BOHR), t0 = cpu();
    for (const { w, at } of picks) {
      if (process.env.ONLYAT && at < 0) continue;
      if (done.has(`${V.keyOf({ name, frame, w, ln })} ${at}`)) continue;
      appendFileSync(to, `${JSON.stringify({ name, frame, w, ln, at, ...levelOf(m, of(w)) })}\n`);
    }
    console.log(`${name} frame ${frame}, spread ${ln}: ${picks.length} molecules, ${(cpu() - t0).toFixed(0)} s`);
  });
  V.need(m.X.s_refused() === 0, `${m.X.s_refused()} calls are refused, code ${m.X.s_reason()}`);
}

// ---- the places' answers (B3 to B6) -------------------------------------------------------------------------------
// The level's list in one order whatever slice wrote it, of the spread walk's frames where they are read; the
// classical walk's; and the places' own lines
function lists() {
  const all = V.levelsOf(), sorted = (rows) => { const seen = new Set(); return rows.filter((l) => l.at < 0)
    .filter((l) => !seen.has(V.keyOf(l))
    && seen.add(V.keyOf(l))).sort((p, q) => (p.name < q.name ? -1 : p.name > q.name ? 1 : (p.frame - q.frame)
    || (p.w - q.w) || (p.ln - q.ln))); };
  const classic = sorted(all), spread = sorted(V.levelsOf(V.RUNS, true));
  return { list: spread.length ? spread : classic, classic,
    own: V.placesOf().map((_, p) => all.find((l) => l.at === p)) };
}
// what the module says of a place, d its neighbours' growth: the added pull, the shared answer, the spread's part,
// the turning, and the arms' two growths alone and shared
function answered(m, own, units, sets, d, cut = false, by = V.TURN) {
  const { r2, r3, v: square } = V.SPREAD;
  m.X.t_open();
  own.sum.forEach((v, k) => m.X.t_lay(k, v));
  V.need(m.X.t_spread(r2, r3, square, d) === 0, 't_spread');
  const gone = V.added(m, units, sets, cut), G = m.X.t_gain(), both = V.said(m, 1, 2), D = V.said(m, 22, 6);
  const parts = V.said(m, 28, 8), [low, , give, one, e] = V.said(m, 7, 5), still = m.X.t_said(48);
  const level = low - still;
  const turn = m.X.t_turn(by / KJ);
  m.X.t_state(...own.sum);
  return { gone, D, parts, still, G, one, e, give, level, turn, alone: V.said(m, 1, 2), both };
}
const f3 = (x) => x.toFixed(3), pm = (a, b) => `${f3(a)} ± ${f3(b)}`;
function tell() {
  const places = V.placesOf(), lines = V.linesOf(V.RUNS, 'solve'), units = V.solvesOf(lines), { own, list } = lists();
  const sets = places.map(setsOf), want = sets.reduce((a, s) => a + s.length, 0), m = V.opened();
  const stand = [...units.values()].reduce((a, u) => a + u.size, 0);
  console.log(`${stand} of ${want} units stand, ${lines.filter((l) => l.why).length} are refused`);
  for (const n of [1, 2]) { const s = lines.filter((l) => l.set.length === n).map((l) => l.seconds);
    if (s.length) console.log(`  a unit of ${n}: ${R.mean(s).toFixed(1)} s of a processor, ${s.length} units`); }
  const whole = places.map((_, p) => p).filter((p) => sets[p].every((s) => units.get(p)?.has(s.join())) && own[p]);
  console.log(`${whole.length} places are whole; kJ/mol a molecule, and the slope in ln V`);
  const paired = whole.filter((p) => whole.some((q) => q !== p && places[q].name === places[p].name
    && places[q].frame === places[p].frame && places[q].w === places[p].w));
  const ways = [false, true].map((cut) => new Map(whole.map((p) => [p, answered(m, own[p], units.get(p), sets[p],
    V.grownOf(places[p]), cut)])));
  const some = paired.map((p) => places[p]);
  const names = V.FRAMES.filter((n) => some.filter((p) => p.name === n).length > 2);
  const say = (what, f, cut = 0, unit = KJ) => { const y = paired.map((p) => unit * f(ways[cut].get(p)));
    const got = V.phases(some, y);
    console.log(`  ${what.padEnd(34)}${names.map((n) => ` ${n}: ${pm(got[n].mean, got[n].error)}, slope `
      + pm(got[n].slope, got[n].slopeError)).join(';')}`); };
  if (names.length) {
    say('the level in the summed pull', (a) => a.level);
    say('the shared answer, first pass', (a) => a.one);
    say('the shared answer at its end', (a) => a.G);
    say('  by each body\'s own functions', (a) => a.G, 1);
    say('the neighbours\' spread', (a) => a.still);
    say('the turning', (a) => a.turn);
    say('e', (a) => a.e, 0, 1.0);
    say('an arm alone, bohr', (a) => 0.5 * (a.alone[0] + a.alone[1]), 0, 1.0);
    say('an arm shared, bohr', (a) => 0.5 * (a.both[0] + a.both[1]), 0, 1.0);
    say('the added slope, an arm', (a) => 0.5 * (a.D[0] + a.D[1]));
    say('the added curve, an arm', (a) => 0.5 * (a.D[3] + a.D[4]));
    say('  the slope by pairs', (a) => 0.5 * (a.parts[0] + a.parts[1]));
    say('  the slope by triples', (a) => 0.5 * (a.parts[4] + a.parts[5]));
  }
  for (const n of V.FRAMES) { const l = list.filter((x) => x.name === n && x.ln === 0); if (!l.length) continue;
    const say2 = (what, f) => { const v = l.map((x) => KJ * f(x)); console.log(`  ${what.padEnd(44)} ${pm(R.mean(v),
      V.sem(v))}`); };
    console.log(`${V.PHASE[n]}, ${l.length} molecules at their own volume`);
    say2('the level', (x) => x.level); say2('the pairs\' words', (x) => x.words[0]);
    say2('the triples\' of two pulls', (x) => x.words[1]); say2('the triples\' own', (x) => x.words[2]);
    say2('a third of S4r\'s own form', (x) => x.formed); }
}

// ---- the neighbours' own spread (B3) ------------------------------------------------------------------------------
// What a neighbour's arms add at SIGMA either way of their mean growth, past what they add at the mean, on the units
// of spread4s.mjs: a pair's share of its added slopes; a triple's of what its added slopes and curves give at the
// place's state. A share times d over v is the place's number, and the mean over the places is the record's
async function quiver() {
  const { UNITS } = await import('./s4s_runs/spread4s.mjs'), { d: D, X } = V.opened(), h = STEP, got = new Map();
  const units = V.solvesOf(V.linesOf(V.RUNS, 'solve')), places = V.placesOf(), { own } = lists(), read = [];
  for (const l of V.linesOf(V.RUNS, 'spread')) got.set(JSON.stringify([l.p, l.set, l.by]), l.e);
  const at = (u) => got.get(JSON.stringify([u.p, u.set, u.by]));
  console.log(`${UNITS.filter(at).length} of ${UNITS.length} units stand`);
  const pull = (e) => [1, 3].flatMap((k) => [
    (e[k + 1] - e[k]) / (2.0 * h), ((e[k + 1] + e[k]) - (2.0 * e[0])) / (h * h)]);
  for (const p of new Set(UNITS.map((u) => u.p))) {
    const mine = UNITS.filter((u) => u.p === p), d = V.grownOf(places[p]);
    if (!mine.every(at)) { console.log(`place ${p} is not whole`); continue; }
    // slope 1, curve 1, slope 2, curve 2 of a kind of set: what the mean growth adds and what the spread adds past it
    const sums = [1, 2].map((n) => { const D0 = [0, 0, 0, 0], B0 = [0, 0, 0, 0];
      for (const s of new Set(mine.filter((u) => u.set.length === n).map((u) => u.set.join()))) {
        const ten = V.tenOf(units.get(p), s.split(',').map(Number));
        const signs = mine.filter((u) => u.set.join() === s).map(at);
        const mean = upTo(5, (k) => R.mean(signs.map((e) => e[k])));
        pull(upTo(5, (k) => ten[5 + k] - ten[k])).forEach((v, k) => { D0[k] += v; });
        pull(upTo(5, (k) => mean[k] - ten[5 + k])).forEach((v, k) => { B0[k] += v; });
      }
      return [D0, B0]; });
    X.t_state(...own[p].sum);
    const g = [X.t_said(1), 0.5 * X.t_said(4), X.t_said(2), 0.5 * X.t_said(5)];
    const give = (v) => R.sum(v.map((x, k) => x * g[k]));
    const slopes = ([a, b]) => (b[0] + b[2]) / (a[0] + a[2]), curves = ([a, b]) => (b[1] + b[3]) / (a[1] + a[3]);
    const s2 = slopes(sums[0]), s3 = give(sums[1][1]) / give(sums[1][0]), to = d / V.SPREAD.v;
    read.push([s2 * to, s3 * to]);
    console.log(`place ${p}, ${places[p].name}, d ${d.toFixed(4)} bohr: of the pairs' slopes ${f3(s2)}, of their `
      + `curves ${f3(curves(sums[0]))}; of the triples' slopes ${f3(slopes(sums[1]))}, curves `
      + `${f3(curves(sums[1]))}, both ${f3(s3)}; r2 ${f3(s2 * to)}, r3 ${f3(s3 * to)}`);
  }
  ['r2', 'r3'].forEach((n, k) => { const v = read.map((x) => x[k]); if (v.length > 1) console.log(`${n} = `
    + `${R.mean(v).toFixed(4)} ± ${V.sem(v).toFixed(4)} a bohr, ${v.length} places`); });
}

// ---- the script and the line (B7) ---------------------------------------------------------------------------------
function script() {
  const places = V.placesOf(), units = V.solvesOf(V.linesOf(V.RUNS, 'solve')), { own, list } = lists(), words = [];
  words.push(V.SPREAD.r2, V.SPREAD.r3, V.SPREAD.v, places.length);
  places.forEach((place, p) => {
    const sets = setsOf(place).filter((s) => s.length), e = sets.map((s) => V.tenOf(units.get(p) ?? new Map(), s));
    const stand = sets.map((s, i) => [s.length, e[i]]).filter(([, x]) => x);
    if (stand.length !== sets.length) console.log(`place ${p} lacks ${sets.length - stand.length} units`);
    words.push(...own[p].sum, ...own[p].words, V.grownOf(place),
      stand.filter(([n]) => n === 1).length, stand.filter(([n]) => n === 2)
      .length, ...stand.flatMap(([, x]) => x));
  });
  words.push(list.length, ...list.flatMap((l) => [l.level, ...l.words]));
  // one molecule: place 0's in its frame, its pairs and the first 60 of its triples that have both others near it
  // and 20 that do not
  const { side, frames } = framesOf('ice240'), s = Math.exp(places[0].ln);
  const { pairs, triples } = listsOf(spread(Float64Array.from(frames[places[0].frame].r, (v) => v / V.BOHR), s),
    (side * s) / V.BOHR)(places[0].w);
  const some = [...triples.filter((t) => !t.far).slice(0, 60), ...triples.filter((t) => t.far).slice(0, 20)];
  words.push(pairs.length, some.length, ...pairs.flat(), ...some.flatMap(({ x, far }) => [...x, far]));
  // the rows of words: eight pairs, one past 14 bohr and one whose solve is over 30 kJ/mol; twelve triples, three
  // with a water far
  const pad = [0, 0, 0, 0, 0, 0, 0, 0, 0], two = pairs.slice(0, 8).map((x) => [...x, ...pad, 0.0]);
  const off = pairs[0].map((v, k) => (k >= 9 && k % 3 === 2 ? v + 15.0 : v));
  const three = [...triples.filter((t) => !t.far).slice(0, 9), ...triples.filter((t) => t.far).slice(0, 3)];
  const rows = [...two, [...off, ...pad, 0.0], [...pairs[1], ...pad, 31.0 / KJ], ...three.map(({ x }) => [...x,
    0.0])];
  words.push(rows.length, ...rows.flat());
  writeFileSync(V.SCRIPT, new Uint8Array(Float64Array.from(words).buffer));
  console.log(`script4s.bin holds ${words.length} words, ${list.length} rows of the level's list`);
}
// a script's places answered and its four lists formed on a module: { places: [{ G, turn, still, words }], line }
export function lined(m, at, by = V.TURN) {
  m.X.t_begin();
  const places = at.places.map(({ S, words, d, units }) => {
    m.X.t_open();
    S.forEach((v, k) => m.X.t_lay(k, v));
    const to = m.X.t_energies();
    for (const { kind, e } of units) { e.forEach((v, k) => m.d.setFloat64(to + (8 * k), v, true)); m.X.t_unit(kind); }
    m.X.t_spread(...at.spread, d);
    const G = m.X.t_gain(), still = m.X.t_said(48), level = m.X.t_said(7) - still;
    const e = m.X.t_said(11), turn = m.X.t_turn(by / KJ);
    m.X.t_row(1, G, ...words); m.X.t_row(2, turn, ...words); m.X.t_row(3, still, ...words);
    return { G, turn, still, level, e, words };
  });
  at.level.forEach(([y, ...words]) => m.X.t_row(0, y, ...words));
  V.need(m.X.t_line(by / KJ, ...at.spread) === 0, `t_line is refused, code ${m.X.s_reason()}`);
  return { places, line: upTo(20, (k) => m.X.t_number(1 + k)) };
}
function line() {
  const m = V.opened(), at = V.readScript(), got = lined(m, at), N = got.line, places = V.placesOf();
  const four = (o) => `${(KJ * N[o]).toFixed(4)} kJ/mol, `
    + N.slice(o + 1, o + 4).map((x) => x.toFixed(4)).join(', ');
  console.log('the constant, and the numbers of the pairs\' words, the triples\' of two pulls, their own');
  const parts = ['the line', 'the level', 'the shared answer', 'the turning', 'the spread'];
  parts.forEach((w, i) => console.log(`  ${w.padEnd(18)} `
    + four(4 * i)));
  const on = (o, w) => N[o] + (N[o + 1] * w[0]) + (N[o + 2] * w[1]) + (N[o + 3] * w[2]);
  const left = (f) => got.places.map((p) => KJ * f(p)), tellIt = (what, v) => { const ph = V.phases(places, v);
    console.log(`  ${what.padEnd(34)} ${R.rms(v).toFixed(4)} kJ/mol rms; the means ${V.FRAMES.map((n) => `${n} `
      + ph[n].mean.toFixed(4)).join(', ')}`); };
  console.log('left by the line at the 48 places');
  tellIt('the shared answer', left((p) => p.G - on(8, p.words)));
  tellIt('the turning', left((p) => p.turn - on(12, p.words)));
  tellIt('the two, with the spread', left((p) => (p.G + p.turn + p.still) - on(8, p.words) - on(12, p.words)
    - on(16, p.words)));
  tellIt('all with the level', left((p) => (p.level + p.G + p.turn + p.still) - on(0, p.words)));
  const { list, classic } = lists(), check = (what, rows) => {
    const l = rows.map((x) => KJ * (x.level - on(4, x.words)));
    console.log(`  ${what}, ${l.length} rows: ${R.rms(l).toFixed(4)} kJ/mol rms; the means `
      + V.FRAMES.map((n) => `${n} ${R.mean(l.filter((_, i) => rows[i].name === n)).toFixed(4)}`).join(', ')); };
  check('of the level\'s own list', list);
  if (list !== classic) check('of the classical walk\'s, on which it does not stand', classic);
  if (!argv.includes('--lay')) return;
  const b = V.recordOf(m);
  writeFileSync(V.RECORD_FILE, b);
  writeFileSync(join(V.WAT, '9m_shared4.wat'), V.fragment(b));
  console.log(`the record stands in ${basename(V.RECORD_FILE)} and 9m_shared4.wat, the digest `
    + R.hexOf(m.X.t_hash()));
}

// ---- the words of a file of rows (B8) -----------------------------------------------------------------------------
async function words() {
  const from = resolve(flag('--file', 'map5s.json')), to = flag('--out'), form = argv.includes('--form') ? 1 : 0;
  V.need(to, 'words takes --file FILE and --out FILE');
  const eight = JSON.parse(readFileSync(from, 'utf8')).head.mass;   // law 8's file, whose host is map5a.mjs
  const M = await import(eight ? './map5a.mjs' : './map5s.mjs'), file = M.readRows(from), m = V.opened(), out = {};
  V.need(m.X.t_number(0) !== 0.0, 'the module holds no line: run4s.mjs line --lay and build_s4s.sh');
  const record = R.recordOf(m), t0 = cpu();
  for (const which of ['pairs', 'thirds']) {
    const n = file.counts[which], list = upTo(n, (i) => M.rowOf(file, which, i)), moved = []; let kept = 0;
    out[which] = [];
    for (let i = 0; i < n; i += R.ROOM) {
      const some = list.slice(i, i + R.ROOM);
      R.layRows(m, some.map((p) => ({ x: p.c, words: { 27: which === 'pairs' ? (p.solve + p.limit) / KJ : 0.0 } })));
      V.need(m.X.t_words(some.length, form) === 0, `t_words is refused, code ${m.X.s_reason()}`);
      some.forEach((p, k) => {
        const f = (w) => KJ * m.d.getFloat64(m.X.s_room() + (R.ROW * k) + (8 * w), true), keep = which === 'pairs'
          && Math.abs(f(29) - p.arms) > 1e-3;
        kept += keep ? 1 : 0;
        out[which].push(keep ? p.arms : f(28));
        moved.push({ x: p.c, by: out[which].at(-1) - p.arms });
      });
    }
    const by = M.SHELLS[which].map(() => []);
    moved.forEach(({ x, by: d }) => by[R.shellOf(x)].push(d));
    console.log(`${n} ${which}: the arms' word moves by ${R.rms(moved.map((x) => x.by)).toFixed(4)} kJ/mol rms, a `
      + `shell ${by.map((v) => R.rms(v).toFixed(3)).join(' ')}`
      + (which === 'pairs' ? `; ${kept} keep the file's` : ''));
  }
  const { sha256, bound } = file.json;
  writeFileSync(to, `${JSON.stringify({ rows: bound ?? sha256, by: `kernel_s4s.wasm, the digest `
    + `${R.hexOf(m.X.t_hash())} of its line on the digest ${R.hexOf(record.digest)} of S4r's numbers`,
  head: { q: record.word(33), bend: [34, 35, 36].map((i) => record.word(i)) }, ...out })}\n`);
  console.log(`the constant, a molecule's, is ${(KJ * m.X.t_number(1)).toFixed(4)} kJ/mol and stands in no word; the `
    + `words are in ${basename(to)}; ${(cpu() - t0).toFixed(0)} s of a processor`);
}

// ---- the demo -----------------------------------------------------------------------------------------------------
function molecule() {
  const p = Number(argv[1] ?? 0), place = V.placesOf()[p], { own } = lists(), sets = setsOf(place), m = V.opened();
  const a = answered(m, own[p], V.solvesOf(V.linesOf(V.RUNS, 'solve')).get(p) ?? new Map(), sets,
    V.grownOf(place));
  const two = (v) => v.map((x) => (KJ * x).toFixed(2)).join(' and ');
  console.log(`a molecule of ${V.PHASE[place.name]}, ${own[p].near} neighbours under 14 bohr`);
  console.log(`  they pull its arms by ${two(own[p].sum.slice(0, 2))} kJ/mol a bohr with their own arms at rest`);
  console.log(`  its arms grow by ${a.alone.map((x) => x.toFixed(4)).join(' and ')} bohr past the rigid ones, and it `
    + `answers ${(KJ * a.level).toFixed(3)} kJ/mol`);
  console.log(`  the sixteen nearest pull by ${two(a.D.slice(0, 2))} kJ/mol a bohr more as long as their arms stand`
    + (a.gone ? `; ${a.gone} of their sets are not solved` : ''));
  console.log(`  its arms grow by ${a.both.map((x) => x.toFixed(4)).join(' and ')}, and the shared answer, counted `
    + `once, adds ${(KJ * a.one).toFixed(3)} kJ/mol in the first pass and ${(KJ * a.G).toFixed(3)} at the end`);
  console.log(`  its turning pulls each arm outward by ${V.TURN.toFixed(2)} kJ/mol a bohr, and adds `
    + `${(KJ * a.turn).toFixed(3)} kJ/mol`);
}

const argv = process.argv.slice(2), flag = (n, or) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : or);
const slice = () => (argv[1]?.includes('/') ? argv[1] : '1/1').split('/').map(Number);
if (process.argv[1]?.endsWith('run4s.mjs')) {
  if (argv[0] === 'solve') {
    solve(slice(), { places: flag('--places'), runs: flag('--runs'), most: Number(flag('--most', Infinity)) });
  } else {
    const verb = { level: () => level(slice()), spread: quiver, tell, script, line, words, molecule }[argv[0]];
    V.need(verb, 'one of molecule, level, spread, tell, script, line, words and solve is asked');
    await verb();
  }
}
