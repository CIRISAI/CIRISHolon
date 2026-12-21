// test/c2.mjs: package C2's development test (README section 12, row C2; Amendment 1, item 5).
//   nice -n 19 node engine/kernel/gw_infer1/test/c2.mjs
// The KS engine never runs here: no createEngine of engine.js, no instantiation of engine.wasm, and engine.js is read
// as text only, never imported (stake section 18 item 2; Amendment 1, item 5). What runs:
//   - cores.mjs writes S16Z, S32Z, S64Z, S32PZ and their pinned twins S16, S32, S64, S32P under $S/dev/c2/data (a
//     generator); ks_write.mjs writes the dense files of the four ungated cores (a writer; nothing evaluates them),
//     read back with its own reader and with this test's reader; header names, shapes and order against
//     model.safetensors's header; the copied tensors against the core; F and P against this test's own hash and
//     arithmetic from the pinned twin; the plants a, b, c and --count; the refusals; the command line;
//   - fetch_ks.sh into $S/dev/c2/build/ks;
//   - engine.wasm only compiled (WebAssembly.compile), its imports and exports listed;
//   - arms/ks.mjs against a mock glue this test writes: an object with engine.js's exports by name, its createEngine
//     taking (wasmBytes, modelBuffer) as engine.js's source has them, returning fixed rows;
//   - the guard refuses the KS arm while closed.
// No planted file is run on an engine (none is run at all), and no time is taken. G8's arithmetic (distances, VOID,
// the ladder's bookkeeping) is gates/g8.mjs's and is tested with that file. Every figure printed about a staked
// quantity is a DEV_SEEN line (README 11), written also to $S/dev/seen/c2.tsv, which this test truncates at its start.
// Output: one `ok ...` or `FAIL ...` line per check, then `c2: <n> ok, <m> FAIL`; exit 0 only when m is 0.

