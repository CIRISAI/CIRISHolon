// The tier D1 gates (SPEC_D1.md section 11, FROZEN 2026-12-04). usage:
//   node gated1.mjs [--wasm path/to/kernel.wasm] [--pins path/to/pinsd1.json] [--json] [--only DD1,DD4,...] [--no-dd10] [--run SECTIONS] [--scripts NAMES]
// Prints one line per check: `<leaf> ok|FAIL|OWED <what> (<measured value> ; bar <bar>)`. Leaves:
//   DD1 DD2 DD2b DD3 DD4 DD5 DD6 DD7 DD8 DD9 DD10 DD11 DB1 DB2
// A leaf is green (every check under it ok), red (a check failed: a FINDING, never papered over) or OWED (it needs something the pins
// or another harness do not yet supply; the line says `OWED: needs <what>`). Exit 0 iff every leaf is green; exit 1 if any is red;
// exit 2 if none is red but some are OWED. --json prints one object leaf -> true | false | "OWED" after the lines.
// SELF-CONTAINED (it does not run, import or edit any other gate; this worktree's memory line is 900 pages, SPEC_D1 section 1).
// The module is instantiated with a shim built from its OWN import list (so a plant that adds an import still runs the other leaves);
// every script runs on a fresh instance. Every comparison is on bits (f64 and f32 as hex, hashes as FNV-1a 64 of the bytes).
// All access to the pins' fields is in the `pinView` block (shape: PINSD1_SHAPE.md; the pin writer pind1.rs is the authority).
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const opt = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; };
const flag = (n) => argv.includes(n);
const JSON_OUT = flag('--json'), NO_DD10 = flag('--no-dd10');
const ONLY = opt('--only') ? new Set(opt('--only').split(',')) : null;      // print only these leaves (everything still runs)
// --run A,B,..: run only these sections (DD10 DD1 DD2 DD2b DD7x DD8 DD9 SCRIPTS; the plant runner uses it to reach the leaves a plant names);
// --scripts a,b,..: of the pinned scripts, run only these (straight fast cold dt rate weights owed caps). Without --run everything runs.
const RUN = opt('--run') ? new Set(opt('--run').split(',').filter(Boolean)) : null;
const on = (s) => !RUN || RUN.has(s);
const SCRIPTS = opt('--scripts') ? new Set(opt('--scripts').split(',')) : null;
const wasmPath = resolve(opt('--wasm') ?? join(here, 'kernel.wasm'));
const pinsPath = resolve(opt('--pins') ?? join(here, 'pinsd1.json'));

// ---- the numbers of the spec (section 1) and of the ABI (DRAW_ABI sections 1, 4) -------------------------------------------------
const REC = 52, ROWB = 24, DRAWBUF = 0x1F10000, DRAWBUF_BYTES = 0x340000, ABI_END = 0x2260000;
const PAGES = 900, MEM_BYTES = PAGES * 65536;
const D1HEAD = 0x25B0000, CELLS_A = 0x25C0000, CELLS_B = 0x2DC0000, SOLID = 0x3800000, SHELL = 0x3830000;
const CENTRE = 0x29D0400, CLOUD_SLOTS = 1400, TAIL_RECS = 232, TILE_SOLID = 0x52000100n, TILE_SHELL = 0x52000101n;
const OFF = { t: 0x00, cycle: 0x08, cur: 0x0C, built: 0x10, started: 0x14, owed: 0x18, rate: 0x20, idle: 0x28, run: 0x30, curblk: 0x38, ncloud_cur: 0x3C, ncloud_prev: 0x40,
  nsites: 0x44, peak: 0x48, cull: 0x50, sy: 0x58, cy: 0x60, nsolid: 0x68, nshell: 0x6C, refusals: 0x70, prev_valid: 0x74 };
const LEAVES = ['DD1', 'DD2', 'DD2b', 'DD3', 'DD4', 'DD5', 'DD6', 'DD7', 'DD8', 'DD9', 'DD10', 'DD11', 'DB1', 'DB2'];

// ---- bits ------------------------------------------------------------------------------------------------------------------------
const FNV_OFF = 0xcbf29ce484222325n;
const bb = new BigUint64Array(1), ff = new Float64Array(bb.buffer), b32 = new Uint32Array(1), f32a = new Float32Array(b32.buffer);
const f64OfBits = (s) => { bb[0] = BigInt(s); return ff[0]; };
const bitsOf64 = (x) => { ff[0] = x; return bb[0]; };
const hx = (v) => '0x' + BigInt.asUintN(64, BigInt(v)).toString(16).padStart(16, '0');
const hx32 = (v) => '0x' + (Number(v) >>> 0).toString(16).padStart(8, '0');
const eq64 = (a, b) => BigInt.asUintN(64, BigInt(a)) === BigInt.asUintN(64, BigInt(b));
const fnvBytes = (h, u8) => {                     // FNV-1a 64 on two 32-bit limbs (exact in doubles): h*(2^40 + 0x1b3) = h*0x1b3 + (h << 40)
  let hi = Number(h >> 32n), lo = Number(h & 0xffffffffn);
  for (let i = 0; i < u8.length; i++) {
    lo = (lo ^ u8[i]) >>> 0;
    const a = lo * 0x1b3, c = Math.floor(a / 4294967296), nlo = a - c * 4294967296;
    hi = (hi * 0x1b3 + c + ((lo << 8) >>> 0)) % 4294967296; lo = nlo;
  }
  return (BigInt(hi) << 32n) | BigInt(lo);
};
const fnv = (u8) => fnvBytes(FNV_OFF, u8);
const sameBytes = (a, b) => a.length === b.length && Buffer.compare(Buffer.from(a.buffer, a.byteOffset, a.length), Buffer.from(b.buffer, b.byteOffset, b.length)) === 0;

// ---- reporting -------------------------------------------------------------------------------------------------------------------
const state = new Map();               // leaf -> 'ok' | 'FAIL' | 'OWED' (FAIL wins over OWED wins over ok)
const ran = new Set();
const rank = { ok: 0, OWED: 1, FAIL: 2 };
function rep(id, verdict, what) {      // verdict: true | false | 'OWED'
  const v = verdict === true ? 'ok' : verdict === false ? 'FAIL' : 'OWED';
  ran.add(id);
  if (rank[v] >= rank[state.get(id) ?? 'ok']) state.set(id, v);
  if (ONLY && !ONLY.has(id)) return;
  console.log(`${id} ${v} ${what}`);
}
const owed = (id, needs, part = false) => {      // part: a sub-check of a leaf whose own comparisons are complete; printed, not demoting
  if (part) { ran.add(id); if (!ONLY || ONLY.has(id)) console.log(`${id} OWED(part) OWED: needs ${needs}`); } else rep(id, 'OWED', `OWED: needs ${needs}`);
};
const trapMsg = (e) => `trap or error: ${e && e.message ? e.message : e} at ${e && e.stack ? (e.stack.split('\n')[1] || '').trim() : ''}`;
const first = (arr, n = 3) => arr.slice(0, n).join(' | ') + (arr.length > n ? ` | ... (${arr.length} in all)` : '');

// ---- pins: ALL field access is in this block ------------------------------------------------------------------------------------
const req = (o, path, ctx) => {
  let v = o;
  for (const k of path.split('.')) { if (v === undefined || v === null || !(k in Object(v))) throw new Error(`pins: ${ctx}: missing property '${path}' (undefined at '${k}')`); v = v[k]; }
  return v;
};
let PV = null, pinsErr = null;
try {
  const p = JSON.parse(readFileSync(pinsPath, 'utf8'));
  const K = req(p, 'constants', 'pins'), trig = req(p, 'trig', 'pins'), braid = req(p, 'braid', 'pins');
  const timeline = req(p, 'timeline', 'pins');
  if (timeline.length !== 16) throw new Error(`pins: timeline has ${timeline.length} frames, want 16`);
  const names = ['straight', 'fast', 'cold', 'dt', 'rate', 'weights', 'owed', 'caps'];
  const scripts = req(p, 'scripts', 'pins');
  for (const n of names) if (!scripts.some((s) => s.name === n)) throw new Error(`pins: script '${n}' missing`);
  for (const s of scripts) for (const [i, st] of req(s, 'steps', `script ${s.name}`).entries()) for (const f of ['op', 'arg', 'ret', 'cap', 'hdr', 'cells_fnv', 'cur_fnv', 'prev_fnv', 'build']) req(st, f, `${s.name} step ${i}`);
  PV = { K, trig, braid, timeline, scripts, plain: req(p, 'plain', 'pins'), coverage: req(p, 'coverage', 'pins') };
} catch (e) { pinsErr = e.message; }

