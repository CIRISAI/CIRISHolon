// The gate of the crew's walk: G1 to G14 of part 5 of briefs/CREW.md, one line a test.
//
//   node gate_crew.mjs                  every test
//   node gate_crew.mjs --no-cost        every test but G13, and it says so
//   node gate_crew.mjs --first-red      ends at the first red test
//   node gate_crew.mjs --host <path>    reads another host: a planted fault
//   node gate_crew.mjs --only G2,G4     reads these tests alone
//
// A line says how many things its test read, the number, and the bar the number stands under. A bar is a count of
// operations (see "the bars"), a bar of the record, or 0, and it is formed before the two sides are compared. Where a
// test has a control, a case made wrong on purpose, the control has to be past the bar for the test to be green; only G13's
// is printed and decides nothing, since it is a time. The time of each test goes to stderr, so two runs print the same lines
// but for the cost.
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createRequire, syncBuiltinESMExports } from 'node:module';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as second from './crew_second.mjs';
import { walkers as contactWalkers } from './walkers.mjs';

const given = (flag) => process.argv.includes(flag);
const valueOf = (flag) => (given(flag) ? process.argv[process.argv.indexOf(flag) + 1] : null);
const HERE = dirname(fileURLToPath(import.meta.url));
const HOST = resolve(valueOf('--host') ?? join(HERE, 'crew.mjs'));
const host = await import(pathToFileURL(HOST));

// ---- small tools -----------------------------------------------------------------------------------------------------

const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const short = (x) => x.toExponential(1);
const many = (n) => n.toLocaleString('en-US');
const range = (n) => Array.from({ length: n }, (_, i) => i);
const pairsOf = (n) => range(n).flatMap((j) => range(n).filter((k) => k > j).map((k) => [j, k]));

// A complex number is [re, im]. A turn is one of size one.
const turnOf = (angle) => [Math.cos(angle), Math.sin(angle)];
const times = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c];
const plus = ([a, b], [c, d]) => [a + c, b + d];
const conj = ([a, b]) => [a, -b];

// A box of side L: a place has three coordinates, x first.
const coordinates = (s, L) => [s % L, Math.floor(s / L) % L, Math.floor(s / (L * L))];
const placeAt = (x, L) => x.reduce((s, v, a) => s + (((v % L) + L) % L) * L ** a, 0);
const further = (s, L, axis, by) => placeAt(coordinates(s, L).map((v, a) => (a === axis ? v + by : v)), L);
const standing = (p, N, V) => range(N).map((j) => Math.floor(p / V ** j) % V); // the places of N walkers in a tuple

// The threads that a host begins are counted until they end. Where `spoiled` is k, the one that begins beside k others ends before
// its first message.
const threads = createRequire(import.meta.url)('node:worker_threads'), running = new Set();
let spoiled = null;
threads.Worker = class extends threads.Worker {
  constructor(url, options) {
    super(url, running.size === spoiled ? { ...options, workerData: null } : options);
    running.add(this);
    this.on('exit', () => running.delete(this));
  }
};
syncBuiltinESMExports();

// Numbers from a seed, from -1/2 up to 1/2, by a generator of the gate's own.
function random(seed) {
  let x = seed | 0;
  return () => {
    x = (x + 0x6d2b79f5) | 0;
    let t = Math.imul(x ^ (x >>> 15), 1 | x);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32 - 0.5;
  };
}

// A state of norm one: n amplitudes, real then imaginary.
function startOf(n, seed) {
  const next = random(seed), state = new Float64Array(2 * n);
  for (let i = 0; i < state.length; i++) state[i] = next();
  const size = norm(state);
  for (let i = 0; i < state.length; i++) state[i] /= size;
  return state;
}
function norm(a) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += a[i] * a[i];
  return Math.sqrt(sum);
}
function gap(a, b) { // the 2-norm of a difference
  let sum = a.length === b.length ? 0 : NaN;
  for (let i = 0; i < a.length; i++) sum += (a[i] - b[i]) ** 2;
  return Math.sqrt(sum);
}
function bitsApart(a, b) { // how many doubles differ in any bit
  const x = new BigUint64Array(a.buffer, a.byteOffset, a.length), y = new BigUint64Array(b.buffer, b.byteOffset, b.length);
  let count = Math.abs(a.length - b.length);
  for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) count++;
  return count;
}

// A word for the host, and the same for the second writing.
const WORD = {
  electron: [host.WORDS.electron, second.electronWord],
  neutrino: [host.WORDS.neutrino, second.neutrinoWord],
  positron: [host.WORDS.positron, second.positronWord],
};
for (const c of range(3)) {
  WORD[`up${c}`] = [host.WORDS.up[c], second.upAt(c)];
  WORD[`down${c}`] = [host.WORDS.down[c], second.downAt(c)];
}
const wordsOf = (names) => names.map((name) => WORD[name][0]);
const CHARGE = { electron: -1, positron: 1, neutrino: 0 };
for (const c of range(3)) Object.assign(CHARGE, { [`up${c}`]: 2 / 3, [`down${c}`]: -1 / 3 });

// A crew, one beat from a start, and the state it ends in.
async function afterBeat(what, start) {
  const crew = await host.makeCrew(what);
  crew.state.set(start);
  await crew.beat();
  return crew.state;
}

// ---- the bars --------------------------------------------------------------------------------------------------------
// Rounding, counted in units of u = 2^-53: first order, worst case, as a share of the 2-norm of the state, errors added in
// size (SPEC_READER.md, section 8). A complex product costs 2 sqrt 2, a sum of n terms n - 1, a halving and a sign
// nothing. No count is a fit: each is read from the text of the code it is for.

const U = 2 ** -53, PRODUCT = 2 * Math.SQRT2;
const beat = second.subSteps; // { axis, size } for each hop
const overHops = (hops, count) => beat.slice(0, hops).reduce((sum, hop) => sum + count(hop), 0);

// The kernel's hop: two sums an amplitude along axis 0 or 1, and along axis 2 a copy.
const hopOf = ({ axis }) => (axis < 2 ? 2 : 0);

// The rule of n walkers on one place, d = 2^n. A row is d products and d - 1 sums, and the sizes of the entries of a unitary
// matrix make one of norm sqrt d at most. An entry is a sum over d strings of signs. Each term is a product of n reads, n(n-1)/2
// pairs and n halves of the line, the first of them exact, with two roundings in a half; and the sizes of all terms make the matrix
// ((1, r), (r, 1)) of each walker, r = sqrt(2/3), of norm 1 + r.
const ruleOf = (n) => {
  const d = 2 ** n, products = 2 * n + (n * (n - 1)) / 2 - 1;
  return (PRODUCT + d - 1) * Math.sqrt(d) + (PRODUCT * products + 2 * n + d - 1) * (1 + Math.sqrt(2 / 3)) ** n;
};

// The host: N hops and then the rule. All walkers on one place is the worst a place has.
const hostRounds = (N, hops = 15) => overHops(hops, (hop) => N * hopOf(hop) + ruleOf(N));

// Links beside it: a matrix made by the gate from one or two links, and one more row of two products for each walker.
const linkRounds = (N, hops = 15) => overHops(hops, ({ size }) => N * ((PRODUCT + 1) * Math.SQRT2 + PRODUCT * (size - 1) + 2));

// Relative places at momentum K: the last walker's hop has a phase, a product more. Its cosine and its sine are within 4 of their
// own, and K is three roundings from 2 pi n / side.
const momentumRounds = (K) => overHops(15, ({ axis, size }) => PRODUCT + 4 * Math.SQRT2 + 3 * Math.abs(K[axis]) * size);

// The second writing. A hop: each half of the spin is one sum, the two halves are at right angles, and one sum puts them
// together; with links each half has a product for each link. A S, three terms and 1 / sqrt 3: LINE. A read is cos psi - i sin A psi, and a
// meeting has A twice; each is taken at the worst angle.
const LINE = 2 * Math.sqrt(3) + 3;
const turnRounds = (lines) => 1 + Math.hypot(1, 1 + lines * LINE);
const secondRounds = (N, { links = false } = {}) => overHops(15, ({ axis, size }) => (
  N * (links ? Math.SQRT2 * (1 + PRODUCT * size) + 1 : axis < 2 ? Math.SQRT2 + 1 : 0)
  + N * turnRounds(1) + ((N * (N - 1)) / 2) * turnRounds(2)));

// Two doubles are a turn within 2, from that turn and from size one. So much for each read and each pair of a hop, where the two
// sides form their turns apart or where a turn stands beside its own conjugate; and for the 18 links a walker crosses in a beat.
const turnsApart = (N, hops = 15) => 2 * hops * (N + (N * (N - 1)) / 2);
const CROSSED = overHops(15, ({ size }) => size);

// ---- G1: the bits ------------------------------------------------------------------------------------------------------

// Where part 4 puts the parts of the memory, by the gate's own count, for N walkers on V places each: the tables of so many
// blocks and of the links, the groups, the two states, and the pages that hold them all. `held` of the walkers have a place.
function layoutOf({ N, V, held = N, blocks = 1, field = false }) {
  const to64 = (x) => x + ((64 - (x % 64)) % 64), d = 2 ** N, runs = field ? Math.ceil(V / 255) : 0, places = V ** held;
  const record = (n) => 16 + d * 2 ** n * 32; // of a set of n walkers
  const sets = range(d).slice(1).map((byte) => [...byte.toString(2)].filter((bit) => bit === '1').length);
  const block = 2048 + 2 * sets.reduce((sum, n) => sum + record(n), 0);
  const links = field ? 15 * N * (2048 * runs + 2 * V * record(1)) : 0;
  const from = 0xa04000, to = from + blocks * block + links, groups = to64(to);
  const words = places * ((N > 4 ? 2 : 1) + N * runs), states = to64(groups + 4 * words);
  return { from, to, groups, groupsEnd: groups + 4 * words, states, pages: Math.ceil((states + 2 * places * d * 16) / 65536) };
}

// The walkers of each script and whether it has links: how many digests it has to have.
const SCRIPTS = { S1: [1], S2: [2, true], S3: [2], S4: [3], S5: [3], S6: [4], S7: [5], S8: [6], S9: [2] };

