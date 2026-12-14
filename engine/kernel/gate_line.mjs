// The gates of tier LINE (SPEC_LINE.md section 3, with amendment 1): G-LN0 to G-LN9, each with its number and verdict.
// usage: node gate_line.mjs [kernel_line.wasm] [--only G-LN1,G-LN3] [--scene <mesh.rs>] [--pins <dir of pins_line*>]
//   Reads ./pins_line.json and its side files (the example pin_line writes them), ./pins_copies.json and its side
//   files (the example pin_copies writes them; G-LN2), and scene 3's stream from the mesh rung's source (G-LN8;
//   default ../crates/holon-draw-ladder/src/scenes/frame/mesh.rs, its LINE_U and LINE_AXIS). Exit 0 only when every
//   gate run is green.
import { readFileSync, existsSync, openSync, readSync, closeSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const optv = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : d; };
const skip = new Set(); for (const n of ['--only', '--scene', '--pins']) { const i = argv.indexOf(n); if (i >= 0) { skip.add(i); skip.add(i + 1); } }
const wasmPath = argv.find((a, i) => !a.startsWith('--') && !skip.has(i)) ?? join(here, 'kernel_line.wasm');
const only = optv('--only', null)?.split(',');
const want = (id) => !only || only.includes(id);
const pinsDir = optv('--pins', here);
const scenePath = optv('--scene', join(here, '..', 'crates', 'holon-draw-ladder', 'src', 'scenes', 'frame', 'mesh.rs'));

// ---- layout (COPIES section 2, SPEC_LINE section 2, amendment 1) ------------------------------------------------
const L = 38, NS = L * L * L, SITE = 256;
const BLOCKS = 0x40, LOG = 0x80, LINEB = 0xC8, OUT = 0x100, STYLE = 0x400, PAINT = 0x500, CELLS = 0x10000, MARKS = 0x1AF0000;
const MAXM = 41168, MB = 52, CELLS_BYTES = NS * SITE, PAGES = 464, MEM = PAGES * 65536;
const GAPS_COPIES = [[0x00C8, 0x0100], [0x0300, 0x0400], [0x0480, 0x0500], [0x0520, 0x10000], [0xD75800, 0xD80000], [0x1AE5800, 0x1AF0000], [0x1CFAA40, MEM]];
const GAPS_LINE = [[0x00D8, 0x0100], ...GAPS_COPIES.slice(1)];
const EXPORTS = ['memory', 'cp_init', 'cp_set_read', 'cp_frame', 'cp_back', 'cp_marks', 'cp_marks_ptr', 'cp_mark_count', 'cp_digest',
  'cp_cells_digest', 'cp_out', 'cp_t', 'cp_alike', 'cp_style', 'cp_paint', 'cp_style_reset', 'cp_set_budget',
  'ln_set_line', 'ln_now', 'ln_clear'];
// the f64 index of real j, copy v, lane l at site i
const fi = (i, j, v, l) => (CELLS + SITE * i + 64 * j + 16 * v + 8 * l) / 8;

// ---- bits --------------------------------------------------------------------------------------------------------
const bb = new BigUint64Array(1), ff = new Float64Array(bb.buffer);
const F = (s) => { bb[0] = BigInt('0x' + s); return ff[0]; };
const hexOf = (x) => { ff[0] = x; return bb[0].toString(16).padStart(16, '0'); };
const h64 = (v) => BigInt.asUintN(64, v).toString(16).padStart(16, '0');
const fmt = (x) => (x === 0 ? '0' : Math.abs(x).toExponential(2));

