// ww_lib.mjs -- WATER-WALK-1's host library (WATER_WALK1_PREREG.md sections 4, 5 and 8): the arms' tables from the
// referee, the starts, tier W0's kernel host, the referee runner, the wave tables and the record format. Node only.
//
// Every start is built here once and handed, as the same bytes, to the kernel (kernel_ww.wasm), the referee
// (holon-kernel-ref's ww_ref) and the WGSL layout. The wave tables cos(2 pi p/L) and sin(2 pi p/L) are rounded once to
// the nearest binary64 from BigInt arithmetic, so no start and no projection depends on a platform's maths library.
import { readFileSync, existsSync } from 'node:fs';
import { spawn, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const here = dirname(fileURLToPath(import.meta.url));
export const repo = resolve(here, '../../..');
export const kdir = join(repo, 'engine/kernel');
// The cargo target directory the referee was built into (RUSTC_WRAPPER= CARGO_TARGET_DIR=<dir> cargo build --release -p
// holon-kernel-ref --example ww_ref --example ww_g2, from engine/); engine/target by default.
export const TARGET = process.env.WW_TARGET || join(repo, 'engine/target');
export const REF = process.env.WW_REF || join(TARGET, 'release/examples/ww_ref');
export const G2BIN = process.env.WW_G2 || join(TARGET, 'release/examples/ww_g2');
export const KERNEL = process.env.WW_KERNEL || join(kdir, 'kernel_ww.wasm');

export const sha256 = (b) => createHash('sha256').update(b).digest('hex');
/** 17 significant digits (M-FORMAT-FLOOR). */
export const f17 = (x) => (typeof x === 'number' ? (Number.isSafeInteger(x) ? String(x) : Number.isFinite(x) ? x.toPrecision(17) : String(x)) : String(x));
export const tsvRow = (cells) => cells.map((c) => (typeof c === 'number' ? f17(c) : String(c))).join('\t');

const dv8 = new DataView(new ArrayBuffer(8));
export const fromHex = (h) => { dv8.setBigUint64(0, BigInt('0x' + h)); return dv8.getFloat64(0); };
export const toHex = (x) => { dv8.setFloat64(0, x); return dv8.getBigUint64(0).toString(16).padStart(16, '0'); };
/** The next binary64 above x (x finite and positive). */
export const ulpUp = (x) => { dv8.setFloat64(0, x); dv8.setBigUint64(0, dv8.getBigUint64(0) + 1n); return dv8.getFloat64(0); };

// ------------------------------------------------------------------------------------------- the arms' tables

export const PLACE_BYTES = 168;
export const ARMS = ['IND', 'COH', 'CARRY', 'D3Q19', 'D3Q19_P5'];
export const PAIRS = [[0, 0], [0, 1], [0, 2], [1, 1], [1, 2], [2, 2]];

/** Runs the referee's `tables` once and parses every arm. */
export function loadTables(refPath = REF) {
  const text = execFileSync(refPath, ['tables'], { maxBuffer: 1 << 26 }).toString();
  const arms = {};
  for (const line of text.trim().split('\n')) {
    const f = line.split('\t');
    if (f[0] === 'arm') {
      arms[f[1]] = { name: f[1], np: +f[2], carry: f[3] === '1', e: fromHex(f[4]), ehex: f[4], s: f[5].split(',').map(fromHex), sExact: f[6].split(','), places: [] };
    } else if (f[0] === 'place') {
      const a = arms[f[1]];
      const c = [+f[3], +f[4], +f[5]];
      a.places.push({ c, w: fromHex(f[6]), k: f[7].split(',').map(fromHex), cf: c.map((v) => v), v: f[8].split(',').map(fromHex), p: PAIRS.map(([i, j]) => c[i] * c[j]), share: f[9] });
    }
  }
  for (const a of Object.values(arms)) {
    if (a.places.length !== a.np) throw new Error(`${a.name}: ${a.places.length} places, header says ${a.np}`);
    a.nv = a.carry ? 10 : 4;
    a.tableText = text;
  }
  arms.sha256 = sha256(text);
  return arms;
}

/** An arm with every share scaled by `k` (each W rounded once): P-A's read keeping `1 - 2^-30` of each count. */
export function scaledArm(arm, k, name) {
  return { ...arm, name, places: arm.places.map((p) => ({ ...p, w: p.w * k })) };
}

/** The place records, 168 bytes each (w0_waterwalk.wat's layout; also the WGSL table after its 16 header words). */
export function placeBytes(arm) {
  const b = new ArrayBuffer(arm.places.length * PLACE_BYTES);
  const d = new DataView(b);
  arm.places.forEach((p, i) => {
    const o = i * PLACE_BYTES;
    d.setInt32(o, p.c[0], true); d.setInt32(o + 4, p.c[1], true); d.setInt32(o + 8, p.c[2], true); d.setInt32(o + 12, 0, true);
    d.setFloat64(o + 16, p.w, true);
    for (let m = 0; m < 3; m++) { d.setFloat64(o + 24 + 8 * m, p.k[m], true); d.setFloat64(o + 48 + 8 * m, p.cf[m], true); }
    for (let m = 0; m < 6; m++) { d.setFloat64(o + 72 + 8 * m, p.v[m], true); d.setFloat64(o + 120 + 8 * m, p.p[m], true); }
  });
  return new Uint8Array(b);
}

/** The WGSL table: 16 header words (E, gforce, S over the six pairs) then the place records. */
export function gpuTable(arm, gforce) {
  const head = new DataView(new ArrayBuffer(64));
  head.setFloat64(0, arm.e, true);
  head.setFloat64(8, gforce, true);
  arm.s.forEach((x, m) => head.setFloat64(16 + 8 * m, x, true));
  const pb = placeBytes(arm);
  const all = new Uint8Array(64 + pb.length);
  all.set(new Uint8Array(head.buffer), 0); all.set(pb, 64);
  return new Uint32Array(all.buffer);
}

// ------------------------------------------------------------------------------------------- the wave tables

const PREC = 320n;
const ONE = 1n << PREC;
function atanInv(x) { // atan(1/x) at scale 2^PREC
  let sum = 0n, term = ONE / x, k = 1n, sign = 1n;
  const x2 = x * x;
  while (term !== 0n) { sum += sign * (term / k); term /= x2; k += 2n; sign = -sign; }
  return sum;
}
const PI = 16n * atanInv(5n) - 4n * atanInv(239n); // Machin, error a few units of 2^-320
/** cos(theta) at scale 2^PREC for theta at the same scale in [0, pi/2] (Taylor). */
function cosFix(th) {
  const t2 = (th * th) >> PREC;
  let sum = ONE, term = ONE, n = 0n;
  for (;;) {
    term = -((term * t2) >> PREC) / ((n + 1n) * (n + 2n));
    if (term === 0n) break;
    sum += term; n += 2n;
  }
  return sum;
}
/** The binary64 nearest V 2^-PREC (V not zero), ties to even; refuses a case within 2^40 units of a tie. */
function roundFix(V) {
  const neg = V < 0n; let a = neg ? -V : V;
  const B = a.toString(2).length;
  const sh = BigInt(B - 53);
  let m = a >> sh; const r = a - (m << sh); const half = 1n << (sh - 1n);
  const dist = r > half ? r - half : half - r;
  if (dist < (1n << 40n)) throw new Error('roundFix: too near a tie');
  if (r > half || (r === half && (m & 1n) === 1n)) m += 1n;
  const x = Number(m) * 2 ** (B - 53 - Number(PREC));
  return neg ? -x : x;
}
/** cos(2 pi p/L), the nearest binary64, for an integer p and L a multiple of 4. */
export function cosRound(p, L) {
  let q = ((p % L) + L) % L;
  if (q > L / 2) q = L - q;                 // cos is even
  let sign = 1;
  if (q > L / 4) { q = L / 2 - q; sign = -1; } // cos(pi - t) = -cos t
  if (q === 0) return sign;
  if (4 * q === L) return 0;
  const th = (PI * BigInt(2 * q)) / BigInt(L); // exact division by L only when L | 2 q PI's scale; error below one unit
  return sign * roundFix(cosFix(th));
}
export const sinRound = (p, L) => cosRound(p - L / 4, L);
const waveCache = new Map();
export function waves(L) {
  if (!waveCache.has(L)) {
    const c = new Float64Array(L), s = new Float64Array(L);
    for (let p = 0; p < L; p++) { c[p] = cosRound(p, L); s[p] = sinRound(p, L); }
    waveCache.set(L, { c, s });
  }
  return waveCache.get(L);
}

// ------------------------------------------------------------------------------------------- the starts

export const DIRS = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1], xy: [1, 1, 0], yz: [0, 1, 1], xz: [1, 0, 1], xyz: [1, 1, 1] };
export const DIR_NAMES = ['x', 'y', 'z', 'xy', 'yz', 'xz', 'xyz'];
/** The component a start's wave sits in: index into a site's numbers. */
export const COMP = { rho: 0, jx: 1, jy: 2, jz: 3, pxx: 4, pxy: 5, pxz: 6, pyy: 7, pyz: 8, pzz: 9 };
/** The reduced box of a direction at period L (stake section 5): L along each axis the direction uses, 1 elsewhere. */
export const reducedBox = (dir, L) => DIRS[dir].map((v) => (v ? L : 1));

