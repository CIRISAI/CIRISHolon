// The gates of tier LANDSCAPE read on the kernel (SPEC_LANDSCAPE.md section 10, amendment 1): G-LS-B, G-LS1 to
// G-LS6, each with its number and verdict. G-LS0 and G-LS7 are the referee's (the test landscape_ref.rs), and so are
// the referee's reads of G-LS2 to G-LS6 (amendment 1 item 7).
// usage: node gate_landscape.mjs [kernel_landscape.wasm] [--only G-LS1,G-LS2] [--pins DIR]
//   Reads DIR/pins_landscape.json and DIR/pins_landscape_marks.bin (the example pin_landscape writes them; DIR is this
//   directory by default). Exit 0 only when every gate run is green.
import { readFileSync, existsSync, openSync, readSync, closeSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const optv = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : d; };
const skip = new Set(); for (const n of ['--only', '--pins']) { const i = argv.indexOf(n); if (i >= 0) { skip.add(i); skip.add(i + 1); } }
const wasmPath = argv.find((a, i) => !a.startsWith('--') && !skip.has(i)) ?? join(here, 'kernel_landscape.wasm');
const only = optv('--only', null)?.split(',');
const want = (id) => !only || only.includes(id);
const pinDir = optv('--pins', here);

// ---- layout (section 4) -----------------------------------------------------------------------------------------
const N = 60, NROWS = 36, MB = 52, PAGES = 86;
const HEAD = 0, STYLE = 0x100, PAINT = 0x180, NODES = 0x200, NODEG = 0xC00, HF = 0x1000, DEPTH = 0x8100;
const TS = 0x10000, TVV = 0x1C0000, TG = 0x370000, MARKS = 0x520000, NT = N * N * N;
const EXPORTS = ['memory', 'ls_table', 'ls_set_lambda', 'ls_frame', 'ls_marks', 'ls_marks_ptr', 'ls_mark_count', 'ls_digest',
  'ls_hmin', 'ls_h0', 'ls_nclose', 'ls_h', 'ls_nodeg', 'ls_gap_at', 'ls_style', 'ls_paint', 'ls_style_reset'];
const PI = Math.PI;

// ---- bits ------------------------------------------------------------------------------------------------------
const bb = new BigUint64Array(1), ff = new Float64Array(bb.buffer);
const F = (s) => { bb[0] = BigInt('0x' + s); return ff[0]; };
const hexOf = (x) => { ff[0] = x; return bb[0].toString(16).padStart(16, '0'); };
const h64 = (v) => BigInt.asUintN(64, v).toString(16).padStart(16, '0');
const fmt = (x) => (x === 0 ? '0' : Math.abs(x) < 1e-3 || Math.abs(x) >= 1e4 ? x.toExponential(3) : x.toFixed(6));
const fnv64 = (u8) => {
  let h0 = 0x2325, h1 = 0x8422, h2 = 0x9ce4, h3 = 0xcbf2;
  for (let k = 0; k < u8.length; k++) {
    h0 ^= u8[k];
    const r0 = h0 * 0x1b3, r1 = h1 * 0x1b3 + (r0 >>> 16), r2 = h2 * 0x1b3 + h0 * 0x100 + Math.floor(r1 / 65536), r3 = h3 * 0x1b3 + h1 * 0x100 + Math.floor(r2 / 65536);
    h0 = r0 & 0xffff; h1 = r1 & 0xffff; h2 = r2 & 0xffff; h3 = r3 & 0xffff;
  }
  return ((BigInt(h3) << 48n) | (BigInt(h2) << 32n) | (BigInt(h1) << 16n) | BigInt(h0)).toString(16).padStart(16, '0');
};