async function bits({ quick }) {
  const file = join(HERE, 'pins_crew.json'), list = join(HERE, 'pins_crew.sha256');
  const missing = [file, list].filter((path) => !existsSync(path)).map((path) => basename(path));
  if (missing.length) return { ok: false, read: '0 digests', number: `there is no ${missing.join(' and no ')}`, bar: 0 };
  const pins = JSON.parse(readFileSync(file, 'utf8')), apart = [];
  let read = 0;
  const same = (where, mine, pinned) => { read++; if (mine !== pinned) apart.push(where); };

  for (const [, digest, name] of readFileSync(list, 'utf8').matchAll(/^([0-9a-f]{64}) [ *](.+)$/gm)) {
    same(`the file ${name}`, sha(readFileSync(join(HERE, basename(name)))), digest);
  }
  same('kernel', host.KERNEL_SHA256, pins.kernel);
  same('rule', await host.ruleDigest(), pins.rule);
  // The pins' list is the one that is walked, so a digest that the host leaves out differs from its pin.
  for (const pinned of pins.scripts) {
    const script = host.SCRIPTS.find(({ name }) => name === pinned.name);
    // the bytes do not change with the number of workers: two scripts run again on two and on four
    for (const workers of ['S2', 'S4'].includes(pinned.name) ? [1, 2, 4] : [1]) {
      if (quick && apart.length) continue; // one is enough for red
      const mine = script && await host.pinsOf(script, { workers }), at = `${pinned.name}${workers > 1 ? ` on ${workers} workers` : ''}`;
      for (const key of ['tables', 'groups', 'start']) same(`${at}.${key}`, mine?.[key], pinned[key]);
      for (const key of ['out', 'back']) {
        const most = Math.max(pinned[key].length, mine?.[key].length ?? 0);
        for (const i of range(most)) same(`${at}.${key}[${i}]`, mine?.[key][i], pinned[key][i]);
      }
      if (workers === 1 || (quick && apart.length)) continue;
      // The pins are read after every operation, when all workers have come. In a whole beat they wait for each other.
      const crew = await host.makeCrew({ ...script.crew, workers });
      host.fillFrom(script.seed, crew.state);
      for (const back of [false, true]) {
        await crew.beat({ back });
        same(`${at}, a beat in one run ${back ? 'back' : 'out'}`, sha(crew.state), pinned[back ? 'back' : 'out'].at(-1));
      }
      await crew.close();
    }
  }
  // No pin holds an address. Where the tables and the groups begin and end, where the states begin and where the memory ends is
  // counted from part 4 for four crews. The tables of the third are two blocks, which end on a multiple of 64 as they are.
  const { electron, up } = host.WORDS, electrons = (N) => Array(N).fill(electron), still = () => [1, 0, 0, 0, 0, 0, 1, 0];
  const marks = range(15).map((hop) => [0, 0, hop === 7 ? 1 : 0]);
  let stand = 0;
  for (const [name, what, by] of [
    ['one walker on side 7 in a field', { words: electrons(1), side: 7, field: still }, { N: 1, V: 343, field: true }],
    ['two walkers on side 3 in a field', { words: [up[0], up[1]], side: 3, field: still }, { N: 2, V: 27, blocks: 3, field: true }],
    ['three walkers on relative places', { words: electrons(3), side: 3, relative: [0, 0, 0], marks },
      { N: 3, V: 27, held: 2, blocks: 2 }],
    ['five walkers on a class', { words: electrons(5), side: 4, parityClass: true }, { N: 5, V: 8 }],
  ]) {
    if (quick && apart.length) continue;
    const crew = await host.makeCrew(what), formed = layoutOf(by), { tables, groups, state, memory } = crew;
    const addresses = [...tables, ...groups, state.byteOffset, memory.buffer.byteLength];
    [formed.from, formed.to, formed.groups, formed.groupsEnd, formed.states, 65536 * formed.pages].forEach((address, i) => {
      stand++;
      if (addresses[i] !== address) apart.push(`address ${i + 1} of ${name}`);
    });
  }
  // Six walkers on one place fill a worker's scratch to its last byte. Nothing is written between the parts of the memory.
  if (!(quick && apart.length)) {
    const crew = await host.makeCrew({ words: electrons(6), side: 2, parityClass: true, workers: 4 }), states = crew.state.byteOffset;
    crew.state.set(startOf(crew.state.length / 2, 1));
    await crew.beat();
    for (const [from, to] of [[0xa00008, 0xa01000], [0xa02000, 0xa04000], [crew.tables[1], crew.groups[0]], [crew.groups[1], states]]) {
      if (new Uint8Array(crew.memory.buffer, from, to - from).some((byte) => byte !== 0)) apart.push(`a byte between ${from} and ${to}`);
    }
    await crew.close();
  }
  if (running.size) apart.push(`${running.size} workers left running`);
  // A crew without marks has the tables of marks that are 0.
  const tablesOf = async (more) => {
    const crew = await host.makeCrew({ words: electrons(2), side: 2, ...more });
    return sha(new Uint8Array(crew.memory.buffer, crew.tables[0], crew.tables[1] - crew.tables[0]));
  };
  if (!(quick && apart.length)) same('the tables without marks', await tablesOf({}), await tablesOf({ marks: [0, 0] }));

  const count = pins.scripts.reduce((sum, { out, back }) => sum + 3 + out.length + back.length, 0);
  const named = Object.values(SCRIPTS).reduce((sum, [N, links]) => sum + 3 + 30 * (N < 5 ? N + (links ? N : 0) + 1 : 1), 0);
  const whole = count === named && Object.keys(SCRIPTS).every((name) => pins.scripts.some((script) => script.name === name));
  return {
    ok: whole && !apart.length,
    read: `${read} digests, ${count} of them the nine scripts' (${named} are named), S2 and S4 on one, two and four workers, an operation `
      + `a run and a beat a run; ${stand} addresses of four crews, and the bytes between the parts of a fifth`,
    number: `${apart.length} differ${apart.length ? `, the first ${apart[0]}` : ''}`,
    bar: 0,
  };
}

// ---- G2: the rule beside its second writing ------------------------------------------------------------------------------

const CREWS = [
  { side: 4, names: ['electron'], marks: [1] },
  { side: 5, names: ['electron', 'positron'], marks: [0, 1] },
  { side: 3, names: ['up0', 'up1', 'down2'], marks: [0, 1, 1] },
  { side: 2, names: ['electron', 'up0', 'down0', 'neutrino'], marks: [0, 1, 1, 0] },
  { side: 2, names: ['positron', 'up0', 'up1', 'down2', 'electron'], marks: [0, 1, 0, 0, 1] },
  { side: 2, names: ['up0', 'up1', 'down2', 'electron', 'neutrino', 'positron'], marks: [0, 1, 0, 1, 0, 1] },
];
const KINDS = ['one law', "the words'", 'fifteen laws'];

// One beat of one crew in both writings. The made laws have a turn of its own for every walker and every pair.
async function besideSecond(N, kind) {
  const { side, names, marks } = CREWS[N - 1], next = random(100 * N + KINDS.indexOf(kind));
  const made = () => ({ reads: names.map(() => turnOf(6 * next())), meets: pairsOf(N).map(() => turnOf(6 * next())) });
  const laws = kind === 'one law' ? [made()] : kind === 'fifteen laws' ? range(15).map(made) : null;
  const fifteenLists = kind === 'fifteen laws' || (kind === "the words'" && N % 2 === 0); // so three laws stand with fifteen lists too
  const lists = fifteenLists ? range(15).map(() => names.map(() => (next() < 0 ? 0 : 1))) : [marks];
  const bar = U * (hostRounds(N) + secondRounds(N) + (laws ? 0 : turnsApart(N)));

  // a crew of words, or of a law alone, which has as many walkers as it has reads
  const rules = laws ? { law: laws.length > 1 ? laws : laws[0] } : { words: wordsOf(names) };
  const crew = await host.makeCrew({ ...rules, side, marks: fifteenLists ? lists : marks });
  const walk = new second.Walk(N, side), start = startOf(walk.re.length, 7 * N);
  crew.state.set(start);
  load(walk, start);
  await crew.beat();
  const order = Object.fromEntries(pairsOf(N).map((pair, i) => [pair, i]));
  const forSecond = ({ reads, meets }) => ({ read: (j) => reads[j], meet: (j, k) => meets[order[[j, k]]] });
  const words = names.map((name) => WORD[name][1]);
  walk.beat(
    (h) => (laws ? forSecond(laws[h % laws.length]) : second.wordsIn(Math.floor(h / 5), words)),
    (h) => lists[h % lists.length],
  );
  return { N, kind, amplitudes: walk.re.length, number: apartFrom(walk, crew.state), bar };
}
function load(walk, start) {
  for (let i = 0; i < walk.re.length; i++) {
    walk.re[i] = start[2 * i];
    walk.im[i] = start[2 * i + 1];
  }
}
function apartFrom(walk, state) { // the 2-norm between the two writings
  let sum = state.length === 2 * walk.re.length ? 0 : NaN;
  for (let i = 0; i < walk.re.length; i++) sum += (state[2 * i] - walk.re[i]) ** 2 + (state[2 * i + 1] - walk.im[i]) ** 2;
  return Math.sqrt(sum);
}

async function rule({ quick }) {
  const beside = quick ? null : otherProcess('six'); // six walkers are 16,777,216 amplitudes: a process of their own
  // The second writing has to be one: no line of the host's, no WebAssembly and nothing imported.
  const text = (path) => readFileSync(path, 'utf8').split('\n').map((line) => line.trim()).filter((line) => /\w/.test(line));
  const mine = new Set(text(HOST)), theirs = text(join(HERE, 'crew_second.mjs'));
  const shared = theirs.filter((line) => mine.has(line) || (!line.startsWith('//') && /WebAssembly|import/.test(line))).length;

  const rows = [];
  try {
    for (const N of range(5)) for (const kind of KINDS) rows.push(await besideSecond(N + 1, kind));
  } catch (error) { beside?.stop(); throw error; }
  const verdict = (all) => {
    const worst = range(6).map((n) => all.filter((row) => row.N === n + 1).sort((a, b) => b.number - a.number)[0]);
    const amplitudes = all.reduce((sum, row) => sum + row.amplitudes, 0);
    return {
      ok: shared === 0 && all.length === 18 && all.every(({ number, bar }) => number <= bar),
      read: `${all.length} beats of one to six walkers, under one law, the words' and fifteen, ${many(amplitudes)} amplitudes; `
        + `lines the two writings share ${shared}`,
      number: `2-norm between the two writings at one to six walkers ${worst.map((row) => (row ? short(row.number) : 'none')).join(', ')}`,
      bar: worst.map((row) => (row ? short(row.bar) : 'none')).join(', '),
    };
  };
  if (rows.some(({ number, bar }) => !(number <= bar))) { beside?.stop(); return verdict(rows); }
  return { later: async () => verdict([...rows, ...await (beside ?? otherProcess('six')).rows]) };
}

// ---- G3: the record ------------------------------------------------------------------------------------------------------
// ENCOUNTER-1 and ENCOUNTER-2 kept a reader's bit for each walker. Here the readers are marks: the state with the bits b is
// the mean over the marks m of the walk at m, with the sign (-1)^(b.m).

