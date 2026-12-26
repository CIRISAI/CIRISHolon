// The gate of the row's program (briefs/ROW.md, part 5, Q1 to Q3) and its planted faults.
//   node rowgate5y.mjs [--program row5y.mjs]     the three tests
//   node rowgate5y.mjs --plants                  each fault, one edit in a copy of the program, through the three tests
//   node rowgate5y.mjs --zones 0.0025,0.2        what a column does not keep of its zones' heats, a reset time a line;
//                      [--law 0]                 on TIP3P's ice of the bench in the place of the kernel's own water's
// Q1 runs the program's own unit at a fiftieth of its length. Q2 is a run of 50 ps. Q3 reads files made here from a
// row that is known, so what the reader must give back is known too.
import fs from 'node:fs';
import os from 'node:os';
import { execFile } from 'node:child_process';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const me = fileURLToPath(import.meta.url), HERE = dirname(me), argv = process.argv.slice(2);
const NAMES = { Q1: 'the program', Q2: 'the zones', Q3: 'the row' };
const node = (...a) => new Promise((done) => execFile(process.execPath, a, { encoding: 'utf8', maxBuffer: 1 << 26 },
  (e, out, err) => done({ ok: !e, out, err })));

// ---- the planted faults -------------------------------------------------------------------------------------------
const PLANTS = [
  ['law 3 not laid', "this.told('y_law', law, 0, hash(G.REC(law), G.REC_BYTES));",
    "this.told('y_law', 0, 0, hash(G.REC(0), G.REC_BYTES));"],
  ['the zones reset at every step', 'export const TAU = 0.2;', 'export const TAU = DT;'],
  ['e_l and e_s exchanged', 'const l = R.e_l(z), s = R.e_s(z);', 'const l = R.e_s(z), s = R.e_l(z);'],
  ['a laying read twice', 'q = unit(`${P}:10:${k}`); if (p && q) lay', 'q = unit(`${P}:10:${k >> 1}`); if (p && q) lay'],
];
async function plants() {
  const text = fs.readFileSync(join(HERE, 'row5y.mjs'), 'utf8');
  const got = await Promise.all(PLANTS.map(async ([what, from, to], i) => {
    if (text.split(from).length !== 2) return `${what}: its text is not in the program once`;
    const copy = join(HERE, `row5y.plant${i}.mjs`);
    fs.writeFileSync(copy, text.replace(from, () => to));
    const { out } = await node(me, '--program', copy);
    fs.rmSync(copy);
    const red = [...out.matchAll(/^(Q\d) FAIL/gm)].map((m) => m[1]);
    console.log(`${red.length ? 'caught' : 'NOT CAUGHT'}: ${what}${red.length ? `, by ${red.join(', ')}` : ''}`);
    return red.length > 0;
  }));
  const caught = got.filter((x) => x === true).length;
  got.filter((x) => typeof x === 'string').forEach((x) => console.log(x));
  console.log(`planted faults: ${caught} of ${PLANTS.length} caught`);
  process.exit(caught === PLANTS.length ? 0 : 1);
}
if (argv.includes('--plants')) await plants();

// ---- the program under test ---------------------------------------------------------------------------------------
const i = argv.indexOf('--program'), PROGRAM = resolve(i < 0 ? join(HERE, 'row5y.mjs') : argv[i + 1]);
const P = await import(pathToFileURL(PROGRAM).href), K = await import('./row5k.mjs'), G = await import('./grow5y.mjs');
const fails = {}, reads = {}, dir = fs.mkdtempSync(join(os.tmpdir(), 'rowgate5y-'));
const want = (q, ok, msg) => { if (!ok) fails[q] ??= msg; return ok; };
const test = async (q, body) => { try { reads[q] = await body(); } catch (e) { want(q, false, `stopped: ${e.message}`); } };
const folder = (name) => { const d = join(dir, name); fs.mkdirSync(d); return d; };
const put = (d, unit, body) => fs.writeFileSync(join(d, `${unit.replaceAll(':', '_')}.json`), JSON.stringify(body));

