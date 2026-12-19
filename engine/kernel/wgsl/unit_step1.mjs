// unit_step1.mjs -- S1X step 1 on WebGPU (SPEC_WGSL.md section 4): the gate build, the scripts, the kernel's bits,
// the shader (translated leaves + f64e.wgsl + step1_main.wgsl), the source gate, and the device runs. Shared by
// gate_unit_step1.mjs (G-W-UNIT) and gate_det.mjs (G-W-DET).
import { readFileSync, writeFileSync, mkdirSync, symlinkSync, readdirSync, existsSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import * as H from './host.mjs';

export const kdir = resolve(H.here, '..');
export const N = 1 << 22;
export const FNS = ['l1_sin', 'l1_cos', 'g_atan', 'g_sqrt', 'g_div'];
export const FN_ID = { l1_sin: 1, l1_cos: 2, g_atan: 3, g_sqrt: 4, g_div: 5 };
// the input digests of the CUDA run (s1x_runs/step1_record.json)
export const CUDA_INPUT_SHA = JSON.parse(readFileSync(join(kdir, 's1x_runs/step1_record.json'), 'utf8')).functions;

// ---- the gate build: src/*.wat plus gate_s1x/step1_exports.wat (as gate_s1x/step1.mjs makes it)
export function gateBuild(outDir) {
  const gsrc = join(outDir, 'gate_src');
  if (existsSync(gsrc)) rmSync(gsrc, { recursive: true });
  mkdirSync(gsrc, { recursive: true });
  for (const f of readdirSync(join(kdir, 'src')).filter((x) => x.endsWith('.wat'))) symlinkSync(join(kdir, 'src', f), join(gsrc, f));
  symlinkSync(join(kdir, 'gate_s1x/step1_exports.wat'), join(gsrc, 'zz_step1_exports.wat'));
  const gwasm = join(outDir, 'kernel_step1.wasm');
  execFileSync('bash', [join(kdir, 'build.sh'), gsrc, gwasm]);
  return gwasm;
}

// ---- the scripts: gate_s1x/step1.mjs's generator and script(), copied verbatim (that file runs the CUDA build on import)
function gen(seed = 0x53582026n) {
  let s = seed;
  return () => { s = (s * 6364136223846793005n + 1442695040888963407n) & 0xffffffffffffffffn; return Number(s >> 11n) / 9007199254740992; };
}
const buf = new ArrayBuffer(8); const dv = new DataView(buf);
const bitsOf = (x) => { dv.setFloat64(0, x, true); return dv.getBigUint64(0, true); };
const fromBits = (b) => { dv.setBigUint64(0, BigInt.asUintN(64, b), true); return dv.getFloat64(0, true); };
export const hex = (x) => '0x' + bitsOf(x).toString(16).padStart(16, '0');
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

// the script as step1.mjs writes in_<fn>.bin (n records of two f64), checked against the CUDA run's digest
export function inputs(fn) {
  const { xs, cls } = script(fn);
  const inArr = new Float64Array(2 * xs.length); xs.forEach(([x, y], i) => { inArr[2 * i] = x; inArr[2 * i + 1] = y; });
  const sha = H.sha256(Buffer.from(inArr.buffer));
  if (sha !== CUDA_INPUT_SHA[fn].input_sha256) throw new Error(`${fn}: input sha256 ${sha} is not the CUDA run's ${CUDA_INPUT_SHA[fn].input_sha256}`);
  return { xs, cls, inArr, sha };
}

// the kernel's bits (WebAssembly, V8): out (f64 bits as u32 pairs) and trap
export function kernelRun(K, fn, inArr) {
  const n = inArr.length / 2; const out = new Float64Array(n); const trap = new Uint8Array(n); const f = K[fn];
  for (let i = 0; i < n; i++) {
    try { out[i] = fn === 'g_div' ? f(inArr[2 * i], inArr[2 * i + 1]) : f(inArr[2 * i]); }
    catch (e) { if (!(e instanceof WebAssembly.RuntimeError)) throw e; trap[i] = 1; }
  }
  return { out: new Uint32Array(out.buffer), trap };
}

// ---- the shader
const ROOTS = 'export:l1_sin,export:l1_cos,export:g_atan,export:g_sqrt,export:g_div';
export function translate(gwasm, dir, plant = '') {
  mkdirSync(dir, { recursive: true });
  const leaves = join(dir, `step1_leaves${plant ? '_' + plant : ''}.wgsl`);
  const log = execFileSync('node', [join(H.here, 'translate_wgsl.mjs'), gwasm, leaves, ROOTS, ...(plant ? ['--plant', plant] : [])]).toString();
  const counts = JSON.parse(log.match(/^f64_counts=(.*)$/m)[1]);
  return { leaves: readFileSync(leaves, 'utf8'), counts, log: log.trim() };
}
// pd: '' | 'PD1' | 'PD2' (G-W-DET's plants, in the record loop)
export function shader(leaves, pd = '') {
  let main = readFileSync(join(H.here, 'step1_main.wgsl'), 'utf8');
  if (pd === 'PD1') main = main.replace('//PD1', 'if (lid.x == 0u) { v.x = v.x ^ 1u; }');
  if (pd === 'PD2') {
    main = main.replace('//PD2-BINDING', '@group(0) @binding(4) var<storage, read_write> ctr: array<atomic<u32>>;');
    main = main.replace('//STORE\n    outv[r] = v; flags[r] = fl;', 'let s = pm.start + atomicAdd(&ctr[0], 1u); outv[s] = v; flags[s] = fl;');
  }
  return readFileSync(join(H.here, 'f64e.wgsl'), 'utf8') + '\n' + leaves + '\n' + main;
}

// ---- the source gate (section 5, rule 1's analogue), on the lexical tokens with comments removed
const FLOAT_BUILTINS = ['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'atan2', 'sinh', 'cosh', 'tanh', 'asinh', 'acosh', 'atanh', 'exp', 'exp2', 'log', 'log2', 'pow', 'sqrt',
  'inverseSqrt', 'fma', 'fract', 'floor', 'ceil', 'round', 'trunc', 'mix', 'step', 'smoothstep', 'normalize', 'length', 'distance', 'cross', 'ldexp', 'frexp', 'modf',
  'quantizeToF16', 'degrees', 'radians', 'faceForward', 'reflect', 'refract', 'saturate', 'determinant', 'transpose', 'pack2x16float', 'unpack2x16float',
  'pack4x8unorm', 'pack4x8snorm', 'unpack4x8unorm', 'unpack4x8snorm', 'pack2x16unorm', 'pack2x16snorm', 'unpack2x16unorm', 'unpack2x16snorm', 'dpdx', 'dpdy', 'fwidth'];
const KIND_FN = { 'f64.add': 'f64e_add', 'f64.sub': 'f64e_sub', 'f64.mul': 'f64e_mul', 'f64.div': 'f64e_div', 'f64.sqrt': 'f64e_sqrt', 'f64.abs': 'f64e_abs', 'f64.neg': 'f64e_neg',
  'f64.nearest': 'f64e_nearest', 'f64.floor': 'f64e_floor', 'f64.ceil': 'f64e_ceil', 'f64.trunc': 'f64e_trunc', 'f64.copysign': 'f64e_copysign', 'f64.eq': 'f64e_eq', 'f64.ne': 'f64e_ne',
  'f64.lt': 'f64e_lt', 'f64.le': 'f64e_le', 'f64.gt': 'f64e_gt', 'f64.ge': 'f64e_ge', 'f64.convert_i32_s': 'f64e_convert_i32_s', 'f64.convert_i32_u': 'f64e_convert_i32_u',
  'f64.convert_i64_s': 'f64e_convert_i64_s', 'f64.convert_i64_u': 'f64e_convert_i64_u' };
export function sourceGate(full, leaves, counts) {
  const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\/\/[^\n]*/g, ' ');
  const code = strip(full).replace(/\b0[xX][0-9a-fA-F]+[iu]?\b/g, ' HEX ');
  const fail = [];
  const typeTok = code.match(/\b(f16|f32|f64)\b/g); if (typeTok) fail.push(`float type tokens: ${typeTok.length}`);
  const lit = code.match(/(\b\d+\.\d*|\.\d+\b|\b\d+[eE][+-]?\d+|\b\d+[fh]\b)/g); if (lit) fail.push(`float literals: ${lit.slice(0, 3).join(' ')}`);
  const fb = [...code.matchAll(/\b([A-Za-z_][A-Za-z0-9_]*)\s*\(/g)].map((m) => m[1]).filter((n) => FLOAT_BUILTINS.includes(n));
  if (fb.length) fail.push(`float builtins: ${[...new Set(fb)].join(',')}`);
  const lv = strip(leaves) + '\n' + strip(readFileSync(join(H.here, 'step1_main.wgsl'), 'utf8'));
  const fmaCalls = (lv.match(/\bf64e_fma\s*\(/g) || []).length; if (fmaCalls) fail.push(`f64e_fma calls outside the library: ${fmaCalls}`);
  const lstrip = strip(leaves);
  const countRows = [];
  for (const [k, c] of Object.entries(counts)) {
    if (k === 'f64.reinterpret_i64' || k === 'i64.reinterpret_f64') continue; // a bit copy, no call
    const fn = KIND_FN[k]; if (!fn) { fail.push(`no library name for ${k}`); continue; }
    const got = (lstrip.match(new RegExp(`\\b${fn}\\s*\\(`, 'g')) || []).length;
    countRows.push(`${k} ${c}/${got}`);
    if (got !== c) fail.push(`${k}: ${c} instructions, ${got} ${fn} calls`);
  }
  return { gate: fail.length ? 'RED' : 'GREEN', fail, counts: countRows.join(', ') };
}

// ---- device runs. shape: { wg, groups (0: one invocation per record), splits }
export const SHAPES = [{ name: 'wg64 x 1024 (grid-stride)', wg: 64, groups: 1024, splits: 1 }, { name: 'wg256 x 127 (grid-stride)', wg: 256, groups: 127, splits: 1 },
  { name: 'wg256, one invocation a record', wg: 256, groups: 0, splits: 1 }];
export async function deviceRun(dev, pipe, inArr, fnId, shape, pd = '') {
  const n = inArr.length / 2;
  const ib = H.storage(dev, inArr); const ob = H.storage(dev, n * 8); const fb = H.storage(dev, n * 4);
  const ranges = []; const k = shape.splits; for (let i = 0; i < k; i++) ranges.push([Math.floor((i * n) / k), Math.floor(((i + 1) * n) / k)]);
  let ms = 0;
  for (const [s, e] of ranges) {
    const groups = shape.groups || Math.ceil((e - s) / shape.wg);
    const binds = [ib, ob, fb, null];
    if (pd === 'PD2') binds[4] = H.storage(dev, 16);
    ms += await H.dispatch(dev, pipe, binds, [{ groups, uniforms: [fnId, s, e, 0] }], 3);
  }
  const t0 = performance.now();
  const out = new Uint32Array((await H.readback(dev, ob, n * 8)).buffer); const flag = new Uint32Array((await H.readback(dev, fb, n * 4)).buffer);
  const rbms = performance.now() - t0;
  ib.destroy(); ob.destroy(); fb.destroy();
  return { out, flag, ms, rbms };
}
export function compare(inArr, ker, d) {
  const n = inArr.length / 2; let diffs = 0; let first = null;
  for (let i = 0; i < n; i++) {
    const kt = ker.trap[i]; const dt = d.flag[i] !== 0;
    const bad = kt ? !dt : (dt || ker.out[2 * i] !== d.out[2 * i] || ker.out[2 * i + 1] !== d.out[2 * i + 1]);
    if (bad) {
      diffs++;
      if (!first) first = { i, x: hex(inArr[2 * i]), y: hex(inArr[2 * i + 1]), kernel: kt ? 'trap' : '0x' + ker.out[2 * i + 1].toString(16).padStart(8, '0') + ker.out[2 * i].toString(16).padStart(8, '0'), device: dt ? `flag ${d.flag[i]}` : '0x' + d.out[2 * i + 1].toString(16).padStart(8, '0') + d.out[2 * i].toString(16).padStart(8, '0') };
    }
  }
  return { diffs, first };
}
export const digestOf = (d) => H.sha256(Buffer.concat([Buffer.from(d.out.buffer), Buffer.from(d.flag.buffer)]));