/**
 * A start (stake section 5): rho = 1 and everything else +0, with the plane wave of amplitude 2^ampExp in one component:
 * rho = 1 + a cos(2 pi p/L) (one rounding) or a cos(2 pi p/L) (exact), p = n (d . x) mod L. `wave` null: at rest.
 * `ulpSite`: G6's plant, that site's waved value moved up by one unit in the last place.
 */
export function makeStart({ nv, box, L, dir, n, comp, ampExp = -10, wave = true, ulpSite = -1 }) {
  const [nx, ny, nz] = box;
  const N = nx * ny * nz;
  const st = new Float64Array(N * nv);
  const a = 2 ** ampExp;
  const d = dir ? DIRS[dir] : [0, 0, 0];
  const C = wave ? waves(L).c : null;
  const ci = wave ? COMP[comp] : -1;
  let s = 0;
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++, s++) {
    const o = s * nv;
    st[o] = 1;
    if (wave) {
      const p = (((n * (d[0] * x + d[1] * y + d[2] * z)) % L) + L) % L;
      const w = a * C[p];
      st[o + ci] = ci === 0 ? 1 + w : w;
      if (s === ulpSite) st[o + ci] = ulpUp(st[o + ci]);
    }
  }
  return st;
}

/** The full box of a start: every site of an L^3 box (the column's: 64 x 64 x 64 with the walls). */
export const fullBox = (L) => [L, L, L];

