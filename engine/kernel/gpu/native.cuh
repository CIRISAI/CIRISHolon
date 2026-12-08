// native.cuh -- the native layout of the L2 point (gpu/NATIVE.md). Hand-written. Included by l2gpu.cu under L2_NATIVE,
// after build/l2dev.cuh (the translated kernel), whose scalar routines it calls: k_l1_sincos, k_b2_atan2, k_b2_asin,
// k_b2_expi, k_b2_cpart, k_b2_chole, k_b2_st5, k_l1_cmul.
//
// Every f64 value this file forms is formed by the WASM kernel's own operations (c0_beat2.wat, b0_loop1.wat) on the same
// operand bits in the same order: l1_mmul, l1_mcs, l1_madd, l1_msub entry by entry as written there; constants are
// formed by bits (l2_f64_of, an inline mov.b64 the compiler cannot fold); f64 add, sub, mul, div are the C operators
// under -fmad=false (L2G4-GPU (iii) reads the PTX). What changes is where values live: temporaries and running chain
// products in registers; the step matrices, the suffix chain, WP, the vertex sums, PHI and mdel in the instance's own
// WORK words (Ctx.W, which the native path does not otherwise use).
#pragma once

#define NIN static __device__ __forceinline__
#define NDEV static __device__ __noinline__

#ifdef L2_COUNT
#define NCL(c, k) ((c).nld += (k))
#define NCS(c, k) ((c).nst += (k))
#else
#define NCL(c, k) ((void)0)
#define NCS(c, k) ((void)0)
#endif

struct NM { double m[8]; };

NIN double nk(uint64_t b) { return l2_f64_of(b); }
#define NK_0    0x0000000000000000ULL
#define NK_N0   0x8000000000000000ULL
#define NK_1    0x3ff0000000000000ULL
#define NK_M1   0xbff0000000000000ULL
#define NK_H    0x3fe0000000000000ULL
#define NK_MH   0xbfe0000000000000ULL
#define NK_2    0x4000000000000000ULL
#define NK_M2   0xc000000000000000ULL
#define NK_Q    0x3fd0000000000000ULL
#define NK_3    0x4008000000000000ULL
#define NK_C01  0x3f847ae147ae147bULL
#define NK_E13  0x3d3c25c268497682ULL
#define NK_E12  0x3d719799812dea11ULL
#define NK_C02  0x3f947ae147ae147bULL
#define NK_E14  0x3d06849b86a12b9bULL

// ---- the matrix operations of b0_loop1.wat, in registers

// $l1_mmul: d = a b, (A B)_ij = A_i0 B_0j + A_i1 B_1j, the two complex products formed first
NIN NM nm_mul(const NM &a, const NM &b) {
  NM d;
  d.m[0] = l2_add(l2_sub(l2_mul(a.m[0], b.m[0]), l2_mul(a.m[1], b.m[1])), l2_sub(l2_mul(a.m[2], b.m[4]), l2_mul(a.m[3], b.m[5])));
  d.m[1] = l2_add(l2_add(l2_mul(a.m[0], b.m[1]), l2_mul(a.m[1], b.m[0])), l2_add(l2_mul(a.m[2], b.m[5]), l2_mul(a.m[3], b.m[4])));
  d.m[2] = l2_add(l2_sub(l2_mul(a.m[0], b.m[2]), l2_mul(a.m[1], b.m[3])), l2_sub(l2_mul(a.m[2], b.m[6]), l2_mul(a.m[3], b.m[7])));
  d.m[3] = l2_add(l2_add(l2_mul(a.m[0], b.m[3]), l2_mul(a.m[1], b.m[2])), l2_add(l2_mul(a.m[2], b.m[7]), l2_mul(a.m[3], b.m[6])));
  d.m[4] = l2_add(l2_sub(l2_mul(a.m[4], b.m[0]), l2_mul(a.m[5], b.m[1])), l2_sub(l2_mul(a.m[6], b.m[4]), l2_mul(a.m[7], b.m[5])));
  d.m[5] = l2_add(l2_add(l2_mul(a.m[4], b.m[1]), l2_mul(a.m[5], b.m[0])), l2_add(l2_mul(a.m[6], b.m[5]), l2_mul(a.m[7], b.m[4])));
  d.m[6] = l2_add(l2_sub(l2_mul(a.m[4], b.m[2]), l2_mul(a.m[5], b.m[3])), l2_sub(l2_mul(a.m[6], b.m[6]), l2_mul(a.m[7], b.m[7])));
  d.m[7] = l2_add(l2_add(l2_mul(a.m[4], b.m[3]), l2_mul(a.m[5], b.m[2])), l2_add(l2_mul(a.m[6], b.m[7]), l2_mul(a.m[7], b.m[6])));
  return d;
}
// $l1_mcs: d = c a, each entry the complex product (cr ar - ci ai, cr ai + ci ar)
NIN NM nm_cs(double cr, double ci, const NM &a) {
  NM d;
#pragma unroll
  for (int k = 0; k < 8; k += 2) {
    d.m[k] = l2_sub(l2_mul(cr, a.m[k]), l2_mul(ci, a.m[k + 1]));
    d.m[k + 1] = l2_add(l2_mul(cr, a.m[k + 1]), l2_mul(ci, a.m[k]));
  }
  return d;
}
NIN NM nm_add(const NM &a, const NM &b) { NM d;
#pragma unroll
  for (int k = 0; k < 8; k++) d.m[k] = l2_add(a.m[k], b.m[k]); return d; }
