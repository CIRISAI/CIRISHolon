// Tier X2's gate host (SPEC_B2X.md, frozen dad5233d; amendment 1 d7556fba).
// Gates on the kernel: XG1 (bits against pinsx2.json, with its host plant), XG2, XG3, XG4, XG5, XG9; XG8 read from x2ref.json
// (the referee's two Trig modes and its plant). With --lines: LX1 and LX2 against isolated b2.wasm, the Rust legs and the QVM
// (x2ref.json), and the line plants PLX1, PLX2. XG0, XG6, XG7 run at their own entry points (gatex2_xg0.sh, b2_bridge, gate_barrington2).
// Usage: node engine/kernel/gatex2.mjs [--wasm k.wasm] [--only XG2,XG3] [--lines] [--b2 b2/b2.wasm]
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const wasmPath = opt('--wasm', join(here, 'kernel.wasm'));
const only = opt('--only', null);
const want = (g) => !only || only.split(',').includes(g);
const lines = argv.includes('--lines');
const pins = JSON.parse(readFileSync(join(here, 'pinsx2.json'), 'utf8'));
const ref = JSON.parse(readFileSync(join(here, 'x2ref.json'), 'utf8'));

const mod = new WebAssembly.Module(readFileSync(wasmPath));
const nImports = WebAssembly.Module.imports(mod).length;
if (nImports !== 0) { console.log(`X2 module has ${nImports} imports: RED`); process.exit(1); }
const X = new WebAssembly.Instance(mod, {}).exports;
const mem = () => X.memory.buffer;
const hex = (v) => BigInt.asUintN(64, BigInt(v)).toString(16).padStart(16, '0');
const M64 = (1n << 64n) - 1n;
const OFF = 0xcbf29ce484222325n;
const fnvBytes = (h, bytes) => { for (const b of bytes) h = ((h ^ BigInt(b)) * 0x100000001b3n) & M64; return h; };
const u64le = (v) => { const b = new Uint8Array(8); new DataView(b.buffer).setBigUint64(0, BigInt.asUintN(64, BigInt(v)), true); return b; };
const i32le = (v) => { const b = new Uint8Array(4); new DataView(b.buffer).setInt32(0, v, true); return b; };
const f64le = (v) => { const b = new Uint8Array(8); new DataView(b.buffer).setFloat64(0, v, true); return b; };
const say = (s) => console.log(s);
const red = [];
const verdict = (g, ok, detail) => { say(`${g} ${ok ? 'GREEN' : 'RED'}: ${detail}`); if (!ok) red.push(g); };

// ---- setup: S1's exact arm one frame, impulse loaded
X.x3_init(); X.x3_step();
if (X.x2_load_impulse() !== 1) { say('x2_load_impulse refused'); process.exit(1); }
const AMP = X.x2_amp_addr(), EXA = X.x2_exa_addr(), HEAD = EXA - 0x1000, TRIG = X.x2_trig_addr();
const amps = () => Array.from(new Float64Array(mem(), AMP, 8));
const dg = () => hex(X.x2_digest());
const xdg = () => hex(X.x2_exact_digest());

// ---- the programs of section 8 (written a second time; the referee's are x2.rs)
const FRAMES = { id: [0, 0, 0], a: [8, 0, 0], ai: [24, 0, 0], x: [0, 0, 2], xi: [0, 0, 30], y: [0, 4, 0], yi: [0, 28, 0],
  c: [0, 0, 24], ci: [0, 0, 8], vy: [0, 2, 0], vyi: [0, 30, 0], vx: [0, 0, 1], vxi: [0, 0, 31], u28: [0, 0, 28], u4: [0, 0, 4] };
const F = (n, s) => ({ f: n, s }), C = { c: true };
const GEN = ['K', 'U_read', 'W_c', 'W_ci', 'W_a', 'W_y', 'W_x'];
const wyx = (v, vi) => [F('y', 1), F('ai', 0), F('y', 1), C, F('yi', 1), F('a', 0), F('u4', 1), F('yi', 1),
  F(vi, 1), F('y', 1), F('y', 1), C, F('yi', 1), F('u28', 1), F('yi', 1), F(v, 1)];
