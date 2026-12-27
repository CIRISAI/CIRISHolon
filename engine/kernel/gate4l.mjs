// The gate of the space's limit (briefs/LIMIT.md, part 5, L1 to L5, and part 6's FL1 and FL4).
// usage: node gate4l.mjs [kernel_s4l.wasm] [--no-cost] [--no-older] [--small] [--part a/b] [--only word]
//          [--workers n] [--runs dir] [--parts]
//   The module is the first argument that is no flag. --no-cost leaves the times out. --no-older leaves out what is
//   held to kernel_s4b.wasm, which stands beside this file: L2 whole and L5's six thirds. --small is the planted
//   faults' run: without the times and the three longest scripts, one scene where the gate has several. --part a/b
//   runs part a of b of the work, from 1, so that several processes share it; a test's line stands for its share.
//   --only runs the parts whose name holds a word. --workers is how many processes stand side by side, 3 where none
//   is named. --runs is the folder of run4l.mjs's lines, s4l_runs where none is named. --parts prints the seconds of
//   each.
// L0 is the referee's own test (cargo test --release -p holon-kernel-ref --test kernel4l_ref).
// L1 holds the module to the pins (PINS4L_SHAPE.md), to B2's words on a refused call, and to the regime. L2 holds it
// to kernel_s4b.wasm on S4b's own scenes. L3 solves pairs whose answers are known. L4 reads every pair that run4l.mjs
// has kept, holds the two ways of each together in this file's arithmetic, and solves two of them again; where none
// is kept, it solves the bond and says so. L5 solves threes whose thirds are known. The parts run in processes of
// their own; a trap or a dead process is its part's red, and the rest still run. wasm-tools stands on the path.
import { existsSync, readFileSync } from 'node:fs';
import { fork, spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BOND, BOUND, EMPTY, FIELDS, KJ, RING, RUNS, bits, cleared, digest, energies, f64, hex, here, kept, lay,
  levels, load, mean, middle, most, named, nuclei, oxygens, pairBy, pinned, record, rms, ruled, solved, thirdBy, told,
  upTo, used, waters, ways, whole } from './scripts4l.mjs';

const me = fileURLToPath(import.meta.url), args = process.argv.slice(2);
const option = (name, other) => { const k = args.indexOf(name); return k < 0 ? other : args.splice(k, 2)[1]; };
const only = option('--only', ''), share = option('--part', '1/1'), workers = +option('--workers', 3);
const task = option('--task', null), timed = option('--time', null), runs = option('--runs', RUNS);
const small = args.includes('--small'), noCost = small || args.includes('--no-cost');
const older = !args.includes('--no-older');
const wasmPath = args.find((a) => !a.startsWith('--')) ?? join(here, 'kernel_s4l.wasm');
const s4bPath = join(here, 'kernel_s4b.wasm'), fresh = () => load(wasmPath);
const H = [1, 1], O = [8, 16];
const h2 = (x = 0, y = 0, z = 0) => [[...H, x, y, z], [...H, x, y, z + 1.4]];
const sci = (x) => x.toExponential(1);

// ---- a time, in a process of its own after a warm start: seconds of a processor, and the place's first number
if (timed) {
  const X = fresh(), [x, first] = timed === 'pair' ? [BOND, 1] : [RING, 0];
  for (const f of ['l_pair', 'l_third']) {
    lay(X, 't', [h2(), h2(4), ...(f === 'l_third' ? [h2(0, 4)] : [])]);
    X[f]();
  }
  const from = used(), { why, said } = solved(X, timed, x);
  console.log(JSON.stringify(why ? [Infinity, 0] : [used() - from, KJ * said[first]]));
  process.exit(0);
}

let failed;
const want = (ok, msg) => { if (!ok) failed ??= msg; return ok; };
const solve = (X, tier, sides, ...depth) => {
  lay(X, tier, sides);
  if (X[`${tier}_solve`](...depth) !== 1) throw new Error(`${tier}_solve refused, code ${X[`${tier}_why`]()}`);
};
const placed = (X, kind, x) => {
  const got = solved(X, kind, x);
  if (got.why) throw new Error(`l_${kind} refused, code ${got.why}`);
  return got.said;
};

