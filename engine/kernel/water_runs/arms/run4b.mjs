// The runs of the wider space (briefs/WIDE.md, B9): the molecule; the pairs of map5y.json and the triples of
// map5z.json laid at the molecule's own shape and solved; and the map that the next law reads.
// usage: node run4b.mjs molecule      the shape, dipole, bending and second moments, by e_bent from (1.5, 1.0)
//        node run4b.mjs gain i/n      the 65 pairs of the engine's record, each water in the pair's functions as well
//        node run4b.mjs pairs i/n     every pair of map5y.json; one that `gain` has solved is not solved again
//        node run4b.mjs thirds i/n    every triple of map5z.json, by CCSD
//        node run4b.mjs join          map4b.json from what the parts have solved
//   i/n is slice i of n, from 1; a slice is one process, and 1/1 stands where none is named.
//   --kernel path    another build of the module, kernel_s4b.wasm beside this file where none is named
//   --out dir        the folder of the solves, s4b_runs beside this file where none is named
//   --triples path   the triples' map, map5z.json beside this file where none is named
//   --most m         a slice ends after m solves
//   --map path       where `join` writes, map4b.json beside this file where none is named
//   --short          `join` writes the map with solves missing, and it says how many; without it nothing is written
// The parts begin with `molecule`, whose shape they take. A water keeps its oxygen, its bisector and its plane.
// `thirds` begins with every second triple of a liquid whose middle distance between oxygens is under 3.5 angstrom,
// the two liquids of the map side by side, and goes on with the rest in the map's order.
//
// A slice appends a line a solve to <out>/<part>_<i>of<n>.jsonl. At its start it reads every file of its part, so a
// slice that stopped goes on, under the same n or another. A line of another module or of another shape is passed
// over, and a refused solve is tried again. A line is a JSON object:
//   { "part", "i", "at", "module", "arm", "why", "functions", "steps", "level", "seconds" }
//   i is the row's place in its map, from 0. at is the first 16 digits of the sha-256 of the row's coordinates as
//   JSON, and a line stands for them: a map that has grown or changed its order keeps its solves. module is the first
//   16 digits of the module's sha-256. arm is (x, z) of an arm's end from the oxygen. why is 0, or the code of a
//   refusal, and then the line ends there. steps are the mean field's and the amplitudes' of the last solve. level
//   holds b_level(j, k), a row a solve j, k the mean field, second order, CCSD, CCSD(T). seconds are a processor's.
//   arm and level are f64 by their bits, "0x" and 16 digits.
//   The molecule's line has slope, response, charge and the density's dipole as well.
//
// map4b.json, a row a line; a decimal is the shortest that gives the f64 back:
//   { "what", "module",
//     "molecule": { "arm": [x, z], "level": [4], "response": [7], "charge" },       bohr, hartree, e bohr, bohr^3, e
//     "pairs":  [ [k, de, x 18] ],      k as map5y.json has it, E - E_A - E_B by CCSD(T) in hartree, O H H O H H
//     "thirds": [ [third, k, x 27] ],   by CCSD in hartree, k as map5z.json has it
//     "pairs_by":  [ [i, mean field, second order, CCSD, CCSD(T)] ],       E - E_A - E_B by each, hartree
//     "gain":      [ [i, mean field, second order, CCSD, CCSD(T)] ],       what the two gain, hartree
//     "thirds_by": [ [i, mean field, second order, CCSD] ] }               the third by each, hartree
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const me = fileURLToPath(import.meta.url), here = dirname(me);
export const KJ = 2625.49964, BOHR = 0.529177210903, DEBYE = 2.541746473; // kJ/mol a hartree; angstrom; D an e bohr

// ---- numbers and the module
const cell = new DataView(new ArrayBuffer(8));
export const bits = (x) => {
  if (Array.isArray(x)) return x.map(bits);
  cell.setFloat64(0, x);
  return `0x${cell.getBigUint64(0).toString(16).padStart(16, '0')}`;
};
export const f64 = (h) => {
  if (Array.isArray(h)) return h.map(f64);
  cell.setBigUint64(0, BigInt(h));
  return cell.getFloat64(0);
};
export const upTo = (n, f) => Array.from({ length: n }, (_, k) => f(k));
export const load = (path) => new WebAssembly.Instance(new WebAssembly.Module(readFileSync(path)), {}).exports;
export const digest = (path) => createHash('sha256').update(readFileSync(path)).digest('hex');
// the seconds that this process has had of a processor
export const used = () => Object.values(process.cpuUsage()).reduce((s, v) => s + v, 0) / 1e6;