NIN NM nm_sub(const NM &a, const NM &b) { NM d;
#pragma unroll
  for (int k = 0; k < 8; k++) d.m[k] = l2_sub(a.m[k], b.m[k]); return d; }

// the constant matrices of $b2_consts, by bits: id, sigma_0, sigma_1, sigma_2, zero
NIN NM nm_bits(uint64_t a0, uint64_t a1, uint64_t a2, uint64_t a3, uint64_t a4, uint64_t a5, uint64_t a6, uint64_t a7) {
  NM d; d.m[0] = nk(a0); d.m[1] = nk(a1); d.m[2] = nk(a2); d.m[3] = nk(a3);
  d.m[4] = nk(a4); d.m[5] = nk(a5); d.m[6] = nk(a6); d.m[7] = nk(a7); return d;
}
NIN NM nm_id() { return nm_bits(NK_1, NK_0, NK_0, NK_0, NK_0, NK_0, NK_1, NK_0); }
NIN NM nm_zero() { return nm_bits(NK_0, NK_0, NK_0, NK_0, NK_0, NK_0, NK_0, NK_0); }
NIN NM nm_sig(uint32_t ax) {
  // sigma_0 = [[0, 1], [1, 0]]; sigma_1 = [[0, (-0, -1)], [(0, 1), 0]]; sigma_2 = [[1, 0], [0, (-1, -0)]]
  if (ax == 0u) return nm_bits(NK_0, NK_0, NK_1, NK_0, NK_1, NK_0, NK_0, NK_0);
  if (ax == 1u) return nm_bits(NK_0, NK_0, NK_N0, NK_M1, NK_0, NK_1, NK_0, NK_0);
  return nm_bits(NK_1, NK_0, NK_0, NK_0, NK_0, NK_0, NK_M1, NK_N0);
}

// ---- the instance's WORK words (Ctx.W), as the native layout uses them (words of 8 bytes; a matrix is 8 words)
#define NMAXN    36u                       // the longest list $b2_xs serves (37 chain matrices)
#define NROLES   9u                        // the vectors' roles, below
#define NW_POOL  0u                        // step matrices: base role r, entry t at (r n + t); stencil role r at ((9 + r) n + t)
#define NW_SUF   (NW_POOL + 8u * 18u * NMAXN)
#define NW_WP    (NW_SUF + 8u * (NMAXN + 1u))
#define NW_SPO   (NW_WP + 8u * NMAXN)
#define NW_SPI   (NW_SPO + 8u * 12u)
#define NW_PHIO  (NW_SPI + 8u * 12u)
#define NW_PHII  (NW_PHIO + 8u * 4u)
#define NW_MDEL  (NW_PHII + 8u * 4u)
#define NW_PU    (NW_MDEL + 8u * 7u)
#define NW_PL    (NW_PU + 8u)
#define NW_CONT  (NW_PL + 8u)
#define NW_BIDX  (NW_CONT + 8u)            // a word an index: base role r, entry t at r NMAXN + t
#define NW_CUR   (NW_BIDX + NROLES * NMAXN)
#define NW_RV    (NW_CUR + NROLES * NMAXN)  // the roles' vectors, 3 words a role
#define NW_END   (NW_RV + 3u * NROLES)
static_assert(NW_END <= L2_WWORDS, "native layout exceeds WORK");

