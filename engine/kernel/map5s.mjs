// The rows of the fine law (briefs/FINE.md, B9, B11 and B13): map5s.bin, the solved pairs and triples as rigid
// bodies and their words, and map5s.json, the molecule's head, the draws and the digests. The kernel forms law 7 of
// them, a room at a time, and --lay writes the formed numbers into its text.
// usage: node map5s.mjs --start map5u.json      a first file: law 6's own pairs and triples, each a row alone
//        node map5s.mjs --add FILE [--add FILE]...   solved rows join
//        node map5s.mjs --form                  the forming on kernel_s5s.wasm, and what it reads
//        node map5s.mjs --lay                   the same, src_s5s/9n_numbers5.wat and the head's C6 and C9
//        node map5s.mjs --check                 the file is whole: counts, digests, bodies, twins
//        node map5s.mjs --arms FILE             every row's word of the arms, and the head's charge and bendings
//                                               (run4r.mjs words writes FILE; armed() has its form)
//   --file map5s.json   the rows' file, beside this one where none is named; the .bin stands beside the .json
//   --out FILE          where --start and --add write, the rows' file itself where none is named
//   --wasm FILE         the module, kernel_s5s.wasm; --wat DIR  the text's folder, src_s5s
//   --solved TEXT       with --start or --add: what solved the rows, a line of the head
//
// The form of an --add file, which carries one draw. Lengths are in bohr and words in kJ/mol:
//   { "draw": { "name": "the liquid at 300 K", "twins": 500, "ln": 0.030002250303798 },
//     "pairs":  [[flag, meets, solve, limit, step, arms,  x 18], ...],
//     "thirds": [[flag, meets, third, arms, wide, deep,  x 27], ...] }
//   flag    0 a row alone; 1 and 2 the two spreads of one twin, the closer one first, the two rows side by side
//   meets   how many such a pair or triple a molecule meets: over a draw, the sum of meets times the mean of a twin's
//           two energies is a molecule's energy of it. 0 where the row is no part of a draw
//   solve   of a pair, what S4b solves less the two waters alone; limit, what the space's limit adds; step, CCSD(T)'s
//           step in the wider space; arms, what the arms answer. A part that is not solved is 0
//   third   of a triple, its third by second order in the three's own functions; arms, what the arms answer; wide,
//           the wider space's shift of it, null for none; deep, what stands past second order, null for none
//   x       O, H, H of each water. A water is the head's rigid one within 2e-6 bohr, or the row is refused
//   twins   how many twins the draw drew, solved or not: a sum over the draw takes the twins that stand times what
//           was drawn over them. 0 where the rows are no draw's; ln the logarithm of the two spreads' ratio
// A draw whose name stands in the file for that kind takes the place of the older one, so a file is laid again with
// no harm. A kind holds 32 draws at the most.
//
// map5s.bin is little-endian, the pairs first and then the triples. A row is, in 32-bit floats, for each water past
// the first its oxygen's place and its turning (w, x, y, z), w >= 0, in the first water's frame; the four words; what
// a molecule meets; and one u32, four times the draw's number in its kind and the flag. A pair is 52 bytes and a
// triple 80. The first water's frame has its oxygen at 0, x from its second hydrogen to its first, z to the middle of
// the two and y = z cross x. A place is read back by add, mul and div alone, so its bits are one on every machine.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const me = fileURLToPath(import.meta.url), here = dirname(me);
export const KJ = 2625.499639479163, KINDS = ['pairs', 'thirds'], DRAWS = 32, ROOM = 2048, ROW_BYTES = 256;
const WORDS = { pairs: ['solve', 'limit', 'step', 'arms'], thirds: ['third', 'arms', 'wide', 'deep'] };
const WATERS = { pairs: 2, thirds: 3 }, BYTES = { pairs: 52, thirds: 80 }, OPEN = new Set(['wide', 'deep']);
const LINE = 6, OFF = 2e-6;   // the words of an --add line before its coordinates; bohr
const need = (ok, what) => { if (!ok) throw new Error(what); };
const sha = (b) => createHash('sha256').update(b).digest('hex');

