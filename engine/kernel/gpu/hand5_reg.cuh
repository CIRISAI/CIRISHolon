// hand5_reg.cuh -- the HAND-5 point in a register layout (SPEC_HAND5_GPU_AMEND1): h5_eval_impl of h5/e0_hand5.wat
// written by hand, every f64 operation the kernel's, in its order, on values kept in registers and per-thread arrays
// in place of page 500's scratch. The lists' parts (h5_parts) and the masses (h5_m, h5_m1, h5_m2) are, in this first
// form, the kernel's own translated routines (build/h5dev.cuh), which keep their state on page 499 and leave the parts
// at H5_B0 and H5_B1 on page 500, where this layout reads them. Included after h5rt.cuh, build/h5dev.cuh and
// hand5_native.cuh. No CUDA math API name; transcendentals only through k_l1_sincos.
#pragma once

#define RG L2IN
// the matrix-level steps are separate functions (code placement only): their 4 by 4 operands live in the thread's
// stack frame and are not held across the whole point in registers, which keeps ptxas from spilling
#ifdef H5_HOST
#define RGN static __attribute__((noinline))
#else
#define RGN static __device__ __noinline__
#endif

// ---- complex numbers and the kernel's helpers (e0_hand5.wat; l1_cmul of b0_loop1.wat)
struct Cx { double r, i; };
RG Cx cx(double r, double i) { Cx z; z.r = r; z.i = i; return z; }
// l1_cmul: ((ar br) - (ai bi), (ar bi) + (ai br))
RG Cx cmul(Cx a, Cx b) { return cx(l2_sub(l2_mul(a.r, b.r), l2_mul(a.i, b.i)), l2_add(l2_mul(a.r, b.i), l2_mul(a.i, b.r))); }
RG Cx r_expi(Ctx &c, double t) { R_f64_f64 sc = k_l1_sincos(c, t); return cx(sc.r1, sc.r0); }
RG Cx r_inv(double r, double i) {
  const double n = l2_add(l2_mul(r, r), l2_mul(i, i));
  return cx(l2_div(r, n), l2_div(l2_neg(i), n));
}
RG Cx r_phi1(Ctx &c, double z) {
  if (l2_abs(z) < 1e-3) {
    const double z2 = l2_mul(z, z);
    return cx(l2_add(l2_sub(1.0, l2_div(z2, 6.0)), l2_div(l2_mul(z2, z2), 120.0)),
              l2_sub(l2_div(z, 2.0), l2_div(l2_mul(z, z2), 24.0)));
  }
  const Cx e = r_expi(c, z);
  return cmul(cx(l2_sub(e.r, 1.0), l2_sub(e.i, 0.0)), cx(0.0, l2_div(-1.0, z)));
}
RG Cx r_phi2(Ctx &c, double z) {
  if (l2_abs(z) < 1e-2) {
    const double z2 = l2_mul(z, z);
    return cx(l2_add(l2_sub(1.0, l2_div(z2, 12.0)), l2_div(l2_mul(z2, z2), 360.0)),
              l2_sub(l2_div(z, 3.0), l2_div(l2_mul(z, z2), 60.0)));
  }
  const Cx e = r_expi(c, z);
  const double sr = l2_sub(l2_sub(e.r, 1.0), 0.0);
  const double si = l2_sub(l2_sub(e.i, 0.0), z);
  const Cx ii = cmul(cx(0.0, z), cx(0.0, z));
  const Cx iv = r_inv(ii.r, ii.i);
  return cmul(cx(sr, si), cx(l2_mul(iv.r, 2.0), l2_mul(iv.i, 2.0)));
}
RG Cx r_e1(Ctx &c, double h, double x, double y) {
  Cx a = r_expi(c, l2_mul(h, x));
  a = cmul(a, cx(0.0, h));
  const Cx b = r_phi1(c, l2_mul(h, l2_sub(y, x)));
  return cmul(a, b);
}
RG Cx r_e2(Ctx &c, double h, double x, double y) {
  Cx a = r_expi(c, l2_mul(h, x));
  a = cmul(a, cx(l2_div(l2_neg(l2_mul(h, h)), 2.0), 0.0));
  const Cx b = r_phi2(c, l2_mul(h, l2_sub(y, x)));
  return cmul(a, b);
}

