// The runs of the space's limit (briefs/LIMIT.md, B6), and a library for a host that grows a map.
// usage: node run4l.mjs pairs a/b      the limit of every pair of a map whose oxygens stand under 14 bohr apart
//        node run4l.mjs thirds a/b     the third of every three of a map, its seven parts in the three's functions
//        node run4l.mjs rows           limit4l.json from what the runs keep
//        node run4l.mjs lay            the map with the shifts laid in it, for grow5j.mjs --map and map5j.mjs --lay
//        node run4l.mjs read           FL3 and FL5: the shifts and the cube ways' gap by shell
//   a/b is slice a of b, from 1; a slice is one process, and 1/1 stands where none is named.
//   --map FILE       the map whose rows are solved, laid and read, map5j.json beside this file where none is named
//   --places FILE    places in the map's stead: {"pairs": [[x 18], ...], "thirds": [[x 27], ...]}, bohr, O H H a
//                    water; `pairs` solves them all, past 14 bohr as well
//   --out FILE       where `rows` writes, limit4l.json beside this file where none is named; `lay` asks for it
//   --short          `rows` and `lay` write with solves missing, and say how many; without it nothing is written
//   --runs DIR       the folder of the lines, s4l_runs beside this file where none is named
//   --kernel FILE    another build of the module, kernel_s4l.wasm beside this file where none is named
//   --most m         a slice ends after m solves
//
// A slice appends a line a place to <runs>/<pairs or thirds>_<a>of<b>.jsonl the moment it is solved. At its start it
// reads every file of its part, so a slice that stopped goes on where it stood, under the same b or another. A line
// is a JSON object: { "part", "module", "x", "why", "said", "columns", "seconds" }. x are the coordinates, and the
// line stands for them: a map that has grown or changed its order keeps its solves. module is the first 16 digits of
// the module's sha-256, and a line of another module is passed over. why is 0, or the code of a refusal, and then
// the line ends there; a refused place is tried again. said are l_part's numbers in hartree, f64 by their bits.
// columns are l_squares(0) and (1), the columns kept and the members looked at. seconds are a processor's.
//
// limit4l.json is {"pairs": [[hartree, x 18], ...], "thirds": [[hartree, x 27], ...]}, as map5j.mjs --limit reads it:
// it finds a row by its coordinates, and a row that no line names has 0.0. A pair past 14 bohr has no line. A pair's
// number is l_part(0), the limit less the pair as solved, both by second order. A third's is l_part(0) less the third
// that its row holds, the mean field's and what CCSD adds where the row has it.
//
// `lay` is the way into the joined law. Its first fit reads the mean field's word and the limit's on every row, and
// its second lays what CCSD adds, read from the flagged rows, over all of them. A third's shift holds the correlation
// already, so by map5j.mjs --limit the law has it twice. `lay` makes a solved third whole in its first two words: the
// limit's part is l_part(0) less the mean field's third, CCSD's word is 0.0 and its flag is 0. A pair's part is its
// shift, and one past 14 bohr keeps 0.0. After a round of grow5j.mjs the new rows are solved here, and laid again.
//
// The library: const { module, pair, third } = open(path).
//   pair(x 18) gives { why, hartree, kj, columns, seconds }. hartree and kj are the same parts in two units:
//     { shift, limit, cubes: { solved, both }, narrow, wide }, narrow and wide each { solved: { field, correlation },
//     both: { field, correlation } }: aug-cc-pVDZ and aug-cc-pVTZ, as solved and in the functions of both.
//   third(x 27) gives the same with { third, field, correlation }.
//   A refused place gives { why, seconds } with the code of the refusal.
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readMaps, writeMaps } from './scripts5j.mjs';
import { BOUND, KJ, REACH, RUNS, bits, digest, here, kept, key, load, mean, middle, most, named, oxygens, rms,
  solved, used, whole } from './scripts4l.mjs';

