// The words that the hosts, the gate and the planted faults of the arms' pulls share (briefs/PULLS.md, B1 to B10):
// the file of solved rows, the rooms that the module takes them by, the forming and what it tells, the words of a
// list of pairs and triples, the pins; and the same numbers in this file's own lines, which the gate reads the module
// against. Lengths are in bohr. A row's file is in kJ/mol, and a room is in hartree.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as M from './map5s.mjs';
import { moved, waters } from './scripts4d.mjs';
import * as P5 from './scripts5u.mjs';
import * as S5 from './scripts5s.mjs';

export const here = dirname(fileURLToPath(import.meta.url));
export const { KJ } = M;
export const RUNS = join(here, 's4r_runs'), ROWS = join(RUNS, 'rows4r.json');
export const upTo = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export const need = (ok, what) => { if (!ok) throw new Error(what); };
export const sha = (b) => createHash('sha256').update(b).digest('hex');
export const sum = (v) => v.reduce((a, b) => a + b, 0.0), mean = (v) => sum(v) / v.length;
export const rms = (v) => (v.length ? Math.sqrt(v.reduce((s, x) => s + (x * x), 0.0) / v.length) : 0.0);
export const cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1e6; };

// ---- the file of rows (B9) ----------------------------------------------------------------------------------------
// rows4r.bin is little-endian, one part after another in the order of PARTS. A number is a 32-bit float but for the
// words of two marks at a row's end, u32. A place is that of map5s.bin: for each water past the first its oxygen and
// its turning, seven numbers, in the first water's frame. A row is
//   pulls  the place of a pair, 7; e, what the pair's energy gains at each of the twelve moves past the lone water's
//          own gain: water 0's arm 1 by -h and +h, its arm 2, its angle, then water 1's
//   own    the place of a triple, 14; the third's gain at each of the eighteen moves; how many such a molecule meets
//   moved  the place of a triple, 14; the third with every arm and angle moved at once by the way and by minus the
//          way; how many such a molecule meets
//   deep   the place of a triple, 14; the third moved by the way by the field, second order, CCSD and CCSD(T), and
//          then by minus the way
// The first mark is four times the row's group and its flag: a group is a twin's rows, and a flag 0 is a row alone, 1
// and 2 the two spreads of a twin. The second is, of a pull, its part, 0 to 2, plus 4 where it is fresh, plus 8 times
// its set; of a moved triple, one more than its place in `own`, or 0 where it has none, times 8, plus its set.
export const PARTS = { pulls: { waters: 2, words: 12 }, own: { waters: 3, words: 19 }, moved: { waters: 3, words: 3 },
  deep: { waters: 3, words: 8 } };
const sizeOf = (p) => (4 * ((7 * (PARTS[p].waters - 1)) + PARTS[p].words)) + 8;
const METHODS = ['the field', 'second order', 'CCSD', 'CCSD(T)'];
// what solved the lines: the part of the file, the module, the calls, the method and what a line says of it
const SOLVED = [
  ['pulls', 0, 's4b', 'p_solve of thirteen places', 'second order in aug-cc-pVDZ'],
  ['pulls', 1, 's4b', 'p_solve of thirteen places', 'CCSD(T) less second order in aug-cc-pVDZ'],
  ['pulls', 2, 's4h', 'h_pair and p_solve of thirteen places', 'the limit of NEXT.md less second order as solved in '
    + 'aug-cc-pVDZ'],
  ['own', null, 's4l', 'l_third of nineteen places', 'second order in aug-cc-pVDZ, every part in the three\'s '
    + 'functions'],
  ['moved', null, 's4l', 'l_third of two places', 'second order in aug-cc-pVDZ, every part in the three\'s '
    + 'functions'],
  ['deep', null, 's4c', 'w_solve of two places', `${METHODS.join(', ')} in aug-cc-pVDZ`],
];
const WHAT = 'the solves with moved arms that the arms\' pulls are formed of (briefs/PULLS.md, B9), which rows4r.bin '
  + 'holds as scripts4r.mjs says. Words are kJ/mol, lengths bohr. The head is the one that the 68 numbers of a '
  + 'neighbour are gathered by, law 6\'s, in bohr, e and hartree. `lone` is what the lone water gains at its six '
  + 'moves, and `water` is the lone water as lonely() has it, in hartree. `solved` has a line a part: the module '
  + 'that solved it, the first sixteen digits of its sha-256, how, by what method, how many rows, and the SHA-256 of '
  + 'the lines as they were gathered';
