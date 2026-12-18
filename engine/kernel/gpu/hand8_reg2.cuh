// hand8_reg2.cuh -- SPEC_HAND8_MASS's light fork of hand5_reg2.cuh (the register layout's second form): the form selector f
// on the masses (h8* below, h8/e0_hand5f.wat's $h8_* line for line), h8r2_eval taking f; at f = 0 every line is hand5_reg2.cuh's.
// hand5_reg2.cuh -- the HAND-5 point in a register layout, second form (SPEC_HAND5_GPU_AMEND1): hand5_reg.cuh's
// h5-level code with the lists' parts (h5_parts of h5/e0_hand5.wat and the HAND-1 routines it calls in
// src/d0_hand1.wat) and the masses (h5_m, h5_m1, h5_m2, h1_turn_g) written by hand as well. Every f64 operation is the
// kernel's, in its order; values the kernel keeps on pages 499 and 500 are kept in registers and per-thread arrays. The
// one translated routine is $l1_sincos (k_l1_sincos), which touches no memory. The kernel's caches (the step cache's
// reuse when a component is bit-equal, the cached list) are kept where they save work and give the same bits.
// Included by hand5_native.cuh under H5_LAYOUT_REG2, after hand5_reg.cuh.
#pragma once

// ---- the lists (h1_load_list): list 0 is beat_list, list 1 beat_rev_list; 15 sub-steps, slots 0, 5, 10
struct H5List { int ax[15]; int fr[15]; double al[15]; int nax[3]; int axs[3][5]; };
RG void h5l_frame(H5List &L, int &at, int o0, int o1, int o2, int fr) {
  const int o[5] = {o0, o1, o2, o1, o0};
  const double a[5] = {0.5, 0.5, 1.0, 0.5, 0.5};
  for (int i = 0; i < 5; i++) { L.ax[at] = o[i]; L.fr[at] = fr; L.al[at] = a[i]; at++; }
}
RG void h5l_load(H5List &L, int id) {
  int at = 0;
  if (id == 0) { h5l_frame(L, at, 2, 0, 1, 0); h5l_frame(L, at, 1, 2, 0, 1); h5l_frame(L, at, 0, 1, 2, 2); }
  else { h5l_frame(L, at, 0, 1, 2, 2); h5l_frame(L, at, 1, 2, 0, 1); h5l_frame(L, at, 2, 0, 1, 0); }
  for (int a = 0; a < 3; a++) L.nax[a] = 0;
  for (int t = 0; t < 15; t++) { const int a = L.ax[t]; L.axs[a][L.nax[a]++] = t; }
}
#define H5N 15
#define H5NSLOTS 3
RG int h5l_slot(int i) { return 5 * i; }

