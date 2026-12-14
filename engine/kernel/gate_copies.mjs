// The gates of tier COPIES (SPEC_COPIES.md section 9): G-C0 to G-C7, each with its number and verdict.
// usage: node gate_copies.mjs [kernel_copies.wasm] [--only G-C1,G-C2] [--no-time] [--referee-time FILE]
//   Reads ./pins_copies.json, ./pins_copies_marks.bin, ./pins_copies_cells.bin, ./pins_copies_tail.bin (the
//   example pin_copies writes them) and ./kernel.wasm (tier S1P). G-C7's referee time is read from
//   ./build/time_copies.txt (the example time_copies writes it). Exit 0 only when every gate run is green.
import { readFileSync, existsSync, openSync, readSync, closeSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { performance } from 'node:perf_hooks';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const optv = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : d; };
const skip = new Set(); for (const n of ['--only', '--referee-time']) { const i = argv.indexOf(n); if (i >= 0) { skip.add(i); skip.add(i + 1); } }
const wasmPath = argv.find((a, i) => !a.startsWith('--') && !skip.has(i)) ?? join(here, 'kernel_copies.wasm');
const only = optv('--only', null)?.split(',');
const want = (id) => !only || only.includes(id);
const noTime = argv.includes('--no-time');
const refTimePath = optv('--referee-time', join(here, 'build', 'time_copies.txt'));

// ---- layout (section 2) --------------------------------------------------------------------------------------
const L = 38, C = 19, NS = L * L * L, SITE = 256;
const BLOCKS = 0x40, LOG = 0x80, OUT = 0x100, STYLE = 0x400, PAINT = 0x500, CELLS = 0x10000, MARKS = 0x1AF0000;
const MAXM = 41168, MB = 52, CELLS_BYTES = NS * SITE, PAGES = 464, MEM = PAGES * 65536;
const GAPS = [[0x00C8, 0x0100], [0x0300, 0x0400], [0x0480, 0x0500], [0x0520, 0x10000], [0xD75800, 0xD80000], [0x1AE5800, 0x1AF0000], [0x1CFAA40, MEM]];
const EXPORTS = ['memory', 'cp_init', 'cp_set_read', 'cp_frame', 'cp_back', 'cp_marks', 'cp_marks_ptr', 'cp_mark_count', 'cp_digest',
  'cp_cells_digest', 'cp_out', 'cp_t', 'cp_alike', 'cp_style', 'cp_paint', 'cp_style_reset', 'cp_set_budget'];
const addr = (i, j, v, l) => CELLS + SITE * i + 64 * j + 16 * v + 8 * l;
const site = (x, y, z) => x + L * (y + L * z);

// ---- bits ------------------------------------------------------------------------------------------------------
const bb = new BigUint64Array(1), ff = new Float64Array(bb.buffer);
const F = (s) => { bb[0] = BigInt('0x' + s); return ff[0]; };
const hexOf = (x) => { ff[0] = x; return bb[0].toString(16).padStart(16, '0'); };
const same = (x, y) => hexOf(x) === hexOf(y);
const h64 = (v) => BigInt.asUintN(64, v).toString(16).padStart(16, '0');
const fmt = (x) => (x === 0 ? '0' : Math.abs(x).toExponential(2));
// FNV-1a 64 over a byte array, in four 16-bit limbs (the prime is 2^40 + 0x1b3)
const fnv64 = (u8) => {
  let h0 = 0x2325, h1 = 0x8422, h2 = 0x9ce4, h3 = 0xcbf2;
  for (let k = 0; k < u8.length; k++) {
    h0 ^= u8[k];
    const r0 = h0 * 0x1b3, r1 = h1 * 0x1b3 + (r0 >>> 16), r2 = h2 * 0x1b3 + h0 * 0x100 + Math.floor(r1 / 65536), r3 = h3 * 0x1b3 + h1 * 0x100 + Math.floor(r2 / 65536);
    h0 = r0 & 0xffff; h1 = r1 & 0xffff; h2 = r2 & 0xffff; h3 = r3 & 0xffff;
  }
  return ((BigInt(h3) << 48n) | (BigInt(h2) << 32n) | (BigInt(h1) << 16n) | BigInt(h0)).toString(16).padStart(16, '0');
};