// ---- 4 by 4 complex matrices: entry (i, j) at v[2 (4 i + j)] (re), + 1 (im); the kernel's 256-byte layout
struct M4 { double v[32]; };
RG void z4(M4 &d) {
#pragma unroll
  for (int k = 0; k < 32; k++) d.v[k] = 0.0;
}
#define RE(M, i, j) (M).v[2 * (4 * (i) + (j))]
#define IM(M, i, j) (M).v[2 * (4 * (i) + (j)) + 1]
// cs4(c, s): zero; c on the diagonal; cmul(s, (0, -1)) at (0,2), (2,0), (1,3), (3,1)
RGN void cs4(M4 &d, Cx cc, Cx s) {
  z4(d);
  const Cx m = cmul(s, cx(0.0, -1.0));
#pragma unroll
  for (int t = 0; t < 4; t++) { RE(d, t, t) = cc.r; IM(d, t, t) = cc.i; }
  RE(d, 0, 2) = m.r; IM(d, 0, 2) = m.i; RE(d, 2, 0) = m.r; IM(d, 2, 0) = m.i;
  RE(d, 1, 3) = m.r; IM(d, 1, 3) = m.i; RE(d, 3, 1) = m.r; IM(d, 3, 1) = m.i;
}
// fof(dp, dm) = cs4((dp + dm) 0.5, (dp - dm) (0, -0.5))
RGN void fof(M4 &d, Cx p, Cx m) {
  const Cx s = cmul(cx(l2_sub(p.r, m.r), l2_sub(p.i, m.i)), cx(0.0, -0.5));
  cs4(d, cx(l2_mul(l2_add(p.r, m.r), 0.5), l2_mul(l2_add(p.i, m.i), 0.5)), s);
}
RGN void fval(Ctx &c, M4 &d, double x) {
  const Cx p = r_expi(c, l2_mul(0.5, x));
  const Cx m = r_expi(c, l2_mul(-0.5, x));
  fof(d, p, m);
}
RGN void fd1(Ctx &c, M4 &d, double x, double y) { const Cx p = r_e1(c, 0.5, x, y); const Cx m = r_e1(c, -0.5, x, y); fof(d, p, m); }
RGN void fd2(Ctx &c, M4 &d, double x, double y) { const Cx p = r_e2(c, 0.5, x, y); const Cx m = r_e2(c, -0.5, x, y); fof(d, p, m); }
// sc4: each entry cmul(a_ij, c)
RGN void sc4(M4 &d, const M4 &a, Cx cc) {
#pragma unroll
  for (int k = 0; k < 16; k++) { const Cx x = cmul(cx(a.v[2 * k], a.v[2 * k + 1]), cc); d.v[2 * k] = x.r; d.v[2 * k + 1] = x.i; }
}
RGN void add4(M4 &d, const M4 &a, const M4 &b) {
#pragma unroll
  for (int k = 0; k < 32; k++) d.v[k] = l2_add(a.v[k], b.v[k]);
}
RGN void sub4(M4 &d, const M4 &a, const M4 &b) {
#pragma unroll
  for (int k = 0; k < 32; k++) d.v[k] = l2_sub(a.v[k], b.v[k]);
}
// mul4: d_ij = (((0 + a_i0 b_0j) + a_i1 b_1j) + a_i2 b_2j) + a_i3 b_3j, each complex product formed first
RGN void mul4(M4 &d, const M4 &a, const M4 &b) {
#pragma unroll
  for (int i = 0; i < 4; i++) {
#pragma unroll
    for (int j = 0; j < 4; j++) {
      double r = 0.0, im = 0.0;
#pragma unroll
      for (int l = 0; l < 4; l++) {
        r = l2_add(r, l2_sub(l2_mul(RE(a, i, l), RE(b, l, j)), l2_mul(IM(a, i, l), IM(b, l, j))));
        im = l2_add(im, l2_add(l2_mul(RE(a, i, l), IM(b, l, j)), l2_mul(IM(a, i, l), RE(b, l, j))));
      }
      RE(d, i, j) = r; IM(d, i, j) = im;
    }
  }
}
// h5_ede (SPEC_HAND5_AMEND2): E in the cs4 pattern, X block-diagonal, F in the cs4 pattern.
// (E X)_iq for q in {0, 1} from E_{i, r} X_{r, q} and for q in {2, 3} from E_{i, r + 2} X_{r + 2, q}, r = i mod 2, each
// as 0.0 + (one complex product); then d_ij = (0.0 + (EX)_{i, j mod 2} F_{j mod 2, j}) + (EX)_{i, j mod 2 + 2} F_{j mod 2 + 2, j}
RGN void ede(M4 &d, const M4 &e, const M4 &x, const M4 &f) {
#pragma unroll
  for (int i = 0; i < 4; i++) {
    const int r = i & 1;
    double tr[4], ti[4];
#pragma unroll
    for (int q = 0; q < 4; q++) {
      const int er = q < 2 ? r : r + 2;
      tr[q] = l2_add(0.0, l2_sub(l2_mul(RE(e, i, er), RE(x, er, q)), l2_mul(IM(e, i, er), IM(x, er, q))));
      ti[q] = l2_add(0.0, l2_add(l2_mul(RE(e, i, er), IM(x, er, q)), l2_mul(IM(e, i, er), RE(x, er, q))));
    }
#pragma unroll
    for (int j = 0; j < 4; j++) {
      const int a = j & 1, b = a + 2;
      const double rr = l2_add(l2_add(0.0, l2_sub(l2_mul(tr[a], RE(f, a, j)), l2_mul(ti[a], IM(f, a, j)))),
                               l2_sub(l2_mul(tr[b], RE(f, b, j)), l2_mul(ti[b], IM(f, b, j))));
      const double ii = l2_add(l2_add(0.0, l2_add(l2_mul(tr[a], IM(f, a, j)), l2_mul(ti[a], RE(f, a, j)))),
                               l2_add(l2_mul(tr[b], IM(f, b, j)), l2_mul(ti[b], RE(f, b, j))));
      RE(d, i, j) = rr; IM(d, i, j) = ii;
    }
  }
}
RGN void addede(M4 &d, const M4 &e, const M4 &x, const M4 &f) { M4 t; ede(t, e, x, f); add4(d, d, t); }
// h5_trlast: the trace of a b, row by row: row t's r from 0.0 over l in order; tr = r_0, then tr = tr + r_t
RGN Cx trlast(const M4 &a, const M4 &b) {
  double trr = 0.0, tri = 0.0;
#pragma unroll
  for (int t = 0; t < 4; t++) {
    double r = 0.0, im = 0.0;
#pragma unroll
    for (int l = 0; l < 4; l++) {
      r = l2_add(r, l2_sub(l2_mul(RE(a, t, l), RE(b, l, t)), l2_mul(IM(a, t, l), IM(b, l, t))));
      im = l2_add(im, l2_add(l2_mul(RE(a, t, l), IM(b, l, t)), l2_mul(IM(a, t, l), RE(b, l, t))));
    }
    if (t == 0) { trr = r; tri = im; } else { trr = l2_add(trr, r); tri = l2_add(tri, im); }
  }
  return cx(trr, tri);
}

