// The crew's walk: one to six labelled walkers that meet, on the certified kernel_walkers_simd.wasm.
//
// The kernel does two things for a crew. nw_shift hops one walker. nw_collide multiplies the spins of each set of
// walkers that share a place by a matrix its host writes. This file writes those matrices, so that each walker is read by
// its reader and each pair that meets reads each other, and it calls the two. Part 4 of briefs/CREW.md says all of it to
// the byte. lean/CIRISHolon/CrewTables.lean proves that these tables are the ruled rule.
//
//   import { makeCrew, WORDS } from './crew.mjs';
//   const crew = await makeCrew({ words: [WORDS.electron, WORDS.positron], side: 8, parityClass: true, workers: 4 });
//   crew.state.set(start);
//   await crew.beat();                  // out
//   await crew.beat({ back: true });    // and back to the start
//   await crew.close();
//
// A state is doubles, real then imaginary. Amplitude c + 2^N (s1 + V s2 + V^2 s3 ...) has the spins c, the first walker's
// the high bit, and the places s = x + S (y + S z) of the walkers, S the side held and V = S^3.
//
// No sine is formed here. Every turn comes in as two doubles, its cosine and its sine.

export const KERNEL = new URL('./kernel_walkers_simd.wasm', import.meta.url);
export const KERNEL_SHA256 = '40908bcdb86fd179636f23b6d7d721f62f225104c64c478dae768202aecb63a8';

// Node has the kernel on its disk and workers of its own. A page fetches the kernel and has the browser's workers.
const node = globalThis.process?.versions?.node
  ? { fs: await import('node:fs/promises'), threads: await import('node:worker_threads') }
  : null;

// ---- the beat ------------------------------------------------------------------------------------------------------

// Fifteen hops, [axis, weight], five a frame.
export const BEAT = [
  [0, 1], [1, 1], [2, 2], [1, 1], [0, 1],
  [1, 1], [2, 1], [0, 2], [2, 1], [1, 1],
  [2, 1], [0, 1], [1, 2], [0, 1], [2, 1],
];

// One, three or fifteen things for a beat, given out hop by hop: one for all, one a frame, or one a hop.
const byHop = (list) => BEAT.map((_, hop) => list[Math.floor((hop * list.length) / BEAT.length)]);

// ---- the words and their law ---------------------------------------------------------------------------------------

// The turn of one read: the nearest doubles of the cosine and the sine of pi / 60.
export const READ_COS = 0.9986295347545738;
export const READ_SIN = 0.052335956242943835;

// A word is five bits: the steps of frames 0, 1 and 2, the beat, and the second weak bit. up[c] and down[c] have colour c.
export const WORDS = {
  electron: [0, 0, 0, 0, 1],
  neutrino: [0, 0, 0, 1, 0],
  up: [[0, 1, 1, 1, 0], [1, 0, 1, 1, 0], [1, 1, 0, 1, 0]],
  down: [[0, 1, 1, 0, 1], [1, 0, 1, 0, 1], [1, 1, 0, 0, 1]],
  positron: [1, 1, 1, 1, 0],
};
export const antiparticle = (word) => word.map((bit) => 1 - bit);

// What one frame reads of a word: all of it, 1 or -1, or nothing, 0.
const signOf = (bit) => (bit ? 1 : -1);
export const readIn = (frame, word) => (signOf(word[3]) + signOf(word[frame])) / 2;

// The pairs k < l of n walkers, k in order and then l. A law lists its meetings in this order.
export const pairs = (n) => Array.from({ length: n }, (_, k) => k)
  .flatMap((k) => Array.from({ length: n - 1 - k }, (_, i) => [k, k + 1 + i]));

// A law is { reads, meets }: a turn for each walker's read and one for each pair's meeting. The law of the words is three
// of them, one a frame. A walker is read by r, its word in that frame, and two meet by r r'.
export function lawOfWords(words) {
  const turn = (r) => (r === 0 ? [1, 0] : [READ_COS, r * READ_SIN]);
  return [0, 1, 2].map((frame) => {
    const r = words.map((word) => readIn(frame, word));
    return { reads: r.map(turn), meets: pairs(words.length).map(([k, l]) => turn(r[k] * r[l])) };
  });
}

// ---- the matrix of a set of walkers --------------------------------------------------------------------------------

