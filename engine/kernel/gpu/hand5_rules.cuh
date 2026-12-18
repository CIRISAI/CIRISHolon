// hand5_rules.cuh -- the CPU driver's three rules (hand5_drive.mjs: ruleExt, ruleCube, ruleShell, with dAt and the
// whole-box path), on the device, for the batched driver (SPEC_HAND5_DRIVE_AMEND3.md). Each rule is the driver's text
// line for line: every f64 operation the same, in the same order (JavaScript's arithmetic is IEEE double, round to
// nearest, with no contraction; here the C operators under -fmad=false, which the regime audit reads in the PTX).
// A rule runs twice. Pass 0 writes the points at which its integrand is called (one slot per rule point, 64 a rule,
// with a used flag). Between the passes the integrand is called at every used slot and every q of the line (HAND-5's
// own translated kernel). Pass 1 forms the rule's sum from those values in the driver's order. The whole-box path
// (a box of the exterior that touches no cube) calls the integrand at h5_eval_box64's 64 points and forms
// h5_eval_box64's own sum (e0_hand5.wat, the export h5_eval_box64): r = r + w f, w = ((((GW_i GW_j) GW_l) h0) h1) h2,
// from +0.0, in (i, j, l) order.
#pragma once

#define H5R_MAXC 128
#define H5R_MAXN 40

struct H5Geo {
  uint32_t nC, nN, nested, nv;              // centres, nodes, nested run, calls a point (1 or 3)
  uint32_t i0Mode, single, plantOrder, pad; // the line's modes; plantOrder 2: plant P-DWr (device)
  double cenC[3 * H5R_MAXC];
  double cenA[H5R_MAXC];
  double nodeC[3 * H5R_MAXN];
  double big[H5R_MAXN];
  double GX[4], GW[4];
  double PI_, TWO_PI_, CULL;
};

// one rule request (72 bytes): kind 0 the exterior, 1 a small cube (idx = p), 2 a shell (idx = node); m the pyramid's
// axis and sg its sign (cubes and shells)
struct H5Req {
  uint32_t kind, idx, m, pad;
  double sg, c0, c1, c2, h0, h1, h2;
};
// one rule's result: the sum, the kernel calls (driver's kcalls), and whether it took the whole-box path
// and (HAND5_AMEND2 section 3, G-W6 part (b)) the rule's absolute weight aw = sum |w g| sum_v |c_v| and absolute mass
// am = sum |w g| sum_v |c_v| (|re f_v| + |im f_v|), formed beside the sums and changing none of their bits
struct H5Res {
  double r0, r1;
  uint32_t kcalls, wholebox;
  double aw, am;
};

#ifdef H5_HOST
#define RIN static inline
#else
#define RIN static __device__ __forceinline__
#endif

RIN double r_abs(double x) { return l2_abs(x); }
RIN double r_pd(const H5Geo &G, double x, double y) {
  const double d = x - y;
  if (d > G.PI_) return d - G.TWO_PI_;
  if (d < -G.PI_) return d + G.TWO_PI_;
  return d;
}
RIN double r_psi(double u) {
  if (u >= 1.0) return 0.0;
  const double u2 = u * u;
  const double u3 = u2 * u;
  const double u4 = u2 * u2;
  const double s = ((35.0 - (84.0 * u)) + (70.0 * u2)) - (20.0 * u3);
  return 1.0 - (u4 * s);
}
RIN double r_psi2(double u) {
  if (u <= 0.5) return 1.0;
  if (u >= 1.0) return 0.0;
  return r_psi((2.0 * u) - 1.0);
}
// W(k) of the first small cube among list[0 .. cnt) that holds k, else 0.0
RIN double r_wsmall(const H5Geo &G, const int *list, int cnt, double k0, double k1, double k2) {
  for (int i = 0; i < cnt; i++) {
    const int p = list[i];
    const double ap = G.cenA[p];
    const double d0 = r_abs(r_pd(G, k0, G.cenC[3 * p]));
    if (!(d0 < ap)) continue;
    const double d1 = r_abs(r_pd(G, k1, G.cenC[3 * p + 1]));
    if (!(d1 < ap)) continue;
    const double d2 = r_abs(r_pd(G, k2, G.cenC[3 * p + 2]));
    if (!(d2 < ap)) continue;
    return (r_psi(d0 / ap) * r_psi(d1 / ap)) * r_psi(d2 / ap);
  }
  return 0.0;
}
RIN double r_bbig(const H5Geo &G, const int *list, int cnt, double k0, double k1, double k2) {
  for (int i = 0; i < cnt; i++) {
    const int m = list[i];
    const double am = G.big[m];
    const double d0 = r_abs(r_pd(G, k0, G.nodeC[3 * m]));
    if (!(d0 < am)) continue;
    const double d1 = r_abs(r_pd(G, k1, G.nodeC[3 * m + 1]));
    if (!(d1 < am)) continue;
    const double d2 = r_abs(r_pd(G, k2, G.nodeC[3 * m + 2]));
    if (!(d2 < am)) continue;
    return (r_psi2(d0 / am) * r_psi2(d1 / am)) * r_psi2(d2 / am);
  }
  return 0.0;
}

