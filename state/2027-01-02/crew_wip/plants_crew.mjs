// The planted faults of the crew's gate (gate_crew.mjs, part 5 of briefs/CREW.md).
//
//   node plants_crew.mjs               every fault
//   node plants_crew.mjs --only 7,29   these alone
//
// A fault is one edit of the host's text, which has to match exactly once. The edited host is written in a folder of its own,
// beside a copy of the kernel, and the folder is removed afterwards. The whole gate reads it with --first-red --no-cost, and
// then each test that the fault is made for reads it alone: G1 compares bits, so it is the first to see most faults, and the
// others have to see theirs without it. A fault is caught when all of these are red. Before them the gate reads a copy
// with no fault, and that has to be green.
import { spawn } from 'node:child_process';
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), KERNEL = 'kernel_walkers_simd.wasm';
const TEXT = readFileSync(join(HERE, 'crew.mjs'), 'utf8');
const AT_ONCE = 2;             // gates side by side
const MOST_MS = 30 * 60 * 1000; // a gate that has not ended by then has no verdict, and its fault is not caught

// What is wrong, the tests it is made for, the text that goes and the text that comes.
const PLANTS = [
  // the bits
  ['one double of one table one unit in the last place off', ['G1'],
    'const blockTables = blocks.map(writer.block);',
    'const blockTables = blocks.map(writer.block);\n  new BigUint64Array(memory.buffer, TABLES + 2 * INDEX + 32, 1)[0] += 1n;'],
  ["a mark of the last crew of the rule's digest left out", ['G1'],
    'crews.push({ words: [up[0], up[1], down[2], electron, neutrino, positron], marks: [0, 1, 0, 1, 0, 1] });',
    'crews.push({ words: [up[0], up[1], down[2], electron, neutrino, positron], marks: [0, 1, 0, 1, 0, 0] });'],
  ["a place between two workers' shares left out", ['G1'],
    'const first = Math.floor((id * count) / workers)', 'const first = Math.ceil((id * count) / workers)'],
  ["a word's sets in the opposite order", ['G1'],
    'words[word] = (words[word] << 8) | byte;', 'words[word] |= byte << (8 * (sets % 4));'],
  ['a script left out', ['G1'],
    '])(WORDS);', "])(WORDS).filter(({ name }) => name !== 'S9');"],
  ['workers that do not wait for each other', ['G1'],
    'if (workers === 1) continue;', 'if (workers) continue;'],
  ["a script's workers left running", ['G1'],
    '  await crew.close();\n  return pins;', '  return pins;'],
  ["a worker's scratch one byte further for each worker before it", ['G1'],
    'SCRATCH + 1024 * id', 'SCRATCH + 1025 * id'],
  ['the states on a multiple of 8 in the place of 64', ['G1'],
    'const states = upTo64(groupsEnd);', 'const states = Math.ceil(groupsEnd / 8) * 8;'],
  ['every mark set where no marks are given', ['G1'],
    'Array(N).fill(0)', 'Array(N).fill(1)'],

  // the rule
  ["the first walker's mark turned over", ['G2', 'G3'],
    'mark = marks[set[k]] ? -1 : 1;', 'mark = (marks[set[k]] ? -1 : 1) * (set[k] ? 1 : -1);'],
  ['a pair turned the other way', ['G2', 'G3', 'G6'],
    'z = product(z, [c, -sign(k) * sign(l) * s]);', 'z = product(z, [c, sign(k) * sign(l) * s]);'],
  ['a pair left out where three meet', ['G2', 'G3', 'G6'],
    'for (const [k, l] of pairs(n)) {', 'for (const [k, l] of pairs(n).slice(n > 2 ? 1 : 0)) {'],
  ['no read where two share a place', ['G2', 'G3'],
    'z = product(z, [c, -mark * sign(k) * s]);', 'if (n === 1) z = product(z, [c, -mark * sign(k) * s]);'],
  ["one hop's turn off by 1e-12", ['G2'],
    'const blockAt = byHop(laws).map((law, hop) => {',
    'const off = ([c, s]) => [c - 1e-12 * s, s + 1e-12 * c];\n'
      + '  const blockAt = byHop(laws).map((given, hop) => {\n'
      + '    const law = hop === 7 ? { ...given, reads: given.reads.map((turn, j) => (j ? turn : off(turn))) } : given;'],
  ["the first pair's turn for every pair", ['G2'],
    'meets[k * n - (k * (k + 1)) / 2 + l - k - 1];', 'meets[0];'],
  ["a set's first walker the low bit of its matrix", ['G2'],
    'const bit = (x, k) => (x >> (n - 1 - k)) & 1;', 'const bit = (x, k) => (x >> k) & 1;'],
  ['a law without words taken for no crew', ['G2', 'G3'],
    '(words ?? [law].flat()[0]?.reads ?? [])', '(words ?? [])'],
  ['the first law for every hop', ['G2', 'G6'],
    'list[Math.floor((hop * list.length) / BEAT.length)]', 'list[0]'],
  ['one block for hops whose marks differ', ['G2'],
    '[...law.reads.flat(), ...law.meets.flat(), ...marksAt[hop]]', '[...law.reads.flat(), ...law.meets.flat()]'],
  ['the second pass of five walkers left out', ['G2'],
    'const rule = Array.from({ length: passes },', 'const rule = Array.from({ length: 1 },'],

  // the links
  ['the links of the next place', ['G4'],
    '[j], field(hop, j, s));', '[j], field(hop, j, (s + 1) % V));'],
  ["the first walker's place for every walker's links", ['G4'],
    '= 1 + place[j] - RUN * run;', '= 1 + place[0] - RUN * run;'],
  ["the first run's links for every run", ['G4'],
    'linkTables[(hop * N + walker) * runs + run]', 'linkTables[(hop * N + walker) * runs]'],
  ["the links' groups sought after one pass", ['G4'],
    "kind === 'rule' ? pass : passes + walker * runs + run;", "kind === 'rule' ? pass : 1 + walker * runs + run;"],

  // the crew held on a class and on relative places
  ['momentum zero in the place of every other', ['G5'],
    'const angle = last ? (back ? 1 : -1) * relative[axis] * weight : 0;', 'const angle = 0;'],
  ["the class's offset never turned over", ['G5'],
    'const p = before.filter(([a, w]) => a === axis && w === 1).length % 2;', 'const p = 0;'],

  // the hop
  ['a hop of two places by one', ['G2', 'G7'],
    'parityClass ? classOffsets(hop, back) : [weight, weight];', 'parityClass ? classOffsets(hop, back) : [1, 1];'],
  ['a hop of one on the class by two', ['G5', 'G8'],
    'return [p, 1 - p];', 'return [1, 1];'],
  ['walkers that meet wherever they stand', ['G9'],
    'for (let k = j; k < N; k++) if (place[k] === place[j]) {', 'for (let k = j; k < N; k++) {'],
  ['only the first walker of a set read', ['G10'],
    'for (let k = 0; k < n; k++) {\n      const [c, s] = law.reads[set[k]]',
    'for (let k = 0; k < 1; k++) {\n      const [c, s] = law.reads[set[k]]'],

  // the way back
  ['one pass left out of the way back', ['G11'],
    'return back ? [...rule,', 'return back ? [...(hop === 7 ? [] : rule),'],
  ["the way out's angle on the way back", ['G11'],
    '(back ? 1 : -1) * relative[axis]', '-relative[axis]'],
  ["the way out's sign on the way back's matrix", ['G11'],
    '= back ? -matrix[entry + 1] : matrix[entry + 1];', '= matrix[entry + 1];'],

  // the eight refusals, each taken out, and what the host refuses beside them
  ['another kernel taken', ['G12'],
    "    if (await sha256(binary) !== KERNEL_SHA256) throw new Refusal('kernel', 'this is not the certified kernel');\n", ''],
  ['any number of walkers taken', ['G12'],
    "  if (N < 1 || N > 6) throw new Refusal('walkers', `a crew is one to six walkers, and this one is ${N}`);\n", ''],
  ['a class of an odd side taken', ['G12'],
    "  if (parityClass && side % 2) throw new Refusal('class', 'a box of odd side has no parity class');\n", ''],
  ['a box of side 1 taken', ['G12'],
    "  if (!(Number.isInteger(side) && side >= 2)) throw new Refusal('side', 'a side is a whole number, two or more');\n", ''],
  ['a field on relative places taken', ['G12'],
    "  if (field && relative) throw new Refusal('field', 'a field needs the place of every walker');\n", ''],
  ['any number of laws taken', ['G12'],
    "  if (![1, 3, 15].includes(laws.length)) throw new Refusal('count', `one law, three or fifteen, not ${laws.length}`);\n", ''],
  ['any number of lists of marks taken', ['G12'],
    "  if (![1, 15].includes(lists.length)) throw new Refusal('count', `one list of marks or fifteen, not ${lists.length}`);\n", ''],
  ['a turn of any size taken', ['G12'],
    "    if (!(Math.abs(c * c + s * s - 1) <= 1e-15)) throw new Refusal('turn', `(${c}, ${s}) is no turn`);\n", ''],
  ['a state of any size taken', ['G12'],
    "  if (!(pages <= MOST_PAGES)) throw new Refusal('size', 'the two states and their tables do not fit in 3 GiB');\n", ''],
  ["a law and a list of another crew's size taken", ['G12'],
    "    throw new Refusal('count', 'a law has a turn for each walker and each pair, and a list a mark for each walker');\n", ''],
  ["a law's length asked of its reads alone", ['G12'],
    'l.reads.length !== N || l.meets.length !== (N * (N - 1)) / 2', 'l.reads.length !== N'],
  ['a second run let in while one is on', ['G12'],
    "if (standing !== 'ready') throw", "if (standing === 'closed') throw"],
  ['the other workers left running where one does not start', ['G12'],
    '    await Promise.all(pool.map((worker) => worker.end()));\n', ''],
  ['any number of workers taken', ['G12'],
    '    throw new RangeError(`one to ${MOST_WORKERS} workers`);\n', ''],
  ['4 GiB in the place of 3', ['G12'],
    'MOST_PAGES = 49152;', 'MOST_PAGES = 65536;'],
  ['a memory made before the refusals', ['G12'],
    '  const module = await certifiedKernel();\n',
    '  new WebAssembly.Memory({ initial: 1, maximum: 1, shared: true });\n  const module = await certifiedKernel();\n'],

  // the words
  ["the frame after in the frame's place", ['G14'],
    '(signOf(word[3]) + signOf(word[frame])) / 2', '(signOf(word[3]) + signOf(word[(frame + 1) % 3])) / 2'],
  ["2/3 of the turn in every frame in an up quark's place", ['G14'],
    'const turn = (r) => (r === 0 ? [1, 0] : [READ_COS, r * READ_SIN]);\n'
      + '  return [0, 1, 2].map((frame) => {\n'
      + '    const r = words.map((word) => readIn(frame, word));',
    'const turn = (r) => [Math.cos((r * Math.PI) / 60), Math.sin((r * Math.PI) / 60)];\n'
      + '  return [0, 1, 2].map(() => {\n'
      + '    const r = words.map((word) => (readIn(0, word) + readIn(1, word) + readIn(2, word)) / 3);'],
  ['an antiparticle with the word of its particle', ['G14'],
    'word.map((bit) => 1 - bit)', '[...word]'],
  ["an electron's last bit in a neutrino's word", ['G14'],
    'neutrino: [0, 0, 0, 1, 0],', 'neutrino: [0, 0, 0, 1, 1],'],
];

