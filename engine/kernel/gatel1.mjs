// The L1 kernel gates (SPEC_L1.md sections 8, 9). usage: node gatel1.mjs [path/to/kernel.wasm] [--no-speed]   (reads ./pinsl1.json)
// LG1 bits (its sub-check "LG1 corner" is SPEC_L1_AMEND1's sixteen corner points), LG4 regime (the "earlier gate scripts stay
// green" half is run separately), LG5 speed, LG8 the photon's phase at the corner (SPEC_L1_AMEND1 section 2; reads the pinned referee `ew`).
// LG2, LG3, LG6, LG7 are the referee's (pinl1 LG2|LG3|LG6|LG7).
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const noSpeed = args.includes('--no-speed');
const wasmPath = args.find((a) => !a.startsWith('--')) ?? join(here, 'kernel.wasm');
const pins = JSON.parse(readFileSync(join(here, 'pinsl1.json'), 'utf8'));
const bytes = readFileSync(wasmPath);

// ---- bits ----------------------------------------------------------------
const M64 = (1n << 64n) - 1n, FNV_PRIME = 0x100000001b3n, FNV_OFF = 0xcbf29ce484222325n;
const bb = new BigUint64Array(1), ff = new Float64Array(bb.buffer);
const fromHex = (s) => { bb[0] = BigInt(s); return ff[0]; };            // f64 from its 16-hex-digit bits
const hex = (v) => '0x' + BigInt.asUintN(64, v).toString(16).padStart(16, '0');
const f64hex = (x) => { ff[0] = x; return hex(bb[0]); };
const lc = (s) => String(s).toLowerCase();
class Fnv {
  constructor() { this.h = FNV_OFF; }
  bytes(u8) { let h = this.h; for (let i = 0; i < u8.length; i++) h = ((h ^ BigInt(u8[i])) * FNV_PRIME) & M64; this.h = h; }
  f64(x) { ff[0] = x; this.bytes(new Uint8Array(bb.buffer)); }          // little-endian on every supported host
  hex() { return hex(this.h); }
}

// ---- instantiate with an EMPTY import object ---------------------------------
const REQUIRED = ['memory', 'l1_init', 'l1_set', 'l1_grid', 'l1_sin', 'l1_cos', 'l1_point', 'l1_base', 'l1_refusals'];
let module, inst;
try {
  module = new WebAssembly.Module(bytes);
  inst = await WebAssembly.instantiate(module, {});
} catch (e) {
  console.log(`LG4 regime: FAIL (instantiate with empty imports: ${e.message})`);
  console.log('LG1 FAIL (not run, no instance)');
  process.exit(1);
}
const X = inst.exports;
const missing = REQUIRED.filter((n) => !(n in X));
if (missing.length) {
  console.log(`LG4 regime: FAIL (missing exports: ${missing.join(', ')})`);
  console.log('LG1 FAIL (not run, missing exports)');
  process.exit(1);
}
const mem = X.memory;
const importCount = WebAssembly.Module.imports(module).length;
const pagesBefore = mem.buffer.byteLength / 65536;

const HEADL1 = 0x1F00000, OUT = HEADL1 + 0x100;
const dv = () => new DataView(mem.buffer);
const outBytes = () => new Uint8Array(mem.buffer, OUT, 64);
const outHex = () => { const d = dv(), r = []; for (let i = 0; i < 8; i++) r.push(hex(d.getBigUint64(OUT + 8 * i, true))); return r; };
const boxesH = () => dv().getBigInt64(HEADL1 + 80, true);
const cappedH = () => dv().getBigInt64(HEADL1 + 88, true);
const F = fromHex;

// ---- LG1 -----------------------------------------------------------------------
let scriptName = '';
const fails = {};                 // script -> first mismatch message
function eq(what, got, want) {
  if (lc(got) !== lc(want)) { if (!(scriptName in fails)) fails[scriptName] = `${what}: got ${got} want ${want}`; return false; }
  return true;
}
const eqN = (what, got, want) => eq(what, String(got), String(want));
const doSet = (z, p, images, mode, what) => eqN(`${what} l1_set return`, X.l1_set(F(z), F(p[0]), F(p[1]), F(p[2]), images, mode), 1);
const doGrid = (g, what) => eqN(`${what} l1_grid return`, X.l1_grid(F(g.t0), F(g.t1), g.nslab, F(g.tol), g.mind, g.maxd), 1);
function checkOut(what, want) { const got = outHex(); for (let i = 0; i < 8; i++) eq(`${what} OUT[${i}]`, got[i], want[i]); }
function runBase(what, ids, rs) {
  ids.forEach((id, i) => {
    const r = rs[i], w = `${what} id ${id}`;
    eqN(`${w} pinned id`, r.id, id);
    const ret = X.l1_base(id);
    checkOut(w, r.out);
    eqN(`${w} boxes (header)`, boxesH(), r.boxes);
    eqN(`${w} capped (header)`, cappedH(), r.capped);
    eqN(`${w} l1_base return`, ret, r.boxes);
  });
}
function feedPoints(pts, n, what, dig) {
  const first = [];
  for (let i = 0; i < n; i++) {
    X.l1_point(F(pts[i][0]), F(pts[i][1]), F(pts[i][2]));
    dig.bytes(outBytes());
    if (i < 4) first.push(outHex());
  }
  return first;
}