// A solve lays each water at the rigid arm, its oxygen, its bisector and its plane kept (run4d.mjs), so the place of
// a row is that one. A line of a rounded map has its hydrogens within ROUNDED of it, bohr
const ROUNDED = 5e-5;
export function rigid({ arm, sin, cos }, x) {
  const out = waters(x).map((w) => moved(w, [arm * sin, arm * cos])).flat(2);
  return { x: out, off: Math.max(...out.map((v, k) => Math.abs(v - x[k]))) };
}
// the file from the gathered lines of the solves: { json, bytes }
export function gathered(raw, head, water) {
  const rows = [], sets = Object.fromEntries(Object.keys(PARTS).map((p) => [p, []])), counts = {}, solved = [];
  for (const [part, { waters, words }] of Object.entries(PARTS)) {
    const list = raw[part], size = sizeOf(part), groups = new Map();
    counts[part] = list.length;
    list.forEach((r, i) => {
      const where = `row ${i} of ${part}`, v = { pulls: () => r.e.flat(), own: () => [...r.third.flat(), r.meets],
        moved: () => [r.plus, r.minus, r.meets], deep: () => [...r.plus, ...r.minus] }[part]();
      need(r.x.length === 9 * waters && v.length === words && v.every(Number.isFinite), `${where} is no whole row`);
      const laid = rigid(head, r.x), body = M.packed(head, laid.x);
      need(laid.off <= ROUNDED, `${where} stands ${laid.off} bohr off the rigid water`);
      need(typeof body !== 'string', `${where}: ${body}`);
      const g = r.group ?? i, set = r.set ? sets[part].indexOf(r.set) : 0;
      if (!groups.has(g)) groups.set(g, groups.size);
      if (set < 0) sets[part].push(r.set);
      const at = set < 0 ? sets[part].length - 1 : set, b = new Uint8Array(size), d = new DataView(b.buffer);
      [...body, ...v].forEach((x, k) => d.setFloat32(4 * k, x, true));
      need([0, 1, 2].includes(r.flag ?? 0) && at < 8, `${where} has the flag ${r.flag} and the set ${at}`);
      d.setUint32(size - 8, (4 * groups.get(g)) + (r.flag ?? 0), true);
      d.setUint32(size - 4, part === 'pulls' ? r.part + (4 * (r.fresh ? 1 : 0)) + (8 * at)
        : part === 'moved' ? (8 * (r.of + 1)) + at : at, true);
      rows.push(b);
    });
  }
  for (const [part, p, module, calls, method] of SOLVED) {
    const list = p === null ? raw[part] : raw[part].filter((r) => r.part === p);
    need(raw.modules?.[module], `the lines name no module ${module}`);
    solved.push({ part, ...(p === null ? {} : { of: p }), module: `kernel_${module}.wasm`,
      digest: raw.modules[module], calls, method, rows: list.length, sha256: sha(JSON.stringify(list)) });
  }
  const bytes = new Uint8Array(rows.reduce((n, b) => n + b.length, 0));
  rows.reduce((at, b) => { bytes.set(b, at); return at + b.length; }, 0);
  const lone = Object.fromEntries(['second order', 'CCSD(T)'].map((k) => [k, raw.lone[k]]));
  return { bytes, json: { what: WHAT, head, ln: LN, lone, solved, sets, counts, bytes: bytes.length,
    sha256: sha(bytes), water } };
}
// the logarithm of the two spreads of every twin of these lines
export const LN = 0.0300022503037987;
const binOf = (file) => file.replace(/\.json$/, '.bin');
export function writeRows(file, { json, bytes }) {
  writeFileSync(binOf(file), bytes);
  // a list of numbers stands in lines, not a line a number
  const text = JSON.stringify(json, null, 1).replace(/\[\s+(-?\d[^\][{}"]*?)\s+\]/g, (_, v) => (
    `[${v.split(/,\s+/).map((x, i) => (i ? (i % 4 ? ', ' : ',\n  ') : '') + x).join('')}]`));
  writeFileSync(file, `${text}\n`);
}
// the file as lists of rows: { x, body, group, flag, ... } with a part's own words; x are the coordinates
export function readRows(file = ROWS) {
  need(existsSync(file) && existsSync(binOf(file)), `no rows at ${file} and ${basename(binOf(file))}`);
  const json = JSON.parse(readFileSync(file, 'utf8')), b = new Uint8Array(readFileSync(binOf(file)));
  need(b.length === json.bytes && sha(b) === json.sha256, `${basename(binOf(file))} is not the file of its head`);
  const d = new DataView(b.buffer, b.byteOffset), out = { json };
  let at = 0;
  for (const [part, { waters, words }] of Object.entries(PARTS)) {
    const size = sizeOf(part), n = 7 * (waters - 1);
    out[part] = upTo(json.counts[part], (i) => {
      const o = at + (size * i), body = upTo(n, (k) => d.getFloat32(o + (4 * k), true));
      const v = upTo(words, (k) => d.getFloat32(o + (4 * (n + k)), true));
      const [m, last] = [8, 4].map((k) => d.getUint32((o + size) - k, true));
      const own = { pulls: () => ({ part: last & 3, fresh: (last >> 2) & 1, set: last >>> 3, e: [v.slice(0, 6),
        v.slice(6)] }), own: () => ({ third: [0, 6, 12].map((k) => v.slice(k, k + 6)), meets: v[18] }),
      moved: () => ({ plus: v[0], minus: v[1], meets: v[2], of: (last >>> 3) - 1, set: last & 7 }),
      deep: () => ({ plus: v.slice(0, 4), minus: v.slice(4) }) }[part]();
      return { x: M.placed(json.head, body), body, group: m >>> 2, flag: m & 3, ...own };
    });
    at += size * json.counts[part];
  }
  need(at === b.length, `${basename(binOf(file))} has ${b.length} bytes, and its counts ask for ${at}`);
  return out;
}

// ---- the lone water (B6), from S4d's lines and S4h's --------------------------------------------------------------
// A file of rows has under `water` what the module's head asks for and no form gives:
//   step    how far an arm and the angle are moved, bohr and radians
//   levels  the lone water's ten levels, hartree; places, squares  the matrices of x and of x squared in its ten
//           states, ten rows of ten, for arm 1, arm 2 and the angle
//   rest    where second order rests at the limit of NEXT.md less where it rests by the rule of ARMS.md
//   charge  the rigid water's charge on the head's seat, e, from S4b's dipole (map5j.mjs)
//   fields  its energy by CCSD(T) in a field of FIELD along x, y, z, by minus and plus, at rest and at the six
//           moves; bare, its energy at rest with no field, hartree
export const FIELD = 2 ** -8, BOHR = 0.529177210903;
export async function lonely(head) {
  const [D, S4, H, H4, B4] = await Promise.all(['run4d', 'scripts4d', 'run4h', 'scripts4h', 'run4b'].map((n) => (
    import(`./${n}.mjs`)))), book = D.opened(), V = S4.load(join(here, 'kernel_s4d.wasm'));
  D.lone(book, V);
  const X = new DataView(V.memory.buffer), XK = 0x5F282280, at = (q) => upTo(100, (i) => X.getFloat64(XK
    + (800 * q) + (8 * i), true));
  const read = (path) => readFileSync(path, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
  const its = read(join(here, 's4d_runs', 'lone_1of1.jsonl')).filter((l) => l.why === 0 && l.module === book.module);
  const said = (part, place) => {
    const l = its.find((r) => r.part === part && r.place === place);
    need(l, `no line of ${part}, place ${place}`);
    return B4.f64(l.level[0][3]);
  };
  // the rest of thirteen shapes of a lone water in three spaces, by two rules (ARMS.md, choice 5; NEXT.md)
  const shapes = H4.lines(H4.RUNS, 'water').filter((l) => l.why === 0
    && l.module === H4.digest(H4.KERNEL).slice(0, 16));
  need(shapes.length === 39, `${shapes.length} solves of a lone water stand, and 39 are asked`);
  const each = shapes.filter((l) => l.space === 1).map(({ shape }) => ({ shape, e: [1, 2, 3].map((s) => shapes.find(
    (l) => l.space === s && l.shape.join() === shape.join()).said) })), [r0, a0] = [0.96, 104.5];
  const restOf = (rule) => {
    const { at: [u, v] } = H.lowest(each.map(({ shape: [r, a] }) => [(r - r0) / 0.012, (a - a0) / 2.5]),
      each.map(({ e }) => rule(...e)));
    return [((0.012 * u) + r0) / BOHR, ((2.5 * v) + a0) * (Math.PI / 180.0)];
  };
  const next = restOf((d, t, q) => q[0] + (q[1] + ((27 / 37) * (q[1] - t[1]))));
  const arms = restOf((d, t) => t[0] + (t[1] + ((8 / 19) * (t[1] - d[1]))));
  const [arm, angle] = next.map((x, k) => x - arms[k]);
  const fields = upTo(3, (axis) => [-1, 1].map((s) => upTo(7, (n) => said('field', `${axis}.${s}.${n}`))));
  const [molecule] = read(join(here, 's4b_runs', 'molecule_1of1.jsonl')).filter((l) => l.why === 0
    && l.module === book.module), dipole = B4.f64(molecule.response[0]);
  return { step: [V.v_place(2, 198, 0), V.v_place(2, 200, 2)], levels: upTo(10, (j) => V.v_level(2, j)),
    places: [0, 1, 2].map(at), squares: [3, 4, 5].map(at), rest: [arm, arm, angle], rests: { arms, next },
    charge: dipole / (2.0 * ((head.arm * head.cos) - head.seat)), bare: said('lone', '2.196'), fields };
}

// ---- the module's map (src_s4r/00_memory.wat; the head of water5/pull4.rs) ----------------------------------------
// XS is the folds' own numbers in S5s's work area (9e_form5.wat)
export const XS = 0xFC20000 + 0x520000, RNUM4 = 0x13C20000, RECORD_BYTES = 78984, DIGEST = 78976, PAGES = 5065,
  SROWS5 = S5.SROWS5;
export const REGIONS = [['RNUM4', RNUM4, RECORD_BYTES], ['RSUM4', 0x13C34000, 33440], ['RWRK4', 0x13C3D000, 0x5000],
  ['RLEF4', 0x13C42000, 9728]];
export const OWN = 22, KINDS = [...upTo(18, (k) => 4 + k), OWN], ALL = 0x7FFFF0;
const FORMS = [734, 734, 734, 734, 617, 617, 731, 731, 731, 731, 615, 615, 28, 28, 28, 28, 20, 20];
// a kind's numbers: the first word of the record and how many
export const numbersOf = (kind) => (kind === OWN ? [9124, 748] : [648 + sum(FORMS.slice(0, kind - 4)),
  FORMS[kind - 4]]);
export const TARGETS = ['the arms\' slopes, half their sum', 'the angle\'s slope',
  'the arms\' curves, half their sum', 'the angle\'s curve', 'the arms\' slopes, half their difference',
  'the arms\' curves, half their difference'];
export const PART = ['second order', 'CCSD(T)\'s step', 'the limit\'s part'];
export const FRESH = S5.fresh;
export const hexOf = (x) => `0x${BigInt.asUintN(64, x).toString(16).padStart(16, '0')}`;
export const recordOf = ({ d }) => ({ bits: d.getInt32(RNUM4, true), word: (i) => d.getFloat64(RNUM4 + (8 * i), true),
  digest: d.getBigUint64(RNUM4 + DIGEST, true) });
// the record as the data segment that the module's text takes
export function fragment({ u8 }) {
  const b = u8.subarray(RNUM4, RNUM4 + RECORD_BYTES), lines = [];
  for (let i = 0; i < b.length; i += 32) {
    lines.push(`  "${Array.from(b.subarray(i, i + 32), (x) => `\\${x.toString(16).padStart(2, '0')}`).join('')}"`);
  }
  return `;; written by run4r.mjs form --lay: $RNUM4, the arms' pulls as the kernel forms them of rows4r.bin's rows\n`
    + ';; briefs/PULLS.md B1: the head and the lone water, 648 words; the numbers of the kinds 4 to 22; the digest.\n'
    + `(data (i32.const 0x${RNUM4.toString(16).toUpperCase()})\n${lines.join('\n')})\n`;
}

// ---- the rooms ----------------------------------------------------------------------------------------------------
export const ROOM = 2048, ROW = 256;
// rows laid as the room has them: { x, words: { place of an f64: hartree }, meets, draw, flag, ln }
export function layRows(m, list, at = m.X.s_room()) {
  need(list.length <= ROOM, `${list.length} rows are over a room`);
  m.u8.fill(0, at, at + (ROW * list.length));
  list.forEach(({ x, words = {}, meets = 0.0, draw = 0, flag = 0, ln = 0.0 }, i) => {
    const o = at + (ROW * i);
    x.forEach((v, k) => m.d.setFloat64(o + (8 * k), v, true));
    for (const [k, v] of Object.entries(words)) m.d.setFloat64(o + (8 * k), v, true);
    if (x.length === 27) m.d.setFloat64(o + 232, meets, true);
    if (flag || draw) { m.d.setInt32(o + 240, draw, true); m.d.setInt32(o + 244, flag, true); }
    if (flag) m.d.setFloat64(o + 248, ln, true);
  });
  return list.length;
}
const wordOf = (m, i, k) => m.d.getFloat64(m.X.s_room() + (ROW * i) + (8 * k), true);
// a list in rooms, no twin over two of them
export function roomed(list) {
  const rooms = [[]];
  for (const r of list) {
    if (rooms.at(-1).length + (r.flag === 1 ? 2 : 1) > ROOM) rooms.push([]);
    rooms.at(-1).push(r);
  }
  return rooms.filter((r) => r.length);
}
export const oxygens = (x, a = 0, b = 1) => Math.hypot(...[0, 1, 2].map((k) => x[(9 * a) + k] - x[(9 * b) + k]));
export const middle = (x) => [oxygens(x, 0, 1), oxygens(x, 0, 2), oxygens(x, 1, 2)].sort((a, b) => a - b)[1];
// the place of a row's shell, a pair's by the oxygens and a triple's by its middle side
export const shellOf = (x) => M.SHELLS[x.length === 18 ? 'pairs' : 'thirds'].findIndex((hi) => (
  (x.length === 18 ? oxygens(x) : middle(x)) * BOHR < hi));
// The rows of a list of pairs' lines (B4): a pair makes two, its waters exchanged. The forming's ten folds take the
// rows in turn, so the rows of a group, two of a pair and four of a twin, stand ten after one another. A count of
// rows that is no whole number of twenties leaves some pairs whose two rows two folds hold: they are the farthest
// apart, where a pull is nothing.
export function pullRows(lines) {
  const groups = new Map();
  for (const l of lines) {
    if (!groups.has(l.group)) groups.set(l.group, []);
    [l.x, [...l.x.slice(9), ...l.x.slice(0, 9)]].forEach((x, w) => groups.get(l.group).push({ x, group: l.group,
      e: l.e[w], words: Object.fromEntries(l.e[w].map((v, k) => [18 + k, v / KJ])) }));
  }
  const all = [...groups.values()].sort((a, b) => oxygens(b[0].x) - oxygens(a[0].x));
  const four = all.filter((g) => g.length === 4), two = all.filter((g) => g.length === 2), out = [];
  need(four.length + two.length === all.length, 'a group has more than two pairs');
  const block = (columns) => { for (let r = 0; r < columns[0].length; r++) columns.forEach((c) => out.push(c[r])); };
  while (four.length >= 10) block(four.splice(-10));
  if (four.length) {
    const more = 2 * (10 - four.length), with2 = two.splice(-more);
    need(with2.length === more, 'too few pairs stand beside the twins');
    block([...four, ...upTo(more / 2, (i) => [...with2[2 * i], ...with2[(2 * i) + 1]])]);
  }
  while (two.length >= 10) block(two.splice(-10));
  const n = 2 * two.length, tail = new Array(n), left = two.slice();   // the farthest first in `left`
  for (let i = 0; i + 10 < n; i++) [tail[i], tail[i + 10]] = left.pop();
  for (let i = Math.max(0, n - 10); i < Math.min(n, 10); i += 2) [tail[i], tail[i + 1]] = left.pop();
  return [...out, ...tail];
}

// ---- the forming (B5, B6, B8) -------------------------------------------------------------------------------------
const good = (m, ok, what) => need(ok, `${what} is refused, code ${m.X.s_reason()}`);
// The head handed over: the numbers that the 68 are gathered by, the lone water, and the held water, which the module
// itself reads of the solves in fields once its states stand
export function layHead(m, json, { rest = json.water.rest } = {}) {
  const { X, d, u8 } = m, at = X.s_room(), { water, head, lone } = json, f = (i, x) => d.setFloat64(at + (8 * i), x,
    true);
  const lay = (held) => {
    u8.fill(0, at, at + (8 * 648));
    d.setInt32(at + 4, 1, true);
    for (const [w, o] of S5.HEAD) [head[w]].flat().forEach((x, i) => f((o / 8) + i, x));
    [...water.levels, ...water.step, ...rest, 0.0, 0.0, held.charge, ...held.bend, water.charge, ...held.rigid]
      .forEach((x, i) => f(16 + i, x));
    [...water.places, ...water.squares].flat().forEach((x, i) => f(48 + i, x));
    good(m, X.r_head() === 0, 'r_head()');
  };
  const { fields: E, bare } = water, own = lone['CCSD(T)'].map((x) => x / KJ);
  const rigid = E.map((two) => -((two[0][0] + two[1][0]) - (2.0 * bare)) / (FIELD * FIELD));
  lay({ charge: water.charge, bend: rigid, rigid });
  const mu = upTo(7, (n) => (E[2][0][n] - E[2][1][n]) / (2.0 * FIELD));
  const dipole = X.r_held(mu[0], mu[1], mu[2], mu[5], mu[6]), bend = E.map((two, axis) => {
    const arms = two.map((l) => X.r_answer(...pullOf(water.step, l.slice(1).map((x, k) => (x - l[0]) - own[k]))));
    return rigid[axis] - ((arms[0] + arms[1]) / (FIELD * FIELD));
  });
  const held = { charge: (water.charge * dipole) / mu[0], bend, rigid, dipole: [mu[0], dipole] };
  lay(held);
  return held;
}
// three slopes and three curves from six energies (B3)
export const pullOf = ([a, t], e) => [...[a, a, t].map((h, k) => (e[(2 * k) + 1] - e[2 * k]) / (2.0 * h)),
  ...[a, a, t].map((h, k) => (e[(2 * k) + 1] + e[2 * k]) / (h * h))];
// one kind formed of a list of rows: four passes of its rooms; the seconds of processor. `closed` is called where the
// last pass is closed and the folds' own numbers stand
export function formKind(m, kind, rooms, closed = () => {}) {
  const { X, d, u8 } = m, t0 = cpu(), at = X.s_room();
  const laid = rooms.map((r) => { layRows(m, r); return [r.length, u8.slice(at, at + (ROW * r.length))]; });
  const fill = ([n, b]) => { u8.set(b, at); return n; };
  for (let pass = 0; pass < 4; pass++) {
    good(m, X.s_open(kind, pass) === 0, `s_open(${kind}, ${pass})`);
    for (const r of laid) good(m, X.s_sum(fill(r)) === 0, `s_sum of the kind ${kind}`);
    good(m, X.s_close() === 0, `s_close of the kind ${kind}`);
    if (pass === 3) closed(kind);
    for (const r of laid) good(m, X.s_read(fill(r)) === 0, `s_read of the kind ${kind}`);
  }
  good(m, X.s_form() === 0, `s_form of the kind ${kind}`);
  return cpu() - t0;
}
export const ofPart = (rows, part, fresh = 0) => rows.pulls.filter((l) => l.part === part && l.fresh === fresh);
// the own words of the triples with nineteen places, hartree, by the pulls that stand
export function ownWords(m, list) {
  const out = [];
  for (let i = 0; i < list.length; i += ROOM / 2) {
    const some = list.slice(i, i + (ROOM / 2)), n = layRows(m, some.flatMap((r) => [{ x: r.x }, { x: [],
      words: Object.fromEntries(r.third.flat().map((v, k) => [k, v / KJ])) }]));
    good(m, m.X.r_own(n) === 0, 'r_own');
    some.forEach((_, k) => out.push(wordOf(m, 2 * k, 27)));
  }
  return out;
}
export function movedWords(m, list) {
  return roomed(list.map((r) => ({ x: r.x, words: { 27: r.minus / KJ, 28: r.plus / KJ } }))).flatMap((room) => {
    good(m, m.X.r_moved(layRows(m, room)) === 0, 'r_moved');
    return room.map((_, i) => wordOf(m, i, 27));
  });
}
// one number by the least squares of y on x over a list of triples (r_share)
export function shareOf(m, which, list) {
  const before = m.X.s_refused(), n = layRows(m, list.map(({ x, a, y }) => ({ x, words: { 27: a, 28: y } })));
  const got = m.X.r_share(which, n);
  good(m, m.X.s_refused() === before, `r_share(${which}, ${n})`);
  return got;
}
export const bothOf = (rows) => rows.moved.filter((r) => r.of >= 0);
// the rows of the own word's kind: the triples with nineteen places by their whole word times s, and the twins that
// are solved both ways by theirs
export function ownRows(m, rows, own, s) {
  const more = rows.moved.filter((r) => r.of < 0), words = movedWords(m, more);
  const row = (r, w, draw) => ({ x: r.x, words: { 27: w }, meets: r.meets, draw, flag: r.flag, ln: rows.json.ln });
  return [...rows.own.map((r, i) => row(r, own[i] * s, 0)), ...more.map((r, i) => row(r, words[i], 1 + r.set))];
}
// Every number formed on a module of a file's rows. `some` leaves the rows of a part whole or takes fewer. What it
// gives: the seconds of each kind, the held water, k and s, the own words and the rows of their kind
export function formed(m, rows, { say = () => {}, closed } = {}) {
  const cost = {}, held = layHead(m, rows.json);
  for (const p of [0, 1, 2]) {
    const rooms = roomed(pullRows(ofPart(rows, p)));
    for (let t = 0; t < 6; t++) { const k = 4 + (6 * p) + t; cost[k] = formKind(m, k, rooms, closed); say(k); }
  }
  const t0 = cpu(), own = ownWords(m, rows.own), half = (r, q = null) => ((q === null ? r.plus - r.minus
    : r.plus[q] - r.minus[q]) / KJ) * 0.5;
  const k = shareOf(m, 0, bothOf(rows).map((r) => ({ x: r.x, a: half(r), y: own[r.of] })));
  const s = shareOf(m, 1, rows.deep.map((r) => ({ x: r.x, a: half(r, 1), y: half(r, 3) })));
  const third = ownRows(m, rows, own, s);
  cost.words = cpu() - t0;
  cost[OWN] = formKind(m, OWN, roomed(third));
  say(OWN);
  return { cost, held, k, s, own, third };
}
// What the folds leave out of the pairs' answers (FR1): a pair's second order by the numbers of the forming that
// never read it, less its solve's, each with the step and the limit that the record says. `hold` is `closed` of `formed`:
// it keeps the folds' numbers, XS of 9e_form5.wat, ten folds of 748 numbers by four ridges
export function foldsOf(m, rows) {
  const kept = [], hold = (kind) => {
    if (kind < 10) kept[kind - 4] = new Float64Array(m.X.memory.buffer.slice(XS, XS + (10 * 748 * 32)));
  };
  const read = () => {
    const record = recordOf(m), law = lawOf(rows.json), ridge = kept.map((_, t) => leftOf(m, 4 + t).place);
    const list = roomed(pullRows(ofPart(rows, 0))).flat(), pairs = new Map(), key = (r) => {
      const b = [...r.x.slice(9), ...r.x.slice(0, 9)], [p, q] = [r.x.join(), b.join()];
      return p < q ? p : q;
    };
    const off = kept.map(() => M.SHELLS.pairs.map(() => []));
    list.forEach((r, i) => {
      const z = columnsOf(law, r.x), others = partsBy(record, z).slice(1), s = shellOf(r.x), k = key(r);
      const y = kept.map((x, t) => { const c = z[t < 4 ? 0 : 1]; let a = 0.0;
        for (let j = 0; j < c.length; j++) a += c[j] * x[(4 * ((748 * (i % 10)) + j)) + ridge[t]];
        return a; });
      const solved = pullOf(rows.json.water.step, upTo(6, (q) => r.words[18 + q]));
      targetsOf(solved).forEach((v, t) => off[t][s].push(KJ * (v - y[t])));
      const [a, b] = [pullBy(y), solved].map((p) => KJ * m.X.r_answer(...plus(p, ...others)));
      if (!pairs.has(k)) pairs.set(k, { s, off: 0.0, all: 0.0 });
      const p = pairs.get(k); p.off += a - b; p.all += b;
    });
    // the errors of the six targets are s_left's own
    off.forEach((v, t) => leftOf(m, 4 + t).shells.forEach((x, s) => need(Math.abs(rms(v[s]) - x)
      < 1e-6 * Math.max(1.0, x), `the folds' numbers of the target ${t} leave ${rms(v[s])} out, and s_left says ${x}`)));
    const v = [...pairs.values()];
    return { n: v.length, off: rms(v.map((p) => p.off)), size: rms(v.map((p) => p.all)), shells: M.SHELLS.pairs.map(
      (_, s) => rms(v.filter((p) => p.s === s).map((p) => p.off))) };
  };
  return { hold, read };
}
// what the forming kept of a kind (s_left): kJ/mol a bohr and a bohr squared, or a radian, of a pull; kJ/mol of the
// own word
export function leftOf({ X }, kind) {
  const f = (k) => X.s_left((64 * kind) + k), some = (a, n) => upTo(n, (i) => f(a + i));
  const n = M.SHELLS[kind === OWN ? 'thirds' : 'pairs'].length;
  return { rows: f(0), twins: f(1), ridge: f(2), place: f(3), mu: f(4), next: f(5), rms: f(6), shells: some(8, n),
    count: some(20, n), size: some(32, n), ridges: some(44, 4), energy: some(48, 2), push: some(50, 2) };
}

// ---- the words (B7) -----------------------------------------------------------------------------------------------
// the arms' words of a list of pairs or triples, kJ/mol; e, of a pair, is its solve with its limit, kJ/mol
export function wordsOf(m, list) {
  const out = [];
  for (let i = 0; i < list.length; i += ROOM) {
    const room = list.slice(i, i + ROOM).map(({ x, e = 0.0 }) => ({ x, words: { 27: e / KJ } }));
    good(m, m.X.r_words(layRows(m, room)) === 0, 'r_words');
    room.forEach((_, k) => out.push(KJ * wordOf(m, k, 28)));
  }
  return out;
}
// what water w of a place gathers of one neighbour, j 0 or 1, or of both, j 2: g, c, the mean places and the answer,
// kJ/mol and bohr
export function saidOf(m, x, w, j = 0) {
  layRows(m, [{ x }]);
  const before = m.X.s_refused(), a = m.X.r_pull(0, w, j);
  good(m, m.X.s_refused() === before, `r_pull(0, ${w}, ${j})`);
  const v = upTo(9, (k) => m.X.r_said(k));
  return { g: v.slice(0, 3).map((y) => KJ * y), c: v.slice(3, 6).map((y) => KJ * y), means: v.slice(6), a: KJ * a };
}

// ---- the pulls in this file's own lines ---------------------------------------------------------------------------
// The columns of a pull (B2), the targets (B3) and the answer (B6). No line of the kernel's text or of the referee's
// stands here. A water's 68 numbers of a neighbour are scripts5s.mjs's, its nine plain ones laid here.
export const lawOf = (json) => ({ head: json.head, rs: json.head.rs });
// the field's nine numbers of a water, from the field at its three sites on its axes, laid in a neighbour's 68
function plain([x, y, z], F, v) {
  const [o, p, q] = F.map((f) => [x, y, z].map((n) => (f[0] * n[0]) + (f[1] * n[1]) + (f[2] * n[2])));
  const both = (c) => (p[c] + q[c]) - (2.0 * o[c]);
  [o[2], both(2), p[0] - q[0]].forEach((t, i) => { v[0][19 + i] += t; });
  [o[0], both(0), p[2] - q[2]].forEach((t, i) => { v[1][12 + i] += t; });
  [o[1], both(1)].forEach((t, i) => { v[2][8 + i] += t; });
  v[3][3] += p[1] - q[1];
  return v;
}
const CONTACT = [[13, 18], [8, 11], [6, 7]], SOURCE = [[24, 27], [16, 19], [11, 14]];   // a kind's places
const within = (r, i) => r !== undefined && i >= r[0] && i <= r[1];
const apart = (j, a, k, b) => (within(CONTACT[j], a) && within(SOURCE[k], b))
  || (within(SOURCE[j], a) && within(CONTACT[k], b));
// the even and the odd columns of the pull of a pair's second water on its first, bohr and hartree
export function columnsOf(law, x) {
  const { w: [a, b], of } = S5.around(law, x, { every: true }), [near] = of[0], v = plain(a.axes, near.f, near.v);
  const even = [...v[0]], odd = [...v[1]];
  v.forEach((u, k) => u.forEach((p, i) => {
    for (let j = i; j < u.length; j++) if (!apart(k, i, k, j)) even.push(p * u[j]);
  }));
  for (const [j, k] of [[0, 1], [2, 3]]) v[j].forEach((p, i) => v[k].forEach((q, n) => {
    if (!apart(j, i, k, n)) odd.push(p * q);
  }));
  const d = b.at[0].map((p, k) => p - a.at[0][k]), R = Math.hypot(...d);
  const [ux, , uz] = a.axes.map((n) => sum(n.map((p, k) => p * d[k])) / R);
  let term = 1.0, s = 1.0;
  for (let m = 1; m <= 6; m++) { term *= R / m; s += term; }
  const f = (1.0 - (Math.exp(-R) * s)) * ((9.0 / R) ** 6);
  even.push(-f, -f * uz * uz, -f * ux * ux); odd.push(-f * uz * ux, -f * ux);
  return [Float64Array.from(even), Float64Array.from(odd)];
}
// the columns of a target of a part: the far pull's stand in part 0 alone, and part 2 has the 28 or the 20
export const widthOf = (part, t) => (t < 4 ? [734, 731, 28] : [617, 615, 20])[part];
// the six targets of three slopes and three curves (B3), and the way back
export const targetsOf = ([g0, g1, g2, c0, c1, c2]) => [0.5 * (g0 + g1), g2, 0.5 * (c0 + c1), c2, 0.5 * (g0 - g1),
  0.5 * (c0 - c1)];
export const pullBy = (y) => [y[0] + y[4], y[0] - y[4], y[1], y[2] + y[5], y[2] - y[5], y[3]];
export const inner = (a, b) => { let s = 0.0; for (let k = 0; k < a.length; k++) s += a[k] * b[k]; return s; };
// the lowest level of a symmetric square of rows, and its state, by turns of two rows
export function lowestOf(M10) {
  const n = M10.length, a = M10.map((r) => Float64Array.from(r)), v = upTo(n, (i) => upTo(n, (j) => +(i === j)));
  for (let turn = 0; turn < 60; turn++) {
    let off = 0.0, all = 0.0;
    a.forEach((r, i) => r.forEach((x, j) => { all += x * x; if (i !== j) off += x * x; }));
    if (off <= 1e-34 * all) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (a[p][q] === 0.0) continue;
      const w = (a[q][q] - a[p][p]) / (2.0 * a[p][q]), t = (w < 0 ? -1 : 1) / (Math.abs(w) + Math.sqrt((w * w)
        + 1.0));
      const c = 1.0 / Math.sqrt((t * t) + 1.0), s = t * c;
      for (let k = 0; k < n; k++) [a[k][p], a[k][q]] = [(c * a[k][p]) - (s * a[k][q]), (s * a[k][p]) + (c * a[k][q])];
      for (let k = 0; k < n; k++) [a[p][k], a[q][k]] = [(c * a[p][k]) - (s * a[q][k]), (s * a[p][k]) + (c * a[q][k])];
      for (let k = 0; k < n; k++) [v[p][k], v[q][k]] = [(c * v[p][k]) - (s * v[q][k]), (s * v[p][k]) + (c * v[q][k])];
    }
  }
  const at = a.reduce((m, r, i) => (r[i] < a[m][m] ? i : m), 0);
  return { level: a[at][at], state: v[at] };
}
// The answer of a water to a pull (B6), hartree, and its mean places: the pull about the moved rest
export function answerBy({ levels, places, squares }, rest, p) {
  const g = p.slice(0, 3), c = p.slice(3), n = levels.length;
  const H = upTo(n, (i) => upTo(n, (j) => (i === j ? levels[i] : 0.0) + sum([0, 1, 2].map((k) => ((g[k]
    + (c[k] * rest[k])) * places[k][(n * i) + j]) + (0.5 * c[k] * squares[k][(n * i) + j])))));
  const { level, state } = lowestOf(H);
  return { a: (level - levels[0]) + sum([0, 1, 2].map((k) => (g[k] * rest[k]) + (0.5 * c[k] * rest[k] * rest[k]))),
    means: [0, 1, 2].map((k) => rest[k] + sum(state.map((x, i) => x * sum(state.map((y, j) => y
      * places[k][(n * i) + j]))))) };
}
// what the forms of a record say of a pair's first water, part by part: g and c each
export function partsBy(record, columns) {
  return [0, 1, 2].map((p) => pullBy(upTo(6, (t) => {
    const [from, n] = numbersOf(4 + (6 * p) + t), z = columns[t < 4 ? 0 : 1];
    let s = 0.0;
    for (let i = 0; i < n; i++) s += record.word(from + i) * z[i];
    return s;
  })));
}
export const plus = (...v) => v[0].map((_, k) => sum(v.map((x) => x[k])));
// The rows that no forming takes, by the pairs' shells: each pull's miss over what the folds of its kind leave out,
// the root of the mean square of all six targets, and what the miss moves in a pair's answer, kJ/mol. The parts past
// second order are those of `others`, a record
export function freshOf(m, rows, others = recordOf(m)) {
  const { json } = rows, law = lawOf(json), { step } = json.water, record = recordOf(m), left = upTo(6, (t) => (
    leftOf(m, 4 + t).shells)), v = left[0].map(() => ({ off: [], moved: [], all: [] }));
  for (const l of ofPart(rows, 0, 1)) {
    const s = shellOf(l.x), both = [0, 0];
    [l.x, [...l.x.slice(9), ...l.x.slice(0, 9)]].forEach((x, w) => {
      const e = l.e[w].map((y) => y / KJ), z = columnsOf(law, x), its = [partsBy(record, z)[0],
        ...partsBy(others, z).slice(1)];
      const solved = pullOf(step, e), [said, its0] = [solved, its[0]].map(targetsOf);
      said.forEach((y, t) => v[s].off.push((KJ * (its0[t] - y)) / left[t][s]));
      const all = plus(...its), so = plus(all, solved, its[0].map((y) => -y));
      const [a, b] = [all, so].map((p) => m.X.r_answer(...p));
      both[0] += KJ * (a - b); both[1] += KJ * b;
    });
    v[s].moved.push(both[0]); v[s].all.push(both[1]);
  }
  return v.map(({ off, moved: d, all }) => ({ n: d.length, ratio: rms(off), miss: rms(d), size: rms(all) }));
}

// ---- S4d's own answers (R1) ---------------------------------------------------------------------------------------
// S4d's 120 pairs by its own module from its own solves by CCSD(T): the place, the six energies of each water less at
// rest and less the lone water's, and what S4d has both waters answer, hartree
export async function ofS4d() {
  const [D, S4] = await Promise.all(['run4d', 'scripts4d'].map((n) => import(`./${n}.mjs`)));
  const X = S4.load(join(here, 'kernel_s4d.wasm')), book = D.opened(), got = new Map();
  const V = { ...X, memory: X.memory, v_put: (k, i, e) => { got.set(`${k}.${i}`, e); return X.v_put(k, i, e); } };
  D.lone(book, V);
  const rest = got.get(`2.${S4.EVEN}`), own = [1, 2, 1, 2, 3, 4].map((k) => got.get(`2.${S4.EVEN + k}`) - rest);
  return S4.places().pairs.map((p) => {
    const a = D.pairOf(book, V, p), e = (n) => got.get(`3.${n}`);
    return { x: p.c, a, e: [0, 1].map((w) => upTo(6, (n) => (e((6 * w) + n + 1) - e(0)) - own[n])) };
  });
}

// ---- the pins (PINS4R_SHAPE.md) -----------------------------------------------------------------------------------
const PINS = join(here, 'pins4r.json');
export const pins = existsSync(PINS) ? JSON.parse(readFileSync(PINS, 'utf8')) : null;
const real = new DataView(new ArrayBuffer(8));
const toBits = (x) => { real.setFloat64(0, x); return hexOf(real.getBigUint64(0)); };
const ofBits = (h) => { real.setBigUint64(0, BigInt(h)); return real.getFloat64(0); };
function fnv(bytes) {
  let h = 0xcbf29ce484222325n;
  for (const b of bytes) h = BigInt.asUintN(64, (h ^ BigInt(b)) * 0x100000001b3n);
  return hexOf(h);
}
// the first n rows of a stream in the room: S5s's rows of the pairs and of the triples, and the pulls' own
function pinnedRows({ d, u8 }, at, kind, n) {
  const f = (p) => d.getFloat64(p, true);
  for (let i = 0; i < n; i++) {
    const o = at + (ROW * i), g = i >> 2, q = i & 3;
    u8.fill(0, o, o + ROW);
    if (kind === 4) {
      const r = i % 20, v = pins.pulls[(10 * Math.floor(i / 20)) + (r % 10)].map(ofBits), w = +(r >= 10);
      const x = w ? [...v.slice(9, 18), ...v.slice(0, 9)] : v.slice(0, 18);
      [...x, ...v.slice(18 + (6 * w), 24 + (6 * w))].forEach((y, k) => d.setFloat64(o + (8 * k), y, true));
      continue;
    }
    const pair = kind === 3, r = P5.rowAt(pair ? 'pairs' : 'thirds', i);
    u8.copyWithin(o, r, r + (pair ? 144 : 216));
    d.setFloat64(o + 216, pair ? (f(r + 144) + f(r + 152)) + f(r + 160) : f(r + 216), true);
    d.setFloat64(o + 224, pair ? 0.0 : f(r + 240), true);
    d.setFloat64(o + 232, 1 + (g % 7), true);
    d.setInt32(o + 240, g % 5, true);
    d.setInt32(o + 244, [1, 2, 0, 0][q] + (!pair && g % 2 === 0 ? 4 : 0), true);
    d.setFloat64(o + 248, q < 2 ? 0.03 : 0.0, true);
  }
}
// The scripts on new instances of a module: how many answers stand, and the first that is not the referee's
export function pinned(mod) {
  const out = { apart: null, count: 0 }, record = Uint8Array.from(pins.numbers.match(/../g), (h) => parseInt(h, 16));
  const same = (nm, what, x, y) => {
    out.count += 1;
    if (x !== y) out.apart ??= `${nm}, ${what}: ${x} against ${y}`;
  };
  for (const [nm, { steps, refused, hash, left }] of Object.entries(pins.scripts)) {
    const m = FRESH(mod), { d, u8 } = m, at = m.X.s_room();
    for (const [i, [name, args, answer]] of steps.entries()) {
      const what = `step ${i + 1}, ${name}(${args.slice(0, 3).join()})`;
      if (name === '@numbers') u8.set(record, RNUM4);
      else if (name === '@number') d.setFloat64(RNUM4 + (8 * args[0]), ofBits(args[1]), true);
      else if (name === '@room') pinnedRows(m, at, ...args);
      else if (name === '@head') u8.set(record.subarray(0, 8 * 648), at);
      else if (name === '@put') args[1].forEach((x, k) => d.setFloat64(at + args[0] + (8 * k), ofBits(x), true));
      else if (name === '@flag') d.setInt32(at + args[0], args[1], true);
      else if (name === '@read') {
        const got = upTo(args[1], (r) => toBits(d.getFloat64(at + (ROW * r) + (8 * args[0]), true)));
        same(nm, what, got.join(), answer.join());
        out.count += args[1] - 1;
      } else {
        const x = m.X[name](...args.map((v) => (typeof v === 'string' ? ofBits(v) : v)));
        if (name === 'r_columns' && x) {
          const b = new Uint8Array(8 * 1351);
          b.set(u8.subarray(x, x + (8 * 734))); b.set(u8.subarray(x + (8 * 736), x + (8 * 1353)), 8 * 734);
          same(nm, what, fnv(b), answer);
        } else same(nm, what, typeof x === 'bigint' ? hexOf(x) : typeof answer === 'string' ? toBits(x) : x, answer);
      }
    }
    for (const [kind, all] of Object.entries(left ?? {})) all.forEach((w, k) => same(nm, `s_left(${(64 * kind) + k})`,
      toBits(m.X.s_left((64 * kind) + k)), w));
    if (hash) same(nm, 'r_hash()', hexOf(m.X.r_hash()), hash);
    if (refused !== undefined) same(nm, 'the refusals', m.X.s_refused(), refused);
  }
  return out;
}