const PROG = [
  [F('y', 1), C, F('yi', 1)],
  [C],
  [F('y', 1), C, F('yi', 1), F('u28', 1)],
  [F('ai', 0), F('y', 1), C, F('yi', 1), F('a', 0), F('u4', 1)],
  [F('y', 1), F('y', 1), C, F('yi', 1), F('u28', 1), F('yi', 1)],
  wyx('vy', 'vyi'),
  wyx('vx', 'vxi'),
];
const mod32 = (v) => ((v % 32) + 32) % 32;
function expand(prog, kind, h, m) {
  const out = [['init', 0, 0, kind]];
  const cur = [[0, 0, 0], [0, 0, 0]];
  for (const st of prog) {
    if (st.c) { for (let i = 0; i < m; i++) out.push(['contact', h, 1]); continue; }
    const t = FRAMES[st.f], c = cur[st.s];
    out.push(['shift', st.s, mod32(t[0] - c[0]), mod32(t[1] - c[1]), mod32(t[2] - c[2])]);
    out.push(['frame', st.s]);
    cur[st.s] = t;
  }
  return out;
}
function callsDigest(calls) {
  let h = OFF;
  for (const c of calls) {
    if (c[0] === 'init') for (const v of [0, c[1], c[2], c[3]]) h = fnvBytes(h, i32le(v));
    else if (c[0] === 'shift') for (const v of [1, c[1], c[2], c[3], c[4]]) h = fnvBytes(h, i32le(v));
    else if (c[0] === 'frame') for (const v of [2, c[1]]) h = fnvBytes(h, i32le(v));
    else if (c[0] === 'align') for (const v of [3, c[1]]) h = fnvBytes(h, i32le(v));
    else { h = fnvBytes(h, i32le(4)); h = fnvBytes(h, f64le(c[1])); h = fnvBytes(h, i32le(c[2])); }
  }
  return h.toString(16).padStart(16, '0');
}
function runCalls(calls) {
  let ok = true;
  for (const c of calls) {
    let r;
    if (c[0] === 'init') r = X.x2_init(c[1], c[2], c[3]);
    else if (c[0] === 'shift') r = X.x2_shift(c[1], c[2], c[3], c[4]);
    else if (c[0] === 'frame') r = X.x2_frame(c[1]);
    else if (c[0] === 'align') r = X.x2_align(c[1]);
    else r = X.x2_contact(c[1], c[2]);
    ok = ok && r === 1;
  }
  return ok;
}
const H = [3 / 4096, 3 / 512, 3 / 128, 3 / 16, 0.5, 1.0, 1.5, 2.0];
const mOf = (g) => Math.round((Math.PI / 4) / g);

// ---- exact arm readout and the host's to_f64 (section 3, with TRIG2X from the kernel)
function exactArm() {
  const dv = new DataView(mem());
  const e = dv.getInt32(HEAD + 20, true);
  const a = [];
  for (let k = 0; k < 4; k++) { const c = []; for (let j = 0; j < 32; j++) c.push(dv.getBigInt64(EXA + 256 * k + 8 * j, true)); a.push(c); }
  return { e, a };
}
function toF64(c, e) {
  const t = new Float64Array(mem(), TRIG, 64);
  let re = 0.0, im = 0.0;
  for (let j = 0; j < 32; j++) { const v = Number(c[j]); re = re + v * t[j]; im = im + v * t[32 + j]; }
  const s = 2 ** -e;
  return [re * s, im * s];
}