// ---- 2 by 2 blocks from the instance's memory (the translated parts' outputs)
struct M2 { double v[8]; };
RG M2 ld2(const Ctx &c, uint32_t addr) {
  M2 m;
  const uint32_t w = (addr - H5_P500) >> 3;
#pragma unroll
  for (int k = 0; k < 8; k++) m.v[k] = l2_f64_of(c.B[w + k]);
  return m;
}
RG M2 ld2_499(const Ctx &c, uint32_t addr) {
  M2 m;
  const uint32_t w = (addr - H5_P499) >> 3;
#pragma unroll
  for (int k = 0; k < 8; k++) m.v[k] = l2_f64_of(c.A[w + k]);
  return m;
}
// adj(x): d_ij = conj(x_ji)
RG M2 adj2(const M2 &x) {
  M2 d;
#pragma unroll
  for (int i = 0; i < 2; i++)
#pragma unroll
    for (int j = 0; j < 2; j++) { d.v[2 * (2 * i + j)] = x.v[2 * (2 * j + i)]; d.v[2 * (2 * i + j) + 1] = l2_neg(x.v[2 * (2 * j + i) + 1]); }
  return d;
}
// l1_mcs: each entry cmul((cr, ci), a_k) in the order cr ar - ci ai, cr ai + ci ar
RG M2 mcs2(double cr, double ci, const M2 &a) {
  M2 d;
#pragma unroll
  for (int k = 0; k < 4; k++) {
    d.v[2 * k] = l2_sub(l2_mul(cr, a.v[2 * k]), l2_mul(ci, a.v[2 * k + 1]));
    d.v[2 * k + 1] = l2_add(l2_mul(cr, a.v[2 * k + 1]), l2_mul(ci, a.v[2 * k]));
  }
  return d;
}
RG M2 madd2(const M2 &a, const M2 &b) {
  M2 d;
#pragma unroll
  for (int k = 0; k < 8; k++) d.v[k] = l2_add(a.v[k], b.v[k]);
  return d;
}
// bdiag(x, y): zero, x in the upper block, y in the lower (copies by bits)
RGN void bdiag(M4 &d, const M2 &x, const M2 &y) {
  z4(d);
#pragma unroll
  for (int i = 0; i < 2; i++)
#pragma unroll
    for (int j = 0; j < 2; j++) {
      RE(d, i, j) = x.v[2 * (2 * i + j)]; IM(d, i, j) = x.v[2 * (2 * i + j) + 1];
      RE(d, i + 2, j + 2) = y.v[2 * (2 * i + j)]; IM(d, i + 2, j + 2) = y.v[2 * (2 * i + j) + 1];
    }
}