// ---- instantiate (shim from the module's own imports) ----------------------------------------------------------------------------
const bytes = readFileSync(wasmPath);
let module = null, modErr = null;
try { module = new WebAssembly.Module(bytes); } catch (e) { modErr = e.message; }
function shim(mod) {
  const io = {};
  for (const im of WebAssembly.Module.imports(mod)) {
    io[im.module] ??= {};
    if (im.kind === 'function') io[im.module][im.name] = () => 0;
    else if (im.kind === 'memory') io[im.module][im.name] = new WebAssembly.Memory({ initial: PAGES, maximum: PAGES });
    else if (im.kind === 'global') io[im.module][im.name] = 0;
    else if (im.kind === 'table') io[im.module][im.name] = new WebAssembly.Table({ initial: 1, element: 'anyfunc' });
  }
  return io;
}
async function fresh() {
  const inst = await WebAssembly.instantiate(module, shim(module));
  const X = inst.exports, mem = X.memory;
  return { X, mem, dv: new DataView(mem.buffer), u8: new Uint8Array(mem.buffer) };
}
const REQ = ['memory', 'draw_ptr', 'draw_tab', 'draw_count', 'draw_rows', 'draw_refusals', 'draw_dropped', 'draw_skipped', 'draw_zeroed', 'draw_digest', 'draw_set_cap', 'l1_sin', 'l1_cos',
  'd1_new', 'd1_set_rate', 'd1_walk_init', 'd1_step', 'd1_frame', 'd1_draw_build', 'd1_braid_pt', 'd1_t', 'd1_run', 'd1_owed', 'd1_idle', 'd1_rate', 'd1_started', 'd1_cull', 'd1_nsites', 'd1_peak',
  'd1_ncloud', 'd1_head_ptr', 'd1_cells_ptr', 'd1_solid_ptr', 'd1_shell_ptr', 'd1_sect_ptr', 'd1_cells_digest'];

// ---- readers of the kernel's state -------------------------------------------------------------------------------------------------
function readHdr(I) {                  // every pinned field of $D1HEAD, as the same representation the pins use
  const dv = I.dv, b = D1HEAD, g = (n) => OFF[n];
  return {
    t: Number(dv.getBigInt64(b + g('t'), true)), cycle: dv.getInt32(b + g('cycle'), true), cur: dv.getInt32(b + g('cur'), true), built: dv.getInt32(b + g('built'), true),
    started: dv.getInt32(b + g('started'), true), owed: hx(dv.getBigUint64(b + g('owed'), true)), rate: hx(dv.getBigUint64(b + g('rate'), true)), idle: hx(dv.getBigUint64(b + g('idle'), true)),
    run: Number(dv.getBigInt64(b + g('run'), true)), prev_valid: dv.getInt32(b + g('prev_valid'), true), refusals: dv.getInt32(b + g('refusals'), true),
    ncloud_cur: dv.getInt32(b + g('ncloud_cur'), true), ncloud_prev: dv.getInt32(b + g('ncloud_prev'), true), nsites: dv.getInt32(b + g('nsites'), true),
    peak: hx(dv.getBigUint64(b + g('peak'), true)), cull: hx(dv.getBigUint64(b + g('cull'), true)), sy: hx(dv.getBigUint64(b + g('sy'), true)), cy: hx(dv.getBigUint64(b + g('cy'), true)),
    nsolid: dv.getInt32(b + g('nsolid'), true), nshell: dv.getInt32(b + g('nshell'), true),
  };
}
const HDR_FIELDS = ['t', 'cycle', 'cur', 'built', 'started', 'owed', 'rate', 'idle', 'run', 'prev_valid', 'refusals', 'ncloud_cur', 'ncloud_prev', 'nsites', 'peak', 'cull', 'sy', 'cy', 'nsolid', 'nshell'];
const hdrDiff = (got, want) => {       // null in the pins = do not compare
  const out = [];
  for (const f of HDR_FIELDS) { const w = want[f]; if (w === null || w === undefined) continue; const g = got[f]; const gs = typeof g === 'number' ? g : String(g); const ws = typeof w === 'number' ? w : String(w).toLowerCase(); if (gs !== ws) out.push(`hdr.${f} kernel ${gs} pin ${ws}`); }
  return out;
};
const blockHash = (I, ptr, ncloud) => {  // [cloud slot 0 .. ncloud) ++ [slot 1400 .. 1632), 52 bytes each (PINSD1_SHAPE, timeline[].block_fnv)
  const a = I.u8.subarray(ptr, ptr + ncloud * REC), b = I.u8.subarray(ptr + CLOUD_SLOTS * REC, ptr + (CLOUD_SLOTS + TAIL_RECS) * REC);
  return fnvBytes(fnvBytes(FNV_OFF, a), b);
};
function readRows(I, n) {
  const tab = I.X.draw_tab(), rows = [];
  for (let i = 0; i < Math.min(n, 64); i++) {
    const o = tab + ROWB * i;
    rows.push({ tile: I.dv.getBigUint64(o, true), first: I.dv.getUint32(o + 8, true), count: I.dv.getUint32(o + 12, true), layer: I.dv.getUint8(o + 16), screen: I.dv.getUint8(o + 17),
      kind: I.dv.getUint8(o + 18), pinned: I.dv.getUint8(o + 19), coarse: I.dv.getUint8(o + 20), pad: [I.dv.getUint8(o + 21), I.dv.getUint8(o + 22), I.dv.getUint8(o + 23)] });
  }
  return rows;
}
function hostDigest(I) {               // R5, JS side: rows from the table, bytes from the buffer
  const n = I.X.draw_count(), rows = Math.min(I.X.draw_rows(), 64), tab = I.X.draw_tab();
  const sub = I.u8.subarray(DRAWBUF, DRAWBUF + Math.min(n, 65536) * REC), u = I.u8.subarray(tab, tab + ROWB * 64);
  let h = FNV_OFF;
  for (let i = 0; i < rows; i++) {
    const o = ROWB * i, fst = u[o + 8] | (u[o + 9] << 8) | (u[o + 10] << 16) | (u[o + 11] << 24), cnt = (u[o + 12] | (u[o + 13] << 8) | (u[o + 14] << 16) | (u[o + 15] << 24)) >>> 0;
    h = fnvBytes(h, u.subarray(o, o + 8)); h = fnvBytes(h, u.subarray(o + 18, o + 19)); h = fnvBytes(h, u.subarray(o + 12, o + 16)); h = fnvBytes(h, sub.subarray(fst * REC, fst * REC + cnt * REC));
  }
  return h;
}
// The R8 / R4 expectation, computed independently from the two native regions in the module's memory (DRAW_ABI R4, R8, R9; SPEC_D1 5.6):
// per tile in call order, records in source order; a kind outside 1..10 is skipped; a tagged record (tag u32 @44 != 0) is admitted iff taken < cap, an
// untagged one iff taken + T < cap, T being the tagged count of the WHOLE build, decremented after each tagged record's test; admitted records are
// partitioned by kind ascending (stable); a row per (tile, kind) with count > 0.
function expectDraw(I, nsolid, nshell, cap) {
  const tiles = [[SOLID, nsolid, TILE_SOLID], [SHELL, nshell, TILE_SHELL]];
  const kindOf = (p) => I.u8[p + 48], tagOf = (p) => I.dv.getUint32(p + 44, true);
  let T = 0, tagIds = [];
  for (const [base, n] of tiles) for (let i = 0; i < n; i++) { const p = base + i * REC, k = kindOf(p); if (k >= 1 && k <= 10 && tagOf(p) !== 0) { T++; tagIds.push(tagOf(p)); } }
  const T0 = T; let taken = 0, dropped = 0, skipped = 0;
  const rows = [], chunks = [], admittedTags = [];
  for (const [base, n, id] of tiles) {
    const byKind = Array.from({ length: 11 }, () => []);
    for (let i = 0; i < n; i++) {
      const p = base + i * REC, k = kindOf(p);
      if (k < 1 || k > 10) { skipped++; continue; }
      const tg = tagOf(p) !== 0;
      const ok = tg ? taken < cap : taken + T < cap;
      if (tg) T--;
      if (ok) { taken++; byKind[k].push(p); if (tg) admittedTags.push(tagOf(p)); } else dropped++;
    }
    for (let k = 1; k <= 10; k++) if (byKind[k].length) { rows.push({ tile: id, first: 0, count: byKind[k].length, kind: k }); for (const p of byKind[k]) chunks.push(p); }
  }
  let f = 0; for (const r of rows) { r.first = f; f += r.count; }
  const out = new Uint8Array(chunks.length * REC);
  chunks.forEach((p, i) => out.set(I.u8.subarray(p, p + REC), i * REC));
  return { rows, bytes: out, taken, dropped, skipped, T: T0, tagIds, admittedTags };
}

