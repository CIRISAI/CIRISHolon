// gates/g2.mjs: G2 pins, with plant P2 (README 9.5; stake section 8, G2). Node only. Package A2.
//
//   node gates/g2.mjs --session <n> --out $R [--data <dir>]
//
// The 16 gw-logits pins (S16, S32, S64, S32P x T1 to T4) on six routes: K-S and K-J (node/produce.mjs), H-R through
// pingw and through gwrun, R-N (node/rn.mjs), R-W (node/produce.mjs); every file's sha256 and step count held to
// engine/kernel/pinsgw.json's gw-logits[]: 96 rows. Each route writes under $RUN/g2/ (README 11): $RUN/g2/<route>/
// <CORE>/<SEQ>.logits for K-S, K-J, H-R, R-N, R-W (G4 reads $RUN/g2/K-S/S32/T1.logits, README 9.7) and
// $RUN/g2/pingw/gw-logits_<CORE>_<SEQ>.f32 for pingw.
//
// Plant P2 (README 9.5): its sector is counted from `produce.mjs --arm K-S --cores S32 --seqs T1 --states-all` on the
// unplanted pin and printed before G2 runs any engine of its rows; the plant, a copy of S32 with bit 30 of entry 0 of
// wte row 65 flipped, runs on K-S on T1 after the rows, and G2 is red when no logit differs from the pin.
// `--data` (default $S/data) names the directory of cores/ and seq/, as produce.mjs and rn.mjs take it (README 5.1).

import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { gate } from '../lib/gate.mjs';
import { assertAllowed } from '../lib/guard.mjs';
import { CORES, ENGINE_KEYS, core as coreRow, layout, seq as seqRow } from '../lib/names.mjs';
import * as paths from '../lib/paths.mjs';
import { copyFile, flipBit } from '../lib/plant.mjs';
import { main as produce } from '../node/produce.mjs';
import { main as rn } from '../node/rn.mjs';

const sha = (b) => createHash('sha256').update(b).digest('hex');
const LOGITS = 256;
const STEP_BYTES = LOGITS * 4;
const WIDTH = 192;
const STATES = 13;

// README 9.5: the four pinned cores on T1 to T4, and the six routes in the stake's order (stake section 8, G2).
export const PIN_CORES = Object.freeze(CORES.filter((c) => c.pinned).map((c) => c.name));
export const PIN_SEQS = Object.freeze(['T1', 'T2', 'T3', 'T4']);
export const ROUTES = Object.freeze(['K-S', 'K-J', 'pingw', 'H-R', 'R-N', 'R-W']);
const ROUTE_WHAT = Object.freeze({ 'K-S': 'K-S', 'K-J': 'K-J', pingw: 'H-R by pingw', 'H-R': 'H-R by gwrun',
  'R-N': 'R-N', 'R-W': 'R-W' });

// Plant P2 (README 9.5): bit 30 of entry 0 of wte row 65 of S32, run on T1.
export const P2 = Object.freeze({ core: 'S32', seq: 'T1', row: 65, entry: 0, bit: 30 });
// T1's steps after the one that reads byte 65 (stake section 8, G2: "every logit of steps 65 .. 255").
const P2_LATER = (256 - P2.row) * LOGITS;

// pins() -> the 16 rows of engine/kernel/pinsgw.json's gw-logits[] ({core, seq, steps, file, sha256}), in the order
// PIN_CORES x PIN_SEQS; a pin missing from the file is an error.
export function pins() {
  const p = JSON.parse(readFileSync(join(paths.repo(), 'engine/kernel/pinsgw.json'), 'utf8'));
  const out = [];
  for (const c of PIN_CORES) {
    for (const t of PIN_SEQS) {
      const r = p['gw-logits'].find((x) => x.core === c && x.seq === t);
      if (!r) throw new Error(`g2: pinsgw.json holds no gw-logits pin for ${c}/${t}`);
      out.push({ core: c, seq: t, steps: r.steps, file: r.file, sha256: r.sha256 });
    }
  }
  return out;
}

// routeFile(g2Dir, route, core, seq) -> the logits file a route writes for one pin (README 9.5, 11).
export function routeFile(g2Dir, route, core, seq) {
  if (route === 'pingw') return join(g2Dir, 'pingw', `gw-logits_${core}_${seq}.f32`);
  if (!ROUTES.includes(route)) throw new Error(`g2: route ${route}`);
  return join(g2Dir, route, core, `${seq}.logits`);
}