const me = fileURLToPath(import.meta.url);
export const KERNEL = join(here, 'kernel_s4l.wasm');
const inKJ = (v) => (typeof v === 'number' ? KJ * v
  : Object.fromEntries(Object.entries(v).map(([k, w]) => [k, inKJ(w)])));

// ---- the library
export function open(path = KERNEL) {
  const X = load(path), module = digest(path).slice(0, 16);
  const place = (kind, x) => {
    const from = used(), got = solved(X, kind, x), seconds = used() - from;
    if (got.why) return { why: got.why, seconds };
    const hartree = named(kind, got.said);
    return { ...got, hartree, kj: inKJ(hartree), seconds };
  };
  return { X, module, pair: (x) => place('pair', x), third: (x) => place('third', x) };
}

// ---- the places of a map: x, and what the row holds as solved, hartree; a third's by the mean field beside it
const file = (path) => JSON.parse(readFileSync(path, 'utf8'));
function placesOf({ map, places }) {
  if (places) {
    const j = file(places);
    return { pairs: (j.pairs ?? []).map((x) => ({ x })), thirds: (j.thirds ?? []).map((x) => ({ x })) };
  }
  const j = file(map);
  return { pairs: j.pairs.map(([, held, , , ...x]) => ({ x, held })).filter(({ x }) => oxygens(x) < REACH),
    thirds: j.thirds.map(([, field, more, , , flag, ...x]) => ({ x, held: field + more, field, flag })) };
}

// ---- a slice
const stop = (why) => { console.log(`S4l runs: ${why}`); process.exit(1); };
const f3 = (v) => v.toFixed(3);
function slice(part, [one, of], run) {
  const kind = part.slice(0, -1), K = open(run.kernel), all = placesOf(run)[part];
  const mine = all.filter((_, i) => i % of === one - 1), done = kept(run.dir, part, K.module);
  const todo = mine.filter(({ x }) => !done.has(key(x)));
  mkdirSync(run.dir, { recursive: true });
  const own = join(run.dir, `${part}_${one}of${of}.jsonl`);
  if (existsSync(own) && !readFileSync(own, 'utf8').endsWith('\n')) appendFileSync(own, '\n');
  console.log(`S4l ${part} ${one}/${of}: ${todo.length} of ${mine.length} to solve`);
  let refused = 0;
  todo.slice(0, run.most).forEach(({ x }, i) => {
    const { why, said, columns, kj, seconds } = K[kind](x);
    const line = { part, module: K.module, x, why, ...(why ? {} : { said: bits(said), columns,
      seconds: +seconds.toFixed(2) }) };
    appendFileSync(own, `${JSON.stringify(line)}\n`);
    refused += +(why !== 0);
    const told = why ? `refused, code ${why}` : kind === 'pair'
      ? `${f3(oxygens(x))} angstrom, ${f3(whole(kj.narrow.solved))} as solved, ${f3(kj.limit)} at the limit, the `
        + `shift ${f3(kj.shift)}, the cube ways ${f3(kj.cubes.solved)} and ${f3(kj.cubes.both)}`
      : `${f3(middle(x))} angstrom, the third ${kj.third.toFixed(4)}, the field's ${kj.field.toFixed(4)}`;
    console.log(`${part} ${i + 1} of ${todo.length}: ${told} kJ/mol; ${seconds.toFixed(1)} s`);
  });
  console.log(`S4l ${part} ${one}/${of}: ${Math.min(todo.length, run.most) - refused} solved, ${refused} refused`);
  process.exit(refused ? 1 : 0);
}