// a module the host refuses to compile is reported by G-C0 and no other gate can run on it
let module = null, compileError = null;
try { module = new WebAssembly.Module(readFileSync(wasmPath)); } catch (e) { compileError = e.message; }
const fresh = () => new WebAssembly.Instance(module, {}).exports;
const results = [];
const report = (id, ok, number) => { results.push(ok); console.log(`${id}: ${ok ? 'GREEN' : 'RED'}  ${number}`); };
const dv = (X) => new DataView(X.memory.buffer);
const u8 = (X) => new Uint8Array(X.memory.buffer);
const out = (X, k) => X.cp_out(k);
const lane = (X, i, j, v, l) => dv(X).getFloat64(addr(i, j, v, l), true);
const rhoAt = (X, i, v, l) => { const a = lane(X, i, 0, v, l), b = lane(X, i, 1, v, l), c = lane(X, i, 2, v, l), d = lane(X, i, 3, v, l); return ((a * a + b * b) + c * c) + d * d; };
// the copies' lanes (vectors 0 to 2, both lanes) of the box, as a byte image
const copiesImage = (X) => { const m = u8(X), o = new Uint8Array(NS * 4 * 48); for (let i = 0; i < NS; i++) for (let j = 0; j < 4; j++) o.set(m.subarray(addr(i, j, 0, 0), addr(i, j, 0, 0) + 48), (i * 4 + j) * 48); return o; };
const laneEq = (A, B, v, l) => { for (let i = 0; i < NS; i++) for (let j = 0; j < 4; j++) { const o = (i * 4 + j) * 48 + 16 * v + 8 * l; for (let b = 0; b < 8; b++) if (A[o + b] !== B[o + b]) return false; } return true; };
const sceneStream = (X, u) => { X.cp_init(1); for (let f = 0; f < 9; f++) { if (f === 3) X.cp_set_read(0, u); if (f === 6) X.cp_set_read(1, u); X.cp_frame(1); } };

// ---- G-C0, the build and the instructions -------------------------------------------------------------------------
if (want('G-C0')) {
  const v = spawnSync('wasm-tools', ['validate', '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types', wasmPath], { encoding: 'utf8' });
  const accepted = v.status === 0;
  const imports = module ? WebAssembly.Module.imports(module).length : -1;
  const names = module ? WebAssembly.Module.exports(module).map((e) => e.name).sort() : [];
  const exact = names.length === EXPORTS.length && [...EXPORTS].sort().every((n, i) => n === names[i]);
  let pages = 0, grows = true;
  if (module) { const X = fresh(); pages = X.memory.buffer.byteLength / 65536; try { X.memory.grow(1); } catch { grows = false; } }
  const ALLOW = new Set(['block', 'loop', 'br', 'br_if', 'if', 'else', 'end', 'call', 'return', 'select', 'drop',
    'local.get', 'local.set', 'local.tee', 'global.get',
    ...['const', 'add', 'sub', 'mul', 'and', 'or', 'xor', 'shl', 'shr_s', 'div_s', 'rem_s', 'eq', 'ne', 'eqz', 'lt_s', 'le_s', 'gt_s', 'ge_s', 'lt_u', 'ge_u', 'load', 'store', 'store8', 'load8_u', 'trunc_f64_u'].map((s) => 'i32.' + s),
    ...['const', 'xor', 'mul', 'extend_i32_u', 'load', 'load8_u', 'store'].map((s) => 'i64.' + s),
    ...['const', 'add', 'sub', 'mul', 'div', 'sqrt', 'eq', 'ne', 'gt', 'ge', 'le', 'lt', 'convert_i32_s', 'load', 'store'].map((s) => 'f64.' + s),
    'f32.demote_f64', 'f32.store', 'v128.load', 'v128.store', 'v128.const', 'v128.xor', 'v128.or', 'v128.any_true',
    'f64x2.splat', 'f64x2.add', 'f64x2.sub', 'f64x2.mul', 'f64x2.div', 'i8x16.shuffle']);
  const KEEP = '0 1 2 3 4 5 6 7 24 25 26 27 28 29 30 31', SWAP = '8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7';
  // the census reads the text of the module as built, or, for a module the validator refused, as parsed
  const p = spawnSync('wasm-tools', ['print', wasmPath], { encoding: 'utf8', maxBuffer: 1 << 28 });
  const count = new Map(); const bad = new Map(); let badShuffle = 0;
  for (const raw of p.stdout.split('\n')) {
    const line = raw.trim().replace(/;;.*$/, '').trim();
    if (!line || line.startsWith('(') || line.startsWith(')')) continue;
    const tok = line.split(/\s+/)[0].replace(/\)+$/, '');
    if (!/^[a-z]/.test(tok)) continue;
    count.set(tok, (count.get(tok) || 0) + 1);
    if (!ALLOW.has(tok)) bad.set(tok, (bad.get(tok) || 0) + 1);
    if (tok === 'i8x16.shuffle') { const imm = line.split(/\s+/).slice(1, 17).join(' '); if (imm !== KEEP && imm !== SWAP) badShuffle++; }
  }
  const census = [...count.entries()].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', ');
  console.log(`G-C0 census: ${census}`);
  const ok = accepted && imports === 0 && pages === PAGES && !grows && exact && bad.size === 0 && badShuffle === 0 && p.status === 0;
  report('G-C0 build', ok && !compileError, `${compileError ? `the host refuses to compile it (${compileError.slice(0, 120)}); ` : ''}validator ${accepted ? 'accepts' : 'refuses'}; ${imports} imports; ${pages} pages, ${grows ? 'grows' : 'fixed'}; ${names.length} exports${exact ? ', section 8 exactly' : ` (not section 8's: ${names.filter((n) => !EXPORTS.includes(n))})`}; ` +
    `${count.size} instructions, ${bad.size} outside the list${bad.size ? ` (${[...bad.entries()].map(([k, n]) => `${k} ${n}`).join(', ')})` : ''}; ${count.get('i8x16.shuffle') || 0} shuffles, ${badShuffle} with another immediate`);
}