let module = null, compileError = null;
try { module = new WebAssembly.Module(readFileSync(wasmPath)); } catch (e) { compileError = e.message; }
const fresh = () => new WebAssembly.Instance(module, {}).exports;
const results = [];
const report = (id, ok, number) => { results.push(ok); console.log(`${id}: ${ok ? 'GREEN' : 'RED'}  ${number}`); };
const dv = (X) => new DataView(X.memory.buffer);
const u8 = (X) => new Uint8Array(X.memory.buffer);
const nodeg = (X, r) => dv(X).getFloat64(NODEG + 8 * r, true);
const hAt = (X, c) => dv(X).getFloat64(HF + 8 * c, true);
// the records of the last ls_marks: [{kind, tag, pos, ...}]
const records = (X) => {
  const n = X.ls_mark_count(), d = dv(X), out = [];
  for (let r = 0; r < n; r++) {
    const o = MARKS + MB * r;
    out.push({ px: d.getFloat32(o, true), py: d.getFloat32(o + 4, true), pz: d.getFloat32(o + 8, true), sx: d.getFloat32(o + 12, true),
      tag: d.getUint32(o + 44, true), kind: d.getUint8(o + 48), flags: d.getUint8(o + 50), variant: d.getUint8(o + 51) });
  }
  return out;
};