// ---- a molecule as a rigid body -----------------------------------------------------------------------------------
const minus = (a, b) => a.map((x, k) => x - b[k]), dot = (a, b) => a.reduce((s, x, k) => s + (x * b[k]), 0.0);
const cross = (a, b) => [(a[1] * b[2]) - (a[2] * b[1]), (a[2] * b[0]) - (a[0] * b[2]), (a[0] * b[1]) - (a[1] * b[0])];
const over = (a) => { const l = Math.sqrt(dot(a, a)); return a.map((x) => x / l); };
// a water's oxygen and its three axes, square to each other
function bodyOf(c, w) {
  const [O, P, Q] = [0, 3, 6].map((k) => c.slice((9 * w) + k, (9 * w) + k + 3));
  const z = over(O.map((x, k) => (P[k] + Q[k]) - (2.0 * x))), d = minus(P, Q), along = dot(d, z);
  const x = over(d.map((v, k) => v - (along * z[k])));
  return { O, axes: [x, cross(z, x), z], atoms: [O, P, Q] };
}
// the turning of three axes, w >= 0, by the largest of its four
function turnOf([x, y, z]) {
  const four = [1.0 + x[0] + y[1] + z[2], (1.0 + x[0]) - y[1] - z[2], (1.0 - x[0]) + y[1] - z[2],
    ((1.0 - x[0]) - y[1]) + z[2]], k = four.indexOf(Math.max(...four)), s = 2.0 * Math.sqrt(four[k]);
  const v = [[four[0], y[2] - z[1], z[0] - x[2], x[1] - y[0]], [y[2] - z[1], four[1], y[0] + x[1], z[0] + x[2]],
    [z[0] - x[2], y[0] + x[1], four[2], z[1] + y[2]], [x[1] - y[0], z[0] + x[2], z[1] + y[2], four[3]]][k];
  return v.map((t) => (v[0] < 0.0 ? -t : t) / s);
}
// a row's waters past the first, seven numbers each, or a text that says why it is no row of this molecule
export function packed(head, c) {
  const first = bodyOf(c, 0), body = [];
  for (let w = 0; w < c.length / 9; w++) {
    const b = bodyOf(c, w), arms = [1.0, -1.0].map((s) => b.O.map((o, k) => o + (head.arm * ((s * head.sin
      * b.axes[0][k]) + (head.cos * b.axes[2][k]))))), off = Math.max(...[...minus(arms[0], b.atoms[1]),
      ...minus(arms[1], b.atoms[2])].map(Math.abs));
    if (!(off <= OFF)) return `water ${w + 1} is ${off} bohr off the rigid one`;
    if (w) {
      const seen = (v) => first.axes.map((a) => dot(a, v));
      body.push(...seen(minus(b.O, first.O)), ...turnOf(b.axes.map(seen)));
    }
  }
  return body;
}
// the coordinates of a row, bohr, from its waters past the first: add, mul and div alone
export function placed({ arm, sin, cos }, body) {
  const X = arm * sin, Z = arm * cos, out = [0.0, 0.0, 0.0, X, 0.0, Z, -X, 0.0, Z];
  for (let o = 0; o < body.length; o += 7) {
    const [px, py, pz, w, x, y, z] = body.slice(o, o + 7), s = 2.0 / (((w * w) + (x * x)) + ((y * y) + (z * z)));
    const a = [1.0 - (s * ((y * y) + (z * z))), s * ((x * y) + (w * z)), s * ((x * z) - (w * y))];
    const c = [s * ((x * z) + (w * y)), s * ((y * z) - (w * x)), 1.0 - (s * ((x * x) + (y * y)))], p = [px, py, pz];
    out.push(...p, ...p.map((v, k) => v + ((X * a[k]) + (Z * c[k]))), ...p.map((v, k) => v
      + ((Z * c[k]) - (X * a[k]))));
  }
  return out;
}