// ============================================================================ XG1 bits
if (want('XG1')) {
  let n = 0, diff = [];
  const cmp = (name, got, pin) => { n++; if (got !== pin) diff.push(name); };
  // frames32
  let h0 = OFF, h1 = OFF;
  for (let m = 0; m < 32768; m++) for (const kind of [0, 2]) { X.x2_init(m, 0, kind); X.x2_frame(0); h0 = fnvBytes(h0, u64le(X.x2_exact_digest())); }
  for (let m = 0; m < 32768; m++) for (const kind of [0, 1]) { X.x2_init(0, m, kind); X.x2_frame(1); h1 = fnvBytes(h1, u64le(X.x2_exact_digest())); }
  globalThis.frames32 = [h0.toString(16).padStart(16, '0'), h1.toString(16).padStart(16, '0')];
  cmp('frames32[0]', frames32[0], pins.frames32[0]); cmp('frames32[1]', frames32[1], pins.frames32[1]);
  let i = 0;
  for (let g = 0; g < 7; g++) for (let kind = 0; kind < 6; kind++) {
    const calls = expand(PROG[g], kind, 2.0, 1);
    runCalls(calls);
    const p = pins.generators[i++];
    cmp(`gen ${GEN[g]} ${kind} d`, dg(), p[0]); cmp(`gen ${GEN[g]} ${kind} xd`, xdg(), p[1]); cmp(`gen ${GEN[g]} ${kind} calls`, callsDigest(calls), p[2]);
  }
  i = 0;
  for (const h of H) { const m = mOf(X.x2_g(h)); for (const gi of [4, 6, 5, 2]) for (let kind = 0; kind < 4; kind++) { runCalls(expand(PROG[gi], kind, h, m)); cmp(`carry ${i}`, dg(), pins.carry[i]); i++; } }
  i = 0; let ie = 0;
  for (const h of H) for (let kind = 0; kind < 6; kind++) {
    runCalls([['init', 0, 0, kind], ['contact', h, 1]]); cmp(`keep ${i}`, dg(), pins.keep[i]); i++;
    if (h === 2.0) { cmp(`keep_exact ${ie}`, xdg(), pins.keep_exact[ie]); ie++; }
    runCalls([['init', 0, 0, kind], ['align', 1], ['contact', h, 0], ['align', 0]]); cmp(`keep ${i}`, dg(), pins.keep[i]); i++;
  }
  i = 0;
  for (const T of [16, 128, 512, 4096]) for (const kind of [0, 2, 5, 6]) {
    runCalls([['init', 0, 0, kind], ['contact', 3 / T, 0]]);
    const w = new BigUint64Array(mem(), AMP, 8);
    for (let k = 0; k < 8; k++) cmp(`tomo ${i}.${k}`, w[k].toString(16).padStart(16, '0'), pins.tomography[i][k]);
    i++;
  }
  const t = new BigUint64Array(mem(), TRIG, 64);
  for (let k = 0; k < 64; k++) cmp(`trig ${k}`, t[k].toString(16).padStart(16, '0'), pins.trig2x[k]);
  verdict('XG1', diff.length === 0, `${n} pins, ${diff.length} differing${diff.length ? ' (' + diff.slice(0, 5).join('; ') + ')' : ''} (count ${n} of 2 + 126 + 128 + 102 + 128 + 64 = 550)`);
  if (n !== 550) verdict('XG1-COUNT', false, `${n} pins compared, want 550`);
  // host plant: bit 0 of AMP2X's first word after W(y)|+0>
  runCalls(expand(PROG[5], 5, 2.0, 1));
  new Uint8Array(mem(), AMP, 1)[0] ^= 1;
  const pd = dg();
  const pinWy = pins.generators[5 * 6 + 5][0];
  say(`XG1 plant (bit 0 of AMP2X's first word after W(y)|+0>, |00> = ${new Float64Array(mem(), AMP, 1)[0]}): ${pd} vs pin ${pinWy} -> ${pd !== pinWy ? 'CONVICTED' : 'FAILED'}`);
  if (pd === pinWy) red.push('XG1-plant');
}

// ============================================================================ XG2 frames through S1
if (want('XG2')) {
  let h0 = OFF, h1 = OFF;
  if (globalThis.frames32) { [h0, h1] = frames32; } else {
    for (let m = 0; m < 32768; m++) for (const kind of [0, 2]) { X.x2_init(m, 0, kind); X.x2_frame(0); h0 = fnvBytes(h0, u64le(X.x2_exact_digest())); }
    for (let m = 0; m < 32768; m++) for (const kind of [0, 1]) { X.x2_init(0, m, kind); X.x2_frame(1); h1 = fnvBytes(h1, u64le(X.x2_exact_digest())); }
    h0 = h0.toString(16).padStart(16, '0'); h1 = h1.toString(16).padStart(16, '0');
  }
  const symOk = h0 === ref.xg2_frames_exact[0] && h1 === ref.xg2_frames_exact[1];
  let shifts = 0, shiftBad = 0;
  const idx = (m) => m[0] + 32 * (m[1] + 32 * m[2]);
  const names = Object.keys(FRAMES);
  for (const s of [0, 1]) for (const tn of names) for (const fn of names) {
    const t = FRAMES[tn], f = FRAMES[fn];
    // directly initialised at the target, then the frame
    s === 0 ? X.x2_init(idx(t), 0, 0) : X.x2_init(0, idx(t), 0);
    X.x2_frame(s); const want0 = xdg();
    // initialised at the start, shifted to the target, then the frame
    s === 0 ? X.x2_init(idx(f), 0, 0) : X.x2_init(0, idx(f), 0);
    X.x2_shift(s, mod32(t[0] - f[0]), mod32(t[1] - f[1]), mod32(t[2] - f[2]));
    X.x2_frame(s);
    shifts++; if (xdg() !== want0 || X.x2_mode(s) !== idx(t)) shiftBad++;
  }
  verdict('XG2', symOk && shiftBad === 0 && shifts === 450,
    `symbols 2 x 2 x 32,768 against frames_exact: side 0 ${h0} vs ${ref.xg2_frames_exact[0]}, side 1 ${h1} vs ${ref.xg2_frames_exact[1]} (${symOk ? 'EXACT' : 'DIFF'}); shifts ${shifts - shiftBad}/${shifts} EXACT (count want 450)`);
}