// ---- L1: a script of B6 on a fresh module, a record after every call
const PINS = existsSync(join(here, 'pins4l.json')) ? pinned() : { calls: {} };
const NAMES = Object.keys(PINS.calls);
const script = (name) => {
  const X = fresh(), calls = PINS.calls[name], pins = PINS[name];
  want(pins.length === calls.length, `${name}: ${pins.length} pins for ${calls.length} calls`);
  calls.forEach(([f, ...a], i) => {
    const ret = X[f](...a.map((x) => (typeof x === 'string' ? f64(x) : x))), what = `${name}, call ${i}, ${f}`;
    const got = record(X, ret), pin = pins[i] ?? [], bad = FIELDS.filter((_, j) => got[j] !== pin[j]);
    const j = FIELDS.indexOf(bad[0]);
    want(!bad.length && pin.length === got.length, `${what}: ${bad.length} of ${pin.length} fields off, the first `
      + `${bad[0]}, ${told(j, got[j])} against ${told(j, pin[j])}`);
    // the three tiers read one set of nuclei and one body of code
    for (const g of ['atoms', 'electrons', 'refusals', 'why', 'resid']) {
      const said = ['e', 'p', 't'].flatMap((t) => X[`${t}_${g}`]?.() ?? []);
      want(said.every((x) => x === said[0]), `${what}: ${g} is ${said} on the tiers that read it`);
    }
  });
  return { records: calls.length };
};

