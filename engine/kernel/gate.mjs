// The S0 kernel gates. usage: node gate.mjs [path/to/kernel.wasm]
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';

const here = dirname(fileURLToPath(import.meta.url));
const wasmPath = process.argv[2] ?? join(here, 'kernel.wasm');
const pins = JSON.parse(readFileSync(join(here, 'pins.json'), 'utf8'));
const bytes = readFileSync(wasmPath);

const GATES = ['K1', 'K2', 'K3', 'K4', 'K5', 'K6', 'K7', 'X1', 'X2'];
const fails = {};
const fail = (g, msg) => { if (!(g in fails)) fails[g] = msg; };
const where = (script, coin, frame, index, got, want) =>
  `script=${script} coin=${coin} frame=${frame} index=${index} got=${got} want=${want}`;

// ---- pin readers -------------------------------------------------------
const hex16 = (v) => BigInt('0x' + v);
// a pinned integer: JSON number, decimal string, or 16-hex-digit string
const pint = (v) => typeof v === 'number' ? BigInt(v)
  : (typeof v === 'string' && v.length === 16 && /^[0-9a-f]+$/.test(v)) ? hex16(v) : BigInt(v);
const isNaNBits = (b) => ((b >> 52n) & 0x7ffn) === 0x7ffn && (b & 0xfffffffffffffn) !== 0n;
const h = (b) => '0x' + BigInt.asUintN(64, b).toString(16).padStart(16, '0');
const toHex = (u8) => Buffer.from(u8.buffer, u8.byteOffset, u8.byteLength).toString('hex');

// ---- instantiate with an EMPTY import object ---------------------------
let inst;
try {
  inst = (await WebAssembly.instantiate(bytes, {})).instance;
} catch (e) {
  // a module that wants imports cannot be instantiated with none: K6 red
  console.log(`K6 FAIL instantiate with empty imports: ${e.message}`);
  for (const g of GATES) if (g !== 'K6') console.log(`${g} FAIL not run (no instance)`);
  console.log(`S0 kernel gates: 0/${GATES.length}`);
  process.exit(1);
}
const X = inst.exports;
const mem = X.memory;
const importCount = WebAssembly.Module.imports(new WebAssembly.Module(bytes)).length;
const pagesBefore = mem.buffer.byteLength / 65536;

const dv = () => new DataView(mem.buffer);
const u8 = (off, n) => new Uint8Array(mem.buffer, off, n);
const f64bits = (off) => dv().getBigUint64(off, true);
const CELLS = 0x1000, MARKS = 0x12000, LEDGER = 0x10000, XCELLS = 0x20000;
const markCount = () => dv().getInt32(56, true);
const ledgerCount = () => dv().getInt32(60, true);
const cellBits = () => { const a = []; for (let i = 0; i < 2404; i++) a.push(f64bits(CELLS + 8 * i)); return a; };
const marksHex = () => toHex(u8(MARKS, markCount() * 52));
const ledgerHex = () => toHex(u8(LEDGER, ledgerCount() * 32));
const bitsOf = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x, true); return d.getBigUint64(0, true); };
const f64of = (b) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, b, true); return d.getFloat64(0, true); };

function checkCells(gate, script, coin, frame, pinned) {
  const got = cellBits();
  for (let i = 0; i < 2404; i++) {
    const want = hex16(pinned[i]);
    if (isNaNBits(got[i])) fail('K7', `NaN computed cell ${where(script, coin, frame, i, h(got[i]), 'finite')}`);
    if (got[i] !== want) { fail(gate, where(script, coin, frame, i, h(got[i]), h(want))); return got; }
  }
  return got;
}
// pinned f64s must not be NaN
function scanPinsNaN() {
  const visit = (v, path) => {
    if (typeof v === 'string' && v.length === 16 && /^[0-9a-f]{16}$/.test(v)) {
      if (isNaNBits(hex16(v))) fail('K7', `pinned NaN at ${path}`);
    } else if (Array.isArray(v)) v.forEach((x, i) => visit(x, `${path}[${i}]`));
    else if (v && typeof v === 'object') for (const k of Object.keys(v)) {
      if (['marks', 'ledger', 'digest', 't', 'reach'].includes(k)) continue;
      visit(v[k], `${path}.${k}`);
    }
  };
  // marks/ledger are byte hex, digest/t are i64s, exact.norm is decimal: skipped above (norm is an f64 only in straight)
  for (const s of ['straight', 'zoom']) visit(pins[s], s);
}
scanPinsNaN();