if (compileError) { console.log('COPIES: the module does not compile; G-C1 to G-C7 not run'); process.exit(1); }

// ---- G-C1, the referee in every bit -------------------------------------------------------------------------------
const pins = existsSync(join(here, 'pins_copies.json')) ? readFileSync(join(here, 'pins_copies.json'), 'utf8').split('\n').filter((x) => x) : null;
const head = pins ? JSON.parse(pins[0]) : null;
if (want('G-C1')) {
  if (!pins) report('G-C1 referee', false, 'no pin file');
  else {
    const fdM = openSync(join(here, 'pins_copies_marks.bin'), 'r'), fdC = openSync(join(here, 'pins_copies_cells.bin'), 'r'), fdT = openSync(join(here, 'pins_copies_tail.bin'), 'r');
    const read = (fd, off, len) => { const b = Buffer.alloc(len); readSync(fd, b, 0, len, off); return b; };
    let calls = 0, bad = 0, first = null, gapsBad = 0, tailBad = 0, cellsBad = 0;
    const ks = [-1, ...Array.from({ length: 44 }, (_, i) => i), 63, 64];
    for (let li = 1; li < pins.length; li++) {
      const s = JSON.parse(pins[li]);
      const X = fresh(); const prev = {};
      s.calls.forEach((c, ci) => {
        calls++;
        const miss = (w) => { bad++; if (!first) first = `script ${s.script} call ${ci} (${c.fn}): ${w}`; };
        if (s.trapped) return;
        const args = c.args.map((a) => (typeof a === 'string' ? F(a) : a));
        let ret;
        try { ret = X[c.fn](...args); } catch (e) { s.trapped = true; miss(`trap: ${e.message}`); return; }
        if (c.ret !== undefined && ret !== c.ret) miss(`result ${ret} against ${c.ret}`);
        const m = u8(X), mc = dv(X).getInt32(16, true);
        for (const [name, base, len] of [['header', 0, 64], ['blocks', BLOCKS, 64], ['log', LOG, 72], ['out', OUT, 512], ['style', STYLE, 128], ['paint', PAINT, 32]]) {
          const w = c[name] === '=' ? prev[name] : Buffer.from(c[name], 'base64'); prev[name] = w;
          for (let k = 0; k < len; k++) if (m[base + k] !== w[k]) { miss(`${name} byte ${k}`); break; }
        }
        const wm = c.marks === '=' ? prev.marks : read(fdM, c.marks[0], c.marks[1]); prev.marks = wm;
        if (wm.length !== mc * MB) miss(`marks: ${mc} records against ${wm.length / MB}`);
        else for (let k = 0; k < wm.length; k++) if (m[MARKS + k] !== wm[k]) { miss(`marks: record ${Math.floor(k / MB)}, byte ${k % MB}`); break; }
        if (h64(X.cp_digest()) !== c.digest) miss('cp_digest');
        let q = 0; for (let v = 0; v < 4; v++) for (let l = 0; l < 2; l++) { if (h64(X.cp_cells_digest(v, l)) !== c.cells[q]) miss(`cp_cells_digest(${v}, ${l})`); q++; }
        ks.forEach((k, j) => { if (hexOf(X.cp_out(k)) !== c.cp_out[j]) miss(`cp_out(${k})`); });
      });
      // after the last call: CELLS whole, the gaps, MARKS whole
      const m = u8(X);
      const wc = read(fdC, s.script * CELLS_BYTES, CELLS_BYTES);
      for (let k = 0; k < CELLS_BYTES; k++) if (m[CELLS + k] !== wc[k]) { cellsBad++; if (!first) first = `script ${s.script}: CELLS byte ${k}`; break; }
      for (const [a, b] of GAPS) for (let k = a; k < b; k++) if (m[k] !== 0) { gapsBad++; if (!first) first = `script ${s.script}: gap byte 0x${k.toString(16)}`; break; }
      const wt = read(fdT, s.script * MAXM * MB, MAXM * MB);
      for (let k = 0; k < MAXM * MB; k++) if (m[MARKS + k] !== wt[k]) { tailBad++; if (!first) first = `script ${s.script}: MARKS region byte ${k}`; break; }
    }
    closeSync(fdM); closeSync(fdC); closeSync(fdT);
    report('G-C1 referee', bad + gapsBad + tailBad + cellsBad === 0 && calls > 0,
      `${calls} calls of ${pins.length - 1} scripts, ${bad} differing; CELLS whole after the last call: ${pins.length - 1 - cellsBad} of ${pins.length - 1} equal; MARKS whole: ${pins.length - 1 - tailBad} equal; gaps zero in ${pins.length - 1 - gapsBad}${first ? `; first: ${first}` : ''}`);
  }
}