/** Tiles a reduced box's state onto the full box (G6): the full box's site (x, y, z) holds the reduced site
 *  (x mod rx, y mod ry, z mod rz). */
export function tile(state, nv, rbox, fbox) {
  const [rx, ry, rz] = rbox, [fx, fy, fz] = fbox;
  const out = new Float64Array(fx * fy * fz * nv);
  let s = 0;
  for (let z = 0; z < fz; z++) for (let y = 0; y < fy; y++) for (let x = 0; x < fx; x++, s++) {
    const r = (x % rx) + rx * ((y % ry) + ry * (z % rz));
    for (let k = 0; k < nv; k++) out[s * nv + k] = state[r * nv + k];
  }
  return out;
}

// ------------------------------------------------------------------------------------------- tier W0's host

export const FLAG = { walls: 1, force: 2, reverse: 4, carry: 8 };
export const PAGE = 65536, PAGES = 2049, BUFA = 0x10000, BUFB = 0x4010000, PLACES = 0x1000;

export class Kernel {
  constructor(path = KERNEL) {
    this.bytes = readFileSync(path);
    this.sha256 = sha256(this.bytes);
    const mod = new WebAssembly.Module(this.bytes);
    this.imports = WebAssembly.Module.imports(mod).length;
    this.x = new WebAssembly.Instance(mod, {}).exports;
    this.mem = this.x.memory;
    this.pagesAtStart = this.mem.buffer.byteLength / PAGE;
  }
  get dv() { return new DataView(this.mem.buffer); }
  pages() { return this.mem.buffer.byteLength / PAGE; }
  /** Writes the header and the places and calls ww_setup; returns its code (0 accepted). */
  setup(arm, box, { walls = false, force = 0, reverse = false } = {}) {
    const d = this.dv;
    d.setInt32(4, box[0], true); d.setInt32(8, box[1], true); d.setInt32(12, box[2], true);
    d.setInt32(16, arm.places.length, true); d.setInt32(20, arm.nv, true);
    d.setInt32(24, (walls ? FLAG.walls : 0) | (force ? FLAG.force : 0) | (reverse ? FLAG.reverse : 0) | (arm.carry ? FLAG.carry : 0), true);
    d.setFloat64(32, force, true); d.setFloat64(40, arm.e, true);
    arm.s.forEach((x, m) => d.setFloat64(48 + 8 * m, x, true));
    new Uint8Array(this.mem.buffer, PLACES, arm.places.length * PLACE_BYTES).set(placeBytes(arm));
    this.nv = arm.nv; this.N = box[0] * box[1] * box[2];
    return this.x.ww_setup();
  }
  setReverse(on) { const d = this.dv; const f = d.getInt32(24, true); d.setInt32(24, on ? f | FLAG.reverse : f & ~FLAG.reverse, true); }
  load(state) { // after setup the state lives in copy A
    new Float64Array(this.mem.buffer, BUFA, state.length).set(state);
    this.dv.setInt32(28, 0, true);
  }
  run(beats) { this.x.ww_run(beats); }
  stateView() { const cur = this.dv.getInt32(28, true); return new Float64Array(this.mem.buffer, cur ? BUFB : BUFA, this.N * this.nv); }
  state() { return new Float64Array(this.stateView()); }
  stateBytes() { const v = this.stateView(); return new Uint8Array(v.buffer.slice(v.byteOffset, v.byteOffset + v.byteLength)); }
  stats() { const d = this.dv; return { sitebeats: Number(d.getBigInt64(96, true)), gmin: d.getFloat64(104, true), beats: Number(d.getBigInt64(112, true)), refusal: d.getInt32(120, true), pages: this.pages() }; }
}

