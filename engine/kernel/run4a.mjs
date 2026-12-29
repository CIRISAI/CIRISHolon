// The runs of two nitrogen molecules (briefs/NITROGEN.md, B5 to B7).
// usage: node run4a.mjs pairs a/b [--places FILE]   every place in both modules, a line a place
//        node run4a.mjs lone                        a lone N2 at eleven lengths, where it rests, and its mean length
//        node run4a.mjs read                        what the lines say: the ten places of part 2, the time, FA1, FA2
//        node run4a.mjs law                         the law by least squares, what it leaves on tenths held out, FA4
//        node run4a.mjs gas                         the second virial coefficient by the law, FA3
//        node run4a.mjs show                        the demo: two N2 crossed at 3.5 angstrom, in both modules
//   a/b is slice a of b, from 1; a slice is one process and one thread, and 1/1 stands where none is named.
//   --places FILE    {"places": [{i, at: [[x, y, z] x 4]}, ...]}, bohr; where none is named, the 320 near places and
//                    the 12 far ones of water_runs/air/, the ten of part 2 first
//   --out FILE       the file that a slice adds its lines to, <runs>/pairs_<a>of<b>.jsonl where none is named; where
//                    `law` writes, <runs>/law.json
//   --runs DIR       the folder of the lines, s4a_runs beside this file where none is named
//   --wide FILE, --step FILE   other builds of the two modules
//   --most m         a slice ends after m places
//
// A line stands the moment its place is solved, and a slice that stopped goes on where it stood. A line is a JSON
// object: { "part", "i", "modules", "x", "why", "said", "columns", "level", "seconds" }.
//   i is the place's number in its file, 9012 on for the far ones; x its four nuclei in bohr. modules are the first
//   16 digits of the sha-256 of kernel_s4a.wasm and of kernel_s4k.wasm: a line of others is passed over. why is 0, or
//   the code of a refusal, and then the line ends there. said are l_part(0) to (11) after h_pair, level is
//   b_level(j, k) of the second module's five solves, hartree, f64 by their bits (PINS4A_SHAPE.md). columns are the
//   squares kept in aug-cc-pVQZ and seen. seconds are a processor's, of either module.
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BOHR, CUBE, KERNELS, KJ, LENGTH, PLACES, RUNS, bits, crossed, digest, kept, key, load, lone, middles,
  partsOf, placesOf, rms, sidesOf, stepAlone, stepPair, upTo, used, wholeOf, wideAlone, widePair } from
  './scripts4a.mjs';
import * as Law from './law4a.mjs';

const stop = (why) => { console.log(`S4a runs: ${why}`); process.exit(1); };
const kj = (v, d = 3) => (KJ * v).toFixed(d);
const timed = (f) => { const from = used(), got = f(); return { got, seconds: +(used() - from).toFixed(2) }; };

// ---- part 2's ten places: the middles, the limit, the cubes less it, the step, on trial, kJ/mol
export const TRIAL = [[315, 3.198, 1.393, 0.095, 1.122], [7, 3.453, 0.104, 0.056, 0.811],
  [309, 4.028, -1.084, 0.014, 0.415], [243, 3.544, -1.429, 0.044, 0.558], [220, 3.785, -1.514, 0.022, 0.423],
  [302, 3.643, -1.551, 0.036, 0.430], [257, 4.190, -1.465, 0.005, 0.271], [272, 4.160, -1.069, 0.008, 0.242],
  [254, 4.549, -1.123, 0.005, 0.170], [108, 4.851, -0.754, 0.003, 0.121]];
export const FAR = 9000;    // a far place's number is past it
export function everyPlace(files = PLACES) {
  const all = files.flatMap(placesOf), first = TRIAL.map(([i]) => i), at = (p) => first.indexOf(p.i);
  return [...all.filter((p) => at(p) >= 0).sort((p, q) => at(p) - at(q)), ...all.filter((p) => at(p) < 0)];
}
const modulesOf = (run) => [run.wide, run.step].map((f) => digest(f).slice(0, 16));

