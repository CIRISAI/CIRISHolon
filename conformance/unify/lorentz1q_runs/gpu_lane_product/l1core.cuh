// L1 integrand (SPEC_L1.md section 2) in double precision, host+device.
#pragma once
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#ifdef __CUDACC__
#define HD __host__ __device__ __forceinline__
#else
#define HD inline
#endif

struct C { double r, i; };
struct M2 { C m[2][2]; };

HD C cm(C a, C b) { C c; c.r = a.r*b.r - a.i*b.i; c.i = a.r*b.i + a.i*b.r; return c; }
HD C ca(C a, C b) { C c; c.r = a.r+b.r; c.i = a.i+b.i; return c; }
HD C cs(C a, C b) { C c; c.r = a.r-b.r; c.i = a.i-b.i; return c; }
HD C cr(double x, C a) { C c; c.r = x*a.r; c.i = x*a.i; return c; }
HD C cinv(C a) { double n = a.r*a.r + a.i*a.i; C c; c.r = a.r/n; c.i = (-a.i)/n; return c; }
HD C mkc(double r, double i) { C c; c.r = r; c.i = i; return c; }

HD M2 mmul(const M2& A, const M2& B) {
  M2 R;
  for (int i = 0; i < 2; i++) for (int j = 0; j < 2; j++)
    R.m[i][j] = ca(cm(A.m[i][0], B.m[0][j]), cm(A.m[i][1], B.m[1][j]));
  return R;
}
HD M2 madd(const M2& A, const M2& B) { M2 R; for (int i=0;i<2;i++) for (int j=0;j<2;j++) R.m[i][j]=ca(A.m[i][j],B.m[i][j]); return R; }
HD M2 msub(const M2& A, const M2& B) { M2 R; for (int i=0;i<2;i++) for (int j=0;j<2;j++) R.m[i][j]=cs(A.m[i][j],B.m[i][j]); return R; }
HD M2 mscal(C c, const M2& A) { M2 R; for (int i=0;i<2;i++) for (int j=0;j<2;j++) R.m[i][j]=cm(c,A.m[i][j]); return R; }
HD M2 mrs(double x, const M2& A) { M2 R; for (int i=0;i<2;i++) for (int j=0;j<2;j++) R.m[i][j]=cr(x,A.m[i][j]); return R; }
HD M2 mzero() { M2 R; for (int i=0;i<2;i++) for (int j=0;j<2;j++) R.m[i][j]=mkc(0.0,0.0); return R; }
HD M2 mident() { M2 R = mzero(); R.m[0][0].r = 1.0; R.m[1][1].r = 1.0; return R; }
HD M2 sigma(int a) {
  M2 R = mzero();
  if (a == 0) { R.m[0][1] = mkc(1,0); R.m[1][0] = mkc(1,0); }
  else if (a == 1) { R.m[0][1] = mkc(0,-1); R.m[1][0] = mkc(0,1); }
  else { R.m[0][0] = mkc(1,0); R.m[1][1] = mkc(-1,0); }
  return R;
}
HD int AX(int t) { return t == 2 ? 2 : ((t == 1 || t == 3) ? 1 : 0); }
HD double AL(int t) { return t == 2 ? 1.0 : 0.5; }

HD void sincosd(double x, double* s, double* c) {
#ifdef __CUDA_ARCH__
  sincos(x, s, c);
#else
  *s = ::sin(x); *c = ::cos(x);
#endif
}

HD M2 Xm(int t, double c) {
  double s, co; sincosd(AL(t)*c, &s, &co);
  M2 sg = sigma(AX(t));
  M2 R;
  for (int i = 0; i < 2; i++) for (int j = 0; j < 2; j++) {
    C d = mkc(i == j ? co : 0.0, 0.0);
    R.m[i][j] = cs(d, cm(mkc(0.0, s), sg.m[i][j]));
  }
  return R;
}
HD M2 Xp(int t, double c) {
  M2 x = Xm(t, c);
  return mscal(mkc(0.0, -AL(t)), mmul(sigma(AX(t)), x));
}