const READ = Math.PI / 60;
const odd = (x) => (x ? 1 ^ odd(x & (x - 1)) : 0); // whether a string of bits has an odd count
const H = Math.SQRT1_2, SPINS = { '+z': [[1, 0], [0, 0]], '-z': [[0, 0], [1, 0]], '+x': [[H, 0], [H, 0]], '+y': [[H, 0], [0, H]] };
const third = (m) => [[1, 0], [-0.5, Math.sqrt(3) / 2], [-0.5, -Math.sqrt(3) / 2]][((m % 3) + 3) % 3]; // the turn m / 3 of a whole
const waveAt = (k, s) => third(coordinates(s, 3).reduce((sum, v, a) => sum + v * k[a], 0));
const ZERO = [0, 0, 0], ONE = [1, 0, 0];
const plain = [ZERO, ONE].flatMap((k) => ['+z', '-z'].map((s) => [k, s]));
const plainPairs = plain.flatMap((a) => plain.map((b) => [...a, ...b]));
// A law for each hop, by angles: every walker is read by read(hop), and each pair meets by meet(hop, pair).
const lawAt = (N, read, meet) => range(15).map((h) => ({
  reads: range(N).map(() => turnOf(read(h))), meets: pairsOf(N).map((pair) => turnOf(meet(h, pair))),
}));

// The square size of <x|y> and the square distance of the two pure states x and y.
function overlap2(x, y) {
  let re = 0, im = 0;
  for (let i = 0; i < x.length; i += 2) {
    re += x[i] * y[i] + x[i + 1] * y[i + 1];
    im += x[i] * y[i + 1] - x[i + 1] * y[i];
  }
  return re * re + im * im;
}
const distance2 = (x, y) => overlap2(x, x) + overlap2(y, y) - 2 * overlap2(x, y);

// A small square matrix of side n: entry (i, j) at 2 (n i + j), real then imaginary.
const entry = (M, n, i, j) => [M[2 * (n * i + j)], M[2 * (n * i + j) + 1]];
const add = (M, n, i, j, [re, im]) => { M[2 * (n * i + j)] += re; M[2 * (n * i + j) + 1] += im; };
const sumOfSquares = (M) => { let sum = 0; for (let i = 0; i < M.length; i++) sum += M[i] * M[i]; return sum; };
const less = (A, B) => A.map((v, i) => v - B[i]);

// The matrix of `count` bits, kept on some of them, and the product of matrices on the bits that each one has.
const pick = (x, kept, count) => kept.reduce((y, k) => 2 * y + ((x >> (count - 1 - k)) & 1), 0);
function keepBits(M, count, kept) {
  const n = 2 ** count, d = 2 ** kept.length, out = new Float64Array(2 * d * d);
  const rest = range(count).filter((k) => !kept.includes(k));
  for (const i of range(n)) for (const j of range(n)) {
    if (pick(i, rest, count) === pick(j, rest, count)) add(out, d, pick(i, kept, count), pick(j, kept, count), entry(M, n, i, j));
  }
  return out;
}
function besideBits(count, parts) { // parts: [matrix, its bits]
  const n = 2 ** count, out = new Float64Array(2 * n * n);
  for (const i of range(n)) for (const j of range(n)) {
    const entries = parts.map(([M, kept]) => entry(M, 2 ** kept.length, pick(i, kept, count), pick(j, kept, count)));
    add(out, n, i, j, entries.reduce(times));
  }
  return out;
}

// The rows of ENCOUNTER-1 that a rule of walkers on one place holds: box of side 3, a law for each hop.
async function encounter1() {
  const rows = new Map(), V = 27, frameEnd = (h) => (h % 5 === 4 ? 5 * READ : 0), every = () => READ, never = () => 0;
  const starts = [...plainPairs, [[1, 1, 2], '+x', [1, 2, 2], '+y']].map(([k1, s1, k2, s2]) => {
    const state = new Float64Array(2 * 4 * V * V);
    for (const y of range(V)) for (const x of range(V)) for (const c of range(4)) {
      const z = times(times(waveAt(k1, x), SPINS[s1][c >> 1]), times(waveAt(k2, y), SPINS[s2][c & 1]));
      state.set([z[0] / V, z[1] / V], 2 * (c + 4 * (x + V * y)));
    }
    return state;
  });
  const maps = { RULE: every, FREE: never, FRAME: frameEnd, END: (h) => (h === 14 ? 15 * READ : 0) };

  // Two walkers. A state with its bits is a square matrix of side 108: a walker's place, spin and bit make its index.
  const at = (place, spin, bit) => 4 * place + 2 * spin + bit, n = 4 * V, ends = {};
  for (const [name, meet] of Object.entries(maps)) {
    ends[name] = starts.map(() => new Float64Array(2 * n * n));
    for (const m of range(4)) {
      const crew = await host.makeCrew({ side: 3, marks: [m >> 1, m & 1], law: lawAt(2, every, meet) });
      for (const i of starts.keys()) {
        crew.state.set(starts[i]);
        await crew.beat();
        const end = crew.state;
        for (const y of range(V)) for (const x of range(V)) for (const c of range(4)) for (const b of range(4)) {
          const share = (odd(b & m) ? -1 : 1) / 4, from = 2 * (c + 4 * (x + V * y));
          add(ends[name][i], n, at(x, c >> 1, b >> 1), at(y, c & 1, b & 1), [share * end[from], share * end[from + 1]]);
        }
      }
    }
  }
  for (const name in maps) for (const i of starts.keys()) {
    const F = ends[name][i], whole = sumOfSquares(F);
    // J1: how far the pair is from one walker beside the other, |pair - one x other|^2, by the matrix R = F F+ of one
    const R = productWithOwn(F, n);
    let cube = 0;
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
      let re = 0, im = 0;
      for (let c = 0; c < n; c++) {
        const p = 2 * (n * a + c), q = 2 * (n * c + b);
        re += R[p] * R[q] - R[p + 1] * R[q + 1];
        im += R[p] * R[q + 1] + R[p + 1] * R[q];
      }
      cube += re * R[2 * (n * a + b)] + im * R[2 * (n * a + b) + 1];
    }
    rows.set(`pair,${i},${name},J1`, whole * whole - 2 * cube + sumOfSquares(R) ** 2);
    // J2: the same of the two readers' bits alone
    const Q = new Float64Array(32);
    for (const x of range(n / 2)) for (const y of range(n / 2)) for (const b of range(4)) for (const d of range(4)) {
      const [z, w] = [b, d].map((bits2) => entry(F, n, 2 * x + (bits2 >> 1), 2 * y + (bits2 & 1)));
      add(Q, 4, b, d, times(z, conj(w)));
    }
    rows.set(`pair,${i},${name},J2`, sumOfSquares(less(Q, besideBits(2, [[keepBits(Q, 2, [0]), [0]], [keepBits(Q, 2, [1]), [1]]]))));
  }
  for (const name of ['FRAME', 'END']) for (const i of starts.keys()) rows.set(`when,${i},${name}`, distance2(ends.RULE[i], ends[name][i]));

  // One walker, its reader traced out: read at every hop, beside five reads at the end of a frame.
  const means = [];
  for (const read of [every, frameEnd]) for (const m of [0, 1]) {
    const crew = await host.makeCrew({ side: 3, marks: [m], law: lawAt(1, read, never) }), list = [];
    for (const k of range(27)) for (const spin of ['+z', '-z']) {
      const wave = [Math.floor(k / 9), Math.floor(k / 3) % 3, k % 3];
      for (const x of range(V)) for (const c of [0, 1]) {
        const z = times(waveAt(wave, x), SPINS[spin][c]);
        crew.state.set([z[0] / Math.sqrt(V), z[1] / Math.sqrt(V)], 2 * (2 * x + c));
      }
      await crew.beat();
      list.push(crew.state.slice());
    }
    means.push(list);
  }
  for (const i of range(54)) {
    const [a0, a1, b0, b1] = means.map((list) => list[i]), a = [a0, a1], b = [b0, b1], k = Math.floor(i / 2);
    const between = (x, y) => x.reduce((sum, p) => sum + y.reduce((s, q) => s + overlap2(p, q) / 4, 0), 0);
    rows.set(`lone,${Math.floor(k / 9)}${Math.floor(k / 3) % 3}${k % 3},${i % 2},KM`, between(a, a) + between(b, b) - 2 * between(a, b));
  }
  return rows;
}
function productWithOwn(F, n) { // F F+
  const R = new Float64Array(2 * n * n);
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
    let re = 0, im = 0;
    for (let p = 2 * n * a, q = 2 * n * b, end = p + 2 * n; p < end; p += 2, q += 2) {
      re += F[p] * F[q] + F[p + 1] * F[q + 1];
      im += F[p + 1] * F[q] - F[p] * F[q + 1];
    }
    R[2 * (n * a + b)] = re;
    R[2 * (n * a + b) + 1] = im;
  }
  return R;
}

// The rows of ENCOUNTER-2: three walkers, 27 x 27 places relative to the third, with three spins and three readers' bits.
// An end is a state over 64 (a + 27 b) + 8 spins + bits.
const BASE = [
  ...plainPairs.map(([k1, s1, k2, s2]) => [k1, s1, k2, s2, '+z']),
  [[1, 1, 2], '+x', [1, 2, 2], '+y', '-z'], [ZERO, '+z', ZERO, '+z', '-z'],
  [ONE, '+x', ONE, '+y', '-z'], [[1, 1, 1], '+z', [1, 1, 1], '+z', '+z'],
];
const SUM = range(27).map((s) => range(27).map((t) => placeAt(coordinates(s, 3).map((v, a) => v + coordinates(t, 3)[a]), 3)));
const MINUS = range(27).map((s) => placeAt(coordinates(s, 3).map((v) => -v), 3));

async function ends2() {
  const only = (...who) => lawAt(3, () => READ, (h, pair) => (who.includes(pair.join('')) ? READ : 0))[0];
  const all = only('01', '02', '12'), alone = only();
  // Three walkers on one place: each pair meets (PAIR), or the three turn by the product of their three values (SET, SETM).
  const maps = {
    PAIR: [all], SET: [all, READ], SETM: [all, -READ], FREE: [alone],
    TWO12: [only('01')], TWO13: [only('02')], TWO23: [only('12')],
  };
  const starts = BASE.map(([k1, s1, k2, s2, s3]) => {
    const state = new Float64Array(2 * 729 * 8);
    for (const p of range(729)) for (const c of range(8)) {
      const spins = times(times(SPINS[s1][c >> 2], SPINS[s2][(c >> 1) & 1]), SPINS[s3][c & 1]);
      const z = times(times(waveAt(k1, p % 27), waveAt(k2, Math.floor(p / 27))), spins);
      state.set([z[0] / 27, z[1] / 27], 2 * (8 * p + c));
    }
    return state;
  });
  const ends = {}, turned = {};
  for (const [name, [law, three]] of Object.entries(maps)) {
    ends[name] = BASE.map(() => new Float64Array(2 * 729 * 64));
    turned[name] = BASE.map(() => new Float64Array(2 * 729 * 64));
    for (const m of range(8)) {
      const marks = [m >> 2, (m >> 1) & 1, m & 1], what = { side: 3, relative: [0, 0, 0], marks };
      const crew = await host.makeCrew({ ...what, law });
      if (three) writeThree(crew, await host.makeCrew({ ...what, law: alone }), three);
      for (const i of starts.keys()) {
        crew.state.set(starts[i]);
        await crew.beat();
        const end = crew.state, X = ends[name][i], Y = turned[name][i];
        for (let p = 0; p < 729 * 8; p++) for (let b = 0; b < 8; b++) {
          const share = (odd(b & m) ? -1 : 1) / 8;
          X[2 * (8 * p + b)] += share * end[2 * p];
          X[2 * (8 * p + b) + 1] += share * end[2 * p + 1];
          // the line of every read turned over is every mark turned over, and then the sign of each bit is put back
          const other = (odd(b & (7 - m)) ? -1 : 1) * (odd(b) ? -1 : 1) / 8;
          Y[2 * (8 * p + b)] += other * end[2 * p];
          Y[2 * (8 * p + b) + 1] += other * end[2 * p + 1];
        }
      }
    }
  }
  return { ...ends, REVP: turned.PAIR, REVS: turned.SETM };
}