// ---- straight ----------------------------------------------------------
const straightCells = {}; // coin -> cell bits at frame 300 (for K4)
for (const coin of ['1.0', '0.9']) {
  const a = Number(coin), p = pins.straight[coin];
  X.init(a);
  const norm0 = bitsOf(X.norm());
  const b = Math.sqrt(1 - a * a);
  for (let k = 1; k <= 300; k++) {
    X.frame(1);
    const f = p.frames[k - 1];
    const t = X.t(), nb = bitsOf(X.norm()), mb = bitsOf(X.second_moment()), r = X.reach();
    for (const [nm, g] of [['norm', nb], ['m2', mb]]) if (isNaNBits(g)) fail('K7', `NaN computed ${nm} ${where('straight', coin, k, nm, h(g), 'finite')}`);
    if (t !== BigInt(k)) fail('K1', where('straight', coin, k, 't', t, k));
    if (nb !== hex16(f.norm)) fail('K1', where('straight', coin, k, 'norm', h(nb), h(hex16(f.norm))));
    if (mb !== hex16(f.m2)) fail('K1', where('straight', coin, k, 'm2', h(mb), h(hex16(f.m2))));
    if (BigInt(r) !== pint(f.reach)) fail('K1', where('straight', coin, k, 'reach', r, pint(f.reach)));
    // K2: light
    if (coin === '1.0') {
      if (r !== k) fail('K2', where('straight', coin, k, 'reach', r, k));
      if (nb !== norm0) fail('K2', where('straight', coin, k, 'norm', h(nb), h(norm0)));
    } else if (r > k) fail('K2', where('straight', coin, k, 'reach', r, `<=${k}`));
    // K5: digest and the tagged holon mark
    const dg = BigInt.asUintN(64, X.digest());
    if (dg !== BigInt.asUintN(64, pint(f.digest))) fail('K5', where('straight', coin, k, 'digest', h(dg), h(pint(f.digest))));
    const mc = markCount();
    const last = MARKS + (mc - 1) * 52;
    if (mc < 1 || dv().getUint32(last + 44, true) !== 1 || dv().getUint8(last + 48) !== 4)
      fail('K5', where('straight', coin, k, 'holon mark', mc < 1 ? 'none' : `tag=${dv().getUint32(last + 44, true)} kind=${dv().getUint8(last + 48)}`, 'tag=1 kind=4'));
    if (p.cells[String(k)]) {
      const got = checkCells('K1', 'straight', coin, k, p.cells[String(k)]);
      if (k === 300) straightCells[coin] = got;
    }
  }
  // K3 (fine half): second moment / t^2 within 2% of 1-b at a=0.9
  if (coin === '0.9') {
    const ratio = X.second_moment() / (300 * 300);
    if (!(Math.abs(ratio / (1 - b) - 1) <= 0.02)) fail('K3', where('straight', coin, 300, 'm2/t^2', ratio, `${1 - b}+-2%`));
  }
}

// ---- zoom --------------------------------------------------------------
let coarseSteps = 0;
for (const coin of ['1.0', '0.9']) {
  const a = Number(coin), p = pins.zoom[coin];
  X.init(a);
  // the literal script of SPEC §10
  const script = [];
  for (let i = 0; i < 100; i++) script.push({ n: 1 });
  script.push({ view: [2, 300], n: 50 }, { view: [8, 75], n: 50 });
  for (let i = 0; i < 100; i++) script.push(i === 0 ? { view: [1, 601], n: 1 } : { n: 1 });
  if (script.length !== p.steps.length) fail('K5', `zoom ${coin}: script has ${script.length} steps, pins ${p.steps.length}`);
  for (let s = 0; s < script.length; s++) {
    const st = script[s];
    if (st.view) X.set_view(st.view[0], st.view[1]);
    X.frame(st.n);
    const state = dv().getInt32(44, true);
    const want = p.steps[s];
    const mh = marksHex();
    if (mh !== want.marks) {
      let idx = 0; while (idx < mh.length && mh[idx] === want.marks[idx]) idx++;
      fail(state === 1 ? 'K3' : 'K5', where('zoom', coin, s + 1, `byte ${idx >> 1}`, mh.slice(idx & ~1, (idx & ~1) + 8), want.marks.slice(idx & ~1, (idx & ~1) + 8)));
      if (state === 1) fail('K5', where('zoom', coin, s + 1, 'marks', '(coarse step)', 'see K3'));
    }
    if (state === 1) coarseSteps++;
    const dg = BigInt.asUintN(64, X.digest());
    if (dg !== BigInt.asUintN(64, pint(want.digest))) fail('K5', where('zoom', coin, s + 1, 'digest', h(dg), h(pint(want.digest))));
    const mc = markCount(), last = MARKS + (mc - 1) * 52;
    if (mc < 1 || dv().getUint32(last + 44, true) !== 1 || dv().getUint8(last + 48) !== 4)
      fail('K5', where('zoom', coin, s + 1, 'holon mark', 'missing', 'tag=1 kind=4'));
  }
  // K4: the ledger
  const lh = ledgerHex();
  if (ledgerCount() !== 2) fail('K4', where('zoom', coin, 'end', 'ledger_count', ledgerCount(), 2));
  else {
    if (dv().getInt32(LEDGER + 12, true) !== 1 || dv().getInt32(LEDGER + 32 + 12, true) !== 2)
      fail('K4', where('zoom', coin, 'end', 'dir', `${dv().getInt32(LEDGER + 12, true)},${dv().getInt32(LEDGER + 44, true)}`, '1,2'));
  }
  if (lh !== p.ledger) {
    let i = 0; while (i < lh.length && lh[i] === p.ledger[i]) i++;
    fail('K4', where('zoom', coin, 'end', `ledger byte ${i >> 1}`, lh.slice(i & ~1, (i & ~1) + 8), p.ledger.slice(i & ~1, (i & ~1) + 8)));
  }
  const got = checkCells('K4', 'zoom', coin, 'end', p.cells);
  // never-coarsened run's bits (straight frame 300)
  const ref = straightCells[coin];
  for (let i = 0; i < 2404 && ref; i++) if (got[i] !== ref[i]) { fail('K4', where('zoom-vs-straight', coin, 300, i, h(got[i]), h(ref[i]))); break; }
}

