// The draw-buffer ABI gates (DRAW_ABI.md section 6, 6a). usage:
//   node gatedraw.mjs [--wasm path/to/kernel.wasm] [--pins path/to/pinsdraw.json] [--json] [--no-dg5] [--skip-build] [--decoder-history]
// Prints one line per check: `<gate id> ok|FAIL <what> (<numbers compared>)`. Leaf gate ids:
//   DG1 DG2 DG3 DG4a DG4b DG5 DG6 DG7 DG8a DG8b DG8c DG8d DG8e DG8f DG9i DG9ii DG9iii DG9iv
// Exit non-zero on any failure. --no-dg5 skips DG5 (the plant runner uses it for plants that do not name DG5).
// --skip-build is plant P11: the DG7 host skips `<p>_draw_build` after a frame (a host-script edit, not a module edit).
// --decoder-history additionally runs the DG4 decoder over every earlier committed kernel.wasm (section 6a item 4b; needs git).
// The module is instantiated from a shim built from its OWN import list (the gate1r.mjs pattern) so that a module that adds an
// import (plant P14) still runs the other gates; DG6 reads the import list itself. Every script runs on a fresh instance.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const opt = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; };
const flag = (n) => argv.includes(n);
const JSON_OUT = flag('--json'), NO_DG5 = flag('--no-dg5'), SKIP_BUILD = flag('--skip-build'), DEC_HIST = flag('--decoder-history');
const defaultWasm = join(here, 'kernel.wasm');
const wasmPath = resolve(opt('--wasm') ?? defaultWasm);
const pinsPath = resolve(opt('--pins') ?? join(here, 'pinsdraw.json'));

// ---- the ABI's numbers (DRAW_ABI.md sections 1, 4) -------------------------------------------
const REC = 52, DRAWBUF = 0x1F10000, DRAWTAB = 0x2250000, DRAWBUF_BYTES = 0x340000, PAGES = 550, MARKS3 = 0x1900000;
const LEAVES = ['DG1', 'DG2', 'DG3', 'DG4a', 'DG4b', 'DG5', 'DG6', 'DG7', 'DG8a', 'DG8b', 'DG8c', 'DG8d', 'DG8e', 'DG8f', 'DG9i', 'DG9ii', 'DG9iii', 'DG9iv'];

// ---- bits ------------------------------------------------------------------------------------
const M64 = (1n << 64n) - 1n, FNV_PRIME = 0x100000001b3n, FNV_OFF = 0xcbf29ce484222325n;
const bb = new BigUint64Array(1), ff = new Float64Array(bb.buffer);
const fromHex = (s) => { bb[0] = BigInt(s); return ff[0]; };                  // f64 from its 16-hex-digit bits
const hx = (v) => '0x' + BigInt.asUintN(64, BigInt(v)).toString(16).padStart(16, '0');
const big = (s) => BigInt.asUintN(64, BigInt(s));
const fnvBytes = (h, u8) => {                     // FNV-1a 64 on two 32-bit limbs (exact in doubles): h*(2^40 + 0x1b3) = h*0x1b3 + (h << 40)
  let hi = Number(h >> 32n), lo = Number(h & 0xffffffffn);
  for (let i = 0; i < u8.length; i++) {
    lo = (lo ^ u8[i]) >>> 0;
    const a = lo * 0x1b3, c = Math.floor(a / 4294967296), nlo = a - c * 4294967296;
    hi = (hi * 0x1b3 + c + ((lo << 8) >>> 0)) % 4294967296; lo = nlo;
  }
  return (BigInt(hi) << 32n) | BigInt(lo);
};
const toHexBytes = (u8) => Array.from(u8, (b) => b.toString(16).padStart(2, '0')).join('');
const same = (a, b) => (a instanceof Uint8Array && b instanceof Uint8Array) ? a.length === b.length && a.every((v, i) => v === b[i]) : a === b;

// ---- reporting -------------------------------------------------------------------------------
const results = new Map();            // leaf -> true | false (AND over every check printed under it)
const ran = new Set();
function rep(id, ok, what, quiet = false) {
  ran.add(id);
  results.set(id, (results.get(id) ?? true) && !!ok);
  if (!(quiet && ok)) console.log(`${id} ${ok ? 'ok' : 'FAIL'} ${what}`);
  return !!ok;
}
let CTXV = '';
const trapMsg = (e) => `trap or error: ${e && e.message ? e.message : e} [${CTXV}] at ${e && e.stack ? (e.stack.split('\n')[1] || '').trim() : ''}`;

