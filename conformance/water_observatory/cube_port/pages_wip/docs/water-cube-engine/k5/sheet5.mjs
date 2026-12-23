// Scratch: reads "the sheet" v2 (sheet2.json).
//   readVU(v, u, hint)  the state of water that fills volume v (m^3/kg) with energy u (J/kg)
//   readPU(p, u, hint)  the state of water held at pressure p (Pa) with energy u
//   readPH(p, h, hint)  the state of water held at pressure p with enthalpy h = u + p v. At one pressure the enthalpy
//                       rises with the temperature through every change of phase, so this read has one answer
//                       everywhere; the read by energy folds where a change of phase lowers the energy (ice VI to VII).
// Both return an element index or -1 and fill OUT:
//   OUT[0] T, OUT[1] p, OUT[2] v, OUT[3] s, OUT[4] t, OUT[5..7] mass fractions of the element's phases a, b, c,
//   OUT[8..10] specific volumes of those phases, OUT[11..13] their specific energies.
// Only + - * / and sqrt are used, so a kernel and a referee agree to the bit.
import fs from 'node:fs';

// lg: a straight-line stand-in for the logarithm to base 2, read from the number's own bits: the exponent plus the
// fraction of the mantissa. It rises with x and takes no library function.
const _f = new Float64Array(1), _u = new BigUint64Array(_f.buffer);
export function lg(x) { _f[0] = x; const b = _u[0]; return Number((b >> 52n) & 0x7ffn) - 1023 + Number(b & 0xfffffffffffffn) / 4503599627370496; }

