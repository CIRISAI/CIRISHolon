// Scratch: the model of the phases capability as its brief states it (engine/kernel/briefs/PHASES.md, part 4), in the
// order of its operations, on the sheet's packed bytes. Every read uses + - * / and square roots only; lg() reads a
// number's bits. The referee and the hand-written kernel are written from the brief; this file is the brief's
// arithmetic run once in JavaScript, and it is what the flow's prototype runs on.
//   pack(json)              the sheet's bytes from the builder's JSON, with each element's four neighbours
//   new Phases(); boot(bytes)
//   vu(v, u, hint), ph(p, h, hint), c2(), tp(T, p), lens(p, mode), digest()
// OUT: 0 T, 1 p, 2 v, 3 s, 4 t, 5..7 the phases' shares by mass, 8..10 their volumes, 11..13 their energies.
export const G = 64, V0 = 2e-3, EPS1 = 1e-14, EPS2 = 1e-9, MARGIN = 1e-8, MAGIC = 'HSHEET05', NODE = 32, ELEM = 36;
export const NN_MAX = 65536, NE_MAX = 65536, LIST_MAX = 1048576;

// an element's sides: 0 a-b (t = 0), 1 b-c (s = 1), 2 c-d (t = 1), 3 d-a (s = 0); a three-node element's: a-b, b-c, c-a
export function neighbours(S) {
  const N = S.nodes, E = S.els, same = (i, j) => i === j || (N[i][0] === N[j][0] && N[i][1] === N[j][1]);
  const m = new Map(), key = (i, j) => (i < j ? i * 4194304 + j : j * 4194304 + i);
  const sides = (e) => { const n = E[e].n; return n[3] < 0 ? [[n[0], n[1]], [n[1], n[2]], [n[2], n[0]]] : [[n[0], n[1]], [n[1], n[2]], [n[2], n[3]], [n[3], n[0]]]; };
  for (let e = 0; e < E.length; e++) for (const [i, j] of sides(e)) { if (same(i, j)) continue; const k = key(i, j); if (!m.has(k)) m.set(k, []); m.get(k).push(e); }
  const nb = [];
  for (let e = 0; e < E.length; e++) { const r = [-1, -1, -1, -1]; sides(e).forEach(([i, j], q) => { if (same(i, j)) return; const l = m.get(key(i, j)); if (l.length > 2) throw new Error('an edge of more than two elements'); for (const o of l) if (o !== e) r[q] = o; }); nb.push(r); }
  return nb;
}
export function pack(S) {
  const nn = S.nodes.length, ne = S.els.length, buf = new ArrayBuffer(16 + NODE * nn + ELEM * ne), dv = new DataView(buf), nb = neighbours(S);
  for (let i = 0; i < 8; i++) dv.setUint8(i, MAGIC.charCodeAt(i));
  dv.setUint32(8, nn, true); dv.setUint32(12, ne, true);
  let o = 16; for (const n of S.nodes) for (let j = 0; j < 4; j++) { dv.setFloat64(o, n[j], true); o += 8; }
  S.els.forEach((e, q) => { for (let j = 0; j < 4; j++) dv.setInt32(o + 4 * j, e.n[j], true); dv.setUint8(o + 16, e.k); dv.setInt8(o + 17, e.a); dv.setInt8(o + 18, e.b); dv.setInt8(o + 19, e.c); for (let j = 0; j < 4; j++) dv.setInt32(o + 20 + 4 * j, nb[q][j], true); o += ELEM; });
  return new Uint8Array(buf);
}

const _f = new Float64Array(1), _u = new BigUint64Array(_f.buffer), _b = new Uint8Array(_f.buffer);
// the exponent of x and the share of its mantissa: a function of the bits of a number above 0
export function lg(x) { _f[0] = x; const b = _u[0]; return Number((b >> 52n) & 0x7ffn) - 1023 + Number(b & 0xfffffffffffffn) * 2.220446049250313e-16; }
// the bucket of a mapped coordinate: anything that is not above 0 goes to bucket 0
const cl = (x) => { const y = Math.floor(x * 64 * 0.999999); return !(y > 0) ? 0 : y > 63 ? 63 : y; };
// the least and the greatest of four, by comparisons taken in the order a, b, c, d
const min4 = (a, b, c, d) => { let m = a; if (b < m) m = b; if (c < m) m = c; if (d < m) m = d; return m; };
const max4 = (a, b, c, d) => { let m = a; if (b > m) m = b; if (c > m) m = c; if (d > m) m = d; return m; };
const fin = (x) => x - x === 0;