// ---- 2 by 2 helpers of b0_loop1.wat and d0_hand1.wat
RG M2 m2zero() { M2 d; for (int k = 0; k < 8; k++) d.v[k] = 0.0; return d; }
RG M2 m2id() { M2 d = m2zero(); d.v[0] = 1.0; d.v[6] = 1.0; return d; }
// sigma_a as h1_consts writes them (sigma_1's -I is (-0.0, -1.0); sigma_2's -1 is (-1.0, -0.0))
RG M2 m2sig(int a) {
  M2 d = m2zero();
  if (a == 0) { d.v[2] = 1.0; d.v[4] = 1.0; }
  else if (a == 1) { d.v[2] = -0.0; d.v[3] = -1.0; d.v[5] = 1.0; }
  else { d.v[0] = 1.0; d.v[6] = -1.0; d.v[7] = -0.0; }
  return d;
}
RG M2 msub2(const M2 &a, const M2 &b) { M2 d; for (int k = 0; k < 8; k++) d.v[k] = l2_sub(a.v[k], b.v[k]); return d; }
// l1_mmul
RG M2 mmul2(const M2 &a, const M2 &b) {
  M2 d;
  const double *A = a.v, *B = b.v;
  d.v[0] = l2_add(l2_sub(l2_mul(A[0], B[0]), l2_mul(A[1], B[1])), l2_sub(l2_mul(A[2], B[4]), l2_mul(A[3], B[5])));
  d.v[1] = l2_add(l2_add(l2_mul(A[0], B[1]), l2_mul(A[1], B[0])), l2_add(l2_mul(A[2], B[5]), l2_mul(A[3], B[4])));
  d.v[2] = l2_add(l2_sub(l2_mul(A[0], B[2]), l2_mul(A[1], B[3])), l2_sub(l2_mul(A[2], B[6]), l2_mul(A[3], B[7])));
  d.v[3] = l2_add(l2_add(l2_mul(A[0], B[3]), l2_mul(A[1], B[2])), l2_add(l2_mul(A[2], B[7]), l2_mul(A[3], B[6])));
  d.v[4] = l2_add(l2_sub(l2_mul(A[4], B[0]), l2_mul(A[5], B[1])), l2_sub(l2_mul(A[6], B[4]), l2_mul(A[7], B[5])));
  d.v[5] = l2_add(l2_add(l2_mul(A[4], B[1]), l2_mul(A[5], B[0])), l2_add(l2_mul(A[6], B[5]), l2_mul(A[7], B[4])));
  d.v[6] = l2_add(l2_sub(l2_mul(A[4], B[2]), l2_mul(A[5], B[3])), l2_sub(l2_mul(A[6], B[6]), l2_mul(A[7], B[7])));
  d.v[7] = l2_add(l2_add(l2_mul(A[4], B[3]), l2_mul(A[5], B[2])), l2_add(l2_mul(A[6], B[7]), l2_mul(A[7], B[6])));
  return d;
}
// h1_step0_direct: cos(a c) I - i sin(a c) sigma_ax, with the kernel's + 0.0 terms
RG M2 step0(Ctx &c, int ax, double a, double cc) {
  const R_f64_f64 sc = k_l1_sincos(c, l2_mul(a, cc));
  const double s = sc.r0, co = sc.r1, ns = l2_neg(s);
  M2 d;
  if (ax == 0) {
    d.v[0] = l2_add(co, 0.0); d.v[1] = 0.0; d.v[2] = 0.0; d.v[3] = l2_add(0.0, ns);
    d.v[4] = 0.0; d.v[5] = l2_add(0.0, ns); d.v[6] = l2_add(co, 0.0); d.v[7] = 0.0;
  } else if (ax == 1) {
    d.v[0] = l2_add(co, 0.0); d.v[1] = 0.0; d.v[2] = l2_add(0.0, ns); d.v[3] = 0.0;
    d.v[4] = l2_add(0.0, s); d.v[5] = 0.0; d.v[6] = l2_add(co, 0.0); d.v[7] = 0.0;
  } else {
    d.v[0] = l2_add(co, 0.0); d.v[1] = l2_add(0.0, ns); d.v[2] = 0.0; d.v[3] = 0.0;
    d.v[4] = 0.0; d.v[5] = 0.0; d.v[6] = l2_add(co, 0.0); d.v[7] = l2_add(0.0, s);
  }
  return d;
}
// h1_step_ax with ord 1 or 2
RG M2 stepax(Ctx &c, int ax, double a, double cc, int ord) {
  M2 d = step0(c, ax, a, cc);
  if (ord == 1) { const M2 t = mmul2(m2sig(ax), d); d = mcs2(0.0, l2_neg(a), t); }
  if (ord == 2) d = mcs2(l2_mul(l2_neg(a), a), 0.0, d);
  return d;
}
// h1_mmul_step: d = A X, X an order-0 step on axis ax
RG M2 mmulstep(const M2 &A, const M2 &X, int ax) {
  const double a0r = A.v[0], a0i = A.v[1], a1r = A.v[2], a1i = A.v[3], a2r = A.v[4], a2i = A.v[5], a3r = A.v[6], a3i = A.v[7];
  const double co = X.v[0];
  M2 d;
  if (ax == 0) {
    const double ns = X.v[3];
    d.v[0] = l2_sub(l2_mul(a0r, co), l2_mul(a1i, ns)); d.v[1] = l2_add(l2_mul(a0i, co), l2_mul(a1r, ns));
    d.v[2] = l2_sub(l2_mul(a1r, co), l2_mul(a0i, ns)); d.v[3] = l2_add(l2_mul(a0r, ns), l2_mul(a1i, co));
    d.v[4] = l2_sub(l2_mul(a2r, co), l2_mul(a3i, ns)); d.v[5] = l2_add(l2_mul(a2i, co), l2_mul(a3r, ns));
    d.v[6] = l2_sub(l2_mul(a3r, co), l2_mul(a2i, ns)); d.v[7] = l2_add(l2_mul(a2r, ns), l2_mul(a3i, co));
  } else if (ax == 1) {
    const double ns = X.v[2], s = X.v[4];
    d.v[0] = l2_add(l2_mul(a0r, co), l2_mul(a1r, s)); d.v[1] = l2_add(l2_mul(a0i, co), l2_mul(a1i, s));
    d.v[2] = l2_add(l2_mul(a0r, ns), l2_mul(a1r, co)); d.v[3] = l2_add(l2_mul(a0i, ns), l2_mul(a1i, co));
    d.v[4] = l2_add(l2_mul(a2r, co), l2_mul(a3r, s)); d.v[5] = l2_add(l2_mul(a2i, co), l2_mul(a3i, s));
    d.v[6] = l2_add(l2_mul(a2r, ns), l2_mul(a3r, co)); d.v[7] = l2_add(l2_mul(a2i, ns), l2_mul(a3i, co));
  } else {
    const double ns = X.v[1], s = X.v[7];
    d.v[0] = l2_sub(l2_mul(a0r, co), l2_mul(a0i, ns)); d.v[1] = l2_add(l2_mul(a0r, ns), l2_mul(a0i, co));
    d.v[2] = l2_sub(l2_mul(a1r, co), l2_mul(a1i, s)); d.v[3] = l2_add(l2_mul(a1r, s), l2_mul(a1i, co));
    d.v[4] = l2_sub(l2_mul(a2r, co), l2_mul(a2i, ns)); d.v[5] = l2_add(l2_mul(a2r, ns), l2_mul(a2i, co));
    d.v[6] = l2_sub(l2_mul(a3r, co), l2_mul(a3i, s)); d.v[7] = l2_add(l2_mul(a3r, s), l2_mul(a3i, co));
  }
  return d;
}
// h1_step_mmul: d = X A
RG M2 stepmmul(const M2 &X, const M2 &A, int ax) {
  const double a0r = A.v[0], a0i = A.v[1], a1r = A.v[2], a1i = A.v[3], a2r = A.v[4], a2i = A.v[5], a3r = A.v[6], a3i = A.v[7];
  const double co = X.v[0];
  M2 d;
  if (ax == 0) {
    const double ns = X.v[3];
    d.v[0] = l2_sub(l2_mul(co, a0r), l2_mul(ns, a2i)); d.v[1] = l2_add(l2_mul(co, a0i), l2_mul(ns, a2r));
    d.v[2] = l2_sub(l2_mul(co, a1r), l2_mul(ns, a3i)); d.v[3] = l2_add(l2_mul(co, a1i), l2_mul(ns, a3r));
    d.v[4] = l2_sub(l2_mul(co, a2r), l2_mul(ns, a0i)); d.v[5] = l2_add(l2_mul(ns, a0r), l2_mul(co, a2i));
    d.v[6] = l2_sub(l2_mul(co, a3r), l2_mul(ns, a1i)); d.v[7] = l2_add(l2_mul(ns, a1r), l2_mul(co, a3i));
  } else if (ax == 1) {
    const double ns = X.v[2], s = X.v[4];
    d.v[0] = l2_add(l2_mul(co, a0r), l2_mul(ns, a2r)); d.v[1] = l2_add(l2_mul(co, a0i), l2_mul(ns, a2i));
    d.v[2] = l2_add(l2_mul(co, a1r), l2_mul(ns, a3r)); d.v[3] = l2_add(l2_mul(co, a1i), l2_mul(ns, a3i));
    d.v[4] = l2_add(l2_mul(s, a0r), l2_mul(co, a2r)); d.v[5] = l2_add(l2_mul(s, a0i), l2_mul(co, a2i));
    d.v[6] = l2_add(l2_mul(s, a1r), l2_mul(co, a3r)); d.v[7] = l2_add(l2_mul(s, a1i), l2_mul(co, a3i));
  } else {
    const double ns = X.v[1], s = X.v[7];
    d.v[0] = l2_sub(l2_mul(co, a0r), l2_mul(ns, a0i)); d.v[1] = l2_add(l2_mul(co, a0i), l2_mul(ns, a0r));
    d.v[2] = l2_sub(l2_mul(co, a1r), l2_mul(ns, a1i)); d.v[3] = l2_add(l2_mul(co, a1i), l2_mul(ns, a1r));
    d.v[4] = l2_sub(l2_mul(co, a2r), l2_mul(s, a2i)); d.v[5] = l2_add(l2_mul(co, a2i), l2_mul(s, a2r));
    d.v[6] = l2_sub(l2_mul(co, a3r), l2_mul(s, a3i)); d.v[7] = l2_add(l2_mul(co, a3i), l2_mul(s, a3r));
  }
  return d;
}