// ---- h5_filled (SPEC_HAND5 section 3.6): the filled projector of mass m and walk matrix u into d; returns lam_F
RGN Cx filled(Ctx &c, M4 &d, double m, const M2 &u) {
  // h1_vs(u)
  const double v0 = l2_mul(-0.5, l2_add(u.v[3], u.v[5]));
  const double v1 = l2_mul(0.5, l2_sub(u.v[4], u.v[2]));
  const double v2 = l2_mul(0.5, l2_sub(u.v[7], u.v[1]));
  const double s = l2_mul(0.5, l2_add(u.v[0], u.v[6]));
  const double vn = l2_sqrt(l2_add(l2_add(l2_mul(v0, v0), l2_mul(v1, v1)), l2_mul(v2, v2)));
  double n0, n1, n2;
  if (vn > 1e-14) { n0 = l2_div(v0, vn); n1 = l2_div(v1, vn); n2 = l2_div(v2, vn); }
  else { n0 = 0.0; n1 = 0.0; n2 = 1.0; }
  const R_f64_f64 scm = k_l1_sincos(c, m);
  const double sm = scm.r0, cm = scm.r1;
  // ns = ZERO; ns = ns + sigma_a (n_a, 0), a = 0, 1, 2 (the sigma and identity matrices from h1_consts, page 499)
  M2 ns;
#pragma unroll
  for (int k = 0; k < 8; k++) ns.v[k] = 0.0;
  const double na[3] = {n0, n1, n2};
#pragma unroll
  for (int a = 0; a < 3; a++) ns = madd2(ns, mcs2(na[a], 0.0, ld2_499(c, 0x1F30440u + 64u * (uint32_t)a)));
  const M2 id = ld2_499(c, 0x1F30400u);
  z4(d);
  double an = 0.0;
#pragma unroll
  for (int sgi = 0; sgi < 2; sgi++) {
    const double sg = sgi == 0 ? 1.0 : -1.0;
    M2 ps = madd2(id, mcs2(sg, 0.0, ns));
    ps = mcs2(0.5, 0.0, ps);
    const double a0 = l2_mul(s, sm);
    const double a2 = l2_mul(sg, vn);
    an = l2_sqrt(l2_add(l2_mul(a0, a0), l2_mul(a2, a2)));
    double u0, u2;
    if (an > 1e-14) { u0 = l2_div(a0, an); u2 = l2_div(a2, an); }
    else { u0 = 0.0; u2 = sg; }
    // t (real entries, +0.0 imaginary parts)
    const double t[8] = {l2_mul(0.5, l2_sub(1.0, u2)), 0.0, l2_mul(-0.5, u0), 0.0, l2_mul(-0.5, u0), 0.0, l2_mul(0.5, l2_add(1.0, u2)), 0.0};
    // d = d + kron(t, ps), in (b, bp, i, j) order
#pragma unroll
    for (int b = 0; b < 2; b++)
#pragma unroll
      for (int bp = 0; bp < 2; bp++) {
        const Cx tt = cx(t[2 * (2 * b + bp)], t[2 * (2 * b + bp) + 1]);
#pragma unroll
        for (int i = 0; i < 2; i++)
#pragma unroll
          for (int j = 0; j < 2; j++) {
            const Cx x = cmul(tt, cx(ps.v[2 * (2 * i + j)], ps.v[2 * (2 * i + j) + 1]));
            RE(d, 2 * b + i, 2 * bp + j) = l2_add(RE(d, 2 * b + i, 2 * bp + j), x.r);
            IM(d, 2 * b + i, 2 * bp + j) = l2_add(IM(d, 2 * b + i, 2 * bp + j), x.i);
          }
      }
  }
  return cx(l2_mul(cm, s), an);
}