// ---- G-LS-B, the build -------------------------------------------------------------------------------------------
if (want('G-LS-B')) {
  const v = spawnSync('wasm-tools', ['validate', '--features=-simd,-relaxed-simd,-bulk-memory,-threads,-reference-types', wasmPath], { encoding: 'utf8' });
  const accepted = v.status === 0;
  const imports = module ? WebAssembly.Module.imports(module).length : -1;
  const names = module ? WebAssembly.Module.exports(module).map((e) => e.name).sort() : [];
  const exact = names.length === EXPORTS.length && [...EXPORTS].sort().every((n, i) => n === names[i]);
  let pages = 0, grows = true;
  if (module) { const X = fresh(); pages = X.memory.buffer.byteLength / 65536; try { X.memory.grow(1); } catch { grows = false; } }
  const ok = !compileError && accepted && imports === 0 && pages === PAGES && !grows && exact;
  report('G-LS-B build', ok, `${compileError ? `the host refuses it (${compileError.slice(0, 100)}); ` : ''}validator ${accepted ? 'accepts' : 'refuses'} with SIMD, relaxed SIMD, bulk memory, threads and reference types off; ${imports} imports; ${pages} pages, ${grows ? 'grows' : 'fixed'}; ${names.length} exports${exact ? ', section 9 exactly' : ` (not section 9's: ${names.filter((n) => !EXPORTS.includes(n)).join(' ')} | missing ${EXPORTS.filter((n) => !names.includes(n)).join(' ')})`}`);
}
if (compileError) { console.log('LANDSCAPE: the module does not compile; G-LS1 to G-LS6 not run'); process.exit(1); }

const pinPath = join(pinDir, 'pins_landscape.json');
const pins = existsSync(pinPath) ? readFileSync(pinPath, 'utf8').split('\n').filter((x) => x) : null;
const head = pins ? JSON.parse(pins[0]) : null;
const rows = head ? head.rows.map((r) => ({ orbit: r.orbit, idx: r.idx, k: r.k.map(F), mass: F(r.mass), off: F(r.off) })) : null;
const runsAfter = (X, lam) => { X.ls_set_lambda(lam); X.ls_frame(); };
let tabled = null;
const tableX = () => { if (!tabled) { tabled = fresh(); tabled.ls_table(); } return tabled; };

// ---- G-LS1, the referee in every bit -------------------------------------------------------------------------------
if (want('G-LS1')) {
  if (!pins) report('G-LS1 referee', false, 'no pin file');
  else {
    const fdM = openSync(join(pinDir, 'pins_landscape_marks.bin'), 'r');
    const read = (fd, off, len) => { const b = Buffer.alloc(len); readSync(fd, b, 0, len, off); return b; };
    let calls = 0, bad = 0, first = null, tables = 0;
    const REG = [['header', HEAD, 256], ['style', STYLE, 128], ['paint', PAINT, 32], ['nodes', NODES, NROWS * 64], ['nodeg', NODEG, NROWS * 8], ['h', HF, N * N * 8], ['depth', DEPTH, N * N * 4]];
    for (let li = 1; li < pins.length; li++) {
      const s = JSON.parse(pins[li]);
      const pts = s.points.map((p) => p.map(F));
      const X = fresh(); const prev = {};
      let trapped = false;
      s.calls.forEach((c, ci) => {
        if (trapped) return;
        calls++;
        const miss = (w) => { bad++; if (!first) first = `script ${s.script} call ${ci} (${c.fn}): ${w}`; };
        const args = c.args.map((a) => (typeof a === 'string' ? F(a) : a));
        let ret;
        try { ret = X[c.fn](...args); } catch (e) { trapped = true; miss(`trap: ${e.message}`); return; }
        if (c.ret !== undefined && ret !== c.ret) miss(`result ${ret} against ${c.ret}`);
        if (c.table) {
          tables++;
          const m = u8(X);
          [TS, TVV, TG].forEach((base, q) => { if (fnv64(m.subarray(base, base + 8 * NT)) !== c.table[q]) miss(`table array ${['S', 'VV', 'G'][q]}`); });
        }
        const m = u8(X);
        for (const [name, base, len] of REG) {
          const w = c[name] === '=' ? prev[name] : Buffer.from(c[name], 'base64'); prev[name] = w;
          for (let k = 0; k < len; k++) if (m[base + k] !== w[k]) { miss(`${name} byte ${k}`); break; }
        }
        const mc = X.ls_mark_count();
        const wm = c.marks === '=' ? prev.marks : read(fdM, c.marks[0], c.marks[1]); prev.marks = wm;
        if (wm.length !== mc * MB) miss(`marks: ${mc} records against ${wm.length / MB}`);
        else for (let k = 0; k < wm.length; k++) if (m[MARKS + k] !== wm[k]) { miss(`marks: record ${Math.floor(k / MB)}, byte ${k % MB}`); break; }
        if (h64(X.ls_digest()) !== c.digest) miss('ls_digest');
        [[-1, 0], [0, 0], [59, 59], [60, 0]].forEach(([i, j], q) => { if (hexOf(X.ls_h(i, j)) !== c.ls_h[q]) miss(`ls_h(${i}, ${j})`); });
        [-1, 0, 35, 36].forEach((r, q) => { if (hexOf(X.ls_nodeg(r)) !== c.ls_nodeg[q]) miss(`ls_nodeg(${r})`); });
        pts.forEach((p, q) => { if (hexOf(X.ls_gap_at(p[0], p[1], p[2], p[3])) !== c.gap_at[q]) miss(`ls_gap_at point ${q}`); });
      });
    }
    closeSync(fdM);
    report('G-LS1 referee', bad === 0 && calls > 0, `${calls} calls of ${pins.length - 1} scripts, ${bad} differing (the header, STYLE, PAINT, NODES, NODEG, H, DEPTH, the records, ls_digest, ls_h at 4 cells, ls_nodeg at 4 rows, ls_gap_at at 64 points, after every call; S, VV, G whole after ${tables} tables)${first ? `; first: ${first}` : ''}`);
  }
}

// dist(x, pi Z)
const distPi = (x) => Math.abs(x - Math.round(x / PI) * PI);
const bound = (r, lam) => 1.33e-14 + (lam / 3) * 1.07e-14 + 4.5e-16 + 3 * r.off;

// ---- G-LS2, the nodes, at each row's own point ----------------------------------------------------------------------
if (want('G-LS2')) {
  if (!rows) report('G-LS2 nodes', false, 'no pin file');
  else {
    const X = tableX();
    let worstG = 0, worstS = 0, worstRatio = 0, bad = 0, first = null, n = 0, maxB = 0;
    for (const lam of [0, 0.25, 0.5, 1]) {
      runsAfter(X, lam);
      for (let r = 1; r < NROWS; r++) {
        n++;
        const m = lam * rows[r].mass, g = nodeg(X, r), B = bound(rows[r], lam);
        maxB = Math.max(maxB, B);
        const eG = Math.abs(g - distPi(m)), eS = Math.abs(2 * Math.sin(g) - 2 * Math.abs(Math.sin(m)));
        worstG = Math.max(worstG, eG); worstS = Math.max(worstS, eS); worstRatio = Math.max(worstRatio, Math.max(eG, eS) / B);
        if (!(eG <= B && eS <= B)) { bad++; if (!first) first = `row ${r} (orbit ${rows[r].orbit}) at lam ${lam}: g ${g} against ${distPi(m)}`; }
      }
    }
    report('G-LS2 nodes', bad === 0, `${n} row reads (35 rows x lam 0, 0.25, 0.5, 1), ${bad} outside B_node; worst |NODEG - dist(lam M, pi Z)| ${fmt(worstG)}, worst |2 sin NODEG - 2 |sin m|| ${fmt(worstS)}, the largest bound ${fmt(maxB)}, worst error over its bound ${worstRatio.toFixed(3)}${first ? `; first: ${first}` : ''}`);
  }
}

// ---- G-LS3, the closings ----------------------------------------------------------------------------------------------
if (want('G-LS3')) {
  if (!head) report('G-LS3 closings', false, 'no pin file');
  else {
    const X = tableX();
    const flashes = (X) => records(X).filter((m) => m.kind === 7 && m.tag === 2);
    let bad = 0, first = null, minNear = Infinity, minLadder = Infinity, ladderAt = 0, nearFlash = 0, ladderFlash = 0, atCounts = [];
    const miss = (w) => { bad++; if (!first) first = w; };
    for (const c of head.closings) {
      const lam = F(c.lam);
      runsAfter(X, lam); X.ls_marks();
      const closing = []; for (let r = 1; r < NROWS; r++) if (rows[r].orbit === c.orbit || (c.orbit === 6 && rows[r].orbit === 7)) closing.push(r);
      for (const r of closing) if (!(nodeg(X, r) <= 1e-9)) miss(`lam ${lam}: row ${r} at ${nodeg(X, r)}`);
      for (let r = 1; r < NROWS; r++) if (!closing.includes(r) && nodeg(X, r) <= 1e-9) miss(`lam ${lam}: row ${r} closed too`);
      if (X.ls_nclose() !== closing.length) miss(`lam ${lam}: nclose ${X.ls_nclose()} against ${closing.length}`);
      const fl = flashes(X);
      const want = closing.map((r) => [rows[r].idx[0], rows[r].idx[1]]);
      const cxy = (i) => -PI + i * ((2 * PI) / 60);
      if (fl.length !== want.length || fl.some((m, q) => m.px !== Math.fround(cxy(want[q][0])) || m.py !== Math.fround(cxy(want[q][1]))))
        miss(`lam ${lam}: ${fl.length} flashes against ${want.length}`);
      atCounts.push(`${lam.toFixed(6)} (orbit ${c.orbit}${c.orbit === 6 ? ' and 7' : ''}): ${closing.length} rows, nclose ${X.ls_nclose()}, ${fl.length} flashes`);
      for (const d of [-1e-3, 1e-3]) {
        runsAfter(X, lam + d); X.ls_marks();
        for (let r = 1; r < NROWS; r++) minNear = Math.min(minNear, nodeg(X, r));
        if (X.ls_nclose() !== 0) miss(`lam ${lam + d}: nclose ${X.ls_nclose()}`);
        nearFlash += flashes(X).length;
      }
    }
    if (!(minNear > 1e-4)) miss(`at lam_c +- 1e-3 a row reads ${minNear}`);
    if (nearFlash) miss(`${nearFlash} flashes at lam_c +- 1e-3`);
    for (let n = 1; n <= 1000; n++) {
      runsAfter(X, n / 1000); X.ls_marks();
      for (let r = 1; r < NROWS; r++) { const g = nodeg(X, r); if (g < minLadder) { minLadder = g; ladderAt = n; } }
      if (X.ls_nclose() !== 0) miss(`ladder n ${n}: nclose ${X.ls_nclose()}`);
      ladderFlash += flashes(X).length;
    }
    if (!(minLadder > 1e-9)) miss(`ladder: a row reads ${minLadder} at n ${ladderAt}`);
    if (ladderFlash) miss(`ladder: ${ladderFlash} flashes`);
    report('G-LS3 closings', bad === 0, `${atCounts.join('; ')}; at lam_c +- 1e-3 the smallest row ${fmt(minNear)} (bar 1e-4), nclose 0, ${nearFlash} flashes; on the ladder n/1000 the smallest row ${fmt(minLadder)} at n = ${ladderAt}, ${ladderFlash} flashes${first ? `; first: ${first}` : ''}`);
  }
}

// ---- G-LS4, light alone at the full strength --------------------------------------------------------------------------
if (want('G-LS4')) {
  const X = tableX();
  runsAfter(X, 1.0);
  const h0 = X.ls_h0(), hmin = X.ls_hmin();
  let nonpos = 0, minAll = Infinity;
  for (let c = 0; c < N * N; c++) { const h = hAt(X, c); minAll = Math.min(minAll, h); if (!(h > 0)) nonpos++; }
  const origin = hAt(X, 30 * N + 30);
  const d = dv(X); const im = d.getInt32(HEAD + 24, true), jm = d.getInt32(HEAD + 28, true);
  report('G-LS4 light alone', h0 === 0 && nonpos === 0 && hmin > 0.1, `at lam = 1: ls_h0 ${h0 === 0 ? '0 exactly' : h0}; ${N * N - nonpos} of 3,600 cells with H > 0 (the origin's cell ${fmt(origin)}); hmin ${fmt(hmin)} at (${im}, ${jm}) against 0.1`);
}

// ---- G-LS5, the floor ------------------------------------------------------------------------------------------------
// Nelder and Mead (amendment 1 item 8); the export's -1.0 outside |k_a| <= 4 is taken as +inf
const nelderMead = (f, x0) => {
  const n = 3; let S = [x0.slice()]; for (let a = 0; a < n; a++) { const x = x0.slice(); x[a] += 0.05; S.push(x); }
  let fs = S.map(f); let it = 0;
  for (; it < 20000; it++) {
    const ord = [0, 1, 2, 3].sort((a, b) => fs[a] - fs[b] || a - b); S = ord.map((i) => S[i]); fs = ord.map((i) => fs[i]);
    if (S.every((x) => x.every((v, a) => Math.abs(v - S[0][a]) <= 1e-12))) break;
    const c = [0, 1, 2].map((a) => (S[0][a] + S[1][a] + S[2][a]) / 3);
    const at = (t) => c.map((v, a) => v + t * (S[3][a] - v));
    const xr = at(-1), fr = f(xr);
    if (fr < fs[0]) { const xe = at(-2), fe = f(xe); if (fe < fr) { S[3] = xe; fs[3] = fe; } else { S[3] = xr; fs[3] = fr; } continue; }
    if (fr < fs[2]) { S[3] = xr; fs[3] = fr; continue; }
    if (fr < fs[3]) { const xc = at(-0.5), fc = f(xc); if (fc <= fr) { S[3] = xc; fs[3] = fc; continue; } }
    else { const xc = at(0.5), fc = f(xc); if (fc < fs[3]) { S[3] = xc; fs[3] = fc; continue; } }
    for (let i = 1; i <= n; i++) { S[i] = S[i].map((v, a) => S[0][a] + 0.5 * (v - S[0][a])); fs[i] = f(S[i]); }
  }
  return { x: S[0], f: fs[0], it };
};
if (want('G-LS5')) {
  if (!head) report('G-LS5 floor', false, 'no pin file');
  else {
    const X = tableX();
    const f = (k) => { const g = X.ls_gap_at(k[0], k[1], k[2], 1.0); return g < 0 ? Infinity : g; };
    let bad = 0, first = null; const lines = [];
    let minF = Infinity;
    for (const st of head.starts) {
      const s0 = st.map(F); const r = nelderMead(f, s0);
      const sign = Math.sign(s0[0]) * Math.sign(s0[1]) * Math.sign(s0[2]);
      const want = sign < 0 ? 0.11104 : 0.11178;
      const corner = s0.map((v) => Math.sign(v) * PI / 2);
      const dist = Math.hypot(r.x[0] - corner[0], r.x[1] - corner[1], r.x[2] - corner[2]);
      minF = Math.min(minF, r.f);
      if (!(Math.abs(r.f - want) <= 1e-4 && Math.abs(dist - 0.107) <= 0.01)) { bad++; if (!first) first = `start ${s0.map((v) => v.toFixed(3))}: ${r.f} at ${dist} from its corner`; }
      lines.push(`${sign < 0 ? '-' : '+'} ${r.f.toFixed(6)} at ${dist.toFixed(4)} (${r.it} steps)`);
    }
    runsAfter(X, 1.0);
    const hmin = X.ls_hmin(), L = 3 + 1.75 * 1, hg = 1.5 * (2 * PI / 60);
    const bracket = hmin >= minF && hmin <= minF + L * hg;
    if (!bracket) { bad++; if (!first) first = `hmin ${hmin} outside [${minF}, ${minF + L * hg}]`; }
    report('G-LS5 floor', bad === 0, `eight descents at lam = 1 (sign product, minimum, Euclidean distance from the corner): ${lines.join('; ')}; bars 0.11104 (product -) and 0.11178 (+) within 1e-4, 0.107 +- 0.01; the grid's hmin ${hmin.toFixed(6)} in [${minF.toFixed(6)}, ${(minF + L * hg).toFixed(6)}]${first ? `; first: ${first}` : ''}`);
  }
}

// ---- G-LS6, the ridge's floor -------------------------------------------------------------------------------------------
if (want('G-LS6')) {
  if (!head) report('G-LS6 ridge floor', false, 'no pin file');
  else {
    const X = tableX();
    let bad = 0, first = null, lo0 = Infinity, hi0 = -Infinity, lo1 = Infinity, hi1 = -Infinity;
    head.floor.forEach((p, n) => {
      const k = p.f.map(F);
      const g0 = X.ls_gap_at(k[0], k[1], k[2], 0.0), g1 = X.ls_gap_at(k[0], k[1], k[2], 1.0);
      if (hexOf(g0) !== p.g0 || hexOf(g1) !== p.g1) { bad++; if (!first) first = `F_${n + 1}: bits differ from the pin`; }
      if (!(g0 < 0.1 && g1 > 1.0)) { bad++; if (!first) first = `F_${n + 1}: ${g0} at lam 0, ${g1} at lam 1`; }
      lo0 = Math.min(lo0, g0); hi0 = Math.max(hi0, g0); lo1 = Math.min(lo1, g1); hi1 = Math.max(hi1, g1);
    });
    report('G-LS6 ridge floor', bad === 0, `11 pinned floor points, kernel against the pin bit for bit at lam 0 and 1; the floor ${lo0.toFixed(4)} to ${hi0.toFixed(4)} at lam = 0 (bar below 0.1), ${lo1.toFixed(4)} to ${hi1.toFixed(4)} at lam = 1 (bar above 1.0); the survey's 0.010 to 0.075 and 1.17 to 1.57 stated beside${first ? `; first: ${first}` : ''}`);
  }
}

const ok = results.length > 0 && results.every((x) => x);
console.log(`LANDSCAPE: ${results.filter((x) => x).length} of ${results.length} gates green`);
process.exit(ok ? 0 : 1);