// ---- pins: ALL field access is in this block (shape: PINSDRAW_SHAPE.md; the pin writer is the authority) ----------------------
// The pins carry NO call arguments: a script is `{name, tier, tile, calls:[B + {label, n, coarse}]}`, one entry per native call at which
// the tier's own pin script pins marks. The native calls are replayed here by driver(name) (the tier's pin script of pindraw.rs), on a
// fresh instance, then the tier's `<p>_draw_build()` is run and compared with the entry. Labels are checked against the driver's.
const req = (o, path, ctx) => {
  let v = o;
  for (const k of path.split('.')) { if (v === undefined || v === null || !(k in Object(v))) throw new Error(`pins: ${ctx}: missing property '${path}' (undefined at '${k}')`); v = v[k]; }
  return v;
};
const rowObj = (r, ctx) => {
  if (!Array.isArray(r) || r.length !== 8) throw new Error(`pins: ${ctx}: a row must be an array of 8 (tile, first, count, layer, screen, kind, pinned, coarse)`);
  return { tile: r[0], first: r[1], count: r[2], layer: r[3], screen: r[4], kind: r[5], pinned: r[6], coarse: r[7] };
};
function normB(b, ctx, withRows = true) {                                      // B: ret count rows dropped skipped zeroed refusals digest bytes_fnv [bytes]
  for (const f of ['ret', 'count', 'dropped', 'skipped', 'zeroed', 'refusals', 'digest', 'bytes_fnv']) req(b, f, ctx);
  if (withRows) { req(b, 'rows', ctx); return { ...b, rows: b.rows.map((r, i) => rowObj(r, `${ctx}.rows[${i}]`)) }; }
  return b;
}
const BUILD_OF = { S0: 's0_draw_build', S1: 'w3_draw_build', S1P: 'w3_draw_build', S2: 'g_draw_build', S3: 'n_draw_build', S4: 'a_draw_build', S1R: 'r1_draw_build' };
// the drivers: pin(label, [fn, ...args]) is a pinned call (a build follows); setup([fn, ...args]) runs before the next pinned call
function driver(name, pinnedLabels) {
  const tier = name.split('.')[0], steps = [], pend = [];
  const setup = (...cs) => { for (const c of cs) pend.push(c); };
  const pin = (label, ...c) => { steps.push({ calls: [...pend, c], label, build: BUILD_OF[tier] }); pend.length = 0; };
  const rep_ = (k, f) => { for (let i = 0; i < k; i++) f(i); };
  let m;
  if ((m = name.match(/^S0\.(straight|zoom)\.(1\.0|0\.9)$/))) {
    const a = Number(m[2]); setup(['init', a]); const fr = (n) => pin(`frame ${n}`, 'frame', n);
    if (m[1] === 'straight') rep_(300, () => fr(1));
    else { rep_(100, () => fr(1)); setup(['set_view', 2.0, 300]); fr(50); setup(['set_view', 8.0, 75]); fr(50); setup(['set_view', 1.0, 601]); rep_(100, () => fr(1)); }
  } else if (name.startsWith('S1.') || name.startsWith('S1P.')) {
    const fr = (n) => pin(`frame ${n}`, 'w3_frame', n); setup(['w3_init']);
    if (tier === 'S1P') setup(['w3_cycle', 1]);
    if (name === 'S1.straight3') rep_(13, () => fr(1));
    else if (name === 'S1.coarse13') { rep_(13, () => fr(1)); setup(['w3_set_view', 4.0]); fr(0); }
    else if (name === 'S1.zoom3') { rep_(5, () => fr(1)); setup(['w3_set_view', 4.0]); fr(4); setup(['w3_set_view', 1.0]); rep_(4, () => fr(1)); }
    else if (name === 'S1P.straight3p') rep_(12, () => fr(1));
    else if (name === 'S1P.coarse12p') { rep_(12, () => fr(1)); setup(['w3_set_view', 4.0]); fr(0); }
    else if (name === 'S1P.zoom3p') { rep_(4, () => fr(1)); setup(['w3_set_view', 4.0]); fr(4); setup(['w3_set_view', 1.0]); rep_(4, () => fr(1)); }
    else throw new Error(`no driver for script ${name}`);
  } else if (tier === 'S2') {
    const fr = (n) => pin(`frame ${n}`, 'g_frame', n); const vw = (v) => setup(['g_set_view', v]);
    if ((m = name.match(/^S2\.straight2\.k(\d)$/))) { setup(['g_init', Number(m[1])]); rep_(64, () => fr(1)); }
    else if (name === 'S2.zoom2') { setup(['g_init', 1]); rep_(16, () => fr(1)); vw(4.0); fr(32); vw(1.0); rep_(16, () => fr(1)); }
    else if (name === 'S2.refuse2') { setup(['g_init', 2]); rep_(16, () => fr(1)); vw(4.0); rep_(8, () => fr(1)); vw(1.0); rep_(40, () => fr(1)); }
    else throw new Error(`no driver for script ${name}`);
  } else if (tier === 'S1R') {
    let t, place, flags;
    if ((m = name.match(/^S1R\.word\.T(\d+)\.p(\d+)$/))) { t = +m[1]; place = +m[2]; flags = 0; }
    else if ((m = name.match(/^S1R\.still\.p(\d+)$/))) { t = 128; place = +m[1]; flags = 1; }
    else if ((m = name.match(/^S1R\.unread\.p(\d+)$/))) { t = 512; place = +m[1]; flags = 2; }
    if (t !== undefined) { setup(['r1_init', t, place, flags]); pin(`frame ${t}`, 'r1_frame', t); }
    else if (name === 'S1R.zoom1r') { setup(['r1_init', 128, 5, 0]); pin('frame 40', 'r1_frame', 40); setup(['r1_set_view', 4.0]); pin('frame 40', 'r1_frame', 40); setup(['r1_set_view', 1.0]); pin('frame 48', 'r1_frame', 48); }
    else if (name === 'S1R.refuse') { setup(['r1_init', 128, 5, 0]); pin('frame 128', 'r1_frame', 128); }
    else throw new Error(`no driver for script ${name}`);
  } else if (name === 'S3.all3n') {
    setup(['n_init']);
    for (const l of pinnedLabels) { const q = l.match(/^assemble (\d+) (\d+); frame 1$/); if (!q) throw new Error(`S3.all3n label ${l}`); setup(['n_assemble', +q[1], +q[2]]); pin(l, 'n_frame', 1); }
  } else if (name === 'S3.fence3n') {
    setup(['n_init']);
    const seq = [['A', 2, 3], ['F'], ['A', 92, 238], ['A', 6, 12], ['F'], ['V', 0.01], ['F'], ['F'], ['F'], ['F'], ['F'], ['V', 0.5], ['F'], ['A', 1, 1], ['F'], ['V', 0.01], ['A', 6, 13], ['F']];
    for (const c of seq) {
      if (c[0] === 'A') pin(`assemble ${c[1]} ${c[2]}`, 'n_assemble', c[1], c[2]);
      else if (c[0] === 'F') pin('frame 1', 'n_frame', 1);
      else setup(['n_set_view', c[1]]);
    }
  } else if (name.startsWith('S4.acuity4.c')) {
    const c = Number(name.slice(-1)); setup(['a_boot'], ['a_init', c, 1, 1, 0]);
    rep_(32, () => pin('frame 1', 'a_frame', 1)); setup(['a_snapshot'], ['a_init', c, 1, 1, 0], ['a_set_frame', 20.0, 20.0, 20.0, 10.0]);
    rep_(32, () => pin('frame 1 framed', 'a_frame', 1));
  } else if (name === 'S4.fence4') {
    setup(['a_boot']);
    for (const [z, a] of [[1, 2], [2, 4], [92, 238], [1, 1]]) pin(`a_init 0 ${z} ${a} 1`, 'a_init', 0, z, a, 1);
    pin('a_frame 3', 'a_frame', 3);
    for (const [cx, cy, cz, h] of [[19.25, 20.0, 20.0, 0.5], [0.0, 0.0, 0.0, 0.5], [0.0, 0.0, 0.0, Infinity]]) { setup(['a_set_frame', cx, cy, cz, h]); pin(`a_set_frame; a_frame 1 (half ${h === Infinity ? 'inf' : h})`, 'a_frame', 1); }
  } else throw new Error(`no driver for script ${name}`);
  return steps;
}
function pinView(p) {
  const K = req(p, 'constants', 'pins');
  const scripts = req(p, 'scripts', 'pins').map((s, si) => {
    const nm = req(s, 'name', `scripts[${si}]`), cc = req(s, 'calls', `scripts[${si}] ${nm}`);
    const st = driver(nm, cc.map((c) => c.label));
    if (st.length !== cc.length) throw new Error(`pins: script ${nm}: the driver makes ${st.length} pinned calls, the pins list ${cc.length}`);
    st.forEach((q, i) => {
      if (q.label !== cc[i].label) throw new Error(`pins: script ${nm} step ${i}: driver label '${q.label}' != pinned label '${cc[i].label}'`);
      q.expect = normB(cc[i], `${nm} step ${i}`); req(cc[i], 'n', `${nm} step ${i}`);
    });
    return { name: nm, tier: s.tier, steps: st };
  });
  const d8 = req(p, 'dg8', 'pins'), ctx = 'dg8';
  const dg8 = {
    state: req(d8, 'state', ctx),
    a: { ...req(d8, 'a', ctx), build: normB(req(d8, 'a.build', ctx), 'dg8.a.build') },
    b: { ...req(d8, 'b', ctx), build: normB(req(d8, 'b.build', ctx), 'dg8.b.build') },
    d: { ...req(d8, 'd', ctx), build: normB(req(d8, 'd.build', ctx), 'dg8.d.build') },
    e: { ...req(d8, 'e', ctx), build: normB(req(d8, 'e.build', ctx), 'dg8.e.build'), row0: rowObj(req(d8, 'e.row0', ctx), 'dg8.e.row0') },
    f: req(d8, 'f', ctx),
  };
  req(dg8.a, 'refusal_calls', ctx); req(dg8.b, 'poke', ctx); req(dg8.d, 'poke', ctx); req(dg8.f, 'calls', ctx); req(dg8.f, 'accept_n0.build', ctx);
  dg8.f = { ...dg8.f, accept_n0: { ...dg8.f.accept_n0, build: normB(dg8.f.accept_n0.build, 'dg8.f.accept_n0.build') } };
  const wk = req(p, 'worked', 'pins');
  const worked = { ...wk, build: normB(req(wk, 'build', 'worked'), 'worked.build') };
  const dg9 = req(p, 'dg9', 'pins').map((c, i) => ({ ...c, build: normB(req(c, 'build', `dg9[${i}]`), `dg9[${i}].build`) }));
  return { K, zero: req(p, 'zero.digest', 'pins'), scripts, dg8, dg9, worked, e: (step) => step.expect };
}
let PV = null, pinsErr = null;
try { PV = pinView(JSON.parse(readFileSync(pinsPath, 'utf8'))); }
catch (e) { pinsErr = e.message; }

