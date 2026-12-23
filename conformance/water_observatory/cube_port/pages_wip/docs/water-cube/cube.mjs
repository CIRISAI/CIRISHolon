// The water cube's host module: the pinned kernel, its start states, its steps, its reads and its picture.
//
// WHAT IT IS. The page ./index.html runs one WebAssembly binary, the reader tier of the relational SIMD
// family, `kernel_reader_simd.wasm`, fetched from its one served copy at ../holon-draw/ (the reader page
// fetches the same file). Its contract, with every export, offset and record layout, is
// engine/kernel/SPEC_READER.md. The binary is pinned here by one constant, KERNEL { file, sha256, size };
// the pin moves to the shipped tier's bytes in one step.
//
// This module holds the pin, the adapter table ABI (the only place a kernel export name is written), the
// start states, the stepping, the reads and the records of the picture. It touches no DOM and no GL, so
// ./smoke.mjs imports it under Node and runs the page's own code against the kernel.
//
// THE WALK. rd_init(L, tiers, 0, 1, 0, -1/3, 0): the free walk (no pulse on any tier) in a box of L sites
// a side, a site half a cell, edges wrapped, with a stack of tiers of sides L, L/3, L/9 (and L/27 at side
// 54). The host writes the start into tier 0's field (96 bytes a site, SPEC_READER.md section 2) and
// steps it with rd_hop and rd_hop_inv, one hop of the beat's fifteen at a time. The phase is the i32 at
// header +68, tier 0's hop. The push is rd_kick on tier 0; the swing is the cosine part of rd_mode.
//
// THE PICTURE is the kernel's own writer, one tier a call, heaviest first (SPEC_READER.md section 6):
// count-only calls rd_marks(0, j, what, scale) and the header's lit count choose the finest tier whose
// lit blocks fit the reader's budget; one call with a cap of 1 gives the heaviest weight, so the
// heaviest ball nearly fills its block; rd_marks(cap, j, what, scale) writes the balls; the box's twelve
// lines go through the family's rs_put52 while the cap leaves room, then one rs_marks_end (rule 9). The
// page hands the records to ../holon-draw/kernel.js and ../holon-draw/draw.js as they stand. This module
// writes no ball and chooses no ball's colour: the kernel colours a ball by its copy, and a dropped
// share in its own colour.

export const KERNEL = Object.freeze({
  file: 'kernel_reader_simd.wasm',
  sha256: '7d533471be16e6a563337011d69937889fe387995317643620cd26c57e3325d9',
  size: 18362,
});
/** Where the page fetches the one served copy, relative to docs/water-cube/. */
export const KERNEL_URL = '../holon-draw/' + KERNEL.file;

/** Page name -> [export, parameter count]. Only here is an export of the kernel named. */
export const ABI = Object.freeze({
  headerPtr: ['rd_header_ptr', 0],
  fieldPtr: ['rd_field_ptr', 1],
  init: ['rd_init', 7],
  hop: ['rd_hop', 1],
  hopInv: ['rd_hop_inv', 1],
  view: ['rd_view', 0],
  defect: ['rd_defect', 1],
  mode: ['rd_mode', 5],
  kick: ['rd_kick', 7],
  hopcode: ['rd_hopcode', 1],
  marks: ['rd_marks', 4],
  put52: ['rs_put52', 16],
  marksEnd: ['rs_marks_end', 0],
  marksPtr: ['rs_marks_ptr', 0],
  markCount: ['rs_mark_count', 0],
});

/** The header (SPEC_READER.md section 2): byte offsets from rd_header_ptr(); side to view are within a tier's record. */
export const HEADER = Object.freeze({ tiers: 4, beats: 8, lit: 16, res0: 32, res1: 40, res2: 48, res3: 56, tier0: 64, tierStride: 48, side: 0, hop: 4, period: 12, view: 24 });