// A complex product, a and then b, in the kernel's own order.
const product = ([ar, ai], [br, bi]) => [ar * br + -ai * bi, ai * br + ar * bi];

// (1 + A) / 2 and (1 - A) / 2 by row and column, A the line (sigma_x + sigma_y + sigma_z) / sqrt 3.
const R = 0.5773502691896257; // the nearest double to 1 / sqrt 3
const halfOfLine = (k) => [
  [[(1 + k) * 0.5, 0], [k * 0.5, -k * 0.5]],
  [[k * 0.5, k * 0.5], [(1 - k) * 0.5, 0]],
];
const PLUS = halfOfLine(R), MINUS = halfOfLine(-R);

// The rule on the spins of a set of walkers that share a place: 2^n by 2^n, rows then columns. Along the line each spin
// is + or -. For each string of signs the reads and the pairs are one turn z, and the walkers' halves project on it.
// A walker whose mark is set is read the other way.
function matrixOf(set, law, marks) {
  const n = set.length, d = 1 << n, matrix = new Float64Array(2 * d * d);
  const bit = (x, k) => (x >> (n - 1 - k)) & 1; // the set's first walker is the high bit
  for (let e = 0; e < d; e++) {
    const sign = (k) => (bit(e, k) ? -1 : 1);
    let z = [1, 0];
    for (let k = 0; k < n; k++) {
      const [c, s] = law.reads[set[k]], mark = marks[set[k]] ? -1 : 1;
      z = product(z, [c, -mark * sign(k) * s]);
    }
    for (const [k, l] of pairs(n)) {
      const [c, s] = meetingOf(law, set[k], set[l]);
      z = product(z, [c, -sign(k) * sign(l) * s]);
    }
    for (let row = 0; row < d; row++) for (let column = 0; column < d; column++) {
      let v = z;
      for (let k = 0; k < n; k++) v = product(v, (bit(e, k) ? MINUS : PLUS)[bit(row, k)][bit(column, k)]);
      matrix[2 * (row * d + column)] += v[0];
      matrix[2 * (row * d + column) + 1] += v[1];
    }
  }
  return matrix;
}

// The turn by which walkers k < l meet, from the law's flat list.
const meetingOf = ({ reads: { length: n }, meets }, k, l) => meets[k * n - (k * (k + 1)) / 2 + l - k - 1];

// ---- the tables ----------------------------------------------------------------------------------------------------

// The memory, in bytes. Below it the kernel keeps its own.
const COUNTERS = 0xa00000; // two words the workers wait on
const SCRATCH = 0xa01000;  // a worker's scratch, 1,024 bytes each
const TABLES = 0xa04000;   // the rule's blocks, then the links' tables; the groups and the two states follow
const PAGE = 65536, LEAST_PAGES = 160, MOST_PAGES = 49152; // the kernel takes a memory of 10 MiB up to 3 GiB
const MOST_WORKERS = (TABLES - SCRATCH) / 1024;

const INDEX = 1024; // an index is 256 words: word b is the address of the record of byte b
const RUN = 255;    // so one index serves 255 places of the links, and word 0 is none

// A set of walkers as a byte: bit 2^(N-1-j) for walker j, from 0.
const byteOf = (set, N) => set.reduce((byte, j) => byte | (1 << (N - 1 - j)), 0);
const setOf = (byte, N) => Array.from({ length: N }, (_, j) => j).filter((j) => byte & (1 << (N - 1 - j)));
const setsOf = (N) => Array.from({ length: 2 ** N - 1 }, (_, b) => setOf(b + 1, N));

const recordBytes = (n, N) => 16 + 32 * 2 ** n * 2 ** N;
const blockBytes = (N) => 2 * (INDEX + setsOf(N).reduce((sum, set) => sum + recordBytes(set.length, N), 0));