// ---- a slice
function pairs([one, of], run) {
  const modules = modulesOf(run), mine = everyPlace(run.places).filter((_, k) => k % of === one - 1);
  const own = run.out ?? join(run.dir, `pairs_${one}of${of}.jsonl`);
  const done = kept(dirname(own), 'pairs', modules), todo = mine.filter((p) => !done.has(key(p.at)));
  mkdirSync(dirname(own), { recursive: true });
  if (existsSync(own) && !readFileSync(own, 'utf8').endsWith('\n')) appendFileSync(own, '\n');
  console.log(`S4a pairs ${one}/${of}: ${todo.length} of ${mine.length} to solve`);
  const [A, K] = todo.length ? [run.wide, run.step].map(load) : [];
  let refused = 0;
  for (const p of todo.slice(0, run.most)) {
    const sides = sidesOf(p.at), wide = timed(() => widePair(A, sides));
    const step = wide.got.why ? null : timed(() => stepPair(K, sides)), why = wide.got.why || step.got.why;
    appendFileSync(own, `${JSON.stringify({ part: 'pairs', i: p.i, modules, x: p.at, why, ...(why ? {} : {
      said: bits(wide.got.said), columns: wide.got.columns, level: bits(step.got.level),
      seconds: [wide.seconds, step.seconds] }) })}\n`);
    refused += +(why !== 0);
    if (why) { console.log(`place ${p.i}: refused, code ${why}`); continue; }
    const r = partsOf(wide.got.said, step.got.level);
    console.log(`place ${p.i}, ${middles(p.at).toFixed(3)} angstrom: ${kj(r.limit)} at the limit, the step `
      + `${kj(r.step)}, ${kj(r.whole)} kJ/mol; ${wide.seconds.toFixed(0)} and ${step.seconds.toFixed(0)} s`);
  }
  process.exit(refused ? 1 : 0);
}

// ---- a lone N2 at eleven lengths, angstrom, by the pair's recipe: the cubes of the two wide spaces and the step
const LENGTHS = upTo(11, (k) => 1.0 + 0.02 * k);
// the numbers of a polynomial by least squares, and the polynomial's slope of an order at a place
const poly = (x, y, n) => Law.solve(upTo(n, (k) => upTo(n, (l) => x.reduce((s, v) => s + v ** (k + l), 0))),
  upTo(n, (k) => x.reduce((s, v, i) => s + v ** k * y[i], 0)));
const slope = (c, x, m) => c.reduce((s, v, k) => (k < m ? s : s + v * upTo(m, (i) => k - i)
  .reduce((p, w) => p * w, 1) * x ** (k - m)), 0);
export function restOf(lengths, energies) {
  const x = lengths.map((r) => (r - 1.1) / 0.1), c = poly(x, energies.map((e) => KJ * (e - energies[5])), 8);
  let at = 0;
  for (let k = 0; k < 50; k++) at -= slope(c, at, 1) / slope(c, at, 2);
  const [two, three] = [slope(c, at, 2) * 100, slope(c, at, 3) * 1000];
  // the lowest vibration's mean: x has the mean square hbar / (2 m w), and the third slope moves the middle by
  // -three / (2 two) of it
  const mass = Law.MASS / 4, square = Math.sqrt(Law.HBAR2 / (mass * two)) / 2;
  return { rest: 1.1 + 0.1 * at, mean: 1.1 + 0.1 * at - three / (2 * two) * square };
}
function aloneAt(run) {
  const [A, K] = [run.wide, run.step].map(load), modules = modulesOf(run);
  const own = run.out ?? join(run.dir, 'lone_1of1.jsonl'), rows = [];
  mkdirSync(dirname(own), { recursive: true });
  const done = kept(dirname(own), 'lone', modules);
  for (const length of LENGTHS) {
    const x = lone(length / BOHR), was = done.get(key(x));
    if (was) { rows.push(was); continue; }
    const [T, Q] = [2, 3].map((s) => wideAlone(A, s, x)), D = stepAlone(K, 1, x);
    if (T.why || Q.why || D.why) stop(`a lone N2 is refused, codes ${T.why}, ${Q.why}, ${D.why}`);
    const line = { part: 'lone', modules, length, x, why: 0, said: [...T.said, ...Q.said], level: D.level };
    appendFileSync(own, `${JSON.stringify({ ...line, said: bits(line.said), level: bits(line.level) })}\n`);
    rows.push(line);
  }
  const by = { second: ({ said }) => said[2] + said[3] + CUBE * (said[3] - said[1]),
    whole: ({ said, level }) => said[2] + said[3] + CUBE * (said[3] - said[1]) + level[3] - level[1] };
  for (const [name, f] of Object.entries(by)) {
    const { rest, mean } = restOf(rows.map((r) => r.length), rows.map(f));
    console.log(`S4a lone, by ${name === 'whole' ? 'the whole energy' : 'second order at its limit'}: it rests at `
      + `${rest.toFixed(4)} angstrom, and its lowest vibration's mean is ${mean.toFixed(4)}`
      + `${name === 'whole' ? `; FA5 1.100 within 0.003; the places have ${(LENGTH * BOHR).toFixed(4)}` : ''}`);
  }
}