// ---- L1: what B2 says of a refused call: its return, its code, one more counted, and no reading moved
const refusals = () => {
  const X = fresh();
  let n = 0, total = 0;
  const no = (ret, code, stages, f, ...a) => {
    const before = record(X), got = X[f](...a), after = record(X), what = `${f}(${a})`;
    n++, total++;
    want(got === ret && X.p_why() === code && X.p_refusals() === n,
      `${what}: ${got}, why ${X.p_why()}, refusals ${X.p_refusals()}, not ${ret}, ${code} and ${n}`);
    const free = (g) => /^(return|refusals|why)$/.test(g) || (stages === 'go' && /^(stage|solves)/.test(g));
    const moved = FIELDS.filter((g, j) => before[j] !== after[j] && !free(g));
    want(!moved.length, `${what}, refused with ${code}, moved ${moved.join(', ')}`);
  };
  const start = (tier, sides) => { lay(X, tier, sides); n = 0; };
  const SOLVES = ['e_solve', 'p_solve', 't_solve', 'l_pair', 'l_third'], depth = (f) => (f === 'p_solve' ? [3] : []);
  X.b_basis(0);
  // 5: nothing stands; a pair with one side alone; a three with a side too few
  for (const f of [...SOLVES, 't_bend']) no(0, 5, 'stay', f, ...depth(f));
  for (const f of ['p_solve', 'l_pair']) {
    start('p', [h2(), []]);
    no(0, 5, 'stay', f, ...depth(f));
    start('p', [[], h2()]);
    no(0, 5, 'stay', f, ...depth(f));
  }
  no(0, 5, 'stay', 'e_solve');
  for (const sides of [[h2(), h2(4), []], [[], h2(4), h2(0, 4)]]) {
    start('t', sides);
    no(0, 5, 'stay', 'l_third');
  }
  // 1 to 4, beside two H2 that l_pair has solved
  start('p', [h2(), h2(3)]);
  want(X.l_pair() === 1, `two H2 refused, code ${X.p_why()}`);
  const parts = () => bits(upTo(12, (k) => X.l_part(k))).join(), was = parts();
  for (const [f, side] of [['p_atom', [0]], ['p_atom', [1]], ['t_atom', [2]], ['e_atom', []]]) {
    for (const za of [[2, 1], [-1, 1], [1, 0], [1, 513]]) no(-1, 1, 'stay', f, ...side, ...za, 0, 0, 6);
    for (const za of [[0, 1], [9, 19], [2, 4]]) no(-1, 2, 'stay', f, ...side, ...za, 0, 0, 6);
    for (const r of [[NaN, 0, 6], [0, 0, NaN], [Infinity, 0, 6], [0, -Infinity, 6], [0, 0, 1.4078125], [0, 0.0099, 0],
      [3.0078125, 0, 0]]) no(-1, 4, 'stay', f, ...side, 1, 1, ...r);
  }
  for (const [f, side] of [['p_atom', 2], ['p_atom', -1], ['t_atom', 3], ['t_atom', -1]]) {
    no(-1, 3, 'stay', f, side, 1, 1, 0, 0, 6);
  }
  no(0, 1, 'stay', 'e_bent', 2, 1, 1, 1, 1.5, 1);
  no(0, 2, 'stay', 'e_bent', 8, 16, 0, 1, 1.5, 1);
  no(0, 4, 'stay', 'e_bent', 8, 16, 1, 1, NaN, 1);
  no(0, 4, 'stay', 'e_bent', 8, 16, 1, 1, 0, 1.5);
  want(X.p_atoms() === 4 && X.l_pair() === 1 && parts() === was, 'the refused nuclei changed the four that stood');
  // the readers past their places
  want([-1, 7, 1000].every((j) => X.b_level(j, 0) === 0) && [-1, 4, 1000].every((k) => X.b_level(0, k) === 0)
    && [-1, 7].every((k) => X.b_response(k) === 0 && X.t_energy(k) === 0) && [-1, 8].every((k) => X.p_energy(k) === 0)
    && [-1, 3].every((k) => X.t_alpha(k) === 0 && X.e_dipole(k) === 0)
    && [-1, 12, 1000].every((k) => X.l_part(k) === 0), 'a reading past the last is not 0');
  want([-1, 8, 1000].every((k) => hex(X.b_stage(k)) === EMPTY), 'a stage past the last has bytes');
  // 11, an odd electron; then ten nuclei a side, 3, and ten oxygens past the filled, 12
  want(X.p_atom(0, 1, 1, 0, 3, 0) === 2, 'the third hydrogen is refused');
  for (const f of ['e_solve', 'p_solve', 't_solve', 'l_pair']) no(0, 11, 'stay', f, ...depth(f));
  start('e', [upTo(10, (i) => [...O, 0, 0, 3 * i])]);
  no(-1, 3, 'stay', 'e_atom', ...O, 0, 0, 30);
  no(0, 11, 'stay', 'e_solve');
  // 7, four hydrogens in 1/64 of a bohr; 12, a field without an end
  const near = 1 / 128;
  start('e', [[[...H, near, 0, 0], [...H, -near, 0, 0], [...H, 0, near, 0], [...H, 0, -near, 0]]]);
  no(0, 7, 'go', 'e_solve');
  start('e', [h2()]);
  X.b_field(0, 0, Infinity, 0, 0, 0);
  no(0, 12, 'go', 'e_solve');
  // b_reach stops at 1, second order
  X.b_reach(3);
  solve(X, 'e', [h2()]);
  want(X.b_level(0, 1) < X.b_level(0, 0) && X.b_level(0, 2) === 0 && X.b_level(0, 3) === 0,
    `b_reach(3) solves to ${levels(X, 1)}`);
  // b_basis and every init take the nuclei, the field and the readings away; stage 0 alone stands
  for (const [f, ...a] of [['b_basis', 0], ['e_init'], ['p_init'], ['t_init']]) {
    lay(X, 'p', [h2(), h2(4)]);
    want(X.l_pair() === 1, `two H2 refused, code ${X.p_why()}`);
    X[f](...a);
    const left = record(X), none = FIELDS.filter((g, j) => g !== 'stage 0' && left[j] !== cleared(j));
    want(!none.length && left[FIELDS.indexOf('stage 0')] !== EMPTY, `${f} leaves ${none.join(', ')}`);
  }
  return { total };
};

// ---- L1: the regime: the imports, the validator, the exports, the page map
const OLDER = ['src/95_nucleus3.wat', 'src/96_table3n.wat', 'src_s3c/95c_closed3.wat', 'src/98_table4.wat'];
const OWN = Object.entries({
  b: 'basis reach field level response steps stage',
  e: 'init atom solve bent atoms electrons orbitals steps solves refusals why energy repulsion resid dipole trace '
    + 'arm_x arm_z slope charge',
  p: 'init atom solve atoms electrons passes refusals why energy resid',
  t: 'init atom solve bend energy third alpha passes refusals why',
  l: 'pair third part squares',
}).flatMap(([t, names]) => names.split(' ').map((s) => `${t}_${s}`));
const PAGE = 65536, FIRST = 0x7000000, PAGES = 5900;
const printed = (path) => spawnSync('wasm-tools', ['print', path], { encoding: 'utf8', maxBuffer: 1 << 28 });
const regions = (text) => [...text.matchAll(/\(global \$(\w+) \(;\d+;\) i32 i32\.const (-?\d+)\)/g)]
  .map((m) => ({ name: m[1], at: +m[2] })).filter((g) => g.at >= FIRST).sort((p, q) => p.at - q.at);