// Writes tables at rising addresses from TABLES. `origin` is the address of the buffer's first byte.
function tableWriter(buffer, origin, N) {
  const words = new Uint32Array(buffer), doubles = new Float64Array(buffer);
  let at = TABLES;

  // Two indices side by side, the way out and the way back. Their address names the table.
  function indices() {
    at += 2 * INDEX;
    return at - 2 * INDEX;
  }

  // The matrix of a set of walkers on all the crew's lanes, out and then back, entered at a byte of the two indices.
  // Each row is the lanes it reads, with their coefficients. The way back is the matrix turned over, its conjugate.
  function records(table, byte, set, matrix) {
    const n = set.length, d = 1 << n, mask = byteOf(set, N);
    const spread = Array.from({ length: d }, (_, i) => byteOf(set.filter((_, k) => (i >> (n - 1 - k)) & 1), N));
    for (const back of [false, true]) {
      words[(table + (back ? INDEX : 0) + 4 * byte - origin) / 4] = at;
      words[(at - origin) / 4] = 32 * d;
      at += 16;
      for (let lane = 0; lane < 1 << N; lane++) {
        const i = spread.indexOf(lane & mask);
        for (let j = 0; j < d; j++) {
          const entry = 2 * (back ? j * d + i : i * d + j);
          words[(at - origin) / 4] = 16 * ((lane & ~mask) | spread[j]);
          doubles[(at - origin) / 8 + 2] = matrix[entry];
          doubles[(at - origin) / 8 + 3] = back ? -matrix[entry + 1] : matrix[entry + 1];
          at += 32;
        }
      }
    }
  }

  // One law with one list of marks: every set of walkers, in rising order of its byte.
  function block({ law, marks }) {
    const table = indices();
    for (const set of setsOf(N)) records(table, byteOf(set, N), set, matrixOf(set, law, marks));
    return table;
  }

  return { indices, records, block, get end() { return at; } };
}

// The blocks a beat needs, in the order of the first hop that takes them, and which one each hop takes. Hops whose law
// and marks are the same, double for double, share one.
function blocksOf(laws, lists) {
  const blocks = [], keys = [], marksAt = byHop(lists);
  const blockAt = byHop(laws).map((law, hop) => {
    const doubles = [...law.reads.flat(), ...law.meets.flat(), ...marksAt[hop]];
    const key = new BigUint64Array(Float64Array.from(doubles).buffer).join();
    if (!keys.includes(key)) {
      keys.push(key);
      blocks.push({ law, marks: marksAt[hop] });
    }
    return keys.indexOf(key);
  });
  return { blocks, blockAt };
}

// ---- the crew ------------------------------------------------------------------------------------------------------

// What the host refuses, before a byte is written. `what` is one of eight: kernel, walkers, class, side, field, count,
// turn, size.
export class Refusal extends RangeError {
  constructor(what, why) {
    super(why);
    this.name = 'Refusal';
    this.what = what;
  }
}

