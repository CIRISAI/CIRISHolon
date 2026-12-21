// myref.mjs: a reference of the reader tier written from SPEC_READER.md (draft b523fe77) alone,
// by a reviewer, to test whether the text fixes every byte. Memory is emulated at the contract's
// addresses so that regions compare byte for byte with the kernel's memory.
// Where the text admits two readings, the reading taken is named in OPT.

export const OPT = {
  readTableOrder: 'listed',   // 'listed': ax@0 ay@8 az@16 co@24 si@32 (az again @40); 'cs-first': co@0 si@8 ax@16 ay@24 az@32 az@40
  nearestSignedZero: true,    // f64.nearest keeps the sign of zero
};

const PAGE = 65536, PAGES = 549;
const RDH = 0x300000, RDTAB = 0x301000, RDHEAP = 0x302000;
const VIEWB = [0, 0x330000, 0x311000, 0x310000];
const FAB = [0x570000, 0x450000, 0x31c000, 0x310800];
const FBB = [0x13e0000, 0x4e0000, 0x322000, 0x310c00];
const TW = 0x2e8000, ROT = 0x2e8040, MARKS = 0x20000, STAGE = 0x15000;
const INVROOT27 = 0.19245008972987526;
const TAU = 6.283185307179586;          // bits 0x401921fb54442d18
// 3.2 the beat
const AXIS = [0, 1, 2, 1, 0, 1, 2, 0, 2, 1, 2, 0, 1, 0, 2];
const WEIGHT = [1, 1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1, 1];
const CODE = [1, 5, 10, 5, 1, 5, 9, 2, 9, 5, 9, 1, 6, 1, 9];

// ---- section 1: numbers
function nearest(x) { // f64.nearest, ties to even
  if (!Number.isFinite(x) || x === 0) return x;
  const f = Math.floor(x), d = x - f;
  let r;
  if (d < 0.5) r = f; else if (d > 0.5) r = f + 1; else r = (f % 2 === 0) ? f : f + 1;
  if (r === 0 && OPT.nearestSignedZero && x < 0) return -0;
  return r;
}
const sq = (a) => a[0] * a[0] + a[1] * a[1];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const ti = (a) => [a[1] * -1, a[0]];
const conj = (a) => [a[0], a[1] * -1];
const cmul = (a, b) => [a[0] * b[0] + (a[1] * -1) * b[1], a[1] * b[0] + a[0] * b[1]];
const bounded = (x) => Math.abs(x) <= 1e100;
const angleOk = (x) => Math.abs(x) <= 1048576;

// ---- 3.1 the circle functions
export function cis(x) {
  const n = nearest(x * 0.63661977236758134308);
  const r = (x - n * 1.57079632673412561417) - n * 6.07710050650619224932e-11;
  const q = Math.trunc(n) & 3;
  const u = r * r; let c = 1, s = 1;
  for (let k = 12; k >= 1; k--) { const d = 2 * k; c = 1 - (u * c) / (d * (d - 1)); s = 1 - (u * s) / (d * (d + 1)); }
  let v = [c, r * s];
  if (q & 1) v = ti(v);
  if (q & 2) v = [-v[0], -v[1]];
  return v;
}
export function rot(alpha) {
  let [c, s] = cis(alpha); let sign = 1;
  if (c < 0) { c = -c; s = -s; sign = -1; }
  return [s / (1 + c), s, sign, 0];
}

export class Ref {
  constructor() {
    this.buf = new ArrayBuffer(PAGES * PAGE);
    this.dv = new DataView(this.buf);
    this.schedule = 0;
  }
  i32(a) { return this.dv.getInt32(a, true); }
  u32(a) { return this.dv.getUint32(a, true); }
  si32(a, v) { this.dv.setInt32(a, v, true); }
  f64(a) { return this.dv.getFloat64(a, true); }
  sf64(a, v) { this.dv.setFloat64(a, v, true); }
  cx(a) { return [this.f64(a), this.f64(a + 8)]; }
  scx(a, v) { this.sf64(a, v[0]); this.sf64(a + 8, v[1]); }
  zero(a, n) { new Uint8Array(this.buf, a, n).fill(0); }
  tiers() { return this.u32(RDH + 4); }
  rec(j) { return RDH + 64 + 48 * j; }
  t(j) { const r = this.rec(j); return { r, side: this.u32(r), hop: this.u32(r + 4), sub: this.u32(r + 8), period: this.u32(r + 12), src: this.u32(r + 16), dst: this.u32(r + 20), view: this.u32(r + 24), o: [this.u32(r + 28), this.u32(r + 32), this.u32(r + 36)], vol: this.u32(r + 40) }; }