// ---- the step cache (h1_fill_sc): per axis the order-0 steps at alpha 0.5 and 1.0, reusing a base vector's where the
// component is bit-equal; expanded into the list's 15 steps (h1_expand_sc)
struct SC { M2 m[6]; };
RG void fillsc(Ctx &c, SC &sc, const double v[3], const double *bv, const SC *bsc) {
  for (int ax = 0; ax < 3; ax++) {
    if (bv && l2_bits_of(v[ax]) == l2_bits_of(bv[ax])) { sc.m[2 * ax] = bsc->m[2 * ax]; sc.m[2 * ax + 1] = bsc->m[2 * ax + 1]; }
    else { sc.m[2 * ax] = step0(c, ax, 0.5, v[ax]); sc.m[2 * ax + 1] = step0(c, ax, 1.0, v[ax]); }
  }
}
RG const M2 &xstep(const H5List &L, const SC &sc, int t) { return sc.m[2 * L.ax[t] + (L.al[t] == 1.0 ? 1 : 0)]; }
// h1_prefixes: pre[0] = I, pre[t + 1] = pre[t] X_t
RGN void prefixes(const H5List &L, M2 *pre, const SC &sc) {
  pre[0] = m2id();
  for (int t = 0; t < H5N; t++) pre[t + 1] = mmulstep(pre[t], xstep(L, sc, t), L.ax[t]);
}
// h1_suffixes: suf[n] = I, suf[t] = X_t suf[t + 1]
RGN void suffixes(const H5List &L, M2 *suf, const SC &sc) {
  suf[H5N] = m2id();
  for (int t = H5N - 1; t >= 0; t--) suf[t] = stepmmul(xstep(L, sc, t), suf[t + 1], L.ax[t]);
}