// ============================================================================ XG3 the instrument reproduces the dilated read
function blochA() {
  const a = amps(); // psi_ab at index 2a+b
  const re = (k) => a[2 * k], im = (k) => a[2 * k + 1];
  // rho01 = sum_b psi_0b conj(psi_1b)
  let r01re = 0.0, r01im = 0.0, r00 = 0.0, r11 = 0.0;
  for (const b of [0, 1]) {
    const p = b, q = 2 + b;
    r01re = r01re + (re(p) * re(q) + im(p) * im(q));
    r01im = r01im + (im(p) * re(q) - re(p) * im(q));
    r00 = r00 + (re(p) * re(p) + im(p) * im(p));
    r11 = r11 + (re(q) * re(q) + im(q) * im(q));
  }
  return [2 * r01re, -2 * r01im, r00 - r11];
}
if (want('XG3')) {
  const FLAV = 0x1E91000;
  let worst = 0, modes = 0;
  for (const T of [16, 128, 512, 4096]) {
    const h = 3 / T, r = {};
    for (const kind of [0, 2, 5, 6]) { runCalls([['init', 0, 0, kind], ['contact', h, 0]]); r[kind] = blochA(); }
    const c = [0, 1, 2].map((i) => 0.5 * (r[0][i] + r[2][i]));
    const Mz = [0, 1, 2].map((i) => 0.5 * (r[0][i] - r[2][i]));
    const Mx = [0, 1, 2].map((i) => r[5][i] - c[i]);
    const My = [0, 1, 2].map((i) => r[6][i] - c[i]);
    if (X.r1_init(T, 15, 2) !== 1) throw new Error('r1_init');
    X.r1_frame(1);
    const un = Float64Array.from(new Float64Array(mem(), FLAV, 4096 * 3));
    if (X.r1_init(T, 15, 0) !== 1) throw new Error('r1_init');
    X.r1_frame(1);
    const rd = new Float64Array(mem(), FLAV, 4096 * 3);
    for (let m = 0; m < 4096; m++) {
      const f = [un[3 * m], un[3 * m + 1], un[3 * m + 2]];
      for (let i = 0; i < 3; i++) {
        const pred = ((Mx[i] * f[0] + My[i] * f[1]) + Mz[i] * f[2]) + c[i];
        worst = Math.max(worst, Math.abs(pred - rd[3 * m + i]));
      }
      modes++;
    }
  }
  verdict('XG3', worst <= 1e-12 && modes === 4 * 4096, `tomography of X2's contact on n_S1R applied to S1R's unread flavours against S1R's read, ${modes} modes (want 16,384): worst ${worst.toExponential(3)} (bar 1e-12)`);
}

// ============================================================================ XG4 the keep law and the alignment
if (want('XG4')) {
  let worstKeep = 0, worstAlign = 0, runs = 0, exactOk = 0;
  for (const h of H) for (let kind = 0; kind < 6; kind++) {
    runCalls([['init', 0, 0, kind], ['contact', h, 1]]); runs++;
    const u = amps();
    if (kind === 5) {
      const a = u, re = (k) => a[2 * k], im = (k) => a[2 * k + 1];
      const xA = 2 * ((re(0) * re(2) + im(0) * im(2)) + (re(1) * re(3) + im(1) * im(3)));
      worstKeep = Math.max(worstKeep, Math.abs(xA - (1 - h / 2) / (1 + h / 2)));
    }
    if (h === 2.0 && xdg() === ref.xg4_uread_exact[kind]) exactOk++;
    runCalls([['init', 0, 0, kind], ['align', 1], ['contact', h, 0], ['align', 0]]); runs++;
    const v = amps();
    for (let k = 0; k < 8; k++) worstAlign = Math.max(worstAlign, Math.abs(u[k] - v[k]));
  }
  verdict('XG4', worstKeep <= 1e-12 && worstAlign <= 1e-12 && exactOk === 6 && runs === 96,
    `keep on |+0> worst ${worstKeep.toExponential(3)}, aligned vs unaligned worst ${worstAlign.toExponential(3)} (bar 1e-12), ${runs} runs (want 96); exact U_read(e_3, pi/4) on the six probes ${exactOk}/6`);
}

