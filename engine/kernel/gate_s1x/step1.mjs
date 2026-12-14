// SPEC_S1X section 10 step 1: the device's first bits, on functions the kernel already holds.
// l1_sin, l1_cos (L1's $l1_sincos), S0's $atan, and the leaves f64.sqrt and f64.div, each at 2^22 arguments.
// The device's bits must equal the kernel's (WebAssembly, V8) at three launch shapes and twice over; the PTX build
// gate (rule 1); plants XP22 (fused multiply-add on) and XP26 (round for nearest) must turn it red.
// usage: node gate_s1x/step1.mjs <outdir>     (run through grace-sched; writes <outdir>/step1_record.json and .txt)
import './gpu_guard.mjs';
import { readFileSync, writeFileSync, mkdirSync, symlinkSync, readdirSync, existsSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const kdir = resolve(here, '..');
const gpudir = resolve(kdir, '../crates/holon-gpu/s1x');
const outDir = resolve(process.argv[2] || join(kdir, 'build/s1x_step1'));
mkdirSync(outDir, { recursive: true });
const log = [];
const say = (s) => { console.log(s); log.push(s); };
const N = 1 << 22;

// ---- the gate build: src/*.wat plus gate_s1x/step1_exports.wat (exports and the two leaves), nothing else
const gsrc = join(outDir, 'gate_src');
if (existsSync(gsrc)) rmSync(gsrc, { recursive: true });
mkdirSync(gsrc);
for (const f of readdirSync(join(kdir, 'src')).filter((x) => x.endsWith('.wat'))) symlinkSync(join(kdir, 'src', f), join(gsrc, f));
symlinkSync(join(here, 'step1_exports.wat'), join(gsrc, 'zz_step1_exports.wat'));
const gwasm = join(outDir, 'kernel_step1.wasm');
say(execFileSync('bash', [join(kdir, 'build.sh'), gsrc, gwasm]).toString().trim());
const sha = (p) => execFileSync('sha256sum', [p]).toString().split(' ')[0];
say(`kernel.wasm sha256 ${sha(join(kdir, 'kernel.wasm'))}; gate build sha256 ${sha(gwasm)}`);
const inst = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(gwasm)), {});
const K = inst.exports;

// ---- the generator (SPEC_L1 section 8, SPEC_S1X section 6's seed), restarted per function
function gen(seed = 0x53582026n) {
  let s = seed;
  return () => { s = (s * 6364136223846793005n + 1442695040888963407n) & 0xffffffffffffffffn; return Number(s >> 11n) / 9007199254740992; };
}
const buf = new ArrayBuffer(8); const dv = new DataView(buf);
const bitsOf = (x) => { dv.setFloat64(0, x, true); return dv.getBigUint64(0, true); };
const fromBits = (b) => { dv.setBigUint64(0, BigInt.asUintN(64, b), true); return dv.getFloat64(0, true); };
const hex = (x) => '0x' + bitsOf(x).toString(16).padStart(16, '0');
const nextUp = (x) => { const b = bitsOf(x); if (x === 0) return 5e-324; return x > 0 ? fromBits(b + 1n) : fromBits(b - 1n); };
const nextDown = (x) => -nextUp(-x);
// a double with uniform sign, uniform binary exponent in [e0, e1], uniform mantissa (subnormal when the exponent is below -1022)
function logUniform(g, e0, e1, signs = true) {
  const e = e0 + Math.floor(g() * (e1 - e0 + 1));
  const mant = BigInt(Math.floor(g() * 4503599627370496));
  const neg = signs && g() < 0.5;
  let b;
  if (e < -1022) { const sh = BigInt(-1022 - e); b = ((1n << 52n) | mant) >> sh; if (b === 0n) b = 1n; }
  else b = (BigInt(e + 1023) << 52n) | mant;
  return neg ? -fromBits(b) : fromBits(b);
}
const EDGES = [0, -0, 5e-324, -5e-324, 2 ** -1022, -(2 ** -1022), 1e-310, -1e-310];
const pins = JSON.parse(readFileSync(join(kdir, 'pinsl1.json'), 'utf8'));
const INVPIO2 = fromBits(0x3fe45f306dc9c883n);