// ---- the file -----------------------------------------------------------------------------------------------------
// a file of rows: { json, head, rows, counts }, rows a kind's bytes
const binOf = (file) => file.replace(/\.json$/, '.bin');
export function readRows(file = join(here, 'map5s.json')) {
  need(existsSync(file) && existsSync(binOf(file)), `no rows at ${file} and ${basename(binOf(file))}`);
  const json = JSON.parse(readFileSync(file, 'utf8')), b = new Uint8Array(readFileSync(binOf(file)));
  const cut = json.counts.pairs * BYTES.pairs, end = cut + (json.counts.thirds * BYTES.thirds);
  need(b.length === end, `${basename(binOf(file))} has ${b.length} bytes, and its counts ask for ${end}`);
  return { json, head: json.head, counts: json.counts, rows: { pairs: b.subarray(0, cut), thirds: b.subarray(cut) } };
}
export const drawsOf = (file, which) => file.json.draws.filter((d) => d.kind === which);
// row i of a kind: { flag, draw, meets, c } and its words, kJ/mol, null for none; c in bohr
export function rowOf(file, which, i) {
  const at = BYTES[which] * i, b = file.rows[which], d = new DataView(b.buffer, b.byteOffset + at, BYTES[which]);
  const n = 7 * (WATERS[which] - 1), f = (k) => d.getFloat32(4 * k, true), last = d.getUint32(BYTES[which] - 4, true);
  const body = Array.from({ length: n }, (_, k) => f(k));
  const words = WORDS[which].map((w, k) => [w, Number.isNaN(f(n + k)) ? null : f(n + k)]);
  return { ...Object.fromEntries(words), meets: f(n + 4), draw: last >>> 2, flag: last & 3, body,
    c: placed(file.head, body) };
}
const PURE = new Uint8Array(Float32Array.of(NaN).buffer);
function bytesOf(which, body, words, meets, draw, flag) {
  const out = new Uint8Array(BYTES[which]), d = new DataView(out.buffer), v = [...body, ...words, meets];
  v.forEach((x, k) => { if (x === null) out.set(PURE, 4 * k); else d.setFloat32(4 * k, x, true); });
  d.setUint32(BYTES[which] - 4, (4 * draw) + flag, true);
  return out;
}
const joined = (list) => {
  const out = new Uint8Array(list.reduce((n, b) => n + b.length, 0));
  list.reduce((at, b) => { out.set(b, at); return at + b.length; }, 0);
  return out;
};
const drawOf = (b, which, i) => new DataView(b.buffer, b.byteOffset).getUint32((BYTES[which] * (i + 1)) - 4,
  true) >>> 2;
// a draw's lines of a kind take their place in the file: how many rows went and came
export function laid(file, which, { name, twins = 0, ln = 0.0 }, lines) {
  const size = LINE + (9 * WATERS[which]), all = file.json.draws, was = file.rows[which];
  need(typeof name === 'string' && name, 'a draw has no name');
  need(Number.isInteger(twins) && twins >= 0 && Number.isFinite(ln),
    `the draw "${name}" says twins ${twins}, ln ${ln}`);
  let entry = all.find((d) => d.kind === which && d.name === name);
  if (!entry) {
    need(drawsOf(file, which).length < DRAWS, `the ${which} have ${DRAWS} draws, and there is room for no more`);
    all.push(entry = { name, kind: which });
  }
  const at = drawsOf(file, which).indexOf(entry), out = lines.map((v, i) => {
    const where = `${name}, line ${i + 1} of the ${which}`;
    need(v.length === size, `${where} has ${v.length} words, and a line has ${size}`);
    need(v.every((x, k) => Number.isFinite(x) || (x === null && which === 'thirds' && (k === 4 || k === 5))),
      `${where} holds a word that is no number`);
    const [flag, meets] = v, next = lines[i + 1], before = lines[i - 1]?.[0];
    need([0, 1, 2].includes(flag) && (flag !== 1 || next?.[0] === 2) && (flag !== 2 || before === 1),
      `${where}: a twin's two rows, 1 and 2, stand side by side`);
    need(flag !== 1 || which === 'pairs' || (v[4] === null) === (next[4] === null),
      `${where}: the wider space's shift stands at one of a twin's two rows`);
    need(!flag || (twins > 0 && ln > 0.0), `${where} is a twin's, and its draw has no twins or no logarithm`);
    const body = packed(file.head, v.slice(LINE));
    need(typeof body !== 'string', `${where}: ${body}`);
    return bytesOf(which, body, v.slice(2, LINE), meets, at, flag);
  });
  const n = was.length / BYTES[which], kept = [];
  for (let i = 0; i < n; i++) if (drawOf(was, which, i) !== at) kept.push(was.subarray(BYTES[which] * i,
    BYTES[which] * (i + 1)));
  const both = out.filter((b) => (b[BYTES[which] - 4] & 3) === 1).length;
  need(both <= twins || !both, `${name}: ${both} twins of the ${which} stand, and ${twins} were drawn`);
  Object.assign(entry, { twins, ln, rows: out.length, sha256: sha(JSON.stringify(lines)) });
  file.rows[which] = joined([...kept, ...out]);
  file.counts[which] = file.rows[which].length / BYTES[which];
  return { gone: n - kept.length, come: out.length };
}
const WHAT = 'the rows that law 7 is formed of (briefs/FINE.md, B9), which map5s.bin holds: solved pairs and triples '
  + 'of one rigid water. The head is in bohr, e and hartree. A draw is its name, its kind, how many twins it drew, '
  + 'the logarithm of its two spreads, how many of its rows stand and the SHA-256 of its lines as they were handed '
  + 'in. `left` is what the forming\'s folds leave out, kJ/mol a shell';