let module = null, compileError = null;
try { module = new WebAssembly.Module(readFileSync(wasmPath)); } catch (e) { compileError = e.message; }
const fresh = () => new WebAssembly.Instance(module, {}).exports;
const results = [];
const report = (id, ok, number) => { results.push(ok); console.log(`${id}: ${ok ? 'GREEN' : 'RED'}  ${number}`); };
const u8 = (X) => new Uint8Array(X.memory.buffer);
const f64 = (X) => new Float64Array(X.memory.buffer);
const u64 = (X) => new BigUint64Array(X.memory.buffer);
const snap = (X) => u8(X).slice();
const restore = (X, s) => u8(X).set(s);
// copy v's two lanes, every site, four reals: as f64 values (index (i * 4 + j) * 2 + l)
const lanes = (X, v) => { const m = f64(X), o = new Float64Array(NS * 8); for (let i = 0; i < NS; i++) for (let j = 0; j < 4; j++) { o[(i * 4 + j) * 2] = m[fi(i, j, v, 0)]; o[(i * 4 + j) * 2 + 1] = m[fi(i, j, v, 1)]; } return o; };
const lanesBits = (X, v) => { const m = u64(X), o = new BigUint64Array(NS * 8); for (let i = 0; i < NS; i++) for (let j = 0; j < 4; j++) { o[(i * 4 + j) * 2] = m[fi(i, j, v, 0)]; o[(i * 4 + j) * 2 + 1] = m[fi(i, j, v, 1)]; } return o; };
const bitsEq = (A, B) => { for (let k = 0; k < A.length; k++) if (A[k] !== B[k]) return false; return true; };
const worstDiff = (A, B) => { let w = 0; for (let k = 0; k < A.length; k++) { const d = Math.abs(A[k] - B[k]); if (!(d <= w)) w = d; } return w; };
const Bv = (X, c) => [X.cp_out(44 + 3 * c), X.cp_out(45 + 3 * c), X.cp_out(46 + 3 * c)];
const nOf = (X, c) => X.cp_out(c) + X.cp_out(3 + c);

