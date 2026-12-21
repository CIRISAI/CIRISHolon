// Places amendment (SPEC_READER_AMEND1.md item 3.2, commit baa0639e): copy of fdref.mjs whose fdHit reads bit h + 1 after hop h,
// the pulse after h + 1 sub-steps in the mask's own count (Lean's strata), as the amended $fd_hit does. fdref.mjs stays: Appendix R.3 quotes it.
// fdref.mjs: hop-level Node reference of the fd_* field walk of kernel_relational_simd.wasm.
// as the amended fd_* reads it: hop h (0..14) is shift(axis,w) then the encounter if bit h + 1 of the mask is set.
// Layout equals the kernel's: 12 f64 a site, site = x + L(y + L z), component 2*(3*spin+copy) (+0 re, +1 im).
// The operation order follows 20_encounter_simd.wat ($project, $cmul, $shift, $givens, $enc_layer) lane by lane.
import { readFileSync } from 'node:fs';

export const WASM = new URL('../../../../engine/kernel/kernel_relational_simd.wasm', import.meta.url).pathname;
export const HOPS = [[0,1],[1,1],[2,2],[1,1],[0,1], [1,1],[2,1],[0,2],[2,1],[1,1], [2,1],[0,1],[1,2],[0,1],[2,1]]; // [axis, weight]
export const MASK_A = 0x4a52, MASK_B = 0x318c;
export const INVROOT27 = 0.19245008972987526;
export const fdHit = (sched, h) => sched === 2 ? 1 : (((sched === 1 ? MASK_B : MASK_A) >> (h + 1)) & 1);

// rotation coefficients as $prepare_rotation stores them: [tan(alpha/2), sin(alpha), sign]
export function rotCoef(alpha) {
  let c = Math.cos(alpha), s = Math.sin(alpha), sign = 1;
  if (c < 0) { c = -c; s = -s; sign = -1; }
  return [s / (1 + c), s, sign];
}

// params: { schedule, rot:[t0,s0,sg0,t1,s1,sg1], tw:[cx,sx,cy,sy,cz,sz] }
export function makeParams({ schedule = 1, theta = Math.PI / 24, q = -1 / 3, mix = 0.25, twist = [0, 0, 0] } = {}) {
  const r0 = rotCoef(theta * q), r1 = rotCoef(theta * mix);
  return { schedule, rot: [...r0, ...r1], tw: [Math.cos(twist[0]), Math.sin(twist[0]), Math.cos(twist[1]), Math.sin(twist[1]), Math.cos(twist[2]), Math.sin(twist[2])] };
}

export function shift(src, L, axis, w, tw, inv = false) {
  const V = L * L * L, dst = new Float64Array(12 * V);
  const stride = axis === 0 ? 1 : (axis === 1 ? L : L * L);
  const delta = stride * w, period = stride * L;
  const c = tw[2 * axis], s = tw[2 * axis + 1];
  const fpr = c, fpi = inv ? s : -s, fmr = c, fmi = inv ? -s : s; // forward: fp = conj(phase), fm = phase
  for (let i = 0; i < V; i++) {
    const coord = Math.floor(i / stride) % L;
    const lo = coord < w, hi = coord + w >= L;
    const pl = i - delta + (lo ? period : 0), ph = i + delta - (hi ? period : 0);
    const pp = inv ? ph : pl, pm = inv ? pl : ph, wp = inv ? hi : lo, wm = inv ? lo : hi;
    const bp = 12 * pp, bm = 12 * pm, o = 12 * i;
    for (let cpy = 0; cpy < 3; cpy++) {
      const up = 2 * cpy, dn = 6 + 2 * cpy;
      let plr, pli, mnr, mni;
      if (axis === 2) { plr = src[bp + up]; pli = src[bp + up + 1]; mnr = src[bm + dn]; mni = src[bm + dn + 1]; }
      else {
        let ur = src[bp + up], ui = src[bp + up + 1], dr = src[bp + dn], di = src[bp + dn + 1];
        if (axis === 1) { const t = dr; dr = di; di = -t; }
        plr = 0.5 * (ur + dr); pli = 0.5 * (ui + di);
        ur = src[bm + up]; ui = src[bm + up + 1]; dr = src[bm + dn]; di = src[bm + dn + 1];
        if (axis === 1) { const t = dr; dr = di; di = -t; }
        mnr = 0.5 * (ur - dr); mni = 0.5 * (ui - di);
      }
      if (wp) { const r = plr * fpr + (-pli) * fpi, im = pli * fpr + plr * fpi; plr = r; pli = im; }
      if (wm) { const r = mnr * fmr + (-mni) * fmi, im = mni * fmr + mnr * fmi; mnr = r; mni = im; }
      if (axis === 2) { dst[o + up] = plr; dst[o + up + 1] = pli; dst[o + dn] = mnr; dst[o + dn + 1] = mni; }
      else {
        dst[o + up] = plr + mnr; dst[o + up + 1] = pli + mni;
        let odr = plr - mnr, odi = pli - mni;
        if (axis === 1) { const t = odr; odr = -odi; odi = t; }
        dst[o + dn] = odr; dst[o + dn + 1] = odi;
      }
    }
  }
  return dst;
}