export const empty = (head, source, by) => ({ head, rows: { pairs: new Uint8Array(0), thirds: new Uint8Array(0) },
  counts: { pairs: 0, thirds: 0 }, json: { what: WHAT, solved_by: by, source, head, draws: [] } });
export function writeRows(to, file) {
  const b = joined(KINDS.map((w) => file.rows[w])), { what, solved_by, source, draws, left } = file.json;
  writeFileSync(binOf(to), b);
  writeFileSync(to, `${JSON.stringify({ what, solved_by, source, head: file.head, counts: file.counts, draws,
    bytes: b.length, sha256: sha(b), left }, null, 1)}\n`);
}
// law 6's own maps as a file of rows, each alone. The far third's strength is the bending's times the pull's until
// the deep triples form it
export async function started(from) {
  const { readMaps } = await import('./scripts5u.mjs'), map = readMaps(from), { head } = map;
  const mean = (head.bend[0] + head.bend[1] + head.bend[2]) / 3.0;
  const mu = 2.0 * head.q * ((head.arm * head.cos) - head.seat);
  const c9 = 0.75 * mean * (head.c6 - (2.0 * mean * mu * mu));
  const file = empty({ ...head, damp: 2.8, c9 }, map.source, map.by), name = 'law 6\'s own rows';
  laid(file, 'pairs', { name }, map.pairs.map((p) => [0, 0.0, KJ * p.solved, KJ * p.limit, 0.0, KJ * p.arms,
    ...p.c]));
  laid(file, 'thirds', { name }, map.thirds.map((p) => [0, 0.0, KJ * (p.mean + p.more + p.limit), KJ * p.arms, null,
    null, ...p.c]));
  return file;
}

// what a kind's rows are solved to, kJ/mol: a pair's line, and a triple's third with the wider space's shift
export const lineOf = (which, p) => (which === 'pairs' ? ((p.solve + p.limit) + p.step) + p.arms
  : (p.third + p.arms) + (p.wide ?? 0.0));
// the bodies of a kind's rows as texts, for the question whether a row stands in a file
export const bodiesOf = (file, which) => new Set(Array.from({ length: file.counts[which] }, (_, i) => (
  Buffer.from(file.rows[which].subarray(BYTES[which] * i, (BYTES[which] * i) + (28 * (WATERS[which] - 1))))
    .toString('hex'))));

// ---- the stream ---------------------------------------------------------------------------------------------------
// the kinds that the kernel's s_open takes, in their order: the triples, the wider space's shift of them, those
// solved past second order, the pairs
export const STREAM = { thirds: 0, wide: 1, deep: 2, pairs: 3 }, PASSES = 4;
const whichOf = (stream) => (stream === 'pairs' ? 'pairs' : 'thirds');
const lastOf = (file, which, i) => new DataView(file.rows[which].buffer, file.rows[which].byteOffset)
  .getUint32((BYTES[which] * (i + 1)) - 4, true);