// ---- molecules: a nucleus is Z, A, x, y, z in bohr, a molecule a list of them
export const O = [8, 16], H = [1, 1];
export const nuclei = (places) => places.map((r, i) => [...(i % 3 ? H : O), ...r]);
// eighteen or twenty-seven coordinates as waters of three places
const threes = (list) => upTo(list.length / 3, (i) => list.slice(3 * i, 3 * i + 3));
export const waters = (list) => upTo(list.length / 9, (s) => threes(list.slice(9 * s, 9 * s + 9)));
// a water of three places, its oxygen, its bisector and its plane kept, its arms ending at (+-x, z) in that frame
export function laid([o, h, g], [x, z]) {
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const unit = (a) => { const s = 1 / Math.sqrt(dot(a, a)); return a.map((v) => v * s); };
  const [u, v] = [h, g].map((r) => unit(r.map((c, k) => c - o[k])));
  const along = unit(u.map((c, k) => c + v[k])), slant = u.map((c, k) => c - v[k]), s = dot(slant, along);
  const across = unit(slant.map((c, k) => c - s * along[k]));
  return [o, ...[x, -x].map((w) => o.map((c, k) => c + (w * across[k] + z * along[k])))];
}
// the nuclei of each side on a tier, 'e', 'p' or 't', from its init; a refused nucleus stops the program
export function lay(X, tier, sides) {
  X[`${tier}_init`]();
  sides.forEach((m, side) => m.forEach((a) => {
    const got = tier === 'e' ? X.e_atom(...a) : X[`${tier}_atom`](side, ...a);
    if (got < 0) throw new Error(`${tier}_atom refused, code ${X[`${tier}_why`]()}`);
  }));
}
export const levels = (X, solves) => upTo(solves, (j) => upTo(4, (k) => X.b_level(j, k)));

// ---- what a list of levels says: the pair, what its two gain in each other's functions, the third, by each method
export const pairBy = (l) => upTo(4, (k) => l[2][k] - l[0][k] - l[1][k]);
export const gainBy = (l) => upTo(4, (k) => (l[0][k] - l[3][k]) + (l[1][k] - l[4][k]));
export const thirdBy = (l) => upTo(3, (k) => l[6][k] - l[3][k] - l[4][k] - l[5][k] + l[0][k] + l[1][k] + l[2][k]);

// ---- the parts
const stop = (why) => { console.log(`S4b runs: ${why}`); process.exit(1); };
const file = (path) => JSON.parse(readFileSync(path, 'utf8'));
const PARTS = {
  gain: { tier: 'p', depth: 4, solves: 5, from: 2 },
  pairs: { tier: 'p', depth: 3, solves: 3, from: 2 },
  thirds: { tier: 't', depth: 0, solves: 7, from: 2 },
};
// every line that the files of a part hold, those cut short left out
function lines(dir, part) {
  if (!existsSync(dir)) return [];
  const names = readdirSync(dir).filter((f) => f.endsWith('.jsonl') && f.startsWith(`${part}_`));
  return names.flatMap((f) => readFileSync(join(dir, f), 'utf8').split('\n').flatMap((l) => {
    try { return l ? [JSON.parse(l)] : []; } catch { return []; }
  }));
}
// the solves that stand for this module at this shape, by the row's coordinates
const standing = (dir, part, module, arm) => new Map(lines(dir, part)
  .filter((l) => l.why === 0 && l.module === module && (!arm || l.arm.join() === arm.join())).map((l) => [l.at, l]));
const place = (row) => createHash('sha256').update(JSON.stringify(row.slice(2))).digest('hex').slice(0, 16);
// the triples in the order they are solved: rows of [third, source, x 27], the sources 0 and 3 liquids
function ordered(list) {
  const apart = (row, a, b) => BOHR * Math.hypot(...upTo(3, (c) => row[a + c] - row[b + c]));
  const middle = ({ row }) => [apart(row, 2, 11), apart(row, 2, 20), apart(row, 11, 20)].sort((a, b) => a - b)[1];
  const near = [0, 3].flatMap((k) => list.filter((t) => t.row[1] === k && middle(t) < 3.5)
    .map((t, n, all) => ({ t, far: n / all.length }))).sort((a, b) => a.far - b.far);
  const first = near.filter((_, n) => n % 2 === 0).map(({ t }) => t), has = new Set(first);
  return [...first, ...list.filter((t) => !has.has(t))];
}