NIN NM nld(Ctx &c, uint32_t w) { NM r; NCL(c, 8);
#pragma unroll
  for (int k = 0; k < 8; k++) r.m[k] = l2_f64_of(c.W[w + k]); return r; }
NIN void nst(Ctx &c, uint32_t w, const NM &x) { NCS(c, 8);
#pragma unroll
  for (int k = 0; k < 8; k++) c.W[w + k] = l2_bits_of(x.m[k]); }
NIN uint32_t nldi(Ctx &c, uint32_t w) { NCL(c, 1); return (uint32_t)c.W[w]; }
NIN void nsti(Ctx &c, uint32_t w, uint32_t v) { NCS(c, 1); c.W[w] = v; }

// the list ($B_LIST in the image: axis i32 +0, frame i32 +4, alpha f64 +8, 16 bytes an entry; image word 96 + 2 t)
NIN uint32_t n_ax(Ctx &c, uint32_t t) { NCL(c, 1); return (uint32_t)c.img[96u + 2u * t]; }
NIN uint32_t n_fr(Ctx &c, uint32_t t) { NCL(c, 1); return (uint32_t)(c.img[96u + 2u * t] >> 32); }
NIN double n_al(Ctx &c, uint32_t t) { NCL(c, 1); return l2_f64_of(c.img[97u + 2u * t]); }

// the world's constants a point needs, read once
struct NWorld {
  uint32_t n, ng, wr;
  uint32_t rs[4], re[4];
  double N;
};
NIN void n_world(Ctx &c, NWorld &w) {
  w.n = l2_ld_i32(c, L2_H2 + 12u);
  w.wr = l2_ld_i32(c, L2_H2 + 20u);
  w.N = l2_cvt_s32(l2_ld_i32(c, L2_H2 + 24u));
  if (w.n == 0u || w.n > NMAXN) l2_trap(c, 7);
  // $b2_runs: runs of equal frames, [s, t)
  uint32_t s = 0, r = 0;
  for (uint32_t t = 1; t <= w.n; t++) {
    if (t == w.n || n_fr(c, t) != n_fr(c, s)) {
      if (r >= 4u) l2_trap(c, 7);
      w.rs[r] = s; w.re[r] = t; r++; s = t;
    }
  }
  w.ng = r;
}

// ---- lorentz3::step ($b2_step) in registers: X = id (cos, 0) + sigma_ax (0, -sin); order 1: (sigma X) (0, -a)
NDEV NM n_step(Ctx &c, uint32_t t, double cc, uint32_t ord) {
  const double a = n_al(c, t);
  const uint32_t ax = n_ax(c, t);
#ifdef PLANT_GP1
  const R_f64_f64 sc = gp1_sincos(c, l2_mul(a, cc));
#else
  const R_f64_f64 sc = k_l1_sincos(c, l2_mul(a, cc));
#endif
  const double s = sc.r0, co = sc.r1;
  const NM S = nm_sig(ax);
  const NM TA = nm_cs(co, nk(NK_0), nm_id());
  const NM TB = nm_cs(nk(NK_0), l2_neg(s), S);
  NM D = nm_add(TA, TB);
  if (ord == 1u) { const NM TC = nm_mul(S, D); D = nm_cs(nk(NK_0), l2_neg(a), TC); }
  if (ord == 2u) { D = nm_cs(l2_mul(l2_neg(a), a), nk(NK_0), D); }
  return D;
}