// the draws of a kind as a stream needs them: a sum over a draw is weighed by the twins drawn over those that stand
export function sharesOf(file, which) {
  const draws = drawsOf(file, which), stand = draws.map(() => 0);
  for (let i = 0; i < file.counts[which]; i++) {
    const last = lastOf(file, which, i);
    if ((last & 3) === 1) stand[last >>> 2]++;
  }
  return draws.map((d, i) => ({ ln: d.ln, share: stand[i] ? d.twins / stand[i] : 1.0, stand: stand[i] }));
}
// The rooms of a stream as bytes (B9), each { n, bytes }: 2,048 rows at the most, and no twin over two of them. A row
// is its coordinates, bohr, from @0; its line @216 and its second word @224, hartree; what a molecule meets @232; the
// draw @240 and the flag @244, i32, 4 more where the second word stands; the logarithm of its draw's spreads @248.
// `some` names the rows, all where it is absent
export function roomsOf(file, stream, some = null) {
  const which = whichOf(stream), shares = sharesOf(file, which), rooms = [[]];
  for (const i of some ?? Array.from({ length: file.counts[which] }, (_, q) => q)) {
    const p = rowOf(file, which, i);
    if (stream === 'deep' && p.deep === null) continue;
    if (rooms.at(-1).length + (p.flag === 1 ? 2 : 1) > ROOM) rooms.push([]);
    rooms.at(-1).push(p);
  }
  return rooms.filter((r) => r.length).map((room) => {
    const bytes = new Uint8Array(ROW_BYTES * room.length), d = new DataView(bytes.buffer);
    room.forEach((p, q) => {
      const o = ROW_BYTES * q, { ln, share } = shares[p.draw], twin = p.flag && stream !== 'deep';
      p.c.forEach((x, k) => d.setFloat64(o + (8 * k), x, true));
      const line = stream === 'deep' ? p.deep : which === 'pairs' ? ((p.solve + p.limit) + p.step) + p.arms
        : p.third + p.arms, wide = which === 'thirds' && p.wide !== null;
      d.setFloat64(o + 216, line / KJ, true); d.setFloat64(o + 224, wide ? p.wide / KJ : 0.0, true);
      d.setFloat64(o + 232, p.flag ? p.meets * share : p.meets, true);
      d.setInt32(o + 240, p.draw, true); d.setInt32(o + 244, (twin ? p.flag : 0) + (wide ? 4 : 0), true);
      d.setFloat64(o + 248, twin ? ln : 0.0, true);
    });
    return { n: room.length, bytes };
  });
}
// ---- the forming --------------------------------------------------------------------------------------------------
const HEAD = [['q', 8], ['bend', 16], ['arm', 40], ['sin', 48], ['cos', 56], ['seat', 64], ['c6', 72], ['cut', 80],
  ['rs', 88], ['damp', 96], ['c9', 104]];