export function encounter(f, rot, inv = false) { // in place
  const n = f.length / 12;
  const layer = (cross) => {
    const k = cross ? 3 : 0; let t = rot[k], s = rot[k + 1]; const sg = rot[k + 2];
    if (inv) { t = -t; s = -s; }
    for (let i = 0; i < n; i++) {
      const b = 12 * i;
      for (let c = 0; c < 3; c++) {
        const pa = b + 2 * c, pb = b + 6 + 2 * ((c + cross) % 3);
        for (let l = 0; l < 2; l++) {
          let a = f[pa + l], bb = f[pb + l];
          a = a - t * bb; bb = bb + s * a; a = a - t * bb;
          f[pa + l] = a * sg; f[pb + l] = bb * sg;
        }
      }
    }
  };
  if (inv) { layer(1); layer(0); } else { layer(0); layer(1); }
}

// one hop h (0..14) of the beat; returns the new field
export function hop(f, L, h, P) {
  const [axis, w] = HOPS[h];
  const g = shift(f, L, axis, w, P.tw, false);
  if (fdHit(P.schedule, h)) encounter(g, P.rot, false);
  return g;
}
export function hopInv(f, L, h, P) {
  const g = Float64Array.from(f);
  if (fdHit(P.schedule, h)) encounter(g, P.rot, true);
  const [axis, w] = HOPS[h];
  return shift(g, L, axis, w, P.tw, true);
}
export function hops(f, L, from, to, P) { let g = f; for (let h = from; h < to; h++) g = hop(g, L, h % 15, P); return g; }
export const beat = (f, L, P, n = 1) => { let g = f; for (let i = 0; i < n; i++) g = hops(g, L, 0, 15, P); return g; };
export const frame = (f, L, r, P) => hops(f, L, 5 * r, 5 * r + 5, P);
export function beatInv(f, L, P) { let g = f; for (let h = 14; h >= 0; h--) g = hopInv(g, L, h, P); return g; }

// a hop of a general (axis, weight, encounter?) list: used for the driven frame X3 Y3 Z6 Y3 X3 on the fine grid
export function walk(f, L, list, P) {
  let g = f;
  for (const [axis, w, enc] of list) { g = shift(g, L, axis, w, P.tw, false); if (enc) encounter(g, P.rot, false); }
  return g;
}