/** The record (../holon-draw/draw.js, THE RECORD): 52 bytes; the kernel's buffer holds 2,048 of them. */
export const RECORD = 52, MAX_MARKS = 2048, BOX_LINES = 12;
/** The bytes of a record this module reads: the radius, the block's edge, the colour (R, G, B) and the tag. */
export const AT = Object.freeze({ radius: 12, edge: 16, rgb: 40, tag: 44 });
/** The reader's budgets in balls: the largest leaves room for the box's twelve lines in 2,048 records. */
export const BUDGETS = Object.freeze([8, 216, MAX_MARKS - BOX_LINES]);
/** The box's edges: one colour, stated by the host as a little-endian i32 whose low byte is R (143, 176, 199). */
export const BOX_RGBA = 0xFFC7B08F | 0, BOX_RGB = Object.freeze([143, 176, 199]), BOX_WIDTH = 0.004;
/** The heaviest ball's radius over its block's edge. */
export const FILL = 0.48;
/** The push of the stripes' start: s in exp(i s cos(2 pi x_b / L) sigma_a). */
export const PUSH = 0.4;
/** Pushes the ledger holds before the button is refused. */
export const MAX_KICKS = 8;

// Numbers from records (each is also a data-src on the page, found by ./smoke.mjs in its file).
/** conformance/omega/FRAME_SUMMARY.txt lines 27, 28: the cell and the frame. */
export const CELL_M = 1.794161e-35, FRAME_S = 5.984677e-44;
/** engine/crates/holon-chem/tests/water.rs: water's bond, 0.957 angstrom (labelled context there). */
export const BOND_M = 0.957e-10;
/** conformance/water_observatory/RESPONSE1_PREREG.md line 79: water's sound speed, 1,497 m/s. */
export const SOUND_MS = 1497;

/** A module of one SIMD function; WebAssembly.validate says whether this engine runs fixed-width SIMD. */
export const SIMD_PROBE = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11]);

/** The scenes a reader starts with. */
export const SCENES = Object.freeze(['stripes', 'packet', 'site']);

// ---------------------------------------------------------------------------------------------------
// The digest: the platform's SHA-256 where it has one, else the same function written out (FIPS 180-4).

const SHA_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

/** SHA-256 written out, for a browser with no crypto.subtle (a page served over plain http). */
export function sha256js(u8) {
  const n = u8.length, total = ((n + 9 + 63) >> 6) << 6, m = new Uint8Array(total);
  m.set(u8); m[n] = 0x80;
  const dv = new DataView(m.buffer);
  dv.setUint32(total - 8, Math.floor(n / 0x20000000), false); dv.setUint32(total - 4, (n << 3) >>> 0, false);
  const h = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
  const w = new Uint32Array(64), r = (x, s) => (x >>> s) | (x << (32 - s));
  for (let o = 0; o < total; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + 4 * i, false);
    for (let i = 16; i < 64; i++) {
      const a = w[i - 15], b = w[i - 2];
      w[i] = (w[i - 16] + (r(a, 7) ^ r(a, 18) ^ (a >>> 3)) + w[i - 7] + (r(b, 17) ^ r(b, 19) ^ (b >>> 10))) >>> 0;
    }
    let [a, b, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i++) {
      const t1 = (hh + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + SHA_K[i] + w[i]) >>> 0;
      const t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
      hh = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    h[0] += a; h[1] += b; h[2] += c; h[3] += d; h[4] += e; h[5] += f; h[6] += g; h[7] += hh;
  }
  return Array.from(h, (x) => x.toString(16).padStart(8, '0')).join('');
}

/** The SHA-256 of the bytes, 64 hex digits. */
export async function sha256hex(bytes) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const subtle = globalThis.crypto && globalThis.crypto.subtle;
  if (!subtle) return sha256js(u8);
  const d = await subtle.digest('SHA-256', u8);
  return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, '0')).join('');
}

// ---------------------------------------------------------------------------------------------------
// Numbers: the page's one formatter.

const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };

/** A whole number with thousands marked: 5832 -> "5,832". */
export function fmtInt(n) {
  const s = String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return (n < 0 ? '−' : '') + s;
}

/** A number to `digits` significant figures; small and large ones as "1.61 × 10⁻³⁴". */
export function fmt(x, digits = 4) {
  if (typeof x !== 'number' || Number.isNaN(x)) return '—';
  if (x === 0) return '0';
  if (!Number.isFinite(x)) return x > 0 ? '∞' : '−∞';
  const a = Math.abs(x), sign = x < 0 ? '−' : '';
  if (a >= 1e-3 && a < 1e6) {
    let s = a.toPrecision(digits);
    if (s.includes('e')) s = String(Number(s));
    return sign + s;
  }
  const [m, e] = a.toExponential(digits - 1).split('e');
  const exp = String(Number(e)).split('').map((c) => SUP[c]).join('');
  return sign + m + ' × 10' + exp;
}