export async function makeCrew({
  words = null,        // a word for each walker
  law = null,          // one law, three or fifteen; without one, the law of the words
  marks = null,        // a mark for each walker, or fifteen such lists; without them, all 0
  side,                // of the box
  parityClass = false, // hold one parity class of the box
  relative = null,     // [Kx, Ky, Kz]: hold the places relative to the last walker's, at this total momentum
  field = null,        // (hop, walker, place) => the links' 2 by 2 matrix there, eight doubles, rows then columns
  workers = 1,
}) {
  const module = await certifiedKernel();

  const N = (words ?? [law].flat()[0]?.reads ?? []).length;
  if (N < 1 || N > 6) throw new Refusal('walkers', `a crew is one to six walkers, and this one is ${N}`);
  if (parityClass && side % 2) throw new Refusal('class', 'a box of odd side has no parity class');
  // a hop of two places leaves a box of side 1
  if (!(Number.isInteger(side) && side >= 2)) throw new Refusal('side', 'a side is a whole number, two or more');
  if (field && relative) throw new Refusal('field', 'a field needs the place of every walker');

  const laws = [law ?? lawOfWords(words)].flat();
  const lists = (typeof marks?.[0] === 'object' ? [...marks] : [marks ?? Array(N).fill(0)])
    .map((list) => Array.from(list, (mark) => (mark ? 1 : 0)));
  if (![1, 3, 15].includes(laws.length)) throw new Refusal('count', `one law, three or fifteen, not ${laws.length}`);
  if (![1, 15].includes(lists.length)) throw new Refusal('count', `one list of marks or fifteen, not ${lists.length}`);
  if (laws.some((l) => l.reads.length !== N || l.meets.length !== (N * (N - 1)) / 2) || lists.some((list) => list.length !== N)) {
    throw new Refusal('count', 'a law has a turn for each walker and each pair, and a list a mark for each walker');
  }
  for (const [c, s] of laws.flatMap((l) => [...l.reads, ...l.meets])) {
    if (!(Math.abs(c * c + s * s - 1) <= 1e-15)) throw new Refusal('turn', `(${c}, ${s}) is no turn`);
  }

  // Where everything stands.
  const { blocks, blockAt } = blocksOf(laws, lists);
  const S = parityClass ? side / 2 : side, V = S ** 3; // the side held, and a walker's places
  const count = V ** (relative ? N - 1 : N);           // the places of the crew
  const bytes = 16 * 2 ** N, size = bytes * count;     // of one place, and of one state
  const passes = Math.ceil(N / 4), runs = field ? Math.ceil(V / RUN) : 0;
  const linkBytes = field ? 2 * BEAT.length * N * (runs * INDEX + V * recordBytes(1, N)) : 0;
  const upTo64 = (address) => Math.ceil(address / 64) * 64;
  const groups = upTo64(TABLES + blocks.length * blockBytes(N) + linkBytes);
  const groupsEnd = groups + 4 * count * (passes + N * runs);
  const states = upTo64(groupsEnd);
  const pages = Math.max(LEAST_PAGES, Math.ceil((states + 2 * size) / PAGE));
  if (!(pages <= MOST_PAGES)) throw new Refusal('size', 'the two states and their tables do not fit in 3 GiB');
  if (!(Number.isInteger(workers) && workers >= 1 && workers <= MOST_WORKERS)) {
    throw new RangeError(`one to ${MOST_WORKERS} workers`);
  }

  const memory = new WebAssembly.Memory({ initial: pages, maximum: pages, shared: true });

  // The tables. A hop's rule is a block. Its links are a table for each walker and each run of places.
  const writer = tableWriter(memory.buffer, 0, N);
  const blockTables = blocks.map(writer.block);
  const linkTables = [];
  for (let hop = 0; field && hop < BEAT.length; hop++) for (let j = 0; j < N; j++) for (let run = 0; run < runs; run++) {
    const table = writer.indices(), first = RUN * run;
    for (let s = first; s < Math.min(V, first + RUN); s++) writer.records(table, 1 + s - first, [j], field(hop, j, s));
    linkTables.push(table);
  }
  const tablesEnd = writer.end;
  writeGroups(new Uint32Array(memory.buffer, groups, (groupsEnd - groups) / 4), { N, V, count, passes, runs });

  const share = { module, memory, workers, count };
  const pool = workers > 1 ? await gather(share) : null;
  const alone = pool ? null : { ...share, id: 0, kernel: new WebAssembly.Instance(module, { env: { memory } }).exports };

  // Where the state stands, and the other one's place, which the next hop of a walker fills.
  let at = states, other = states + size;
  let standing = 'ready'; // or running, or closed

  // One operation as a call of the kernel. A hop of a walker ends with the two states' names changed.
  function callOf({ kind, hop, walker, run, pass, back }) {
    const [axis, weight] = BEAT[hop];
    if (kind === 'hop') {
      const last = relative && walker === N - 1; // it has no place of its own: its hop moves all the others'
      const angle = last ? (back ? 1 : -1) * relative[axis] * weight : 0; // and turns the state by its momentum
      const [low, high] = parityClass ? classOffsets(hop, back) : [weight, weight];
      const call = ['nw_shift', at, other, (last ? 1 : V ** walker) * S ** axis, S, axis, low, high, back ? 1 : 0,
        bytes, 16 * 2 ** (N - 1 - walker), last ? N : 0, angle];
      [at, other] = [other, at];
      return call;
    }
    const table = kind === 'rule' ? blockTables[blockAt[hop]] : linkTables[(hop * N + walker) * runs + run];
    const group = kind === 'rule' ? pass : passes + walker * runs + run;
    return ['nw_collide', at, bytes, groups + 4 * count * group, table + (back ? INDEX : 0)];
  }

  const crew = {
    N, S, V, count, memory,
    tables: [TABLES, tablesEnd], groups: [groups, groupsEnd], // where they stand, in bytes
    blockTables, blockAt,                                     // each block's indices, and the block of each hop

    // The state as it stands now, a view of the memory: read it or set it between two runs.
    get state() { return new Float64Array(memory.buffer, at, size / 8); },

    // The operations of one hop, in the order they run. Out, each walker hops and its links turn it, and then the rule.
    // Back, the rule, and then the walkers from last to first, each with its links before its hop. Passes and runs are in
    // rising order both ways.
    operations(hop, { back = false } = {}) {
      const walkers = Array.from({ length: N }, (_, walker) => {
        const moves = { kind: 'hop', hop, walker, back };
        const links = Array.from({ length: runs }, (_, run) => ({ kind: 'links', hop, walker, run, back }));
        return back ? [...links, moves] : [moves, ...links];
      });
      const rule = Array.from({ length: passes }, (_, pass) => ({ kind: 'rule', hop, pass, back }));
      return back ? [...rule, ...walkers.reverse().flat()] : [...walkers.flat(), ...rule];
    },

    // Runs operations one after another.
    async run(operations) {
      if (standing !== 'ready') throw new Error(`the crew is ${standing}`);
      standing = 'running';
      try {
        const calls = operations.map(callOf);
        if (pool) await Promise.all(pool.map((worker) => tell(worker, calls)));
        else runCalls(alone, calls);
      } catch (error) {
        await crew.close(); // the other workers wait for the one that failed
        throw error;
      }
      standing = 'ready';
    },

    // One beat, out or back.
    beat({ back = false } = {}) {
      const hops = BEAT.map((_, hop) => hop);
      return crew.run((back ? hops.reverse() : hops).flatMap((hop) => crew.operations(hop, { back })));
    },

    async close() {
      standing = 'closed';
      await Promise.all((pool ?? []).map((worker) => worker.terminate()));
    },
  };
  return crew;
}