// ---- instantiate (shim from the module's own imports) ----------------------------------------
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
  const X = inst.exports;
  return { X, mem: X.memory };
}
const REQ = ['memory', 'draw_ptr', 'draw_tab', 'draw_count', 'draw_rows', 'draw_refusals', 'draw_dropped', 'draw_skipped', 'draw_zeroed', 'draw_digest', 'draw_set_cap', 'draw_test_put', 'draw_test_two_tiles'];

// ---- state readers ---------------------------------------------------------------------------
const dvOf = (mem) => new DataView(mem.buffer);
const stOf = (X) => ({ count: X.draw_count(), rows: X.draw_rows(), dropped: X.draw_dropped(), skipped: X.draw_skipped(), zeroed: X.draw_zeroed(), refusals: X.draw_refusals() });
function readRows(X, mem) {
  const n = X.draw_rows(), tab = X.draw_tab(), dv = dvOf(mem), out = [];
  for (let i = 0; i < Math.min(n, 64); i++) {
    const o = tab + 24 * i;
    out.push({ tile: dv.getBigUint64(o, true), first: dv.getUint32(o + 8, true), count: dv.getUint32(o + 12, true), layer: dv.getUint8(o + 16),
      screen: dv.getUint8(o + 17), kind: dv.getUint8(o + 18), pinned: dv.getUint8(o + 19), coarse: dv.getUint8(o + 20), pad: [dv.getUint8(o + 21), dv.getUint8(o + 22), dv.getUint8(o + 23)] });
  }
  return out;
}
const recBytes = (mem, count) => new Uint8Array(mem.buffer, DRAWBUF, Math.min(count, 65536) * REC);
const tagCount = (mem, base, n) => {          // tagged records: tag != 0 and kind in 1..10
  const dv = dvOf(mem); let t = 0;
  for (let i = 0; i < n; i++) { const o = base + i * REC; if (dv.getUint32(o + 44, true) !== 0 && dv.getUint8(o + 48) >= 1 && dv.getUint8(o + 48) <= 10) t++; }
  return t;
};
const nonFinite = (mem, count) => {            // f32 words 0..9 (bytes 0..39) of each record
  const dv = dvOf(mem); let bad = 0;
  for (let i = 0; i < Math.min(count, 65536); i++) for (let k = 0; k < 10; k++) { const x = dv.getFloat32(DRAWBUF + i * REC + 4 * k, true); if (x - x !== 0) bad++; }
  return bad;
};
// the host's fold (R5), JS side: rows from the table, bytes from ONE view's subarray (section 5)
function hostDigest(X, mem) {
  const base = X.draw_ptr(), n = X.draw_count(), tab = X.draw_tab(), rows = Math.min(X.draw_rows(), 64);
  const view = new Uint8Array(mem.buffer, base, DRAWBUF_BYTES);
  const sub = view.subarray(0, Math.min(n, 65536) * REC);
  const u = new Uint8Array(mem.buffer, tab, 24 * 64);
  let h = FNV_OFF;
  for (let i = 0; i < rows; i++) {
    const o = 24 * i;
    const first = u[o + 8] | (u[o + 9] << 8) | (u[o + 10] << 16) | (u[o + 11] << 24), cnt = (u[o + 12] | (u[o + 13] << 8) | (u[o + 14] << 16) | (u[o + 15] << 24)) >>> 0;
    h = fnvBytes(h, u.subarray(o, o + 8));                      // tile, 8 bytes LE
    h = fnvBytes(h, u.subarray(o + 18, o + 19));                // kind, 1 byte
    h = fnvBytes(h, u.subarray(o + 12, o + 16));                // count, 4 bytes LE
    h = fnvBytes(h, sub.subarray(first * REC, first * REC + cnt * REC));
  }
  return h;
}