// ---------------------------------------------------------------------------------------------------
// Unit arithmetic from the records (each a data-calc on the page; ./smoke.mjs recomputes them).

export const CALC = Object.freeze({
  /** the box's width in metres, side L in sites */
  box_m: (L = 18) => fmt((L / 2) * CELL_M, 3),
  /** one water bond in cells */
  bond_cells: () => fmt(BOND_M / CELL_M, 2),
  /** threefold zooms from the cell up to one bond */
  bond_zooms: () => String(Math.round(Math.log(BOND_M / CELL_M) / Math.log(3))),
  /** light's speed (one cell a frame) over water's sound */
  light_over_sound: () => fmtInt((CELL_M / FRAME_S) / SOUND_MS),
});

// ---------------------------------------------------------------------------------------------------
// Boot.

/** A refusal the page names: 'digest', 'simd' or 'export' (with the export's name). */
export class Refusal extends Error {
  constructor(refusal, detail = '') { super(refusal + (detail ? ': ' + detail : '')); this.refusal = refusal; this.detail = detail; }
}

/** The first ABI name the exports lack, or whose parameter count differs; null when every one is there. */
export function missingExport(exports) {
  if (!(exports && exports.memory instanceof WebAssembly.Memory)) return 'memory';
  for (const [name, n] of Object.values(ABI)) {
    const f = exports[name];
    if (typeof f !== 'function' || f.length !== n) return name;
  }
  return null;
}

/** Largest stack for side L: every tier at least 2 sites wide, at most 4 tiers. */
export function tiersFor(L) { let t = 1; while (t < 4 && L % 3 ** t === 0 && L / 3 ** t >= 2) t++; return t; }

/**
 * Checks the bytes against the pin, instantiates them through ../holon-draw/kernel.js's loadKernel and
 * returns the cube. Throws a Refusal: 'digest' before anything is instantiated, 'simd' when the engine
 * runs no fixed-width SIMD, 'export' naming the first export the module lacks.
 */
export async function boot(bytes, loadKernel, simdOk) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  if (u8.byteLength !== KERNEL.size) throw new Refusal('digest', u8.byteLength + ' bytes, pinned ' + KERNEL.size);
  const got = await sha256hex(u8);
  if (got !== KERNEL.sha256) throw new Refusal('digest', 'sha256 ' + got);
  if (!simdOk) throw new Refusal('simd');
  let k;
  try {
    k = await loadKernel(u8, { marksPtrExport: ABI.marksPtr[0], countExport: ABI.markCount[0] });
  } catch (err) {
    if (err instanceof WebAssembly.CompileError) throw new Refusal('simd', err.message);
    throw err;
  }
  const missing = missingExport(k.exports);
  if (missing) throw new Refusal('export', missing);
  return makeCube(k, got);
}

// ---------------------------------------------------------------------------------------------------
// The cube.