// The set's turn is no law of the host's. The gate writes its matrix in the host's table of three: the host's own reads of
// three, from a crew that does not meet, times cos t - i sin t A A A, A the line.
function writeThree(crew, readers, t) {
  const r = 1 / Math.sqrt(3), A = [[[r, 0], [r, -r]], [[r, r], [-r, 0]]], [c, s] = turnOf(t);
  const recordOf = ({ memory, blockTables }) => {
    const at = new Uint32Array(memory.buffer)[blockTables[0] / 4 + 7];
    return new Float64Array(memory.buffer, at + 16, 8 * 8 * 4); // an entry is four doubles: its lane, and then its coefficient
  };
  const from = recordOf(readers), to = recordOf(crew);
  const reads = (i, j) => [from[4 * (8 * i + j) + 2], from[4 * (8 * i + j) + 3]];
  const turn = (i, j) => {
    const [re, im] = range(3).reduce((z, k) => times(z, A[(i >> (2 - k)) & 1][(j >> (2 - k)) & 1]), [1, 0]);
    return [(i === j ? c : 0) + s * im, -s * re];
  };
  for (const i of range(8)) for (const j of range(8)) {
    to.set(range(8).reduce((z, k) => plus(z, times(turn(i, k), reads(k, j))), [0, 0]), 4 * (8 * i + j) + 2);
  }
}

async function encounter2() {
  const rows = new Map(), ends = await ends2(), pairs = { 12: [0, 1], 13: [0, 2], 23: [1, 2] };

  // Walker w's own matrix between two ends. Both stand still under a move of all three, so it is a sum over the move d
  // of its own place, for the four values of its spin and bit: 27 x 16 numbers.
  const own = (w) => range(4).map((q) => ((q >> 1) << (5 - w)) | ((q & 1) << (2 - w)));
  const between = (w, X, Y) => {
    const out = new Float64Array(2 * 27 * 16), mine = own(w), rest = range(64).filter((c) => (c & mine[3]) === 0);
    for (let d = 0; d < 27; d++) for (let q = 0; q < 4; q++) for (let r = 0; r < 4; r++) {
      let re = 0, im = 0;
      for (let b = 0; b < 27; b++) for (let a = 0; a < 27; a++) {
        const p = 64 * (a + 27 * b) + mine[q];
        const t = 64 * ((w === 1 ? a : SUM[a][d]) + 27 * (w === 0 ? b : SUM[b][d])) + mine[r];
        for (let i = 0; i < rest.length; i++) {
          const x = 2 * (p + rest[i]), y = 2 * (t + rest[i]);
          re += X[x] * Y[y] + X[x + 1] * Y[y + 1];
          im += X[x + 1] * Y[y] - X[x] * Y[y + 1];
        }
      }
      out.set([re, im], 2 * (16 * d + 4 * q + r));
    }
    return out;
  };
  const kept = new Map(), ownOf = (name, i, w) => {
    const key = `${name}${i}.${w}`;
    if (!kept.has(key)) kept.set(key, between(w, ends[name][i], ends[name][i]));
    return kept.get(key);
  };
  // The matrix of the three readers' bits, and the same on one and on two of them.
  const bitsOf = (X) => {
    const all = new Float64Array(128);
    for (let p = 0; p < 729 * 8; p++) for (let b = 0; b < 8; b++) for (let d = 0; d < 8; d++) {
      const x = 2 * (8 * p + b), y = 2 * (8 * p + d);
      all[2 * (8 * b + d)] += X[x] * X[y] + X[x + 1] * X[y + 1];
      all[2 * (8 * b + d) + 1] += X[x + 1] * X[y] - X[x] * X[y + 1];
    }
    const two = Object.fromEntries(Object.entries(pairs).map(([name, ks]) => [name, keepBits(all, 3, ks)]));
    return { all, one: range(3).map((k) => keepBits(all, 3, [k])), two };
  };
  const far = (A, B) => sumOfSquares(less(A, B)), others = (k) => range(3).filter((j) => j !== k);
  const nameOf = (ks) => ks.map((k) => k + 1).join('');

  for (const i of BASE.keys()) {
    const end = (name) => ends[name][i];
    for (const [x, y] of [['PAIR', 'SET'], ['SET', 'SETM']]) {
      rows.set(`D,${i},${x},${y}`, distance2(end(x), end(y)));
      for (const w of range(3)) {
        rows.set(`S,${i},${x},${y},${w + 1}`, far(ownOf(x, i, w), ownOf(y, i, w)) / 27);
        rows.set(`P,${i},${x},${y},${nameOf(others(w))}`,
          (sumOfSquares(ownOf(x, i, w)) + sumOfSquares(ownOf(y, i, w)) - 2 * sumOfSquares(between(w, end(x), end(y)))) / 27);
      }
    }
    const pair = bitsOf(end('PAIR')), set = bitsOf(end('SET')), free = bitsOf(end('FREE')), two = bitsOf(end('TWO12'));
    for (const k of range(3)) rows.set(`R1,${i},${k + 1}`, far(pair.one[k], set.one[k]));
    for (const t in pairs) rows.set(`R2,${i},${t}`, far(pair.two[t], set.two[t]));
    rows.set(`R3,${i}`, far(pair.all, set.all));
    for (const [name, r] of Object.entries({ PAIR: pair, SET: set, FREE: free })) {
      rows.set(`K,${i},${name}`, far(r.all, besideBits(3, r.one.map((M, k) => [M, [k]]))));
      if (name !== 'FREE') for (const k of range(3)) {
        rows.set(`B,${i},${name},${k + 1}`, far(r.all, besideBits(3, [[r.two[nameOf(others(k))], others(k)], [r.one[k], [k]]])));
      }
    }
    rows.set(`J2,${i},TWO12`, far(two.two[12], besideBits(2, [[two.one[0], [0]], [two.one[1], [1]]])));
    for (const [name, w] of [['FREE', 0], ['FREE', 1], ['FREE', 2], ['TWO12', 2], ['TWO13', 1], ['TWO23', 0]]) {
      rows.set(`W,${i},${name},${w + 1}`, 1 - sumOfSquares(ownOf(name, i, w)) / 27);
    }
    rows.set(`D,${i},PAIR,REVP`, distance2(end('PAIR'), end('REVP')));
    rows.set(`D,${i},SETM,REVS`, distance2(end('SETM'), end('REVS')));
    for (const name of ['PAIR', 'SET']) for (const t in pairs) {
      rows.set(`T,${i},${name},${t}`, distance2(end(name), exchanged(end(name), pairs[t])));
    }
  }
  return rows;
}
// Two of the three walkers exchanged. Places are told from the third, so its place is taken out again.
function exchanged(X, [a, b]) {
  const out = new Float64Array(X.length), order = [0, 1, 2];
  [order[a], order[b]] = [b, a];
  const spot = (q, k) => order.reduce((x, j) => 2 * x + ((q >> (k + 2 - j)) & 1), 0) << k; // the spins, k = 3, or the bits, k = 0
  for (let p = 0; p < 729; p++) {
    const at = [p % 27, Math.floor(p / 27), 0], back = MINUS[at[order[2]]];
    const from = 64 * (SUM[at[order[0]]][back] + 27 * SUM[at[order[1]]][back]);
    for (let q = 0; q < 64; q++) {
      const x = 2 * (from + spot(q, 3) + spot(q, 0));
      out.set(X.subarray(x, x + 2), 2 * (64 * p + q));
    }
  }
  return out;
}

async function record() {
  const records = [
    // a folder of the record, how many of its rows a rule of walkers on one place holds, and the bar it has for a row
    { folder: 'a9b_encounter', made: encounter1, named: 224, bar: (key) => (key.startsWith('lone') ? 20000 : 90000) * U },
    { folder: 'a9b_encounter2', made: encounter2, named: 900, bar: () => 240000 * U },
  ];
  const found = [], worst = new Map(); // by the bar
  for (const { folder, made, named, bar } of records) {
    const mine = await made(), file = join(HERE, '../../conformance/unify', folder, 'run1/rows.csv');
    let rows = 0, past = 0;
    for (const line of readFileSync(file, 'utf8').trim().split('\n')) {
      const comma = line.lastIndexOf(','), key = line.slice(0, comma);
      if (!mine.has(key)) continue;
      const most = bar(key), off = Math.abs(mine.get(key) - Number(line.slice(comma + 1)));
      rows++;
      if (!(off <= most)) past++;
      worst.set(most, Math.max(off, worst.get(most) ?? 0));
    }
    found.push({ named, rows, past });
  }
  return {
    ok: found.every(({ named, rows, past }) => rows === named && past === 0),
    read: `${found.map(({ rows, named }) => `${rows} of the ${named}`).join(' and ')} rows of ENCOUNTER-1 and ENCOUNTER-2`,
    number: `${found.map(({ past }) => past).join(' and ')} past the bar; the largest differences, of one, two and three walkers, `
      + [...worst.values()].map(short).join(', '),
    bar: [...worst.keys()].map(short).join(', '),
  };
}

// ---- G4: links -----------------------------------------------------------------------------------------------------------

// A turn for each hop, axis and place, and its q-th power for a walker of charge q: turns[j][hop][axis][s] is what walker j
// takes from s to the next place.
const power = (z, q) => range(Math.abs(q)).reduce((w) => times(w, q < 0 ? conj(z) : z), [1, 0]);
const someLinks = (V, next) => range(15).map(() => range(3).map(() => range(V).map(() => turnOf(6 * next()))));
const taken = (links, charges) => charges.map((q) => links.map((axes) => axes.map((list) => list.map((z) => power(z, q)))));