const scripts = [];
const script = (name, fn) => scripts.push([name, fn]);

X.l1_init();

script('trig', () => {
  const t = pins.trig, dig = new Fnv();
  for (const h of t.xs) { const x = F(h); dig.f64(X.l1_sin(x)); dig.f64(X.l1_cos(x)); }
  eq('digest(sin,cos) over 4096', dig.hex(), t.digest);
  t.special_args.forEach((h, i) => {
    const x = F(h);
    eq(`special[${i}] sin`, f64hex(X.l1_sin(x)), t.special[i][0]);
    eq(`special[${i}] cos`, f64hex(X.l1_cos(x)), t.special[i][1]);
  });
});

script('point', () => {
  const P = pins.point;
  P.settings.forEach((S, si) => {
    const what = `setting ${si} (mode ${S.mode}, images ${S.images})`;
    doSet(S.z, S.p, S.images, S.mode, what);
    const dig = new Fnv();
    const first = feedPoints(P.points, P.points.length, what, dig);
    eq(`${what} digest over ${P.points.length} points`, dig.hex(), S.digest);
    first.forEach((o, i) => o.forEach((h, j) => eq(`${what} first4[${i}][${j}]`, h, S.first4[i][j])));
  });
});

script('special', () => {
  const S = pins.special;
  doSet(S.z, S.p, S.images, S.mode, 'special');
  S.points.forEach((p, i) => { X.l1_point(F(p[0]), F(p[1]), F(p[2])); checkOut(`special point ${i}`, S.out[i]); });
});

script('corner', () => {
  const C = pins.corner;
  doSet(C.z, C.p, C.images, C.mode, 'corner');
  C.points.forEach((p, i) => { X.l1_point(F(p[0]), F(p[1]), F(p[2])); checkOut(`corner point ${i}`, C.out[i]); });
});

script('tests', () => {
  const T = pins.tests;
  T.modes.forEach((M, mi) => {
    const what = `mode ${M.mode}`;
    doSet(M.z, M.p, M.images, M.mode, what);
    const dig = new Fnv();
    feedPoints(T.points, T.points.length, what, dig);
    eq(`${what} digest over ${T.points.length} points`, dig.hex(), M.digest);
    doGrid(T.grid, what);
    runBase(what, T.ids, M.base);
  });
});

script('base', () => {
  const B = pins.base;
  B.settings.forEach((S, si) => {
    const what = `mode ${S.mode}`;
    doSet(S.z, S.p, S.images, S.mode, what);
    doGrid(B.grid, what);
    runBase(what, B.ids, S.base);
  });
});

script('base2', () => {
  pins.base2.runs.forEach((R, ri) => {
    R.settings.forEach((S) => {
      const what = `run ${ri} mode ${S.mode}`;
      doSet(S.z, S.p, S.images, S.mode, what);
      doGrid(R.grid, what);
      runBase(what, R.ids, S.base);
    });
  });
});

script('refuse', () => {
  const R = pins.refuse;
  R.calls.forEach((K, i) => {
    const what = `call ${i} ${K.op}`;
    let ret;
    if (K.op === 'set') { const a = K.args; ret = X.l1_set(F(a[0]), F(a[1]), F(a[2]), F(a[3]), a[4], a[5]); }
    else if (K.op === 'grid') { const a = K.args; ret = X.l1_grid(F(a[0]), F(a[1]), a[2], F(a[3]), a[4], a[5]); }
    else { ret = X.l1_base(K.args[0]); }
    eqN(`${what} return`, ret, K.ret);
    eqN(`${what} refusals`, X.l1_refusals(), K.refusals);
  });
  eqN('final refusals', X.l1_refusals(), R.refusals);
});

let lg1 = true;
for (const [name, fn] of scripts) {
  scriptName = name;
  try { fn(); } catch (e) { if (!(name in fails)) fails[name] = `trap: ${e.message}`; }
  const ok = !(name in fails);
  if (!ok) lg1 = false;
  console.log(`LG1 ${name} ${ok ? 'PASS' : 'FAIL'}${ok ? '' : ' (' + fails[name] + ')'}`);
  // a trap leaves the instance in an unknown state; later scripts still run and report
}
console.log(`LG1 ${lg1 ? 'PASS' : 'FAIL'}`);