const regime = () => {
  const module = new WebAssembly.Module(readFileSync(wasmPath));
  want(WebAssembly.Module.imports(module).length === 0, 'the module imports');
  const flags = '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types';
  const v = spawnSync('wasm-tools', ['validate', flags, wasmPath], { encoding: 'utf8' });
  want(v.status === 0, `the validator: ${String(v.stderr || v.error).trim().split('\n').pop()}`);
  const text = OLDER.map((f) => readFileSync(join(here, f), 'utf8')).join('\n');
  const names = ['memory', ...[...text.matchAll(/\(export "(\w+)"\)/g)].map((m) => m[1]), ...OWN];
  const got = WebAssembly.Module.exports(module).map((e) => e.name);
  const extra = got.filter((x) => !names.includes(x)), gone = names.filter((x) => !got.includes(x));
  want(!extra.length && !gone.length, `exports: more, ${extra.join(' ')}; missing, ${gone.join(' ')}`);
  // The page map: no two regions meet, and the memory ends with the last. 00_memory.wat gives a region's bytes behind
  // its name, or behind the list of names that share the number, or before the names as "N each". $BASE4B's numbers
  // are the end of $BOYS4B's.
  const said = readFileSync(join(here, 'src_s4l/00_memory.wat'), 'utf8').match(/^;;.*$/gm)
    .map((l) => l.slice(2).trim()).join(' ');
  const NUMBER = '(\\d{1,3}(?:,\\d{3})+|\\d{2,3})(?![\\d,]*\\d)';
  const size = (name) => {
    const own = new RegExp(`\\$${name}(?:(?:,| and) \\$\\w+)*,?(?: stages? \\d(?: and \\d)?,(?: [a-z ]+,)?)? `
      + NUMBER);
    const at = said.search(new RegExp(`\\$${name}\\b`));
    if (at < 0) return 0;
    const each = [...said.slice(0, at).matchAll(new RegExp(`${NUMBER}(?: bytes)? each`, 'g'))].pop();
    return +(said.match(own)?.[1] ?? each?.[1] ?? '0').replaceAll(',', '');
  };
  const { stdout: print = '' } = printed(wasmPath), all = regions(print).filter((g) => g.name !== 'BASE4B');
  let end = FIRST;
  for (const { name, at } of all) {
    const bytes = size(name), hexAt = `$${name} at 0x${at.toString(16)}`;
    want(bytes > 0, `no comment gives $${name}'s bytes`);
    want(at >= end, `${hexAt} begins before 0x${end.toString(16)}, where the region before it ends`);
    want(at % 16 === 0, `${hexAt} is not on 16 bytes`);
    end = at + bytes;
  }
  const pages = Math.ceil(end / PAGE), [, least, limit] = print.match(/\(memory \(;0;\) (\d+)(?: (\d+))?\)/) ?? [];
  want(all.length > 0 && +least === pages && +limit === pages,
    `a memory of ${least} to ${limit} pages, and the regions end on page ${pages}`);
  want(pages < PAGES, `${pages} pages are not under ${PAGES}`);
  return { regions: all.length, pages, exports: got.length };
};