// The host's matrix for a hop that ended at s: the half of the spin along the axis came by one way and the other half by the other.
function fieldOf(side, turns) {
  return (hop, j, s) => {
    const { axis, size } = beat[hop], links = turns[j][hop][axis];
    const p = range(size).reduce((z, i) => times(z, links[further(s, side, axis, i - size)]), [1, 0]);
    const m = range(size).reduce((z, i) => times(z, conj(links[further(s, side, axis, i)])), [1, 0]);
    const u = [(p[0] + m[0]) / 2, (p[1] + m[1]) / 2], v = [(p[0] - m[0]) / 2, (p[1] - m[1]) / 2];
    if (axis === 2) return [...p, 0, 0, 0, 0, ...m];
    return axis === 0 ? [...u, ...v, ...v, ...u] : [...u, v[1], -v[0], -v[1], v[0], ...u];
  };
}

async function links() {
  const names = ['electron', 'up0', 'positron', 'down1', 'up2'];
  const cases = [
    { side: 7, charges: [1], marks: [0] }, // 343 places: two runs of links
    { side: 7, charges: [1, -2], marks: [0, 1] },
    { side: 3, charges: [1, 1, -1], marks: [0, 1, 0] },
    { side: 2, charges: [1, -1, 2, 1, -1], marks: [0, 1, 0, 0, 1] }, // five walkers: two passes of the rule before the links
  ];
  const read = [];
  for (const [i, { side, charges, marks }] of cases.entries()) {
    const N = charges.length, V = side ** 3, next = random(40 + i), list = someLinks(V, next), turns = taken(list, charges);
    const what = { words: wordsOf(names.slice(0, N)), side, marks }, n = 2 ** N * V ** N, start = startOf(n, 50 + i);
    const bar = U * (hostRounds(N) + linkRounds(N) + secondRounds(N, { links: true }) + turnsApart(N));

    // beside the second writing
    const out = await afterBeat({ ...what, field: fieldOf(side, turns) }, start), walk = new second.Walk(N, side);
    load(walk, start);
    const words = names.slice(0, N).map((name) => WORD[name][1]);
    walk.beat((h) => second.wordsIn(Math.floor(h / 5), words), () => marks, (h, j) => (axis, s) => turns[j][h][axis][s]);

    // the links and the walkers turned together, place by place, by a turn g: u(s) becomes g(s + 1) u(s) / g(s)
    const g = range(V).map(() => turnOf(6 * next()));
    const moved = list.map((axes) => axes.map((row, axis) => row.map((z, s) => times(times(g[further(s, side, axis, 1)], z), conj(g[s])))));
    const turned = (state) => {
      const to = new Float64Array(state.length), D = 2 ** N;
      for (let p = 0; p < V ** N; p++) {
        const z = standing(p, N, V).reduce((w, s, j) => times(w, power(g[s], charges[j])), [1, 0]);
        for (let c = 0; c < D; c++) to.set(times(z, [state[2 * (D * p + c)], state[2 * (D * p + c) + 1]]), 2 * (D * p + c));
      }
      return to;
    };
    // Two runs. For each unit of charge a link that is crossed has two products more, its power has one on each side, and g stands
    // beside its own conjugate; and g turns the state twice.
    const charge = charges.reduce((sum, q) => sum + Math.abs(q), 0);
    const gaugeBar = U * (2 * (hostRounds(N) + linkRounds(N)) + charge * (CROSSED * (4 * PRODUCT + 4) + 2 * PRODUCT));
    const same = await afterBeat({ ...what, field: fieldOf(side, taken(moved, charges)) }, turned(start));
    moved.forEach((axes, hop) => { axes[1][5] = list[hop][1][5]; }); // the control: one link left as it was, at every hop
    const missed = await afterBeat({ ...what, field: fieldOf(side, taken(moved, charges)) }, turned(start));
    const expected = turned(out);
    read.push({ n, number: apartFrom(walk, out), bar, gauge: gap(same, expected), gaugeBar, control: gap(missed, expected) });
  }
  const most = (key) => read.map((row) => short(row[key])).join(', ');
  return {
    ok: read.every((row) => row.number <= row.bar && row.gauge <= row.gaugeBar && row.control > row.gaugeBar),
    read: `${read.length} crews of one, two, three and five walkers in a field that differs at every link and every hop, `
      + `${many(read.reduce((sum, row) => sum + row.n, 0))} amplitudes`,
    number: `2-norm from the second writing ${most('number')}; links and walkers turned together ${most('gauge')}`,
    bar: `${most('bar')}; ${most('gaugeBar')}`,
    more: `one link left unturned ${most('control')}`,
  };
}

// ---- G5: the crew held three ways ------------------------------------------------------------------------------------------

async function threeWays() {
  // One parity class beside the box: every double has the same bits, and the box has nothing off the class.
  const classes = [], names = ['electron', 'up1', 'positron'];
  for (const [N, side, field] of [[1, 6], [2, 6], [3, 4], [2, 4, true]]) {
    const S = side / 2, D = 2 ** N, what = { words: wordsOf(names.slice(0, N)), side, marks: [0, 1, 0].slice(0, N) };
    // a walker's place u of the class, after a hop, is 2 u + p on the box: p is odd after an odd count of hops of one
    const p = (hop, a) => beat.slice(0, hop + 1).filter(({ axis, size }) => axis === a && size === 1).length % 2;
    const ofBox = (u, hop) => placeAt(coordinates(u, S).map((v, a) => 2 * v + p(hop, a)), side);
    const matrix = field && fieldOf(side, taken(someLinks(side ** 3, random(61)), [1, -1]));
    const box = await host.makeCrew({ ...what, ...(field && { field: matrix }) });
    const half = await host.makeCrew({ ...what, parityClass: true, ...(field && { field: (hop, j, u) => matrix(hop, j, ofBox(u, hop)) }) });
    const tuples = half.state.length / (2 * D), start = startOf(tuples * D, 60 + N);
    const places = range(tuples).map((i) => standing(i, N, S ** 3).reduce((sum, u, j) => sum + ofBox(u, -1) * side ** (3 * j), 0));
    half.state.set(start);
    places.forEach((at, i) => box.state.set(start.subarray(2 * D * i, 2 * D * (i + 1)), 2 * D * at));
    await box.beat();
    await half.beat();
    const onClass = new Float64Array(start.length), rest = box.state.slice();
    places.forEach((at, i) => {
      onClass.set(rest.subarray(2 * D * at, 2 * D * (at + 1)), 2 * D * i);
      rest.fill(0, 2 * D * at, 2 * D * (at + 1));
    });
    classes.push({ doubles: rest.length, apart: bitsApart(onClass, half.state), off: rest.reduce((sum, x) => sum + (x !== 0), 0) });
  }

  // Relative places at a momentum K = 2 pi n / side beside all places: a wave e^(i K.x) of the last walker.
  const momenta = [];
  for (const [N, side, n, parityClass] of [
    [1, 6, [1, 2, 5], true], [2, 3, [1, 0, 2], false], [2, 6, [1, 2, 3], true], [3, 3, [2, 1, 1], false], [3, 4, [1, 3, 2], true],
  ]) {
    const S = parityClass ? side / 2 : side, V = S ** 3, D = 2 ** N, K = n.map((m) => (2 * Math.PI * m) / side);
    const what = { words: wordsOf(names.slice(0, N)), side, parityClass, marks: [0, 1, 1].slice(0, N) };
    const start = startOf(V ** (N - 1) * D, 70 + N);
    const spread = (state) => {
      const all = new Float64Array(2 * V ** N * D);
      for (let p = 0; p < V ** N; p++) {
        const at = standing(p, N, V).map((s) => coordinates(s, S)), last = at[N - 1];
        const from = at.slice(0, -1).reduce((sum, x, j) => sum + placeAt(x.map((v, a) => v - last[a]), S) * V ** j, 0);
        const waves = last.reduce((sum, v, a) => sum + n[a] * v * (parityClass ? 2 : 1), 0) % side; // a whole number, so the angle is small
        const [c, s] = turnOf((2 * Math.PI * waves) / side), z = [c / Math.sqrt(V), s / Math.sqrt(V)];
        for (let l = 0; l < D; l++) all.set(times(z, [state[2 * (D * from + l)], state[2 * (D * from + l) + 1]]), 2 * (D * p + l));
      }
      return all;
    };
    // both runs, the phase of the last walker, and the wave twice: three roundings of an angle up to 2 pi, a cosine and a sine
    // within 2, their division by sqrt V, and a product
    const bar = U * (2 * hostRounds(N) + momentumRounds(K) + 2 * (3 * 2 * Math.PI + 2 + 2 + PRODUCT));
    const all = await afterBeat(what, spread(start)), still = await afterBeat({ ...what, relative: [0, 0, 0] }, start);
    momenta.push({ number: gap(spread(await afterBeat({ ...what, relative: K }, start)), all), bar, control: gap(spread(still), all) });
  }
  const list = (key) => momenta.map((row) => short(row[key])).join(', '), total = (key) => classes.reduce((sum, row) => sum + row[key], 0);
  return {
    ok: total('apart') === 0 && total('off') === 0 && momenta.every(({ number, bar, control }) => number <= bar && control > bar),
    read: `${classes.length} crews on a class, one of them in a field, ${many(total('doubles'))} doubles of their boxes, `
      + `and ${momenta.length} crews at a momentum`,
    number: `${total('apart')} doubles differ on the class and ${total('off')} off it are not 0; 2-norm at momentum K ${list('number')}`,
    bar: `0; ${list('bar')}`,
    more: `momentum zero in its place ${list('control')}`,
  };
}

// ---- G6: the record's contact ------------------------------------------------------------------------------------------------