// ---- DG4b-style decoder (the DG6/DG4 regime checks of DD10), copied from gatedraw.mjs section 6a -----------------------------------
const ACCEPT = (o) => o <= 0x05 || (o >= 0x0B && o <= 0x10) || o === 0x1A || o === 0x1B || (o >= 0x20 && o <= 0x24) || (o >= 0x28 && o <= 0xBF);
function decode(u8) {
  const err = [], info = { funcs: 0, ops: 0, grow: 0 };
  const hexb = (n) => '0x' + n.toString(16).padStart(2, '0');
  if (u8.length < 8 || u8[0] !== 0 || u8[1] !== 0x61 || u8[2] !== 0x73 || u8[3] !== 0x6D) return { err: ['bad magic'], info };
  if (u8[4] !== 1 || u8[5] || u8[6] || u8[7]) return { err: ['bad version'], info };
  let p = 8;
  const u32 = () => { let r = 0, m = 1, k = 0; for (;;) { if (p >= u8.length) throw new Error('LEB past the end'); const b = u8[p++]; r += (b & 0x7F) * m; m *= 128; if (!(b & 0x80)) return r; if (++k >= 5) throw new Error('u32 LEB too long'); } };
  const sleb = (maxBytes) => { let k = 0; for (;;) { if (p >= u8.length) throw new Error('LEB past the end'); const b = u8[p++]; if (!(b & 0x80)) return; if (++k >= maxBytes) throw new Error('signed LEB too long'); } };
  while (p < u8.length) {
    const id = u8[p++]; const size = u32(); const start = p;
    if (start + size > u8.length) { err.push(`section ${id} runs past the end`); break; }
    if (id === 10) {
      const end = start + size; const nf = u32();
      for (let f = 0; f < nf; f++) {
        const bsize = u32(), bend = p + bsize; info.funcs++;
        if (bend > end) { err.push(`func ${f}: body past the code section`); break; }
        const e0 = err.length;
        try {
          const ng = u32();
          for (let g = 0; g < ng; g++) { u32(); const vt = u8[p++]; if (!(vt >= 0x7C && vt <= 0x7F)) err.push(`func ${f}: local type ${hexb(vt)}`); }
          while (p < bend) {
            const at = p; const o = u8[p++]; info.ops++;
            if (o === 0x40) { info.grow++; err.push(`func ${f} @${at}: opcode 0x40 (memory.grow)`); p++; continue; }
            if (!ACCEPT(o)) { err.push(`func ${f} @${at}: opcode ${hexb(o)} not accepted`); p = bend; break; }
            if (o === 0x02 || o === 0x03 || o === 0x04) { const b = u8[p]; if (b === 0x40 || (b >= 0x7C && b <= 0x7F)) p++; else sleb(5); }
            else if (o === 0x0C || o === 0x0D || o === 0x10 || (o >= 0x20 && o <= 0x24)) u32();
            else if (o === 0x0E) { const n = u32(); for (let i = 0; i <= n; i++) u32(); }
            else if (o >= 0x28 && o <= 0x3E) { u32(); u32(); }
            else if (o === 0x3F) { const m = u8[p++]; if (m !== 0) err.push(`func ${f} @${at}: memory.size memory index ${hexb(m)}`); }
            else if (o === 0x41) sleb(5);
            else if (o === 0x42) sleb(10);
            else if (o === 0x43) p += 4;
            else if (o === 0x44) p += 8;
          }
          if (p !== bend && err.length === e0) err.push(`func ${f}: body ends at ${p}, size says ${bend}`);
          p = bend;
        } catch (e) { err.push(`func ${f}: ${e.message}`); p = bend; }
      }
      p = end;
    }
    p = start + size;
  }
  if (info.funcs === 0) err.push('no functions found in a code section');
  return { err, info };
}

// ---- coverage observed while the scripts run (DD11) ------------------------------------------------------------------------------
const COV = { curParity: new Set(), active: new Set(), less: 0, equal: 0, greater: 0, maxRun: 0, prevAtZero: 0, nsitesOver: 0, ranksDistinct: 0, coldLate: null, weightsOut: 0, builds: 0 };