// the slots of one rule: K[3 * (64 r + pt) + a] the point, U[64 r + pt] its used flag, F[2 * ((64 r + pt) nv + v)]
// the integrand's two outputs at q-variant v (v = 0, 1, 2: q, -q, 0 for a link; the one call otherwise)
struct H5Slots {
  double *K;
  uint8_t *U;
  const double *F;
};

// dAt (hand5_drive.mjs): the integrand's combination at one point, from the values at its slot
RIN void r_dat(const H5Geo &G, const double *f, double &v0, double &v1) {
  if (G.i0Mode || G.single) { v0 = f[0]; v1 = f[1]; return; }
  const double p0 = f[0], p1 = f[1], n0 = f[2], n1 = f[3];
  v0 = (0.5 * (p0 + n0)) - f[4];
  v1 = (0.5 * (p1 + n1)) - f[5];
}

// one rule, pass 0 (write the points) or pass 1 (the sum)
RIN H5Res r_rule(const H5Geo &G, const H5Req &R, uint32_t r, int pass, const H5Slots &S) {
  H5Res out; out.r0 = 0.0; out.r1 = 0.0; out.kcalls = 0u; out.wholebox = 0u; out.aw = 0.0; out.am = 0.0;
  const double cv[3] = {G.nv == 1u ? 1.0 : 0.5, 0.5, 1.0};
  auto absAdd = [&](double wg, const double *f) {
    const double a = r_abs(wg);
    for (uint32_t v = 0; v < G.nv; v++) { out.aw += a * cv[v]; out.am += a * cv[v] * (r_abs(f[2 * v]) + r_abs(f[2 * v + 1])); }
  };
  const uint32_t nv = G.nv;
  const double c0 = R.c0, c1 = R.c1, c2 = R.c2, h0 = R.h0, h1 = R.h1, h2 = R.h2;
  int pt = 0;
  // PLANT P-DWr (SPEC_HAND5_DRIVE_AMEND5): with plantOrder 2, pass 1 forms every rule's sum over its points in the
  // reverse point order (the terms the same, each formed as the driver forms it)
  const bool rev = pass == 1 && G.plantOrder == 2u;
  double P0[64 * 3], P1[64 * 3];
  uint8_t PU[64];
  if (rev) for (int x = 0; x < 64; x++) PU[x] = 0u;
  auto use = [&](double k0, double k1, double k2) {
    const uint32_t s = 64u * r + (uint32_t)pt;
    S.K[3u * s] = k0; S.K[3u * s + 1u] = k1; S.K[3u * s + 2u] = k2; S.U[s] = 1u;
  };
  auto fat = [&]() -> const double * { return S.F + 2u * ((64u * r + (uint32_t)pt) * nv); };
  if (R.kind == 0u) {
    int cand[H5R_MAXC]; int nCand = 0;
    int candBig[H5R_MAXN]; int nCandBig = 0;
    for (uint32_t p = 0; p < G.nC; p++) {
      const double ap = G.cenA[p];
      if (r_abs(r_pd(G, c0, G.cenC[3 * p])) <= h0 + ap + G.CULL
        && r_abs(r_pd(G, c1, G.cenC[3 * p + 1])) <= h1 + ap + G.CULL
        && r_abs(r_pd(G, c2, G.cenC[3 * p + 2])) <= h2 + ap + G.CULL) cand[nCand++] = (int)p;
    }
    if (G.nested) {
      for (uint32_t m = 0; m < G.nN; m++) {
        const double am = G.big[m];
        if (r_abs(r_pd(G, c0, G.nodeC[3 * m])) <= h0 + am + G.CULL
          && r_abs(r_pd(G, c1, G.nodeC[3 * m + 1])) <= h1 + am + G.CULL
          && r_abs(r_pd(G, c2, G.nodeC[3 * m + 2])) <= h2 + am + G.CULL) candBig[nCandBig++] = (int)m;
      }
    }
    if (nCand == 0 && nCandBig == 0) {
      // the whole-box path: h5_eval_box64 at each q of the line, then the driver's combination
      out.wholebox = 1u;
      double s0[3] = {0.0, 0.0, 0.0}, s1[3] = {0.0, 0.0, 0.0};
      for (int i = 0; i < 4; i++) {
        const double gwi = G.GW[i];
        const double k0 = c0 + (h0 * G.GX[i]);
        for (int j = 0; j < 4; j++) {
          const double gwij = gwi * G.GW[j];
          const double k1 = c1 + (h1 * G.GX[j]);
          for (int l = 0; l < 4; l++) {
            const double w = (((gwij * G.GW[l]) * h0) * h1) * h2;
            const double k2 = c2 + (h2 * G.GX[l]);
            if (pass == 0) use(k0, k1, k2);
            else {
              const double *f = fat();
              absAdd(w, f);
              for (uint32_t v = 0; v < nv; v++) {
                const double t0 = w * f[2 * v], t1 = w * f[2 * v + 1];
                if (rev) { P0[3 * pt + v] = t0; P1[3 * pt + v] = t1; PU[pt] = 1u; }
                else { s0[v] = s0[v] + t0; s1[v] = s1[v] + t1; }
              }
            }
            pt++;
          }
        }
      }
      if (rev) for (int x = 63; x >= 0; x--) if (PU[x]) for (uint32_t v = 0; v < nv; v++) { s0[v] = s0[v] + P0[3 * x + v]; s1[v] = s1[v] + P1[3 * x + v]; }
      out.kcalls = 64u * nv;
      if (G.i0Mode || G.single) { out.r0 = s0[0]; out.r1 = s1[0]; }
      else {
        // R = (R(q) + R(-q)) / 2 - R(0): variants 0, 1, 2 are q, -q, 0
        out.r0 = (0.5 * (s0[0] + s0[1])) - s0[2];
        out.r1 = (0.5 * (s1[0] + s1[1])) - s1[2];
      }
      return out;
    }
    double r0 = 0.0, r1 = 0.0;
    for (int i = 0; i < 4; i++) {
      const double gwi = G.GW[i];
      const double k0 = c0 + h0 * G.GX[i];
      for (int j = 0; j < 4; j++) {
        const double gwij = gwi * G.GW[j];
        const double k1 = c1 + h1 * G.GX[j];
        for (int k = 0; k < 4; k++) {
          const double w = ((((gwij * G.GW[k]) * h0) * h1) * h2);
          const double k2 = c2 + h2 * G.GX[k];
          const double gb = 1.0 - r_bbig(G, candBig, nCandBig, k0, k1, k2);
          if (gb == 0.0) { pt++; continue; }
          const double g = gb * (1.0 - r_wsmall(G, cand, nCand, k0, k1, k2));
          if (pass == 0) use(k0, k1, k2);
          else {
            double v0, v1; r_dat(G, fat(), v0, v1);
            absAdd(w * g, fat());
            const double t0 = (w * (g * v0)), t1 = (w * (g * v1));
            if (rev) { P0[pt] = t0; P1[pt] = t1; PU[pt] = 1u; }
            else { r0 = r0 + t0; r1 = r1 + t1; }
          }
          out.kcalls += nv;
          pt++;
        }
      }
    }
    if (rev) for (int x = 63; x >= 0; x--) if (PU[x]) { r0 = r0 + P0[x]; r1 = r1 + P1[x]; }
    out.r0 = r0; out.r1 = r1;
    return out;
  }
  const uint32_t m = R.m, m1 = (m + 1u) % 3u, m2 = (m + 2u) % 3u;
  const double sg = R.sg;
  double kk[3];
  double r0 = 0.0, r1 = 0.0;
  if (R.kind == 1u) {
    const uint32_t p = R.idx;
    const double ap = G.cenA[p];
    const double cpm = G.cenC[3 * p + m], cpm1 = G.cenC[3 * p + m1], cpm2 = G.cenC[3 * p + m2];
    const double a3 = (ap * ap) * ap;
    for (int i = 0; i < 4; i++) {
      const double gwi = G.GW[i];
      const double t = c0 + h0 * G.GX[i];
      const double at = ap * t;
      const double ptw = r_psi(t);
      const double jac = a3 * (t * t);
      for (int j = 0; j < 4; j++) {
        const double gwij = gwi * G.GW[j];
        const double al = c1 + h1 * G.GX[j];
        const double pa = r_psi(t * r_abs(al));
        for (int k = 0; k < 4; k++) {
          const double w = ((((gwij * G.GW[k]) * h0) * h1) * h2);
          const double be = c2 + h2 * G.GX[k];
          kk[m] = cpm + (at * sg);
          kk[m1] = cpm1 + (at * al);
          kk[m2] = cpm2 + (at * be);
          const double ww = (ptw * pa) * r_psi(t * r_abs(be));
          const double jw = jac * ww;
          if (pass == 0) use(kk[0], kk[1], kk[2]);
          else {
            double v0, v1; r_dat(G, fat(), v0, v1);
            absAdd(w * jw, fat());
            const double t0 = (w * (jw * v0)), t1 = (w * (jw * v1));
            if (rev) { P0[pt] = t0; P1[pt] = t1; PU[pt] = 1u; }
            else { r0 = r0 + t0; r1 = r1 + t1; }
          }
          out.kcalls += nv;
          pt++;
        }
      }
    }
  } else {
    const uint32_t nd = R.idx;
    const double am = G.big[nd];
    const double cnm = G.nodeC[3 * nd + m], cnm1 = G.nodeC[3 * nd + m1], cnm2 = G.nodeC[3 * nd + m2];
    const double a3 = (am * am) * am;
    const int own[3] = {(int)(3 * nd), (int)(3 * nd + 1), (int)(3 * nd + 2)};
    for (int i = 0; i < 4; i++) {
      const double gwi = G.GW[i];
      const double t = c0 + h0 * G.GX[i];
      const double at = am * t;
      const double ptw = r_psi2(t);
      const double jac = a3 * (t * t);
      for (int j = 0; j < 4; j++) {
        const double gwij = gwi * G.GW[j];
        const double al = c1 + h1 * G.GX[j];
        const double pa = r_psi2(t * r_abs(al));
        for (int k = 0; k < 4; k++) {
          const double w = ((((gwij * G.GW[k]) * h0) * h1) * h2);
          const double be = c2 + h2 * G.GX[k];
          kk[m] = cnm + (at * sg);
          kk[m1] = cnm1 + (at * al);
          kk[m2] = cnm2 + (at * be);
          const double b = (ptw * pa) * r_psi2(t * r_abs(be));
          const double ww = (jac * b) * (1.0 - r_wsmall(G, own, 3, kk[0], kk[1], kk[2]));
          if (ww == 0.0) { pt++; continue; }
          if (pass == 0) use(kk[0], kk[1], kk[2]);
          else {
            double v0, v1; r_dat(G, fat(), v0, v1);
            absAdd(w * ww, fat());
            const double t0 = (w * (ww * v0)), t1 = (w * (ww * v1));
            if (rev) { P0[pt] = t0; P1[pt] = t1; PU[pt] = 1u; }
            else { r0 = r0 + t0; r1 = r1 + t1; }
          }
          out.kcalls += nv;
          pt++;
        }
      }
    }
  }
  if (rev) for (int x = 63; x >= 0; x--) if (PU[x]) { r0 = r0 + P0[x]; r1 = r1 + P1[x]; }
  out.r0 = r0; out.r1 = r1;
  return out;
}