// Law 7's numbers formed on a module of a file's rows (B10): the head handed over, and then the streams in the order
// of the kinds, each stream's rooms twice a pass. `rows` names the rows of a kind that are streamed, `streams` the
// kinds. The numbers stand in $SNUM5 when it returns; the answer is the seconds of processor of each stream
export function formed(m, file, { rows = {}, streams = Object.keys(STREAM), say = () => {} } = {}) {
  const { X, d, u8 } = m, at = X.s_room(), cost = {};
  const cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1e6; };
  const taken = (what, got) => need(got === 0, `${what} answers ${got}, code ${X.s_reason()}`);
  const fill = ({ n, bytes }) => { u8.set(bytes, at); return n; };
  u8.fill(0, at, at + 128);
  d.setInt32(at, file.counts.pairs + file.counts.thirds, true); d.setInt32(at + 4, file.json.source, true);
  for (const [w, o] of HEAD) [file.head[w]].flat().forEach((x, i) => d.setFloat64(at + o + (8 * i), x, true));
  taken('s_head()', X.s_head());
  for (const stream of Object.keys(STREAM).filter((s) => streams.includes(s))) {
    const kind = STREAM[stream], rooms = roomsOf(file, stream, rows[whichOf(stream)] ?? null), t0 = cpu();
    if (stream === 'wide' && !rooms.some((r) => wideIn(r))) continue;
    if (!rooms.length) continue;
    if (stream === 'deep') {
      need(rooms.length === 1, `the deep triples fill ${rooms.length} rooms, and s_ninth reads one`);
      taken('s_open(2, 0)', X.s_open(kind, 0));
      taken('s_sum', X.s_sum(fill(rooms[0])));
      say(`C9 by the deep triples: ${X.s_ninth(file.head.damp)}`);
    } else {
      for (let pass = 0; pass < PASSES; pass++) {
        taken(`s_open(${kind}, ${pass})`, X.s_open(kind, pass));
        for (const r of rooms) taken('s_sum', X.s_sum(fill(r)));
        taken('s_close()', X.s_close());
        for (const r of rooms) taken('s_read', X.s_read(fill(r)));
      }
      taken('s_form()', X.s_form());
    }
    cost[stream] = cpu() - t0;
  }
  return cost;
}
const wideIn = ({ n, bytes }) => Array.from({ length: n }, (_, q) => bytes[(ROW_BYTES * q) + 244] & 4).some(Boolean);
// what the forming kept of a kind, in kJ/mol, MPa and rows (s_left)
export function leftOf({ X }, stream) {
  const f = (k) => X.s_left((64 * STREAM[stream]) + k), some = (a, n) => Array.from({ length: n }, (_, i) =>
    f(a + i));
  if (stream === 'deep') return { rows: f(0), c9: f(1), doubt: f(2), left: f(3), asked: f(4), damp: f(5) };
  const n = SHELLS[whichOf(stream)].length;
  return { rows: f(0), twins: f(1), ridge: f(2), place: f(3), mu: f(4), next: f(5), rms: f(6), heavy: f(7),
    shells: some(8, n), count: some(20, n), size: some(32, n), ridges: some(44, 4), energy: some(48, 2),
    push: some(50, 2), pull: some(52, 2) };
}
// the shells' ends, angstrom, the last with none: a triple's by its middle side, a pair's by the oxygens
export const SHELLS = { thirds: [2.9, 3.2, 3.6, 4.0, 4.6, 5.6, Infinity],
  pairs: [2.6, 2.75, 2.9, 3.1, 3.3, 3.7, 4.2, 4.8, 5.6, 6.4, 7.4, Infinity] };
const sci = (x) => x.toExponential(0), three = (v) => v.map((x) => x.toFixed(4)).join(', ');
function told(m, file, cost, say) {
  for (const stream of Object.keys(cost)) {
    const r = leftOf(m, stream), t = `${cost[stream].toFixed(1)} s of processor`;
    if (stream === 'deep') {
      say(`C9, ${r.rows} triples past second order at the damping ${r.damp}: ${r.c9.toFixed(1)} ± `
        + `${r.doubt.toFixed(1)} hartree bohr^9; ${r.left.toFixed(4)} kJ/mol rms is left of `
        + `${r.asked.toFixed(4)}; ${t}`);
      continue;
    }
    say(`${{ pairs: 'the pairs', thirds: 'the triples', wide: 'the wider space\'s shift' }[stream]}: ${r.rows} rows, `
      + `${r.twins} twins, the ridge ${sci(r.ridge)}, mu ${r.mu.toFixed(2)}, and the errors ask for `
      + `${r.next.toFixed(2)}; ${t}`);
    const to = SHELLS[whichOf(stream)].map((x) => (x === Infinity ? 'past' : x.toFixed(2)));
    say(`  the shells end at, angstrom      ${to.join(', ')}`);
    say(`  their rows                       ${r.count.join(', ')}`);
    say(`  their lines, kJ/mol rms          ${three(r.size)}`);
    say(`  left out by the folds            ${three(r.shells)}`);
    say(`  of the liquid the folds leave ${r.energy[0].toFixed(3)} ± ${r.energy[1].toFixed(3)} kJ/mol a molecule and `
      + `${r.push[0].toFixed(1)} ± ${r.push[1].toFixed(1)} MPa`);
  }
}