// The kernel, once its digest is the certified one. It is read and checked once.
let checked = null;
function certifiedKernel() {
  checked ??= (async () => {
    const binary = node ? await node.fs.readFile(KERNEL) : new Uint8Array(await (await fetch(KERNEL)).arrayBuffer());
    if (await sha256(binary) !== KERNEL_SHA256) throw new Refusal('kernel', 'this is not the certified kernel');
    return WebAssembly.compile(binary);
  })();
  return checked;
}

// On a parity class a walker stands at x = 2 u + p along each axis and u is what is held. A hop of two moves u by one. A
// hop of one moves it by p on the one side and by 1 - p on the other, and turns p over. p is 0 when a beat starts.
function classOffsets(hop, back) {
  const [axis, weight] = BEAT[hop];
  if (weight === 2) return [1, 1];
  const before = back ? BEAT.slice(hop + 1) : BEAT.slice(0, hop);
  const p = before.filter(([a, w]) => a === axis && w === 1).length % 2;
  return [p, 1 - p];
}

// The groups: for each place of the crew the sets of walkers that stand together there, a byte each, in the order of
// their first walkers, four to a pass. After them, for each walker and each run of places, which of the run's links it
// came by. On relative places the last walker's place is 0. The words start at 0.
function writeGroups(words, { N, V, count, passes, runs }) {
  const place = new Array(N);
  for (let c = 0; c < count; c++) {
    for (let j = 0, rest = c; j < N; j++) {
      place[j] = rest % V;
      rest = Math.floor(rest / V);
    }
    for (let j = 0, seen = 0, sets = 0; j < N; j++) {
      if ((seen >> j) & 1) continue;
      let byte = 0;
      for (let k = j; k < N; k++) if (place[k] === place[j]) {
        byte |= 1 << (N - 1 - k);
        seen |= 1 << k;
      }
      const word = count * Math.floor(sets / 4) + c;
      words[word] = (words[word] << 8) | byte; // the first set ends in the highest byte
      sets++;
    }
    for (let j = 0; runs && j < N; j++) {
      const run = Math.floor(place[j] / RUN);
      words[count * (passes + j * runs + run) + c] = 1 + place[j] - RUN * run;
    }
  }
}

// ---- the workers ---------------------------------------------------------------------------------------------------