async function contact() {
  const ANGLE = Math.PI / 24, read = [];
  const orders = { 2: [[0, 1], [1, 0]], 3: [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]] };
  const signOf = (order) => pairsOf(order.length).reduce((sign, [j, k]) => (order[j] > order[k] ? -sign : sign), 1);
  // The record's own table of n walkers, six pulses a beat (walkers.mjs, collective_spin.mjs). A basis vector grows by a spin at a
  // time, as two terms: a spin within 3, a coefficient within 2, its product, a complex product and the sum. The d vectors of the
  // basis, each with its turn, which is within 12, make the matrix: two products a term and the sum of d.
  const contactRounds = (n) => {
    const d = 2 ** n, vector = range(n).reduce((e) => Math.SQRT2 * (e + 7 + PRODUCT), 0);
    const table = 2 * Math.sqrt(d) * vector + 12 + (2 * PRODUCT + d - 1) * d;
    return overHops(15, (hop) => n * hopOf(hop)) + 6 * ((PRODUCT + d - 1) * Math.sqrt(d) + table);
  };
  for (const [N, side, charge] of [[2, 3, -1 / 3], [2, 4, 2 / 3], [3, 3, -1 / 3], [3, 3, 2 / 3], [3, 2, 1]]) {
    const V = side ** 3, D = 2 ** N, bar = U * (contactRounds(N) + hostRounds(N) + turnsApart(N, 6));
    const theirs = await contactWalkers({ N, L: side, theta: ANGLE, q: charge });
    for (const kind of [1, -1]) {
      // a state that an exchange of two walkers keeps (1) or turns the sign of (-1); the generator's numbers have 32 bits, so the
      // sums are exact and so is the state's kind
      const some = Float64Array.from({ length: 2 * D * V ** N }, random(80 + N + side)), start = new Float64Array(some.length);
      for (let p = 0; p < V ** N; p++) for (let c = 0; c < D; c++) {
        const at = standing(p, N, V);
        for (const order of orders[N]) {
          const q = order.reduce((sum, v, j) => sum + at[v] * V ** j, 0);
          const l = order.reduce((x, v) => 2 * x + ((c >> (N - 1 - v)) & 1), 0);
          const sign = kind === 1 ? 1 : signOf(order), from = 2 * (D * q + l), to = 2 * (D * p + c);
          start[to] += sign * some[from];
          start[to + 1] += sign * some[from + 1];
        }
      }
      const size = norm(start);
      for (let i = 0; i < start.length; i++) start[i] /= size;
      theirs.state.set(start);
      await theirs.beat();
      const end = theirs.state.slice();
      // its pulses stand after the second and the third hop of a frame, and read no walker
      const at = (angle) => afterBeat({ side, law: lawAt(N, () => 0, (h) => (h % 5 === 1 || h % 5 === 2 ? angle : 0)) }, start);
      const strength = (sign) => ANGLE * (charge - (1 - sign) / 2);
      const number = gap(await at(strength(kind)), end), control = gap(await at(strength(-kind)), end);
      read.push({ N, n: start.length / 2, number, bar, control });
    }
    await theirs.close();
  }
  const most = (key) => [2, 3].map((n) => short(Math.max(...read.filter((row) => row.N === n).map((row) => row[key])))).join(', ');
  return {
    ok: read.length === 10 && read.every(({ number, bar, control }) => number <= bar && control > bar),
    read: `${read.length} beats of two and three walkers, both kinds, ${many(read.reduce((s, r) => s + r.n, 0))} amplitudes`,
    number: `2-norm from the record's contact at its own strength, two and three walkers, at most ${most('number')}`,
    bar: most('bar'),
    more: `at the other kind's strength at least ${short(Math.min(...read.map(({ control }) => control)))}`,
  };
}

// ---- G7: the current ---------------------------------------------------------------------------------------------------------

// Sums that keep what each addition drops, so a sum is within two roundings however many its terms.
class Sums {
  constructor(n) { this.sum = new Float64Array(n); this.rest = new Float64Array(n); }
  add(i, x) {
    const s = this.sum[i], t = s + x;
    this.rest[i] += Math.abs(s) >= Math.abs(x) ? s - t + x : x - t + s;
    this.sum[i] = t;
  }
  at(i) { return this.sum[i] + this.rest[i]; }
}

async function current() {
  const read = [];
  for (const [i, { names, side, marks, charges, parityClass = false }] of [
    { names: ['electron'], side: 6, marks: [0], charges: [1] },
    { names: ['electron', 'positron'], side: 3, marks: [0, 1], charges: [1, -1] },
    { names: ['up0', 'down0'], side: 4, marks: [0, 0] },
    { names: ['electron', 'electron', 'positron'], side: 3, marks: [0, 1, 0] },
    { names: ['up0', 'up1', 'down2'], side: 6, marks: [0, 0, 0], parityClass: true },
  ].entries()) {
    const N = names.length, V = side ** 3, D = 2 ** N, q = names.map((name) => CHARGE[name]);
    const held = parityClass ? side / 2 : side, W = held ** 3; // the side held, and a walker's places
    const field = charges && fieldOf(side, taken(someLinks(V, random(90 + i)), charges));
    const crew = await host.makeCrew({ words: wordsOf(names), side, marks, parityClass, ...(field && { field }) });
    const tuples = crew.state.length / (2 * D), offset = [0, 0, 0];
    crew.state.set(startOf(tuples * D, 95 + i));
    const where = (u) => coordinates(u, held).map((v, a) => (parityClass ? 2 * v + offset[a] : v));

    const chargeAt = () => {
      const sums = new Sums(V), state = crew.state;
      for (let p = 0; p < tuples; p++) {
        let weight = 0;
        for (let k = 2 * D * p; k < 2 * D * (p + 1); k++) weight += state[k] ** 2;
        standing(p, N, W).forEach((u, j) => sums.add(placeAt(where(u), side), q[j] * weight));
      }
      return sums;
    };
    // what each link carries, and the same with a hop of two places counted on one link alone: the control
    const carried = range(3).map(() => new Sums(V)), oneLink = range(3).map(() => new Sums(V));
    const before = chargeAt();
    for (const [hop, { axis, size }] of beat.entries()) {
      for (const operation of crew.operations(hop)) {
        if (operation.kind === 'hop') {
          const j = operation.walker, bit = 2 ** (N - 1 - j), state = crew.state;
          for (let p = 0; p < tuples; p++) {
            // the weight of walker j's spin here, and how much more of it lies along the axis than against it
            let weight = 0, along = 0;
            for (let c = 0; c < D; c++) if (!(c & bit)) {
              const a = 2 * (D * p + c), b = a + 2 * bit, [x, y, z, w] = [state[a], state[a + 1], state[b], state[b + 1]];
              weight += x * x + y * y + (z * z + w * w);
              along += [2 * (x * z + y * w), 2 * (x * w - y * z), x * x + y * y - (z * z + w * w)][axis];
            }
            const from = placeAt(where(standing(p, N, W)[j]), side);
            for (let k = 0; k < size; k++) for (const sums of k ? [carried] : [carried, oneLink]) {
              sums[axis].add(further(from, side, axis, k), (q[j] * (weight + along)) / 2);
              sums[axis].add(further(from, side, axis, -k - 1), (-q[j] * (weight - along)) / 2);
            }
          }
        }
        await crew.run([operation]);
      }
      if (size === 1) offset[axis] ^= 1;
    }
    const after = chargeAt();
    const came = (sums, s) => range(3).reduce((sum, axis) => sum + sums[axis].at(further(s, side, axis, -1)) - sums[axis].at(s), 0);
    const miss = (sums) => Math.max(...range(V).map((s) => Math.abs(after.at(s) - before.at(s) - came(sums, s))));
    // The state's own rounding, twice for a square. And the gate's sums: a weight is 2 D squares at most, its charge, a sum that keeps
    // what it drops and the last line's, 2 D + 12 in all, and a walker's weight is met on 18 links in a beat and at two places.
    const rounds = 2 * (hostRounds(N) + (field ? linkRounds(N) : 0)) + (CROSSED + 2) * (2 * D + 12);
    const bar = U * rounds * q.reduce((sum, v) => sum + Math.abs(v), 0);
    read.push({ places: V, number: miss(carried), bar, control: miss(oneLink) });
  }
  const list = (key) => read.map((row) => short(row[key])).join(', ');
  return {
    ok: read.every(({ number, bar, control }) => number <= bar && control > bar),
    read: `${many(read.reduce((sum, row) => sum + row.places, 0))} places of ${read.length} crews of one to three walkers, `
      + 'two of them in a field and one on a class',
    number: `the charge that came and went, at most ${list('number')} off`,
    bar: list('bar'),
    more: `a hop of two places on one link ${list('control')}`,
  };
}

// ---- G8, G9: how far a beat reaches --------------------------------------------------------------------------------------------

const ring = (x, L) => Math.min(((x % L) + L) % L, ((-x % L) + L) % L); // how far round a ring of L

async function reach() {
  // two walkers from one place, on the class of side 14, read after each frame
  const side = 14, S = side / 2, V = S ** 3;
  const crew = await host.makeCrew({ words: wordsOf(['electron', 'positron']), side, parityClass: true, marks: [0, 1] });
  crew.state[2 * 1] = 0.6;
  crew.state[2 * 2 + 1] = 0.8;
  const far = [0, 0, 0], offset = [0, 0, 0];
  let outside = 0, notZero = 0, inside = 0, control = 0;
  for (const [hop, { axis, size }] of beat.entries()) {
    await crew.run(crew.operations(hop));
    far[axis] += size;
    offset[axis] = (offset[axis] + size) % 2;
    if (hop % 5 !== 4) continue;
    const beyond = (most) => range(V).map((u) => coordinates(u, S).some((v, a) => ring(2 * v + offset[a], side) > most[a]));
    const state = crew.state, out = beyond(far), five = beyond([5, 5, 5]);
    for (let p = 0; p < V * V; p++) {
      let some = 0;
      for (let k = 8 * p; k < 8 * (p + 1); k++) some += state[k] !== 0;
      const [u, v] = [p % V, Math.floor(p / V)];
      if (out[u] || out[v]) { outside += 8; notZero += some; } else inside += some;
      if (hop === 14 && (five[u] || five[v])) control += some;
    }
  }
  return {
    ok: outside > 0 && inside > 0 && notZero === 0 && control > 0 && far.every((v) => v === 6),
    read: `${many(outside)} doubles outside two half-cells a frame on an axis, six in the beat, after each frame, two walkers on side 14`,
    number: `${notZero} are not 0`,
    bar: 0,
    more: `beyond a reach of five ${many(control)} are not 0`,
  };
}

async function unfelt() {
  // the first walker's own state after one frame, with a second walker beside it and without
  const side = 14, S = side / 2, V = S ** 3, spin1 = [0.6, 0.8], spin2 = [0.28, 0.96], n = 2 * V, frame = range(5);
  const alone = await host.makeCrew({ words: wordsOf(['electron']), side, parityClass: true, marks: [0] });
  alone.state.set([spin1[0], 0, spin1[1], 0]);
  for (const hop of frame) await alone.run(alone.operations(hop));
  const one = alone.state;
  // two runs, each state twice in a product; a sum over the other's places and spins; and the other's own start, of size one within 4
  const bar = U * (2 * (hostRounds(2, 5) + hostRounds(1, 5)) + 2 * PRODUCT + n + 4);
  const far = async (x) => { // the second walker x half-cells off on each axis
    const pair = await host.makeCrew({ words: wordsOf(['electron', 'positron']), side, parityClass: true, marks: [0, 1] });
    const there = placeAt(x.map((v) => v / 2), S);
    for (const c of range(4)) pair.state[2 * (c + 4 * V * there)] = spin1[c >> 1] * spin2[c & 1];
    for (const hop of frame) await pair.run(pair.operations(hop));
    const state = pair.state, own = new Float64Array(2 * n * n);
    for (const y of range(V)) for (const t of [0, 1]) {
      const at = range(n).map((i) => 2 * (2 * (i & 1) + t + 4 * ((i >> 1) + V * y)));
      const held = at.map((k, i) => [i, state[k], state[k + 1]]).filter(([, a, b]) => a !== 0 || b !== 0);
      for (const [i, a, b] of held) for (const [j, c, d] of held) add(own, n, i, j, [a * c + b * d, b * c - a * d]);
    }
    let most = 0;
    for (const i of range(n)) for (const j of range(n)) {
      const [re, im] = times([one[2 * i], one[2 * i + 1]], [one[2 * j], -one[2 * j + 1]]), [a, b] = entry(own, n, i, j);
      most = Math.max(most, Math.abs(a - re), Math.abs(b - im));
    }
    return most;
  };
  const apart = [await far([6, 0, 0]), await far([6, 6, 6])], near = await far([4, 0, 0]);
  return {
    ok: apart.every((number) => number <= bar) && near > bar,
    read: `${many(2 * n * n)} entries of the first walker's state after a frame, the second six half-cells off on one axis and on three`,
    number: `the largest difference from the first alone ${apart.map(short).join(', ')}`,
    bar: short(bar),
    more: `the second four half-cells off, in reach, ${short(near)}`,
  };
}