struct PData {
  M2 xp[5], Pp[6], Sp[6], Up, phi_in;
  double z, p[3];
};

HD void prep(PData& P, double z, const double* p) {
  P.z = z; for (int a = 0; a < 3; a++) P.p[a] = p[a];
  for (int t = 0; t < 5; t++) P.xp[t] = Xm(t, p[AX(t)]);
  P.Pp[0] = mident();
  for (int t = 0; t < 5; t++) P.Pp[t+1] = mmul(P.Pp[t], P.xp[t]);
  P.Sp[5] = mident();
  for (int t = 4; t >= 0; t--) P.Sp[t] = mmul(P.xp[t], P.Sp[t+1]);
  P.Up = P.Sp[0];
  P.phi_in = mscal(mkc(0.0, -1.0), P.Up);
}

// the point at an already wrapped/shifted l; MODE 0 or 1
template <int MODE>
HD void core(const PData& P, const double* l, double* out) {
  double k[3];
  for (int a = 0; a < 3; a++) k[a] = P.p[a] - l[a];
  M2 xk[5], Pk[6], Sk[6];
  for (int t = 0; t < 5; t++) xk[t] = Xm(t, k[AX(t)]);
  Pk[0] = mident();
  for (int t = 0; t < 5; t++) Pk[t+1] = mmul(Pk[t], xk[t]);
  Sk[5] = mident();
  for (int t = 4; t >= 0; t--) Sk[t] = mmul(xk[t], Sk[t+1]);
  const M2& Uk = Sk[0];
  double s = 0.5*(Uk.m[0][0].r + Uk.m[1][1].r);
  double v0 = -0.5*(Uk.m[0][1].i + Uk.m[1][0].i);
  double v1 = 0.5*(Uk.m[1][0].r - Uk.m[0][1].r);
  double v2 = 0.5*(Uk.m[1][1].i - Uk.m[0][0].i);
  double vn = sqrt(v0*v0 + v1*v1 + v2*v2);
  double n0, n1, n2;
  if (vn > 1e-14) { n0 = v0/vn; n1 = v1/vn; n2 = v2/vn; } else { n0 = 0; n1 = 0; n2 = 1; }
  M2 ns = madd(madd(mrs(n0, sigma(0)), mrs(n1, sigma(1))), mrs(n2, sigma(2)));
  M2 one = mident();
  M2 Pu = mrs(0.5, madd(one, ns));
  M2 Pl = mrs(0.5, msub(one, ns));
  double r = sqrt(s*s + vn*vn);
  C lu = mkc(s/r, -(vn/r)), ll = mkc(s/r, vn/r);
  // photon
  double sa[3];
  double omq = 1.0;
  for (int a = 0; a < 3; a++) { double sn, cn; sincosd(0.5*l[a], &sn, &cn); sa[a] = sn*sn; omq = omq*(cn*cn); }
  double q = sa[0] + sa[1] + sa[2] - (sa[0]*sa[1] + sa[0]*sa[2] + sa[1]*sa[2]) + sa[0]*sa[1]*sa[2];
  if (q > 1.0) q = 1.0;
  double sh = sqrt(q);
  C ew = mkc(2.0*omq - 1.0, 2.0*sqrt(q*omq));
  double pref = 0.25/sh;
  // vertices
  M2 phi_out = mscal(mkc(0.0, -1.0), Uk);
  M2 so[3], si[3];
  for (int a = 0; a < 3; a++) {
    so[a] = mzero(); si[a] = mzero();
    for (int t = 0; t < 5; t++) if (AX(t) == a) {
      M2 xo = Xp(t, k[a] + 0.5*l[a]);
      so[a] = msub(so[a], mmul(mmul(P.Pp[t], xo), Sk[t+1]));
      M2 xi = Xp(t, P.p[a] - 0.5*l[a]);
      si[a] = msub(si[a], mmul(mmul(Pk[t], xi), P.Sp[t+1]));
    }
  }
  M2 L[2]; int nl = (MODE == 1) ? 2 : 1;
  for (int w = 0; w < nl; w++) {
    double zz = (w == 0) ? P.z : 1.0;
    C an = cr(zz, ew), bn = cr(zz, mkc(ew.r, -ew.i));
    C cu = cr(pref, cinv(cs(an, lu)));
    C cl0 = cr(pref, cinv(cs(ll, bn)));
    C cl = mkc(-cl0.r, -cl0.i);
    M2 M = madd(mscal(cu, Pu), mscal(cl, Pl));
    M2 res = msub(mzero(), mmul(mmul(phi_out, M), P.phi_in));
    for (int a = 0; a < 3; a++) res = madd(res, mmul(mmul(so[a], M), si[a]));
    L[w] = res;
  }
  for (int i = 0; i < 8; i++) out[i] = 0.0;
  if (MODE == 1) {
    M2 D = msub(L[0], L[1]);
    out[0] = 0.5*(D.m[0][0].r + D.m[1][1].r);
    out[1] = 0.5*(D.m[0][0].i + D.m[1][1].i);
  } else {
    M2 xc[5], xq[5];
    for (int t = 0; t < 5; t++) {
      int a = AX(t);
      xc[t] = Xp(t, P.p[a] + 0.5*l[a]);
      xq[t] = Xm(t, P.p[a] + l[a]);
    }
    M2 T1 = mmul(mmul(P.Pp[0], xc[0]), mmul(mmul(xq[1], xq[2]), xq[3]));
    T1 = mmul(T1, mmul(xc[4], P.Sp[5]));
    M2 T2 = mmul(mmul(mmul(P.Pp[1], xc[1]), xq[2]), mmul(xc[3], P.Sp[4]));
    M2 T = madd(madd(mrs(-0.5, P.Up), T1), T2);
    M2 S = madd(L[0], mrs(pref, T));
    C c0 = cr(0.5, ca(S.m[0][0], S.m[1][1]));
    C c1 = cr(0.5, ca(S.m[1][0], S.m[0][1]));
    C c2 = cr(0.5, ca(cm(mkc(0,-1), S.m[1][0]), cm(mkc(0,1), S.m[0][1])));
    C c3 = cr(0.5, cs(S.m[0][0], S.m[1][1]));
    out[0]=c0.r; out[1]=c0.i; out[2]=c1.r; out[3]=c1.i; out[4]=c2.r; out[5]=c2.i; out[6]=c3.r; out[7]=c3.i;
  }
}