// ---- the five scripts. Each entry: [x, y]. Entries of a trap class are expected to set the flag.
function script(fn) {
  const g = gen(); const xs = []; const cls = {};
  const add = (c, x, y = 0) => { xs.push([x, y]); cls[c] = (cls[c] || 0) + 1; };
  if (fn === 'l1_sin' || fn === 'l1_cos') {
    for (const b of pins.trig.xs) add('pins', fromBits(BigInt(b)));
    for (const b of pins.trig.special_args) add('pins', fromBits(BigInt(b)));
    // x with x * INVPIO2 a half-integer (nearest and round part there), and their neighbours
    for (let k = -41; k <= 40; k++) {
      const h = k + 0.5; let x = h / INVPIO2; if (!(Math.abs(x) < 64)) continue;
      for (let j = 0; j < 64; j++) x = nextDown(x);
      for (let j = 0; j < 129; j++, x = nextUp(x)) { if (Math.abs(x) >= 64) continue; add(x * INVPIO2 === h ? 'half' : 'near-half', x); }
    }
    for (const e of EDGES) add('edge', e);
    add('edge', nextDown(64)); add('edge', -nextDown(64));
    for (const t of [NaN, Infinity, -Infinity, 64, -64]) add('trap', t);
    while (xs.length < N) add('drawn', g() < 0.75 ? (g() - 0.5) * 128 : logUniform(g, -1074, 5));
  } else if (fn === 'g_atan') {
    for (const e of EDGES) add('edge', e);
    for (const t of [Infinity, -Infinity, 2 ** 66, -(2 ** 66), 2 ** -29, -(2 ** -29), 0.4375, 0.6875, 1.1875, 2.4375, -0.4375, -0.6875, -1.1875, -2.4375]) {
      if (!Number.isFinite(t)) { add('branch', t); continue; }
      let x = t; for (let j = 0; j < 8; j++) x = nextDown(x); for (let j = 0; j < 17; j++, x = nextUp(x)) add('branch', x);
    }
    while (xs.length < N) add('drawn', g() < 0.5 ? (g() - 0.5) * 8 : logUniform(g, -1074, 1023));
  } else if (fn === 'g_sqrt') {
    for (const e of EDGES) if (!(e < 0) || Object.is(e, -0)) add('edge', e);
    add('edge', Infinity); add('edge', 1); add('edge', 4); add('edge', 2);
    for (let i = 0; i < 65536; i++) add('subnormal', logUniform(g, -1074, -1023, false));
    while (xs.length < N) add('drawn', logUniform(g, -1074, 1023, false));
  } else if (fn === 'g_div') {
    const norms = [1, -1, 3, -0.1, 2 ** 1000, -(2 ** -1000), Infinity, -Infinity];
    for (const a of [...EDGES, ...norms]) for (const b of [...EDGES, ...norms]) {
      const r = a / b; if (Number.isNaN(r)) continue; add('edge', a, b);
    }
    for (let i = 0; i < 65536; i++) add('subnormal-operand', logUniform(g, -1074, -1023), logUniform(g, -60, 60));
    for (let i = 0; i < 65536; i++) add('subnormal-operand', logUniform(g, -60, 60), logUniform(g, -1074, -1023));
    for (let i = 0; i < 131072; i++) {
      // results that are subnormal: |x/y| below 2^-1022
      const y = logUniform(g, 0, 60); const x = logUniform(g, -1074 + 1, -1023 + 60) ; add('subnormal-result', x, y);
    }
    while (xs.length < N) add('drawn', logUniform(g, -1074, 1023), logUniform(g, -1074, 1023));
  }
  if (xs.length > N) throw new Error(fn + ': script longer than 2^22');
  return { xs, cls };
}