// ---- the vertices
// h1_phi_v1_fast
RGN M2 phiv1(const H5List &L, const M2 *pre, const SC &xkv, const M2 &walkkv) {
  M2 dst = m2zero();
  for (int idx = 0; idx < H5NSLOTS; idx++) {
    const int slot = h5l_slot(idx);
    if (slot == 0) dst = madd2(dst, walkkv);
    else {
      M2 R = pre[slot];
      for (int t = slot; t < H5N; t++) R = mmulstep(R, xstep(L, xkv, t), L.ax[t]);
      dst = madd2(dst, R);
    }
  }
  return mcs2(0.0, -1.0, dst);
}
// h1_link_v1_fast (drop7 = 0)
RGN M2 linkv1(Ctx &c, const H5List &L, int a, const M2 *pre, const M2 *suf, double mid) {
  const M2 dm05 = stepax(c, a, 0.5, mid, 1), dm10 = stepax(c, a, 1.0, mid, 1);
  M2 dst = m2zero();
  for (int i = 0; i < L.nax[a]; i++) {
    const int s = L.axs[a][i];
    const M2 &dm = L.al[s] == 1.0 ? dm10 : dm05;
    const M2 t1 = mmul2(pre[s], dm);
    const M2 t2 = mmul2(t1, suf[s + 1]);
    dst = madd2(dst, t2);
  }
  return mcs2(-1.0, 0.0, dst);
}
// h1_phi_d2 (cross = 1)
RGN M2 phid2(const H5List &L, const M2 *prek, const SC &xk, const SC &xkp, const SC &xkm) {
  M2 dst = mcs2(l2_neg((double)H5NSLOTS), 0.0, prek[H5N]);
  for (int ni = 0; ni < H5NSLOTS; ni++) {
    const int si = h5l_slot(ni);
    for (int nip = ni + 1; nip < H5NSLOTS; nip++) {
      const int sip = h5l_slot(nip);
      for (int sgi = 0; sgi < 2; sgi++) {
        const SC &xa = sgi == 0 ? xkp : xkm;
        M2 R = prek[si];
        for (int t = si; t < sip; t++) R = mmulstep(R, xstep(L, xa, t), L.ax[t]);
        for (int t = sip; t < H5N; t++) R = mmulstep(R, xstep(L, xk, t), L.ax[t]);
        dst = msub2(dst, R);
      }
    }
  }
  return dst;
}
// h1_contact_pair (cross = 1)
RGN M2 contact(Ctx &c, const H5List &L, int a, const double vk[3], const double vq[3], const M2 *prek, const SC &xk, const SC &xkp, const SC &xkm) {
  M2 dst = m2zero();
  const double ka = vk[a], qa = vq[a];
  {
    const M2 d05 = stepax(c, a, 0.5, ka, 2), d10 = stepax(c, a, 1.0, ka, 2);
    for (int i = 0; i < L.nax[a]; i++) {
      const int s = L.axs[a][i];
      M2 R = mmul2(prek[s], L.al[s] == 1.0 ? d10 : d05);
      for (int t = s + 1; t < H5N; t++) R = mmulstep(R, xstep(L, xk, t), L.ax[t]);
      dst = madd2(dst, R);
    }
  }
  const double cmp = l2_add(ka, l2_mul(l2_mul(0.5, 1.0), qa));
  const double cmm = l2_add(ka, l2_mul(l2_mul(0.5, -1.0), qa));
  const M2 mp05 = stepax(c, a, 0.5, cmp, 1), mp10 = stepax(c, a, 1.0, cmp, 1);
  const M2 mm05 = stepax(c, a, 0.5, cmm, 1), mm10 = stepax(c, a, 1.0, cmm, 1);
  for (int i = 0; i < L.nax[a]; i++) {
    const int s = L.axs[a][i];
    for (int j = i + 1; j < L.nax[a]; j++) {
      const int sp = L.axs[a][j];
      for (int sgi = 0; sgi < 2; sgi++) {
        const SC &xa = sgi == 0 ? xkp : xkm;
        const M2 &ms = sgi == 0 ? (L.al[s] == 1.0 ? mp10 : mp05) : (L.al[s] == 1.0 ? mm10 : mm05);
        const M2 &msp = sgi == 0 ? (L.al[sp] == 1.0 ? mp10 : mp05) : (L.al[sp] == 1.0 ? mm10 : mm05);
        M2 R = mmul2(prek[s], ms);
        for (int t = s + 1; t < sp; t++) R = mmulstep(R, xstep(L, xa, t), L.ax[t]);
        R = mmul2(R, msp);
        for (int t = sp + 1; t < H5N; t++) R = mmulstep(R, xstep(L, xk, t), L.ax[t]);
        dst = madd2(dst, R);
      }
    }
  }
  return dst;
}

// ---- h5_parts: d2, out[g], back[g], walk(k), walk(kq[g])
struct Parts { M2 d2, out[2], back[2], wk, wkq[2]; };
RGN void parts(Ctx &c, Parts &P, int listId, uint32_t field, double q0, double q1, double q2, double k0, double k1, double k2) {
  H5List L; h5l_load(L, listId);
  const double vk[3] = {k0, k1, k2}, vq[3] = {q0, q1, q2};
  SC sck, sckp, sckm, sctmp;
  fillsc(c, sck, vk, nullptr, nullptr);
  M2 prek[H5N + 1], prekp[H5N + 1], prekm[H5N + 1], pre[H5N + 1], sufk[H5N + 1], suf[H5N + 1];
  prefixes(L, prek, sck);
  const double vkp[3] = {l2_add(k0, l2_mul(1.0, q0)), l2_add(k1, l2_mul(1.0, q1)), l2_add(k2, l2_mul(1.0, q2))};
  fillsc(c, sckp, vkp, vk, &sck);
  prefixes(L, prekp, sckp);
  const double vkm[3] = {l2_add(k0, l2_mul(-1.0, q0)), l2_add(k1, l2_mul(-1.0, q1)), l2_add(k2, l2_mul(-1.0, q2))};
  fillsc(c, sckm, vkm, vk, &sck);
  prefixes(L, prekm, sckm);
  int va = 0;
  if (field != 0u) { suffixes(L, sufk, sck); va = (int)field - 1; }
  P.wk = prek[H5N]; P.wkq[0] = prekp[H5N]; P.wkq[1] = prekm[H5N];
  // pol_d2(field, plants 0): cross
  if (field == 0u) P.d2 = phid2(L, prek, sck, sckp, sckm);
  else P.d2 = contact(c, L, va, vk, vq, prek, sck, sckp, sckm);
  for (int sgi = 0; sgi < 2; sgi++) {
    const double sg = sgi == 0 ? 1.0 : -1.0;
    const SC &xarr = sgi == 0 ? sckp : sckm;
    const M2 *prekq = sgi == 0 ? prekp : prekm;
    const double qs[3] = {l2_mul(sg, q0), l2_mul(sg, q1), l2_mul(sg, q2)};
    const double kq[3] = {l2_add(k0, qs[0]), l2_add(k1, qs[1]), l2_add(k2, qs[2])};
    const double nqs[3] = {l2_neg(qs[0]), l2_neg(qs[1]), l2_neg(qs[2])};
    const double b2[3] = {l2_add(kq[0], l2_neg(qs[0])), l2_add(kq[1], l2_neg(qs[1])), l2_add(kq[2], l2_neg(qs[2]))};
    const M2 *preback;
    if (l2_bits_of(b2[0]) == l2_bits_of(k0) && l2_bits_of(b2[1]) == l2_bits_of(k1) && l2_bits_of(b2[2]) == l2_bits_of(k2)) preback = prek;
    else { fillsc(c, sctmp, b2, vk, &sck); prefixes(L, pre, sctmp); preback = pre; }
    if (field == 0u) {
      P.out[sgi] = phiv1(L, prekq, sck, prek[H5N]);
      P.back[sgi] = phiv1(L, preback, xarr, prekq[H5N]);
    } else {
      const double mid = l2_add(vk[va], l2_mul(0.5, qs[va]));
      P.out[sgi] = linkv1(c, L, va, prekq, sufk, mid);
      suffixes(L, suf, xarr);
      const double mid2 = l2_add(kq[va], l2_mul(0.5, nqs[va]));
      P.back[sgi] = linkv1(c, L, va, preback, suf, mid2);
    }
  }
}