#define L1_PI 3.141592653589793
#define L1_TWO_PI 6.283185307179586
#define L1_INV_TWO_PI 0.15915494309189535

HD double wrapx(double x) { return x - L1_TWO_PI*floor((x + L1_PI)*L1_INV_TWO_PI); }

// l1_point: wraps, images, modes 0..3
template <int MODE>
HD void l1_point(const PData& P, int images, const double* l0, double* out) {
  double l[3];
  for (int a = 0; a < 3; a++) l[a] = wrapx(l0[a]);
  if (MODE >= 2) {
    double m = P.p[0], d = 0.0, g[3];
    for (int a = 0; a < 3; a++) { double s, c; sincosd(l[a], &s, &c); g[a] = s; }
    d = g[0]*g[0] + g[1]*g[1] + g[2]*g[2] + m*m;
    for (int i = 0; i < 8; i++) out[i] = 0.0;
    out[0] = (MODE == 2) ? 1.0/d : 1.0/(d*sqrt(d));
    return;
  }
  if (images == 1) { core<MODE>(P, l, out); return; }
  double acc[8] = {0,0,0,0,0,0,0,0}, o[8];
  for (int im = 0; im < 4; im++) {
    double ll[3] = { l[0] + ((im & 1) ? L1_TWO_PI : 0.0), l[1] + ((im & 2) ? L1_TWO_PI : 0.0), l[2] };
    core<MODE>(P, ll, o);
    for (int i = 0; i < 8; i++) acc[i] = acc[i] + o[i];
  }
  for (int i = 0; i < 8; i++) out[i] = 0.25*acc[i];
}