// ---- running a pinned script step by step on a fresh instance ---------------------------------
async function runScript(sc, onStep, upTo = Infinity) {
  const I = await fresh();
  for (let i = 0; i < sc.steps.length && i <= upTo; i++) {
    const s = sc.steps[i];
    CTXV = `script ${sc.name} step ${i} (${s.label})`;
    for (const [fn, ...a] of s.calls) {
      if (typeof I.X[fn] !== 'function') throw new Error(`missing export ${fn}`);
      I.X[fn](...a);
    }
    if (onStep) onStep(i, s, I, 'calls');
    const ret = I.X[s.build]();
    if (onStep) onStep(i, s, I, 'built', ret);
  }
  return I;
}

// ============================ DG4b: the decoder (section 6a), a pure function of the bytes ==========================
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
          const ng = u32();                                               // local declarations first, never read as opcodes
          for (let g = 0; g < ng; g++) { u32(); const vt = u8[p++]; if (!(vt >= 0x7C && vt <= 0x7F)) err.push(`func ${f}: local type ${hexb(vt)}`); }
          while (p < bend) {
            const at = p; const o = u8[p++]; info.ops++;
            if (o === 0x40) { info.grow++; err.push(`func ${f} @${at}: opcode 0x40 (memory.grow)`); p++; continue; }
            if (!ACCEPT(o)) { err.push(`func ${f} @${at}: opcode ${hexb(o)} not accepted`); p = bend; break; }   // never skipped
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

// ============================ DG5: every existing gate and every pins digest ==============================
function dg5() {
  const bad = [], skipped = [];
  // The certified checks of each existing gate are its exit code, EXCEPT: gatel1.mjs runs with --no-speed (its LG5 is a quiet-machine
  // timing bar, not a certified bit check); gate.mjs needs the generated, uncommitted pins.json: absent = not run, reported, not red.
  const gates = [['gate.mjs', []], ['gate3.mjs', []], ['gate2.mjs', []], ['gate3n.mjs', []], ['gate4.mjs', []], ['gate1r.mjs', []], ['gate3p.mjs', ['--json']], ['gatel1.mjs', ['--no-speed']]];
  let nRun = 0;
  for (const [g, extra] of gates) {
    if (g === 'gate.mjs' && !existsSync(join(here, 'pins.json'))) { console.log('DG5 skip gate.mjs: pins.json absent: run the pin example (cargo run --release -p holon-kernel-ref --example pin); not counted'); skipped.push(g); continue; }
    const r = spawnSync('node', [join(here, g), wasmPath, ...extra], { encoding: 'utf8', timeout: 1200000 });
    nRun++;
    let ok = r.status === 0;
    if (g === 'gate3p.mjs') {                      // read as engine/ci-gates.sh does: last line is JSON, Q1 Q2 Q3 Q4 Q6 Q7 true; Q5 is recorded red (S1P_RESULTS.md), not counted
      let q = {}; try { q = JSON.parse(((r.stdout || '').trim().split('\n').pop()) || '{}'); } catch { /* unparsable */ }
      ok = ['Q1', 'Q2', 'Q3', 'Q4', 'Q6', 'Q7'].every((k) => q[k] === true);
      console.log(`DG5 ${ok ? 'ok' : 'FAIL'} gate3p.mjs Q1-Q4,Q6,Q7 ${ok ? 'true' : 'not all true'}; Q5 ${q.Q5 === true ? 'green' : 'recorded red, S1P_RESULTS.md'} (not counted)`);
      if (!ok) bad.push(g);
      continue;
    }
    if (!ok) bad.push(g);
    console.log(`DG5 ${ok ? 'ok' : 'FAIL'} ${g} exit ${r.status === null ? 'timeout' : r.status}`);
    if (!ok) for (const l of ((r.stdout || '') + (r.stderr || '')).split('\n').filter((q) => /FAIL|Error|error/.test(q)).slice(0, 6)) console.log(`DG5   | ${l.slice(0, 200)}`);
  }
  let nsum = 0;
  for (const f of readdirSync(here).filter((n) => /^pins.+\.sha256$/.test(n)).sort()) {
    for (const line of readFileSync(join(here, f), 'utf8').split('\n')) {
      const m = line.match(/^([0-9a-f]{64})\s+\*?(\S+)$/); if (!m) continue;
      if (m[2] === 'kernel.wasm' && wasmPath !== defaultWasm) continue;
      let h = 'missing'; try { h = createHash('sha256').update(readFileSync(join(here, m[2]))).digest('hex'); } catch { /* missing */ }
      nsum++;
      if (h !== m[1]) { bad.push(`${f}:${m[2]}`); console.log(`DG5 FAIL ${f} ${m[2]} recorded ${m[1].slice(0, 16)}.. actual ${h.slice(0, 16)}..`); }
    }
  }
  rep('DG5', bad.length === 0, `existing gates ${nRun - bad.filter((b) => b.endsWith('.mjs')).length}/${nRun} green (${skipped.length} not run: ${skipped.join(', ') || 'none'}), ${nsum} pins*.sha256 lines checked${bad.length ? '; red: ' + bad.join(', ') : ''}`);
}

// ============================ main ======================================================================
if (modErr) {
  console.log(`DG6 FAIL cannot compile the module: ${modErr}`);
  for (const l of LEAVES) if (l !== 'DG6') console.log(`${l} FAIL not run (no module)`);
  if (JSON_OUT) console.log(JSON.stringify(Object.fromEntries(LEAVES.map((l) => [l, false]))));
  process.exit(1);
}

// DG6 imports; DG4b decoder
{
  const imps = WebAssembly.Module.imports(module);
  rep('DG6', imps.length === 0, `import section has ${imps.length} entries${imps.length ? ' (' + imps.map((i) => `${i.module}.${i.name}`).join(', ') + ')' : ''}`);
  const d = decode(new Uint8Array(bytes));
  rep('DG4b', d.err.length === 0 && d.info.grow === 0, `decoder: ${d.info.funcs} functions, ${d.info.ops} opcodes read, memory.grow ${d.info.grow}, rejected ${d.err.length}${d.err.length ? ': ' + d.err.slice(0, 4).join('; ') : ''}`);
  if (DEC_HIST) {
    let revs = [];
    try { revs = execFileSync('git', ['-C', here, 'log', '--format=%H', '--', 'kernel.wasm'], { encoding: 'utf8' }).split('\n').filter(Boolean); } catch (e) { console.log(`DG4c FAIL git log: ${e.message}`); }
    let nOk = 0;
    for (const r of revs) {
      try {
        const b = execFileSync('git', ['-C', here, 'show', `${r}:./kernel.wasm`], { maxBuffer: 1 << 28 });
        const dd = decode(new Uint8Array(b));
        if (dd.err.length === 0) nOk++; console.log(`DG4c ${dd.err.length === 0 ? 'ok' : 'FAIL'} ${r.slice(0, 10)} ${dd.info.funcs} functions, ${dd.info.ops} opcodes${dd.err.length ? ': ' + dd.err[0] : ''}`);
      } catch (e) { console.log(`DG4c FAIL ${r.slice(0, 10)} ${e.message}`); }
    }
    console.log(`DG4c decoder over earlier committed kernel.wasm: ${nOk}/${revs.length} clean (reported, not a leaf)`);
  }
}

let missing = [];
try { const I0 = await fresh(); missing = REQ.filter((n) => !(n in I0.X)); } catch (e) { missing = [`instantiate: ${e.message}`]; }
const usable = missing.length === 0 && PV !== null;
if (missing.length) console.log(`regime FAIL missing exports or instantiation: ${missing.join(', ')}`);
if (pinsErr) console.log(`pins FAIL cannot read ${pinsPath}: ${pinsErr}`);

if (usable) {
  // ---- DG1 DG2 DG3 DG8c over every script, every step ---------------------------------------
  let nonFiniteTotal = 0, nSteps = 0;
  for (const sc of PV.scripts) {
    const nst = { DG1: 0, DG2: 0, DG3: 0 }; let nsteps = 0;
    const qrep = (id, ok, what) => { if (!ok) nst[id]++; rep(id, ok, what, true); };
    try {
      await runScript(sc, (i, s, I, phase, ret) => {
        if (phase !== 'built') return;
        nsteps++;
        const { X, mem } = I, e = PV.e(s), tag = `${sc.name}#${i}`; nSteps++;
        const st = stOf(X), rows = readRows(X, mem);
        // DG1 bytes
        const n = st.count; let okB = n === e.count && ret === e.count;
        let bm = '';
        if (okB) {
          const rb = recBytes(mem, n);
          if (e.bytes_hex !== undefined) { okB = toHexBytes(rb) === String(e.bytes_hex).toLowerCase(); bm = `bytes_hex ${rb.length} bytes`; }
          else { const g = fnvBytes(FNV_OFF, rb); okB = g === big(e.bytes_fnv); bm = `bytes_fnv got ${hx(g)} want ${e.bytes_fnv}`; }
        }
        qrep('DG1', okB, `${tag} count ${n} (build returned ${ret}) want ${e.count}; ${bm}`);
        // DG2 digest
        const dg = BigInt.asUintN(64, X.draw_digest());
        qrep('DG2', dg === big(e.digest), `${tag} digest got ${hx(dg)} want ${e.digest}`);
        // DG3 rows (every field), prefix sums, no count-0 row, pad zero, and the four counters
        const bad = [];
        if (st.rows !== e.rows.length) bad.push(`rows ${st.rows} want ${e.rows.length}`);
        let run = 0;
        rows.forEach((r, k) => {
          const w = e.rows[k]; if (!w) return;
          for (const f of ['first', 'count', 'layer', 'screen', 'kind', 'pinned', 'coarse']) if (r[f] !== w[f]) bad.push(`row ${k} ${f} ${r[f]} want ${w[f]}`);
          if (r.tile !== big(w.tile)) bad.push(`row ${k} tile ${hx(r.tile)} want ${w.tile}`);
          if (r.first !== run) bad.push(`row ${k} first ${r.first} not the prefix sum ${run}`);
          if (r.count === 0) bad.push(`row ${k} count 0`);
          if (r.pad.some((b) => b !== 0)) bad.push(`row ${k} pad nonzero`);
          run += r.count;
        });
        if (run !== st.count) bad.push(`sum of counts ${run} != draw_count ${st.count}`);
        for (const f of ['dropped', 'skipped', 'zeroed', 'refusals']) if (st[f] !== e[f]) bad.push(`${f} ${st[f]} want ${e[f]}`);
        qrep('DG3', bad.length === 0, `${tag} ${st.rows} rows, counters d${st.dropped} s${st.skipped} z${st.zeroed} r${st.refusals}${bad.length ? '; ' + bad.slice(0, 4).join('; ') : ''}`);
        nonFiniteTotal += nonFinite(mem, st.count);
      });
      for (const g of ['DG1', 'DG2', 'DG3']) if (nst[g] === 0) rep(g, true, `${sc.name}: ${nsteps} states compared`);
    } catch (e) { for (const g of ['DG1', 'DG2', 'DG3']) rep(g, false, `${sc.name} ${trapMsg(e)}`); }
  }
  rep('DG8c', nSteps > 0 && nonFiniteTotal === 0, `non-finite f32 in bytes 0..39 of every copy-path record over ${nSteps} scripted states: ${nonFiniteTotal}`);

  // ---- DG4a growth: byteLength before and after 1000 builds ------------------------------------
  try {
    const sc = PV.scripts[0]; const last = sc.steps[sc.steps.length - 1];
    const I = await runScript(sc, null);
    const b0 = I.mem.buffer.byteLength;
    for (let i = 0; i < 1000; i++) I.X[last.build]();
    const b1 = I.mem.buffer.byteLength;
    rep('DG4a', b0 === b1 && b0 === PAGES * 65536, `byteLength before ${b0} after 1000 builds ${b1} (${b1 / 65536} pages, want ${PAGES})`);
  } catch (e) { rep('DG4a', false, trapMsg(e)); }

  // ---- DG7 a host that follows section 5 ------------------------------------------------------
  let demos = 0, dg7bad = 0, dg7n = 0;
  for (const sc of PV.scripts) {
    try {
      let prev = null;
      await runScript(sc, (i, s, I, phase) => {
        if (phase !== 'calls') return;
        const { X, mem } = I, e = PV.e(s), want = big(e.digest);
        if (i > 0) {                                   // the frame has run, the build has not: a host that stops here draws the previous build
          const stale = hostDigest(X, mem);
          if (stale !== prev || (prev !== want && stale === want)) { dg7bad++; console.log(`DG7 FAIL ${sc.name}#${i} stale view hash ${hx(stale)} expected the previous build's ${hx(prev)}`); }
          if (prev !== want) demos++;
        }
        if (!SKIP_BUILD) X[s.build]();                 // (plant P11 skips it)
        const h = hostDigest(X, mem); dg7n++;
        const own = BigInt.asUintN(64, X.draw_digest());
        const ok = h === want && (SKIP_BUILD || h === own);
        if (!ok) { dg7bad++; console.log(`DG7 FAIL ${sc.name}#${i} host hash ${hx(h)} want ${e.digest} (draw_digest ${hx(own)})`); }
        prev = want;
      }, Infinity);
    } catch (e) { dg7bad++; console.log(`DG7 FAIL ${sc.name} ${trapMsg(e)}`); }
  }
  rep('DG7', dg7bad === 0 && dg7n > 0 && demos > 0, `host hash (JS fold, one view, subarray) equals the pin at ${dg7n} states; stale-view demonstrations ${demos} (need >= 1); problems ${dg7bad}`);

  // ---- DG2 also: a fresh instance's digest is the basis -----------------------------------------
  try { const { X } = await fresh(); const z = BigInt.asUintN(64, X.draw_digest()); rep('DG2', z === big(PV.zero), `fresh instance (zero rows) digest ${hx(z)} want ${PV.zero}`); } catch (e) { rep('DG2', false, trapMsg(e)); }

  // ---- DG8 capacity -----------------------------------------------------------------------------
  // cmpBuilt: compare the instance's draw state with a pinned B; strings starting 'bytes' are byte mismatches (reported under DG1 too)
  const cmpBuilt = (X, mem, Bp, ret) => {
    const st = stOf(X), rows = readRows(X, mem), bad = [];
    if (ret !== undefined && ret !== Bp.ret) bad.push(`ret ${ret} want ${Bp.ret}`);
    for (const f of ['count', 'dropped', 'skipped', 'zeroed', 'refusals']) if (st[f] !== Bp[f]) bad.push(`${f} ${st[f]} want ${Bp[f]}`);
    if (rows.length !== Bp.rows.length) bad.push(`rows ${rows.length} want ${Bp.rows.length}`);
    rows.forEach((r, k) => { const w = Bp.rows[k]; if (!w) return; for (const f of ['first', 'count', 'layer', 'screen', 'kind', 'pinned', 'coarse']) if (r[f] !== w[f]) bad.push(`row ${k} ${f} ${r[f]} want ${w[f]}`); if (r.tile !== big(w.tile)) bad.push(`row ${k} tile ${hx(r.tile)} want ${w.tile}`); });
    const dg = BigInt.asUintN(64, X.draw_digest()); if (dg !== big(Bp.digest)) bad.push(`digest ${hx(dg)} want ${Bp.digest}`);
    const rb = recBytes(mem, st.count), fn = fnvBytes(FNV_OFF, rb);
    if (fn !== big(Bp.bytes_fnv)) bad.push(`bytes_fnv ${hx(fn)} want ${Bp.bytes_fnv}`);
    if (Bp.bytes !== undefined && toHexBytes(rb) !== Bp.bytes) bad.push('bytes differ from the pinned hex');
    return bad;
  };
  const sumTxt = (bad) => bad.length ? '; ' + bad.slice(0, 4).join('; ') : '';
  try {
    const D8 = PV.dg8, src = PV.K.marks3, ST = D8.state;
    const sc = PV.scripts.find((q) => q.name === ST.script);
    if (!sc) throw new Error(`dg8.state.script ${ST.script} not among the scripts`);
    const idx = ST.frame - 1, build = sc.steps[idx].build, n = ST.n;
    const I = await runScript(sc, null, idx);
    const { X, mem } = I, B = () => X[build]();
    CTXV = 'dg8';
    const pk8 = (o, v) => dvOf(mem).setUint8(o, v), pk32 = (o, v) => dvOf(mem).setUint32(o, v, true);
    // (a)
    {
      const A = D8.a, bad = [];
      if (toHexBytes(new Uint8Array(mem.buffer, src, n * REC)) !== ST.marks) bad.push('native state differs from dg8.state.marks');
      if (tagCount(mem, src, n) !== ST.tagged || !(n > 4)) bad.push(`tagged ${tagCount(mem, src, n)} want ${ST.tagged}, n ${n}`);
      const srcTags = tagCount(mem, src, n);
      const sr = X.draw_set_cap(A.cap); if (sr !== A.set_cap_ret) bad.push(`set_cap(${A.cap}) ${sr}`);
      const c = B(); bad.push(...cmpBuilt(X, mem, A.build, c));
      const tb = tagCount(mem, DRAWBUF, X.draw_count()); if (srcTags < 1 || tb !== srcTags) bad.push(`tagged present ${tb} of ${srcTags}`);
      for (const rc of A.refusal_calls) { const r = X.draw_set_cap(rc.arg); if (r !== rc.ret || X.draw_refusals() !== rc.refusals) bad.push(`set_cap(${rc.arg}) ${r} refusals ${X.draw_refusals()} want ${rc.ret}, ${rc.refusals}`); }
      const c2 = B(); if (c2 !== A.cap_after || X.draw_dropped() !== A.build.dropped) bad.push(`after the refusals: count ${c2} want ${A.cap_after}, dropped ${X.draw_dropped()} want ${A.build.dropped}`);
      const back = X.draw_set_cap(65536); if (back !== A.restore_ret) bad.push(`restore ${back}`);
      rep('DG8a', bad.length === 0, `n ${n}, cap ${A.cap}: build returned ${c}, dropped ${A.build.dropped}, clamps ${A.refusal_calls.map((r) => r.arg).join(', ')} refused, restore ${back}${sumTxt(bad)}`);
    }
    // (b) and the contract's worked example
    {
      const Bb = D8.b, bad = [], o = src + Bb.poke.record * REC + Bb.poke.offset, orig = dvOf(mem).getUint8(o);
      B(); pk8(o, Bb.poke.value); const c = B(); bad.push(...cmpBuilt(X, mem, Bb.build, c)); pk8(o, orig);
      const wk = PV.worked; const J = await fresh();
      const dvj = dvOf(J.mem);
      wk.records.forEach((h, k) => { for (let q = 0; q < REC; q++) dvj.setUint8(src + k * REC + q, parseInt(h.slice(2 * q, 2 * q + 2), 16)); });
      const wr = J.X.draw_set_cap(wk.cap); const wret = J.X.draw_test_two_tiles(src, wk.n0, src + wk.n0 * REC, wk.n1);
      const wbad = cmpBuilt(J.X, J.mem, wk.build, wret); if (wr !== 1) wbad.push(`set_cap ${wr}`);
      rep('DG8b', bad.length === 0 && wbad.length === 0, `record ${Bb.poke.record} byte ${Bb.poke.offset} poked to ${Bb.poke.value}: count ${X.draw_count()} skipped ${X.draw_skipped()} dropped ${X.draw_dropped()}${sumTxt(bad)}; worked example (cap ${wk.cap}): ret ${wret}${sumTxt(wbad)}`);
      rep('DG1', !bad.some((q) => q.startsWith('bytes')), 'DG8b poke build (default cap 65536): the copied bytes equal the referee\'s');
      rep('DG8a', !wbad.some((q) => q.startsWith('bytes')), `worked example (cap ${wk.cap}): the copied bytes equal the referee's`);
      B();
    }
    // (d)
    {
      const Dd = D8.d, bad = [], o = src + Dd.poke.record * REC + Dd.poke.offset, orig = dvOf(mem).getUint32(o, true);
      pk32(o, Dd.poke.value);
      const tg = tagCount(mem, Dd.src0, Dd.n0) + tagCount(mem, Dd.src1, Dd.n1); if (tg !== Dd.t_total) bad.push(`T ${tg} want ${Dd.t_total}`);
      if (!(Dd.n0 >= 3 && Dd.n1 >= 2 && n >= Dd.n0 + 2)) bad.push('sizes');
      const cr = X.draw_set_cap(Dd.cap); if (cr !== 1) bad.push(`set_cap ${cr}`);
      const r = X.draw_test_two_tiles(Dd.src0, Dd.n0, Dd.src1, Dd.n1); bad.push(...cmpBuilt(X, mem, Dd.build, r));
      if (r !== Dd.ret) bad.push(`ret ${r} want ${Dd.ret}`);
      const tb = tagCount(mem, DRAWBUF, X.draw_count()); if (tb !== Dd.t_total) bad.push(`tagged present ${tb} of ${Dd.t_total}`);
      const back = X.draw_set_cap(65536); if (back !== Dd.restore_ret) bad.push(`restore ${back}`); pk32(o, orig);
      rep('DG8d', bad.length === 0, `cap ${Dd.cap}, T ${tg}, n0 ${Dd.n0} n1 ${Dd.n1}: returned ${r} want ${Dd.ret}, count ${X.draw_count()} dropped ${X.draw_dropped()} want ${Dd.build.dropped}${sumTxt(bad)}`);
    }
    // (e)
    {
      const Ee = D8.e, bad = [], N = Ee.n, u = new Uint8Array(mem.buffer), dv = dvOf(mem);
      for (let i = 0; i < N; i++) { const o = Ee.src0 + i * REC; u.fill(0, o, o + REC); dv.setFloat32(o, i, true); u[o + 40] = u[o + 41] = u[o + 42] = u[o + 43] = 255; u[o + 48] = 1; }
      const tabBefore = new Uint8Array(mem.buffer, DRAWTAB + 0x18, 0x600 - 0x18).slice();
      const r = X.draw_test_two_tiles(Ee.src0, N, Ee.src0, 0); bad.push(...cmpBuilt(X, mem, Ee.build, r));
      if (r !== Ee.ret) bad.push(`ret ${r} want ${Ee.ret}`);
      const r0 = readRows(X, mem)[0], w0 = Ee.row0;
      if (!r0 || r0.tile !== big(w0.tile) || r0.first !== w0.first || r0.count !== w0.count) bad.push('row 0 differs');
      const last = toHexBytes(new Uint8Array(mem.buffer, DRAWBUF + Ee.last_index * REC, REC)); if (last !== Ee.last) bad.push(`last record ${last.slice(0, 24)}.. want ${Ee.last.slice(0, 24)}..`);
      if (!same(tabBefore, new Uint8Array(new Uint8Array(mem.buffer, DRAWTAB + 0x18, 0x600 - 0x18)))) bad.push('DRAWTAB rows 1..63 changed');
      rep('DG8e', bad.length === 0, `${N} kind-1 records: returned ${r} want ${Ee.ret}, count ${X.draw_count()}, dropped ${X.draw_dropped()} want ${Ee.build.dropped}, rows ${X.draw_rows()}${sumTxt(bad)}`);
    }
    // (f)
    {
      const F = D8.f, bad = [];
      F.calls.forEach((c, i) => {
        const r = X.draw_test_two_tiles(c.src0, c.n0, c.src1, c.n1), st = stOf(X);
        for (const f of ['count', 'rows', 'dropped', 'skipped', 'zeroed', 'refusals']) if (st[f] !== c[f]) bad.push(`call ${i} ${f} ${st[f]} want ${c[f]}`);
        if (r !== c.ret) bad.push(`call ${i} ret ${r} want ${c.ret}`);
      });
      const ac = F.accept_n0, r = X.draw_test_two_tiles(ac.src0, ac.n0, ac.src1, ac.n1); bad.push(...cmpBuilt(X, mem, ac.build, r).map((q) => 'accept_n0 ' + q));
      rep('DG8f', bad.length === 0, `${F.calls.length} refused calls (overlap, negative n, negative-i32 src0) return -1 with count 0, rows 0 and untouched counters after DG8a-e on one instance; accept_n0 returns ${r}${sumTxt(bad)}`);
    }
  } catch (e) { for (const g of ['DG8a', 'DG8b', 'DG8d', 'DG8e', 'DG8f']) if (!ran.has(g)) rep(g, false, trapMsg(e)); }

  // ---- DG9 the put path ------------------------------------------------------------------------
  const DG9GATE = { finite: 'DG9i', kind1: 'DG9i', underflow_ay: 'DG9i', nan_px_inf_sy: 'DG9ii', neg_inf_angle: 'DG9ii', huge_ax: 'DG9iii', f32_overflow_pz: 'DG9iii', kind0: 'DG9iv', kind11: 'DG9iv' };
  try {
    const { X, mem } = await fresh();
    for (const c of PV.dg9) {
      CTXV = `dg9 case ${c.case}`;
      const gate = DG9GATE[c.case]; if (!gate) throw new Error(`dg9 case ${c.case} has no gate assigned`);
      const ret = X.draw_test_put(c.kind, big(c.tile), ...c.args.map(fromHex));
      const bad = cmpBuilt(X, mem, c.build, ret);
      if (c.ret !== c.build.ret) bad.push('pins: ret differs from build.ret');
      if (c.ref !== null && c.ref !== undefined) { const got = toHexBytes(new Uint8Array(mem.buffer, DRAWBUF, REC)); if (got !== c.ref) bad.push('52 bytes differ from Instance::pack_as'); }
      rep(gate, bad.length === 0, `${c.case} (kind ${c.kind}): returned ${ret} want ${c.ret}, count ${X.draw_count()}, zeroed ${X.draw_zeroed()} want ${c.build.zeroed}, refusals ${X.draw_refusals()}${sumTxt(bad)}`);
    }
  } catch (e) { for (const g of ['DG9i', 'DG9ii', 'DG9iii', 'DG9iv']) if (!ran.has(g)) rep(g, false, trapMsg(e)); }
} else {
  for (const l of LEAVES) if (!ran.has(l) && l !== 'DG5') rep(l, false, 'not run (' + (missing.length ? 'regime' : 'no pins') + ')');
}

if (!NO_DG5) { try { dg5(); } catch (e) { rep('DG5', false, trapMsg(e)); } }

// ---- verdict ------------------------------------------------------------------------------------
const want = LEAVES.filter((l) => !(NO_DG5 && l === 'DG5'));
const summary = Object.fromEntries(want.map((l) => [l, ran.has(l) && results.get(l) === true]));
const nOk = Object.values(summary).filter(Boolean).length;
for (const l of want) if (!summary[l]) console.log(`${l} FAIL ${ran.has(l) ? 'at least one check above failed' : 'never ran'}`);
console.log(`draw gates: ${nOk}/${want.length} leaves green${NO_DG5 ? ' (DG5 skipped by --no-dg5)' : ''}: ${nOk === want.length ? 'PASS' : 'FAIL'}`);
if (JSON_OUT) console.log(JSON.stringify(summary));
process.exit(nOk === want.length ? 0 : 1);