// ---- what the lines say
export function standing(run) {
  const done = kept(run.dir, 'pairs', modulesOf(run)), all = everyPlace(run.places);
  return { all, got: all.flatMap((p) => { const l = done.get(key(p.at)); return l ? [l] : []; }) };
}
const middle = (v) => [...v].sort((a, b) => a - b)[v.length >> 1];
function read(run) {
  const { all, got } = standing(run), of = new Map(got.map((l) => [l.i, l]));
  console.log(`S4a read: ${got.length} of ${all.length} places stand; kJ/mol, and on trial behind each`);
  const cols = (...v) => console.log(v.map((s, k) => String(s).padStart(k ? 18 : 6)).join(''));
  cols('place', 'middles, angstrom', 'the cubes', 'the step', 'whole');
  for (const [i, , limit, more, step] of TRIAL) {
    const l = of.get(i);
    if (!l) continue;
    const r = partsOf(l.said, l.level), two = (a, b) => `${kj(a)} (${b.toFixed(3)})`;
    cols(i, middles(l.x).toFixed(3), two(r.limit, limit + more), two(r.step, step), kj(r.whole));
  }
  if (!got.length) return;
  const s = got.map((l) => l.seconds[0] + l.seconds[1]);
  console.log(`FA1, a place in both modules on one thread, four side by side: the median ${middle(s).toFixed(0)} s, `
    + `the most ${Math.max(...s).toFixed(0)}; foretold 140, bar 240`);
  if (of.has(302)) {
    console.log(`FA2, place 302 whole: ${wholeOf(of.get(302)).toFixed(3)} kJ/mol; foretold -1.09 within 0.03`);
  }
  const e = got.map(wholeOf);
  console.log(`the energies go from ${Math.min(...e).toFixed(3)} to ${Math.max(...e).toFixed(3)} kJ/mol; the step's `
    + `own share is ${rms(got.map((l) => KJ * partsOf(l.said, l.level).step)).toFixed(3)} rms`);
}

// ---- the law
export const TENTHS = 10;
export function rowsOf(lines) {
  return lines.map((l) => ({ i: l.i, a: Law.columns(Law.placed(l.x)), e: wholeOf(l), far: l.i >= FAR,
    apart: middles(l.x) })).filter((r) => r.e <= Law.MOST);
}
const said = (c, r) => r.a.reduce((s, v, k) => s + v * c[k], 0);
// the law on all places, and on nine tenths ten times: what each leaves on the places that it has not seen
export function heldOut(rows, ridge = Law.RIDGE) {
  const parts = upTo(TENTHS, (t) => Law.formed(rows.filter((_, k) => k % TENTHS !== t), ridge));
  return { parts, left: rows.map((r, k) => ({ ...r, off: said(parts[k % TENTHS], r) - r.e })) };
}
export function lawOf(run) {
  const { all, got } = standing(run);
  if (got.length !== all.length) stop(`${got.length} of ${all.length} places stand`);
  const rows = rowsOf(got);
  return { rows, over: all.length - rows.length, numbers: Law.formed(rows), ...heldOut(rows) };
}
const under = (e) => (r) => r.e < e && !r.far;
function law(run) {
  const { rows, over, numbers, left } = lawOf(run), own = rows.map((r) => said(numbers, r) - r.e);
  console.log(`S4a law: ${rows.length} places, ${over} past ${Law.MOST} kJ/mol left out, ${Law.MANY} numbers, the `
    + `ridge ${Law.RIDGE}`);
  const say = (name, v) => v.length && console.log(`  ${name.padEnd(34)}${String(v.length).padStart(5)}`
    + `${rms(v.map((r) => r.off)).toFixed(4).padStart(10)} kJ/mol rms held out`);
  console.log(`  under 2 kJ/mol, all places seen    ${rms(own.filter((_, k) => under(2)(rows[k]))).toFixed(4)} rms`);
  say('under 2 kJ/mol, A6, bar 0.02', left.filter(under(2)));
  say('under 0', left.filter(under(0)));
  say('2 to 40', left.filter((r) => !r.far && r.e >= 2));
  say('the far ones', left.filter((r) => r.far));
  const { e, x } = Law.least(numbers), deg = (v) => (v * 180 / Math.PI).toFixed(0);
  console.log(`FA4, the least of the law: ${e.toFixed(3)} kJ/mol at ${x[0].toFixed(3)} angstrom, the tilts `
    + `${deg(x[1])} and ${deg(x[2])} degrees, the turn ${deg(x[3])}; foretold -1.24 near 4.0 within 0.05`);
  const file = run.out ?? join(run.dir, 'law.json');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify({ what: 'the law of two N2, kJ/mol by r in angstrom: these numbers times the '
    + 'functions that they name, summed over the pairs of points, five a molecule: its atoms at the half length, two '
    + `at ${Law.OUT} of it, the middle; the powers damped at ${Law.DAMP} r; the charges are +1 a point and -2 on the `
    + 'middle', modules: [run.wide, run.step].map(digest), length: LENGTH * BOHR, ridge: Law.RIDGE,
  places: rows.length, numbers: Law.NAMES.map((n, k) => [n, numbers[k]]),
  least: { energy: e, at: x } }, null, 1)}\n`);
  console.log(`the law is in ${file}`);
}

// ---- the gas
export const HEAT = [273.15, 300, 373.15], TOLD = [-10.0, -4.3, 6.6];
function gas(run) {
  const { numbers, parts } = lawOf(run), show3 = (v, d = 2) => v.map((x) => x.toFixed(d).padStart(9)).join('');
  const whole = Law.virial(numbers, HEAT);
  console.log(`S4a gas, cm^3/mol at           ${show3(HEAT)} K`);
  console.log(`FA3, B by the law              ${show3(whole)}; foretold ${TOLD.join(', ')} within 0.4`);
  console.log(`  the nuclei classical         ${show3(Law.virial(numbers, HEAT, { quantum: 0 }))}`);
  console.log(`  the turns' part left out     ${show3(Law.virial(numbers, HEAT, { spin: 0 }))}`);
  console.log(`  16 places a tilt, 12 about   ${show3(Law.virial(numbers, HEAT, { tilts: 16, about: 12 }))}`);
  const moved = parts.map((c) => Law.virial(c, HEAT).map((v, k) => v - whole[k]));
  console.log(`A6, a tenth left out moves it by at the most ${show3(HEAT.map((_, k) => Math.max(...moved.map((m) =>
    Math.abs(m[k])))), 3)}; bar 0.3`);
}