// ============================================================================ XG5 refusal
if (want('XG5')) {
  X.x2_init(0, 0, 4);
  const d0 = dg(), x0 = xdg();
  const rs = [X.x2_contact(0.0, 1), X.x2_contact(-1.0, 1), X.x2_contact(2.25, 1), X.x2_contact(NaN, 1), X.x2_contact(1.0, 2),
    X.x2_shift(2, 0, 0, 0), X.x2_init(32768, 0, 0), X.x2_init(0, 0, 7)];
  const ok = rs.every((r) => r === 0) && dg() === d0 && xdg() === x0 && X.x2_refusals() === 5;
  verdict('XG5', ok && rs.length === 8, `8 calls returned [${rs.join(', ')}], digests unchanged ${dg() === d0 && xdg() === x0}, refusals ${X.x2_refusals()} (want 5)`);
}

// ============================================================================ XG8 the referee's two modes (x2ref.json)
if (want('XG8')) {
  verdict('XG8', ref.xg8.green && ref.xg8.count === 64, `TRIG2X Kernel vs Platform, 64 values: worst ${ref.xg8.worst} (bar 4e-16), ${ref.xg8.differ_bits} differ in bits`);
  say(`XG8 plant (COS32[${ref.xg8.plant_entry}] moved 8 ulp, referee): worst ${ref.xg8.plant_worst} -> ${ref.xg8.plant_convicted ? 'CONVICTED' : 'FAILED'}`);
  if (!ref.xg8.plant_convicted) red.push('XG8-plant');
}

// ============================================================================ XG9 each arm is the other
if (want('XG9')) {
  let worst = 0, runs = 0;
  for (let g = 0; g < 7; g++) for (let kind = 0; kind < 6; kind++) {
    runCalls(expand(PROG[g], kind, 2.0, 1)); runs++;
    const { e, a } = exactArm(), u = amps();
    for (let k = 0; k < 4; k++) { const [re, im] = toF64(a[k], e); worst = Math.max(worst, Math.abs(re - u[2 * k]), Math.abs(im - u[2 * k + 1])); }
  }
  verdict('XG9', worst <= 1e-12 && runs === 42, `f64 arm vs to_f64 of the exact arm after every Arm E generator on six probes, ${runs} runs (want 42): worst ${worst.toExponential(3)} (bar 1e-12)`);
}

if (!lines) {
  say(red.length ? `GATES RED: ${red.join(', ')}` : 'GATES GREEN');
  process.exit(red.length ? 1 : 0);
}

// ============================================================================ the lines
const b2 = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(opt('--b2', join(here, 'b2', 'b2.wasm')))), {}).exports;
b2.b2_setup_tbl1_f();
const b2mem = () => b2.memory.buffer;
const S2 = Math.SQRT1_2;
const PROBE_F = [[1, 0, 0, 0, 0, 0, 0, 0], [0, 0, 1, 0, 0, 0, 0, 0], [0, 0, 0, 0, 1, 0, 0, 0], [0, 0, 0, 0, 0, 0, 1, 0],
  [0.5, 0, 0.5, 0, 0.5, 0, 0.5, 0], [S2, 0, 0, 0, S2, 0, 0, 0]];
