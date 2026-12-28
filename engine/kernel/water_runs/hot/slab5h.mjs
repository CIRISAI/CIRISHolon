// Line hot (issue #552), task 1: a slab of law 7's liquid beside its own steam near the critical point, walked as
// press5v.mjs walks its unit W2 and read finer. The walk's calls are W2's own: the column of R1's ice is laid, the
// bath melts it, the book of src_s5v/9v_book5.wat follows every step. What is not W2's: the head and the cells are
// the unit's own, the bath is set so that the places stand at the named temperature, and the oxygens' heights are
// taken every eighth step into bins of 1 angstrom, from which read5h.mjs reads both densities.
//
//   node slab5h.mjs <T>[x<cells>] --module FILE [options]     (from engine/kernel/water_runs/hot)
//     <T>        the places' temperature, K; the bath's is T / c, c the row's `cool` at the bath's temperature
//     x<cells>   the cells of ice along the column; 5, and 600 molecules. x10 is twice the molecules
//   --module FILE  law 7's module with the book: build_s5n.sh FILE "" s5v --law DIR, DIR of `node row5s.mjs fold DIR`
//   --head H       the room over and under the ice, angstrom; 8 a cell
//   --melt PS  --wait PS  --read PS     16, 80 and 300 ps
//   --out DIR      runs/
//   --tag X        a letter after the unit's name. A second walk of a slab with another wait is the first walk again,
//                  read from another step on: read5h.mjs takes the longest read of it. With another melting it is
//                  another walk, and read5h.mjs reads the two together
//   --steps N      the most steps, for a trial: it stops there
// No number of this file is read from water.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const me = fileURLToPath(import.meta.url), HERE = dirname(me), KERNEL = resolve(HERE, '..', '..'), argv = process.argv.slice(2);
const flag = (name, dflt) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : dflt; };
const [AT, CELLS] = (() => { const [t, c] = String(argv[0]).split('x'); return [Number(t), Number(c ?? 5)]; })();
const HEAD = Number(flag('--head', 8 * CELLS)), MELT = Number(flag('--melt', 16)), WAIT = Number(flag('--wait', 80)), READ = Number(flag('--read', 300));
const OUT = resolve(flag('--out', join(HERE, 'runs'))), MOST = Number(flag('--steps', Infinity)), NA = 0.602214076, KBINS = 64;
if (!Number.isFinite(AT) || !flag('--module', null)) { console.log('slab5h: node slab5h.mjs <T>[x<cells>] --module FILE'); process.exit(1); }

const wasm = resolve(flag('--module'));
process.argv.push('--wasm', wasm);                    // the law's program reads it when it is loaded
const S = await import(pathToFileURL(join(KERNEL, 'scripts5k.mjs'))), { Own, CLOCK } = await import(pathToFileURL(join(KERNEL, 'row5s.mjs')));
const ROW = join(KERNEL, 's5s_runs', 'row'), sha = createHash('sha256').update(fs.readFileSync(wasm)).digest('hex');
const { tau: DT, block: BLOCK, every: EVERY } = CLOCK;

// the bath's temperature whose places stand at T: the row's `cool` is [t, c] with the places at t·c, by lines in t
const cool = JSON.parse(fs.readFileSync(join(ROW, 'row.json'), 'utf8')).cool;
export function coolAt(rows, t) {
  const k = rows.findIndex((q) => t <= q[0]), [a, b] = k < 0 ? [rows.at(-1), rows.at(-1)] : [rows[Math.max(0, k - 1)], rows[k]];
  return a === b ? a[1] : a[1] + (((t - a[0]) / (b[0] - a[0])) * (b[1] - a[1]));
}
export function bathOf(rows, T) { let t = T; for (let i = 0; i < 60; i++) t = T / coolAt(rows, t); return t; }
const BATH = bathOf(cool, AT);

const name = `S${AT}${CELLS === 5 ? '' : `x${CELLS}`}${flag('--tag', '')}`, file = join(OUT, `${name}.json`), log = join(OUT, `${name}.txt`);
fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(log, '');
const say = (s) => { console.log(s); fs.appendFileSync(log, `${s}\n`); };
const blocksOf = (ps) => Math.max(1, Math.round(ps / (DT * BLOCK)));