// ---- what stands: each place of the map with its line
function standing(run) {
  const module = digest(run.kernel).slice(0, 16), places = placesOf(run);
  return Object.fromEntries(['pairs', 'thirds'].map((part) => {
    const has = kept(run.dir, part, module), kind = part.slice(0, -1);
    const got = places[part].filter(({ x }) => has.has(key(x)))
      .map((p) => ({ ...p, part: named(kind, has.get(key(p.x)).said) }));
    return [part, { all: places[part].length, got }];
  }));
}
const shiftOf = (p) => p.part.shift ?? p.part.third - p.held;
// what stands of a map, and in words what lacks
function whatStands(run) {
  if (run.places) stop('`rows` and `lay` read a map: a place alone holds no third to take off');
  const st = standing(run), parts = ['pairs', 'thirds'];
  const lacks = parts.filter((w) => st[w].got.length < st[w].all)
    .map((w) => `${st[w].all - st[w].got.length} of ${st[w].all} ${w}`).join(' and ');
  if (lacks && !run.short) stop(`missing ${lacks}; --short writes what stands`);
  return { st, parts, lacks };
}
function rows(run) {
  const { st, parts, lacks } = whatStands(run);
  const list = (w) => st[w].got.map((p) => JSON.stringify([shiftOf(p), ...p.x])).join(',\n');
  const said = parts.map((w) => `"${w}":[\n${list(w)}\n]`);
  const out = run.out ?? join(here, 'limit4l.json');
  writeFileSync(out, `{"what":"what the space's limit adds to a row of the map, hartree, then its coordinates in `
    + `bohr, O H H a water","module":"${digest(run.kernel)}",\n${said.join(',\n')}}\n`);
  console.log(`S4l rows: ${st.pairs.got.length} pairs and ${st.thirds.got.length} thirds are in ${out}`
    + `${lacks ? `, without ${lacks}` : ''}`);
}
function lay(run) {
  if (!run.out) stop('`lay` asks for --out, the file of the map that it writes');
  const { st, lacks } = whatStands(run), map = readMaps(run.map);
  const by = Object.fromEntries(['pairs', 'thirds'].map((w) => [w, new Map(st[w].got
    .map((p) => [key(p.x), p.part]))]));
  for (const p of map.pairs) p.limit = by.pairs.get(key(p.c))?.shift ?? 0.0;
  for (const p of map.thirds) {
    const part = by.thirds.get(key(p.c));
    if (part) Object.assign(p, { limit: part.third - p.mean, more: 0.0, flag: 0 });
  }
  map.by = `${map.by}; the limit by kernel_s4l.wasm, sha-256 ${digest(run.kernel).slice(0, 16)}`;
  writeMaps(run.out, map);
  console.log(`S4l lay: ${by.pairs.size} of ${map.pairs.length} pairs and ${by.thirds.size} of ${map.thirds.length} `
    + `thirds hold their limit in ${run.out}${lacks ? `, without ${lacks}` : ''}`);
}

// ---- FL3 and FL5, in kJ/mol
const cell = (v) => (typeof v === 'number' ? (Number.isInteger(v) ? `${v}` : f3(v)) : v).padStart(13);
const line = (name, ...v) => console.log(`${name.padEnd(24)}${v.map(cell).join('')}`);
const shells = (ends) => ends.slice(1).map((to, i) => ({ from: ends[i], to,
  name: `${ends[i] ? `${ends[i]} to ` : 'under '}${to} angstrom` }));