// The host's text with one edit. An edit that matches nowhere, or twice, ends the run before any gate.
function edited(goes, comes) {
  const matches = TEXT.split(goes).length - 1;
  if (matches !== 1) throw new Error(`an edit matches ${matches} times: ${goes}`);
  return TEXT.replace(goes, () => comes);
}

// One gate on one host: the first red test, or green, or why there is no verdict.
function gate(host, only = null) {
  const flags = ['--host', host, '--first-red', '--no-cost', ...(only ? ['--only', only] : [])];
  const from = { stdio: ['ignore', 'pipe', 'pipe'], timeout: MOST_MS };
  const child = spawn(process.execPath, [join(HERE, 'gate_crew.mjs'), ...flags], from);
  let out = '', errors = '';
  child.stdout.on('data', (chunk) => { out += chunk; });
  child.stderr.on('data', (chunk) => { errors += chunk; });
  return new Promise((done) => child.on('close', (code) => {
    const red = /^(G\d+) [^:]* RED /m.exec(out), green = /^crew gates: (\d+)\/\1(, and G13 left out)?$/m.test(out);
    if (code === 1 && red) done({ red: red[1] });
    else if (code === 0 && green) done({ red: null });
    else done({ red: null, why: `no verdict (${code}): ${errors.trim().split('\n').at(-1)}` });
  }));
}