function main(args) {
  const option = (name, other) => {
    const k = args.indexOf(name);
    return k < 0 ? other : args.splice(k, 2)[1];
  };
  const flag = (name) => { const k = args.indexOf(name); return k >= 0 && args.splice(k, 1).length > 0; };
  const wasm = option('--kernel', join(here, 'kernel_s4b.wasm')), dir = option('--out', join(here, 's4b_runs'));
  const triples = option('--triples', join(here, 'map5z.json')), most = +option('--most', Infinity);
  const to = option('--map', join(here, 'map4b.json')), short = flag('--short');
  const [part, slice = '1/1'] = args, [, one, of] = slice.match(/^(\d+)\/(\d+)$/)?.map(Number) ?? [];
  if (!(part in PARTS) && part !== 'molecule' && part !== 'join') stop('one of molecule, gain, pairs, thirds, join');
  if (!(one >= 1 && one <= of)) stop(`"${slice}" is no slice i/n`);
  const whole = digest(wasm), module = whole.slice(0, 16);
  const list = (name) => (name === 'thirds' ? file(triples).rows : file(join(here, 'map5y.json')).pairs)
    .map((row, i) => ({ i, at: place(row), row })).filter(({ row }) => name !== 'gain' || row[0] === 0);
  const molecule = () => standing(dir, 'molecule', module).get('molecule');
  if (part === 'join') return joined({ dir, module, whole, molecule: molecule(), list, to, short });

  mkdirSync(dir, { recursive: true });
  const own = join(dir, `${part}_${one}of${of}.jsonl`);
  if (existsSync(own) && !readFileSync(own, 'utf8').endsWith('\n')) appendFileSync(own, '\n');
  const write = (line) => appendFileSync(own, `${JSON.stringify(line)}\n`);
  const X = load(wasm);
  X.b_basis(1);
  if (part === 'molecule') {
    if (molecule()) return console.log(`S4b molecule: it stands in ${dir}`);
    const from = used();
    X.e_init();
    if (X.e_bent(...O, ...H, 1.5, 1.0) !== 1) stop(`e_bent refused, code ${X.e_why()}`);
    const arm = [X.e_arm_x(), X.e_arm_z()], level = levels(X, 1), response = upTo(7, (k) => X.b_response(k));
    write({ part, i: 0, at: part, module, arm: bits(arm), why: 0, functions: X.e_orbitals(),
      steps: [X.b_steps(0), X.b_steps(1)], level: bits(level), slope: bits([X.e_slope(0), X.e_slope(1)]),
      response: bits(response), charge: bits(X.e_charge()), dipole: bits(upTo(3, (k) => X.e_dipole(k))),
      solves: X.e_solves(), seconds: +(used() - from).toFixed(2) });
    return console.log(`S4b molecule: ${shape(arm)}, ${X.e_solves()} solves, ${(used() - from).toFixed(1)} s of a `
      + 'processor');
  }
  const stands = molecule() ?? stop(`no line of the molecule by ${wasm} in ${dir}: run the molecule first`);
  const arm = f64(stands.arm), { tier, depth, solves, from } = PARTS[part];
  const done = new Set(standing(dir, part, module, stands.arm).keys());
  if (part === 'pairs') for (const at of standing(dir, 'gain', module, stands.arm).keys()) done.add(at);
  const all = part === 'thirds' ? ordered(list(part)) : list(part), mine = all.filter((_, k) => k % of === one - 1);
  const todo = mine.filter(({ at }) => !done.has(at));
  console.log(`S4b ${part} ${one}/${of}: ${todo.length} of ${mine.length} to solve, at ${shape(arm)}`);
  let refused = 0;
  for (const { i, at, row } of todo.slice(0, most)) {
    const start = used(), head = { part, i, at, module, arm: stands.arm };
    lay(X, tier, waters(row.slice(from)).map((w) => nuclei(laid(w, arm))));
    if (X[`${tier}_solve`](...(tier === 'p' ? [depth] : [])) !== 1) {
      refused++;
      write({ ...head, why: X[`${tier}_why`]() });
      console.log(`${part} ${i}: refused, code ${X[`${tier}_why`]()}`);
      continue;
    }
    const level = levels(X, solves), seconds = used() - start;
    write({ ...head, why: 0, functions: X.e_orbitals(), steps: [X.b_steps(0), X.b_steps(1)], level: bits(level),
      seconds: +seconds.toFixed(2) });
    const said = tier === 't' ? `the third ${(KJ * thirdBy(level)[2]).toFixed(4)} kJ/mol, `
      + `${(KJ * row[0]).toFixed(4)} in STO-3G` : `the pair ${(KJ * pairBy(level)[3]).toFixed(3)} kJ/mol, `
      + `${(KJ * row[1]).toFixed(3)} in STO-3G${depth > 3 ? `, the gain ${(KJ * gainBy(level)[3]).toFixed(3)}` : ''}`;
    console.log(`${part} ${i}: ${said}; ${seconds.toFixed(1)} s`);
  }
  console.log(`S4b ${part} ${one}/${of}: ${Math.min(todo.length, most) - refused} solved, ${refused} refused`);
  return process.exit(refused ? 1 : 0);
}
export const shape = ([x, z]) => `${Math.hypot(x, z).toFixed(6)} bohr, `
  + `${(Math.atan2(x, z) * 360 / Math.PI).toFixed(4)} degrees`;