// ---- LG4 regime ----------------------------------------------------------------
const pagesAfter = mem.buffer.byteLength / 65536;
const lg4Bad = [];
if (importCount !== 0) lg4Bad.push(`${importCount} imports`);
if (mem.buffer.byteLength !== 1206 * 65536) lg4Bad.push(`memory ${pagesBefore} pages at start, now ${pagesAfter}, want 1206`);
if (pagesBefore !== 1206) lg4Bad.push(`memory ${pagesBefore} pages before the scripts, want 1206`);
const lg4 = lg4Bad.length === 0;
console.log(`LG4 regime: ${lg4 ? 'PASS' : 'FAIL'} (imports ${importCount}, memory ${pagesBefore} -> ${pagesAfter} pages${lg4 ? '' : '; ' + lg4Bad.join('; ')})`);

// ---- LG5 speed ---------------------------------------------------------------------
let lg5 = true;
if (noSpeed) {
  console.log('LG5 speed: skipped (--no-speed)');
} else {
  const timeIt = (S, label) => {
    const pts = pins.point.points.slice(0, 256).map((p) => [F(p[0]), F(p[1]), F(p[2])]);
    doSet(S.z, S.p, S.images, S.mode, label);
    for (let i = 0; i < 256; i++) X.l1_point(pts[i][0], pts[i][1], pts[i][2]);   // warm up
    let calls = 0; const t0 = performance.now(); let t1 = t0;
    while (t1 - t0 < 1000) {
      for (let r = 0; r < 4; r++) for (let i = 0; i < 256; i++) X.l1_point(pts[i][0], pts[i][1], pts[i][2]);
      calls += 1024; t1 = performance.now();
    }
    return ((t1 - t0) * 1e6) / calls;
  };
  const S1 = pins.point.settings.find((s) => s.mode === 0 && s.images === 1);
  const S4 = pins.point.settings.find((s) => s.mode === 0 && s.images === 4);
  const ns1 = timeIt(S1, 'LG5 images 1'), ns4 = timeIt(S4, 'LG5 images 4');
  lg5 = ns1 <= 1000;
  console.log(`LG5 speed: ${lg5 ? 'PASS' : 'FAIL'} (mode 0, one image ${ns1.toFixed(0)} ns per l1_point, bar 1000 ns; four images ${ns4.toFixed(0)} ns)`);
}

// ---- LG8 the phase at the corner (SPEC_L1_AMEND1 section 2) ---------------------------
// exact ew.im at the f64 l_a: x_a = (PI - l_a) + PI_LO (the subtraction is exact), c_a = sin(x_a / 2), omq = (c0 c1 c2)^2, q = 1 - omq.
const PI_LO = 1.2246467991473532e-16;
const cornerPts = pins.corner.points.map((p) => p.map(F));
const lg8Ref = cornerPts.map((l) => {
  const c = l.map((la) => Math.sin(((Math.PI - la) + PI_LO) / 2));
  const pr = c[0] * c[1] * c[2], omq = pr * pr, q = 1 - omq;
  return { exact: 2 * Math.sqrt(q * omq), pairs: c[0] * c[1] + c[0] * c[2] + c[1] * c[2] };
});
const lg8Ratio = (pinnedIm, r) => Math.abs(pinnedIm - r.exact) / (1e-15 * r.pairs + 1e-15 * r.exact);   // error over bar; <= 1 passes
const photonIm = (arr) => arr.map((e) => F(e[2]));
const prodIm = photonIm(pins.corner.photon), sumIm = photonIm(pins.corner.sum_form);
const prodRatios = prodIm.map((v, i) => lg8Ratio(v, lg8Ref[i]));
const worst = Math.max(...prodRatios);
const lg8a = prodRatios.every((r) => r <= 1) && Number.isFinite(worst);
const sumFail = sumIm.map((v, i) => !(lg8Ratio(v, lg8Ref[i]) <= 1));
const sumFailTotal = sumFail.filter(Boolean).length, sumFailD5 = sumFail.slice(8, 12).filter(Boolean).length;
const lg8b = sumFailD5 >= 1;
const lg8 = lg8a && lg8b;
console.log(`LG8 corner phase: ${lg8 ? 'PASS' : 'FAIL'} (product form: ${prodRatios.filter((r) => r <= 1).length}/16 within the bar, worst error/bar ${worst.toExponential(3)}; ` +
  `original sum form, reported: ${sumFailTotal}/16 fail the bar, ${sumFailD5}/4 at d = 1e-5, staked at least 1)`);

const ok = lg1 && lg4 && lg5 && lg8;
console.log(`L1 kernel gates: ${ok ? 'PASS' : 'FAIL'}`);
process.exit(ok ? 0 : 1);