// ---- Q1 -----------------------------------------------------------------------------------------------------------
const SHORT = 0.02;
async function readProgram() {
  const two = ['one', 'two'].map(folder), file = 'R2_5_0.json';
  for (const d of two) put(d, 'R1', { unit: 'R1', scale: SHORT, side_star: 22.7, rise_star: 7.86 });
  const ran = await Promise.all(two.map((d) => node(PROGRAM, 'R2:5:0', '--scale', String(SHORT), '--out', d)));
  if (!want('Q1', ran.every((r) => r.ok), `R2:5:0 stops: ${ran.map((r) => r.err.trim().split('\n').pop()).join(' ')}`)) return '';
  const [a, b] = two.map((d) => fs.readFileSync(join(d, file), 'utf8')), one = JSON.parse(a);
  want('Q1', a === b, 'R2:5:0 run twice writes two files');
  // the law the unit names is record 3, and its numbers are the ones a fit of the module's own map gives
  const m = G.start(new WebAssembly.Module(fs.readFileSync(join(HERE, 'kernel_s5y.wasm'))), 3);
  const h = BigInt.asUintN(64, m.X.y_hash()).toString(16).padStart(16, '0');
  want('Q1', one.law.k === 3 && one.law.y_hash.endsWith(h), `R2:5:0 ran under law ${one.law.k}, whose hash is ${one.law.y_hash}`);
  // with law 0 in the place of law 3 the unit's calls are the bench's
  const own = new P.Own(0), old = new K.Col();
  own.lay(5, 22.7, 7.86, K.HEAD); old.lay(5, 22.7, 7.86);
  for (const c of [own, old]) for (const T of [100, 40]) { c.bath(1, T); c.run(2); }
  const [mine, bench] = [own.seal(), old.seal()];
  want('Q1', ['steps', 'state_digest', 'k_digest'].every((w) => mine[w] === bench[w]), `with law 0 laid the digests are `
    + `${mine.state_digest} and ${mine.k_digest}, the bench's ${bench.state_digest} and ${bench.k_digest}`);
  return `R2:5:0 twice, ${one.steps} steps and one file; law 3 by its hash; under law 0 the bench's two digests after ${bench.steps} steps`;
}

// ---- Q2 -----------------------------------------------------------------------------------------------------------
function zones(tau, law = 3) {
  const c = new P.Own(law), T = 150.0, blocks = (ps) => Math.round(ps / (K.DT * K.BLOCK)), read = [];
  c.lay(5, ...(law === 3 ? [22.7, 7.86] : [21.657, 7.998])); P.at(c, T, 5);   // the side and the rise of each ice at rest
  const z = P.zoned(c, T, T, tau);
  c.bath(0, T); z.on(); c.run(blocks(5)); z.on();
  const rd = c.run(blocks(40), () => read.push({ left: c.left() }));
  return { T, rd, u: P.unkept(read) };
}
function readZones() {
  const { T, rd, u } = zones();
  want('Q2', Math.abs(u.slope) < 0.2, `the column does not keep ${u.slope.toFixed(2)} ± ${u.err.toFixed(2)} kJ/mol a ps of what the zones give, and all is at one temperature`);
  return `two zones and the column between them at ${T} K for 40 ps, the column at ${K.mean(rd.t).toFixed(1)}: it does not keep ${u.slope.toFixed(3)} ± ${u.err.toFixed(3)} kJ/mol a ps of what the zones give`;
}