// pinRow(file, pin, route) -> {id, ok, what}: one of the 96 rows (README 9.5: the file's sha256 equal to the pin's,
// and its step count, the file's bytes over 1,024, equal to the pin's steps).
export function pinRow(file, pin, route) {
  const id = `${route} ${pin.core} ${pin.seq}`;
  const head = `${ROUTE_WHAT[route]} ${pin.core} ${pin.seq}`;
  if (!existsSync(file)) return { id, ok: false, what: `${head}: no file` };
  const b = readFileSync(file);
  const steps = b.length / STEP_BYTES;
  const shaOk = sha(b) === pin.sha256;
  const stepsOk = steps === pin.steps;
  const ok = shaOk && stepsOk;
  return { id, ok, what: `${head}: sha256 ${shaOk ? 'equal to' : 'differs from'} pinsgw.json, ${Number.isInteger(steps) ? steps : 'no whole number of'} steps${stepsOk ? '' : ` (the pin has ${pin.steps})`}` };
}

// ---------------------------------------------------------------------------------------------------------------
// P2's sector (README 9.5): the sheet's layer norm (sheet section 6, LN) in f32, Math.fround after each operation.
// ---------------------------------------------------------------------------------------------------------------
const R = Math.fround;
const f32 = (bits) => new Float32Array(new Uint32Array([bits]).buffer)[0];
const EPS = f32(0x3727C5AC); // sheet section 6, constants

// layerNorm(x, w, b) -> Float32Array(192), sheet section 6 "LN(x, w, b)" in its sum order.
export function layerNorm(x, w, b) {
  let S = 0;
  for (let i = 0; i < WIDTH; i++) S = R(S + x[i]);
  const m = R(S / 192);
  const d = new Float32Array(WIDTH);
  for (let i = 0; i < WIDTH; i++) d[i] = R(x[i] - m);
  let V = 0;
  for (let i = 0; i < WIDTH; i++) V = R(V + R(d[i] * d[i]));
  const v = R(V / 192);
  const r = R(1 / R(Math.sqrt(R(v + EPS))));
  const out = new Float32Array(WIDTH);
  for (let i = 0; i < WIDTH; i++) out[i] = R(R(R(d[i] * r) * w[i]) + b[i]);
  return out;
}

// tensor(coreBytes, q, atoms, name) -> Float32Array view of one tensor outside the blocks (README 2.1 layout).
export function tensor(coreBytes, q, atoms, name) {
  const t = layout(q, atoms).find((x) => x.name === name && x.block === null);
  if (!t) throw new Error(`g2: no tensor ${name}`);
  const f = new Float32Array(coreBytes.buffer.slice(coreBytes.byteOffset, coreBytes.byteOffset + coreBytes.byteLength));
  return f.subarray(t.offset, t.offset + t.n);
}

// finalNorms(statesBytes, coreBytes, q, atoms) -> [Float32Array(192)] per written step: the final norm of state 12
// (sheet section 6, step 4: hn = LN(x, lnf_w, lnf_b)); the states file holds 13 x 192 f32 per step (README 5.1).
export function finalNorms(statesBytes, coreBytes, q, atoms) {
  const per = STATES * WIDTH;
  const st = new Float32Array(statesBytes.buffer.slice(statesBytes.byteOffset, statesBytes.byteOffset + statesBytes.byteLength));
  if (st.length % per !== 0) throw new Error('g2: the states file is not a whole number of steps');
  const w = tensor(coreBytes, q, atoms, 'lnf_w');
  const b = tensor(coreBytes, q, atoms, 'lnf_b');
  const out = [];
  for (let s = 0; s < st.length / per; s++) out.push(layerNorm(st.subarray(s * per + 12 * WIDTH, s * per + 13 * WIDTH), w, b));
  return out;
}

// p2Sector(norms) -> {z, count}: z the steps 0 .. 64 whose final-norm entry 0 is +0.0 or -0.0; count = (65 - z) +
// 48,896 (README 9.5).
export function p2Sector(norms) {
  if (norms.length < P2.row) throw new Error(`g2: the states file holds ${norms.length} steps, fewer than ${P2.row}`);
  let z = 0;
  for (let t = 0; t < P2.row; t++) if (norms[t][P2.entry] === 0) z++;
  return { z, count: P2.row - z + P2_LATER };
}

export const p2SectorWhat = `logit ${P2.row} at steps 0 .. ${P2.row - 1} whose final-norm entry 0 is not a signed zero, and every logit of steps ${P2.row} .. 255`;
const thousands = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