// ---- the roles: the vectors whose step matrices a point reads, each formed as the WASM kernel forms it
//   0 M = -l ($b2_steps)            1 A = p + (-l) (in-vertex PRE)  2 K = p - l (out-vertex SUF)
//   3 B = p (in-vertex SUF, WP)     4 D = (p - l) + l (out PRE)     5 F = p + l (the contact's X(p + l))
//   6 C = p + 0.5 (-l), order 1     7 E = (p - l) + 0.5 l, order 1  8 G = p + 0.5 l, order 1 (the contact's X')
#define R_M 0u
#define R_A 1u
#define R_K 2u
#define R_B 3u
#define R_D 4u
#define R_F 5u
#define R_C 6u
#define R_E 7u
#define R_G 8u
NIN uint32_t n_ord(uint32_t r) { return r >= 6u ? 1u : 0u; }
// component a of role r from p_a and l_a ($b2_vset's operands in loop_prep, presuf, subterms, contact)
NIN double n_role(uint32_t r, double p, double l) {
  const double nl = l2_neg(l);
  switch (r) {
    case R_M: return nl;
    case R_A: return l2_add(p, nl);
    case R_K: return l2_sub(p, l);
    case R_B: return p;
    case R_D: return l2_add(l2_sub(p, l), l);
    case R_F: return l2_add(p, l);
    case R_C: return l2_add(p, l2_mul(nk(NK_H), nl));
    case R_E: return l2_add(l2_sub(p, l), l2_mul(nk(NK_H), l));
    default:  return l2_add(p, l2_mul(nk(NK_H), l));
  }
}

// resolve the base roles r0 .. 8 at p (every t): a role whose component has the bits of an earlier role's (same order)
// names that role's matrix, else its own is formed. Writes BIDX and CUR.
NDEV void n_resolve_base(Ctx &c, const NWorld &W, const double *p, const double *l, uint32_t r0) {
  for (uint32_t r = r0; r < NROLES; r++)
    for (uint32_t a = 0; a < 3u; a++) { NCS(c, 1); c.W[NW_RV + 3u * r + a] = l2_bits_of(n_role(r, p[a], l[a])); }
  for (uint32_t t = 0; t < W.n; t++) {
    const uint32_t ax = n_ax(c, t);
    for (uint32_t r = r0; r < NROLES; r++) {
      NCL(c, 1);
      const uint64_t kb = c.W[NW_RV + 3u * r + ax];
      uint32_t idx = 0xffffffffu;
      for (uint32_t q = r0; q < r; q++) {
        NCL(c, 1);
        if (n_ord(q) == n_ord(r) && c.W[NW_RV + 3u * q + ax] == kb) { idx = nldi(c, NW_BIDX + q * NMAXN + t); break; }
      }
      if (idx == 0xffffffffu) {
        idx = NW_POOL + 8u * (r * W.n + t);
        nst(c, idx, n_step(c, t, l2_f64_of(kb), n_ord(r)));
      }
      nsti(c, NW_BIDX + r * NMAXN + t, idx);
      nsti(c, NW_CUR + r * NMAXN + t, idx);
    }
  }
}
// the stencil point p = h e_j: components off axis j are the base's (the same operations on the same operands); the t
// with axis j are resolved again among the stencil's own roles
NDEV void n_resolve_axis(Ctx &c, const NWorld &W, uint32_t j, double pj, double lj) {
  double v[NROLES];
#pragma unroll
  for (uint32_t r = 1; r < NROLES; r++) v[r] = n_role(r, pj, lj);
  for (uint32_t t = 0; t < W.n; t++) {
    if (n_ax(c, t) != j) continue;
#pragma unroll
    for (uint32_t r = 1; r < NROLES; r++) {
      uint32_t idx = 0xffffffffu;
#pragma unroll
      for (uint32_t q = 1; q < r; q++)
        if (idx == 0xffffffffu && n_ord(q) == n_ord(r) && l2_bits_of(v[q]) == l2_bits_of(v[r])) idx = nldi(c, NW_CUR + q * NMAXN + t);
      if (idx == 0xffffffffu) {
        idx = NW_POOL + 8u * ((9u + r) * W.n + t);
        nst(c, idx, n_step(c, t, v[r], n_ord(r)));
      }
      nsti(c, NW_CUR + r * NMAXN + t, idx);
    }
  }
}
// back to the base for axis j
NIN void n_restore_axis(Ctx &c, const NWorld &W, uint32_t j) {
  for (uint32_t t = 0; t < W.n; t++) {
    if (n_ax(c, t) != j) continue;
    for (uint32_t r = 1; r < NROLES; r++) nsti(c, NW_CUR + r * NMAXN + t, nldi(c, NW_BIDX + r * NMAXN + t));
  }
}
NIN NM n_mat(Ctx &c, uint32_t r, uint32_t t) { return nld(c, nldi(c, NW_CUR + r * NMAXN + t)); }

