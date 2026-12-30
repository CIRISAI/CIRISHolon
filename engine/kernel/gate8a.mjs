// The gate of the splash, kernel S8a (briefs/SPLASH.md): P1 to P8.
// usage: node gate8a.mjs [kernel_s8a.wasm] [--no-cost] [--no-regime] [--only P3,P5] [--referee]
//   --no-cost    leaves the cost unread. It is printed beside the tests and turns none of them red: P9 of the brief,
//                the cost against its bar, is step_time8a.mjs.
//   --no-regime  leaves out P1, which needs wasm-tools on the PATH.
//   --only       runs some of the tests, and never the cost.
//   --referee    the module is the referee's own WebAssembly build. That one has its own addresses and no regime: P1
//                is left out, P2 holds the two lists of the map to each other, P3 asks for no file of the kernel, and
//                P7 makes no call before there is a world, since the referee is that world.
// The referee's own test is cargo test --release -p holon-splash-ref --test kernel8a_ref.
//   P1 the regime     no imports, one memory that never grows, no relaxed SIMD, bulk memory or threads, the exports
//   P2 the map        map8a.mjs against the comments of src_s8a/00_memory.wat, against itself, and w_at and w_num
//   P3 bits           every script of the pins on a new instance: its numbers and its records; the files' digests
//   P4 call by call   three steps of every world, made by w_call: what each of the 18 calls changed
//   P5 the books      at every record the gate's own sums of the heat and of the parcels, from memory; w_owed's teeth
//   P6 finite         at every record no NaN and no infinity in any array of f32
//   P7 begun again    all the scripts one after another on one instance, the last one first: the pins' records again.
//                     Before the first of them every call is made with no world at all. The largest grid is begun
//                     before them and after them, and every number and array of it is a new instance's
//   P8 refusals       what is refused gives its number and leaves all as it was, and a number past its list stops the
//                     call
// P3 to P6 read one play of the scripts. A trap in the module is red in the tests that it stops, and the others still
// run. No test has a tolerance.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ARRAYS, END, NCMAX, NPMAX, NUMBERS, PAGES, getNum } from './map8a.mjs';
import * as S from './scripts8a.mjs';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), t0 = performance.now();
const opt = (n) => { const i = args.indexOf(n); return i < 0 ? null : args[i + 1]; };
const wasm = resolve(args.find((a) => a.endsWith('.wasm')) ?? join(here, 'kernel_s8a.wasm'));
if (!existsSync(wasm)) { console.log(`gate8a: ${wasm} is absent`); process.exit(1); }
const mod = new WebAssembly.Module(readFileSync(wasm)), standIn = args.includes('--referee');
const pinned = join(here, 'pins8a.json'), pins = existsSync(pinned) ? JSON.parse(readFileSync(pinned, 'utf8')) : null;
const GATES = { P1: 'the regime', P2: 'the map', P3: 'bits', P4: 'call by call', P5: 'the books', P6: 'finite',
  P7: 'begun again', P8: 'refusals' };
const all = Object.keys(GATES).filter((g) => g !== 'P1' || !(standIn || args.includes('--no-regime')));
const ONLY = opt('--only')?.split(',') ?? all, odd = ONLY.filter((g) => !all.includes(g));
if (odd.length) { console.log(`gate8a: no test is named ${odd.join(', ')} here`); process.exit(1); }
const fails = {}, reads = Object.fromEntries(Object.keys(GATES).map((g) => [g, []]));
const want = (g, ok, msg) => { if (!ok && (fails[g] ??= []).length < 6) fails[g].push(msg); return !!ok; };
const read = (g, msg) => reads[g].push(msg);
const test = (g, body) => {
  if (ONLY.includes(g)) try { body(); } catch (e) { want(g, false, `stopped: ${e.message}`); }
};
const sha = (b) => createHash('sha256').update(b).digest('hex'), hex = (x) => `0x${x.toString(16)}`;
// the number of w_num for a name of the map
const N = Object.fromEntries(NUMBERS.map(([name, , , k]) => [name, k]));
const CALLS = ['pieces', 'meet', 'settle', 'splat', 'solids', 'mark', 'press', 'volume', 'reach', 'settle again',
  'carry', 'go', 'crack', 'puffs', 'warm', 'change', 'part', 'tidy'];

// ---- P1 ----------------------------------------------------------------------------------------------------------
// the exports, each with how many numbers it takes
const EXPORTS = { w_begin: 5, w_law: 2, w_pull: 5, w_world: 8, w_lay: 0, w_part: 10, w_fill: 4, w_put: 9, w_anchor: 2,
  w_thing: 16, w_heat: 4, w_turn: 5, w_drive: 8, w_lose: 1, w_shove: 7, w_tool: 9, w_pour: 9, w_drain: 5, w_free: 0,
  w_step: 1, w_call: 2, w_owed: 0, w_look: 0, w_at: 1, w_num: 1 };