#define H5W(addr) c.B[((addr) - H5_P500) >> 3]
RG uint32_t h5r_refuse(Ctx &c) {
  H5W(0x1F40100u) = 0; H5W(0x1F40108u) = 0;
  uint64_t &st = H5W(0x1F40180u);
  const uint32_t ref = (uint32_t)st + 1u;
  st = (uint64_t)ref; // refusals at +0 (i32), last_rc at +4 set to 0
  return 0u;
}

// ---- h5_eval_impl
RG uint32_t h5r_eval(Ctx &c, uint32_t field, uint32_t plants, double lam, double q0, double q1, double q2, double k0, double k1, double k2) {
  // the input block, as h5_eval_args writes it (read by nothing in this layout; kept for the instance's state)
  if (field > 3u || (plants & 0xffffffc0u) != 0u) return h5r_refuse(c);
  if (!(lam >= 0.0 && lam <= 4.0)) return h5r_refuse(c);
  if (!(l2_abs(q0) < 16.0 && l2_abs(q1) < 16.0 && l2_abs(q2) < 16.0 && l2_abs(k0) < 16.0 && l2_abs(k1) < 16.0 && l2_abs(k2) < 16.0)) return h5r_refuse(c);
  // the masses, with beat_list loaded (H1_META on page 499: consts_ready at +12, cached_list at +16)
  const uint64_t meta12 = c.A[(0x1F301C0u + 8u - H5_P499) >> 3];
  if ((uint32_t)(meta12 >> 32) == 0u) k_h1_consts(c);
  if ((uint32_t)c.A[(0x1F301C0u + 16u - H5_P499) >> 3] != 0u) k_h1_load_list(c, 0u);
  const double mlam = l2_div(lam, 3.0);
  const uint32_t a = field - 1u;
  const double mk = k_h5_m(c, mlam, plants, k0, k1, k2);
  double mq[2], mb[2], ou[2], bk[2], m2k = 0.0;
  for (int g = 0; g < 2; g++) {
    const double sg = g == 0 ? 1.0 : -1.0;
    const double qs0 = l2_mul(sg, q0), qs1 = l2_mul(sg, q1), qs2 = l2_mul(sg, q2);
    const double kq0 = l2_add(k0, qs0), kq1 = l2_add(k1, qs1), kq2 = l2_add(k2, qs2);
    mq[g] = k_h5_m(c, mlam, plants, kq0, kq1, kq2);
    mb[g] = k_h5_m(c, mlam, plants, l2_add(kq0, l2_neg(qs0)), l2_add(kq1, l2_neg(qs1)), l2_add(kq2, l2_neg(qs2)));
    if (field != 0u) {
      const double qsa = a == 0u ? qs0 : (a == 1u ? qs1 : qs2);
      const double kqa = a == 0u ? kq0 : (a == 1u ? kq1 : kq2);
      const double ka = a == 0u ? k0 : (a == 1u ? k1 : k2);
      ou[g] = k_h5_m1(c, mlam, plants, a, ka, qsa);
      bk[g] = k_h5_m1(c, mlam, plants, a, kqa, l2_neg(qsa));
      if (g == 0) m2k = k_h5_m2(c, mlam, plants, a, ka);
    } else { ou[g] = 0.0; bk[g] = 0.0; }
  }
  // 3.1: the parts (translated), at H5_B0 and H5_B1
  const uint32_t lt = (plants & 0x30u) != 0u ? 1u : 0u;
  k_h5_parts(c, lt, field, 0x1F40400u, q0, q1, q2, k0, k1, k2);
  k_h5_parts(c, 1u - lt, field, 0x1F40600u, l2_neg(q0), l2_neg(q1), l2_neg(q2), l2_neg(k0), l2_neg(k1), l2_neg(k2));
  const uint32_t B0 = 0x1F40400u, B1 = 0x1F40600u;
  // 3.2: the partner's vertices
  M2 bm[5];
  if (plants & 0x20u) { for (int t = 0; t < 5; t++) bm[t] = ld2(c, B0 + 64u * (uint32_t)t); }
  else if (field == 0u) {
    if (plants & 8u) {
      bm[0] = adj2(ld2(c, B0)); bm[1] = adj2(ld2(c, B0 + 128u)); bm[2] = adj2(ld2(c, B0 + 64u));
      bm[3] = adj2(ld2(c, B0 + 256u)); bm[4] = adj2(ld2(c, B0 + 192u));
    } else { for (int t = 0; t < 5; t++) bm[t] = ld2(c, B1 + 64u * (uint32_t)t); }
  } else {
    bm[0] = ld2(c, B1);
    for (int t = 1; t < 5; t++) bm[t] = mcs2(-1.0, 0.0, ld2(c, B1 + 64u * (uint32_t)t));
  }
  const M2 uk = ld2(c, B0 + 320u), uq0 = ld2(c, B0 + 384u), uq1 = ld2(c, B0 + 448u);
  M2 uka, uqa0, uqa1;
  if (plants & 0x20u) { uka = uk; uqa0 = uq0; uqa1 = uq1; } else { uka = adj2(uk); uqa0 = adj2(uq0); uqa1 = adj2(uq1); }
  M4 DK, DQ[2], DD2, DO[2], DB[2];
  bdiag(DK, uk, uka); bdiag(DQ[0], uq0, uqa0); bdiag(DQ[1], uq1, uqa1);
  bdiag(DD2, ld2(c, B0), bm[0]);
  bdiag(DO[0], ld2(c, B0 + 64u), bm[1]); bdiag(DB[0], ld2(c, B0 + 128u), bm[2]);
  bdiag(DO[1], ld2(c, B0 + 192u), bm[3]); bdiag(DB[1], ld2(c, B0 + 256u), bm[4]);
  // 3.3, 3.4: E and its vertices
  M4 EK, E2K, EQ[2], EO[2], EB[2];
  fval(c, EK, mk);
  if (field != 0u) { fd1(c, E2K, mk, mk); sc4(E2K, E2K, cx(m2k, 0.0)); } else z4(E2K);
  for (int g = 0; g < 2; g++) {
    fval(c, EQ[g], mq[g]);
    if (field != 0u) {
      if ((plants & 2u) == 0u) { M4 FT; fd2(c, FT, mk, mq[g]); sc4(FT, FT, cx(l2_mul(bk[g], ou[g]), 0.0)); add4(E2K, E2K, FT); }
      fd1(c, EO[g], mk, mq[g]); sc4(EO[g], EO[g], cx(ou[g], 0.0));
      fd1(c, EB[g], mq[g], mb[g]); sc4(EB[g], EB[g], cx(bk[g], 0.0));
    } else { z4(EO[g]); z4(EB[g]); }
  }
  // 3.5
  M4 V2, OUTW[2], BACKW[2];
  if (field == 0u) {
    ede(V2, EK, DD2, EK);
    ede(OUTW[0], EQ[0], DO[0], EK);
    ede(BACKW[0], EK, DB[0], EQ[0]);
    ede(OUTW[1], EQ[1], DO[1], EK);
    ede(BACKW[1], EK, DB[1], EQ[1]);
  } else {
    ede(V2, E2K, DK, EK);
    addede(V2, EK, DD2, EK);
    addede(V2, EK, DK, E2K);
    for (int g = 0; g < 2; g++) {
      addede(V2, EB[g], DO[g], EK);
      addede(V2, EB[g], DQ[g], EO[g]);
      addede(V2, EK, DB[g], EO[g]);
      ede(OUTW[g], EO[g], DK, EK);
      addede(OUTW[g], EQ[g], DO[g], EK);
      addede(OUTW[g], EQ[g], DQ[g], EO[g]);
      ede(BACKW[g], EB[g], DQ[g], EQ[g]);
      addede(BACKW[g], EK, DB[g], EQ[g]);
      addede(BACKW[g], EK, DK, EB[g]);
    }
  }
  // 3.6, 3.7
  M4 PF0;
  const Cx l0 = filled(c, PF0, mk, uk);
  const Cx y0 = r_inv(l0.r, l0.i);
  const Cx il = cmul(cx(0.0, 1.0), y0);
  Cx x = trlast(PF0, V2);
  Cx rres = cmul(il, x);
  M4 ID4; z4(ID4); RE(ID4, 0, 0) = 1.0; RE(ID4, 1, 1) = 1.0; RE(ID4, 2, 2) = 1.0; RE(ID4, 3, 3) = 1.0;
  for (int g = 0; g < 2; g++) {
    M4 PFQ, PE, T3, T2;
    const Cx lq = filled(c, PFQ, mq[g], g == 0 ? uq0 : uq1);
    sub4(PE, ID4, PFQ);
    mul4(T3, PF0, BACKW[g]);
    mul4(T2, T3, PE);
    x = trlast(T2, OUTW[g]);
    x = cmul(il, x);
    Cx y = r_inv(l2_sub(l0.r, lq.r), l2_sub(l0.i, l2_neg(lq.i)));
    y = cmul(x, y);
    rres.r = l2_add(rres.r, y.r); rres.i = l2_add(rres.i, y.i);
    if (g == 0) {
      mul4(T2, T3, PFQ);
      x = trlast(T2, OUTW[0]);
      x = cmul(cx(0.0, 1.0), x);
      y = cmul(l0, lq);
      y = r_inv(y.r, y.i);
      y = cmul(x, y);
      rres.r = l2_sub(rres.r, y.r); rres.i = l2_sub(rres.i, y.i);
    }
  }
  H5W(0x1F40100u) = l2_bits_of(rres.r);
  H5W(0x1F40108u) = l2_bits_of(rres.i);
  uint64_t &st = H5W(0x1F40180u);
  st = (st & 0xffffffffULL) | (1ULL << 32);
  return 1u;
}