// the map of what stands
function joined({ dir, module, whole, molecule, list, to, short }) {
  if (!molecule) stop(`no line of the molecule by this module in ${dir}`);
  const arm = f64(molecule.arm), [gain, own, thirds] = ['gain', 'pairs', 'thirds']
    .map((part) => standing(dir, part, module, molecule.arm));
  const pairs = new Map([...gain, ...own]), missing = {};
  const rows = (name, has) => {
    const all = list(name), got = all.filter(({ at }) => has.has(at));
    missing[name] = all.length - got.length;
    return got.map(({ i, at, row }) => {
      const x = waters(row.slice(2)).flatMap((w) => laid(w, arm)).flat();
      return { i, row, level: f64(has.get(at).level), x };
    });
  };
  const [P, G, T] = [rows('pairs', pairs), rows('gain', gain), rows('thirds', thirds)];
  const lacks = Object.entries(missing).filter(([, n]) => n).map(([name, n]) => `${n} of the ${name}`).join(', ');
  if (lacks && !short) stop(`missing ${lacks}; --short writes what stands`);
  const said = [`"what":"water in aug-cc-pVDZ solved by the kernel, each oxygen's 1s frozen: the molecule and the `
    + `pairs by CCSD(T), the thirds by CCSD"`, `"module":"${whole}"`, `"missing":${JSON.stringify(missing)}`,
  `"molecule":${JSON.stringify({ arm, level: f64(molecule.level)[0], response: f64(molecule.response),
    charge: f64(molecule.charge) })}`,
  ...[['pairs', P.map(({ row, level, x }) => [row[0], pairBy(level)[3], ...x])],
    ['thirds', T.map(({ row, level, x }) => [thirdBy(level)[2], row[1], ...x])],
    ['pairs_by', P.map(({ i, level }) => [i, ...pairBy(level)])],
    ['gain', G.map(({ i, level }) => [i, ...gainBy(level)])],
    ['thirds_by', T.map(({ i, level }) => [i, ...thirdBy(level)])]]
    .map(([name, r]) => `"${name}":[\n${r.map((v) => JSON.stringify(v)).join(',\n')}\n]`)];
  writeFileSync(to, `{${said.join(',\n')}}\n`);
  // what the solves say of each other: a water alone is the molecule wherever it stands
  const rms = (v) => (v.length ? Math.sqrt(v.reduce((s, x) => s + x * x, 0) / v.length) : 0);
  const far = (list3, methods) => Math.max(0, ...list3.flatMap(({ level }) => upTo(methods.many, (j) => Math.abs(
    level[j][methods.k] - f64(molecule.level)[0][methods.k]))));
  const kj = (v) => `${(KJ * v).toFixed(3)} kJ/mol`;
  console.log(`S4b map: ${P.length} pairs, ${G.length} with their gain, ${T.length} thirds, at ${shape(arm)}`);
  console.log(`  a water alone is off the molecule by ${far(P, { many: 2, k: 3 }).toExponential(1)} hartree in the `
    + `pairs and ${far(T, { many: 3, k: 2 }).toExponential(1)} in the thirds, at the most`);
  console.log(`  from STO-3G the pairs move by ${kj(rms(P.map(({ row, level }) => pairBy(level)[3] - row[1])))} rms, `
    + `the thirds by ${kj(rms(T.map(({ row, level }) => thirdBy(level)[2] - row[0])))}`);
  console.log(`  the gain in each other's functions is ${kj(rms(G.map(({ level }) => gainBy(level)[3])))} rms, `
    + `${kj(Math.max(0, ...G.map(({ level }) => gainBy(level)[3])))} at the most`);
  console.log(`  wrote ${to}${lacks ? `, without ${lacks}` : ''}`);
}

if (process.argv[1] === me) main(process.argv.slice(2));