import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { appendFileSync, copyFileSync, existsSync, mkdirSync, openSync, readFileSync, readSync, closeSync, rmSync,
  writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { DENSE_CORES, ENGINE_KEYS, core as coreRow, layout } from '../lib/names.mjs';
import * as paths from '../lib/paths.mjs';
import { assertAllowed } from '../lib/guard.mjs';
import * as cores from '../cores.mjs';
import * as ksw from '../ks_write.mjs';
import * as ks from '../arms/ks.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const PKG = join(HERE, '..');
const WT = paths.repo();
const S = paths.S();
const DEV = join(S, 'dev', 'c2');
const DATA = join(DEV, 'data');
const CORES_DIR = join(DATA, 'cores');
const DENSE = join(DEV, 'dense');
const PLANTS = join(DEV, 'plants');
const KSDIR = join(DEV, 'build', 'ks');
const SEEN = join(S, 'dev', 'seen', 'c2.tsv');
const RATCHET = process.env.GW_INFER1_RATCHET;
const WORKBENCH = join(RATCHET ?? '', 'docs', 'kindscope', 'workbench');
const KS_WASM_SHA256 = '84e8f9557a20023118f063b45f46b9188167623444776b0aa31d7540fc86b34d';
const PIN_JSON = JSON.parse(readFileSync(join(WT, 'engine/kernel/pinsgw.json'), 'utf8'));
const PIN_SHA = new Map(PIN_JSON.cores.map((c) => [c.core, c.sha256]));
const D = 192;
const FF = 768;

let nOk = 0;
let nFail = 0;
const check = (what, cond, detail = '') => {
  if (cond) { nOk++; console.log(`ok ${what}`); } else { nFail++; console.log(`FAIL ${what}${detail ? ': ' + detail : ''}`); }
};
const sha = (b) => createHash('sha256').update(b).digest('hex');
const bytesOf = (a) => new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
const sameBits = (a, b) => a.length === b.length && Buffer.compare(Buffer.from(bytesOf(a)), Buffer.from(bytesOf(b))) === 0;
const DATE = new Date().toISOString().slice(0, 10);

// README 11: DEV_SEEN<TAB>date<TAB>package<TAB>program<TAB>quantity<TAB>cell<TAB>value<TAB>where-printed, and the same
// line without its first field in $S/dev/seen/c2.tsv.
function seen(program, quantity, cell, value, where = 'test/c2.mjs standard output') {
  const row = [DATE, 'C2', program, quantity, cell, String(value), where].join('\t');
  console.log(`DEV_SEEN\t${row}`);
  appendFileSync(SEEN, row + '\n');
}

// Calls a program's main with its standard output and standard error captured, so that no line of it (a file's
// digest among them) is printed by this test; the test prints its checks only.
async function quiet(fn) {
  const lines = [];
  const errs = [];
  const log = console.log;
  const err = console.error;
  console.log = (...a) => lines.push(a.join(' '));
  console.error = (...a) => errs.push(a.join(' '));
  let code;
  let thrown = null;
  try { code = await fn(); } catch (e) { thrown = e; } finally { console.log = log; console.error = err; }
  return { code, thrown, lines, errs };
}

const f32file = (file) => {
  const b = readFileSync(file);
  const f = new Float32Array(b.byteLength / 4);
  bytesOf(f).set(b);
  return f;
};

// ---------------------------------------------------------------------------------------------------------------
// This test's own safetensors reader (the sheet's section 4 form), written apart from ks_write.mjs's readDense.
// ---------------------------------------------------------------------------------------------------------------
function headerOf(bytes) {
  const n = Number(new DataView(bytes.buffer, bytes.byteOffset, 8).getBigUint64(0, true));
  return { n, raw: bytes.subarray(0, 8 + n), json: JSON.parse(Buffer.from(bytes.subarray(8, 8 + n)).toString('utf8')) };
}
function tensorsOf(bytes) {
  const h = headerOf(bytes);
  const out = new Map();
  for (const [name, v] of Object.entries(h.json)) {
    if (name === '__metadata__') continue;
    const [a, b] = v.data_offsets;
    const t = new Float32Array((b - a) / 4);
    bytesOf(t).set(bytes.subarray(8 + h.n + a, 8 + h.n + b));
    out.set(name, { dtype: v.dtype, shape: v.shape, data: t });
  }
  return { header: h, tensors: out };
}
// The skeleton's header only: its first 8 + N bytes are read, never its tensors.
function skeletonHeader() {
  const fd = openSync(join(WORKBENCH, 'model.safetensors'), 'r');
  try {
    const len = Buffer.alloc(8);
    readSync(fd, len, 0, 8, 0);
    const n = Number(len.readBigUInt64LE(0));
    const raw = Buffer.alloc(8 + n);
    readSync(fd, raw, 0, 8 + n, 0);
    return { n, raw: new Uint8Array(raw), json: JSON.parse(raw.subarray(8).toString('utf8')) };
  } finally { closeSync(fd); }
}

// ---------------------------------------------------------------------------------------------------------------
// This test's own hash and dense arithmetic (SPEC_GOLDWORM section 8 and lib.rs Engine::trace; stake section 3, F and
// P in f64 rounded once), written apart from ks_write.mjs and from cores.mjs's hash.
// ---------------------------------------------------------------------------------------------------------------
const U64 = (1n << 64n) - 1n;
function splitmix(x) {
  let z = (x + 0x9E3779B97F4A7C15n) & U64;
  z = ((z ^ (z >> 30n)) * 0xBF58476D1CE4E5B9n) & U64;
  z = ((z ^ (z >> 27n)) * 0x94D049BB133111EBn) & U64;
  return z ^ (z >> 31n);
}
// code(pool, l, side, n, q, atoms, moveTerm) -> Float64Array(q); moveTerm: the term j whose index goes to idx + 1.
function code(pool, l, side, n, q, atoms, moveTerm = -1) {
  const c = new Float64Array(q);
  for (let j = 0; j < 4; j++) {
    const h = splitmix((BigInt(l) << 40n) | (BigInt(side) << 32n) | (BigInt(n) << 8n) | BigInt(j));
    let idx = Number(h % BigInt(atoms));
    if (j === moveTerm) idx = (idx + 1) % atoms;
    const s = (h >> 63n) === 1n ? -1 : 1;
    for (let i = 0; i < q; i++) c[i] += s * pool[idx * q + i];
  }
  return c;
}
function tensorOfCore(core, q, atoms, name, block) {
  const t = layout(q, atoms).find((e) => e.name === name && e.block === block);
  return core.subarray(t.offset, t.offset + t.n);
}
// fRow(zc, ut, q) -> row of F in f32: F[i] = sum over j ascending of zc[j] ut[j][i], in f64 from +0.
function fRow(zc, ut, q) {
  const r = new Float32Array(D);
  for (let i = 0; i < D; i++) {
    let s = 0;
    for (let j = 0; j < q; j++) s += zc[j] * ut[j * D + i];
    r[i] = s;
  }
  return r;
}
// pCol(yc, v, q) -> column of P in f32: P[i] = sum over j ascending of v[i][j] yc[j], in f64 from +0.
function pCol(yc, v, q) {
  const r = new Float32Array(D);
  for (let i = 0; i < D; i++) {
    let s = 0;
    for (let j = 0; j < q; j++) s += v[i * q + j] * yc[j];
    r[i] = s;
  }
  return r;
}
const fcRow = (t, l, n) => t.get(`blocks.${l}.mlp.fc.weight`).data.subarray(n * D, n * D + D);
const projCol = (t, l, n) => Float32Array.from({ length: D }, (_, i) => t.get(`blocks.${l}.mlp.proj.weight`).data[i * FF + n]);

// Which entries of two dense files differ: [[tensor name, [index, ...]], ...].
function differing(ta, tb) {
  const out = [];
  for (const [name, a] of ta) {
    const b = tb.get(name).data;
    const ab = new Uint32Array(a.data.buffer);
    const bb = new Uint32Array(b.buffer);
    const idx = [];
    for (let i = 0; i < ab.length; i++) if (ab[i] !== bb[i]) idx.push(i);
    if (idx.length) out.push([name, idx]);
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// The development directories (README 11, 12): $S/dev/c2/ made afresh; the DEV_SEEN file truncated at the start.
// ---------------------------------------------------------------------------------------------------------------
rmSync(DEV, { recursive: true, force: true });
mkdirSync(DEV, { recursive: true });
mkdirSync(dirname(SEEN), { recursive: true });
writeFileSync(SEEN, '');

const PAIRS = DENSE_CORES.map((z) => ({ z, twin: z.slice(0, -1) }));
check('names: DENSE_CORES are S16Z, S32Z, S64Z, S32PZ, each ungated with a pinned twin',
  JSON.stringify(DENSE_CORES) === JSON.stringify(['S16Z', 'S32Z', 'S64Z', 'S32PZ'])
  && PAIRS.every(({ z, twin }) => !coreRow(z).gated && coreRow(twin).pinned && coreRow(z).q === coreRow(twin).q
    && coreRow(z).atoms === coreRow(twin).atoms));

// 1. The cores, by cores.mjs (a generator). The pinned twins are held to pinsgw.json by sha256 (the lane's digests).
const gen = [];
for (const name of [...DENSE_CORES, ...PAIRS.map((p) => p.twin)]) {
  gen.push(await quiet(() => cores.main({ out: DATA, only: name })));
}
check('cores.mjs --only wrote the eight cores', gen.every((r) => r.code === 0 && r.thrown == null)
  && [...DENSE_CORES, ...PAIRS.map((p) => p.twin)].every((n) => existsSync(join(CORES_DIR, `${n}.core`))));
for (const { twin } of PAIRS) {
  check(`cores: ${twin} equals pinsgw.json's sha256`, sha(readFileSync(join(CORES_DIR, `${twin}.core`))) === PIN_SHA.get(twin));
}
const coreF = new Map([...DENSE_CORES, ...PAIRS.map((p) => p.twin)].map((n) => [n, f32file(join(CORES_DIR, `${n}.core`))]));

// 2. ks_write.mjs --all (README 11.1), with --cores naming this test's generator output and --count.
const all = await quiet(() => ksw.main({ all: true, out: DENSE, cores: CORES_DIR, count: true }));
const allRecs = all.lines.map((l) => JSON.parse(l));
check('ks_write --all: exit 0, one JSON line per dense core', all.code === 0 && allRecs.length === 4, all.errs.join(' | '));
check('ks_write --all: each line has exactly the keys out, sha256, bytes, roundtrip_equal, count in that order',
  allRecs.every((r) => JSON.stringify(Object.keys(r)) === JSON.stringify(['out', 'sha256', 'bytes', 'roundtrip_equal', 'count'])));
const skel = skeletonHeader();
const SKEL_BYTES = 8 + skel.n + Object.values(skel.json).reduce((m, v) => Math.max(m, v.data_offsets[1]), 0);
const wpeDiff = (f) => {
  const w = tensorOfCore(f, 32, 192, 'wpe', null);
  const b = new Uint32Array(w.buffer, w.byteOffset, 2 * D);
  let k = 0;
  for (let i = 0; i < D; i++) if (b[i] !== b[D + i]) k++;
  return k;
};
const dense = new Map();
for (const [i, { z, twin }] of PAIRS.entries()) {
  const r = allRecs[i];
  const file = join(DENSE, `${z}.safetensors`);
  const bytes = existsSync(file) ? new Uint8Array(readFileSync(file)) : new Uint8Array(0);
  dense.set(z, bytes);
  check(`ks_write --all ${z}: out ${r?.out}, written as $S/...`, r?.out === `$S/dev/c2/dense/${z}.safetensors`);
  check(`ks_write --all ${z}: sha256 and bytes of the line are the file's`, r?.sha256 === sha(bytes) && r?.bytes === bytes.byteLength);
  check(`ks_write --all ${z}: roundtrip_equal true`, r?.roundtrip_equal === true);
  check(`ks_write --all ${z}: the file is ${SKEL_BYTES} bytes, the skeleton's size`, bytes.byteLength === SKEL_BYTES);
  const h = headerOf(bytes);
  check(`ks_write ${z}: the header (8 + N bytes) equals model.safetensors's header byte for byte`,
    h.raw.byteLength === skel.raw.byteLength && Buffer.compare(Buffer.from(h.raw), Buffer.from(skel.raw)) === 0);
  const names = Object.keys(h.json);
  check(`ks_write ${z}: the tensor names and their order are model.safetensors's (53)`,
    names.length === 53 && JSON.stringify(names) === JSON.stringify(Object.keys(skel.json)));
  check(`ks_write ${z}: each tensor's dtype and shape are model.safetensors's`,
    names.every((n) => h.json[n].dtype === 'F32' && JSON.stringify(h.json[n].shape) === JSON.stringify(skel.json[n].shape)));
  check(`ks_write ${z}: fc is [768, 192] and proj [192, 768] in every block (stake section 3)`,
    [0, 1, 2, 3, 4, 5].every((l) => JSON.stringify(h.json[`blocks.${l}.mlp.fc.weight`].shape) === '[768,192]'
      && JSON.stringify(h.json[`blocks.${l}.mlp.proj.weight`].shape) === '[192,768]'));
  check(`ks_write ${z}: --count is the count of entries differing between wpe rows 0 and 1`, r?.count === wpeDiff(coreF.get(z)));
  seen('ks_write.mjs --all --count', 'plant (c) sector: entries differing between wpe rows 0 and 1', `G8 KS ${z}`, r?.count);

  // The file read back by ks_write's own reader and by this test's: the same tensors.
  const mine = tensorsOf(bytes).tensors;
  let rd;
  try { rd = ksw.readDense(bytes); } catch (e) { rd = null; }
  check(`ks_write ${z}: readDense and this test's reader give the same 53 tensors`, rd != null
    && [...mine.keys()].every((n) => sameBits(mine.get(n).data, rd.tensors.get(n))));

  // The copied tensors (stake section 3): the core's wte, wpe, norms, qkv and proj; head.weight the core's wte.
  const c = coreF.get(z);
  const q = coreRow(z).q;
  const atoms = coreRow(z).atoms;
  const top = [['wte.weight', 'wte'], ['wpe.weight', 'wpe'], ['ln_f.weight', 'lnf_w'], ['ln_f.bias', 'lnf_b'], ['head.weight', 'wte']];
  const blk = [['ln1.weight', 'ln1_w'], ['ln1.bias', 'ln1_b'], ['attn.qkv.weight', 'qkv'], ['attn.proj.weight', 'proj'],
    ['ln2.weight', 'ln2_w'], ['ln2.bias', 'ln2_b']];
  check(`ks_write ${z}: wte, wpe, ln_f, head (= wte) and every block's ln1, qkv, proj, ln2 are the core's bytes`,
    top.every(([n, k]) => sameBits(mine.get(n).data, tensorOfCore(c, q, atoms, k, null)))
    && [0, 1, 2, 3, 4, 5].every((l) => blk.every(([n, k]) => sameBits(mine.get(`blocks.${l}.${n}`).data, tensorOfCore(c, q, atoms, k, l)))));

  // F and P read no s and no s2: the ungated core's ut, v, az, ay are its pinned twin's, and F, P formed here from the
  // twin by this test's own hash and arithmetic equal the file's, every entry by its bits.
  const tw = coreF.get(twin);
  check(`ks_write ${z}: ut, v, az, ay of ${z} are ${twin}'s bytes`, [0, 1, 2, 3, 4, 5].every((l) =>
    ['ut', 'v', 'az', 'ay'].every((k) => sameBits(tensorOfCore(c, q, atoms, k, l), tensorOfCore(tw, q, atoms, k, l)))));
  let fOk = true;
  let pOk = true;
  for (let l = 0; l < 6 && (fOk || pOk); l++) {
    const ut = tensorOfCore(tw, q, atoms, 'ut', l);
    const v = tensorOfCore(tw, q, atoms, 'v', l);
    const az = tensorOfCore(tw, q, atoms, 'az', l);
    const ay = tensorOfCore(tw, q, atoms, 'ay', l);
    const F = mine.get(`blocks.${l}.mlp.fc.weight`).data;
    const P = mine.get(`blocks.${l}.mlp.proj.weight`).data;
    for (let n = 0; n < FF; n++) {
      if (fOk && !sameBits(fRow(code(az, l, 0, n, q, atoms), ut, q), F.subarray(n * D, n * D + D))) fOk = false;
      if (pOk) {
        const col = pCol(code(ay, l, 1, n, q, atoms), v, q);
        for (let i = 0; i < D; i++) if (Object.is(col[i], P[i * FF + n]) === false) { pOk = false; break; }
      }
    }
  }
  check(`ks_write ${z}: every block's F = Zc Ut equals this test's, from ${twin}, by bits`, fOk);
  check(`ks_write ${z}: every block's P = V Yc^T equals this test's, from ${twin}, by bits`, pOk);
}

// The bridge in reals on the pinned S32's tensors and hand-made vectors (stake section 3: "x += P GELU(F xh)" with
// F = Zc Ut, P = V Yc^T): F xh against Zc (Ut xh), and P a against V (Yc^T a), in f64. No state of the model is formed.
{
  const z = 'S32Z';
  const t = tensorsOf(dense.get(z)).tensors;
  const tw = coreF.get('S32');
  const xh = Float64Array.from({ length: D }, (_, i) => (((i * 37) % 97) - 48) / 64);
  const a = Float64Array.from({ length: FF }, (_, n) => (((n * 53) % 101) - 50) / 128);
  let fWorst = 0;
  let pWorst = 0;
  for (const l of [0, 5]) {
    const ut = tensorOfCore(tw, 32, 192, 'ut', l);
    const v = tensorOfCore(tw, 32, 192, 'v', l);
    const hq = Float64Array.from({ length: 32 }, (_, j) => { let s = 0; for (let i = 0; i < D; i++) s += ut[j * D + i] * xh[i]; return s; });
    for (const n of [0, 1, 383, 767]) {
      const zc = code(tensorOfCore(tw, 32, 192, 'az', l), l, 0, n, 32, 192);
      let rhs = 0;
      for (let j = 0; j < 32; j++) rhs += zc[j] * hq[j];
      const F = fcRow(t, l, n);
      let lhs = 0;
      let mag = 0;
      for (let i = 0; i < D; i++) { lhs += F[i] * xh[i]; mag += Math.abs(F[i] * xh[i]); }
      fWorst = Math.max(fWorst, Math.abs(lhs - rhs) / (mag * 2 ** -23));
    }
    const yc = Array.from({ length: FF }, (_, n) => code(tensorOfCore(tw, 32, 192, 'ay', l), l, 1, n, 32, 192));
    const ya = Float64Array.from({ length: 32 }, (_, j) => { let s = 0; for (let n = 0; n < FF; n++) s += a[n] * yc[n][j]; return s; });
    const P = t.get(`blocks.${l}.mlp.proj.weight`).data;
    for (const i of [0, 1, 95, 191]) {
      let rhs = 0;
      for (let j = 0; j < 32; j++) rhs += v[i * 32 + j] * ya[j];
      let lhs = 0;
      let mag = 0;
      for (let n = 0; n < FF; n++) { lhs += P[i * FF + n] * a[n]; mag += Math.abs(P[i * FF + n] * a[n]); }
      pWorst = Math.max(pWorst, Math.abs(lhs - rhs) / (mag * 2 ** -23));
    }
  }
  check('ks_write S32Z: F xh equals Zc (Ut xh) within the f32 rounding of F (blocks 0, 5; units 0, 1, 383, 767)', fWorst <= 1, `ratio ${fWorst}`);
  check('ks_write S32Z: P a equals V (Yc^T a) within the f32 rounding of P (blocks 0, 5; rows 0, 1, 95, 191)', pWorst <= 1, `ratio ${pWorst}`);
}

// 3. One file with its plants (stake section 3; README 9.9), on S32Z. Each plant file is written and read; none runs.
const S32Z_CORE = join(CORES_DIR, 'S32Z.core');
const TRUE_T = tensorsOf(dense.get('S32Z')).tensors;
async function plantFile(tag, flags) {
  const out = join(PLANTS, `S32Z.${tag}.safetensors`);
  const r = await quiet(() => ksw.main({ core: S32Z_CORE, q: 32, atoms: 192, out, ...flags }));
  const rec = r.lines.length === 1 ? JSON.parse(r.lines[0]) : null;
  const bytes = existsSync(out) ? new Uint8Array(readFileSync(out)) : new Uint8Array(0);
  check(`ks_write plant ${tag}: exit 0, one line, roundtrip_equal true, the skeleton's header`, r.code === 0 && rec?.roundtrip_equal === true
    && rec?.sha256 === sha(bytes) && Buffer.compare(Buffer.from(headerOf(bytes).raw), Buffer.from(skel.raw)) === 0, r.errs.join(' | '));
  return { rec, t: tensorsOf(bytes).tensors };
}
const az0 = (l) => tensorOfCore(coreF.get('S32Z'), 32, 192, 'az', l);
const ay0 = (l) => tensorOfCore(coreF.get('S32Z'), 32, 192, 'ay', l);
const ut0 = (l) => tensorOfCore(coreF.get('S32Z'), 32, 192, 'ut', l);
const v0 = (l) => tensorOfCore(coreF.get('S32Z'), 32, 192, 'v', l);
const negated = (a, b) => a.length === b.length && a.every((x, i) => x !== 0 && b[i] === -x);
const onlyIn = (diff, name, idx) => diff.length === 1 && diff[0][0] === name && JSON.stringify(diff[0][1]) === JSON.stringify(idx);
const range = (a, b) => Array.from({ length: b - a }, (_, i) => a + i);
const colIdx = (n) => Array.from({ length: D }, (_, i) => i * FF + n);
{
  const { t } = await plantFile('a', { plant: 'a' });
  const d = differing(TRUE_T, t);
  check('plant a (block 0, side 0, unit 0): only fc row 0 of block 0 differs, each entry negated',
    onlyIn(d, 'blocks.0.mlp.fc.weight', range(0, D)) && negated(fcRow(TRUE_T, 0, 0), fcRow(t, 0, 0)));
}
{
  const { t } = await plantFile('a.b3.s1.u5', { plant: 'a', block: 3, side: 1, unit: 5 });
  const d = differing(TRUE_T, t);
  check('plant a (block 3, side 1, unit 5): only proj column 5 of block 3 differs, each entry negated',
    onlyIn(d, 'blocks.3.mlp.proj.weight', colIdx(5)) && negated(projCol(TRUE_T, 3, 5), projCol(t, 3, 5)));
}
{
  const { t } = await plantFile('a.units8', { plant: 'a', units: 8 });
  const d = differing(TRUE_T, t);
  check('plant a --units 8 (the ladder\'s form): only fc rows 0 .. 7 of block 0 differ, each negated',
    onlyIn(d, 'blocks.0.mlp.fc.weight', range(0, 8 * D)) && range(0, 8).every((n) => negated(fcRow(TRUE_T, 0, n), fcRow(t, 0, n))));
}
{
  const { t } = await plantFile('b', { plant: 'b' });
  const d = differing(TRUE_T, t);
  const want = fRow(code(az0(0), 0, 0, 0, 32, 192, 0), ut0(0), 32);
  check('plant b (block 0, side 0, unit 0, term 0): only fc row 0 of block 0 differs, equal to the code with idx + 1',
    d.length === 1 && d[0][0] === 'blocks.0.mlp.fc.weight' && d[0][1].every((i) => i < D) && sameBits(fcRow(t, 0, 0), want));
}
{
  const { t } = await plantFile('b.b5.s1.u767.t3', { plant: 'b', block: 5, side: 1, unit: 767, term: 3 });
  const d = differing(TRUE_T, t);
  const want = pCol(code(ay0(5), 5, 1, 767, 32, 192, 3), v0(5), 32);
  check('plant b (block 5, side 1, unit 767, term 3): only proj column 767 of block 5 differs, equal to the code with idx + 1',
    d.length === 1 && d[0][0] === 'blocks.5.mlp.proj.weight' && d[0][1].every((i) => i % FF === 767)
    && sameBits(projCol(t, 5, 767), want));
}
{
  const { rec, t } = await plantFile('c', { plant: 'c', count: true });
  const d = differing(TRUE_T, t);
  const w = TRUE_T.get('wpe.weight').data;
  const p = t.get('wpe.weight').data;
  check('plant c: only wpe differs, its rows 0 and 1 swapped',
    d.length <= 1 && (d.length === 0 || d[0][0] === 'wpe.weight') && sameBits(p.subarray(0, D), w.subarray(D, 2 * D))
    && sameBits(p.subarray(D, 2 * D), w.subarray(0, D)) && sameBits(p.subarray(2 * D), w.subarray(2 * D)));
  check('plant c --count: the count of entries differing between wpe rows 0 and 1, and the planted file differs there',
    rec?.count === wpeDiff(coreF.get('S32Z')) && (d.length === 0 ? 0 : d[0][1].length) === 2 * rec?.count);
  seen('ks_write.mjs --plant c --count', 'plant (c) sector: entries differing between wpe rows 0 and 1', 'G8 KS S32Z P8', rec?.count);
}
{
  const r = await quiet(() => ksw.main({ core: S32Z_CORE, q: 32, atoms: 192, out: join(PLANTS, 'S32Z.nocount.safetensors') }));
  check('ks_write without --count writes count null', r.code === 0 && JSON.parse(r.lines[0]).count === null);
}

// 4. Refusals: every one exits 2 and writes no file.
const refusals = [
  ['a gated core (the pinned S32)', { core: join(CORES_DIR, 'S32.core'), q: 32, atoms: 192 }],
  ['a core whose size is not the layout\'s (S32Z as q 16)', { core: S32Z_CORE, q: 16, atoms: 192 }],
  ['plant d (KS has none)', { core: S32Z_CORE, q: 32, atoms: 192, plant: 'd' }],
  ['--units with plant b', { core: S32Z_CORE, q: 32, atoms: 192, plant: 'b', units: 2 }],
  ['--units with plant c', { core: S32Z_CORE, q: 32, atoms: 192, plant: 'c', units: 2 }],
  ['--unit 768', { core: S32Z_CORE, q: 32, atoms: 192, plant: 'a', unit: 768 }],
  ['--units 0', { core: S32Z_CORE, q: 32, atoms: 192, plant: 'a', units: 0 }],
  ['--unit with --units', { core: S32Z_CORE, q: 32, atoms: 192, plant: 'a', unit: 1, units: 2 }],
  ['--block 6', { core: S32Z_CORE, q: 32, atoms: 192, plant: 'a', block: 6 }],
  ['--side 2', { core: S32Z_CORE, q: 32, atoms: 192, plant: 'b', side: 2 }],
  ['--term 4', { core: S32Z_CORE, q: 32, atoms: 192, plant: 'b', term: 4 }],
  ['--term with plant a', { core: S32Z_CORE, q: 32, atoms: 192, plant: 'a', term: 1 }],
  ['--block with plant c', { core: S32Z_CORE, q: 32, atoms: 192, plant: 'c', block: 1 }],
  ['--block without --plant', { core: S32Z_CORE, q: 32, atoms: 192, block: 1 }],
  ['--all with a plant', { all: true, cores: CORES_DIR, plant: 'c' }],
  ['--cores without --all', { core: S32Z_CORE, q: 32, atoms: 192, cores: CORES_DIR }],
  ['no core and no --all', {}],
];
for (const [what, o] of refusals) {
  const out = join(DEV, 'refused', `${what.replace(/[^A-Za-z0-9]+/g, '_')}.safetensors`);
  const r = await quiet(() => ksw.main({ out: o.all ? join(DEV, 'refused', 'all') : out, ...o }));
  check(`ks_write refuses ${what}: exit 2, no file`, r.code === 2 && r.thrown == null && r.lines.length === 0
    && !existsSync(out) && !existsSync(join(DEV, 'refused', 'all', 'S16Z.safetensors')), `code ${r.code}`);
}

// 5. The command line (README 9.9 and 11.1), as a child process.
{
  const out = join(PLANTS, 'S32Z.cli.c.safetensors');
  const r = spawnSync(process.execPath, [join(PKG, 'ks_write.mjs'), '--core', S32Z_CORE, '--q', '32', '--atoms', '192',
    '--out', out, '--plant', 'c', '--count'], { encoding: 'utf8' });
  const lines = r.stdout.trim().split('\n');
  const rec = lines.length === 1 ? JSON.parse(lines[0]) : null;
  check('ks_write command line --plant c --count: exit 0, one JSON line, equal to the file main wrote',
    r.status === 0 && rec?.roundtrip_equal === true && rec?.sha256 === sha(readFileSync(join(PLANTS, 'S32Z.c.safetensors')))
    && rec?.out === `$S/dev/c2/plants/S32Z.cli.c.safetensors`);
  const bad = spawnSync(process.execPath, [join(PKG, 'ks_write.mjs'), '--core', S32Z_CORE, '--q', 'x', '--atoms', '192',
    '--out', join(DEV, 'refused', 'cli.safetensors')], { encoding: 'utf8' });
  check('ks_write command line with a bad --q: exit 2', bad.status === 2 && bad.stdout === '');
}

// 6. fetch_ks.sh: into $S/dev/c2/build/ks; again (kept); over spoiled copies (copied again); from a RATCHET tree whose
// engine.wasm is not the stake's (refused, nothing written); outside $S (refused); its default destination under a
// stand-in $S.
const fetch = (args, env = {}) => spawnSync('bash', [join(PKG, 'fetch_ks.sh'), ...args],
  { encoding: 'utf8', env: { ...process.env, ...env } });
const fetchLines = (r) => r.stdout.trim().split('\n');
{
  const r = fetch([KSDIR]);
  const l = fetchLines(r);
  const src = (f) => readFileSync(join(WORKBENCH, f));
  check('fetch_ks.sh: exit 0, the destination printed as $S/dev/c2/build/ks', r.status === 0 && l[0] === 'fetch_ks.sh: $S/dev/c2/build/ks', r.stderr);
  check('fetch_ks.sh: engine.wasm copied, the stake\'s sha256 and 77,911 bytes, equal to RATCHET\'s',
    l[1] === `ks/engine.wasm ${KS_WASM_SHA256} 77911 copied` && Buffer.compare(readFileSync(join(KSDIR, 'engine.wasm')), src('engine.wasm')) === 0);
  check('fetch_ks.sh: engine.js copied, equal to RATCHET\'s byte for byte',
    l[2] === `ks/engine.js ${sha(src('engine.js'))} ${src('engine.js').byteLength} copied`
    && Buffer.compare(readFileSync(join(KSDIR, 'engine.js')), src('engine.js')) === 0);
  check('names: ENGINE_KEYS ks/engine.wasm holds the stake\'s sha256 and bytes',
    ENGINE_KEYS.some((k) => k.key === 'ks/engine.wasm' && k.sha256 === KS_WASM_SHA256 && k.bytes === 77911 && k.file === '$S/build/ks/engine.wasm'));
  const again = fetchLines(fetch([KSDIR]));
  check('fetch_ks.sh again: both copies kept', again[1].endsWith(' kept') && again[2].endsWith(' kept'));
  appendFileSync(join(KSDIR, 'engine.js'), '\n');
  const w = readFileSync(join(KSDIR, 'engine.wasm'));
  w[100] ^= 1;
  writeFileSync(join(KSDIR, 'engine.wasm'), w);
  const fixed = fetch([KSDIR]);
  check('fetch_ks.sh over spoiled copies: both copied again and equal to RATCHET\'s', fixed.status === 0
    && fetchLines(fixed)[1].endsWith(' copied') && fetchLines(fixed)[2].endsWith(' copied')
    && sha(readFileSync(join(KSDIR, 'engine.wasm'))) === KS_WASM_SHA256
    && Buffer.compare(readFileSync(join(KSDIR, 'engine.js')), src('engine.js')) === 0);
  const fake = join(DEV, 'fake-ratchet');
  const fw = join(fake, 'docs', 'kindscope', 'workbench');
  mkdirSync(fw, { recursive: true });
  const spoiled = src('engine.wasm');
  spoiled[100] ^= 1;
  writeFileSync(join(fw, 'engine.wasm'), spoiled);
  copyFileSync(join(WORKBENCH, 'engine.js'), join(fw, 'engine.js'));
  const bad = fetch([join(DEV, 'build', 'fake')], { GW_INFER1_RATCHET: fake });
  check('fetch_ks.sh from a tree whose engine.wasm is not the stake\'s: exit 2, nothing written',
    bad.status === 2 && !existsSync(join(DEV, 'build', 'fake')));
  const outside = fetch(['/nonexistent/c2-dest']);
  check('fetch_ks.sh with a destination outside $S: exit 2, nothing written',
    outside.status === 2 && !existsSync('/nonexistent/c2-dest'));
  const standS = join(DEV, 'stand-S');
  const def = fetch([], { GW_INFER1_SCRATCH: standS });
  check('fetch_ks.sh with no argument writes $S/build/ks (a stand-in $S under $S/dev/c2)', def.status === 0
    && fetchLines(def)[0] === 'fetch_ks.sh: $S/build/ks' && sha(readFileSync(join(standS, 'build', 'ks', 'engine.wasm'))) === KS_WASM_SHA256);
  const unset = fetch([KSDIR], { GW_INFER1_RATCHET: '' });
  check('fetch_ks.sh without GW_INFER1_RATCHET: exit 2', unset.status === 2);
}

// 7. engine.wasm compiled only (WebAssembly.compile); its imports and exports listed; never instantiated.
const ksWasm = new Uint8Array(readFileSync(join(KSDIR, 'engine.wasm')));
const jsSrc = readFileSync(join(KSDIR, 'engine.js'), 'utf8');
let ksModule = null;
try { ksModule = await WebAssembly.compile(ksWasm); } catch (e) { ksModule = null; }
check('engine.wasm compiles (WebAssembly.compile only)', ksModule instanceof WebAssembly.Module);
if (ksModule) {
  const imports = WebAssembly.Module.imports(ksModule);
  const exports = WebAssembly.Module.exports(ksModule);
  console.log(`  engine.wasm imports (${imports.length}): ${imports.map((i) => `${i.module}.${i.name}:${i.kind}`).join(' ') || '-'}`);
  console.log(`  engine.wasm exports (${exports.length}): ${exports.map((e) => `${e.name}:${e.kind}`).join(' ')}`);
  check('engine.wasm imports nothing (engine.js instantiates it with {})', imports.length === 0 && /WebAssembly\.instantiate\(wasmBytes, \{\}\)/.test(jsSrc));
  const used = [...new Set([...jsSrc.matchAll(/\bx\.(\w+)/g)].map((m) => m[1]))];
  const have = new Map(exports.map((e) => [e.name, e.kind]));
  check(`engine.wasm exports every name engine.js calls on it (${used.length}), memory a memory`,
    used.length > 0 && used.every((n) => have.has(n)) && have.get('memory') === 'memory', used.filter((n) => !have.has(n)).join(' '));
}

// 8. engine.js read as text: its exports by name and argument order, its createEngine's api, its tensor list.
const jsExports = [];
for (const m of jsSrc.matchAll(/^export (?:async )?function (\w+)\(([^)]*)\)/gm)) jsExports.push({ name: m[1], args: m[2].split(',').map((s) => s.trim()).filter(Boolean), kind: 'function' });
for (const m of jsSrc.matchAll(/^export const ([^;]+?)(?:=\s*[[{(]|;|$)/gm)) {
  for (const part of m[1].split(',')) {
    const name = part.split('=')[0].trim();
    if (/^\w+$/.test(name)) jsExports.push({ name, kind: 'const' });
  }
}
const jsNames = jsExports.map((e) => e.name).sort();
console.log(`  engine.js exports: ${jsExports.map((e) => (e.kind === 'function' ? `${e.name}(${e.args.join(', ')})` : e.name)).join(' ')}`);
check('engine.js exports createEngine(wasmBytes, modelBuffer) and readSafetensors(buffer)',
  JSON.stringify(jsExports.find((e) => e.name === 'createEngine')?.args) === '["wasmBytes","modelBuffer"]'
  && /^export async function createEngine\(/m.test(jsSrc)
  && JSON.stringify(jsExports.find((e) => e.name === 'readSafetensors')?.args) === '["buffer"]');
const body = jsSrc.slice(jsSrc.indexOf('export async function createEngine'));
check('engine.js\'s api holds setBytes(bytes), forward(), logits(pos) and exports (the calls arms/ks.mjs makes)',
  /\bsetBytes\(bytes\) \{/.test(body) && /\bforward\(\) \{ x\.ks_forward\(T\); \}/.test(body)
  && /\blogits\(pos\) \{ return f32\(/.test(body) && /\bexports: x,/.test(body) && /return T;/.test(body));
const tsrc = /export const TENSORS = \[([\s\S]*?)\];/.exec(jsSrc)?.[1] ?? '';
const lits = [...tsrc.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
const jsTensors = lits.length === 13 && tsrc.includes('Array.from({ length: NL }') && tsrc.includes('`blocks.${i}.${n}`')
  ? [...lits.slice(0, 2), ...Array.from({ length: 6 }, (_, i) => lits.slice(2, 10).map((n) => `blocks.${i}.${n}`)).flat(), ...lits.slice(10)]
  : [];
check('engine.js\'s TENSORS (53 names) are exactly the dense file\'s tensor names',
  jsTensors.length === 53 && JSON.stringify([...jsTensors].sort()) === JSON.stringify(ksw.DENSE_TENSORS.map((t) => t.name).sort()));

// 9. arms/ks.mjs against a mock glue: engine.js's exports by name; createEngine(wasmBytes, modelBuffer) checks the
// model buffer as engine.js's would short of the engine (every TENSORS name present, F32, of the skeleton's length) and
// returns an api whose rows are fixed: row p, logit c holds p * 256 + c + byte(p) / 256 (exact in f32).
const MOCK_PAGES = 6; // the mock's rows lie at bytes 65,536 to 327,680
const LOG = 65536;
function mockGlue() {
  const calls = { createEngine: [], setBytes: 0, forward: 0, logits: 0 };
  const glue = {};
  for (const e of jsExports) glue[e.name] = e.kind === 'function' ? () => { throw new Error(`mock: ${e.name} not used`); } : null;
  glue.TENSORS = jsTensors;
  glue.createEngine = async (wasmBytes, modelBuffer) => {
    calls.createEngine.push({ wasmBytes, modelBuffer });
    const t = tensorsOf(new Uint8Array(modelBuffer)).tensors;
    for (const name of jsTensors) {
      const x = t.get(name);
      const want = skel.json[name].shape.reduce((p, k) => p * k, 1);
      if (!x || x.dtype !== 'F32' || x.data.length !== want) throw new Error(`mock: ${name}: missing or the wrong size`);
    }
    const mem = new ArrayBuffer(MOCK_PAGES * 65536);
    const tokens = new Uint8Array(256);
    let T = 0;
    return {
      exports: { memory: { buffer: mem } },
      setBytes(bytes) { calls.setBytes++; T = Math.min(bytes.length, 256); tokens.set(bytes.slice(0, T)); return T; },
      get T() { return T; },
      forward() {
        calls.forward++;
        const L = new Float32Array(mem, LOG, 256 * 256);
        L.fill(Number.NaN);
        for (let p = 0; p < T; p++) for (let c = 0; c < 256; c++) L[p * 256 + c] = p * 256 + c + tokens[p] / 256;
      },
      logits(pos) { calls.logits++; return new Float32Array(mem, LOG + 4 * pos * 256, 256); },
    };
  };
  return { glue, calls };
}
const rowsOf = (seq) => Float32Array.from({ length: seq.length * 256 }, (_, k) => Math.floor(k / 256) * 256 + (k % 256) + seq[Math.floor(k / 256)] / 256);
const seqs = cores.sequences();
const standIn = new Uint8Array([0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00]); // a stand-in for engine.wasm's bytes
const denseBuf = dense.get('S32Z').slice().buffer;
check('arms/ks.mjs meta: id KS, klass tol, regimes [window], refuses false',
  ks.meta.id === 'KS' && ks.meta.klass === 'tol' && JSON.stringify(ks.meta.regimes) === '["window"]' && ks.meta.refuses === false);
{
  const { glue, calls } = mockGlue();
  const opts = { id: 'KS', source_core: { name: 'S32Z', sha256: sha(readFileSync(S32Z_CORE)) }, wasm: standIn, glue,
    runtimeUrls: null, core: null, graph: null, dense: denseBuf, regime: 'window', threads: 1 };
  const inst = await ks.create(opts);
  check('create: createEngine called once with (opts.wasm, opts.dense), the same objects, in that order',
    calls.createEngine.length === 1 && calls.createEngine[0].wasmBytes === standIn && calls.createEngine[0].modelBuffer === denseBuf);
  check('create: the dense file of S32Z passes the checks engine.js\'s createEngine makes of a model buffer', inst != null);
  const info = inst.info();
  check('info: threads 1, simd true, pages from exports.memory, info_source per field',
    info.threads === 1 && info.simd === true && info.pages === MOCK_PAGES
    && JSON.stringify(Object.keys(info.info_source)) === '["threads","simd","pages"]');
  const out = new Uint8Array(256 * 1024);
  const r = inst.pass(seqs.T1, { out });
  check('pass T1: not a thenable; {steps 256, written 256, refused []}', typeof r?.then !== 'function'
    && r.steps === 256 && r.written === 256 && Array.isArray(r.refused) && r.refused.length === 0);
  check('pass T1: one setBytes, one forward, 256 rows read', calls.setBytes === 1 && calls.forward === 1 && calls.logits === 256);
  const got = new Float32Array(out.buffer);
  check('pass T1: out holds rows 0 .. 255 in order, each the mock\'s fixed row', sameBits(got, rowsOf(seqs.T1)));
  const out2 = new Uint8Array(256 * 1024);
  inst.pass(seqs.T2, { out: out2 });
  check('pass T2: its rows; T1\'s out is unchanged (rows are copied, not viewed)',
    sameBits(new Float32Array(out2.buffer), rowsOf(seqs.T2)) && sameBits(got, rowsOf(seqs.T1)));
  const out3 = new Uint8Array(358 * 1024);
  inst.pass(seqs.T2, { out: out3, offset: 0 });
  const r14 = inst.pass(seqs.T3.subarray(0, 102), { out: out3, offset: 256 * 1024 });
  const g3 = new Float32Array(out3.buffer);
  check('pass with offset (P14\'s form): 256 rows then 102 rows at offset 256 * 1024',
    r14.steps === 102 && r14.written === 102 && sameBits(g3.subarray(0, 256 * 256), rowsOf(seqs.T2))
    && sameBits(g3.subarray(256 * 256), rowsOf(seqs.T3.subarray(0, 102))));
  const throws = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } };
  check('pass with resetAt 100 (T4) throws', throws(() => inst.pass(seqs.T4, { resetAt: 100, out: new Uint8Array(200 * 1024) }), /resetAt must be null/));
  check('pass of 257 bytes and of 0 bytes throws', throws(() => inst.pass(new Uint8Array(257), { out: new Uint8Array(257 * 1024) }), /window of 257/)
    && throws(() => inst.pass(new Uint8Array(0), { out: new Uint8Array(0) }), /window of 0/));
  const f = inst.first(0x41);
  check('first(0x41): Float32Array(256), row 0 of a one-byte window, a copy', f instanceof Float32Array && f.length === 256
    && sameBits(f, rowsOf([0x41])) && f.buffer.byteLength === 1024);
  const before = { ...calls, createEngine: calls.createEngine.length };
  check('reset: no-op, no engine call', inst.reset() === undefined && calls.setBytes === before.setBytes && calls.forward === before.forward);
  check('step throws; states throws', throws(() => inst.step(0x41), /no step/) && throws(() => inst.states(), /no states/));
  inst.dispose();
  check('dispose: a later pass, first or info throws', throws(() => inst.pass(seqs.T1, { out }), /disposed/)
    && throws(() => inst.first(0), /disposed/) && throws(() => inst.info(), /disposed/));
  const refusedCreate = async (o, re) => {
    const m = mockGlue();
    try { await ks.create({ ...opts, glue: m.glue, ...o }); return false; } catch (e) { return re.test(e.message) && m.calls.createEngine.length === 0; }
  };
  check('create refuses a compiled WebAssembly.Module (engine.wasm compiled above) before createEngine',
    ksModule != null && await refusedCreate({ wasm: ksModule }, /compiled Module/));
  check('create refuses dense as a Uint8Array', await refusedCreate({ dense: new Uint8Array(denseBuf) }, /ArrayBuffer/));
  check('create refuses id ORT and regime score', await refusedCreate({ id: 'ORT' }, /not an arm/) && await refusedCreate({ regime: 'score' }, /window regime only/));
  check('create refuses a glue with no createEngine', await refusedCreate({ glue: {} }, /no createEngine/));
}
{
  const src = readFileSync(join(PKG, 'arms', 'ks.mjs'), 'utf8');
  const code = src.split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
  check('arms/ks.mjs is universal: no import, no node: module, no process, require, Buffer or fetch',
    !/\bimport\b/.test(code) && !/node:/.test(code) && !/\bprocess\b|\brequire\(|\bBuffer\b|\bfetch\(/.test(code));
  check('arms/ks.mjs never compiles or instantiates a module itself', !/WebAssembly\.(compile|instantiate)/.test(code));
}

// 10. The guard is closed: the KS arm is refused (README 12, "Closed": no engine ORT, RT or KS).
{
  let msg = '';
  try {
    assertAllowed({ engines: ['KS'], modules: [{ key: 'ks/engine.wasm', sha256: KS_WASM_SHA256 }],
      cores: [{ name: 'S32Z', sha256: sha(readFileSync(S32Z_CORE)), file: S32Z_CORE }],
      seqs: [{ name: 'T2', sha256: sha(seqs.T2) }], timing: null, cold: false, recorded_time: false, pageEngine: true });
  } catch (e) { msg = e.message; }
  check('guard: the KS arm on S32Z is refused while the guard is closed', /^guard: /.test(msg), msg);
}

// ===============================================================================================================
// Sections 11 to 16 (package C2b): gates/g8.mjs, G8 (README 9.9, 11.1, 12; stake section 8, G8; Amendment 1, item 5).
// Section 11 to 15 run G8's arithmetic, bookkeeping and records on logits arrays this test writes by hand, with a
// stand-in runner in place of the page: no engine runs there. Section 16 is the development page flow of README 12:
// `gates/g8.mjs --dev --core S32`, the kernel's page arm K-S/C where the tolerance arm goes, on T1 and T3, the pin
// files as the kernel's logits, no plant: every distance it prints is zero. It launches one browser, so this test runs
// under `flock $S/browser.lock` (README 12, the machine's one-browser rule). Its output goes under $S/dev/g8/.
// ===============================================================================================================
const g8 = await import('../gates/g8.mjs');
const tie = await import('../lib/tie.mjs');
const { gate } = await import('../lib/gate.mjs');
const fsMod = await import('node:fs');
const { syncBuiltinESMExports } = await import('node:module');
const { readdirSync, rmSync: rmG8 } = fsMod;
const G8DEV = join(S, 'dev', 'g8');

// Runs fn with every line written to standard output or standard error held (lib/gate.mjs prints through
// fs.writeSync(1, ...)); the held lines are returned beside fn's value and nothing of them is printed by this test.
async function held(fn) {
  const lines = [];
  const realWrite = fsMod.default.writeSync;
  const out = process.stdout.write;
  const err = process.stderr.write;
  const log = console.log;
  const errLog = console.error;
  const keep = (s) => { lines.push(...String(s).split('\n').filter((l) => l !== '')); return true; };
  fsMod.default.writeSync = (fd, s, ...rest) => {
    if (fd === 1 || fd === 2) { keep(s); return Buffer.byteLength(String(s)); }
    return realWrite(fd, s, ...rest);
  };
  syncBuiltinESMExports();
  process.stdout.write = keep;
  process.stderr.write = keep;
  console.log = (...a) => keep(a.join(' '));
  console.error = (...a) => keep(a.join(' '));
  try {
    return { value: await fn(), lines };
  } finally {
    fsMod.default.writeSync = realWrite;
    syncBuiltinESMExports();
    process.stdout.write = out;
    process.stderr.write = err;
    console.log = log;
    console.error = errLog;
  }
}

// Hand-made logits: `steps` steps of 256 f32 values, value(i) at flat index i.
const logits = (steps, value) => {
  const f = new Float32Array(steps * 256);
  for (let i = 0; i < f.length; i++) f[i] = value(i);
  return new Uint8Array(f.buffer);
};
const withAt = (b, flat, v) => {
  const c = new Uint8Array(b);
  new DataView(c.buffer).setFloat32(flat * 4, v, true);
  return c;
};
const SEQ2 = ['T2', 'T5'];
const base = (i) => (i % 97) / 64;

// 11. d(X, Y), its place and hex; the floor; VOID (README 9.9).
{
  const x = { T2: logits(2, base), T5: logits(2, base) };
  const y = { T2: x.T2, T5: withAt(x.T5, 256 + 7, base(256 + 7) - 0.25) };
  const r = g8.distance(x, y, SEQ2);
  check('d(X, Y): the largest absolute difference, its sequence, step, index and both logits in hex',
    r.d === 0.25 && r.seq === 'T5' && r.step === 1 && r.index === 7 && r.a === g8.f32hex(base(263)) && r.b === g8.f32hex(base(263) - 0.25),
    JSON.stringify(r));
  check('d(X, Y) printed: decimal to 9 figures, hex, place', g8.dText(r) === `2.50000000e-1 (3e800000) at T5 step 1 index 7 (${r.a} against ${r.b})`,
    g8.dText(r));
  check('d(X, X) = 0, printed 0 (00000000)', g8.distance(x, x, SEQ2).d === 0 && g8.num(0) === '0' && g8.f32hex(0) === '00000000');
  const two = { T2: withAt(withAt(x.T2, 3, base(3) + 0.5), 300, base(300) + 0.5), T5: x.T5 };
  const r2 = g8.distance(x, two, SEQ2);
  check('d(X, Y): of two equal largest differences the first place is named', r2.d === 0.5 && r2.seq === 'T2' && r2.step === 0 && r2.index === 3);
  const nan = g8.distance(x, { T2: withAt(x.T2, 5, NaN), T5: x.T5 }, SEQ2);
  check('d(X, Y): a NaN counts as infinity at its first place, printed inf', nan.d === Infinity && nan.index === 5 && g8.num(nan.d) === 'inf');
  let threw = false;
  try { g8.distance(x, { T2: x.T2.subarray(0, 1024), T5: x.T5 }, SEQ2); } catch { threw = true; }
  check('d(X, Y): runs of unequal length are refused', threw);
  check('floor = max(t1, t2, t3); t2 not read (KS) does not enter', g8.floorOf(1e-6, 3e-6, 2e-6) === 3e-6 && g8.floorOf(1e-6, null, 2e-6) === 2e-6);
  check('VOID at or below ten times the floor, non-void above', g8.isVoid(1.25, 0.125) && !g8.isVoid(1.2500001, 0.125) && g8.isVoid(0, 0) && !g8.isVoid(1e-30, 0));
  check('condition (ii): every non-void plant has d(plant, kernel) > t3',
    g8.conditionII([{ void: false, d_kernel: 2 }, { void: true, d_kernel: 0 }], 1) && !g8.conditionII([{ void: false, d_kernel: 1 }], 1));
  check('condition (i): one non-void (a) and one non-void (b)',
    g8.conditionI([{ plant: 'a', void: false }, { plant: 'b', void: false }]) && !g8.conditionI([{ plant: 'a', void: false }, { plant: 'b', void: true }]));
}

// 12. One entry: the replacement of a VOID plant up to 8 times, the green condition, the ladder, a refusal.
// The stand-in plant run: a plant's logits are TRUE's plus `lift` at index 0 of T2's step 0.
{
  const K = { T2: logits(2, base), T5: logits(2, base) };
  const tr = { T2: withAt(K.T2, 9, base(9) + 1 / 1024), T5: K.T5 };
  const tr2 = { T2: withAt(K.T2, 9, base(9) + 1 / 512), T5: K.T5 };
  const other = { T2: withAt(K.T2, 9, base(9) + 3 / 1024), T5: K.T5 };
  const run = (l) => ({ logits: l });
  const lifted = (lift) => ({ T2: withAt(tr.T2, 0, base(0) + lift), T5: tr.T5 });
  // t1 = d(tr, tr2) = 1/1024, t3 = d(tr, K) = 1/1024, t2 = d(tr, other) = 1/512: floor 1/512, VOID at or below 10/512.
  const entryOf = async (plantLift, opts = {}) => {
    const asked = [];
    const r = await g8.evaluateEntry({ arm: 'ORT', core: 'S32', graph: 'batch', seqs: SEQ2, kernel: K,
      trueRuns: { ok: true, runs: [run(tr), run(tr2)] }, other1: run(other), hasOther: true,
      plantRun: async (spec) => { asked.push(spec); const lift = plantLift(spec); return lift == null ? { ok: false, stage: 'load', message: 'refused', file_sha256: 'f'.repeat(64) } : { ok: true, logits: lifted(lift), file_sha256: 'e'.repeat(64) }; },
      kinds: ['a', 'b', 'c', 'd'], ladder: opts.ladder ?? false, mode: 'gate' });
    return { ...r, asked };
  };
  const big = 1;
  const small = 1 / 1024;
  const A = await entryOf((p) => (p.units != null ? (p.units >= 8 ? big : small) : p.kind === 'a' ? (p.unit >= 4 ? big : small) : p.kind === 'c' ? small : big), { ladder: true });
  const e = A.entry;
  check('entry: t1, t2 (batch against with-past), t3 and the floor', e.t1 === 1 / 1024 && e.t2 === 1 / 512 && e.t3 === 1 / 1024 && e.floor === 1 / 512,
    JSON.stringify([e.t1, e.t2, e.t3, e.floor]));
  const pa = e.plants.filter((p) => p.plant === 'a');
  check('plant (a): VOID at units 0 to 3, replaced, non-void at unit 4, no try after it',
    pa.length === 5 && pa.map((p) => p.unit).join() === '0,1,2,3,4' && pa.slice(0, 4).every((p) => p.void) && !pa[4].void);
  check('plant (b) non-void at unit 0; (c) VOID; (d) non-void; one try each', e.plants.filter((p) => p.plant === 'b').length === 1
    && !e.plants.find((p) => p.plant === 'b').void && e.plants.find((p) => p.plant === 'c').void && !e.plants.find((p) => p.plant === 'd').void
    && e.plants.find((p) => p.plant === 'c').unit === null);
  check('the entry is green: (i) and (ii) hold', e.green === true && A.rows.find((r) => r.id.endsWith('(i)')).ok && A.rows.find((r) => r.id.endsWith('(ii)')).ok);
  check('a plant record holds plant, unit, d_true, d_kernel, void, file_sha256', Object.keys(pa[4]).join() === 'plant,unit,d_true,d_kernel,void,file_sha256'
    && pa[4].d_true === Math.fround(base(0) + big) - base(0) && pa[4].file_sha256 === 'e'.repeat(64));
  check('the ladder: units 2^k for k 1 .. 8, smallest non-void rung k 3, printed beside',
    e.ladder.map((r) => r.units).join() === '2,4,8,16,32,64,128,256' && e.ladder_smallest === 3
    && A.notes.some((n) => n === 'G8 beside: ORT S32 batch ladder: smallest non-void rung k 3'));
  const B = await entryOf((p) => (p.kind === 'a' ? small : big));
  const pb = B.entry.plants.filter((p) => p.plant === 'a');
  check('plant (a) VOID in all nine tries (units 0 .. 8): red by (i), and no tenth try', pb.length === 9 && pb.every((p) => p.void)
    && !B.asked.some((s) => s.kind === 'a' && s.unit === 9) && B.entry.green === false && !B.rows.find((r) => r.id.endsWith('(i)')).ok);
  const C = await entryOf((p) => (p.kind === 'b' ? (p.unit === 8 ? big : small) : big));
  check('plant (b) non-void at the ninth try (unit 8): green', C.entry.green === true && C.entry.plants.filter((p) => p.plant === 'b').length === 9);
  const Dn = await entryOf((p) => (p.kind === 'a' && p.unit === 0 ? null : big));
  const pd = Dn.entry.plants.filter((p) => p.plant === 'a');
  check('a plant file the runtime refuses is VOID and replaced by the next unit; the refusal listed',
    pd.length === 2 && pd[0].void && pd[0].refused === 'load' && !pd[1].void && Dn.entry.green && Dn.refusals.length === 1);
  const R = await g8.evaluateEntry({ arm: 'ORT', core: 'S32', graph: 'batch', seqs: SEQ2, kernel: K,
    trueRuns: { ok: false, stage: 'load', message: 'zero-length past' }, hasOther: true, kinds: ['a', 'b'], mode: 'gate' });
  check('a graph the runtime refuses: the entry red, no plant run, the refusal listed (README 14 item 12)',
    R.entry.green === false && R.entry.plants.length === 0 && R.rows.length === 1 && !R.rows[0].ok && R.refusals[0].stage === 'load');
  const T2u = await g8.evaluateEntry({ arm: 'ORT', core: 'S32', graph: 'past', seqs: SEQ2, kernel: K,
    trueRuns: { ok: true, runs: [run(tr), run(tr)] }, other1: null, hasOther: true, plantRun: async () => ({ ok: true, logits: lifted(big) }),
    kinds: ['a', 'b'], mode: 'gate' });
  check('the other graph refused: t2 not read, its row red', T2u.entry.t2 === null && T2u.rows.some((r) => r.id.endsWith(' t2') && !r.ok) && !T2u.rows.every((r) => r.ok));
  check('unread cells of a red entry: ORT S32 batch, ORT S32Z batch, ORT S32 past, KS S32Z window',
    g8.cellsOf('ORT', 'S32', 'batch').join() === 'ORT/score/S32' && g8.cellsOf('ORT', 'S32Z', 'batch').join() === 'COLDSTART/ORT'
    && g8.cellsOf('ORT', 'S32', 'past').join() === 'ORT/step/S32' && g8.cellsOf('KS', 'S32Z', 'window').join() === 'KS/S32Z,COLDSTART/KS');
  const Dv = await g8.evaluateEntry({ arm: 'K-S/C', core: 'S32', graph: 'batch', seqs: ['T1', 'T3'], kernel: { T1: K.T2, T3: K.T5 },
    trueRuns: { ok: true, runs: [run({ T1: K.T2, T3: K.T5 }), run({ T1: K.T2, T3: K.T5 })] }, other1: run({ T1: K.T2, T3: K.T5 }), hasOther: true, mode: 'dev' });
  check('development form: every distance zero, every row green, no plant run', Dv.entry.green && Dv.rows.every((r) => r.ok) && Dv.entry.plants.length === 0
    && Dv.entry.t1 === 0 && Dv.entry.t2 === 0 && Dv.entry.t3 === 0 && Dv.entry.floor === 0);
  const Dz = await g8.evaluateEntry({ arm: 'K-S/C', core: 'S32', graph: 'batch', seqs: ['T1', 'T3'], kernel: { T1: tr.T2, T3: K.T5 },
    trueRuns: { ok: true, runs: [run({ T1: K.T2, T3: K.T5 }), run({ T1: K.T2, T3: K.T5 })] }, other1: null, hasOther: false, mode: 'dev' });
  check('development form: a distance not zero is a red row', !Dz.entry.green && Dz.rows.some((r) => r.id.endsWith(' t3') && !r.ok));
}

// 13. The hour bound and the run count G8 plans at most (README 7.8).
{
  const per = (kinds) => 2 + 2 * 9 + (kinds - 2) + 8;
  const ortBatch = 2 * (6 * per(4) + per(3)) + 2 + 2 * (2 + 18 + 1);
  const ortPast = 2 * (6 * per(4) + per(3)) + 2 * (2 + 18 + 1);
  const ksWin = 2 * 4 * per(3) + 2 + 2 * (2 + 18 + 1);
  const rtBatch = ortBatch + 2;
  const plan1 = g8.planOf('F1');
  check('maxRuns: ORT batch, ORT past, KS window, RT batch (TRUE twice, nine tries of (a) and (b), (c), (d), the ladder, one-byte, P8, unoptimised)',
    g8.maxRuns({ arm: 'ORT', graph: 'batch', cores: plan1[0].cores }) === ortBatch
    && g8.maxRuns({ arm: 'ORT', graph: 'past', cores: plan1[0].cores }) === ortPast
    && g8.maxRuns({ arm: 'KS', graph: 'window', cores: plan1[1].cores }) === ksWin
    && g8.maxRuns({ arm: 'RT', graph: 'batch', cores: g8.planOf('F2')[0].cores }) === rtBatch,
    [ortBatch, ortPast, ksWin].join());
  const firsts = [{ arm: 'ORT', graph: 'batch', what: 'ORT S16 batch', seconds: 0.5 }, { arm: 'ORT', graph: 'past', what: 'ORT S16 past', seconds: 0.25 },
    { arm: 'KS', graph: 'window', what: 'KS S16Z window', seconds: 0.125 }];
  const est = g8.hourEstimate(firsts, plan1);
  check('hour estimate: the first runs times the run counts', est === 0.5 * ortBatch + 0.25 * ortPast + 0.125 * ksWin);
  const h1 = g8.hourReport({ part: 'F1', firstRuns: firsts, estimate: est });
  check('F1 prints ORT\'s first runs and the bound\'s verdict with no estimate; KS\'s first run and the estimate only sealed',
    h1.printed.join('|') === 'first run: ORT S16 batch 0.5 s|first run: ORT S16 past 0.25 s|hour bound: part F1: within the bound'
    && h1.record.hour.estimate_s === null && h1.sealed.estimate_s === est && h1.sealed.first_run.length === 1 && h1.sealed.first_run[0].what === 'KS S16Z window'
    && !JSON.stringify(h1.record).includes('KS') && !h1.stopped);
  const h2 = g8.hourReport({ part: 'F2', firstRuns: [{ arm: 'RT', graph: 'batch', what: 'RT S16 batch', seconds: 2 }], estimate: 4000 });
  check('F2 prints its estimate; past 3,600 s the part stops', h2.printed.at(-1) === 'hour bound: part F2 estimate 4000 s: stopped by the hour bound'
    && h2.stopped && h2.sealed === null && h2.record.hour.estimate_s === 4000);
}

// 14. G8's flow on a stand-in runner with lib/gate.mjs: entries, tie.json and onebyte.json in both places, read back by
// lib/tie.mjs; P8's sectors first, convicted and not convicted. Under $S/dev/g8/arith.
{
  const ARITH = join(G8DEV, 'arith');
  rmG8(ARITH, { recursive: true, force: true });
  const flow = async (tag, p8Lift) => {
    const runDir = join(ARITH, tag, 'run');
    const out = join(ARITH, tag, 'rec');
    const K = (core) => ({ T2: logits(2, (i) => base(i) + core.length), T5: logits(2, (i) => base(i) - core.length) });
    const put = (arm, core, graph, name, bytes) => {
      const f = graph == null ? join(runDir, 'g8', arm, core, `${name}.logits`) : join(runDir, 'g8', arm, core, graph, `${name}.logits`);
      mkdirSync(dirname(f), { recursive: true });
      writeFileSync(f, bytes);
      return f;
    };
    const runOf = (arm, core, graph, tag2, l) => {
      const r = { logits: l, sha256: {}, steps: {}, files: {} };
      for (const s of SEQ2) { r.files[s] = put(arm, core, graph, `${s}.${tag2}`, l[s]); r.sha256[s] = sha(l[s]); r.steps[s] = l[s].byteLength / 1024; }
      return r;
    };
    const lift = (l, v) => ({ T2: withAt(l.T2, 0, new DataView(l.T2.buffer).getFloat32(0, true) + v), T5: l.T5 });
    const runner = {
      trueRuns: async ({ arm, core, graph, firsts }) => {
        const k = K(core);
        // ORT S32 batch runs twice to a distance 2^-10; every other TRUE twice to the same bits.
        const two = arm === 'ORT' && core === 'S32' && graph === 'batch' ? lift(k, 1 / 1024) : k;
        const fs = [];
        for (let j = 1; j <= firsts; j++) {
          const b = withAt(k.T2.slice(0, 1024), 1, arm === 'KS' && j === 2 ? 3 : 2);
          fs.push({ bytes: b, sha256: sha(b), file: put(arm, core, null, `onebyte.${j}`, b) });
        }
        return { ok: true, runs: [runOf(arm, core, graph, 'true1', k), runOf(arm, core, graph, 'true2', two)], firsts: fs };
      },
      plantRun: async ({ core, plant }) => ({ ok: true, logits: lift(K(core), plant.kind === 'c' ? 1 / 2048 : 1), file_sha256: 'a'.repeat(64) }),
      p8True: async ({ arm, core, graph }) => ({ ok: true, runs: [runOf(arm, core, graph, 'p8.true1', lift(K(core), p8Lift)), runOf(arm, core, graph, 'p8.true2', lift(K(core), p8Lift))] }),
    };
    const plan = [{ arm: 'ORT', cores: ['S32', 'S32Z'], graphs: ['batch', 'past'] }, { arm: 'KS', cores: ['S32Z'], graphs: ['window'] }];
    const p8 = [g8.p8GraphSector('ORT', 32, 192, 0), { label: 'P8 KS', arm: 'KS', core: 'S32Z', kind: 'c', sector: { what: 'entries differing between wpe rows 0 and 1', count: 189 } }];
    const g = gate({ name: 'G8', session: 1, part: 'F1', out, sealed: true, runDir, errorFile: join(runDir, 'sealed', 'errors', 'g8.F1.a1.txt'), exit: false });
    const h = await held(async () => {
      const res = await g8.g8Flow({ g, part: 'F1', runDir, out, plan, seqs: SEQ2, kernelOf: async (c) => K(c), runner, mode: 'gate', p8 });
      return { res, code: g.finish() };
    });
    return { ...h.value, lines: h.lines, runDir, out, rec: JSON.parse(readFileSync(paths.gateFile(out, 'G8', 'F1'), 'utf8')) };
  };
  const A = await flow('convict', 4);
  check('P8\'s sectors are printed first: S32\'s s and s2 entries less those exactly 0, then wpe rows 0 and 1',
    A.lines[0] === `G8 plant P8 ORT sector: s and s2 entries of S32 read as zero by plant (d), of ${6 * 2 * 32 * 192}, less 0 exactly 0 (onnx_gen.mjs --count): ${6 * 2 * 32 * 192}`
    && A.lines[1] === 'G8 plant P8 KS sector: entries differing between wpe rows 0 and 1: 189', A.lines.slice(0, 2).join(' | '));
  check('G8 green with P8 convicted (every graph with TRUE replaced is red), exit 0', A.code === 0 && A.rec.green === true
    && A.rec.plants.length === 2 && A.rec.plants.every((p) => p.convicted === true && p.entries.every((x) => x.green === false)), A.lines.filter((l) => /RED/.test(l)).join(' | '));
  const ents = A.rec.entries;
  check('entries: one per (arm, core, graph), keys arm, core, graph, green, t1, t2, t3, floor, plants (and the ladder beside)',
    ents.length === 5 && ents.map((x) => `${x.arm} ${x.core} ${x.graph}`).join() === 'ORT S32 batch,ORT S32 past,ORT S32Z batch,ORT S32Z past,KS S32Z window'
    && ents.every((x) => ['arm', 'core', 'graph', 'green', 't1', 't2', 't3', 'floor', 'plants'].every((k) => k in x) && x.ladder.length === 8));
  check('entries: plants (d) on the gated core only, none for KS or S32Z', ents[0].plants.some((p) => p.plant === 'd') && !ents[2].plants.some((p) => p.plant === 'd')
    && !ents[4].plants.some((p) => p.plant === 'd') && ents[4].t2 === null);
  const T = (where, arm, core, graph) => JSON.parse(readFileSync(join(where, 'g8', arm, core, graph, 'tie.json'), 'utf8'));
  const tRun = T(A.runDir, 'ORT', 'S32', 'batch');
  const tRec = T(paths.record(A.out), 'ORT', 'S32', 'batch');
  check('tie.json under $RUN/g8: T2 and T5 with sha256, steps, t1 and the TRUE file', SEQ2.every((s) => /^[0-9a-f]{64}$/.test(tRun[s].sha256) && tRun[s].steps === 2
    && tRun[s].t1 === 1 / 1024 && tRun[s].file.startsWith('$S/dev/g8/arith/convict/run/g8/ORT/S32/batch/')));
  check('tie.json under $R/g8: the same digests, steps and t1, no file', SEQ2.every((s) => tRec[s].sha256 === tRun[s].sha256 && tRec[s].steps === 2
    && tRec[s].t1 === tRun[s].t1 && !('file' in tRec[s])));
  const exD = await tie.expected({ session: 1, core: 'S32', seq: 'T2', arm: 'ORT', regime: 'score', runDir: A.runDir });
  const exB = await tie.expected({ session: 1, core: 'S32', seq: 'T5', arm: 'ORT', regime: 'step', runDir: A.runDir });
  const exK = await tie.expected({ session: 1, core: 'S32Z', seq: 'T2', arm: 'KS', regime: 'window', runDir: A.runDir });
  check('lib/tie.mjs reads them: TRUE-distance with t1 and the file for ORT S32 batch, TRUE-bits elsewhere',
    exD.kind === 'TRUE-distance' && exD.t1 === 1 / 1024 && existsSync(exD.trueFile) && sha(readFileSync(exD.trueFile)) === tRun.T2.sha256
    && exB.kind === 'TRUE-bits' && exB.steps === 2 && exK.kind === 'TRUE-bits');
  const ob = (where, arm) => JSON.parse(readFileSync(join(where, 'g8', arm, 'S32Z', 'onebyte.json'), 'utf8'));
  const oO = ob(A.runDir, 'ORT');
  const oK = ob(A.runDir, 'KS');
  const rK = ob(paths.record(A.out), 'KS');
  check('onebyte.json under $RUN/g8: sha256_run1, sha256_run2, distance, logits1', oO.distance === 0 && oO.sha256_run1 === oO.sha256_run2
    && oK.distance === 1 && oK.sha256_run1 !== oK.sha256_run2 && oK.logits1.endsWith('/g8/KS/S32Z/onebyte.1.logits'));
  check('onebyte.json under $R/g8: digests and distance, no logits', rK.sha256_run1 === oK.sha256_run1 && rK.distance === 1 && !('logits1' in rK));
  const cO = await tie.cold({ session: 1, arm: 'ORT', runDir: A.runDir });
  const cK = await tie.cold({ session: 1, arm: 'KS', runDir: A.runDir });
  check('lib/tie.mjs cold reads them: ORT by its digest, KS by its logits file and distance', cO.kind === 'TRUE-onebyte' && cO.trueFile === null
    && cK.trueFile != null && cK.t1 === 1 && sha(readFileSync(cK.trueFile)) === oK.sha256_run1);
  check('the one-byte row printed with its distance and both digests', A.lines.some((l) => l.startsWith('G8 row: KS S32Z window one byte 0x41 (T = 1) twice: distance 1.00000000e+0 (3f800000)')));
  check('the EXP bound printed beside', A.lines.includes('G8 beside: the kernel\'s EXP polynomial, relative error at most 7.3e-9 a call'));
  const B = await flow('stays', 0);
  check('P8 not convicted when the core stays green with TRUE replaced: G8 red, exit 1', B.code === 1 && B.rec.green === false
    && B.lines.includes('G8 RED plant P8 ORT: not convicted') && B.lines.includes('G8 RED plant P8 KS: not convicted'));
}

// 15. main: the guard, the refusals, the sealed routing of F1's errors (README 8 "Errors", 12).
{
  const base15 = join(G8DEV, 'main');
  rmG8(base15, { recursive: true, force: true });
  const call = (o) => held(() => g8.main(o));
  const staked = await call({ session: 1, part: 'F1', attempt: 1, runDir: join(base15, 's', 'run'), out: join(base15, 's', 'rec') });
  const sj = JSON.parse(readFileSync(paths.gateFile(join(base15, 's', 'rec'), 'G8', 'F1'), 'utf8'));
  const sealedErr = join(base15, 's', 'run', 'sealed', 'errors', 'g8.F1.a1.txt');
  check('a staked F1 run while the guard is closed stops at the guard: exit 2, the text only under sealed/errors',
    staked.value === 2 && sj.error.name === 'Error' && sj.error.file === null && !('message' in sj.error)
    && staked.lines.includes('G8 error: Error: -') && /^Error: guard: engine ORT: a tolerance arm/.test(readFileSync(sealedErr, 'utf8')), staked.lines.join(' | '));
  const again = await call({ session: 1, part: 'F1', attempt: 1, runDir: join(base15, 's', 'run'), out: join(base15, 's', 'rec') });
  check('a second error of the same attempt goes to g8.F1.a1.1.txt', again.value === 2 && existsSync(sealedErr.replace(/\.txt$/, '.1.txt')));
  const f2 = await call({ session: 1, part: 'F2', attempt: 1, runDir: join(base15, 's2', 'run'), out: join(base15, 's2', 'rec') });
  const f2j = JSON.parse(readFileSync(paths.gateFile(join(base15, 's2', 'rec'), 'G8', 'F2'), 'utf8'));
  check('a staked F2 run while the guard is closed stops at the guard, its message in the record (F2 holds no sealed arm)',
    f2.value === 2 && /^guard: engine RT: a tolerance arm/.test(f2j.error.message) && !existsSync(join(base15, 's2', 'run', 'sealed')));
  const fro = await call({ dev: true, core: 'S32', firstRunOnly: true, runDir: join(base15, 'fro', 'run'), out: join(base15, 'fro', 'rec') });
  check('--first-run-only with --dev is refused (no time in the development form): exit 2', fro.value === 2);
  const z = await call({ dev: true, core: 'S32Z', part: 'F2', runDir: join(base15, 'z', 'run'), out: join(base15, 'z', 'rec') });
  const zj = JSON.parse(readFileSync(paths.gateFile(join(base15, 'z', 'rec'), 'G8', 'F2'), 'utf8'));
  check('--dev on a core outside the four pinned is refused: exit 2', z.value === 2 && /one of the four pinned cores/.test(zj.error.message));
  const miss = await call({ dev: true, core: 'S32', part: 'F1', data: join(base15, 'no-data'), runDir: join(base15, 'miss', 'run'), out: join(base15, 'miss', 'rec') });
  const mj = JSON.parse(readFileSync(paths.gateFile(join(base15, 'miss', 'rec'), 'G8', 'F1'), 'utf8'));
  check('an F1 error names its class and file (rel) outside sealed/, its text inside', miss.value === 2 && mj.error.file === '$S/dev/g8/main/no-data/seq/T1.seq'
    && miss.lines.includes('G8 error: Error: $S/dev/g8/main/no-data/seq/T1.seq') && /ENOENT/.test(readFileSync(join(base15, 'miss', 'run', 'sealed', 'errors', 'g8.F1.a1.txt'), 'utf8')));
  let pe = '';
  try { g8.parse(['--dev', '--bogus']); } catch (e) { pe = e.message; }
  const po = g8.parse(['--dev', '--core', 'S32', '--part', 'F2']);
  check('the command line: --dev --core S32 --part F2 parsed, an unknown flag refused', po.dev === true && po.core === 'S32' && po.part === 'F2' && /^usage/.test(pe));
}

// 16. The development page flow (README 12): gates/g8.mjs --dev --core S32, parts F1 and F2, on T1 and T3, the pin
// files as E, no plant. Every distance printed is zero. One browser at a time (run under flock $S/browser.lock).
for (const part of ['F1', 'F2']) {
  const dir = join(G8DEV, part);
  rmG8(dir, { recursive: true, force: true });
  const runDir = join(dir, 'run');
  const out = join(dir, 'rec');
  const h = await held(() => g8.main({ dev: true, core: 'S32', part, data: join(S, 'dev', 'a1', 'data'), runDir, out }));
  const gf = paths.gateFile(out, 'G8', part);
  const rec = existsSync(gf) ? JSON.parse(readFileSync(gf, 'utf8')) : null;
  check(`${part} --dev --core S32: exit 0, G8 green, no fault`, h.value === 0 && rec?.green === true && rec.faults.length === 0,
    rec?.error ? JSON.stringify(rec.error) : h.lines.filter((l) => /RED|fault|error/.test(l)).join(' | '));
  if (rec == null) continue;
  const ents = rec.entries ?? [];
  check(`${part}: one entry for each graph (batch, past) of K-S/C on S32`, ents.map((e) => `${e.arm} ${e.core} ${e.graph}`).join() === 'K-S/C S32 batch,K-S/C S32 past');
  for (const e of ents) {
    for (const q of ['t1', 't2', 't3', 'floor']) seen('gates/g8.mjs --dev', `G8 ${q} (K-S/C in the tolerance arm's place)`, `${part} K-S/C S32 ${e.graph} T1,T3`, e[q], `$S/dev/g8/${part}/rec/gates/g8.${part}.out`);
  }
  check(`${part}: every distance printed is zero (t1, t2, t3, floor of both graphs; the one-byte distance)`,
    ents.every((e) => e.t1 === 0 && e.t2 === 0 && e.t3 === 0 && e.floor === 0 && e.plants.length === 0 && e.green)
    && rec.rows.every((r) => r.ok) && rec.rows.filter((r) => / (t1|t2|t3|floor) = /.test(r.what)).every((r) => / = 0 \(00000000\)| = max\(t1, t2, t3\) = 0 \(00000000\)/.test(r.what))
    && rec.rows.filter((r) => / (t1|t2|t3|floor) = /.test(r.what)).length === 8);
  const pin = (s) => readFileSync(join(S, 'dev', 'pins', 'S32', `${s}.logits`));
  const tR = (g) => JSON.parse(readFileSync(join(runDir, 'g8', 'K-S_C', 'S32', g, 'tie.json'), 'utf8'));
  const tC = (g) => JSON.parse(readFileSync(join(out, 'g8', 'K-S_C', 'S32', g, 'tie.json'), 'utf8'));
  check(`${part}: tie.json in both places; the TRUE files equal the pins by sha256; t1 0`,
    ['batch', 'past'].every((g) => ['T1', 'T3'].every((s) => tR(g)[s].sha256 === sha(pin(s)) && tR(g)[s].steps === 256 && tR(g)[s].t1 === 0
      && sha(readFileSync(join(S, tR(g)[s].file.slice(3)))) === sha(pin(s)) && tC(g)[s].sha256 === sha(pin(s)) && !('file' in tC(g)[s]))));
  const obR = JSON.parse(readFileSync(join(runDir, 'g8', 'K-S_C', 'S32', 'onebyte.json'), 'utf8'));
  const obC = JSON.parse(readFileSync(join(out, 'g8', 'K-S_C', 'S32', 'onebyte.json'), 'utf8'));
  const pin0 = sha(pin('T2').subarray(0, 1024));
  seen('gates/g8.mjs --dev', 'G8 one-byte twice-run distance (K-S/C in the tolerance arm\'s place)', `${part} K-S/C S32 0x41`, obR.distance, `$S/dev/g8/${part}/rec/gates/g8.${part}.out`);
  check(`${part}: onebyte.json in both places; byte 0x41 twice, both equal to the pin's first step on T2, distance 0`,
    obR.sha256_run1 === pin0 && obR.sha256_run2 === pin0 && obR.distance === 0 && obR.steps === 1 && typeof obR.logits1 === 'string'
    && obC.sha256_run1 === pin0 && obC.distance === 0 && !('logits1' in obC));
  const logDir = part === 'F1' ? join(runDir, 'sealed', 'page') : join(runDir, 'page');
  const other = part === 'F1' ? join(runDir, 'page') : join(runDir, 'sealed', 'page');
  const putlog = join(logDir, `${part}.a1.put.jsonl`);
  check(`${part}: the page logs under ${part === 'F1' ? '$RUN/sealed/page/' : '$RUN/page/'} only`, existsSync(join(logDir, `${part}.a1.fetch.jsonl`)) && existsSync(putlog) && !existsSync(other));
  const pl = existsSync(putlog) ? readFileSync(putlog, 'utf8').trim().split('\n').map((l) => JSON.parse(l)) : [];
  check(`${part}: every PUT's page_sha256 equals its host_sha256 (2 graphs x 2 runs x 2 sequences + 2 one-byte runs)`,
    pl.length === 10 && pl.every((l) => l.page_sha256 === l.host_sha256), `${pl.length} lines`);
  const pr = JSON.parse(readFileSync(paths.partFile(out, part, 1, 'program'), 'utf8'));
  check(`${part}: the part record (README 7.5): no time taken, warmup_medians null, regime with the placement`,
    pr.part === part && pr.program === 'gates/g8.mjs' && pr.status === 'complete' && pr.first_run === null && pr.hour.estimate_s === null
    && pr.warmup_medians === null && pr.regime.server_cpus === '0,1' && pr.regime.placement.length > 0 && pr.regime.placement.every((r) => !('pid' in r) && !('start' in r))
    && pr.runs.length === 10 && pr.runs.every((r) => r.ok) && pr.arms.length === 2);
  const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((x) => (x.isDirectory() ? walk(join(d, x.name)) : [join(d, x.name)]));
  check(`${part}: no clock under $R (no t_ms, no seconds)`, walk(out).every((f) => !/t_ms|"seconds"/.test(readFileSync(f, 'utf8'))));
  check(`${part}: no browser profile left`, !existsSync(join(runDir, 'profiles', `g8.${part}.a1`)));
}

console.log(`c2: ${nOk} ok, ${nFail} FAIL`);
process.exitCode = nFail === 0 ? 0 : 1;