// reduce27 on the field: a block of 3x3x3 sites to one coarse site, per spin and copy component.
// a = sum / sqrt 27 (the constant rs_reduce uses), W = sum |psi|^2, D = W - |a|^2. Children in raster order.
export function reduce27(f, L) {
  const Lc = L / 3, Vc = Lc * Lc * Lc;
  const a = new Float64Array(12 * Vc), W = new Float64Array(6 * Vc), D = new Float64Array(6 * Vc);
  for (let Z = 0; Z < Lc; Z++) for (let Y = 0; Y < Lc; Y++) for (let X = 0; X < Lc; X++) {
    const I = X + Lc * (Y + Lc * Z);
    for (let comp = 0; comp < 6; comp++) {
      let sr = 0, si = 0, tot = 0;
      for (let dz = 0; dz < 3; dz++) for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3; dx++) {
        const i = (3 * X + dx) + L * ((3 * Y + dy) + L * (3 * Z + dz));
        const re = f[12 * i + 2 * comp], im = f[12 * i + 2 * comp + 1];
        sr += re; si += im; tot += re * re + im * im;
      }
      const ar = sr * INVROOT27, ai = si * INVROOT27;
      a[12 * I + 2 * comp] = ar; a[12 * I + 2 * comp + 1] = ai;
      W[6 * I + comp] = tot; D[6 * I + comp] = tot - (ar * ar + ai * ai);
    }
  }
  return { a, W, D, Lc };
}
// the adjoint of the linear part: spread a coarse amplitude over its block with weight 1/sqrt 27
export function spread27(a, Lc) {
  const L = 3 * Lc, f = new Float64Array(12 * L * L * L);
  for (let z = 0; z < L; z++) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    const i = x + L * (y + L * z), I = Math.floor(x / 3) + Lc * (Math.floor(y / 3) + Lc * Math.floor(z / 3));
    for (let k = 0; k < 12; k++) f[12 * i + k] = a[12 * I + k] * INVROOT27;
  }
  return f;
}

export const norm2 = (f) => { let s = 0; for (let i = 0; i < f.length; i++) s += f[i] * f[i]; return s; };
export const sum = (f) => { let s = 0; for (let i = 0; i < f.length; i++) s += f[i]; return s; };
export const dist = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) { const d = a[i] - b[i]; s += d * d; } return Math.sqrt(s); };
export const maxdiff = (a, b) => { let m = 0; for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - b[i]); if (d > m) m = d; } return m; };
export function scale(f, c) { const g = new Float64Array(f.length); for (let i = 0; i < f.length; i++) g[i] = f[i] * c; return g; }
export function normalize(f) { return scale(f, 1 / Math.sqrt(norm2(f))); }
export function sub(a, b) { const g = new Float64Array(a.length); for (let i = 0; i < a.length; i++) g[i] = a[i] - b[i]; return g; }

// deterministic random numbers (mulberry32)
export function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// the kernel as an instrument
export async function loadKernel() {
  const bytes = readFileSync(WASM);
  const { instance } = await WebAssembly.instantiate(bytes, {});
  const e = instance.exports;
  const K = {
    e,
    init(L, { schedule = 1, theta = Math.PI / 24, q = -1 / 3, mix = 0.25, twist = [0, 0, 0] } = {}) {
      const rc = e.fd_init(L, schedule, theta, q, mix); if (rc) throw new Error('fd_init ' + rc);
      const rt = e.fd_set_twist(twist[0], twist[1], twist[2]); if (rt) throw new Error('fd_set_twist ' + rt);
      K.L = L; K.schedule = schedule;
    },
    view() { return new Float64Array(e.memory.buffer, e.fd_field_ptr(), 12 * K.L ** 3); },
    put(f) { K.view().set(f); },
    get() { return Float64Array.from(K.view()); },
    // the kernel's own coefficient tables: $ROT at 0x2e8040 (two rows of 4 f64), $TW at 0x2e8000 (three rows of 2 f64)
    params() {
      const rot = new Float64Array(e.memory.buffer, 0x2e8040, 8), tw = new Float64Array(e.memory.buffer, 0x2e8000, 6);
      return { schedule: K.schedule, rot: [rot[0], rot[1], rot[2], rot[4], rot[5], rot[6]], tw: Array.from(tw) };
    },
    beat(f, n = 1) { K.put(f); e.fd_beat(n); return K.get(); },
    beatInv(f, n = 1) { K.put(f); e.fd_beat_inv(n); return K.get(); },
  };
  return K;
}