// ---- L2: S4b's module on the same scenes. The overlap and the motion are the first two triangles of $ONE4B, each of
// n rows padded to even
const triangles = (path, basis, sides) => {
  const X = load(path), at = regions(printed(path).stdout ?? '').find((g) => g.name === 'ONE4B')?.at;
  if (at === undefined) throw new Error(`no region $ONE4B is read in ${path}`);
  X.b_basis(basis);
  X.b_reach(0);
  lay(X, 't', sides);
  if (X.t_solve() !== 1) throw new Error(`t_solve refused, code ${X.t_why()}`);
  const n = X.e_orbitals(), w = upTo(n, (i) => i + 1 + (i + 1) % 2).reduce((s, v) => s + v, 0);
  return { n, bits: [...new BigUint64Array(X.memory.buffer, at, 2 * w)] };
};
const seams = () => {
  const water = nuclei(waters(BOND)[0]), said = [];
  for (const [basis, sides] of [[0, waters(BOND).map(nuclei)], [1, [water, h2(0, 0, 5)]]]) {
    const [mine, theirs] = [wasmPath, s4bPath].map((path) => triangles(path, basis, sides));
    const off = theirs.bits.filter((v, i) => v !== mine.bits[i]).length;
    want(mine.bits.length === theirs.bits.length && !off, `space ${basis}: ${off} of ${theirs.bits.length} numbers `
      + 'of the overlap and the motion are not S4b\'s');
    said.push(mine.n);
  }
  return { said };
};
const map = () => JSON.parse(readFileSync(join(here, 'map5j.json'), 'utf8'));
// rows a of b out of count, evenly over a list
const evenly = (list, count, a, b) => upTo(count, (i) => list[Math.floor((i + 0.5) * list.length / count)])
  .filter((_, i) => i % b === a);
const pairs = (count, a, b) => {
  const rows = map().pairs.filter((p) => KJ * p[1] < 30).map(([, , , , ...x]) => x);
  const [X, S] = [fresh(), load(s4bPath)];
  return { of: rows.length, off: evenly(rows, count, a, b).map((x) => {
    const [mine, theirs] = [X, S].map((Y) => {
      Y.b_basis(1);
      Y.b_reach(1);
      solve(Y, 'p', waters(x).map(nuclei), 3);
      return pairBy(levels(Y, 3));
    });
    return KJ * (mine[1] - theirs[1]);
  }) };
};

// ---- L3: the bond in the wider space, moved and turned about z and about x; its sides exchanged in both spaces; two
// waters far apart. Two pairs of shells that are mirrors of each other hold the same number but for its rounding, so
// an exchange turns the order in which they are taken. The squares then leave out other numbers under 2^-17 hartree,
// and the wider space's bar on the exchange is wider for it
const BARS = { turned: 0.03, exchanged: [1e-4, 1e-3], far: 1e-3 };   // kJ/mol, the exchange a space
const twoWays = (X, x, space = 2) => {
  X.b_basis(space);
  X.b_reach(1);
  solve(X, 'p', waters(x).map(nuclei), 4);
  const { solved: s, both: c } = ways(X);
  return [s.field, whole(s), c.field, whole(c)].map((e) => KJ * e);
};
const apart = (a, b) => most(a.map((v, i) => v - b[i]));
const turned = () => {
  const X = fresh(), put = ([x, y, z]) => {
    const [u, v] = [0.6 * x - 0.8 * y, 0.8 * x + 0.6 * y];
    return [u + 1.25, 0.8 * v - 0.6 * z - 0.5, 0.6 * v + 0.8 * z + 3];
  };
  const [a, b] = waters(BOND), one = twoWays(X, BOND), other = apart(one, twoWays(X, [a, b].flat().map(put).flat()));
  want(other < BARS.turned, `a pair turned is ${other} kJ/mol off itself`);
  const change = [b, a].flat(2), off = small ? []
    : [apart(twoWays(X, BOND, 1), twoWays(X, change, 1)), apart(one, twoWays(X, change))];
  off.forEach((v, k) => want(v < BARS.exchanged[k], `a pair with its sides exchanged in space ${k + 1} is ${v} `
    + 'kJ/mol off itself'));
  return { said: `the bond turned ${other.toFixed(4)}, its sides exchanged `
    + `${small ? 'not read' : `${off.map(sci).join(' and ')} in the two spaces`}` };
};
const farPair = () => {
  const [a, b] = waters(BOND), off = most(twoWays(fresh(), [...a, ...b.map(([x, y, z]) => [x, y, z + 200])].flat()));
  want(off < BARS.far, `two waters 200 bohr apart have ${off} kJ/mol`);
  return { said: `two waters 200 bohr apart ${sci(off)}` };
};