// ---- walk_matrix over a role's matrices: d = id X_0 X_1 ...
NIN NM n_walk(Ctx &c, const NWorld &W, uint32_t r) {
  NM d = nm_id();
  for (uint32_t t = 0; t < W.n; t++) d = nm_mul(d, n_mat(c, r, t));
  return d;
}

// ---- one vertex of loop_prep: presuf, sub_terms and the run sums in one pass. PRE_t over role rP, SUF_t over role rS,
// T_s = (PRE_s X'_s) SUF_{s+1} over role rT (order 1), added into SP[b][axis s] from the zero matrix in s order; at each
// run's first entry s, PHI[b] = (0, -1) W_s with W_s = PRE_s SUF_s (the zero matrix for run 0 of a wrapped list).
// Returns PRE_n.
NDEV NM n_vertex(Ctx &c, const NWorld &W, uint32_t rP, uint32_t rS, uint32_t rT, uint32_t wSP, uint32_t wPHI) {
  const uint32_t n = W.n;
  NM S = nm_id();
  nst(c, NW_SUF + 8u * n, S);
  for (uint32_t t = n; t-- > 0;) { S = nm_mul(n_mat(c, rS, t), S); nst(c, NW_SUF + 8u * t, S); }
  NM P = nm_id();
  uint32_t b = 0;
  for (uint32_t s = 0; s < n; s++) {
    if (s == W.rs[b]) {
      if (W.wr != 0u && b == 0u) nst(c, wPHI + 8u * b, nm_zero());
      else nst(c, wPHI + 8u * b, nm_cs(nk(NK_0), nk(NK_M1), nm_mul(P, nld(c, NW_SUF + 8u * s))));
      for (uint32_t a = 0; a < 3u; a++) nst(c, wSP + 8u * (3u * b + a), nm_zero());
    }
    const NM T1 = nm_mul(P, n_mat(c, rT, s));
    const NM T = nm_mul(T1, nld(c, NW_SUF + 8u * (s + 1u)));
    const uint32_t pa = wSP + 8u * (3u * b + n_ax(c, s));
    nst(c, pa, nm_sub(nld(c, pa), T));
    P = nm_mul(P, n_mat(c, rP, s));
    if (s + 1u == W.re[b]) b++;
  }
  return P;
}

struct NBand { double lur, lui, llr, lli; };
// band_l from walk(k) at m: PU, PL into WORK; LU = exp_i(-om), LL = exp_i(om)
NDEV NBand n_band(Ctx &c, const NM &m) {
  const double v0 = l2_mul(nk(NK_MH), l2_add(m.m[3], m.m[5]));
  const double v1 = l2_mul(nk(NK_H), l2_sub(m.m[4], m.m[2]));
  const double v2 = l2_mul(nk(NK_H), l2_sub(m.m[7], m.m[1]));
  const double s = l2_mul(nk(NK_H), l2_add(m.m[0], m.m[6]));
  const double vn = l2_sqrt(l2_add(l2_add(l2_mul(v0, v0), l2_mul(v1, v1)), l2_mul(v2, v2)));
  double n0, n1, n2;
  if (vn > nk(NK_E14)) { n0 = l2_div(v0, vn); n1 = l2_div(v1, vn); n2 = l2_div(v2, vn); }
  else { n0 = nk(NK_0); n1 = nk(NK_0); n2 = nk(NK_1); }
  NM NS = nm_zero();
  NS = nm_add(NS, nm_cs(n0, nk(NK_0), nm_sig(0)));
  NS = nm_add(NS, nm_cs(n1, nk(NK_0), nm_sig(1)));
  NS = nm_add(NS, nm_cs(n2, nk(NK_0), nm_sig(2)));
  const double om = k_b2_atan2(c, vn, s);
  nst(c, NW_PU, nm_cs(nk(NK_H), nk(NK_0), nm_add(nm_id(), NS)));
  nst(c, NW_PL, nm_cs(nk(NK_H), nk(NK_0), nm_sub(nm_id(), NS)));
  const R_f64_f64 lu = k_b2_expi(c, l2_neg(om));
  const R_f64_f64 ll = k_b2_expi(c, om);
  return NBand{lu.r0, lu.r1, ll.r0, ll.r1};
}