const r1 = JSON.parse(fs.readFileSync(join(ROW, 'R1.json'), 'utf8')), side = r1.side_star, rise = r1.rise_star;
const c = new Own(), t0 = process.cpuUsage();
c.lay(CELLS, side, rise, HEAD);
const d = c.d, lo = d.getFloat64(S.H.floor5, true), hi = d.getFloat64(S.H.ceil5, true), mass = d.getFloat64(S.MOLTYPE5 + 64, true);
const height = hi - lo, NB = Math.round(height), width = height / NB;
let steps = 0;
const stop = () => steps >= MOST;
say(`${name}: law ${JSON.stringify(c.law)}, ${c.n} molecules, side ${side.toFixed(4)} Å, ${height.toFixed(3)} Å between the walls, `
  + `the bath at ${BATH.toFixed(2)} K for places at ${AT} K; ${NB} bins of ${width.toFixed(4)} Å`);
const wait = (ps, T) => {
  c.bath(1, T);
  for (let r = (blocksOf(ps) * BLOCK) / EVERY; r > 0 && !stop(); r--) { if (c.k('k_steps', EVERY) !== 0) throw new Error(`k_steps refused: code ${c.X.k_why()}`); steps += EVERY; }
};
wait(MELT, BATH); wait(WAIT, BATH);
say(`${name}: ${steps} steps of melting and waiting, ${c.X.m_temp().toFixed(1)} K`);

// a block under the book: its five sums, the kernel's own 64 bins counted at every step, the oxygens' heights counted
// at every eighth step, and the means of the energy and of the temperature
const blocks = [];
const put = () => fs.writeFileSync(file, `${JSON.stringify({ unit: name, kernel_sha256: sha, law: c.law, T: AT, bath: BATH, cells: CELLS, head: HEAD, n: c.n,
  dt: DT, block_steps: BLOCK, every: EVERY, side, lo, hi, height, mass, bins: NB, kbins: KBINS, melt: MELT, wait: WAIT, read: READ, steps, blocks })}\n`);
for (let b = blocksOf(READ); b > 0 && !stop(); b--) {
  c.X.v_reset(); c.bins(KBINS, lo, hi);
  const z = new Array(NB).fill(0); let e = 0.0, t = 0.0;
  for (let r = BLOCK / EVERY; r > 0; r--) {
    c.told('v_steps', EVERY); steps += EVERY; e += c.E(); t += c.X.m_temp();
    const o = c.oxygens();
    for (let q = 0; q < c.n; q++) z[Math.min(NB - 1, Math.max(0, Math.floor((o[(3 * q) + 2] - lo) / width)))]++;
  }
  const row = (i) => S.KBIN5 + (24 * i), all = Array.from({ length: KBINS }, (_, i) => i);
  blocks.push({ s: [0, 1, 2, 3, 4].map((i) => c.X.v_sum(i)), e: (e * EVERY) / BLOCK, t: (t * EVERY) / BLOCK, z,
    kn: all.map((i) => Number(d.getBigInt64(row(i), true))) });
  if (blocks.length % 5 === 0) {
    put();
    const last = blocks.slice(-5), mid = (v) => { const a = Math.floor(NB / 2) - 4; return v.z.slice(a, a + 8).reduce((x, y) => x + y, 0); };
    const rho = (last.reduce((x, v) => x + mid(v), 0) * mass) / (5 * (BLOCK / EVERY) * side * side * 8 * width * NA);
    say(`${name} ${(blocks.length * BLOCK * DT).toFixed(0)} ps: ${rho.toFixed(4)} g/cm³ in the middle 8 bins, ${(last.reduce((x, v) => x + v.t, 0) / 5).toFixed(1)} K`);
  }
}
put();
const u = process.cpuUsage(t0);
say(`${name}: ${c.n} molecules, ${steps} steps, ${((u.user + u.system) / 1000 / Math.max(1, steps)).toFixed(2)} ms of processor a step; ${JSON.stringify(c.seal())}`);