export class Phases {
  constructor() {
    this.booted = 0; this.last = -1; this.refusals = 0; this.why = 0; this.nn = 0; this.ne = 0; this.eps = EPS1;
    this.OUT = new Float64Array(14); this.S_ = 0; this.T_ = 0; this.W1 = 0; this.W2 = 0; this.tph = 0;
    this.nHint = 0; this.nNb = 0; this.nSearch = 0; this.nPass2 = 0; this.nMiss = 0; this.nTests = 0;
  }
  refuse(code) { this.refusals++; this.why = code; return -2; }
  // Boot: the sheet's bytes are checked, then the shapes, the bounds, each element's enthalpies and the two grids are made.
  boot(bytes) {
    if (this.booted) return this.refuse(9);
    const len = bytes.length, dv = new DataView(bytes.buffer, bytes.byteOffset, len);
    if (len < 16) return this.refuse(3);
    for (let i = 0; i < 8; i++) if (dv.getUint8(i) !== MAGIC.charCodeAt(i)) return this.refuse(3);
    const nn = dv.getUint32(8, true), ne = dv.getUint32(12, true);
    if (nn < 3 || nn > NN_MAX || ne < 1 || ne > NE_MAX || len !== 16 + NODE * nn + ELEM * ne) return this.refuse(3);
    const NV = new Float64Array(nn), NU = new Float64Array(nn), NT = new Float64Array(nn), NP = new Float64Array(nn);
    let o = 16;
    for (let i = 0; i < nn; i++) {
      const v = NV[i] = dv.getFloat64(o, true), u = NU[i] = dv.getFloat64(o + 8, true), T = NT[i] = dv.getFloat64(o + 16, true), p = NP[i] = dv.getFloat64(o + 24, true); o += NODE;
      if (!(fin(v) && fin(u) && fin(T) && fin(p) && v > 0 && T > 0 && p > 0)) return this.refuse(4);
    }
    const EN = new Int32Array(4 * ne), EK = new Uint8Array(ne), EA = new Int8Array(ne), EB = new Int8Array(ne), EC = new Int8Array(ne), NB = new Int32Array(4 * ne), SH = new Uint8Array(ne);
    const at = (i, j) => NV[i] === NV[j] && NU[i] === NU[j], ph8 = (x) => x >= 0 && x <= 7;
    for (let e = 0; e < ne; e++) {
      for (let j = 0; j < 4; j++) { EN[4 * e + j] = dv.getInt32(o + 4 * j, true); NB[4 * e + j] = dv.getInt32(o + 20 + 4 * j, true); }
      const k = EK[e] = dv.getUint8(o + 16), A = EA[e] = dv.getInt8(o + 17), B = EB[e] = dv.getInt8(o + 18), C = EC[e] = dv.getInt8(o + 19); o += ELEM;
      const a = EN[4 * e], b = EN[4 * e + 1], c = EN[4 * e + 2], d = EN[4 * e + 3];
      if (k > 2) return this.refuse(5);
      if (!(a >= 0 && a < nn && b >= 0 && b < nn && c >= 0 && c < nn)) return this.refuse(5);
      if (k === 2 ? d !== -1 : !(d >= 0 && d < nn)) return this.refuse(5);
      if (!ph8(A)) return this.refuse(5);
      if (k === 0 && !(B === -1 && C === -1)) return this.refuse(5);
      if (k === 1 && !(ph8(B) && B !== A && C === -1)) return this.refuse(5);
      if (k === 2 && !(ph8(B) && ph8(C) && A !== B && A !== C && B !== C)) return this.refuse(5);
      for (let j = 0; j < 4; j++) { const q = NB[4 * e + j]; if (!(q >= -1 && q < ne)) return this.refuse(5); }
      // the shape: 0 four corners; 1 corners a and d at one place (a, b, c); 2 corners b and c at one place (a, b, d); 3 three nodes
      if (k === 2) { if (at(a, b) || at(b, c) || at(a, c)) return this.refuse(6); SH[e] = 3; continue; }
      const ad = at(a, d), bc = at(b, c);
      if (at(a, b) || at(c, d) || at(a, c) || at(b, d) || (ad && bc)) return this.refuse(6);
      SH[e] = ad ? 1 : bc ? 2 : 0;
    }
    // the bounds: over the nodes in the order of their index
    let vmin = NV[0], vmax = NV[0], umin = NU[0], umax = NU[0], pmin = NP[0], pmax = NP[0];
    for (let i = 1; i < nn; i++) { if (NV[i] < vmin) vmin = NV[i]; if (NV[i] > vmax) vmax = NV[i]; if (NU[i] < umin) umin = NU[i]; if (NU[i] > umax) umax = NU[i]; if (NP[i] < pmin) pmin = NP[i]; if (NP[i] > pmax) pmax = NP[i]; }
    if (!(vmin < V0 && V0 < vmax && umin < umax && pmin < pmax)) return this.refuse(7);
    // each element's enthalpies: its nodes' u + p v at the lowest and at the highest of its own nodes' pressures
    const HLO = new Float64Array(ne), HHI = new Float64Array(ne); let hmin = 0, hmax = 0;
    for (let e = 0; e < ne; e++) {
      const k = EN[4 * e + 3] < 0 ? 3 : 4; let pl = NP[EN[4 * e]], ph = pl;
      for (let j = 1; j < k; j++) { const p = NP[EN[4 * e + j]]; if (p < pl) pl = p; if (p > ph) ph = p; }
      let lo = 0, hi = 0;
      for (let j = 0; j < k; j++) { const n = EN[4 * e + j], h1 = NU[n] + pl * NV[n], h2 = NU[n] + ph * NV[n]; const a = h1 < h2 ? h1 : h2, b = h1 < h2 ? h2 : h1;
        if (j === 0) { lo = a; hi = b; } else { if (a < lo) lo = a; if (b > hi) hi = b; } }
      HLO[e] = lo; HHI[e] = hi; if (e === 0) { hmin = lo; hmax = hi; } else { if (lo < hmin) hmin = lo; if (hi > hmax) hmax = hi; }
    }
    if (!(hmin < hmax)) return this.refuse(7);
    Object.assign(this, { nn, ne, NV, NU, NT, NP, EN, EK, EA, EB, EC, NB, SH, HLO, HHI, vmin, vmax, umin, umax, pmin, pmax, hmin, hmax });
    this.lv0 = lg(V0); this.lvd = lg(vmax) - this.lv0; this.lp0 = lg(pmin); this.lpd = lg(pmax) - this.lp0; this.ud = umax - umin; this.vd = V0 - vmin; this.hd = hmax - hmin;
    // The two grids. An element's box in a grid's two raw coordinates ((v, u), or (p, h) with HLO and HHI) is grown by
    // MARGIN of its own width on each side, so that every point its test can accept falls in a bucket that lists it.
    // An element is listed in every bucket its grown box touches, in the order of its index.
    const box = (e, grid) => {
      const k = EN[4 * e + 3] < 0 ? 3 : 4; let ax = 0, bx = 0, ay = 0, by = 0;
      for (let j = 0; j < k; j++) { const n = EN[4 * e + j]; const x = grid === 0 ? NV[n] : NP[n]; if (j === 0) { ax = x; bx = x; } else { if (x < ax) ax = x; if (x > bx) bx = x; }
        if (grid === 0) { const y = NU[n]; if (j === 0) { ay = y; by = y; } else { if (y < ay) ay = y; if (y > by) by = y; } } }
      if (grid === 1) { ay = HLO[e]; by = HHI[e]; }
      const mx = MARGIN * (bx - ax), my = MARGIN * (by - ay); ax -= mx; bx += mx; ay -= my; by += my;
      return grid === 0 ? [cl(this.xv(ax)), cl(this.xv(bx)), cl(this.yu(ay)), cl(this.yu(by))] : [cl(this.xp(ax)), cl(this.xp(bx)), cl(this.yh(ay)), cl(this.yh(by))];
    };
    const start = [new Int32Array(G * G + 1), new Int32Array(G * G + 1)], list = [null, null];
    for (let grid = 0; grid < 2; grid++) {
      const cnt = new Int32Array(G * G);
      for (let e = 0; e < ne; e++) { if (grid === 1 && SH[e] === 3) continue; const [i0, i1, j0, j1] = box(e, grid); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) cnt[j * G + i]++; }
      const st = start[grid]; let tot = 0; for (let b = 0; b < G * G; b++) { st[b] = tot; tot += cnt[b]; } st[G * G] = tot;
      if (tot > LIST_MAX) { this.nn = 0; this.ne = 0; for (const k of ['vmin', 'vmax', 'umin', 'umax', 'pmin', 'pmax', 'hmin', 'hmax', 'lv0', 'lvd', 'lp0', 'lpd', 'ud', 'vd', 'hd']) this[k] = 0; return this.refuse(8); }
      const fl = list[grid] = new Int32Array(tot), at2 = new Int32Array(G * G);
      for (let e = 0; e < ne; e++) { if (grid === 1 && SH[e] === 3) continue; const [i0, i1, j0, j1] = box(e, grid); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const b = j * G + i; fl[st[b] + at2[b]++] = e; } }
    }
    this.start = start; this.list = list; this.bytes = bytes.slice();
    this.booted = 1; this.last = -1; this.eps = EPS1; this.OUT.fill(0);
    return ne;
  }
  xv(v) { return v < V0 ? 0.5 * (v - this.vmin) / this.vd : 0.5 + 0.5 * (lg(v) - this.lv0) / this.lvd; }
  xp(p) { return p > 0 ? (lg(p) - this.lp0) / this.lpd : 0; }
  yu(u) { return (u - this.umin) / this.ud; }
  yh(h) { return (h - this.hmin) / this.hd; }

  // Four corners. The inverse of (s, t) -> (x, y), corners a (0,0), b (1,0), c (1,1), d (0,1); leaves S_ and T_.
  inv(xa, xb, xc, xd, ya, yb, yc, yd, x, y) {
    const EPS = this.eps;
    const xlo = min4(xa, xb, xc, xd), xhi = max4(xa, xb, xc, xd), ylo = min4(ya, yb, yc, yd), yhi = max4(ya, yb, yc, yd);
    const dx = xhi - xlo, dy = yhi - ylo;
    if (!(x >= xlo - EPS * dx && x <= xhi + EPS * dx && y >= ylo - EPS * dy && y <= yhi + EPS * dy)) return false;
    if (!(dx > 0 && dy > 0)) return false;
    const rx = 1 / dx, ry = 1 / dy;
    const ex = (xb - xa) * rx, ey = (yb - ya) * ry, fx = (xd - xa) * rx, fy = (yd - ya) * ry;
    const gx = (xa - xb + xc - xd) * rx, gy = (ya - yb + yc - yd) * ry, hx = (x - xa) * rx, hy = (y - ya) * ry;
    const k2 = gx * fy - gy * fx, k1 = ex * fy - ey * fx + hx * gy - hy * gx, k0 = hx * ey - hy * ex;
    let w = k1 * k1 - 4 * k0 * k2; if (!(w >= 0)) return false;
    w = Math.sqrt(w);
    const q = -0.5 * (k1 + (k1 < 0 ? -w : w));
    for (let r = 0; r < 2; r++) {
      const t = r === 0 ? k0 / q : q / k2;
      const qx = ex + gx * t, qy = ey + gy * t;
      const s = Math.abs(qx) > Math.abs(qy) ? (hx - fx * t) / qx : (hy - fy * t) / qy;
      if (s >= -EPS && s <= 1 + EPS && t >= -EPS && t <= 1 + EPS) { this.S_ = s < 0 ? 0 : s > 1 ? 1 : s; this.T_ = t < 0 ? 0 : t > 1 ? 1 : t; return true; }
    }
    return false;
  }
  // Three corners 0, 1, 2. Leaves W1 and W2, the weights of corners 1 and 2, each brought into 0..1.
  tri(x0, y0, x1, y1, x2, y2, x, y) {
    const EPS = this.eps, bx = x1 - x0, by = y1 - y0, cx = x2 - x0, cy = y2 - y0, px = x - x0, py = y - y0;
    const det = bx * cy - by * cx; if (det === 0) return false;
    const rd = 1 / det, w1 = (px * cy - py * cx) * rd, w2 = (bx * py - by * px) * rd, w0 = 1 - w1 - w2;
    if (!(w0 >= -EPS && w1 >= -EPS && w2 >= -EPS)) return false;
    this.W1 = w1 < 0 ? 0 : w1 > 1 ? 1 : w1; this.W2 = w2 < 0 ? 0 : w2 > 1 ? 1 : w2; return true;
  }
  // (s, t) of a four-node element whose corners a and d (shape 1) or b and c (shape 2) are one place, from W1 and W2
  st(shape) {
    const w1 = this.W1, w2 = this.W2;
    if (shape === 1) { const r = w1 + w2; this.S_ = r > 1 ? 1 : r; this.T_ = r > 0 ? w2 / r : 0; }
    else { this.S_ = w1; const r = 1 - w1; const t = r > 0 ? w2 / r : 0; this.T_ = t > 1 ? 1 : t; }
  }
  // the state of a four-node element at (s, t): all fourteen slots
  fill(e, s, t) {
    const { EN, EK, EA, NV, NU, NT, NP, OUT } = this, a = EN[4 * e], b = EN[4 * e + 1], c = EN[4 * e + 2], d = EN[4 * e + 3];
    const w0 = (1 - s) * (1 - t), w1 = s * (1 - t), w2 = s * t, w3 = (1 - s) * t;
    const v = w0 * NV[a] + w1 * NV[b] + w2 * NV[c] + w3 * NV[d];
    OUT[0] = w0 * NT[a] + w1 * NT[b] + w2 * NT[c] + w3 * NT[d]; OUT[2] = v; OUT[3] = s; OUT[4] = t;
    if (EK[e] === 0) {
      if (EA[e] === 0) OUT[1] = (w0 * NP[a] * NV[a] + w1 * NP[b] * NV[b] + w2 * NP[c] * NV[c] + w3 * NP[d] * NV[d]) / v;
      else OUT[1] = w0 * NP[a] + w1 * NP[b] + w2 * NP[c] + w3 * NP[d];
      OUT[5] = 1; OUT[6] = 0; OUT[7] = 0; OUT[8] = v; OUT[9] = 0; OUT[10] = 0; OUT[11] = w0 * NU[a] + w1 * NU[b] + w2 * NU[c] + w3 * NU[d]; OUT[12] = 0; OUT[13] = 0;
    } else {
      OUT[5] = 1 - t; OUT[6] = t; OUT[7] = 0;
      OUT[8] = (1 - s) * NV[a] + s * NV[b]; OUT[9] = (1 - s) * NV[d] + s * NV[c]; OUT[10] = 0;
      if (EA[e] === 0) OUT[1] = ((1 - s) * NP[a] * NV[a] + s * NP[b] * NV[b]) / OUT[8];
      else OUT[1] = (1 - s) * NP[a] + s * NP[b];
      OUT[11] = (1 - s) * NU[a] + s * NU[b]; OUT[12] = (1 - s) * NU[d] + s * NU[c]; OUT[13] = 0;
    }
  }
  inVU(e, v, u) {
    const { EN, SH, NV, NU, NT, NP, OUT } = this, a = EN[4 * e], b = EN[4 * e + 1], c = EN[4 * e + 2], d = EN[4 * e + 3], sh = SH[e]; this.nTests++;
    if (sh === 3) {
      if (!this.tri(NV[a], NU[a], NV[b], NU[b], NV[c], NU[c], v, u)) return false;
      let w0 = 1 - this.W1 - this.W2; if (w0 < 0) w0 = 0;
      OUT[0] = NT[a]; OUT[1] = NP[a]; OUT[2] = v; OUT[3] = 0; OUT[4] = 0; OUT[5] = w0; OUT[6] = this.W1; OUT[7] = this.W2; OUT[8] = NV[a]; OUT[9] = NV[b]; OUT[10] = NV[c]; OUT[11] = NU[a]; OUT[12] = NU[b]; OUT[13] = NU[c];
      return true;
    }
    if (sh === 0) { if (!this.inv(NV[a], NV[b], NV[c], NV[d], NU[a], NU[b], NU[c], NU[d], v, u)) return false; }
    else { const z = sh === 1 ? c : d; if (!this.tri(NV[a], NU[a], NV[b], NU[b], NV[z], NU[z], v, u)) return false; this.st(sh); }
    this.fill(e, this.S_, this.T_); return true;
  }
  inPH(e, p, h) {
    const { EN, EK, EA, SH, NV, NU, NP, OUT } = this, EPS = this.eps, a = EN[4 * e], b = EN[4 * e + 1], c = EN[4 * e + 2], d = EN[4 * e + 3], sh = SH[e]; this.nTests++;
    if (sh === 3) return false;
    const ha = NU[a] + p * NV[a], hb = NU[b] + p * NV[b], hc = NU[c] + p * NV[c], hd = NU[d] + p * NV[d];
    if (EK[e] === 1) {
      const pa = NP[a], pb = NP[b]; if (pa === pb) return false;
      const vap = EA[e] === 0; let s;
      if (vap) { const x = NV[a] * (p - pa), y = NV[b] * (pb - p); if (x + y === 0) return false; s = x / (x + y); } else s = (p - pa) / (pb - pa);
      if (!(s >= -EPS && s <= 1 + EPS)) return false;
      const sc = s < 0 ? 0 : s > 1 ? 1 : s;
      const hA = (1 - sc) * ha + sc * hb, hB = (1 - sc) * hd + sc * hc; if (hA === hB) return false;
      const t = (h - hA) / (hB - hA);
      if (!(t >= -EPS)) return false;
      if (t > 1 + EPS) {
        // the seam: beyond the dense side of a vapour lens, where the lens's pressure and the dense phase's part by a step
        if (!vap || hc === hd) return false;
        const q = (h - hd) / (hc - hd); if (!(q >= -EPS && q <= 1 + EPS)) return false;
        const qc = q < 0 ? 0 : q > 1 ? 1 : q;
        const pl = ((1 - qc) * pa * NV[a] + qc * pb * NV[b]) / ((1 - qc) * NV[a] + qc * NV[b]), pu = (1 - qc) * NP[d] + qc * NP[c];
        if (!(p >= pl * (1 - 1e-12) && p <= pu * (1 + 1e-12))) return false;
        this.fill(e, qc, 1); OUT[1] = p; return true;
      }
      this.fill(e, sc, t > 1 ? 1 : t < 0 ? 0 : t); return true;
    }
    const vap = EA[e] === 0;
    const xa = vap ? NV[a] * (p - NP[a]) : NP[a], xb = vap ? NV[b] * (p - NP[b]) : NP[b], xc = vap ? NV[c] * (p - NP[c]) : NP[c], xd = vap ? NV[d] * (p - NP[d]) : NP[d], x = vap ? 0 : p;
    if (sh === 0) { if (!this.inv(xa, xb, xc, xd, ha, hb, hc, hd, x, h)) return false; }
    else { if (!(sh === 1 ? this.tri(xa, ha, xb, hb, xc, hc, x, h) : this.tri(xa, ha, xb, hb, xd, hd, x, h))) return false; this.st(sh); }
    this.fill(e, this.S_, this.T_); return true;
  }
  // off the sheet: an answer
  miss() { this.OUT.fill(0); this.last = -1; this.nMiss++; return -1; }
  find(grid, b, x, y) {
    const st = this.start[grid], fl = this.list[grid]; this.nSearch++;
    for (let pass = 0; pass < 2; pass++) {
      this.eps = pass === 0 ? EPS1 : EPS2;
      for (let q = st[b]; q < st[b + 1]; q++) { const e = fl[q]; if (grid === 0 ? this.inVU(e, x, y) : this.inPH(e, x, y)) { this.eps = EPS1; if (pass === 1) this.nPass2++; this.last = e; return e; } }
    }
    this.eps = EPS1; return this.miss();
  }
  // the hint, then the hint's neighbours in the order of its sides
  near(grid, hint, x, y) {
    if (!(hint >= 0 && hint < this.ne)) return -1;
    if (grid === 0 ? this.inVU(hint, x, y) : this.inPH(hint, x, y)) { this.nHint++; this.last = hint; return hint; }
    for (let i = 0; i < 4; i++) { const n = this.NB[4 * hint + i]; if (n >= 0 && (grid === 0 ? this.inVU(n, x, y) : this.inPH(n, x, y))) { this.nNb++; this.last = n; return n; } }
    return -1;
  }
  vu_(v, u, hint) {
    const n = this.near(0, hint, v, u); if (n >= 0) return n;
    if (!(v >= this.vmin && v <= this.vmax && u >= this.umin && u <= this.umax)) return this.miss();
    return this.find(0, cl(this.yu(u)) * G + cl(this.xv(v)), v, u);
  }
  ph_(p, h, hint) {
    const n = this.near(1, hint, p, h); if (n >= 0) return n;
    if (!(p >= this.pmin && p <= this.pmax && h >= this.hmin && h <= this.hmax)) return this.miss();
    return this.find(1, cl(this.yh(h)) * G + cl(this.xp(p)), p, h);
  }
  vu(v, u, hint) { if (!this.booted) return this.refuse(1); if (!(fin(v) && fin(u))) return this.refuse(2); return this.vu_(v, u, hint); }
  ph(p, h, hint) { if (!this.booted) return this.refuse(1); if (!(fin(p) && fin(h))) return this.refuse(2); return this.ph_(p, h, hint); }
  // the square of the sound speed of the state last read; 0 where the element's own slopes give less, and in a triple
  c2() {
    if (!this.booted) { this.refuse(1); return 0; }
    const e = this.last; if (e < 0) return 0;
    const { EN, EK, EA, SH, NV, NU, NP, OUT } = this, a = EN[4 * e], b = EN[4 * e + 1], c = EN[4 * e + 2], d = EN[4 * e + 3], sh = SH[e];
    if (sh === 3) return 0;
    const s = OUT[3], t = OUT[4], v = OUT[2], p = OUT[1]; let pv, pu;
    if (EK[e] === 0 && sh !== 0) {
      // three corners: the slopes of a plane through them (of p, or of p v for steam)
      const z = sh === 1 ? c : d, vap = EA[e] === 0;
      const bv = NV[b] - NV[a], bu = NU[b] - NU[a], cv = NV[z] - NV[a], cu = NU[z] - NU[a], det = bv * cu - bu * cv; if (det === 0) return 0;
      const fa = vap ? NP[a] * NV[a] : NP[a], fb = (vap ? NP[b] * NV[b] : NP[b]) - fa, fc = (vap ? NP[z] * NV[z] : NP[z]) - fa;
      const rd = 1 / det, fv = (fb * cu - fc * bu) * rd, fu = (bv * fc - cv * fb) * rd;
      if (vap) { pv = (fv - p) / v; pu = fu / v; } else { pv = fv; pu = fu; }
    } else {
      const vs = (1 - t) * (NV[b] - NV[a]) + t * (NV[c] - NV[d]), vt = (1 - s) * (NV[d] - NV[a]) + s * (NV[c] - NV[b]);
      const us = (1 - t) * (NU[b] - NU[a]) + t * (NU[c] - NU[d]), ut = (1 - s) * (NU[d] - NU[a]) + s * (NU[c] - NU[b]);
      let ps, pt;
      if (EK[e] === 1) { pt = 0; if (EA[e] === 0) ps = ((NP[b] * NV[b] - NP[a] * NV[a]) - p * (NV[b] - NV[a])) / OUT[8]; else ps = NP[b] - NP[a]; }
      else if (EA[e] === 0) { const na = NP[a] * NV[a], nb = NP[b] * NV[b], nc = NP[c] * NV[c], nd = NP[d] * NV[d]; ps = ((1 - t) * (nb - na) + t * (nc - nd) - p * vs) / v; pt = ((1 - s) * (nd - na) + s * (nc - nb) - p * vt) / v; }
      else { ps = (1 - t) * (NP[b] - NP[a]) + t * (NP[c] - NP[d]); pt = (1 - s) * (NP[d] - NP[a]) + s * (NP[c] - NP[b]); }
      const det = vs * ut - vt * us; if (det === 0) return 0;
      const rd = 1 / det; pv = (ps * ut - pt * us) * rd; pu = (pt * vs - ps * vt) * rd;
    }
    const r = v * v * (p * pu - pv);
    return r > 0 ? r : 0;
  }
  // The state at a temperature and a pressure: the coldest state on the isobar that is as warm as T. Up the isobar in
  // 256 steps to the first state as warm, then 80 halvings. Leaves tph, the state's enthalpy.
  tp(T, p) {
    if (!this.booted) return this.refuse(1); if (!(fin(T) && fin(p))) return this.refuse(2);
    const { hmin, hd, OUT } = this; let lo = 0, hi = 0, m0 = 0, hasLo = false, hasHi = false, hasM = false;
    for (let i = 0; i <= 256; i++) { const h = hmin + hd * i / 256; if (this.ph_(p, h, -1) < 0) { if (!hasLo) { m0 = h; hasM = true; } continue; } if (OUT[0] < T) { lo = h; hasLo = true; } else { hi = h; hasHi = true; break; } }
    if (!hasHi) return this.miss();
    if (!hasLo) {
      // the first state met is already as warm: the sheet's cold edge on this isobar is found by 60 halvings
      if (!hasM) return this.miss();
      let a = m0, b = hi; for (let i = 0; i < 60; i++) { const m = 0.5 * (a + b); if (this.ph_(p, m, -1) < 0) a = m; else b = m; }
      if (this.ph_(p, b, -1) < 0 || OUT[0] > T) return this.miss();
      lo = b;
    }
    let e = -1;
    for (let i = 0; i < 80; i++) { const m = 0.5 * (lo + hi); const q = this.ph_(p, m, e); if (q < 0) return this.miss(); e = q; if (OUT[0] < T) lo = m; else hi = m; }
    const h = 0.5 * (lo + hi), q = this.ph_(p, h, e); if (q < 0) return this.miss();
    this.tph = h; return q;
  }
  // The lens that crosses the pressure p, by the lowest index. mode 0: vapour with a dense phase; mode 1: the liquid
  // with an ice. OUT is the lens's state on its side a (t = 0); slots 9 and 12 hold the other phase's volume and energy.
  lens(p, mode) {
    if (!this.booted) return this.refuse(1); if (!(fin(p) && (mode === 0 || mode === 1))) return this.refuse(2);
    const { ne, EN, EK, EA, EB, NV, NP } = this;
    for (let e = 0; e < ne; e++) {
      if (EK[e] !== 1) continue; const A = EA[e], B = EB[e];
      if (mode === 0 ? A !== 0 : !((A === 1 && B >= 2) || (B === 1 && A >= 2))) continue;
      const a = EN[4 * e], b = EN[4 * e + 1], pa = NP[a], pb = NP[b]; if (pa === pb) continue;
      let s;
      if (A === 0) { const x = NV[a] * (p - pa), y = NV[b] * (pb - p); if (x + y === 0) continue; s = x / (x + y); } else s = (p - pa) / (pb - pa);
      if (!(s >= -EPS1 && s <= 1 + EPS1)) continue;
      this.fill(e, s < 0 ? 0 : s > 1 ? 1 : s, 0); this.last = e; return e;
    }
    return this.miss();
  }
  // the words the records compare: the kernel's words of B2, in their order
  words() { return { ph5: this.booted, plast: this.booted ? this.last : -1, prefusals: this.refusals, pwhy: this.why, nn: this.nn, ne: this.ne, tph: this.tph,
    bounds: this.booted ? [this.vmin, this.vmax, this.umin, this.umax, this.pmin, this.pmax, this.hmin, this.hmax] : [0, 0, 0, 0, 0, 0, 0, 0],
    out: Array.from(this.OUT), counts: [this.nHint, this.nNb, this.nSearch, this.nPass2, this.nMiss] }; }
  // the element last answered: its kind (-1 after a miss), and the phase of slot i (-1 where the slot holds none)
  kind() { return this.booted && this.last >= 0 ? this.EK[this.last] : -1; }
  phase(i) { if (!this.booted || this.last < 0) return -1; return i === 0 ? this.EA[this.last] : i === 1 ? this.EB[this.last] : i === 2 ? this.EC[this.last] : -1; }
  // FNV-1a 64 over the sheet's bytes, the shapes, HLO, HHI, and the words nn, ne, the eight bounds, lv0, lvd, lp0, lpd, ud, vd, hd
  digest() {
    if (!this.booted) { this.refuse(1); return 0n; }
    let h = 0xcbf29ce484222325n; const P = 0x100000001b3n, M64 = 0xffffffffffffffffn;
    const byte = (x) => { h = ((h ^ BigInt(x)) * P) & M64; }, f64 = (x) => { _f[0] = x; for (let i = 0; i < 8; i++) byte(_b[i]); }, i32 = (x) => { for (let i = 0; i < 4; i++) byte((x >>> (8 * i)) & 255); };
    for (const x of this.bytes) byte(x); for (const x of this.SH) byte(x); for (const x of this.HLO) f64(x); for (const x of this.HHI) f64(x);
    i32(this.nn); i32(this.ne);
    for (const x of [this.vmin, this.vmax, this.umin, this.umax, this.pmin, this.pmax, this.hmin, this.hmax, this.lv0, this.lvd, this.lp0, this.lpd, this.ud, this.vd, this.hd]) f64(x);
    return BigInt.asIntN(64, h);
  }
}