// =================================================================================================================================
// the scripts: each runs from a fresh instance; DD1, DD3, DD4, DD5, DD6, DD7 are checked at every step as the pins carry them
// =================================================================================================================================
const maxBad = 3;
async function runScript(sc) {
  const I = await fresh(), X = I.X; X.d1_new();                          // every script starts from d1_new() and a fresh draw buffer
  const name = sc.name;
  const tl = (t) => (sc.poke ? sc.poke.frames : PV.timeline)[t];
  const pre0 = [];
  if (sc.poke) {                                   // PINSD1_SHAPE 'poke': d1_walk_init(1), then the generated cells over the live buffer, digest checked
    X.d1_walk_init(1);
    const cp = X.d1_cells_ptr(), f = new Float64Array(I.mem.buffer, cp, 1048576);
    let st = BigInt(sc.poke.seed); const M = (1n << 64n) - 1n;
    for (let j = 0; j < 1048576; j++) { st = (st * 6364136223846793005n + 1442695040888963407n) & M; f[j] = (Number(st >> 11n) / 9007199254740992 - 0.5) * 2.0; }
    const dg = BigInt.asUintN(64, X.d1_cells_digest());
    if (dg !== BigInt(sc.poke.cells_fnv)) pre0.push(`poked cells digest ${hx(dg)} pin ${sc.poke.cells_fnv}`);
  }
  const acc = {}; const A = (l) => (acc[l] ??= { n: 0, bad: [], extra: '' });
  let lastKey = null, cellsFnvJS = null, blkCache = new Map();
  let prevHdr = null;
  if (pre0.length) A('DD1').bad.push(`${name}: ${pre0.join('; ')}`);
  for (let i = 0; i < sc.steps.length; i++) {
    const st = sc.steps[i], ctx = `${name} step ${i} (${st.op} ${typeof st.arg === 'string' ? st.arg : st.arg})`;
    const pre = readHdr(I);
    let ret = null, bret = null, capRet = null;
    const pre_idle = f64OfBits(pre.idle), pre_rate = f64OfBits(pre.rate), pre_started = pre.started;
    try {
      if (st.op === 'set_rate') { X.d1_set_rate(f64OfBits(st.arg)); ret = 0; }
      else if (st.op === 'frame') ret = X.d1_frame(f64OfBits(st.arg));
      else if (st.op === 'build') { ret = X.d1_draw_build(f64OfBits(st.arg)); bret = ret; }
      else if (st.op === 'cap') { capRet = X.draw_set_cap(Number(st.arg)); ret = capRet; bret = X.d1_draw_build(1.0); }
      else throw new Error(`unknown op ${st.op}`);
    } catch (e) { for (const l of ['DD7', 'DD4', 'DD5']) A(l).bad.push(`${ctx}: ${trapMsg(e)}`); break; }
    const h = readHdr(I);
    // ---- DD7: the clock and the header, bits ------------------------------------------------------------------------------------
    {
      const a = A('DD7'); a.n++;
      const d = hdrDiff(h, st.hdr);
      if (ret !== st.ret) d.push(`ret kernel ${ret} pin ${st.ret}`);
      const acc_ = [['d1_t', Number(X.d1_t()), h.t], ['d1_run', Number(X.d1_run()), h.run], ['d1_owed', hx(bitsOf64(X.d1_owed())), h.owed], ['d1_idle', hx(bitsOf64(X.d1_idle())), h.idle],
        ['d1_rate', hx(bitsOf64(X.d1_rate())), h.rate], ['d1_started', X.d1_started(), h.started]];
      for (const [n, g, w] of acc_) if (g !== w) d.push(`${n}() ${g} != header ${w}`);
      if (h.started) for (const [n, g, w] of [['d1_cull', hx(bitsOf64(X.d1_cull())), h.cull], ['d1_peak', hx(bitsOf64(X.d1_peak())), h.peak], ['d1_nsites', X.d1_nsites(), h.nsites], ['d1_ncloud', X.d1_ncloud(), h.ncloud_cur]]) if (g !== w) d.push(`${n}() ${g} != header ${w}`);
      const ow = f64OfBits('0x' + BigInt(h.owed).toString(16));
      if (!(ow < 1.0) || !(ow >= 0)) d.push(`owed ${h.owed} is not in [0, 1) after the call`);
      if (prevHdr && h.run > prevHdr.run && h.t !== 1 && st.op !== 'build') d.push(`restart: run ${prevHdr.run} -> ${h.run} but t = ${h.t}, want 1`);
      if (st.op === 'build' && ret >= 0 && pre_started === 0) {   // late = min(u64(idle * rate), 4) (3.3): t after ensure = 1 + late (run 0)
        const late = Math.min(Math.trunc(pre_idle * pre_rate), 4);
        if (h.run === 0 && h.t !== 1 + late) d.push(`late: idle ${pre_idle} rate ${pre_rate} -> late ${late}, t should be ${1 + late}, kernel ${h.t}`);
        if (name === 'cold' && COV.coldLate === null) COV.coldLate = late;
      }
      if (d.length) a.bad.push(`${ctx}: ${d.join('; ')}`);
      COV.curParity.add(h.cur); COV.maxRun = Math.max(COV.maxRun, h.run);
    }
    // ---- DD1: the carrier (cells digest) ----------------------------------------------------------------------------------------
    if (st.cells_fnv !== null) {
      const a = A('DD1'); a.n++;
      const got = BigInt.asUintN(64, X.d1_cells_digest()), want = BigInt(st.cells_fnv), d = [];
      if (got !== want) d.push(`d1_cells_digest ${hx(got)} pin ${hx(want)}`);
      const key = `${h.run}:${h.t}`;
      if (key !== lastKey) {                                           // a new (run, t): the digest function itself is checked on the bytes in JS
        {
          const cp = X.d1_cells_ptr();
          const js = fnv(I.u8.subarray(cp, cp + 8388608)); cellsFnvJS = js; lastKey = key;
          if (js !== got) d.push(`JS fnv of the 8388608 live bytes ${hx(js)} != d1_cells_digest ${hx(got)}`);
          const tw = BigInt(tl(h.t).cells_fnv);
          if (tw !== got) d.push(`timeline[${h.t}].cells_fnv ${hx(tw)} != kernel ${hx(got)}`);
        }
      }
      if (d.length) a.bad.push(`${ctx}: ${d.join('; ')}`);
    }
    // ---- DD3: the sections blocks and the cull ----------------------------------------------------------------------------------
    if (st.cur_fnv !== null && h.started) {
      const a = A('DD3'); a.n++; const d = [];
      const curp = X.d1_sect_ptr(1), prevp = X.d1_sect_ptr(0);
      const ck = `${h.run}:${h.t}:${h.ncloud_cur}`;
      const cf = blockHash(I, curp, h.ncloud_cur), pf = blockHash(I, prevp, h.ncloud_prev);
      if (cf !== BigInt(st.cur_fnv)) d.push(`cur block fnv ${hx(cf)} pin ${hx(BigInt(st.cur_fnv))}`);
      if (st.prev_fnv !== null && pf !== BigInt(st.prev_fnv)) d.push(`prev block fnv ${hx(pf)} pin ${hx(BigInt(st.prev_fnv))}`);
      const tf = BigInt(tl(h.t).block_fnv);
      if (tf !== cf) d.push(`timeline[${h.t}].block_fnv ${hx(tf)} != kernel cur ${hx(cf)}`);
      if (!blkCache.has(ck)) {                                         // ncloud and the cull from the cells bytes in JS (not from d1_nsites)
        blkCache.set(ck, true);
        const cp = X.d1_cells_ptr(), c = new Float64Array(I.mem.buffer, cp, 4 * 262144);
        let n = 0, peak = 0; const r = new Float64Array(262144);
        for (let s = 0; s < 262144; s++) { const o = 4 * s; const v = ((c[o] * c[o] + c[o + 1] * c[o + 1]) + c[o + 2] * c[o + 2]) + c[o + 3] * c[o + 3]; r[s] = v; if (v > 0) { n++; if (v > peak) peak = v; } }
        const T = tl(h.t), cull = f64OfBits(T.cull);
        let cnt = 0; for (let s = 0; s < 262144; s++) if (r[s] > 0 && r[s] / peak >= cull) cnt++;
        const ncl = Math.min(1400, cnt);
        if (n !== T.nsites) d.push(`nsites by JS ${n} pin ${T.nsites}`);
        if (hx(bitsOf64(peak)) !== T.peak.toLowerCase()) d.push(`peak by JS ${hx(bitsOf64(peak))} pin ${T.peak}`);
        if (ncl !== h.ncloud_cur) d.push(`ncloud by JS from cells and the pinned cull ${ncl} kernel ${h.ncloud_cur}`);
        if (ncl !== T.ncloud) d.push(`ncloud by JS ${ncl} timeline ${T.ncloud}`);
        if (hx(bitsOf64(X.d1_cull())) !== T.cull.toLowerCase()) d.push(`d1_cull ${hx(bitsOf64(X.d1_cull()))} timeline ${T.cull}`);
        if (n > 1400) COV.nsitesOver++;
        const rk = T.rank; if (rk[0] !== null && rk[1] !== null && rk[2] !== null && !(rk[0] === rk[1] && rk[1] === rk[2])) COV.ranksDistinct++;
        a.extra = `cull bits and ncloud by JS from the cells bytes checked at ${blkCache.size} (run,t)`;
      }
      if (d.length) a.bad.push(`${ctx}: ${d.join('; ')}`);
    }
    // ---- DD4, DD5, DD6 on a build ----------------------------------------------------------------------------------------------
    if (st.build !== null && bret !== null && bret >= 0) {
      const B = st.build; COV.builds++;
      COV.prevAtZero += B.prev_at_zero ? 1 : 0; COV.active.add(B.active); COV.less += B.branches[0]; COV.equal += B.branches[1]; COV.greater += B.branches[2];
      const leaf5 = st.op === 'cap' ? 'DD6' : 'DD5';
      // DD4: the two tiles and their settings
      {
        const a = A('DD4'); a.n++; const d = [];
        const ns = h.nsolid, nh = h.nshell;
        if (ns !== B.nsolid || nh !== B.nshell) d.push(`nsolid/nshell kernel ${ns}/${nh} pin ${B.nsolid}/${B.nshell}`);
        const sf = fnv(I.u8.subarray(SOLID, SOLID + REC * ns)), hf = fnv(I.u8.subarray(SHELL, SHELL + REC * nh));
        if (sf !== BigInt(B.solid_fnv)) d.push(`solid_fnv ${hx(sf)} pin ${B.solid_fnv}`);
        if (hf !== BigInt(B.shell_fnv)) d.push(`shell_fnv ${hx(hf)} pin ${B.shell_fnv}`);
        if (X.d1_solid_ptr() !== SOLID || X.d1_shell_ptr() !== SHELL) d.push(`d1_solid_ptr/d1_shell_ptr ${X.d1_solid_ptr()}/${X.d1_shell_ptr()}`);
        for (let k = 0; k < 2; k++) {
          const S = B.settings[k], b = D1HEAD + 0x100 + 0x100 * k, f = [];
          if (hx(I.dv.getBigUint64(b, true)) !== S.id.toLowerCase()) f.push(`id ${hx(I.dv.getBigUint64(b, true))} pin ${S.id}`);
          if (I.dv.getUint8(b + 8) !== S.layer) f.push(`layer ${I.dv.getUint8(b + 8)} pin ${S.layer}`);
          if (I.dv.getUint8(b + 9) !== S.screen) f.push(`screen ${I.dv.getUint8(b + 9)} pin ${S.screen}`);
          for (let c = 0; c < 3; c++) if (hx(I.dv.getBigUint64(b + 0x10 + 8 * c, true)) !== S.origin[c].toLowerCase()) f.push(`origin[${c}] ${hx(I.dv.getBigUint64(b + 0x10 + 8 * c, true))} pin ${S.origin[c]}`);
          for (let c = 0; c < 32; c++) if (hx32(I.dv.getUint32(b + 0x30 + 4 * c, true)) !== S.params[c].toLowerCase()) f.push(`params[${c}] ${hx32(I.dv.getUint32(b + 0x30 + 4 * c, true))} pin ${S.params[c]}`);
          const bf = fnv(I.u8.subarray(b, b + 0x100));
          if (bf !== BigInt(S.block_fnv)) f.push(`block_fnv ${hx(bf)} pin ${S.block_fnv}`);
          if (f.length) d.push(`settings[${k}] ${f.slice(0, 4).join(', ')}${f.length > 4 ? ` (+${f.length - 4})` : ''}`);
        }
        if (d.length) a.bad.push(`${ctx}: ${d.join('; ')}`);
      }
      // DD5 (and DD6's cap steps): the draw buffer against the referee's pins and against an independent R4/R8 partition
      {
        const a = A(leaf5); a.n++; const d = [];
        const cnt = X.draw_count(), nrows = X.draw_rows();
        const rows = readRows(I, nrows);
        if (bret !== B.ret || cnt !== B.count || bret !== cnt) d.push(`ret/count kernel ${bret}/${cnt} pin ${B.ret}/${B.count}`);
        const pr = B.rows;
        if (nrows !== pr.length) d.push(`rows ${nrows} pin ${pr.length}`);
        else for (let r = 0; r < nrows; r++) {
          const g = rows[r], w = pr[r], gv = [hx(g.tile), g.first, g.count, g.layer, g.screen, g.kind, g.pinned, g.coarse], wv = [String(w[0]).toLowerCase(), w[1], w[2], w[3], w[4], w[5], w[6], w[7]];
          if (gv.join() !== wv.join()) { d.push(`row ${r} (tile,first,count,layer,screen,kind,pinned,coarse) kernel ${gv.join(',')} pin ${wv.join(',')}`); break; }
          if (g.pinned !== 0 || g.coarse !== 0 || g.pad.some((x) => x !== 0)) d.push(`row ${r} pinned/coarse/pad not 0`);
        }
        const tabBytes = I.u8.subarray(X.draw_tab(), X.draw_tab() + ROWB * Math.min(nrows, 64));
        const rf = fnv(tabBytes); if (rf !== BigInt(B.rows_fnv)) d.push(`rows_fnv ${hx(rf)} pin ${B.rows_fnv}`);
        const gc = [['dropped', X.draw_dropped()], ['skipped', X.draw_skipped()], ['zeroed', X.draw_zeroed()], ['refusals', X.draw_refusals()]];
        for (const [n, g] of gc) if (g !== B[n]) d.push(`draw_${n} kernel ${g} pin ${B[n]}`);
        const dg = BigInt.asUintN(64, X.draw_digest());
        if (dg !== BigInt(B.digest)) d.push(`draw_digest ${hx(dg)} pin ${B.digest}`);
        if (BigInt(B.digest) !== BigInt(B.frame_digest)) d.push(`pins: digest ${B.digest} != frame_digest ${B.frame_digest}`);
        const hd = hostDigest(I); if (hd !== dg) d.push(`host fold of rows and bytes ${hx(hd)} != draw_digest ${hx(dg)}`);
        const bf = fnv(I.u8.subarray(DRAWBUF, DRAWBUF + Math.min(cnt, 65536) * REC)); if (bf !== BigInt(B.bytes_fnv)) d.push(`bytes_fnv ${hx(bf)} pin ${B.bytes_fnv}`);
        const cap = st.cap;
        const E = expectDraw(I, h.nsolid, h.nshell, cap);
        if (E.taken !== cnt) d.push(`independent R8 count ${E.taken} kernel ${cnt}`);
        if (E.dropped !== X.draw_dropped() || E.skipped !== X.draw_skipped()) d.push(`independent R8 dropped/skipped ${E.dropped}/${E.skipped} kernel ${X.draw_dropped()}/${X.draw_skipped()}`);
        if (E.rows.length !== nrows || E.rows.some((r, k) => !rows[k] || rows[k].tile !== r.tile || rows[k].first !== r.first || rows[k].count !== r.count || rows[k].kind !== r.kind)) d.push('rows differ from the independent kind partition');
        else if (!sameBytes(E.bytes, I.u8.subarray(DRAWBUF, DRAWBUF + cnt * REC))) {
          let k = 0; const g = I.u8.subarray(DRAWBUF, DRAWBUF + cnt * REC); while (k < E.bytes.length && E.bytes[k] === g[k]) k++;
          d.push(`buffer bytes differ from the stable kind partition of the native regions at byte ${k} (record ${Math.floor(k / REC)}, +${k % REC}): kernel ${g[k]?.toString(16)} want ${E.bytes[k]?.toString(16)}`);
        }
        if (st.op !== 'cap') { if (X.draw_dropped() !== 0 || X.draw_skipped() !== 0) d.push(`dropped ${X.draw_dropped()} skipped ${X.draw_skipped()} at the default cap, want 0 0`); if (X.draw_count() > 65536) d.push('count over 65536'); }
        if (st.op === 'cap') {                                           // DD6: the cap steps
          const n = st.cap_n, c = st.cap;
          if (capRet !== st.ret) d.push(`draw_set_cap(${c}) returned ${capRet} pin ${st.ret}`);
          if (c <= n) { if (cnt !== c) d.push(`cap ${c} <= n ${n}: draw_count ${cnt} want ${c}`); if (X.draw_dropped() !== n - c) d.push(`cap ${c}: draw_dropped ${X.draw_dropped()} want n - c = ${n - c}`); }
          else { if (cnt !== n || X.draw_dropped() !== 0) d.push(`cap ${c} > n ${n}: count ${cnt} dropped ${X.draw_dropped()} want ${n} 0`); }
          if (c >= E.T) {                                                // every tagged record (corner-7 sphere, holon, world-line when present) is in the buffer
            const want = E.tagIds.slice().sort().join(), got = E.admittedTags.slice().sort().join();
            if (want !== got || E.tagIds.length < 2) d.push(`tagged records admitted at cap ${c}: ${got || 'none'} want all ${want || 'none'} (T = ${E.T}, at least corner-7 sphere and holon)`);
            const inBuf = []; for (let k = 0; k < cnt; k++) { const p = DRAWBUF + k * REC; if (I.dv.getUint32(p + 44, true) !== 0 && I.u8[p + 48] >= 1 && I.u8[p + 48] <= 10) inBuf.push(I.dv.getUint32(p + 44, true)); }
            if (inBuf.sort().join() !== want) d.push(`tags found in the kernel's buffer ${inBuf.join()} want ${want}`);
          }
        }
        if (d.length) a.bad.push(`${ctx}: ${d.join('; ')}`);
      }
      if (st.op === 'build' && (typeof st.arg === 'string')) { const w = f64OfBits(st.arg); if (!(w >= 0 && w <= 1)) COV.weightsOut++; }
    }
    prevHdr = h;
  }
  // flush this script's results
  const bar = { DD1: 'exact', DD3: 'exact', DD4: 'exact', DD5: 'exact', DD6: 'exact', DD7: 'exact' };
  const what = { DD1: 'cells digest vs fnv of the carrier (and JS fnv of the live bytes, and the timeline)', DD3: 'cur/prev section blocks, cull, ncloud (JS from the cells)', DD4: 'solid, shell, settings blocks',
    DD5: 'rows, digest, bytes, counters, independent kind partition', DD6: 'cap steps: count, dropped, tagged presence, rows, digest', DD7: 'header fields, accessors, ret, owed in [0,1), restart t, late' };
  for (const l of Object.keys(acc)) rep(l, acc[l].bad.length === 0, `${name}: ${what[l]} - ${acc[l].n} steps compared, ${acc[l].bad.length} differ${acc[l].bad.length ? ': ' + first(acc[l].bad) : ''}${acc[l].extra && !acc[l].bad.length ? ' [' + acc[l].extra + ']' : ''} ; bar ${bar[l]}`);
  return I;
}