  // the family's fd_set_twist, as section 2 names it for a host (TW = cis of each angle)
  setTwist(px, py, pz) { if (!(angleOk(px) && angleOk(py) && angleOk(pz))) return 1; this.scx(TW, cis(px)); this.scx(TW + 16, cis(py)); this.scx(TW + 32, cis(pz)); return 0; }

  // ---- 3.3
  rd_init(side, tiers, encmask, schedule, theta, q, mix) {
    side >>>= 0; tiers >>>= 0; encmask >>>= 0; schedule >>>= 0;
    if (side < 2 || side > 54 || (side & 1)) return 1;
    if (tiers < 1 || tiers > 4 || side % (3 ** (tiers - 1)) !== 0) return 2;
    if ((encmask >>> tiers) !== 0) return 3;
    if (schedule > 2) return 4;
    const a = theta * q, b = theta * mix;
    if (!(bounded(theta) && bounded(q) && bounded(mix) && angleOk(a) && angleOk(b))) return 5;
    this.schedule = schedule;
    for (let ax = 0; ax < 3; ax++) this.scx(TW + 16 * ax, cis(0));
    const r0 = rot(a), r1 = rot(b);
    for (let k = 0; k < 4; k++) { this.sf64(ROT + 8 * k, r0[k]); this.sf64(ROT + 32 + 8 * k, r1[k]); }
    this.zero(RDH, 256);
    this.si32(RDH, 0x31304452); this.si32(RDH + 4, tiers); this.si32(RDH + 12, encmask);
    for (let j = 0; j < tiers; j++) {
      const r = this.rec(j), l = side / 3 ** j, v = l * l * l;
      this.si32(r, l); this.si32(r + 4, 0); this.si32(r + 8, 0); this.si32(r + 12, 3 ** j);
      this.si32(r + 16, FAB[j]); this.si32(r + 20, FBB[j]); this.si32(r + 24, j ? VIEWB[j] : 0);
      this.si32(r + 28, 0); this.si32(r + 32, 0); this.si32(r + 36, 0); this.si32(r + 40, v);
      this.zero(FAB[j], 96 * v); this.zero(FBB[j], 96 * v); if (j) this.zero(VIEWB[j], 192 * v);
    }
    return 0;
  }