// ------------------------------------------------------------------------------------------- the referee

/** Runs the referee on a start; resolves to { bytes, gmin }. */
export function refRun(arm, box, start, beats, { walls = false, force = 0, threads = 2, plantFma = false, plantRev = -1, refPath = REF } = {}) {
  const args = ['run', '--arm', arm.name, '--box', box.join(','), '--beats', String(beats), '--threads', String(threads)];
  if (walls) args.push('--walls');
  if (force) args.push('--force-exp', String(Math.round(Math.log2(force))));
  if (plantFma) args.push('--plant-fma');
  if (plantRev >= 0) args.push('--plant-rev', String(plantRev));
  return new Promise((res, rej) => {
    const p = spawn('nice', ['-n', '19', refPath, ...args], { stdio: ['pipe', 'pipe', 'pipe'] });
    const out = [], err = [];
    p.stdout.on('data', (b) => out.push(b));
    p.stderr.on('data', (b) => err.push(b));
    p.on('error', rej);
    p.on('close', (code) => {
      const e = Buffer.concat(err).toString();
      if (code !== 0) return rej(new Error(`ww_ref ${args.join(' ')}: exit ${code}: ${e}`));
      const m = e.match(/gmin ([0-9a-f]{16})/);
      const b = Buffer.concat(out);
      res({ bytes: new Uint8Array(b.buffer, b.byteOffset, b.byteLength), gmin: m ? fromHex(m[1]) : NaN });
    });
    const sb = new Uint8Array(start.buffer, start.byteOffset, start.byteLength);
    p.stdin.end(Buffer.from(sb));
  });
}