// The referee's way to the same answer: no buckets. After the hint and its neighbours, every element in the order of its
// index at the first width, then every element at the second.
export function exhaustive(M, grid, x, y, hint) {
  const n = M.near(grid, hint, x, y); if (n >= 0) return n;
  if (grid === 0 ? !(x >= M.vmin && x <= M.vmax && y >= M.umin && y <= M.umax) : !(x >= M.pmin && x <= M.pmax && y >= M.hmin && y <= M.hmax)) return M.miss();
  for (let pass = 0; pass < 2; pass++) {
    M.eps = pass === 0 ? EPS1 : EPS2;
    for (let e = 0; e < M.ne; e++) if (grid === 0 ? M.inVU(e, x, y) : M.inPH(e, x, y)) { M.eps = EPS1; M.last = e; return e; }
  }
  M.eps = EPS1; return M.miss();
}

// the prototype reader's face (px/sheet2.mjs), so the flow's prototype runs on this model unchanged
export function makeSheet(S) {
  const M = new Phases(); if (M.boot(pack(S)) < 0) throw new Error('the sheet is refused: code ' + M.why); const { OUT } = M;
  const stateTP = (T, p) => { const q = M.tp(T, p); return q < 0 ? null : { v: OUT[2], u: M.tph - p * OUT[2], T: OUT[0], e: q, h: M.tph }; };
  return { S, M, ne: M.ne, nn: M.nn, NV: M.NV, NU: M.NU, NT: M.NT, NP: M.NP, EN: M.EN, EK: M.EK, EA: M.EA, EB: M.EB, EC: M.EC, OUT,
    readVU: (v, u, h) => M.vu(v, u, h), readPH: (p, h, hint) => M.ph(p, h, hint), readPU: () => { throw new Error('the read by (p, u) is not built'); },
    stateTP, c2: (e) => { if (e !== M.last) throw new Error('the sound speed of an element that is not the last read'); return M.c2(); },
    inVU: (e, v, u) => M.inVU(e, v, u), inPH: (e, p, h) => M.inPH(e, p, h),
    bounds: { vmin: M.vmin, vmax: M.vmax, umin: M.umin, umax: M.umax, pmin: M.pmin, pmax: M.pmax, hmin: M.hmin, hmax: M.hmax } };
}