// ---- the check ----------------------------------------------------------------------------------------------------
// what is wrong with a file of rows, a list of texts, none where it is whole; and how many rows have the places of
// one before them, for a map can hold a shape twice
export function wrongs(path) {
  let again = 0;
  const out = [], file = readRows(path), { json } = file, b = new Uint8Array(readFileSync(binOf(path)));
  const its = sha(b) === json.sha256 && b.length === json.bytes;
  if (!its) out.push(`${basename(binOf(path))} is not the file of the head`);
  for (const which of KINDS) {
    const draws = drawsOf(file, which), count = draws.map(() => 0), seen = new Set();
    for (let i = 0; i < file.counts[which]; i++) {
      const p = rowOf(file, which, i), where = `row ${i} of the ${which}`, bits = JSON.stringify(p.body);
      if (!(p.draw < draws.length) || p.flag > 2) {
        out.push(`${where} has draw ${p.draw} and flag ${p.flag}`);
        continue;
      }
      count[p.draw]++;
      if (Object.entries(p).some(([w, x]) => typeof x !== 'object' && !Number.isFinite(x) && !OPEN.has(w))) {
        out.push(`${where} holds a word that is no number`);
      }
      const back = packed(file.head, p.c);
      if (typeof back === 'string') out.push(`${where}: ${back}`);
      else if (back.some((x, k) => Math.abs(x - p.body[k]) > OFF)) out.push(`${where} is not read back`);
      if (p.flag === 1) {
        const q = i + 1 < file.counts[which] ? rowOf(file, which, i + 1) : { flag: 0 };
        // the two spreads of a twin have one turning a water, and its centers go apart by the logarithm
        const far = (r) => r.body.length && Math.hypot(...middleOf(file.head, r, 1)), ln = draws[p.draw].ln;
        if (q.flag !== 2 || q.draw !== p.draw) out.push(`${where} has no second spread beside it`);
        else if (Math.abs(Math.log(far(q) / far(p)) - ln) > 1e-5) {
          out.push(`${where} and the next stand ${Math.log(far(q) / far(p))} apart, and the draw says ${ln}`);
        }
      }
      again += seen.has(bits);
      seen.add(bits);
    }
    draws.forEach((d, k) => {
      if (d.rows !== count[k]) out.push(`"${d.name}" has ${count[k]} rows, the head's ${d.rows}`);
    });
  }
  return { bad: out, again };
}
// the center of water w of a row less the first one's, bohr, by the masses of its three nuclei
function middleOf(head, { c }, w) {
  const O = 15.9949146196, H = 1.00782503223, at = (n) => [0, 1, 2].map((k) => ((O * c[(9 * n) + k])
    + (H * (c[(9 * n) + 3 + k] + c[(9 * n) + 6 + k]))) / (O + (2.0 * H)));
  return minus(at(w), at(0));
}

// ---- the arms' words ----------------------------------------------------------------------------------------------
// The words that run4r.mjs reads of a file's rows (briefs/PULLS.md, B7) take the place of the older ones, and the
// held water's charge and bendings those of the head. They are bound to the rows that they were made for:
//   { "rows": the SHA-256 of the .bin file, "by": what read them, "head": { "q": e, "bend": [x, y, z] bohr^3 },
//     "pairs": [kJ/mol a row], "thirds": [kJ/mol a row] }, the rows in the file's order
export function armed(file, { rows, by, head, pairs, thirds }) {
  const its = sha(joined(KINDS.map((w) => file.rows[w])));
  need(rows === its, `the words are of the rows ${String(rows).slice(0, 16)}, and the file's are `
    + its.slice(0, 16));
  need([head?.q, ...(head?.bend ?? [])].filter((x) => x > 0.0 && x < Infinity).length === 4,
    'the words have no charge or no three bendings');
  for (const [which, v] of [['pairs', pairs], ['thirds', thirds]]) {
    need(Array.isArray(v) && v.length === file.counts[which], `${v?.length} words are of the ${which}, and `
      + `${file.counts[which]} rows stand`);
    const bad = v.findIndex((x) => !Number.isFinite(x)), k = (7 * (WATERS[which] - 1)) + WORDS[which].indexOf('arms');
    need(bad < 0, `word ${bad} of the ${which} is no number`);
    const b = file.rows[which] = file.rows[which].slice(), d = new DataView(b.buffer);
    v.forEach((x, i) => d.setFloat32((BYTES[which] * i) + (4 * k), x, true));
  }
  Object.assign(file.head, { q: head.q, bend: [...head.bend] });
  if (by) file.json.solved_by = `${file.json.solved_by.split('; the arms by ')[0]}; the arms by ${by}`;
}