export const bytesOf = (f64) => new Uint8Array(f64.buffer, f64.byteOffset, f64.byteLength);
export function equalBytes(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}
/** The first site (and number) where two states differ, or -1. */
export function firstDiff(a, b, nv) {
  const x = new Float64Array(a.buffer, a.byteOffset, a.byteLength / 8), y = new Float64Array(b.buffer, b.byteOffset, b.byteLength / 8);
  for (let i = 0; i < x.length; i++) if (!Object.is(x[i], y[i])) return { site: Math.floor(i / nv), k: i % nv, a: x[i], b: y[i] };
  return null;
}

/** A binary's name and sha256, for the records (never a machine path). */
export const binId = (p) => (existsSync(p) ? `${p.split('/').pop()} ${sha256(readFileSync(p))}` : `${p.split('/').pop()} missing`);
export function machine() {
  const v = (cmd, args) => { try { return execFileSync(cmd, args).toString().trim(); } catch { return 'n/a'; } };
  return { node: process.version, os: v('uname', ['-srm']), cpu: v('sysctl', ['-n', 'machdep.cpu.brand_string']), git: v('git', ['-C', repo, 'rev-parse', 'HEAD']) };
}
export { existsSync };

// ------------------------------------------------------------------------------------------- the staked starts
export const BEATS_GATE = 16;   // G3 and G6: the state after 16 beats
export const AMP_EXP = -10;     // a = 2^-10
export const G_FORCE = 2 ** -13;
/**
 * The staked starts on the full box of period L (stake sections 5 and 6): on L = 64, IND, COH and the D3Q19 control in
 * the seven directions at n = 1 and 2, a wave in each of rho, j_x, j_y, j_z; CARRY along x at n = 1 and 2 in its two
 * closed sectors (j_y, Pi_xy) and (j_z, Pi_xz); and line E's column at rest (walls and the force). On L = 128 (line
 * D2's second wavevector), IND and COH as on 64. Each carries its full box (L^3) and its reduced box (G6).
 */
export function stakedStarts(L) {
  const out = [];
  const flowArms = L === 64 ? ['IND', 'COH', 'D3Q19'] : ['IND', 'COH'];
  for (const arm of flowArms) for (const dir of DIR_NAMES) for (const n of [1, 2]) for (const comp of ['rho', 'jx', 'jy', 'jz'])
    out.push({ id: `${arm}.${dir}.n${n}.${comp}.L${L}`, arm, dir, n, comp, L, fbox: fullBox(L), rbox: reducedBox(dir, L), walls: false, force: 0, wave: true });
  if (L === 64) {
    for (const n of [1, 2]) for (const comp of ['jy', 'pxy', 'jz', 'pxz'])
      out.push({ id: `CARRY.x.n${n}.${comp}.L64`, arm: 'CARRY', dir: 'x', n, comp, L, fbox: fullBox(L), rbox: reducedBox('x', L), walls: false, force: 0, wave: true });
    out.push({ id: 'IND.column.L64', arm: 'IND', dir: null, n: 0, comp: null, L, fbox: fullBox(L), rbox: [1, 1, L], walls: true, force: G_FORCE, wave: false });
  }
  return out;
}
export const startOf = (T, s, box, extra = {}) => makeStart({ nv: T[s.arm].nv, box, L: s.L, dir: s.dir, n: s.n, comp: s.comp, wave: s.wave, ampExp: AMP_EXP, ...extra });