async function read([what, tests, text]) {
  const from = performance.now(), folder = mkdtempSync(join(tmpdir(), 'crew-plant-')), host = join(folder, 'crew.mjs');
  try {
    writeFileSync(host, text);
    copyFileSync(join(HERE, KERNEL), join(folder, KERNEL));
    const whole = await gate(host), alone = [];
    for (const test of tests) alone.push(await gate(host, test));
    console.error(`  ${what}: ${((performance.now() - from) / 1000).toFixed(1)} s`);
    return { whole, alone };
  } finally { rmSync(folder, { recursive: true }); }
}

const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1].split(',').map(Number) : null;
const texts = PLANTS.map(([what, tests, goes, comes]) => [what, tests, edited(goes, comes)]);
const jobs = [['no fault', [], TEXT], ...texts].map((job, number) => ({ number, job }))
  .filter(({ number }) => !only || only.includes(number));

// Two at a time, and the lines in order.
const verdicts = jobs.map(() => null), waiting = [...jobs.keys()];
let printed = 0, caught = 0, green = true;
function print() {
  for (; printed < jobs.length && verdicts[printed]; printed++) {
    const { number, job: [what, tests] } = jobs[printed], { whole, alone } = verdicts[printed];
    const said = ({ red, why }) => why ?? (red ? `${red} red` : 'green');
    if (number === 0) {
      green = !whole.red && !whole.why;
      console.log(` 0  ${what.padEnd(58)} the gate: ${said(whole)}`);
      continue;
    }
    const good = whole.red && alone.every(({ red }, i) => red === tests[i]);
    if (good) caught++;
    console.log(`${String(number).padStart(2)}  ${what.padEnd(58)} the gate: ${said(whole)}; alone: ${alone.map((verdict, i) => (
      verdict.red ? said(verdict) : `${tests[i]} ${said(verdict)}`)).join(', ')}; ${good ? 'caught' : 'NOT CAUGHT'}`);
  }
}
await Promise.all(Array.from({ length: AT_ONCE }, async () => {
  while (waiting.length) {
    const i = waiting.shift();
    verdicts[i] = await read(jobs[i].job);
    print();
  }
}));
const count = jobs.filter(({ number }) => number > 0).length;
if (!green) console.log('the host itself is red: no fault is read');
console.log(`plants: ${green ? caught : 0}/${count} caught`);
process.exitCode = green && count > 0 && caught === count ? 0 : 1;