// ---- G-C2, S1P on every copy, read off -----------------------------------------------------------------------------
const S1P = () => { const S = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(join(here, 'kernel.wasm'))), {}).exports; S.w3_init(); S.w3_cycle(1); S.w3_set_budget(65536, 262144); return S; };
if (want('G-C2')) {
  try {
  const X = fresh(); X.cp_init(3);
  const S = S1P();
  let comps = 0, bad = 0, first = null;
  const miss = (w) => { bad++; if (!first) first = w; };
  for (let f = 1; f <= 9; f++) {
    X.cp_frame(1); S.w3_frame(1);
    const sv = new DataView(S.memory.buffer), sm = new Uint8Array(S.memory.buffer);
    const C3 = 0x100000;
    // S1P outside the box is zero
    let outside = 0;
    for (let z = 0; z < 64; z++) for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
      if (x >= 13 && x < 51 && y >= 13 && y < 51 && z >= 13 && z < 51) continue;
      const o = C3 + 32 * (x + 64 * (y + 64 * z));
      for (let b = 0; b < 32; b++) if (sm[o + b] !== 0) { outside++; break; }
    }
    if (outside) miss(`frame ${f}: ${outside} S1P sites outside the box hold weight`);
    for (let v = 0; v < 3; v++) {
      comps++;
      const img = new Uint8Array(64 * 64 * 64 * 32);
      let eq = true;
      for (let z = 0; z < L; z++) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
        const i = site(x, y, z), so = 32 * ((x + 13) + 64 * ((y + 13) + 64 * (z + 13)));
        for (let j = 0; j < 4; j++) {
          const ka = addr(i, j, v, 0);
          for (let b = 0; b < 8; b++) { const kb = u8(X)[ka + b]; img[so + 8 * j + b] = kb; if (eq && kb !== sm[C3 + so + 8 * j + b]) { eq = false; miss(`frame ${f} copy ${v}: lane 0 at site (${x}, ${y}, ${z}) real ${j}`); } }
        }
      }
      if (fnv64(img) !== h64(S.w3_cells_digest())) miss(`frame ${f} copy ${v}: the 64-cube image's digest`);
      if (!same(out(X, v), S.w3_norm())) miss(`frame ${f} copy ${v}: norm`);
      for (let a = 0; a < 3; a++) if (!same(out(X, 14 + 3 * v + a), S.w3_m2(a))) miss(`frame ${f} copy ${v}: m2(${a})`);
      if (out(X, 32 + v) !== S.w3_reach()) miss(`frame ${f} copy ${v}: reach ${out(X, 32 + v)} against ${S.w3_reach()}`);
      if (h64(X.cp_cells_digest(v, 1)) !== head.mirror[f - 1]) miss(`frame ${f} copy ${v}: the mirror's digest`);
    }
    if (X.cp_alike() !== 1) miss(`frame ${f}: alike ${X.cp_alike()}`);
  }
  report('G-C2 S1P', bad === 0 && comps === 27, `${comps} comparisons (9 frames x 3 copies): lane 0 with S1P at 219,488 values each, S1P zero outside the box, the 64-cube digest, norm, m2 and reach in every bit, the mirror lane against the referee's reflected F2, F1, F0 walk; ${bad} failing${first ? `; first: ${first}` : ''}`);

  } catch (e) { report('G-C2 S1P', false, `trap: ${e.message}`); }
}