// =================================================================================================================================
if (modErr) {
  console.log(`DD10 FAIL cannot compile the module: ${modErr}`);
  for (const l of LEAVES) if (l !== 'DD10') console.log(`${l} FAIL not run (no module)`);
  if (JSON_OUT) console.log(JSON.stringify(Object.fromEntries(LEAVES.map((l) => [l, false]))));
  process.exit(1);
}
let missing = [];
try { const I0 = await fresh(); missing = REQ.filter((n) => !(n in I0.X)); if (I0.mem.buffer.byteLength !== MEM_BYTES) missing.push(`memory is ${I0.mem.buffer.byteLength / 65536} pages, want ${PAGES}`); } catch (e) { missing = [`instantiate: ${e.message}`]; }
if (missing.length) console.log(`regime FAIL missing exports or instantiation: ${missing.join(', ')}`);
if (pinsErr) console.log(`pins FAIL cannot read ${pinsPath}: ${pinsErr}`);
const usable = missing.length === 0 && PV !== null;

// ---- DD10 first: the regime ---------------------------------------------------------------------------------------------------
if (!NO_DD10 && on('DD10')) {
  const imps = WebAssembly.Module.imports(module);
  const d = decode(new Uint8Array(bytes));
  rep('DD10', imps.length === 0 && d.err.length === 0 && d.info.grow === 0, `regime: imports ${imps.length}${imps.length ? ' (' + imps.map((i) => `${i.module}.${i.name}`).join(', ') + ')' : ''}; decoder: ${d.info.funcs} functions, ${d.info.ops} opcodes read, memory.grow ${d.info.grow}, rejected ${d.err.length}${d.err.length ? ': ' + d.err.slice(0, 4).join('; ') : ''} ; bar zero imports, no opcode 0x40, every opcode accepted`);
  if (usable) {
    try {
      const I = await fresh(), X = I.X; const b0 = I.mem.buffer.byteLength;
      X.d1_new(); X.d1_set_rate(2.0);
      for (let k = 0; k < 1000; k++) { X.d1_frame(0.5); X.d1_draw_build(1.0); }
      const b1 = I.mem.buffer.byteLength;
      rep('DD10', b0 === b1 && b0 === MEM_BYTES, `memory.buffer.byteLength before ${b0} after 1000 d1_frame(0.5)+d1_draw_build(1.0) ${b1} (${b1 / 65536} pages, want ${PAGES}); engine frames taken run ${X.d1_run()} t ${X.d1_t()} ; bar equal`);
    } catch (e) { rep('DD10', false, trapMsg(e)); }
  }
}