// ---- L4: the two ways of every pair that is kept, by the eight numbers of its line
const module = () => digest(wasmPath).slice(0, 16);
const LIMITS = { floor: 0.01, share: 0.7, off: 0.30 };
const held = (lines) => {
  const bound = [];
  for (const { x, said } of lines) {
    const p = named('pair', said), due = ruled(p), at = `a pair at ${oxygens(x).toFixed(3)} angstrom`;
    const arithmetic = most([p.shift - due.shift, p.limit - due.limit, p.cubes.solved - due.cubes.solved,
      p.cubes.both - due.cubes.both]);
    want(arithmetic < 1e-12, `${at}: l_part is ${arithmetic} hartree off the rule`);
    for (const space of ['narrow', 'wide']) {
      const up = KJ * (p[space].solved.field - p[space].both.field);
      want(up < LIMITS.floor, `${at}: the field as solved lies ${up} kJ/mol over the pair's functions, ${space}`);
    }
    if (KJ * p.limit > BOUND) continue;
    const gap = Math.abs(p.cubes.solved - p.cubes.both);
    const first = Math.abs(whole(p.narrow.solved) - whole(p.narrow.both));
    const off = KJ * (p.limit - (p.cubes.solved + p.cubes.both) / 2);
    want(gap < LIMITS.share * first, `${at}: the cube ways' gap is ${gap / first} of aug-cc-pVDZ's`);
    want(Math.abs(off) < LIMITS.off, `${at}: the rule is ${off} kJ/mol off the cube ways' middle`);
    bound.push({ share: gap / first, off });
  }
  return { all: lines.length, share: bound.map((b) => b.share), off: bound.map((b) => b.off) };
};
const stood = () => held([...kept(runs, 'pairs', module()).values()]);
// a pair solved again: its line by bits, its narrower space by p_solve, its wider by the levels that l_pair leaves
const again = (n) => {
  const lines = [...kept(runs, 'pairs', module()).values()].sort((a, b) => a.said[1] - b.said[1]);
  if (n > 0 && lines.length < 2) return { again: 0 };
  const line = lines[n === 0 ? 0 : lines.length >> 1], x = line?.x ?? BOND, X = fresh(), said = placed(X, 'pair', x);
  if (line) want(bits(said).join() === bits(line.said).join(), `the pair ${x.slice(9, 12)} is not its line again`);
  const p = named('pair', said), off = (a, b) => most(['solved', 'both'].flatMap((w) => ['field', 'correlation']
    .map((e) => a[w][e] - b[w][e])));
  const wide = off(p.wide, ways(X));
  X.b_basis(1);
  X.b_reach(1);
  solve(X, 'p', waters(x).map(nuclei), 4);
  const narrow = off(p.narrow, ways(X));
  want(wide < 1e-10 && narrow < 1e-10, `l_part is ${wide} and ${narrow} hartree off the levels of its two spaces`);
  return { ...held([{ x, said }]), again: 1, line: !!line };
};

// ---- L5: threes
const thirdOf = (X, x) => {
  const said = placed(X, 'third', x), l = levels(X, 7), [field, all] = thirdBy(l);
  const off = most([said[0] - all, said[1] - field, said[0] - said[1] - said[2], X.t_third() - said[0]]);
  want(off < 1e-10, `l_part is ${off} hartree off the seven levels`);
  return KJ * said[0];
};
const farThree = () => {
  const [a, b, c] = waters(RING), by = (w, d) => w.map((r) => r.map((v, i) => v + d[i]));
  const off = Math.abs(thirdOf(fresh(), [a, by(b, [0, 200, 0]), by(c, [200, 0, 0])].flat(2)));
  want(off < 1e-3, `three waters 200 bohr apart have a third of ${off} kJ/mol`);
  return { said: `three waters 200 bohr apart ${sci(off)}` };
};
const order = () => {
  // a ring with one water a bohr off its plane, so that no two of the three stand alike
  const X = fresh(), [a, b, c] = waters(RING), off = c.map(([x, y, z]) => [x, y, z + 1]);
  const one = thirdOf(X, [a, b, off].flat(2)), other = thirdOf(X, [off, a, b].flat(2));
  want(Math.abs(one - other) < 1e-3, `a bent ring's third is ${one} kJ/mol, and in another order ${other}`);
  return { said: `a bent ring's ${one.toFixed(4)}, in another order ${sci(Math.abs(one - other))} off` };
};
const S4B = { thirds: small ? 1 : 6, pairs: small ? 2 : 24, parts: small ? 1 : 3 };
const asSolved = (n) => {
  // the thirds whose waters stand near enough to hold one, then six evenly over them
  const rows = map().thirds.map(([, , , , , , ...x]) => x).filter((x) => middle(x) < 4);
  const x = evenly(rows, S4B.thirds, 0, 1)[n];
  const [mine, theirs] = [wasmPath, s4bPath].map((path) => {
    const X = load(path);
    X.b_basis(1);
    X.b_reach(1);
    solve(X, 't', waters(x).map(nuclei));
    return KJ * X.t_third();
  });
  want(Math.abs(mine - theirs) < 0.01, `a third is ${mine} kJ/mol as solved, and S4b's ${theirs}`);
  return { off: mine - theirs };
};