// ---- the baseline run, read off, start 1 ----------------------------------------------------------------------------
let base = null;
const baseline = () => { if (base) return base; const X = fresh(); X.cp_init(1); X.cp_set_read(-1, 0.0); base = []; for (let f = 1; f <= 9; f++) { X.cp_frame(1); base.push(copiesImage(X)); } return base; };

// ---- G-C3, the read on one copy leaves the other two ----------------------------------------------------------------
if (want('G-C3')) {
  try {
  const B = baseline();
  let comps = 0, bad = 0, first = null;
  const miss = (w) => { bad++; if (!first) first = w; };
  for (let cls = 0; cls < 3; cls++) {
    const X = fresh(); X.cp_init(1); X.cp_set_read(cls, 0.5);
    for (let f = 1; f <= 9; f++) {
      X.cp_frame(1);
      const img = copiesImage(X);
      for (let v = 0; v < 3; v++) if (v !== cls) for (let l = 0; l < 2; l++) { comps++; if (!laneEq(img, B[f - 1], v, l)) miss(`cls ${cls} frame ${f}: copy ${v} lane ${l}`); }
      if (!(out(X, 3 + cls) > 0)) miss(`cls ${cls} frame ${f}: the mirror weight ${out(X, 3 + cls)}`);
      if (X.cp_alike() !== 0) miss(`cls ${cls} frame ${f}: alike ${X.cp_alike()}`);
    }
  }
  report('G-C3 one copy', bad === 0 && comps === 108, `${comps} lane comparisons (3 x 9 x 2 copies x 2 lanes) with the baseline in every bit; the read copy's mirror weight above 0 and alike 0 from frame 1; ${bad} failing${first ? `; first: ${first}` : ''}`);

  } catch (e) { report('G-C3 one copy', false, `trap: ${e.message}`); }
}