// ---- the kernel's bits
function kernelRun(fn, xs) {
  const out = new Float64Array(xs.length); const trap = new Uint8Array(xs.length);
  const f = K[fn];
  for (let i = 0; i < xs.length; i++) {
    try { out[i] = fn === 'g_div' ? f(xs[i][0], xs[i][1]) : f(xs[i][0]); }
    catch (e) { if (!(e instanceof WebAssembly.RuntimeError)) throw e; trap[i] = 1; }
  }
  return { out, trap };
}

// ---- the device
function buildDevice(tag, plant) {
  const dir = join(outDir, 'dev_' + tag);
  const roots = 'export:l1_sin,export:l1_cos,export:g_atan,export:g_sqrt,export:g_div';
  const txt = execFileSync('bash', [join(gpudir, 'build.sh'), 'step1', gwasm, roots, dir, ...(plant ? ['--plant', plant] : [])]).toString();
  const kv = Object.fromEntries(txt.split('\n').filter((l) => /^[a-z_0-9]+=/.test(l)).flatMap((l) => (/^ptx_f64_arith=/.test(l) ? l.split(' ') : [l])).map((l) => [l.split('=')[0], l.slice(l.indexOf('=') + 1)]));
  return { dir, bin: join(dir, 'step1'), log: txt, kv };
}
const FN_ID = { l1_sin: 1, l1_cos: 2, g_atan: 3, g_sqrt: 4, g_div: 5 };
function deviceRun(dev, fn, inPath, n, block, grid, repeat = 1) {
  const op = join(outDir, `out_${fn}.bin`);
  execFileSync(dev.bin, [String(FN_ID[fn]), inPath, String(n), op, String(block), String(grid), String(repeat)]);
  const raw = readFileSync(op); const res = [];
  const rec = n * 12;
  for (let r = 0; r < repeat; r++) {
    const b = raw.buffer.slice(raw.byteOffset + r * rec, raw.byteOffset + (r + 1) * rec);
    res.push({ out: new Float64Array(b, 0, n), flag: new Uint32Array(b, n * 8, n) });
  }
  rmSync(op);
  return res;
}
function compare(xs, cls, ker, dev) {
  let diffs = 0; let first = null;
  const ko = new BigUint64Array(ker.out.buffer); const dO = new BigUint64Array(dev.out.buffer, dev.out.byteOffset, dev.out.length);
  for (let i = 0; i < xs.length; i++) {
    const kt = ker.trap[i]; const dt = dev.flag[i] !== 0;
    const bad = kt ? !dt : (dt || ko[i] !== dO[i]);
    if (bad) { diffs++; if (!first) first = { i, x: hex(xs[i][0]), y: hex(xs[i][1]), kernel: kt ? 'trap' : '0x' + ko[i].toString(16), device: dt ? `flag ${dev.flag[i]}` : '0x' + dO[i].toString(16) }; }
  }
  return { diffs, first };
}