// ---- the parts: a test's name, a part's, its work. The longest come first.
const LONG = ['limit', 'third', 'bent'];
const PARTS = [
  ['L3 known', 'turned', turned],
  ...upTo(small ? 1 : 2, (n) => ['L4 ways', `again ${n + 1}`, () => again(n)]),
  ...NAMES.filter((name) => !small || !LONG.includes(name)).map((name) => ['L1 bits', name, () => script(name)]),
  ...(older ? upTo(S4B.thirds, (n) => ['L5 third', `as solved ${n + 1}`, () => asSolved(n)]) : []),
  ...(older ? upTo(S4B.parts, (k) => ['L2 S4b', `pairs ${k + 1}`, () => pairs(S4B.pairs, k, S4B.parts)]) : []),
  ['L5 third', 'order', order], ['L5 third', 'far', farThree], ['L3 known', 'far', farPair],
  ['L4 ways', 'kept', stood], ['L1 refusals', 'refusals', refusals], ['L1 regime', 'regime', regime],
  ...(older ? [['L2 S4b', 'overlap', seams]] : []),
].filter(([key, name]) => !only || `${key} ${name}`.includes(only)).filter((_, i) => {
  const [a, b] = share.split('/').map(Number);
  return i % b === a - 1;
});

if (task !== null) {
  process.on('message', (i) => {
    const start = used();
    let got;
    failed = undefined;
    try { got = PARTS[i][2](); } catch (e) {
      failed ??= (e instanceof WebAssembly.RuntimeError ? 'trap: ' : '') + e.message;
    }
    process.send({ i, got, failed, seconds: used() - start });
  });
} else {
  const done = [];
  let next = 0;
  const flags = [...process.argv.slice(2), '--task', '1'];
  // a process takes the parts one by one; one that dies leaves its part red, and another takes its place
  const work = () => new Promise((end) => {
    let mine;
    const w = fork(me, flags);
    const hand = () => {
      mine = next < PARTS.length ? next++ : undefined;
      return mine === undefined ? w.disconnect() : w.send(mine);
    };
    w.on('message', (said) => { done[said.i] = said; mine = undefined; hand(); });
    w.on('exit', (code, signal) => {
      if (mine === undefined) return end();
      done[mine] = { failed: `its process ended with ${signal ?? code}` };
      return end(work());
    });
    hand();
  });
  await Promise.all(upTo(workers, work));

  // ---- the tests: a test is green where every part of it is, and what the parts read together
  const TESTS = { 'L1 bits': 'the pins', 'L1 refusals': "B2's words", 'L1 regime': 'the module',
    'L2 S4b': "S4b's own", 'L3 known': 'known answers', 'L4 ways': 'the two ways', 'L5 third': 'a third' };
  const of = (key) => done.filter((_, i) => PARTS[i][0] === key).map((d) => d.got).filter(Boolean);
  const records = of('L1 bits').reduce((s, d) => s + d.records, 0), reads = {
    'L1 bits': (d) => `${records} records of ${FIELDS.length} fields in ${d.length} scripts`,
    'L1 refusals': ([d]) => `${d.total} refused calls`,
    'L1 regime': ([d]) => `${d.regions} regions, ${d.pages} pages, ${d.exports} exports`,
    'L2 S4b': (d) => {
      const said = d.find((p) => p.said)?.said, off = d.flatMap((p) => p.off ?? []);
      const share = d.find((p) => p.of)?.of;
      if (off.length) want(rms(off) < 0.01, `${off.length} pairs as solved are ${rms(off)} kJ/mol rms off S4b's`);
      return [...(said ? [`the overlap and the motion of ${said.join(' and ')} functions by bits`] : []),
        ...(off.length ? [`${off.length} of its map's ${share} pairs under 30 kJ/mol ${rms(off).toFixed(4)} kJ/mol `
          + `rms off, ${most(off).toFixed(4)} at the most`] : [])].join('; ');
    },
    'L3 known': (d) => `in kJ/mol: ${d.map((p) => p.said).join('; ')}`,
    'L4 ways': (d) => {
      const [stands] = d.filter((p) => p.again === undefined), anew = d.filter((p) => p.again);
      const from = stands?.all ? [stands] : anew, lines = anew.filter((p) => p.line);
      const share = from.flatMap((p) => p.share), off = from.flatMap((p) => p.off);
      return `${stands?.all ?? 0} pairs kept, ${anew.length} solved ${lines.length ? 'again to their bits' : 'here'}`
        + (share.length ? `; ${share.length} bound, the cube ways' gap ${mean(share).toFixed(2)} of aug-cc-pVDZ's in `
          + `the mean and ${Math.max(...share).toFixed(2)} at the most, the rule ${rms(off).toFixed(3)} kJ/mol rms `
          + `off their middle and ${most(off).toFixed(3)} at the most` : '; none bound');
    },
    'L5 third': (d) => {
      const off = d.filter((p) => p.off !== undefined).map((p) => p.off);
      return `in kJ/mol: ${[...d.filter((p) => p.said).map((p) => p.said),
        ...(off.length ? [`${off.length} as solved ${most(off).toFixed(4)} off S4b's at the most`] : [])]
        .join('; ')}`;
    },
  };
  let green = 0;
  const keys = Object.keys(TESTS).filter((key) => PARTS.some((p) => p[0] === key)
    || (key === 'L1 bits' && !NAMES.length));
  for (const key of keys) {
    failed = undefined;
    if (key === 'L1 bits') want(NAMES.length, 'pins4l.json is absent, or it holds no script');
    PARTS.forEach(([k, name], i) => { if (k === key && done[i].failed) want(false, `${name}: ${done[i].failed}`); });
    let read = '';
    if (!failed) try { read = reads[key](of(key)); } catch (e) { want(false, e.message); }
    green += +(failed === undefined);
    console.log(`${key}, ${TESTS[key]}: ${failed === undefined ? 'PASS' : 'FAIL'} (${failed ?? read})`);
  }
  if (args.includes('--parts')) {
    PARTS.forEach((p, i) => console.log(`  ${p[0]} ${p[1]} ${done[i].seconds?.toFixed(1)} s of a processor`));
  }

  // ---- the cost, part 6's FL1 and FL4: the median of five processes each, one after another
  let cost = 'cost: not read', dear = false;
  if (!noCost) {
    const run = (what) => {
      const { stdout } = spawnSync(process.execPath, [me, wasmPath, '--time', what], { encoding: 'utf8' });
      try { return JSON.parse(stdout).map((v) => v ?? Infinity); } catch { return [Infinity, 0]; }
    };
    const five = (what) => upTo(5, () => run(what)).sort((a, b) => a[0] - b[0]);
    const span = (t) => `${t[2][0].toFixed(1)} s, ${t[0][0].toFixed(1)} to ${t[4][0].toFixed(1)}`;
    const [pair, three] = ['pair', 'third'].map(five);
    dear = !(pair[2][0] < 20 && three[2][0] < 12);
    cost = `cost: FL1 a pair in both spaces, both ways, ${span(pair)}, bar 20, the bond ${pair[2][1].toFixed(2)} `
      + `kJ/mol at its limit; FL4 a third in the three's functions, ${span(three)}, bar 12; processor time, the `
      + `median of five processes${dear ? ': OVER ITS BAR' : ''}`;
  }
  console.log(`S4l kernel gates: ${green}/${keys.length} (${records} records)`);
  console.log(cost);
  process.exit(green === keys.length && !dear ? 0 : 1);
}