// ---- Q3 -----------------------------------------------------------------------------------------------------------
// The files of a row that is known. The energy a molecule is a line in T for each laying, and the layings stand apart
// by set parts of the slope, so the means and the errors are known; a front moves by what the row says of it.
const KNOWN = { c_s: 0.054, c_l: 0.13, T_m: 252.0, ell: 7.5, side: 22.7, rise: 7.86, alpha_s: 40.0, alpha_l: 12.0 };
const PARTS = [-0.03, -0.01, 0.015, 0.025], RATE = 0.4, BLOCK_PS = K.DT * K.BLOCK;
function made() {
  const e_s = (T, p) => (KNOWN.c_s * (1 + p) * (T - KNOWN.T_m)) - 30.0, e_l = (T, p) => (KNOWN.c_l * (1 + p) * (T - KNOWN.T_m)) - 30.0 + KNOWN.ell;
  const files = { R1: { side_star: KNOWN.side, side_star_err: 0.01, rise_star: KNOWN.rise, rise_star_err: 0.01, sides: P.SIDES.map((side) => ({ side })) } };
  for (const [part, temps, e] of [['R2', P.T_ICE, e_s], ['R3', P.T_LIQ, e_l]]) for (const nz of [5, 10]) PARTS.forEach((p, k) => {
    const ends = 900.0 * (k + 1);   // what the two ends cost, the same at both lengths
    files[`${part}:${nz}:${k}`] = { nz, laying: k, temps: temps.map((T) => ({ T, t: T, e: (120 * nz * e(T, p)) + ends, rho: 0.8 + (0.01 * p) })) };
  });
  // a column of 24 bins, 100 molecules a bin, whose temperature falls evenly between its zones, and the heat its slope takes
  for (const [unit, [th, tc], alpha, c] of [['R4', P.LIQ, KNOWN.alpha_l, KNOWN.c_l], ['R5', P.ICE, KNOWN.alpha_s, KNOWN.c_s]]) {
    const zb = 0.0, zt = 72.0, w = 3.0, area = KNOWN.side ** 2, slope = (tc - th) / (zt - zb), rho = 100.0 / (w * area);
    const flow = alpha * rho * c * area * Math.abs(slope), T = (b) => th + (slope * (b + 0.5) * w), blocks = [];
    for (let k = 1; k <= 50; k++) {
      const part = k * K.BLOCK, dof = 600 * part, wave = (k % 2) * 0.02 * flow * BLOCK_PS;
      blocks.push({ heat: [(flow * k * BLOCK_PS) + wave, -(flow * k * BLOCK_PS) - wave], held: 0.0, left: 1.0, bins: { n: Array(24).fill(100 * part),
        dof: Array(24).fill(dof), ke: Array.from({ length: 24 }, (_, b) => 0.5 * K.KB * T(b) * dof) } });
    }
    files[unit] = { th, tc, tau: P.TAU, zb, zt, z0: [zb - 30.0, zb + 8.0], z1: [zt - 8.0, zt + 30.0], spans: 1, side: KNOWN.side, blocks };
  }
  for (const T of P.T_FRONT) {
    const de = KNOWN.ell + ((KNOWN.c_l - KNOWN.c_s) * (T - KNOWN.T_m)), slope = RATE * (T - KNOWN.T_m) * de;
    files[`R6:${T}`] = { T, t: T, e: Array.from({ length: 100 }, (_, b) => (slope * (b + 0.5) * BLOCK_PS) + (((b / 10) & 1) ? 2.0 : -2.0)) };
  }
  return files;
}
async function readRow() {
  const files = made(), R = P.reading((u) => files[u] ?? null), sem = K.sem(PARTS);
  const near = (what, got, due, part) => want('Q3', Math.abs((got / due) - 1.0) <= part, `${what} is ${got}, and the files were made with ${due}`);
  near('c_s', R.c_s.mean, KNOWN.c_s, 1e-9); near('the error of c_s', R.c_s.err, KNOWN.c_s * sem, 1e-9);
  near('c_l', R.c_l.mean, KNOWN.c_l, 1e-9); near('the error of c_l', R.c_l.err, KNOWN.c_l * sem, 1e-9);
  near('alpha_l', R.alpha_l.mean, KNOWN.alpha_l, 1e-3); near('alpha_s', R.alpha_s.mean, KNOWN.alpha_s, 1e-3);
  if (want('Q3', R.T_m && R.ell, 'no T_m or no heat of melting is read from the files')) {
    near('T_m', R.T_m.mean, KNOWN.T_m, 1e-3); near('ell', R.ell.mean, KNOWN.ell, 1e-2);
  }
  const bars = R.bars.map((b) => b.part).join(' '), due = 'R1 R2 R2 R3 R4 R4 R4 R5 R5 R5 R6 R7 R9';
  want('Q3', bars === due, `the bars are ${bars}, and part 6 has ${due}`);
  const d = folder('made');
  for (const [unit, body] of Object.entries(files)) put(d, unit, { unit, scale: 1, ...body });
  const [a, b] = await Promise.all([1, 2].map(() => node(PROGRAM, 'read', '--out', d)));
  want('Q3', a.ok && b.ok, `read stops: ${a.err.trim().split('\n').pop()}`);
  want('Q3', a.out === b.out && /^R10 (held|MISSED)/m.test(a.out), 'read run twice prints two texts, or no line of the clock');
  return `from files made of a known row the reader gives c_s, c_l, both diffusivities, T_m and the heat of melting back, with ${R.bars.length} bars; `
    + `read twice, one text; ${/^R10 .*$/m.exec(a.out)?.[0]}`;
}

// ---- the reset times of --zones, a process each --------------------------------------------------------------------
const LAWOF = argv.includes('--law') ? Number(argv[argv.indexOf('--law') + 1]) : 3;
if (argv.includes('--zone')) {
  const tau = Number(argv[argv.indexOf('--zone') + 1]), law = LAWOF, { u } = zones(tau, law);
  console.log(`law ${law}, reset over ${tau} ps: ${u.slope.toFixed(3)} +- ${u.err.toFixed(3)} kJ/mol a ps`);
  process.exit(0);
}
if (argv.includes('--zones')) {
  const lines = await Promise.all(argv[argv.indexOf('--zones') + 1].split(',').map((tau) => node(me, '--zone', tau, '--law', LAWOF)));
  lines.forEach((l) => process.stdout.write(l.out));
  process.exit(0);
}

// ---- the tests ----------------------------------------------------------------------------------------------------
// the processes of Q1 and Q3 run while Q2 walks in this one
const others = [test('Q1', readProgram), test('Q3', readRow)];
await test('Q2', readZones);
await Promise.all(others);
fs.rmSync(dir, { recursive: true });
for (const q of Object.keys(NAMES)) console.log(q in fails ? `${q} FAIL (${NAMES[q]}): ${fails[q]}` : `${q} PASS (${NAMES[q]}): ${reads[q]}`);
const green = Object.keys(NAMES).filter((q) => !(q in fails)).length;
console.log(`the row's program, ${basename(PROGRAM)}: ${green}/${Object.keys(NAMES).length}`);
process.exit(green === Object.keys(NAMES).length ? 0 : 1);