// ---- the masses, on list 0 (h5_m with h1_turn_g, h5_m1, h5_m2)
RG double turng(Ctx &c, const H5List &L0, double p0, double p1, double p2) {
  const double v[3] = {p0, p1, p2};
  double cs[3][2];
  for (int ax = 0; ax < 3; ax++) {
    cs[ax][0] = k_l1_sincos(c, l2_mul(l2_mul(2.0, 0.5), v[ax])).r1;
    cs[ax][1] = k_l1_sincos(c, l2_mul(l2_mul(2.0, 1.0), v[ax])).r1;
  }
  double g = 0.0;
  for (int t = 0; t < H5N; t++) g = l2_add(g, l2_sub(1.0, cs[L0.ax[t]][L0.al[t] == 1.0 ? 1 : 0]));
  return g;
}
RG double massm(Ctx &c, const H5List &L0, double mlam, uint32_t plants, double p0, double p1, double p2) {
  const double x = l2_mul(mlam, turng(c, L0, p0, p1, p2));
  return (plants & 4u) ? l2_add(x, mlam) : x;
}
RG double massm1(Ctx &c, const H5List &L0, double mlam, uint32_t plants, int a, double pa, double qqa) {
  if (plants & 1u) return 0.0;
  const double cc = l2_add(pa, l2_mul(0.5, qqa));
  double acc = 0.0;
  for (int t = 0; t < H5N; t++) if (L0.ax[t] == a) {
    const double tw = l2_mul(2.0, L0.al[t]);
    acc = l2_add(acc, l2_mul(tw, k_l1_sincos(c, l2_mul(tw, cc)).r0));
  }
  return l2_mul(l2_neg(mlam), acc);
}
RG double massm2(Ctx &c, const H5List &L0, double mlam, uint32_t plants, int a, double pa) {
  if (plants & 1u) return 0.0;
  double acc = 0.0;
  for (int t = 0; t < H5N; t++) if (L0.ax[t] == a) {
    const double tw = l2_mul(2.0, L0.al[t]);
    acc = l2_add(acc, l2_mul(l2_mul(tw, tw), k_l1_sincos(c, l2_mul(tw, pa)).r1));
  }
  return l2_mul(mlam, acc);
}