if (usable) {
  const T0 = Date.now();
  // ---- DD1: the carrier by itself ------------------------------------------------------------------------------------------------
  if (on('DD1')) try {
    const I = await fresh(), X = I.X; X.d1_new();
    const bad = [];
    X.d1_walk_init(1);
    if (X.d1_cells_ptr() !== CELLS_A) bad.push(`d1_cells_ptr after init ${X.d1_cells_ptr()} want ${CELLS_A}`);
    const zero = (tag) => {
      const A = new BigUint64Array(I.mem.buffer, CELLS_A, 1048576), B = new BigUint64Array(I.mem.buffer, CELLS_B, 1048576), ci = (CENTRE - CELLS_A) / 8;
      let nz = 0, firstNz = -1; for (let k = 0; k < 1048576; k++) if (A[k] !== 0n && k !== ci) { nz++; if (firstNz < 0) firstNz = k; }
      let nzb = 0; for (let k = 0; k < 1048576; k++) if (B[k] !== 0n) nzb++;
      if (A[ci] !== 0x3FF0000000000000n) bad.push(`${tag}: centre word at 0x${CENTRE.toString(16)} is ${hx(A[ci])}, want 0x3ff0000000000000`);
      if (nz) bad.push(`${tag}: ${nz} non-zero words in A other than the centre (first at word ${firstNz})`);
      if (nzb) bad.push(`${tag}: ${nzb} non-zero words in B`);
    };
    zero('fresh');
    const tlo = [BigInt.asUintN(64, X.d1_cells_digest())];
    for (let t = 1; t < 16; t++) { X.d1_step(); tlo.push(BigInt.asUintN(64, X.d1_cells_digest())); }
    tlo.forEach((g, t) => { if (g !== BigInt(PV.timeline[t].cells_fnv)) bad.push(`timeline t=${t}: d1_cells_digest ${hx(g)} pin ${PV.timeline[t].cells_fnv}`); });
    X.d1_walk_init(1); zero('after 15 steps then d1_walk_init');
    if (Number(X.d1_t()) !== 0) bad.push(`d1_t after init ${X.d1_t()}`);
    // plain: cycle 0
    const I2 = await fresh(), X2 = I2.X; X2.d1_new();
    PV.plain.forEach((p, k) => {
      if (p.op === 'walk_init') X2.d1_walk_init(p.cycle); else X2.d1_step();
      const g = BigInt.asUintN(64, X2.d1_cells_digest());
      if (g !== BigInt(p.cells_fnv)) bad.push(`plain[${k}] ${p.op} cycle 0: d1_cells_digest ${hx(g)} pin ${p.cells_fnv}`);
    });
    rep('DD1', bad.length === 0, `carrier: walk_init zero/centre scan of A and B (fresh and after 15 steps), 16 timeline digests (cycle 1), ${PV.plain.length} plain steps (cycle 0) - ${bad.length} differ${bad.length ? ': ' + first(bad) : ''} ; bar exact`);
  } catch (e) { rep('DD1', false, trapMsg(e)); }

  // ---- DD2: trig ----------------------------------------------------------------------------------------------------------------
  if (on('DD2')) try {
    const I = await fresh(), X = I.X, tr = PV.trig, n = tr.n, bad = [];
    const at = (s, i) => BigInt('0x' + s.slice(16 * i, 16 * i + 16));
    if (tr.xs_hex.length !== 16 * n || tr.sin_hex.length !== 16 * n || tr.cos_hex.length !== 16 * n) throw new Error(`pins: trig strings are not ${n} * 16 digits`);
    const s72 = bitsOf64(X.l1_sin(0.72)), c72 = bitsOf64(X.l1_cos(0.72));
    if (s72 !== 0x3FE519ADE2333CBEn) bad.push(`l1_sin(0.72) ${hx(s72)} want 0x3fe519ade2333cbe`);
    if (c72 !== 0x3FE80ECAE37360E5n) bad.push(`l1_cos(0.72) ${hx(c72)} want 0x3fe80ecae37360e5`);
    if (PV.trig.home && (BigInt(PV.trig.home.sin) !== s72 || BigInt(PV.trig.home.cos) !== c72)) bad.push(`pins home sin/cos ${PV.trig.home.sin}/${PV.trig.home.cos} != kernel`);
    let nb = 0;
    for (let i = 0; i < n; i++) {
      const x = f64OfBits(at(tr.xs_hex, i)), ss = bitsOf64(X.l1_sin(x)), cc = bitsOf64(X.l1_cos(x));
      if (ss !== at(tr.sin_hex, i)) { nb++; if (bad.length < 6) bad.push(`point ${i} x ${hx(bitsOf64(x))}: l1_sin ${hx(ss)} pin ${hx(at(tr.sin_hex, i))}`); }
      if (cc !== at(tr.cos_hex, i)) { nb++; if (bad.length < 6) bad.push(`point ${i} x ${hx(bitsOf64(x))}: l1_cos ${hx(cc)} pin ${hx(at(tr.cos_hex, i))}`); }
    }
    // the header's sy, cy once started: they must be the same two words
    const I3 = await fresh(); I3.X.d1_new(); I3.X.d1_draw_build(1.0); const h3 = readHdr(I3);
    if (BigInt(h3.sy) !== 0x3FE519ADE2333CBEn || BigInt(h3.cy) !== 0x3FE80ECAE37360E5n) bad.push(`header sy/cy after ensure ${h3.sy}/${h3.cy}`);
    rep('DD2', bad.length === 0, `trig: l1_sin and l1_cos of 0.72 and of ${n} points of [0, 2 pi), ${2 * n} values, ${nb} differ; header sy/cy ${h3.sy}/${h3.cy}${bad.length ? ': ' + first(bad) : ''} ; bar exact`);
    owed('DD2', 'the L1 pins regenerated byte-identical (gatel1.mjs run at the 900-page memory line against pinsl1.json; this gate does not run other gates)', true);
  } catch (e) { rep('DD2', false, trapMsg(e)); }

  // ---- DD2b: braid f64 -----------------------------------------------------------------------------------------------------------
  if (on('DD2b')) try {
    const I = await fresh(), X = I.X, bad = [], us = PV.braid.us, OUT = 0x2300000;
    let n = 0;
    for (const [dir, q, ui, x, y, z] of PV.braid.points) {
      X.d1_braid_pt(dir, q, f64OfBits(us[ui]), OUT); n++;
      const g = [I.dv.getBigUint64(OUT, true), I.dv.getBigUint64(OUT + 8, true), I.dv.getBigUint64(OUT + 16, true)], w = [BigInt(x), BigInt(y), BigInt(z)];
      for (let c = 0; c < 3; c++) if (g[c] !== w[c]) { bad.push(`dir ${dir} q ${q} u ${us[ui]} comp ${'xyz'[c]}: kernel ${hx(g[c])} pin ${hx(w[c])}`); }
    }
    rep('DD2b', bad.length === 0 && n === 468, `braid: d1_braid_pt at ${n} points (3 dir x 3 q x ${us.length} u), ${bad.length} of ${3 * n} f64 differ${bad.length ? ': ' + first(bad) : ''} ; bar exact (red if grid.rs uses the platform sin)`);
    owed('DD2b', 'the shipped wasm: hl_braid_pt on the same 468 points (the DB2 browser/wasm harness); the kernel-vs-referee half above is complete', true);
  } catch (e) { rep('DD2b', false, trapMsg(e)); }

  // ---- the scripts: DD1 DD3 DD4 DD5 DD6 DD7 -----------------------------------------------------------------------------------------
  if (on('SCRIPTS')) for (const sc of PV.scripts) {
    if (SCRIPTS && !SCRIPTS.has(sc.name)) continue;
    try { await runScript(sc); }
    catch (e) { for (const l of ['DD1', 'DD3', 'DD4', 'DD5', 'DD6', 'DD7']) rep(l, false, `${sc.name}: ${trapMsg(e)}`); }
  }
  console.log(`# scripts done in ${((Date.now() - T0) / 1000).toFixed(1)} s`);

  // ---- DD7 independent extras (the spec's own rules, not read from the pins) ---------------------------------------------------------
  if (on('DD7x')) try {
    const bad = [];
    const I = await fresh(), X = I.X; X.d1_new();
    // idle caps at 8.0 before the start, dt <= 0 / NaN / inf do nothing, set_rate clamps to [0.5, 12]
    X.d1_frame(100.0); let h = readHdr(I);
    if (BigInt(h.idle) !== bitsOf64(8.0)) bad.push(`d1_frame(100) before start: idle ${h.idle} want 8.0 (0x4020000000000000)`);
    for (const dt of [0, -1, NaN, Infinity]) { const b = readHdr(I).idle; if (X.d1_frame(dt) !== 0 || readHdr(I).idle !== b) bad.push(`d1_frame(${dt}) changed idle or returned non-zero`); }
    X.d1_set_rate(100.0); if (hx(bitsOf64(X.d1_rate())) !== hx(bitsOf64(12.0))) bad.push(`set_rate(100) -> ${X.d1_rate()} want 12`);
    X.d1_set_rate(0.01); if (X.d1_rate() !== 0.5) bad.push(`set_rate(0.01) -> ${X.d1_rate()} want 0.5`);
    const rb = hx(bitsOf64(X.d1_rate())); X.d1_set_rate(NaN); X.d1_set_rate(Infinity); if (hx(bitsOf64(X.d1_rate())) !== rb) bad.push(`set_rate(NaN/inf) changed the rate`);
    X.d1_set_rate(12.0); X.d1_draw_build(1.0); h = readHdr(I);
    if (h.t !== 5) bad.push(`idle 8.0 rate 12: late = min(96, 4) = 4, t after ensure should be 5, kernel ${h.t}`);
    // owed never reaches 1.0: a huge dt after the start
    X.d1_frame(100.0); h = readHdr(I);
    if (!(f64OfBits(h.owed) < 1.0) || BigInt(h.owed) !== bitsOf64(0.99)) bad.push(`d1_frame(100) after start: owed ${h.owed} want 0.99 = ${hx(bitsOf64(0.99))}`);
    // the 16th take restarts: from the start (ensure takes 1 + late 0), frames with rate 12, dt 0.1 take one each
    const J = await fresh(), Y = J.X; Y.d1_new(); Y.d1_set_rate(12.0); Y.d1_draw_build(1.0);
    const seq = [[Number(Y.d1_run()), Number(Y.d1_t())]];
    for (let k = 0; k < 20; k++) { Y.d1_frame(0.1); seq.push([Number(Y.d1_run()), Number(Y.d1_t())]); }
    const restartAt = seq.findIndex((s) => s[0] === 1);
    if (restartAt < 0 || seq[restartAt][1] !== 1) bad.push(`no restart with run 1 t 1 within 20 takes (sequence ${seq.map((s) => s.join(':')).join(' ')})`);
    else if (seq[restartAt - 1][1] !== 15) bad.push(`the restart did not follow t = 15 (sequence ${seq.map((s) => s.join(':')).join(' ')})`);
    rep('DD7', bad.length === 0, `cadence, independent of the pins: idle cap 8.0, dt <= 0/NaN/inf ignored, rate clamp [0.5, 12], late cap 4 (t = 5), owed 0.99 after a huge dt, restart at the 16th take (run 1, t 1) - ${bad.length} differ${bad.length ? ': ' + first(bad) : ''} ; bar exact`);
  } catch (e) { rep('DD7', false, trapMsg(e)); }

  // ---- DD8: refusals --------------------------------------------------------------------------------------------------------------
  if (on('DD8')) try {
    const bad = [];
    const snap = (I) => Buffer.from(I.mem.buffer.slice(0));
    const cmp = (a, b) => { if (Buffer.compare(a, b) === 0) return -1; for (let k = 0; k < a.length; k++) if (a[k] !== b[k]) return k; return -1; };
    for (const [label, warm] of [['fresh (unstarted)', false], ['after 40 frames and a build', true]]) {
      const I = await fresh(), X = I.X; X.d1_new();
      if (warm) { X.d1_set_rate(12.0); X.d1_draw_build(1.0); for (let k = 0; k < 40; k++) { X.d1_frame(0.1); X.d1_draw_build(1.0); } }
      for (const w of [NaN, Infinity, -Infinity]) {
        const before = snap(I), cb = X.draw_count();
        const r = X.d1_draw_build(w); const after = snap(I), k = cmp(before, after);
        if (r !== -1) bad.push(`${label}: d1_draw_build(${w}) returned ${r}, want -1`);
        if (k >= 0) bad.push(`${label}: d1_draw_build(${w}) changed memory at 0x${k.toString(16)} (${k >= D1HEAD && k < D1HEAD + 0x400 ? 'header +0x' + (k - D1HEAD).toString(16) : 'outside the header'}): ${before[k].toString(16)} -> ${after[k].toString(16)}`);
        if (X.draw_count() !== cb) bad.push(`${label}: draw_count changed ${cb} -> ${X.draw_count()}`);
      }
      const before = snap(I);
      for (const v of [NaN, Infinity, -Infinity]) X.d1_set_rate(v);
      const k = cmp(before, snap(I)); if (k >= 0) bad.push(`${label}: d1_set_rate(non-finite) changed memory at 0x${k.toString(16)}`);
    }
    rep('DD8', bad.length === 0, `refuse: d1_draw_build(NaN, +inf, -inf) returns -1 and changes no byte of the ${PAGES}-page memory (header included), unstarted and warm; d1_set_rate(NaN, +inf, -inf) changes no byte - ${bad.length} differ${bad.length ? ': ' + first(bad) : ''} ; bar exact`);
  } catch (e) { rep('DD8', false, trapMsg(e)); }

  // ---- DD11: coverage (the pin writer asserts it; the gate re-asserts it from the pins and from the kernel's own run) ---------------------
  if (!RUN && !SCRIPTS) {
    const T = PV.timeline, c = PV.coverage, bad = [];
    const items = [
      ['a build with nsites > 1400', T.some((f) => f.nsites > 1400)],
      ['ranks 1399, 1400, 1401 not all equal in a frame with nsites > 1400', COV.ranksDistinct > 0],
      ['t = 0 (a build whose prev block is the walk at t = 0: the -0.0 corners)', COV.prevAtZero > 0],
      ['cur parity 0 and 1', COV.curParity.has(0) && COV.curParity.has(1)],
      ['active bead index 0, 1, 2, 3, 4', [0, 1, 2, 3, 4].every((k) => COV.active.has(k))],
      ['a Less, an Equal and a Greater step of the cloud merge', COV.less > 0 && COV.equal > 0 && COV.greater > 0],
      ['a restart (run >= 1)', COV.maxRun >= 1],
      ["cold's late frames (late = 4)", COV.coldLate === 4],
      ['weights outside [0, 1]', COV.weightsOut >= 2],
      ['a site at v == cull exactly above the 0.02 floor (PD10)', c.site_at_cull === true && T.some((f) => f.n_eq_cull > 0)],
      ['a site in the gap [cull, cull * 1.0000000000000002) (PD10b)', c.site_in_gap === true && T.some((f) => f.n_gap_cull > 0)],
    ];
    for (const [w, ok] of items) if (!ok) bad.push(w);
    rep('DD11', bad.length === 0, `coverage: ${items.length - bad.length}/${items.length} items reached over ${COV.builds} builds (Less ${COV.less}, Equal ${COV.equal}, Greater ${COV.greater}, max run ${COV.maxRun}, nsites>1400 in ${COV.nsitesOver} (run,t), cold late ${COV.coldLate}, weights outside [0,1] ${COV.weightsOut})${bad.length ? '; NOT reached: ' + bad.join('; ') : ''} ; bar every item`);
  }
} else {
  for (const l of ['DD1', 'DD2', 'DD2b', 'DD3', 'DD4', 'DD5', 'DD6', 'DD7', 'DD8', 'DD11']) rep(l, false, `not run (${missing.length ? 'regime' : 'no pins'})`);
}