// loop_impl_w's part that does not read zb: both vertices and the band (in-vertex first, as $b2_loop_prep)
NIN NBand n_loop_prep(Ctx &c, const NWorld &W) {
  const NM pre = n_vertex(c, W, R_A, R_B, R_C, NW_SPI, NW_PHII);
  const NBand bd = n_band(c, pre);
  n_vertex(c, W, R_D, R_K, R_E, NW_SPO, NW_PHIO);
  return bd;
}

// mdel at zb and the contraction ($b2_loop_contract): TOT
NDEV NM n_loop_contract(Ctx &c, const NWorld &W, const NBand &bd, double zb, double w, double sh) {
  const int ng = (int)W.ng;
  const NM PU = nld(c, NW_PU), PL = nld(c, NW_PL);
  for (int d = 1 - ng; d <= ng - 1; d++) {
    const R_f64_f64 cu = k_b2_cpart(c, w, sh, zb, bd.lur, bd.lui, (uint32_t)d);
    const R_f64_f64 cl = k_b2_chole(c, w, sh, zb, bd.llr, bd.lli, (uint32_t)d);
    nst(c, NW_MDEL + 8u * (uint32_t)(d + ng - 1), nm_add(nm_cs(cu.r0, cu.r1, PU), nm_cs(cl.r0, cl.r1, PL)));
  }
  NM TOT = nm_zero();
  for (int bo = 0; bo < ng; bo++) {
    for (int bi = 0; bi < ng; bi++) {
      const NM mm = nld(c, NW_MDEL + 8u * (uint32_t)(bi - bo + ng - 1));
      TOT = nm_sub(TOT, nm_mul(nm_mul(nld(c, NW_PHIO + 8u * bo), mm), nld(c, NW_PHII + 8u * bi)));
      for (uint32_t a = 0; a < 3u; a++)
        TOT = nm_add(TOT, nm_mul(nm_mul(nld(c, NW_SPO + 8u * (3u * bo + a)), mm), nld(c, NW_SPI + 8u * (3u * bi + a))));
    }
  }
  return TOT;
}

// contact_w ($b2_contact): CONT into WORK. c0 = 0.5 N - 0.5 sum a^2, d0 = 0.25 / sin(w / 2)
NDEV void n_contact(Ctx &c, const NWorld &W, double c0, double d0) {
  const uint32_t n = W.n;
  NM Wp = nm_id();
  for (uint32_t t = 0; t < n; t++) { nst(c, NW_WP + 8u * t, Wp); Wp = nm_mul(Wp, n_mat(c, R_B, t)); }
  NM CONT = nm_cs(c0, nk(NK_0), Wp);
  for (uint32_t b = 0; b < W.ng; b++) {
#ifdef PLANT_LP14
    uint32_t pc = 0;  // PLANT LP14: the second same-axis pair of each run left out
#endif
    for (uint32_t s = W.rs[b]; s < W.re[b]; s++) {
      const uint32_t axs = n_ax(c, s);
      for (uint32_t sp = s + 1u; sp < W.re[b]; sp++) {
        if (axs != n_ax(c, sp)) continue;
        NM R = nm_mul(nld(c, NW_WP + 8u * s), n_mat(c, R_G, s));
        for (uint32_t t = s + 1u; t < sp; t++) R = nm_mul(R, n_mat(c, R_F, t));
        R = nm_mul(R, n_mat(c, R_G, sp));
        for (uint32_t t = sp + 1u; t < n; t++) R = nm_mul(R, n_mat(c, R_B, t));
#ifdef PLANT_LP14
        pc++;
        if (pc != 2u) CONT = nm_add(CONT, R);
#else
        CONT = nm_add(CONT, R);
#endif
      }
    }
  }
  nst(c, NW_CONT, nm_cs(d0, nk(NK_0), CONT));
}