export function makeSheet(S, G = 512) {
  const nn = S.nodes.length, ne = S.els.length;
  const NV = new Float64Array(nn), NU = new Float64Array(nn), NT = new Float64Array(nn), NP = new Float64Array(nn);
  S.nodes.forEach((n, i) => { NV[i] = n[0]; NU[i] = n[1]; NT[i] = n[2]; NP[i] = n[3]; });
  const EN = new Int32Array(ne * 4), EK = new Uint8Array(ne), EA = new Int8Array(ne), EB = new Int8Array(ne), EC = new Int8Array(ne);
  S.els.forEach((e, i) => { for (let j = 0; j < 4; j++) EN[4 * i + j] = e.n[j]; EK[i] = e.k; EA[i] = e.a; EB[i] = e.b; EC[i] = e.c; });
  const OUT = new Float64Array(14);

  // ---- buckets ---------------------------------------------------------------------------------------------
  let vmin = Infinity, vmax = 0, umin = Infinity, umax = -Infinity, pmin = Infinity, pmax = 0;
  for (let i = 0; i < nn; i++) { vmin = Math.min(vmin, NV[i]); vmax = Math.max(vmax, NV[i]); umin = Math.min(umin, NU[i]); umax = Math.max(umax, NU[i]); pmin = Math.min(pmin, NP[i]); pmax = Math.max(pmax, NP[i]); }
  const V0 = 2e-3, LV = lg(vmax) - lg(V0), LP = lg(pmax) - lg(pmin), LV0 = lg(V0), LP0 = lg(pmin);
  const xv = (v) => v < V0 ? 0.5 * (v - vmin) / (V0 - vmin) : 0.5 + 0.5 * (lg(v) - LV0) / LV;   // 0..1
  const xp = (p) => (lg(p) - LP0) / LP;
  const yu = (u) => (u - umin) / (umax - umin);
  const clampI = (x) => Math.max(0, Math.min(G - 1, Math.floor(x * G * 0.999999)));
  function buckets(xOf) {
    const lists = Array.from({ length: G * G }, () => []);
    for (let e = 0; e < ne; e++) {
      let ax = Infinity, bx = -Infinity, ay = Infinity, by = -Infinity;
      for (let j = 0; j < 4; j++) { const n = EN[4 * e + j]; if (n < 0) continue; const x = xOf(n), y = yu(NU[n]); ax = Math.min(ax, x); bx = Math.max(bx, x); ay = Math.min(ay, y); by = Math.max(by, y); }
      const i0 = clampI(ax), i1 = clampI(bx), j0 = clampI(ay), j1 = clampI(by);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) lists[j * G + i].push(e);
    }
    const start = new Int32Array(G * G + 1); let tot = 0;
    for (let b = 0; b < G * G; b++) { start[b] = tot; tot += lists[b].length; } start[G * G] = tot;
    const flat = new Int32Array(tot); for (let b = 0, k = 0; b < G * G; b++) for (const e of lists[b]) flat[k++] = e;
    return { start, flat };
  }
  const BV = buckets((n) => xv(NV[n])), BP = buckets((n) => xp(NP[n]));
  // buckets for the read by (p, h): an element's enthalpies at a pressure lie between its nodes' u + p v at the ends of
  // its own pressure range
  let hmin = Infinity, hmax = -Infinity; const HLO = new Float64Array(ne), HHI = new Float64Array(ne);
  for (let e = 0; e < ne; e++) {
    let pl = Infinity, ph = 0; for (let j = 0; j < 4; j++) { const n = EN[4 * e + j]; if (n < 0) continue; pl = Math.min(pl, NP[n]); ph = Math.max(ph, NP[n]); }
    let lo = Infinity, hi = -Infinity; for (let j = 0; j < 4; j++) { const n = EN[4 * e + j]; if (n < 0) continue; const h1 = NU[n] + pl * NV[n], h2 = NU[n] + ph * NV[n]; lo = Math.min(lo, h1, h2); hi = Math.max(hi, h1, h2); }
    HLO[e] = lo; HHI[e] = hi; hmin = Math.min(hmin, lo); hmax = Math.max(hmax, hi);
  }
  const yh = (h) => (h - hmin) / (hmax - hmin);
  const BH = (() => {
    const lists = Array.from({ length: G * G }, () => []);
    for (let e = 0; e < ne; e++) {
      let ax = Infinity, bx = -Infinity; for (let j = 0; j < 4; j++) { const n = EN[4 * e + j]; if (n < 0) continue; const x = xp(NP[n]); ax = Math.min(ax, x); bx = Math.max(bx, x); }
      const i0 = clampI(ax), i1 = clampI(bx), j0 = clampI(yh(HLO[e])), j1 = clampI(yh(HHI[e]));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) lists[j * G + i].push(e);
    }
    const start = new Int32Array(G * G + 1); let tot = 0;
    for (let b = 0; b < G * G; b++) { start[b] = tot; tot += lists[b].length; } start[G * G] = tot;
    const flat = new Int32Array(tot); for (let b = 0, k = 0; b < G * G; b++) for (const e of lists[b]) flat[k++] = e;
    return { start, flat };
  })();

  // ---- the inverse of a bilinear map: (x, y) -> (s, t) in [0,1]^2 --------------------------------------------
  let S_ = 0, T_ = 0;
  let EPS = 1e-14;
  function inv(xa, xb, xc, xd, ya, yb, yc, yd, x, y) {
    const xlo = Math.min(xa, xb, xc, xd), xhi = Math.max(xa, xb, xc, xd), ylo = Math.min(ya, yb, yc, yd), yhi = Math.max(ya, yb, yc, yd);
    const dx = xhi - xlo, dy = yhi - ylo;
    if (!(x >= xlo - EPS * dx && x <= xhi + EPS * dx && y >= ylo - EPS * dy && y <= yhi + EPS * dy)) return false;
    if (dx === 0 || dy === 0) return false;
    const ax = (xa - xlo) / dx, ay = (ya - ylo) / dy;
    const ex = (xb - xa) / dx, ey = (yb - ya) / dy, fx = (xd - xa) / dx, fy = (yd - ya) / dy;
    const gx = (xa - xb + xc - xd) / dx, gy = (ya - yb + yc - yd) / dy, hx = (x - xlo) / dx - ax, hy = (y - ylo) / dy - ay;
    // h = s e + t f + s t g.  Eliminate s: a quadratic in t.
    const k2 = gx * fy - gy * fx, k1 = ex * fy - ey * fx + hx * gy - hy * gx, k0 = hx * ey - hy * ex;
    let s, t, ok = false;
    const sOf = (tt) => { const qx = ex + gx * tt, qy = ey + gy * tt; if (Math.abs(qx) + Math.abs(qy) < 1e-14) return 0.5; return Math.abs(qx) > Math.abs(qy) ? (hx - fx * tt) / qx : (hy - fy * tt) / qy; };
    const inside = () => s >= -EPS && s <= 1 + EPS && t >= -EPS && t <= 1 + EPS;
    if (Math.abs(k2) < 1e-13 * (Math.abs(k1) + 1e-300)) {
      if (k1 !== 0) { t = -k0 / k1; s = sOf(t); ok = inside(); }
    } else {
      let w = k1 * k1 - 4 * k0 * k2;
      if (w < 0) { if (w > -1e-13) w = 0; else return false; }
      w = Math.sqrt(w);
      t = (-k1 - w) / (2 * k2); s = sOf(t); ok = inside();
      if (!ok) { t = (-k1 + w) / (2 * k2); s = sOf(t); ok = inside(); }
    }
    if (!ok) return false;
    S_ = s < 0 ? 0 : s > 1 ? 1 : s; T_ = t < 0 ? 0 : t > 1 ? 1 : t;
    return true;
  }
  // fill OUT for a quad element at (s, t)
  function fillQuad(e, s, t) {
    const a = EN[4 * e], b = EN[4 * e + 1], c = EN[4 * e + 2], d = EN[4 * e + 3];
    const w0 = (1 - s) * (1 - t), w1 = s * (1 - t), w2 = s * t, w3 = (1 - s) * t;
    const v = w0 * NV[a] + w1 * NV[b] + w2 * NV[c] + w3 * NV[d];
    OUT[0] = w0 * NT[a] + w1 * NT[b] + w2 * NT[c] + w3 * NT[d];
    OUT[2] = v; OUT[3] = s; OUT[4] = t;
    if (EK[e] === 0) {
      if (EA[e] === 0) OUT[1] = (w0 * NP[a] * NV[a] + w1 * NP[b] * NV[b] + w2 * NP[c] * NV[c] + w3 * NP[d] * NV[d]) / v;
      else OUT[1] = w0 * NP[a] + w1 * NP[b] + w2 * NP[c] + w3 * NP[d];
      OUT[5] = 1; OUT[6] = 0; OUT[7] = 0; OUT[8] = v; OUT[9] = 0; OUT[10] = 0; OUT[11] = w0 * NU[a] + w1 * NU[b] + w2 * NU[c] + w3 * NU[d];
    } else {
      OUT[5] = 1 - t; OUT[6] = t; OUT[7] = 0;
      OUT[8] = (1 - s) * NV[a] + s * NV[b]; OUT[9] = (1 - s) * NV[d] + s * NV[c]; OUT[10] = 0;
      // one pressure along a tie-line. Where side a is vapour it is the vapour's own rule along that edge (p v carried
      // straight), so the steam next to the lens and the lens agree; elsewhere the pressure runs straight between rows.
      if (EA[e] === 0) OUT[1] = ((1 - s) * NP[a] * NV[a] + s * NP[b] * NV[b]) / OUT[8];
      else OUT[1] = (1 - s) * NP[a] + s * NP[b];
      OUT[11] = (1 - s) * NU[a] + s * NU[b]; OUT[12] = (1 - s) * NU[d] + s * NU[c];
    }
  }
  function inVU(e, v, u) {
    const a = EN[4 * e], b = EN[4 * e + 1], c = EN[4 * e + 2], d = EN[4 * e + 3];
    if (d < 0) {                                  // a triple point: barycentric weights are the three mass fractions
      const ax = NV[a], ay = NU[a], bx = NV[b] - ax, by = NU[b] - ay, cx = NV[c] - ax, cy = NU[c] - ay, px = v - ax, py = u - ay;
      const det = bx * cy - by * cx; if (det === 0) return false;
      const wb = (px * cy - py * cx) / det, wc = (bx * py - by * px) / det, wa = 1 - wb - wc;
      if (wa < -EPS || wb < -EPS || wc < -EPS) return false;
      OUT[0] = NT[a]; OUT[1] = NP[a]; OUT[2] = v; OUT[3] = 0; OUT[4] = 0; OUT[5] = wa; OUT[6] = wb; OUT[7] = wc; OUT[8] = NV[a]; OUT[9] = NV[b]; OUT[10] = NV[c]; OUT[11] = NU[a]; OUT[12] = NU[b]; OUT[13] = NU[c];
      return true;
    }
    if (!inv(NV[a], NV[b], NV[c], NV[d], NU[a], NU[b], NU[c], NU[d], v, u)) return false;
    fillQuad(e, S_, T_);
    return true;
  }
  function inPU(e, p, u) {
    const a = EN[4 * e], b = EN[4 * e + 1], c = EN[4 * e + 2], d = EN[4 * e + 3];
    if (d < 0) return false;                      // a triple point holds one pressure only
    if (EK[e] === 1) {
      const pa = NP[a], pb = NP[b]; if (pa === pb) return false;
      const vap = EA[e] === 0;
      let s;
      if (vap) { const x = NV[a] * (p - pa), y = NV[b] * (pb - p); if (x + y === 0) return false; s = x / (x + y); }
      else s = (p - pa) / (pb - pa);
      if (s < -EPS || s > 1 + EPS) return false;
      const sc = s < 0 ? 0 : s > 1 ? 1 : s;
      const uA = (1 - sc) * NU[a] + sc * NU[b], uB = (1 - sc) * NU[d] + sc * NU[c]; if (uA === uB) return false;
      const t = (u - uA) / (uB - uA);
      if (t < -EPS) return false;
      if (t > 1 + EPS) {
        // The seam on the dense side of a vapour lens: the dense phase's own pressure along this edge runs straight
        // between the rows, the lens's does not, so at one pressure a strip of energies belongs to neither. Those
        // states are the edge itself: all dense phase, at the place on the edge that holds this energy.
        if (!vap || NU[c] === NU[d]) return false;
        const q = (u - NU[d]) / (NU[c] - NU[d]); if (q < -EPS || q > 1 + EPS) return false;
        const qc = q < 0 ? 0 : q > 1 ? 1 : q;
        const pl = ((1 - qc) * pa * NV[a] + qc * pb * NV[b]) / ((1 - qc) * NV[a] + qc * NV[b]), ph = (1 - qc) * NP[d] + qc * NP[c];
        if (p < pl * (1 - 1e-12) || p > ph * (1 + 1e-12)) return false;
        fillQuad(e, qc, 1); OUT[1] = p;
        return true;
      }
      fillQuad(e, sc, t < 0 ? 0 : t > 1 ? 1 : t);
      return true;
    }
    let ok;
    if (EA[e] === 0) ok = inv(NV[a] * (p - NP[a]), NV[b] * (p - NP[b]), NV[c] * (p - NP[c]), NV[d] * (p - NP[d]), NU[a], NU[b], NU[c], NU[d], 0, u);
    else ok = inv(NP[a], NP[b], NP[c], NP[d], NU[a], NU[b], NU[c], NU[d], p, u);
    if (!ok) return false;
    fillQuad(e, S_, T_);
    return true;
  }
  function inPH(e, p, h) {
    const a = EN[4 * e], b = EN[4 * e + 1], c = EN[4 * e + 2], d = EN[4 * e + 3];
    if (d < 0) return false;                      // a triple point holds one pressure only
    const ha = NU[a] + p * NV[a], hb = NU[b] + p * NV[b], hc = NU[c] + p * NV[c], hd = NU[d] + p * NV[d];
    if (EK[e] === 1) {
      const pa = NP[a], pb = NP[b]; if (pa === pb) return false;
      const vap = EA[e] === 0;
      let s;
      if (vap) { const x = NV[a] * (p - pa), y = NV[b] * (pb - p); if (x + y === 0) return false; s = x / (x + y); }
      else s = (p - pa) / (pb - pa);
      if (s < -EPS || s > 1 + EPS) return false;
      const sc = s < 0 ? 0 : s > 1 ? 1 : s;
      const hA = (1 - sc) * ha + sc * hb, hB = (1 - sc) * hd + sc * hc; if (hA === hB) return false;
      const t = (h - hA) / (hB - hA);
      if (t < -EPS) return false;
      if (t > 1 + EPS) {                          // the seam on the dense side of a vapour lens (see inPU)
        if (!vap || hc === hd) return false;
        const q = (h - hd) / (hc - hd); if (q < -EPS || q > 1 + EPS) return false;
        const qc = q < 0 ? 0 : q > 1 ? 1 : q;
        const pl = ((1 - qc) * pa * NV[a] + qc * pb * NV[b]) / ((1 - qc) * NV[a] + qc * NV[b]), ph = (1 - qc) * NP[d] + qc * NP[c];
        if (p < pl * (1 - 1e-12) || p > ph * (1 + 1e-12)) return false;
        fillQuad(e, qc, 1); OUT[1] = p;
        return true;
      }
      fillQuad(e, sc, t < 0 ? 0 : t > 1 ? 1 : t);
      return true;
    }
    let ok;
    if (EA[e] === 0) ok = inv(NV[a] * (p - NP[a]), NV[b] * (p - NP[b]), NV[c] * (p - NP[c]), NV[d] * (p - NP[d]), ha, hb, hc, hd, 0, h);
    else ok = inv(NP[a], NP[b], NP[c], NP[d], ha, hb, hc, hd, p, h);
    if (!ok) return false;
    fillQuad(e, S_, T_);
    return true;
  }
  // The square of the speed of sound of the state last read in element e (a small squeeze without heat: du = -p dv),
  // from the element's own slopes at (s, t) = (OUT[3], OUT[4]). Three phases together hold one pressure: zero.
  function c2(e) {
    const a = EN[4 * e], b = EN[4 * e + 1], c = EN[4 * e + 2], d = EN[4 * e + 3];
    if (d < 0) return 0;
    const s = OUT[3], t = OUT[4], v = OUT[2], p = OUT[1];
    const vs = (1 - t) * (NV[b] - NV[a]) + t * (NV[c] - NV[d]), vt = (1 - s) * (NV[d] - NV[a]) + s * (NV[c] - NV[b]);
    const us = (1 - t) * (NU[b] - NU[a]) + t * (NU[c] - NU[d]), ut = (1 - s) * (NU[d] - NU[a]) + s * (NU[c] - NU[b]);
    let ps, pt;
    if (EK[e] === 1) {
      pt = 0;
      if (EA[e] === 0) ps = ((NP[b] * NV[b] - NP[a] * NV[a]) - p * (NV[b] - NV[a])) / OUT[8];
      else ps = NP[b] - NP[a];
    } else if (EA[e] === 0) {
      const na = NP[a] * NV[a], nb = NP[b] * NV[b], nc = NP[c] * NV[c], nd = NP[d] * NV[d];
      ps = ((1 - t) * (nb - na) + t * (nc - nd) - p * vs) / v; pt = ((1 - s) * (nd - na) + s * (nc - nb) - p * vt) / v;
    } else {
      ps = (1 - t) * (NP[b] - NP[a]) + t * (NP[c] - NP[d]); pt = (1 - s) * (NP[d] - NP[a]) + s * (NP[c] - NP[b]);
    }
    const det = vs * ut - vt * us; if (det === 0) return 0;
    const pv = (ps * ut - pt * us) / det, pu = (pt * vs - ps * vt) / det;
    return v * v * (p * pu - pv);
  }
  // The lens that crosses pressure p, by the lowest index: mode 0 a lens of vapour with a dense phase, mode 1 a lens of
  // the liquid with an ice. OUT is filled on the lens's side a (t = 0): OUT[0] the temperature there, OUT[8], OUT[9] the
  // two phases' volumes and OUT[11], OUT[12] their energies. Returns the element or -1. count: how many lenses cross p.
  function lensAt(p, mode, count) {
    let found = -1, n = 0;
    for (let e = 0; e < ne; e++) {
      if (EK[e] !== 1) continue; const A = EA[e], B = EB[e];
      if (mode === 0 ? A !== 0 : !((A === 1 && B >= 2) || (B === 1 && A >= 2))) continue;
      const a = EN[4 * e], b = EN[4 * e + 1]; const pa = NP[a], pb = NP[b]; if (pa === pb) continue;
      let s;
      if (A === 0) { const x = NV[a] * (p - pa), y = NV[b] * (pb - p); if (x + y === 0) continue; s = x / (x + y); }
      else s = (p - pa) / (pb - pa);
      if (s < -EPS || s > 1 + EPS) continue;
      n++; if (found < 0) { found = e; if (!count) break; }
    }
    if (found >= 0) { const e = found, a = EN[4 * e], b = EN[4 * e + 1]; const pa = NP[a], pb = NP[b]; let s;
      if (EA[e] === 0) { const x = NV[a] * (p - pa), y = NV[b] * (pb - p); s = x / (x + y); } else s = (p - pa) / (pb - pa);
      fillQuad(e, s < 0 ? 0 : s > 1 ? 1 : s, 0); OUT[13] = 0; }
    return count ? n : found;
  }
  const st = { vuHit: 0, vuSearch: 0, puHit: 0, puSearch: 0, phHit: 0, phSearch: 0 };
  function readVU(v, u, hint) {
    if (hint >= 0 && inVU(hint, v, u)) { st.vuHit++; return hint; }
    st.vuSearch++;
    if (!(v >= vmin && v <= vmax && u >= umin && u <= umax)) return -1;
    const b = clampI(yu(u)) * G + clampI(xv(v));
    for (let q = BV.start[b]; q < BV.start[b + 1]; q++) if (inVU(BV.flat[q], v, u)) return BV.flat[q];
    EPS = 1e-9; let r = -1;                        // a point on a shared edge: the second pass takes it
    for (let q = BV.start[b]; q < BV.start[b + 1]; q++) if (inVU(BV.flat[q], v, u)) { r = BV.flat[q]; break; }
    EPS = 1e-14; return r;
  }
  function readPU(p, u, hint) {
    if (hint >= 0 && inPU(hint, p, u)) { st.puHit++; return hint; }
    st.puSearch++;
    if (!(p >= pmin && p <= pmax && u >= umin && u <= umax)) return -1;
    const b = clampI(yu(u)) * G + clampI(xp(p));
    for (let q = BP.start[b]; q < BP.start[b + 1]; q++) if (inPU(BP.flat[q], p, u)) return BP.flat[q];
    EPS = 1e-9; let r = -1;
    for (let q = BP.start[b]; q < BP.start[b + 1]; q++) if (inPU(BP.flat[q], p, u)) { r = BP.flat[q]; break; }
    EPS = 1e-14; return r;
  }
  function readPH(p, h, hint) {
    if (hint >= 0 && inPH(hint, p, h)) { st.phHit++; return hint; }
    st.phSearch++;
    if (!(p >= pmin && p <= pmax && h >= hmin && h <= hmax)) return -1;
    const b = clampI(yh(h)) * G + clampI(xp(p));
    for (let q = BH.start[b]; q < BH.start[b + 1]; q++) if (inPH(BH.flat[q], p, h)) return BH.flat[q];
    EPS = 1e-9; let r = -1;
    for (let q = BH.start[b]; q < BH.start[b + 1]; q++) if (inPH(BH.flat[q], p, h)) { r = BH.flat[q]; break; }
    EPS = 1e-14; return r;
  }
  // the state at (T, p): a walk along the isobar (T rises with u)
  function stateTP(T, p) {
    // the ends of the sheet at this pressure, then halving on the temperature
    let lo = NaN, hi = NaN, miss = NaN; const N = 256;
    for (let i = 0; i <= N; i++) { const h = hmin + (hmax - hmin) * i / N; if (readPH(p, h, -1) < 0) { if (lo !== lo) miss = h; continue; } if (OUT[0] < T) lo = h; else { hi = h; break; } }
    if (hi !== hi) return null;
    if (lo !== lo) {
      // the first state met is already as warm: find the sheet's cold edge on this isobar, between the last miss and it
      if (miss !== miss) return null;
      let a = miss, b = hi; for (let i = 0; i < 60; i++) { const m = 0.5 * (a + b); if (readPH(p, m, -1) < 0) a = m; else b = m; }
      if (readPH(p, b, -1) < 0 || OUT[0] > T) return null;
      lo = b;
    }
    let e = -1;
    for (let i = 0; i < 80; i++) { const m = 0.5 * (lo + hi); const q = readPH(p, m, e); if (q < 0) return null; e = q; if (OUT[0] < T) lo = m; else hi = m; }
    const h = 0.5 * (lo + hi); const q = readPH(p, h, e);
    return q < 0 ? null : { v: OUT[2], u: h - p * OUT[2], T: OUT[0], e: q, h };
  }
  const sizes = { G, vu: BV.flat.length, pu: BP.flat.length, ph: BH.flat.length };
  return { sizes, S, ne, nn, NV, NU, NT, NP, EN, EK, EA, EB, EC, OUT, readVU, readPU, readPH, stateTP, c2, lensAt, inVU, inPU, inPH, stats: st, bounds: { vmin, vmax, umin, umax, pmin, pmax, hmin, hmax } };
}
export function loadSheet(path, G = 512) { return makeSheet(JSON.parse(fs.readFileSync(path, 'utf8')), G); }