// ---- G10, G11: exchange, and the way back ------------------------------------------------------------------------------------------

async function alike() {
  const side = 3, N = 3, V = 27, D = 8, n = D * V ** N, start = startOf(n, 101), bar = U * 2 * hostRounds(N);
  const swap = (state, [a, b]) => {
    const out = new Float64Array(state.length), order = [0, 1, 2];
    [order[a], order[b]] = [b, a];
    for (let p = 0; p < V ** N; p++) {
      const at = standing(p, N, V), q = order.reduce((sum, v, j) => sum + at[v] * V ** j, 0);
      for (let c = 0; c < D; c++) {
        const l = order.reduce((x, v) => 2 * x + ((c >> (2 - v)) & 1), 0);
        out.set(state.subarray(2 * (D * p + c), 2 * (D * p + c) + 2), 2 * (D * q + l));
      }
    }
    return out;
  };
  const off = async (marks, pair) => {
    const what = { words: wordsOf(['electron', 'electron', 'electron']), side, marks };
    return gap(swap(await afterBeat(what, start), pair), await afterBeat(what, swap(start, pair)));
  };
  const numbers = [await off([0, 0, 0], [0, 1]), await off([1, 1, 1], [1, 2])], control = await off([0, 1, 0], [0, 1]);
  return {
    ok: numbers.every((number) => number <= bar) && control > bar,
    read: `two exchanges of three alike walkers, ${many(n)} amplitudes each`,
    number: `2-norm between the exchange before the beat and after it ${numbers.map(short).join(', ')}`,
    bar: short(bar),
    more: `with two marks unlike ${short(control)}`,
  };
}

async function whole() {
  const cases = [
    { names: ['electron', 'positron', 'electron'], side: 3, marks: [0, 1, 1] },
    { names: ['electron', 'positron'], side: 4, marks: [0, 1], inField: true },
    { names: ['electron', 'up1', 'down1'], side: 6, marks: [1, 0, 1], parityClass: true, K: [1, 2, 3].map((n) => (2 * Math.PI * n) / 6) },
    { names: ['positron', 'up0', 'up1', 'down2', 'electron'], side: 4, marks: [0, 1, 0, 0, 1], parityClass: true },
  ], read = [];
  for (const [i, { names, side, marks, parityClass = false, K, inField }] of cases.entries()) {
    const N = names.length, field = inField && fieldOf(side, taken(someLinks(side ** 3, random(110)), [1, -1]));
    const what = { words: wordsOf(names), side, marks, parityClass, ...(K && { relative: K }), ...(field && { field }) };
    const crew = await host.makeCrew(what), start = startOf(crew.state.length / 2, 111 + i);
    // each way the host's own, and how far the turns and the links are from size one
    const way = hostRounds(N) + turnsApart(N) + (field ? linkRounds(N) + 2 * CROSSED * N : 0) + (K ? momentumRounds(K) : 0);
    crew.state.set(start);
    await crew.beat();
    const kept = Math.abs(norm(crew.state) - 1), moved = gap(crew.state, start);
    await crew.beat({ back: true });
    read.push({ n: start.length / 2, kept, back: gap(crew.state, start), bar: U * 2 * way, moved });
  }
  const list = (key) => read.map((row) => short(row[key])).join(', ');
  return {
    ok: read.every(({ kept, back, bar, moved }) => kept <= bar && back <= bar && moved > bar),
    read: `${read.length} crews of two to five walkers out and back, ${many(read.reduce((sum, row) => sum + row.n, 0))} amplitudes: `
      + 'a box, a field, a momentum on a class, a class',
    number: `2-norm from the start ${list('back')}; the norm moved by ${list('kept')}`,
    bar: list('bar'),
    more: `the beat itself moves the state by ${list('moved')}`,
  };
}

// ---- G12: the refusals -------------------------------------------------------------------------------------------------------------

async function refusals() {
  // The maker of memories is replaced by one that keeps what it is asked for and makes none, so an edge of 3 GiB costs nothing.
  const Memory = WebAssembly.Memory;
  class Asked extends Error {}
  const answerTo = async (makeCrew, what) => {
    let pages = 0;
    WebAssembly.Memory = function ({ initial, maximum }) { pages = initial === maximum ? initial : NaN; throw new Asked(); };
    try { await makeCrew(what); return 'no answer'; } catch (error) {
      if (error instanceof Asked) return `${pages} pages`;
      return error.name === 'Refusal' && !pages ? error.what : `${error.name}: ${error.message}`;
    } finally { WebAssembly.Memory = Memory; }
  };
  const crewOf = (N, more) => ({ words: Array(N).fill(host.WORDS.electron), side: 4, ...more });
  const law = (...turn) => ({ reads: [[1, 0], turn.length ? turn : [0.6, 0.8]], meets: [[0.8, -0.6]] }); // of two walkers
  const laws = (n) => range(n).map(() => law()), lists = (n) => range(n).map(() => [0, 1]), still = () => [1, 0, 0, 0, 0, 0, 1, 0];

  // A crew that lives while the calls are refused: its bytes stay as they are.
  const alive = await host.makeCrew(crewOf(2)), digest = () => sha(new Uint8Array(alive.memory.buffer));
  alive.state.set(startOf(alive.state.length / 2, 121));
  await alive.beat();
  const before = digest();

  // Another kernel: the certified one with an empty section of its own behind it. It runs alike and has another digest.
  const folder = mkdtempSync(join(tmpdir(), 'crew-')), other = join(folder, 'crew.mjs');
  const withOther = async (what) => {
    copyFileSync(HOST, other);
    const kernel = readFileSync(join(HERE, 'kernel_walkers_simd.wasm'));
    writeFileSync(join(folder, 'kernel_walkers_simd.wasm'), Buffer.concat([kernel, Buffer.from([0, 2, 1, 120])]));
    return (await import(pathToFileURL(other))).makeCrew(what);
  };

  const refused = [
    ['kernel', crewOf(2), withOther],
    ['walkers', crewOf(0)], ['walkers', crewOf(7, { side: 2 })],
    ['class', crewOf(2, { side: 3, parityClass: true })], ['class', crewOf(1, { side: 1, parityClass: true })],
    ['side', crewOf(1, { side: 1 })], ['side', crewOf(2, { side: 1, relative: [0, 0, 0] })],
    ['field', crewOf(2, { relative: [0, 0, 0], field: still })],
    ...[2, 5, 14, 16].map((n) => ['count', crewOf(2, { law: laws(n) })]),
    ...[3, 14, 16].map((n) => ['count', crewOf(2, { marks: lists(n) })]),
    // a law of another crew's size, by its reads, by its meetings and by both, and such a list
    ...[{ reads: [[1, 0]] }, { meets: [] }].map((part) => ['count', crewOf(2, { law: { ...law(), ...part } })]),
    ['count', crewOf(3, { law: law() })], ['count', crewOf(2, { marks: [0, 1, 1] })],
    ['turn', crewOf(2, { law: law(1, 3.4e-8) })], ['turn', crewOf(2, { law: [law(), law(), law(NaN, 0)] })],
    ['turn', crewOf(2, { law: [...laws(14), { ...law(), meets: [[0.6, 0.6]] }] })],
    ['size', crewOf(2, { side: 290, relative: [0, 0, 0] })], ['size', crewOf(4, { side: 8, parityClass: true })],
    ['RangeError: one to 12 workers', crewOf(2, { workers: 13 })], // beside the eight: the scratch ends where the tables start
  ];
  const allowed = [ // and the crew as the gate counts its pages
    [crewOf(1), { N: 1, V: 64 }], [crewOf(6, { side: 2 }), { N: 6, V: 8 }], [crewOf(6, { side: 2, parityClass: true }), { N: 6, V: 1 }],
    [crewOf(2, { parityClass: true, field: still }), { N: 2, V: 8, field: true }], [crewOf(2, { law: law() }), { N: 2, V: 64 }],
    ...[1, 3, 15].map((n) => [crewOf(2, { law: laws(n) }), { N: 2, V: 64 }]),
    ...[1, 15].map((n) => [crewOf(2, { marks: lists(n) }), { N: 2, V: 64 }]),
    [crewOf(2, { law: law(1, 3.1e-8) }), { N: 2, V: 64 }], [crewOf(2, { workers: 12 }), { N: 2, V: 64 }],
    [crewOf(3, { side: 12, parityClass: true }), { N: 3, V: 216 }],
    [crewOf(1, { side: 361, law: range(15).map((i) => ({ reads: [turnOf(i)], meets: [] })) }), { N: 1, V: 361 ** 3, blocks: 15 }],
  ];
  // The edge is 49,152 pages. The last of the allowed and two walkers on relative places of side 290 are the closest crews on its two
  // sides: of all sides, all ways to hold them and all numbers of blocks, none stands between them.
  const [under, over] = [layoutOf(allowed.at(-1)[1]).pages, layoutOf({ N: 2, V: 290 ** 3, held: 1 }).pages];
  const wrong = [];
  try {
    for (const [what, crew, makeCrew = host.makeCrew] of refused) {
      const answer = await answerTo(makeCrew, crew);
      if (answer !== what) wrong.push(`${what}: ${answer}`);
      if (digest() !== before) wrong.push(`${what}: bytes changed`);
    }
    for (const [i, [crew, by]] of allowed.entries()) {
      const answer = await answerTo(host.makeCrew, crew);
      if (answer !== `${layoutOf(by).pages} pages`) wrong.push(`allowed call ${i + 1}: ${answer}`);
    }
  } finally { rmSync(folder, { recursive: true }); }

  // Beside the refusals: a crew takes one run at a time and none once it is closed, and a worker that fails ends the run and closes it.
  const answers = [], ask = async (...runs) => answers.push(...await Promise.all(runs.map((run) => Promise.race([
    run.then(() => 'it ran', ({ message }) => message), new Promise((done) => setTimeout(done, 20000, 'no answer in 20 s')),
  ]))));
  const two = crewOf(2, { workers: 2 }), crew = await host.makeCrew(two), failing = await host.makeCrew(two);
  await ask(crew.beat(), crew.beat());
  await crew.close();
  await ask(crew.beat());
  await ask(failing.run([{ kind: 'rule', hop: 0, pass: 2 ** 16, back: false }])); // groups a GiB away, past the end of the memory
  await ask(failing.beat());
  // Of two workers the second does not start. The crew is not made, and the first is ended too.
  spoiled = 1;
  await ask(host.makeCrew(two));
  spoiled = null;
  const due = ['it ran', 'the crew is running', 'the crew is closed', 'memory access out of bounds', 'the crew is closed',
    'a worker ended: 0'];
  due.forEach((answer, i) => { if (answers[i] !== answer) wrong.push(`run ${i + 1}: ${answers[i]}`); });
  if (running.size) wrong.push(`${running.size} workers left running`);

  return {
    ok: wrong.length === 0 && new Set(refused.map(([what]) => what)).size === 9 && under <= 49152 && over > 49152,
    read: `${refused.length} calls of the eight refusals and ${allowed.length} that are allowed, each with the pages it asks for; `
      + `3 GiB is 49,152 pages, and the closest crews ask for ${many(under)} and ${many(over)}; and ${due.length} runs: `
      + 'one at a time, none after a close or a failure, and none where a worker does not start',
    number: `${wrong.length} went wrong${wrong.length ? `, the first ${wrong[0]}`
      : '; no memory was made, and a crew beside them kept every byte'}`,
    bar: 0,
  };
}