const cm = (ar, ai, br, bi) => [ar * br - ai * bi, ar * bi + ai * br];
function opApply(U, v) { // U: 16 complex row-major as 32 f64; v: 8 f64
  const o = new Array(8).fill(0);
  for (let r = 0; r < 4; r++) { let sr = 0, si = 0; for (let c = 0; c < 4; c++) { const [pr, pi] = cm(U[8 * r + 2 * c], U[8 * r + 2 * c + 1], v[2 * c], v[2 * c + 1]); sr += pr; si += pi; } o[2 * r] = sr; o[2 * r + 1] = si; }
  return o;
}
function oneQ(v, q, u) { // u: 2x2 complex as 8 f64 on qubit q (0 = A high bit)
  const o = v.slice();
  const pairs = q === 0 ? [[0, 2], [1, 3]] : [[0, 1], [2, 3]];
  for (const [p, r] of pairs) {
    const [a0r, a0i, a1r, a1i] = [v[2 * p], v[2 * p + 1], v[2 * r], v[2 * r + 1]];
    let [x, y] = cm(u[0], u[1], a0r, a0i), [z, w] = cm(u[2], u[3], a1r, a1i); o[2 * p] = x + z; o[2 * p + 1] = y + w;
    [x, y] = cm(u[4], u[5], a0r, a0i); [z, w] = cm(u[6], u[7], a1r, a1i); o[2 * r] = x + z; o[2 * r + 1] = y + w;
  }
  return o;
}
const HD = [S2, 0, S2, 0, S2, 0, -S2, 0];
const HSD = [S2, 0, 0, -S2, S2, 0, 0, S2]; // H S^dag
function dist(v, basis) {
  let w = v;
  if (basis === 1) { w = oneQ(oneQ(w, 0, HD), 1, HD); }
  if (basis === 2) { w = oneQ(oneQ(w, 0, HSD), 1, HSD); }
  return [0, 1, 2, 3].map((k) => w[2 * k] * w[2 * k] + w[2 * k + 1] * w[2 * k + 1]);
}
const b2F = (code, g, m) => { b2.b2_build_w_f64(code, g, m); return Array.from(new Float64Array(b2mem(), 0x44000, 32)); };
function b2ExactCol(code, col) {
  b2.b2_build_w_exact(code);
  const dv = new DataView(b2mem());
  let e = dv.getInt32(0x4000, true);
  const a = [];
  for (let r = 0; r < 4; r++) { const c = []; for (let j = 0; j < 32; j++) c.push(dv.getBigInt64(0x4000 + 8 + 256 * (4 * r + col) + 8 * j, true)); a.push(c); }
  while (e > 0 && a.every((c) => c.every((x) => (x & 1n) === 0n))) { for (const c of a) for (let j = 0; j < 32; j++) c[j] /= 2n; e--; }
  let h = fnvBytes(OFF, i32le(e));
  for (const c of a) for (const x of c) h = fnvBytes(h, u64le(x));
  return h.toString(16).padStart(16, '0');
}
const EXACT_CODE = { K: 6, W_c: 0, W_ci: 1, W_a: 2, W_y: 3, W_x: 4 };
const F64_CODE = { K: 0, W_c: 1, W_ci: 2, W_a: 3, W_y: 4, W_x: 5 };
const gPi4 = X.x2_g(2.0);

function lx1(progs) {
  let exactN = 0, exactOk = 0, f64N = 0, f64Worst = 0, qvmWorst = 0, wxN = 0, wxWorst = 0;
  for (let g = 0; g < 7; g++) for (let col = 0; col < 4; col++) {
    runCalls(expand(progs[g], col, 2.0, 1)); exactN++;
    const want = GEN[g] === 'U_read' ? ref.xg4_uread_exact[col] : b2ExactCol(EXACT_CODE[GEN[g]], col);
    if (xdg() === want) exactOk++;
  }
  const qgen = ['K', 'U_read', 'W_c', 'W_ci', 'W_a', 'W_y'];
  for (let gi = 0; gi < 7; gi++) {
    const name = GEN[gi];
    const U = name === 'U_read' ? null : b2F(F64_CODE[name], gPi4, 1);
    for (let kind = 0; kind < 6; kind++) {
      runCalls(expand(progs[gi], kind, 2.0, 1));
      const xv = amps();
      for (let basis = 0; basis < 3; basis++) {
        const dx = dist(xv, basis);
        if (U) { const db = dist(opApply(U, PROBE_F[kind]), basis); const d = Math.max(...dx.map((v, k) => Math.abs(v - db[k]))); if (name === 'W_x') { wxN++; wxWorst = Math.max(wxWorst, d); } else f64Worst = Math.max(f64Worst, d); }
        if (name !== 'W_x') {
          const qi = qgen.indexOf(name), dq = ref.lx1_qvm[(qi * 6 + kind) * 3 + basis];
          qvmWorst = Math.max(qvmWorst, ...dx.map((v, k) => Math.abs(v - dq[k]))); f64N++;
        }
      }
    }
  }
  const stab = ref.lx1_stab;
  // the seven (generator, probe) pairs B2-BRIDGE classified (B2_BRIDGE_STAKE.md line 128, B2_BRIDGE_RESULTS.md line 20)
  const stabOk = stab.length === 7 && stab.filter((s) => !(s.gen === 'W_y' && s.probe === 5) && s.stabilizer).length === 6 && stab.filter((s) => s.gen === 'W_y' && s.probe === 5 && !s.stabilizer).length === 1;
  const exact = exactOk === 28 && exactN === 28;
  const three = exact && f64Worst <= 1e-12 && qvmWorst <= 1e-12 && f64N === 108 && wxN === 18 && wxWorst <= 1e-12 && stabOk;
  const branch = three ? 'LX1-THREEWAY-EXACT' : exact ? 'LX1-EXACT-ONLY' : 'LX1-MISMATCH';
  return { branch, exactOk, exactN, f64Worst, qvmWorst, f64N, wxN, wxWorst, stabOk, stab };
}