// ---- G-C4, the read copy -------------------------------------------------------------------------------------------
if (want('G-C4')) {
  try {
  let wWorst = 0, bWorst = 0, bad = 0, first = null;
  const miss = (w) => { bad++; if (!first) first = w; };
  for (let cls = 0; cls < 3; cls++) for (const u of [0.5, -0.3, 1.0]) {
    // a trap ends that one run, as a failure, and the gate goes on to the next
    try {
      const X = fresh(); X.cp_init(1); X.cp_set_read(cls, u);
      for (let f = 1; f <= 9; f++) { X.cp_frame(1); const d = Math.abs((out(X, cls) + out(X, 3 + cls)) - 1.0); wWorst = Math.max(wWorst, d); if (!(d <= 2e-12)) miss(`weight cls ${cls} u ${u} frame ${f}: off 1 by ${d}`); }
    } catch (e) { miss(`weight cls ${cls} u ${u}: trap: ${e.message}`); }
  }
  const backCheck = (X, start, readCopies, label) => {
    const img = copiesImage(X), dvi = new DataView(img.buffer), dvs = new DataView(start.buffer);
    for (let v = 0; v < 3; v++) for (let l = 0; l < 2; l++) {
      if (!readCopies.includes(v)) { if (!laneEq(img, start, v, l)) miss(`${label}: copy ${v} lane ${l} is not its start`); continue; }
      for (let i = 0; i < NS; i++) for (let j = 0; j < 4; j++) { const o = (i * 4 + j) * 48 + 16 * v + 8 * l; const d = Math.abs(dvi.getFloat64(o, true) - dvs.getFloat64(o, true)); if (d > bWorst) bWorst = d; if (!(d <= 1e-13)) { miss(`${label}: copy ${v} off its start by ${d}`); return; } }
    }
  };
  { const X = fresh(); X.cp_init(1); const start = copiesImage(X); sceneStream(X, 0.5); X.cp_back(9); backCheck(X, start, [0, 1], 'back, scene stream'); }
  for (let cls = 0; cls < 3; cls++) { const X = fresh(); X.cp_init(1); const start = copiesImage(X); X.cp_set_read(cls, 0.5); X.cp_frame(9); X.cp_back(9); backCheck(X, start, [cls], `back, cls ${cls}`); }
  const B = baseline(); let zeroComps = 0;
  for (let cls = 0; cls < 3; cls++) {
    const X = fresh(); X.cp_init(1); X.cp_set_read(cls, 0.0);
    for (let f = 1; f <= 9; f++) { X.cp_frame(1); const img = copiesImage(X); for (let v = 0; v < 3; v++) for (let l = 0; l < 2; l++) { zeroComps++; if (!laneEq(img, B[f - 1], v, l)) miss(`angle zero cls ${cls} frame ${f}: copy ${v} lane ${l}`); } }
  }
  report('G-C4 read copy', bad === 0, `weight worst ${fmt(wWorst)} (bar 2e-12) over 3 copies x 3 angles x 9 frames; back on the scene's stream and on each copy read for three beats: worst ${fmt(bWorst)} (bar 1e-13), the unread copies their start in every bit; angle zero ${zeroComps} lane comparisons with the baseline in every bit; ${bad} failing${first ? `; first: ${first}` : ''}`);

  } catch (e) { report('G-C4 read copy', false, `trap: ${e.message}`); }
}

// ---- G-C5, the consolidator ----------------------------------------------------------------------------------------
if (want('G-C5')) {
  try {
  let offS = 0, offW = 0, onS = 0, onW = 0, bad = 0, first = null;
  const miss = (w) => { bad++; if (!first) first = w; };
  for (const st of [1, 3]) {
    const X = fresh(); X.cp_init(st);
    for (let f = 0; f <= 9; f++) {
      if (f > 0) X.cp_frame(1);
      for (let v = 0; v < 3; v++) { const d = Math.abs(out(X, 6 + v) - 1 / 3); offS = Math.max(offS, d); if (!(d <= 4.5e-16)) miss(`start ${st} frame ${f}: share ${v} off a third by ${d}`); }
      const dw = Math.abs(out(X, 9) - 1); offW = Math.max(offW, dw); if (!(dw <= 1e-15)) miss(`start ${st} frame ${f}: whole ${out(X, 9)}`);
      if (X.cp_alike() !== 1) miss(`start ${st} frame ${f}: alike 0`);
      const d0 = X.cp_cells_digest(0, 0); if (X.cp_cells_digest(1, 0) !== d0 || X.cp_cells_digest(2, 0) !== d0) miss(`start ${st} frame ${f}: the three digests differ`);
    }
  }
  for (let cls = 0; cls < 3; cls++) {
    const X = fresh(); X.cp_init(1); X.cp_set_read(cls, 0.5);
    for (let f = 1; f <= 9; f++) {
      X.cp_frame(1);
      for (let v = 0; v < 3; v++) { const d = Math.abs(out(X, 6 + v) - 1 / 3); onS = Math.max(onS, d); if (!(d <= 1e-12)) miss(`cls ${cls} frame ${f}: share ${v} off by ${d}`); }
      const dw = Math.abs(out(X, 9) - 1); onW = Math.max(onW, dw); if (!(dw <= 1e-15)) miss(`cls ${cls} frame ${f}: whole ${out(X, 9)}`);
    }
  }
  report('G-C5 consolidator', bad === 0, `read off: shares worst ${fmt(offS)} from a third (bar 4.5e-16), whole worst ${fmt(offW)} (bar 1e-15), alike 1 and one digest at frames 0 to 9 of starts 1 and 3; read on: shares worst ${fmt(onS)} (bar 1e-12), whole worst ${fmt(onW)} (bar 1e-15); ${bad} failing${first ? `; first: ${first}` : ''}`);

  } catch (e) { report('G-C5 consolidator', false, `trap: ${e.message}`); }
}