// stepLogits(bytes, refused, steps) -> [offset | -1] per sequence step: a refused step writes nothing (README 3.2).
export function stepLogits(bytes, refused, steps) {
  const gone = new Set(refused ?? []);
  const at = [];
  let r = 0;
  for (let t = 0; t < steps; t++) at.push(gone.has(t) ? -1 : (r++) * STEP_BYTES);
  if (r * STEP_BYTES !== bytes.length) throw new Error(`g2: a logits file of ${bytes.length} bytes for ${r} written steps`);
  return at;
}

// differingLogits(a, b) -> the logits that differ bit for bit between two runs of one sequence, a step written by one
// run and refused by the other counting its 256 logits; {bytes, refused, steps} each.
export function differingLogits(a, b) {
  if (a.steps !== b.steps) throw new Error('g2: two runs of different sequences');
  const pa = stepLogits(a.bytes, a.refused, a.steps);
  const pb = stepLogits(b.bytes, b.refused, b.steps);
  const ua = new Uint32Array(a.bytes.buffer.slice(a.bytes.byteOffset, a.bytes.byteOffset + a.bytes.byteLength));
  const ub = new Uint32Array(b.bytes.buffer.slice(b.bytes.byteOffset, b.bytes.byteOffset + b.bytes.byteLength));
  let n = 0;
  for (let t = 0; t < a.steps; t++) {
    if (pa[t] < 0 && pb[t] < 0) continue;
    if (pa[t] < 0 || pb[t] < 0) { n += LOGITS; continue; }
    const oa = pa[t] / 4;
    const ob = pb[t] / 4;
    for (let i = 0; i < LOGITS; i++) if (ua[oa + i] !== ub[ob + i]) n++;
  }
  return n;
}

// ---------------------------------------------------------------------------------------------------------------
// The routes.
// ---------------------------------------------------------------------------------------------------------------
const scratchKey = (key) => {
  const k = ENGINE_KEYS.find((r) => r.key === key);
  return join(paths.S(), k.file.slice(3));
};

function inputs(data, core, seq) {
  const c = coreRow(core);
  const s = seqRow(seq);
  const coreFile = join(data, 'cores', `${core}.core`);
  const seqFile = join(data, 'seq', `${seq}.seq`);
  const resetFile = s.reset == null ? null : join(data, 'seq', `${seq}.reset`);
  return { c, s, coreFile, seqFile, resetFile };
}