function sym8(a) { // barrington4_ref's Jacobi, eigenvalues ascending
  for (let it = 0; it < 100; it++) {
    let mo = 0, p = 0, q = 1;
    for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) { const v = Math.abs(a[i][j]); if (v > mo) { mo = v; p = i; q = j; } }
    if (mo < 1e-16) break;
    const app = a[p][p], aqq = a[q][q], apq = a[p][q];
    const tau = (aqq - app) / (2 * apq);
    const t = tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau));
    const c = 1 / Math.sqrt(1 + t * t), s = t * c;
    for (let r = 0; r < 8; r++) if (r !== p && r !== q) { const arp = a[r][p], arq = a[r][q]; a[r][p] = c * arp - s * arq; a[p][r] = a[r][p]; a[r][q] = s * arp + c * arq; a[q][r] = a[r][q]; }
    a[p][p] = c * c * app - 2 * s * c * apq + s * s * aqq; a[q][q] = s * s * app + 2 * s * c * apq + c * c * aqq; a[p][q] = 0; a[q][p] = 0;
  }
  return [0, 1, 2, 3, 4, 5, 6, 7].map((i) => a[i][i]).sort((x, y) => x - y);
}
function specNorm(D) { // D: 16 complex as 32 f64; ||D||_2 = sqrt(lambda_max(D^dag D))
  const Hm = [];
  for (let i = 0; i < 4; i++) { Hm.push([]); for (let j = 0; j < 4; j++) { let re = 0, im = 0; for (let k = 0; k < 4; k++) { const ar = D[8 * k + 2 * i], ai = -D[8 * k + 2 * i + 1], br = D[8 * k + 2 * j], bi = D[8 * k + 2 * j + 1]; re += ar * br - ai * bi; im += ar * bi + ai * br; } Hm[i].push([re, im]); } }
  const m = Array.from({ length: 8 }, () => new Array(8).fill(0));
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const re = 0.5 * (Hm[i][j][0] + Hm[j][i][0]), im = 0.5 * (Hm[i][j][1] - Hm[j][i][1]);
    m[i][j] = re; m[i + 4][j + 4] = re; m[i][j + 4] = -im; m[i + 4][j] = im;
  }
  const e = sym8(m);
  return Math.sqrt(Math.max(0, 0.5 * (e[6] + e[7])));
}
function opOf(prog, h, m) { // four basis-probe columns -> 16 complex row-major
  const U = new Array(32).fill(0);
  for (let col = 0; col < 4; col++) { runCalls(expand(prog, col, h, m)); const a = amps(); for (let r = 0; r < 4; r++) { U[8 * r + 2 * col] = a[2 * r]; U[8 * r + 2 * col + 1] = a[2 * r + 1]; } }
  return U;
}
function lx2(extraContactAt) {
  const FS = [['a', 4, 3], ['x', 6, 5], ['y', 5, 4], ['c', 2, 1]];
  let l2a = 0, l2b = 0, l2c = 0, l2d = 0, cols = 0, cmaxMin = Infinity, l2cOk = true, l2bOk = true;
  const Cf = {}; for (const [f, gi] of FS) Cf[f] = opOf(PROG[gi], 2.0, 1);
  H.forEach((h, hi) => {
    const g = X.x2_g(h), m = mOf(g);
    const mx = h === extraContactAt ? m + 1 : m;
    FS.forEach(([f, gi, code], fi) => {
      const W = opOf(PROG[gi], h, mx); cols += 4;
      const B = b2F(code, g, m);
      l2a = Math.max(l2a, ...W.map((v, k) => Math.abs(v - B[k])));
      const D = W.map((v, k) => v - Cf[f][k]);
      const nrm = specNorm(D), closed = ref.lx2_closed[hi].closed[fi];
      const db = Math.abs(nrm - closed); l2b = Math.max(l2b, db); if (db > 1e-10) l2bOk = false;
      if (h === 2.0) l2d = Math.max(l2d, ...D.map(Math.abs));
    });
    const K = opOf(PROG[0], h, 1);
    let off = 0; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (r !== c) off = Math.max(off, Math.abs(K[8 * r + 2 * c]), Math.abs(K[8 * r + 2 * c + 1]));
    const cmax = Math.abs(K[8 * 1 + 2 * 1 + 1] * K[0] - K[8 * 1 + 2 * 1] * K[1]); // Im(K11 conj K00)
    const t2 = 0.5 * h, want = 2 * Math.sqrt(t2) / (1 + t2);
    const dc = Math.abs(cmax - want); l2c = Math.max(l2c, dc, off); cmaxMin = Math.min(cmaxMin, cmax);
    if (off > 1e-12 || dc > 1e-12 || cmax <= 1e-6) l2cOk = false;
  });
  const a = l2a <= 1e-12, d = l2d <= 1e-12;
  const branch = a && l2bOk && l2cOk && d ? 'LX2-CARRIED' : a && d && (!l2bOk || !l2cOk) ? 'LX2-CARRIED-AT-PI4' : 'LX2-MISMATCH';
  return { branch, l2a, l2b, l2c, l2d, cols, cmaxMin, l2bOk, l2cOk };
}