// ---- G13: the cost -----------------------------------------------------------------------------------------------------------------

// One process, one crew, one beat to warm it, and the time of the next.
async function timed(workers) {
  const what = { words: wordsOf(['electron', 'positron', 'electron']), side: 8, parityClass: true, marks: [0, 1, 0] };
  const crew = await host.makeCrew({ ...what, workers });
  crew.state.set(startOf(crew.state.length / 2, 131));
  await crew.beat();
  const from = performance.now();
  await crew.beat();
  const ms = performance.now() - from;
  await crew.close();
  return [ms];
}
async function cost() {
  const BAR = 700, runs = []; // ms, from part 5 of the brief
  for (let i = 0; i < 5; i++) runs.push(...await otherProcess('beat:4').rows);
  const [one] = await otherProcess('beat:1').rows, median = [...runs].sort((a, b) => a - b)[2];
  return {
    ok: runs.length === 5 && median <= BAR,
    read: `${runs.length} processes, three walkers on the class of side 8, four workers`,
    number: `a beat in ${Math.round(median)} ms, the median of ${runs.map(Math.round).join(', ')}`,
    bar: `${BAR} ms`,
    more: `on one worker ${Math.round(one)} ms, ${one > BAR ? 'past the bar' : 'under the bar too'}`,
  };
}

// ---- G14: the words ----------------------------------------------------------------------------------------------------------------

async function words() {
  // The gate's own reading of a word, a string of five bits: a frame has the beat's sign where its step has the same, and else nothing.
  const all = range(32).map((w) => w.toString(2).padStart(5, '0')), list = (w) => [...w].map(Number);
  const read = (w, f) => (w[3] !== w[f] ? 0 : w[3] === '1' ? 1 : -1);
  const turn = (r) => (r ? [0.9986295347545738, r * 0.052335956242943835] : [1, 0]);
  const same = (a, b) => Object.is(a[0], b[0]) && Object.is(a[1], b[1]);
  let seen = 0, wrong = 0;
  const check = (good) => { seen++; if (!good) wrong++; };
  for (const w of all) for (const v of all) host.lawOfWords([list(w), list(v)]).forEach(({ reads, meets }, f) => {
    check(same(reads[0], turn(read(w, f))) && same(reads[1], turn(read(v, f))));
    check(same(meets[0], turn(read(w, f) * read(v, f))));
  });
  const six = [1, 2, 14, 22, 26, 30].map((i) => all[i]); // six words at once: every pair in its own place
  host.lawOfWords(six.map(list)).forEach(({ meets }, f) => pairsOf(6).forEach(([j, k], i) => {
    check(same(meets[i], turn(read(six[j], f) * read(six[k], f))));
  }));

  // the named words, bit for bit as ReadCharge.lean has them, and a positron as an electron turned over. No frame reads the fifth
  // bit, so the law alone does not show it.
  const { electron, neutrino, up, down, positron } = host.WORDS;
  const is = (word, bits) => check(word.length === 5 && word.every((bit, i) => bit === bits[i]));
  const steps = (c) => range(3).map((f) => (f === c ? 0 : 1));
  for (const [word, bits] of [[electron, '00001'], [neutrino, '00010'], [positron, '11110']]) is(word, list(bits));
  for (const c of range(3)) { is(up[c], [...steps(c), 1, 0]); is(down[c], [...steps(c), 0, 1]); }
  for (const w of all) is(host.antiparticle(list(w)), list(w).map((bit) => (bit ? 0 : 1)));

  // ReadCharge.frames_met: in how many frames two words meet, with the sign; taken from the host's table
  const met = (w, v) => host.lawOfWords([w, v]).reduce((sum, { meets: [[, s]] }) => sum + Math.sign(s), 0);
  check(met(electron, electron) === 3);
  for (const c of range(3)) check(met(electron, up[c]) === -2 && met(electron, down[c]) === 1);
  for (const c of range(3)) for (const d of range(3)) {
    check(met(up[c], up[d]) === (c === d ? 2 : 1));
    check(met(down[c], down[d]) === (c === d ? 1 : 0));
    check(met(up[c], down[d]) === (c === d ? 0 : -1));
  }
  for (const w of all) check(met(neutrino, list(w)) === 0);
  // ReadCharge.one_of_each_colour: what each frame reads of three quarks, one of each colour
  const sum = (three, f) => host.lawOfWords(three)[f].reads.reduce((total, [, s]) => total + Math.sign(s), 0);
  const signs = (w) => host.lawOfWords([w]).map(({ reads: [[, s]] }) => Math.sign(s));
  for (const [a, b, c] of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) for (const f of range(3)) {
    check(sum([up[a], up[b], down[c]], f) === signs(positron)[f] && signs(positron)[f] === 1);
    check(sum([up[a], down[b], down[c]], f) === 0);
  }
  // a word turned over is read the other way
  for (const w of all) check(signs(host.antiparticle(list(w))).every((s, f) => s === -signs(list(w))[f]));
  return {
    ok: seen > 0 && wrong === 0,
    read: `${many(seen)} rows: 32 words, their pairs, three frames, and the nine words that have names`,
    number: `${wrong} differ from the table the gate forms from the bits`,
    bar: 0,
  };
}

// ---- the run -------------------------------------------------------------------------------------------------------------------------

// Some parts run in a process of their own, which is this file with --part and prints its rows.
const PARTS = {
  six: async () => { const rows = []; for (const kind of KINDS) rows.push(await besideSecond(6, kind)); return rows; },
  'beat:4': () => timed(4),
  'beat:1': () => timed(1),
};
// A number that JSON has no name for, NaN above all, goes as a text, so that it comes back as itself and not as null.
const packed = (rows) => JSON.stringify(rows, (_, x) => (typeof x === 'number' && !Number.isFinite(x) ? String(x) : x));
const unpacked = (text) => JSON.parse(text, (_, x) => (['NaN', 'Infinity', '-Infinity'].includes(x) ? Number(x) : x));
function otherProcess(part) {
  const flags = ['--host', HOST, '--part', part];
  const child = spawn(process.execPath, [fileURLToPath(import.meta.url), ...flags], { stdio: ['ignore', 'pipe', 'inherit'] });
  const from = performance.now();
  let text = '', stopped = false;
  child.stdout.on('data', (chunk) => { text += chunk; });
  const rows = new Promise((done) => child.on('close', (code) => {
    if (!stopped) console.error(`  ${part}, in a process of its own: ${((performance.now() - from) / 1000).toFixed(1)} s`);
    done(code === 0 ? unpacked(text) : []);
  }));
  return { rows, stop() { stopped = true; child.kill(); } };
}

const TESTS = [
  ['G1', 'bits', bits], ['G2', 'rule', rule], ['G3', 'record', record], ['G4', 'links', links], ['G5', 'held three ways', threeWays],
  ['G6', 'contact', contact], ['G7', 'current', current], ['G8', 'reach', reach], ['G9', 'unfelt', unfelt], ['G10', 'alike', alike],
  ['G11', 'whole', whole], ['G12', 'refusals', refusals], ['G13', 'cost', cost], ['G14', 'words', words],
];
const line = (id, name, { ok, read, number, bar, more }) => (
  `${id.padEnd(4)}${name.padEnd(17)}${ok ? 'green' : 'RED  '}  read: ${read}. number: ${number}. bar: ${bar}.`
  + (more ? ` control: ${more}.` : ''));

// Runs the tests in order, and then prints their lines. G2's waits for the process beside this one, and G13 waits for it too, so
// that nothing of the gate's runs while it reads the time. With --first-red the first red line is the only one. Says whether all
// were green.
async function gate() {
  const firstRed = given('--first-red'), noCost = given('--no-cost'), only = valueOf('--only')?.split(',');
  const wanted = TESTS.filter(([id]) => !only || only.includes(id)), verdicts = [];
  const ends = (id, name, verdict) => {
    console.log(`${line(id, name, verdict)}\ncrew gates: ends at the first red test, ${id}`);
    return false;
  };
  const settle = async () => { // and the first red of --first-red, if there is one
    for (const row of verdicts) if (row[2].later) row[2] = await row[2].later();
    return firstRed && verdicts.find(([, , { ok }]) => !ok);
  };
  // a test that waits without end, for a worker that never comes, is red
  const late = () => new Promise((_, fail) => { setTimeout(fail, 600000, new Error('no end in ten minutes')); });
  for (const [id, name, test] of wanted) {
    if (noCost && id === 'G13') continue;
    if (id === 'G13' && await settle()) break;
    const from = performance.now();
    let verdict;
    try {
      verdict = await Promise.race([test({ quick: firstRed }), late()]);
    } catch (error) {
      verdict = { ok: false, read: 'not to its end', number: `${error.name}: ${error.message}`, bar: 'none' };
    }
    console.error(`  ${id}: ${((performance.now() - from) / 1000).toFixed(1)} s`);
    if (firstRed && verdict.ok === false) return ends(id, name, verdict);
    verdicts.push([id, name, verdict]);
  }
  const red = await settle();
  if (red) return ends(...red);
  for (const [id, name] of wanted) {
    const row = verdicts.find((other) => other[0] === id);
    console.log(row ? line(...row) : `${id.padEnd(4)}${name.padEnd(17)}left out (--no-cost)`);
  }
  const green = verdicts.filter(([, , { ok }]) => ok).length;
  console.log(`crew gates: ${green}/${verdicts.length}${verdicts.length < wanted.length ? ', and G13 left out' : ''}`);
  return verdicts.length > 0 && green === verdicts.length;
}

if (given('--part')) console.log(packed(await PARTS[valueOf('--part')]()));
else {
  const code = (await gate()) ? 0 : 1;
  process.stdout.write('', () => process.exit(code)); // once the lines are out, whatever the host has left running
}