const record = { step: 1, date: new Date().toISOString(), n_per_function: N, functions: {}, plants: {} };
const nvsmi = () => execFileSync('nvidia-smi', ['--query-gpu=name,memory.used,temperature.gpu,clocks_throttle_reasons.active', '--format=csv,noheader']).toString().trim();
say('device at start: ' + nvsmi());
const dev = buildDevice('main');
say(dev.log.trim());
record.build = dev.kv;
const SHAPES = [[64, 1], [256, 127], [1024, 0]];
const plantDevs = { XP22: buildDevice('XP22', 'XP22'), XP26: buildDevice('XP26', 'XP26') };
for (const [p, d] of Object.entries(plantDevs)) say(`plant ${p} build: ptx_gate=${d.kv.ptx_gate} (${d.kv.ptx_f64_without_rn} f64 ops without .rn, ${d.kv.ptx_fma_mad_rcp_approx} fma/mad/rcp/approx)`);
const plantDiffs = { XP22: 0, XP26: 0 };
let allGreen = dev.kv.ptx_gate === 'GREEN';
for (const fn of Object.keys(FN_ID)) {
  const { xs, cls } = script(fn);
  const ker = kernelRun(fn, xs);
  const nanOut = ker.out.reduce((a, v, i) => a + (!ker.trap[i] && Number.isNaN(v) ? 1 : 0), 0);
  if (nanOut) throw new Error(`${fn}: ${nanOut} arguments make the kernel return a NaN; the script must not hold them`);
  const inArr = new Float64Array(2 * xs.length); xs.forEach(([x, y], i) => { inArr[2 * i] = x; inArr[2 * i + 1] = y; });
  const inPath = join(outDir, `in_${fn}.bin`); writeFileSync(inPath, Buffer.from(inArr.buffer));
  const runs = [];
  for (const [b, gr] of SHAPES) runs.push({ shape: `${b}x${gr || 'largest'}`, ...compare(xs, cls, ker, deviceRun(dev, fn, inPath, xs.length, b, gr, 1)[0]) });
  const twice = deviceRun(dev, fn, inPath, xs.length, 1024, 0, 2);
  runs.push({ shape: '1024xlargest, again (1 of 2)', ...compare(xs, cls, ker, twice[0]) });
  runs.push({ shape: '1024xlargest, again (2 of 2)', ...compare(xs, cls, ker, twice[1]) });
  const traps = ker.trap.reduce((a, v) => a + v, 0);
  const green = runs.every((r) => r.diffs === 0);
  allGreen = allGreen && green;
  for (const p of Object.keys(plantDevs)) {
    const r = compare(xs, cls, ker, deviceRun(plantDevs[p], fn, inPath, xs.length, 256, 0, 1)[0]);
    plantDiffs[p] += r.diffs;
    record.plants[p] = record.plants[p] || {}; record.plants[p][fn] = r;
  }
  record.functions[fn] = { classes: cls, traps_pinned: traps, input_sha256: sha(inPath), green, runs };
  say(`${fn}: ${xs.length} arguments ${JSON.stringify(cls)}; kernel traps ${traps}; ` + runs.map((r) => `${r.shape}: ${r.diffs} differ`).join('; ') + (green ? ' -> GREEN' : ` -> RED first ${JSON.stringify(runs.find((r) => r.diffs).first)}`));
  rmSync(inPath);
}
for (const p of Object.keys(plantDevs)) {
  const caughtPtx = plantDevs[p].kv.ptx_gate === 'RED';
  const caughtBits = plantDiffs[p] > 0;
  record.plants[p].ptx_gate = plantDevs[p].kv.ptx_gate; record.plants[p].bit_differences = plantDiffs[p];
  record.plants[p].caught = p === 'XP22' ? (caughtPtx && caughtBits) : caughtBits;
  say(`plant ${p}: ptx_gate ${plantDevs[p].kv.ptx_gate}, ${plantDiffs[p]} arguments differ -> ${record.plants[p].caught ? 'CAUGHT' : 'MISSED'}`);
  const fnsHit = Object.entries(record.plants[p]).filter(([k, v]) => v && v.diffs).map(([k, v]) => `${k} ${v.diffs} (first ${JSON.stringify(v.first)})`);
  say(`  ${p} by function: ${fnsHit.join('; ') || 'none'}`);
}
say('device at end: ' + nvsmi());
record.ptx_gate = dev.kv.ptx_gate;
record.verdict = allGreen && Object.values(record.plants).every((p) => p.caught) ? 'GREEN' : 'RED';
say('STEP 1 ' + record.verdict);
writeFileSync(join(outDir, 'step1_record.json'), JSON.stringify(record, null, 1));
writeFileSync(join(outDir, 'step1_record.txt'), log.join('\n') + '\n');