function read(run) {
  const { pairs, thirds } = standing(run);
  console.log(`S4l pairs: ${pairs.got.length} of ${pairs.all}, by second order, kJ/mol; bound is ${BOUND} and under `
    + 'at the limit');
  const P = pairs.got.map(({ x, part }) => ({ R: oxygens(x), limit: KJ * part.limit, shift: KJ * part.shift,
    half: KJ * (part.cubes.solved - part.cubes.both) / 2,
    narrow: KJ * (whole(part.narrow.solved) - whole(part.narrow.both)) / 2 }));
  const told = (name, v) => v.length && line(name, v.length, mean(v.map((p) => p.shift)), rms(v.map((p) => p.shift)),
    rms(v.map((p) => p.half)), most(v.map((p) => p.half)), rms(v.map((p) => p.narrow)));
  line('', 'pairs', 'shift', 'its rms', 'half gap', 'its most', 'the same by');
  line('', '', 'mean', '', 'cube, rms', '', 'aug-cc-pVDZ');
  const S = shells([0, 2.75, 3.1, 3.6, 4.5, 6.0, 7.41]), bound = P.filter((p) => p.limit <= BOUND);
  told('bound, all', bound);
  for (const { from, to, name } of S) told(`  ${name}`, bound.filter((p) => p.R >= from && p.R < to));
  told('the others', P.filter((p) => p.limit > BOUND));
  for (const { from, to, name } of S) {
    told(`  ${name}`, P.filter((p) => p.limit > BOUND && p.R >= from && p.R < to));
  }
  if (bound.length) {
    const shift = mean(bound.map((p) => p.shift)), half = most(bound.map((p) => p.half));
    // a bar is read on the whole map alone
    const verdict = pairs.got.length < pairs.all ? `on ${pairs.got.length} of ${pairs.all}`
      : Math.abs(shift - 0.58) < 0.10 && half <= 1.1 ? 'in its bars' : 'OUT OF ITS BARS';
    console.log(`FL3 ${verdict}: the shift `
      + `${f3(shift)}, foretold 0.58, bar 0.10; half the cube ways' gap ${f3(rms(bound.map((p) => p.half)))} rms and `
      + `${f3(half)} at the most, bar 1.1`);
  }
  // a third's shift is off what its row holds; the field's is off the row's mean field
  const T = thirds.got.filter((t) => t.held !== undefined).map((t) => ({ side: middle(t.x), flag: t.flag,
    shift: KJ * shiftOf(t), field: KJ * (t.part.field - t.field) }));
  console.log(`S4l thirds: ${thirds.got.length} of ${thirds.all}, less what each row holds, kJ/mol`);
  line('the middle side', 'thirds', 'mean', 'rms', 'field, mean', 'field, rms', 'trial, rms');
  const TRIAL = [0.106, 0.077, 0.031];
  shells([0, 3.2, 3.6, 6.6]).forEach(({ from, to, name }, i) => {
    for (const [what, flag] of [['', 1], [', no CCSD', 0]]) {
      const v = T.filter((t) => t.side >= from && t.side < to && t.flag === flag);
      if (!v.length) continue;
      const r = rms(v.map((t) => t.shift));
      line(name.replace(' angstrom', what || ' angstrom'), v.length, mean(v.map((t) => t.shift)), r,
        mean(v.map((t) => t.field)), rms(v.map((t) => t.field)), TRIAL[i]);
      if (r > 2 * TRIAL[i] && thirds.got.length === thirds.all) {
        console.log(`FL5 OUT OF ITS BAR: ${name}${what}, ${f3(r)} rms, bar twice ${TRIAL[i]}`);
      }
    }
  });
}

function main(args) {
  const option = (name, other) => { const k = args.indexOf(name); return k < 0 ? other : args.splice(k, 2)[1]; };
  const flag = (name) => { const k = args.indexOf(name); return k >= 0 && args.splice(k, 1).length > 0; };
  const places = option('--places', null), run = { map: resolve(option('--map', join(here, 'map5j.json'))),
    places: places && resolve(places), out: option('--out', null),
    dir: resolve(option('--runs', RUNS)), kernel: resolve(option('--kernel', KERNEL)),
    most: +option('--most', Infinity), short: flag('--short') };
  const [verb, cut = '1/1'] = args, part = cut.match(/^(\d+)\/(\d+)$/)?.slice(1).map(Number) ?? [];
  if (!existsSync(run.kernel)) stop(`${run.kernel} is absent: --kernel names the module`);
  if (verb === 'rows') return rows(run);
  if (verb === 'lay') return lay(run);
  if (verb === 'read') return read(run);
  if (verb !== 'pairs' && verb !== 'thirds') stop('one of pairs, thirds, rows, lay, read');
  if (!(part[0] >= 1 && part[0] <= part[1])) stop(`"${cut}" is no slice a/b`);
  return slice(verb, part, run);
}
if (process.argv[1] === me) main(process.argv.slice(2));