  // ---- Appendix R.1, from the pseudo-code
  shift(j, axis, w, inv) {
    const T = this.t(j), l = T.side, V = T.vol;
    const stride = axis === 0 ? 1 : axis === 1 ? l : l * l;
    const delta = stride * w, period = stride * l;
    const [c, s] = this.cx(TW + 16 * axis);
    const fp = inv ? [c, s] : [c, -s], fm = inv ? [c, -s] : [c, s];
    const src = T.src, dst = T.dst;
    const U = (x, k) => this.cx(src + 96 * x + 16 * k), D = (x, k) => this.cx(src + 96 * x + 48 + 16 * k);
    const E = (x, k) => { const d = D(x, k); return [d[1], -d[0]]; };
    for (let i = 0; i < V; i++) {
      const coord = Math.floor(i / stride) % l;
      const lo = coord < w, hi = coord + w >= l;
      const pl = i - delta + (lo ? period : 0), ph = i + delta - (hi ? period : 0);
      const pp = inv ? ph : pl, pm = inv ? pl : ph, wp = inv ? hi : lo, wm = inv ? lo : hi;
      for (let k = 0; k < 3; k++) {
        let plus, minus;
        if (axis === 2) { plus = U(pp, k); minus = D(pm, k); }
        else if (axis === 0) { const a = U(pp, k), b = D(pp, k), cc = U(pm, k), d = D(pm, k); plus = [0.5 * (a[0] + b[0]), 0.5 * (a[1] + b[1])]; minus = [0.5 * (cc[0] - d[0]), 0.5 * (cc[1] - d[1])]; }
        else { const a = U(pp, k), b = E(pp, k), cc = U(pm, k), d = E(pm, k); plus = [0.5 * (a[0] + b[0]), 0.5 * (a[1] + b[1])]; minus = [0.5 * (cc[0] - d[0]), 0.5 * (cc[1] - d[1])]; }
        if (wp) plus = cmul(plus, fp);
        if (wm) minus = cmul(minus, fm);
        let uo, dn;
        if (axis === 2) { uo = plus; dn = minus; }
        else if (axis === 0) { uo = [plus[0] + minus[0], plus[1] + minus[1]]; dn = [plus[0] - minus[0], plus[1] - minus[1]]; }
        else { uo = [plus[0] + minus[0], plus[1] + minus[1]]; const o = [plus[0] - minus[0], plus[1] - minus[1]]; dn = [-o[1], o[0]]; }
        this.scx(dst + 96 * i + 16 * k, uo); this.scx(dst + 96 * i + 48 + 16 * k, dn);
      }
    }
    this.si32(T.r + 16, dst); this.si32(T.r + 20, src);
  }
  // ---- Appendix R.2
  pulse(j, inv) {
    const T = this.t(j);
    const layer = (r) => {
      let t = this.f64(ROT + 32 * r), s = this.f64(ROT + 32 * r + 8); const sg = this.f64(ROT + 32 * r + 16);
      if (inv) { t = -t; s = -s; }
      for (let i = 0; i < T.vol; i++) for (let k = 0; k < 3; k++) {
        const pa = T.src + 96 * i + 16 * k, pb = T.src + 96 * i + 48 + 16 * ((k + r) % 3);
        for (let ln = 0; ln < 2; ln++) {
          let a = this.f64(pa + 8 * ln), b = this.f64(pb + 8 * ln);
          a = a - t * b; b = b + s * a; a = a - t * b; a = a * sg; b = b * sg;
          this.sf64(pa + 8 * ln, a); this.sf64(pb + 8 * ln, b);
        }
      }
    };
    if (inv) { layer(1); layer(0); } else { layer(0); layer(1); }
  }
  hit(h) { const s = this.schedule; if (s === 2) return true; return (((s === 0 ? 0x4a52 : 0x318c) >>> h) & 1) === 1; }
  // ---- 3.4
  step(j) {
    const T = this.t(j); let h = T.hop;
    this.shift(j, AXIS[h], WEIGHT[h], 0);
    if (((this.u32(RDH + 12) >>> j) & 1) && this.hit(h)) this.pulse(j, 0);
    h = h + 1; if (h === 15) { h = 0; if (j === 0) this.si32(RDH + 8, this.i32(RDH + 8) + 1); }
    this.si32(T.r + 4, h);
  }
  unstep(j) {
    const T = this.t(j); let h = T.hop;
    if (h === 0) { h = 14; if (j === 0) this.si32(RDH + 8, this.i32(RDH + 8) - 1); } else h = h - 1;
    if (((this.u32(RDH + 12) >>> j) & 1) && this.hit(h)) this.pulse(j, 1);
    this.shift(j, AXIS[h], WEIGHT[h], 1);
    this.si32(T.r + 4, h);
  }
  rd_hop(n) {
    const tiers = this.tiers(); if (tiers === 0) return 0;
    for (let k = 0; k < n; k++) for (let j = 0; j < tiers; j++) { const T = this.t(j), s = T.sub + 1; if (s === T.period) { this.si32(T.r + 8, 0); this.step(j); } else this.si32(T.r + 8, s); }
    return this.t(0).hop;
  }
  rd_hop_inv(n) {
    const tiers = this.tiers(); if (tiers === 0) return 0;
    for (let k = 0; k < n; k++) for (let j = tiers - 1; j >= 0; j--) { const T = this.t(j); if (T.sub === 0) { this.si32(T.r + 8, T.period - 1); this.unstep(j); } else this.si32(T.r + 8, T.sub - 1); }
    return this.t(0).hop;
  }
  // ---- 3.5
  rd_shift(j, axis, w, inv) { j >>>= 0; axis >>>= 0; w >>>= 0; inv >>>= 0; if (j >= this.tiers() || axis > 2 || inv > 1 || w === 0 || w > this.t(j).side) return 1; this.shift(j, axis, w, inv); return 0; }
  rd_encounter(j, inv) { j >>>= 0; inv >>>= 0; if (j >= this.tiers() || inv > 1) return 1; this.pulse(j, inv); return 0; }
  // ---- 3.6
  rd_header_ptr() { return RDH; }
  rd_field_ptr(j) { j >>>= 0; return j >= this.tiers() ? 0 : this.t(j).src; }
  rd_view_ptr(j) { j >>>= 0; return j >= this.tiers() ? 0 : this.t(j).view; }
  rd_hopcode(p) { p >>>= 0; return p > 14 ? -1 : CODE[p]; }
  // ---- 4.1
  view(j) {
    const T = this.t(j), lc = T.side, lf = 3 * lc, [ox, oy, oz] = T.o;
    const fine = j === 1, src = fine ? this.t(0).src : this.t(j - 1).view, st = fine ? 96 : 192;
    const tw = [this.cx(TW), this.cx(TW + 16), this.cx(TW + 32)];
    let out = T.view;
    for (let Z = 0; Z < lc; Z++) for (let Y = 0; Y < lc; Y++) for (let X = 0; X < lc; X++, out += 192) {
      for (let c = 0; c < 6; c++) {
        let sum = [0, 0], total = 0;
        for (let dz = 0; dz < 3; dz++) { let z = 3 * Z + oz + dz; const wz = z >= lf; if (wz) z = z - lf;
          for (let dy = 0; dy < 3; dy++) { let y = 3 * Y + oy + dy; const wy = y >= lf; if (wy) y = y - lf;
            for (let dx = 0; dx < 3; dx++) { let x = 3 * X + ox + dx; const wx = x >= lf; if (wx) x = x - lf;
              const p = src + st * (x + lf * (y + lf * z));
              let v = this.cx(p + 16 * c);
              total = total + (fine ? sq(v) : this.f64(p + 96 + 8 * c));
              if (wx) v = cmul(v, tw[0]); if (wy) v = cmul(v, tw[1]); if (wz) v = cmul(v, tw[2]);
              sum = [sum[0] + v[0], sum[1] + v[1]];
            } } }
        const a = [sum[0] * INVROOT27, sum[1] * INVROOT27];
        this.scx(out + 16 * c, a); this.sf64(out + 96 + 8 * c, total); this.sf64(out + 144 + 8 * c, total - sq(a));
      }
    }
  }
  views() { for (let j = 1; j < this.tiers(); j++) this.view(j); }
  rd_view() { if (this.tiers() === 0) return 1; this.views(); return 0; }
  rd_set_origin(j, ox, oy, oz) { j >>>= 0; if (j === 0 || j >= this.tiers() || (ox >>> 0) > 2 || (oy >>> 0) > 2 || (oz >>> 0) > 2) return 1; const r = this.rec(j); this.si32(r + 28, ox); this.si32(r + 32, oy); this.si32(r + 36, oz); return 0; }
  rd_sync() {
    if (this.tiers() === 0) return 1; this.views();
    for (let j = 1; j < this.tiers(); j++) { const T = this.t(j); for (let i = 0; i < T.vol; i++) for (let c = 0; c < 6; c++) this.scx(T.src + 96 * i + 16 * c, this.cx(T.view + 192 * i + 16 * c)); this.si32(T.r + 4, 0); this.si32(T.r + 8, 0); }
    return 0;
  }
  rd_defect(j) {
    j >>>= 0; if (j === 0 || j >= this.tiers()) return 1; this.views();
    const T = this.t(j); let r0 = 0, r1 = 0, r2 = 0, r3 = 0;
    for (let i = 0; i < T.vol; i++) for (let c = 0; c < 6; c++) {
      const a = this.cx(T.view + 192 * i + 16 * c), f = this.cx(T.src + 96 * i + 16 * c);
      r0 = r0 + sq([a[0] - f[0], a[1] - f[1]]); r1 = r1 + sq(a); r2 = r2 + this.f64(T.view + 192 * i + 96 + 8 * c); r3 = r3 + sq(f);
    }
    this.sf64(RDH + 32, r0); this.sf64(RDH + 40, r1); this.sf64(RDH + 48, r2); this.sf64(RDH + 56, r3); return 0;
  }
  // ---- 5.1
  wave(l, chi) { const step = TAU / l; for (let t = 0; t < l; t++) this.scx(RDTAB + 16 * t, cis(t * step + chi)); }
  wrapm(m, l) { return ((m % l) + l) % l; }
  // ---- 5.2
  rd_mode(j, mx, my, mz, axis) {
    j >>>= 0; axis >>>= 0; if (j >= this.tiers() || axis > 2) return 1;
    const T = this.t(j), l = T.side; this.wave(l, 0);
    mx = this.wrapm(mx, l); my = this.wrapm(my, l); mz = this.wrapm(mz, l);
    let r0 = 0, r1 = 0, r2 = 0, r3 = 0, p = T.src;
    for (let z = 0; z < l; z++) for (let y = 0; y < l; y++) for (let x = 0; x < l; x++, p += 96) {
      const [co, si] = this.cx(RDTAB + 16 * ((mx * x + my * y + mz * z) % l));
      const c = [0, 1, 2].map((k) => sq(this.cx(p + 16 * k)) + sq(this.cx(p + 48 + 16 * k)));
      const rho = c[0] + (c[1] + c[2]);
      let s = 0;
      for (let k = 0; k < 3; k++) { const u = this.cx(p + 16 * k), d = this.cx(p + 48 + 16 * k);
        const tk = axis === 0 ? 2 * dot(u, d) : axis === 1 ? 2 * dot(ti(u), d) : sq(u) - sq(d); s = s + tk; }
      r0 = r0 + rho * co; r1 = r1 - rho * si; r2 = r2 + s * co; r3 = r3 - s * si;
    }
    this.sf64(RDH + 32, r0); this.sf64(RDH + 40, r1); this.sf64(RDH + 48, r2); this.sf64(RDH + 56, r3); return 0;
  }
  // ---- 5.3
  rd_kick(j, axis, mx, my, mz, s, chi) {
    j >>>= 0; axis >>>= 0; if (j >= this.tiers() || axis > 2) return 1; if (!(angleOk(s) && angleOk(chi))) return 2;
    const T = this.t(j), l = T.side; this.wave(l, chi);
    for (let t = 0; t < l; t++) this.scx(RDTAB + 16 * t, cis(s * this.f64(RDTAB + 16 * t)));
    mx = this.wrapm(mx, l); my = this.wrapm(my, l); mz = this.wrapm(mz, l);
    let p = T.src;
    for (let z = 0; z < l; z++) for (let y = 0; y < l; y++) for (let x = 0; x < l; x++, p += 96) {
      const [co, si] = this.cx(RDTAB + 16 * ((mx * x + my * y + mz * z) % l));
      for (let k = 0; k < 3; k++) { const u = this.cx(p + 16 * k), d = this.cx(p + 48 + 16 * k); let u2, d2;
        if (axis === 0) { const td = ti(d), tu = ti(u); u2 = [u[0] * co + td[0] * si, u[1] * co + td[1] * si]; d2 = [tu[0] * si + d[0] * co, tu[1] * si + d[1] * co]; }
        else if (axis === 1) { u2 = [u[0] * co + d[0] * si, u[1] * co + d[1] * si]; d2 = [d[0] * co - u[0] * si, d[1] * co - u[1] * si]; }
        else { u2 = cmul(u, [co, si]); d2 = cmul(d, [co, -si]); }
        this.scx(p + 16 * k, u2); this.scx(p + 48 + 16 * k, d2); }
    }
    return 0;
  }
  // ---- 5.4
  rd_read(j, nx, ny, nz, angle) {
    j >>>= 0; if (j >= this.tiers()) return 1;
    if (!(bounded(nx) && bounded(ny) && bounded(nz) && angleOk(angle))) return 2;
    const r = Math.sqrt((nx * nx + ny * ny) + nz * nz); if (!(r > 0)) return 2;
    const ax = nx / r, ay = ny / r, az = nz / r, [co, si] = cis(angle);
    const vals = OPT.readTableOrder === 'listed' ? [ax, ay, az, co, si, az] : [co, si, ax, ay, az, az];
    for (let k = 0; k < 6; k++) this.sf64(RDTAB + 8 * k, vals[k]);
    const T = this.t(j);
    for (let i = 0; i < T.vol; i++) for (let k = 0; k < 3; k++) {
      const p = T.src + 96 * i + 16 * k, u = this.cx(p), d = this.cx(p + 48);
      const cd = cmul(d, [ax, -ay]), cu = cmul(u, [ax, ay]);
      const au = [u[0] * az + cd[0], u[1] * az + cd[1]], ad = [cu[0] - d[0] * az, cu[1] - d[1] * az];
      const tau = ti(au), tad = ti(ad);
      this.scx(p, [u[0] * co - tau[0] * si, u[1] * co - tau[1] * si]);
      this.scx(p + 48, [d[0] * co - tad[0] * si, d[1] * co - tad[1] * si]);
    }
    return 0;
  }
  // ---- 6, with the family's $marks_begin and the 52-byte record of rule 7
  rd_marks(cap, j, what, scale) {
    cap >>>= 0; if (cap > 2048) cap = 2048;
    this.si32(16, 0); this.si32(20, cap); this.si32(RDH + 16, 0);
    j >>>= 0; what >>>= 0;
    if (j >= this.tiers() || what > 2 || (j === 0 && what !== 0)) return 0;
    const T = this.t(j), base = what === 0 ? T.src : T.view, stride = what === 0 ? 96 : 192, l = T.side;
    const cw = (p) => [0, 1, 2].map((k) => sq(this.cx(p + 16 * k)) + sq(this.cx(p + 48 + 16 * k)));
    const six = (p) => (((((this.f64(p) + this.f64(p + 8)) + this.f64(p + 16)) + this.f64(p + 24)) + this.f64(p + 32)) + this.f64(p + 40));
    const lit = [];
    for (let s = 0; s < T.vol; s++) { const p = base + stride * s; const c = cw(p); const w = what === 2 ? six(p + 144) : c[0] + (c[1] + c[2]); if (w > 1e-8) lit.push([w, s]); }
    this.si32(RDH + 16, lit.length);
    lit.sort((a, b) => (b[0] - a[0]) || (a[1] - b[1]));
    const n = Math.min(cap, lit.length), P = T.period, inv = 1 / this.t(0).side;
    const O = [0, 0, 0]; for (let i = 1; i <= j; i++) { const o = this.t(i).o; for (let a = 0; a < 3; a++) O[a] += 3 ** (i - 1) * o[a]; }
    for (let m = 0; m < n; m++) {
      const [w, s] = lit[m], p = base + stride * s;
      const X = [s % l, Math.floor(s / l) % l, Math.floor(s / (l * l))];
      const pos = X.map((x, a) => { let q = ((P * x + O[a]) + 0.5 * P) * inv - 0.5; if (q >= 0.5) q = q - 1; return q; });
      const c = cw(p), kept = c[0] + (c[1] + c[2]);
      const fine = what === 0 ? 0 : six(p + 96), lost = what === 0 ? 0 : six(p + 144);
      const rgba = what === 2 ? [0xf4, 0x3f, 0x5e, 0xff] : (c[0] >= c[1] && c[0] >= c[2]) ? [0x38, 0xbd, 0xf8, 0xff] : (c[1] >= c[2] ? [0xf5, 0x9e, 0x0b, 0xff] : [0x34, 0xd3, 0x99, 0xff]);
      const r = MARKS + 52 * m, fl = [pos[0], pos[1], pos[2], Math.sqrt(w) * scale, P * inv, 0, kept, fine, lost, 0];
      for (let k = 0; k < 10; k++) this.dv.setFloat32(r + 4 * k, Math.fround(fl[k]), true);
      for (let k = 0; k < 4; k++) this.dv.setUint8(r + 40 + k, rgba[k]);
      this.si32(r + 44, s + 1); this.dv.setUint8(r + 48, 7); this.dv.setUint8(r + 49, j); this.dv.setUint8(r + 50, n > 512 ? 2 : 0); this.dv.setUint8(r + 51, 0);
    }
    this.si32(16, n);
    return n;
  }
}