// ---- the demo
function show(run) {
  const at = crossed(3.5), sides = sidesOf(at);
  const wide = timed(() => widePair(load(run.wide), sides)), step = timed(() => stepPair(load(run.step), sides));
  if (wide.got.why || step.got.why) stop(`refused, codes ${wide.got.why}, ${step.got.why}`);
  const r = partsOf(wide.got.said, step.got.level), line = (name, v) => console.log(`  ${name.padEnd(58)}${kj(v)
    .padStart(9)}`);
  console.log(`two N2 crossed, their middles ${middles(at).toFixed(2)} angstrom apart, solved in `
    + `${(wide.seconds + step.seconds).toFixed(0)} s; kJ/mol, each molecule alone in the pair's functions`);
  line('the field, aug-cc-pVQZ, 320 functions', r.Q.field);
  line('second order, aug-cc-pVTZ, 184 functions', r.T.correlation);
  line('second order, aug-cc-pVQZ', r.Q.correlation);
  line('what the cubes carry on', r.carried);
  line('the limit by second order', r.limit);
  line('CCSD past second order, aug-cc-pVDZ, 92 functions', r.D.ccsd);
  line('the triples', r.D.triples);
  line('whole', r.whole);
}

async function main(args) {
  const option = (name, other) => { const k = args.indexOf(name); return k < 0 ? other : args.splice(k, 2)[1]; };
  const path = (v) => v && resolve(v), places = path(option('--places', null));
  const run = { places: places ? [places] : PLACES, out: path(option('--out', null)),
    dir: resolve(option('--runs', RUNS)), wide: resolve(option('--wide', KERNELS.wide)),
    step: resolve(option('--step', KERNELS.step)), most: +option('--most', Infinity) };
  const [verb, share = '1/1'] = args, part = share.match(/^(\d+)\/(\d+)$/)?.slice(1).map(Number) ?? [];
  if (!(part[0] >= 1 && part[0] <= part[1])) stop(`"${share}" is no slice a/b`);
  const verbs = { pairs: () => pairs(part, run), lone: () => aloneAt(run), read: () => read(run), law: () => law(run),
    gas: () => gas(run), show: () => show(run) };
  if (!verbs[verb]) stop(`one of ${Object.keys(verbs).join(', ')}`);
  return verbs[verb]();
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await main(process.argv.slice(2));