// ---- SPEC_HAND8_MASS: the forms F3 and F5 on the mass (h8/e0_hand5f.wat's $h8_* line for line); F0 is the code above
RG double h8sel(int a, double x0, double x1, double x2) { return a == 0 ? x0 : (a == 1 ? x1 : x2); }
RG R_f64_f64 h8sc(Ctx &c, uint32_t plants, double tw, double x) {
  double g = l2_mul(tw, x);
  if (plants & 0x100u) g = l2_mul(g, l2_add(1.0, 1e-6));  // P-M0: bit 0x100 of the form word (SPEC_HAND8_MASS_AMEND1)
  return k_l1_sincos(c, g);
}
RG double h8atl(double z) {
  const double y = l2_mul(z, z);
  double acc = l2_div(1.0, 55.0);
  for (int i = 26; i >= 0; i--) acc = l2_add(l2_mul(acc, y), l2_div(1.0, l2_cvt_u32((uint32_t)(2 * i + 1))));
  return acc;
}
RG double h8lnk(double x) {
  const double z = l2_div(l2_sub(x, 1.0), l2_add(x, 1.0));
  return l2_mul(l2_mul(2.0, z), h8atl(z));
}
RG double h8psi1(double u) { return l2_mul(l2_div(2.0, l2_add(2.0, u)), h8atl(l2_div(u, l2_add(2.0, u)))); }
RG double h8psi2(double u) {
  if (l2_abs(u) < 1e-2) {
    double acc = l2_div(1.0, 8.0);
    acc = l2_add(l2_mul(acc, u), l2_neg(l2_div(1.0, 7.0)));
    acc = l2_add(l2_mul(acc, u), l2_div(1.0, 6.0));
    acc = l2_add(l2_mul(acc, u), l2_neg(l2_div(1.0, 5.0)));
    acc = l2_add(l2_mul(acc, u), l2_div(1.0, 4.0));
    acc = l2_add(l2_mul(acc, u), l2_neg(l2_div(1.0, 3.0)));
    return l2_add(l2_mul(acc, u), l2_div(1.0, 2.0));
  }
  return l2_div(l2_sub(1.0, h8psi1(u)), u);
}
// SPEC_HAND8_MASS_AMEND2: ph1, ph2 on their series below |z| = 0.1, to z^10, Horner from the top
RG double h8ph1(double z, double ez) {
  if (l2_abs(z) < 0.1) {
    double acc = l2_div(1.0, 39916800.0);
    acc = l2_add(l2_mul(acc, z), l2_div(1.0, 3628800.0));
    acc = l2_add(l2_mul(acc, z), l2_div(1.0, 362880.0));
    acc = l2_add(l2_mul(acc, z), l2_div(1.0, 40320.0));
    acc = l2_add(l2_mul(acc, z), l2_div(1.0, 5040.0));
    acc = l2_add(l2_mul(acc, z), l2_div(1.0, 720.0));
    acc = l2_add(l2_mul(acc, z), l2_div(1.0, 120.0));
    acc = l2_add(l2_mul(acc, z), l2_div(1.0, 24.0));
    acc = l2_add(l2_mul(acc, z), l2_div(1.0, 6.0));
    acc = l2_add(l2_mul(acc, z), l2_div(1.0, 2.0));
    acc = l2_add(l2_mul(acc, z), l2_div(1.0, 1.0));
    return acc;
  }
  return l2_div(l2_sub(ez, 1.0), z);
}
RG double h8ph2(double z, double ez) {
  if (l2_abs(z) < 0.1) {
    double acc = l2_div(1.0, 479001600.0);
    acc = l2_add(l2_mul(acc, z), l2_div(1.0, 39916800.0));
    acc = l2_add(l2_mul(acc, z), l2_div(1.0, 3628800.0));
    acc = l2_add(l2_mul(acc, z), l2_div(1.0, 362880.0));
    acc = l2_add(l2_mul(acc, z), l2_div(1.0, 40320.0));
    acc = l2_add(l2_mul(acc, z), l2_div(1.0, 5040.0));
    acc = l2_add(l2_mul(acc, z), l2_div(1.0, 720.0));
    acc = l2_add(l2_mul(acc, z), l2_div(1.0, 120.0));
    acc = l2_add(l2_mul(acc, z), l2_div(1.0, 24.0));
    acc = l2_add(l2_mul(acc, z), l2_div(1.0, 6.0));
    acc = l2_add(l2_mul(acc, z), l2_div(1.0, 2.0));
    return acc;
  }
  return l2_div(l2_sub(l2_sub(ez, 1.0), z), l2_mul(z, z));
}
RGN double h8gam(Ctx &c, const H5List &L0, uint32_t plants, double p0, double p1, double p2) {
  double acc = 0.0;
  for (int t = 0; t < H5N; t++) {
    const double tw = l2_mul(2.0, L0.al[t]);
    const double cs = h8sc(c, plants, tw, h8sel(L0.ax[t], p0, p1, p2)).r1;
    acc = l2_add(acc, l2_neg(h8lnk(l2_div(l2_add(2.0, cs), 3.0))));
  }
  return acc;
}
RGN double h8prd(Ctx &c, const H5List &L0, uint32_t plants, double p0, double p1, double p2) {
  double acc = 1.0;
  for (int t = 0; t < H5N; t++) {
    const double tw = l2_mul(2.0, L0.al[t]);
    const double cs = h8sc(c, plants, tw, h8sel(L0.ax[t], p0, p1, p2)).r1;
    acc = l2_mul(acc, l2_div(l2_add(2.0, cs), 3.0));
  }
  return acc;
}
RGN double h8f15(Ctx &c, const H5List &L0, uint32_t plants, int a, double pa, double la) {
  double acc = 0.0;
  for (int t = 0; t < H5N; t++) if (L0.ax[t] == a) {
    const double tw = l2_mul(2.0, L0.al[t]);
    const double cs = h8sc(c, plants, tw, pa).r1;
    const double sc = h8sc(c, plants, tw, l2_add(pa, l2_mul(0.5, la))).r0;
    const double sh = h8sc(c, plants, tw, l2_mul(0.5, la)).r0;
    const double d = l2_mul(l2_div(2.0, tw), sh);
    const double u = l2_neg(l2_div(l2_mul(l2_mul(tw, d), sc), l2_add(2.0, cs)));
    acc = l2_add(acc, l2_mul(l2_neg(l2_div(l2_mul(tw, sc), l2_add(2.0, cs))), h8psi1(u)));
  }
  return acc;
}
RGN double h8f25(Ctx &c, const H5List &L0, uint32_t plants, int a, double pa, double la) {
  double acc = 0.0;
  for (int t = 0; t < H5N; t++) if (L0.ax[t] == a) {
    const double tw = l2_mul(2.0, L0.al[t]);
    const double cs = h8sc(c, plants, tw, pa).r1;
    const double sp = h8sc(c, plants, tw, l2_add(pa, l2_mul(0.5, la))).r0;
    const double sm = h8sc(c, plants, tw, l2_sub(pa, l2_mul(0.5, la))).r0;
    const double sh = h8sc(c, plants, tw, l2_mul(0.5, la)).r0;
    const double d = l2_mul(l2_div(2.0, tw), sh);
    const double vp = l2_neg(l2_div(l2_mul(tw, sp), l2_add(2.0, cs)));
    const double vm = l2_div(l2_mul(tw, sm), l2_add(2.0, cs));
    acc = l2_add(acc, l2_add(l2_add(l2_div(l2_mul(l2_mul(tw, tw), cs), l2_add(2.0, cs)),
                                    l2_mul(l2_mul(vp, vp), h8psi2(l2_mul(d, vp)))),
                             l2_mul(l2_mul(vm, vm), h8psi2(l2_mul(d, vm)))));
  }
  return acc;
}
// $w the form word (P-M0 in bit 0x100); P-W5 does not act on the forms, P-W2 (plants bit 1) zeroes m1 and m2
RGN double h8m(Ctx &c, const H5List &L0, uint32_t form, double lam, uint32_t w, double p0, double p1, double p2) {
  return form == 3u ? l2_mul(lam, l2_sub(1.0, h8prd(c, L0, w, p0, p1, p2))) : l2_mul(lam, h8gam(c, L0, w, p0, p1, p2));
}
RGN double h8m1(Ctx &c, const H5List &L0, uint32_t form, double lam, uint32_t pw2, uint32_t plants, int a,
                double p0, double p1, double p2, double l0, double l1, double l2) {
  if (pw2 & 1u) return 0.0;
  const double f = h8f15(c, L0, plants, a, h8sel(a, p0, p1, p2), h8sel(a, l0, l1, l2));
  if (form == 5u) return l2_mul(lam, f);
  const double pp = h8prd(c, L0, plants, p0, p1, p2);
  const double q0 = l2_add(p0, l0), q1 = l2_add(p1, l1), q2 = l2_add(p2, l2);
  const double dg = l2_sub(h8gam(c, L0, plants, q0, q1, q2), h8gam(c, L0, plants, p0, p1, p2));
  return l2_mul(lam, l2_mul(l2_mul(pp, h8ph1(l2_neg(dg), l2_div(h8prd(c, L0, plants, q0, q1, q2), pp))), f));
}
RGN double h8m2(Ctx &c, const H5List &L0, uint32_t form, double lam, uint32_t pw2, uint32_t plants, int a,
                double p0, double p1, double p2, double l0, double l1, double l2) {
  if (pw2 & 1u) return 0.0;
  const double pa = h8sel(a, p0, p1, p2), la = h8sel(a, l0, l1, l2);
  if (form == 5u) return l2_mul(lam, h8f25(c, L0, plants, a, pa, la));
  const double pp = h8prd(c, L0, plants, p0, p1, p2);
  const double gp = h8gam(c, L0, plants, p0, p1, p2);
  double acc = l2_mul(pp, h8f25(c, L0, plants, a, pa, la));
  for (int g = 0; g < 2; g++) {
    const double sg = g == 0 ? 1.0 : -1.0;
    const double s0 = l2_mul(sg, l0), s1 = l2_mul(sg, l1), s2 = l2_mul(sg, l2);
    const double q0 = l2_add(p0, s0), q1 = l2_add(p1, s1), q2 = l2_add(p2, s2);
    const double dgs = l2_sub(h8gam(c, L0, plants, q0, q1, q2), gp);
    acc = l2_add(acc, l2_mul(l2_neg(l2_mul(pp, h8ph2(l2_neg(dgs), l2_div(h8prd(c, L0, plants, q0, q1, q2), pp)))),
                             l2_mul(h8f15(c, L0, plants, a, h8sel(a, q0, q1, q2), l2_neg(h8sel(a, s0, s1, s2))),
                                    h8f15(c, L0, plants, a, pa, h8sel(a, s0, s1, s2)))));
  }
  return l2_mul(lam, acc);
}