// half_tr(M) = tr(M) (0.5, 0) by C::mul
NIN R_f64_f64 n_halftr(Ctx &c, const NM &m) {
  return k_l1_cmul(c, l2_add(m.m[0], m.m[6]), l2_add(m.m[1], m.m[7]), nk(NK_H), nk(NK_0));
}

// what every Sigma of a point shares: w, sin(w / 2), c0, d0
struct NPt { double w, sh, c0, d0; };
NIN void n_shared(Ctx &c, const NWorld &W, NPt &q) {
  q.sh = k_l1_sincos(c, l2_div(q.w, nk(NK_2))).r0;
  double a2 = nk(NK_0);
  for (uint32_t t = 0; t < W.n; t++) { const double al = n_al(c, t); a2 = l2_add(a2, l2_mul(al, al)); }
  q.c0 = l2_sub(l2_mul(nk(NK_H), W.N), l2_mul(nk(NK_H), a2));
  q.d0 = l2_div(nk(NK_Q), q.sh);
}

// photon_w_band(l): walk(l / 2), formed and multiplied in registers
NDEV double n_photon(Ctx &c, const NWorld &W, const double *l) {
  NM d = nm_id();
  for (uint32_t t = 0; t < W.n; t++) d = nm_mul(d, n_step(c, t, l2_mul(nk(NK_H), l[n_ax(c, t)]), 0u));
  const double s = l2_mul(nk(NK_H), l2_add(d.m[0], d.m[6]));
  double x = l2_sub(nk(NK_1), l2_mul(s, s));
  if (!(x > nk(NK_0))) x = nk(NK_0);
  x = l2_sqrt(x);
  if (!(x < nk(NK_1))) x = nk(NK_1);
  return l2_div(l2_mul(nk(NK_2), k_b2_asin(c, x)), W.N);
}

// sigma_total_band at the prepared roles: SIG
NIN NM n_sig_w(Ctx &c, const NWorld &W, const NPt &q, double zb) {
  const NBand bd = n_loop_prep(c, W);
  const NM TOT = n_loop_contract(c, W, bd, zb, q.w, q.sh);
  n_contact(c, W, q.c0, q.d0);
  return nm_add(TOT, nld(c, NW_CONT));
}