// ---- G-C6, the marks -----------------------------------------------------------------------------------------------
if (want('G-C6')) {
  try {
  let bad = 0, first = null, maxCount = 0, checked = 0;
  const miss = (w) => { bad++; if (!first) first = w; };
  const rec = (X, k) => { const d = dv(X), m = u8(X), o = MARKS + MB * k; return { pos: [d.getFloat32(o, true), d.getFloat32(o + 4, true), d.getFloat32(o + 8, true)], size: [d.getFloat32(o + 12, true), d.getFloat32(o + 16, true), d.getFloat32(o + 20, true)], aux: d.getFloat32(o + 24, true), rgb: [m[o + 40], m[o + 41], m[o + 42]], a: m[o + 43], tag: d.getUint32(o + 44, true), kind: m[o + 48], flags: m[o + 50] }; };
  const paint = (X, k) => [u8(X)[PAINT + 4 * k], u8(X)[PAINT + 4 * k + 1], u8(X)[PAINT + 4 * k + 2]];
  const alpha = (x) => { const c = x > 1 ? 1 : x > 0 ? x : 0; return Math.trunc(c * 255) & 0xff; };
  const checkList = (X, label) => {
    checked++;
    const mc = X.cp_mark_count(); maxCount = Math.max(maxCount, mc);
    const blocks = Array.from({ length: 16 }, (_, k) => dv(X).getInt32(BLOCKS + 4 * k, true));
    let k = 0;
    for (let v = 0; v < 3; v++) {
      const o = (2 * v) / 3;
      const layers = [(dz) => dz === 0, (dz) => dz > 0, (dz) => dz < 0, () => true];
      for (let b = 0; b < 4; b++) {
        if (blocks[5 * v + b] !== k) { miss(`${label}: BLOCKS[${5 * v + b}] ${blocks[5 * v + b]} against ${k}`); return; }
        const l = b === 3 ? 1 : 0;
        for (let z = 0; z < L; z++) { if (!layers[b](z - C)) continue; for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
          const rho = rhoAt(X, site(x, y, z), v, l); if (rho === 0) continue;
          const r = rec(X, k);
          const pos = [Math.fround((x - C) + o), Math.fround((y - C) + o), Math.fround((z - C) + o)];
          const pt = b === 3 ? 3 : v, tag = b === 3 ? 4 : 0;
          if (r.kind !== 5 || r.pos.some((p, q) => p !== pos[q]) || r.aux !== Math.fround(rho) || r.tag !== tag || r.a !== alpha(Math.sqrt(rho)) || paint(X, pt).some((c, q) => c !== r.rgb[q])) { miss(`${label}: copy ${v} block ${b + 1} record ${k}`); return; }
          k++;
        } }
      }
      if (blocks[5 * v + 4] !== k) { miss(`${label}: BLOCKS[${5 * v + 4}]`); return; }
      const h = rec(X, k);
      if (h.kind !== 7 || h.tag !== 1 + v || h.flags !== 1 || h.pos.some((p) => p !== Math.fround(o))) { miss(`${label}: copy ${v} holon`); return; }
      k++;
    }
    if (blocks[15] !== k || mc !== k) miss(`${label}: ${mc} marks against the full count ${k}`);
  };
  for (const st of [1, 3]) { const X = fresh(); X.cp_init(st); checkList(X, `start ${st} frame 0`); for (let f = 1; f <= 9; f++) { X.cp_frame(1); checkList(X, `start ${st} frame ${f}`); } }
  { const X = fresh(); X.cp_init(1); checkList(X, 'scene frame 0'); for (let f = 0; f < 9; f++) { if (f === 3) X.cp_set_read(0, 0.5); if (f === 6) X.cp_set_read(1, 0.5); X.cp_frame(1); checkList(X, `scene frame ${f + 1}`); }
    // frame 7 onward: copy 0's mirror block is drawn
    const b0 = dv(X).getInt32(BLOCKS + 12, true), b1 = dv(X).getInt32(BLOCKS + 16, true); if (!(b1 > b0)) miss('scene frame 9: copy 0 mirror block empty'); }
  // frame 3, read off, start 1, against S1P's boxes
  let s1pBoxes = 0;
  { const X = fresh(); X.cp_init(1); X.cp_frame(3); const S = S1P(); S.w3_set_budget(65536, 262144); const n = S.w3_frame(3);
    const sd = new DataView(S.memory.buffer), sm = new Uint8Array(S.memory.buffer), M3 = 0x1900000;
    const want = new Map();
    for (let k = 0; k < n; k++) { const o = M3 + MB * k; if (sm[o + 48] !== 5) continue; s1pBoxes++; const d = [sd.getFloat32(o, true), sd.getFloat32(o + 4, true), sd.getFloat32(o + 8, true)]; want.set(d.join(','), { size: [sd.getFloat32(o + 12, true), sd.getFloat32(o + 16, true), sd.getFloat32(o + 20, true)], aux: sd.getFloat32(o + 24, true), a: sm[o + 43] }); }
    for (let v = 0; v < 3; v++) {
      const o = (2 * v) / 3, b0 = dv(X).getInt32(BLOCKS + 4 * 5 * v, true), b3 = dv(X).getInt32(BLOCKS + 4 * (5 * v + 3), true);
      if (b3 - b0 !== s1pBoxes) miss(`frame 3 copy ${v}: ${b3 - b0} boxes against S1P's ${s1pBoxes}`);
      for (let k = b0; k < b3; k++) {
        const r = rec(X, k);
        // the S1P site's displacement d is the one whose f32(f64(d) + o) is this record's pos
        const d = r.pos.map((p) => Math.round(p - o));
        const w = want.get(d.join(','));
        if (!w || r.pos.some((p, q) => p !== Math.fround(d[q] + o)) || r.size.some((s, q) => s !== w.size[q]) || r.aux !== w.aux || r.a !== w.a) { miss(`frame 3 copy ${v}: record ${k} at ${d}`); break; }
      }
    }
  }
  report('G-C6 marks', bad === 0, `${checked} lists decoded (starts 1 and 3, frames 0 to 9, and the scene's stream): every lit site a box in its block and paint, the mirror blocks, the holons, BLOCKS; largest list ${maxCount} (bound 41,157), nothing cut; frame 3: ${s1pBoxes} boxes a copy equal to S1P's; ${bad} failing${first ? `; first: ${first}` : ''}`);

  } catch (e) { report('G-C6 marks', false, `trap: ${e.message}`); }
}