if (red.length) { say(`GATES RED: ${red.join(', ')}: K-GATE, no line read`); process.exit(1); }
const r1 = lx1(PROG);
say(`LX1: exact ${r1.exactOk}/${r1.exactN}; f64 vs b2.wasm worst ${r1.f64Worst.toExponential(3)}, vs QVM worst ${r1.qvmWorst.toExponential(3)} on ${r1.f64N} distributions (want 108); W(x) vs b2.wasm ${r1.wxN} distributions (want 18) worst ${r1.wxWorst.toExponential(3)}; stabrank ${r1.stabOk ? '6/6 + 1/1' : 'not 6/6 + 1/1'} (${r1.stab.map((s) => `${s.gen}|${['00','01','10','11','++','+0'][s.probe]}>:${s.narrowed ? (s.stabilizer ? 'stab' : 'non-stab') : 'not in Z[e^{i pi/4}]'}`).join(', ')}); W(x), reported apart: ${ref.wx_stab_report.map((s) => `|${['00','01','10','11','++','+0'][s.probe]}>:${s.narrowed ? (s.stabilizer ? 'stab' : 'non-stab') : 'not in Z[e^{i pi/4}]'}`).join(', ')} -> ${r1.branch}`);
const r2 = lx2(null);
say(`LX2: (L2a) X2 vs b2.wasm worst ${r2.l2a.toExponential(3)} (tol_carry 1e-12); (L2b) |norm - closed form| worst ${r2.l2b.toExponential(3)} (tol_norm 1e-10); (L2c) K diagonal and C_max worst ${r2.l2c.toExponential(3)}, smallest C_max ${r2.cmaxMin.toExponential(4)} (> 1e-6); (L2d) at h = 2 worst ${r2.l2d.toExponential(3)}; ${r2.cols} columns (want 128) -> ${r2.branch}`);
// line plants
const PLX1 = PROG.map((p) => p.slice()); PLX1[2] = [F('y', 1), C, F('yi', 1)];
const p1 = lx1(PLX1);
say(`PLX1 (W(c) without u28@1, host program copy): exact ${p1.exactOk}/${p1.exactN} -> ${p1.branch} -> ${p1.branch === 'LX1-MISMATCH' ? 'CONVICTED' : 'FAILED'}`);
const p2 = lx2(3 / 16);
say(`PLX2 (m + 1 contacts at h = 3/16 on X2 only): (L2a) worst ${p2.l2a.toExponential(3)} -> ${p2.branch} -> ${p2.branch === 'LX2-MISMATCH' ? 'CONVICTED' : 'FAILED'}`);
const plantsOk = p1.branch === 'LX1-MISMATCH' && p2.branch === 'LX2-MISMATCH';
say(`LINES: LX1 ${r1.branch}, LX2 ${r2.branch}; line plants ${plantsOk ? 'CONVICTED 2/2' : 'NOT ALL CONVICTED'}`);
process.exit(plantsOk ? 0 : 1);