// the point ($b2_point): l; OUT[0..10] into the instance's OUT words
NDEV void n_point(Ctx &c, double l0, double l1, double l2) {
  NWorld W; n_world(c, W);
  const double l[3] = {l0, l1, l2};
  const double p0[3] = {nk(NK_0), nk(NK_0), nk(NK_0)};
  n_resolve_base(c, W, p0, l, R_M);
  NPt q;
  q.w = n_photon(c, W, l);
  // steps(l): walk(-l)
  double hz, hp;
  {
    const double wb = l2_mul(W.N, q.w);
    const NM m = n_walk(c, W, R_M);
    const double v0 = l2_mul(nk(NK_MH), l2_add(m.m[3], m.m[5]));
    const double v1 = l2_mul(nk(NK_H), l2_sub(m.m[4], m.m[2]));
    const double v2 = l2_mul(nk(NK_H), l2_sub(m.m[7], m.m[1]));
    const double s = l2_mul(nk(NK_H), l2_add(m.m[0], m.m[6]));
    const double vn = l2_sqrt(l2_add(l2_add(l2_mul(v0, v0), l2_mul(v1, v1)), l2_mul(v2, v2)));
    const double om = k_b2_atan2(c, vn, s);
    const double t = l2_add(wb, om);
    double x = l2_sub(l2_mul(nk(NK_2), l2_f64_of(L2G_L2_PI)), t);
    double rho = t;
    if (!(t < x)) rho = x;
    if (!(rho > nk(NK_0))) rho = nk(NK_0);
    hz = l2_mul(nk(NK_C01), rho);
    if (hz < nk(NK_E13)) hz = nk(NK_E13);
    if (hz > nk(NK_C02)) hz = nk(NK_C02);
    x = vn;
    if (!(vn < rho)) x = rho;
    hp = l2_mul(nk(NK_C01), x);
    if (hp < nk(NK_E12)) hp = nk(NK_E12);
    if (hp > nk(NK_C02)) hp = nk(NK_C02);
    // SPEC_L2_AMEND3: times the rule's fac (header +112), the product after the clamp
    const double fac = l2_ld_f64(c, L2_H2 + 112u);
    hz = l2_mul(hz, fac);
    hp = l2_mul(hp, fac);
  }
  n_shared(c, W, q);
  const double bdiv = l2_ld_f64(c, L2_H2 + 32u);
  // the Z stencil at p = 0: vertices, band and contact once, mdel and the contraction per Z
  const NBand bd = n_loop_prep(c, W);
  n_contact(c, W, q.c0, q.d0);
  double zv[8];
  {
    const double zs[4] = {l2_add(nk(NK_1), l2_mul(nk(NK_2), hz)), l2_add(nk(NK_1), hz), l2_sub(nk(NK_1), hz),
                          l2_sub(nk(NK_1), l2_mul(nk(NK_2), hz))};
    for (int k = 0; k < 4; k++) {
      const NM SIG = nm_add(n_loop_contract(c, W, bd, zs[k], q.w, q.sh), nld(c, NW_CONT));
      const R_f64_f64 h = n_halftr(c, SIG);
      zv[2 * k] = h.r0; zv[2 * k + 1] = h.r1;
    }
  }
  const double a = k_b2_st5(c, zv[0], zv[1], zv[2], zv[3], zv[4], zv[5], zv[6], zv[7], hz).r0;
  double out[3];
  for (uint32_t j = 0; j < 3u; j++) {
    double pv[8];
    for (uint32_t k = 0; k < 4u; k++) {
      const double pj = k == 0u ? l2_mul(nk(NK_2), hp) : k == 1u ? hp : k == 2u ? l2_neg(hp) : l2_mul(nk(NK_M2), hp);
      n_resolve_axis(c, W, j, pj, l[j]);
      const NM SIG = n_sig_w(c, W, q, nk(NK_1));
      const R_f64_f64 h = n_halftr(c, nm_mul(nm_sig(j), SIG));  // comp(SIG, j + 1)
      pv[2 * k] = h.r0; pv[2 * k + 1] = h.r1;
    }
    n_restore_axis(c, W, j);
    const R_f64_f64 f = k_b2_st5(c, pv[0], pv[1], pv[2], pv[3], pv[4], pv[5], pv[6], pv[7], hp);
    out[j] = l2_add(a, l2_div(l2_neg(f.r1), bdiv));
  }
  // the quadrupole
  const double r2 = l2_add(l2_add(l2_mul(l0, l0), l2_mul(l1, l1)), l2_mul(l2, l2));
  const double r5 = l2_mul(l2_mul(r2, r2), l2_sqrt(r2));
  NCS(c, 10);
  for (uint32_t j = 0; j < 3u; j++) c.H[32u + j] = l2_bits_of(out[j]);
  c.H[35] = NK_1;
  for (uint32_t j = 0; j < 3u; j++)
    c.H[36u + j] = l2_bits_of(l2_div(l2_mul(nk(NK_Q), l2_sub(r2, l2_mul(l2_mul(nk(NK_3), l[j]), l[j]))), r5));
  c.H[39] = NK_0;
  c.H[40] = l2_bits_of(hz);
  c.H[41] = l2_bits_of(hp);
}

// l2_sigma(z, p, l): the roles at p, the photon, one Sigma, comp_0 .. comp_3 into OUT
NDEV void n_sigma(Ctx &c, double z, double p0, double p1, double p2, double l0, double l1, double l2) {
  NWorld W; n_world(c, W);
  const double l[3] = {l0, l1, l2}, p[3] = {p0, p1, p2};
  n_resolve_base(c, W, p, l, R_A);
  NPt q;
  q.w = n_photon(c, W, l);
  n_shared(c, W, q);
  const NM SIG = n_sig_w(c, W, q, z);
  NCS(c, 8);
  for (uint32_t i = 0; i < 4u; i++) {
    const R_f64_f64 h = n_halftr(c, nm_mul(i == 0u ? nm_id() : nm_sig(i - 1u), SIG));
    c.H[32u + 2u * i] = l2_bits_of(h.r0);
    c.H[33u + 2u * i] = l2_bits_of(h.r1);
  }
}