function makeCube(k, digest) {
  const e = k.exports, x = {};
  for (const [page, [name]] of Object.entries(ABI)) x[page] = e[name];
  const mem = e.memory, H = x.headerPtr();
  const hv = () => new DataView(mem.buffer, H, 256);
  const res = (i) => hv().getFloat64(HEADER.res0 + 8 * i, true);

  // The beat as the kernel states it: code = 4 axis + sites (SPEC_READER.md section 3.2).
  const beat = [];
  for (let p = 0; p < 15; p++) { const c = x.hopcode(p); beat.push({ axis: c >> 2, sites: c & 3 }); }

  // The kernel's colours, read from marks it writes for one site in each copy, and for a dropped share.
  const colours = { copy: [], dropped: null };
  {
    const rgbOf = () => { const b = new Uint8Array(mem.buffer, x.marksPtr(), RECORD); return [b[AT.rgb], b[AT.rgb + 1], b[AT.rgb + 2]]; };
    for (let c = 0; c < 3; c++) {
      if (x.init(6, 2, 0, 1, 0, -1 / 3, 0) !== 0) throw new Refusal('export', 'rd_init');
      new Float64Array(mem.buffer, x.fieldPtr(0), 12 * 216)[2 * c] = 1;
      x.marks(1, 0, 0, 1);
      colours.copy.push(rgbOf());
    }
    x.view();
    x.marks(1, 1, 2, 1);
    colours.dropped = rgbOf();
  }
  // The sides this kernel takes: 18, and 54 when rd_init accepts it.
  const sides = [18];
  if (x.init(54, 4, 0, 1, 0, -1 / 3, 0) === 0 && hv().getInt32(HEADER.tiers, true) === 4) sides.push(54);

  const cube = {
    k, x, digest, beat, colours, sides,
    L: 0, tiers: 0, hops: 0, scene: 'stripes', axis: 1, kicks: [], start0: null, J0: 0,
    last: null,

    /** The push's axes for heading b: the pulse about a, the wave along b, the swing read on c. */
    axes(b = this.axis) { return { a: (b + 2) % 3, b, c: (b + 1) % 3 }; },
    /** Tier 0's field now: twelve f64 a site (the view moves with every hop; ask again after one). */
    field() { return new Float64Array(mem.buffer, x.fieldPtr(0), 12 * this.L ** 3); },
    phase() { return hv().getInt32(HEADER.tier0 + HEADER.hop, true); },
    /** Tier j's record: its side, its place in its own beat, and its period (fine hops to one of its own). */
    tier(j) { const o = HEADER.tier0 + HEADER.tierStride * j, v = hv(); return { side: v.getInt32(o + HEADER.side, true), hop: v.getInt32(o + HEADER.hop, true), period: v.getInt32(o + HEADER.period, true) }; },
    beats() { return hv().getInt32(HEADER.beats, true); },

    /** Starts a scene: the free walk, the start written into tier 0's field, the stripes pushed. */
    start(scene = 'stripes', L = 18, b = 1) {
      if (!SCENES.includes(scene)) throw new Error('no scene ' + scene);
      if (!sides.includes(L)) throw new Error('side ' + L + ' is not one this kernel takes');
      const tiers = tiersFor(L), r = x.init(L, tiers, 0, 1, 0, -1 / 3, 0);
      if (r !== 0) throw new Error('rd_init refused with code ' + r);
      Object.assign(this, { L, tiers, scene, axis: b, hops: 0, kicks: [], last: null });
      const V = L ** 3, A = new Float64Array(V), sig = L / 6;
      let n = 0;
      for (let z = 0; z < L; z++) for (let y = 0; y < L; y++) for (let xx = 0; xx < L; xx++) {
        const d = (u) => u + 0.5 - L / 2;
        let a = 1;
        if (scene === 'packet') a = Math.exp(-(d(xx) ** 2 + d(y) ** 2 + d(z) ** 2) / (4 * sig * sig));
        if (scene === 'site') a = (xx === L / 2 && y === L / 2 && z === L / 2) ? 1 : 0;
        A[xx + L * (y + L * z)] = a; n += a * a;
      }
      // spinor heading +b in copy 0: b = 0 (g, g), b = 1 (g, i g), b = 2 (g sqrt 2, 0)
      const g = Math.SQRT1_2 / Math.sqrt(n);
      const [[ur, ui], [dr, di]] = [[[g, 0], [g, 0]], [[g, 0], [0, g]], [[g * Math.SQRT2, 0], [0, 0]]][b];
      const f = this.field();
      for (let i = 0; i < V; i++) if (A[i] !== 0) { const o = 12 * i; f[o] = ur * A[i]; f[o + 1] = ui * A[i]; f[o + 6] = dr * A[i]; f[o + 7] = di * A[i]; }
      if (scene === 'stripes') this.push(PUSH, false);
      this.start0 = Float64Array.from(this.field());
      this.J0 = this.swing();
      return this;
    },

    /** The push: exp(i phi sigma_a) on every site, phi = s cos(2 pi x_b / L). False when refused. */
    push(s = PUSH, ledger = true) {
      if (ledger && this.kicks.length >= MAX_KICKS) return false;
      const { a, b } = this.axes(), m = [0, 0, 0];
      m[b] = 1;
      const r = x.kick(0, a, m[0], m[1], m[2], s, 0);
      if (r !== 0) throw new Error('rd_kick refused with code ' + r);
      if (ledger) this.kicks.push({ hop: this.hops, s });
      return true;
    },

    /** n hops forward (n > 0) or back (n < 0, never before the start). Back across a push undoes it; back to the start undoes every push. */
    step(n) {
      n = Math.trunc(n);
      if (n > 0) { x.hop(n); this.hops += n; }
      else if (n < 0) {
        const target = Math.max(0, this.hops + n);
        while (this.kicks.length && (this.kicks[this.kicks.length - 1].hop > target || target === 0)) {
          const kk = this.kicks.pop();
          x.hopInv(this.hops - kk.hop); this.hops = kk.hop;
          const { a, b } = this.axes(), m = [0, 0, 0];
          m[b] = 1;
          x.kick(0, a, m[0], m[1], m[2], -kk.s, 0);
        }
        x.hopInv(this.hops - target); this.hops = target;
      }
      const want = ((this.hops % 15) + 15) % 15;
      if (this.phase() !== want || this.beats() !== Math.floor(this.hops / 15)) throw new Error('the kernel is at hop ' + this.phase() + ', the host counted ' + this.hops);
      return this.hops;
    },

    /** The swing: the cosine part of the spin mode along c at one wave along b (rd_mode res2). */
    swing() {
      const { b, c } = this.axes(), m = [0, 0, 0];
      m[b] = 1;
      x.mode(0, m[0], m[1], m[2], c);
      return res(2);
    },
    /** The weight of the whole field (rd_mode at wave zero, res0). */
    norm() { x.mode(0, 0, 0, 0, 0); return res(0); },

    /**
     * The reader's picture. budget: balls; choice: -1 for the finest tier that fits the budget, else the
     * tier; show: 1 what the reader keeps, 2 what it cannot see (tier 0 keeps everything, so it shows
     * the field and drops nothing). Writes the kernel's records and returns what the reader reads.
     */
    read(budget, choice = -1, show = 1) {
      const tiers = this.tiers;
      x.view();
      // what a tier draws: tier 0 is the field itself and drops nothing, so it has no second weight
      const whatAt = (j) => (j === 0 ? (show === 2 ? 2 : 0) : show);
      const tried = [];
      const litAt = (j) => { x.marks(0, j, whatAt(j), 1); const n = hv().getInt32(HEADER.lit, true); tried[j] = n; return n; };
      let j, lit;
      if (choice >= 0) { j = Math.min(choice, tiers - 1); lit = litAt(j); }
      else {
        // the finest tier whose lit blocks fit the budget; a reader of what it cannot see starts at tier 1
        for (j = (show === 2 ? 1 : 0); j < tiers; j++) { lit = litAt(j); if (lit <= budget) break; }
        if (j === tiers) j = tiers - 1;
      }
      const what = whatAt(j), edge = 3 ** j / this.L;
      // what the reader keeps: rd_defect's res1 / res2 at a tier above 0; all of it at tier 0
      let kept = 1, fine = this.norm(), dropped = 0;
      if (j > 0) { x.defect(j); kept = res(1) / res(2); fine = res(2); dropped = res(2) - res(1); }
      // the heaviest weight, from the kernel's own heaviest mark, sets the scale
      let scale = 0;
      if (lit > 0) {
        x.marks(1, j, what, 1);
        const r1 = new DataView(mem.buffer, x.marksPtr(), RECORD).getFloat32(AT.radius, true);
        scale = FILL * edge / r1;
      }
      // B balls and the box's twelve lines when the lit blocks fit; else the B heaviest fill the list
      const cap = lit <= budget ? budget + BOX_LINES : budget;
      const balls = x.marks(cap, j, what, scale);
      let lines = 0;
      const c = [-0.5, 0.5];
      for (const u of c) for (const v of c) {
        lines += x.put52(2, -0.5, u, v, BOX_WIDTH, 0, 0, 0.5, u, v, 0, BOX_RGBA, 0, 0, 0, 0);
        lines += x.put52(2, u, -0.5, v, BOX_WIDTH, 0, 0, u, 0.5, v, 0, BOX_RGBA, 0, 0, 0, 0);
        lines += x.put52(2, u, v, -0.5, BOX_WIDTH, 0, 0, u, v, 0.5, 0, BOX_RGBA, 0, 0, 0, 0);
      }
      const count = x.marksEnd();
      // the share the drawn balls stand for: each mark's tag is its site's index plus one, so the
      // weight it stands for is read in f64 from the field (tier 0) or the view record (W or D summed)
      const tags = new DataView(mem.buffer, x.marksPtr(), RECORD * balls);
      let drawnW = 0;
      if (balls > 0) {
        const base = j === 0 ? x.fieldPtr(0) : hv().getInt32(HEADER.tier0 + HEADER.tierStride * j + HEADER.view, true);
        const stride = j === 0 ? 96 : 192, src = new DataView(mem.buffer);
        for (let i = 0; i < balls; i++) {
          const p = base + stride * (tags.getUint32(RECORD * i + AT.tag, true) - 1);
          if (what === 0) {
            const sq = (o) => { const re = src.getFloat64(p + o, true), im = src.getFloat64(p + o + 8, true); return re * re + im * im; };
            const cp = (o) => sq(o) + sq(o + 48);   // copy k: up at 16 k, down at 48 + 16 k
            drawnW += cp(0) + (cp(16) + cp(32));
          } else {
            const o = what === 1 ? 96 : 144;
            let w = 0;
            for (let c = 0; c < 6; c++) w += src.getFloat64(p + o + 8 * c, true);
            drawnW += w;
          }
        }
      }
      const of = what === 2 ? dropped : fine;
      const r = { tier: j, what, lit, tried, budget, balls, lines, count, scale, kept, fine, dropped, drawnShare: of > 0 ? drawnW / of : 0, refusal: k.refusal() };
      this.last = r;
      return r;
    },

    /**
     * Two runs at load, at the scene's side, on the stripes: one full swing (5 L / 2 hops: light crosses
     * the box once), the push read before and after; then as many hops back, the field against its start.
     * The scene the reader had is started again, so its field is the start's own bytes.
     */
    proofRuns() {
      const { scene, L, axis } = this, period = 5 * L / 2;
      this.start('stripes', L, axis);
      const J0 = this.swing();
      this.step(period);
      const lost = Math.abs(this.swing() - J0);
      this.step(-period);
      const backward = this.worstFromStart();
      this.start(scene, L, axis);
      return { period, lost, backward };
    },

    /** The records as batches for draw.js: views over the kernel's memory, valid until the next read. */
    batches(params) { return k.tile({ params }); },

    /** The step, the clock, the weight and the swing, all from the kernel. */
    reads() {
      const p = this.phase(), J = this.swing(), period = 5 * this.L / 2;
      const swings = this.scene === 'stripes' && this.kicks.length === 0 && this.hops > 0 && this.hops % period === 0 ? this.hops / period : 0;
      return {
        phase: p, frame: Math.floor(p / 5) + 1, beat: this.beats(), hops: this.hops,
        frames: this.hops / 5, seconds: (this.hops / 5) * FRAME_S, metres: (this.L / 2) * CELL_M,
        norm: this.norm(), J, J0: this.J0, swings, lost: swings ? Math.abs(J - this.J0) : null,
      };
    },

    /** 32-bit FNV-1a over the 32-bit words of tier 0's field: the physics bytes. */
    fieldDigest() {
      const f = this.field(), w = new Uint32Array(f.buffer, f.byteOffset, 2 * f.length);
      let h = 0x811c9dc5;
      for (let i = 0; i < w.length; i++) h = Math.imul(h ^ w[i], 16777619) >>> 0;
      return h.toString(16).padStart(8, '0');
    },

    /** The largest difference of any f64 of the field from the start. */
    worstFromStart() {
      const f = this.field(), s = this.start0;
      let worst = 0;
      for (let i = 0; i < f.length; i++) { const d = Math.abs(f[i] - s[i]); if (d > worst) worst = d; }
      return worst;
    },
  };
  return cube.start('stripes', 18, 1);
}