// h5_eval_box64 (SPEC_HAND5_AMEND1 section 3), on the layout's point
RG uint32_t h5r_box64(Ctx &c, uint32_t field, uint32_t plants, double lam, double q0, double q1, double q2,
                      double c0, double c1, double c2, double h0, double h1, double h2) {
  const uint64_t meta12 = c.A[(0x1F301C0u + 8u - H5_P499) >> 3];
  if ((uint32_t)(meta12 >> 32) == 0u) k_h1_consts(c);
  const uint32_t GXW = (0x1F34400u - H5_P499) >> 3, GWW = (0x1F34420u - H5_P499) >> 3;
  double r0 = 0.0, r1 = 0.0;
  for (int i = 0; i < 4; i++) {
    const double gwi = l2_f64_of(c.A[GWW + i]);
    const double k0 = l2_add(c0, l2_mul(h0, l2_f64_of(c.A[GXW + i])));
    for (int j = 0; j < 4; j++) {
      const double gwij = l2_mul(gwi, l2_f64_of(c.A[GWW + j]));
      const double k1 = l2_add(c1, l2_mul(h1, l2_f64_of(c.A[GXW + j])));
      for (int l = 0; l < 4; l++) {
        const double w = l2_mul(l2_mul(l2_mul(l2_mul(gwij, l2_f64_of(c.A[GWW + l])), h0), h1), h2);
        const double k2 = l2_add(c2, l2_mul(h2, l2_f64_of(c.A[GXW + l])));
        if (h5r_eval(c, field, plants, lam, q0, q1, q2, k0, k1, k2) != 1u) return 0u;
        r0 = l2_add(r0, l2_mul(w, l2_f64_of(H5W(0x1F40100u))));
        r1 = l2_add(r1, l2_mul(w, l2_f64_of(H5W(0x1F40108u))));
      }
    }
  }
  H5W(0x1F40100u) = l2_bits_of(r0);
  H5W(0x1F40108u) = l2_bits_of(r1);
  return 1u;
}