// ---- the call -----------------------------------------------------------------------------------------------------
async function main(args) {
  const after = (f, or) => (args.includes(f) ? args[args.indexOf(f) + 1] : or), say = (s) => console.log(s);
  const own = resolve(after('--file', join(here, 'map5s.json'))), to = resolve(after('--out', own));
  need(own.endsWith('.json') && to.endsWith('.json'), 'a file of rows ends in .json');
  const count = (f) => `${f.counts.pairs} pairs and ${f.counts.thirds} triples`;
  if (args.includes('--check')) {
    const { bad, again } = wrongs(own);
    bad.slice(0, 20).forEach((s) => say(`WRONG ${s}`));
    const f = readRows(own);
    say(`${basename(own)}: ${count(f)} in ${f.json.draws.length} draws, `
      + `${bad.length ? `${bad.length} wrong` : 'whole'}; ${again} rows have the places of an earlier one`);
    process.exitCode = bad.length ? 1 : 0;
    return;
  }
  if (args.includes('--arms')) {
    const file = readRows(own);
    armed(file, JSON.parse(readFileSync(resolve(after('--arms')), 'utf8')));
    writeRows(to, file);
    say(`the arms' words of ${count(file)} are in ${basename(to)}; its charge is ${file.head.q}, its bendings `
      + `${file.head.bend.join(', ')}`);
    return;
  }
  if (args.includes('--start') || args.includes('--add')) {
    const file = args.includes('--start') ? await started(resolve(after('--start'))) : readRows(own);
    if (after('--solved')) file.json.solved_by = after('--solved');
    args.forEach((a, i) => {
      if (a !== '--add') return;
      const { draw, pairs = [], thirds = [] } = JSON.parse(readFileSync(resolve(args[i + 1]), 'utf8'));
      for (const [which, lines] of [['pairs', pairs], ['thirds', thirds]]) {
        if (!lines.length) continue;
        const { gone, come } = laid(file, which, draw ?? {}, lines);
        say(`${basename(args[i + 1])}: ${come} ${which} join as "${draw.name}"`
          + `${gone ? `, and its ${gone} older rows go` : ''}`);
      }
    });
    writeRows(to, file);
    say(`${count(file)} are in ${basename(to)} and ${basename(binOf(to))}`);
    return;
  }
  need(args.includes('--form') || args.includes('--lay'),
    'one of --start, --add, --arms, --form, --lay and --check is asked');
  const S = await import('./scripts5s.mjs'), wasm = resolve(after('--wasm', join(here, 'kernel_s5s.wasm')));
  need(existsSync(wasm), `${wasm} is absent: build_s5s.sh builds it`);
  const m = S.fresh(new WebAssembly.Module(readFileSync(wasm))), file = readRows(own);
  m.X.m_boot();
  say(`${basename(own)}: ${count(file)}, ${file.json.draws.length} draws; sha-256 ${file.json.sha256.slice(0, 16)}`);
  const cost = formed(m, file), r = S.recordOf(m);
  told(m, file, cost, say);
  say(`the head: C6 ${r.head.c6.toFixed(3)} hartree bohr^6, C9 ${r.head.c9.toFixed(2)} hartree bohr^9; the digest `
    + `0x${r.digest.toString(16).padStart(16, '0')}; `
    + `${Object.values(cost).reduce((a, x) => a + x, 0.0).toFixed(1)} s of `
    + 'processor in all');
  if (!args.includes('--lay')) return;
  const wat = resolve(after('--wat', join(here, 'src_s5s')), '9n_numbers5.wat');
  writeFileSync(wat, S.fragment(m));
  Object.assign(file.head, { c6: r.head.c6, c9: r.head.c9 });
  file.json.left = Object.fromEntries(Object.keys(cost).filter((s) => s !== 'deep').map((s) => {
    const { rows: n, twins, ridge, mu, count, shells } = leftOf(m, s);
    return [s, { rows: n, twins, ridge, mu, count, shells }];
  }));
  writeRows(to, file);
  say(`${basename(wat)} holds the record, and ${basename(to)} its C6 and C9: build_s5s.sh lays them in the module`);
}
if (process.argv[1] === me) {
  main(process.argv.slice(2)).catch((e) => { console.log(`map5s: ${e.message ?? e}`); process.exit(1); });
}