// ---- G-C7, the cost to beat ----------------------------------------------------------------------------------------
if (want('G-C7') && !noTime) {
  try {
  const runK = () => { const X = fresh(); X.cp_init(1); const t0 = performance.now(); for (let f = 0; f < 9; f++) { if (f === 3) X.cp_set_read(0, 0.5); if (f === 6) X.cp_set_read(1, 0.5); X.cp_frame(1); } return (performance.now() - t0) * 1000 / 9; };
  const runS = () => { const three = [S1P(), S1P(), S1P()]; const t0 = performance.now(); for (let f = 0; f < 9; f++) for (const S of three) S.w3_frame(1); return (performance.now() - t0) * 1000 / 9; };
  const k = [], s = [];
  for (let r = 0; r < 5; r++) { k.push(runK()); s.push(runS()); }
  const med = (a) => [...a].sort((x, y) => x - y)[2];
  let ref = NaN;
  if (existsSync(refTimePath)) { const m = readFileSync(refTimePath, 'utf8').match(/median_us_per_frame=([\d.]+)/); if (m) ref = parseFloat(m[1]); }
  const km = med(k), sm = med(s);
  const ok = km < sm && km < ref;
  report('G-C7 cost', ok, `kernel ${km.toFixed(1)} us a frame (runs ${k.map((x) => x.toFixed(0)).join(', ')}); three S1P instances ${sm.toFixed(1)} us a frame (runs ${s.map((x) => x.toFixed(0)).join(', ')}); referee native ${Number.isNaN(ref) ? 'not read' : ref.toFixed(1) + ' us a frame'}; HIT iff the kernel is below both`);

  } catch (e) { report('G-C7 cost', false, `trap: ${e.message}`); }
}

const ok = results.every((x) => x);
console.log(ok ? `COPIES: all ${results.length} gates GREEN` : `COPIES: ${results.filter((x) => !x).length} of ${results.length} gates RED`);
process.exit(ok ? 0 : 1);