// ---- DD9: the original stands --------------------------------------------------------------------------------------------------------
if (on('DD9')) {
  const bad = [], seen = [], absent = [];
  for (const f of ['pins.sha256', 'pins1r.sha256', 'pins2.sha256', 'pins3.sha256', 'pins3n.sha256', 'pins3p.sha256', 'pins4.sha256', 'pinsdraw.sha256', 'pinsl1.sha256']) {
    const p = join(here, f); if (!existsSync(p)) { bad.push(`${f} missing`); continue; }
    for (const line of readFileSync(p, 'utf8').split('\n')) {
      const m = line.trim().match(/^([0-9a-f]{64})\s+(\S+)$/); if (!m || !/^pins.*\.json$/.test(m[2])) continue;
      const fp = join(here, m[2]); if (!existsSync(fp)) { absent.push(m[2]); continue; }
      const got = createHash('sha256').update(readFileSync(fp)).digest('hex'); seen.push(m[2]);
      if (got !== m[1]) bad.push(`${f}: ${m[2]} sha256 ${got.slice(0, 12)} recorded ${m[1].slice(0, 12)}`);
    }
  }
  rep('DD9', bad.length === 0, `pins digests: ${seen.length} pins*.json files re-hashed against their pins*.sha256 lines (absent from this worktree, not hashed: ${absent.join(',') || 'none'}), ${bad.length} differ${bad.length ? ': ' + first(bad) : ''} ; bar exact (the kernel.wasm lines are the only ones allowed to change)`);
  owed('DD9', 'every earlier gate (gate*.mjs, gatedraw.mjs, gatel1.mjs, gateacu.mjs) run green at the 900-page memory line (they hard-code 550 here; the 603/900 edits of SPEC_D1 section 7 are the lead\'s), and the pre-D1 pins digests from git for "byte-identical" (this gate runs neither)');
}