// Runs the calls on one worker's share of the places. After each call all wait for the last to come: the first counter
// counts who has come, the second how often all have. A worker waits on the second, so none misses its call.
function runCalls({ kernel, memory, id, workers, count }, calls) {
  const counters = new Int32Array(memory.buffer, COUNTERS, 2);
  const first = Math.floor((id * count) / workers), last = Math.floor(((id + 1) * count) / workers);
  for (const [name, from, ...rest] of calls) {
    if (name === 'nw_shift') kernel.nw_shift(from, rest[0], first, last, ...rest.slice(1));
    else kernel.nw_collide(from, first, last, ...rest, SCRATCH + 1024 * id);
    if (workers === 1) continue;
    const times = Atomics.load(counters, 1);
    if (Atomics.add(counters, 0, 1) === workers - 1) {
      Atomics.store(counters, 0, 0);
      Atomics.add(counters, 1, 1);
      Atomics.notify(counters, 1);
    } else while (Atomics.load(counters, 1) === times) Atomics.wait(counters, 1, times);
  }
}

// This file is also what a worker runs. Its first message is its share, and each one after it is a list of calls.
if (node ? node.threads.workerData === 'crew' : globalThis.WorkerGlobalScope && globalThis.name === 'crew') {
  const port = node ? node.threads.parentPort : globalThis;
  let share = null;
  const take = (message) => {
    if (share) runCalls(share, message);
    else share = { ...message, kernel: new WebAssembly.Instance(message.module, { env: { memory: message.memory } }).exports };
    port.postMessage('done');
  };
  if (node) port.on('message', take);
  else port.onmessage = ({ data }) => take(data);
}

// Workers of this file, each with its share.
async function gather(share) {
  const pool = Array.from({ length: share.workers }, () => (node
    ? new node.threads.Worker(new URL(import.meta.url), { workerData: 'crew' })
    : new Worker(import.meta.url, { type: 'module', name: 'crew' })));
  try {
    await Promise.all(pool.map((worker, id) => tell(worker, { ...share, id })));
  } catch (error) {
    for (const worker of pool) worker.terminate();
    throw error;
  }
  return pool;
}

// Sends a worker one message and waits for its answer, or for its failure.
function tell(worker, message) {
  return new Promise((done, fail) => {
    if (node) {
      const end = (then) => (value) => {
        for (const name in heard) worker.off(name, heard[name]);
        then(value);
      };
      const heard = { message: end(done), error: end(fail), exit: end((code) => fail(new Error(`a worker ended: ${code}`))) };
      for (const name in heard) worker.on(name, heard[name]);
    } else {
      worker.onmessage = done;
      worker.onerror = (event) => fail(new Error(event.message));
    }
    worker.postMessage(message);
  });
}

// ---- digests and scripts -------------------------------------------------------------------------------------------

// The sha256 of an array's bytes, from a copy of them: the hash does not read shared memory.
export async function sha256(array) {
  const copy = new Uint8Array(array.buffer, array.byteOffset, array.byteLength).slice();
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', copy)), (b) => b.toString(16).padStart(2, '0')).join('');
}

// The digest of the rule: one sha256 over the blocks of 28 crews, each built as if alone. One to six electrons with no
// mark set and then with each one's alone, and then six words that differ, with every other mark set.
export async function ruleDigest() {
  const { electron, neutrino, up, down, positron } = WORDS, crews = [];
  for (let N = 1; N <= 6; N++) for (let j = -1; j < N; j++) {
    crews.push({ words: Array(N).fill(electron), marks: Array.from({ length: N }, (_, k) => (k === j ? 1 : 0)) });
  }
  crews.push({ words: [up[0], up[1], down[2], electron, neutrino, positron], marks: [0, 1, 0, 1, 0, 1] });
  const parts = crews.map(({ words, marks }) => {
    const { blocks } = blocksOf(lawOfWords(words), [marks]), N = words.length;
    const buffer = new ArrayBuffer(blocks.length * blockBytes(N)), writer = tableWriter(buffer, TABLES, N);
    blocks.forEach(writer.block);
    return new Uint8Array(buffer);
  });
  const all = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  for (let i = 0, end = 0; i < parts.length; end += parts[i++].length) all.set(parts[i], end);
  return sha256(all);
}

// The pins' generator: x <- (1103515245 x + 12345) mod 2^31, and x after each step.
const MODULUS = 2 ** 31;
export function generator(seed) {
  let x = seed;
  return () => (x = (Math.imul(1103515245, x) + 12345) & 0x7fffffff);
}