const tools = (...a) => {
  const r = spawnSync('wasm-tools', a, { encoding: 'utf8', maxBuffer: 1 << 28 });
  return { ok: r.status === 0, out: r.stdout ?? '', say: String(r.stderr || r.error || '').trim().split('\n')[0] };
};
test('P1', () => {
  want('P1', WebAssembly.Module.imports(mod).length === 0, 'the module imports');
  const v = tools('validate', '--features=simd,-relaxed-simd,-bulk-memory,-threads,-reference-types', wasm);
  want('P1', v.ok, `the validator: ${v.say}`);
  // the module's text, without its names and comments
  const { ok, out, say } = tools('print', wasm);
  if (want('P1', ok, `the printer: ${say}`)) {
    const text = out.replace(/"[^"]*"|\(;.*?;\)|;;.*/g, '');
    const bad = text.match(/\bmemory\.(grow|copy|fill|init)\b|\w+\.relaxed_\w+|\w+\.atomic\.\w+/);
    want('P1', !bad, `the text has ${bad?.[0]}`);
    want('P1', (text.match(/^\s*\(memory\b/gm) ?? []).length === 1, 'the module has not one memory');
  }
  const X = S.open(mod), due = ['memory', ...Object.keys(EXPORTS)];
  const has = WebAssembly.Module.exports(mod).map((e) => e.name);
  const more = has.filter((n) => !due.includes(n)), less = due.filter((n) => !has.includes(n));
  want('P1', !more.length, `the module exports ${more.join(', ')} as well`);
  want('P1', !less.length, `the module does not export ${less.join(', ')}`);
  for (const [name, takes] of Object.entries(EXPORTS)) {
    if (X[name]) want('P1', X[name].length === takes, `${name} takes ${X[name].length} numbers, not ${takes}`);
  }
  const pages = () => X.memory.buffer.byteLength / 65536, first = pages();
  S.play(X, S.SCRIPTS['still.1']);
  const last = pages(), same = first === PAGES && last === PAGES;
  want('P1', same, `the memory has ${first} pages, ${last} after a play, and the map ${PAGES}`);
  read('P1', `no imports, ${due.length} exports, ${PAGES} pages, ${readFileSync(wasm).length} bytes`);
});

// ---- P2 ----------------------------------------------------------------------------------------------------------
test('P2', () => {
  const text = readFileSync(join(here, 'src_s8a', '00_memory.wat'), 'utf8');
  // the rows of the comments and the rows of the map, both ways
  const rows = (re, row) => [...text.matchAll(re)].map((m) => row(m).join(' '));
  const lists = [['name, address, type',
    rows(/^;;   (0x[0-9a-f]+) (i32|u32|f32|f64) (\w+)$/gm, (m) => [m[3], +m[1], m[2]]),
    NUMBERS.map(([name, at, type]) => [name, at, type].join(' '))],
  ['name, address, bytes, count',
    rows(/^;;   (0x[0-9a-f]+) +(\d+) (\w+)(?: \[(\w+)\])?$/gm, (m) => [m[3], +m[1], +m[2], m[4] ?? '']),
    ARRAYS.map((a) => [a.name, a.addr, a.size, typeof a.count === 'string' ? a.count : ''].join(' '))]];
  for (const [what, told, mapped] of lists) {
    const alone = (x, y) => x.filter((r) => !y.includes(r))[0];
    want('P2', !alone(told, mapped), `map8a.mjs has no row "${alone(told, mapped)}" (${what})`);
    want('P2', !alone(mapped, told), `00_memory.wat has no row "${alone(mapped, told)}" (${what})`);
  }
  // no two regions meet: the numbers, the tables that the text lays, the working room, the arrays
  const size = { i32: 4, u32: 4, f32: 4, f64: 8 };
  const laid = [...text.matchAll(/^\(data \(i32\.const (\w+)\) "((?:\\[0-9a-f]{2})*)"\)/gm)]
    .map((m) => [`the table at ${m[1]}`, +m[1], m[2].length / 3]);
  const room = text.match(/^;; (0x[0-9a-f]+) to (0x[0-9a-f]+) is working room/m);
  want('P2', laid.length === 2, `00_memory.wat lays ${laid.length} tables, not 2`);
  want('P2', room, '00_memory.wat names no working room');
  const regions = [...NUMBERS.map(([n, at, t]) => [n, at, size[t]]), ...laid,
    ...(room ? [['the working room', +room[1], room[2] - room[1]]] : []),
    ...ARRAYS.map((a) => [a.name, a.addr, a.size * a.max])].sort((a, b) => a[1] - b[1]);
  for (let k = 1; k < regions.length; k++) {
    const [name, at, bytes] = regions[k - 1], next = regions[k];
    want('P2', at + bytes <= next[1], `${name} ends at ${hex(at + bytes)}, past ${next[0]} at ${hex(next[1])}`);
  }
  for (const a of ARRAYS) want('P2', a.addr % 16 === 0, `${a.name} at ${hex(a.addr)} is no multiple of 16`);
  const pages = Number(text.match(/^\(memory \(export "memory"\) (\d+)\)/m)?.[1]);
  want('P2', pages === PAGES, `00_memory.wat has ${pages} pages, and the map ${PAGES}`);
  want('P2', END <= PAGES * 65536, `the map ends at ${hex(END)}, past ${PAGES} pages`);
  const ats = ARRAYS.map((a) => a.at).filter((k) => k >= 0), nums = NUMBERS.map((n) => n[3]);
  for (const v of [ats, nums]) want('P2', new Set(v).size === v.length, 'two rows of the map have one number');
  // where the module says that they are, in the middle of a script that uses them all
  const X = S.open(mod); let asked = 0;
  S.play(X, S.SCRIPTS['statue.1'], { say: () => {
    X.w_look(); asked++;
    const d = new DataView(X.memory.buffer);
    for (const a of ARRAYS.filter((x) => x.at >= 0)) {
      const at = X.w_at(a.at) >>> 0, n = a.count === 'looked' ? X.w_num(N.n) : S.entries(X, a);
      want('P2', standIn || at === a.addr, `w_at(${a.at}) is ${hex(at)}, and ${a.name} is at ${hex(a.addr)}`);
      want('P2', n >= 0 && n <= a.max, `${a.name} has ${n} entries, and room for ${a.max}`);
    }
    for (const row of standIn ? [] : NUMBERS) {
      const got = X.w_num(row[3]), due = getNum(d, row);
      want('P2', Object.is(got, due), `w_num(${row[3]}) is ${got}, and ${row[0]} is ${due}`);
    }
  } });
  for (const k of [-1, 86, 1000]) want('P2', X.w_at(k) === 0, `w_at(${k}) is ${X.w_at(k)}, not 0`);
  for (const k of [-1, 39, 1000]) want('P2', X.w_num(k) === 0, `w_num(${k}) is ${X.w_num(k)}, not 0`);
  read('P2', `${NUMBERS.length} numbers and ${ARRAYS.length} arrays, alike in both lists and apart, to ${hex(END)}${
    standIn ? '' : `; w_at and w_num give them, asked ${asked} times`}`);
});

// ---- the play of P3 to P6 ----------------------------------------------------------------------------------------
// the gate's own sums of the heat and of the parcels, in whole numbers, from memory: what is there less what the
// books say. The heat is in the parcels, in the cells, and in the things that are there, with their share for steam.
function books(X) {
  const whole = (Kind, name, w) => {
    const b = S.bytes(X, name);
    return new Kind(b.buffer, b.byteOffset, b.length / w);
  };
  const [put, out, air, tool, given, nPut, nLost, nSky, nDrain] = whole(BigInt64Array, 'books', 8);
  let parcels = 0, there = 0n;
  for (const h of whole(Int32Array, 'ph', 4)) parcels += h;
  for (const q of whole(BigInt64Array, 'hq', 8)) if (q !== 0n) there += q;
  const on = whole(Int32Array, 'mv', 4), wide = whole(BigInt64Array, 'mv', 8);
  for (let b = 1; b < 25; b++) if (on[96 * b + 56] !== 0) there += wide[48 * b + 26] + wide[48 * b + 27];
  return { heat: there + BigInt(parcels) - (put + given + tool - air - out),
    parcels: BigInt(X.w_num(N.n)) - (nPut - nLost - nSky - nDrain) };
}
// The first number of an array that is NaN or without end, or null. A mover and a tool have whole numbers that are
// not small, so only their words of f32 are read; a small whole number read as an f32 is finite.
const span = (from, to) => Array.from({ length: to - from }, (_, k) => from + k);
const WORDS = { mv: [...span(0, 52), ...span(62, 72), ...span(76, 96)], tools: span(0, 5) };
const FLOATS = ARRAYS.filter((a) => S.HELD.includes(a.name) && (a.type === 'f32' || a.type === 'mix'));
function broken(X) {
  for (const { name, size } of FLOATS) {
    const b = S.bytes(X, name), v = new Float32Array(b.buffer, b.byteOffset, b.length / 4), wide = size / 4;
    for (const w of WORDS[name] ?? span(0, wide)) {
      for (let k = w; k < v.length; k += wide) {
        if (v[k] - v[k] !== 0) return `${name}[${(k - w) / wide}], word ${w}, is ${v[k]}`;
      }
    }
  }
  return null;
}
// what a play gives: the numbers of its calls and its records
const taker = () => {
  const got = { gives: [], records: [] };
  return { got, gives: (line, n) => got.gives.push([line, n]), say: (X) => got.records.push(S.record(X)) };
};
// a play against its pin: what differs first, or null
function apart(pin, got) {
  for (const [k, [line, n]] of got.gives.entries()) {
    if (n !== pin.gives[k]) return `${pin.name}: ${line.slice(0, 60)} gives ${n}, and the pin has ${pin.gives[k]}`;
  }
  for (const [k, r] of got.records.entries()) {
    const f = r.findIndex((x, q) => x !== pin.records[k]?.[q]);
    const where = `${pin.name}, record ${k + 1}, frame ${r[0]}`;
    if (f >= 0) return `${where}: ${S.FIELDS[f]} is ${r[f]}, and the pin has ${pin.records[k]?.[f]}`;
  }
  const short = ['gives', 'records'].find((what) => got[what].length !== pin[what].length);
  return short ? `${pin.name}: ${got[short].length} ${short}, and the pin has ${pin[short].length}` : null;
}
let records = 0, sums = 0, seen = 0;
const ONE_PLAY = ['P3', 'P4', 'P5', 'P6'].filter((g) => ONLY.includes(g));
for (const pin of pins && ONE_PLAY.length ? pins.scripts : []) {
  const [bits, by, count, look] = ['P3', 'P4', 'P5', 'P6'].map((g) => ONLY.includes(g));
  const { got, gives, say } = taker(), at = (k) => `${pin.name}, record ${k + 1}`;
  let steps = 0;
  try {
    const X = S.open(mod);
    const everyRecord = (k) => {
      if (bits) { say(X); records++; }
      if (count) {
        const { heat, parcels } = books(X), owed = X.w_owed(); sums++;
        want('P5', heat === 0n, `${at(k)}: ${heat} of heat is owed`);
        want('P5', owed === heat, `${at(k)}: w_owed gives ${owed}, and the sum from memory is ${heat}`);
        want('P5', parcels === 0n, `${at(k)}: ${parcels} parcels are not in the books`);
      }
      if (look) { const bad = broken(X); seen++; want('P6', bad === null, `${at(k)}: ${bad}`); }
    };
    const called = (Y, dt) => {
      const c = S.byCalls(Y, pins.arrays, dt), k = c.findIndex((x, q) => x !== pin.called[steps]?.[q]);
      const where = `${pin.name}, step ${++steps} of those made call by call`;
      want('P4', k < 0, `${where}: call ${k}, ${CALLS[k]}, changes something else than the referee's`);
    };
    S.play(X, S.SCRIPTS[pin.name] ?? '', { gives, say: everyRecord, ...(by ? { called } : {}) });
    if (bits) { const what = apart(pin, got); want('P3', what === null, what); }
    const due = pin.called.length;
    want('P4', !by || steps === due, `${pin.name}: ${steps} steps call by call, and the pin has ${due}`);
  } catch (e) { for (const g of ONE_PLAY) want(g, false, `${pin.name} stopped: ${e.message}`); }
}

// ---- P3 to P6 ----------------------------------------------------------------------------------------------------
for (const g of [...ONE_PLAY, 'P7', 'P8']) test(g, () => want(g, pins !== null, 'pins8a.json is absent'));
test('P3', () => {
  if (!pins) return;
  // the scripts, the text that the referee read, and the pins are of one making
  const text = S.print(), file = join(here, 'scripts8a.txt'), list = join(here, 'pins8a.sha256');
  const again = '(cargo run --release -p holon-splash-ref --example pin8a)';
  const printed = existsSync(file) && readFileSync(file, 'utf8') === text;
  want('P3', printed, 'scripts8a.txt is not what scripts8a.mjs prints (node scripts8a.mjs --write)');
  want('P3', sha(text) === pins.text.sha256, `the pins are of another scripts8a.txt ${again}`);
  want('P3', pins.record_fields.join() === S.FIELDS.join(), 'the pins name other fields');
  const names = Object.keys(S.SCRIPTS), have = pins.scripts.map((p) => p.name);
  const lone = [...names.filter((n) => !have.includes(n)), ...have.filter((n) => !names.includes(n))];
  want('P3', !lone.length, `only the pins or only scripts8a.mjs has ${lone.join(', ')}`);
  for (const p of pins.scripts) {
    want('P3', sha(S.SCRIPTS[p.name] ?? '') === p.sha256, `${p.name} is not the script of its pin`);
  }
  if (want('P3', existsSync(list), 'pins8a.sha256 is absent')) {
    const rows = readFileSync(list, 'utf8').trim().split('\n').map((x) => x.split('  '));
    const own = ([h, f]) => existsSync(join(here, f)) && sha(readFileSync(join(here, f))) === h;
    const parts = readdirSync(join(here, 'src_s8a')).filter((f) => f.endsWith('.wat')).map((f) => `src_s8a/${f}`);
    const due = ['pins8a.json', 'scripts8a.txt', ...(standIn ? [] : ['kernel_s8a.wasm', ...parts])];
    const moved = rows.filter((r) => !own(r)), unlisted = due.filter((f) => !rows.some((r) => r[1] === f));
    want('P3', !moved.length, `${moved[0]?.[1]} is not the bytes that pins8a.sha256 lists`);
    want('P3', !unlisted.length, `pins8a.sha256 does not list ${unlisted.join(', ')}`);
    read('P3', `${rows.length} files are the bytes that pins8a.sha256 lists`);
  }
  const given = pins.scripts.reduce((k, p) => k + p.gives.length, 0);
  read('P3', `${records} records and ${given} numbers given in ${pins.scripts.length} scripts are the pins'`);
});
test('P4', () => {
  if (!pins) return;
  const lone = [...S.HELD.filter((n) => !pins.arrays.includes(n)), ...pins.arrays.filter((n) => !S.HELD.includes(n))];
  want('P4', !lone.length, `only the pins or only map8a.mjs holds ${lone.join(', ')}`);
  const n = pins.scripts.reduce((k, p) => k + p.called.length, 0);
  const held = `${pins.arrays.length} arrays and ${NUMBERS.length} numbers`;
  read('P4', `${n} steps by w_call, ${18 * n} calls: of ${held} each changes what the referee's changes`);
});
test('P5', () => {
  // w_owed looks at each place that holds heat: 7 more in it, and it is told; but not in a thing that is not there
  const X = S.open(mod); let asked = 0;
  S.play(X, ['begin 16 12 12 63 8', 'lay', 'part 15 0 1 8 6 4 6 4 2 0', 'fill 1 0 300 0.3',
    'thing 0 1 1 5 2 2 2 80 0.3 0.4 8 6 8 0 0 0', 'heat 1 10240000 700 38000', 'go 5'].join('\n'));
  const lastParcel = 4 * (X.w_num(N.n) - 1), lastCell = 8 * (X.w_num(N.nc) - 1);
  const owed = (what, due) => {
    const got = X.w_owed(); asked++;
    want('P5', got === due, `with ${what} w_owed gives ${got}, not ${due}`);
  };
  const add = (name, at, by) => {
    const b = S.bytes(X, name), d = new DataView(b.buffer, b.byteOffset, b.length);
    if (name === 'ph') d.setInt32(at, d.getInt32(at, true) + by, true);
    else d.setBigInt64(at, d.getBigInt64(at, true) + BigInt(by), true);
  };
  owed('nothing moved', 0n);
  for (const [where, name, at, due] of [['the last parcel', 'ph', lastParcel, 7n],
    ['the last cell', 'hq', lastCell, 7n], ['a thing', 'mv', 384 + 208, 7n],
    ['a thing\'s share for steam', 'mv', 384 + 216, 7n],
    ['a thing that is not there', 'mv', 384 * 2 + 208, 0n], ['the heat put in', 'books', 0, -7n],
    ['the heat that left', 'books', 8, 7n], ['the air', 'books', 16, 7n], ['the tools\' heat', 'books', 24, -7n],
    ['the heat given', 'books', 32, -7n]]) {
    add(name, at, 7); owed(`7 more in ${where}`, due); add(name, at, -7);
  }
  owed('all put back', 0n);
  // of two balls under water the hot one is taken away in the midst of a step: its name still stands in the cells,
  // and nothing touches it any more. The heat rests in every other step, and it is at work in this one
  S.play(X, ['begin 16 12 12 63 8', 'lay', 'part 15 0 1 8 6 6 6 4 4 0', 'fill 1 0 300 0.3',
    'thing 0 1 1 5 2 2 2 80 0.3 0.4 8 5 6 0 0 0', 'thing 0 1 1 5 2 2 2 80 0.3 0.4 12 5 6 0 0 0',
    'heat 1 10240000 700 38000', 'go 6'].join('\n'));
  const calls = (from, to) => { for (let k = from; k < to; k++) X.w_call(k, S.DT); };
  const ball = () => Buffer.from(S.bytes(X, 'mv').subarray(384, 2 * 384)), touched = ball().readInt32LE(292);
  calls(0, 14); X.w_lose(1); const gone = ball(), heat = sha(S.bytes(X, 'ph')); calls(14, 18);
  want('P5', touched > 0, 'no water touches the ball that is to be taken away');
  want('P5', sha(S.bytes(X, 'ph')) !== heat, 'the heat rests in the step in which the ball is taken away');
  want('P5', ball().equals(gone), 'a ball that was taken away is changed by the heat of that step');
  owed('a ball taken away before the heat of a step', 0n);
  read('P5', `at ${sums} records no heat is owed and every parcel is in the books; w_owed is right ${asked} times`);
});
test('P6', () => read('P6', `at each of ${seen} records ${FLOATS.length} arrays hold numbers alone`));

// ---- P7 ----------------------------------------------------------------------------------------------------------
test('P7', () => {
  if (!pins) return;
  const X = S.open(mod); let before = 'calls with no world', worlds = 0;
  // while there is no world the referee stops at every call. The kernel gives an answer to each and no call stops, and
  // w_lay and w_pull leave something in the cells. The first world after that is the first one of a new instance, in
  // every cell of the largest grid. The referee's own module is not asked
  const early = [['w_law', 2, 0.5], ['w_law', 39, 1], ['w_pull', 1, 5, 5, 5, -98],
    ['w_world', 0, 1, 5, 5, 5, 1, 0.5, 0], ['w_part', 0, 0, 0, 0, 0, 0, 1, 1, 1, 0.1], ['w_lay'],
    ['w_part', 15, 0, 2, 0, 0, 0, 0, 0, -1, 0], ['w_fill', 1, 0, 300, 0.3], ['w_fill', 2, 33, 250, 0],
    ['w_put', 1, 0, 5, 5, 5, 0, 0, 0, 300], ['w_pour', 5, 5, 5, 5, 1, 0, 0, 4, 300], ['w_drain', 100, 5, 5, 5, 3],
    ['w_thing', 0, 1, 1, 5, 5, 5, 5, 1, 0.5, 0.5, 5, 5, 5, 0, 0, 3], ['w_anchor', 33, 1], ['w_heat', 1, 5, 300, 5],
    ['w_turn', 1, 0, 0, 1, 0], ['w_drive', 1, 1, 0, 0, 0, 0, 0, 0], ['w_shove', 1, 5, 5, 5, 1, 0, 0],
    ['w_tool', 0, 5, 5, 5, 3, 1000, 200, 300, 33], ['w_look'], ['w_owed'], ['w_free'], ['w_num', 0], ['w_at', 0],
    ['w_step', S.DT], ...Array.from({ length: 18 }, (_, k) => ['w_call', k, S.DT]), ['w_lose', 1]];
  const unmade = Object.keys(EXPORTS).filter((n) => n !== 'w_begin' && !early.some((c) => c[0] === n));
  want('P7', !unmade.length, `${unmade.join(', ')} is not made before the first world`);
  if (standIn) early.length = 0;
  for (const [name, ...a] of early) {
    const said = `${name}(${a}) with no world`; let got = null;
    try { got = X[name](...a); } catch (e) { want('P7', false, `${said} stops: ${e.message}`); }
    if (['w_fill', 'w_pour', 'w_drain'].includes(name)) want('P7', got === 0, `${said} gives ${got}, not 0`);
  }
  const largest = () => {
    const Y = S.open(mod); for (const Z of [X, Y]) Z.w_begin(128, 48, 32, 63, 8);
    const other = [...NUMBERS.filter((n) => X.w_num(n[3]) !== Y.w_num(n[3])).map((n) => n[0]),
      ...S.HELD.filter((n) => Buffer.compare(S.bytes(X, n), S.bytes(Y, n)))];
    want('P7', !other.length, `after ${before} the largest grid begins with another ${other.join(', ')}`);
  };
  largest();
  for (const pin of [...pins.scripts].reverse()) {
    const text = S.SCRIPTS[pin.name] ?? '', { got, gives, say } = taker();
    S.play(X, text, { gives, say: () => say(X) });
    const what = apart(pin, got); worlds += text.split('\n').filter((l) => l.startsWith('begin ')).length;
    if (!want('P7', what === null, `after ${before} on the same instance, ${what}`)) break;
    before = pin.name;
  }
  largest();
  read('P7', `${worlds} worlds begun one after another on one instance give the pins' records, the first of them`
    + ` after ${early.length} calls with no world, and the largest grid begins as new before them and after them`);
});

// ---- P8 ----------------------------------------------------------------------------------------------------------
test('P8', () => {
  if (!pins) return;
  const X = S.open(mod); let asked = 0;
  const gives = (what, got, due) => { asked++; want('P8', got === due, `${what} gives ${got}, not ${due}`); };
  // worlds that cannot be
  const begin = (due, ...worlds) => worlds.forEach((a) => gives(`w_begin(${a})`, X.w_begin(...a), due));
  begin(0, [10, 8, 8, 63, 8], [4, 8, 8, 63, 8], [8, 7, 8, 63, 8], [8, 8, 7, 63, 8], [132, 8, 8, 63, 8],
    [8, 129, 8, 63, 8], [8, 8, 129, 63, 8], [128, 64, 28, 63, 8], [0, 8, 8, 63, 8], [-8, 8, 8, 63, 8],
    [9, 8, 8, 63, 8], [8, 8, 8, 63, 5], [8, 8, 8, 63, 0]);
  want('P8', 128 * 64 * 28 > NCMAX && 128 * 48 * 32 === NCMAX, 'the most cells are another number');
  begin(1, [8, 8, 8, 63, 8], [128, 48, 32, 0, 4], [8, 128, 128, 63, 4]);
  // a refusal gives its number, and all that the module holds stays as it is, but its working room
  const whole = () => sha(Buffer.concat([new Uint8Array(Float64Array.from(NUMBERS, (n) => X.w_num(n[3])).buffer),
    ...S.HELD.map((name) => S.bytes(X, name))]));
  const kept = (what, call, due) => {
    const was = whole(); gives(what, call(), due);
    want('P8', whole() === was, `${what} is refused and changes what is there`);
  };
  S.play(X, ['begin 16 14 12 63 8', 'lay', 'part 15 0 1 8 7 4 6 5 2 0', 'fill 1 0 300 0.3',
    'part 15 0 1 5 5 8 2 2 1 0', 'fill 2 25 250 0'].join('\n'));
  for (const a of [[10, 8, 8, 63, 8], [128, 64, 28, 63, 8]]) kept(`w_begin(${a}) in a world`, () => X.w_begin(...a), 0);
  const rock = () => X.w_world(0, 8, 7, 100, 0, 0, 0, 1), at = [8, 7, 6], top = [16, 14, 12], n = X.w_num(N.n);
  for (let k = 1; k <= 16; k++) gives(`w_world, the ${k}th`, rock(), k);
  kept('w_world past the 16th', rock, -1); gives('the solids of the world', X.w_num(N.nworld), 16);
  const drop = (x) => X.w_put(1, 0, ...x, 0, 0, 0, 300);
  for (let a = 0; a < 3; a++) {
    for (const x of [NaN, -5, 2, top[a] - 2, top[a] + 5, Infinity]) {
      kept(`w_put with ${'xyz'[a]} = ${x}`, () => drop(at.map((y, b) => (b === a ? x : y))), -2);
    }
  }
  gives('w_put at the edge of its room', drop([2.01, 2.01, 2.01]), n);
  const thing = () => X.w_thing(1, 1, 1.73, 6, 4, 4, 4, 100, 0.3, 0.4, 8, 7, 8, 0, 0, 0);
  for (let k = 1; k <= 24; k++) gives(`w_thing, the ${k}th`, thing(), k);
  kept('w_thing past the 24th', thing, -1);
  X.w_lose(7); gives('w_thing with the 7th free', thing(), 7);
  // what does nothing: a push on the world, on nobody or on what is held, a call for ice on a thing, one for things
  // on ice, on nobody or on the world, a step that is not longer than nothing, a number that is no call
  X.w_lose(20); X.w_drive(3, 1, 1, 2, 3, 0, 0, 0);
  const nothing = (what, call) => kept(what, call, undefined), push = [8, 7, 8, 9, 9, 9], way = [1, 1, 1, 1, 1, 1, 1];
  nothing('w_shove on the world', () => X.w_shove(0, ...push));
  nothing('w_shove on nobody', () => X.w_shove(20, ...push));
  nothing('w_shove on a held thing', () => X.w_shove(3, ...push));
  nothing('w_shove on a piece that is not there', () => X.w_shove(50, ...push));
  nothing('w_anchor on a thing', () => X.w_anchor(24, 1));
  nothing('w_anchor on a piece that is not there', () => X.w_anchor(50, 1));
  for (const [who, b] of [['nobody', 20], ['ice', 25], ['the world', 0]]) {
    nothing(`w_drive on ${who}`, () => X.w_drive(b, ...way));
    nothing(`w_heat on ${who}`, () => X.w_heat(b, 1e5, 300, 9));
    nothing(`w_turn on ${who}`, () => X.w_turn(b, 0, 1, 0, 0));
    if (who !== 'ice') nothing(`w_lose on ${who}`, () => X.w_lose(b));
  }
  for (const dt of [0, -S.DT, NaN]) {
    nothing(`w_step(${dt})`, () => X.w_step(dt)); nothing(`w_call(17, ${dt})`, () => X.w_call(17, dt));
  }
  for (const k of [18, -1]) nothing(`w_call(${k})`, () => X.w_call(k, S.DT));
  kept('w_drain where nothing is', () => X.w_drain(9, 8, 7, 11.9, 0.2), 0);
  // a number past its list stops the call before it writes, and the last one of the list does not
  gives('w_law with number 39', X.w_law(39, 1), undefined);
  const part = [0, 0, 0, 0, 0, 0, 0, 1], mover = { w_anchor: [1], w_heat: [9, 300, 9], w_turn: [1, 0, 0, 0],
    w_drive: way, w_shove: push, w_lose: [] };
  for (const [what, call] of [['w_law with number 40', () => X.w_law(40, 1)],
    ['w_part on a 17th shape', () => X.w_part(16, 0, ...part)],
    ['w_part with a 9th part', () => X.w_part(0, 8, ...part)],
    ['w_thing of a 17th shape', () => X.w_thing(16, 1, 1, 1, 1, 1, 1, 1, 0, 0, 8, 7, 8, 0, 0, 0)],
    ['w_tool with a 5th spot', () => X.w_tool(4, 8, 7, 6, 1, 1, 200, 300, 0)],
    ...[64, 24, 1, -1].map((l) => [`w_tool with the name ${l}`, () => X.w_tool(0, 8, 7, 6, 1, 1, 200, 300, l)]),
    ...[[2, 64], [2, 24], [2, 1], [2, -1], [2, 281], [1, 25], [3, 63], [0, 0], [4, 0], [257, 0]].flatMap(([q, l]) => [
      [`w_put of kind ${q} with the name ${l}`, () => X.w_put(q, l, ...at, 0, 0, 0, 250)],
      [`w_fill of kind ${q} with the name ${l}`, () => X.w_fill(q, l, 250, 0)]]),
    ...Object.entries(mover).map(([name, a]) => [`${name} on number 64`, () => X[name](64, ...a)])]) {
    const was = whole(); let stopped = false; asked++;
    try { call(); } catch (e) { stopped = e instanceof WebAssembly.RuntimeError; }
    want('P8', stopped, `${what} does not stop`);
    want('P8', whole() === was, `${what} changes what is there`);
  }
  // no more parcels than there is room for, and no name when all are in use
  let last = 0; while (last >= 0 && X.w_num(N.n) < NPMAX) last = drop(at);
  gives('the last w_put', last, NPMAX - 1); kept('w_put in a full world', () => drop(at), -1);
  kept('w_put outside a full world', () => drop([0, 0, 0]), -1);
  gives('w_free', X.w_free(), 26); X.w_begin(16, 14, 12, 63, 8);
  for (let l = 25; l < 64; l++) { gives('w_free', X.w_free(), l); X.w_put(2, l, ...at, 0, 0, 0, 250); }
  kept('w_free with every name in use', () => X.w_free(), 0);
  // and a refused world leaves nothing behind for the next one
  X.w_begin(10, 8, 8, 63, 8);
  const pin = pins.scripts.find((p) => p.name === 'still.1'), after = taker();
  S.play(X, S.SCRIPTS['still.1'], { gives: after.gives, say: () => after.say(X) });
  const what = apart(pin, after.got); want('P8', what === null, `after a refused world ${what}`);
  read('P8', `${asked} answers are the ones due, and what is refused leaves all as it was`);
});

// ---- the end -----------------------------------------------------------------------------------------------------
let green = 0;
for (const g of all.filter((x) => ONLY.includes(x))) {
  console.log(`${g} ${GATES[g]}: ${fails[g] ? `FAIL -- ${fails[g].join('; ')}` : 'pass'}`);
  if (!fails[g]) { green++; reads[g].forEach((x) => console.log(`  ${x}`)); }
}
if (!args.includes('--no-cost') && !opt('--only')) {
  const c = spawnSync(process.execPath, [join(here, 'step_time8a.mjs'), wasm], { encoding: 'utf8' });
  const lines = String(c.stdout || c.stderr || c.error).trim().split('\n');
  console.log(`the cost, which turns no test red:\n${lines.map((l) => `  ${l}`).join('\n')}`);
}
console.log(`the gate took ${((performance.now() - t0) / 1000).toFixed(1)} s`);
console.log(`S8a kernel gates: ${green}/${ONLY.length} (${records} records)`);
process.exit(green === ONLY.length ? 0 : 1);