// ---- G-LN0, the build ---------------------------------------------------------------------------------------------
if (want('G-LN0')) {
  const v = spawnSync('wasm-tools', ['validate', '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types', wasmPath], { encoding: 'utf8' });
  const accepted = v.status === 0;
  const imports = module ? WebAssembly.Module.imports(module).length : -1;
  const names = module ? WebAssembly.Module.exports(module).map((e) => e.name).sort() : [];
  const exact = names.length === EXPORTS.length && [...EXPORTS].sort().every((n, i) => n === names[i]);
  let pages = 0, grows = true;
  if (module) { const X = fresh(); pages = X.memory.buffer.byteLength / 65536; try { X.memory.grow(1); } catch { grows = false; } }
  // G-C0's census, unchanged
  const ALLOW = new Set(['block', 'loop', 'br', 'br_if', 'if', 'else', 'end', 'call', 'return', 'select', 'drop',
    'local.get', 'local.set', 'local.tee', 'global.get',
    ...['const', 'add', 'sub', 'mul', 'and', 'or', 'xor', 'shl', 'shr_s', 'div_s', 'rem_s', 'eq', 'ne', 'eqz', 'lt_s', 'le_s', 'gt_s', 'ge_s', 'lt_u', 'ge_u', 'load', 'store', 'store8', 'load8_u', 'trunc_f64_u'].map((s) => 'i32.' + s),
    ...['const', 'xor', 'mul', 'extend_i32_u', 'load', 'load8_u', 'store'].map((s) => 'i64.' + s),
    ...['const', 'add', 'sub', 'mul', 'div', 'sqrt', 'eq', 'ne', 'gt', 'ge', 'le', 'lt', 'convert_i32_s', 'load', 'store'].map((s) => 'f64.' + s),
    'f32.demote_f64', 'f32.store', 'v128.load', 'v128.store', 'v128.const', 'v128.xor', 'v128.or', 'v128.any_true',
    'f64x2.splat', 'f64x2.add', 'f64x2.sub', 'f64x2.mul', 'f64x2.div', 'i8x16.shuffle']);
  const KEEP = '0 1 2 3 4 5 6 7 24 25 26 27 28 29 30 31', SWAP = '8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7';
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
  const ok = accepted && imports === 0 && pages === PAGES && !grows && exact && bad.size === 0 && badShuffle === 0 && p.status === 0;
  report('G-LN0 build', ok && !compileError, `${compileError ? `the host refuses to compile it (${compileError.slice(0, 120)}); ` : ''}validator ${accepted ? 'accepts' : 'refuses'}; ${imports} imports; ${pages} pages, ${grows ? 'grows' : 'fixed'}; ${names.length} exports${exact ? ', the 20 of section 2 exactly' : ` (not section 2's: extra ${names.filter((n) => !EXPORTS.includes(n))}, missing ${EXPORTS.filter((n) => !names.includes(n))})`}; ` +
    `${count.size} instructions, ${bad.size} outside G-C0's census${bad.size ? ` (${[...bad.entries()].map(([k, n]) => `${k} ${n}`).join(', ')})` : ''}; ${count.get('i8x16.shuffle') || 0} shuffles, ${badShuffle} with another immediate`);
}
if (compileError) { console.log('LINE: the module does not compile; G-LN1 to G-LN9 not run'); process.exit(1); }

// ---- G-LN1 and G-LN2: a pinned replay -----------------------------------------------------------------------------
const replay = (id, label, prefix, regions, ks, gaps, dir = here) => {
  const jp = join(dir, `${prefix}.json`);
  if (!existsSync(jp)) { report(label, false, `no pin file ${prefix}.json`); return; }
  const pins = readFileSync(jp, 'utf8').split('\n').filter((x) => x);
  const fdM = openSync(join(dir, `${prefix}_marks.bin`), 'r'), fdC = openSync(join(dir, `${prefix}_cells.bin`), 'r'), fdT = openSync(join(dir, `${prefix}_tail.bin`), 'r');
  const read = (fd, off, len) => { const b = Buffer.alloc(len); readSync(fd, b, 0, len, off); return b; };
  let calls = 0, bad = 0, first = null, gapsBad = 0, tailBad = 0, cellsBad = 0;
  const fns = new Map();
  for (let li = 1; li < pins.length; li++) {
    const s = JSON.parse(pins[li]);
    const X = fresh(); const prev = {};
    s.calls.forEach((c, ci) => {
      calls++; fns.set(c.fn, (fns.get(c.fn) || 0) + 1);
      const miss = (w) => { bad++; if (!first) first = `script ${s.script} call ${ci} (${c.fn}): ${w}`; };
      if (s.trapped) return;
      const args = c.args.map((a) => (typeof a === 'string' ? F(a) : a));
      let ret;
      try { ret = X[c.fn](...args); } catch (e) { s.trapped = true; miss(`trap: ${e.message}`); return; }
      if (c.ret !== undefined && ret !== c.ret) miss(`result ${ret} against ${c.ret}`);
      const m = u8(X), mc = new DataView(X.memory.buffer).getInt32(16, true);
      for (const [name, base, len] of regions) {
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
    const m = u8(X);
    const wc = read(fdC, s.script * CELLS_BYTES, CELLS_BYTES);
    for (let k = 0; k < CELLS_BYTES; k++) if (m[CELLS + k] !== wc[k]) { cellsBad++; if (!first) first = `script ${s.script}: CELLS byte ${k}`; break; }
    for (const [a, b] of gaps) for (let k = a; k < b; k++) if (m[k] !== 0) { gapsBad++; if (!first) first = `script ${s.script}: gap byte 0x${k.toString(16)}`; break; }
    const wt = read(fdT, s.script * MAXM * MB, MAXM * MB);
    for (let k = 0; k < MAXM * MB; k++) if (m[MARKS + k] !== wt[k]) { tailBad++; if (!first) first = `script ${s.script}: MARKS region byte ${k}`; break; }
  }
  closeSync(fdM); closeSync(fdC); closeSync(fdT);
  const n = pins.length - 1;
  const mix = [...fns.entries()].sort().map(([k, v]) => `${k} ${v}`).join(', ');
  report(label, bad + gapsBad + tailBad + cellsBad === 0 && calls > 0,
    `${calls} calls of ${n} scripts (${mix}), ${bad} differing; CELLS whole after the last call: ${n - cellsBad} of ${n} equal; MARKS whole: ${n - tailBad} equal; gaps zero in ${n - gapsBad}${first ? `; first: ${first}` : ''}`);
};
const REG = [['header', 0, 64], ['blocks', BLOCKS, 64], ['log', LOG, 72], ['out', OUT, 512], ['style', STYLE, 128], ['paint', PAINT, 32]];
if (want('G-LN1')) replay('G-LN1', 'G-LN1 referee', 'pins_line', [...REG, ['lineb', LINEB, 16]], Array.from({ length: 66 }, (_, i) => i - 1), GAPS_LINE, pinsDir);
if (want('G-LN2')) replay('G-LN2', 'G-LN2 COPIES replay', 'pins_copies', REG, [-1, ...Array.from({ length: 44 }, (_, i) => i), 63, 64], GAPS_COPIES);

// ---- G-LN3, G-LN4, G-LN5 (first clause): the 360 reads ------------------------------------------------------------
const US = [0.125, 0.37, 1.0, 1.7];
if (want('G-LN3') || want('G-LN4') || want('G-LN5')) {
  try {
    let reads = 0, bad3 = 0, bad4 = 0, bad5 = 0, f3 = null, f4 = null, f5 = null;
    let wAlong = 0, wAcross = 0, wCount = 0, wBack = 0, wBackN = 0;
    const X = fresh(); X.cp_init(4);
    for (let t = 0; t <= 9; t++) {
      if (t > 0) X.cp_frame(1);
      const S = snap(X);
      for (let c = 0; c < 3; c++) for (let a = 0; a < 3; a++) for (const u of US) {
        restore(X, S);
        X.ln_clear(c);
        const B0 = Bv(X, c), n0 = nOf(X, c);
        const L0 = lanes(X, c);
        const others = [0, 1, 2].filter((v) => v !== c).map((v) => lanesBits(X, v));
        X.ln_now(c, u, a);
        reads++;
        const cc = X.cp_out(53), ss = X.cp_out(54), e = (cc * cc) - (ss * ss);
        const B1 = Bv(X, c), n1 = nOf(X, c);
        const lbl = `t ${t} c ${c} a ${a} u ${u}`;
        for (let k = 0; k < 3; k++) {
          const want = k === a ? B0[k] : e * B0[k];
          const d = Math.abs(B1[k] - want);
          if (k === a) wAlong = Math.max(wAlong, d); else wAcross = Math.max(wAcross, d);
          if (!(d <= 2e-12)) { bad3++; if (!f3) f3 = `${lbl}: B[${k}] ${B1[k]} against ${want}`; }
        }
        const dn = Math.abs(n1 - n0); wCount = Math.max(wCount, dn);
        if (!(dn <= 2e-12)) { bad3++; if (!f3) f3 = `${lbl}: count ${n1} against ${n0}`; }
        // G-LN5, first clause: the other copies in every bit
        [0, 1, 2].filter((v) => v !== c).forEach((v, q) => { if (!bitsEq(lanesBits(X, v), others[q])) { bad5++; if (!f5) f5 = `${lbl}: copy ${v} moved`; } });
        // G-LN4: back by -u
        X.ln_now(c, -u, a);
        const n2 = nOf(X, c), dn2 = Math.abs(n2 - n1); wBackN = Math.max(wBackN, dn2);
        if (!(dn2 <= 2e-12)) { bad4++; if (!f4) f4 = `${lbl}: count through the back step off by ${dn2}`; }
        const d4 = worstDiff(lanes(X, c), L0); wBack = Math.max(wBack, d4);
        if (!(d4 <= 2.5e-15)) { bad4++; if (!f4) f4 = `${lbl}: back off by ${d4}`; }
      }
    }
    if (want('G-LN3')) report('G-LN3 law', bad3 === 0 && reads === 360, `${reads} reads (t 0 to 9, 3 copies, 3 axes, u ${US.join(', ')}), each after ln_clear: along worst ${fmt(wAlong)}, across worst ${fmt(wAcross)} from e times before, count worst ${fmt(wCount)} (bar 2e-12); ${bad3} failing${f3 ? `; first: ${f3}` : ''}`);
    if (want('G-LN4')) report('G-LN4 back', bad4 === 0 && reads === 360, `${reads} reads undone by ln_now(c, -u, a): copy c's two lanes worst ${fmt(wBack)} from before (bar 2.5e-15), the count through the back step worst ${fmt(wBackN)} (bar 2e-12); ${bad4} failing${f4 ? `; first: ${f4}` : ''}`);
    globalThis.__g5a = { bad5, f5, reads };
  } catch (e) { report('G-LN3 law', false, `trap: ${e.message}`); }
}

// ---- G-LN5, one copy only -----------------------------------------------------------------------------------------
if (want('G-LN5')) {
  try {
    let bad = globalThis.__g5a?.bad5 ?? 0, first = globalThis.__g5a?.f5 ?? null, comps = 0;
    const miss = (w) => { bad++; if (!first) first = w; };
    const U = fresh(); U.cp_init(4); const unread = [];
    for (let f = 1; f <= 9; f++) { U.cp_frame(1); unread.push([0, 1, 2].map((v) => lanesBits(U, v))); }
    for (let c = 0; c < 3; c++) {
      const X = fresh(); X.cp_init(4);
      if (X.ln_set_line(c, 0.125, 2) !== 0) miss(`ln_set_line(${c}, 0.125, 2) refused`);
      for (let f = 1; f <= 9; f++) {
        X.cp_frame(1);
        for (const v of [0, 1, 2].filter((w) => w !== c)) {
          comps++;
          if (!bitsEq(lanesBits(X, v), unread[f - 1][v])) miss(`beat-end c ${c} frame ${f}: copy ${v} differs from the unread run`);
          if (!(X.cp_out(v) > 0)) miss(`beat-end c ${c} frame ${f}: copy ${v} not lit`);
        }
        if (f >= 3 && bitsEq(lanesBits(X, c), unread[f - 1][c])) miss(`beat-end c ${c} frame ${f}: the read copy equals the unread run`);
      }
    }
    report('G-LN5 one copy', bad === 0, `${globalThis.__g5a ? `${globalThis.__g5a.reads} reads now, the two other copies in every bit; ` : ''}beat-end stream: ${comps} copy comparisons (3 read copies x 9 frames x 2) with the unread run in every bit, each lit; ${bad} failing${first ? `; first: ${first}` : ''}`);
  } catch (e) { report('G-LN5 one copy', false, `trap: ${e.message}`); }
}

// ---- G-LN6, two reads in a row ------------------------------------------------------------------------------------
if (want('G-LN6')) {
  try {
    const PAIRS = [[0.25, 0.25], [0.3, 0.2], [0.7, 0.3], [-0.4, 0.9]];
    let worst = 0, bad = 0, first = null, n = 0;
    const X = fresh(); X.cp_init(4); X.cp_frame(3); const S = snap(X);
    for (const [u1, u2] of PAIRS) for (let a = 0; a < 3; a++) for (let c = 0; c < 3; c++) {
      const u12 = (u1 + u2) / (1.0 - (u1 * u2));
      restore(X, S); X.ln_clear(c); X.ln_now(c, u1, a); X.ln_now(c, u2, a); const two = lanes(X, c);
      restore(X, S); X.ln_clear(c); X.ln_now(c, u12, a); const one = lanes(X, c);
      const d = worstDiff(two, one); worst = Math.max(worst, d); n++;
      if (!(d <= 5e-15)) { bad++; if (!first) first = `(${u1}, ${u2}) a ${a} c ${c}: off by ${d}`; }
    }
    report('G-LN6 summed angle', bad === 0 && n === 36, `${n} cases (4 pairs x 3 axes x 3 copies) from start 4 at frame 3 after ln_clear: two reads against one of the summed angle, worst ${fmt(worst)} (bar 5e-15); ${bad} failing${first ? `; first: ${first}` : ''}`);
  } catch (e) { report('G-LN6 summed angle', false, `trap: ${e.message}`); }
}

// ---- G-LN7, the clear ---------------------------------------------------------------------------------------------
if (want('G-LN7')) {
  try {
    let bad = 0, first = null, n = 0;
    const miss = (w) => { bad++; if (!first) first = w; };
    const states = [];
    { const X = fresh(); X.cp_init(4); states.push(['start 4', X]); }
    { const X = fresh(); X.cp_init(4); X.ln_now(0, 0.5, 0); X.ln_now(1, 0.5, 1); X.ln_now(2, 0.5, 2); X.cp_frame(2); states.push(['three mirrors lit, frame 2', X]); }
    for (const [name, X] of states) {
      const S = snap(X);
      for (let c = 0; c < 3; c++) {
        restore(X, S);
        const before = [0, 1, 2].map((v) => lanesBits(X, v));
        X.ln_clear(c); n++;
        const after = [0, 1, 2].map((v) => lanesBits(X, v));
        for (let k = 1; k < after[c].length; k += 2) if (after[c][k] !== 0n) { miss(`${name} c ${c}: a lane 1 real not +0.0`); break; }
        for (let k = 0; k < after[c].length; k += 2) if (after[c][k] !== before[c][k]) { miss(`${name} c ${c}: lane 0 moved`); break; }
        for (const v of [0, 1, 2].filter((w) => w !== c)) if (!bitsEq(after[v], before[v])) miss(`${name} c ${c}: copy ${v} moved`);
      }
    }
    report('G-LN7 clear', bad === 0, `${n} clears (start 4, and three mirrors lit at frame 2; each copy): lane 1 +0.0 in bits, lane 0 and the other copies their values before in every bit; ${bad} failing${first ? `; first: ${first}` : ''}`);
  } catch (e) { report('G-LN7 clear', false, `trap: ${e.message}`); }
}

// ---- G-LN8, the scene's stream draws the law ----------------------------------------------------------------------
if (want('G-LN8')) {
  try {
    if (!existsSync(scenePath)) report('G-LN8 scene', false, `no scene source ${scenePath}`);
    else {
      const src = readFileSync(scenePath, 'utf8');
      const mu = src.match(/const LINE_U: f64 = ([-0-9.e]+);/), ma = src.match(/const LINE_AXIS: i32 = (\d+);/);
      if (!mu || !ma) report('G-LN8 scene', false, `the scene's LINE_U or LINE_AXIS not found in ${scenePath}`);
      else {
        const u = parseFloat(mu[1]), a = parseInt(ma[1], 10);
        const X = fresh(); X.cp_init(4); X.ln_clear(0);
        const b0 = Bv(X, 0), n0 = nOf(X, 0);
        X.ln_now(0, u, a);
        const b1 = Bv(X, 0), n1 = nOf(X, 0);
        const along0 = b0[2] / n0, across0 = Math.hypot(b0[0], b0[1]) / n0, along1 = b1[2] / n1, across1 = Math.hypot(b1[0], b1[1]) / n1;
        const wA = 0.25 / 0.875, wX = Math.sqrt(0.75 * 0.75 + 0.375 * 0.375) / 0.875, wX1 = wX * (3713 / 4225);
        const ds = [Math.abs(along0 - wA), Math.abs(across0 - wX), Math.abs(along1 - wA), Math.abs(across1 - wX1)];
        const ok = a === 2 && ds.every((d) => d <= 2e-12);
        report('G-LN8 scene', ok, `the scene sends u ${u} about axis ${a}; before: along ${along0.toFixed(6)} (0.285714), across ${across0.toFixed(6)} (0.958315); after: along ${along1.toFixed(6)} (0.285714), across ${across1.toFixed(6)} (0.842183); worst ${fmt(Math.max(...ds))} (bar 2e-12); keep e ${(X.cp_out(53) ** 2 - X.cp_out(54) ** 2).toFixed(6)} (3713/4225 = 0.878817)`);
      }
    }
  } catch (e) { report('G-LN8 scene', false, `trap: ${e.message}`); }
}

// ---- G-LN9, a line read undone from the log -----------------------------------------------------------------------
if (want('G-LN9')) {
  try {
    let worst = 0, bad = 0, first = null;
    for (let a = 0; a < 3; a++) {
      const X = fresh(); X.cp_init(4);
      const start = [0, 1, 2].map((v) => lanes(X, v));
      X.ln_set_line(0, 0.125, a); X.cp_frame(9); X.cp_back(9);
      for (let v = 0; v < 3; v++) { const d = worstDiff(lanes(X, v), start[v]); worst = Math.max(worst, d); if (!(d <= 1e-13)) { bad++; if (!first) first = `a ${a} copy ${v}: off its start by ${d}`; } }
    }
    report('G-LN9 back from the log', bad === 0, `3 axes, a line read on copy 0 for three beats, nine frames back: every real of both lanes of every copy worst ${fmt(worst)} from its start (bar 1e-13); ${bad} failing${first ? `; first: ${first}` : ''}`);
  } catch (e) { report('G-LN9 back from the log', false, `trap: ${e.message}`); }
}

// ---- G-LN10, scene 2's stream: one read every frame (amendment 4) --------------------------------
if (want('G-LN10')) {
  try {
    const src = existsSync(scenePath) ? readFileSync(scenePath, 'utf8') : '';
    const mu = src.match(/const LINE_U: f64 = ([-0-9.e]+);/), ma = src.match(/const LINE_AXIS: i32 = (\d+);/), me = src.match(/const READ_EVERY: i32 = (\d+);/);
    const pinPath = join(here, 'pins_line_scene.json');
    if (!mu || !ma || !me) report('G-LN10 scene 2', false, `the scene's LINE_U, LINE_AXIS or READ_EVERY not found in ${scenePath}`);
    else if (!existsSync(pinPath)) report('G-LN10 scene 2', false, 'no pin file pins_line_scene.json');
    else {
      const u = parseFloat(mu[1]), a = parseInt(ma[1], 10), every = parseInt(me[1], 10);
      const pin = JSON.parse(readFileSync(pinPath, 'utf8'));
      let bad = 0, first = null, rows = 0, wKept = 0;
      const miss = (w) => { bad++; if (!first) first = w; };
      if (u !== 0.125 || a !== 2 || every !== 1) miss(`the scene's stream is u ${u}, axis ${a}, a read every ${every} frame(s); staked 0.125, 2, 1`);
      const X = fresh(); X.cp_init(4); X.ln_clear(0);
      const row = () => { const o = Array.from({ length: 64 }, (_, k) => hexOf(X.cp_out(k))); const want = pin.out[rows]; o.forEach((h, k) => { if (h !== want[k]) miss(`row ${rows} cp_out(${k}) ${h} against the referee's ${want[k]}`); }); rows++; };
      row();
      const b0 = Bv(X, 0), n0 = nOf(X, 0);
      X.ln_now(0, 0.125, 2); row();
      const b1 = Bv(X, 0), n1 = nOf(X, 0);
      const wA = 0.25 / 0.875, wX = Math.sqrt(0.75 * 0.75 + 0.375 * 0.375) / 0.875, wX1 = wX * (3713 / 4225);
      const firstReads = [[b0[2] / n0, wA], [Math.hypot(b0[0], b0[1]) / n0, wX], [b1[2] / n1, wA], [Math.hypot(b1[0], b1[1]) / n1, wX1]];
      firstReads.forEach(([v, w], k) => { if (!(Math.abs(v - w) <= 2e-12)) miss(`the first read's value ${k}: ${v} against ${w}`); });
      for (let f = 1; f <= 9; f++) {
        X.cp_frame(1); row();
        const bb = Bv(X, 0), nb = nOf(X, 0);
        X.ln_now(0, 0.125, 2); row();
        const ba = Bv(X, 0), na = nOf(X, 0);
        const dn = Math.abs(na - nb), dz = Math.abs(ba[2] - bb[2]); wKept = Math.max(wKept, dn, dz);
        if (!(dn <= 2e-12 && dz <= 2e-12)) miss(`read after frame ${f}: count off by ${dn}, along off by ${dz}`);
      }
      const turned = X.cp_out(3) / nOf(X, 0);
      report('G-LN10 scene 2', bad === 0 && rows === 20, `the scene reads u ${u} about axis ${a} every ${every} frame(s); the first read on the emptied mirror: along ${(b1[2] / n1).toFixed(6)}, across ${(Math.hypot(b1[0], b1[1]) / n1).toFixed(6)}; nine later reads keep the count and the along part within ${fmt(wKept)} (bar 2e-12); ${rows} rows of cp_out(0..63) against the referee's pins, EXACT; turned share after frame 9: ${turned.toFixed(6)}; ${bad} failing${first ? `; first: ${first}` : ''}`);
    }
  } catch (e) { report('G-LN10 scene 2', false, `trap: ${e.message}`); }
}

const ok = results.every((x) => x);
console.log(ok ? `LINE: all ${results.length} gates GREEN` : `LINE: ${results.filter((x) => !x).length} of ${results.length} gates RED`);
process.exit(ok ? 0 : 1);