// ---- h5_filled with h1_consts's sigma and identity matrices formed here (hand5_reg.cuh's filled, line for line)
RGN Cx filled2(Ctx &c, M4 &d, double m, const M2 &u) {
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
  for (int a = 0; a < 3; a++) ns = madd2(ns, mcs2(na[a], 0.0, m2sig(a)));
  const M2 id = m2id();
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


// ---- h5_eval_impl on the native parts and masses (hand5_reg.cuh's h5r_eval with these in place of the translated
// routines; every other line the same)
RG uint32_t h8r2_eval(Ctx &c, uint32_t form, uint32_t field, uint32_t plants, double lam, double q0, double q1, double q2, double k0, double k1, double k2) {
  if (field > 3u || (plants & 0xffffffc0u) != 0u) return h5r_refuse(c);
  // the form word (SPEC_HAND8_MASS_AMEND1): 0, 3, 5, 3 | 0x100, 5 | 0x100
  const uint32_t fw = form;
  if (!(fw == 0u || fw == 3u || fw == 5u || fw == 0x103u || fw == 0x105u)) return h5r_refuse(c);
  form = fw & 0xffu;
  if (!(lam >= 0.0 && lam <= 4.0)) return h5r_refuse(c);
  if (!(l2_abs(q0) < 16.0 && l2_abs(q1) < 16.0 && l2_abs(q2) < 16.0 && l2_abs(k0) < 16.0 && l2_abs(k1) < 16.0 && l2_abs(k2) < 16.0)) return h5r_refuse(c);
  H5List L0; h5l_load(L0, 0);
  const double mlam = l2_div(lam, 3.0);
  const uint32_t a = field - 1u;
  const double mk = form == 0u ? massm(c, L0, mlam, plants, k0, k1, k2) : h8m(c, L0, form, lam, fw, k0, k1, k2);
  double mq[2], mb[2], ou[2], bk[2], m2k = 0.0;
  for (int g = 0; g < 2; g++) {
    const double sg = g == 0 ? 1.0 : -1.0;
    const double qs0 = l2_mul(sg, q0), qs1 = l2_mul(sg, q1), qs2 = l2_mul(sg, q2);
    const double kq0 = l2_add(k0, qs0), kq1 = l2_add(k1, qs1), kq2 = l2_add(k2, qs2);
    mq[g] = form == 0u ? massm(c, L0, mlam, plants, kq0, kq1, kq2) : h8m(c, L0, form, lam, fw, kq0, kq1, kq2);
    mb[g] = form == 0u ? massm(c, L0, mlam, plants, l2_add(kq0, l2_neg(qs0)), l2_add(kq1, l2_neg(qs1)), l2_add(kq2, l2_neg(qs2)))
                       : h8m(c, L0, form, lam, fw, l2_add(kq0, l2_neg(qs0)), l2_add(kq1, l2_neg(qs1)), l2_add(kq2, l2_neg(qs2)));
    if (field != 0u) {
      const double qsa = a == 0u ? qs0 : (a == 1u ? qs1 : qs2);
      const double kqa = a == 0u ? kq0 : (a == 1u ? kq1 : kq2);
      const double ka = a == 0u ? k0 : (a == 1u ? k1 : k2);
      if (form == 0u) {
        ou[g] = massm1(c, L0, mlam, plants, (int)a, ka, qsa);
        bk[g] = massm1(c, L0, mlam, plants, (int)a, kqa, l2_neg(qsa));
        if (g == 0) m2k = massm2(c, L0, mlam, plants, (int)a, ka);
      } else {
        ou[g] = h8m1(c, L0, form, lam, plants, fw, (int)a, k0, k1, k2, qs0, qs1, qs2);
        bk[g] = h8m1(c, L0, form, lam, plants, fw, (int)a, kq0, kq1, kq2, l2_neg(qs0), l2_neg(qs1), l2_neg(qs2));
        if (g == 0) m2k = h8m2(c, L0, form, lam, plants, fw, (int)a, k0, k1, k2, qs0, qs1, qs2);
      }
    } else { ou[g] = 0.0; bk[g] = 0.0; }
  }
  const int lt = (plants & 0x30u) != 0u ? 1 : 0;
  Parts P0, P1;
  parts(c, P0, lt, field, q0, q1, q2, k0, k1, k2);
  parts(c, P1, 1 - lt, field, l2_neg(q0), l2_neg(q1), l2_neg(q2), l2_neg(k0), l2_neg(k1), l2_neg(k2));
  // B0's layout: d2, out0, back0, out1, back1, walk(k), walk(kq0), walk(kq1)
  const M2 b0[5] = {P0.d2, P0.out[0], P0.back[0], P0.out[1], P0.back[1]};
  const M2 b1[5] = {P1.d2, P1.out[0], P1.back[0], P1.out[1], P1.back[1]};
  M2 bm[5];
  if (plants & 0x20u) { for (int t = 0; t < 5; t++) bm[t] = b0[t]; }
  else if (field == 0u) {
    if (plants & 8u) { bm[0] = adj2(b0[0]); bm[1] = adj2(b0[2]); bm[2] = adj2(b0[1]); bm[3] = adj2(b0[4]); bm[4] = adj2(b0[3]); }
    else { for (int t = 0; t < 5; t++) bm[t] = b1[t]; }
  } else {
    bm[0] = b1[0];
    for (int t = 1; t < 5; t++) bm[t] = mcs2(-1.0, 0.0, b1[t]);
  }
  const M2 uk = P0.wk, uq0 = P0.wkq[0], uq1 = P0.wkq[1];
  M2 uka, uqa0, uqa1;
  if (plants & 0x20u) { uka = uk; uqa0 = uq0; uqa1 = uq1; } else { uka = adj2(uk); uqa0 = adj2(uq0); uqa1 = adj2(uq1); }
  M4 DK, DQ[2], DD2, DO[2], DB[2];
  bdiag(DK, uk, uka); bdiag(DQ[0], uq0, uqa0); bdiag(DQ[1], uq1, uqa1);
  bdiag(DD2, b0[0], bm[0]);
  bdiag(DO[0], b0[1], bm[1]); bdiag(DB[0], b0[2], bm[2]);
  bdiag(DO[1], b0[3], bm[3]); bdiag(DB[1], b0[4], bm[4]);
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
  M4 PF0;
  const Cx l0 = filled2(c, PF0, mk, uk);
  const Cx y0 = r_inv(l0.r, l0.i);
  const Cx il = cmul(cx(0.0, 1.0), y0);
  Cx x = trlast(PF0, V2);
  Cx rres = cmul(il, x);
  M4 ID4; z4(ID4); RE(ID4, 0, 0) = 1.0; RE(ID4, 1, 1) = 1.0; RE(ID4, 2, 2) = 1.0; RE(ID4, 3, 3) = 1.0;
  for (int g = 0; g < 2; g++) {
    M4 PFQ, PE, T3, T2;
    const Cx lq = filled2(c, PFQ, mq[g], g == 0 ? uq0 : uq1);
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

// h5_eval_box64 on the second form; GX and GW are h1_consts's literals
RG uint32_t h8r2_box64(Ctx &c, uint32_t form, uint32_t field, uint32_t plants, double lam, double q0, double q1, double q2,
                       double c0, double c1, double c2, double h0, double h1, double h2) {
  const double GXv[4] = {-0.8611363115940526, -0.3399810435848563, 0.3399810435848563, 0.8611363115940526};
  const double GWv[4] = {0.3478548451374538, 0.6521451548625461, 0.6521451548625461, 0.3478548451374538};
  double r0 = 0.0, r1 = 0.0;
  for (int i = 0; i < 4; i++) {
    const double gwi = GWv[i];
    const double k0 = l2_add(c0, l2_mul(h0, GXv[i]));
    for (int j = 0; j < 4; j++) {
      const double gwij = l2_mul(gwi, GWv[j]);
      const double k1 = l2_add(c1, l2_mul(h1, GXv[j]));
      for (int l = 0; l < 4; l++) {
        const double w = l2_mul(l2_mul(l2_mul(l2_mul(gwij, GWv[l]), h0), h1), h2);
        const double k2 = l2_add(c2, l2_mul(h2, GXv[l]));
        if (h8r2_eval(c, form, field, plants, lam, q0, q1, q2, k0, k1, k2) != 1u) return 0u;
        r0 = l2_add(r0, l2_mul(w, l2_f64_of(H5W(0x1F40100u))));
        r1 = l2_add(r1, l2_mul(w, l2_f64_of(H5W(0x1F40108u))));
      }
    }
  }
  H5W(0x1F40100u) = l2_bits_of(r0);
  H5W(0x1F40108u) = l2_bits_of(r1);
  return 1u;
}