// ---- DB1, DB2: the bridge to the shipped wasm and the pictures --------------------------------------------------------------------------
if (!RUN) owed('DB1', 'the browser/wasm harness: hl_advance(dt) then hl_view_world(-35.72, 0.72, 0.5, W, H, 1, 0.0) on the shipped page wasm, replaying straight, fast and cold, then hl_pass_digest(0) and every hl_batch_* kind/count/bytes compared with this gate\'s draw_digest and rows at each step');
if (!RUN) owed('DB2', 'the browser/wasm harness: hl_braid_pt(dir, q, u, out) on the 468 DD2b points (pins braid.us and braid.points), compared f64 bit for bit with the pins');

// ---- verdict ---------------------------------------------------------------------------------------------------------------------------
const want = LEAVES.filter((l) => (!ONLY || ONLY.has(l)) && (!RUN || ran.has(l)));
const summary = Object.fromEntries(want.map((l) => [l, !ran.has(l) ? false : state.get(l) === 'ok' ? true : state.get(l) === 'OWED' ? 'OWED' : false]));
const nOk = want.filter((l) => summary[l] === true).length, nRed = want.filter((l) => summary[l] === false).length, nOwed = want.filter((l) => summary[l] === 'OWED').length;
for (const l of want) if (summary[l] === false && !ran.has(l)) console.log(`${l} FAIL never ran`);
console.log(`D1 gates: ${nOk} green, ${nRed} red, ${nOwed} owed of ${want.length} leaves${nRed ? ' (red: ' + want.filter((l) => summary[l] === false).join(',') + ')' : ''}${nOwed ? ' (owed: ' + want.filter((l) => summary[l] === 'OWED').join(',') + ')' : ''}: ${nRed ? 'FAIL' : nOwed ? 'INCOMPLETE' : 'PASS'}`);
if (JSON_OUT) console.log(JSON.stringify(summary));
process.exit(nRed ? 1 : nOwed ? 2 : 0);