// ---- exact -------------------------------------------------------------
{
  X.exact_init();
  const p = pins.exact;
  for (let k = 1; k <= 60; k++) {
    X.exact_step();
    const f = p.frames[k - 1];
    const norm = BigInt.asIntN(64, X.exact_norm());
    if (norm !== (1n << BigInt(k + 1))) fail('X1', where('exact', '-', k, 'norm', norm, 1n << BigInt(k + 1)));
    if (norm !== BigInt(f.norm)) fail('X1', where('exact', '-', k, 'norm-vs-pin', norm, f.norm));
    if (X.exact_t() !== k) fail('X2', where('exact', '-', k, 'exact_t', X.exact_t(), k));
    const c = new Int32Array(mem.buffer, XCELLS, 484);
    for (let i = 0; i < 484; i++) if (c[i] !== f.cells[i]) { fail('X2', where('exact', '-', k, i, c[i], f.cells[i])); break; }
  }
}

// ---- K6 ----------------------------------------------------------------
if (importCount !== 0) fail('K6', `module declares ${importCount} imports`);
const pagesAfter = mem.buffer.byteLength / 65536;
if (pagesBefore !== 1785 || pagesAfter !== 1785) fail('K6', `memory pages before=${pagesBefore} after=${pagesAfter}, want 1785 (4 through S0, 480 through S1; SPEC_S2 fixes 482; 497 through L1; SPEC_S1X fixes 525; SPEC_TS fixes 910; SPEC_S1X_AMEND7 fixes 950; SPEC_B2X_AMEND1 fixes 1785)`);

// ---- report ------------------------------------------------------------
const notes = {
  K3: 'kernel half: m2/t^2 within 2% of 1-b, and m2 bits via K1 pins; $atan/$cdf/$bin_mass are not exported, so the coarse marks\' bytes in the zoom script (' + coarseSteps + ' coarse steps) are what prove them',
  K6: `imports=${importCount} pages=${pagesBefore}->${pagesAfter}`,
  K7: 'NaN part only (no pinned or computed f64 is NaN); the SIMD-off validation is build.sh\'s',
};
let pass = 0;
for (const g of GATES) {
  if (g in fails) console.log(`${g} FAIL ${fails[g]}`);
  else { pass++; console.log(`${g} PASS${notes[g] ? '  (' + notes[g] + ')' : ''}`); }
}
console.log(`S0 kernel gates: ${pass}/${GATES.length}`);

// ---- K8 kernel-side numbers -------------------------------------------
{
  let best = Infinity;
  for (let r = 0; r < 20; r++) {
    X.init(0.9);
    const t0 = performance.now();
    for (let k = 0; k < 300; k++) X.frame(1);
    best = Math.min(best, (performance.now() - t0) / 300);
  }
  console.log(`K8 kernel: size_bytes=${bytes.length} min_mean_frame1_ms=${best.toFixed(6)} (straight, a=0.9, 20 repeats)`);
}
process.exit(pass === GATES.length ? 0 : 1);