// gwrunRoute: one gwrun process per pin (README 5.3), the guard asked before each (README 12); gwrun makes no
// directory, so <dir>/<CORE>/ is made first.
function gwrunRoute({ g2Dir, data, session, pinList, allow }) {
  const bin = scratchKey('gwrun');
  const binSha = sha(readFileSync(bin));
  for (const p of pinList) {
    const { c, s, coreFile, seqFile, resetFile } = inputs(data, p.core, p.seq);
    const coreSha = sha(readFileSync(coreFile));
    allow({ engines: ['H-R'], modules: [{ key: 'gwrun', sha256: binSha }],
      cores: [{ name: c.name, sha256: coreSha, file: coreFile }],
      seqs: [{ name: s.name, sha256: sha(readFileSync(seqFile)), reset: s.reset }],
      timing: null, cold: false, recorded_time: false, pageEngine: false, session });
    mkdirSync(join(g2Dir, 'H-R', c.name), { recursive: true });
    const args = [coreFile, String(c.q), String(c.atoms), seqFile, ...(resetFile ? [resetFile] : []),
      join(g2Dir, 'H-R', c.name, s.name)];
    const r = spawnSync(bin, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    if (r.status !== 0) throw new Error(`g2: gwrun on ${c.name}/${s.name} exited ${r.status}: ${String(r.stderr).trim()}`);
  }
}

// pingwRoute: `pingw $RUN/g2/pingw $RUN/g2/pingw/pinsgw.json` (README 9.5); pingw opens no core file and no sequence
// file (Amendment 1, item 4), so the guard is asked with its binary and no core.
function pingwRoute({ g2Dir, session, allow }) {
  const bin = scratchKey('pingw');
  allow({ engines: ['H-R'], modules: [{ key: 'pingw', sha256: sha(readFileSync(bin)) }], cores: [], seqs: [],
    timing: null, cold: false, recorded_time: false, pageEngine: false, session });
  const dir = join(g2Dir, 'pingw');
  mkdirSync(dir, { recursive: true });
  const r = spawnSync(bin, [dir, join(dir, 'pinsgw.json')], { stdio: ['ignore', 'pipe', 'pipe'] });
  if (r.status !== 0) throw new Error(`g2: pingw exited ${r.status}: ${String(r.stderr).trim()}`);
}

// runRoute(route, ctx): every pin of one route; produce.mjs and rn.mjs ask the guard themselves (README 12).
export async function runRoute(route, { g2Dir, data, session, runDir, allow = assertAllowed }) {
  const pinList = pins();
  if (route === 'K-S' || route === 'K-J' || route === 'R-W') {
    const code = await produce({ arm: route, session, out: join(g2Dir, route), cores: [...PIN_CORES], seqs: [...PIN_SEQS],
      data, runDir });
    if (code !== 0) throw new Error(`g2: produce.mjs --arm ${route} exited ${code}`);
  } else if (route === 'R-N') {
    const code = await rn({ session, out: join(g2Dir, 'R-N'), cores: [...PIN_CORES], seqs: [...PIN_SEQS], data, runDir });
    if (code !== 0) throw new Error(`g2: rn.mjs exited ${code}`);
  } else if (route === 'H-R') {
    gwrunRoute({ g2Dir, data, session, pinList, allow });
  } else if (route === 'pingw') {
    pingwRoute({ g2Dir, session, allow });
  } else {
    throw new Error(`g2: route ${route}`);
  }
}

// ---------------------------------------------------------------------------------------------------------------
// P2's sector run and the plant.
// ---------------------------------------------------------------------------------------------------------------

// sectorOf({g2Dir, data, session, runDir}) -> {z, count}: the states-all run on the unplanted pin (README 9.5), then
// the final norm of every step's state 12.
export async function sectorOf({ g2Dir, data, session, runDir }) {
  const out = join(g2Dir, 'states');
  const code = await produce({ arm: 'K-S', session, out, cores: [P2.core], seqs: [P2.seq], statesAll: true, data, runDir });
  if (code !== 0) throw new Error(`g2: produce.mjs --states-all exited ${code}`);
  const c = coreRow(P2.core);
  const core = new Uint8Array(readFileSync(join(data, 'cores', `${P2.core}.core`)));
  const states = new Uint8Array(readFileSync(join(out, P2.core, `${P2.seq}.states`)));
  return p2Sector(finalNorms(states, core, c.q, c.atoms));
}

// p2Byte() -> {byte, bit}: entry 0 of wte row 65 is float 65 x 192; its bit 30 is bit 6 of the float's fourth byte
// (f32 little-endian, README 3.1).
export function p2Byte() {
  const c = coreRow(P2.core);
  const wte = layout(c.q, c.atoms).find((t) => t.name === 'wte');
  const float = wte.offset + P2.row * wte.cols + P2.entry;
  return { byte: float * 4 + (P2.bit >> 3), bit: P2.bit & 7 };
}

// makeP2({session, runDir, data}) -> {dataDir, core}: the planted copy (lib/plant.mjs copyFile, flipBit) at
// $RUN/plants/P2/S32.core, and a data directory $RUN/plants/P2/data/ holding it as cores/S32.core with T1's sequence
// beside, the layout produce.mjs reads (README 5.1); the copy stays under plants/P2/, beside its plant.json.
export async function makeP2({ session, runDir, data }) {
  const root = paths.at(runDir).root();
  const planted = await copyFile({ plant: 'P2', session, src: join(data, 'cores', `${P2.core}.core`), name: `${P2.core}.core`, root });
  const { byte, bit } = p2Byte();
  await flipBit(planted, byte, bit);
  const dataDir = join(root, 'plants', 'P2', 'data');
  mkdirSync(join(dataDir, 'cores'), { recursive: true });
  mkdirSync(join(dataDir, 'seq'), { recursive: true });
  copyFileSync(planted, join(dataDir, 'cores', `${P2.core}.core`));
  copyFileSync(join(data, 'seq', `${P2.seq}.seq`), join(dataDir, 'seq', `${P2.seq}.seq`));
  return { dataDir, core: join(dataDir, 'cores', `${P2.core}.core`) };
}

// runP2(...) -> {differ}: the planted core on K-S on T1, its logits against the pin's (the K-S row's file, whose
// sha256 is the pin's when that row is green).
export async function runP2({ session, runDir, data, pinFile, pin }) {
  const root = paths.at(runDir).root();
  const { dataDir } = await makeP2({ session, runDir, data });
  const out = join(root, 'plants', 'P2', 'out');
  const code = await produce({ arm: 'K-S', session, out, cores: [P2.core], seqs: [P2.seq], data: dataDir, runDir });
  if (code !== 0) throw new Error(`g2: produce.mjs on the planted core exited ${code}`);
  const rec = JSON.parse(readFileSync(join(out, P2.core, `${P2.seq}.json`), 'utf8'));
  const planted = { bytes: new Uint8Array(readFileSync(join(out, P2.core, `${P2.seq}.logits`))), refused: rec.refused, steps: rec.steps };
  const pinBytes = new Uint8Array(readFileSync(pinFile));
  const pinOk = sha(pinBytes) === pin.sha256;
  const differ = differingLogits({ bytes: pinBytes, refused: [], steps: pin.steps }, planted);
  return { differ, pinOk, refused: rec.refused?.length ?? 0 };
}

// ---------------------------------------------------------------------------------------------------------------

// main(opts) -> exit code. opts: {session, out, runDir, data?, routes?, plantP2?, allow?}. The CLI runs every route
// and P2; a development test names its routes, leaves pingw out and plantP2 false (README 12, row A2), and gives its
// runDir and out under $S/dev/. `allow` is the guard call of the gwrun and pingw routes (default lib/guard.mjs's).
export async function main(opts) {
  const g = gate({ name: 'G2', session: opts.session, out: opts.out, exit: false });
  try {
    paths.S();
    if (typeof opts.runDir !== 'string') throw new Error('g2: runDir is required');
    const runDir = opts.runDir;
    const data = opts.data != null ? paths.record(opts.data) : join(paths.S(), 'data');
    const routes = opts.routes ?? ROUTES;
    for (const r of routes) if (!ROUTES.includes(r)) throw new Error(`g2: route ${r}`);
    const plantP2 = opts.plantP2 !== false;
    const allow = opts.allow ?? assertAllowed;
    const g2Dir = join(paths.at(runDir).root(), 'g2');
    mkdirSync(g2Dir, { recursive: true });

    // Stake section 8, head and G2: P2's sector before any engine of the rows runs.
    const sector = await sectorOf({ g2Dir, data, session: opts.session, runDir });
    g.note(`G2 plant P2 sector: ${p2SectorWhat}: ${P2.row - sector.z} + ${thousands(P2_LATER)} = ${thousands(sector.count)}`);
    g.set('p2_sector', { z: sector.z, count: sector.count });
    // README 9.0 prints a sector as <what>: <count> (lib/gate.mjs g.sector); README 9.5's line above carries the sum.
    if (plantP2) g.sector('P2', p2SectorWhat, sector.count);

    for (const route of routes) await runRoute(route, { g2Dir, data, session: opts.session, runDir, allow });
    const pinList = pins();
    for (const route of routes) {
      for (const p of pinList) {
        const r = pinRow(routeFile(g2Dir, route, p.core, p.seq), p, route);
        g.row(r.id, r.ok, r.what);
      }
    }

    if (plantP2) {
      const pin = pinList.find((p) => p.core === P2.core && p.seq === P2.seq);
      const r = await runP2({ session: opts.session, runDir, data, pinFile: routeFile(g2Dir, 'K-S', P2.core, P2.seq), pin });
      g.plantRow('P2', 'differ', r.pinOk && r.differ >= 1,
        `logits of the planted S32/T1 run that differ from the pin: ${r.differ}${r.pinOk ? '' : ' (K-S\'s S32/T1 file is not the pin)'}`);
      g.plant('P2', r.pinOk && r.differ >= 1);
    }
    return g.finish();
  } catch (e) {
    return g.error(e);
  }
}

const usage = 'usage: node gates/g2.mjs --session <n> --out $R [--data <dir>]';

export function parseArgs(argv) {
  const o = { session: null, out: null, data: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (i + 1 >= argv.length) throw new Error(usage);
    if (a === '--session') o.session = Number(argv[++i]);
    else if (a === '--out') o.out = argv[++i];
    else if (a === '--data') o.data = argv[++i];
    else throw new Error(`${usage} (at ${a})`);
  }
  if (!Number.isInteger(o.session) || o.session < 1 || o.out == null) throw new Error(usage);
  o.runDir = paths.run(o.session);
  return o;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  let opts;
  try { opts = parseArgs(process.argv.slice(2)); } catch (e) { console.log(e.message); process.exit(2); }
  main(opts).then((c) => process.exit(c));
}