// The field of S2: two turns z+ and z- from rational points of the circle, and the matrix that turns the spin's two
// halves along the hop's axis by them.
function fieldOfS2() {
  const next = generator(102);
  const turn = () => { const t = next() / MODULUS, n = 1 + t * t; return [(1 - t * t) / n, (t + t) / n]; };
  const matrices = BEAT.map(([axis]) => Array.from({ length: 2 }, () => Array.from({ length: 27 }, () => {
    const p = turn(), m = turn();
    const u = [(p[0] + m[0]) * 0.5, (p[1] + m[1]) * 0.5], v = [(p[0] - m[0]) * 0.5, (p[1] - m[1]) * 0.5];
    if (axis === 0) return [...u, ...v, ...v, ...u];
    if (axis === 1) return [...u, v[1], -v[0], -v[1], v[0], ...u];
    return [...p, 0, 0, 0, 0, ...m];
  })));
  return (hop, walker, place) => matrices[hop][walker][place];
}

// The laws and the marks of S9: fifteen of each.
function lawsOfS9() {
  const laws = byHop(lawOfWords([WORDS.electron, WORDS.electron]));
  laws[7] = { reads: [[0.8, 0.6], laws[7].reads[1]], meets: [[0.6, -0.8]] };
  return laws;
}
function marksOfS9() {
  const next = generator(109);
  return BEAT.map(() => [0, 1].map(() => (next() >= 2 ** 30 ? 1 : 0)));
}

// The nine scripts of the pins. Each runs one beat out and one back from a start made from its seed.
export const SCRIPTS = (({ electron, neutrino, up, down, positron }) => [
  { name: 'S1', seed: 11, crew: { words: [electron], side: 3, marks: [1] } },
  { name: 'S2', seed: 12, crew: { words: [electron, positron], side: 3, marks: [0, 1], field: fieldOfS2() } },
  { name: 'S3', seed: 13, crew: { words: [electron, electron], side: 6, parityClass: true, marks: [1, 1] } },
  { name: 'S4', seed: 14, crew: { words: [up[0], up[1], down[2]], side: 3, marks: [0, 1, 0] } },
  { name: 'S5', seed: 15, crew: { words: [electron, up[1], down[1]], side: 6, parityClass: true, marks: [1, 0, 1],
    relative: [1, 2, 3].map((n) => (2 * Math.PI * n) / 6) } },
  { name: 'S6', seed: 16, crew: { words: [electron, up[0], down[0], neutrino], side: 2, marks: [0, 1, 1, 0] } },
  { name: 'S7', seed: 17, crew: { words: [positron, up[0], up[1], down[2], electron], side: 4, parityClass: true,
    marks: [0, 1, 0, 0, 1] } },
  { name: 'S8', seed: 18, crew: { words: [up[0], up[1], down[2], electron, neutrino, positron], side: 4,
    parityClass: true, marks: [0, 1, 0, 1, 0, 1], relative: [0, 0, 0] } },
  { name: 'S9', seed: 19, crew: { words: [electron, electron], law: lawsOfS9(), side: 3, marks: marksOfS9() } },
])(WORDS);

// Fills an array with the generator's numbers, one step each, from -1/2 up to 1/2.
export function fillFrom(seed, doubles) {
  const next = generator(seed);
  for (let i = 0; i < doubles.length; i++) doubles[i] = next() / MODULUS - 0.5;
}

// What a script pins: the sha256 of its tables, its groups and its start, and of its state after every operation out and
// back, or after every hop for five and six walkers.
export async function pinsOf({ name, seed, crew: what }, { workers = 1 } = {}) {
  const crew = await makeCrew({ ...what, workers });
  const between = ([from, to]) => sha256(new Uint8Array(crew.memory.buffer, from, to - from));
  const pins = { name, tables: await between(crew.tables), groups: await between(crew.groups) };
  fillFrom(seed, crew.state);
  pins.start = await sha256(crew.state);
  for (const back of [false, true]) {
    const states = pins[back ? 'back' : 'out'] = [];
    for (let i = 0; i < BEAT.length; i++) {
      const list = crew.operations(back ? BEAT.length - 1 - i : i, { back });
      for (const step of crew.N < 5 ? list.map((operation) => [operation]) : [list]) {
        await crew.run(step);
        states.push(await sha256(crew.state));
      }
    }
  }
  await crew.close();
  return pins;
}
